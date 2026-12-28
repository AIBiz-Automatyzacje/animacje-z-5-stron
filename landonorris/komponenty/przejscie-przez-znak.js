/**
 * Przejście przez znak
 * Kolorowa zasłona na cały ekran: przy wejściu strona pokazuje się przez rosnące okno w kształcie znaku,
 * a przy zmianie podstrony znak wyrasta ze środka, zalewa ekran i nowa treść wychodzi przez taki sam otwór.
 *
 * Użycie:
 *   <a href="/kontakt.html" data-przez-znak>Kontakt</a>
 *   <script src="przejscie-przez-znak.js"></script>
 *   <script>
 *     const przejscie = markTransition({
 *       mark: "M30 0H70V40H100V70H70V100H30V70H0V40H30Z", // pełny kształt znaku (atrybut d ścieżki SVG)
 *       idle: ["M12 4V60H50", "M88 96V40H50"],            // mały znak z kresek, rysowany w czasie czekania
 *       label: "Ładowanie", links: "a[data-przez-znak]"
 *     });
 *   </script>
 *
 * Trzy sposoby użycia, można je łączyć:
 * 1. Wejście: skrypt wstaw na końcu <body>. Zasłona pojawia się od razu, mały znak rysuje się i ściera, a po
 *    wczytaniu strony (zdarzenie load) otwiera się okno. Własny warunek podasz w `ready` (obietnica, Promise).
 * 2. Zwykłe odnośniki między plikami: `links` to selektor. Kliknięcie najpierw zalewa ekran, potem przechodzi
 *    pod adres z href. Na drugiej stronie ten sam skrypt otwiera okno, więc oba pliki muszą go mieć.
 *    Odnośniki do innej domeny, z target="_blank", z klawiszem Ctrl lub Cmd i kotwice (#) działają zwyczajnie.
 * 3. Strona bez przeładowania: `await przejscie.go(() => { ...podmień treść... })`. Podmiana dzieje się pod zasłoną.
 *    Osobno są też `cover()` i `reveal()`, obie zwracają obietnicę. `go` w trakcie innego przejścia nic nie robi.
 *
 * Znak: jedna ścieżka, może mieć kilka części, ale części nie mogą na siebie zachodzić (nakładka zrobi się dziurą).
 * Musi mieć choć jedno pełne, grube miejsce: komponent sam je znajduje i przez nie powiększa kształt, aż zakryje okno.
 * Bardzo cienki znak trzeba by powiększyć tak bardzo, że ruch wygląda na skok. Skala nie ma znaczenia, liczy się kształt.
 * `idle` to linie bez wypełnienia, rysowane po kolei. Bez `idle` rysuje się sam obrys znaku.
 * Podpis przyjmuje krój strony (klasa .pzz-label). Zasłona leży na z-index 9999 i na czas przejścia blokuje kliknięcia.
 * „Ogranicz ruch” w systemie: zasłona tylko się pojawia i znika, bez rosnącego znaku i rysowania.
 *
 * Zależności: brak. Jeden plik.
 */
function markTransition(options) {
  const o = Object.assign(
    {
      mark: "", // atrybut d znaku, wymagany
      idle: null, // lista linii (atrybuty d) małego znaku; null = obrys `mark`
      idleWidth: 12, // grubość linii małego znaku, w jednostkach jego rysunku
      idleSize: 0.062, // wysokość małego znaku jako część wysokości okna
      idleCycle: 930, // ms: jedno starcie i narysowanie małego znaku
      color: "#D2FF00", // zasłona
      ink: "#282C20", // mały znak i podpis
      label: "", // podpis na dole zasłony
      cover: 430, // ms: znak zalewa ekran
      reveal: 400, // ms: otwarcie okna
      swapAt: 1000, // ms od kliknięcia do podmiany treści (go)
      revealDelay: 500, // ms od podmiany treści do otwarcia okna (go)
      tilt: 14, // o ile stopni obrócony jest znak, gdy jest jeszcze mały
      intro: true, // zacznij od zasłoniętej strony i otwórz ją sam
      introMin: 1350, // ms: najkrótsze czekanie przy wejściu
      ready: null, // obietnica, na którą wejście ma poczekać; null = zdarzenie load
      links: null, // selektor odnośników z przejściem
      zIndex: 9999,
      onCovered: null, // funkcja wołana, gdy ekran jest już cały zakryty
      onRevealed: null, // funkcja wołana, gdy zasłona znikła
    },
    options || {}
  );
  if (!o.mark) { console.warn("markTransition: podaj w opcji mark ścieżkę znaku (atrybut d z SVG)."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- style (zawsze słabsze od stylów strony) ----------
  let style = document.getElementById("pzz-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "pzz-style";
    style.textContent = `:where(.pzz-root){position:fixed;inset:0;overflow:hidden;contain:strict}
:where(.pzz-root svg){position:absolute;inset:0;width:100%;height:100%;display:block}
:where(.pzz-label){position:absolute;left:0;right:0;bottom:1.7vh;margin:0;text-align:center;font-weight:700;font-size:max(9px,.72vw);line-height:1;text-transform:uppercase}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  const root = document.createElement("div");
  root.className = "pzz-root";
  root.setAttribute("aria-hidden", "true");
  root.style.zIndex = String(o.zIndex);
  const svg = document.createElementNS(NS, "svg");
  const sheet = svg.appendChild(document.createElementNS(NS, "path"));
  sheet.setAttribute("fill", o.color);
  sheet.setAttribute("fill-rule", "evenodd");
  const idleG = svg.appendChild(document.createElementNS(NS, "g"));
  const strokes = (o.idle && o.idle.length ? o.idle : [o.mark]).map((d) => {
    const p = idleG.appendChild(document.createElementNS(NS, "path"));
    p.setAttribute("d", d);
    p.setAttribute("pathLength", "1");
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", o.ink);
    p.setAttribute("stroke-width", String(o.idle ? o.idleWidth : o.idleWidth / 3));
    p.setAttribute("stroke-linejoin", "round");
    return p;
  });
  const label = document.createElement("p");
  label.className = "pzz-label";
  label.textContent = o.label;
  label.style.color = o.ink;
  root.append(svg, label);
  document.body.appendChild(root);

  // ---------- kształt znaku: środek i najgrubsze miejsce ----------
  sheet.setAttribute("d", o.mark);
  const bb = sheet.getBBox();
  const boxes = strokes.map((p) => p.getBBox());
  const ix0 = Math.min(...boxes.map((b) => b.x)), iy0 = Math.min(...boxes.map((b) => b.y));
  const ix1 = Math.max(...boxes.map((b) => b.x + b.width)), iy1 = Math.max(...boxes.map((b) => b.y + b.height));
  const N = 140; // siatka, na której szukamy największego prostokąta w proporcjach okna
  const cell = Math.max(bb.width, bb.height) / N || 1;
  let sum = null;
  function scan() {
    const c = document.createElement("canvas"); c.width = c.height = N;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.scale(1 / cell, 1 / cell); g.translate(-bb.x, -bb.y);
    g.fill(new Path2D(o.mark), "evenodd");
    const px = g.getImageData(0, 0, N, N).data;
    sum = new Int32Array((N + 1) * (N + 1));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      sum[(y + 1) * (N + 1) + x + 1] = sum[y * (N + 1) + x + 1] + sum[(y + 1) * (N + 1) + x] - sum[y * (N + 1) + x] + (px[(y * N + x) * 4 + 3] > 200 ? 1 : 0);
    }
  }
  const full = (x0, y0, x1, y1) => x0 >= 0 && y0 >= 0 && x1 <= N && y1 <= N && sum[y1 * (N + 1) + x1] - sum[y0 * (N + 1) + x1] - sum[y1 * (N + 1) + x0] + sum[y0 * (N + 1) + x0] === (x1 - x0) * (y1 - y0);
  let W = 1, H = 1, deep = [0, 0], sMax = 1;
  function measure() {
    W = root.clientWidth || innerWidth; H = root.clientHeight || innerHeight;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    if (!sum) scan();
    const a = W / H; let best = 0, bx = N / 2, by = N / 2;
    for (let y = 1; y < N; y += 1) for (let x = 1; x < N; x += 1) {
      for (let h = best + 1; ; h++) { // h: połowa wysokości prostokąta w oczkach
        const w = Math.max(1, Math.round(h * a));
        if (full(x - w, y - h, x + w, y + h)) { best = h; bx = x; by = y; } else break;
      }
    }
    if (!best) best = 0.5;
    deep = [bb.x + bx * cell, bb.y + by * cell];
    sMax = ((H / 2) / (best * cell)) * 1.05;
  }

  // ---------- rysowanie ----------
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const FULL = "M-1e6 -1e6H1e6V1e6H-1e6Z";
  function place(p) { // p 0..1: znak od zera do rozmiaru, przy którym zakrywa całe okno
    const s = Math.max(1e-4, sMax * p * p * p); // przyspiesza do końca, bez hamowania
    const rel = (s * bb.height) / H; // wysokość znaku względem okna
    const q = smooth(0.35, 1.9, rel); // mały znak stoi środkiem na środku, wielki najgrubszym miejscem
    const px = bb.x + bb.width / 2 + (deep[0] - bb.x - bb.width / 2) * q;
    const py = bb.y + bb.height / 2 + (deep[1] - bb.y - bb.height / 2) * q;
    const r = o.tilt * (1 - smooth(0.02, 0.45, rel));
    sheet.setAttribute("transform", `translate(${W / 2} ${H / 2}) rotate(${r.toFixed(3)}) scale(${s}) translate(${-px} ${-py})`);
  }
  function placeIdle() {
    const pad = o.idle ? o.idleWidth : 0;
    const s = (H * o.idleSize) / (iy1 - iy0 + pad);
    idleG.setAttribute("transform", `translate(${W / 2} ${H / 2}) scale(${s}) translate(${-(ix0 + ix1) / 2} ${-(iy0 + iy1) / 2})`);
  }
  // mały znak: u rośnie, linie ścierają się od początku i zaraz rysują od nowa, jedna po drugiej
  const lens = strokes.map((p) => p.getTotalLength()), sumLen = lens.reduce((a, b) => a + b, 0) || 1;
  function drawIdle(u) {
    const f = Math.max(0, u) % 1; // przed startem (u < 0) znak stoi cały
    const er = Math.min(1, f / 0.3); // ścieranie
    const dr = f < 0.34 ? 0 : 1 - Math.pow(1 - Math.min(1, (f - 0.34) / 0.46), 1.7); // rysowanie: szybko, potem wolniej
    let from = 0;
    strokes.forEach((p, i) => {
      const a = from / sumLen, b = (from += lens[i]) / sumLen;
      const part = (t) => Math.min(1, Math.max(0, (t - a) / (b - a)));
      const x = f < 0.32 ? part(er) : 0, y = f < 0.32 ? 1 : part(dr);
      p.style.visibility = y - x > 0.001 ? "visible" : "hidden";
      p.setAttribute("stroke-dasharray", `0 ${x} ${Math.max(0, y - x)} 2`);
    });
  }

  // ---------- pętla ----------
  let state = "open", raf = 0, t0 = 0, idle0 = 0, done = null, dead = false;
  function frame() {
    raf = 0;
    if (dead) return;
    const now = performance.now();
    if (state === "covering") {
      const p = Math.min(1, (now - t0) / o.cover);
      place(p);
      idleG.style.opacity = String(smooth(0.45, 0.7, p));
      label.style.opacity = String(smooth(0.75, 1, p));
      if (p >= 1) { state = "covered"; idle0 = now; sheet.removeAttribute("transform"); sheet.setAttribute("d", `M0 0H${W}V${H}H0Z`); finish(o.onCovered); }
    } else if (state === "revealing") {
      const p = Math.min(1, (now - t0) / o.reveal);
      place(p);
      idleG.style.opacity = String(1 - smooth(0.08, 0.3, p));
      label.style.opacity = String(1 - smooth(0.2, 0.7, p));
      if (p >= 1) { hide(); finish(o.onRevealed); }
    }
    if (state === "covered") drawIdle((now - idle0) / o.idleCycle);
    if (state !== "open") raf = requestAnimationFrame(frame);
  }
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function finish(cb) { const d = done; done = null; if (cb) cb(); if (d) d(); }
  function hide() { state = "open"; root.style.display = "none"; }
  function show() { root.style.display = ""; root.style.opacity = "1"; measure(); placeIdle(); }
  function shut() { // od razu pełna zasłona
    show(); state = "covered"; idle0 = performance.now();
    sheet.removeAttribute("transform"); sheet.setAttribute("d", `M0 0H${W}V${H}H0Z`);
    idleG.style.opacity = label.style.opacity = "1";
    drawIdle(0); if (!reduce) run();
  }
  const fade = (a, b) => root.animate({ opacity: [a, b] }, { duration: 180, fill: "both" }).finished.catch(() => {});

  function cover() {
    if (dead || state !== "open") return Promise.resolve(false);
    if (reduce) { shut(); return fade(0, 1).then(() => { finish(o.onCovered); return true; }); }
    show(); drawIdle(0); state = "covering"; t0 = performance.now();
    sheet.setAttribute("d", o.mark); place(0);
    idleG.style.opacity = label.style.opacity = "0";
    return new Promise((r) => { done = () => r(true); run(); });
  }
  function reveal() {
    if (dead || state !== "covered") return Promise.resolve(false);
    if (reduce) { state = "revealing"; return fade(1, 0).then(() => { hide(); finish(o.onRevealed); return true; }); }
    state = "revealing"; t0 = performance.now();
    sheet.setAttribute("d", FULL + o.mark); place(0);
    return new Promise((r) => { done = () => r(true); run(); });
  }
  let busy = false;
  async function go(swap) {
    if (busy || dead || state !== "open") return false;
    busy = true;
    const start = performance.now();
    try {
      await cover();
      await wait(Math.max(0, o.swapAt - (performance.now() - start)));
      if (swap) await swap();
      await wait(o.revealDelay);
      await reveal();
    } finally { busy = false; }
    return true;
  }

  // ---------- odnośniki, okno, powrót przyciskiem wstecz ----------
  const onClick = (e) => {
    const a = o.links && e.target.closest && e.target.closest(o.links);
    if (!a || !a.href || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== "_self") || a.hasAttribute("download") || a.protocol !== location.protocol || a.host !== location.host) return;
    if (a.pathname === location.pathname && a.search === location.search && a.hash) return;
    e.preventDefault();
    cover().then((ok) => { if (ok) location.href = a.href; });
  };
  const onResize = () => { if (state !== "open") { measure(); placeIdle(); if (state === "covered") sheet.setAttribute("d", `M0 0H${W}V${H}H0Z`); } };
  const onShow = (e) => { if (e.persisted && state !== "open") { hide(); finish(); } }; // strona wyjęta z pamięci przeglądarki
  document.addEventListener("click", onClick);
  window.addEventListener("resize", onResize);
  window.addEventListener("pageshow", onShow);

  if (o.intro) {
    shut(); idle0 += 600; // przy wejściu cały znak stoi chwilę, zanim zacznie się ścierać
    const loaded = o.ready || (document.readyState === "complete" ? Promise.resolve() : new Promise((r) => window.addEventListener("load", r, { once: true })));
    Promise.all([Promise.resolve(loaded).catch(() => {}), wait(reduce ? 0 : o.introMin)]).then(() => reveal());
  } else hide();

  return {
    cover, reveal, go,
    get state() { return state; },
    destroy() {
      dead = true; cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pageshow", onShow);
      root.remove(); finish();
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { markTransition };
