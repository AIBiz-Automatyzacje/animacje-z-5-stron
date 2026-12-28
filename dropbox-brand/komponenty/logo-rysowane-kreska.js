/**
 * Logo rysowane kreską
 * Intro strony: rozciągają się linie siatki, logo kreśli się konturem, wypełnia kolorem,
 * maleje i odjeżdża do lewego dolnego rogu, a na koniec pojawia się nagłówek.
 *
 * Użycie:
 *   <div id="intro" style="position:relative;height:100vh">
 *     <svg viewBox="0 0 100 100"><path d="M10 90 L50 10 L90 90 Z"/></svg>
 *     <h1 data-intro-title>Twój nagłówek</h1>
 *   </div>
 *   <script src="logo-rysowane-kreska.js"></script>
 *   <script>const intro = drawnLogoIntro(document.getElementById("intro"));</script>
 *
 * Logo to dowolny <svg> z kształtami (path, polygon, rect, circle). Kreska rysuje się po każdym kształcie.
 * Komponent ustawia na elemencie zmienne --dli-sq-left, --dli-sq-top i --dli-sq-size (środkowy kwadrat
 * wyznaczony liniami), żeby dało się w nim ustawić nagłówek. Krój, kolor i miejsce nagłówka ustawiasz w swoim CSS,
 * kolory kreski i linii oraz wielkość logo w opcjach.
 * Zależności: brak. Jeden plik.
 */
function drawnLogoIntro(el, options) {
  const o = Object.assign(
    {
      logo: null, // <svg> z logo; domyślnie pierwszy <svg> w elemencie
      title: null, // element pokazywany na końcu; domyślnie [data-intro-title]
      fillColor: null, // wypełnienie logo; domyślnie kolor tekstu elementu
      drawColor: "#E8590C", // kolor kreski i świeżo wyrastających linii
      lineColor: "#E5E1D8", // kolor linii po wejściu
      strokeWidth: 1.5, // grubość kreski konturu w px
      startSize: 0.34, // logo na starcie jako część krótszego boku elementu
      endSize: 64, // logo po zmniejszeniu, px
      endLeft: 28, // odległość logo od lewej krawędzi po zmniejszeniu, px
      endBottom: 28, // odległość logo od dołu po zmniejszeniu, px
      maxSquare: 800, // największy bok środkowego kwadratu, px
      lines: true, // linie siatki wokół środkowego kwadratu i komórki logo
      autoplay: true, // start od razu po utworzeniu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const svg = o.logo || el.querySelector("svg");
  const title = o.title || el.querySelector("[data-intro-title]");
  if (!svg) return null;

  // ---------- style (jeden blok na stronę) ----------
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dli-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dli-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dli-root){position:relative;overflow:hidden}
:where(.dli-logo){display:block;position:absolute;z-index:2;left:var(--dli-sl);bottom:var(--dli-sb);width:var(--dli-ss);height:var(--dli-ss);line-height:0;--dli-tr:none}
:where(.dli-logo svg *){--dli-fo:0;--dli-so:1;--dli-tr:none}
:where(.dli-play .dli-logo svg *){animation:dli-draw 1.25s cubic-bezier(.4,0,.3,1) .5s forwards}
@keyframes dli-draw{to{stroke-dashoffset:0}}
:where(.dli-final .dli-logo){left:var(--dli-el);bottom:var(--dli-eb);width:var(--dli-es);height:var(--dli-es)}
:where(.dli-final .dli-logo svg *){--dli-fo:1;--dli-so:0}
:where(.dli-anim .dli-logo){--dli-tr:width 1.5s cubic-bezier(.5,0,.05,1) 1s,height 1.5s cubic-bezier(.5,0,.05,1) 1s,left 1.25s cubic-bezier(.5,0,.3,1) 1.25s,bottom 1.25s cubic-bezier(.5,0,.3,1) 1.25s}
:where(.dli-anim .dli-logo svg *){--dli-tr:fill-opacity .75s ease-in-out 1.25s,stroke-opacity .5s ease-in-out 1.5s}
:where(.dli-title){--dli-op:0;--dli-tr:none}
:where(.dli-final .dli-title){--dli-op:1}
:where(.dli-anim .dli-title){--dli-tr:opacity 1.25s ease-in-out 1.25s}
:where(.dli-line){display:block;position:absolute;z-index:1;background:var(--dli-draw);pointer-events:none;--dli-tr:none}
:where(.dli-v){width:1px;top:0;height:100%;transform:scaleY(0)}
:where(.dli-h){height:1px;left:0;width:100%;transform:scaleX(0)}
:where(.dli-final .dli-line){transform:none;background:var(--dli-line)}
:where(.dli-anim .dli-line){--dli-tr:transform 3s cubic-bezier(.5,0,0,1),background-color 1.5s ease-in-out .75s}
:where(.dli-x){opacity:0;transform:none;background:var(--dli-line)}
:where(.dli-final .dli-x){opacity:1}
:where(.dli-anim .dli-x){--dli-tr:opacity 1.5s ease-in-out 1.25s}
:where(.dli-root.dli-still *){--dli-tr:none;animation:none}`;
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
  el.classList.add("dli-root");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.setProperty("--dli-draw", o.drawColor);
  el.style.setProperty("--dli-line", o.lineColor);

  // logo w pozycjonowanej ramce
  const box = document.createElement("dli-logo");
  box.className = "dli-logo";
  box.style.transition = "var(--dli-tr)";
  const prevParent = svg.parentNode, prevNext = svg.nextSibling;
  el.appendChild(box);
  box.appendChild(svg);
  const shapes = svg.querySelectorAll("path,polygon,polyline,rect,circle,ellipse,line");
  pin(svg, { width: "100%", height: "100%", "max-width": "none", overflow: "visible", transition: "none" });
  // styl inline, który kształt miał już wcześniej, zostaje
  const LOOK = { stroke: "var(--dli-draw)", "stroke-dasharray": "1 1", "stroke-dashoffset": "1", "fill-opacity": "var(--dli-fo)", "stroke-opacity": "var(--dli-so)", "stroke-linejoin": "round", transition: "var(--dli-tr)" };
  svg.querySelectorAll("*").forEach((n) => { for (const k in LOOK) if (!n.style.getPropertyValue(k)) pin(n, { [k]: LOOK[k] }); });
  const lengths = Array.from(shapes, (s) => s.getAttribute("pathLength"));
  shapes.forEach((s) => {
    keep(s);
    s.setAttribute("pathLength", "1"); // kreska zawsze od 0 do 1, niezależnie od długości kształtu
    s.style.fill = o.fillColor || "currentColor";
  });
  if (title) { title.classList.add("dli-title"); pin(title, { opacity: "var(--dli-op)", transition: "var(--dli-tr)" }); }

  // linie: dwie pionowe i dwie poziome po bokach środkowego kwadratu, plus dwie wokół komórki logo
  const lines = [];
  if (o.lines) {
    const mk = (cls, origin) => { const d = document.createElement("dli-line"); d.className = "dli-line " + cls; d.style.transition = "var(--dli-tr)"; d.style.transformOrigin = origin; el.appendChild(d); lines.push(d); return d; };
    var vL = mk("dli-v", "center top"), vR = mk("dli-v", "center bottom"), hT = mk("dli-h", "right center"), hB = mk("dli-h", "left center");
    var xV = mk("dli-v dli-x", "center"), xH = mk("dli-h dli-x", "center");
  }

  function layout() {
    const W = el.clientWidth, H = el.clientHeight;
    if (!W || !H) return;
    const S = Math.min(o.maxSquare, Math.min(W, H) - 64);
    const ss = Math.min(W, H) * o.startSize;
    const set = (k, v) => el.style.setProperty(k, v + "px");
    set("--dli-sl", (W - ss) / 2); set("--dli-sb", (H - ss) / 2); set("--dli-ss", ss);
    set("--dli-el", o.endLeft); set("--dli-eb", o.endBottom); set("--dli-es", o.endSize);
    set("--dli-sq-left", (W - S) / 2); set("--dli-sq-top", (H - S) / 2); set("--dli-sq-size", S);
    // grubość kreski w jednostkach rysunku, żeby na ekranie wyszła strokeWidth px
    const vb = svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width ? svg.viewBox.baseVal.width : 100;
    shapes.forEach((s) => (s.style.strokeWidth = (o.strokeWidth * vb) / ss));
    if (o.lines) {
      vL.style.left = (W - S) / 2 + "px"; vR.style.left = (W + S) / 2 + "px";
      hT.style.top = (H - S) / 2 + "px"; hB.style.top = (H + S) / 2 + "px";
      xV.style.left = o.endLeft * 2 + o.endSize + "px";
      xH.style.top = H - (o.endBottom * 2 + o.endSize) + "px";
    }
  }

  let t1 = 0, dead = false;
  function play() {
    clearTimeout(t1);
    el.classList.add("dli-still");
    el.classList.remove("dli-final", "dli-anim", "dli-play");
    void el.offsetWidth; // utrwal stan startowy bez przejść
    el.classList.remove("dli-still");
    if (reduce) { el.classList.add("dli-final"); return; }
    void el.offsetWidth;
    el.classList.add("dli-anim", "dli-play", "dli-final");
    t1 = setTimeout(() => el.classList.remove("dli-anim"), 3000);
  }

  const ro = new ResizeObserver(layout);
  ro.observe(el);
  layout();
  if (o.autoplay || reduce) play();

  return {
    play, // odtwórz intro od początku
    finish() { clearTimeout(t1); el.classList.add("dli-still"); el.classList.add("dli-final"); el.classList.remove("dli-anim"); void el.offsetWidth; el.classList.remove("dli-still"); },
    destroy() {
      if (dead) return;
      dead = true;
      clearTimeout(t1); ro.disconnect();
      lines.forEach((l) => l.remove());
      shapes.forEach((s, i) => { if (lengths[i] === null) s.removeAttribute("pathLength"); else s.setAttribute("pathLength", lengths[i]); });
      if (prevParent) prevParent.insertBefore(svg, prevNext && prevNext.parentNode === prevParent ? prevNext : null);
      box.remove();
      if (title) title.classList.remove("dli-title");
      el.classList.remove("dli-root", "dli-final", "dli-anim", "dli-play", "dli-still");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { drawnLogoIntro };
