/**
 * Edytor krzywej
 * Pole z krzywą animacji i dwoma uchwytami do przeciągania; po puszczeniu uchwytu przez scenę
 * przelatuje papierowy samolot, przyspieszając i zwalniając dokładnie według ustawionej krzywej.
 *
 * Użycie:
 *   <div id="krzywa" style="width:240px;height:240px"></div>
 *   <script src="edytor-krzywej.js"></script>
 *   <script>
 *     const ed = curveEditor(document.getElementById("krzywa"), { onChange: (css) => console.log(css) });
 *   </script>
 *
 * Element jest polem krzywej (kwadrat od 0 do 1 w obu osiach). Pod nim komponent dopisuje zapis
 * cubic-bezier(...). Samoloty lecą w warstwie nałożonej na `stage` (domyślnie całe okno).
 * Lot to zwykłe przejście CSS z ustawioną krzywą, więc samolot jest wiernym podglądem easingu.
 * Rozmiar pola ustawiasz w swoim CSS, kolory krzywej, linii i samolotu w opcjach.
 * Przy włączonym „ogranicz ruch” w systemie samolot nie leci, krzywa i zapis działają.
 *
 * Zależności: brak. Jeden plik.
 */
function curveEditor(el, options) {
  const o = Object.assign(
    {
      p1: [0.65, 0], // pierwszy uchwyt (x, y) w układzie cubic-bezier
      p2: [0.45, 1], // drugi uchwyt
      overshoot: 0, // ile uchwyt może wyjść poza pole w pionie (0.5 = krzywa z odbiciem); oryginał 0
      duration: 3000, // czas lotu samolotu w ms
      planes: 5, // ile samolotów krąży na zmianę
      stage: null, // element, nad którym latają samoloty; null = całe okno
      start: [0.08, 0.9], // punkt startu samolotu w ułamkach szerokości i wysokości sceny
      flight: null, // wektor lotu [dx, dy] w px; null = liczony z rozmiaru sceny (w prawo i w górę)
      planeSize: 64, // szerokość samolotu w px
      color: "#141414", // kolor krzywej i uchwytów
      guide: "rgba(20,20,20,.14)", // kolor linii pomocniczych
      planeColor: "#E8590C", // kolor samolotu
      label: true, // pokazuj zapis cubic-bezier pod polem
      onChange: null, // funkcja(cssString) wołana przy każdej zmianie krzywej
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";
  const P = "cke-";

  // ---------- style ----------
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("cke-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "cke-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.cke-field){position:relative;touch-action:none;user-select:none}
:where(.cke-stage){position:relative}
:where(.cke-handle){position:absolute;width:16px;height:16px;border-radius:50%;cursor:grab;display:grid;place-items:center}
:where(.cke-handle)::after{content:"";width:10px;height:10px;border-radius:50%;background:var(--cke-c);box-shadow:0 0 0 3px #fff;transition:transform .2s cubic-bezier(.4,0,.2,1)}
:where(.cke-handle:hover)::after,:where(.cke-handle.cke-on)::after{transform:scale(1.35)}
:where(.cke-handle.cke-on){cursor:grabbing}
:where(.cke-end){display:block;position:absolute;width:8px;height:8px;border-radius:50%;background:var(--cke-c)}
:where(.cke-label){display:block;position:absolute;left:50%;transform:translateX(-50%);top:calc(100% + 12px);white-space:nowrap;font:500 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--cke-c);opacity:.8}
:where(.cke-layer){display:block;inset:0;pointer-events:none;overflow:hidden;z-index:5}
:where(.cke-plane){display:block;position:absolute;left:0;top:0;will-change:transform}`;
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

  // ---------- pole krzywej ----------
  keep(el);
  el.classList.add("cke-field");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.setProperty("--cke-c", o.color);

  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", P + "svg");
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;max-width:none;overflow:visible;transition:none";
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  el.appendChild(svg);
  const mk = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); n.setAttribute("vector-effect", "non-scaling-stroke"); n.style.transition = "none"; svg.appendChild(n); return n; };
  // linie pomocnicze: krawędzie pola przedłużone poza nie, jak siatka strony
  mk("line", { x1: -30, y1: 0, x2: 130, y2: 0, stroke: o.guide, "stroke-width": 1 });
  mk("line", { x1: -30, y1: 100, x2: 130, y2: 100, stroke: o.guide, "stroke-width": 1 });
  mk("line", { x1: 0, y1: -30, x2: 0, y2: 130, stroke: o.guide, "stroke-width": 1 });
  mk("line", { x1: 100, y1: -30, x2: 100, y2: 130, stroke: o.guide, "stroke-width": 1 });
  const line1 = mk("line", { x1: 0, y1: 100, stroke: o.color, "stroke-width": 1, opacity: 0.55 });
  const line2 = mk("line", { x1: 100, y1: 0, stroke: o.color, "stroke-width": 1, opacity: 0.55 });
  const curve = mk("path", { fill: "none", stroke: o.color, "stroke-width": 2, "stroke-linecap": "round" });

  const dot = (x, y) => { const d = document.createElement("cke-end"); d.className = P + "end"; d.style.cssText = "margin:-4px 0 0 -4px;transition:none"; d.style.left = x + "%"; d.style.top = y + "%"; el.appendChild(d); return d; };
  const ends = [dot(0, 100), dot(100, 0)];
  const handle = () => { const h = document.createElement("cke-handle"); h.className = P + "handle"; h.style.cssText = "margin:-8px 0 0 -8px;transition:none"; h.setAttribute("role", "slider"); h.setAttribute("aria-label", "Uchwyt krzywej"); el.appendChild(h); return h; };
  const h1 = handle(), h2 = handle();
  let label = null;
  if (o.label) { label = document.createElement("cke-label"); label.className = P + "label"; label.style.transition = "none"; el.appendChild(label); }

  // punkty w układzie cubic-bezier: x od 0 do 1, y od 0 (dół) do 1 (góra)
  const p1 = { x: o.p1[0], y: o.p1[1] }, p2 = { x: o.p2[0], y: o.p2[1] };
  let css = "";
  const r2 = (v) => (Math.round(v * 100) / 100).toFixed(2);

  function render() {
    const sx = (p) => p.x * 100, sy = (p) => (1 - p.y) * 100;
    curve.setAttribute("d", `M0,100 C${sx(p1)},${sy(p1)} ${sx(p2)},${sy(p2)} 100,0`);
    line1.setAttribute("x2", sx(p1)); line1.setAttribute("y2", sy(p1));
    line2.setAttribute("x1", sx(p2)); line2.setAttribute("y1", sy(p2));
    h1.style.left = sx(p1) + "%"; h1.style.top = sy(p1) + "%";
    h2.style.left = sx(p2) + "%"; h2.style.top = sy(p2) + "%";
    css = `cubic-bezier(${r2(p1.x)}, ${r2(p1.y)}, ${r2(p2.x)}, ${r2(p2.y)})`;
    if (label) label.textContent = css;
    if (o.onChange) o.onChange(css);
  }

  // ---------- przeciąganie ----------
  let dragging = null;
  function moveTo(point, e) {
    const r = el.getBoundingClientRect();
    point.x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    point.y = Math.max(-o.overshoot, Math.min(1 + o.overshoot, 1 - (e.clientY - r.top) / r.height));
    render();
  }
  function down(e) {
    const h = e.currentTarget;
    e.preventDefault();
    dragging = { h, point: h === h1 ? p1 : p2, id: e.pointerId };
    h.classList.add(P + "on");
    try { h.setPointerCapture(e.pointerId); } catch (_) {}
  }
  function move(e) { if (dragging && e.pointerId === dragging.id) moveTo(dragging.point, e); }
  function up(e) {
    if (!dragging || e.pointerId !== dragging.id) return;
    dragging.h.classList.remove(P + "on");
    dragging = null;
    fly();
  }
  for (const h of [h1, h2]) { h.addEventListener("pointerdown", down); h.addEventListener("pointermove", move); h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up); }

  // ---------- samoloty ----------
  const stage = o.stage || document.body;
  const layer = document.createElement("cke-layer");
  layer.className = P + "layer";
  layer.style.position = stage === document.body ? "fixed" : "absolute";
  if (stage !== document.body) {
    keep(stage);
  stage.classList.add("cke-stage");
  if (getComputedStyle(stage).position === "static") stage.style.position = "relative";
  }
  stage.appendChild(layer);

  const planeSvg = (c) =>
    `<svg viewBox="0 0 48 30" width="100%" style="display:block;width:100%;height:auto;max-width:none;overflow:visible;transition:none" aria-hidden="true">
      <path d="M1 3 L47 15 L15 16 Z" fill="${c}"/>
      <path d="M15 16 L47 15 L9 28 Z" fill="${c}" opacity=".7"/>
      <path d="M15 16 L20 22 L47 15 Z" fill="${c}" opacity=".45"/>
    </svg>`;
  const planes = [];
  for (let i = 0; i < o.planes; i++) {
    const p = document.createElement("cke-plane");
    p.className = P + "plane";
    p.style.transition = "transform 0s";
    p.style.width = o.planeSize + "px";
    p.innerHTML = planeSvg(o.planeColor);
    p.style.opacity = "0";
    layer.appendChild(p);
    planes.push(p);
  }
  let planeIndex = 0;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  // Cofnij samolot na start bez animacji, wpisz mu krzywą i po chwili zleć lot.
  function fly() {
    if (reduce || !planes.length) return;
    const W = layer.clientWidth, H = layer.clientHeight;
    const [dx, dy] = o.flight || [W * 1.15, -H * 0.95];
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    const x0 = W * o.start[0] - o.planeSize / 2, y0 = H * o.start[1];
    const p = planes[planeIndex];
    planeIndex = (planeIndex + 1) % planes.length;
    p.style.transitionDuration = "0s";
    p.style.transitionTimingFunction = css;
    p.style.transform = `translate(${x0}px,${y0}px) rotate(${angle}deg)`;
    p.style.opacity = "1";
    later(() => {
      p.style.transitionDuration = o.duration + "ms";
      p.style.transform = `translate(${x0 + dx}px,${y0 + dy}px) rotate(${angle}deg)`;
    }, 100);
  }

  render();
  let dead = false;

  return {
    fly,
    // ustaw uchwyty z kodu: setPoints([x1, y1], [x2, y2])
    setPoints(a, b) { if (a) { p1.x = a[0]; p1.y = a[1]; } if (b) { p2.x = b[0]; p2.y = b[1]; } render(); },
    get value() { return css; },
    get points() { return [[p1.x, p1.y], [p2.x, p2.y]]; },
    destroy() {
      if (dead) return;
      dead = true;
      for (const t of timers) clearTimeout(t);
      for (const h of [h1, h2]) { h.removeEventListener("pointerdown", down); h.removeEventListener("pointermove", move); h.removeEventListener("pointerup", up); h.removeEventListener("pointercancel", up); h.remove(); }
      svg.remove(); ends.forEach((d) => d.remove()); if (label) label.remove();
      layer.remove();
      el.classList.remove(P + "field"); stage.classList.remove("cke-stage");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { curveEditor };
