/**
 * Odsłona cieczą
 * Dwa zdjęcia tej samej osoby lub rzeczy w tym samym kadrze: kursor rozlewa ciecz, a w jej plamie widać drugie zdjęcie.
 *
 * Użycie:
 *   <section id="hero" style="position:relative;height:100vh;background:#faf8f4">
 *     <img data-base src="data:image/webp;base64,..." alt="Portret">
 *     <img data-over src="data:image/webp;base64,..." alt="">
 *   </section>
 *   <script src="odslona-ciecza.js"></script>
 *   <script>fluidReveal(document.getElementById("hero"), { trigger: "#przycisk" });</script>
 *
 * Mechanizm: karta graficzna liczy małą symulację cieczy (jedna dziesiąta rozdzielczości), kursor wpycha w nią prędkość,
 * a miejsca, gdzie ciecz płynie dość szybko, stają się maską o ostrym brzegu. W masce widać drugie zdjęcie. Po zatrzymaniu
 * kursora ciecz zwalnia i plama znika po około sekundzie. Ruch w lewo daje pełną plamę, szybki ruch w prawo wycina w jej środku
 * dziurę: to celowa cecha wzoru maski. Bez ruchu gościa plamę prowadzi niewidzialny kursor.
 *
 * Obrazy:
 * - data-base (wymagany) i data-over (wymagany): TEN SAM rozmiar i kadr, przezroczyste tło (WebP albo PNG), postać dochodzi do dolnej
 *   krawędzi zdjęcia. Wysokość zdjęcia to wysokość sekcji, reszta szerokości zostaje tłem. Zdjęcia bez przezroczystości też działają
 *   (daj wtedy fit: "cover").
 * - data-wire (opcja): rysunek z cienkich linii w tym samym kadrze, po którym z góry na dół jeździ ledwie widoczny pas.
 * - data-depth i data-depth-over (opcja): mapy głębi w tym samym kadrze (jasne = bliżej). Z nimi postać obraca się za myszą jak bryła,
 *   bez nich jak płaska kartka.
 * - Obrazy z innej domeny potrzebują atrybutu crossorigin="anonymous" i zgody serwera (CORS). Strona otwarta z dysku (file://) musi mieć
 *   je jako data URI. Gdy przeglądarka nie pozwoli ich użyć, komponent pisze ostrzeżenie i zostawia zwykłe zdjęcie.
 *
 * Wymagania i zachowanie:
 * - Sekcja musi mieć wysokość. Tło sekcji bierze się z jej CSS, płótno jest przezroczyste i leży pod innymi elementami sekcji
 *   (daj im position:relative albo absolute). Zdjęcia muszą być bezpośrednimi dziećmi sekcji.
 * - Kursor łapany jest nad całą sekcją, także nad napisami i przyciskami. Na dotyku działa palec, przewijanie zostaje normalne.
 * - Plama gaśnie w 0,25 s, gdy sekcja zjedzie z ekranu prawie do połowy.
 * - W wąskim, pionowym oknie (poniżej 768 px szerokości) postać jest o jedną piątą mniejsza i stoi na dolnej krawędzi.
 * - Bez WebGL2 zostaje zwykłe zdjęcie, a najazd na sekcję (albo reveal()) odsłania drugie z góry na dół. Przy „ogranicz ruch” scena stoi,
 *   a reveal() podmienia zdjęcie od razu.
 *
 * Zwraca: { reveal(true|false), set(opcje), redraw(), destroy() }.
 * Zależności: brak. Jeden plik.
 */
function fluidReveal(el, options) {
  const o = Object.assign(
    {
      src: null, // zdjęcie spodnie: adres, <img>, płótno albo ImageBitmap (zamiast img[data-base])
      srcOver: null, // zdjęcie wierzchnie w tym samym kadrze (zamiast img[data-over])
      srcWire: null, // rysunek linii (zamiast img[data-wire])
      srcDepth: null, // mapa głębi zdjęcia spodniego (zamiast img[data-depth])
      srcDepthOver: null, // mapa głębi zdjęcia wierzchniego (zamiast img[data-depth-over])
      fit: "height", // "height": zdjęcie na wysokość sekcji, "cover": zdjęcie wypełnia całą sekcję
      scale: 1, // dodatkowa skala zdjęć (kotwica: środek dołu)

      threshold: 0.1, // od jakiej siły prądu widać drugie zdjęcie (mniej = większa plama)
      brush: 0.0818, // promień kursora jako ułamek szerokości sekcji (118 px przy 1440 px)
      brushMin: 62, // najmniejszy promień kursora w px (telefon)
      force: 50, // jak mocno kursor popycha ciecz
      dissipation: 0.96, // ile prędkości zostaje po 1/60 s; 0.98 = plama żyje dwa razy dłużej
      iterations: 4, // dokładność ciśnienia
      resolution: 0.1, // rozdzielczość symulacji względem sekcji
      symmetric: false, // true: plama taka sama w każdym kierunku, bez dziury przy szybkim ruchu w prawo

      shade: 0.45, // jak mocno ciemnieje zdjęcie spodnie pod drugim (cień od nakrycia)
      tilt: 0.075, // obrót za myszą w radianach
      tiltOver: 0.05, // obrót zdjęcia wierzchniego
      depth: 0.25, // głębokość bryły z mapy głębi (wysokość sekcji to ok. 0.8)
      ease: 0.025, // dochodzenie obrotu do myszy na 1/100 s

      contours: true, // warstwice w tle
      contourColor: "#e3dfd5", // kolor linii
      contourWidth: 1.7, // grubość linii w px
      contourSpeed: 0.1, // tempo płynięcia linii
      contourScale: 1, // gęstość linii
      stainColors: ["#f3f0e8", "#e7e3d9"], // dwa odcienie plamy na samym tle

      wireOpacity: 1, // krycie rysunku linii w najjaśniejszym miejscu pasa
      wirePeriod: 0.92, // wysokość pasa jako ułamek zdjęcia
      wireSpeed: 1, // ile pasów na sekundę

      auto: true, // niewidzialny kursor, gdy nikt nie rusza myszą
      autoStart: 2500, // ms od wczytania do pierwszego przejazdu
      autoIdle: 2000, // ms od ostatniego ruchu gościa do przejazdu
      autoDuration: 2500, // czas jednego przejazdu

      trigger: null, // element albo selektor: najazd, fokus i dotknięcie dają pełną odsłonę
      revealIn: 1500, // czas pełnej odsłony
      revealOut: 1000, // czas powrotu
      fadeOnScroll: true, // plama gaśnie, gdy sekcja zjeżdża z ekranu
    },
    options || {}
  );

  if (!el) { console.warn("fluidReveal: nie ma elementu, na którym ma działać odsłona."); return null; }
  const pick = (name) => el.querySelector(`:scope > img[data-${name}]`);
  const media = { base: o.src || pick("base"), over: o.srcOver || pick("over"), wire: o.srcWire || pick("wire"), depth: o.srcDepth || pick("depth"), depthOver: o.srcDepthOver || pick("depth-over") };
  if (!media.base || !media.over) {
    console.warn("fluidReveal: potrzebne są dwa zdjęcia, img[data-base] i img[data-over], jako bezpośrednie dzieci sekcji (albo opcje src i srcOver).");
    return null;
  }

  // ---------- styl (zawsze przegrywa ze stylami strony) ----------
  let style = document.getElementById("frv-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "frv-style";
    style.textContent = `:where(.frv-root){position:relative;overflow:hidden}
:where(.frv-root>img[data-base],.frv-root>img[data-over]){position:absolute;left:50%;bottom:0;height:100%;width:auto;max-width:none;transform:translateX(-50%);pointer-events:none}
:where(.frv-root>img[data-over]){clip-path:inset(0 0 100% 0);transition:clip-path .9s cubic-bezier(.87,0,.13,1)}
:where(.frv-root.frv-flat.frv-on>img[data-over],.frv-root.frv-flat:hover>img[data-over]){clip-path:inset(0)}
:where(.frv-root>img[data-wire],.frv-root>img[data-depth],.frv-root>img[data-depth-over]){display:none}
:where(.frv-root.frv-live>img){opacity:0}
:where(.frv-canvas){position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  el.classList.add("frv-root");

  const reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let reduce = reduceQuery.matches;
  let dead = false, flat = false, ready = false;

  const canvas = document.createElement("canvas");
  canvas.className = "frv-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });

  // ---------- shadery ----------
  const QUAD = `#version 300 es
  layout(location=0) in vec2 aP; out vec2 vUv;
  void main(){ vUv = aP; gl_Position = vec4(aP * 2. - 1., 0., 1.); }`;
  const HEAD = `#version 300 es
  precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 outColor;`;

  // 1. Prędkość płynie z prądem (z poprawką błędu tam i z powrotem) i dostaje pchnięcie kursora
  const FLOW = `${HEAD}
  uniform sampler2D uV; uniform vec2 uCell, uRatio, uCenter, uForce, uBrush; uniform float uKeep;
  void main(){
    vec2 edge = abs(vUv * 2. - 1.);
    if (edge.x > 1. - 2. * uCell.x || edge.y > 1. - 2. * uCell.y) { outColor = vec4(0.); return; }
    vec2 back = vUv - texture(uV, vUv).xy * uRatio;
    vec2 there = back + texture(uV, back).xy * uRatio;
    vec2 fixedUv = vUv - (there - vUv) * .5;
    vec2 v = texture(uV, fixedUv - texture(uV, fixedUv).xy * uRatio).xy * uKeep;
    float push = 1. - min(length((vUv * 2. - 1. - uCenter) / uBrush), 1.);
    outColor = vec4(v + uForce * push * push, 0., 1.);
  }`;
  // 2. Gdzie ciecz się zbiega, a gdzie rozbiega
  const DIVERGENCE = `${HEAD}
  uniform sampler2D uV; uniform vec2 uCell; uniform float uDt;
  void main(){
    vec2 x = vec2(uCell.x, 0.), y = vec2(0., uCell.y);
    outColor = vec4((texture(uV, vUv + x).x - texture(uV, vUv - x).x + texture(uV, vUv + y).y - texture(uV, vUv - y).y) * .5 / uDt);
  }`;
  // 3. Ciśnienie (kilka powtórzeń)
  const PRESSURE = `${HEAD}
  uniform sampler2D uP, uD; uniform vec2 uCell;
  void main(){
    vec2 x = vec2(uCell.x * 2., 0.), y = vec2(0., uCell.y * 2.);
    outColor = vec4((texture(uP, vUv + x).r + texture(uP, vUv - x).r + texture(uP, vUv + y).r + texture(uP, vUv - y).r) / 5. - texture(uD, vUv).r);
  }`;
  // 4. Prędkość bez ciśnienia: zostają wiry
  const PROJECT = `${HEAD}
  uniform sampler2D uP, uV; uniform vec2 uCell; uniform float uDt;
  void main(){
    vec2 x = vec2(uCell.x, 0.), y = vec2(0., uCell.y);
    vec2 g = vec2(texture(uP, vUv + x).r - texture(uP, vUv - x).r, texture(uP, vUv + y).r - texture(uP, vUv - y).r) * .5;
    outColor = vec4(texture(uV, vUv).xy - g * uDt, 0., 1.);
  }`;

  // Maska wspólna dla tła i obu zdjęć: ostry brzeg tam, gdzie prąd jest dość silny, plus granica pełnej odsłony
  const MASK = `
  uniform sampler2D uV; uniform float uThreshold, uGate, uReveal, uSym;
  float cover(vec2 uv){
    vec2 v = texture(uV, .025 + uv * .95).xy;
    float m = clamp(length(v) * mix(.5 - .5 * v.x, .5, uSym), 0., 1.);
    float a = clamp((m - uThreshold) / max(fwidth(m), 1e-5) + .5, 0., 1.) * uGate;
    if (uReveal > 0.) {
      float line = uv.y + sin(uv.x * 3.14159265) * sin(uReveal * 3.14159265) * .2;
      a = max(a, clamp((uReveal - 1. + line) / max(fwidth(line), 1e-5) + .5, 0., 1.));
    }
    return a;
  }`;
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
  // 5. Tło: warstwice, a w plamie dwa odcienie zamiast linii
  const GROUND = `${HEAD}${MASK}${NOISE}
  uniform vec2 uMouse; uniform float uAspect, uTime, uPace, uScale, uLine, uLines; uniform vec3 uLineColor, uStainA, uStainB;
  void main(){
    vec2 p = vec2(vUv.x * uAspect, vUv.y);
    vec2 m = (uMouse * .5 + .5) * vec2(uAspect, 1.);
    float push = clamp((1. - distance(m, p) * 3.) * uPace, -.75, 1.) * .15;
    float bend = (.5 + .5 * noise3(vec3(p, uTime * .1))) * .5;
    float level = (.5 + .5 * noise3(vec3((p + push + bend) * uScale, uTime))) * 6.; // sześć pól, na granicach linie
    float away = abs(fract(level + .5) - .5) / max(fwidth(level), 1e-4);
    float line = (1. - smoothstep(uLine - .5, uLine + .5, away)) * uLines;
    float field = mod(floor(level), 2.) * uLines;
    float a = cover(vUv);
    vec3 stain = mix(mix(uStainA, uStainB, field), uStainA, line);
    outColor = mix(vec4(uLineColor, 1.) * line, vec4(stain, 1.), a);
  }`;

  // 6. Zdjęcia: siatka punktów wypchnięta mapą głębi, obrócona i oglądana kamerą 15 stopni
  const PLANE = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 aP; out vec2 vUv;
  uniform sampler2D uDepthMap; uniform vec2 uPlane, uTurn, uShift, uView; uniform float uDist, uDepth, uBleed;
  void main(){
    vec2 q = mix(vec2(-uBleed), vec2(1. + uBleed), aP);
    vUv = q;
    float z = uDepth * texture(uDepthMap, clamp(q, 0., 1.)).r;
    vec3 p = vec3((q - .5) * uPlane, z);
    p.xy = (p.xy + uShift) * (uDist - z) / uDist - uShift; // w spoczynku zdjęcie wygląda dokładnie jak oryginał
    float cx = cos(uTurn.x), sx = sin(uTurn.x), cy = cos(uTurn.y), sy = sin(uTurn.y);
    p = vec3(p.x * cx + p.z * sx, p.y, p.z * cx - p.x * sx);
    p = vec3(p.x, p.y * cy - p.z * sy, p.y * sy + p.z * cy);
    p.xy += uShift;
    gl_Position = vec4(p.xy * uView, 0., uDist - p.z);
  }`;
  const PICTURE = `${HEAD}${MASK}
  uniform sampler2D uPic; uniform vec2 uSize; uniform float uKind, uShade, uTime, uPeriod, uAlpha;
  void main(){
    vec4 c = texture(uPic, clamp(vUv, 0., 1.));
    float a = cover(gl_FragCoord.xy / uSize);
    if (uKind < .5) c.rgb *= 1. - uShade * a;             // zdjęcie spodnie, przyciemnione pod plamą
    else if (uKind < 1.5) c *= a;                         // zdjęcie wierzchnie, tylko w plamie
    else c *= pow(fract((1. - vUv.y) / uPeriod - uTime), 4.) * uAlpha; // rysunek linii, jasny pas jedzie w dół
    outColor = c;
  }`;

  // ---------- zasoby karty graficznej (budowane od nowa po utracie kontekstu) ----------
  let R = null, W = 0, H = 0, dpr = 1, gw = 0, gh = 0;
  const pictures = {}; // gotowe obrazy: { img, w, h }
  const GRID = 128;

  function build() {
    if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return false;
    const compile = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("fluidReveal: " + gl.getShaderInfoLog(s));
      return s;
    };
    const program = (vert, frag) => {
      const pr = gl.createProgram();
      gl.attachShader(pr, compile(gl.VERTEX_SHADER, vert)); gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(pr);
      const u = {}, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS) || 0;
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(pr, i).name; u[name] = gl.getUniformLocation(pr, name); }
      return { pr, u };
    };
    R = { flow: program(QUAD, FLOW), divergence: program(QUAD, DIVERGENCE), pressure: program(QUAD, PRESSURE), project: program(QUAD, PROJECT), ground: program(QUAD, GROUND), picture: program(PLANE, PICTURE), tex: {} };
    // jeden prostokąt na cały ekran i jedna gęsta siatka dla zdjęć
    R.quad = gl.createVertexArray(); gl.bindVertexArray(R.quad);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const pts = new Float32Array((GRID + 1) * (GRID + 1) * 2), idx = new Uint16Array(GRID * GRID * 6);
    for (let y = 0, k = 0; y <= GRID; y++) for (let x = 0; x <= GRID; x++) { pts[k++] = x / GRID; pts[k++] = y / GRID; }
    for (let y = 0, k = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) { const a = y * (GRID + 1) + x, b = a + GRID + 1; idx.set([a, a + 1, b, b, a + 1, b + 1], k); k += 6; }
    R.mesh = gl.createVertexArray(); gl.bindVertexArray(R.mesh);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    R.zero = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, R.zero);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    for (const name in pictures) upload(name);
    gw = 0;
    return true;
  }

  function upload(name) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pictures[name].img);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    if (aniso) gl.texParameteri(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    R.tex[name] = t;
  }

  function target(w, h) {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo };
  }
  const pair = (w, h) => ({ read: target(w, h), write: target(w, h), swap() { const t = this.read; this.read = this.write; this.write = t; } });
  const freeSim = () => { if (R && R.v) for (const t of [R.v.read, R.v.write, R.p.read, R.p.write, R.d]) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); } };

  function layout() {
    if (dead || !ready || flat) return;
    W = el.clientWidth; H = el.clientHeight;
    if (W < 2 || H < 2) return;
    dpr = Math.min(window.devicePixelRatio || 1, W < 768 ? 2 : 1.75);
    const cw = Math.round(W * dpr), ch = Math.round(H * dpr);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    const nw = Math.max(24, Math.round(W * o.resolution)), nh = Math.max(24, Math.round(H * o.resolution));
    if (nw !== gw || nh !== gh) { freeSim(); gw = nw; gh = nh; R.v = pair(gw, gh); R.p = pair(gw, gh); R.d = target(gw, gh); }
    if (reduce) draw(); else wake();
  }

  // ---------- kursor ----------
  // współrzędne jak w WebGL: środek 0, prawy górny róg (1, 1)
  const mouse = [0, 0], fluid = [0, 0], fluidOld = [0, 0], eased = [0, 0];
  let born = performance.now(), lastMove = -1e9, seen = false, pace = 0, paceRaw = 0, guest = false, energy = 0;
  const onMove = (e) => {
    if (e.isPrimary === false) return;
    const r = el.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) return;
    const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2;
    paceRaw += Math.hypot(x - mouse[0], y - mouse[1]);
    mouse[0] = x; mouse[1] = y;
    lastMove = performance.now();
    if (!guest) { guest = true; fluidOld[0] = x; fluidOld[1] = y; } // wejście w sekcję nie robi rozbryzgu przez pół ekranu
    seen = true;
    wake();
  };
  const onLeave = () => { guest = false; };

  // niewidzialny kursor: trzy łuki z góry na dół, przerwa, powrót
  const inOut1 = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  let autoFrom = 0;
  function ghost(now) {
    const d = o.autoDuration, loop = d * 2 + 1500 + 3000, t = (now - autoFrom) % loop;
    const q = t < d ? t / d : t < d + 1500 ? 1 : t < d * 2 + 1500 ? 1 - (t - d - 1500) / d : 0;
    return [-Math.cos(inOut1(q) * Math.PI * 4) * 0.75, Math.cos(q * Math.PI) * 0.5];
  }

  let wasAuto = false;
  function cursor(now) {
    const idle = o.auto && now - (seen ? lastMove + o.autoIdle : born + o.autoStart) > 0;
    if (idle) {
      if (!wasAuto) { autoFrom = now; const s = ghost(now); fluidOld[0] = s[0]; fluidOld[1] = s[1]; guest = false; }
      const g = ghost(now); fluid[0] = g[0]; fluid[1] = g[1];
    } else {
      if (wasAuto) { fluidOld[0] = mouse[0]; fluidOld[1] = mouse[1]; }
      fluid[0] = mouse[0]; fluid[1] = mouse[1];
    }
    wasAuto = idle;
  }

  // ---------- rysowanie ----------
  function use(prog, fbo, w, h) {
    gl.useProgram(prog.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, w, h);
    let unit = 0;
    return (name, t) => { if (!prog.u[name]) return; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(prog.u[name], unit++); };
  }
  const DT = 0.014;
  function simulate() {
    const cell = [1 / 110, W / H / 110];
    const brush = Math.max(o.brush, o.brushMin / W) * 2, br = [brush, (brush * W) / H];
    const f = [((fluid[0] - fluidOld[0]) / 2) * o.force, ((fluid[1] - fluidOld[1]) / 2) * o.force];
    fluidOld[0] = fluid[0]; fluidOld[1] = fluid[1];
    energy = Math.max(energy * o.dissipation, Math.hypot(f[0], f[1]) * 3);
    const fit = (c, i) => { const m = Math.max(0, 1 - br[i] - cell[i] * 2); return Math.min(m, Math.max(-m, c)); };
    const big = Math.max(gw, gh);
    gl.disable(gl.BLEND); gl.bindVertexArray(R.quad);
    const quad = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    let t = use(R.flow, R.v.write.fbo, gw, gh), u = R.flow.u;
    t("uV", R.v.read.tex); gl.uniform2fv(u.uCell, cell); gl.uniform2f(u.uRatio, (DT * big) / gw, (DT * big) / gh);
    gl.uniform2f(u.uCenter, fit(fluid[0], 0), fit(fluid[1], 1)); gl.uniform2fv(u.uForce, f); gl.uniform2fv(u.uBrush, br); gl.uniform1f(u.uKeep, o.dissipation);
    quad(); R.v.swap();
    t = use(R.divergence, R.d.fbo, gw, gh); u = R.divergence.u; t("uV", R.v.read.tex); gl.uniform2fv(u.uCell, cell); gl.uniform1f(u.uDt, DT); quad();
    for (let i = 0; i < o.iterations; i++) {
      t = use(R.pressure, R.p.write.fbo, gw, gh); u = R.pressure.u; t("uP", R.p.read.tex); t("uD", R.d.tex); gl.uniform2fv(u.uCell, cell); quad(); R.p.swap();
    }
    t = use(R.project, R.v.write.fbo, gw, gh); u = R.project.u; t("uP", R.p.read.tex); t("uV", R.v.read.tex); gl.uniform2fv(u.uCell, cell); gl.uniform1f(u.uDt, DT); quad(); R.v.swap();
  }

  const rgb = (h) => { let s = h.replace("#", ""); if (s.length === 3) s = s.replace(/./g, "$&$&"); const n = parseInt(s, 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  let time = 0, gate = 1, shown = 0; // shown: stan pełnej odsłony 0 do 1
  function draw() {
    const cw = canvas.width, ch = canvas.height;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const mask = (t, u) => { t("uV", R.v.read.tex); gl.uniform1f(u.uThreshold, o.threshold); gl.uniform1f(u.uGate, gate); gl.uniform1f(u.uReveal, shown); gl.uniform1f(u.uSym, o.symmetric ? 1 : 0); };
    let t = use(R.ground, null, cw, ch), u = R.ground.u;
    gl.bindVertexArray(R.quad); mask(t, u);
    gl.uniform2fv(u.uMouse, eased); gl.uniform1f(u.uAspect, W / H); gl.uniform1f(u.uTime, 0.4 + time * o.contourSpeed); gl.uniform1f(u.uPace, pace); gl.uniform1f(u.uScale, o.contourScale);
    gl.uniform1f(u.uLine, (o.contourWidth * dpr) / 2); gl.uniform1f(u.uLines, o.contours ? 1 : 0);
    gl.uniform3fv(u.uLineColor, rgb(o.contourColor)); gl.uniform3fv(u.uStainA, rgb(o.stainColors[0])); gl.uniform3fv(u.uStainB, rgb(o.stainColors[1]));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // kamera 15 stopni w odległości 3: cała wysokość sekcji to 0,79 jednostki w płaszczyźnie zdjęcia
    const dist = 3, tan = Math.tan((7.5 * Math.PI) / 180), full = 2 * dist * tan, asp = pictures.base.w / pictures.base.h;
    const k = (o.fit === "cover" ? Math.max(1, W / H / asp) : W < 768 && H > W ? 0.8 : 1) * o.scale;
    const plane = [full * k * asp, full * k], lift = o.fit === "cover" ? 0 : (-full * (1 - k)) / 2;
    const view = [H / W / tan, 1 / tan], still = reduce ? 0 : 1 - shown;
    t = use(R.picture, null, cw, ch); u = R.picture.u; gl.bindVertexArray(R.mesh);
    gl.uniform2f(u.uSize, cw, ch); gl.uniform2fv(u.uPlane, plane); gl.uniform2fv(u.uView, view); gl.uniform1f(u.uDist, dist); gl.uniform2f(u.uShift, 0, lift);
    gl.uniform1f(u.uBleed, 0.04); gl.uniform1f(u.uShade, o.shade); gl.uniform1f(u.uTime, time * o.wireSpeed); gl.uniform1f(u.uPeriod, o.wirePeriod); gl.uniform1f(u.uAlpha, o.wireOpacity);
    const layer = (name, kind, depth, turn) => {
      if (!R.tex[name]) return;
      const bind = use(R.picture, null, cw, ch); mask(bind, u);
      bind("uPic", R.tex[name]); bind("uDepthMap", depth ? R.tex[depth] : R.zero);
      gl.uniform1f(u.uKind, kind); gl.uniform1f(u.uDepth, depth ? o.depth : 0); gl.uniform2f(u.uTurn, eased[0] * turn * still, -eased[1] * turn * still);
      gl.drawElements(gl.TRIANGLES, GRID * GRID * 6, gl.UNSIGNED_SHORT, 0);
    };
    const depthOver = R.tex.depthOver ? "depthOver" : null;
    layer("base", 0, R.tex.depth ? "depth" : null, o.tilt);
    if (!reduce) layer("wire", 2, depthOver, o.tiltOver);
    layer("over", 1, depthOver, o.tiltOver);
    gl.bindVertexArray(null);
  }

  // ---------- pełna odsłona ----------
  const expo = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2);
  let tween = null, wanted = false;
  function reveal(on) {
    wanted = on !== false;
    el.classList.toggle("frv-on", wanted);
    if (flat || !ready) return;
    if (reduce) { shown = wanted ? 1 : 0; draw(); return; }
    tween = { from: shown, to: wanted ? 1 : 0, at: performance.now(), ms: wanted ? o.revealIn : o.revealOut };
    wake();
  }

  // ---------- pętla ----------
  let raf = 0, visible = true, last = 0, acc = 0;
  const STEP = 1000 / 60;
  function frame(now) {
    raf = 0;
    if (dead || !R || !gw) return;
    const real = last ? now - last : STEP, dt = Math.min(real, 100); last = now;
    time += dt / 1000;
    const follow = (k) => 1 - Math.exp((-k * dt) / 10);
    for (const i of [0, 1]) eased[i] += (mouse[i] - eased[i]) * follow(o.ease);
    pace += (Math.min(paceRaw * 4 * (STEP / dt), 4) - pace) * follow(0.01); paceRaw = 0;
    if (tween) { const q = (now - tween.at) / tween.ms; shown = tween.from + (tween.to - tween.from) * expo(q); if (q >= 1) tween = null; }
    let open = 1;
    if (o.fadeOnScroll) { const r = el.getBoundingClientRect(); open = r.top < -r.height / 2.25 ? 0 : 1; }
    gate += Math.max(-dt / 250, Math.min(dt / 250, open - gate));
    cursor(now);
    acc = Math.min(acc + real, STEP * 4);
    if (acc >= STEP * 0.9) {
      // kilka kroków naraz, gdy klatka się spóźni: droga kursora rozłożona równo, siła ta sama
      const n = Math.max(1, Math.round(acc / STEP)), to = [fluid[0], fluid[1]], from = [fluidOld[0], fluidOld[1]];
      for (let i = 1; i <= n; i++) { fluid[0] = from[0] + ((to[0] - from[0]) * i) / n; fluid[1] = from[1] + ((to[1] - from[1]) * i) / n; simulate(); }
      acc -= n * STEP;
    }
    draw();
    const moving = tween || energy > 0.02 || now - lastMove < 3000 || o.auto || (o.contours && o.contourSpeed) || (R.tex.wire && o.wireOpacity);
    if (visible && !document.hidden && moving) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible && ready && !flat && !reduce && !dead && !document.hidden) raf = requestAnimationFrame(frame); }

  // ---------- obrazy i start ----------
  const toImage = async (src) => {
    let img = src;
    if (typeof src === "string") { img = new Image(); if (/^https?:/.test(src)) img.crossOrigin = "anonymous"; img.src = src; }
    if (img instanceof HTMLImageElement) { if (img.loading === "lazy") img.loading = "eager"; await img.decode(); return { img, w: img.naturalWidth, h: img.naturalHeight }; }
    return { img, w: img.width, h: img.height };
  };
  function fallback(why) {
    flat = true; el.classList.add("frv-flat"); el.classList.remove("frv-live"); canvas.remove();
    if (why) console.warn("fluidReveal: " + why);
    for (const [name, attr] of [["base", "base"], ["over", "over"]]) { // obrazy podane w opcjach trafiają do zwykłych <img>
      if (pick(attr) || typeof media[name] !== "string") continue;
      const i = new Image(); i.src = media[name]; i.alt = ""; i.setAttribute("data-" + attr, ""); i.dataset.frvAdded = ""; el.insertBefore(i, el.firstChild);
    }
  }
  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; R = null; };
  const onRestored = () => { if (dead) return; last = 0; if (build()) layout(); };
  const onVisibility = () => { last = 0; wake(); };
  const onReduce = () => { reduce = reduceQuery.matches; if (!ready || flat) return; cancelAnimationFrame(raf); raf = 0; last = 0; if (reduce) { shown = wanted ? 1 : 0; tween = null; } layout(); };
  let ro = null, io = null;

  async function start() {
    if (!gl) { fallback(); return; }
    for (const name of ["base", "over", "wire", "depth", "depthOver"]) {
      if (!media[name]) continue;
      try { pictures[name] = await toImage(media[name]); } catch (e) {
        if (name === "base" || name === "over") { fallback(`nie udało się wczytać zdjęcia (${name}). Zostaje zwykły obraz.`); return; }
        console.warn(`fluidReveal: pomijam obraz dodatkowy (${name}), nie dał się wczytać.`);
      }
    }
    if (dead) return;
    if (pictures.base.w !== pictures.over.w || pictures.base.h !== pictures.over.h) console.warn("fluidReveal: oba zdjęcia powinny mieć ten sam rozmiar i kadr, inaczej druga wersja nie trafi w pierwszą.");
    try { if (!build()) { fallback("karta graficzna nie liczy cieczy (brak EXT_color_buffer_float)."); return; } } catch (e) {
      fallback(/insecure|tainted|cross-origin|SecurityError/i.test(e.name + e.message) ? "przeglądarka nie pozwala użyć tych zdjęć w WebGL. Wstaw je jako data URI albo włącz CORS." : String(e.message)); return;
    }
    el.insertBefore(canvas, el.firstChild);
    el.classList.add("frv-live");
    ready = true; born = performance.now();
    canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
    ro = new ResizeObserver(layout); ro.observe(el);
    io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; wake(); }); io.observe(el);
    layout();
    if (wanted) reveal(true);
  }

  window.addEventListener("pointermove", onMove, { passive: true });
  el.addEventListener("pointerleave", onLeave);
  document.addEventListener("visibilitychange", onVisibility);
  if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce);
  const trigger = typeof o.trigger === "string" ? document.querySelector(o.trigger) : o.trigger;
  if (typeof o.trigger === "string" && !trigger) console.warn(`fluidReveal: nie ma elementu ${o.trigger} (opcja trigger).`);
  const on = () => reveal(true), off = () => reveal(false), tap = (e) => { if (e.pointerType !== "mouse") reveal(!wanted); };
  const overIn = (e) => { if (e.pointerType === "mouse") on(); }, overOut = (e) => { if (e.pointerType === "mouse") off(); };
  const focusIn = () => { if (trigger.matches(":focus-visible")) on(); };
  if (trigger) { trigger.addEventListener("pointerenter", overIn); trigger.addEventListener("pointerleave", overOut); trigger.addEventListener("pointerup", tap); trigger.addEventListener("focus", focusIn); trigger.addEventListener("blur", off); }
  start();

  return {
    reveal, // reveal() albo reveal(true): całe drugie zdjęcie, reveal(false): z powrotem
    set(next) { Object.assign(o, next); if (reduce) layout(); else wake(); },
    redraw: layout,
    get ready() { return ready; },
    destroy() {
      if (dead) return;
      dead = true; cancelAnimationFrame(raf);
      if (ro) ro.disconnect(); if (io) io.disconnect();
      window.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      if (reduceQuery.removeEventListener) reduceQuery.removeEventListener("change", onReduce);
      if (trigger) { trigger.removeEventListener("pointerenter", overIn); trigger.removeEventListener("pointerleave", overOut); trigger.removeEventListener("pointerup", tap); trigger.removeEventListener("focus", focusIn); trigger.removeEventListener("blur", off); }
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      canvas.remove(); el.querySelectorAll("img[data-frv-added]").forEach((i) => i.remove());
      el.classList.remove("frv-root", "frv-live", "frv-flat", "frv-on");
      const st = document.getElementById("frv-style");
      if (st && (st.dataset.uses = String(Number(st.dataset.uses) - 1)) === "0") st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { fluidReveal };
