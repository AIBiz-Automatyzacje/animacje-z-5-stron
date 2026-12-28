/**
 * Wejście sekcji otwierającej
 * Najpierw rozciągają się cienkie linie siatki, jedna po drugiej, potem kolejno wyskakują elementy
 * rozrzucone wokół tytułu: z 90% do pełnego rozmiaru, najpierw jako szkic z kreski, a kolor dochodzi chwilę później.
 *
 * Użycie:
 *   <section id="otwarcie" style="position:relative;height:100vh">
 *     <h1>Kolor</h1>
 *     <div data-enter class="karta">…</div>
 *     <div data-enter class="kwadrat"><i data-wire class="kropka"></i></div>
 *   </section>
 *   <script src="wejscie-siatki.js"></script>
 *   <script>gridEntrance(document.getElementById("otwarcie"), { rows: [0.2, 0.8], cols: [0.5] });</script>
 *
 * Elementy [data-enter] wchodzą w kolejności z HTML. Na czas szkicu tracą tło i dostają kreskę;
 * to samo dzieje się z elementami [data-wire] w ich środku. Wygląd elementów ustawiasz w swoim CSS: po wejściu
 * komponent oddaje im własne kolory i przejścia, zostają po nim tylko linie.
 * Zależności: brak. Jeden plik.
 */
function gridEntrance(el, options) {
  const o = Object.assign(
    {
      rows: [0.2, 0.8], // linie poziome: położenie jako część wysokości
      cols: [0.08, 0.92], // linie pionowe: położenie jako część szerokości
      lineColor: "#E5E1D8", // kolor linii po wejściu
      wireColor: "#141414", // kolor kreski szkicu (linie i elementy na starcie)
      lineStep: 200, // odstęp między kolejnymi liniami, ms
      itemStep: 80, // odstęp między kolejnymi elementami, ms
      itemStart: 160, // opóźnienie pierwszego elementu, ms
      duration: 700, // czas wejścia jednego elementu, ms
      colorDelay: 400, // o ile później od ruchu dochodzi kolor, ms
      fromScale: 0.9, // skala elementu na starcie
      autoplay: true, // start od razu
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(.6,0,.6,1)";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dge-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dge-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dge-host){position:relative}
:where(.dge-line){display:block;position:absolute;pointer-events:none;background:var(--dge-line)}
:where(.dge-h){left:0;width:100%;height:1px;transform-origin:0 50%}
:where(.dge-v){top:0;height:100%;width:1px;transform-origin:50% 0}
:where(.dge-line.dge-wire){background-color:var(--dge-wire)}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);
  // to, bez czego efekt nie działa, idzie wprost na element: reguły strony (*{transition:…}, svg{height:auto}) tego nie ruszą
  const before = new Map();
  const keep = (n) => { if (!before.has(n)) before.set(n, n.getAttribute("style")); };
  const pin = (n, css) => { keep(n); for (const k in css) n.style.setProperty(k, css[k]); };
  const giveBack = () => before.forEach((v, n) => {
    if (n.getAttribute("style") !== v) { if (v === null) n.removeAttribute("style"); else n.setAttribute("style", v); } // odczyt przed usunięciem: bez niego Chrome zostawia puste style=""
    if (!n.getAttribute("class")) n.removeAttribute("class");
  });
  keep(el);
  el.classList.add("dge-host");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.setProperty("--dge-line", o.lineColor);
  el.style.setProperty("--dge-wire", o.wireColor);

  const line = (cls, side, at) => { const d = document.createElement("dge-line"); d.className = "dge-line " + cls; d.style[side] = at * 100 + "%"; el.insertBefore(d, el.firstChild); return d; };
  const hs = o.rows.map((y) => line("dge-h", "top", y));
  const vs = o.cols.map((x) => line("dge-v", "left", x));
  const items = Array.from(el.querySelectorAll("[data-enter]"));
  items.forEach((it) => { keep(it); it.classList.add("dge-item"); });

  // szkic idzie wprost na elementy użytkownika, bo ma przykryć ich własne tło i kolory; potem wraca styl sprzed szkicu
  const WIRE = { "background-color": "transparent", color: "var(--dge-wire)", "border-color": "var(--dge-wire)", "box-shadow": "inset 0 0 0 1px var(--dge-wire)", fill: "transparent", stroke: "var(--dge-wire)" };
  const rest = new Map();
  const wire = (n) => { keep(n); if (!rest.has(n)) rest.set(n, n.getAttribute("style")); n.style.transition = "none"; for (const k in WIRE) n.style.setProperty(k, WIRE[k]); };
  const unwire = (n, transition) => { n.style.cssText = rest.get(n) || ""; n.style.transition = transition; };
  const settle = () => { rest.forEach((v, n) => { if (v === null) { if (n.getAttribute("style") !== null) n.removeAttribute("style"); } else n.setAttribute("style", v); }); rest.clear(); };
  const wires = (it) => Array.from(it.querySelectorAll("[data-wire]")).filter((w) => !items.includes(w));

  function setUp() {
    settle(); // powtórka w trakcie wejścia: najpierw styl sprzed poprzedniego szkicu
    [...hs, ...vs].forEach((l) => (l.style.transition = "none"));
    items.forEach((it) => [it, ...wires(it)].forEach(wire));
    [...hs, ...vs, ...items].forEach((e) => e.classList.add("dge-wire"));
    hs.forEach((l) => (l.style.transform = "scaleX(0)"));
    vs.forEach((l) => (l.style.transform = "scaleY(0)"));
    items.forEach((it) => { it.style.transform = `scale(${o.fromScale})`; it.style.opacity = "0"; });
  }

  // ruch i przezroczystość od razu z opóźnieniem, kolory później osobnym, krótkim przejściem
  function enter(e, delay) {
    const cd = delay + o.colorDelay, D = o.duration / 1000 + "s";
    const colors = `color .3s ${cd}ms ease-in-out, background-color .3s ${cd}ms ease-in-out, border-color .3s ${cd}ms ease-in-out, box-shadow .3s ${cd}ms ease-in-out, fill .3s ${cd}ms ease-in-out, stroke .3s ${cd}ms ease-in-out`;
    const move = `opacity ${D} ${delay}ms ${EASE}, transform ${D} ${delay}ms ${EASE}, ${colors}`;
    if (rest.has(e)) { wires(e).forEach((w) => unwire(w, colors)); unwire(e, move); }
    else { e.style.transition = move; e.style.transform = ""; e.style.opacity = ""; }
    e.classList.remove("dge-wire");
  }

  let timer = 0, dead = false;
  function play() {
    clearTimeout(timer);
    if (reduce) return; // bez ruchu: linie i elementy od razu w stanie końcowym
    setUp();
    void el.offsetHeight;
    hs.forEach((l, i) => enter(l, i * o.lineStep));
    vs.forEach((l, i) => enter(l, i * o.lineStep + o.lineStep / 2));
    items.forEach((it, i) => enter(it, i * o.itemStep + o.itemStart));
    // po wejściu elementy odzyskują własne przejścia (inaczej ich :hover na stronie zostałby spowolniony)
    timer = setTimeout(settle, Math.max(0, items.length - 1) * o.itemStep + o.itemStart + Math.max(o.duration, o.colorDelay + 300) + 100);
  }

  if (o.autoplay || reduce) play();

  return {
    play, // odtwórz wejście od początku
    destroy() {
      if (dead) return;
      dead = true;
      clearTimeout(timer);
      [...hs, ...vs].forEach((l) => l.remove());
      items.forEach((it) => it.classList.remove("dge-item", "dge-wire"));
      el.classList.remove("dge-host");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { gridEntrance };
