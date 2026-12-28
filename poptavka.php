<?php
/* Příjem poptávky z webu kopuvezu.cz a odeslání e-mailem (hosting s PHP, např. Active24). */
const KOMU = 'napis@kopuvezu.cz';
const KOPIE = '';                     // druhá schránka pro stejnou poptávku, doplňuje se až na hostingu
const OD   = 'napis@kopuvezu.cz';    // musí to být schránka, která na hostingu opravdu existuje, jinak Active24 zprávu neodešle

header('Content-Type: application/json; charset=utf-8');
function konec(int $kod, bool $ok, string $chyba = ''): void {
    http_response_code($kod);
    echo json_encode(['ok' => $ok, 'chyba' => $chyba], JSON_UNESCAPED_UNICODE);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') konec(405, false, 'Jen POST.');
if (!empty($_POST['web'])) konec(200, true);                 // past na roboty

$pole = ['sluzba' => 'Služba', 'rozsah' => 'Rozsah', 'misto' => 'Místo', 'termin' => 'Termín', 'vypocet' => 'Výpočet z kalkulačky',
         'jmeno' => 'Jméno', 'telefon' => 'Telefon', 'email' => 'E-mail', 'obec' => 'Obec / adresa', 'popis' => 'Popis'];
$d = [];
foreach ($pole as $k => $n) {
    $v = $_POST[$k] ?? '';
    $v = is_string($v) ? mb_substr(trim($v), 0, 3000) : '';
    $d[$k] = $k === 'popis' ? $v : preg_replace('/[\r\n]+/', ' ', $v);
}
$mail  = filter_var($d['email'], FILTER_VALIDATE_EMAIL) ?: '';
$telOk = strlen(preg_replace('/\D/', '', $d['telefon'])) >= 9;
if (!$telOk && $mail === '') konec(422, false, 'Chybí telefon nebo e-mail.');

$text = "Nová poptávka z webu kopuvezu.cz\n\n";
foreach ($pole as $k => $n) if ($d[$k] !== '') $text .= "$n: {$d[$k]}\n";

$prilohy = [];
$f = $_FILES['fotky'] ?? null;
if ($f && is_array($f['tmp_name'])) {
    $typy = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/heic' => 'heic', 'image/heif' => 'heif'];
    $fi = new finfo(FILEINFO_MIME_TYPE);
    foreach (array_slice($f['tmp_name'], 0, 4, true) as $i => $tmp) {
        if ($f['error'][$i] !== UPLOAD_ERR_OK || $f['size'][$i] > 8 * 1024 * 1024 || !is_uploaded_file($tmp)) { $text .= "\nPozor: jednu fotku se nepodařilo přiložit.\n"; continue; }
        $t = $fi->file($tmp);
        if (isset($typy[$t])) $prilohy[] = [$t, 'fotka-' . (count($prilohy) + 1) . '.' . $typy[$t], file_get_contents($tmp)];
    }
}
$b = 'kv' . bin2hex(random_bytes(12));
$telo = "--$b\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($text));
foreach ($prilohy as [$t, $n, $data])
    $telo .= "--$b\r\nContent-Type: $t; name=\"$n\"\r\nContent-Disposition: attachment; filename=\"$n\"\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($data));
$telo .= "--$b--\r\n";

$hlav = 'From: kopuvezu.cz <' . OD . ">\r\n" . ($mail ? "Reply-To: $mail\r\n" : '') . "MIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary=\"$b\"";
$pred = '=?UTF-8?B?' . base64_encode(mb_substr('Poptávka: ' . $d['sluzba'] . ', ' . $d['misto'] . ', ' . $d['termin'], 0, 100)) . '?=';
// dvě samostatné zprávy: výpadek jedné schránky nezastaví druhou, poptávka projde, když odejde aspoň jedna
$a = mail(KOMU, $pred, $telo, $hlav, '-f' . OD);
$b2 = KOPIE !== '' && mail(KOPIE, $pred, $telo, $hlav, '-f' . OD);
$a || $b2 ? konec(200, true) : konec(500, false, 'E-mail se nepodařilo odeslat.');
