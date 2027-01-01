# Akčná plechovka ⚡

Statická stránka, ktorá 2× denne automaticky prečíta letáky Kauflandu, Billy, Lidla a COOP Jednoty a pošle e-mail odberateľom, keď sú **Monster, Red Bull, Hell alebo Semtex** v akcii. Na [/samo](https://energetaky.matusep.me/samo/) („Zľavy pre Samka“) ukazuje **sirupy Zlatá studňa a Caprio**, aj na ne sa dá prihlásiť odber e-mailom. Vlajkami v úvode sa dá prepnúť na **české obchody** ([/cz/](https://energetaky.matusep.me/cz/), po česky, len energeťáky). Celé to beží zadarmo, bez servera:

| Čo | Kde |
|---|---|
| Kontrola letákov 2× denne | **GitHub Actions** ([.github/workflows/site.yml](.github/workflows/site.yml)) |
| Stránka na energetaky.matusep.me | **GitHub Pages** |
| Odberatelia, potvrdenie odberu, odhlásenie, odosielanie e-mailov | **Brevo** (zoznam pre každú značku) |
| Nájdené akcie | [data/deals.json](data/deals.json) v repozitári (verejné ceny, žiadne osobné údaje) |

## Ako to funguje

1. GitHub Actions spustí `npm run check`:
   - **Kaufland:** prečíta [prehľad akciových výrobkov](https://predajne.kaufland.sk/aktualna-ponuka/prehlad.html) za aktuálny aj budúci týždeň.
   - **BILLA:** zo stránky [aktuálny leták](https://www.billa.sk/letaky-a-akcie/aktualny-letak) stiahne PDF (len do pamäte, na disk sa neukladá) a prečíta z neho ceny. Rovnaký leták sa druhýkrát nesťahuje.
   - **Lidl:** zo [sitemapy produktov](https://www.lidl.sk/p/export/SK/sk/product_sitemap.xml.gz) vyberie potraviny so značkou v názve a z ich stránok zoberie cenu, prečiarknutú cenu a platnosť ([src/sources/lidl.js](src/sources/lidl.js)). Akciu, ktorú Lidl dá len do PDF letáku bez stránky produktu, nezachytí.
   - **COOP Jednota:** z [letákov](https://www.coop.sk/letaky) (len celoslovenské, nie regionálne) stiahne PDF a cenu berie, len ak sedí s jednotkovou cenou za liter ([src/sources/coop.js](src/sources/coop.js)). Letáky, ktoré Coop zverejní len v prehliadači Adobe InDesign (indd.adobe.com), sa čítajú z PDF, ktoré ten prehliadač ponúka na stiahnutie.
   - **Sirupy:** len **Zlatá studňa** (Samkova obľúbená, má na karte zlatú hviezdičku) a **Caprio** zo všetkých štyroch obchodov ([src/brands.js](src/brands.js), `SYRUP_BRANDS`). Iný sirup sa zahodí.
   - **Len energeťáky:** produkt so značkou, ktorý nie je nápoj (napr. hračka „Lupilo Monster Truck“ z Kauflandu), sa zahodí ([src/brands.js](src/brands.js), `NOT_DRINK`). Už uložené takéto akcie sa pri ďalšej kontrole aj pri zostavení stránky vyhodia.
   - Keď sa zmení, čo sa z PDF letákov číta, zvýš `PDF_PARSER` v [src/check.js](src/check.js) a už prečítané letáky sa prečítajú znova.
   - **Tesco** sa nedá: jeho weby automatický prístup blokujú (HTTP 403 aj na robots.txt) a obchádzať to nebudeme.
   - Akcie, ktorým skončila platnosť, sa hneď zmažú.
   - **České obchody** sú popísané nižšie.
2. Pre nové akcie pošle cez Brevo kampaň na zoznam danej značky (Monster, Red Bull, Hell, Semtex, Zlatá studňa, Caprio).
3. Uloží `data/` do repozitára a nasadí stránku z `dist/` na GitHub Pages.

Po pushnutí kódu alebo zmene `data/hidden.json` sa stránka len znova zostaví, bez kontroly a bez e-mailov. Kontrolu hneď spustíš v záložke **Actions → Kontrola letákov a stránka → Run workflow**.

### České obchody

- Nastavenie trhov je v [src/markets.js](src/markets.js), texty oboch jazykov v [src/texts.js](src/texts.js). Česká akcia má v `data/deals.json` pole `"market": "cz"`.
- **Kaufland a Lidl** sa čítajú rovnako ako slovenské, len z českých webov.
- **BILLA a Albert** ([src/sources/czLeaflets.js](src/sources/czLeaflets.js)) majú letáky v PDF. Cena sa berie, len ak sedí s jednotkovou cenou a objemom („1 l = 65,80 Kč“ × 0,5 l). Albert má zvlášť leták pre supermarkety a hypermarkety; ak je akcia len v jednom, je to pri nej napísané.
- **Nečíta sa:** Tesco (HTTP 403), Globus (robots.txt zakazuje letáky) a Penny (leták nemá ceny v použiteľnej podobe).
- **Ktorý trh sa ukáže:** kto klikol na vlajku, tomu si výber zapamätá prehliadač (`localStorage`). Inak rozhodne časové pásmo a jazyk prehliadača ([public/app.js](public/app.js), `pickMarket`): Česko → `/cz/`, všetci ostatní → slovenské obchody. IP adresa sa nezisťuje, GitHub Pages to nevie a cudzej službe ju neposielame.
- **Odber e-mailom pre české obchody** je pripravený, ale vypnutý. Zapneš ho takto: v Brevo vytvor štyri nové zoznamy (Monster CZ, Red Bull CZ, Hell CZ, Semtex CZ), povoľ ich vo formulári a ich ID doplň v [site.config.json](site.config.json) do `cz-monster`, `cz-redbull`, `cz-hell`, `cz-semtex`. Kým sú tam nuly, stránka ukazuje „Již brzy“ a o českých akciách sa nič neposiela.

### Noví odberatelia

Kampaň o akcii odchádza len raz. Kto sa prihlási neskôr, dostane do hodiny **uvítací e-mail s akciami, ktoré už dostali ostatní** ([.github/workflows/welcome.yml](.github/workflows/welcome.yml), [src/welcome.js](src/welcome.js)). Program v Brevo zapíše kontaktu atribút `UVITANE`, aby uvítanie nedostal dvakrát, a na rozoslanie použije pomocný zoznam „Uvítanie – značka (automaticky)“. Ten nemaž. API kľúč na to potrebuje oprávnenie **Contacts = All**.

### Zle prečítaná akcia

Skopíruj jej `"id"` z [data/deals.json](data/deals.json) do [data/hidden.json](data/hidden.json), napr. `["billa:d07afa74f7:1:redbull:100"]`. Stačí to upraviť priamo na GitHube cez ikonu ceruzky. Stránka sa do minúty aktualizuje a o akcii nikto nedostane e-mail.

### Poistky

- Ak kontrola naraz nájde viac ako 10 nových akcií, e-maily sa nepošlú. Pravdepodobne ide o chybu, skontroluj `data/deals.json`.
- Billa cena sa overuje voči bežnej cene a percentu zľavy (±10 %). Ak nesedí, akcia sa nepridá.
- Značky majú prísne vzory, aby napr. „Hellmann´s“ nebol Hell ([src/brands.js](src/brands.js)). Semtex a sirupy majú vlastné ilustračné fotky ([public/img/cans/](public/img/cans/)); kým nepríde akcia s reálnou fotkou z obchodu, ukáže sa tá.
- Bez `BREVO_API_KEY` beží kontrola naostro, ale e-maily nepošle a len vypíše, čo by poslala.

### E-maily a zdieľanie

- Šablóna e-mailov je v [src/brevo.js](src/brevo.js) a vyzerá ako stránka. Je z tabuliek a vložených štýlov, lebo inak ju Outlook a Gmail rozbijú. Obrázky berie zo stránky ([public/img/email/](public/img/email/), PNG/JPG, lebo WebP Outlook nezobrazí).
- Náhľad pri zdieľaní odkazu je [public/og.jpg](public/og.jpg) (1200×630). Popis pod ním sa pri každom zostavení stránky prepíše podľa aktuálnej akcie.

### Slušné sťahovanie dát

- Číta sa len verejný obsah, ktorý robots.txt nezakazuje. Program sa predstavuje ako `AkcnaPlechovkaBot/1.0` s kontaktom.
- Kontrola beží 2× denne. **Nič sa neobchádza:** pri CAPTCHA, 403 alebo 429 sa kontrola obchodu zastaví a v logu Actions je chyba.
- Pri akciách z PDF letákov (BILLA, COOP Jednota) sa fotka produktu vytiahne priamo z letáku: BILLA má produkty v dlaždiciach, berie sa najväčší farebný obrázok z dlaždice s názvom; COOP dlaždice nemá, pri sirupoch sa berie farebný obrázok tesne pri názve a energeťáky ukážu ilustračnú fotku značky ([src/sources/pdfImages.js](src/sources/pdfImages.js)). Kde sa fotka nenájde, ukáže sa ilustračný obrázok.
- Z letákov sa ukladajú len fakty (produkt, cena, platnosť) s odkazom na originál, nie texty letákov.
- Pri akcii z Kauflandu a Lidla sa stiahne fotka produktu z ich verejnej ponuky do `data/img/` a zmaže sa spolu s akciou ([src/images.js](src/images.js)). BILLA fotky neposiela, tam stránka ukáže ilustračnú fotku klasickej plechovky značky ([public/img/cans/](public/img/cans/)).

## Nastavenie (raz)

1. **Brevo:**
   - Vytvor zoznamy pre každú značku: Monster, Red Bull, Hell, **Semtex**, **Zlatá studňa**, **Caprio**.
   - Vytvor prihlasovací formulár (alebo dva: energeťáky a sirupy) s double opt-in a presmerovaniami na `https://energetaky.matusep.me/skontroluj-email/` a `/odber-aktivny/`.
   - Vygeneruj API kľúč a v Security vypni blokovanie neznámych IP, lebo GitHub Actions majú zakaždým inú IP.
2. **[site.config.json](site.config.json):** doplň `operatorName`, `brevo.formUrl` (adresa `action` z Brevo formulára) a ID zoznamov v `brevo.lists` (`monster`, `redbull`, `hell`, `semtex`, `zlatastudna`, `caprio`). Značka s ID `0` je na stránke vidieť s nápisom „Čoskoro“, ale nedá sa vybrať. Formulár v Brevo musí mať všetky tieto zoznamy povolené, inak ich odoslanie ignoruje.
3. **GitHub → Settings:**
   - **Secrets and variables → Actions:** pridaj secret `BREVO_API_KEY`.
   - **Pages:** Source = *GitHub Actions*, Custom domain = `energetaky.matusep.me`, zapni *Enforce HTTPS*.
4. **Namecheap DNS:** CNAME `energetaky` → `matusep.github.io` (`matusep.me` zostáva portfóliu).

## Lokálne

```bash
npm install
npm run check     # skutočná kontrola letákov (bez BREVO_API_KEY nič neodošle) + zostavenie
npm run build     # len zostavenie stránky z data/
npm run preview   # náhľad na http://localhost:3000
```

Lokálnu kontrolu púšťaj len na skúšanie. Zmeny v `data/` necommituj, inak sa pobijú s automatickými commitmi z Actions. Vrátiš ich cez `git checkout data`.

## Právne a bezpečnostné veci

- **GDPR:**
  - Zoznam odberateľov je **len v Brevo** (EÚ), nie na stránke ani v repozitári.
  - Súhlas je dvojstupňový (double opt-in) a vyžaduje sa vek 18+, keďže letáky pri energeťákoch uvádzajú „Nie je vhodné pre deti a mládež do 18 rokov“.
  - Odhlásenie jedným klikom je v každom e-maile. Brevo pridáva aj hlavičku `List-Unsubscribe`.
  - Zásady ochrany súkromia uvádzajú Brevo aj GitHub Pages ako sprostredkovateľov.
- **Stránka:** bez cookies a analytiky. Jediný skript je vlastný [public/app.js](public/app.js) na animácie (nič nesleduje, bez neho je obsah normálne viditeľný). Má prísnu Content-Security-Policy a formulár smie odosielať len na Brevo. Písmo Schibsted Grotesk (SIL OFL) je v [public/fonts/](public/fonts/), stránka nevolá Google Fonts.
- **Ochranné známky:** názvy sa používajú len na pomenovanie produktov, logá ani grafika značiek neoznačujú túto službu. Na každej stránke aj v e-mailoch je upozornenie „nie sme prepojení“.
- **Fotky:** stena plechoviek v úvode ([public/img/brands/wall/](public/img/brands/wall/)) sú orezané fotky Oto Zapletala z Wikimedia Commons (CC BY-SA 4.0), autor je uvedený v pätičke. Produktové fotky v [public/img/cans/](public/img/cans/) (Red Bull a Monster z CDN Kauflandu, Hell z hellenergy.com, s odstráneným pozadím) a fotky akcií z Kauflandu sú z verejnej ponuky obchodov a výrobcov; v podmienkach je ponuka ich odstránenia na požiadanie.
- **Tajomstvá:** jediné je `BREVO_API_KEY` v GitHub Secrets, v kóde nie je nič.
- Toto nie je právne poradenstvo. Obchody môžu automatické čítanie zakázať vo svojich podmienkach. Ak by sa ozvali, kontrolu daného obchodu vypni.
