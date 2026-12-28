/**
 * Liście nad stroną
 * Co kilka sekund nad treścią strony przelatuje jeden albo dwa liście. Kołyszą się, zwijają i rzucają miękki cień,
 * a kursor je odpycha i podkręca.
 *
 * Użycie:
 *   <main>Zwykła treść strony, nic w niej nie zmieniasz.</main>
 *   <script src="liscie-nad-strona.js"></script>
 *   <script>fallingLeaves();</script>
 *
 * Płótno leży na stałe nad całym oknem (position: fixed), jest przezroczyste i nie łapie kliknięć, więc linki i pola działają normalnie.
 * Jeden raz na stronę wystarczy. Opcja `beside` z selektorem kolumny tekstu (np. beside: "main") wpuszcza liście tylko na marginesy obok niej,
 * a gdy na marginesach nie ma miejsca (telefon), liście nie startują. Domyślnie lecą wszędzie.
 * Na ciemnej stronie ustaw dim: 0.4. `density` większe od 1 zamienia pojedyncze liście w stały opad (np. 20 liści naraz).
 * Opcja `ground` pozwala liściom osiąść przy dolnej krawędzi okna na 2 do 5 sekund.
 * Bez WebGL2 i przy „ogranicz ruch” nic się nie pokazuje. Gdy karta jest ukryta albo nie leci żaden liść, komponent nic nie rysuje.
 *
 * Mechanizm: 1 jednostka sceny to 1 px strony. Każdy liść ma własną prędkość, wahanie i losowy wiatr, a kursor w pobliżu dodaje mu pęd,
 * który powoli gaśnie. Cień to ten sam liść rzucony w bok i narysowany do osobnego obrazu, żeby cienie nie ciemniały na sobie.
 *
 * Zależności: brak. Jeden plik, jeden kontekst WebGL. Liście są malowane kodem, bez plików graficznych.
 */
function fallingLeaves(options) {
  const o = Object.assign(
    {
      first: 2.5, // pierwszy liść po tylu sekundach
      every: [7, 13], // odstęp między startami w sekundach
      pair: 0.25, // jak często leci drugi zaraz za pierwszym
      pairGap: [0.6, 1.6], // o ile później
      max: 3, // najwięcej liści naraz
      density: 1, // mnożnik liczby liści i częstości startów
      length: [110, 170], // długość liścia w px
      fall: [110, 160], // spadanie w px na sekundę
      sway: [30, 80], // wahanie na boki w px
      wind: [70, 160], // wiatr w px na sekundę, w losową stronę przy każdym starcie
      beside: null, // selektor kolumny tekstu: liście tylko obok niej
      cursor: true, // odpychanie kursorem
      reach: 75, // zapas zasięgu kursora w px (do połowy liścia)
      push: 2500, // siła odpychania
      shadow: true, // cień na stronie
      shadowColor: "#5a3a1e",
      shadowOpacity: 0.22,
      dim: 1, // jasność liści, 0.4 dla ciemnej strony
      ground: false, // osiadanie przy dolnej krawędzi okna
      zIndex: 50, // warstwa płótna
      colors: [ // sześć liści: jasny, średni i ciemny ton oraz nerwy
        ["#fa3322", "#ee1c1c", "#c80f1c", "#7d0a16"], ["#ffc23a", "#ffa11e", "#f07a14", "#a8560f"], ["#fb7420", "#ee4416", "#cf2414", "#7a180d"],
        ["#dc2032", "#c01226", "#970f22", "#580812"], ["#ffb52e", "#fb8c1a", "#e2520f", "#97380d"], ["#ff8a22", "#ec4d18", "#c21a16", "#6d120d"]],
    },
    options || {}
  );
  const nothing = { spawn() {}, destroy() {} };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return nothing;
  const canvas = document.createElement("canvas"), gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return nothing;
  if (o.beside && !document.querySelector(o.beside)) console.warn("liscie-nad-strona: nie ma elementu " + o.beside + " z opcji beside, liście polecą wszędzie.");
  let st = document.getElementById("fleaf-style");
  if (!st) { st = document.createElement("style"); st.id = "fleaf-style"; st.dataset.uses = "0"; st.textContent = ":where(.fleaf-canvas){position:fixed;inset:0;width:100%;height:100%;display:block;pointer-events:none}"; document.head.insertBefore(st, document.head.firstChild); }
  st.dataset.uses = +st.dataset.uses + 1; canvas.className = "fleaf-canvas"; canvas.style.zIndex = o.zIndex; canvas.setAttribute("aria-hidden", "true"); document.body.appendChild(canvas);

  // Sześć malowanych liści (3 na 2), liczonych raz na karcie graficznej do jednej tekstury z mipmapami.
  const BEND = `
    // wygięcie blaszki: kołyska, zwijanie boków kątem curl i falowanie wzdłuż (ph to faza)
    vec3 blade(vec2 p, float curl, float ph){ float x = p.x * .50, y = p.y;
      float wave = (y * y * 4. * sin(ph) + sin(y * 3.5 + ph * 1.3) * .35) * .16;
      return vec3(x * cos(curl), y, x * x * .25 * 4. + sqrt(x * x + .002) * sin(curl) + wave); }
    vec3 bladeN(vec2 p, float curl, float ph){ vec3 a = blade(p, curl, ph); return normalize(cross(blade(p + vec2(.04, 0.), curl, ph) - a, blade(p + vec2(0., .04), curl, ph) - a)); }
    mat3 rx(float a){ float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
    mat3 ry(float a){ float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
    mat3 rz(float a){ float c = cos(a), s = sin(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }`;
  const SHADE = `
    vec3 shade(vec3 c, vec3 N, bool front){ vec3 L = normalize(vec3(-.42, .70, .60)); if (!front) N = -N;       // światło z dwóch stron, tył prześwituje
      c *= mix(.80, 1.20, smoothstep(-.3, .8, dot(N, L))) * (1. + .34 * smoothstep(0., 1., dot(-N, L)));
      if (!front) c = mix(vec3(dot(c, vec3(.299, .587, .114))), c, .88) * vec3(1.03, .93, .86); return c; }`;
  function paintAtlas(gl, prog, colors) {
    const PAINT = `#version 300 es
    precision highp float; out vec4 o; uniform vec2 uRes; uniform vec3 uK[24]; uniform vec4 uSh[6];
    float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
        return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y) * 2. - 1.; }
      float fbm(vec2 p, int n){ float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
    // Liść: uv.x w poprzek (0..1), uv.y od ogonka (0) do czubka (1). Zwraca kolor i krycie.
      // s: ziarno losowe, k0..k2: jasny, średni i ciemny ton, kv: nerwy, sh: (szerokość, ząbki, liczba ząbków, udział jasnego tonu)
      vec4 leaf(vec2 uv, float s, vec3 k0, vec3 k1, vec3 k2, vec3 kv, vec4 sh, float px){
        const float STEM = .14;
        float t = (uv.y - STEM) / (1. - STEM);                    // 0 u nasady blaszki, 1 na czubku
        float mid = .012 * sin(t * 5. + s) + .02 * (1. - t) * t;    // nerw główny jest lekko wygięty
        float x = uv.x - .5 - mid, side = x < 0. ? -1. : 1., a = abs(x) * 2.;
        float rnd = hash(vec2(s, side + 3.));
        // obrys: jajowaty, zwężony przy nasadzie, z wyciągniętym czubkiem
        float tt = clamp(t, 0., 1.);
        float w = pow(sin(3.14159 * pow(tt, .70)), .66) * mix(.35, 1., smoothstep(-.03, .13, tt)) * mix(1., mix(.26, 1., smoothstep(1., .80, tt)), .80);
        w *= sh.x * (1. + .06 * sin(tt * 9. + s * 3. + side));
        w += .012 * smoothstep(1., .97, tt);
        // ząbki: pochylone ku czubkowi, duże i drobne, każdy trochę inny
        float ts = tt - a * .10;
        float n1 = sh.z, p1 = ts * n1 + rnd * 7. + .35 * noise(vec2(tt * 9., s + side * 4.));
        float c1 = floor(p1), f1 = p1 - c1, h1 = hash(vec2(c1, s * 1.7 + side));
        float n2 = sh.z * 2.7, p2 = ts * n2 + rnd * 3., c2 = floor(p2), f2 = p2 - c2, h2 = hash(vec2(c2, s + side * 2.));
        float edge = smoothstep(.02, .2, tt) * smoothstep(1., .9, tt);
        float saw1 = pow(f1, 1.4) * smoothstep(1., .93, f1), saw2 = pow(f2, 1.3) * smoothstep(1., .9, f2);
        w += edge * sh.y * (saw1 * (.45 + .75 * h1) - .45 + saw2 * (.35 + .45 * h2)) * mix(.55, 1., smoothstep(.0, .35, tt));
        float tear = step(.9, h1) * smoothstep(.5, .0, abs(f1 - .1)) * edge; // co któryś ząbek głębiej naddarty
        w -= tear * sh.y * 1.1;
        float al = smoothstep(px, -px, a - w) * step(0., t) * step(t, 1.);

        // nerwy boczne: ruszają z nerwu głównego i uginają się ku czubkowi
        float rel = a / max(w, .02);
        float N = 7.5;
        float g = a * .30 + a * a * .20;                             // o ile nerw jest dalej niż miejsce, z którego wyszedł
        float org = t - g + .012 * noise(vec2(a * 9. + s, t * 6. + side * 9.));
        float vi = org * N + rnd * .7, vc = floor(vi), vf = vi - vc;
        float vd = abs(vf - .5) / N * .78;
        float alive = step(.03, org) * step(org, .86);
        float lat = smoothstep(.0052 * (1. - rel * .75) + px, .0008, vd) * alive * (1. - smoothstep(.62, .96, rel));
        // cienkie odnogi między nerwami
        float bi = (t - g * .4) * N * 3.1 + a * 7. * side, bd = abs(fract(bi + .3 * noise(vec2(t * 30., a * 24.))) - .5);
        float sub = smoothstep(.06, .0, bd) * smoothstep(.1, .3, rel) * (1. - smoothstep(.8, 1., rel)) * .35;
        float mw = mix(.017, .0035, tt), mainV = smoothstep(mw + px, mw * .35, a) * step(0., t);

        // plamy barw: szum rozciągnięty wzdłuż nerwów, z poszarpanym, pędzlowym brzegiem
        vec2 q = vec2(vi * .62, a * 1.9 + side * 5.);
        float jag = .17 * noise(uv * vec2(11., 19.) + s) + .085 * noise(uv * vec2(29., 54.)) + .05 * noise(uv * vec2(70., 130.));
        float cell = hash(vec2(vc, side * 7. + s)) * 2. - 1.;
        float f = .95 * noise(q * vec2(1., 1.1) + s * 11.) + .30 * cell + .4 * noise(vec2(t * 3. + s * 5., side * 2. + rel)) + jag;
        float rim = smoothstep(.35, 1.05, rel + jag * .8) * .75 + smoothstep(.34, .0, t) * .55 * smoothstep(.0, .5, rel);
        float light = f * .75 + (rim - .42) + (sh.w - .5) * 2.;
        vec3 c = mix(k2, k1, smoothstep(-.20, -.17, light));
        c = mix(c, k0, smoothstep(.30, .33, light));
        c = mix(c, mix(k1, k2, .45), smoothstep(-.42, -.40, light) * (1. - smoothstep(-.24, -.21, light)) * .55); // ton pośredni przy szwie
        // wewnątrz plam: przejście ku nerwom, prześwity między nerwami i drobne ziarno farby
        float glow = sin(clamp(vf, 0., 1.) * 3.1416);
        c *= .90 + .13 * glow * smoothstep(.02, .3, rel);
        c = mix(c, c * vec3(1.10, 1.16, 1.12) + vec3(.035, .02, 0.), smoothstep(.15, .7, noise(uv * vec2(17., 26.) + s * 3.)) * .55);
        c *= 1. + .05 * noise(uv * vec2(140., 260.)) + .035 * noise(vec2(vi * 40., rel * 5.));
        c *= mix(1., .80, smoothstep(.35, .0, rel) * smoothstep(1.1, .2, t) * .5);
        c = mix(c, kv, clamp(lat * .62 + sub * .30, 0., 1.));
        c = mix(c, kv * 1.5, smoothstep(.022, .008, abs(vd - .009)) * lat * .2);
        c = mix(c, kv, mainV * .92);
        c *= 1. - .16 * smoothstep(.90, 1.0, rel);

        // ogonek
        float sx = uv.x - .5 - .012 * sin(s) + .10 * pow(max(0., STEM - uv.y) / STEM, 1.7) * (hash(vec2(s, 2.)) > .5 ? 1. : -1.);
        float sw = mix(.0045, .0088, smoothstep(0., STEM, uv.y)) + .004 * smoothstep(.02, .0, uv.y);
        float st = smoothstep(px * .5 + .001, -px * .5, abs(sx) - sw) * step(.004, uv.y) * step(uv.y, STEM + .02);
        c = mix(c, kv * (1.05 + .8 * smoothstep(-sw, sw, -sx)), st * (1. - al));
        return vec4(clamp(c, 0., 1.), max(al, st));
      }
    void main(){ vec4 s = vec4(0.);
      for (int k = 0; k < 4; k++) { vec2 f = (gl_FragCoord.xy + (vec2(k & 1, k >> 1) - .5) * .5) / uRes * vec2(3., 2.); ivec2 c = ivec2(floor(f)); int i = clamp(c.x + c.y * 3, 0, 5); vec2 uv = (fract(f) - .5) * 1.04 + .5;
        vec4 q = leaf(uv, float(i) * 3.1 + 1.3, uK[i * 4], uK[i * 4 + 1], uK[i * 4 + 2], uK[i * 4 + 3], uSh[i], 3. / uRes.x); s += vec4(q.rgb * q.a, q.a); }
      o = s / 4.; }`;
    const FULL = "#version 300 es\nvoid main(){ vec2 a = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(a * 2. - 1., 0., 1.); }";
    const w = 3 * 400, h = 2 * 768, p = prog(FULL, PAINT), t = gl.createTexture(), fb = gl.createFramebuffer(), hex = (q) => { const n = parseInt(q.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.useProgram(p.p);
    gl.uniform2f(p.u.uRes, w, h); gl.uniform3fv(p.u.uK, colors.flat().flatMap(hex)); gl.uniform4fv(p.u.uSh, [[0.84, 0.03, 20, 0.45], [0.72, 0.022, 26, 0.52], [0.88, 0.05, 17, 0.55], [0.66, 0.02, 28, 0.42], [0.80, 0.04, 19, 0.5], [0.92, 0.06, 15, 0.48]].flat());
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteProgram(p.p); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); return t;
  }
  function leafMesh(gl, nx, ny) { // siatka jednego liścia, x i y od -0,5 do 0,5
    const v = [], ix = []; for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) v.push(x / nx - 0.5, y / ny - 0.5);
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x, b = a + 1, c = a + nx + 1; ix.push(a, b, c, b, c + 1, c); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); return ix.length;
  }
  function linker(gl) { // kompilacja shaderów i adresy uniformów
    const comp = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
    return (v, f) => { const p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, v)); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, "p"); gl.bindAttribLocation(p, 1, "aA"); gl.bindAttribLocation(p, 2, "aB"); gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace("[0]", "")] = gl.getUniformLocation(p, a); } return { p, u }; };
  }

  const VERT = `#version 300 es
  precision highp float; in vec2 p; out vec2 vUv; out vec3 vN; uniform vec2 uView; uniform vec4 uPos; uniform vec3 uRotA; uniform vec4 uForm; uniform float uCast;${BEND}
  void main(){ vec3 q = blade(p, uForm.x, uForm.y), n = bladeN(p, uForm.x, uForm.y); q.x *= uForm.z / .50; vUv = p + .5;
    mat3 R = rz(uRotA.z) * ry(uRotA.y) * rx(uRotA.x); vec3 w = R * q * uPos.w; vN = R * n;
    if (uCast > 0.) { float h = w.z + uCast; w = vec3(w.x + .30 * h, w.y - .45 * h, 0.); }                      // cień: rzut na stronę z góry po lewej
    w.xy += uPos.xy; float D = uView.y * 1.6;                                                             // kamera tak daleko, żeby 1 jednostka była 1 px
    gl_Position = vec4((w.xy / uView * 2. + vec2(-1., 1.)) * 1., 0., 1.); float k = D / (D - w.z); vec2 c = uPos.xy / uView * 2. + vec2(-1., 1.); gl_Position.xy = c + (gl_Position.xy - c) * k; }`;
  const LEAF = `#version 300 es
  precision highp float; in vec2 vUv; in vec3 vN; out vec4 o; uniform sampler2D uAtlas; uniform float uKind, uCast, uDim, uAlpha;${SHADE}
  void main(){ vec4 t = texture(uAtlas, (vUv + vec2(mod(uKind, 3.), floor(uKind / 3.))) / vec2(3., 2.), uCast > 0. ? 1.5 + uCast * .012 : -.6);
    if (uCast > 0.) { o = vec4(t.a * uAlpha); return; } if (t.a < .02) discard;
    float a = clamp((t.a - .5) / max(fwidth(t.a), .02) + .5, 0., 1.) * uAlpha; vec3 c = shade(t.rgb / t.a, normalize(vN), gl_FrontFacing) * uDim; o = vec4(c * a, a); }`;
  const FULL = `#version 300 es
  out vec2 vUv; void main(){ vec2 a = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vUv = a; gl_Position = vec4(a * 2. - 1., 0., 1.); }`;
  const SHADOW = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uMask; uniform vec4 uTint; uniform vec2 uTexel;
  void main(){ float a = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) a += texture(uMask, vUv + vec2(x, y) * uTexel * 1.6).r * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.); a = a / 16. * uTint.a; o = vec4(uTint.rgb * a, a); }`;

  let P, atlas, count = 0, mask = null, fbo = null, W = 1, H = 1, k = 1, MW = 1, MH = 1; const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  function initGL() { const prog = linker(gl); atlas = paintAtlas(gl, prog, o.colors); P = { leaf: prog(VERT, LEAF), shadow: prog(FULL, SHADOW) }; count = leafMesh(gl, 8, 20); mask = gl.createTexture(); fbo = gl.createFramebuffer(); size(); }
  function size() {
    W = innerWidth; H = innerHeight; k = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); if (gl.isContextLost()) return;
    MW = Math.max(1, canvas.width >> 1); MH = Math.max(1, canvas.height >> 1); gl.bindTexture(gl.TEXTURE_2D, mask); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, MW, MH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); wake();
  }

  // ---------- liście: narodziny i ruch ----------
  const rnd = (a, b) => a + (b - a) * Math.random(), leaves = []; let kind = (Math.random() * 6) | 0, gust = 0, nextAt = o.first, later = [], clock = 0, timer = 0;
  const limit = () => Math.max(1, Math.round(o.max * o.density));
  function lane() { // gdzie wolno zacząć: cała szerokość albo margines obok kolumny
    const el = o.beside && document.querySelector(o.beside); if (!el) return [0, W];
    const r = el.getBoundingClientRect(), L = [0, r.left], R = [r.right, W], ok = [L, R].filter((q) => q[1] - q[0] > 120); return ok.length ? ok[(Math.random() * ok.length) | 0] : null;
  }
  function spawn(x, y) {
    if (leaves.length >= limit()) return; const q = lane(); if (!q) return; const len = rnd(...o.length), t = Math.random() < 0.5 ? -1 : 1, w = o.beside ? 0.25 : 1;
    kind = (kind + 1 + ((Math.random() * 5) | 0)) % 6; const drift = (gust * w || 0) + rnd(-20, 20), fall = rnd(...o.fall), over = (H / fall) * drift; // start tak, żeby liść przeciął środek ekranu, a nie uciekł bokiem
    leaves.push({ x: x != null ? x : o.beside ? rnd(q[0] + 30, q[1] - 30) : rnd(q[0] - Math.max(0, over) * 0.7, q[1] - Math.min(0, over) * 0.7), y: y != null ? -y : len * 0.8, len, wide: rnd(0.43, 0.54), fall, drift, sway: rnd(...o.sway), rate: rnd(1, 1.8), f: Math.random() * 6.283, t: 0, vx: 0, vy: 0, spin: 0, turn: Math.random() * 6.283 * t, h: rnd(30, 80), kind, a: 1, rest: 0 });
    wake();
  }
  function plan() { // wywoływane przez zegar, także gdy nic nie leci
    clearTimeout(timer); if (dead || document.hidden) return; const now = performance.now() / 1000; if (!clock) clock = now; const el = now - clock;
    later = later.filter((t) => { if (el < t) return true; spawn(); return false; });
    if (el >= nextAt) { gust = rnd(...o.wind) * (Math.random() < 0.5 ? -1 : 1); spawn(); if (Math.random() < o.pair) later.push(el + rnd(...o.pairGap)); nextAt = el + rnd(...o.every) / Math.max(0.1, o.density); }
    timer = setTimeout(plan, Math.max(60, (Math.min(nextAt, ...later) - el) * 1000));
  }

  // ---------- kursor ----------
  let mx = -9999, my = 0, mvx = 0, mvy = 0, px = null, py = 0, touched = 0;
  const onMove = (e) => { mx = e.clientX; my = e.clientY; if (px === null) { px = mx; py = my; } touched = performance.now(); }, onOut = (e) => { if (!e.relatedTarget) { mx = -9999; px = null; mvx = mvy = 0; } };
  function step(dt) {
    if (px !== null) { const s = 1 - Math.exp(-18 * dt), lim = (v) => Math.max(-2400, Math.min(2400, v)); mvx += (lim((mx - px) / dt) - mvx) * s; mvy += (lim((my - py) / dt) - mvy) * s; px = mx; py = my; }
    for (let i = leaves.length - 1; i >= 0; i--) {
      const l = leaves[i]; l.t += dt; const sx = Math.sin(l.f + l.t * l.rate) * l.sway, cx = l.x + sx, cy = -l.y;
      if (o.cursor && mx > -9000) { const r = l.len / 2 + o.reach, dx = cx - mx, dy = cy - my, d = Math.hypot(dx, dy);
        if (d < r) { let w = 1 - d / r; w = w * w * (3 - 2 * w); const n = Math.max(d, 1); l.vx += ((dx / n) * o.push + 7 * mvx) * w * dt; l.vy += ((dy / n) * o.push + 7 * mvy) * w * dt; const v = Math.hypot(l.vx, l.vy); if (v > 1100) { l.vx *= 1100 / v; l.vy *= 1100 / v; }
          l.spin += (0.015 * w * dt * 60 * (dx * mvy - dy * mvx)) / r / 60; l.spin = Math.max(-9, Math.min(9, l.spin)); if (l.rest) l.rest = 0; } }
      const g = Math.exp(-0.9 * dt); l.vx *= g; l.vy *= g; l.spin *= g; l.turn -= l.spin * dt;
      const floor = o.ground && -l.y > H - l.len * 0.16 && Math.abs(l.vy) < 60;
      if (floor) { if (!l.rest) l.rest = l.t + rnd(2, 5); l.f -= l.rate * dt; if (l.t > l.rest) l.a -= dt * 1.5; } else { l.x += (l.drift + l.vx) * dt; l.y -= (l.fall + l.vy) * dt; }
      if (-l.y > H + l.len * 1.3 || l.y > l.len * 6 || l.x < -W * 1.2 || l.x > W * 2.2 || l.a <= 0) leaves.splice(i, 1);
    }
  }

  // ---------- rysowanie ----------
  function one(l, cast) {
    const u = P.leaf.u; gl.uniform4f(u.uPos, l.x + Math.sin(l.f + l.t * l.rate) * l.sway, l.y, 0, l.len * 1.12); gl.uniform3f(u.uRotA, -0.35 + (l.rest ? 0.2 : 0.35 * Math.sin(l.t * 0.9 + l.f)), 0.55 * Math.sin(l.t * l.rate * 0.8 + l.f * 2), 0.6 * Math.cos(l.f + l.t * l.rate) + l.turn);
    gl.uniform4f(u.uForm, 0.3 + 0.4 * Math.sin(l.t * 2.2 + l.f), l.t * 1.3 + l.f, l.wide, 0); gl.uniform1f(u.uKind, l.kind); gl.uniform1f(u.uCast, cast ? l.h * (l.rest ? 0.12 : 1) : 0); gl.uniform1f(u.uAlpha, Math.max(0, l.a)); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  }
  function draw() {
    if (gl.isContextLost()) return; gl.enable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.activeTexture(gl.TEXTURE0);
    const u = P.leaf.u, set = () => { gl.useProgram(P.leaf.p); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(u.uAtlas, 0); gl.uniform2f(u.uView, W, H); gl.uniform1f(u.uDim, o.dim); };
    if (o.shadow && leaves.length) { gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mask, 0); gl.viewport(0, 0, MW, MH); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); set(); for (const l of leaves) one(l, true); gl.blendEquation(gl.FUNC_ADD); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (!leaves.length) return;
    if (o.shadow) { gl.useProgram(P.shadow.p); gl.bindTexture(gl.TEXTURE_2D, mask); gl.uniform1i(P.shadow.u.uMask, 0); gl.uniform2f(P.shadow.u.uTexel, 1 / MW, 1 / MH); gl.uniform4f(P.shadow.u.uTint, ...hex(o.shadowColor), o.shadowOpacity); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    set(); for (const l of leaves) one(l, false);
  }
  let raf = 0, last = 0, dead = false;
  function frame(now) { raf = 0; if (dead) return; const dt = last ? Math.min(0.05, Math.max(0.001, (now - last) / 1000)) : 0.016; last = now; step(dt); draw(); if (leaves.length && !document.hidden) raf = requestAnimationFrame(frame); else last = 0; }
  function wake() { if (!raf && !dead && !document.hidden) raf = requestAnimationFrame(frame); }

  let away = 0; const onVis = () => { last = 0; if (document.hidden) { away = performance.now() / 1000; clearTimeout(timer); } else { if (clock && away) clock += performance.now() / 1000 - away; away = 0; plan(); if (leaves.length) wake(); } };
  const onLost = (e) => e.preventDefault(), onBack = () => { initGL(); };
  addEventListener("pointermove", onMove, { passive: true }); addEventListener("pointerout", onOut, { passive: true }); addEventListener("resize", size); document.addEventListener("visibilitychange", onVis);
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  initGL(); if (!document.hidden) plan();

  return {
    spawn: (x, y) => { if (!gust) gust = rnd(...o.wind) * (Math.random() < 0.5 ? -1 : 1); spawn(x, y); }, // wypuść liść teraz, opcjonalnie z miejsca (x, y) w px okna
    destroy() {
      dead = true; cancelAnimationFrame(raf); clearTimeout(timer); leaves.length = 0; removeEventListener("pointermove", onMove); removeEventListener("pointerout", onOut); removeEventListener("resize", size); document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack); const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove();
      st.dataset.uses = +st.dataset.uses - 1; if (+st.dataset.uses <= 0) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { fallingLeaves };
