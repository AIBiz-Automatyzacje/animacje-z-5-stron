/**
 * Tapeta zrywana
 * Napis wydziera się z tapety: od środka każdej litery rozchodzi się dziura z podwiniętym, jasnym brzegiem papieru,
 * a pod spodem widać deski. Tapetę można też zedrzeć samemu, pocierając ją kursorem, i ułożyć z powrotem.
 *
 * Użycie:
 *   <section id="sciana" style="position:relative;height:100vh;display:grid;place-items:center;background:#4b4a26">
 *     <h1 data-tear-text style="font:900 12vw/1 Georgia,serif;text-align:center;color:#fff">DWA<br>WIERSZE</h1>
 *   </section>
 *   <script src="tapeta-zrywana.js"></script>
 *   <script>tornWallpaper(document.getElementById("sciana"));</script>
 *
 * Napis zostaje w HTML: położenie, krój, rozmiar i podział na wiersze bierze się z Twojego CSS, a komponent tylko chowa litery
 * i wydziera je w tym samym miejscu. Najlepiej wygląda gruby krój od ok. 60 px. Można oznaczyć kilka elementów [data-tear-text].
 * Bez napisu zostaje sama tapeta do zdzierania. Pozostała treść sekcji leży nad ścianą i działa normalnie.
 * Napis wydziera się, gdy sekcja wjedzie na ekran, i składa z powrotem, gdy z niego zjedzie (opcja `auto`).
 * Własną tapetę podajesz w opcji `wallpaper`: adres, <img>, <canvas>, ImageBitmap (kadrowane jak object-fit: cover).
 * Przy stronie otwartej z dysku (file://) zdjęcie z pliku nie zadziała, podaj wtedy płótno albo data URI.
 * Na telefonie tapetę zdziera się palcem w poziomie, ruch w pionie przewija stronę.
 * Bez WebGL2 widać zwykły napis w Twoim kolorze na tle sekcji. Przy „ogranicz ruch” napis jest wydarty od razu.
 *
 * Mechanizm: pole odległości od krawędzi liter (liczone raz) zmieszane z szumem wyznacza linię rozdarcia. Tuż za nią jest pas
 * podwiniętego papieru ze światłem i cieniem, dalej cała tapeta. Pocieranie maluje drugie takie pole, które rwie się tym samym
 * brzegiem. Płótno rysuje się tylko wtedy, gdy coś się zmienia.
 *
 * Zależności: brak. Jeden plik, jeden kontekst WebGL.
 */
function tornWallpaper(root, options) {
  const o = Object.assign(
    {
      wallpaper: null, // własna tapeta: adres, <img>, <canvas>, ImageBitmap; null rysuje wzór z liści
      colors: ["#3f4021", "#7d7a44"], // ciemny i jasny ton wbudowanego wzoru
      wood: "#6f4430", // deski pod spodem
      paper: "#e9e1cf", // papier od spodu
      light: 1, // półmrok ze smugą światła z prawej, 0 to równe, pełne światło
      auto: true, // wydzieranie przy wejściu na ekran, składanie po zejściu
      seconds: 1.2, // czas wydzierania
      curl: 0.062, // szerokość podwiniętego papieru (część wysokości pisma)
      roughness: 0.059, // poszarpanie linii rozdarcia
      weight: 0.012, // pogrubienie dziury względem litery
      rub: true, // zdzieranie kursorem
      brush: 0.075, // promień zdzierania w wysokościach sekcji
      maxWidth: 1800, // górna granica szerokości obrazu w pikselach
    },
    options || {}
  );
  if (!root) { console.warn("tapeta-zrywana: nie znaleziono elementu ściany."); return null; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  const nothing = { play() {}, close() {}, clear() {}, setProgress() {}, redraw() {}, destroy() {} };
  if (!gl) return nothing; // zostaje zwykły napis

  let st = document.getElementById("tear-style");
  if (!st) {
    st = document.createElement("style"); st.id = "tear-style"; st.dataset.uses = "0";
    st.textContent = `:where(.tear-root){position:relative;isolation:isolate;touch-action:pan-y}
:where(.tear-canvas){position:absolute;inset:0;width:100%;height:100%;z-index:-1;display:block;pointer-events:none}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;
  root.classList.add("tear-root"); canvas.className = "tear-canvas"; canvas.setAttribute("aria-hidden", "true"); root.insertBefore(canvas, root.firstChild);
  const texts = [...root.querySelectorAll("[data-tear-text]")];
  const fills = texts.map((t) => t.style.webkitTextFillColor);
  texts.forEach((t) => { t.style.webkitTextFillColor = "transparent"; });

  // ---------- shadery ----------
  const VERT = `#version 300 es
  void main(){ vec2 a = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(a * 2. - 1., 0., 1.); }`;
  const HEAD = `#version 300 es
  precision highp float; out vec4 o; uniform vec2 uRes; uniform float uEm;
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y) * 2. - 1.; }
    float fbm(vec2 p, int n){ float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
  `;
  // 1. Szum rozdarcia: wartość, szerokość podwinięcia, włókna papieru
  const NOISE = `${HEAD}
  float rough(vec2 p, int n, float k){ float a = 1., s = 0., t = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); t += a; p = mat2(1.6, 1.2, -1.2, 1.6) * p + 5.1; a *= k; } return s / t * 1.9; }
  void main(){ vec2 p = gl_FragCoord.xy / uEm;
    float n = rough(p * 3.1, 6, .68) * 1.12 + .15 * rough(p * 44., 2, .6) + .06 * noise(p * 100.);
    float c = mix(.07, 1., smoothstep(-.35, .55, rough(p * 3.1 + 40., 4, .55)));
    float fib = fbm(p * vec2(26., 30.), 4) + .5 * noise(p * vec2(120., 30.)) + .4 * noise(p * vec2(34., 130.));
    float fine = rough(p * 11. + 60., 5, .72);                                       // drobne zadziory dla rozdarcia z ręki
    o = vec4(n, c, fib, fine); }`;
  // 2. Tapeta: rzędy liści zachodzących na siebie, druk miękki jak na starym papierze
  const WALL = `${HEAD}
  uniform vec3 uA, uB; uniform sampler2D uImg; uniform vec2 uCover; uniform float uHas;
  void main(){ vec2 p = gl_FragCoord.xy / uRes.y; vec3 c;
    if (uHas > .5) { c = texture(uImg, (gl_FragCoord.xy / uRes - .5) * uCover + .5).rgb; }
    else {
      vec2 q = p * vec2(18., 14.); q += .05 * vec2(noise(q * 1.3), noise(q * 1.3 + 4.)); c = uA * .55; float hit = 0.;
      float r0 = floor(q.y);
      for (int k = 0; k <= 3 && hit < .5; k++) { float r = r0 - 3. + float(k);                       // od przedniego (niższego) rzędu w głąb
        for (int s = -1; s <= 1 && hit < .5; s++) {
          float cx = floor(q.x + .5 * mod(r, 2.)) + float(s); vec2 id = vec2(cx, r); vec2 h = hash2(id + 11.); float kind = hash(id + 3.);
          vec2 u = vec2(q.x + .5 * mod(r, 2.) - cx - .5 - (h.x - .5) * .5, q.y - r + (h.y - .5) * .5); float H = 2.35 + 1.0 * h.x, y = u.y / H; if (y < 0. || y > 1.) continue;
          float w = kind < .72 ? .56 * pow(sin(3.1416 * pow(y, .78)), .75) * (1. - .35 * y) : (y < .42 ? .085 : .60 * sqrt(max(0., 1. - pow((y - .68) / .31, 2.))));
          w += .018 * noise(vec2(u.y * 9., cx)); float d = w - abs(u.x); if (d < 0.) continue;
          hit = 1.; float rim = smoothstep(.30, .02, d) * smoothstep(-.01, .05, d), base = smoothstep(.0, .75, y);
          float mid = smoothstep(.030, .012, abs(u.x)) * step(kind, .72) * smoothstep(.95, .7, y);
          float v = abs(fract((u.y - abs(u.x) * .9) * 3.2) - .5), vein = smoothstep(.10, .03, v) * step(kind, .72) * smoothstep(.0, .12, d);
          float t = .20 + .20 * base + .40 * rim * (.35 + .65 * base) + .10 * mid + .05 * vein + .18 * (h.y - .5);
          t += .05 * noise(q * 13.); c = mix(uA * .62, uB * 1.12, clamp(t, 0., 1.)); c *= mix(.55, 1., smoothstep(.0, .30, y));
          c *= mix(.72, 1., smoothstep(.0, .035, d)); } } }
    float g = fbm(p * 7., 4); c *= 1. + .16 * g + .06 * noise(p * vec2(420., 380.)) + .05 * noise(p * vec2(60., 500.));     // przebarwienia i włókna
    c = mix(c, c * vec3(1.16, 1.04, .80), smoothstep(.1, .6, fbm(p * 2.3 + 9., 4)) * .5);
    o = vec4(c, 1.); }`;
  // 3. Deski
  const WOOD = `${HEAD}
  uniform vec3 uA;
  void main(){ vec2 p = gl_FragCoord.xy / uEm; float H = .56, r = floor(p.y / H), y = fract(p.y / H), id = hash(vec2(r, 3.)); vec2 q = vec2(p.x + id * 31., p.y);
    float knot = 0.; vec2 kp = vec2(fract(q.x / 5.) * 5. - 2.5 - (id - .5) * 2., (y - .5) * H - (hash(vec2(r, 9.)) - .5) * .2); knot = exp(-dot(kp * vec2(1.7, 5.), kp * vec2(1.7, 5.)));
    float w = q.y * 1. + .06 * fbm(vec2(q.x * .8, q.y * 3.), 3) + knot * .10;
    float rings = .5 + .5 * sin((w * 46. + 6. * fbm(vec2(q.x * .5, q.y * 5.), 3)) );
    float grain = noise(vec2(q.x * 2.2, w * 53.)) * .6 + noise(vec2(q.x * 5., w * 130.)) * .45 + noise(vec2(q.x * 14., w * 290.)) * .25;
    vec3 c = uA * (1. + (id - .5) * .30); c *= .78 + .20 * rings + .77 * .30 * grain; c = mix(c, c * vec3(1.12, .92, .78), smoothstep(.2, .7, fbm(q * vec2(.7, 2.), 3) + .3));
    c = mix(c, uA * .28, smoothstep(.45, 1., knot) * .7);
    float gap = min(y, 1. - y) * H; c *= mix(.16, 1., smoothstep(.006, .020, gap)); c *= 1. + .22 * smoothstep(.045, .018, (1. - y) * H) * smoothstep(.012, .022, (1. - y) * H);
    c *= 1. - .35 * smoothstep(.2, .55, noise(vec2(q.x * 9., w * 60.)) * noise(q * vec2(2., 9.)));
    o = vec4(c, 1.); }`;
  // 4. Pędzel zdzierania: dodaje do pola wzdłuż odcinka ruchu
  const RUB = `${HEAD}
  uniform vec2 uP0, uP1; uniform float uR, uF;
  void main(){ vec2 p = gl_FragCoord.xy; vec2 a = p - uP0, b = uP1 - uP0; float t = clamp(dot(a, b) / max(dot(b, b), 1e-4), 0., 1.);
    float r = uR * (1. + .55 * noise(p / uR * 1.3)); o = vec4(smoothstep(r, 0., length(a - b * t)) * uF); }`;
  // 5. Złożenie warstw
  const DRAW = `#version 300 es
  precision highp float; out vec4 o; uniform vec2 uRes; uniform float uEm, uRip, uCurl, uRough, uWeight, uLight; uniform vec3 uPaper;
  uniform sampler2D uSdf, uNoise, uWall, uWood, uRub;
  float hand(vec2 uv){ return smoothstep(.10, .34, texture(uRub, uv).r); }                      // 1 tam, gdzie tapetę zdarła ręka
  float tear(vec2 p){                                             // < 0: dziura, 0..c: podwinięty papier, dalej: tapeta
    vec2 uv = p / uRes; vec4 s = texture(uSdf, uv), q = texture(uNoise, uv); float n = q.r;
    float L = (s.r - uWeight) / 1.2, K = (s.g - s.b * uRip) / 1.2 + .30 * (1. - smoothstep(0., .10, uRip));
    float f = texture(uRub, uv).r, B = (.5 - f) * .40 + .2 * smoothstep(.06, .0, f);
    return min(max(L, K) + uRough * n * .74, B + uRough * (n * 1.5 + q.a * 1.35)); } // litery rwą się delikatniej, żeby dało się je przeczytać
  void main(){
    vec2 p = gl_FragCoord.xy, uv = p / uRes; vec4 nz = texture(uNoise, uv);
    float e = max(1., uEm * .012), T = tear(p);
    vec2 g = vec2(tear(p + vec2(e, 0.)) - tear(p - vec2(e, 0.)), tear(p + vec2(0., e)) - tear(p - vec2(0., e))); vec2 dir = g / max(length(g), 1e-5);
    float slope = max(length(g) / (2. * e) * uEm * 1.2, .25), px = slope / (uEm * 1.2);   // o ile T rośnie na piksel
    float c = uCurl * nz.g; c = mix(c, uCurl * (.42 + 5.2 * nz.g * smoothstep(-.6, .7, nz.a + nz.r * .6)), hand(uv)); vec3 LG   // przy zdzieraniu ręką pas jest nieregularny i miejscami szeroki
      = normalize(vec3(-.36, .48, .8));
    // światło na ścianie: miękka smuga z prawej, narożniki ciemniejsze
    float ar = uRes.x / uRes.y, beam = smoothstep(-.25, .75, (uv.x - .30) + (uv.y - .5) * .55) * smoothstep(1.55, .75, uv.x + (uv.y - .5) * -.35);
    float lit = mix(1., .20 + .56 * beam, uLight) * (1. - .55 * uLight * smoothstep(.30, .85, length((uv - vec2(.56, .5)) * vec2(min(ar, 1.5) * .7, 1.))));

    vec3 wood = texture(uWood, uv).rgb;                                                  // deski: cień rzuca papier od strony światła
    float h1 = uEm * .040, h2 = uEm * .095; vec2 toL = normalize(vec2(-.60, .80));
    float s1 = smoothstep(-.012, .010, tear(p + toL * h1)), s2 = smoothstep(-.03, .02, tear(p + toL * h2));
    wood *= (1. - .60 * s1) * (1. - .34 * s2); wood *= 1. - .30 * exp(T / .020);

    vec3 wall = texture(uWall, uv).rgb;                                                  // tapeta: cień i uniesienie tuż przy podwinięciu
    float over = T - c; float side = dot(dir, normalize(LG.xy));
    wall *= 1. - .42 * exp(-max(over, 0.) / .016) * (.55 - .45 * side); wall *= 1. + .20 * exp(-pow((over - .016) / .008, 2.)) * max(side, 0.);

    // podwinięty papier: normalna z wysokości, faktura włókien i gruba krawędź
    float x = clamp(T / max(c, 1e-4), 0., 1.), dh = 1.5 * .38 * sqrt(max(1. - x, 0.)) * min(1., .05 / max(c, .012));
    vec3 N = normalize(vec3(dir * dh + .10 * vec2(nz.b, -nz.b), 1.)); float lum = mix(.56, .97, clamp((dot(N, LG) - .45) / .55, 0., 1.));
    vec3 pap = uPaper * lum * (1. + .10 * nz.b); pap *= mix(1., .80, smoothstep(.72, 1., x)); pap = mix(pap, pap * vec3(1., .95, .86), smoothstep(.2, .9, nz.b + .3));
    float rim = smoothstep(.0085, .002, T); pap = mix(pap, uPaper * mix(.58, 1.06, .5 - .5 * side), rim * .85);  // przekrój papieru

    float aP = smoothstep(-px * .7, px * .7, T), aW = smoothstep(-px * .7, px * .7, over);
    vec3 litP = mix(vec3(lit), sqrt(lit) * 1.06 * vec3(1., .935, .82), .85 * uLight);                                     // jasny papier łapie więcej światła niż ściana
    vec3 col = mix(wood * lit * 1.05, mix(pap * litP, wall * lit, aW), aP);
    o = vec4(clamp(col, 0., 1.), 1.); }`;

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

  // ---------- karta graficzna ----------
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  let W = 1, H = 1, k = 1, em = 100, P = null, T = null, fbo = null, floatOK = false, img = null, RW = 1, RH = 1;
  function initGL() {
    const comp = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const prog = (f) => { const p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
    floatOK = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
    const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; };
    P = { noise: prog(NOISE), wall: prog(WALL), wood: prog(WOOD), rub: prog(RUB), draw: prog(DRAW) };
    T = { sdf: tex(), noise: tex(), wall: tex(), wood: tex(), rub: tex(), img: tex() }; fbo = gl.createFramebuffer();
  }
  const into = (t, w, h, float) => { gl.bindTexture(gl.TEXTURE_2D, t);
    if (float && floatOK) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); };
  const use = (p) => { gl.useProgram(p.p); return p.u; };

  // ---------- ściana i litery ----------
  function letters() { // rysuje napis tam, gdzie stoi w HTML, i liczy z niego pole odległości
    const box = root.getBoundingClientRect(), c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }); c.width = W; c.height = H;
    const cells = []; let size = 0, x0 = W, y0 = H, x1 = 0, y1 = 0; g.setTransform(k, 0, 0, k, 0, 0); g.textBaseline = "alphabetic"; g.fillStyle = "#fff";
    for (const el of texts) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const cs = getComputedStyle(node.parentElement), fs = parseFloat(cs.fontSize); size = Math.max(size, fs);
        g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; if ("letterSpacing" in g) g.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
        const re = /\S+/g;
        for (let m = re.exec(node.data); m; m = re.exec(node.data)) {
          range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length); const r = range.getClientRects()[0]; if (!r) continue;
          const word = cs.textTransform === "uppercase" ? m[0].toUpperCase() : cs.textTransform === "lowercase" ? m[0].toLowerCase() : m[0];
          const mt = g.measureText(word), asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent, base = r.top - box.top + (r.height - asc - desc) / 2 + asc;
          g.fillText(word, r.left - box.left, base);
          for (let i = 0; i < m[0].length; i++) { range.setStart(node, m.index + i); range.setEnd(node, m.index + i + 1); const q = range.getClientRects()[0]; if (!q) continue;
            const gm = g.measureText(word[i] || "x"), up = gm.actualBoundingBoxAscent, dn = gm.actualBoundingBoxDescent;
            cells.push({ x: (q.left + q.width / 2 - box.left) * k, y: (base - (up - dn) / 2) * k, r: Math.hypot(q.width, up + dn) * 0.5 * k, l: (q.left - box.left) * k, t: (base - asc) * k, b: (base + desc) * k, rr: (q.right - box.left) * k }); }
          x0 = Math.min(x0, (r.left - box.left) * k); x1 = Math.max(x1, (r.right - box.left) * k); y0 = Math.min(y0, (base - asc) * k); y1 = Math.max(y1, (base + desc) * k);
        }
      }
    }
    em = (size || 0.14 * (H / k)) * k; const data = new Float32Array(W * H * 4); for (let i = 0; i < data.length; i += 4) { data[i] = 9; data[i + 1] = 9; data[i + 2] = 0.5; }
    if (cells.length) {
      const pad = Math.ceil(em * 0.5); x0 = Math.max(0, Math.floor(x0 - pad)); y0 = Math.max(0, Math.floor(y0 - pad)); x1 = Math.min(W, Math.ceil(x1 + pad)); y1 = Math.min(H, Math.ceil(y1 + pad));
      const w = x1 - x0, h = y1 - y0;
      if (w > 2 && h > 2) {
        const src = g.getImageData(x0, y0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = src[i * 4 + 3] / 255;
        const d = distanceField(a, w, h);
        // każdy punkt należy do najbliższej litery, od jej środka rośnie dziura
        for (let y = 0; y < h; y++) { const Y = y + y0; const row = cells.filter((q) => Y > q.t - pad * 2 && Y < q.b + pad * 2);
          for (let x = 0; x < w; x++) { const X = x + x0; let best = null, bd = 1e9;
            for (const q of row) { const dx = X < q.l ? q.l - X : X > q.rr ? X - q.rr : 0, dy = Y < q.t ? q.t - Y : Y > q.b ? Y - q.b : Math.abs(Y - q.y) * 0.01, s = dx * dx + dy * dy; if (s < bd) { bd = s; best = q; } }
            const i = ((H - 1 - Y) * W + X) * 4; data[i] = d[y * w + x] / em; if (best) { data[i + 1] = Math.hypot(X - best.x, Y - best.y) / em; data[i + 2] = best.r / em + 0.16; } } }
      }
    }
    gl.bindTexture(gl.TEXTURE_2D, T.sdf); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.FLOAT, data);
  }
  function bake() {
    if (gl.isContextLost()) return;
    letters(); let u;
    into(T.noise, W, H, true); u = use(P.noise); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uEm, em * 1.2); gl.drawArrays(gl.TRIANGLES, 0, 3);
    into(T.wood, W, H); u = use(P.wood); gl.uniform1f(u.uEm, em * 1.2); gl.uniform3fv(u.uA, hex(o.wood)); gl.drawArrays(gl.TRIANGLES, 0, 3);
    let has = 0, cover = [1, 1];
    if (img) { const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      if (w && h) { gl.bindTexture(gl.TEXTURE_2D, T.img); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); has = 1; const q = Math.max(W / w, H / h); cover = [W / (w * q), H / (h * q)]; } catch (e) { console.warn("tapeta-zrywana: przeglądarka nie pozwala użyć tego obrazu w WebGL (inna domena albo plik z dysku)."); }
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); } }
    into(T.wall, W, H); u = use(P.wall); gl.uniform2f(u.uRes, W, H); gl.uniform3fv(u.uA, hex(o.colors[0])); gl.uniform3fv(u.uB, hex(o.colors[1])); gl.uniform1f(u.uHas, has); gl.uniform2fv(u.uCover, cover);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.img); gl.uniform1i(u.uImg, 1); gl.activeTexture(gl.TEXTURE0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    clearRub(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); wake();
  }
  function clearRub() { RW = Math.round(W * 0.75); RH = Math.round(H * 0.75); into(T.rub, RW, RH, true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }

  function draw() {
    if (gl.isContextLost()) return;
    if (strokes.length) { // dołóż pociągnięcia pędzla
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.rub, 0); gl.viewport(0, 0, RW, RH);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const u = use(P.rub);
      for (const s of strokes) { gl.uniform2f(u.uP0, s[0] * RW, s[1] * RH); gl.uniform2f(u.uP1, s[2] * RW, s[3] * RH); gl.uniform1f(u.uR, s[4] * RH); gl.uniform1f(u.uF, s[5]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.disable(gl.BLEND); strokes.length = 0;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); const u = use(P.draw);
    ["sdf", "noise", "wall", "wood", "rub"].forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[n]); gl.uniform1i(u["u" + n[0].toUpperCase() + n.slice(1)], i); }); gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uEm, em); gl.uniform1f(u.uRip, rip); gl.uniform1f(u.uCurl, o.curl); gl.uniform1f(u.uRough, o.roughness); gl.uniform1f(u.uWeight, o.weight); gl.uniform1f(u.uLight, o.light); gl.uniform3fv(u.uPaper, hex(o.paper));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---------- ruch ----------
  const ease = (x) => { // cubic-bezier(.81, 1.43, .45, .57): szybki początek, przyhamowanie, dokończenie
    if (x <= 0) return 0; if (x >= 1) return 1; let a = 0, b = 1, t = x; const f = (p, q, s) => 3 * (1 - s) * (1 - s) * s * p + 3 * (1 - s) * s * s * q + s * s * s;
    for (let i = 0; i < 20; i++) { t = (a + b) / 2; if (f(0.81, 0.45, t) < x) a = t; else b = t; } return f(1.43, 0.57, t); };
  let time = 0, goal = 0, rip = 0, raf = 0, last = 0, visible = false, dead = false, dirty = true; const strokes = [];
  function frame(now) {
    raf = 0; if (dead) return; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    if (time !== goal) { time = goal > time ? Math.min(goal, time + dt / o.seconds) : Math.max(goal, time - dt / o.seconds); if (reduce) time = goal; rip = ease(time); }
    draw(); dirty = false; if (visible && !document.hidden && (time !== goal || strokes.length)) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { dirty = true; if (!raf && !dead && visible) raf = requestAnimationFrame(frame); }
  const to = (g) => { goal = g; if (reduce) { time = g; rip = g; } wake(); };

  // ---------- pocieranie ----------
  let prev = null, speed = 0, tPrev = 0;
  const onMove = (e) => {
    if (!o.rub) return; const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const q of list.length ? list : [e]) {
      const r = root.getBoundingClientRect(), x = (q.clientX - r.left) / r.width, y = 1 - (q.clientY - r.top) / r.height, now = q.timeStamp || performance.now();
      if (x < -0.05 || x > 1.05 || y < -0.05 || y > 1.05) { prev = null; continue; }
      if (prev && now - tPrev < 250) { const dx = (x - prev[0]) * (r.width / r.height), dy = y - prev[1], len = Math.hypot(dx, dy), dt = Math.max(0.004, (now - tPrev) / 1000);
        speed += (Math.min(1, len / dt / 4) - speed) * (1 - Math.exp(-dt / 0.12)); if (len < 0.0015) continue;
        strokes.push([prev[0], prev[1], x, y, o.brush * (0.4 + 0.55 * speed) * 1.12, 0.75 + 0.25 * speed]); } else speed = 0;
      prev = [x, y]; tPrev = now; }
    if (strokes.length) wake(); };
  const onLeave = () => { prev = null; };

  // ---------- rozmiar i zdarzenia ----------
  function layout() { const r = root.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; k = Math.min(devicePixelRatio || 1, 2, o.maxWidth / r.width); const w = Math.round(r.width * k), h = Math.round(r.height * k);
    if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; } bake(); }
  let timer = 0; const later = () => { if (W < 2) layout(); else { clearTimeout(timer); timer = setTimeout(layout, 120); } };
  const onVis = () => { last = 0; wake(); }, onLost = (e) => e.preventDefault(), onBack = () => { initGL(); bake(); };
  root.addEventListener("pointermove", onMove, { passive: true }); root.addEventListener("pointerleave", onLeave); document.addEventListener("visibilitychange", onVis);
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  initGL();
  if (typeof o.wallpaper === "string") { img = new Image(); if (!/^(data|blob):/.test(o.wallpaper)) img.crossOrigin = "anonymous"; img.onload = () => { if (!dead) bake(); }; img.onerror = () => console.warn("tapeta-zrywana: nie udało się wczytać tapety."); img.src = o.wallpaper; }
  else if (o.wallpaper) { img = o.wallpaper; if (img instanceof HTMLImageElement && !img.complete) img.addEventListener("load", () => { if (!dead) bake(); }, { once: true }); }
  const ro = new ResizeObserver(later); ro.observe(root);
  const io = new IntersectionObserver((en) => { const e = en[en.length - 1]; visible = e.isIntersecting; last = 0; if (o.auto) { if (e.intersectionRatio > 0.45) goal = 1; else if (!visible) goal = 0; } if (visible) wake(); }, { threshold: [0, 0.45, 0.6] }); io.observe(root);
  layout(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) bake(); });

  return {
    play() { time = 0; rip = 0; to(1); }, // wydrzyj od nowa
    close: () => to(0), // złóż litery z powrotem
    clear() { strokes.length = 0; clearRub(); wake(); }, // ułóż tapetę po pocieraniu, litery zostają
    setProgress(p) { goal = time = Math.max(0, Math.min(1, p)); rip = ease(time); wake(); }, // gdy sterujesz przewijaniem, ustaw auto: false
    redraw: layout, // po zmianie treści albo kroju napisu
    destroy() {
      dead = true; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect(); root.removeEventListener("pointermove", onMove); root.removeEventListener("pointerleave", onLeave); document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); root.classList.remove("tear-root"); texts.forEach((t, i) => { t.style.webkitTextFillColor = fills[i]; });
      st.dataset.uses = +st.dataset.uses - 1; if (+st.dataset.uses <= 0) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { tornWallpaper };
