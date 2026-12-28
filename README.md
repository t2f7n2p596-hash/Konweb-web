# odtahnemevas.cz – web

Hotový statický web (HTML, CSS a JavaScript v `index.html`) a jeden PHP skript, který posílá poptávky e-mailem. Nic se nesestavuje.

| Soubor | K čemu je |
|---|---|
| `index.html` | celá stránka: rozcestník, služby, ceník, galerie, asistent, ochrana osobních údajů, souhlas s cookies, měření |
| `poptavka.php` | příjem poptávky z rozcestníku a odeslání e-mailem |
| `.htaccess` | https, www a přesměrování starých adres webu |
| `img/` | fotky, ikona, logo KonWeb |

## Nasazení (Active24, hosting „Firma-16015“, starší platforma)

Nasazeno 28. 12. 2026 přes bezplatnou shell konzoli z administrace Active24 (odtahnemevas.cz → Konzole).

- Web běží ze složky `~/odtahnemevas.cz/www` (ne `web` jako u KopuVezu). Složka domény je jen pro čtení, vedle `www` nejde nic založit.
- Záloha starého WordPressu: `~/zaloha-odtahnemevas-www.tar.gz` (370 MB, mimo web). Databáze WordPressu zůstala beze změny. Návrat: vyprázdnit `www` (kromě `.well-known`) a `tar -xzf ~/zaloha-odtahnemevas-www.tar.gz -C ~/odtahnemevas.cz`.
- Nová verze: stáhnout zip této větve z GitHubu, obsah (bez `README.md`) nakopírovat do `www`.
- Poptávky chodí na `j.jezdinsky@email.cz` (`KOMU` v `poptavka.php`), odesílatel `info@odtahnemevas.cz`. Druhou adresu lze doplnit do `KOPIE`.

Měření (Google Tag Manager `GTM-KV6XL3J9`, Google tag `GT-M38ZBG9P`, Google Ads `AW-826863271`) je převzaté ze starého webu v `CONFIG` ve skriptu na konci `index.html`. Spouští se jen na odtahnemevas.cz a jen se souhlasem z lišty cookies.

## Před spuštěním potvrdit s klientem

- odtahy „do 7 tun“
- ochrana osobních údajů: adresa sídla (web uvádí V Mokřinách 283/8, v Active24 je Hausmannova 3002) a lhůta 1 rok na smazání nevyužitých poptávek

## Úpravy

- ceny: `PRICE` ve skriptu a sekce Ceník v `index.html`
- situace v rozcestníku: `SIT`, vozidla `VEH`, místa `WHERE`
- otázky asistenta: `FAQ`
