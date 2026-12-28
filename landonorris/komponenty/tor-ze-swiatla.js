/**
 * Tor ze światła
 * Świecąca trasa 3D: niska ściana z jasną krawędzią, po której biegną smugi blasku. Zmiana trasy rozkłada ją i składa w kawałkach.
 *
 * Użycie:
 *   <div id="tor" style="position:relative;height:80vh;background:#141414"></div>
 *   <button id="dalej">Następna trasa</button>
 *   <script src="tor-ze-swiatla.js"></script>
 *   <script>
 *     const tor = lightTrack(document.getElementById("tor"), { routes: [
 *       { name: "Zatoka", points: [[-10,2],[-2,3],[0,-1],[9,-3],[10,0],[4,1],[2,4],[-9,5]], markers: [{ at: 0.1, label: "01" }, { at: 0.6, label: "02" }] },
 *       { name: "Skały", path: "M0 0 L200 -20 L240 40 L90 60 L60 110 L-20 90 Z" }
 *     ], onChange: (trasa, numer) => console.log(trasa.name) });
 *     document.getElementById("dalej").onclick = () => tor.next();
 *   </script>
 *
 * Mechanizm: linia trasy zamieniona jest na dwie pionowe wstęgi obok siebie. Shader rozjaśnia ich górny brzeg i puszcza po nim pięć
 * powtarzających się smug, a potem cały obraz dostaje prawdziwą poświatę: jasne miejsca są rozmywane w pięciu rozmiarach i dodawane.
 * Przy zmianie trasy wstęga znika w ośmiu odcinkach naraz (1 s) z obrotem o 45 stopni, a nowa składa się tak samo (1 s).
 *
 * Trasa (routes), każda to obiekt:
 * - points: lista [x, z] albo [x, z, promień zakrętu] widziana z góry, w dowolnej skali (rozmiar dopasowuje się sam), ALBO
 * - path: ścieżka SVG w napisie (np. skopiowana z programu graficznego),
 * - open: true, gdy trasa nie ma się zamykać w pętlę, direction: -1, gdy blask ma biec w drugą stronę,
 * - markers: znaczniki { at: 0 do 1 (miejsce na długości), label, note }. To zwykły HTML: wygląd zmienisz klasami ltr-marker, ltr-label, ltr-note.
 * - inne pola (name i co chcesz) wracają do Ciebie w onChange. onChange odpala się w połowie zmiany, gdy ekran jest pusty.
 *
 * Wymagania i zachowanie:
 * - Element musi mieć wysokość i ciemne tło (płótno jest przezroczyste, światło dodaje się do tła). Najlepiej szeroki, 16:10 albo szerszy.
 * - Trasę obraca się myszą lub palcem w poziomie. Przewijanie strony i kółko myszy działają normalnie.
 * - Zmiana wywołana w trakcie poprzedniej jest pomijana (metody zwracają wtedy false).
 * - Bez WebGL2 trasa jest rysowana jako zwykła, nieruchoma linia SVG, a zmiana tras działa bez efektu. Przy „ogranicz ruch” obraz stoi,
 *   a trasy podmieniają się od razu.
 *
 * Zwraca: { next(), prev(), show(numer), current, destroy() }.
 * Zależności: brak. Jeden plik.
 */
function lightTrack(el, options) {
  const o = Object.assign(
    {
      routes: [], // trasy, opis wyżej
      start: 0, // numer pierwszej trasy
      onChange: null, // (trasa, numer) => {}: w połowie zmiany i raz na starcie
      onLeave: null, // (trasa, numer) => {}: na początku zmiany, np. żeby schować dane

      color: "#ff6410", // kolor światła
      wallColor: null, // kolor ściany (domyślnie bardzo ciemny odcień koloru światła)
      size: 0.78, // szerokość trasy jako ułamek szerokości elementu
      height: 0.1, // wysokość ściany (szerokość widoku to 3.63)
      gap: 0.035, // odstęp między dwiema ścianami
      corner: 0.05, // promień zakrętu dla punktów bez własnego promienia

      streaks: 5, // ile smug blasku na trasie
      speed: 1, // tempo smug
      duration: 2000, // cała zmiana trasy w ms (połowa znikanie, połowa składanie)
      pieces: 8, // na ile odcinków rozpada się trasa
      turn: 45, // obrót podczas zmiany w stopniach

      bloom: 2.3, // siła poświaty (dla jasnych kolorów, np. żółci albo błękitu, wystarczy 1.5)
      bloomRadius: 0.5, // 0 = ciasna, 1 = szeroka
      bloomThreshold: 0.2, // od jakiej jasności świeci

      angle: 26.6, // początkowy kąt patrzenia w stopniach
      tilt: 18, // wysokość kamery w stopniach nad poziomem
      autoRotate: 0.2, // samoczynny obrót (1 = pełny obrót na minutę)
      drag: true, // obracanie myszą i palcem
      ease: 0.05, // miękkość obrotu na 1/60 s
    },
    options || {}
  );

  if (!el) { console.warn("lightTrack: nie ma elementu na trasę."); return null; }
  if (!o.routes.length || !o.routes.every((r) => r.path || (r.points && r.points.length > 1))) {
    console.warn("lightTrack: w opcji routes musi być co najmniej jedna trasa, każda z listą points (min. 2 punkty) albo ze ścieżką path.");
    return null;
  }

  let style = document.getElementById("ltr-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "ltr-style";
    style.textContent = `:where(.ltr-root){position:relative;overflow:hidden}
:where(.ltr-root.ltr-drag){cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}
:where(.ltr-root.ltr-drag:active){cursor:grabbing}
:where(.ltr-canvas,.ltr-marks,.ltr-flat){position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
:where(.ltr-marker){position:absolute;left:0;top:0;width:0;height:0;color:var(--ltr-color);font:500 10px/1.1 system-ui,sans-serif;will-change:transform}
:where(.ltr-pin){position:absolute;left:0;bottom:0;width:1px;height:clamp(24px,3.6vw,52px);background:currentColor;opacity:.5}
:where(.ltr-pin)::after{content:"";position:absolute;left:-2px;bottom:-2px;width:5px;height:5px;border-radius:50%;background:currentColor}
:where(.ltr-text){position:absolute;left:10px;bottom:clamp(14px,2.7vw,40px);white-space:nowrap;opacity:.75}
:where(.ltr-note){display:block;color:#fff;margin-top:2px}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  el.classList.add("ltr-root"); if (o.drag) el.classList.add("ltr-drag");
  el.style.setProperty("--ltr-color", o.color);

  const reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let reduce = reduceQuery.matches, dead = false;
  const rgb = (h) => { let s = h.replace("#", ""); if (s.length === 3) s = s.replace(/./g, "$&$&"); const n = parseInt(s, 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  // ---------- trasa z punktów albo ze ścieżki SVG: równe próbki po długości ----------
  const HALF = 1.8135; // pół szerokości widoku: kamera 1 stopień z odległości 207,8
  function sample(route) {
    let raw = [];
    if (route.path) {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", route.path);
      const len = p.getTotalLength(), n = 900;
      for (let i = 0; i <= n; i++) { const q = p.getPointAtLength((len * i) / n); raw.push([q.x, q.y]); }
    } else {
      const P = route.points, n = P.length, xs = P.map((p) => p[0]), span = Math.max(...xs) - Math.min(...xs) || 1, unit = span / (HALF * 2 * o.size);
      for (let i = 0; i < n; i++) {
        const b = P[i];
        if (route.open && (i === 0 || i === n - 1)) { raw.push([b[0], b[1]]); continue; }
        const a = P[(i + n - 1) % n], c = P[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
        const r = Math.min(b[2] != null ? b[2] : o.corner * unit * 2, la * 0.49, lc * 0.49);
        const s = [b[0] + ((a[0] - b[0]) / la) * r, b[1] + ((a[1] - b[1]) / la) * r], e = [b[0] + ((c[0] - b[0]) / lc) * r, b[1] + ((c[1] - b[1]) / lc) * r];
        for (let k = 0; k <= 16; k++) { const t = k / 16, m = 1 - t; raw.push([m * m * s[0] + 2 * m * t * b[0] + t * t * e[0], m * m * s[1] + 2 * m * t * b[1] + t * t * e[1]]); }
      }
      if (!route.open) raw.push(raw[0].slice());
    }
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const p of raw) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
    const k = (HALF * 2 * o.size) / Math.max(x1 - x0, (z1 - z0) * 1.15, 1e-6);
    raw = raw.map((p) => [(p[0] - (x0 + x1) / 2) * k, (p[1] - (z0 + z1) / 2) * k]);
    const at = [0]; for (let i = 1; i < raw.length; i++) at[i] = at[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
    const total = at[at.length - 1] || 1, N = 1200, pts = [];
    for (let i = 0, j = 1; i <= N; i++) {
      const d = (total * i) / N; while (j < raw.length - 1 && at[j] < d) j++;
      const t = (d - at[j - 1]) / (at[j] - at[j - 1] || 1); pts.push([raw[j - 1][0] + (raw[j][0] - raw[j - 1][0]) * t, raw[j - 1][1] + (raw[j][1] - raw[j - 1][1]) * t]);
    }
    return { pts, closed: !route.open, where: (u) => pts[Math.round(((u % 1) + 1) % 1 * N)] };
  }
  const shapes = o.routes.map(sample);

  // ---------- znaczniki w HTML ----------
  const layer = document.createElement("div"); layer.className = "ltr-marks"; layer.setAttribute("aria-hidden", "true");
  let marks = [];
  function buildMarks(i) {
    layer.textContent = "";
    marks = (o.routes[i].markers || []).map((m) => {
      const d = document.createElement("div"), pin = document.createElement("span"), text = document.createElement("span");
      d.className = "ltr-marker"; pin.className = "ltr-pin"; text.className = "ltr-text ltr-label"; text.textContent = m.label || "";
      if (m.note) { const n = document.createElement("span"); n.className = "ltr-note"; n.textContent = m.note; text.appendChild(n); }
      const inner = document.createElement("div"); inner.append(pin, text); d.append(inner); layer.append(d);
      return { d, inner, p: shapes[i].where(m.at) };
    });
  }

  let current = Math.max(0, Math.min(o.routes.length - 1, o.start | 0));
  const canvas = document.createElement("canvas"); canvas.className = "ltr-canvas"; canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });

  // ---------- shadery ----------
  const HEAD = "#version 300 es\nprecision highp float; precision highp sampler2D;";
  const QUAD = `${HEAD} layout(location=0) in vec2 aP; out vec2 vUv; void main(){ vUv = aP; gl_Position = vec4(aP * 2. - 1., 0., 1.); }`;
  const WALL_V = `${HEAD}
  layout(location=0) in vec3 aPos; layout(location=1) in vec2 aNormal; layout(location=2) in vec2 aUv;
  uniform vec4 uView; uniform vec2 uScale; uniform float uOffset; out vec2 vUv; out vec3 vN;
  void main(){ // rzut równoległy: kamera stoi bardzo daleko
    vec3 p = aPos + vec3(aNormal.x, 0., aNormal.y) * uOffset;
    float c = uView.x, s = uView.y, ct = uView.z, st = uView.w;
    vec2 q = vec2(p.x * c - p.z * s, p.x * s + p.z * c);
    vec2 n = vec2(aNormal.x * c - aNormal.y * s, aNormal.x * s + aNormal.y * c);
    vN = vec3(n.x, -n.y * st, n.y * ct); vUv = aUv;
    gl_Position = vec4(q.x * uScale.x, (p.y * ct - q.y * st) * uScale.y, 0., 1.);
  }`;
  const WALL_F = `${HEAD}
  in vec2 vUv; in vec3 vN; out vec4 outColor;
  uniform vec3 uColor, uWall; uniform float uTime, uProgress, uReverse, uDirection, uStreaks, uPieces;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
  void main(){
    float run = pow(fract(vUv.x * uStreaks - uTime * uDirection), 2.) * 10. - 5.;  // smuga: długi ogon, ostry przód
    float top = clamp((.075 - vUv.y) / .05, 0., 1.); top = top * top * (3. - 2. * top);
    float edge = top * (1. - run * .3);
    float base = step(.975, vUv.y) * .25;
    float away = abs(uReverse - fract(vUv.x * uPieces));
    float gone = clamp((uProgress * 1.2 - away) / .2, 0., 1.); gone = gone * gone * (3. - 2. * gone);
    // odbicie światła na ścianie zależy od jej kierunku: ustawione bokiem świecą, reszta zostaje prawie czarna
    vec3 n = normalize(vN); float side = abs(n.x);
    float shine = smoothstep(.86, 1., side) * .42 + exp(-pow((n.x * sign(n.z) + .62) / .16, 2.)) * .5;
    shine += smoothstep(.62, .95, soft(vec2(vUv.x * 46., vUv.y * 2.2 + uTime * .06))) * .28 * smoothstep(0., .5, vUv.y);
    // ciemniejsze barwy (pomarańcz, czerwień) gasłyby na długich odcinkach, więc krawędź trzyma pełny blask aż do krótkiej przerwy
    float hot = max(edge, 0.), full = smoothstep(.02, .6, hot);
    vec3 color = uWall * (1. - vUv.y * .35) + uColor * (shine * (1. - vUv.y * .45) + full + base) + vec3(1., .8, .7) * (full * .2 + max(hot - 1., 0.) * .1);
    float a = clamp(.42 + full + base, 0., 1.) - gone;
    a = max(a, 0.);
    outColor = vec4(min(color, vec3(1.)) * a, a);
  }`;
  const BRIGHT = `${HEAD} in vec2 vUv; out vec4 outColor; uniform sampler2D uT; uniform float uLimit;
  void main(){ vec3 c = texture(uT, vUv).rgb; float v = dot(c, vec3(.2126, .7152, .0722)); outColor = vec4(c * smoothstep(uLimit, uLimit + .01, v), 1.); }`;
  const BLUR = `${HEAD} in vec2 vUv; out vec4 outColor; uniform sampler2D uT; uniform vec2 uStep; uniform int uRadius;
  void main(){
    float s = float(uRadius), sum = 1.; vec3 c = texture(uT, vUv).rgb;
    for (int i = 1; i < uRadius; i++) { float x = float(i), w = exp(-.5 * x * x / (s * s)); c += (texture(uT, vUv + uStep * x).rgb + texture(uT, vUv - uStep * x).rgb) * w; sum += 2. * w; }
    outColor = vec4(c / sum, 1.);
  }`;
  const MIX = `${HEAD} in vec2 vUv; out vec4 outColor; uniform sampler2D uT, uB0, uB1, uB2, uB3, uB4; uniform float uPower, uRadius;
  float k(float f){ return mix(f, 1.2 - f, uRadius); }
  float dither(vec2 p){ return fract(52.98 * fract(dot(p, vec2(.0671, .00584)))) - .5; }
  void main(){
    vec3 b = texture(uB0, vUv).rgb * k(1.) + texture(uB1, vUv).rgb * k(.8) + texture(uB2, vUv).rgb * k(.6) + texture(uB3, vUv).rgb * k(.4) + texture(uB4, vUv).rgb * k(.2);
    vec4 c = texture(uT, vUv);
    vec3 light = b * uPower; light *= smoothstep(0., .012, max(light.r, light.g) - .002); light += dither(gl_FragCoord.xy) / 255. * step(.003, light.r);
    vec3 sum = c.rgb + light; float m = max(max(sum.r, sum.g), sum.b);
    if (m > 1.) { vec3 pure = sum / m; sum = pure + (1. - pure) * min((m - 1.) * .26, .6); } // prześwietlenie jaśnieje, ale nie zmienia barwy
    outColor = vec4(sum, c.a);
  }`;

  let R = null, W = 0, H = 0, dpr = 1;
  function build() {
    const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("lightTrack: " + gl.getShaderInfoLog(s)); return s; };
    const program = (v, f) => {
      const pr = gl.createProgram(); gl.attachShader(pr, compile(gl.VERTEX_SHADER, v)); gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, f)); gl.linkProgram(pr);
      const u = {}, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(pr, i).name; u[name] = gl.getUniformLocation(pr, name); }
      return { pr, u };
    };
    R = { wall: program(WALL_V, WALL_F), bright: program(QUAD, BRIGHT), blur: program(QUAD, BLUR), mix: program(QUAD, MIX) };
    R.quad = gl.createVertexArray(); gl.bindVertexArray(R.quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // wstęga: dwa punkty (góra, dół) na każdą próbkę trasy
    R.ribbons = shapes.map(({ pts, closed }) => {
      const n = pts.length, d = new Float32Array(n * 14);
      for (let i = 0, k = 0; i < n; i++) {
        const a = pts[i > 0 ? i - 1 : closed ? n - 2 : 0], b = pts[i < n - 1 ? i + 1 : closed ? 1 : n - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l;
        for (const v of [0, 1]) { d.set([pts[i][0], v ? -o.height / 2 : o.height / 2, pts[i][1], nx, nz, i / (n - 1), v], k); k += 7; }
      }
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      for (const [loc, size, off] of [[0, 3, 0], [1, 2, 12], [2, 2, 20]]) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 28, off); }
      return { vao, count: n * 2 };
    });
    gl.bindVertexArray(null); W = H = 0;
  }
  const half = () => gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
  function target(w, h, deep) {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    if (deep) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fbo, w, h };
  }
  function layout() {
    if (dead) return;
    const w = el.clientWidth, h = el.clientHeight; if (w < 2 || h < 2) return;
    if (!R) { W = w; H = h; place(); return; }
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (w !== W || h !== H || ratio !== dpr) {
      W = w; H = h; dpr = ratio; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      if (R.scene) { gl.deleteFramebuffer(R.msaa); gl.deleteRenderbuffer(R.rb); for (const t of [R.scene, R.light, ...R.mips.flat()]) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); } }
      const deep = !!half();
      R.scene = target(canvas.width, canvas.height, false);
      R.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, R.rb); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), gl.RGBA8, canvas.width, canvas.height);
      R.msaa = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, R.msaa); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, R.rb);
      R.light = target(Math.max(2, Math.round(W / 2)), Math.max(2, Math.round(H / 2)), deep); // poświata liczona w pikselach strony: ta sama szerokość na każdym ekranie
      R.mips = [0, 1, 2, 3, 4].map((i) => [0, 1].map(() => target(Math.max(2, Math.round(W / 2 ** (i + 1))), Math.max(2, Math.round(H / 2 ** (i + 1))), deep)));
    }
    if (reduce) draw(); else wake();
  }

  // ---------- ruch ----------
  let theta = (o.angle * Math.PI) / 180, push = 0, spin = 0, time = 0, progress = 0, reverse = 0, busy = null;
  const expoIn = (t) => (t <= 0 ? 0 : Math.pow(2, 10 * (t - 1))), expoOut = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  function place(shift) { // znaczniki: ten sam rzut co w shaderze
    const c = Math.cos(theta + spin), s = Math.sin(theta + spin), t = (o.tilt * Math.PI) / 180, ct = Math.cos(t), st = Math.sin(t), k = W / 2 / HALF;
    marks.forEach((m) => { const x = m.p[0] * c - m.p[1] * s, z = m.p[0] * s + m.p[1] * c; m.d.style.transform = `translate(${(W / 2 + x * k).toFixed(1)}px,${(H / 2 + z * st * k).toFixed(1)}px)`; });
    if (shift) marks.forEach((m, i) => { const q = shift(i); m.inner.style.opacity = q; m.inner.style.transform = `translateY(${(q - 1) * 12}px)`; });
  }
  function draw() {
    if (!R || !R.scene) return;
    const color = rgb(o.color), wall = o.wallColor ? rgb(o.wallColor) : color.map((c, i) => c * 0.27 + [0.03, 0.02, 0.012][i]);
    const t = (o.tilt * Math.PI) / 180, a = theta + spin;
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.msaa); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    let u = R.wall.u; gl.useProgram(R.wall.pr);
    gl.uniform4f(u.uView, Math.cos(a), Math.sin(a), Math.cos(t), Math.sin(t)); gl.uniform2f(u.uScale, 1 / HALF, W / H / HALF);
    gl.uniform3fv(u.uColor, color); gl.uniform3fv(u.uWall, wall); gl.uniform1f(u.uTime, time * o.speed); gl.uniform1f(u.uProgress, progress); gl.uniform1f(u.uReverse, reverse);
    gl.uniform1f(u.uDirection, o.routes[current].direction === -1 ? -1 : 1); gl.uniform1f(u.uStreaks, o.streaks); gl.uniform1f(u.uPieces, o.pieces);
    const rib = R.ribbons[current]; gl.bindVertexArray(rib.vao);
    for (const side of [-0.5, 0.5]) { gl.uniform1f(u.uOffset, o.gap * side); gl.drawArrays(gl.TRIANGLE_STRIP, 0, rib.count); }
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R.msaa); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.scene.fbo);
    gl.blitFramebuffer(0, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    // poświata
    gl.bindVertexArray(R.quad);
    const pass = (prog, out, texs) => {
      gl.useProgram(prog.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fbo : null); gl.viewport(0, 0, out ? out.w : canvas.width, out ? out.h : canvas.height);
      texs.forEach(([name, tx], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx.tex); gl.uniform1i(prog.u[name], i); });
      return prog.u;
    };
    const go = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    u = pass(R.bright, R.light, [["uT", R.scene]]); gl.uniform1f(u.uLimit, o.bloomThreshold); go();
    let from = R.light;
    R.mips.forEach(([x, y], i) => {
      u = pass(R.blur, x, [["uT", from]]); gl.uniform2f(u.uStep, 1 / x.w, 0); gl.uniform1i(u.uRadius, 3 + i * 2); go();
      u = pass(R.blur, y, [["uT", x]]); gl.uniform2f(u.uStep, 0, 1 / y.h); gl.uniform1i(u.uRadius, 3 + i * 2); go();
      from = y;
    });
    u = pass(R.mix, null, [["uT", R.scene], ...R.mips.map((m, i) => ["uB" + i, m[1]])]); gl.uniform1f(u.uPower, o.bloom); gl.uniform1f(u.uRadius, o.bloomRadius); go();
    gl.bindVertexArray(null);
  }

  let raf = 0, last = 0, visible = true;
  function frame(now) {
    raf = 0; if (dead || !R) return;
    const dt = Math.min(last ? now - last : 16.7, 100); last = now; time += dt / 1000;
    if (!grabbed) theta -= ((o.autoRotate * Math.PI * 2) / 60) * (dt / 1000);
    const part = 1 - Math.pow(1 - o.ease, dt / 16.67); theta += push * part; push -= push * part;
    let shift = null;
    if (busy) {
      const leg = o.duration / 2, turn = (o.turn * Math.PI) / 180, t = now - busy.at;
      if (busy.phase === 0) {
        const q = expoIn(Math.min(1, t / leg)); progress = q; spin = busy.dir * turn * q; shift = (i) => 1 - expoIn(Math.max(0, Math.min(1, (t - i * 15) / (leg / 2))));
        if (t >= leg) { busy.phase = 1; busy.at = now; swap(busy.to); reverse = 1; }
      }
      if (busy.phase === 1) {
        const t1 = now - busy.at, q = expoOut(Math.min(1, t1 / leg)); progress = 1 - q; spin = -busy.dir * turn * (1 - q); shift = (i) => expoOut(Math.max(0, Math.min(1, (t1 - i * 15) / (leg / 2))));
        if (t1 >= leg) { busy = null; progress = 0; spin = 0; reverse = 0; shift = () => 1; }
      }
    }
    place(shift); draw();
    if (visible && !document.hidden) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && R && visible && !reduce && !dead && !document.hidden) raf = requestAnimationFrame(frame); }

  function swap(i) { current = i; buildMarks(i); place(); if (!R) flat(); if (o.onChange) o.onChange(o.routes[i], i); }
  function show(i, dir) {
    const n = o.routes.length; i = ((i % n) + n) % n;
    if (dead || busy || i === current) return false;
    if (o.onLeave) o.onLeave(o.routes[current], current);
    if (!R || reduce || !visible) { swap(i); if (R) draw(); return true; }
    busy = { to: i, dir: dir || (i > current ? 1 : -1), phase: 0, at: performance.now() }; wake();
    return true;
  }

  // ---------- obracanie ----------
  let grabbed = null;
  const down = (e) => { if (!o.drag || (e.pointerType === "mouse" && e.button) || (e.target.closest && e.target.closest("a,button,input,select,textarea"))) return; grabbed = { id: e.pointerId, x: e.clientX }; };
  const move = (e) => { if (!grabbed || e.pointerId !== grabbed.id) return; const d = ((e.clientX - grabbed.x) * Math.PI * 2) / Math.max(H, 300); grabbed.x = e.clientX; if (reduce) { theta -= d; place(); draw(); } else { push -= d; wake(); } };
  const up = (e) => { if (grabbed && e.pointerId === grabbed.id) grabbed = null; };

  // ---------- zapas bez WebGL: zwykła linia ----------
  let svg = null;
  function flat() {
    if (!svg) { svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "ltr-flat"); svg.setAttribute("aria-hidden", "true"); el.insertBefore(svg, el.firstChild); }
    const c = Math.cos(theta), s = Math.sin(theta), st = Math.sin((o.tilt * Math.PI) / 180), k = W / 2 / HALF;
    const d = shapes[current].pts.map((p, i) => (i ? "L" : "M") + (W / 2 + (p[0] * c - p[1] * s) * k).toFixed(1) + " " + (H / 2 + (p[0] * s + p[1] * c) * st * k).toFixed(1)).join("");
    svg.innerHTML = `<path d="${d}" fill="none" stroke="${o.color}" stroke-width="3" stroke-linejoin="round"/>`;
  }

  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; R = null; };
  const onRestored = () => { if (dead) return; last = 0; build(); layout(); };
  const onVisibility = () => { last = 0; wake(); };
  const onReduce = () => { reduce = reduceQuery.matches; cancelAnimationFrame(raf); raf = 0; last = 0; if (busy) { const to = busy.to, half1 = busy.phase === 0; busy = null; progress = spin = reverse = 0; if (half1) swap(to); marks.forEach((m) => { m.inner.style.opacity = ""; m.inner.style.transform = ""; }); } layout(); };

  if (gl) {
    try { build(); el.insertBefore(canvas, el.firstChild); } catch (e) { console.warn(e.message); R = null; }
  }
  el.insertBefore(layer, R ? canvas.nextSibling : el.firstChild);
  buildMarks(current);
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
  const ro = new ResizeObserver(() => { layout(); place(); if (!R) flat(); }); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; wake(); }); io.observe(el);
  document.addEventListener("visibilitychange", onVisibility);
  el.addEventListener("pointerdown", down); window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce);
  layout(); place(); if (!R) flat();
  if (o.onChange) o.onChange(o.routes[current], current);

  return {
    next: () => show(current + 1, 1), prev: () => show(current - 1, -1), show: (i) => show(i),
    get current() { return current; },
    destroy() {
      if (dead) return; dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      el.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      if (reduceQuery.removeEventListener) reduceQuery.removeEventListener("change", onReduce);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      canvas.remove(); layer.remove(); if (svg) svg.remove();
      el.classList.remove("ltr-root", "ltr-drag"); el.style.removeProperty("--ltr-color");
      const st = document.getElementById("ltr-style"); if (st && (st.dataset.uses = String(Number(st.dataset.uses) - 1)) === "0") st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { lightTrack };
