/**
 * Uchwyty krzywej się wydłużają
 * Na kaflu narysowana krzywa animacji z dwoma uchwytami. Po najechaniu uchwyty wysuwają się do połowy
 * kafla, krzywa robi się bardziej stroma, a całość zmienia kolor na biały.
 *
 * Użycie:
 *   <a class="kafel" href="#" style="position:relative;display:block;width:260px;height:420px">Ruch</a>
 *   <script src="uchwyty-krzywej.js"></script>
 *   <script>curveHandles(document.querySelector(".kafel"));</script>
 *
 * Kształt liczy skrypt w każdej klatce przejścia (350 ms), więc punkty, uchwyty i krzywa jadą razem.
 * Wygląd kafla w spoczynku (tło, kolor, krój) ustawiasz w swoim CSS. Kolory po najechaniu bierze z opcji, a przejście
 * (transition) kafla ustawia komponent.
 * Zależności: brak. Jeden plik.
 */
function curveHandles(tile, options) {
  const o = Object.assign(
    {
      color: "#141414", // kolor krzywej i punktów w spoczynku
      hoverBg: "#141414", // tło kafla po najechaniu
      hoverFg: "#FFFFFF", // kolor tekstu i rysunku po najechaniu
      from: [0.25, 0.3], // długość uchwytów w spoczynku (dolny, górny) jako część szerokości
      to: [0.5, 0.5], // długość uchwytów po najechaniu
      duration: 350, // czas przejścia, ms
      point: 12, // bok punktu, px
      line: 2, // grubość linii, px
      inset: "22% 11% 9% 11%", // pole na rysunek w kaflu (góra prawo dół lewo)
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = ".35s cubic-bezier(.4,0,.2,1)";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dch-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dch-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dch-tile){position:relative}
:where(.dch-box){display:block;position:absolute;pointer-events:none;--dch-f:var(--dch-c);--dch-s:var(--dch-c)}
:where(.dch-on .dch-box){--dch-f:var(--dch-hbg);--dch-s:var(--dch-hfg)}`;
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

  keep(tile);
  tile.classList.add("dch-tile");
  if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
  if (reduce) tile.classList.add("dch-still");
  const vars = { "--dch-c": o.color, "--dch-hbg": o.hoverBg, "--dch-hfg": o.hoverFg };
  pin(tile, vars);
  pin(tile, { transition: reduce ? "none" : `background-color ${T},color ${T}` });

  const box = document.createElement("dch-box");
  box.style.transition = "none";
  box.className = "dch-box";
  box.setAttribute("aria-hidden", "true");
  const [t, r, b, l] = o.inset.split(/\s+/);
  Object.assign(box.style, { top: t, right: r, bottom: b, left: l });
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;max-width:none;overflow:visible;transition:none";
  // przejście tylko na kolorach: położenie punktów i krzywej liczy skrypt, więc cudze *{transition:…} nie może go opóźniać
  const LOOK = { "dch-ln": `fill:none;stroke:var(--dch-s);transition:${reduce ? "none" : `stroke ${T}`}`, "dch-pt": `fill:var(--dch-f);stroke:var(--dch-s);transition:${reduce ? "none" : `fill ${T},stroke ${T}`}` };
  const mk = (tag, cls) => { const e = document.createElementNS(NS, tag); e.setAttribute("class", cls); e.style.cssText = LOOK[cls]; svg.appendChild(e); return e; };
  const curve = mk("path", "dch-ln"), tan1 = mk("path", "dch-ln"), tan2 = mk("path", "dch-ln");
  const pts = [0, 1, 2, 3].map(() => mk("rect", "dch-pt"));
  [curve, tan1, tan2].forEach((p) => p.setAttribute("stroke-width", o.line));
  pts.forEach((p) => { p.setAttribute("width", o.point); p.setAttribute("height", o.point); p.setAttribute("rx", o.point / 4); p.setAttribute("stroke-width", o.line); });
  box.appendChild(svg);
  tile.appendChild(box);

  // krzywa przejścia cubic-bezier(.4,0,.2,1) do wygładzenia ruchu uchwytów
  const bz = (t, a, b) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  const ease = (x) => { let lo = 0, hi = 1, t = x; for (let i = 0; i < 18; i++) { t = (lo + hi) / 2; if (bz(t, 0.4, 0.2) > x) hi = t; else lo = t; } return bz(t, 0, 1); };

  let W = 0, H = 0, k = 0, from = 0, target = 0, t0 = 0, raf = 0;
  function draw() {
    if (!W) return;
    const m = o.point / 2 + 1, w = W - 2 * m, h = H - 2 * m;
    const a = o.from[0] + (o.to[0] - o.from[0]) * k, c = o.from[1] + (o.to[1] - o.from[1]) * k;
    const P = [[m, m + h], [m + a * w, m + h], [m + (1 - c) * w, m], [m + w, m]];
    curve.setAttribute("d", `M${P[0]} C${P[1]} ${P[2]} ${P[3]}`);
    tan1.setAttribute("d", `M${P[0]} L${P[1]}`);
    tan2.setAttribute("d", `M${P[3]} L${P[2]}`);
    pts.forEach((p, i) => { p.setAttribute("x", P[i][0] - o.point / 2); p.setAttribute("y", P[i][1] - o.point / 2); });
  }
  function frame(now) {
    const u = Math.min(1, (now - t0) / o.duration);
    k = from + (target - from) * ease(u);
    draw();
    raf = u < 1 ? requestAnimationFrame(frame) : 0;
  }
  function go(on) {
    target = on ? 1 : 0;
    if (reduce) { k = target; draw(); return; }
    from = k; t0 = performance.now();
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function layout() { W = box.clientWidth; H = box.clientHeight; svg.setAttribute("viewBox", `0 0 ${W} ${H}`); draw(); }

  const ro = new ResizeObserver(layout);
  ro.observe(box);
  layout();

  // stan najechania: tło i kolor napisu idą parą wprost na kafel, po zjechaniu wraca to, co ustawiła strona
  const own = { all: tile.style.background, bg: tile.style.backgroundColor, ink: tile.style.color };
  const paint = (on) => {
    tile.classList.toggle("dch-on", on);
    tile.style.backgroundColor = on ? "var(--dch-hbg)" : own.bg;
    if (!on && own.all && !own.bg) tile.style.background = own.all;
    tile.style.color = on ? "var(--dch-hfg)" : own.ink;
  };
  let dead = false;
  const enter = () => { paint(true); go(true); };
  const leave = () => { paint(false); go(false); };
  const canHover = !window.matchMedia || window.matchMedia("(any-hover: hover)").matches;
  if (canHover) { tile.addEventListener("mouseenter", enter); tile.addEventListener("mouseleave", leave); }

  return {
    hover(on) { on ? enter() : leave(); }, // stan najechania z kodu
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf); ro.disconnect();
      tile.removeEventListener("mouseenter", enter); tile.removeEventListener("mouseleave", leave);
      box.remove();
      tile.classList.remove("dch-tile", "dch-on", "dch-still");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { curveHandles };
