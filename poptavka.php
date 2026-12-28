<?php
/* Příjem poptávky z rozcestníku na odtahnemevas.cz a odeslání e-mailem (hosting s PHP, Active24). */
const KOMU  = 'j.jezdinsky@email.cz';
const KOPIE = '';                       // druhá schránka pro stejnou poptávku (nepovinné)
const OD    = 'info@odtahnemevas.cz';   // musí to být schránka, která na hostingu opravdu existuje, jinak Active24 zprávu neodešle

date_default_timezone_set('Europe/Prague');
header('Content-Type: application/json; charset=utf-8');
function konec(int $kod, bool $ok, string $chyba = ''): void {
    http_response_code($kod);
    echo json_encode(['ok' => $ok, 'chyba' => $chyba], JSON_UNESCAPED_UNICODE);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') konec(405, false, 'Jen POST.');
if (!empty($_POST['web'])) konec(200, true);                 // past na roboty

$pole = ['typ' => 'Typ', 'situace' => 'Co se stalo', 'vozidlo' => 'Vozidlo', 'oblast' => 'Kde', 'misto' => 'Místo / trasa',
         'telefon' => 'Telefon', 'email' => 'E-mail', 'souhlas' => 'Souhlas se zpracováním os. údajů'];
$d = [];
foreach ($pole as $k => $n) {
    $v = $_POST[$k] ?? '';
    $v = is_string($v) ? mb_substr(trim($v), 0, 1000) : '';
    $d[$k] = preg_replace('/[\r\n]+/', ' ', $v);
}
$mail  = filter_var($d['email'], FILTER_VALIDATE_EMAIL) ?: '';
$telOk = strlen(preg_replace('/\D/', '', $d['telefon'])) >= 9;
if (!$telOk && $mail === '') konec(422, false, 'Chybí telefon nebo e-mail.');
if ($d['souhlas'] !== 'ano') konec(422, false, 'Chybí souhlas se zpracováním osobních údajů.');

$text = "Nová poptávka z webu odtahnemevas.cz\n\n";
foreach ($pole as $k => $n) if ($d[$k] !== '') $text .= "$n: {$d[$k]}\n";
$text .= "\nOdesláno: " . date('j. n. Y H:i') . "\n";
if ($telOk) $text .= "\nZavolat zpět: " . $d['telefon'] . "\n";

$hlav = 'From: odtahnemevas.cz <' . OD . ">\r\n" . ($mail ? "Reply-To: $mail\r\n" : '')
      . "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64";
$pred = '=?UTF-8?B?' . base64_encode(mb_substr('Poptávka: ' . $d['typ'] . ' – ' . $d['situace'] . ', ' . $d['oblast'], 0, 100)) . '?=';
$telo = chunk_split(base64_encode($text));
// dvě samostatné zprávy: výpadek jedné schránky nezastaví druhou, poptávka projde, když odejde aspoň jedna
$a  = mail(KOMU, $pred, $telo, $hlav, '-f' . OD);
$b2 = KOPIE !== '' && mail(KOPIE, $pred, $telo, $hlav, '-f' . OD);
$a || $b2 ? konec(200, true) : konec(500, false, 'E-mail se nepodařilo odeslat.');
