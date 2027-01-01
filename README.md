# KonWeb – web

Celý web je jeden soubor `index.html` (React 18 + Tailwind přes CDN, font Manrope z Google Fonts). Nepotřebuje žádný build. Běží jako Cloudflare Worker se statickými soubory; odesílání poptávek funguje jen na Cloudflare.

## Spuštění na vlastní doméně (Cloudflare Pages)

1. Přihlaste se na dash.cloudflare.com → **Workers & Pages** → **Create** → záložka **Pages**.
2. Buď **Upload assets** (nahrajete složku s `index.html`), nebo **Connect to Git** (vyberete GitHub repozitář s tímto souborem; build command nechte prázdný, output directory `/`).
3. Po nasazení v projektu otevřete **Custom domains** → **Set up a custom domain** a zadejte svou doménu. Pokud je doména u Cloudflare, DNS se nastaví samo; jinak Cloudflare ukáže záznam (CNAME), který přidáte u registrátora.

Samotný web poběží i na jiném hostingu, ale formuláře by tam potřebovaly vlastní odesílání.

## Formuláře

Poptávky z obou formulářů jdou na `/api/poptavka`. Přijme je `worker/index.js` a pošle e-mailem přes Cloudflare Email Service (zdarma, protože se posílá na ověřenou adresu). Nastavení je ve `wrangler.jsonc`.

- V Cloudflare musí být doména `konweb.cz` zapnutá v Email Service a cílová adresa ověřená v Destination addresses.
- Změna e-mailu: nejdřív novou adresu ověřte v Cloudflare, pak ji přepište ve `worker/index.js` (`LEAD_TO`) i ve `wrangler.jsonc` (`destination_address`).
- Když odeslání selže, návštěvník uvidí chybu s telefonem a důvod je v Cloudflare v záložce Logs u Workeru `konweb-web`.

## Úpravy textů

Texty jsou přímo v `index.html` (otázky rozcestníku v `QUESTIONS`, služby v `SERVICES`, výsledek rozcestníku v `C_PROBLEM` / `DIRECTIONS` / `CHECKS`).

## Rozcestník

Animace u nadpisu (vizitka → web → poptávky) je `HeroScene`, texty na lístečcích jsou v ní v poli `chips`.

Odpovědi jsou dlaždice s obrázkem. Texty jsou v `QUESTIONS` (`s` krátký popisek na dlaždici, `t` plné znění do výsledku), obrázky v `GUIDE_ART` pod stejným klíčem `v`. Výsledek je jedna obrazovka: titulek a věta z `C_PROBLEM`, jedno doporučení z `DIRECTIONS` + `whyFor`, tři body auditu z `CHECKS` a formulář, který nejdřív chce jen adresu webu. Odpovědi i doporučené služby přijdou v e-mailu s poptávkou. Názvy v `SV` musí sedět s názvy v `SERVICES`.

## Reference

Na mobilu se obor vybírá v rozbalovacím seznamu (`RefPicker`), od devíti webů se v něm samo objeví hledání.

Sekce „Weby, které jsme postavili“ (`<doména>/#reference`) se skládá z konstanty `REFERENCE` v `index.html`. Přidání webu:

1. Do složky `reference/` uložte snímky `<název>.webp` (počítač, 1440×900) a `<název>-mobil.webp` (mobil, 540×1169).
2. Do `REFERENCE` přidejte objekt podle stávajících. `skupina` je nadpis v seznamu (například Zdraví a krása), `obor` je položka pod ním, `tint` je světlý odstín barvy klienta pod náhledem.
3. Stejný web doplňte i do statického HTML uvnitř `<div id="root">` a do odpovědi „Můžu vidět něco hotového?“ (je v `ASK`, ve statickém HTML i ve strukturovaných datech).

JBK stavby odkazuje zatím přes `http://`, protože na doméně 28. 12. 2026 ještě nefungovalo zabezpečené připojení. Až poběží, přepište odkaz na `https://` (konstanta i statické HTML).

## Audity klientů

Složka `audity/` obsahuje interaktivní audity klientských webů, každý jako samostatný `index.html`:

- `audity/dermaline/` – audit dermalineclinic.cz, po nasazení na `<doména>/audity/dermaline/`
- `audity/ssps/` – audit ssps.cz (Smíchovská střední), po nasazení na `<doména>/audity/ssps/`
- `audity/sablona/` – šablona na smyšleném klientovi

Nový audit: zkopírujte `audity/sablona/` do `audity/<klient>/` a upravte jen objekt `const AUDIT = { ... }`. Stránky auditů mají `noindex`, takže se neobjeví ve vyhledávačích. Repozitář je ale veřejný, kód auditů si tedy na GitHubu může přečíst kdokoli.

## Logo a favicon

Logo je K se šipkou. Na webu je jako komponenta `Logo` v `index.html` (hlavička a patička), podstránky používají `logo/konweb.svg`. Barvy: tmavá #0F1512 a zelená #047857 na světlém pozadí, bílá a žlutá #FFC94A na tmavém.

Ikony jsou v kořeni repozitáře (`favicon.ico`, `favicon.svg`, `favicon-*.png`, `apple-touch-icon.png`, `android-chrome-*.png`, `site.webmanifest`). Po další výměně ikony zvyšte `?v=2` v `<head>` všech tří stránek, jinak prohlížeče ukážou starou. Google používá favicon ve výsledcích hledání, jako logo firmy bere verzi 512×512. Náhled při sdílení odkazu je `nahled.png` (1200×630).

## Právní stránky

- `zasady-ochrany-osobnich-udaju/` – Zásady zpracování osobních údajů (GDPR), na `<doména>/zasady-ochrany-osobnich-udaju/`
- `obchodni-podminky/` – Základní obchodní podmínky, na `<doména>/obchodni-podminky/`

Odkazy na obě stránky jsou pod tlačítkem formuláře a v patičce `index.html`.

## Asistent v rohu („Zeptejte se“)

Nahradil sekci Časté otázky. Otázky, odpovědi, tlačítka a klíčová slova jsou v konstantě `ASK` v `index.html`, témata v `ASK_THEMES` (každá otázka patří právě do jednoho), první nabídka v `ASK_TOP`. Při psaní našeptává `suggest`. Asistent běží jen v prohlížeči: nic neodesílá ani neukládá a neznámý dotaz předá na telefon nebo formulář. Z věty typu „ze zakázky mi zůstane 10 000 Kč“ spočítá návratnost konverzního balíčku (`payback`; při změně ceníku upravte i tam).

## Před a Po

Malá hra: návštěvník hledá cenu opravy střechy na dvou webech smyšlené firmy. Stránky starého webu jsou v `OLD`, kroky nového v `NEW_STEPS` a `NEW_PRICE`.

## Další obsah a texty pro vyhledávače

Data sekcí jsou v konstantách `LEVERS` (animace k nim v `LeverArt`), `STEPS`, `DEMO` a `PRINCIPLES`. Protože se web vykresluje JavaScriptem a AI vyhledávače ho většinou nespouští, hlavní texty a otázky jsou navíc jako statické HTML uvnitř `<div id="root">` (React ho po načtení nahradí) a otázky i jako strukturovaná data `FAQPage` v `<head>`. Při změně textů upravte všechna místa, ať se neliší.

Mobil má vlastní rozvržení (do 767 px): podrobnosti jsou pod tlačítkem (`Fold`), metodika jsou karty na přejetí prstem (`Swipe`) a co se jinde na stránce opakuje, je skryté třídou `max-md:hidden`. Od 768 px je vidět vše.

Pohyby v pozadí sekcí kreslí komponenta `Pozadi` (`scan`, `build`, `tags`, `click`, `chat`). Vypnutí = smazat její řádek v dané sekci.
