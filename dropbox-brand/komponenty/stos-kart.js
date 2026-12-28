/**
 * Stos kart
 * Stos kart folderów ułożonych jedna za drugą; przycisk dokłada na wierzch nową kartę, a starsze
 * przesuwają się do tyłu, maleją i ciemnieją.
 *
 * Użycie:
 *   <div id="stos"></div>
 *   <script src="stos-kart.js"></script>
 *   <script>
 *     const stack = cardStack(document.getElementById("stos"), { titles: ["Raporty", "Umowy", "Grafiki"] });
 *     // stack.add() dokłada kartę z kodu
 *   </script>
 *
 * Każda karta dostaje skalę exp(−0,05 · odległość od wierzchu) i jasność od 0,13 do 1, więc stos
 * wygląda na głęboki. Nowa karta startuje powiększona i przezroczysta. Po 15 kartach stos przesuwa
 * się w lewo, a najstarsze znikają. Wielkość kart i przycisku zmieniasz zmienną CSS --cst-w na .cst-root (szerokość
 * karty), kolor przycisku i napisy w opcjach.
 * Najlepiej wygląda na ciemnym tle (ciemnienie kart czyta się wtedy jak głębia).
 * Przy włączonym „ogranicz ruch” karty zmieniają się bez animacji.
 *
 * Zależności: brak. Jeden plik.
 */
function cardStack(el, options) {
  const o = Object.assign(
    {
      titles: ["Nowy folder"], // losowane tytuły kart
      icons: null, // tablica znaczników SVG ikon; null = zestaw wbudowanych kształtów
      initial: 5, // ile kart na starcie
      max: 15, // ile kart widać, zanim stos zacznie się przesuwać
      spacing: 40, // odstęp kart w px
      buttonLabel: "Nowy stos", // napis na przycisku
      privateLabel: "Prywatny", // podpis pod tytułem
      accent: "#E8590C", // kolor przycisku
      itemsLabel: (n) => `${n} ${n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "elementy" : "elementów"}`, // etykieta liczby
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "cst-";
  const ICONS = o.icons || [
    '<circle cx="12" cy="12" r="7"/>',
    '<rect x="5" y="5" width="14" height="14" rx="2"/>',
    '<path d="M12 4l8 15H4z"/>',
    '<path d="M12 4v16M4 12h16"/>',
    '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/>',
    '<path d="M4 9c3-3 5 3 8 0s5 3 8 0M4 15c3-3 5 3 8 0s5 3 8 0"/>',
    '<path d="M12 3l9 9-9 9-9-9z"/>',
    '<path d="M5 19L19 5M9 5h10v10"/>',
  ].map((p) => `<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${p}</svg>`);

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("cst-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "cst-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.cst-root){--cst-w:220px;display:block;position:relative;height:calc(var(--cst-w) * .86)}
:where(.cst-card){position:absolute;left:0;top:0;width:var(--cst-w);height:calc(var(--cst-w) * .86);box-sizing:border-box;background:#fff;border-radius:calc(var(--cst-w) * .07);color:#141414;font:600 calc(var(--cst-w) * .07)/1.15 Inter,system-ui,sans-serif;box-shadow:0 1px 0 rgba(20,20,20,.06);display:flex;flex-direction:column;justify-content:space-between;will-change:transform,filter}
:where(.cst-tag){display:block;align-self:flex-start;border:1px solid #E5E1D8;border-radius:99px;font-size:.72em;font-weight:600}
:where(.cst-thumbs){display:block;position:absolute;left:9%;top:24%;width:46%;height:36%}
:where(.cst-thumb){position:absolute;top:0;width:52%;height:100%;border-radius:8%;background:#fff;border:1px solid #E5E1D8;display:grid;place-items:center;box-shadow:0 2px 6px rgba(20,20,20,.08)}
:where(.cst-foot){display:flex;flex-direction:column;gap:.35em}
:where(.cst-title){display:flex;align-items:center;gap:.45em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
:where(.cst-title svg){flex:none}
:where(.cst-priv){font-weight:500;font-size:.78em;color:#6E6A61;display:flex;align-items:center;gap:.35em}
:where(.cst-text){display:block}
:where(.cst-btn:active){filter:brightness(.92)}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);
  // rozmiar ikon wprost na nich: reguła svg{height:auto} strony by go zmieniła
  const size = (box, sel, v) => box.querySelectorAll(sel).forEach((s) => Object.assign(s.style, { width: v, height: v, maxWidth: "none" }));
  const MOVE = reduce ? "none" : "transform .3s ease-out,opacity .2s ease-out,filter .3s ease-out";

  const root = document.createElement("cst-root");
  root.className = P + "root";
  el.appendChild(root);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = P + "btn";
  btn.style.cssText = `position:absolute;left:0;top:50%;box-sizing:border-box;width:calc(var(--cst-w) * .4);height:calc(var(--cst-w) * .4);min-width:0;min-height:0;max-width:none;margin:0;padding:1px 6px;border:0;border-radius:calc(var(--cst-w) * .06);color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.4em;font:600 calc(var(--cst-w) * .052)/1 Inter,system-ui,sans-serif;letter-spacing:normal;text-transform:none;z-index:999;box-shadow:0 6px 18px rgba(0,0,0,.18);transition:${reduce ? "none" : "transform .3s ease-out"}`;
  btn.style.background = o.accent;
  btn.innerHTML = `<svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" style="width:28%;height:28%;max-width:none;fill:none;stroke:currentColor"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg><cst-text class="${P}text"></cst-text>`;
  btn.lastChild.textContent = o.buttonLabel;
  root.appendChild(btn);

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const lock = '<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  let cards = [], lastNumber = 0, lastTitle = "";
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  function makeCard() {
    const c = document.createElement("cst-card");
    c.className = P + "card";
    c.style.transition = MOVE;
    c.style.padding = "calc(var(--cst-w) * .06)"; // odstępy wprost: *{margin:0;padding:0} strony wygrałoby z arkuszem
    let n; do { n = Math.round(Math.random() * 8 + 2); } while (n === lastNumber);
    lastNumber = n;
    let title; do { title = pick(o.titles); } while (o.titles.length > 1 && title === lastTitle);
    lastTitle = title;
    const icon = pick(ICONS);
    const thumbs = [0, 1, 2].map((k) => `<cst-thumb class="${P}thumb" style="box-sizing:content-box;left:${k * 24}%;transform:rotate(${(k - 1) * 6}deg);z-index:${k};color:${k === 2 ? o.accent : "#141414"}">${pick(ICONS)}</cst-thumb>`).join("");
    c.innerHTML = `<cst-tag class="${P}tag" style="padding:.25em .65em"></cst-tag><cst-thumbs class="${P}thumbs">${thumbs}</cst-thumbs>
      <cst-foot class="${P}foot"><cst-title class="${P}title">${icon}<cst-text class="${P}text"></cst-text></cst-title><cst-priv class="${P}priv">${lock}<cst-text class="${P}text"></cst-text></cst-priv></cst-foot>`;
    size(c, `.${P}thumb svg`, "46%"); size(c, `.${P}title svg`, "1.2em"); size(c, `.${P}priv svg`, "1em");
    c.querySelector("." + P + "tag").textContent = o.itemsLabel(n);
    c.querySelector(`.${P}title .${P}text`).textContent = title;
    c.querySelector(`.${P}priv .${P}text`).textContent = o.privateLabel;
    return c;
  }

  // Położenie każdej karty liczone od wierzchu stosu: skala, jasność, przesunięcie.
  function update() {
    const n = cards.length, sp = o.spacing, base = sp * 5.75;
    const lastX = base + sp * (Math.min(n, o.max) - 5);
    btn.style.transform = `translate(${lastX + sp * 4}px,-50%)`; // przycisk zachodzi na prawy brzeg wierzchniej karty
    cards.forEach((c, i) => {
      const d = n - i - 1;
      const scale = Math.exp(-0.05 * d);
      const bright = 0.13 + (0.87 * (i + (o.max - Math.min(n, o.max)))) / (o.max - 1);
      c.style.transform = `scale(${scale}) translateX(${lastX - sp * d}px)`;
      c.style.filter = `brightness(${Math.max(0, bright)})`;
      c.style.zIndex = i;
      if (d >= o.max) { c.style.opacity = "0"; if (!c._gone) { c._gone = true; later(() => { c.remove(); cards = cards.filter((x) => x !== c); }, 320); } }
    });
  }

  function add(animate) {
    const c = makeCard();
    const n = cards.length + 1, sp = o.spacing;
    const lastX = sp * 5.75 + sp * (Math.min(n, o.max) - 5);
    if (animate && !reduce) {
      c.style.transition = "none";
      c.style.opacity = "0";
      c.style.transform = `scale(1.2) translateX(${lastX}px)`;
      root.insertBefore(c, btn);
      void c.offsetWidth;
      c.style.transition = MOVE;
      c.style.opacity = "1";
    } else root.insertBefore(c, btn);
    cards.push(c);
    update();
  }

  for (let i = 0; i < o.initial; i++) add(false);
  const onClick = () => add(true);
  btn.addEventListener("click", onClick);
  let dead = false;

  return {
    add: () => add(true), // dołóż kartę z kodu
    get count() { return cards.length; },
    button: btn,
    destroy() {
      if (dead) return;
      dead = true;
      for (const t of timers) clearTimeout(t);
      btn.removeEventListener("click", onClick);
      root.remove();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { cardStack };
