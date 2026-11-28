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
      if (i.checked) zaskrtnutaSkryta = true;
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
