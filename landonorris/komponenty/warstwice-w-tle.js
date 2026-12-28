/**
 * Warstwice w tle
 * Pod całą stroną płyną cienkie linie jak poziomice na mapie, a przy przewijaniu tło i linie razem zmieniają kolor.
 *
 * Użycie:
 *   <main id="strona">
 *     <section data-contour="#141414 #35322d" style="min-height:120vh"><h2 style="color:#fff">Ciemna sekcja</h2></section>
 *     <section data-contour="#faf8f4 #dcd7cb" style="min-height:120vh"><h2>Jasna sekcja</h2></section>
 *     <section data-contour="#faf8f4 #faf8f4" style="min-height:120vh"><h2>Tu linie znikają</h2></section>
 *   </main>
 *   <script src="warstwice-w-tle.js"></script>
 *   <script>contourBackground(document.getElementById("strona"));</script>
 *
 * Mechanizm: karta graficzna liczy łagodny, powoli płynący szum, dzieli go na powtarzające się poziomy i rysuje cienką kreskę na ich
 * granicach. Szybki ruch myszy lekko rozpycha linie. Kolory tła i linii mieszają się według położenia sekcji w oknie.
 *
 * Kolory: atrybut data-contour="kolorTła kolorLinii" na sekcjach, w kolejności na stronie (kolory szesnastkowe). Zmiana zaczyna się, gdy góra
 * następnej sekcji wjeżdża od dołu okna, a kończy, gdy dojdzie do góry (opcja range). Sekcje bez atrybutu nic nie zmieniają.
 * Bez żadnej sekcji z atrybutem tło ma stałe kolory z opcji background i line.
 *
 * Wymagania i zachowanie:
 * - Sekcje muszą mieć przezroczyste tło: kolor rysuje komponent pod nimi. Napisy, obrazy i przyciski zostają nad liniami.
 * - Kontener i jego rodzice nie mogą mieć overflow:hidden (wyłącza przyklejenie tła do okna), chyba że to właśnie jest przewijany kontener.
 * - Na kontenerze są zmienne CSS na bieżąco: --contour-bg, --contour-line i --contour-ink (czarny albo biały, czytelny na tle). Napis,
 *   który ma sam zmieniać kolor, dostaje color:var(--contour-ink).
 * - Bez WebGL zostaje samo tło zmieniające kolor. Przy „ogranicz ruch” linie stoją, a kolor nadal zależy od przewinięcia.
 *
 * Zwraca: { set(opcje), setProgress(0 do 1 albo null), destroy() }.
 * Zależności: brak. Jeden plik.
 */
function contourBackground(el, options) {
  const o = Object.assign(
    {
      background: "#faf8f4", // kolor tła, gdy żadna sekcja nie ma data-contour
      line: "#dcd7cb", // kolor linii, gdy żadna sekcja nie ma data-contour
      range: [1, 0], // na jakiej wysokości okna (1 = dół, 0 = góra) jest góra następnej sekcji na początku i na końcu zmiany koloru
      keepLines: true, // linie nie znikają w połowie zmiany z ciemnego na jasne (false = zwykłe mieszanie kolorów)
      scale: 1, // gęstość linii: 2 = dwa razy drobniejszy wzór
      speed: 0.1, // tempo płynięcia
      distort: 0.5, // powykręcanie linii
      levels: 3, // ile poziomów, czyli jak dużo linii
      width: 1.3, // grubość linii w px
      cursor: 0.15, // jak mocno szybki ruch myszy rozpycha linie (0 = wcale)
      pixelRatio: 2, // najwyższa gęstość rysowania
    },
    options || {}
  );
  if (!el) { console.warn("contourBackground: nie ma elementu na tło."); return null; }

  let style = document.getElementById("ctb-style");
  if (!style) {
    style = document.createElement("style"); style.id = "ctb-style";
    style.textContent = `:where(.ctb-root){position:relative;isolation:isolate}
:where(.ctb-hold){position:sticky;top:0;left:0;z-index:-1;height:100vh;margin-bottom:-100vh;overflow:hidden;pointer-events:none}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  el.classList.add("ctb-root");
  const hold = document.createElement("div"); hold.className = "ctb-hold"; hold.setAttribute("aria-hidden", "true");
  const canvas = document.createElement("canvas"); Object.assign(canvas.style, { display: "block", width: "100%", height: "100%", maxWidth: "none", border: "0" });
  hold.appendChild(canvas); el.insertBefore(hold, el.firstChild);
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });

  // ---------- kolory sekcji ----------
  const rgb = (h) => { let s = h.replace("#", ""); if (s.length === 3) s = s.replace(/./g, "$&$&"); const n = parseInt(s, 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  let stops = [], bad = false;
  function readStops() {
    stops = [...el.querySelectorAll("[data-contour]")].map((s) => {
      const c = s.dataset.contour.trim().split(/\s+/); if (!/^#([\da-f]{3}|[\da-f]{6})$/i.test(c[0] || "") || !/^#([\da-f]{3}|[\da-f]{6})$/i.test(c[1] || "")) { if (!bad) console.warn(`contourBackground: data-contour="${s.dataset.contour}" jest źle zapisane. Potrzebne dwa kolory, np. "#141414 #35322d".`); bad = true; return null; }
      return { s, bg: rgb(c[0]), line: rgb(c[1]) };
    }).filter(Boolean);
  }
  readStops();
  const light = (c) => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  let bg = rgb(o.background), line = rgb(o.line), forced = null, shownCss = "";
  function colors() {
    if (!stops.length) { bg = rgb(o.background); line = rgb(o.line); }
    else {
      const w = hold.getBoundingClientRect(), h = w.height || innerHeight; let a = stops[0], b = null, t = 0;
      if (forced != null) { const f = forced * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(f)); if (stops.length > 1) { a = stops[i]; b = stops[i + 1]; t = f - i; } }
      else for (let i = 1; i < stops.length; i++) { const y = (stops[i].s.getBoundingClientRect().top - w.top) / h, q = Math.max(0, Math.min(1, (o.range[0] - y) / (o.range[0] - o.range[1] || 1))); if (q <= 0) break; a = stops[i - 1]; b = stops[i]; t = q; }
      bg = b ? mix(a.bg, b.bg, t) : a.bg; line = b ? mix(a.line, b.line, t) : a.line;
      if (b && o.keepLines && t > 0 && t < 1) { // różnica jasności linii i tła płynnie zmienia znak dopiero w średnim tonie
        const da = light(a.line) - light(a.bg), db = light(b.line) - light(b.bg);
        if (da * db < 0) { const force = Math.abs(da) + (Math.abs(db) - Math.abs(da)) * t, side = Math.sign(da) * (1 - 2 * smooth((t - 0.44) / 0.12)), k = force * side * 255; line = bg.map((v) => Math.max(0, Math.min(255, v + k))); }
      }
    }
    const css = `rgb(${bg.map(Math.round)})`; if (css === shownCss) return; shownCss = css;
    hold.style.backgroundColor = css; el.style.setProperty("--contour-bg", css); el.style.setProperty("--contour-line", `rgb(${line.map(Math.round)})`); el.style.setProperty("--contour-ink", light(bg) > 0.52 ? "#141414" : "#faf8f4");
  }

  const NOISE = `
  vec4 mix289(vec4 x){ return x - floor(x / 289.) * 289.; }
  vec4 hash4(vec4 x){ return mix289((x * 34. + 1.) * x); }
  float noise3(vec3 v){ // szum simplex 3D (Gustavson, McEwan)
    const vec2 C = vec2(1. / 6., 1. / 3.);
    vec3 i = floor(v + dot(v, C.yyy)), x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz), l = 1. - g, i1 = min(g.xyz, l.zxy), i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx, x2 = x0 - i2 + C.yyy, x3 = x0 - .5;
    i = i - floor(i / 289.) * 289.;
    vec4 p = hash4(hash4(hash4(i.z + vec4(0., i1.z, i2.z, 1.)) + i.y + vec4(0., i1.y, i2.y, 1.)) + i.x + vec4(0., i1.x, i2.x, 1.));
    vec4 j = p - 49. * floor(p / 49.), xs = floor(j / 7.), ys = j - 7. * xs;
    vec4 x = xs * 2. / 7. - 13. / 14., y = ys * 2. / 7. - 13. / 14., h = 1. - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy), b1 = vec4(x.zw, y.zw), sh = -step(h, vec4(0.));
    vec4 a0 = b0.xzyw + (floor(b0) * 2. + 1.).xzyw * sh.xxyy, a1 = b1.xzyw + (floor(b1) * 2. + 1.).xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x), p1 = vec3(a0.zw, h.y), p2 = vec3(a1.xy, h.z), p3 = vec3(a1.zw, h.w);
    vec4 n = inversesqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    vec4 m = max(.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.); m *= m;
    return 105. * dot(m * m, vec4(dot(p0 * n.x, x0), dot(p1 * n.y, x1), dot(p2 * n.z, x2), dot(p3 * n.w, x3)));
  }`;
  const VERT = `#version 300 es
  layout(location=0) in vec2 aP; out vec2 vUv; void main(){ vUv = aP * .5 + .5; gl_Position = vec4(aP, 0., 1.); }`;
  const FRAG = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 outColor;${NOISE}
  uniform vec2 uMouse; uniform vec3 uBg, uLine; uniform float uAspect, uTime, uPush, uScale, uDistort, uLevels, uWidth;
  void main(){
    vec2 p = vec2(vUv.x * uAspect, vUv.y), m = (uMouse * .5 + .5) * vec2(uAspect, 1.);
    float push = clamp((1. - distance(m, p) * 3.) * uPush, -.75, 1.);
    float bend = (.5 + .5 * noise3(vec3(p, uTime * .1))) * uDistort;
    float level = (.5 + .5 * noise3(vec3((p + push + bend) * uScale, uTime))) * uLevels * 2.;
    float away = abs(fract(level + .5) - .5) / max(fwidth(level), 1e-4); // odległość od najbliższej granicy poziomów w pikselach
    outColor = vec4(mix(uBg, uLine, 1. - smoothstep(uWidth - .5, uWidth + .5, away)), 1.);
  }`;
  let R = null, dpr = 1, W = 0, H = 0;
  function build() {
    const pr = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("contourBackground: " + gl.getShaderInfoLog(s)); gl.attachShader(pr, s); }
    gl.linkProgram(pr); const u = {}, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(pr, i).name; u[name] = gl.getUniformLocation(pr, name); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(pr); R = { u };
  }
  if (gl) try { build(); } catch (e) { console.warn(e.message); R = null; }
  if (!R) canvas.style.display = "none";

  const reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let reduce = reduceQuery.matches, dead = false, raf = 0, last = 0, visible = true, time = 0, pace = 0, raw = 0; const mouse = [0, 0], eased = [0, 0];
  function draw() {
    colors(); if (!R || W < 2) return; const u = R.u;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2fv(u.uMouse, eased); gl.uniform3fv(u.uBg, bg.map((v) => v / 255)); gl.uniform3fv(u.uLine, line.map((v) => v / 255)); gl.uniform1f(u.uAspect, W / H); gl.uniform1f(u.uTime, 0.4 + time * o.speed);
    gl.uniform1f(u.uPush, pace * o.cursor); gl.uniform1f(u.uScale, o.scale); gl.uniform1f(u.uDistort, o.distort); gl.uniform1f(u.uLevels, o.levels); gl.uniform1f(u.uWidth, (o.width * dpr) / 2); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) {
    raf = 0; if (dead) return; const dt = Math.min(last ? now - last : 16.7, 100), k = (q) => 1 - Math.exp((-q * dt) / 10); last = now; time += dt / 1000;
    eased[0] += (mouse[0] - eased[0]) * k(0.025); eased[1] += (mouse[1] - eased[1]) * k(0.025); pace += (Math.min(raw * 6.67 * (16.67 / dt), 6.67) - pace) * k(0.01); raw = 0;
    draw();
    if (R && !reduce && visible && !document.hidden && (o.speed || pace > 0.001)) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && !dead && visible && !document.hidden) raf = requestAnimationFrame(frame); }
  function layout() {
    if (dead) return; W = hold.clientWidth; H = hold.clientHeight; if (W < 2 || H < 2) return; dpr = Math.min(window.devicePixelRatio || 1, o.pixelRatio);
    const w = Math.round(W * dpr), h = Math.round(H * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; draw(); } wake();
  }
  const onMove = (e) => { const r = hold.getBoundingClientRect(); if (!r.width || !visible || reduce) return; const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2; raw += Math.hypot(x - mouse[0], y - mouse[1]); mouse[0] = x; mouse[1] = y; wake(); };
  const onLost = (e) => { e.preventDefault(); R = null; }, onRestored = () => { if (dead) return; build(); draw(); wake(); }, onReduce = () => { reduce = reduceQuery.matches; wake(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
  window.addEventListener("pointermove", onMove, { passive: true }); window.addEventListener("scroll", wake, { passive: true, capture: true }); document.addEventListener("visibilitychange", wake);
  if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce);
  const ro = new ResizeObserver(layout); ro.observe(hold); const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; wake(); }); io.observe(hold);
  colors(); layout();

  return {
    set(next) { Object.assign(o, next); readStops(); wake(); if (reduce) draw(); }, // także po dodaniu sekcji
    setProgress(p) { forced = p == null ? null : Math.max(0, Math.min(1, p)); wake(); }, // własne sterowanie kolorem: 0 = pierwsza sekcja, 1 = ostatnia
    destroy() {
      if (dead) return; dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      window.removeEventListener("pointermove", onMove); window.removeEventListener("scroll", wake, { capture: true }); document.removeEventListener("visibilitychange", wake);
      if (reduceQuery.removeEventListener) reduceQuery.removeEventListener("change", onReduce);
      if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      hold.remove(); el.classList.remove("ctb-root"); for (const n of ["bg", "line", "ink"]) el.style.removeProperty("--contour-" + n);
      const st = document.getElementById("ctb-style"); if (st && (st.dataset.uses = String(Number(st.dataset.uses) - 1)) === "0") st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { contourBackground };
