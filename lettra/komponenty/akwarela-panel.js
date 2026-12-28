/**
 * Akwarela z panelem
 * Kliknięcie otwiera panel z tekstem, a scena obok zamienia się w akwarelę: farba układa się w plamy
 * z ciemniejszym brzegiem i rozpływa się w papier, na którym stoi tekst. Zamknięcie zsuwa papier w prawo.
 *
 * Użycie:
 *   <section id="scena" style="position:relative;height:100vh;overflow:hidden">
 *     <button data-wc-open>Czytaj więcej</button>
 *     <aside data-wc-panel><button data-wc-close>Zamknij</button><h2>Tytuł</h2><p>Treść panelu.</p></aside>
 *   </section>
 *   <script src="akwarela-panel.js"></script>
 *   <script>watercolorPanel(document.getElementById("scena"), { source: "zdjecie.jpg" });</script>
 *
 * Obraz sceny podajesz w opcji `source`. Może to być: adres zdjęcia, <img>, <canvas>, <video>, ImageBitmap
 * albo funkcja (ctx, w, h, czas) rysująca każdą klatkę na zwykłym płótnie 2D. Czas dla funkcji zwalnia przy otwartym
 * panelu do 15%. Zdjęcie jest kadrowane jak przy object-fit: cover. Gdy otwierasz stronę prosto z dysku (file://),
 * przeglądarka nie odda zdjęcia z pliku karcie graficznej: podaj wtedy płótno, ImageBitmap albo data URI.
 *
 * Wymagany układ: w sekcji musi być element [data-wc-panel]. [data-wc-open] otwiera, [data-wc-close] zamyka, można
 * mieć ich kilka. Klawisz Escape też zamyka. Elementy z atrybutem data-wc-fade gasną, gdy panel jest otwarty
 * (np. nawigacja albo sam przycisk). Płótno dokładane jest pod treść sekcji, tło sekcji będzie zasłonięte.
 * Panel domyślnie stoi po prawej, ma 547 px i przezroczyste tło (papier maluje płótno). Szerokość zmieniasz w swoim CSS:
 * farba sama kończy się tam, gdzie zaczyna się panel. Długa treść przewija się wewnątrz panelu.
 * Gdy sekcja jest węższa niż 720 px, a panel ma zwykłą szerokość, papier zakrywa ją prawie całą.
 * Bez WebGL2 scena zostaje zwykłym obrazem, a panel dostaje jednolite tło. Przy „ogranicz ruch” stany zmieniają się od razu.
 *
 * Mechanizm: obraz przeliczany jest na gęstość farby, C = -ln(kolor / papier). Farbę kładą cztery glazury, każda ma własny,
 * poszarpany szumem brzeg, który cofa się w innym momencie, a na brzegu zbiera się pigment. Cieńsza farba przepuszcza papier.
 *
 * Zależności: brak. Jeden plik, jeden kontekst WebGL.
 */
function watercolorPanel(root, options) {
  const o = Object.assign(
    {
      source: null, // obraz sceny: adres, <img>, <canvas>, <video>, ImageBitmap albo funkcja (ctx, w, h, czas)
      paper: "#f6f5f0", // kolor papieru (w kodzie oryginału #f3ecdf, na ekranie wychodzi jaśniejszy)
      openTime: 1, // sekundy otwierania
      closeTime: 0.65, // sekundy zamykania
      stops: [0.55, 0.34, 0.15, 0.02], // gdzie kończą się cztery glazury, w wysokościach sekcji od panelu
      delays: [0.09, 0.06, 0.03, 0], // opóźnienia glazur (część otwierania)
      tide: 0.43, // ciemny brzeg plamy
      blooms: 0.55, // jasne rozlewiska przy brzegach
      grain: 0.11, // ziarno papieru w farbie
      sharpen: 1, // rozwodnione obwódki na styku kolorów, 0 wyłącza
      pace: 0.15, // tempo czasu sceny przy otwartym panelu
      shift: 0.5, // o ile szerokości panelu przesuwa się scena w lewo
      maxWidth: 1800, // górna granica szerokości obrazu w pikselach
      onChange: null, // funkcja (otwarty) po każdej zmianie
    },
    options || {}
  );
  const panel = root && root.querySelector("[data-wc-panel]");
  if (!panel) { console.warn("akwarela-panel: w sekcji brakuje elementu z atrybutem data-wc-panel."); return null; }
  if (!o.source) console.warn("akwarela-panel: podaj obraz sceny w opcji source, inaczej zobaczysz sam papier.");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- style (zawsze słabsze od stylów strony) ----------
  let st = document.getElementById("wcp-style");
  if (!st) {
    st = document.createElement("style"); st.id = "wcp-style"; st.dataset.uses = "0";
    st.textContent = `:where(.wcp-root){position:relative;overflow:hidden;isolation:isolate}
:where(.wcp-canvas){position:absolute;inset:0;width:100%;height:100%;z-index:-1;display:block;pointer-events:none}
:where([data-wc-panel]){position:absolute;top:0;right:10px;bottom:0;width:min(547px,100% - 20px);box-sizing:border-box;padding:clamp(20px,3.9vw,55px);overflow-y:auto;overscroll-behavior:contain;color:#38322a;z-index:2}
:where([data-wc-panel][data-state="closed"]){pointer-events:none}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;
  root.classList.add("wcp-root");
  const canvas = document.createElement("canvas");
  canvas.className = "wcp-canvas"; canvas.setAttribute("aria-hidden", "true");
  root.insertBefore(canvas, root.firstChild);

  // ---------- obraz sceny na płótnie 2D ----------
  const scene = document.createElement("canvas"), sx = scene.getContext("2d");
  let src = o.source, W = 1, H = 1, dirty = true, dead = false;
  if (typeof src === "string") {
    const im = new Image(); im.decoding = "async"; if (!/^(data|blob):/.test(src)) im.crossOrigin = "anonymous";
    im.onload = () => { dirty = true; wake(); };
    im.onerror = () => console.warn("akwarela-panel: nie udało się wczytać obrazu " + String(o.source).slice(0, 80));
    im.src = src; src = im;
  }
  const isFn = typeof src === "function", isVideo = src instanceof HTMLVideoElement;
  const live = isFn || isVideo;
  if (src instanceof HTMLImageElement && !src.complete) src.addEventListener("load", () => { dirty = true; wake(); }, { once: true });
  function paintScene(time) {
    if (isFn) { sx.setTransform(1, 0, 0, 1, 0, 0); src(sx, scene.width, scene.height, time); return true; }
    if (!src) return false;
    const w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height;
    if (!w || !h) return false;
    const k = Math.max(scene.width / w, scene.height / h);
    sx.drawImage(src, (scene.width - w * k) / 2, (scene.height - h * k) / 2, w * k, h * k);
    return true;
  }

  // ---------- shadery ----------
  const VERT = `#version 300 es
  void main(){ vec2 a = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(a * 2. - 1., 0., 1.); }`;
  const NOISE = `
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y) * 2. - 1.; }
    float fbm(vec2 p, int n){ float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
  `;
  // 1. Brzegi czterech glazur, liczone raz. Współrzędne: odległość od papieru (x) i wysokość (y), w wysokościach sekcji.
  const EDGES = `#version 300 es
  precision highp float; out vec4 o; uniform vec2 uRes;${NOISE}
  float edge(vec2 q, float s, float amp, float seed){
    q += seed * 7.31;
    vec2 w = vec2(noise(q * s * 1.6), noise(q * s * 1.6 + 5.2)) * (1.6 / s) * .16;
    float wander = fbm((q + w) * s, 3) * 1.7;                                      // powolna wędrówka brzegu
    float runs = pow(abs(noise(vec2(q.x * s * 1.1, q.y * s * 2.6) + 3.)), 2.9) * 1.2 * 2.;   // zacieki
    float isl = noise((q + w * 2.) * 4. + seed) * .43;                                  // wyspy
    float patchy = .35 + .65 * smoothstep(-.3, .5, noise(q * 3. + 8.));
    float fray = 0., a = .5; vec2 f = q * 5.; for (int i = 0; i < 6; i++) { fray += a * noise(f); f = f * 1.9 + 3.1; a *= .62; }
    return amp * (wander + runs + isl) + .074 * fray * patchy; }
  void main(){ vec2 q = gl_FragCoord.xy / uRes * vec2(2.4, 1.);
    o = vec4(edge(q, .9, .20, 1.), edge(q, 1.7, .15, 2.), edge(q, 2.8, .11, 3.), edge(q, 3.9, .05, 4.)); }`;
  // 2. Papier i mokre plamy, też raz: ziarno, rozlewiska, dwa kanały płynięcia
  const PAPER = `#version 300 es
  precision highp float; out vec4 o; uniform vec2 uRes;${NOISE}
  void main(){ vec2 q = gl_FragCoord.xy / uRes * vec2(2.4, 1.);
    float tooth = fbm(q * 150., 3) + .55 * noise(q * 420.) + .3 * fbm(q * vec2(40., 52.), 2);
    vec2 w = vec2(fbm(q * 6., 4), fbm(q * 6. + 4., 4)) * .22;
    float bloom = noise((q + w) * 7.) * .62 + noise((q + w * .7) * 15. + 4.) * .3 + .1 * noise(q * 44.);
    o = vec4(tooth, bloom, fbm(q * 1.9 + 2., 6), fbm(q * 2.3 + 11., 6)); }`;
  // 3. Obraz
  const DRAW = `#version 300 es
  precision highp float; out vec4 o;
  uniform sampler2D uScene, uEdge, uPaper; uniform vec2 uRes; uniform vec3 uCol; uniform vec4 uStop, uDelay;
  uniform float uL, uP, uShift, uTime, uTide, uBloom, uGrain, uSharp, uPx;
  const vec3 LUM = vec3(.299, .587, .114);
  vec3 dens(vec2 uv){ return -log(clamp(texture(uScene, uv).rgb / uCol, .035, 1.13)); }                 // gęstość farby
  float steps(float d){ float q = d / .55, f = fract(q); return (floor(q) + smoothstep(.38, .62, f)) * .55; }
  void main(){
    vec2 uv = gl_FragCoord.xy / uRes; float ar = uRes.x / uRes.y;
    vec2 s = vec2(uv.x + uShift, uv.y);
    if (uP <= 0.) { o = vec4(texture(uScene, s).rgb, 1.); return; }
    float u = (uL - uv.x) * ar;                                        // odległość od papieru, w lewo dodatnia
    vec2 nq = vec2(u, uv.y) / vec2(2.4, 1.), pq = vec2(uv.x * ar, uv.y) / vec2(2.4, 1.);
    vec4 pa = texture(uPaper, pq), pn = texture(uPaper, nq * .8 + .07);
    vec2 creep = .010 * vec2(sin(uTime * 1.2 + pn.z * 9.), cos(uTime * .97 + pn.w * 9.));    // mokra farba lekko pełznie
    vec4 n = texture(uEdge, nq + creep);
    vec4 on = smoothstep(uDelay, vec4(.66), vec4(uP));
    float ap = smoothstep(0., .2, uP), near = pow(clamp(1. - u / .6, 0., 1.), 3.);

    // malarsko: im bliżej papieru, tym mocniej; daleko zostaje prawie zwykły obraz
    float far = 1. - smoothstep(.6, 1.05, u);
    float sty = ap * mix(.42, 1., far) * on.x;
    vec2 wob = pn.zw * vec2(1. / ar, 1.) * .012 * sty;                   // kształty lekko spływają z wodą
    vec2 px = uPx / uRes;
    vec3 C = dens(s + wob), M = C, B = C;
    if (sty > .01) { // farba zbiera się w gładkie plamy: z czterech sąsiednich pól bierzemy to najbardziej jednolite
      float r = mix(.75, 1.35, far), best = 1e9; B = vec3(0.);
      for (int q = 0; q < 4; q++) { vec2 sg = vec2(q < 2 ? -1. : 1., (q & 1) == 0 ? -1. : 1.) * px * r; vec3 m = vec3(0.), v = vec3(0.);
        for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { vec3 k = dens(s + wob + (vec2(x, y) + .2) * sg); m += k; v += k * k; }
        m /= 16.; B += m * .25; float w = dot(abs(v / 16. - m * m), vec3(1.)); if (w < best) { best = w; M = m; } } }
    vec3 S = mix(C, M, .74);
    // miejscami, na styku dwóch mokrych kolorów, zostaje rozwodniona obwódka w barwie samej farby
    float place = smoothstep(.02, .34, pn.y + .55 * pn.z), rimW = uSharp * place * smoothstep(.40, 1.30, length(M - B)) * step(dot(B, LUM), dot(M, LUM) + .02);
    S *= 1. - .55 * clamp(rimW, 0., 1.);
    float d = max(dot(S, LUM), 0.) + 1e-3, dn = d + pn.z * .34 + pn.w * .12;       // próg schodka faluje, stąd plamy zamiast pasów
    float q = fract(dn / .55), seam = exp(-pow((q - .5) / .075, 2.)) * smoothstep(.05, .3, d);
    float pd = max(0., d + (steps(dn) - dn) * smoothstep(.02, .35, d));
    S *= mix(1., pd / d, .55); S *= 1. + .16 * seam;
    C = mix(C, S * mix(1., .70, 1. - smoothstep(.35, 1.0, u)), sty);           // przy papierze farba jest rozwodniona: czerwień różowieje, pomarańcz żółknie

    // cztery glazury
    float amt = 0., bl = 0.;
    for (int i = 0; i < 4; i++) {
      float e = u - on[i] * (n[i] + uStop[i]);
      float w = mix(.0045, .30, near) + .10 * (1. - on[i]);
      float cov = smoothstep(-w, w, e);
      float t = exp(-max(e, 0.) / .018) * smoothstep(-w * .5, w * .5, e) * uTide * on[i] * (1. - near);
      t += exp(-max(e, 0.) / .004) * smoothstep(-.002, .001, e) * uTide * .55 * on[i] * (1. - near);  // cienka, ostra kreska pigmentu
      amt += .25 * (cov + t * 1.5);
      bl = max(bl, exp(-abs(e - .05) / .08) * on[i]);
    }
    float soft = pow(clamp(u / .85, 0., 1.), .92);
    amt = mix(amt, soft * (1. + (amt - 1.) * .5), .45 * on.w);
    // rozlewiska: jaśniejszy środek i ciemniejsza obwódka
    float b = smoothstep(.20, .36, pn.y), rim = b * (1. - smoothstep(.36, .46, pn.y));
    amt *= 1. - uBloom * (b - rim * .75) * bl * .75;
    // przy samym papierze farba rozchodzi się w włóknach i znika
    float fade = u - .26 * n.z - .30 * n.w + .05 * pn.y;
    amt *= mix(1., smoothstep(-.02, .30, fade) * smoothstep(-.005, .12, u), ap);
    amt *= 1. + pa.x * uGrain * 1.7 * ap * mix(.35, 1., smoothstep(1.4, .2, u)) + pn.w * .16 * sty;

    vec3 c = uCol * exp(-C * max(amt, 0.));
    c = mix(texture(uScene, s).rgb, c, ap);
    c *= 1. + pa.x * .007 * ap;                                               // faktura samego papieru
    o = vec4(c, 1.); }`;

  let gl = null, P = null, tex = null;
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  function initGL() {
    gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!gl) return false;
    const comp = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const prog = (f) => { const p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
    const float = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
    const texture = (wrap) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); return t; };
    const bake = (f, w, h) => { const t = texture(gl.MIRRORED_REPEAT), p = prog(f), fb = gl.createFramebuffer();
      if (float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.viewport(0, 0, w, h); gl.useProgram(p.p); gl.uniform2f(p.u.uRes, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteProgram(p.p); return t; };
    tex = { edge: bake(EDGES, 1920, 800), paper: bake(PAPER, 2160, 900), scene: texture(gl.MIRRORED_REPEAT) };
    P = prog(DRAW);
    return true;
  }
  let ok = initGL();
  if (!ok) { // zapas: zwykłe płótno 2D i panel z tłem
    canvas.remove(); scene.className = "wcp-canvas"; scene.setAttribute("aria-hidden", "true"); root.insertBefore(scene, root.firstChild);
  }

  // ---------- rozmiar ----------
  const show = ok ? canvas : scene;
  let left = 0.6, panelW = 547;
  function layout() {
    const r = root.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    const k = Math.min(window.devicePixelRatio || 1, 2, o.maxWidth / r.width) || 1;
    const w = Math.round(r.width * k), h = Math.round(r.height * k);
    if (w !== W || h !== H) { W = w; H = h; scene.width = w; scene.height = h; if (ok) { canvas.width = w; canvas.height = h; } }
    left = Math.max(0, panel.offsetLeft / r.width); panelW = panel.offsetWidth / r.width; // offsetLeft nie widzi przesunięcia z animacji
    dirty = true; wake();
  }

  // ---------- stan i ruch ----------
  const bezier = (x1, y1, x2, y2) => (x) => { // zwykła krzywa cubic-bezier, rozwiązana połowieniem
    if (x <= 0) return 0; if (x >= 1) return 1;
    let a = 0, b = 1, t = x; const f = (p1, p2, q) => 3 * (1 - q) * (1 - q) * q * p1 + 3 * (1 - q) * q * q * p2 + q * q * q;
    for (let i = 0; i < 22; i++) { t = (a + b) / 2; if (f(x1, x2, t) < x) a = t; else b = t; }
    return f(y1, y2, t); };
  const slide = bezier(0.3, 0, 0.08, 1), reveal = "cubic-bezier(.23,1,.32,1)";
  let opened = false, k = 0, leaving = 0, from = 0, t0 = 0, moving = false;
  let clock = 0, pace = 1, last = 0, raf = 0, visible = true;
  const fades = () => [...root.querySelectorAll("[data-wc-fade]")];
  const saved = new Map();
  const keep = (el) => { if (!saved.has(el)) saved.set(el, el.getAttribute("style")); };
  function dress(now) { // wygląd treści panelu i elementów, które gasną
    const quick = reduce || now;
    keep(panel); panel.dataset.state = opened ? "open" : "closed"; panel.inert = !opened;
    if (!ok) { panel.style.background = o.paper; }
    panel.style.transition = quick ? "none" : opened ? `opacity .6s ${reveal} .35s, transform .6s ${reveal} .35s` : "opacity .2s ease-out, transform .2s ease-out";
    panel.style.opacity = opened ? 1 : 0; panel.style.transform = opened ? "none" : "translateX(14px)";
    for (const el of fades()) { keep(el); el.inert = opened;
      el.style.transition = quick ? "none" : opened ? "opacity .4s ease-out" : "opacity .5s ease-out .35s"; el.style.opacity = opened ? 0 : ""; }
    root.querySelectorAll("[data-wc-open]").forEach((b) => b.setAttribute("aria-expanded", String(opened)));
  }
  let backTo = null;
  function set(next, byUser) {
    if (next === opened || dead) return;
    const L = edgeAt(); opened = next; // przerwany ruch rusza dalej z miejsca, w którym jest papier
    if (opened) from = k = Math.max(0, Math.min(1, (1 - L) / Math.max(0.01, 1 - left)));
    if (opened) { panel.scrollTop = 0; leaving = 0; backTo = document.activeElement; }
    t0 = performance.now(); moving = true;
    if (reduce) { k = opened ? 1 : 0; leaving = 0; moving = false; pace = opened ? o.pace : 1; }
    dress(); dirty = true; wake();
    const x = panel.querySelector("[data-wc-close]");
    if (opened && byUser && x) setTimeout(() => opened && x.focus({ preventScroll: true }), 40);
    else if (!opened && byUser && backTo && backTo.focus && root.contains(backTo)) setTimeout(() => backTo.focus({ preventScroll: true }), 40);
    if (o.onChange) o.onChange(opened);
  }

  const farEdge = () => 1 + (0.95 * H) / W; // przy zamykaniu papier wyjeżdża tak daleko, żeby zabrać wszystkie glazury
  function edgeAt() { const L = 1 + (left - 1) * k; return opened ? L : L + (farEdge() - L) * leaving; }
  function draw() {
    if (!ok || gl.isContextLost()) return;
    const L = edgeAt();
    const p = opened ? k : k * (1 - Math.max(0, leaving - 0.86) / 0.14);
    const sh = panelW * o.shift * (opened ? k : k * (1 - leaving));
    gl.viewport(0, 0, W, H); gl.useProgram(P.p);
    const bind = (i, name, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P.u[name], i); };
    bind(0, "uScene", tex.scene); bind(1, "uEdge", tex.edge); bind(2, "uPaper", tex.paper);
    gl.uniform2f(P.u.uRes, W, H); gl.uniform3fv(P.u.uCol, hex(o.paper)); gl.uniform4fv(P.u.uStop, o.stops); gl.uniform4fv(P.u.uDelay, o.delays);
    gl.uniform1f(P.u.uL, L); gl.uniform1f(P.u.uP, p); gl.uniform1f(P.u.uShift, sh); gl.uniform1f(P.u.uTime, reduce ? 0 : last / 1000);
    gl.uniform1f(P.u.uTide, o.tide); gl.uniform1f(P.u.uBloom, o.blooms); gl.uniform1f(P.u.uGrain, o.grain); gl.uniform1f(P.u.uSharp, o.sharpen);
    gl.uniform1f(P.u.uPx, H / 900);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function upload() {
    if (!ok || gl.isContextLost()) return;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.scene); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene); }
    catch (e) { console.warn("akwarela-panel: przeglądarka nie pozwala użyć tego obrazu w WebGL (inna domena albo plik z dysku). Podaj płótno, ImageBitmap albo data URI."); ok = false; canvas.replaceWith(scene); scene.className = "wcp-canvas"; dress(true); }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
  function frame(now) {
    raf = 0; if (dead) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    if (moving) {
      const t = (now - t0) / 1000 / (opened ? o.openTime : o.closeTime), e = slide(Math.min(1, t));
      if (opened) k = from + (1 - from) * e; else leaving = e;
      if (t >= 1) { moving = false; if (!opened) { k = 0; leaving = 0; } }
    }
    pace += ((opened ? o.pace : 1) - pace) * (1 - Math.exp(-6 * dt));
    if (!reduce) clock += dt * pace;
    if (live || dirty) { if (paintScene(clock)) { upload(); dirty = false; } }
    draw();
    if (visible && !document.hidden && !reduce && (live || moving || opened)) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && !dead && visible) raf = requestAnimationFrame(frame); }

  // ---------- zdarzenia ----------
  const onClick = (e) => { if (e.target.closest("[data-wc-close]")) set(false, true); else if (e.target.closest("[data-wc-open]")) set(!opened, true); };
  const onKey = (e) => { if (e.key === "Escape" && opened) set(false, true); };
  const onVis = () => { last = 0; wake(); };
  const onLost = (e) => { e.preventDefault(); };
  const onBack = () => { ok = initGL(); dirty = true; wake(); };
  root.addEventListener("click", onClick); document.addEventListener("keydown", onKey); document.addEventListener("visibilitychange", onVis);
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  const ro = new ResizeObserver(layout); ro.observe(root); ro.observe(panel);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; last = 0; if (visible) wake(); }); io.observe(root);
  dress(true); layout();

  return {
    open: () => set(true),
    close: () => set(false),
    toggle: () => set(!opened),
    get isOpen() { return opened; },
    setSource(next) { src = next; dirty = true; wake(); }, // inny obraz tego samego rodzaju (img, canvas, ImageBitmap)
    refresh() { dirty = true; wake(); }, // po zmianie treści płótna podanego jako source
    destroy() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      root.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      if (gl) { const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); }
      canvas.remove(); scene.remove(); root.classList.remove("wcp-root");
      for (const [el, s] of saved) { el.inert = false; if (s === null) el.removeAttribute("style"); else el.setAttribute("style", s); }
      delete panel.dataset.state;
      st.dataset.uses = +st.dataset.uses - 1; if (+st.dataset.uses <= 0) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { watercolorPanel };
