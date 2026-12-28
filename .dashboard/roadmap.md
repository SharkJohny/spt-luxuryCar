# Roadmap

## Darčeková poukážka (fáze 1 — frontend UI + XML produkty, bez backendu)
Zdroj: `luxusnerohoze-dev/darcekova-poukazka` (privátne repo). Rozsah zúžený s klientom:
žiadny Cloudflare Worker/D1/PDF/email — všetko beží v Shoptete. Hodnota = 5 "mincí"
100/200/300/400/500 €, vlastná suma sa skladá kombináciou po 100 €. Plán:
`/Users/sharkjohny/.claude/plans/mossy-nibbling-eagle.md`.
- [x] Analýza zdrojového repa (frontend `konfigurator.jsx`/`index.html`, backend, Shoptet glue)
      a rozsahu s klientom — backend úplne mimo, XML produkty namiesto floating custom sumy
- [x] `assets/js/voucher-konfigurator/` — port konfigurátora (vzor truck-konfigurator):
      `pricing.js` (hodnoty, `decomposeToCoins`), `cart.js` (napojenie na košík),
      `styles.js` (scoped CSS pod `#lcd-voucher-root`, `vch-`/`gv-` prefixy),
      `konfigurator.jsx` (React UI, texty zmiernené — žiadny sľub automatického PDF/5 min),
      `index.jsx` (`isVoucherPage`, `mountVoucherConfigurator`, ErrorBoundary)
- [x] Texty upravené: PRESET_VALUES 100–500, vlastná suma krokovaná po 100 € (100–2000 €),
      rozklad na mince zobrazený zákazníkovi (`CoinsBreakdown`), doručenie = "kód emailom
      po spracovaní objednávky" (nie sľub konkrétneho PDF/5 minút — backend neexistuje)
- [x] `voucher/build-voucher-xml.mjs` → `voucher/dist/voucher-products.xml`: 1× master
      (VOUCHER, visible, cena 0,01 €) + 5× mincí (VOUCHER-100…500, `VISIBILITY=detailOnly`
      — dostupné cez URL pre košík, ale nezobrazia sa v katalógu/vyhľadávaní); zľavy/kupóny
      na minciach vypnuté. Validuje proti `docs/shoptet-products-complete-v10.rng`
- [x] `productPage.js`: import + `isVoucherPage()`/`mountVoucherConfigurator()` výnimka v
      `initProduct` (vzor truck — plný takeover, `return`)
- [x] `package.json`: skripty `voucher:product` (build+validácia XML), `voucher:test` (mount test)
- [x] `assets/js/voucher-konfigurator/test-voucher-mount.mjs` (`yarn voucher:test`) — OK
- [x] `yarn build:once` — voucher modul zabundlovaný do `luxuryCar.js` bez chýb
- [ ] **RIZIKO — over pred nasadením:** napojenie na košík (`cart.js`) používa skryté
      `<iframe>` + natívny klik na `.add-to-cart-button` (žiadny reverse-engineering
      interného Shoptet AJAX API) — potrebné doplniť/overiť na živom webe:
      1) `COIN_URLS` v `cart.js` (reálne slugy 5 mincí PO importe XML — Shoptet ich
         generuje z NAME, nedajú sa predpovedať vopred),
      2) `CART_URL` (skutočná URL košíka),
      3) `AMOUNT_INPUT_SELECTORS`/`ADD_BUTTON_SELECTOR` (ak sa líšia od predpokladu)
- [ ] Naimportovať `voucher/dist/voucher-products.xml` do Shoptetu, over VAT sadzbu (teraz 21 %)
- [ ] Vytvoriť/pomenovať stránku poukazu v Shoptet adminovi, zladiť slug s `isVoucherPage()`
      (predpoklad `/darcekova-poukazka/`)
- [ ] Vizuálne overiť konfigurátor na živom webe (desktop + mobil), otestovať golden path
      (200 €, 700 € zložené z viacerých mincí) — pridanie do košíka, súčet, checkout
- [ ] Mimo fázy 1 (samostatný plán neskôr): uplatnenie/doručenie unikátnych kódov —
      zatiaľ rieši admin ručne cez Shoptet zľavové kupóny

## Vzorkovník → Shoptet (pasteable HTML)
- [x] Analýza klientskeho repa `luxusnerohoze-dev/vzorky` (zdroj, obrázky, runtime deps)
- [x] Build pipeline `vzorky/build-vzorky.mjs` (sharp resize + esbuild JSX→JS)
- [x] Inline React (UMD z node_modules) — odstránený unpkg/Babel CDN
- [x] Inline base64 obrázky (len 48 referencovaných, downscale) — žiadne externé cesty
- [x] Scopnuté CSS pod `#lcd-vzorky-root` + guard proti dvojitému mountu
- [x] `fetch-source.sh` + npm scripty (`vzorky:fetch`, `build:vzorky`, `vzorky:test`)
- [x] jsdom mount test — 0 runtime chýb, 49 base64 img, order math OK
- [x] Výstup `vzorky/dist/vzorky-shoptet.html` (~2.7 MB), pripravený na vloženie
- [x] Fix: celý blok prepísaný na čisté ASCII (\uXXXX) — opravená rozsypaná diakritika
- [x] Klient doplnil fotky `2.vrstva/new/Lux_color_14/15/16.png` (commit `de70531`,
      8.5.2026) → `yarn vzorky:fetch` (opravený `mapfile`→portable read loop pre bash 3.2
      + `Accept: application/vnd.github.raw` namiesto base64 `content`, ktorý má na GH API
      1MB limit — fotky boli 14-18MB) + `yarn build:vzorky` → placeholder v
      `dist/vzorky-shoptet.html` nahradený reálnymi náhľadmi, `yarn vzorky:test` OK
- [ ] Klient: vložiť blok do Shoptet stránky a vizuálne overiť

## Vzorkovník — JS výnimka v HLAVNOM kóde (vizuálny vzorkovník napojený na košík)
Pôvodný pokus (mount celého standalone React bloku s base64) ZAMIETNUTÝ — rozbíjal
bundle. Nová, čistá implementácia:
- [x] `assets/js/vzorky-konfigurator/index.js` — vanilla (žiadny React/base64),
      nájde 45 surcharge `<select>`-ov (ID z `data-parameter-name` „(S-1)"), skryje
      natívne riadky, zoskupí do 4 sérií POD SEBA, vyrenderuje mriežku dlaždíc;
      klik → set `<select>` na „Chcem/Nechcem" + `change` → Shoptet ráta zálohu
- [x] Swatch obrázky cez CDN: `vzorky/build-swatch-assets.mjs` (`yarn vzorky:swatches`)
      optimalizuje 42 fotiek do `assets/img/vzorky/<ID>.jpg` (1.1 MB), CI ich mirroruje
      na CDN — **žiadny base64 bloat** (bundle ostáva 10.4 MB)
- [x] Manifest `assets/js/vzorky-konfigurator/swatch-data.js` (45 položiek, ~3 KB)
- [x] `productPage.js`: import + `isVzorkyConfiguratorPage()` (slug /vzorkovnik-dragonskin
      al. H1) + výnimka v `initProduct` (vzor truck)
- [x] FIX umiestnenia: selecty hľadané cez `.surcharge-parameter` + `data-parameter-name`;
      mount do PRAVÉHO stĺpca `.p-info-wrapper` ZA `<table>` surcharge parametrov (nie cez
      celú šírku) → cena/množstvo/„Pridať do košíka" ostávajú, e-shop funguje normálne
- [x] FIX „JS sa nespúšťa / overlay visí": odstránený `return` po mountVzorkyConfigurator.
      Truck má `return` (nahrádza celú stránku), ale vzorkovník je NORMÁLNY produkt →
      initProduct musí dobehnúť do konca (inak sa nedokončí init stránky a overlay ostane).
      Overené proti reálnemu DOM (stiahnuté live HTML): mount bez výnimky, 45 dlaždíc,
      root v `.p-info-wrapper`, 4 natívne riadky skryté
- [x] MULTI-SELECT: každá vzorka = vlastný yes/no parameter → dá sa vybrať
      ľubovoľný počet vzoriek (aj viac v jednej sérii), opätovný klik ruší len daný výber
- [x] `productPage.js`: príznak `isVzorky` vypína generátory autokoberec-konfigurátora
      (`createModelInfo`, `priplatky` = upsale/kroky, cenové bannery) na vzorkovníku —
      bez `return` (odhalenie stĺpca/cena/košík bežia ďalej, stránka nevisí).
      `createModelInfo` má aj vlastný guard (bráni globálnemu `.position-wrap` klik handleru)
- [x] UI ako konfigurátor: série = AKORDEONY (zlatý gradient header `#c5a44e→#a8893a`,
      'Exo 2', číslo kroku, počítadlo vybraných, šípka; single-open, 1. otvorený default).
      Vlastné `.lcd-vz-*` triedy (nie `.position-wrap`) → bez väzby na auto-konfigurátor
- [x] NÁHĽADY (neobjednávateľné) podľa návrhu: Lux Color bez parametra sa zobrazia ako dlaždice
      so štítkom „Neposiela sa“, nejdú vybrať; LUX-10 zvýraznená „Posielame“ (zelená)
- [x] REKAPITULÁCIA objednávky = tmavá karta podľa návrhu (#2E1810 + zlaté akcenty):
      počet vzoriek + vratná záloha spolu, zoznam „ID — séria: farba“, live update, prázdny/plný stav
- [x] Zaokrúhlenie ZOBRAZENEJ ceny na celé eurá (`normalizePrices`/`watchPrices` v index.js):
      admin base 0,01 € (Shoptet inak produkt nezobrazí) → zákazník vidí 0 € / 5 € / 10 €…
      Beží pri mounte aj po každej zmene (MutationObserver). Mení len zobrazenie, nie cenu objednávky.
- [x] DLAŽDICE podľa návrhu: full-bleed obrázky bez paddingu (`.lcd-vz-thumb-wrap` štvorec,
      `object-fit:cover`, štítky stavu ako prekryv na obrázku, názov farby pod ním); mriežka
      max 5 v rade (`repeat(5,1fr)`, mobil 3); v každej sérii PRVÁ dlaždica „Nechcem"
      (`buildSkipTile`) — aktívna keď nič nevybrané, klik zruší celý výber série
- [x] Integračný jsdom test `vzorky/test-konfigurator.mjs` (`yarn vzorky:test`) — 45/45 OK:
      akordeony + single-open toggle, multi-select v sérii aj naprieč, náhľady (15× neobjednávateľné,
      klik nič nerobí), LUX-10 „Posielame“, rekapitulácia (počet/záloha/poradie/formát položky),
      zaokrúhlenie ceny (0,01 €→0 €, 5,01 €→5 €), skip dlaždice (4×, prvá v mriežke, aktivita
      podľa výberu, klik zruší len danú sériu)
- [x] FIX „vyberateľné aj to, čo nemá ísť vybrať": objednávateľnosť je teraz
      AUTORITATÍVNE z manifestu (`orderable` flag), nie z prítomnosti `<select>` v DOM-e.
      `build-swatch-assets.mjs` nesie `orderable` do `swatch-data.js` (30 orderable /
      15 náhľadov); `index.js` `isOrderableId()` → náhľad sa nedá vybrať, ani keď preň
      Shoptet vystaví parameter (poistne držaný na „Nechcem"). Regresný test
      v `test-konfigurator.mjs` (LUX-01 so selectom ostáva náhľad). 46/46 OK, bundle rebuilt.
- [x] LUX-14/15/16: fotky doplnené do `vzorky/images/web/2.vrstva/new/`,
      `yarn vzorky:swatches` vygeneroval `assets/img/vzorky/LUX-{14,15,16}.jpg`
      (42→45 súborov) + zapísal manifest, `yarn vzorky:test` OK (nezmenené počty
      dlaždíc/náhľadov, LUX-14/15/16 ostávajú `orderable:false`)
- [x] Poradie sérií zmenené na Diamond ako 1. voľba: `order` pole v `index.js`
      (`["diamond","stripe","hexa","second"]`) + `SERIES` v `build-swatch-assets.mjs`
      zosúladené s `vzorky/src/konfigurator.jsx` (klientský zdroj mal Diamond už
      prvý v akordeóne). Testy (`test-konfigurator.mjs`) prepísané na nové
      očakávané poradie (akordeóny aj rekapitulácia), `yarn vzorky:test` OK
- [ ] DEPLOY na produkciu: `luxuryCar.js` tam teraz 404-uje → výnimka beží len v deve.
      Treba commit+push (CI rebuild+SFTP mirror) alebo manuálny upload bundla+`assets/img/vzorky/`
- [ ] Vizuálne overiť v deve na /vzorkovnik-dragonskin---objednavka-vzoriek

## Vzorkovník ako Shoptet PRODUKT (SURCHARGE_PARAMETER)
- [x] v1: 30 samostatných yes/no parametrov — kedysi zamietnuté
- [x] v4: **4 vrstvy = 4 parametre** (farby ako hodnoty +5 €) — problém: parameter je single-select, z vrstvy šlo vybrať len 1 farbu
- [x] v5: každá vzorka = samostatný yes/no parameter (Nechcem 0 € / Chcem +5 €) → viac vzoriek naraz
- [x] v6 (FINAL): LEN OBJEDNÁVATEĽNÉ vzorky = parameter — **30 parametrov** (Stripe 8 + Hexa 3 +
      Diamond 18 + 2.vrstva len LUX-10). Ostatné Lux Color (15×) sú v konfigurátore len náhľady
      (orderable:false v `konfigurator.jsx`), nemajú parameter → nedajú sa objednať
- [x] Zdroj farieb = repo konfigurátor (rozhodnutie klienta)
- [x] Bez fotiek pri voľbách (stačia príplatkové parametre)
- [x] `vzorky/dist/vzorky-product.xml` validuje proti RELAX NG (`yarn vzorky:product`)
- [ ] Potvrdiť VAT na vratnej zálohe (teraz 21 %, deposit môže byť 0 %)
- [ ] Naimportovať do Shoptetu cez XML import a overiť parametre v košíku

## Truck konfigurátor — re-sync z klienta + mobilná verzia
- [x] DESKTOP update z klienta (`luxusnerohoze-dev/konfigurator` origin/master): 3-way
      git merge (base=abad847 → theirs=origin/master) na spt `konfigurator.jsx` —
      prinieslo klientove UX zmeny (scroll-once `*Scrolled`, galéria fotiek `activePhoto`,
      odstránený auto-advance, door-lemovanie sync) a zachovalo spt adaptácie (React import,
      DOM-pricing, syncToShoptet, add-to-cart, export). 2 triviálne konflikty vyriešené.
- [x] PHONE verzia (`phone/konfigurator.jsx`) zapojená ako `konfigurator.phone.jsx` —
      rovnaké Shoptet adaptácie aplikované scriptom (pricing/sync/state shape identický s desktopom).
- [x] FIX TDZ bug v klientovom phone kóde: auto-scroll useEffect referencoval `step1Done`
      v deps PRED jeho deklaráciou → presunutý za deklaráciu.
- [x] Viewport switch v `index.jsx`: `matchMedia(max-width:768px)` → phone, inak desktop (mount-time).
- [x] Smoke test `assets/js/truck-konfigurator/test-truck-mount.mjs` (`yarn truck:test`):
      obe verzie mountujú bez runtime chýb + renderujú DOM. OK.
- [x] Bundle: base64 obrázky von z bundla → **19.7MB → 1.5MB** (aj pôvodný desktop
      externalizovaný). `truck/build-truck-images.mjs` (`yarn truck:images`, beží v build:once
      a v CI) vytiahne 174 unikátnych obrázkov (dedup desktop+phone) do `assets/img/truck/`
      a vygeneruje `konfigurator*.gen.jsx` (base64→URL `…/upload/assets/config/truck/`).
      Zdrojové `konfigurator*.jsx` ostávajú s base64 (čistý re-sync); `index.jsx` bundluje .gen.
      IMG_BASE = `https://www.luxurycardesign.cz/user/documents/upload/assets/config/`
      (file manager NIE je zdieľaný medzi doménami: truck = .cz, vzorky = .sk).
- [x] ⬆️ Obrázky nahraté klientom do Shoptet (.cz) `assets/config/` — overené všetkých 174/174 = HTTP 200.
- [ ] Vizuálne overiť desktop aj mobil na reálnom truck produkte (cena/sync/košík).
- [ ] Breakpoint 768px doladiť podľa reálneho zariadenia (tablet teraz dostáva desktop).

## Konfigurátor — redesign kroku "Autokoberce do kufra" podľa návrhu (2.7.2026)
- [x] `lcdTrunkCardsRedesign()` v `configurator-enhance.js`: split textu karty na
      titulok + podtitulok, save badge s percentom (−66 % / −58 % z data-recommended),
      NECHCEM podtitulok "Ponechať kufor prázdny" + poznámka "Bez zľavy na tento doplnok",
      badge "★ Najobjednávanejšie" na PREMIUM karte (SK/CZ lokalizácia)
- [x] SCSS `_productPage.scss`: horizontálne karty (obrázok 38 % vľavo, object-fit cover),
      veľká cena s prečiarknutou RRP, zelený save badge, ✓ krúžok na aktívnej karte,
      NECHCEM grayscale obrázok; mobilná verzia (≤768px)
- [x] jsdom test logiky (3 karty, percentá sedia s návrhom) + `yarn build:once` OK
- [x] Presné gradienty podľa spec od Michala (2.7.2026): hlavička kroku
      135deg #d9bb6b→#b98f36; badge Najobjednávanejšie 135deg #e2c163→#b98f36;
      zelená (save lišta + všetky flow CTA vrátane potvrdiť — klientove pravidlo
      jednotnej zelenej) 135deg #34a865→#238049, hover #2f9a5c→#1e7241
- [ ] Zlatý oddeľovač pod názvom (90deg #e2c163→#b98f36) — čaká na upresnenie,
      pod ktorým názvom má byť (v dodanom výreze návrhu nie je vidieť)
- [x] Hlavička akordeónu: číslo kroku v tmavom štvorčeku (#1d1911, JS wrap
      `lcdWrapStepNumbers()` — samoopravný voči `.text()` prepisu z productPage.js),
      tmavý titulok #1f1a10 weight 800, malá tmavá šipka; výška 48px desktop /
      40px mobil (rešpektuje max-height 50/42px zbaleného kroku); jsdom test OK
- [ ] Vizuálne overiť na reálnom produkte (desktop + mobil) a odladiť podľa návrhu

## Konfigurátor — UX revízia „aby neskákal" (8.7.2026)
- [x] FIX ceny: updateUpsale nastavoval surcharge select bez trigger("change") —
      livePrice cenu pri výbere kobercov/boxov do kufra vôbec neprepočítal;
      doplnený trigger aj v close/none handleroch boxov (productPage.js)
- [x] Scroll engine (configuratorEngine.js): zarovnanie na VRCH kroku namiesto
      centrovania; „pohodlná zóna" (krok viditeľný hore = žiadny scroll);
      jeden smooth scroll namiesto čakania 1.4s + instant teleport + korekcia
- [x] Anti-jump kotva v lcdGoToStep: po zavretí krokov nad viewportom instantná
      kompenzácia scrollTop o deltu — cieľ opticky nedrgne
- [x] K3→kufor auto-advance: 350ms pauza (user vidí označenie výberu), inline
      max-height zámok skrátený 5s→2.5s + self-heal klik na hlavičku ho zruší hneď
- [x] CSS: trunk/boxs transition 1s → max-height 0.3s (lenivé animácie preč)
- [x] Overené v náhľade: desktop + mobil screenshot OK, audit bez nových vád,
      console bez chýb z nášho JS; build OK
- [x] Auto-scroll pri výberoch na DESKTOPE úplne vypnutý (klient: „popojíždění
      je matoucí"). Ostáva len verifikačný scroll (chýbajúci krok pri Pridať
      do košíka) a mobil (max-width 768px), kde je krok mimo viewport
- [x] Verifikačný scroll na PC bez animácie — behavior:"instant" (obchádza aj
      scroll-behavior:smooth šablóny); smooth ostáva len na mobile
- [x] „Skočí kúsok dole pri výbere": priceActualization pri KAŽDOM kliku
      globálne mazala všetky .image-wrap preview a znovu ich vkladala
      s fadeIn(1000) → zmrštenie+nafúknutie kroku. Nově výmena len v kroku,
      kde sa kliklo, bez fade; + guard na e=undefined (box produkt)
- [x] „Vyjde o kus hore pri rozložení": K4→kufor auto-prechod (force-close K3
      + otvorenie trunku) na DESKTOPE úplne vypnutý — kufor sa otvorí až
      tlačidlom „Prejsť k ďalšiemu kroku". Mobil ponechaný pôvodný flow
- [x] SCROLL ANCHORING (lcdAnchorTo): pri zatváraní predchádzajúceho kroku
      drží aktívny/kliknutý krok rAF dorovnávaním scrollu na rovnakej
      vizuálnej výške počas celej 300ms animácie. Zapojené do lcdGoToStep
      (next-step tlačidlo) aj akordeonového kliku na hlavičku
      (window.__lcdAnchorTo v productPage.js). Len desktop; ruší sa pri
      user scrolle a verifikačnom scrolle
- [x] FIX kotvy pre „dogenerované" kroky 5/6 (kufor/boxy): skrytý cieľ má
      rect.top 0 → kotva strieľala obrovskú deltu. Skrytý cieľ → kotví sa
      posledný VIDITEĽNÝ krok pred ním; + offsetParent guard v tick()
- [x] FINÁLNE UKĽUDNENIE (desktop): akordeón BEZ CSS animácie (transition:none
      ≥769px; max-height transition mala mŕtvu zónu a behala trhane) —
      zatvorenie + otvorenie + synchrónna scroll kompenzácia v JEDNOM frame,
      vizuálne sa nepohne nič; rAF kotva 600ms dolapá neskoré reflowy
      (obrázky). Zapojené v lcdGoToStep aj akordeónovom kliku. Mobil
      ponecháva 0.3s animáciu + smooth scroll
- [x] „Problikáva hlavička": konverzná fixná lišta (.plugin-fixed-header,
      header.js) prepínala .active na ostrom prahu pageYOffset >
      buttonOffsetTop (navyše prah z initu = po klikoch v akordeóne stale).
      Fix: hysteréza ±120px + živý prepočet prahu + skip počas
      window.__lcdAnchoring (flag nastavuje lcdAnchorTo)
- [x] Kroky 5/6 (kufor/boxy) VIDITEĽNÉ OD NAČÍTANIA ako zbalené položky
      akordeónu — odstránený $(".upsale-Banner").hide() v createUpsaleButton.
      Žiadne neskoršie „dogenerovanie" krokov = žiadny brajgel pri ich
      objavení; show() volania v lcdOpenStep/updateUpsale sú teraz no-op
- [x] Kroky 5/6 zbalené PRESNE ako 1-4: min-height 52px → 0 (trčal pruh
      obsahu pod hlavičkou, zbalený krok má max-height 50px)
- [x] Zjednotenie krokov 5/6 s 1-4: nadpis font-size 15px/margin 0 (dedil
      väčší template h5 = „jiný formát nadpisu"); active max-height 2600px
      (karty presahovali generický 1000px limit a orezávali sa)
- [x] „Zabliká patička pri kliku na K4": transition:none = obsah pod
      zatváraným krokom preskočil v 1 frame (číta sa ako blik). Desktop
      mikro-animácia max-height 0.18s ease-out + kotva aj v ZAVÁRACEJ vetve
      akordeónu (jediná cesta bez nej, productPage.js:516)
- [x] FINÁLNY flow krokov 5/6: skryté od načítania (hide obnovený), odhalia
      sa ZBALENÉ po výbere rozloženia kobercov (K3 handler, desktop: len
      show bez scrollu/otvárania — banner sa pridá pod aktuálny krok, nič
      neskáče; mobil: pôvodný auto-prechod). Otvorenie tlačidlom
      „Prejsť k ďalšiemu kroku"
- [x] MOBIL „prázdny košík": redirect na /kosik/ bežal na ShoptetCartUpdated
      aj keď pridanie zlyhalo. Guard: redirect LEN ak badge košíka v headri
      ukazuje > 0 položiek (200ms delay na update badge), inak ostať na
      produkte (Shoptet ukáže chybu). + nativny $cart[0].click() namiesto
      jQuery trigger (garantovaný submit formulára)
- [ ] Overiť na reálnom mobile: Prejsť do košíka → produkt v košíku
- [x] test-truck.xml: nové ceny podľa cennik_konfigurator (1).xlsx (EUR×25 → CZK):
      prešívaná 10€/250, tónovaná 40€/1000, mikrosemiš 40€/1000 a 50€/1250,
      nášivky stred/predné 59€/1475, bundle 95€/2375, tapacír 119€/2975,
      nášivka dvere 49€/1225. Base 199€/4975 bez zmeny. RELAX NG validuje.
- [x] test-truck.xml: prevod na EUR (slovenský shop) — import padal na
      "Invalid currency 'CZK' of surcharge parameter". Všetkých 20 CURRENCY
      tagov CZK→EUR, ceny priamo z ceníka v €: base 199, prešívaná 10,
      tónovaná 40, mikrosemiš 40/50, nášivky 59/59/95, tapacír 119,
      nášivka dvere 49. RELAX NG validuje.

## CZ import: Vzorkovník + TRUCK zo živého SK feedu (19.7.2026)
Zdroj: `productsComplete.xml?patternId=-5&partnerId=3&hash=...` (živý SK e-shop).
- [x] Stiahnutý živý feed, identifikované 2 produkty: id 637 (Vzorkovník Dragonskin,
      45 SURCHARGE_PARAMETER) a id 640 (autokoberce TRUCK, 19 SURCHARGE_PARAMETER)
- [x] Kurz + zaokrúhlenie odsúhlasené s klientom: ČNB 24,205 CZK/EUR, psychologické
      ceny (…90/…99)
- [x] Prepočet cien: 5€→99 Kč (vzorka záloha), 199€→4799 Kč (TRUCK base) +
      všetky surcharge hodnoty (materiály, nášivky, tapacír)
- [x] Kompletný SK→CZ preklad NAME/DESCRIPTION/SURCHARGE_PARAMETER (skript +
      manuálna kontrola, 0 zvyšných SK-only znakov ľ/ĺ/ô/ŕ/ä)
- [x] `cz-import/vzorky-a-truck-cz.xml` — 2× SHOPITEM, CZK, VAT 21 %, kategórie
      500/502 (zhoda s existujúcim test-truck.xml), validuje proti
      `docs/shoptet-products-complete-v10.rng`
- [ ] Klient: skontrolovať placeholder ID (9101/9102), CODE (VZORKY-DRAGONSKIN/TRUCK),
      link na `/luxusni-autokoberce/` v CTA vzorkovníka (odhad slugu, neoverené na CZ webe)
- [ ] Naimportovať do CZ Shoptetu, overiť kategórie/ceny po importe

## Truck konfigurátor — pripomienky klienta (kamiony pripomienky.odt, 18.7.2026)
- [x] Bod 2 ceny VRÁTENÉ na ceníkové (Jan: "ceny neupravovat, sú presne
      z ceníka") — XML 59/59/95, fallback 70/70/100. Strikethrough UI na
      kartách B/C ponechaný (zobrazí sa, len keď rrp > cena). Ak klient na
      139/89/59 trvá, mení sa ceník/admin, nie kód.
- [x] FIX po bode 7: preskočený krok 5 nechával POVINNÝ Shoptet select
      "Tapacír" prázdny → natívne Pridať do košíka potichu zlyhalo.
      resolveValue: null = "Nie nechcem tapacír dverí".
- [x] Bod 4b: „bundle" → „balík" (TEXTS, sync texty, pricing bucket kľúče
      s BUNDLE fallbackom, findMatchingOption tolerantný na obe slová,
      test-truck.xml). POZOR: premenovať aj option texty v Shoptet admine
      produkčného produktu (id 883), inak košík ďalej píše „bundle".
- [x] Bod 5: verifikácia chýbajúcej farby nite roluje priamo na výber farby
      (nové kotvy konfig-sub-4b2 / 4c2), nie na vrch kroku 4/B / 4/C.
- [x] Bod 6: krok 5 "áno" + Pridať do košíka → vynútené dokončenie všetkých
      podkrokov 5b–5d (validačná reťaz už existovala; overiť na produkcii —
      klient zrejme testoval starší build).
- [x] Bod 7: krok 5 voliteľný — nič nevybraté/"nie" = rovno do košíka
      (odstránený doorPanelChoice===null blocker).
- [x] Bod 8: tlačidlo v kroku 5 „Dokončiť konfiguráciu ✓" → „Prejsť na ďalší
      krok →" + scroll na cenový súhrn.
- [x] Smoke test yarn truck:test — desktop aj phone mount OK.
- [ ] Bod 1: CZ preklady celého konfigurátora (TEXTS pokrýva len časť UI;
      treba obsahový prechod všetkých SK stringov v JSX) — VEĽKÁ úloha.
- [ ] Bod 3: ceník riadený z klientovho excelu (cennik_konfigurator.xlsx →
      Shoptet príplatky; pipeline SharkJohny/LuxuryCarExport) — mimo FE repo.
- [ ] Bod 4a: „košík neprepisuje správne dáta" — treba od klienta konkrétny
      príklad (ktorý parameter/hodnota), bez repro nefixovať naslepo.
- [ ] Popisky (bod 8b): klient dodá texty a fotky — čaká sa na podklady.
- [x] FIX writePrices TypeError (konzola klienta): livePrice.js prepisoval
      .price-final-holder cez $holder.text() a ničil Shoptetov vnútorný
      <span class="calculated-price"> — každý shoptet.surcharges.updatePrices
      potom padal na null.textContent. Teraz píšeme do vnútorného spanu.
- [x] FIX CORS obrázkov truck konfigurátora: IMG_BASE z absolútnej .cz URL
      na RELATÍVNU /user/documents/upload/assets/config/ (na .sk shope
      absolútna .cz padala na CORS pri canvas tintingu nášiviek).
      TODO KLIENT/JAN: nahrať assets/img/truck/* do file managera .SK shopu
      (assets/config/) — súbory sú zatiaľ len na .cz.
- [ ] Košík "kliknutie nič neurobí": pridaná diagnostika pred submitom —
      povinné Shoptet selecty bez hodnoty sa vypíšu do konzoly
      ("[truck-konfig] POVINNÉ selecty bez hodnoty"). Po nasadení zopakovať
      test a poslať výpis konzoly.
- [x] E2E test košíka: nový test-truck-cart.mjs (jsdom + reálne selecty zo
      živej stránky vrátane required a BUNDLE textov) — prejde kroky 1–4,
      krok 5 nechá prázdny (bod 7), klikne košík. VÝSLEDOK OK: všetkých
      6 povinných selectov naplnených, natívne tlačidlo kliknuté, žiadna
      validačná hláška. Obrázky: preview audit 0 broken-image (CDN URL).
- [x] ROOT CAUSE košíka nájdený E2E testom + konzolou klienta: required
      select "Nášivky" ostal prázdny pri variante A — regex na odstrih
      cenového suffixu nepoznal formát "+€95" (mena PRED číslom, Shoptet SK),
      takže "(BALÍK)"/"(BUNDLE)" option sa nedala namatchovať. Opravené
      v findMatchingOption (3×) aj PRICE_SUFFIX_RE (čítanie cien z DOM),
      obe verzie. E2E test-truck-cart.mjs teraz prechádza BALÍK cestou:
      Nášivky = "Šofér + spolujazdec + stred (BUNDLE) +€95" ✓, natívne
      tlačidlo kliknuté ✓.
- [x] FIX "pridá do košíka už na 4. kroku": React <button> bez type vo
      vnútri Shoptet product formu je implicitne type=submit — každé
      "Pokračovať" odoslalo formulár (viditeľné až po oprave Nášivky
      selectu, dovtedy submit blokovala HTML5 validácia). Všetkých 9+11
      buttonov v oboch verziách má teraz type="button". E2E rozšírený
      o guard "žiadny submit počas konfigurácie" — prechádza.
- [x] Košík truck/vzorkovník: riadky "Značka/Model/Rok/Typ: undefined" preč —
      vypisujú sa len s reálnou hodnotou a len pre autokoberce. Truck riadok
      má namiesto nich "Vozidlo: <značka model>" (konfigurátor ukladá vozidlo
      do sessionStorage.truckVehicle; Shoptet select Vozidlo má len
      placeholder). Placeholder bullety "… - Vyberie sa v konfigurátore" sa
      u trucku skrývajú. Overené v preview košíku.
- [x] Cenník skontrolovaný (Downloads xlsx = identický s repo verziou, md5
      zhoda): test-truck.xml sedí 10/10 položiek. FALLBACK_PRICES v kóde boli
      zastarané (V4) — zarovnané s cenníkom: materiály 10/40/40/50, nášivky
      59/59/95, tapacír 119, nášivka dvere 49 (solo 89). Živé ceny sa ďalej
      čítajú zo Shoptet DOM; fallback je len pre offline/preview.
      POZN. klientovi: v cenníku nesedí tapacír "samostatná cena" — stĺpec C
      hovorí 199, poznámka "Bežne 179" — kód drží 179, nech si to ujednotí.

## Nášivky per pozícia vo feedoch (test-truck.xml + cz-import) — 29.7.2026
Klient: konfigurátor umožňuje vybrať INÚ nášivku a INÚ farbu nite pre boky
(šofér+spolujazdec), stred (stredový koberec) aj dvere — feed to nevedel zachytiť
(stred chýbal úplne, „Nášivka"/„Niť" boli nejednoznačné — niesli len hodnotu bokov).
Plán: `/Users/sharkjohny/.claude/plans/misty-singing-muffin.md`.
- [x] Zdroj potvrdený: `NASIVKY` (25 kódov H1-H26/N1/N2/N33) a `NITE_FARBY` (11 farieb)
      v `konfigurator.jsx:289,597` — jeden zdieľaný katalóg pre všetky 3 pozície
- [x] `resolveValue()`/`syncToShoptet()` (konfigurator.jsx:1061-1214) potvrdené: písal len
      boky+dvere, `selectedStredNasivka`/`selectedStredNitColor` sa nikde neukladali
- [x] 6 informatívnych (cena 0) parametrov v oboch feedoch: `Nášivka boky`/`Niť boky`
      (rename z `Nášivka`/`Niť`), `Nášivka stred`/`Niť stred` (nové), `Nášivka dvere druh`/
      `Niť dvere` (zjednotený pravopis CZ, predtým „dveře druh"). Každý s placeholderom,
      „Bez nášivky"/„Bez nite" a plným katalógom (25 kódov / 11 farieb kód+názov)
- [x] Priced parametre nedotknuté: `Nášivky` (umiestnenie), `Nášivka dvere`/`Nášivka boky`
      yes/no zostali ako boli — žiadny konflikt s `pricing.js` matchermi
- [x] Oba feedy validujú proti `docs/shoptet-products-complete-v10.rng`
- [ ] Frontend mapping (resolveValue) na nové SHORT_NAME per pozícia — klient si upraví sám
- [ ] Naimportovať oba feedy do Shoptetu (SK test-truck aj CZ TRUCK) a overiť 6 selectov
- [ ] Mimo rozsahu, len zaznamenané: CZ `Čalounění` (SHORT_NAME) nesedí s `pricing.js`
      matcherom `eq("Tapacír","Tapacir")` — cenotvorba na CZ e-shope preto na tomto
      parametri padá; riešiť samostatne

## Hlavný prepínač osobáky ↔ kamióny (homepage)
- [x] truck/build-truck-brands.mjs — značky+modely sa ťahajú priamo z
      konfigurátora (CONFIG v konfigurator.jsx) do truck-brands.js.
      13 značiek / 35 modelov. Zapojené do yarn build/build:once/truck:test,
      takže dáta ostávajú v sync automaticky.
- [x] main.js → initVehicleKindSwitch: posuvný prepínač nad výberom.
      Osobácka vetva NEZMENENÁ. Kamiónový panel = REPLIKA kroku 1 truck
      konfigurátora (Dropdown komponenta): vlastný dropdown, zlatý rámček
      pri výbere, chevron, zoznam s aktívnou položkou, model až po značke,
      zelené CTA až po kompletnom výbere.
- [x] Výber sa ukladá do sessionStorage (truckBrand/truckModel) a konfigurátor
      si ho predvyplní (validácia proti CONFIG).
- [x] test-vehicle-switch.mjs — 19 kontrol (render, prepínanie, dropdown
      interakcia, viditeľnosť modelu/CTA, redirect, session). Zelené.
- [ ] Overiť vizuál v náhľade — preview servíruje produkčný CDN bundle
      (project.json override jsFileName=/assets/js/main.js). Prepnúť na
      /assets/js/luxuryCar.js.
- [ ] TRUCK_PRODUCT_URL zatiaľ mieri na testovací produkt
      /luxusne-autokoberce-truck---test-konfigurator/ — po spustení ostrého
      produktu prepísať v truck-brands.js (resp. build skripte).
- [x] Prepínač PREROBENÝ podľa pripomienok: (1) taby = piktogramy (SVG auto /
      kamión) s názvom, aktívny = zlaté podčiarknutie — žiadne veľké pill
      tlačidlá; (2) kamiónová vetva má IDENTICKÝ dizajn ako osobácke selecty
      (rovnaký markup surcharge-list/dm-selector + CSS zoznam rozšírený o
      truck-brands/truck-models) + tlačidlo .btn.choice-Model + errorToCart
      validácia; dáta ďalej z truck konfigurátora; (3) init volaný ako
      POSLEDNÝ v initModelSelect a v try/catch — nemôže zhodiť osobáky;
      truck change handlery so stopImmediatePropagation (globálny saveModel
      binding by prepisoval sessionStorage osobákov). initModelSelect
      overený jsdom harnessom: brands aj roky sa plnia, žiadny throw.
      test-vehicle-switch: 15 kontrol vrátane saveModel interferencie.
- [x] Prepínač v3 podľa pripomienok: (1) piktogramy nahradené Font Awesome
      Free ikonami (car-side / truck-moving, CC BY 4.0) — stiahnuté z unpkg,
      inline SVG; (2) preverené jsdom testom, že preselect z homepage v
      konfigurátore predvyplní značku+model A zobrazí povinné parametre
      (prevodovka/sedadlo…, single-option sa auto-vyberie) — funguje;
      (3) CZ/SK: všetky texty prepínača sú dvojjazyčné, cieľová URL per-lang.
      Vizuál overený v preview (desktop + mobil screenshot).
- [x] Cieľová URL OPRAVENÁ na ostré produkty (zo sitemap, oboje 200):
      SK /luxusne-autokoberce-truck/ (19 surcharge selectov),
      CZ /luxusni-autokoberce-truck/. Testovací slug
      ...---test-konfigurator/ sa už nepoužíva.

## Menu widget — CTA na vzorkovník (18.8.2026)
- [x] CTA pás `.menu-widget-cta` na spodku #menu-widget (JS injekcia v
      header.js, ako truck dlaždica) — 4 reálne swatche z uploadu
      /user/documents/upload/assets/config/ (D-1, S-1, H-1, LUX-01), text
      krátky claim + tlačidlo na produkt vzorkovníka.
      SK aj CZ URL overené (200 + klik v preview naviguje na produkt).
- [x] Copy prepísané po pripomienke klienta — pôvodné „Nevíte vybrat barvu?"
      bol slovakizmus. Teraz SK „Neviete, akú farbu?" / CZ „Nevíte, jakou barvu?"
      + kratší podtext „Záloha 99 Kč se vrací." (CZ panel je užší ako SK,
      dlhší text sa lámal na 4 riadky). Overené na CZ desktop aj mobile.
- [x] Mobil: menu sa nedalo scrollovať — `overflow: scroll` bez stropu výšky
      nemá čo scrollovať, panel len pretiekol pod spodok obrazovky. Doplnené
      `max-height: calc(100dvh - 46px)` (+ vh fallback), `overflow-y: auto`,
      `overscroll-behavior: contain`. Overené dočasným stropom 400px:
      kontajner reálne odscrolloval o 511px na CTA.

## Pripomienky klienta k vzorkovníku + kamiónom (20.8.2026)
- [x] Poznámka objednávky „model: undefined undefined undefined undefined":
      `saveModel()` (main.js) ukladal reťazec aj keď selecty auto-konfigurátora
      na stránke nie sú (vzorkovník/truck). Guard: ukladá len s vyplnenými
      Brand+Model+Year+type; `toNote()` navyše cez `isUsableSavedModel()`
      odmieta akýkoľvek reťazec s „undefined"/„null".
- [x] Názvy vzoriek v objednávke: Shoptet zobrazuje SHORT_NAME, ktorý bol len
      kód („LUX-01"). Teraz SHORT_NAME = séria + farba kože prešívaná farbou
      šitia + kód v zátvorke. Zmenené v `vzorky/build-product-xml.mjs` (SK,
      pregenerované, validuje) aj v `cz-import/vzorky-a-truck-cz.xml`
      (45 parametrov prepísaných, validuje). NUTNÝ RE-IMPORT feedu.
- [x] Kamióny: 3-riadkový nadpis nad galériou (LUXURY CAR DESIGN / LUXUSNÉ
      AUTOKOBERCE / DRAGONSKIN BASIC DIAMOND LINE) odstránený — JS
      (`ensureTruckGalleryHeading` v productPage.js) aj CSS
      (`.truck-gallery-heading*` v _truckKonfigurator.scss).
- [ ] Cena vzorkovníka 0,01 € / 1 Kč: ide o ADMIN nastavenie základnej ceny,
      nie o kód. Naše JS zaokrúhľuje len ZOBRAZENÚ cenu — v objednávke cent
      zostáva. Pôvodná poznámka hovorí, že 0,01 € bolo zvolené preto, že
      Shoptet nulový produkt nezobrazí — treba v admine overiť cenu 0.
- [ ] „Popisky nie sú vycentrované a dokončené, pozor na pozadie" — čaká na
      spresnenie (ktoré popisky/stránka); náhľadový server bol počas úpravy
      nedostupný, vizuál sa nedal skontrolovať.
- [ ] `yarn vzorky:test` padá 5 kontrol (skip dlaždica, odznačenie D-2,
      LUX-01, počítadlo Diamond) — overené `git stash`om, že padá aj bez
      dnešných zmien. Samostatná regresia na doriešenie.

## Zadání 1.10. — vzorky v objednávce (feedback klienta)
- [x] Názvy vzorků: "Diamond – kůže černá, prošití červené (D-1)" místo kódu / "Černá prošívaná…"
    - Změny: cz-import/vzorky-a-truck-cz.xml — 45× SHORT_NAME, hodnota "Chci – vratná záloha 99 Kč" → "Ano"
    - Změny: vzorky/build-product-xml.mjs (sampleLabel, "Áno") + regenerovaný vzorky/dist/vzorky-product.xml; oba validní RELAX NG
    - [ ] Zkontroluj: po re-importu feedu v adminu objednávka vzorku ukazuje "Diamond – kůže …, prošití … (D-x) - Ano"
- [ ] Barva prošití u jednobarevných vzorků (D-10…D-18, S-4…S-8) — chybí v datech, čeká na klienta
- [ ] Nasadit: merge feat/vzorky-shoptet-html → main (fix poznámky "model: undefined…") + re-import CZ i SK feedu

## Tablet 8. 10. 2026 — chyby z iPadu (Michalove fotky) + nový panel košíka
- [x] Panel košíka „A+“: karta pod hlavičkou, clona, súčet, „Nakupovať ďalej“, „1 ks“ vždy, Esc/×/ťuk vedľa, Luxia (dotyk: skrytá pri otvorenej karte; PC: karta nad bublinou) a ProveSource pri otvorení (lcdKosikPanel.js + blok D v _lcdNativeHdr.scss)
- [x] Titulka 601–760 px (iPad mini na výšku) ako tablet, polia konfigurátora 2 × 2 (601–1000 px), kamióny, iPad Pro na výšku statické scény, Pred a po na výšku
- [x] Menu v košíku a objednávke = #mega, menu pod plaketou, lepkavá lišta vlajky a ×, Kontakty bez novej karty
- [x] Pätička: logo v toku (≤1199 px), copyright kontrast, plátno pod krátkou stránkou
- [x] Produkt: zloženie materiálu, 2 stĺpce 992–1199 px, lepkavá lišta bez „Skladom“, SK karta pod názvom, časová os
- [x] Košík/objednávka: kroky a nadpis pod logom, rezerva pre bublinu chatu, CZ farba, bez „Značka: Značka“, „prvý, druhý a tretí rad“
- [x] Blog: súvisiace 2 × 2 na tablete, dátum v hlavičke článku
- [x] Titulka: podnadpis vodoznaku Materiálu skrytý (útržok spomedzi vrstiev); CZ poukážka: české recenzie (tools/extract-lcd-pk.py --len-recenzie-cz)
- [x] Ceny na produkte jedným tvarom podľa meny v Shoptete (lcdCena v livePrice.js namiesto externého NumToPrice: SK „€360“ aj „€219“, nie „360 €“ vedľa „€219“); CZ tlačidlo „Rozložit / Složit materiál“ z HTML adminu
- [x] Kolo 3: karty videí „Na vlastné oči“ pod hlavičkou (isolation na .deck.refs/.vids), CZ box „Velikost“ a „BARVA“ namiesto slovenčiny, box ponuka / „cena bez setu“ / „Ušetríte“ jedným tvarom ceny (lcdCena)
- [ ] Admin (návrh): SK mena „219 €“ (symbol za číslom, 0 desatín); ProveSource pozícia + CZ recenzie; Luxia uvítanie neotvárať samo; názvy parametrov boxov (SK „Velikost 1./2. boxu“, „Velikost Box solo“ -> „Veľkosť …“, CZ „Velokost box Solo:“ -> „Velikost boxu solo“)
- [ ] Upratanie starých pravidiel panela (_header.scss 235–239, 593–600, 830–834; luxuryCar.scss 101–103) po overení na iPhone/iPade

## Konfigurátor 1V — nový vzhľad SK Diamond 598 (?novy=1, tichý test) — 13. 10. 2026
- [x] Základ: brána (ZOZNAM_1V, ?novy=1/0, body.lcd-1v), ctx s jedinou cestou zápisu, 4 prázdne moduly + 4 CSS bloky LCD-1V-* (docs/1v-kontrakt.md)
- [x] E2E test tools/test-konfigurator-1v.mjs na živej 598 s lokálnym buildom (zachytený a zrušený addCartItem); bez flagu 18/18, --novy 18/18 + ctx-zapis
- [x] Kroky 1–3 (vzor, auto, farba) + obal krokov — worker kroky
- [x] Krok 4 rozloženie — worker rozlozenie
- [x] Kroky 5–6 kufor a boxy viditeľné + ponuka v košíku bez duplicity — worker kufor-boxy
- [x] Cenová karta (Odporúčaná cena) + lepivá lišta — worker cena
- [x] Integrácia: krok 6 „Pokračujte k súhrnu“, mobil bez auto-skoku z K4 pod 1V, medzery krok 4→5 a polia auta, +7 scenárov testu (kufor-nie, box-nie, box-krizik, box-prepni, rady-3, miesta-5, k-suhrnu), regresia 601/610/613/CZ 2403/titulky/košíky, galéria snímok
- [ ] Revízia, push do main, CI, prepnutie SK HTML kódov až po Michalovom „prepni“
- [ ] Živý web (starý vzhľad; overené na SK 598 cez CDN, kód je spoločný pre všetky konfigurátory): 1 box → 2 boxy nechá v POST aj samostatný box (SK [104]=734, košík 551 € namiesto 442 €) — oprava v productPage.js updateUpsale conf2 (vynulovať box solo aj jeho .active)

## Konfigurátor 1V — všetky SK produkty, vlna W0a (jadro + test) — 14. 10. 2026
- [x] T0.1 jadro: register produkty.js (13 SK + vzorkovník 637), brána po typoch (ZAPNUTE_TYPY ["jedno"] = 598/610/613 s ?novy=1, ?novy=vyvoj celý register), ctx.produkt/texty/obrazokVzoru, stuby typov a modulov
- [x] T0.2b test: --opakuj 0, OK* = exit 1, odporúčaná cena bez bežnej ceny = zlyhanie, farba v overPost povinná, brána aj 610, --url len registrované adresy
- [x] Integrácia W0a: CDP časový limit + odmietnutie čakajúcich pri zatvorení (cdp.mjs), cervenyKrokNovy pozná farba2/pocet/velkost, ctx.cena() bez bežnej ceny = odporúčaná 0, zapis("pocetKs") nechá veľkosti v rozsahu počtu, ctx-zapis s Hexa (3 farby)
- [ ] Zlúčiť obsah 598 (worktree spt-luxuryCar-1v, necommitnuté): index.js MODULY + obsah, poradie BLOKY vo vloz-lcd-css.py (CENA, DVOJ, KUFOR, BOXY, OBSAH, OBSAH-A..D, OBSAH-DVOJ/-CLASSIC/-PREMIUM/-BOXY)
- [ ] Michal (admin SK, D2): 610 „nie“ +5 €, chýbajúca bežná cena 613/625/616

## Konfigurátor 1V — vlna WA (obsah jadro + jednovrstvové 610/613 + konfigurátory dvoj, rohože, box, vzorkovník) — 14. 10. 2026
- [x] T0.3 obsah pre všetky kľúče (obsah.js z CDN verzie bundle, obsah-cisla.js, stuby dvoj/classic/premium/boxy/vzorky, ciele.json, production.yml html/)
- [x] T1.1 jednovrstvové 610/613: značky data-p1v-odkaz/-cislo v obsahu 598, kroky.js prazdnePole (obnovené auto = vyplnené pole), scenáre jedno
- [x] T1.2 dvojvrstvové 601/604/607: krok Farba 2. vrstvy (16 Lux, Odporúčame, náhľad), texty typu, fotky vzorov (len ?novy=vyvoj)
- [x] T2.2 rohože Classic/Premium 619–634: názov len vizuálne, ceny dlaždíc a pás setu zo sesterských stránok (len ?novy=vyvoj)
- [x] T3.2 box 616: farba → počet → veľkosť, karty so siluetou, veľkosť každého boxu (len ?novy=vyvoj)
- [x] T5.1 vzorkovník 637: 4 série ako živý widget, 5 € za vzorku, 0 vzoriek = POST 0 (len ?novy=vyvoj)
- [x] Integrácia WA: OBSAH_CDN zapnuté (runnery obslúžia kusy obsahu), háčiky jadra ctx.pravidloKroku / ctx.hacik ("cena:od", "cena:lista") / ctx.zlozit, H1 bez „Dragonskin Basic/Elite“ (len vizuálne), CSS obsahu pre všetky kľúče (.p1v-obsah), text-wrap: balance v nadpise kroku, blok LCD-1V-VZORKY, cena „od 219 €“ v obsahu jedným mechanizmom, creatButtons.js bez volania neexistujúcej priceActualization, test: limit pokusu v t.cakaj, dlhšie čakania ovládačov, scenáre typov v profiloch, --snimky aj pre vzorkovník, test obsahu s tvrdým limitom úlohy
- [ ] Vydanie (push, CI, version.json, curl -sI kusu html/ na CDN) a prepnutie sha v SK HTML kódoch (Michal)
- [ ] Vydať typy dvoj / kufor-* / boxy / vzorky (ZAPNUTE_TYPY) až s obsahom T1.3, T2.3, T2.4, T3.3 a T5.1 obsahom
- [ ] Michal: otázky v docs/1v-odkazy.md (Diamond vzorky v obsahu 610/613, okno „Vyberte model“ pri kroku Vzor) a zoznam opráv adminu (D2)

## Cookie lišta v štýle C (tichý test s flagom 1V ?novy=1, od 15. 10. 2026 pre všetkých) — 15. 10. 2026
- [x] Karta C (čierna, zlatý nadpis, Odmietnuť = Súhlasím) + okno nastavení v štýle C, len pod html.lcd1v-cookies (konfigurator1v/cookies.js, _lcd1v-cookies.scss, blok LCD-1V-COOKIES)
- [x] Bublina Luxie nad kartou (zbalený chat), chat ustúpi pri otvorenom okne nastavení; rezerva 96 px pod flagom preč
- [x] Test tools/test-cookies-1v.mjs (bez flagu = živý CDN, karta, okno, prepínače, Súhlasím zrušený, Odmietnuť povolený)
- [ ] Michal: texty lišty SK/CZ v admine (CZ „Dalším procházením … vyjadřujete souhlas“ je v rozpore so zákonom)
- [x] Pre všetkých (Michal 15. 10.): selektory pod html:root = karta C od prvého vykreslenia (bez ~0,5 s bliknutia starej lišty), cookies.js bez brány, okno nastavení spoznané podľa obsahu (bez bliknutia starého okna pri otváraní), odkaz „Nastavenia cookies“ / „Nastavení cookies“ v päte (GDPR čl. 7 ods. 3); test: prvý snímok, bez-js, odkaz v päte pred súhlasom aj po odmietnutí
- [x] Nezávislá kontrola 16. 10.: obal lišty bez modrého pozadia/žiary po scrolle (.siteCookies--scrolled), odkaz v päte na telefóne nad lepkavou lištou „Do košíka“ (rezerva 72 px); test: scroll + výrez rohu, úplný spodok stránky (titulka, 598, 598 s flagom)
- [ ] Prepnutie sha v SK admine (Michal) — CZ až vlastným prepnutím (dnes 5db0f33)
- [ ] Upratanie (nízka priorita, dnes prebité): zúžiť Bender #cboxLoadedContent na okno cookies, zrušiť rezervu 96 px v _lcdNativeHdr.scss; testy zatvárania lišty na [value=reject]

## Opravy 29. 10. 2026 (schválené Michalom: CZ texty kusu 1, cena kópií v Kč, skákanie tlačidla, CZ náhľady farieb, fotky na lupu)
- [x] 1) CZ texty kusu 1: „Jen za“, „Výhodněji“, „(samostatně …)“, „na výběr“, „široký výběr“, „více barev“, odkaz /odstoupeni-od-smlouvy/ (200) — segmenty.mjs zloz; kus 1 do Popisu CZ robí koordinátor
- [x] 2) Cena kópií na CZ „1 300 – 3 300 Kč“ namiesto „50 € – 129 €“ (kus 1 skupín 598/classic/dvoj, titulka hp-vrch.cz, záloha lcdHome-markup.js) — v repe ostáva „50 € – 129 €“ len v nepoužívaných starých súboroch `HTML cz/final_wellcome.html` a `zaloha-originalsk.html` (CI ani JS ich nečíta, živá CZ titulka ich nemá; zámerne bez zmeny); kus 1 a banner 117 CZ do adminu robí koordinátor
- [x] 3) Skákanie tlačidla do košíka: obsah kostry stĺpca visibility:hidden, kým ho neodhalí 1V alebo .active (CLS 0,04–0,094 -> ≤ 0,0001 na 598, 601, 616, 619, 2403, 2427; 390 aj 1280)
- [x] 4) CZ náhľady farieb = rovnaké malé náhľady ako SK (ALIASY_CZ 38 CZ slugov -> SK, overené zhodou fotky; CZ 2403 fotky farieb 1 233 -> 144 kB)
- [x] 5) Fotky na lupu: príčina = Shoptet CloudZoom (main-3g.js), nie náš kód -> bundle bez zmeny; zmenšené originály 2 000 px (374 fotiek: vymeniť 249 vrátane 74 so zrnom prerobených q94–98, bez zmeny 125; kritérium SSIM ≥ 0,98 pri 2 000 px) v scratchpade opravy-2910/fotky-nove + tabulka.md
- [ ] Michal/koordinátor: výmena fotiek galérie v admine SK aj CZ podľa tabulka.md; rozhodnúť, či odložiť prednačítanie lupy Shoptetu (CloudZoom) na telefóne
- [ ] Michal/koordinátor: SK okno boxov má prehodené fotky nití („čierna, niť biela“ ukazuje sivú niť a naopak; CZ správne, chyba existovala už predtým) -> vymeniť 2 súbory v SK admine `assets/config/farba-koze-cierna-farba-sitia-biela|seda.jpg`, potom CZ aliasy bílá/šedá + `farby-1v-nahlady.mjs` (návod a súbory: scratchpad opravy-2910/nit-vymena/NAVOD.md)

## Košík: auto zákazníka, rohož/box s menom auta, hodnotenie z Google (Michal 29. 10. 2026, vetva kosik-vylepsenia)
- [x] ~~„Pripravené pre: <auto> ✓“ pri položke a v súhrne~~ — ODSTRÁNENÉ 29. 10. po snímkach (Michal: „prvoplánové… zbytočné“); auto v košíku ostáva vecne odrážkou „Auto: …“ v rozpise položky (kamión „Vozidlo“ v bloku špecifikácie), vzorky/poukážka nič (cart.js)
- [x] Auto pri položke (odrážka „Auto:“ aj názov ponuky) = LEN auto z poznámky objednávky (sessionStorage „model“, toNote); záznam pri pridaní lcdAutoPolozky:v1 (priceId -> auto) len zamietne riadok pridaný s iným autom (ponuka by inak pri Octavii ponúkla „Rohož do kufra pre Passat“); dve autá = auto len pri riadku karty; ten istý priceId pre dve autá = nič (functions/autoPamat.js autoRiadku)
- [x] Ponuka k setu: „Rohož do kufra pre …“ / „Box do kufra pre …“ (CZ „pro“), v páse preškrtnutá samostatná cena + „ušetríte“ = ich rozdiel (box: najlacnejšia kombinácia, SK „od +99 € / 197 € / ušetríte 98 €“) (lcdKosikDoplnok.js)
- [x] Hodnotenie pod „Pokračovať“ z window.LCD_REVIEWS.place (reviews-data.js po načítaní stránky, tá istá adresa ako widget = vyrovnávacia pamäť z produktu; functions/kosikHodnotenie.js); na telefóne až spolu s ponukou (CLS 0,168 -> 0,154)
- [x] Testy: tools/test-kosik-auto-hodnotenie.mjs (nový), test-auto-pamat, test-kosik-doplnok rozšírené; npm run kosik:test
- [x] Nálezy nezávislej kontroly 29. 10.: auto v košíku = auto v poznámke (aj po prezretí iného auta), nejednoznačný priceId = nič, box ušetríte = preškrtnutá − v sete, hviezdičky nadol
- [ ] Michal: snímky a súhlas -> push do main, prepnutie sha v SK aj CZ admine
- [ ] Poznámka objednávky nesie len jedno auto (posledné vybrané) — pri dvoch setoch pre dve autá doplniť po dohode s Jánom (formát číta jeho export); potom môže košík ukázať auto pri každom riadku aj ponuka s menom auta pri každom sete (záznamy lcdAutoPolozky:v1 už sú)
- [ ] main.js toNote: keď je v karte truckOrderSummary (aj starý), „model: …“ osobného auta do poznámky nejde — zmiešaný košík alebo kamión pridaný skôr v tej istej karte; košík vtedy pri sete „Auto: …“ ani meno auta v ponuke neukáže (spoločný kód, po dohode s Jánom)
- [ ] reviews-data.js je z 23. 5. 2026 (89 recenzií, 5,0) — znova stiahnuť tools/scrape-google-reviews.mjs a zvýšiť RECENZIE_WV

## Obrázky z úložísk webov do CDN repa (koordinátor 29. 10. 2026, vetva obrazky-cdn)
- [x] Inventár odkazov na úložiská SK/CZ v zdrojoch (tools/config-obrazky.mjs --inventar): (a) statické obrázky kódu, (b) fotky Shoptetu /user/shop/, logá, (c) data.json, (d) médiá FAQ v admin HTML, (e) mŕtve 404
- [x] 188 súborov (7,6 MB) bajt po bajte v assets/img/ulozisko/<web>/ (relatívne odkazy, SK 62 + CZ 62) a spolocne/ (natvrdo, 64); functions/ulozisko.js + generovaný ulozisko-data.js
- [x] creatButtons, košík (Lux, farby boxov), productPage (vzory, volant, ponuky kufra/boxov), menu (vzorky), swatch-data, CSS ikony hlavičky a šípka titulky bez úložiska
- [x] Testy: config-obrazky --check (aj bajt po bajte s úložiskom), test-ulozisko-siet (0 požiadaviek na …/assets/config/ SK aj CZ), kosik:test
- [ ] Koordinátor: push do main (Vydanie), počkať na gh run success, overiť CDN img/ulozisko/ s Accept image/avif,image/webp,*/* aj bez, potom prepnutie sha SK aj CZ
- [ ] Nová farba/fotka v admine: na web sa dostane až po node tools/config-obrazky.mjs + push + prepnutie (dovtedy ide z úložiska ako záloha; --check --zivy ju nájde)
- [ ] Session kamióny: kamion/data.js IMG_BASE a truck/build-truck-images.mjs (starý React, lcd-truck.js 196 odkazov na CZ úložisko) ostávajú — rozhodnúť u nich

## Ďakovná stránka OPC – návrh 4 „Prémiový s platbou hore“ (31. 10. 2026, vetva dakujeme-v4, lokálne)
- [x] Modul assets/js/opc/dakujeme.js + texty SK/CZ (dakujemeTexty.js), zapojený v opc/index.js len pri tajnom kóde OPC
- [x] CSS blok LCD-OPC-DAKUJEME (_lcdOpcDakujeme.scss), všetko pod html.lcd-opc-dakujeme*
- [x] Rekonštruované fixtures (tools/test-opc/dakujeme-fixtures.mjs), jednotky test-opc-dakujeme.mjs, scenáre S50–S53, Playwright test-opc-dakujeme-prehliadace.mjs
- [x] Matica platieb (31. 10.): SK 6 / CZ 5 platieb, návrat z brány ?autoredir=off, testy každej platby (jsdom „matica“, S54, Playwright), kniha § 10.18
- [x] Záznam pôvodného HTML do localStorage lcdOpcDakujemeZaznam (posledných 5), nikam sa neposiela
- [x] Oprava po revízii 31. 10.: karta bez rozpoznaného tlačidla / s úspechom / PENDING = stránka Shoptetu („Zaplatené“ podľa textu vypnuté, kým to nepotvrdí záznam), tlačidlo vo formulári na bránu, suma = jedna cena s menou, dva rôzne účty/VS/sumy = stránka Shoptetu (kniha § 10.17)
- [x] Pri dobierke nikde záloha (Michal 31. 10.): „+ záloha“ v košíku (cart.js) a poučenie VOP 4.13 v OPC zrušené lokálne — naživo len po Michalovom súhlase; VOP bod 4.13 = Michalovo právne rozhodnutie
- [ ] Michal: skúšobné objednávky s kódom OPC (prevod, karta zrušená, karta zaplatená, dobierka; SK aj CZ), potom prečítať lcdOpcDakujemeZaznam a doladiť popisy a detekciu platby kartou, prípadne zapnúť ZAPLATENE_PODLA_TEXTU (kniha § 10.16, § 10.17)
- [ ] Michal: schváliť texty mimo náhľadov (stav „čaká“, kamión, vzorky, veta pri QR Shoptetu)
- [ ] Zlúčenie do main a nasadenie len so súhlasom Michala

## Kontrola pokladne očami zákazníka (1. 11. 2026, vlákno „Skontrolovať pokladňu očami zákazníka“)
- [x] Živá verzia 9051fd8: SK aj CZ, PC 1366 aj telefón 390 (Chrome) — krajiny, doprava, platby, € a Kč, kontrola polí; nálezy v /mnt/project-files/kontrola-pokladne/nalezy-2026-11-01.md
- [x] Náhľady 3 opráv (NÁHĽAD vs. TERAZ NAŽIVO), Michal schválil všetky tri
- [x] Ceny v pokladni „591 €“ (opc/ceny.js), poznámka za odkazom (opc/poznamka.js), krížik pri 2. vrstve v karte pokladne (lcdKosikDoplnok.js navratVrstvy), kniha § 10.27
- [x] Poistka: otvorená/vyplnená poznámka zaškrtne #add-note (validátor Shoptetu inak ručnú poznámku pri odoslaní vymaže; zachytil S9), testy S3 (žiadne „€591“) a S9 (klik na odkaz)
- [x] 6692ba9 naživo na SK aj CZ (vlákno nasadenia), main voľný
- [x] Sada OPC SK 72/72 + CZ 45/45, push 6698c22 do main, CDN (CI 947), prepnutie sha SK aj CZ 6692ba9 → 6698c22 (Michal „prepni“ 1. 11. 16:13)
- [x] Finálna kontrola: Michalov Chrome (krajiny, platby, ceny, poznámka, × pri 2. vrstve) + WebKit/Firefox/Chromium 12 × 8 kontrol, SK aj CZ, PC aj telefón, zákazník bez kódu bez zmeny
- [ ] Admin (len so súhlasom): české názvy parametrov v SK košíku, CZ „Velokost box Solo“, +421 na CZ pokladni, ProveSource vypnúť na /objednavka/
- [x] Názov obchodu „Luxury Car Dessign“ je zámer (fakturácia na firmu SS, Michal 1. 11.) — neopravovať
- [ ] Michal rozhodne: ceny „591 €“ aj na ďakovnej stránke, krížik pri 2. vrstve aj v klasickom košíku

## Krajší košík v pokladni (1. 11. 2026, Michalove pripomienky)
- [x] Náhľady A/B/C (odstraňovanie v riadku bez skákania „Zobraziť viac“, bez „− 1 +“ pri sete, zvýraznená rohož do kufra) — /mnt/project-files/kosik-navrhy/
- [x] Kolo 2: jemné varianty V1–V3 bez zmeny rozloženia, „Pridať“ namiesto „Vybrať“ (rámiky A/B/C Michal zamietol)
- [x] Kolo 3: rohož prvá + štítok „Najpredávanejšia do kufra“ + podsvietenie; druhá vrstva so záberom z videa a ▶, po ťuknutí okienko s videom, „8 z 10“ a „Pridať druhú vrstvu“ (náhľad video-vrstva-*.png)
- [x] Kolo 4: tri ďalšie spôsoby videa druhej vrstvy (1 živé video v riadku, 2 rozbalí sa v košíku, 3 príbeh na celú obrazovku) — video-3-sposoby-*.png
- [x] Michal vybral spôsob 1 (živé video v riadku, ťuknutie = príbeh na celú obrazovku) — 1. 11. 19:08
- [x] Postavené: rohož prvá so štítkom a podsvietením, „Pridať“, druhá vrstva so živým videom + príbeh (opc/vrstvaVideo.js), test S81, kniha § 10.28
- [x] Testy SK + CZ celé, náhľad hotového Michalovi, súhlas, nahratie — 9f93d20 naživo SK + CZ 1. 11. ~21:52, kontrola v Michalovom Chrome + Safari/Firefox OK (návrat 6698c22)
- [x] Pozrieť video druhej vrstvy na skutočnom iPhone — hrá (Michalova snímka z iPhonu 1. 11. 23:02)
- [x] Michal: ostatné príplatky rovnako veľké ako video -> vybral A (väčšie fotky, boxy celé v obraze), štítok „Top do kufra“, test S81 stráži rozmer, kniha § 10.29
- [x] Väčšie fotky: testy SK 146 + CZ 70, náhľad teraz / nové, Michal „Prepni na webe“ — 2f7f81b naživo SK + CZ 2. 11. 7:54, kontrola v Michalovom Chrome + Safari/Firefox OK (návrat 9f93d20)
- [x] Fotka rohože na výšku (teraz orezané okraje v dlaždici 76 × 95) — nahradí ju video rohože (2. 11.)
- [x] Ďakovná stránka SK sa po skúšobnej objednávke 1820260076 neukázala: Shoptet SK píše „Čiastka k úhrade“ a „IBAN“ -> rozpoznané, IBAN po štvoriciach (kniha § 10.30)
- [x] Ďakovná stránka: cdb98f1 naživo SK + CZ 2. 11. 17:46 (návrat 2f7f81b)
- [x] Michal 2. 11. 16:52: otvorený výber farby celý v rámiku s odsadením (na PC išiel od kraja po kraj), vzorky v 3 riadkoch (PC 6 v riadku), „Pridať“ a „Pridať k setu“ zelené
- [x] Rohož a box do kufra ako video z našich fotiek (assets/img/kosik/rohoz-video, box-video; opc/vrstvaVideo.js produktDlazdica), testy test-kosik-doplnok + S81
- [x] Michal 17:10: „+129 € · ušetríte 101 €“ v jednom riadku — medzera pri Pridať 12 -> 6 px, tlačidlo 88 -> 80 px (PC 1366, telefón 390 aj 360); CZ v Kč „ušetříte …“ celé na 2. riadok
- [x] Michal schválil náhľad jeden-riadok-*.png 17:47 („áno, páči sa mi to“) -> spojené s kamiónmi 0d4adef a vzorkami c63a8b5, testy SK 75 + 75 OK, CZ 44 + 45 OK (S39 = scenár vzorkovníka, opravený v 01a0fa6), kniha § 10.33
- [ ] Skutočné videá rohože a boxu (ak ich Michal dodá, stačí vymeniť assets/img/kosik/*-video.*)
- [x] Naživo 153f0ec (ponuka setu + kamión v karte + vzorky): SK 2. 11. 19:57, CZ 20:12, kontrola v Michalovom Chrome SK aj CZ OK (návrat c63a8b5)
- [x] Ďakovná stránka: číslo účtu (IBAN) v jednom riadku na PC aj telefóne, SK aj CZ (kniha § 10.34)
- [x] Naživo a97c0f5 (IBAN v jednom riadku + kamión CZ z vlákna kamiónov): SK 2. 11. 21:07:40, CZ 21:20:12 (návrat 153f0ec)
- [x] Nový prázdny košík: návrh v kóde + náhľad A (dlaždice) / B (riadky), PC 1366 a telefón 390 (`/mnt/project-files/kosik-navrhy/prazdny-kosik-*.png`), S95 SK aj CZ
- [x] Prázdny košík: Michal 2. 11. 21:25 schválil variant A (dlaždice) „takto ako si ho vymyslel, je super“ (kniha § 10.35)
- [x] Naživo: prázdny košík SK aj CZ s 8681b1e (SK 21:52, CZ 21:53, prepínalo vlákno nášiviek; návrat a97c0f5), overené naživo 2. 11. (kniha § 10.35)
- [x] Prázdny košík pre všetkých (bez tajného odkazu, Michal 2. 11. 22:39), vypínač data.json prazdny_kosik, bez prebliknutia; S95 + regresia SK/CZ zelené (kniha § 10.35)
- [x] Naživo: prázdny košík pre všetkých SK aj CZ s ba697d4 (SK 22:52, CZ 22:53, návrat 593b0c1), overené ako nový zákazník
- [x] Zvýraznený prázdny košík: 1. dlaždica „Váš košík je zatiaľ prázdny“, 2. set, 3. produkty (Michal 2. 11. 22:58), testy SK/CZ zelené
- [x] Naživo: zvýraznený prázdny košík SK aj CZ s 0d12101 (SK 23:06, CZ 23:06, návrat ba697d4), overené ako nový zákazník
- [x] Prázdny košík bez vyhľadávania (Michal 2. 11. 23:40), testy SK/CZ zelené
- [x] Naživo: prázdny košík bez vyhľadávania SK aj CZ s 7310eb0 (3. 11. 00:17, návrat b8eaf56), overené ako nový zákazník
- [ ] Michalova skúšobná objednávka prevodom SK aj CZ s novou ďakovnou stránkou, snímky prejsť; 1820260076 zrušiť v admine (Michal)
- [ ] Overiť na čerstvých objednávkach (Back Office), že rohož je najpredávanejšia vec do kufra (dnes 43 % vs. box 14 %, 97 obj., apríl 2026; konektor Shoptetu položky neukazuje)
- [ ] Odstraňovanie bez skákania „Zobraziť viac“ a bez „− 1 +“ pri sete — čaká na Michala

## DPH pri produktoch a CZ ceny kamióna (2. 11. 2026)
- [x] Shoptet (tiket 29. 10.) opravil skrytú 23 % DPH pri 601/604/607/613/616/625/640/634: GA4 dostáva plnú cenu (601 = 351 €), SK aj CZ všetky varianty DPH 0 %
- [x] CZ kamión 2452: základ 5 806,79 Kč = júlový import 4 799 Kč + 21 % DPH -> pravidlo Michala: CZ = € × 25, na celé desiatky
- [x] Kód: prečiarknuté CZ ceny (kamion/data.js) a záložný CZ cenník Reactu (konfigurator.jsx + .phone.jsx) na kurz 25; test-surcharge-sync CZ
- [x] CZ admin 2452: základ 4 980 Kč + 10 príplatkov podľa /mnt/project-files/kamiony-ceny-cz/ (Michal 17:02), naživo set DAF 10 590 Kč
- [x] Prečiarknuté CZ ceny naživo s c63a8b5 (2. 11. 19:12, vlákno vzoriek): 3 500 / 1 750 / 1 750 / 4 480 / 2 230 Kč, SK bez zmeny
- [x] Odpoveď Shoptetu — Michal 2. 11.: neposielame
- [ ] Predom existujúca chyba testu: test-cart-summary čaká „2901 – Strieborná“, dáta majú „Strieborná – 2901“ (zastaví yarn truck:test)

## Vzorkovník: názvy vzoriek bez kódu a „Áno“ (2. 11. 2026)
- [x] Zdroj textu „Vzorka Diamond: Čierna prešívaná bronzovou (D-9) - Áno“: názov príplatkového parametra v admine (s kódom) + voľba „Áno“ (SK 637 aj CZ 2449, 45 parametrov, 30 objednateľných)
- [x] Rozpis v košíku, paneli košíka, pokladni a na ďakovnej stránke (kosikRozpis.js lcdRozpis): „Vzorka Diamond: Čierna prešívaná bronzovou“, „Vzorka druhej vrstvy: Lux Color 10 – čierna“ (CZ „Vzorek druhé vrstvy“) — test-kosik-rozpis
- [x] Konfigurátor vzoriek (1V aj starý ?novy=0) číta kód aj z popisu parametra „[D-9]“ a voľbu „chcem“ aj ako názov farby — vzorky/test-nazvy-bez-kodu.mjs
- [x] Nasadiť: SK aj CZ na c63a8b5 od 2. 11. 2026 19:12 (Michal „prepni“ vo vlákne; návrat cdb98f1) — obsahuje aj bbe6345 (CZ ceny kamióna kurzom 25)
- [x] Admin SK + CZ (Michal „ano“ vo vlákne): 30 parametrov SK 637 + 30 CZ 2449 — zobrazovaný názov „Vzorka Diamond“ / „Vzorka druhej vrstvy“ (CZ „Vzorek …“), voľba „Áno“ -> farba; kód ostáva v internom názve a popise; tabuľka starý → nový `/mnt/project-files/vzorky-nazvy/2026-11-02-stare-nove.md`
- [x] Kontrola naživo (Michalov Chrome): stránka vzoriek, košík, panel košíka a pokladňa SK aj CZ bez kódu a „Áno“; 1V aj ?novy=0 vyberú vzorku
- [x] Testy naživo vzoriek (tools/test-1v/ovladac-vzorky.mjs, scenare-vzorky.mjs) hľadajú kód aj v popise „[D-9]“ a voľbu „chcem“ aj ako farbu; S39 pokladne 1366×610 (kratší CZ súhrn)
- [ ] ❓ Objednávka a e-mail: Shoptet tam píše „Vzorka Diamond - Čierna prešívaná bronzovou“ (pomlčka je Shoptetu) — overiť pri najbližšej skutočnej objednávke vzoriek (Michal)
- [x] CZ vzorkovník 2449: základná cena 1,21 Kč (bežná 1 Kč) → 0 Kč ako SK (Michal vo vlákne 2. 11.; admin ~18:54 UTC), 3 vzorky = 297 Kč na stránke aj v košíku; návrat 1,21 / 1 Kč

## Kamión v pokladni: rekapitulácia a ponuka tapacíru (Michal 2. 11. 2026, 16:55)
- [x] Príčina: karta „Váš košík“ brala rozpis kamióna zo súhrnu vpravo, ktorý ešte nebol hotový -> len názov a cena
- [x] opc/kamionKarta.js: rozpis z príplatkov riadku / súhrnu konfigurátora (len jediný kamión a len keď sedí), ako pri autách: hneď Vozidlo a „Typ a farba materiálu“, ostatné po „Zobraziť viac“
- [x] Ponuka „Tapacír dverí“ pri TIR bez tapacíru: +119 € (CZ Čalounění +2 980 Kč), hodnoty ako konfigurátor „Rovnaké ako koberce“, výmena riadku cez overený postup ponuky k setu (spustiVymenu), súhrn do poznámky doplnený v rovnakom formáte (addSameDoorPanelsToSummary)
- [x] Testy: tools/test-kamion-tapacir.mjs (12, SK + CZ), OPC S90/S91 (podvrh: KAMION_PRODUKT, košík „kamionBez“), celá sada SK 146 OK
- [x] Náhľad PC 1366 + telefón 390 — /mnt/project-files/kamion-pokladna/
- [x] Michalov súhlas s náhľadom („áno, páči sa mi to“, 2. 11. 17:47)
- [x] Celá sada SK + CZ, push, CDN (aj assets/img/kosik/tapacir-dveri.jpg), naživo s 153f0ec (SK 19:57, CZ 20:12), kontrola SK v Michalovom Chrome OK
- [x] Kniha OPC § 10.31
- [x] Kontrola CZ naživo: chýbalo Vozidlo aj ponuka Čalounění (súhrn CZ konfigurátora so SK hodnotami) -> oprava suhrnSedi (normalizeOptionText), bez „Bez nite“, vozidlo „DAF XF 2022–2025“; test „CZ živý“
- [x] Oprava CZ na main (a97c0f5), CDN, naživo SK 21:07 + CZ 21:20 (návrat 153f0ec), kontrola SK aj CZ v Michalovom Chrome OK
- [x] CZ karta: materiál zo Shoptetu a výbava ako CZ konfigurátor (súhrn má SK hodnoty), test „CZ: vlastný materiál…“
- [x] CZ texty naživo s 8681b1e (SK 21:52, CZ 21:53, návrat a97c0f5)
- [x] Kontrola CZ textov v Michalovom Chrome (cudzí kamión 14 170 Kč odobratý na Michalov pokyn, kontrola s 593b0c1 OK)
- [x] Klasický košík / súhrn v pokladni na CZ po česky (cart.js + opc/kamionZobrazenie.js, test-cart-summary-cz)
- [x] Klasický košík CZ po česky naživo s 593b0c1 (SK 22:37, CZ 22:38, návrat 8681b1e), kontrola v Michalovom Chrome OK
- [ ] Súhrn CZ konfigurátora (poznámka objednávky) má SK hodnoty materiálu a výbavy — riešiť len s Jánom (export)
- [x] Brain (log + mapa modulov)

## Čitateľnejší konfigurátor a širšie Pred a po (7. 11. 2026)
- [x] Širšie „Pred a po“ pri boxe (616, CZ 2427), len PC na šírku: _lcd1v-obsah-boxy.scss
- [x] Konfigurátor variant A „Piesok a bronz“: premenné --kf-* v _lcd1v-kroky.scss, box 616 a vzorkovník 637
- [x] Farby z kontrastného auditu (polia, zelené tlačidlá, pokladňa, titulka, menu, nadpisy, kamióny v časti RUČNE)
- [x] Vydanie: 657e72d naživo SK aj CZ 8. 11. 2026 (návrat SK daa471a, CZ 8c26ce9)
## Mercedes triedy V W447 -> stránka triedy V 646 (8. 11. 2026)
- [x] Zhoda modelov: Mercedes-Benz „V Class“ (rok 2014+), „V Class M/L/XL (…)“ (rok 2014+); Vito, Viano, EQV, VLE, Metris, W638 bez zmeny (functions/vclassPresmerovanie.js)
- [x] Konfigurátor 1V (jedno, dvoj, rohože, len SK): oznámenie v karte auta + presmerovanie po 1,5 s, odkaz „Prejsť hneď“ (konfigurator1v/vclass-presmerovanie.js, _lcd1v-kroky.scss)
- [x] Uložené auto z predošlej stránky: presmeruje raz, po návrate len odkaz (bez slučky); stránka triedy V nepresmerúva
- [x] Titulka „Zvoliť model“: trieda V rovno na stránku triedy V (main.js saveModel), CZ bez zmeny
- [x] Stránka triedy V: ?rok= a ?velkost= predvyplnia rok a dĺžku (vclass/app.js)
- [x] Test tools/test-vclass-presmerovanie.mjs (1366 + 390) a test-konfigurator-1v na 598, 601, 619, 616
- [x] Revízia: ?rok/?velkost len pri príchode (uloží sa, z adresy zmizne; F5 a Späť = uložený výber)
- [x] Revízia: zmena z klávesnice bez odpočtu (Enter / Pokračujte ďalej / odkaz), stála oblasť aria-live, príznak presmerovania aj pri zmene auta
- [x] Revízia: titulka zapíše príznak presmerovania; roky triedy V po aktuálny rok (ukážu sa len roky z adminu)
- [x] Okno „Máte Mercedes triedy V?“ namiesto samostatného nápisu pod výberom auta (zákazník už bol na stránke triedy V): Prejsť / Zostať tu, pri načítaní najviac raz za session na produkte; náhľad, čaká na Michala (vetva vclass-okno)
- [x] Okno „Máte Mercedes triedy V?“ ZRUŠENÉ (Michal 9. 11. 2026: „V-Class v obyčajnom konfigurátore neexistuje“): výber triedy V vždy presmeruje (myšou po 1,5 s, z klávesnice Enter / „Pokračujte ďalej“ / odchod z polí auta), návrat z triedy V na obyčajný produkt výber auta vynuluje. Dlaždice triedy V: „Pridať k setu“ zelené, „Odobrať“ biele, zľava ako zlatá pečať „−18 % zľava“ nad fotkou.
- [ ] Vydanie: commit, push, prepnutie verzie SK (nerobí sa bez pokynu)

## Kontrast webu, druhé kolo (8. 11. 2026)
- [x] Blog: zlatý prechod .zlato (nadpisy, čísla 01, 02 …) len z tmavých stupňov, čísla v obsahu, iniciálka, „−“ otvorenej otázky, odkazy pri prejdení myšou (_lcdBlog.scss, tools/vloz-lcd-blog-css.py)
- [x] Titulka: otázka FAQ pri prejdení myšou #7c5f16 (_lcdHome.scss)
- [x] Prázdny košík: „+“ v sete #7c5f16 (_lcdOpc.scss)
- [x] Zoznam produktov: názov produktu #7c5f16 / pri prejdení #14110c, zoradenie #7c5f16; stránka FAQ: „+“ a otvorená otázka #7c5f16 (_lcdKorene.scss)
- [x] Trieda V: rám selectov rok a veľkosť #8f7020, neaktívne „Dokončite výber“ #48412f (vclass/styl.js)
- [x] Trieda V, zvyšok auditu: krúžky čísel krokov .lv-c-k #48412f, prepínače .lv-s1 rám #957622 a krúžok #8f7020, zelené tlačidlá --lv-zg stred #1f7a52 (ako celý web), polia formulára .vt-p #857d6a
- [x] Po kontrole CZ: hviezdička povinných polí na antracitovom formulári #ff9d8f, podnadpisy „Pred a po“ #8a8370 (_lcdHome.scss), „Změnit“ namiesto „Zmeniť“ na CZ v kartách druhej vrstvy a kompletu (druha-vrstva.js, komplet-ponuka.js)
- [x] Vydanie: 657e72d naživo SK aj CZ 8. 11. 2026 (návrat SK daa471a, CZ 8c26ce9)

## Trieda V: rozpis v košíku — najprv auto, potom objednané časti (8. 11. 2026 večer)
- [x] Testy najprv (červené): test-kosik-vclass A + B (poradie, rok raz, zbalené), test-kosik-auto-hodnotenie (/kosik/, rekapitulácia, CZ bez zmeny, rohož bez príplatkov), test-opc-jednotky (polozky A1 trieda V)
- [x] vclassKarta.js riadkyVclass: Auto (rok len raz, bez auta Rok výroby), Volant, Bočné posuvné dvere, Sedadlá „2 v 2. rade, 2 v 3. rade“, Stolček v 2. a 3. rade Áno/Nie, Medzi prednými sedadlami, Elektrické zásuvky pod sedadlami Áno/Nie; potom časti, „2. a 3. rad“ bez „: L“
- [x] Zbalené: Auto + objednané časti (aj farba boxov), údaje o aute po „Zobraziť viac“
- [x] cart.js: rovnaký rozpis 646 v /kosik/ a v rekapitulácii krokov; rohož bez príplatkov dostane „Auto:“ navrchu ako v karte pokladne
- [x] polozky.js hnedVidno: značky data-lcd-vc-hned (súhrn kroku 2)
- [ ] Vydanie: push, prepnutie verzie SK (nerobí sa bez pokynu)

## Trieda V: rozpis v košíku s nadpismi „Vaše auto“ a „Objednávate“ (variant B, 8. 11. 2026 večer)
- [x] Testy najprv (červené): test-kosik-vclass A + B (nadpisy, texty častí, zbalené, krížiky, rekapitulácia), test-kosik-auto-hodnotenie (/kosik/, CZ bez nadpisov), test-kosik-rozpis (lcdRozpisEl { nadpis }), test-opc-dakujeme, test-opc-jednotky
- [x] vclassKarta.js riadkyVclass: nadpis „Vaše auto“ + údaje o aute, nadpis „Objednávate“ + „Autokoberce k predným sedadlám“, „Autokoberce do 2. a 3. radu“, „Druhá vrstva k predným sedadlám“, „Farba boxov“
- [x] kosikRozpis.js lcdRozpisEl: riadok { nadpis } = li.lcd-rozpis__nadpis; dakujeme.js ho nepreberá
- [x] CSS _lcdKosik.scss + _lcdOpc.scss: 12 px Exo 2, veľké písmená, #7c5f16, bez odrážky (vloz-lcd-css.py)
- [ ] Vydanie: push, prepnutie verzie SK (nerobí sa bez pokynu)

## Trieda V CZ: presná kópia SK 646 na luxurycardesign.cz (CZ 2458, 8. 11. 2026, vetva vclass-cz)
- [x] Testy najprv (červené na 6dc79ca): tools/test-vclass-cz.mjs (texty, data-cz = CZ admin, register, poznámka), test-vclass.mjs --trh cz (podvrh CZ stránky kamiónov -> 2458, príplatky z tools/vclass-cz-admin.json)
- [x] functions/vclassProdukt.js: SK 646 / 68434, CZ 2458 / 46327, CZ_SPUSTENE = false
- [x] vclass/data-cz.js: mená a hodnoty príplatkov z CZ adminu (108 hodnôt), Samostatně v Kč
- [x] vclass/trh.js + texty-cz.js: t() (SK bez zmeny), CZ texty app.js, boxy.js, druha.js (texty z registra), obsah.js, sken.js; formulár CZ súhlas 40 a CZ stránka ochrany údajov
- [x] produkty.js: 581408 -> 2458 typ vclass
- [x] Poznámka objednávky: CZ ako SK („model: Mercedes-Benz V Class … rok“), overené testom
- [x] Rozrobené a odovzdané: košík (vclassKarta.js, cart.js, lcdKosikDoplnok.js jeVclass), presmerovanie (vclassPresmerovanie.js, vclass-presmerovanie.js, main.js) — preberajú pomocníci košík a presmerovanie
- [ ] Obsah pod konfigurátorom CZ (admin-html p1v-vclass *.cz.html, ciele.json cz) — pomocník obsah
- [ ] Po zverejnení CZ 2458: CZ_SPUSTENE = true, Popis z admin-html/dist/p1v-vclass-*.cz.html, test-vclass.mjs --trh cz --bez-podvrhu
- [ ] Vydanie: push, prepnutie verzie (nerobí sa bez pokynu)

## Kamióny vlna 4 a 5: 5 kamiónov a 6 dodávok — kód pripravený (13. 11. 2026, bez commitu)
- [x] kamion/stranky.js: 11 adries SK aj CZ (DAF XF, Ford F-MAX, IVECO Stralis Hi-Way, Volvo FH5, FH5 Aero; dodávky Citroën Jumper ×2, Peugeot Boxer ×2, Fiat Ducato, Mercedes-Benz Sprinter) — značka a model overené v živom data.json, CZ používa slovenský kľúč modelu
- [x] functions/kamionPolozka.js: jedno pravidlo pre kamión / dodávku (kód so slovom TRUCK, adresa „kamion“ alebo /autokoberce-do-dodavky-, názov „Autokoberce do dodávky“) — cart.js, autoPamat.js, poznamkaObjednavky.js, opc/kamionKarta.js, opc/krok2.js, opc/vzhlad.js, opc/dakujeme.js, lcdKosikDoplnok.js
- [x] seo-hreflang.js: zoznam CAKAJUCE (stránky, ktoré ešte nie sú v admine); po vytvorení SK aj CZ kópie presunúť adresu do ROVNAKE
- [x] tools/build-kamiony-stranky.mjs: značky Ford a IVECO, jedna kategória /autokoberce-do-dodavky/, dlaždica „Dodávky“ v prehľade, pätička, kategorie-znaciek.json; všetko podľa stranky.json, --priecinok na skúšku mimo repa, voliteľné pole fotkyMeno; admin-html/kamiony/ bez zmeny
- [x] Testy: tools/test-kamion-detekcia.mjs (25), tools/test-kamion-stranky-build.mjs (44), test-kamion-stranky.mjs (485), test-kamion-kosik.mjs (530), npm run kamion:test, truck:test, kosik:test zelené
- [ ] Texty a fotky nových stránok -> a3/export-stranky-json.mjs (vlny 4 a 5, slug bez predpony aj pri dodávkach) -> node tools/build-kamiony-stranky.mjs
- [ ] Logá assets/img/znacky/ford.svg a iveco.svg (dovtedy dlaždica značky s obrysom ťahača)
- [ ] Rozhodnúť text nápisu „Máte iný kamión? …“ na stránkach dodávok (kamion/texty.js pevne.text)
- [ ] Admin: produkty (kód TRUCK-…, názov „Autokoberce do dodávky …“), kategórie Ford, IVECO a dodávky; potom adresy z CAKAJUCE do ROVNAKE
- [ ] Overiť export pre výrobu, Back Office a CRM na objednávke dodávky zo stránky dodávky (názov bez slova „kamión“)
- [ ] Vydanie: commit, push, prepnutie verzie (nerobí sa bez pokynu)

- [x] Blog: produktové pásy z Blog linky (data-blog-okno) si na webe nechajú vlastný vzhľad a článok s nimi nedostane druhú automatickú kartu (19. 12. 2026)
- [x] Blog: fotky z Blog linky držia umiestnenie (hlavná nižšia bez čierneho pruhu, fotky v texte vpravo s obtekaním), odkazy v texte vo farbe webu (28. 12. 2026)

- [x] 24. 12. 2026: odpoveď „Koľko stojí poštovné?“ pod konfigurátorom 1V (598, dvoj, classic, premium, boxy, vzorky; SK aj CZ) podľa skutočných súm z pokladne: SK 7 €, do ČR a EÚ od 13 €; CZ 150 Kč do ČR aj SR, ostatné od 375 Kč (predtým „úplne zadarmo“)
