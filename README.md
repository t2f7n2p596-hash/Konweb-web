# kopuvezu.cz – web

Hotový statický web (HTML, CSS, JavaScript) a jeden PHP skript, který posílá poptávky e-mailem. Nic se nesestavuje.

| Soubor | K čemu je |
|---|---|
| `index.html` | celá stránka i styly |
| `app.js` | rozcestník, kalkulačka, fotogalerie, asistent, měření |
| `poptavka.php` | příjem poptávky a odeslání e-mailem včetně fotek |
| `.htaccess` | https, www a přesměrování starých adres webu |
| `img/`, `fonts/` | fotky a písma |

## Nasazení (Active24)

1. Nahrajte obsah této větve do kořene webu, včetně skrytého `.htaccess`. `README.md` nahrávat nemusíte.
2. Založte schránku `web@kopuvezu.cz` (odesílatel). Příjemce a odesílatel se mění nahoře v `poptavka.php`.
3. Pošlete zkušební poptávku s fotkou.
4. Kódy Google Analytics a Google Ads doplňte do `CONFIG` na začátku `app.js`. Bez nich se nic neměří a lišta cookies se neukáže.

Odkaz z reklamy může rovnou otevřít službu: `/?sluzba=kontejner` (dále `vykop`, `demolice`, `teren`, `sachty`, `stroj`, `jine`).

## Před spuštěním potvrdit s klientem

- jestli jsou ceny s DPH, nebo bez (`CONFIG.dph` v `app.js`)
- velikosti kontejnerů: 3 m³ / 5 t a 5 m³ / 8 t
- ochrana osobních údajů (konec `index.html`): adresa sídla podle rejstříku a lhůta 1 rok na smazání nevyužitých poptávek

## Úpravy

- ceny: karty v `index.html` (sekce Technika a ceník), `M` a texty `FAQ` v `app.js`
- otázky asistenta: `FAQ` v `app.js`
- nová fotka do galerie: další řádek `<a>` v sekci Fotogalerie v `index.html`
