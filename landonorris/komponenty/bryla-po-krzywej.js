/**
 * Bryła po krzywej
 * Bryła 3D, która przy przewijaniu leci łukiem przed treścią strony, obraca się, maleje i osiada w małym miejscu niżej.
 *
 * Użycie:
 *   <section id="lot" style="position:relative;background:#141414;color:#fff">
 *     <div style="height:100vh"><span data-spot style="position:absolute;left:-8vw;top:35vh;width:61vw;height:61vw"></span></div>
 *     <h2 style="text-align:center;font-size:7vw;padding:40vh 0">Tekst, przed którym<br>przelatuje bryła<span data-spot style="position:absolute;left:37vw;top:175vh;width:26vw;height:26vw"></span></h2>
 *     <div style="height:60vh;text-align:center"><span data-spot style="display:inline-block;width:5vw;height:5vw"></span></div>
 *   </section>
 *   <script src="bryla-po-krzywej.js"></script>
 *   <script>flySolid(document.getElementById("lot"));</script>
 *
 * Mechanizm: trzy puste elementy z atrybutem data-spot wyznaczają, gdzie i jak duża ma być bryła na początku, w środku i na końcu.
 * Skrypt łączy ich środki dwiema krzywymi. Postęp przewijania przesuwa po nich płótno ze sceną 3D i zmienia jego wielkość,
 * a osobno prowadzi obrót (od 82 do 720 stopni) i pochylenie. Przewijanie w górę cofa cały lot.
 *
 * Ramki data-spot:
 * - Dokładnie trzy, w dowolnym miejscu sekcji, w kolejności lotu. Liczy się ich położenie i szerokość, bryła wypełnia ok. 90% ramki.
 * - Mogą być position:absolute albo zwykłym elementem w układzie (np. pusty kwadrat między ikonami). Zmiana okna przelicza trasę.
 *
 * Własna bryła (opcja mesh): { parts: [ { positions: [x,y,z,...], normals: [...], indices: [...], material: "copper" }, ... ] }.
 * - normals i indices można pominąć. material to "copper", "brass", "steel", "glass", "rubber" albo { color, dark, rough, grain, metal }.
 * - Oś y w górę, przód bryły w stronę +z. Rozmiar i środek dopasowują się same (środek obrotu można podać w opcji center).
 * - ao (opcja): 0 do 255 na wierzchołek, zacienienie zagłębień. Z pliku glTF/GLB wyjmiesz te tablice dowolnym konwerterem.
 * - Bez mesh rysowany jest prosty hełm z brył obrotowych.
 *
 * Wymagania i zachowanie:
 * - Sekcja powinna być dłuższa niż okno (zwykle 2 do 4 wysokości okna). Lot zaczyna się, gdy jej góra jest u góry okna, a kończy, gdy jej
 *   dół dochodzi do 25% wysokości okna. Sama nie zmienia przewijania strony, działa też w przewijanym kontenerze.
 * - Płótno leży nad treścią i nie łapie kliknięć. Na telefonie działa tak samo, z mniejszą rozdzielczością.
 * - Bez WebGL2 bryła jest namalowana raz na zwykłym płótnie i leci bez obrotu. Przy „ogranicz ruch” nie leci i się nie obraca:
 *   stoi w tej z trzech ramek, która jest akurat na ekranie, i przeskakuje do następnej, gdy ta się pojawi.
 *
 * Zwraca: { setProgress(0 do 1 albo null, null oddaje sterowanie przewijaniu), refresh(), destroy() }.
 * Zależności: brak. Jeden plik.
 */
function flySolid(el, options) {
  const o = Object.assign(
    {
      mesh: null, // własna bryła, opis wyżej
      center: null, // [x, y, z] środka obrotu w układzie siatki (domyślnie środek bryły)
      track: null, // element albo selektor, którego przewinięcie steruje lotem (domyślnie sama sekcja)
      end: 0.25, // lot kończy się, gdy dół sekcji jest na tej wysokości okna (0 = góra okna, 1 = dół)
      smooth: 0.12, // miękkość dogonienia przewijania na 1/60 s (1 = bez wygładzania)
      yaw: [81.8, 720], // obrót wokół pionu: początek i koniec, w stopniach
      pitch: [15, -18, 9], // pochylenie na początku, w środku i na końcu, w stopniach
      fill: 0.9, // jaką część ramki wypełnia bryła
      light: 1.15, // jasność odbić
      zIndex: 5, // warstwa płótna nad treścią
    },
    options || {}
  );
  if (!el) { console.warn("flySolid: nie ma sekcji, w której ma lecieć bryła."); return null; }
  const spots = [...el.querySelectorAll("[data-spot]")];
  if (spots.length !== 3) { console.warn(`flySolid: potrzebne są dokładnie trzy elementy z atrybutem data-spot (jest ${spots.length}).`); return null; }

  let style = document.getElementById("fls-style");
  if (!style) {
    style = document.createElement("style"); style.id = "fls-style";
    style.textContent = `:where(.fls-root){position:relative}
:where(.fls-root [data-spot]){pointer-events:none}
:where(.fls-canvas){position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0;will-change:transform}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  el.classList.add("fls-root");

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
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("flySolid: " + gl.getShaderInfoLog(s));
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
  let data;
  try { data = readMesh(o.mesh || spareMesh(), o.center); } catch (e) { console.warn("flySolid: nie rozumiem opcji mesh (potrzebne parts z tablicą positions). Rysuję prosty hełm."); data = readMesh(spareMesh()); }

  const canvas = document.createElement("canvas"); canvas.className = "fls-canvas"; canvas.setAttribute("aria-hidden", "true"); canvas.style.zIndex = o.zIndex;
  // płótno nie może rozpychać strony ani poddać się regułom w rodzaju canvas{max-width:100%}
  Object.assign(canvas.style, { maxWidth: "none", maxHeight: "none", border: "0", margin: "0", padding: "0" });
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" });
  el.appendChild(canvas);

  const reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let reduce = reduceQuery.matches, dead = false, R = null, flat = !gl;
  const DIST = 6.3, HALF = 1 / o.fill;
  // brzeg kadru łagodnie gaśnie, żeby wystający element nie był ucięty nożem
  const EDGE = `vec2 q = gl_FragCoord.xy / uSize; vec2 fade = smoothstep(vec2(0.), vec2(.03), q) * smoothstep(vec2(0.), vec2(.03), 1. - q); alpha *= fade.x * fade.y;`;
  function build() {
    R = { prog: makeProgram(gl, SOLID_V, solidF("uniform vec2 uSize;", EDGE)), parts: uploadMesh(gl, data) };
    gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
  }
  if (gl) try { build(); } catch (e) { console.warn(e.message); flat = true; }

  // ---------- trasa ----------
  let P = [], pageW = 0, pixels = 0;
  function measure() {
    const b = el.getBoundingClientRect(), bw = el.clientLeft, bh = el.clientTop;
    P = spots.map((s) => { const r = s.getBoundingClientRect(); return { x: r.left - b.left - bw + r.width / 2, y: r.top - b.top - bh + r.height / 2, s: r.width || r.height }; });
    pageW = b.width; pixels = 0;
  }
  const bez = (a, b, c, d, t) => { const m = 1 - t; return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d; };
  function curves() { // dwie krzywe: start w dół, potem łagodne wejście w cel z boku
    const [a, b, c] = P, d1 = b.y - a.y, d2 = c.y - b.y, dx = c.x - b.x;
    return [[a.x, a.y, a.x, a.y + 0.4 * d1, b.x, b.y - 0.3 * d1, b.x, b.y], [b.x, b.y, b.x, b.y + 0.3 * d2, b.x + 0.6 * dx, c.y - 0.2 * d2, c.x, c.y]];
  }
  let table = null;
  function lengths() { // równe tempo po długości trasy, jak przy ruchu po ścieżce
    const C = curves(), pts = [];
    C.forEach((k, i) => { for (let j = i ? 1 : 0; j <= 60; j++) { const t = j / 60; pts.push([bez(k[0], k[2], k[4], k[6], t), bez(k[1], k[3], k[5], k[7], t)]); } });
    const at = [0]; for (let i = 1; i < pts.length; i++) at[i] = at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    table = { pts, at, total: at[at.length - 1] || 1 };
  }
  function where(p) {
    const d = p * table.total, { pts, at } = table; let i = 1; while (i < at.length - 1 && at[i] < d) i++;
    const t = (d - at[i - 1]) / (at[i] - at[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
  }

  const track = (typeof o.track === "string" ? document.querySelector(o.track) : o.track) || el;
  const inOut = (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
  const target = () => { if (forced != null) return forced; const r = track.getBoundingClientRect(), way = r.height - innerHeight * o.end; return Math.max(0, Math.min(1, -r.top / Math.max(way, 1))); };
  let forced = null, now01 = null, raf = 0, last = 0, visible = true, dirty = true;

  function nearest() { // przy ograniczonym ruchu: ramka, której największa część jest na ekranie, a gdy żadnej nie ma, najbliższa środka okna
    const score = spots.map((e) => { const r = e.getBoundingClientRect(), seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); return seen > 0 ? seen / Math.min(r.height || 1, innerHeight) : -Math.abs((r.top + r.bottom - innerHeight) / 2); });
    return score.indexOf(Math.max(...score)) / 2;
  }
  function render(p) {
    if (!table) return;
    const [x, y] = reduce ? [P[p * 2].x, P[p * 2].y] : where(p), half = p < 0.5 ? p * 2 : (p - 0.5) * 2, size = p < 0.5 ? P[0].s + (P[1].s - P[0].s) * half : P[1].s + (P[2].s - P[1].s) * half;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), want = Math.min(size * dpr, 1800);
    // rozdzielczość płótna skacze stopniami, więc nie jest budowane od nowa w każdej klatce
    const step = Math.max(96, Math.pow(1.35, Math.ceil(Math.log(want) / Math.log(1.35)))) | 0;
    const fresh = step !== pixels; if (fresh) { pixels = step; canvas.width = canvas.height = step; canvas.style.width = canvas.style.height = step + "px"; }
    canvas.style.transform = `translate(${x - size / 2}px,${y - size / 2}px) scale(${size / step})`;
    const yaw = (reduce ? o.yaw[p ? 1 : 0] : o.yaw[0] + (o.yaw[1] - o.yaw[0]) * inOut(p)) * DEG;
    const pitch = (reduce ? o.pitch[p ? 2 : 0] : p < 0.5 ? o.pitch[0] + (o.pitch[1] - o.pitch[0]) * half * half : o.pitch[1] + (o.pitch[2] - o.pitch[1]) * (1 - (1 - half) * (1 - half))) * DEG;
    if (flat) { if (fresh || !painted) { painted = true; if (!gl) paintFlat(canvas, data, modelMatrix(data, 0.6, 0.1, 1), HALF); } return; }
    if (!R) return;
    gl.viewport(0, 0, step, step); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const u = R.prog.u; gl.useProgram(R.prog.pr);
    gl.uniformMatrix4fv(u.uModel, false, modelMatrix(data, yaw, pitch, 1)); gl.uniformMatrix4fv(u.uProj, false, cameraMatrix(DIST, HALF, HALF)); gl.uniform3f(u.uEye, 0, 0, DIST); gl.uniform2f(u.uSize, step, step);
    drawMesh(gl, R.prog, R.parts, o.light);
  }
  let painted = false;

  function frame(now) {
    raf = 0; if (dead || !table) return;
    const dt = Math.min(last ? now - last : 16.7, 100); last = now;
    const to = reduce ? nearest() : target(); if (now01 == null) now01 = to;
    const gap = to - now01, k = reduce || o.smooth >= 1 ? 1 : 1 - Math.pow(1 - o.smooth, dt / 16.67);
    now01 = Math.abs(gap) < 0.0002 ? to : now01 + gap * k;
    render(now01); dirty = false;
    if (now01 !== to && visible && !document.hidden) raf = requestAnimationFrame(frame); else last = 0; // stoi, gdy strona stoi
  }
  function wake() { if (!raf && !dead && visible && !document.hidden) raf = requestAnimationFrame(frame); }
  function refresh() { if (dead) return; measure(); if (pageW < 2) return; lengths(); dirty = true; wake(); }

  const onLost = (e) => { e.preventDefault(); R = null; }, onRestored = () => { if (dead) return; build(); pixels = 0; wake(); };
  const onReduce = () => { reduce = reduceQuery.matches; wake(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
  window.addEventListener("scroll", wake, { passive: true, capture: true }); // capture: łapie też przewijane kontenery
  document.addEventListener("visibilitychange", wake); window.addEventListener("load", refresh);
  if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce);
  const ro = new ResizeObserver(refresh); ro.observe(el); spots.forEach((s) => ro.observe(s));
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; wake(); }, { rootMargin: "10%" }); io.observe(el);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh); // napisy po wczytaniu kroju mają inną wysokość
  refresh();

  return {
    setProgress(p) { forced = p == null ? null : Math.max(0, Math.min(1, p)); wake(); },
    refresh, // wywołaj po zmianie treści, która przesuwa ramki
    get progress() { return now01; },
    destroy() {
      if (dead) return; dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("scroll", wake, { capture: true }); window.removeEventListener("load", refresh); document.removeEventListener("visibilitychange", wake);
      if (reduceQuery.removeEventListener) reduceQuery.removeEventListener("change", onReduce);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      canvas.remove(); el.classList.remove("fls-root");
      const st = document.getElementById("fls-style"); if (st && (st.dataset.uses = String(Number(st.dataset.uses) - 1)) === "0") st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { flySolid };
