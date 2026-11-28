// Doprava „E-mailom (PDF)“ (CZ „E-mailem (PDF)“) len pre darčekovú poukážku (Michal 28. 11. 2026).
// Atypickú dopravu Shoptetu nepoužívame (DPD kuriéri ju už majú zapnutú), preto rozhoduje OBSAH KOŠÍKA:
//   - v košíku IBA poukážky -> v ponuke len e-mailová doprava a je zvolená,
//   - inak (koberce, mix poukážka + koberce, neznámy košík) -> e-mailová doprava sa skryje, ostáva bežný kuriér,
//   - e-mailová doprava v ponuke nie je -> nič sa nemení.
// E-mailová doprava = názov (.shipping-billing-name) bez diakritiky obsahuje „email“ alebo „e-mail“.
// Poukážka = riadok súhrnu (#summary-box .cart-item) s kódom POUKAZ… (SK POUKAZKA-100…800, CZ POUKAZ-2500…20000) alebo 641…,
// odkazom /darcekova-poukazka… / /darkovy-poukaz… alebo názvom „Darčeková poukážka“ / „Dárkový poukaz“.
// Platí pre OPC (krok1Model.js) aj klasický /objednavka/krok-1/ Shoptetu (initEmailDoprava, main.js, SK aj CZ).

function bezDiakritiky(s) {
  return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/** Je to e-mailová doprava podľa názvu? */
export function jeEmailDoprava(nazov) {
  return /e-?mail/.test(bezDiakritiky(nazov));
}

/** Je riadok súhrnu košíka darčeková poukážka? */
export function jePoukazkaPolozka(item) {
  if (!item) return false;
  const sku = String(item.getAttribute("data-micro-sku") || "").trim();
  if (/^poukaz/i.test(sku) || /^641(\/|-|$)/.test(sku)) return true;
  const a = item.querySelector("a[href]");
  const href = bezDiakritiky(a ? a.getAttribute("href") : "");
  if (/\/(darcekova-poukazk|darkovy-poukaz)/.test(href)) return true;
  const nazov = bezDiakritiky(item.querySelector(".cart-item-name, .main-link") ? item.querySelector(".cart-item-name, .main-link").textContent : "");
  return /(darcekova poukazk|darkovy poukaz)/.test(nazov);
}

/** V košíku (súhrn #summary-box kroku 1) sú IBA poukážky? Prázdny / nerozoznaný súhrn -> false (e-mail sa skryje). */
export function lenPoukazky(doc) {
  const box = doc && doc.getElementById ? doc.getElementById("summary-box") : null;
  const polozky = box ? box.querySelectorAll(".cart-item") : [];
  if (!polozky.length) return false;
  return Array.prototype.every.call(polozky, jePoukazkaPolozka);
}

/**
 * Pravidlo nad zoznamom dopráv [{ nazov, … }] -> { ponechat: [indexy], zmena: bool } | null (nič nemeniť).
 * null = e-mailová doprava v ponuke nie je, alebo by po pravidle neostala žiadna doprava.
 */
export function pravidloDopravy(nazvy, lenPouk) {
  const email = [], ine = [];
  nazvy.forEach(function (n, i) { (jeEmailDoprava(n) ? email : ine).push(i); });
  if (!email.length) return null;
  const ponechat = lenPouk ? email : ine;
  if (!ponechat.length) return null;
  return { ponechat: ponechat, zmena: ponechat.length !== nazvy.length };
}

// ------------------------------------------------------------------ klasický krok 1 Shoptetu (DOM)

const ZNACKA = "data-lcd-email-skryte";

function formKroku1(doc) {
  return Array.prototype.find.call(doc.querySelectorAll("form"), function (f) {
    return /\/action\/orderingProcess\/Step1Validate\/?$/i.test(f.getAttribute("action") || "");
  }) || null;
}

/** Jeden prechod nad stránkou kroku 1: skryje nepovolené dopravy, pri skrytej zaškrtnutej klikne na prvú povolenú. */
export function upravKrok1(doc) {
  const form = formKroku1(doc);
  if (!form) return false;
  const inputy = Array.prototype.slice.call(form.querySelectorAll('input[type="radio"][name="shippingId"]'));
  if (!inputy.length) return false;
  const nazvy = inputy.map(function (i) {
    const l = i.id ? doc.querySelector('label[for="' + i.id + '"]') : null;
    const w = i.closest(".radio-wrapper");
    const n = (l && l.querySelector(".shipping-billing-name")) || (w && w.querySelector(".shipping-billing-name"));
    return n ? n.textContent : "";
  });
  const p = pravidloDopravy(nazvy, lenPoukazky(doc));
  if (!p || !p.zmena) return false;
  let zaskrtnutaSkryta = false;
  inputy.forEach(function (i, k) {
    const w = i.closest(".radio-wrapper") || i;
    const skry = p.ponechat.indexOf(k) < 0;
    if (skry) {
      if (w.getAttribute(ZNACKA) !== "1") { w.setAttribute(ZNACKA, "1"); w.style.display = "none"; }
      // skrytý riadok bez „active“ aj bez zaškrtnutia: checkout-3g.js (replacingChosenShippingAndBilling) inak zlepí
      // názvy aktívnych riadkov („Expres kurier DPDE-mailom (PDF)“), živý test 28. 11. 2026
      if (w.classList) w.classList.remove("active");
      if (i.checked) { zaskrtnutaSkryta = true; i.checked = false; }
    } else if (w.getAttribute(ZNACKA) === "1") {
      w.removeAttribute(ZNACKA);
      w.style.display = "";
    }
  });
  const nicZaskrtnute = !inputy.some(function (i) { return i.checked; });
  if (zaskrtnutaSkryta || (nicZaskrtnute && p.ponechat.length === 1)) {
    const prva = p.ponechat.map(function (k) { return inputy[k]; }).find(function (i) { return !i.disabled; });
    if (prva && !prva.checked) prva.click(); // klik, aby Shoptet prepočítal platby a súhrn
  }
  return true;
}

// ------------------------------------------------------------------ krok 2 (zvolená doprava z relácie Shoptetu)

/** Názov dopravy v súhrne kroku 2 ([data-testid="recapDeliveryMethod"] bez ceny) alebo "". */
export function dopravaZoSuhrnu(doc) {
  const el = doc && doc.querySelector ? doc.querySelector('[data-testid="recapDeliveryMethod"]') : null;
  if (!el) return "";
  const k = el.cloneNode(true);
  k.querySelectorAll('[data-testid="recapItemPrice"]').forEach(function (x) { x.remove(); });
  return String(k.textContent || "").replace(/\s+/g, " ").trim();
}

/** Krok 2 ukazuje e-mailovú dopravu, hoci košík nie je len z poukážok (box / koberce by išli bez kuriéra)? */
export function zlaDopravaKrok2(doc) {
  const n = dopravaZoSuhrnu(doc);
  return !!n && jeEmailDoprava(n) && !lenPoukazky(doc);
}

/**
 * Stráž kroku 2 (SK aj CZ, s OPC aj bez): kým súhrn ukazuje e-mailovú dopravu pri košíku, ktorý nie je len z poukážok,
 * „Objednať“ neprejde — submit sa zastaví (capture na dokumente, registrovaný pred OPC aj pred jQuery Shoptetu) a zákazník
 * ide na klasický krok 1, kde upravKrok1 zvolí kuriéra. Opačný prípad (len poukážka a kuriér) nie je nebezpečný, ten
 * rieši OPC (prepniDopravu). -> true, keď stráž stojí (stránka má formulár Step2Validate)
 */
export function strazKrok2(doc, presmeruj) {
  try {
    doc = doc || document;
    const form = Array.prototype.find.call(doc.querySelectorAll("form"), function (f) {
      return /\/action\/orderingProcess\/Step2Validate\/?$/i.test(f.getAttribute("action") || "");
    });
    if (!form) return false;
    const chod = presmeruj || function () { window.location.assign("/objednavka/krok-1/"); };
    doc.addEventListener("submit", function (e) {
      try {
        if (e.target !== form || !zlaDopravaKrok2(doc)) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        chod();
      } catch (x) {}
    }, true);
    return true;
  } catch (e) {
    return false;
  }
}

export const KLUC_PREPNUTIA = "lcdOpcPrepnutieDopravy";

/**
 * OPC krok 2: krok1Model zmenil zvolenú dopravu pravidlom (m.prepnutaDoprava) -> relácia Shoptetu má inú, než košík
 * smie (e-mail pri boxe / kuriér pri samotnej poukážke). Step1Validate s povolenou dopravou a znova krok 2. Zlyhanie,
 * rýchla platba cez banku (kód banky by sa stratil) alebo druhý pokus do 60 s -> klasický krok 1.
 * o = { posliStep1, ulozisko, krok2(), krok1(), teraz() } -> Promise<"krok2" | "krok1">
 */
export function prepniDopravu(m, o) {
  const krok1 = function () { o.krok1(); return "krok1"; };
  const teraz = o.teraz ? o.teraz() : Date.now();
  let posledne = 0;
  try { posledne = Number(o.ulozisko && o.ulozisko.getItem(KLUC_PREPNUTIA)) || 0; } catch (e) { posledne = 0; }
  if (teraz - posledne < 60000) return Promise.resolve(krok1());
  try { if (o.ulozisko) o.ulozisko.setItem(KLUC_PREPNUTIA, String(teraz)); } catch (e) {}
  const pl = m.platby.find(function (p) { return p.id === m.zvolenaPlatba; });
  if (pl && pl.podmetoda === "pis") return Promise.resolve(krok1());
  return Promise.resolve(o.posliStep1(m, { shippingId: m.zvolenaDoprava, billingId: m.zvolenaPlatba }))
    .then(function (r) {
      if (!r || !r.ok) return krok1();
      o.krok2();
      return "krok2";
    }, krok1);
}

/** Klasický /objednavka/krok-1/ (SK aj CZ, aj bez OPC): pravidlo hneď a po každom prekreslení dopráv Shoptetom. */
export function initEmailDoprava(doc) {
  try {
    doc = doc || document;
    if (!formKroku1(doc)) return;
    upravKrok1(doc);
    if (typeof MutationObserver === "undefined") return;
    let caka = false;
    const obs = new MutationObserver(function () {
      if (caka) return;
      caka = true;
      setTimeout(function () {
        caka = false;
        try { upravKrok1(doc); } catch (e) {}
      }, 50);
    });
    obs.observe(doc.body, { childList: true, subtree: true });
  } catch (e) {}
}
