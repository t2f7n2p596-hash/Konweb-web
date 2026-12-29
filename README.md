# kopuvezu.cz – web

Hotový statický web (HTML, CSS, JavaScript) a jeden PHP skript, který posílá poptávky e-mailem. Nic se nesestavuje.

| Soubor | K čemu je |
|---|---|
| `index.html` | celá stránka i styly |
| `app.js` | rozcestník, kalkulačka, fotogalerie, asistent, měření |
| `poptavka.php` | příjem poptávky a odeslání e-mailem včetně fotek |
| `.htaccess` | https, www a přesměrování starých adres webu |
| `robots.txt`, `sitemap.xml` | podklady pro vyhledávače (po větší změně webu upravit datum v `sitemap.xml`) |
| `img/`, `fonts/` | fotky a písma |

## Nasazení (Active24, nová platforma)

1. Ve FTP (`ftp.active24.cz`) založte vedle složky `web` složku `web-novy` a nahrajte do ní obsah této větve včetně skrytého `.htaccess`, bez `README.md`.
2. Přejmenujte `web` na `web-stary` a `web-novy` na `web`. Návrat zpět je stejné přejmenování obráceně.
3. PHP 8.2 nebo novější.
4. Odesílatel v `poptavka.php` (`OD`) musí být schránka, která na hostingu existuje, jinak Active24 zprávu neodešle. Teď je to `napis@kopuvezu.cz`, stejně jako příjemce (`KOMU`). Druhá adresa pro kopii (`KOPIE`) se doplňuje až na hostingu, aby nebyla ve veřejném repozitáři.
5. Pošlete zkušební poptávku s fotkou.

Měření (Google Analytics, Google Ads, hovory z webu) je převzaté ze starého webu v `CONFIG` na začátku `app.js`. Spouští se jen na kopuvezu.cz a jen se souhlasem.

Odkaz z reklamy může rovnou otevřít službu: `/?sluzba=kontejner` (dále `vykop`, `demolice`, `teren`, `sachty`, `stroj`, `jine`).

## Před spuštěním potvrdit s klientem

- jestli jsou ceny s DPH, nebo bez (`CONFIG.dph` v `app.js`)
- velikosti kontejnerů: 3 m³ / 5 t a 5 m³ / 8 t
- ochrana osobních údajů (konec `index.html`): adresa sídla podle rejstříku a lhůta 1 rok na smazání nevyužitých poptávek

## Úpravy

- ceny: karty v `index.html` (sekce Technika a ceník), `M` a texty `FAQ` v `app.js`
- otázky asistenta: `FAQ` v `app.js`
- nová fotka do galerie: další řádek `<a>` v sekci Fotogalerie v `index.html`
