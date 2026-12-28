/**
 * Przemiana lustrzana
 * Na hasło z klawiatury albo przycisk portret od góry zamienia się w postać w metalowym hełmie, a hełm obrasta lustrzanymi kafelkami.
 *
 * Użycie:
 *   <section id="portret" style="position:relative;height:100vh;background:#faf8f4">
 *     <img data-base src="data:image/webp;base64,..." alt="Portret">
 *     <button id="zmien" style="position:absolute;right:20px;bottom:20px">Zmień</button>
 *   </section>
 *   <script src="przemiana-lustrzana.js"></script>
 *   <script>mirrorShift(document.getElementById("portret"), { trigger: "#zmien", word: "lustro" });</script>
 *
 * Mechanizm: dwie granice. Pierwsza schodzi po ekranie z góry na dół, lekko wygięta, i odsłania bryłę 3D nad zdjęciem (1,5 s).
 * Druga schodzi po samej bryle i zamienia metal w kafelki (2 s). Każdy kafelek ma jeden kolor zależny od swojego kierunku, a w punktach
 * zwróconych do widza zapalają się gwiazdki światła. Przed przemianą wokół głowy jeździ z góry na dół ledwie widoczna siatka hełmu. Postać i hełm lekko obracają się za myszą. Ponowne wywołanie cofa przemianę.
 *
 * Zdjęcie (img[data-base] jako bezpośrednie dziecko sekcji albo opcja src):
 * - Przezroczyste tło, postać dochodzi do dolnej krawędzi zdjęcia, głowa na środku. Wysokość zdjęcia to wysokość sekcji.
 * - Mapa głębi w tym samym kadrze (img[data-depth], jasne = bliżej) jest opcją: z nią postać obraca się jak bryła, a nie jak kartka.
 * - Z innej domeny potrzebuje crossorigin="anonymous" i zgody serwera, a ze strony otwartej z dysku musi być jako data URI.
 *
 * Bryła (opcja mesh): { parts: [ { positions: [x,y,z,...], normals: [...], indices: [...], material: "copper" }, ... ] }.
 * - normals i indices można pominąć. material to "copper", "brass", "steel", "glass", "rubber" albo { color, dark, rough, grain, metal }.
 * - Oś y w górę, przód w stronę +z. tiles: true albo false przy części mówi, czy obrasta kafelkami (domyślnie copper i steel).
 * - Położenie na głowie ustawiasz opcjami size, x i y (ułamki wysokości zdjęcia). Bez mesh rysowany jest prosty hełm.
 *
 * Wymagania i zachowanie:
 * - Sekcja musi mieć wysokość. Tło bierze się z jej CSS, płótno jest przezroczyste i leży pod innymi elementami sekcji.
 * - Hasło (word) działa na całej stronie poza polami formularzy. Przerwa dłuższa niż 5 s zaczyna je od nowa.
 * - W wąskim, pionowym oknie postać jest o jedną piątą mniejsza i stoi na dolnej krawędzi.
 * - Bez WebGL2 zostaje zdjęcie, a toggle() pokazuje nad nim hełm namalowany na zwykłym płótnie. Przy „ogranicz ruch” zmiana jest od razu.
 *
 * Zwraca: { toggle(true albo false), active, destroy() }.
 * Zależności: brak. Jeden plik.
 */
function mirrorShift(el, options) {
  const o = Object.assign(
    {
      src: null, // zdjęcie: adres, <img> albo płótno (zamiast img[data-base])
      srcDepth: null, // mapa głębi (zamiast img[data-depth])
      mesh: null, // własna bryła, opis wyżej
      center: null, // środek obrotu w układzie siatki (domyślnie środek bryły)
      size: 1.137, // średnica bryły jako ułamek wysokości zdjęcia
      x: 0, // przesunięcie bryły w prawo, jako ułamek wysokości zdjęcia
      y: 0.033, // przesunięcie bryły w górę

      trigger: null, // element albo selektor: kliknięcie przełącza przemianę
      word: "", // hasło z klawiatury, np. "lustro"
      onChange: null, // (czyWłączona) => {}

      revealIn: 1500, // zejście hełmu
      revealOut: 1000, // powrót do portretu
      mirrorTime: 2000, // zejście kafelków

      tile: 0.1, // wielkość kafelka w radianach
      tileCenter: [0, 0, 0], // środek kopuły w układzie siatki: wokół niego układają się rzędy kafelków
      sparks: 26, // ile punktów może błysnąć
      glint: 0.8, // jak dokładnie punkt musi patrzeć na widza, żeby błysnąć (0 do 1)
      flare: 1, // zasięg promieni względem promienia bryły
      light: 1.25, // jasność odbić w metalu

      tilt: 0.075, // obrót zdjęcia za myszą w radianach
      tiltSolid: 0.16, // obrót bryły za myszą w radianach
      depth: 0.25, // głębokość z mapy głębi (wysokość sekcji to ok. 0.8)
      shade: 0.45, // jak ciemnieje zdjęcie pod hełmem

      wire: 0.16, // krycie siatki hełmu, po której w spoczynku jeździ jasny pas (0 = bez siatki)

      contours: true, // warstwice w tle
      contourColor: "#e3dfd5", // kolor linii
      contourWidth: 1.7, // grubość linii w px
      contourSpeed: 0.1, // tempo płynięcia
      stainColors: ["#f3f0e8", "#e7e3d9"], // dwa odcienie tła po przemianie
    },
    options || {}
  );
  if (!el) { console.warn("mirrorShift: nie ma sekcji."); return null; }
  const pick = (n) => el.querySelector(`:scope > img[data-${n}]`), media = { base: o.src || pick("base"), depth: o.srcDepth || pick("depth") };
  if (!media.base) console.warn("mirrorShift: brak zdjęcia img[data-base] (albo opcji src). Pokażę samą bryłę.");

  let style = document.getElementById("mrs-style");
  if (!style) {
    style = document.createElement("style"); style.id = "mrs-style";
    style.textContent = `:where(.mrs-root){position:relative;overflow:hidden}
:where(.mrs-root>img[data-base]){position:absolute;left:50%;bottom:0;height:100%;width:auto;max-width:none;transform:translateX(-50%);pointer-events:none}
:where(.mrs-root>img[data-depth]){display:none}
:where(.mrs-root.mrs-live>img){opacity:0}
:where(.mrs-canvas){position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  el.classList.add("mrs-root");

  // ---------- bryła: dane siatki ----------
  const DEG = Math.PI / 180;
  const SKIN = { // gotowe materiały; w części siatki można podać własny obiekt z tymi samymi polami
    copper: { color: "#e8957c", dark: "#a05a42", rough: 0.1, grain: 1, metal: 1 },
    brass: { color: "#e6bf7c", dark: "#7d6236", rough: 0.12, grain: 0.95, metal: 1 },
    steel: { color: "#dfe3e6", dark: "#8a9094", rough: 0.12, grain: 0.2, metal: 1 },
    glass: { color: "#0e1719", dark: "#0b1214", rough: 0.01, grain: 0, metal: 0 },
    rubber: { color: "#2a2b2c", dark: "#1a1a1b", rough: 0.6, grain: 0, metal: 0, gloss: 0.12 },
  };
  function spareMesh() { // prosty hełm z brył obrotowych: działa od razu, zanim podasz własną siatkę
    const lathe = (profile, turn, move, material, n = 72) => { // profil [promień, wysokość] obrócony wokół osi
      const positions = [], indices = [], m = profile.length;
      for (let i = 0; i <= n; i++) for (const [r, h] of profile) { const a = (i / n) * Math.PI * 2, p = turn([Math.cos(a) * r, h, Math.sin(a) * r]); positions.push(p[0] + move[0], p[1] + move[1], p[2] + move[2]); }
      for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; indices.push(a, a + 1, b, b, a + 1, b + 1); }
      return { positions, indices, material };
    };
    const up = (p) => p, front = (p) => [p[0], -p[2], p[1]], side = (s) => (p) => [p[1] * s, p[0] * s, p[2]];
    const arc = (r, from, to, k, cy = 0, cr = 0) => Array.from({ length: k + 1 }, (_, i) => { const a = (from + ((to - from) * i) / k) * DEG; return [cr + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    const ring = (r, t, h) => arc(t, 180, -180, 18, h, r);
    return { parts: [
      lathe(arc(1, 90, -52, 40), up, [0, 0, 0], "copper"), lathe([[0.66, -0.82], [0.72, -0.98], [0.98, -1.2], [1.14, -1.42], [1.18, -1.5]], up, [0, 0, 0], "copper"),
      lathe(ring(0.7, 0.08, -0.82), up, [0, 0, 0], "brass"), lathe(ring(0.74, 0.07, -0.97), up, [0, 0, 0], "brass"), lathe(ring(1.18, 0.05, -1.5), up, [0, 0, 0], "brass"), lathe([[0, -1.47], [1.17, -1.5]], up, [0, 0, 0], "rubber"),
      lathe(ring(0.47, 0.08, 1.0), front, [0, 0, 0], "brass"), lathe([[0.5, 0.8], [0.5, 1.0]], front, [0, 0, 0], "copper"), lathe(arc(1.0, 90, 63, 14, 0.06), front, [0, 0, 0], "glass"),
      ...[1, -1].flatMap((s) => [lathe(ring(0.28, 0.06, 1.04), side(s), [0, 0, 0], "brass"), lathe(arc(1.06, 90, 74, 8), side(s), [0, 0, 0], "glass")]),
    ] };
  }
  const hexLinear = (h) => { let s = h.replace("#", ""); if (s.length === 3) s = s.replace(/./g, "$&$&"); const n = parseInt(s, 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.pow(v / 255, 2.2)); };
  function readMesh(mesh, center) { // jednolity zapis: środek w zerze, promień 1
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    const parts = mesh.parts.map((p) => {
      const pos = p.positions instanceof Float32Array ? p.positions : Float32Array.from(p.positions), n = pos.length / 3;
      const idx = p.indices ? Uint32Array.from(p.indices) : Uint32Array.from({ length: n }, (_, i) => i);
      let nor = p.normals ? Float32Array.from(p.normals) : null;
      if (!nor) { // normalne liczone z trójkątów, zawsze na zewnątrz bryły
        nor = new Float32Array(pos.length);
        for (let k = 0; k < idx.length; k += 3) {
          const [a, b, c] = [idx[k] * 3, idx[k + 1] * 3, idx[k + 2] * 3], u = [0, 1, 2].map((q) => pos[b + q] - pos[a + q]), v = [0, 1, 2].map((q) => pos[c + q] - pos[a + q]);
          const f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          for (const q of [a, b, c]) for (let j = 0; j < 3; j++) nor[q + j] += f[j];
        }
      }
      for (let i = 0; i < pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], pos[i]); hi[i % 3] = Math.max(hi[i % 3], pos[i]); }
      const skin = typeof p.material === "object" ? Object.assign({}, SKIN.copper, p.material) : SKIN[p.material] || SKIN.copper;
      return { pos, nor, idx, ao: p.ao || null, skin, tiles: p.tiles != null ? p.tiles : p.material === "copper" || p.material === "steel" };
    });
    const mid = center || lo.map((v, i) => (v + hi[i]) / 2);
    let r = 0;
    for (const p of parts) for (let i = 0; i < p.pos.length; i += 3) r = Math.max(r, Math.hypot(p.pos[i] - mid[0], p.pos[i + 1] - mid[1], p.pos[i + 2] - mid[2]));
    return { parts, mid, radius: r };
  }

  // ---------- bryła: shadery ----------
  // Metal odbija wymyślone studio: jasne prostokątne lampy na prawie czarnym tle, policzone wzorem zamiast zdjęcia otoczenia
  const SOLID_V = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in float aAo;
  uniform mat4 uModel, uProj; uniform vec3 uEye;
  out vec3 vN, vNo, vP, vV; out float vAo;
  void main(){ vec4 w = uModel * vec4(aPos, 1.); vP = aPos; vNo = aNor; vN = mat3(uModel) * aNor; vV = uEye - w.xyz; vAo = aAo; gl_Position = uProj * w; }`;
  const STUDIO = `
  float hash3(vec3 p){ p = fract(p * vec3(.1031, .103, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float cloud(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  // gładki szum gradientowy i jego suma w kilku skalach: miękki, drobny nalot bez kanciastych plam
  vec3 dir3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx) * 2. - 1.; }
  float silk(vec3 p){ vec3 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.); vec2 e = vec2(0., 1.);
    return mix(mix(mix(dot(dir3(i), f), dot(dir3(i + e.yxx), f - e.yxx), u.x), mix(dot(dir3(i + e.xyx), f - e.xyx), dot(dir3(i + e.yyx), f - e.yyx), u.x), u.y),
               mix(mix(dot(dir3(i + e.xxy), f - e.xxy), dot(dir3(i + e.yxy), f - e.yxy), u.x), mix(dot(dir3(i + e.xyy), f - e.xyy), dot(dir3(i + 1.), f - 1.), u.x), u.y), u.z); }
  float haze(vec3 p, float keep, float blur){ // blur gasi skale drobniejsze niż piksel, żeby mała bryła nie migotała
    float s = 0., a = 1., t = 0.; for (int k = 0; k < 5; k++) { s += silk(p) * a * (1. - smoothstep(.25, .7, blur)); t += a; a *= keep; p = p * 2.03 + 11.7; blur *= 2.03; } return .5 + s / t * .95; }
  float lamp(vec3 r, vec3 c, vec2 half_, float soft){ // prostokątna lampa widziana w kierunku c; szorstki metal rozmywa jej brzeg
    c = normalize(c); float d = dot(r, c); if (d <= .02) return 0.;
    vec3 u = normalize(cross(vec3(0., 1., .001), c)), v = cross(c, u);
    vec2 q = abs(vec2(dot(r, u), dot(r, v)) / d) - half_;
    vec2 s = 1. - smoothstep(vec2(-soft), vec2(soft), q); // szeroka, rozmyta plama jest odpowiednio słabsza
    return s.x * s.y * min(1., (half_.x + .03) / (soft * .75 + .03)) * min(1., (half_.y + .06) / (soft * .6 + .06));
  }
  vec3 studio(vec3 r, float rough){
    float s = .012 + rough * 1.35;
    vec3 c = mix(vec3(.05, .046, .044), vec3(.1, .1, .104), smoothstep(-.2, .9, r.y)) + vec3(.2, .1, .05) * smoothstep(.0, -.9, r.y);
    c += vec3(1., .93, .86) * 7. * lamp(r, vec3(-.84, .2, .5), vec2(.16, .6), s);
    c += vec3(.94, .97, 1.) * 6.2 * lamp(r, vec3(.88, .1, .46), vec2(.14, .66), s);
    c += vec3(1., .97, .94) * 2. * lamp(r, vec3(-.12, .82, .56), vec2(.34, .1), s);
    c += vec3(1.) * 6. * lamp(r, vec3(.05, .56, -.83), vec2(.62, .13), s * .8);
    c += vec3(1., .72, .5) * 1.7 * lamp(r, vec3(.05, -.74, .67), vec2(.62, .12), s);
    c += vec3(1.) * 3.2 * lamp(r, vec3(.3, .02, .95), vec2(.035, .2), s);
    return c;
  }
  vec3 film(vec3 x){ x = max(x, 0.); x = mix(x, vec3(dot(x, vec3(.3, .45, .25))), smoothstep(.7, 4.5, max(x.r, x.g)) * .42); return pow(clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }`;
  const solidF = (declare, inject) => `#version 300 es
  precision highp float;
  in vec3 vN, vNo, vP, vV; in float vAo; out vec4 outColor;
  uniform vec3 uColor, uDark; uniform float uRough, uGrain, uMetal, uLight, uGloss;
  ${STUDIO}
  ${declare}
  void main(){
    vec3 n = normalize(vN), v = normalize(vV); if (dot(n, v) < 0.) n = -n;
    vec3 p = vP; float spots = 0., rough = uRough;
    if (uGrain > 0.) { // nalot i ręcznie klepana blacha
      float blur = length(fwidth(p)), big = haze(p * 2.6 + 4., .62, blur * 2.6), fine = haze(p * 9. + 9., .7, blur * 9.), v = big * .55 + fine * .45;
      spots = (1. - smoothstep(.34, .6, v)) * .95 * uGrain;
      n = normalize(n + vec3(silk(p * 4.6), silk(p * 4.6 + 19.), silk(p * 4.6 + 37.)) * .035 * uGrain);
      rough += (big * big * .7 + (fine - .5) * .16) * uGrain;
    }
    vec3 base = mix(uColor, uDark, spots);
    vec3 r = reflect(-v, n); float grazing = pow(1. - max(dot(n, v), 0.), 5.);
    vec3 shine = studio(r, rough);
    vec3 c = mix(base * .5 + shine * mix(.045, .75, grazing) * uGloss, shine * mix(base, vec3(1.), grazing * .85), uMetal);
    float open = smoothstep(.12, .82, vAo); // w zagłębieniach ciemniej, a metal odbija tam sam siebie, więc cieplej
    c *= mix(mix(vec3(.14), vec3(.42, .2, .13), uMetal), vec3(1.), open) * uLight;
    vec3 look = film(c); float alpha = 1.;
    ${inject}
    outColor = vec4(look * alpha, alpha);
  }`;

  function makeProgram(gl, vert, frag) {
    const pr = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("mirrorShift: " + gl.getShaderInfoLog(s));
      gl.attachShader(pr, s);
    }
    gl.linkProgram(pr);
    const u = {}, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(pr, i).name; u[name] = gl.getUniformLocation(pr, name); }
    return { pr, u };
  }
  function uploadMesh(gl, data) {
    return data.parts.map((p) => {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const buf = (loc, size, type, norm, arr) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, norm, 0, 0); };
      buf(0, 3, gl.FLOAT, false, p.pos); buf(1, 3, gl.FLOAT, false, p.nor);
      if (p.ao) buf(2, 1, gl.UNSIGNED_BYTE, true, p.ao instanceof Uint8Array ? p.ao : Uint8Array.from(p.ao)); else { gl.disableVertexAttribArray(2); gl.vertexAttrib1f(2, 1); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, p.idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { vao, count: p.idx.length, skin: p.skin, color: hexLinear(p.skin.color), dark: hexLinear(p.skin.dark), tiles: p.tiles };
    });
  }
  function drawMesh(gl, prog, parts, light, covered) { // covered: kafelki zakryły już metal, więc nalotu nie trzeba liczyć
    for (const p of parts) {
      const u = prog.u;
      gl.uniform3fv(u.uColor, p.color); gl.uniform3fv(u.uDark, p.dark); gl.uniform1f(u.uRough, p.skin.rough); gl.uniform1f(u.uGrain, covered && p.tiles ? 0 : p.skin.grain); gl.uniform1f(u.uMetal, p.skin.metal); gl.uniform1f(u.uLight, light); gl.uniform1f(u.uGloss, p.skin.gloss == null ? 1 : p.skin.gloss);
      if (u.uTiled) gl.uniform1f(u.uTiled, p.tiles ? 1 : 0);
      gl.bindVertexArray(p.vao); gl.vertexAttrib1f(2, 1);
      gl.drawElements(gl.TRIANGLES, p.count, gl.UNSIGNED_INT, 0);
    }
    gl.bindVertexArray(null);
  }
  // obrót: najpierw pochylenie (x), potem obrót wokół pionu (y); order "view" odwraca kolejność (pochylenie względem widza)
  function modelMatrix(data, yaw, pitch, size, order) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), k = size / data.radius, m = data.mid;
    const r = order === "view" ? [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy] : [cy, 0, -sy, sy * sx, cx, cy * sx, sy * cx, -sx, cy * cx];
    const t = [0, 1, 2].map((i) => -k * (r[i] * m[0] + r[3 + i] * m[1] + r[6 + i] * m[2]));
    return new Float32Array([r[0] * k, r[1] * k, r[2] * k, 0, r[3] * k, r[4] * k, r[5] * k, 0, r[6] * k, r[7] * k, r[8] * k, 0, t[0], t[1], t[2], 1]);
  }
  // kamera na osi z w odległości dist, halfW i halfH to połowa kadru w płaszczyźnie środka bryły
  function cameraMatrix(dist, halfW, halfH) { const n = dist * 0.3, f = dist * 2.5; return new Float32Array([dist / halfW, 0, 0, 0, 0, dist / halfH, 0, 0, 0, 0, -(f + n) / (f - n), -1, 0, 0, (-(f + n) / (f - n)) * -dist + (-2 * f * n) / (f - n), dist]); }
  // bez WebGL: ta sama bryła namalowana raz, trójkąt po trójkącie, na zwykłym płótnie
  function paintFlat(canvas, data, model, half) {
    const c = canvas.getContext("2d"), w = canvas.width, h = canvas.height, list = [];
    if (!c) return;
    c.clearRect(0, 0, w, h);
    const at = (a, i, t) => [0, 1, 2].map((k) => model[k] * a[i] + model[4 + k] * a[i + 1] + model[8 + k] * a[i + 2] + (t ? model[12 + k] : 0));
    for (const p of data.parts) for (let k = 0; k < p.idx.length; k += 3) {
      const q = [0, 1, 2].map((j) => at(p.pos, p.idx[k + j] * 3, true)), n = at(p.nor, p.idx[k] * 3), l = Math.hypot(...n) || 1;
      list.push({ q, n: n.map((v) => v / l), z: q[0][2] + q[1][2] + q[2][2], skin: p.skin });
    }
    list.sort((a, b) => a.z - b.z);
    const rgb = (s) => { const v = parseInt(s.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
    for (const { q, n, skin } of list) {
      if (n[2] < -0.1) continue;
      const soft = Math.max(0, n[0] * -0.5 + n[1] * 0.6 + n[2] * 0.62), hard = Math.pow(Math.max(0, n[0] * -0.42 + n[1] * 0.4 + n[2] * 0.82), 24), col = rgb(skin.color).map((v) => Math.min(255, v * (0.14 + soft * 0.75) + hard * 190));
      c.fillStyle = c.strokeStyle = `rgb(${col.map(Math.round)})`; c.beginPath();
      q.forEach((v, i) => c[i ? "lineTo" : "moveTo"](w / 2 + (v[0] / half) * (w / 2), h / 2 - (v[1] / half) * (w / 2))); c.closePath(); c.fill(); c.stroke();
    }
  }
  // ---------- lustrzane kafelki i błyski ----------
  // Kafelki układają się w rzędy po szerokości geograficznej bryły. Każdy ma jedną płaską normalną, więc odbija jeden kolor.
  const MIRROR = `
  uniform mat4 uModel; uniform float uTiled, uMirror, uTile; uniform vec2 uSpan; uniform vec3 uCenter; uniform float uNow;
  vec3 pearl(vec2 q){ // odbicie zależne od kierunku kafelka: grafitowy środek, perłowe brzegi z różem, turkusem i fioletem
    float r = length(q), a = atan(q.y, q.x);
    vec3 c = mix(vec3(.13, .18, .215), vec3(.44, .52, .57), smoothstep(.22, .78, r));
    c = mix(c, vec3(.80, .85, .90), smoothstep(.66, 1., r) * .8);
    c = mix(c, vec3(.42, .97, .98), smoothstep(.72, .95, sin(a * 2. + 5.6 + r * 5.)) * smoothstep(.55, .86, r) * .8);
    c = mix(c, vec3(1., .47, .88), smoothstep(.86, .98, sin(a * 3. + 1.2 - r * 7.)) * smoothstep(.56, .88, r) * .8);
    c = mix(c, vec3(.60, .52, .98), smoothstep(.88, .98, sin(a * 3. + 3.9 + r * 4.)) * smoothstep(.6, .9, r) * .7);
    return c;
  }
  vec4 tiles(vec3 smoothN){ // rgb kafelka, w = 1 na fudze
    vec3 q = vP - uCenter, dir = normalize(q), sn = normalize(smoothN);
    float lon = atan(q.x, q.z), rows, count, mid; bool ball = dot(dir, sn) > .86;
    float across = ball ? asin(clamp(dir.y, -1., 1.)) / uTile : q.y / (uTile * .8);
    rows = floor(across); mid = (rows + .5) * uTile;
    count = ball ? max(5., floor(6.2831853 * cos(mid) / uTile + .5)) : 44.;
    float shift = hash3(vec3(rows, 3.7, ball ? 1. : 2.)), col = lon / 6.2831853 * count + shift, id = floor(col);
    float wob = (hash3(vec3(rows, id, 9.1)) - .5) * .16; // kafelki kładzione ręką, nie co do milimetra
    vec2 f = vec2(col - id, across - rows); f.y += (f.x - .5) * wob;
    float lonC = (id + .5 - shift) / count * 6.2831853, cl = cos(mid);
    vec3 flatN = ball ? sn + vec3(sin(lonC) * cl, sin(mid), cos(lonC) * cl) - dir
                      : sn + (vec3(sin(lonC), 0., cos(lonC)) - vec3(sin(lon), 0., cos(lon))) * length(sn.xz);
    vec3 rnd = vec3(hash3(vec3(rows, id, 1.3)), hash3(vec3(rows, id, 5.1)), hash3(vec3(rows, id, 7.7))) - .5;
    vec3 n = normalize(mat3(uModel) * (flatN + rnd * .13));
    vec3 v = normalize(vV), r = reflect(-v, n);
    vec3 shine = studio(r, .05); float lum = dot(shine, vec3(.3, .55, .15));
    vec3 c = max(pearl(n.xy + rnd.xy * .16), vec3(0., .114, .144)) * (.74 + rnd.x * .34 + min(lum, 6.) * .26);
    c += smoothstep(1.6, 4.5, lum) * .7;
    vec2 size = vec2(ball ? cl * 6.2831853 / count : uTile, uTile), w = vec2(fwidth(lon) / 6.2831853 * count, fwidth(across));
    w.x = min(w.x, .5);
    vec2 edge = min(f, 1. - f), gap = vec2(.045 * uTile / size.x, .045);
    vec2 g = clamp((gap - edge) / max(w, 1e-4) + .5, 0., 1.);
    return vec4(min(c, 1.), max(g.x, g.y) * .92);
  }`;
  const MIRROR_ON = `
    if (uTiled > .5 && uMirror > 0.) { // granica schodzi z góry na dół w układzie samej bryły
      float h = (vP.y - uSpan.x) / (uSpan.y - uSpan.x) + sin((vP.x - uCenter.x) * 1.6) * sin(uMirror * 3.14159) * .04;
      float on = clamp((h - 1.03 + uMirror * 1.06) / max(fwidth(h), 1e-4) + .5, 0., 1.);
      vec4 t = tiles(vNo); look = mix(look, mix(t.rgb, vec3(.97, .98, 1.), t.w) * mix(.4, 1., smoothstep(.1, .7, vAo)), on);
    }`;
  const FLARE_V = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 aQuad; layout(location=1) in vec3 aAt; layout(location=2) in vec3 aDir; layout(location=3) in float aRnd;
  uniform mat4 uModel, uProj; uniform vec2 uSize; uniform float uPower, uMirror; uniform vec2 uSpan; uniform float uGlint; out vec2 vQ; out float vA;
  void main(){
    vec3 n = normalize(mat3(uModel) * aDir); vQ = aQuad; float h = (aAt.y - uSpan.x) / (uSpan.y - uSpan.x);
    vA = smoothstep(uGlint, uGlint + .05, n.z) * .95 * uPower * smoothstep(1. - h, 1.08 - h, uMirror);
    gl_Position = uProj * (uModel * vec4(aAt, 1.)); gl_Position.xy += aQuad * uSize * (.5 + aRnd * .5) * gl_Position.w; gl_Position.z = 0.;
    if (vA < .004) gl_Position = vec4(2., 2., 2., 1.);
  }`;
  const FLARE_F = `#version 300 es
  precision highp float; in vec2 vQ; in float vA; out vec4 outColor; uniform float uCover;
  vec4 ray(vec2 d){ // promień z rozszczepieniem barw: błękit, turkus, róż
    float side = dot(vQ, d), a = abs(side), w = abs(vQ.x * d.y - vQ.y * d.x);
    float k = exp(-w * w / (.00016 + a * .0002)) * (1. - smoothstep(.25, 1., a)) + exp(-w * w / .0022) * (1. - smoothstep(.1, .8, a)) * .22;
    vec3 warm = mix(vec3(.25, .85, .85), vec3(.96, .28, .72), smoothstep(.36, .5, a)), cool = mix(vec3(.16, .42, .95), vec3(.96, .34, .74), smoothstep(.5, .62, a));
    vec3 c = side > 0. ? cool : warm; c = mix(c, vec3(.35, .5, .9), smoothstep(.62, .8, a)); c = mix(vec3(1.), c, smoothstep(.06, .16, a));
    return vec4(c, 1.) * k;
  }
  void main(){
    float r = length(vQ); if (r > 1.) discard;
    vec4 c = ray(vec2(0., 1.)) + ray(vec2(.866, .5)) + ray(vec2(-.866, .5));
    float a = atan(vQ.y, vQ.x), fine = pow(abs(sin(a * 5.5 + .6)) * abs(cos(a * 3. - 1.)), 26.) * (1. - smoothstep(.05, .52, r)) * .55; // cienkie białe igły
    c += vec4(1.) * (fine + exp(-r * r * 210.) * 1.3 + exp(-r * 15.) * .75 + exp(-r * 6.) * .1);
    float k = min(max(max(c.r, c.g), max(c.b, c.a)), 1.);
    c.rgb = min(c.rgb, vec3(1.)); outColor = vec4(c.rgb, min(c.a, 1.) * uCover) * vA;
  }`;
  function sparkPoints(data, n) { // punkty możliwie daleko od siebie na częściach z kafelkami
    const all = [];
    for (const p of data.parts) if (p.tiles) for (let i = 0; i < p.pos.length; i += 9) all.push([p.pos[i], p.pos[i + 1], p.pos[i + 2], p.nor[i], p.nor[i + 1], p.nor[i + 2]]);
    if (!all.length) return new Float32Array(0);
    const far = all.map(() => 1e9), out = []; let at = Math.floor(all.length * 0.37);
    for (let k = 0; k < n; k++) {
      const s = all[at]; out.push(...s, (Math.sin(k * 91.7 + 2) * 43758.5) % 1 * 0.5 + 0.5); let best = -1;
      all.forEach((q, i) => { far[i] = Math.min(far[i], (q[0] - s[0]) ** 2 + (q[1] - s[1]) ** 2 + (q[2] - s[2]) ** 2); if (far[i] > best) { best = far[i]; at = i; } });
    }
    return new Float32Array(out);
  }
  function buildFlares(gl, data, n) {
    const pts = sparkPoints(data, n), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    for (const [loc, size, off] of [[1, 3, 0], [2, 3, 12], [3, 1, 24]]) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 28, off); gl.vertexAttribDivisor(loc, 1); }
    gl.bindVertexArray(null);
    return { prog: makeProgram(gl, FLARE_V, FLARE_F), vao, count: pts.length / 7 };
  }
  function spanY(data) { let a = 1e9, b = -1e9; for (const p of data.parts) if (p.tiles) for (let i = 1; i < p.pos.length; i += 3) { a = Math.min(a, p.pos[i]); b = Math.max(b, p.pos[i]); } return [a, b]; }
  let data;
  try { data = readMesh(o.mesh || spareMesh(), o.center); } catch (e) { console.warn("mirrorShift: nie rozumiem opcji mesh (potrzebne parts z tablicą positions). Rysuję prosty hełm."); data = readMesh(spareMesh()); }
  const canvas = document.createElement("canvas"); canvas.className = "mrs-canvas"; canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { maxWidth: "none", maxHeight: "none", border: "0", margin: "0", padding: "0" });
  let gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" });

  // ---------- tło i zdjęcie ----------
  const EDGE_LINE = ` uniform float uReveal; // granica przemiany: z góry na dół, wygięta w środku
  float cover(vec2 uv){ if (uReveal <= 0.) return 0.; float l = uv.y + sin(uv.x * 3.14159265) * sin(uReveal * 3.14159265) * .2; return clamp((uReveal - 1. + l) / max(fwidth(l), 1e-5) + .5, 0., 1.); }`;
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
  const QUAD_V = `#version 300 es
  layout(location=0) in vec2 aP; out vec2 vUv; void main(){ vUv = aP; gl_Position = vec4(aP * 2. - 1., 0., 1.); }`;
  const GROUND = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 outColor;${EDGE_LINE}${NOISE}
  uniform float uAspect, uTime, uLine, uLines; uniform vec3 uLineColor, uStainA, uStainB;
  void main(){
    vec2 p = vec2(vUv.x * uAspect, vUv.y);
    float bend = (.5 + .5 * noise3(vec3(p, uTime * .1))) * .5, level = (.5 + .5 * noise3(vec3(p + bend, uTime))) * 6.;
    float line = (1. - smoothstep(uLine - .5, uLine + .5, abs(fract(level + .5) - .5) / max(fwidth(level), 1e-4))) * uLines;
    vec3 stain = mix(mix(uStainA, uStainB, mod(floor(level), 2.) * uLines), uStainA, line);
    outColor = mix(vec4(uLineColor, 1.) * line, vec4(stain, 1.), cover(vUv));
  }`;
  const PLANE_V = `#version 300 es
  precision highp float; layout(location=0) in vec2 aP; out vec2 vUv;
  uniform sampler2D uDepthMap; uniform vec2 uPlane, uTurn, uView; uniform float uDist, uDepth, uLift;
  void main(){
    vec2 q = mix(vec2(-.04), vec2(1.04), aP); vUv = q; float z = uDepth * texture(uDepthMap, clamp(q, 0., 1.)).r;
    vec3 p = vec3((q - .5) * uPlane, z); p.y += uLift; p.xy *= (uDist - z) / uDist; p.y -= uLift;
    float cx = cos(uTurn.x), sx = sin(uTurn.x), cy = cos(uTurn.y), sy = sin(uTurn.y);
    p = vec3(p.x * cx + p.z * sx, p.y, p.z * cx - p.x * sx); p = vec3(p.x, p.y * cy - p.z * sy, p.y * sy + p.z * cy); p.y += uLift;
    gl_Position = vec4(p.xy * uView, 0., uDist - p.z);
  }`;
  const PLANE_F = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 outColor; uniform sampler2D uPic; uniform vec2 uSize; uniform float uShade;${EDGE_LINE}
  void main(){ vec4 c = texture(uPic, clamp(vUv, 0., 1.)); c.rgb *= 1. - uShade * cover(gl_FragCoord.xy / uSize); outColor = c; }`;
  const CUT = MIRROR + EDGE_LINE.replace("uniform float uReveal;", "uniform float uReveal; uniform vec2 uSize;"), CUT_ON = `${MIRROR_ON}
    alpha *= cover(gl_FragCoord.xy / uSize); if (alpha < .004) discard;`;

  const WIRE_F = `#version 300 es
  precision highp float; in vec3 vP; out vec4 outColor; uniform vec2 uSize, uSpan; uniform float uNow, uPower;${EDGE_LINE}
  void main(){ // krawędzie trójkątów bryły, widoczne tylko w pasie, który co sekundę schodzi z góry na dół
    float a = pow(fract((uSpan.y - vP.y) / (uSpan.y - uSpan.x) * .92 - uNow), 4.) * uPower * (1. - cover(gl_FragCoord.xy / uSize)); outColor = vec4(0., 0., 0., a);
  }`;
  function buildWire() { // każda krawędź raz
    return data.parts.map((p) => {
      const seen = new Set(), n = p.pos.length / 3, idx = [];
      for (let k = 0; k < p.idx.length; k += 3) for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) { const s = Math.min(p.idx[k + i], p.idx[k + j]), t = Math.max(p.idx[k + i], p.idx[k + j]), id = s * n + t; if (!seen.has(id)) { seen.add(id); idx.push(s, t); } }
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, p.pos, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, Uint32Array.from(idx), gl.STATIC_DRAW); gl.bindVertexArray(null); return { vao, count: idx.length };
    });
  }

  let R = null, W = 0, H = 0, dpr = 1, dead = false, ready = false; const pictures = {}, GRID = 96;
  function build() {
    R = { solid: makeProgram(gl, SOLID_V, solidF(CUT, CUT_ON)), parts: uploadMesh(gl, data), flares: buildFlares(gl, data, o.sparks), ground: makeProgram(gl, QUAD_V, GROUND), plane: makeProgram(gl, PLANE_V, PLANE_F), wire: o.wire > 0 ? { prog: makeProgram(gl, SOLID_V, WIRE_F), parts: buildWire() } : null, tex: {} };
    const grid = (n) => {
      const pts = new Float32Array((n + 1) * (n + 1) * 2), idx = new Uint16Array(n * n * 6);
      for (let y = 0, k = 0; y <= n; y++) for (let x = 0; x <= n; x++) { pts[k++] = x / n; pts[k++] = y / n; }
      for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k += 6) { const a = y * (n + 1) + x, b = a + n + 1; idx.set([a, a + 1, b, b, a + 1, b + 1], k); }
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
      return { vao, count: idx.length };
    };
    R.quad = grid(1); R.grid = grid(GRID);
    R.tex.none = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, R.tex.none); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    for (const name in pictures) {
      const t = (R.tex[name] = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pictures[name].img); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    gl.clearColor(0, 0, 0, 0);
  }

  // ---------- ruch ----------
  const reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let reduce = reduceQuery.matches, on = false, shown = 0, mirror = 0, a = null, b = null, time = 0;
  const mouse = [0, 0], eased = [0, 0], rgb = (h) => hexLinear(h).map((v) => Math.pow(v, 1 / 2.2));
  const expo = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2);
  const small = () => (W < 768 && H > W ? 0.8 : 1);

  function draw() {
    if (!R || !W) return;
    const cw = canvas.width, ch = canvas.height, k = small(); let u;
    gl.viewport(0, 0, cw, ch); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (o.contours || shown > 0) {
      u = R.ground.u; gl.useProgram(R.ground.pr); gl.bindVertexArray(R.quad.vao);
      gl.uniform1f(u.uReveal, shown); gl.uniform1f(u.uAspect, W / H); gl.uniform1f(u.uTime, 0.4 + time * o.contourSpeed); gl.uniform1f(u.uLine, (o.contourWidth * dpr) / 2); gl.uniform1f(u.uLines, o.contours ? 1 : 0);
      gl.uniform3fv(u.uLineColor, rgb(o.contourColor)); gl.uniform3fv(u.uStainA, rgb(o.stainColors[0])); gl.uniform3fv(u.uStainB, rgb(o.stainColors[1])); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }
    if (R.tex.base) {
      const dist = 3, tan = Math.tan(7.5 * DEG), full = 2 * dist * tan; u = R.plane.u; gl.useProgram(R.plane.pr); gl.bindVertexArray(R.grid.vao);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.tex.base); gl.uniform1i(u.uPic, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.tex.depth || R.tex.none); gl.uniform1i(u.uDepthMap, 1); gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(u.uPlane, (full * k * pictures.base.w) / pictures.base.h, full * k); gl.uniform1f(u.uLift, (-full * (1 - k)) / 2); gl.uniform2f(u.uView, H / W / tan, 1 / tan); gl.uniform1f(u.uDist, dist); gl.uniform1f(u.uDepth, R.tex.depth ? o.depth : 0);
      gl.uniform2f(u.uTurn, eased[0] * o.tilt, -eased[1] * o.tilt); gl.uniform2f(u.uSize, cw, ch); gl.uniform1f(u.uShade, o.shade); gl.uniform1f(u.uReveal, shown); gl.drawElements(gl.TRIANGLES, R.grid.count, gl.UNSIGNED_SHORT, 0);
    }
    const half = 1 / (o.size * k), dist = 7.6, model = modelMatrix(data, eased[0] * o.tiltSolid, -eased[1] * o.tiltSolid, 1, "view"), proj = cameraMatrix(dist, (half * W) / H, half);
    model[12] += o.x * k * 2 * half; model[13] += (o.y * k - (1 - k) / 2) * 2 * half;
    if (R.wire && shown < 1 && !reduce) {
      u = R.wire.prog.u; gl.useProgram(R.wire.prog.pr); gl.uniformMatrix4fv(u.uModel, false, model); gl.uniformMatrix4fv(u.uProj, false, proj); gl.uniform2f(u.uSize, cw, ch); gl.uniform2fv(u.uSpan, span);
      gl.uniform1f(u.uNow, time); gl.uniform1f(u.uPower, o.wire); gl.uniform1f(u.uReveal, shown);
      for (const p of R.wire.parts) { gl.bindVertexArray(p.vao); gl.drawElements(gl.LINES, p.count, gl.UNSIGNED_INT, 0); }
    }
    if (shown <= 0) { gl.bindVertexArray(null); return; }
    gl.enable(gl.DEPTH_TEST); u = R.solid.u; gl.useProgram(R.solid.pr);
    gl.uniformMatrix4fv(u.uModel, false, model); gl.uniformMatrix4fv(u.uProj, false, proj); gl.uniform3f(u.uEye, 0, 0, dist); gl.uniform1f(u.uMirror, mirror); gl.uniform1f(u.uTile, o.tile); gl.uniform2fv(u.uSpan, span); gl.uniform3fv(u.uCenter, o.tileCenter);
    gl.uniform1f(u.uReveal, shown); gl.uniform2f(u.uSize, cw, ch); drawMesh(gl, R.solid, R.parts, o.light, mirror >= 1);
    if (mirror > 0.01) {
      gl.disable(gl.DEPTH_TEST); u = R.flares.prog.u; gl.useProgram(R.flares.prog.pr); gl.bindVertexArray(R.flares.vao);
      gl.uniformMatrix4fv(u.uModel, false, model); gl.uniformMatrix4fv(u.uProj, false, proj); gl.uniform2f(u.uSize, (o.flare / half) * (H / W), o.flare / half);
      gl.uniform1f(u.uPower, Math.max(0, Math.min(1, shown * 2 - 1))); gl.uniform1f(u.uMirror, mirror); gl.uniform2fv(u.uSpan, span); gl.uniform1f(u.uCover, 0.8); gl.uniform1f(u.uGlint, o.glint);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, R.flares.count);
    }
    gl.bindVertexArray(null);
  }
  const span = spanY(data);

  let raf = 0, last = 0, visible = true;
  function frame(now) {
    raf = 0; if (dead || !R) return;
    const dt = Math.min(last ? now - last : 16.7, 100), follow = 1 - Math.exp((-0.025 * dt) / 10); last = now; time += dt / 1000;
    eased[0] += (mouse[0] - eased[0]) * follow; eased[1] += (mouse[1] - eased[1]) * follow;
    if (a) { const t = (now - a.at) / a.ms; shown = a.from + (a.to - a.from) * expo(t); if (t >= 1) a = null; }
    if (b) { const t = (now - b.at) / b.ms; mirror = b.from + (b.to - b.from) * expo(t); if (t >= 1) b = null; }
    draw();
    const alive = a || b || (R.wire && shown < 1) || (o.contours && o.contourSpeed) || Math.abs(mouse[0] - eased[0]) + Math.abs(mouse[1] - eased[1]) > 0.001;
    if (visible && !document.hidden && alive) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && R && ready && visible && !reduce && !dead && !document.hidden) raf = requestAnimationFrame(frame); }
  function layout() {
    if (dead || !ready) return; W = el.clientWidth; H = el.clientHeight; if (W < 2 || H < 2) return;
    dpr = Math.min(window.devicePixelRatio || 1, W < 768 ? 2 : 1.75); const w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    if (!gl) { paint(); return; }
    if (reduce) draw(); else wake();
  }
  function paint() { // zapas bez WebGL: hełm namalowany na płótnie wielkości zdjęcia
    const k = small(), side = Math.round(H * o.size * k * dpr * 1.05), s = Object.assign(document.createElement("canvas"), { width: side, height: side }), c = canvas.getContext("2d");
    c.clearRect(0, 0, canvas.width, canvas.height); if (!on) return;
    paintFlat(s, data, modelMatrix(data, 0, 0, 1), 1.05); c.drawImage(s, canvas.width / 2 + o.x * k * H * dpr - side / 2, canvas.height - H * k * dpr * (0.5 + o.y) - side / 2);
  }

  function toggle(want) {
    want = want == null ? !on : !!want; if (dead || want === on) return on; on = want; const now = performance.now();
    if (!gl || reduce || !R) { shown = mirror = on ? 1 : 0; layout(); }
    else { a = { from: shown, to: on ? 1 : 0, at: now, ms: on ? o.revealIn : o.revealOut }; b = { from: mirror, to: on ? 1 : 0, at: now, ms: o.mirrorTime }; wake(); }
    if (o.onChange) o.onChange(on);
    return on;
  }
  let typed = "", typedAt = 0;
  const onKey = (e) => {
    if (!o.word || e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest("input,textarea,select,[contenteditable]"))) return;
    const now = performance.now(); typed = (now - typedAt > 5000 ? "" : typed) + e.key.toLowerCase(); typedAt = now; typed = typed.slice(-o.word.length);
    if (typed === o.word.toLowerCase()) { typed = ""; toggle(); }
  };
  const onMove = (e) => { const r = el.getBoundingClientRect(); if (!r.width) return; mouse[0] = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)); mouse[1] = Math.max(-1, Math.min(1, 1 - ((e.clientY - r.top) / r.height) * 2)); wake(); };
  const trigger = typeof o.trigger === "string" ? document.querySelector(o.trigger) : o.trigger, onClick = () => toggle();
  if (typeof o.trigger === "string" && !trigger) console.warn(`mirrorShift: nie ma elementu ${o.trigger} (opcja trigger).`);

  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; R = null; }, onRestored = () => { if (dead) return; last = 0; build(); layout(); }, onVisibility = () => { last = 0; wake(); };
  const onReduce = () => { reduce = reduceQuery.matches; cancelAnimationFrame(raf); raf = 0; last = 0; a = b = null; shown = mirror = on ? 1 : 0; layout(); };
  let ro = null, io = null;
  const toImage = async (src) => { let img = src; if (typeof src === "string") { img = new Image(); if (/^https?:/.test(src)) img.crossOrigin = "anonymous"; img.src = src; } if (img instanceof HTMLImageElement) { await img.decode(); return { img, w: img.naturalWidth, h: img.naturalHeight }; } return { img, w: img.width, h: img.height }; };
  async function start() {
    if (gl) {
      for (const name of ["base", "depth"]) if (media[name]) try { pictures[name] = await toImage(media[name]); } catch (e) { console.warn(`mirrorShift: nie udało się wczytać zdjęcia (${name}).`); }
      if (dead) return;
      try { build(); } catch (e) {
        const spare = canvas.cloneNode(); console.warn(/insecure|tainted|cross-origin|SecurityError/i.test(e.name + e.message) ? "mirrorShift: przeglądarka nie pozwala użyć tego zdjęcia w WebGL. Wstaw je jako data URI albo włącz CORS." : e.message);
        for (const n in pictures) delete pictures[n]; R = null; // zdjęcie zostaje w HTML, sama bryła dalej działa
        try { build(); } catch (e2) { gl = null; } if (!gl) { el.insertBefore(spare, el.firstChild); }
      }
    }
    if (dead) return;
    if (pictures.base) el.classList.add("mrs-live");
    const img = pick("base"); el.insertBefore(canvas, img ? img.nextSibling : el.firstChild);
    ready = true; canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
    ro = new ResizeObserver(layout); ro.observe(el); io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; wake(); }); io.observe(el);
    layout();
    if (on) { on = false; toggle(true); }
  }
  window.addEventListener("pointermove", onMove, { passive: true }); document.addEventListener("keydown", onKey); document.addEventListener("visibilitychange", onVisibility);
  if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce); if (trigger) trigger.addEventListener("click", onClick);
  start();

  return {
    toggle, get active() { return on; },
    destroy() {
      if (dead) return; dead = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (io) io.disconnect();
      window.removeEventListener("pointermove", onMove); document.removeEventListener("keydown", onKey); document.removeEventListener("visibilitychange", onVisibility);
      if (reduceQuery.removeEventListener) reduceQuery.removeEventListener("change", onReduce); if (trigger) trigger.removeEventListener("click", onClick);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      canvas.remove(); el.classList.remove("mrs-root", "mrs-live");
      const st = document.getElementById("mrs-style"); if (st && (st.dataset.uses = String(Number(st.dataset.uses) - 1)) === "0") st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { mirrorShift };
