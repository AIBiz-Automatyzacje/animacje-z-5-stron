/**
 * Pismo odręczne
 * Napis albo rysunek pisze się pociągnięcie po pociągnięciu, jak pędzlem: samo, gdy wejdzie na ekran, albo w miarę przewijania.
 *
 * Użycie:
 *   <svg class="pismo" viewBox="0 0 270 170" role="img" aria-label="Hej" fill="none" stroke="#D2FF00" stroke-width="14" stroke-linecap="round">
 *     <path d="M50 20C40 60 30 100 22 140M30 92C60 84 90 80 112 78"/>
 *     <path d="M118 22C106 62 98 100 92 140"/>
 *     <path d="M140 110C180 100 178 70 158 78 130 90 136 140 176 132"/>
 *     <path d="M226 80C220 112 214 140 202 152 192 160 184 154 186 146M230 54L231 56"/>
 *   </svg>
 *   <script src="pismo-odreczne.js"></script>
 *   <script>handwriting(document.querySelector(".pismo"));</script>
 *
 * Rysunek to zwykłe ścieżki SVG prowadzone ŚRODKIEM kreski, w kolejności pisania. Każda część zaczęta od wielkiego M to osobne
 * pociągnięcie. Komponent sam robi z nich kreskę o zmiennej grubości: grubszą i cieńszą zależnie od kierunku (jak
 * ścięty pędzel), z lekko nierównym brzegiem. Kolor i grubość bierze z atrybutów stroke i stroke-width ścieżki.
 * Linie zrobisz w Figmie albo Illustratorze ołówkiem lub piórem (eksport bez zamiany na kontur).
 * Masz gotowe kontury liter? Daj ścieżce kontur w `d`, wypełnienie `fill`, a środek kreski w atrybucie data-line:
 * kontur odsłoni się wtedy wzdłuż tej linii. data-line-width to szerokość odsłaniania (domyślnie z opcji width).
 * Tryby: mode: "play" pisze raz, gdy góra rysunku minie środek okna. mode: "scroll" wiąże pisanie z przewijaniem
 * i cofa się przy przewijaniu w górę: postęp 0 do 1 od „góra elementu `track` w połowie okna” do „jego dół na 80% okna”.
 * `track` to najlepiej wysoka sekcja (ponad 100vh) z przypiętym rysunkiem. Bez `track` pisanie trwa przez pół wysokości okna.
 * Bez skryptu i przy „ogranicz ruch” widać od razu cały rysunek. Transform na samych ścieżkach nie jest wspierany, na <g> tak.
 *
 * Zależności: brak. Jeden plik.
 */
function handwriting(svg, options) {
  const o = Object.assign(
    {
      mode: "play", // "play" = samo, raz; "scroll" = z przewijaniem; "manual" = tylko play() i setProgress()
      duration: 1.7, // s: cały napis w trybie play
      gap: 0.35, // przerwa na przeniesienie ręki, jako część średniej długości pociągnięcia
      scrub: 0.5, // s: dogonienie przewijania
      track: null, // element, którego przewinięcie steruje pisaniem
      from: 0.5, // tryb scroll: góra `track` na tej części wysokości okna = początek
      to: 0.8, // tryb scroll: dół `track` na tej części wysokości okna = koniec
      start: 0.5, // tryb play: góra rysunku na tej części wysokości okna uruchamia pisanie
      width: null, // grubość pędzla w jednostkach viewBox; null = ze stroke-width
      contrast: 0.56, // 0 = równa kreska, 1 = bardzo ścięty pędzel
      angle: -35, // ustawienie pędzla w stopniach: kreski biegnące w tym kierunku są najcieńsze
      rough: 0.08, // nierówność brzegu, część grubości
      onDone: null, // funkcja po napisaniu całości (tryb play)
    },
    options || {}
  );
  const NS = "http://www.w3.org/2000/svg";
  const src = svg && svg.querySelectorAll ? Array.from(svg.querySelectorAll("path")).filter((p) => p.getAttribute("d") && !p.closest("defs,mask,clipPath")) : [];
  if (!src.length) { console.warn("handwriting: w podanym elemencie svg nie ma ścieżek do pisania."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return { play() { return Promise.resolve(); }, setProgress() {}, reset() {}, destroy() {} };

  // ---------- pociągnięcia ----------
  const probe = document.createElementNS(NS, "path");
  probe.style.visibility = "hidden";
  const uid = "pod" + Math.random().toString(36).slice(2, 8);
  const strokes = [], restoreList = [];
  // rozdziel ścieżkę na części zaczynające się od M; małe m zależy od poprzedniej części, więc zostaje w całości
  const parts = (d) => (/m/.test(d.trim().replace(/^m/, "M")) ? [d] : d.match(/M[^M]*/g) || [d]);
  src.forEach((p, k) => {
    const cs = getComputedStyle(p), line = p.getAttribute("data-line");
    if (line) { // gotowy kontur odsłaniany grubą linią w masce
      const mask = document.createElementNS(NS, "mask"); mask.id = uid + k; mask.setAttribute("maskUnits", "userSpaceOnUse");
      const bb = p.getBBox(), pad = 20;
      for (const [a, v] of [["x", bb.x - pad], ["y", bb.y - pad], ["width", bb.width + pad * 2], ["height", bb.height + pad * 2]]) mask.setAttribute(a, v);
      p.parentNode.insertBefore(mask, p);
      const old = p.getAttribute("mask"); p.setAttribute("mask", `url(#${mask.id})`);
      restoreList.push(() => { mask.remove(); if (old) p.setAttribute("mask", old); else p.removeAttribute("mask"); });
      parts(line).forEach((d) => {
        const m = mask.appendChild(document.createElementNS(NS, "path"));
        m.setAttribute("d", d); m.setAttribute("fill", "none"); m.setAttribute("stroke", "#fff"); m.setAttribute("stroke-linecap", "round"); m.setAttribute("stroke-linejoin", "round");
        m.setAttribute("stroke-width", p.getAttribute("data-line-width") || o.width || 40);
        const len = m.getTotalLength(); m.setAttribute("stroke-dasharray", `${len} ${len + 99999}`);
        strokes.push({ len, draw(q) { m.style.visibility = q > 0 ? "visible" : "hidden"; m.setAttribute("stroke-dashoffset", len * (1 - q)); } });
      });
      return;
    }
    const w = o.width || parseFloat(cs.strokeWidth) || 10, color = cs.stroke && cs.stroke !== "none" ? cs.stroke : cs.fill;
    const vis = p.style.visibility; p.style.visibility = "hidden";
    restoreList.push(() => { p.style.visibility = vis; });
    let after = p;
    p.parentNode.insertBefore(probe, p);
    parts(p.getAttribute("d")).forEach((d, j) => {
      const el = document.createElementNS(NS, "path");
      el.setAttribute("fill", color); el.setAttribute("stroke", "none"); el.setAttribute("aria-hidden", "true");
      after.parentNode.insertBefore(el, after.nextSibling); after = el;
      restoreList.push(() => el.remove());
      strokes.push(brush(el, d, w, k * 7.3 + j * 3.1));
    });
    probe.remove();
  });

  // kreska pędzla: punkty co kawałek, w każdym szerokość z kierunku, nacisku i drobnej nierówności
  function brush(el, d, w, seed) {
    probe.setAttribute("d", d);
    const len = probe.getTotalLength(), n = Math.max(3, Math.min(260, Math.ceil(len / Math.max(1.2, w * 0.16)))), P = [];
    for (let i = 0; i <= n; i++) { const q = probe.getPointAtLength((len * i) / n); P.push({ x: q.x, y: q.y }); }
    const nib = (o.angle * Math.PI) / 180, wob = (t, s) => Math.sin(t * 1.7 + s) * 0.5 + Math.sin(t * 3.9 + s * 2.3) * 0.3 + Math.sin(t * 8.3 + s * 5.1) * 0.2;
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      p.tx = (b.x - a.x) / l; p.ty = (b.y - a.y) / l;
      p.w = 1 - o.contrast + o.contrast * Math.abs(Math.sin(Math.atan2(p.ty, p.tx) - nib));
    });
    for (let pass = 0; pass < 3; pass++) { const c = P.map((p) => p.w); P.forEach((p, i) => { p.w = (c[Math.max(0, i - 2)] + c[Math.max(0, i - 1)] + c[i] + c[Math.min(n, i + 1)] + c[Math.min(n, i + 2)]) / 5; }); }
    const f = (v) => Math.round(v * 100) / 100;
    P.forEach((p, i) => {
      const s = (len * i) / n, press = 0.86 + 0.14 * Math.min(1, s / (w * 1.5)), h = (p.w * press * w) / 2, t = s / (w * 1.1);
      const hl = h * (1 + o.rough * wob(t, seed)), hr = h * (1 + o.rough * wob(t, seed + 9));
      p.L = [p.x - p.ty * hl, p.y + p.tx * hl]; p.R = [p.x + p.ty * hr, p.y - p.tx * hr]; p.h = h;
    });
    const pt = (q) => f(q[0]) + " " + f(q[1]);
    // zakończenie: spłaszczony półokrąg o lekko krzywym brzegu, jak odbicie włosia
    const cap = (p, dir, s) => { let out = ""; for (let k = 1; k < 8; k++) { const a = (Math.PI * k) / 8, r = p.h * (1 + o.rough * 1.6 * wob(k * 1.9, s)); const c = Math.cos(a) * r, e = Math.pow(Math.sin(a), 0.7) * r * 0.8; out += "L" + pt([p.x + dir * (-p.ty * c + p.tx * e), p.y + dir * (p.tx * c + p.ty * e)]); } return out; };
    let last = -1;
    return {
      len,
      draw(q) {
        if (q === last) return; last = q;
        if (q <= 0) { el.setAttribute("d", ""); return; }
        const x = q * n, m = Math.min(n, Math.floor(x)), fr = x - m;
        const list = P.slice(0, m + 1);
        if (m < n && fr > 0.01) { const a = P[m], b = P[m + 1], mx = (u, v) => u + (v - u) * fr; list.push({ x: mx(a.x, b.x), y: mx(a.y, b.y), tx: b.tx, ty: b.ty, h: mx(a.h, b.h), L: [mx(a.L[0], b.L[0]), mx(a.L[1], b.L[1])], R: [mx(a.R[0], b.R[0]), mx(a.R[1], b.R[1])] }); }
        const e = list[list.length - 1];
        let s = "M" + pt(list[0].L);
        for (let i = 1; i < list.length; i++) s += "L" + pt(list[i].L);
        s += cap(e, 1, seed) + "L" + pt(e.R);
        for (let i = list.length - 2; i >= 0; i--) s += "L" + pt(list[i].R);
        el.setAttribute("d", s + cap(list[0], -1, seed + 4) + "Z");
      },
    };
  }

  // ---------- podział postępu 0..1 na pociągnięcia ----------
  const total = strokes.reduce((a, s) => a + s.len, 0), gap = (o.gap * total) / strokes.length;
  const span = total + gap * (strokes.length - 1);
  let acc = 0;
  strokes.forEach((s) => { s.a = acc / span; s.b = (acc + s.len) / span; acc += s.len + gap; });
  let shown = 0;
  function render(p, eased) {
    shown = p;
    for (const s of strokes) { let q = Math.min(1, Math.max(0, (p - s.a) / (s.b - s.a))); if (eased) q = q * q * (3 - 2 * q) * 0.6 + q * 0.4; s.draw(q); }
  }

  // ---------- tryb play ----------
  let raf = 0, dead = false, t0 = 0, resolve = null, state = "idle";
  const stop = () => { cancelAnimationFrame(raf); raf = 0; if (resolve) { const r = resolve; resolve = null; r(); } };
  function play() {
    if (dead) return Promise.resolve();
    stop(); state = "playing"; t0 = performance.now(); render(0);
    return new Promise((r) => {
      resolve = r;
      const step = () => {
        const p = Math.min(1, (performance.now() - t0) / (o.duration * 1000));
        render(p, true);
        if (p < 1) raf = requestAnimationFrame(step);
        else { raf = 0; state = "done"; if (o.onDone) o.onDone(); stop(); }
      };
      raf = requestAnimationFrame(step);
    });
  }
  const reset = () => { stop(); state = "idle"; target = current = 0; render(0); };

  // ---------- tryb scroll ----------
  let target = 0, current = 0, lastT = 0;
  const track = typeof o.track === "string" ? document.querySelector(o.track) : o.track;
  function measure() {
    const H = innerHeight, r = (track || svg).getBoundingClientRect();
    const dist = r.height + H * (o.from - o.to); // ile przewinięcia dzieli początek od końca
    if (track && dist > H * 0.1) return (H * o.from - r.top) / dist;
    return (H * 0.85 - r.top) / (H * 0.5 + r.height * 0.3); // bez wysokiej sekcji: przez pół okna, zanim rysunek dojdzie do środka
  }
  function chase() {
    const now = performance.now(), dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    current += (target - current) * (1 - Math.exp((-dt * 4.5) / Math.max(0.01, o.scrub)));
    if (Math.abs(target - current) < 0.0004) current = target;
    render(current);
    raf = current === target ? 0 : requestAnimationFrame(chase);
  }
  function aim(p) { target = Math.min(1, Math.max(0, p)); if (!raf && target !== current) { lastT = performance.now(); raf = requestAnimationFrame(chase); } }
  const onScroll = () => aim(measure());
  let io = null;
  render(0);
  if (o.mode === "scroll") {
    window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll);
    current = target = Math.min(1, Math.max(0, measure())); render(current);
  } else if (o.mode === "play") {
    io = new IntersectionObserver((en) => {
      if (!en.some((e) => e.isIntersecting || e.boundingClientRect.bottom < 0)) return;
      io.disconnect(); io = null; if (state === "idle") play();
    }, { rootMargin: `0px 0px ${-Math.round((1 - o.start) * 100)}% 0px` });
    io.observe(svg);
  }

  return {
    play, reset,
    setProgress(p, smooth) { if (state === "playing") stop(); state = "manual"; if (smooth) aim(p); else { cancelAnimationFrame(raf); raf = 0; target = current = Math.min(1, Math.max(0, p)); render(current); } },
    get progress() { return shown; },
    destroy() {
      dead = true; stop(); if (io) io.disconnect();
      window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll);
      restoreList.reverse().forEach((f) => f());
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { handwriting };
