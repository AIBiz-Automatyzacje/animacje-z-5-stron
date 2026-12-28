/**
 * Pieczątka, która staje się oknem
 * Ekran wejścia: migająca pieczątka i krótkie zdania, a na końcu obrys pieczątki robi dziurę w papierze i rośnie na cały ekran.
 *
 * Użycie:
 *   <body>
 *   <script src="loader-stempel.js"></script>
 *   <script>
 *     const loader = stampLoader({ messages: ["Podlewam rabaty…", "Otwieram bramę…", "Zapraszam…"], scene: "#scena" });
 *   </script>
 *   <section id="scena"><h1 data-stamp-enter>Twoja strona</h1></section>
 *
 * Skrypt i wywołanie wstaw zaraz za <body>, PRZED treścią strony, inaczej treść mignie, zanim pojawi się papier.
 * Domyślnie loader sam czeka na wczytanie strony (zdarzenie load i kroje pisma) i co najmniej `minTime` milisekund.
 * Gdy wiesz lepiej, kiedy strona jest gotowa (np. scena 3D), podaj auto: false, wołaj loader.progress(0..1) i na końcu loader.done().
 * done() zwraca Promise, która kończy się po odsłonięciu strony. Element papieru sam znika z dokumentu.
 *
 * `scene` (selektor albo element) to tło strony: startuje powiększone i cofa się razem z otwieraniem okna. Komponent zmienia
 * na nim tylko transform i po wszystkim zostawia taki, jaki był. Elementy z atrybutem data-stamp-enter wchodzą na końcu od dołu.
 * Domyślny znak to listek narysowany kodem. Własny: frames, czyli lista { outline, mark } z tekstami ścieżek SVG w polu 80 na 78;
 * outline musi być wielokątem z samych poleceń M, L i Z i zawierać środek pola, bo z niego powstaje dziura w papierze.
 * Kolory i krój: --stamp-paper, --stamp-ink oraz zwykły CSS dla .stamp-loader i .stamp-label.
 * Na czas ładowania strona jest zablokowana przed przewijaniem. Przy „ogranicz ruch” pieczątka stoi, a papier gaśnie w 0,3 s.
 * Zależności: brak.
 */
function stampLoader(options) {
  const o = Object.assign(
    {
      root: null, // element, w którym ma leżeć loader (np. ramka z podglądem); domyślnie całe okno
      messages: ["Chwila…"], // zdania pod pieczątką, wybierane według postępu
      messageTime: 700, // zdanie zmienia się nie częściej niż co tyle ms
      hint: "", // drobny dopisek u dołu
      frames: null, // własne klatki { outline, mark }
      frameTime: 200, // czas jednej klatki w ms
      size: 80, // szerokość pieczątki w px
      minTime: 1200, // najkrótszy czas pokazywania pieczątki
      auto: true, // sam wykryj wczytanie strony
      labelOut: 200, // gaśnięcie napisu
      windowTime: 200, // jak długo okno stoi, zanim ruszy
      openTime: 1200, // otwieranie okna
      openEase: [0.77, 0, 0.175, 1], // krzywa otwierania
      scene: null, // tło, które cofa się w czasie otwierania
      sceneScale: 1.34, // od jakiego powiększenia startuje
      enterDelay: 620, // kiedy po starcie otwierania wchodzą elementy data-stamp-enter
      enterShift: 14, // z jak daleka wchodzą, w px
      onOpen: null, // funkcja wołana na starcie otwierania
    },
    options || {}
  );
  const VW = 80, VH = 78, N = 6;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const host = o.root || document.body;
  if (!host) { console.warn("stampLoader: wywołaj po otwarciu <body>, inaczej nie ma gdzie wstawić loadera."); return { progress() {}, done: () => Promise.resolve(), destroy() {} }; }

  // ---------- domyślna pieczątka: ręcznie cięty czworokąt z listkiem, w każdej klatce inaczej obróconym ----------
  const random = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const d = (pts) => "M" + pts.map((p) => p[0].toFixed(2) + " " + p[1].toFixed(2)).join("L") + "Z";
  function makeFrame(i) {
    const r = random(977 * (i + 3)), pts = [];
    const c = [[5, 5], [75, 4], [74, 73], [6, 74]].map(([x, y]) => [x + (r() - 0.5) * 9, y + (r() - 0.5) * 8]);
    c.forEach((a, k) => { // każdy bok: lekki łuk, postrzępienie w trzech skalach
      const b = c[(k + 1) % 4], nx = (b[1] - a[1]) / 70, ny = -(b[0] - a[0]) / 70, bow = (r() - 0.5) * 2.4, S = 72;
      let slow = 0, mid = 0;
      for (let q = 0; q < S; q++) {
        const t = q / S; if (q % 9 === 0) slow = (r() - 0.5) * 1.5; if (q % 3 === 0) mid = (r() - 0.5) * 0.9;
        const n = q ? bow * Math.sin(Math.PI * t) + slow + mid + (r() - 0.5) * 0.5 : 0;
        pts.push([a[0] + (b[0] - a[0]) * t + nx * n, a[1] + (b[1] - a[1]) * t + ny * n]);
      }
    });
    // listek: obrys, żyłka i dwa nacięcia
    const ang = i * 1.047 + 0.35 + (r() - 0.5) * 0.3, L = 32.5 + r() * 2.5, W = 19 + r() * 3.5;
    const turn = ([x, y]) => [40 + x * Math.cos(ang) - y * Math.sin(ang), 39 + x * Math.sin(ang) + y * Math.cos(ang)];
    const half = (s) => { const out = []; for (let q = 0; q <= 22; q++) { const t = q / 22; out.push([s * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.85) * W * (q % 5 === 3 ? 0.84 : 1) + (r() - 0.5) * 0.7, -L + t * 2 * L]); } return out; };
    const leaf = [...half(1), ...half(-1).reverse()].map(turn);
    const vein = [[-0.4, -L * 0.62], [1, -L * 0.62], [1.7, L * 1.02], [-1.7, L * 1.02]].map(turn);
    const ribs = [-0.28, 0.05, 0.38].flatMap((k) => [1, -1].map((s) => d([[0, L * k + 4], [s * W * 0.68, L * k - 5], [s * W * 0.62, L * k - 2.6], [0, L * k + 6.6]].map(turn))));
    return { outline: d(pts), mark: d(leaf), cut: d(vein) + ribs.join("") };
  }
  const frames = o.frames && o.frames.length ? o.frames : Array.from({ length: N }, (_, i) => makeFrame(i));
  const count = frames.length;

  // ---------- style: przegrywają ze stylami strony ----------
  const STYLE = "stamp-loader-style";
  let st = document.getElementById(STYLE);
  if (!st) {
    st = document.createElement("style"); st.id = STYLE; st.dataset.uses = 0;
    st.textContent = `:where(.stamp-loader){position:fixed;inset:0;z-index:9999;color:var(--stamp-ink,#1b1b1a)}
:where(.stamp-loader[data-inside]){position:absolute}
:where(.stamp-paper){position:absolute;inset:0;background:var(--stamp-paper,#f2eeea)}
:where(.stamp-box){position:absolute;left:50%;top:50%;overflow:hidden}
:where(.stamp-strip){display:block;height:100%;animation:stamp-loader-frames var(--stamp-cycle) steps(var(--stamp-count),end) infinite}
:where(.stamp-label){position:absolute;left:0;right:0;margin:0;padding:0 16px;text-align:center;font-size:21px;font-weight:500;line-height:1.2;letter-spacing:-.01em;transition:opacity var(--stamp-out) cubic-bezier(.23,1,.32,1)}
:where(.stamp-hint){position:absolute;left:0;right:0;bottom:24px;margin:0;text-align:center;font-size:13px;opacity:.6;animation:stamp-loader-hint .4s cubic-bezier(.23,1,.32,1) .6s backwards;transition:opacity var(--stamp-out)}
:where(.stamp-loader[data-stage=hold]) :where(.stamp-strip){animation-play-state:paused}
@keyframes stamp-loader-frames{to{transform:translate(-100%)}}
@keyframes stamp-loader-hint{0%{opacity:0}}
@media (prefers-reduced-motion:reduce){:where(.stamp-strip,.stamp-hint){animation:none}}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;

  // ---------- budowa ----------
  const w = o.size, h = (o.size * VH) / VW;
  const box = document.createElement("div");
  box.className = "stamp-loader"; box.dataset.stage = "loading"; if (o.root) box.dataset.inside = "";
  box.style.cssText = `--stamp-cycle:${o.frameTime * count}ms;--stamp-count:${count};--stamp-out:${o.labelOut}ms`;
  box.innerHTML = `<div class="stamp-paper"></div><div class="stamp-box" style="width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px" aria-hidden="true"><svg class="stamp-strip" viewBox="0 0 ${VW * count} ${VH}" style="width:${w * count}px;max-width:none">${frames.map((f, i) => `<g transform="translate(${i * VW} 0)"><path d="${f.outline}" fill="currentColor"/><path d="${f.mark}" fill="var(--stamp-paper,#f2eeea)"/>${f.cut ? `<path d="${f.cut}" fill="currentColor"/>` : ""}</g>`).join("")}</svg></div><p class="stamp-label" role="status" style="top:calc(50% + ${h / 2 + 11}px)"></p>${o.hint ? '<p class="stamp-hint"></p>' : ""}`;
  const [paper, stampBox, label] = box.children, strip = stampBox.firstChild;
  // pasek przesuwa się o całą swoją szerokość, więc klatek mieści się dokładnie tyle, ile kroków
  label.textContent = o.messages[0] || "";
  if (o.hint) box.lastChild.textContent = o.hint;
  host.appendChild(box);
  const html = document.documentElement, overflow = html.style.overflow;
  const lock = !o.root; if (lock) html.style.overflow = "hidden";

  const find = (v) => (typeof v === "string" ? document.querySelector(v) : v);
  const entering = () => Array.from((o.root || document).querySelectorAll("[data-stamp-enter]"));
  const hide = document.createElement("style"); // treść czeka ukryta, także ta, która dopiero się wczyta
  hide.textContent = `[data-stamp-enter]{opacity:0}`;
  if (!reduce) document.head.appendChild(hide);

  // ---------- zdania ----------
  const born = performance.now();
  let shown = 0, wanted = 0, changed = born, ticker = 0, dead = false;
  const timers = new Set();
  const wait = (ms) => new Promise((r) => { const t = setTimeout(() => { timers.delete(t); r(); }, Math.max(0, ms)); timers.add(t); });
  function talk() {
    if (dead || box.dataset.stage !== "loading" || shown === wanted) return;
    const left = o.messageTime - (performance.now() - changed);
    if (left > 0) { clearTimeout(ticker); ticker = setTimeout(talk, left); return; }
    shown = wanted > shown ? shown + 1 : wanted; label.textContent = o.messages[shown]; changed = performance.now(); talk();
  }
  const progress = (v) => { wanted = Math.min(o.messages.length - 1, Math.floor(Math.max(0, Math.min(1, v)) * o.messages.length)); talk(); };

  // ---------- krzywa cubic-bezier ----------
  const bez = (a, b, t) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  const ease = (x) => { let lo = 0, hi = 1, t = x; for (let i = 0; i < 24; i++) { if (bez(o.openEase[0], o.openEase[2], t) < x) lo = t; else hi = t; t = (lo + hi) / 2; } return bez(o.openEase[1], o.openEase[3], t); };

  // ---------- otwarcie ----------
  let raf = 0, finished = null, scene = null, sceneCss = "";
  function hole(points, scale) { // papier z wyciętym obrysem klatki, powiększonym wokół środka
    const W = box.clientWidth, H = box.clientHeight, k = (w / VW) * scale;
    paper.style.clipPath = `path(evenodd,"M0 0H${W}V${H}H0Z${"M" + points.map(([x, y]) => (W / 2 + (x - VW / 2) * k).toFixed(1) + " " + (H / 2 + (y - VH / 2) * k).toFixed(1)).join("L")}Z")`;
  }
  async function run() {
    await wait(o.minTime - (performance.now() - born));
    if (dead) return;
    if (reduce) {
      if (o.onOpen) o.onOpen();
      await box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).finished.catch(() => {});
      return destroy();
    }
    // hold: stań na bieżącej klatce i poczekaj, aż dobiegnie końca
    const anim = strip.getAnimations ? strip.getAnimations()[0] : null, time = anim ? Number(anim.currentTime) || 0 : 0;
    const index = Math.floor(time / o.frameTime) % count;
    box.dataset.stage = "hold"; label.style.opacity = 0; if (o.hint) box.lastChild.style.opacity = 0;
    await wait(Math.max(o.frameTime - (time % o.frameTime), 60));
    if (dead) return;
    // window: w miejscu pieczątki widać stronę
    const points = (frames[index].outline.match(/-?[\d.]+[ ,]-?[\d.]+/g) || []).map((p) => p.split(/[ ,]/).map(Number));
    let safe = 1e9;
    points.forEach((a, i) => { const b = points[(i + 1) % points.length], vx = b[0] - a[0], vy = b[1] - a[1], q = Math.max(0, Math.min(1, ((VW / 2 - a[0]) * vx + (VH / 2 - a[1]) * vy) / (vx * vx + vy * vy || 1))); safe = Math.min(safe, Math.hypot(a[0] + vx * q - VW / 2, a[1] + vy * q - VH / 2)); });
    scene = find(o.scene); if (scene) { sceneCss = scene.style.transform; scene.style.transform = `${sceneCss} scale(${o.sceneScale})`; }
    box.dataset.stage = "window"; stampBox.style.visibility = "hidden"; hole(points, 1);
    await wait(o.windowTime);
    if (dead) return;
    // open: dziura rośnie, aż jej bezpieczny środek zakryje cały ekran
    box.dataset.stage = "open"; box.style.pointerEvents = "none"; if (lock) html.style.overflow = overflow; if (o.onOpen) o.onOpen();
    const list = entering();
    list.forEach((el, i) => el.animate([{ opacity: 0, translate: `0 ${o.enterShift}px`, filter: "blur(4px)" }, { opacity: 1, translate: "0 0", filter: "blur(0)" }], { duration: 600, delay: o.enterDelay + Math.min(i * 40, 160), easing: "cubic-bezier(.23,1,.32,1)", fill: "backwards" }));
    hide.remove();
    await new Promise((done) => {
      finished = done; let start = 0;
      const step = (now) => {
        start = start || now;
        const t = Math.min(1, (now - start) / o.openTime), e = ease(t), end = (Math.hypot(box.clientWidth, box.clientHeight) / 2 / (safe * (w / VW))) * 1.15;
        hole(points, 1 + (end - 1) * e);
        if (scene) scene.style.transform = `${sceneCss} scale(${o.sceneScale + (1 - o.sceneScale) * e})`;
        if (t < 1) raf = requestAnimationFrame(step); else done();
      };
      raf = requestAnimationFrame(step);
    });
    destroy();
  }
  let promise = null;
  const done = () => { progress(1); return (promise = promise || run()); };

  function destroy() {
    if (dead) return; dead = true;
    cancelAnimationFrame(raf); clearTimeout(ticker); timers.forEach(clearTimeout); if (finished) finished();
    if (scene) scene.style.transform = sceneCss;
    hide.remove(); box.remove(); if (lock) html.style.overflow = overflow;
    st.dataset.uses = +st.dataset.uses - 1; if (st.dataset.uses < 1) st.remove();
  }

  if (o.auto) {
    // zdania idą w rytmie czasu, a koniec wyznacza prawdziwe wczytanie strony
    const pace = () => { if (dead || promise) return; progress(Math.min(0.99, (performance.now() - born) / (o.messageTime * o.messages.length))); ticker = setTimeout(pace, o.messageTime); };
    ticker = setTimeout(pace, o.messageTime);
    const ready = () => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (!dead) done(); });
    if (document.readyState === "complete") ready(); else window.addEventListener("load", ready, { once: true });
  }
  return { progress, done, destroy, element: box };
}

if (typeof module !== "undefined" && module.exports) module.exports = { stampLoader };
