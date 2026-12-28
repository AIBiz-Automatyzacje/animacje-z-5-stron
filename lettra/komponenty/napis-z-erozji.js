/**
 * Napis z erozji
 * Litery wyrastają od lewej do prawej z cienkich kresek i grubieją do pełnego kroju. Znikanie działa odwrotnie: chudną, aż nic nie zostanie.
 *
 * Użycie:
 *   <section id="hero" style="position:relative;min-height:100vh;background:#1a86f0;color:#fff">
 *     <h1 data-erode style="margin:0;padding:30vh 0 0 10vw;font:600 8vw/1 Georgia,serif">Tytuł,<br>drugi wiersz</h1>
 *     <p data-erode style="margin:2vw 0 0 14vw;font:1.5vw/1.3 Georgia,serif">Podpis pod tytułem,<br>jeden albo kilka wierszy.</p>
 *   </section>
 *   <script src="napis-z-erozji.js"></script>
 *   <script>erodeText(document.getElementById("hero"));</script>
 *
 * Pierwszy element [data-erode] w sekcji to tytuł: każdy wiersz wyrasta osobno i dojeżdża z głębi. Następne to podpisy: ich wiersze
 * pojawiają się razem, na skos. Napis zostaje w HTML, układ, krój i kolor bierze się z Twojego CSS, a komponent rysuje go w tym samym
 * miejscu na przezroczystym płótnie. Najładniej wychodzą kroje szeryfowe o wyraźnej różnicy między grubą a cienką kreską.
 * Efekt rusza sam, gdy sekcja wjedzie na ekran (opcja `auto`), potem sterujesz przez show() i hide(). Po zmianie treści wywołaj redraw().
 * Do chwili startu napis jest niewidoczny. Płótno nie łapie kliknięć. Bez WebGL2 i przy „ogranicz ruch” widać od razu zwykły napis,
 * a show() i hide() po prostu go pokazują i chowają.
 *
 * Mechanizm: dla każdego punktu litery liczymy raz odległość od jej krawędzi. Fala nie zasłania tekstu maską, tylko podnosi próg tej
 * odległości: najpierw znikają szeryfy i cienkie łuki, a na końcu środki grubych pni. Stąd pionowe kreski na czele fali.
 *
 * Zależności: brak. Jeden plik, jeden kontekst WebGL. Kontekst rysuje tylko w czasie ruchu.
 */
function erodeText(root, options) {
  const o = Object.assign(
    {
      auto: true, // start po wjechaniu na ekran
      delay: 0, // opóźnienie całości w sekundach
      line: 1.9, // czas jednego wiersza tytułu
      stagger: 0.35, // o ile później rusza następny wiersz
      noteAt: 1.6, // kiedy zaczyna podpis
      note: 1.15, // czas podpisu
      hideTime: 1.9, // czas znikania
      band: 0.35, // szerokość fali (część szerokości tekstu)
      depth: 0.13, // o ile mniejszy jest wiersz na początku, 0 wyłącza dojazd z głębi
      rise: 0.35, // o ile niżej zaczyna, w wysokościach pisma
      onDone: null, // funkcja (pokazany) po zakończeniu ruchu
    },
    options || {}
  );
  const els = root ? [...root.querySelectorAll("[data-erode]")] : [];
  if (!els.length) { console.warn("napis-z-erozji: w sekcji nie ma elementu z atrybutem data-erode."); return null; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = !reduce && canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) { // zapas: zwykły napis
    const was = els.map((e) => e.style.visibility), vis = (v) => els.forEach((e, i) => { e.style.visibility = v ? was[i] : "hidden"; });
    return { show: () => vis(true), hide: () => vis(false), setProgress: (p) => vis(p > 0.5), redraw() {}, destroy: () => vis(true) };
  }

  let st = document.getElementById("erode-style");
  if (!st) { st = document.createElement("style"); st.id = "erode-style"; st.dataset.uses = "0";
    st.textContent = ":where(.erode-canvas){position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1}"; document.head.insertBefore(st, document.head.firstChild); }
  st.dataset.uses = +st.dataset.uses + 1;
  const hadPos = root.style.position; if (getComputedStyle(root).position === "static") root.style.position = "relative";
  canvas.className = "erode-canvas"; canvas.setAttribute("aria-hidden", "true"); root.appendChild(canvas);
  const fills = els.map((e) => e.style.webkitTextFillColor); els.forEach((e) => { e.style.webkitTextFillColor = "transparent"; });

  // ---------- shadery ----------
  const VERT = `#version 300 es
  precision highp float; uniform vec4 uBox; uniform vec2 uRes; uniform float uScale, uDrop; out vec2 vUv; out float vX; uniform vec2 uSpan;
  void main(){ vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1); vec2 p = uBox.xy + vUv * uBox.zw; vX = (p.x - uSpan.x) / uSpan.y;
    p.y += uDrop; p = (p - uRes * .5) * uScale + uRes * .5; gl_Position = vec4(p / uRes * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
  const FRAG = `#version 300 es
  precision highp float; in vec2 vUv; in float vX; out vec4 o; uniform sampler2D uSdf; uniform vec3 uInk; uniform float uIn, uOut, uBand, uReach; uniform vec2 uSlant;
  void main(){ float d = texture(uSdf, vUv).r;                                     // odległość w głąb litery, w wysokościach pisma
    float x = (clamp(vX, 0., 1.) + .35 * uSlant.x) / (1. + .35 * (uSlant.y - 1.));        // w podpisie niższe wiersze ruszają później
    float a = clamp((x + uBand - uIn * (1. + uBand)) / uBand, 0., 1.), b = clamp((uOut * (1. + uBand) - x) / uBand, 0., 1.);
    float e = min(a + b, 1.); if (e >= 1.) discard;
    float aa = max(fwidth(d) * .75, 1e-4), k = smoothstep(-aa, aa, d - e * uReach);
    o = vec4(uInk * k, k); }`;
  let P = null, lines = [], W = 1, H = 1, k = 1;
  const rgb = (c) => { const m = c.match(/[\d.]+/g); return m ? m.slice(0, 3).map((x) => x / 255) : [1, 1, 1]; };
  function initGL() {
    const comp = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } P = { p, u }; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  // Zbiera wiersze napisu tak, jak ułożyła je przeglądarka: położenie słów, krój i kolor z CSS elementów.
  function collectLines(els, box) {
    const pen = document.createElement("canvas").getContext("2d"), lines = [], range = document.createRange();
    els.forEach((el, ei) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let cur = null;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const cs = getComputedStyle(node.parentElement), font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, ls = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing, size = parseFloat(cs.fontSize);
        pen.font = font; if ("letterSpacing" in pen) pen.letterSpacing = ls;
        const re = /\S+/g;
        for (let m = re.exec(node.data); m; m = re.exec(node.data)) {
          range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length); const r = range.getClientRects()[0]; if (!r || !r.width) continue;
          const word = cs.textTransform === "uppercase" ? m[0].toUpperCase() : cs.textTransform === "lowercase" ? m[0].toLowerCase() : m[0];
          const mt = pen.measureText(word), asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent, base = r.top - box.top + (r.height - asc - desc) / 2 + asc, x = r.left - box.left;
          if (!cur || Math.abs(cur.base - base) > size * 0.45) { cur = { el, ei, words: [], base, left: x, right: x, asc: 0, desc: 0, size: 0, color: cs.color }; lines.push(cur); }
          cur.words.push({ word, x, font, ls, color: cs.color }); cur.left = Math.min(cur.left, x); cur.right = Math.max(cur.right, r.right - box.left); cur.asc = Math.max(cur.asc, asc); cur.desc = Math.max(cur.desc, desc); cur.size = Math.max(cur.size, size);
        }
      }
    });
    return lines;
  }
  // Rysuje jeden wiersz na osobnym płótnie w skali k, z marginesem pad (w pikselach strony).
  function paintLine(line, k, pad) {
    const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
    line.x = line.left - pad; line.y = line.base - line.asc - pad; line.w = line.right - line.left + pad * 2; line.h = line.asc + line.desc + pad * 2;
    c.width = Math.ceil(line.w * k); c.height = Math.ceil(line.h * k); g.setTransform(k, 0, 0, k, -line.x * k, -line.y * k); g.textBaseline = "alphabetic";
    for (const q of line.words) { g.font = q.font; if ("letterSpacing" in g) g.letterSpacing = q.ls; g.fillStyle = "#fff"; g.fillText(q.word, q.x, line.base); }
    return c;
  }
  // Pole odległości od krawędzi liter (dodatnie na zewnątrz, ujemne w środku, w pikselach płótna).
  // Dwa przebiegi dokładnej transformaty: najpierw kolumny, potem wiersze. Szare piksele brzegu dają dokładność poniżej piksela.
  function distanceField(alpha, w, h) {
    const BIG = 1e10, n = Math.max(w, h), f = new Float64Array(n), z = new Float64Array(n + 1), v = new Int32Array(n);
    const line = (g, off, step, len) => {
      v[0] = 0; z[0] = -BIG; z[1] = BIG; for (let i = 0; i < len; i++) f[i] = g[off + i * step];
      for (let q = 1, k = 0; q < len; q++) { let s; do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = BIG; }
      for (let q = 0, k = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k], d = q - r; g[off + q * step] = f[r] + d * d; } };
    const run = (inside) => { const g = new Float64Array(w * h);
      for (let i = 0; i < g.length; i++) { const a = inside ? 1 - alpha[i] : alpha[i]; g[i] = a >= 0.999 ? 0 : a <= 0.001 ? BIG : Math.pow(Math.max(0, 0.5 - a), 2); }
      for (let x = 0; x < w; x++) line(g, x, w, h); for (let y = 0; y < h; y++) line(g, y * w, 1, w); return g; };
    const out = run(false), inn = run(true), d = new Float32Array(w * h);
    for (let i = 0; i < d.length; i++) d[i] = alpha[i] > 0.001 && alpha[i] < 0.999 ? 0.5 - alpha[i] : Math.sqrt(out[i]) - Math.sqrt(inn[i]);
    return d;
  }

  function build() { // raz na układ: każdy wiersz do obrazu, z obrazu pole odległości
    if (gl.isContextLost()) return;
    const box = root.getBoundingClientRect(); if (box.width < 2 || box.height < 2) return;
    k = Math.min(devicePixelRatio || 1, 2); W = box.width; H = box.height; canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
    lines.forEach((l) => gl.deleteTexture(l.tex)); lines = collectLines(els, box);
    lines.forEach((l) => { const same = lines.filter((q) => q.ei === l.ei); l.n = same.length; l.i = same.indexOf(l); l.blockLeft = Math.min(...same.map((q) => q.left)); l.blockWide = Math.max(...same.map((q) => q.right)) - l.blockLeft; });
    for (const l of lines) {
      const s = Math.min(4, Math.max(k * (l.size < 40 ? 3 : 2), 1), 3800 / (l.right - l.left)), c = paintLine(l, s, Math.ceil(l.size * 0.08 + 2)), w = c.width, h = c.height; // gęściej niż ekran, żeby cienkie szeryfy nie znikły
      const px = c.getContext("2d").getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3] / 255;
      const d = distanceField(a, w, h), em = l.size * s; let max = 0; for (let i = 0; i < d.length; i++) { d[i] = -d[i] / em; if (d[i] > max) max = d[i]; }
      l.reach = Math.max(0.02, max * 1.03); l.ink = rgb(l.color); l.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, d);
      for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, v);
    }
    wake();
  }

  // ---------- ruch ----------
  const clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  let mode = "wait", t0 = 0, manual = -1, raf = 0, visible = false, near = false, dead = false, seen = false;
  const total = () => { const n = lines.filter((l) => !l.ei).length, notes = lines.some((l) => l.ei); return Math.max(o.line + o.stagger * Math.max(0, n - 1), notes ? o.noteAt + o.note : 0); };
  function draw(t) { // t: sekundy od startu bieżącego ruchu
    if (gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (mode === "wait" || mode === "off") return;
    const u = P.u; gl.useProgram(P.p); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uBand, o.band); gl.uniform1i(u.uSdf, 0);
    for (const l of lines) {
      const title = !l.ei; let on = 1, off = 0;
      if (mode === "in") on = title ? smooth((t - l.i * o.stagger) / o.line) : smooth((t - o.noteAt) / o.note);
      if (mode === "out") off = 1 - Math.pow(1 - clamp((t - (title ? l.i * 0.12 : 0.2)) / o.hideTime), 3);
      if (on <= 0 || off >= 1) continue;
      gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.uniform4f(u.uBox, l.x, l.y, l.w, l.h); gl.uniform3fv(u.uInk, l.ink); gl.uniform1f(u.uIn, on); gl.uniform1f(u.uOut, off); gl.uniform1f(u.uReach, l.reach);
      gl.uniform2f(u.uSpan, title ? l.left : l.blockLeft, Math.max(1, title ? l.right - l.left : l.blockWide)); gl.uniform2f(u.uSlant, title ? 0 : l.i, title ? 1 : l.n);
      gl.uniform1f(u.uScale, title ? 1 - o.depth * (1 - on) : 1); gl.uniform1f(u.uDrop, title ? o.rise * l.size * (1 - on) : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }
  function frame(now) {
    raf = 0; if (dead) return;
    if (manual >= 0) { mode = "in"; draw(manual * total()); return; }
    if (!t0) t0 = now; const t = (now - t0) / 1000 - (mode === "in" ? o.delay : 0); draw(t);
    if (mode === "in" && t >= total()) { mode = "on"; draw(0); if (o.onDone) o.onDone(true); } else if (mode === "out" && t >= o.hideTime + 0.6) { mode = "off"; draw(0); if (o.onDone) o.onDone(false); }
    if ((mode === "in" || mode === "out") && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && !dead && visible) raf = requestAnimationFrame(frame); }
  const start = (m) => { manual = -1; mode = m; t0 = 0; wake(); };

  let timer = 0, first = true; const ro = new ResizeObserver(() => { if (first) { first = false; return; } clearTimeout(timer); timer = setTimeout(() => { if (!dead) build(); }, 100); }); ro.observe(root);
  const onVis = () => wake(), onLost = (e) => e.preventDefault(), onBack = () => { lines = []; initGL(); build(); };
  document.addEventListener("visibilitychange", onVis); canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  const io = new IntersectionObserver((en) => { const e = en[en.length - 1]; visible = e.isIntersecting; near = e.intersectionRatio > 0.3 || e.intersectionRect.height > innerHeight * 0.4; if (!visible) return; if (o.auto && !seen && mode === "wait" && manual < 0) go(); else wake(); }, { threshold: [0, 0.1, 0.2, 0.31, 0.5] }); io.observe(root);
  let ready = false; const go = () => { if (!ready || !near) return; seen = true; start("in"); };
  initGL();
  const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(() => { if (dead) return; build(); ready = true; if (o.auto) go(); });

  return {
    show: () => { seen = true; start("in"); },
    hide: () => { seen = true; start("out"); },
    setProgress(p) { manual = clamp(p); seen = true; wake(); }, // ręczne sterowanie wejściem, np. przewijaniem
    redraw: build,
    destroy() {
      dead = true; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis); canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); root.style.position = hadPos; els.forEach((e, i) => { e.style.webkitTextFillColor = fills[i]; });
      st.dataset.uses = +st.dataset.uses - 1; if (+st.dataset.uses <= 0) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { erodeText };
