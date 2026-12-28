/**
 * Kartka spada
 * Stara, naddarta kartka z Twoją treścią spada z góry, kołysze się, obraca i kładzie płasko, a jej cień mocnieje przy lądowaniu.
 *
 * Użycie:
 *   <section id="brzeg" style="position:relative;height:100vh;background:#c9742f"></section>
 *   <script src="kartka-spada.js"></script>
 *   <script>
 *     const tresc = (c, w, h) => { c.fillStyle = "#3a2618"; c.font = h * 0.05 + "px Georgia, serif"; c.fillText("Twój tytuł", w * 0.12, h * 0.14); };
 *     fallingSheet(document.getElementById("brzeg"), { content: tresc });
 *   </script>
 *
 * Sekcja musi mieć wysokość. Komponent wkłada do niej jedno przezroczyste płótno WebGL2: tło (zdjęcie, kolor, film) zostaje
 * Twoje i jest pod kartką. Płótno nie łapie kliknięć, a elementy z z-index 2 lub więcej leżą nad kartką.
 *
 * Treść kartki (content): funkcja rysująca (ctx, szer, wys), płótno, obrazek albo ImageBitmap w proporcji 1 : 1,414 (jak A4). Rysujesz sam
 * tekst i ilustracje, bo papier z plamami, brzeg i światło dokłada komponent. Prawe 8% szerokości zostaw puste: tam brzeg jest wydarty.
 * To obraz, więc ten sam tekst dodaj też w HTML dla czytników ekranu (albo podaj opcję label). Obrazek z innej domeny wymaga CORS,
 * a ze strony otwartej z dysku (file://) przeglądarka go nie wpuści.
 *
 * Domyślnie kartka spada raz (2,2 s), gdy sekcja wejdzie na ekran. Sterowanie przewijaniem: podaj track, czyli wysoką sekcję, w której
 * przypięty jest element ze sceną (position: sticky), najlepiej ok. 250vh. Można też wołać setProgress(0..1). Cofanie odtwarza lot wstecz.
 * Od 0 do 0,72 spada kartka, potem na jej rogi spadają liście (opcja leaves). Przez ostatni ekran przewijania wszystko leży (hold).
 *
 * Mechanizm: siatka 48 na 68 punktów wyginana w shaderze. Kołysanie, pochylenie i skręt maleją z wysokością, a przy ziemi wszystko,
 * co byłoby niżej niż grunt, jest spłaszczane. Po dotknięciu przejmuje ją sprężyna, potem jeden róg faluje od wiatru, a przeciwny moknie.
 *
 * Bez WebGL2 kartka leży od razu na miejscu jako zwykłe obrócone płótno. Przy „ogranicz ruch” też leży od razu, bez lotu.
 * Na wąskim ekranie kartka maleje tak, żeby zmieścić się w szerokości.
 *
 * Zależności: brak. Jeden plik.
 */
function fallingSheet(root, options) {
  const o = Object.assign(
    {
      content: null, // treść kartki, opis wyżej
      label: "", // opis kartki dla czytników ekranu
      track: null, // wysoka sekcja, której przewinięcie steruje lotem
      hold: 1, // postój na końcu przewijania, w wysokościach okna
      autoplay: true, // bez track: spadnij sama po wejściu na ekran
      duration: 2.2, // czas spadania w sekundach (razem z liśćmi ok. 1,4 raza dłużej)
      size: 0.8, // wysokość leżącej kartki jako część wysokości sekcji
      x: 0.5, y: 0.5, // gdzie leży środek kartki (część szerokości i wysokości)
      angle: 12, // końcowy obrót w stopniach, w lewo
      swings: 5, // liczba wahnięć
      sway: 2.2, // wychylenie na boki (szerokość kartki to 3)
      roll: 0.5, // przechył na boki w radianach
      pitch: 0.22, // kiwanie w przód i w tył
      spin: 1.6, // o ile radianów kartka obraca się w czasie lotu
      wind: 0.049, // falowanie rogu po lądowaniu (0 = leży nieruchomo)
      wet: 1, // siła moknięcia lewego dolnego rogu (0 = sucho)
      dapple: 0.5, // plamy cienia od koron drzew na kartce (0 = brak)
      paper: "#f7edd6", // kolor papieru
      edge: "#c98f3e", // kolor postarzałych brzegów
      shadow: "#3a1704", // kolor cienia
      leaves: ["#f0b41e", "#64100b", "#e2451a"], // liście spadające na rogi; [] = bez liści
      follow: 8, // jak szybko scena dogania przewijanie (na sekundę)
      maxDpr: 2, // górna granica gęstości obrazu
      onLand: null, // wywołane, gdy kartka dotknie ziemi
    },
    options || {}
  );
  if (!root) { console.warn("fallingSheet: nie ma elementu, na który ma spaść kartka."); return null; }
  if (!o.content) console.warn("fallingSheet: brakuje opcji content (funkcja rysująca, płótno albo obrazek), kartka będzie pusta.");
  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ---------- style, które zawsze przegrywają ze stylami strony ----------
  let style = document.getElementById("fsht-style");
  if (!style) {
    style = document.createElement("style"); style.id = "fsht-style";
    style.textContent = `:where(.fsht-root){position:relative;overflow:hidden}
:where(.fsht-canvas){position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}
:where(.fsht-plain){position:absolute;pointer-events:none;box-shadow:0 1.2vmin 3vmin rgba(50,20,0,.45);z-index:1}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = Number(style.dataset.uses || 0) + 1; root.classList.add("fsht-root");
  const dropStyle = () => { const n = Number(style.dataset.uses) - 1; style.dataset.uses = n; if (n < 1) style.remove(); };

  // ---------- treść kartki na płótnie ----------
  const TW = 1400, TH = 1980, ink = document.createElement("canvas").getContext("2d"); ink.canvas.width = TW; ink.canvas.height = TH;
  function drawContent() {
    const s = o.content; ink.setTransform(1, 0, 0, 1, 0, 0); ink.clearRect(0, 0, TW, TH); if (!s) return;
    if (typeof s === "function") { ink.save(); s(ink, TW, TH); ink.restore(); return; }
    try { ink.drawImage(s, 0, 0, TW, TH); } catch (e) { /* obrazek jeszcze się wczytuje */ }
  }
  function leafPicture(color) { // liść klonu: ząbkowany obrys, nerwy, dwa tony i światło
    const S = 384, c = document.createElement("canvas").getContext("2d"); c.canvas.width = c.canvas.height = S; c.translate(S / 2, S * 0.56); c.scale(S * 0.46, S * 0.46);
    const half = [[0, -1], [0.05, -0.86], [0.12, -0.84], [0.1, -0.7], [0.2, -0.72], [0.17, -0.48], [0.34, -0.62], [0.42, -0.76], [0.47, -0.64], [0.6, -0.7], [0.58, -0.56], [0.76, -0.58], [0.7, -0.44], [0.86, -0.38], [0.66, -0.26], [0.5, -0.2], [0.64, -0.12], [0.76, 0.0], [0.62, 0.02], [0.6, 0.14], [0.42, 0.08], [0.24, 0.1], [0.12, 0.2], [0.03, 0.12]];
    const outline = () => { c.beginPath(); half.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); half.slice().reverse().forEach(([x, y]) => c.lineTo(-x * 0.96, y * 1.02)); c.closePath(); };
    c.strokeStyle = color; c.lineCap = "round"; c.lineWidth = 0.045; c.beginPath(); c.moveTo(0, 0.1); c.quadraticCurveTo(0.03, 0.4, 0.1, 0.62); c.stroke(); outline(); c.fillStyle = color; c.fill(); c.save(); outline(); c.clip();
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; for (let i = 0; i < 7; i++) rnd();
    const g = c.createLinearGradient(-0.8, -0.6, 0.8, 0.4); g.addColorStop(0, "rgba(255,230,150,.42)"); g.addColorStop(0.5, "rgba(255,200,110,.06)"); g.addColorStop(1, "rgba(60,0,0,.34)"); c.fillStyle = g; c.fillRect(-1, -1.1, 2, 2);
    for (let i = 0; i < 26; i++) { c.fillStyle = rnd() < 0.5 ? "rgba(255,215,120,.16)" : "rgba(90,10,0,.15)"; c.beginPath(); c.ellipse(rnd() * 1.8 - 0.9, rnd() * 1.4 - 1, 0.05 + rnd() * 0.2, 0.04 + rnd() * 0.12, rnd() * 3, 0, 7); c.fill(); }
    c.strokeStyle = "rgba(70,10,0,.5)"; for (const [x, y] of [[0, -0.95], [0.5, -0.66], [-0.48, -0.68], [0.68, -0.02], [-0.66, -0.02], [0.78, -0.42], [-0.75, -0.43]]) { c.lineWidth = 0.02; c.beginPath(); c.moveTo(0, 0.12); c.quadraticCurveTo(x * 0.35, y * 0.55, x, y); c.stroke(); c.lineWidth = 0.008; for (let k = 0.35; k < 0.95; k += 0.16) for (const s of [-1, 1]) { const px = x * k * 0.93, py = 0.12 + (y - 0.12) * k, a = Math.atan2(y, x) + s * 0.7; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * 0.16, py + Math.sin(a) * 0.16); c.stroke(); } }
    c.fillStyle = "#000"; c.globalAlpha = 0.05; for (let i = 0; i < 900; i++) c.fillRect(rnd() * 2 - 1, rnd() * 1.8 - 1.1, 0.014, 0.014); c.restore(); return c.canvas;
  }

  const canvas = document.createElement("canvas"); canvas.className = "fsht-canvas"; if (o.label) { canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", o.label); } else canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) { // bez WebGL2: kartka od razu leży
    const box = document.createElement("canvas"), c = box.getContext("2d"); box.className = "fsht-plain"; box.width = TW; box.height = TH; drawContent();
    const put = () => { const h = Math.min(root.clientHeight * o.size, root.clientWidth * 1.15), w = h / 1.414; c.fillStyle = o.paper; c.fillRect(0, 0, TW, TH); const g = c.createRadialGradient(TW / 2, TH / 2, TW * 0.5, TW / 2, TH / 2, TW * 1.25); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, o.edge); c.globalAlpha = 0.5; c.fillStyle = g; c.fillRect(0, 0, TW, TH); c.globalAlpha = 1; c.drawImage(ink.canvas, 0, 0); Object.assign(box.style, { width: w + "px", height: h + "px", left: root.clientWidth * o.x - w / 2 + "px", top: root.clientHeight * o.y - h / 2 + "px", transform: `rotate(${-o.angle}deg)` }); };
    root.appendChild(box); put(); const ro = new ResizeObserver(put); ro.observe(root);
    return { play() {}, setProgress() {}, refresh() { drawContent(); put(); }, destroy() { ro.disconnect(); box.remove(); root.classList.remove("fsht-root"); dropStyle(); } };
  }
  root.appendChild(canvas);

  // ---------- shadery ----------
  const NOISE = `
  float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
  float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 17.; a *= .5; } return s; }`;
  // Siatka: wygięcie w locie, zawinięte rogi, sprężyna po lądowaniu, wiatr. Potem obrót i przyciśnięcie do ziemi
  const SHEET_V = `#version 300 es
  in vec2 p; uniform mat4 uVP; uniform mat3 uRot; uniform vec3 uPos; uniform float uAir, uPhi, uTime, uBounce, uWind, uFloor;
  out vec2 vP; out vec3 vN, vW; out float vRoll;
  vec3 rollCorner(vec3 q, vec2 corner, float reach, float R, inout float r){ // róg nawinięty na mały walec
    vec2 u = normalize(corner); float s = dot(q.xy - corner, u) + reach; if (s <= 0.) return q;
    float a = min(s / R, 2.6); r = max(r, a); q.xy += u * (R * sin(a) - s); q.z += R * (1. - cos(a)); return q;
  }
  vec3 bend(vec2 a, inout float r){
    vec3 q = vec3(a, 0.); float nx = a.x / 1.5, ny = a.y / 2.12;
    q.z += uAir * (.13 * sin(a.y * 1.7 + uPhi * 1.4 + uTime * 1.3) + .06 * sin(a.y * 3.1 - uPhi + a.x) + .3596 * nx * nx * .9 - .27 * nx * nx * sin(uPhi) * sin(uPhi) + .1 * nx * ny);
    q.z += uBounce * nx * nx * .3 + abs(uBounce) * ny * ny * .12;
    float far = smoothstep(.25, 1.6, nx + ny); q.z += uWind * far * (1.1 + sin(uTime * 2.589 - (a.x + a.y) * 3.205 * .5) + .4 * sin(uTime * 4.1 + a.y * 2.));
    float k = mix(1., 1.35, uAir);
    q = rollCorner(q, vec2(-1.5, 2.1213), .3452 * k, .1722, r); q = rollCorner(q, vec2(1.5, -2.1213), .3452 * .8 * k, .1722, r);
    q.z += .0164 * (smoothstep(.93, 1., abs(nx)) + smoothstep(.95, 1., abs(ny)));
    return q;
  }
  vec3 place(vec2 a, inout float r){ vec3 w = uRot * bend(a, r) + uPos; float k = .5 * uAir + .02 * step(.001, uAir), f = uAir > .001 ? .5 * (w.z + .012 + sqrt((w.z - .012) * (w.z - .012) + k * k)) - k * .25 : max(w.z, .012); // miękkie dociśnięcie do gruntu
    return vec3(w.xy, mix(w.z, f, uFloor)); }
  void main(){
    float r = 0., t = 0.; vec3 c = place(p, r), dx = place(p + vec2(.03, 0.), t) - c, dy = place(p + vec2(0., .03), t) - c;
    vN = normalize(cross(dx, dy)); vP = p; vW = c; vRoll = r; gl_Position = uVP * vec4(c, 1.);
  }`;
  const SHEET = `#version 300 es
  precision highp float; in vec2 vP; in vec3 vN, vW; in float vRoll; out vec4 o; ${NOISE}
  uniform sampler2D uInk; uniform vec3 uPaper, uEdge, uSun; uniform float uWet, uDapple, uTime;
  void main(){
    vec2 q = vP, u = vec2(q.x / 3. + .5, .5 - q.y / 4.2426); bool front = gl_FrontFacing;
    // wydarty prawy brzeg: duże wyrwy, drobne zęby i jasne włókna; pozostałe brzegi tylko lekko nierówne
    float big = fbm(vec2(q.y * 1.15 + 3., 1.7)), small = fbm(vec2(q.y * 7., 9.3)), hair = fbm(vec2(q.y * 38., q.x * 9.));
    float bite = .30 * smoothstep(-.4, .1, q.y) * smoothstep(.75, .2, q.y) * .55, tear = 1.5 - .0267 - .30 * smoothstep(.32, .72, big) - .075 * small - .02 * hair - bite;
    float dR = tear - q.x, dO = min(min(q.x + 1.5, 2.1213 - abs(q.y)), 9.) - .012 * fbm(q * 6.) - .004;
    float d = min(dR, dO), aa = fwidth(d) * .75 + 1e-4, alpha = smoothstep(-aa, aa, d); if (alpha <= .003) discard;
    // papier: chmurki, plamy z ciemniejszą obwódką, kropki, brąz przy brzegach
    float cloud = fbm(q * 1.3 + 4.), stain = fbm(q * 1.05 + vec2(11., 2.)) + .22 * smoothstep(1.1, 2.2, length(q * vec2(1.15, .8))), line = smoothstep(.03, .0, abs(stain - .56)) + .7 * smoothstep(.022, .0, abs(stain - .7));
    vec3 col = uPaper * (.95 + .08 * cloud); col = mix(col, mix(uPaper, uEdge, .32), smoothstep(.54, .8, stain) * .6); col = mix(col, uEdge * .95, line * .26);
    float rim = exp(-max(dO, 0.) / .17) * (.55 + .7 * cloud) + exp(-max(dR, 0.) / .1) * .3; col = mix(col, uEdge, clamp(rim * .62, 0., .75)); col = mix(col, uEdge * .5, smoothstep(.02, .0, dO) * .45);
    vec2 g = floor(q * 5.), r = vec2(h1(g + 3.), h1(g + 8.)); col = mix(col, uEdge * .75, smoothstep(.05, .035, length(fract(q * 5.) - .2 - r * .6) / (.3 + r.x)) * step(.84, h1(g + 5.)) * .75);
    float fibre = smoothstep(.055, .0, dR - .03 * hair); col = mix(col, vec3(.98, .94, .86), fibre * .85); col *= 1. - .16 * smoothstep(.03, .07, dR) * smoothstep(.19, .07, dR); // podwinięcie przy wydarciu
    if (front) { vec4 t = texture(uInk, u); float worn = .84 + .26 * vn(q * 26.); col = mix(col, t.rgb / max(t.a, .001), clamp(t.a * worn, 0., 1.)); }
    else col = mix(col, uEdge, .22) * .93;
    // mokry róg: ciemniejszy, z linią na granicy
    float wetD = length((q - vec2(-1.62, -2.3)) * vec2(1., .82)) - (.35 + .82 * uWet) - .42 * (fbm(q * 2.6) - .5), wm = smoothstep(.06, -.12, wetD) * min(uWet * 3., 1.); col *= mix(vec3(1.), vec3(.659, .573, .431) * 1.12, wm * .8); col *= 1. - .2 * smoothstep(.05, .0, abs(wetD)) * min(uWet * 3., 1.);
    // światło: słońce z góry z lewej, cień na zawiniętych rogach, plamy od liści nad głową
    vec3 n = normalize(normalize(vN) + vec3(0., 0., .35)); if (!front) n = -n; float l = dot(n, normalize(uSun)); l = clamp(l, 0., 1.); col *= mix(vec3(.66, .57, .49), vec3(1.07, 1.06, 1.04), l * l * (3. - 2. * l)); col *= 1. - .5 * smoothstep(.5, 1.9, vRoll) * (front ? 1. : .35);
    float fold = fbm(vec2(dot(q, vec2(.8, .6)) * 1.4, dot(q, vec2(-.6, .8)) * .5) + 21.); col *= 1. + .16 * (fold - .5);
    float tree = fbm(vW.xy * .62 + vec2(uTime * .035, sin(uTime * .4) * .05) + 2.), sp = fbm(vW.xy * 1.9 + 7. - uTime * .03); float sh = smoothstep(.44, .62, tree * .72 + sp * .28); col *= mix(vec3(1.), vec3(.76, .70, .67), sh * uDapple); col += vec3(.06, .05, .02) * (1. - sh) * uDapple;
    col *= .985 + .03 * h1(gl_FragCoord.xy); o = vec4(min(col, 1.) * alpha, alpha);
  }`;
  // Cień na ziemi: miękki prostokąt, tym ostrzejszy i mocniejszy, im kartka bliżej
  const SHADOW_V = `#version 300 es
  in vec2 p; uniform mat4 uVP; uniform vec4 uAt; uniform vec2 uGrow; out vec2 vP; void main(){ vP = p * uGrow; float c = cos(uAt.w), s = sin(uAt.w); gl_Position = uVP * vec4(vP.x * c - vP.y * s + uAt.x, vP.x * s + vP.y * c + uAt.y, uAt.z, 1.); }`;
  const SHADOW = `#version 300 es
  precision highp float; in vec2 vP; out vec4 o; uniform vec4 uCol; uniform float uSoft; void main(){ vec2 d = abs(vP) - vec2(1.36, 2.02); float s = length(max(d, 0.)) + min(max(d.x, d.y), 0.), a = uCol.a * smoothstep(uSoft, -uSoft * .75, s); o = vec4(uCol.rgb * a, a); }`;
  const LEAF_V = `#version 300 es
  in vec2 p; uniform mat4 uVP; uniform mat3 uRot; uniform vec3 uPos; uniform float uSize, uCurl; out vec2 vUv; out float vL; void main(){ vUv = p * .5 + .5; vUv.y = 1. - vUv.y; vec3 q = vec3(p, uCurl * dot(p, p) * .28) * uSize; q = uRot * q; vL = .86 + .3 * uRot[2].z + uCurl * .12 * (p.x - p.y); vec3 w = q + uPos; w.z = max(w.z, .03); gl_Position = uVP * vec4(w, 1.); }`;
  const LEAF = `#version 300 es
  precision highp float; in vec2 vUv; in float vL; out vec4 o; uniform sampler2D uPic; uniform float uShade; uniform vec3 uTint; void main(){ vec4 c = texture(uPic, vUv, -.4); if (uShade > 0.) { float a = (textureLod(uPic, vUv, 3.).a * .6 + textureLod(uPic, vUv, 4.4).a * .4) * uShade; o = vec4(uTint * a, a); } else o = vec4(c.rgb * min(vL, 1.12), c.a); }`;

  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const program = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); return { p, u: null }; };
  const use = (P) => { if (!P.u) { if (!gl.getProgramParameter(P.p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error("fallingSheet: shader się nie skompilował. " + gl.getAttachedShaders(P.p).map((s) => gl.getShaderInfoLog(s)).join("\n")); P.u = {}; const n = gl.getProgramParameter(P.p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(P.p, i).name; P.u[a] = gl.getUniformLocation(P.p, a); } } gl.useProgram(P.p); return P.u; };
  const picture = (src) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); fillPicture(t, src); return t; };
  function fillPicture(t, src) {
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); } catch (e) { console.warn("fallingSheet: przeglądarka nie pozwala użyć tego obrazka (inna domena bez CORS albo plik z dysku). Podaj płótno albo funkcję rysującą."); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  let P, grid, quad, inkTex, leafTex;
  function setup() {
    P = { sheet: program(SHEET_V, SHEET), shadow: program(SHADOW_V, SHADOW), leaf: program(LEAF_V, LEAF) };
    const make = (data) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return { a, n: data.length / 2 }; };
    const v = [], X = 48, Y = 68; for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) v.push(((i + a) / X - 0.5) * 3, ((j + b) / Y - 0.5) * 4.2426);
    grid = make(v); quad = make([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]); drawContent(); inkTex = picture(ink.canvas); leafTex = o.leaves.map((c) => picture(leafPicture(c)));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);
  }

  // ---------- ruch ----------
  const LAND = o.leaves.length ? 0.72 : 1, steps = 200, slow = new Float32Array(steps + 1); // zwolnienie: do 0,55 równo, potem hamuje do 10% tempa
  for (let i = 1; i <= steps; i++) { const h = (i - 0.5) / steps; slow[i] = slow[i - 1] + (h < 0.55 ? 1 : 0.1 + 0.9 * (0.5 + 0.5 * Math.cos((Math.PI * (h - 0.55)) / 0.45))); }
  const eased = (h) => { const x = clamp(h, 0, 1) * steps, i = Math.min(steps - 1, Math.floor(x)); return mix(slow[i], slow[i + 1], x - i) / slow[steps]; };
  const bezier = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  let goal = 0, prog = 0, playing = false, clock = 0, landedAt = null, bounce = 0, bounceV = 0, wet = 0, last = 0, raf = 0, seen = false, dead = false, started = false;
  const rotation = (rx, ry, rz) => { const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)]; return new Float32Array([e * c, f * c, -d, e * d * b - f * a, f * d * b + e * a, c * b, e * d * a + f * b, f * d * a - e * b, c * a]); };
  function pose(h) { // położenie, obrót i kształt kartki w chwili h (0 start, 1 leży)
    const m = eased(h), swing = o.swings * Math.PI * m; let g = 1 - (1 - m) ** 1.6; g = clamp(g + ((1 - g) * 0.55 * Math.sin(2 * swing)) / (2 * o.swings * Math.PI), 0, 1);
    const z = bezier(16.44, 14.38, 1, 0, g), low = ss(0, 0.6, z), k = 1 - m;
    const x = bezier(-29.18, -13.98, 0, 0, g) + Math.sin(swing + clock * 0.9 * Math.min(1, k * 4)) * o.sway * k, y = bezier(-0.82, 21.78, 0, 0, g), turn = (o.angle * Math.PI) / 180 + o.spin * (1 - ss(0, 1, m));
    return { x, y, z, turn, rot: rotation((o.pitch * Math.sin(2 * swing) + 0.55) * low, o.roll * Math.cos(swing) * low, turn), air: ss(0, 0.9, z), phi: swing };
  }
  const look = () => { // kamera odchylona o 37 stopni od pionu
    const W = canvas.width, H = canvas.height, asp = W / H, t = (37 * Math.PI) / 180, fov = (42 * Math.PI) / 180, size = Math.min(o.size, asp * 1.02), vh = (4.2426 * 0.97) / size, d = vh / (2 * Math.tan(fov / 2));
    const f = 1 / Math.tan(fov / 2), n = 0.1, r = 90, S = Math.sin(t), C = Math.cos(t), cx = (o.x - 0.5) * vh * asp, cy = (0.55 - o.y) * vh; // oś y ekranu to C·y + S·z, oko leży po stronie południowej
    const V = [1, 0, 0, 0, 0, C, -S, 0, 0, S, C, 0, cx, cy, -d, 1], Q = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, (2 * r * n) / (n - r), 0], out = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) out[c * 4 + i] = Q[i] * V[c * 4] + Q[4 + i] * V[c * 4 + 1] + Q[8 + i] * V[c * 4 + 2] + Q[12 + i] * V[c * 4 + 3]; return out;
  };
  const SPOTS = [[-1.12, 1.98, 0.62, 0.5], [1.38, -0.62, 0.66, -2.2], [0.3, -2.2, 0.74, 0.2]]; // miejsca, wielkości i obrót liści na kartce

  function render() {
    const w = root.clientWidth, h = root.clientHeight; if (w < 2 || h < 2 || gl.isContextLost()) return;
    const k = Math.min(window.devicePixelRatio || 1, o.maxDpr), W = Math.round(w * k), H = Math.round(h * k); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (prog <= 0) return;
    const VP = look(), s = pose(prog / LAND), tint = hex(o.shadow);
    // cień: mocny dopiero tuż nad ziemią
    const near = clamp(1 - s.z / 1.6, 0, 1) ** 3 * 0.62, wide = clamp(1 - s.z / 7, 0, 1) ** 2 * 0.24; let u = use(P.shadow); gl.uniformMatrix4fv(u.uVP, false, VP); gl.bindVertexArray(quad.a); gl.disable(gl.DEPTH_TEST);
    for (const [a, soft, off] of [[wide, 0.35 + s.z * 0.22, 0.3], [near, 0.1 + s.z * 0.3, 0.09]]) { if (a <= 0.003) continue; gl.uniform4f(u.uAt, s.x - 0.13 * (off + s.z) * 1.2, s.y - 0.36 * (off + s.z) * 0.9, 0.001, s.turn); gl.uniform2f(u.uGrow, 1.36 + soft + 0.05, 2.02 + soft + 0.05); gl.uniform1f(u.uSoft, soft); gl.uniform4f(u.uCol, tint[0], tint[1], tint[2], a); gl.drawArrays(gl.TRIANGLES, 0, 6); }
    // kartka
    gl.enable(gl.DEPTH_TEST); u = use(P.sheet); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix3fv(u.uRot, false, s.rot); gl.uniform3f(u.uPos, s.x, s.y, s.z + 0.012); gl.uniform1f(u.uAir, s.air); gl.uniform1f(u.uPhi, s.phi); gl.uniform1f(u.uTime, clock); gl.uniform1f(u.uBounce, bounce); gl.uniform1f(u.uWind, landedAt == null ? 0 : o.wind * ss(0, 1.5, clock - landedAt)); gl.uniform1f(u.uFloor, 1);
    gl.uniform1f(u.uWet, wet * o.wet); gl.uniform1f(u.uDapple, o.dapple); gl.uniform3fv(u.uPaper, hex(o.paper)); gl.uniform3fv(u.uEdge, hex(o.edge)); gl.uniform3f(u.uSun, -0.42, 0.34, 0.86); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, inkTex); gl.uniform1i(u.uInk, 0);
    gl.bindVertexArray(grid.a); gl.drawArrays(gl.TRIANGLES, 0, grid.n);
    // liście na rogach: spadają po kolei
    gl.disable(gl.DEPTH_TEST); u = use(P.leaf); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1i(u.uPic, 0); gl.uniform3fv(u.uTint, tint); gl.bindVertexArray(quad.a);
    const c = Math.cos(s.turn), q = Math.sin(s.turn);
    leafTex.forEach((t, i) => {
      const a = clamp((prog - LAND - 0.02 - i * 0.07) / 0.13, 0, 1); if (a <= 0) return; const [sx, sy, size, turn] = SPOTS[i % 3], up = (1 - a) ** 2 * 9, sway = Math.sin(a * Math.PI * 2.5 + i) * (1 - a) * 0.9, x = sx * c - sy * q + sway, y = sx * q + sy * c, spin = turn + s.turn + (1 - a) * 3; gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1f(u.uSize, size); gl.uniform1f(u.uCurl, 0.55);
      const dark = clamp(1 - up / 3, 0, 1); if (dark > 0) { gl.uniform1f(u.uShade, 0.62 * dark); gl.uniformMatrix3fv(u.uRot, false, rotation(0, 0, spin)); gl.uniform3f(u.uPos, x - 0.05 - up * 0.16, y - 0.1 - up * 0.3, 0.03); gl.drawArrays(gl.TRIANGLES, 0, 6); }
      gl.uniform1f(u.uShade, 0); gl.uniformMatrix3fv(u.uRot, false, rotation(Math.sin(a * 7 + i) * 1.1 * (1 - a), Math.cos(a * 6) * 1.2 * (1 - a) + 0.06, spin)); gl.uniform3f(u.uPos, x, y, up + 0.05); gl.drawArrays(gl.TRIANGLES, 0, 6);
    });
  }

  function frame(now) {
    raf = 0; if (dead || gl.isContextLost()) return; const dt = clamp(last ? (now - last) / 1000 : 1 / 60, 0.001, 0.05); last = now; clock += dt;
    if (playing) { prog = Math.min(1, prog + (dt * LAND) / o.duration); goal = prog; if (prog >= 1) playing = false; } else { prog += (goal - prog) * (1 - Math.exp(-o.follow * dt)); if (Math.abs(goal - prog) < 0.0002) prog = goal; }
    if (prog >= LAND * 0.985 && landedAt == null) { landedAt = clock; bounceV = 1.4; if (o.onLand) o.onLand(); } else if (prog < LAND * 0.95 && landedAt != null) { landedAt = null; bounce = bounceV = 0; }
    for (let i = 0; i < 2; i++) { bounceV += ((-81 * bounce - 6.3 * bounceV) * dt) / 2; bounce += (bounceV * dt) / 2; }
    const t = landedAt == null ? -1 : clock - landedAt, target = t < 0 ? 0 : 0.7 * (1 - Math.exp(-t / 0.3)) * 0.45 + 0.55 * ss(0, 8, t); wet += (target - wet) * (1 - Math.exp(-dt * (t < 0 ? 6 : 12)));
    render(); const calm = prog === goal && !playing && (prog <= 0 || (landedAt != null && !o.wind && !o.dapple && clock - landedAt > 9)); if (seen && !calm) raf = requestAnimationFrame(frame); else if (calm) last = 0;
  }
  function wake() { if (!raf && seen && !dead && !reduce) raf = requestAnimationFrame(frame); }
  function rest() { prog = goal = 1; landedAt = 0; clock = 12; wet = 1; render(); } // „ogranicz ruch”: gotowy obraz
  function readScroll() { if (!o.track || reduce) return; const r = o.track.getBoundingClientRect(), vh = window.innerHeight; if (r.height <= vh * 1.05) { if (!readScroll.w) { readScroll.w = true; console.warn("fallingSheet: element track musi być wyższy niż okno, np. 250vh."); } return; } goal = clamp(-r.top / Math.max(r.height - vh - o.hold * vh, vh * 0.4), 0, 1); wake(); }
  if (o.track) window.addEventListener("scroll", readScroll, { passive: true });

  const ro = new ResizeObserver(() => { if (reduce) rest(); else if (!raf) render(); }); ro.observe(root);
  const io = new IntersectionObserver((en) => { const e = en[en.length - 1]; seen = e.isIntersecting; if (!seen) { cancelAnimationFrame(raf); raf = 0; last = 0; return; } if (!o.track && o.autoplay && !started && !reduce && e.intersectionRatio > 0.35) { started = true; playing = true; } wake(); }, { threshold: [0, 0.4] }); io.observe(root);
  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; }, onBack = () => { setup(); last = 0; if (reduce) rest(); else { render(); wake(); } }; canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  const pic = o.content && o.content.tagName === "IMG" ? o.content : null; const onPic = () => api.refresh(); if (pic && !pic.complete) pic.addEventListener("load", onPic);
  setup(); readScroll(); if (reduce) rest();
  const api = {
    play() { if (reduce) return; started = playing = true; prog = goal = 0; landedAt = null; bounce = bounceV = wet = 0; wake(); }, // spadnij od nowa
    setProgress(v) { if (reduce) return; started = true; playing = false; goal = clamp(v, 0, 1); wake(); }, // 0 = nie ma kartki, 1 = wszystko leży
    refresh() { drawContent(); if (!gl.isContextLost()) fillPicture(inkTex, ink.canvas); if (reduce) rest(); else render(); }, // po zmianie treści kartki
    destroy() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener("scroll", readScroll); if (pic) pic.removeEventListener("load", onPic); canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); root.classList.remove("fsht-root"); dropStyle();
    },
  };
  return api;
}

if (typeof module !== "undefined" && module.exports) module.exports = { fallingSheet };
