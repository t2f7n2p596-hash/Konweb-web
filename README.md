# odtahnemevas.cz – web

Hotový statický web (HTML, CSS a JavaScript v `index.html`) a jeden PHP skript, který posílá poptávky e-mailem. Nic se nesestavuje.

| Soubor | K čemu je |
|---|---|
| `index.html` | celá stránka: rozcestník, služby, ceník, galerie, asistent, ochrana osobních údajů, souhlas s cookies, měření |
| `poptavka.php` | příjem poptávky z rozcestníku a odeslání e-mailem |
| `.htaccess` | https, www a přesměrování starých adres webu |
| `img/` | fotky, ikona, logo KonWeb |

## Nasazení (Active24, hosting „Firma-16015“)

1. Ve FTP (`ftp.active24.cz`, účet domény odtahnemevas.cz) založte vedle složky `web` složku `web-novy` a nahrajte do ní obsah této větve včetně skrytého `.htaccess`, bez `README.md`.
2. Přejmenujte `web` na `web-stary` (záloha starého WordPressu, databáze zůstává beze změny) a `web-novy` na `web`. Návrat zpět je stejné přejmenování obráceně.
3. PHP 8.2 nebo novější.
4. Poptávky chodí na `j.jezdinsky@email.cz` (`KOMU` v `poptavka.php`). Odesílatel (`OD`) je `info@odtahnemevas.cz`, schránka, která na hostingu existuje, jinak Active24 zprávu neodešle. Druhou adresu pro kopii lze doplnit do `KOPIE`.
5. Pošlete zkušební poptávku přes rozcestník a zkontrolujte, že dorazila (i ve spamu).

Měření (Google Tag Manager `GTM-KV6XL3J9`, Google tag `GT-M38ZBG9P`, Google Ads `AW-826863271`) je převzaté ze starého webu v `CONFIG` ve skriptu na konci `index.html`. Spouští se jen na odtahnemevas.cz a jen se souhlasem z lišty cookies.

## Před spuštěním potvrdit s klientem

- odtahy „do 7 tun“
- ochrana osobních údajů: adresa sídla (web uvádí V Mokřinách 283/8, v Active24 je Hausmannova 3002) a lhůta 1 rok na smazání nevyužitých poptávek

## Úpravy

- ceny: `PRICE` ve skriptu a sekce Ceník v `index.html`
- situace v rozcestníku: `SIT`, vozidla `VEH`, místa `WHERE`
- otázky asistenta: `FAQ`
