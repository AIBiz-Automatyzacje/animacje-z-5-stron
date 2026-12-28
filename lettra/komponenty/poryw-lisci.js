/**
 * Poryw liści
 * Przy przewijaniu przez scenę przelatuje chmara jesiennych liści: bliskie są wielkie i szybkie, dalekie małe i niebieskawe.
 * Przewinięcie w górę cofa poryw, a gdy strona stoi, liście wiszą w miejscu i dalej się kołyszą.
 *
 * Użycie:
 *   <div id="tor" style="height:350vh">
 *     <section id="scena" style="position:sticky;top:0;height:100vh;overflow:hidden;background:#1a86f0">
 *       <h2 style="padding:20vh 10vw;color:#fff">Treść sekcji zostaje pod liśćmi</h2>
 *     </section>
 *   </div>
 *   <script src="poryw-lisci.js"></script>
 *   <script>leafGust(document.getElementById("scena"), { track: document.getElementById("tor") });</script>
 *
 * Płótno jest przezroczyste, leży nad treścią sekcji i nie łapie kliknięć. Tło (niebo, zdjęcie, kolor) i treść należą do Ciebie.
 * Postęp liczy się z przewinięcia elementu `track` (wysoka sekcja z przypiętym środkiem), im szybciej przewijasz, tym szybciej lecą.
 * Bez `track` sterujesz sam przez setProgress(0..1). Na początku i na końcu trasy scena jest pusta.
 * W środku trasy czas zwalnia, więc poryw na chwilę zawisa. Równy przelot dostaniesz z opcją slowTo: 1.
 * Na ekranie węższym niż 700 px liści jest o połowę mniej. Bez WebGL2 liści nie ma, zostaje sama sekcja.
 * Przy „ogranicz ruch” widać nieruchomy układ liści, taki sam przez całą trasę (opcja `stillAt`).
 *
 * Mechanizm: wszystkie liście to jedna siatka powtórzona 320 razy. Położenie każdego wynika z postępu i jego stałych losowych liczb,
 * dlatego ruch da się dokładnie cofnąć. Osobny zegar kołysze i zwija blaszki. Dalekie listki mają kształt klonu. Liście są malowane kodem, bez plików graficznych.
 *
 * Zależności: brak. Jeden plik, jeden kontekst WebGL.
 */
function leafGust(root, options) {
  const o = Object.assign(
    {
      track: null, // wysoki element, z którego przewinięcia liczymy postęp
      hold: 0, // postój na końcu, w wysokościach okna
      count: 320, // liczba liści
      depth: [1.6, 22], // najbliższy i najdalszy liść
      size: [0.24, 0.48], // długość liścia w tej samej jednostce
      haze: "#9cc3ee", // barwa oddalenia
      hazeMax: 0.35, // ile jej dostaje najdalszy liść
      tint: "#f79a92", // różowe rozjaśnienie dalekich listków
      tintMax: 0.5, // jego siła
      curl: [0.12, 0.26], // zwinięcie blaszki w radianach: stałe i zmienne
      slowAt: 0.49, // środek zwolnienia, część trasy
      slowRange: 0.18, // promień zwolnienia
      slowTo: 0.06, // najmniejsze tempo, 1 wyłącza zwolnienie
      softNear: 1, // rozmycie liści tuż przy kamerze, 0 wyłącza
      seed: 7, // inny układ porywu
      follow: 8, // jak szybko scena dogania przewijanie (na sekundę)
      colors: [ // sześć liści i dwa listki klonu: jasny, średni i ciemny ton oraz nerwy
        ["#f2281e", "#dc1a1a", "#b0101a", "#640813"], ["#ffbe3a", "#f99a20", "#e87416", "#a4500f"], ["#f8a424", "#ec5a16", "#c41c14", "#6d100c"],
        ["#d01c2c", "#a81224", "#7d1020", "#44060f"], ["#f4b83a", "#e8641a", "#c8161c", "#7a1a0e"], ["#ff8a22", "#ee4d18", "#c21a16", "#6d120d"],
        ["#ff9a4a", "#f0452e", "#d62424", "#8f1418"], ["#ffb04a", "#f4603a", "#e0322a", "#96201a"]],
      stillAt: [0.3, 2], // przy „ogranicz ruch”: chwila porywu (część trasy) i zegara (sekundy), którą widać jako nieruchomy układ
      onProgress: null, // funkcja (postep) przy każdej zmianie, 0..1
    },
    options || {}
  );
  if (!root) { console.warn("poryw-lisci: nie znaleziono elementu sceny."); return null; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return { setProgress(p) { if (o.onProgress) o.onProgress(p); }, destroy() {} };
  let st = document.getElementById("gust-style");
  if (!st) { st = document.createElement("style"); st.id = "gust-style"; st.dataset.uses = "0";
    st.textContent = ":where(.gust-canvas){position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1}"; document.head.insertBefore(st, document.head.firstChild); }
  st.dataset.uses = +st.dataset.uses + 1;
  const hadPos = root.style.position; if (getComputedStyle(root).position === "static") root.style.position = "relative";
  canvas.className = "gust-canvas"; canvas.setAttribute("aria-hidden", "true"); root.appendChild(canvas);

  // Sześć malowanych liści i dwa listki klonu (4 na 2), liczonych raz na karcie graficznej do jednej tekstury z mipmapami.
  const BEND = `
    // wygięcie blaszki: kołyska, zwijanie boków kątem curl i falowanie wzdłuż (ph to faza)
    vec3 blade(vec2 p, float wide, float curl, float ph){ float x = p.x * wide, y = p.y;
      float wave = (y * y * 4. * sin(ph) + sin(y * 3.5 + ph * 1.3) * .35) * .10;
      return vec3(x * cos(curl), y, x * x * .25 + sqrt(x * x + .002) * sin(curl) + wave); }
    vec3 bladeN(vec2 p, float wide, float curl, float ph){ vec3 a = blade(p, wide, curl, ph); return normalize(cross(blade(p + vec2(.04, 0.), wide, curl, ph) - a, blade(p + vec2(0., .04), wide, curl, ph) - a)); }
    mat3 rx(float a){ float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
    mat3 ry(float a){ float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
    mat3 rz(float a){ float c = cos(a), s = sin(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }`;
  const SHADE = `
    vec3 shade(vec3 c, vec3 N, bool front){ vec3 L = normalize(vec3(-.42, .70, .60)); if (!front) N = -N;       // światło z dwóch stron, tył prześwituje
      c *= mix(.80, 1.20, smoothstep(-.3, .8, dot(N, L))) * (1. + .34 * smoothstep(0., 1., dot(-N, L)));
      if (!front) c = mix(vec3(dot(c, vec3(.299, .587, .114))), c, .88) * vec3(1.03, .93, .86); return c; }`;
  function paintAtlas(gl, prog, colors) {
    const PAINT = `#version 300 es
    precision highp float; out vec4 o; uniform vec2 uRes; uniform vec3 uK[32]; uniform vec4 uSh[6];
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
        float jag = .15 * noise(uv * vec2(6., 10.) + s) + .060 * noise(uv * vec2(17., 31.)) + .022 * noise(uv * vec2(60., 110.));
        float cell = hash(vec2(vc, side * 7. + s)) * 2. - 1.;
        float f = .80 * noise(q * vec2(.72, .80) + s * 11.) + .24 * cell + .45 * noise(vec2(t * 2.4 + s * 5., side * 2. + rel * .7)) + jag; // kilka dużych plam zamiast wielu wysepek
        float rim = smoothstep(.35, 1.05, rel + jag * .8) * .75 + smoothstep(.34, .0, t) * .55 * smoothstep(.0, .5, rel);
        float light = f * .75 + (rim - .42) + (sh.w - .5) * 2.;
        vec3 c = mix(k2, k1, smoothstep(-.20, -.17, light));
        c = mix(c, k0, smoothstep(.30, .33, light));
        c = mix(c, mix(k1, k2, .55), smoothstep(-.46, -.38, light) * (1. - smoothstep(-.26, -.20, light)) * .45); // ton pośredni przy szwie
        // wewnątrz plam: przejście ku nerwom, prześwity między nerwami i drobne ziarno farby
        float glow = sin(clamp(vf, 0., 1.) * 3.1416);
        c *= .90 + .13 * glow * smoothstep(.02, .3, rel);
        c = mix(c, c * vec3(1.10, 1.16, 1.12) + vec3(.035, .02, 0.), smoothstep(.0, .8, noise(uv * vec2(5., 8.) + s * 3.)) * .5);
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
    // listek klonu: pięć klap z zębami, środek jaśniejszy
    vec4 maple(vec2 uv, float s, vec3 k0, vec3 k1, vec3 k2, vec3 kv, float px){ vec2 p = (uv - vec2(.5, .44)) * 2.; p.y = -p.y; float d = .20 - length(p), vein = 9.;
      for (int i = 0; i < 5; i++) { float j = hash(vec2(float(i), s)) - .5, a = (i == 0 ? 0. : i == 1 ? .95 : i == 2 ? -.95 : i == 3 ? 1.98 : -1.98) + j * .16, L = (i == 0 ? .92 : i < 3 ? .86 : .56) * (1. + j * .14);
        vec2 dir = vec2(sin(a), -cos(a)); dir.y = -dir.y; vec2 q = vec2(dot(p, dir), dot(p, vec2(-dir.y, dir.x))) / L; float t = clamp(q.x, 0., 1.), tooth = fract(t * 2.6 + .12);
        float w = pow(1. - t, .85) * (.17 + .30 * tooth * smoothstep(1., .82, tooth)) + .05 * (1. - t); float e = min(w - abs(q.y), min(q.x + .04, 1. - q.x)) * L; if (e > d) d = e; if (q.x > 0. && q.x < .9) vein = min(vein, abs(q.y) * L / (1.1 - q.x)); }
      float al = smoothstep(-px, px, d), r = length(p); vec3 c = mix(k0, k1, smoothstep(.08, .42, r + .10 * noise(p * 5. + s))); c = mix(c, k2, smoothstep(.45, .85, r + .14 * noise(p * 4. + s + 5.)));
      c *= .94 + .10 * noise(p * 9.); c = mix(c, kv, smoothstep(.022, .006, vein) * .55);
      float sx = p.x - .10 * p.y * p.y * (p.y < 0. ? 1. : 0.), st = smoothstep(px, -px, abs(sx) - .022) * step(p.y, -.05) * step(-1.05, p.y); c = mix(c, kv, st * (1. - al)); return vec4(c, max(al, st)); }
    void main(){ vec4 s = vec4(0.);
      for (int k = 0; k < 4; k++) { vec2 f = (gl_FragCoord.xy + (vec2(k & 1, k >> 1) - .5) * .5) / uRes * vec2(4., 2.); ivec2 c = ivec2(floor(f)); int i = clamp(c.x + c.y * 4, 0, 7); vec2 uv = (fract(f) - .5) * 1.04 + .5;
        vec4 q = i > 5 ? maple(uv, float(i), uK[i * 4], uK[i * 4 + 1], uK[i * 4 + 2], uK[i * 4 + 3], 6. / uRes.x) : leaf(uv, float(i) * 3.1 + 1.3, uK[i * 4], uK[i * 4 + 1], uK[i * 4 + 2], uK[i * 4 + 3], uSh[i], 4. / uRes.x); s += vec4(q.rgb * q.a, q.a); }
      o = s / 4.; }`;
    const FULL = "#version 300 es\nvoid main(){ vec2 a = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(a * 2. - 1., 0., 1.); }";
    const w = 4 * 400, h = 2 * 768, p = prog(FULL, PAINT), t = gl.createTexture(), fb = gl.createFramebuffer(), hex = (q) => { const n = parseInt(q.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.useProgram(p.p);
    gl.uniform2f(p.u.uRes, w, h); gl.uniform3fv(p.u.uK, colors.flat().flatMap(hex)); gl.uniform4fv(p.u.uSh, [[0.88, 0.022, 20, 0.42], [0.86, 0.02, 24, 0.56], [0.92, 0.04, 17, 0.60], [0.84, 0.018, 26, 0.42], [0.90, 0.03, 19, 0.54], [0.94, 0.045, 15, 0.50]].flat());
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
  precision highp float; in vec2 p; in vec4 aA, aB; out vec2 vUv; out vec3 vN; flat out float vZ, vKind;
  uniform float uP, uTime, uFoc, uAr; uniform vec2 uSize, uCurl;${BEND}
  float face(float a){ return a - .40 * sin(2. * a); }                     // obrót zwalnia, gdy widać płaską blaszkę, a przyspiesza na kancie
  void main(){ float h1 = aA.x, h2 = aA.y, h3 = aA.z, h4 = aA.w, h5 = aB.x, z = aB.y;                    // stałe losowe liścia i jego głębokość
    float near = smoothstep(8., 1.6, z), T = mix(.34, .14, near), a = clamp((uP - .85 * pow(h2, 1.15)) / T, 0., 1.);
    float kind = h1 * h1 > .16 && aB.w < .62 ? 6. + floor(aB.z * 2.) : floor(aB.z * 6.), wide0 = kind > 5.5 ? .98 : .54; // w głębi co drugi listek to klon
    float curl = uCurl.x + uCurl.y * sin(uTime * mix(1.6, 3.2, h3) + h1 * 31.), ph = uTime * mix(.8, 1.8, h5) + h2 * 12.;
    vec3 q = blade(p, wide0, curl, ph), n = bladeN(p, wide0, curl, ph);
    float wide = max(uAr / 1.6, 1.), s = mix(uSize.x, uSize.y, h3 * h3) * mix(1., 1.5, near) * 1.12 * (kind > 5.5 ? .90 : 1.) * step(.0001, a) * step(a, .9999);
    mat3 R = rz(sin(uTime * mix(.6, 1.1, h5) + h1 * 6.28) * .18 + a * mix(-1.5, 1.5, h5)) * ry(face(6.28 * h3 + 2. * a + uTime * mix(.25, .75, h4) * (h1 < .5 ? -1. : 1.))) * rx(face(6.28 * h2 + a * mix(2., 5., h3) * 6.283 * step(.62, h4)));
    vec3 c = vec3(mix(-1.06, 1.06, a) * z * wide, (h3 - .5) * .84 * z + sin(3.14159 * a) * z * mix(.04, .14, h4) + a * z * (h5 - .45) * .25, -z);
    vec3 w = R * q * s + c; vN = R * n; vUv = p + .5; vZ = z; vKind = kind;
    gl_Position = vec4(w.x * uFoc / uAr, w.y * uFoc, 0., -w.z); }`;
  const FRAG = `#version 300 es
  precision highp float; in vec2 vUv; in vec3 vN; flat in float vZ, vKind; out vec4 o; uniform sampler2D uAtlas; uniform vec3 uHaze, uTint; uniform vec2 uFog; uniform float uSoft;${SHADE}
  void main(){ float soft = smoothstep(2.9, 1.6, vZ) * uSoft; vec4 t = texture(uAtlas, (vUv + vec2(mod(vKind, 4.), floor(vKind / 4.))) / vec2(4., 2.), soft * 1.7 - .5);
    if (t.a < .02) discard; float f = max(fwidth(t.a), .02), a = mix(clamp((t.a - .5) / f + .5, 0., 1.), t.a, step(.05, soft));
    vec3 c = shade(t.rgb / t.a, normalize(vN), gl_FrontFacing); float far = smoothstep(6., 20., vZ); c = mix(c, uTint, far * uFog.y); c = mix(c, uHaze, far * uFog.x); // w głębi najpierw różowo, potem niebiesko
    o = vec4(c * a, a); }`;

  let P, atlas, count = 0, inst = null, total = 0; const TAN = Math.tan((21 * Math.PI) / 180), hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  function initGL() {
    const prog = linker(gl); atlas = paintAtlas(gl, prog, o.colors); P = prog(VERT, FRAG); count = leafMesh(gl, 6, 16);
    let s = Math.max(1, o.seed * 7919); const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 9; i++) r();
    const L = Array.from({ length: o.count }, () => { const h1 = r(); return [h1, r(), r(), r(), r(), o.depth[0] + (o.depth[1] - o.depth[0]) * Math.pow(h1, 1.3), r(), r()]; });
    // połowa liści do wersji na telefon, w każdej części od dalekich do bliskich
    const cut = Math.ceil(L.length / 2), far = (a, b) => b[5] - a[5]; halves = [L.slice(0, cut).sort(far), L.slice().sort(far)]; inst = gl.createBuffer(); fill();
  }
  let halves = [], small = false;
  function fill() { const L = halves[small ? 0 : 1]; total = L.length; gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L.flat()), gl.STATIC_DRAW);
    for (const i of [1, 2]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16); gl.vertexAttribDivisor(i, 1); } }

  // ---------- postęp i pętla ----------
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const slow = (() => { const n = 500, t = [0]; for (let i = 1; i <= n; i++) { const d = Math.abs((i - 0.5) / n - o.slowAt) / o.slowRange; t.push(t[i - 1] + (d < 1 ? 1 - (1 - o.slowTo) * (0.5 + 0.5 * Math.cos(Math.PI * d)) : 1)); }
    return (p) => { const f = clamp(p) * n, i = Math.min(n - 1, Math.floor(f)); return (t[i] + (t[i + 1] - t[i]) * (f - i)) / t[n]; }; })();
  let target = 0, cur = 0, told = -1, clock = 0, last = 0, raf = 0, visible = true, dead = false, clear = false;
  const STILL = o.stillAt; // „ogranicz ruch”: jedna nieruchoma chwila porywu
  function draw() {
    if (gl.isContextLost()) return; if (o.onProgress && told !== cur) { told = cur; o.onProgress(cur); }
    const empty = cur <= 0 || cur >= 1; if (empty && clear) return; clear = empty;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (empty) return;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(P.p); const u = P.u;
    gl.uniform1f(u.uP, slow(cur) * 1.2); gl.uniform1f(u.uTime, clock); gl.uniform1f(u.uFoc, 1 / TAN); gl.uniform1f(u.uAr, canvas.width / canvas.height); gl.uniform2fv(u.uSize, o.size); gl.uniform3fv(u.uHaze, hex(o.haze)); gl.uniform3fv(u.uTint, hex(o.tint)); gl.uniform2f(u.uFog, o.hazeMax * 0.6, o.tintMax); gl.uniform2fv(u.uCurl, o.curl); gl.uniform1f(u.uSoft, o.softNear);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(u.uAtlas, 0); gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0, total);
  }
  function frame(now) {
    raf = 0; if (dead) return; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; clock += dt;
    cur += (target - cur) * (1 - Math.exp(-o.follow * dt)); if (Math.abs(target - cur) < 1e-5) cur = target; draw();
    if (visible && !document.hidden && (cur !== target || (cur > 0 && cur < 1))) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && !dead && visible) raf = requestAnimationFrame(reduce ? still : frame); }
  function still() { raf = 0; if (dead) return; cur = target = STILL[0]; clock = STILL[1]; clear = false; draw(); } // rysuje raz, bez pętli
  function readScroll() { if (!o.track) return; const r = o.track.getBoundingClientRect(); target = clamp(-r.top / Math.max(1, r.height - innerHeight * (1 + o.hold))); wake(); }
  function layout() { const r = root.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; const k = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(r.width * k); canvas.height = Math.round(r.height * k);
    if (small !== r.width < 700) { small = !small; if (!gl.isContextLost()) fill(); } clear = false; readScroll(); wake(); }

  const onVis = () => { last = 0; wake(); }, onLost = (e) => e.preventDefault(), onBack = () => { initGL(); clear = false; wake(); };
  addEventListener("scroll", readScroll, { passive: true }); document.addEventListener("visibilitychange", onVis); canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  initGL(); const ro = new ResizeObserver(layout); ro.observe(root); const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; if (visible) { readScroll(); wake(); } }); io.observe(root); layout(); cur = target;

  return {
    setProgress(p, now) { target = clamp(p); if (now) cur = target; wake(); },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener("scroll", readScroll); document.removeEventListener("visibilitychange", onVis); canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); root.style.position = hadPos; st.dataset.uses = +st.dataset.uses - 1; if (+st.dataset.uses <= 0) st.remove(); },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { leafGust };
