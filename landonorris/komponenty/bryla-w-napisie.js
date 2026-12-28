/**
 * Bryła w napisie
 * Litera O w wielkim napisie zamieniona na bryłę 3D: sama powoli się kręci, można ją złapać i obrócić, a na żądanie obrasta lustrem.
 *
 * Użycie:
 *   <h1 id="ton" style="margin:0;text-align:center;font:900 30vw/1 'Arial Black',sans-serif;color:#e8590c;background:#141414">T<span data-solid>O</span>N</h1>
 *   <button id="lustro">Lustro</button>
 *   <script src="bryla-w-napisie.js"></script>
 *   <script>
 *     const ton = solidWord(document.getElementById("ton"));
 *     document.getElementById("lustro").onclick = () => ton.toggle();
 *   </script>
 *
 * Mechanizm: litery zostają zwykłym tekstem, a w miejscu elementu data-solid leży przezroczyste płótno z bryłą, większą od liter,
 * która lekko na nie zachodzi. Przeciąganie w poziomie obraca bryłę, po puszczeniu jedzie jeszcze rozpędem. Odbicia stoją w miejscu,
 * jak lampy w studiu. toggle() prowadzi z góry na dół granicę, za którą powierzchnia zmienia się w lustrzane kafelki z błyskami,
 * a bryła robi w tym czasie jeden pełny obrót i wraca przodem do widza.
 *
 * Własna bryła (opcja mesh): { parts: [ { positions: [x,y,z,...], normals: [...], indices: [...], material: "copper" }, ... ] }.
 * - normals i indices można pominąć. material to "copper", "brass", "steel", "glass", "rubber" albo { color, dark, rough, grain, metal }.
 * - Oś y w górę, przód w stronę +z. Rozmiar i środek dopasowują się same (środek obrotu można podać w opcji center).
 * - tiles: true albo false przy części mówi, czy obrasta kafelkami (domyślnie copper i steel). ao (opcja): zacienienie 0 do 255 na wierzchołek.
 * - Bez mesh rysowany jest prosty hełm z brył obrotowych.
 *
 * Wymagania i zachowanie:
 * - Najlepiej wygląda słowo symetryczne, z jednakową liczbą liter po bokach (TON, SOS, DOM, KOT). Litera w data-solid zostaje w tekście,
 *   więc czytniki ekranu czytają całe słowo. Krój, wielkość i kolor liter ustawiasz w CSS nagłówka.
 * - Płótno jest ok. 2,4 raza większe od bryły, żeby zmieściły się promienie błysków. Nie łapie kliknięć i nie rozpycha strony.
 * - Przeciąganie działa na całym nagłówku (albo na elemencie z opcji area), także palcem. Przewijanie strony zostaje normalne.
 * - Klawiatura: gdy nagłówek ma tabindex="0", strzałki w lewo i w prawo obracają bryłę.
 * - Bez WebGL2 bryła jest namalowana raz na zwykłym płótnie. Przy „ogranicz ruch” stoi, a toggle() zmienia powierzchnię od razu.
 *
 * Zwraca: { toggle(true albo false), spin(stopnie), destroy() }.
 * Zależności: brak. Jeden plik.
 */
function solidWord(el, options) {
  const o = Object.assign(
    {
      mesh: null, // własna bryła, opis wyżej
      center: null, // [x, y, z] środka obrotu w układzie siatki (domyślnie środek bryły)
      size: 1.56, // średnica bryły w wielkościach pisma (em)
      slot: 0.56, // szerokość miejsca po literze O w em: mniejsza niż bryła, żeby zachodziła na sąsiednie litery
      area: null, // element albo selektor, na którym można przeciągać (domyślnie cały nagłówek)
      startYaw: 24, // obrót na starcie w stopniach
      spin: 0.25, // samoczynny obrót w radianach na sekundę
      tiltX: 21, // pochylenie za myszą w pionie, w stopniach
      tiltY: 10.5, // obrót za myszą w poziomie, w stopniach
      dragSpeed: 0.4, // stopnie obrotu na 1 px przeciągania
      dragEase: 0.05, // miękkość rozpędu na 1/60 s
      light: 1.25, // jasność odbić
      tile: 0.1, // wielkość kafelka w radianach
      sparks: 26, // ile punktów może błysnąć (naraz widać jeden lub dwa)
      glint: 0.9, // jak dokładnie punkt musi patrzeć na widza, żeby błysnąć (0 do 1)
      tileCenter: [0, 0, 0], // środek kopuły w układzie siatki: wokół niego układają się rzędy kafelków
      flare: 1.35, // zasięg promieni względem promienia bryły
      duration: 2000, // czas zmiany w lustro
    },
    options || {}
  );
  const slot = el && el.querySelector("[data-solid]");
  if (!slot) { console.warn("solidWord: w nagłówku musi być element z atrybutem data-solid w miejscu litery, np. T<span data-solid>O</span>N."); return null; }

  let style = document.getElementById("slw-style");
  if (!style) {
    style = document.createElement("style"); style.id = "slw-style";
    style.textContent = `:where(.slw-root){cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}
:where(.slw-root:active){cursor:grabbing}
:where(.slw-slot){position:relative;display:inline-block;text-align:center;color:transparent;-webkit-text-fill-color:transparent;letter-spacing:0}
:where(.slw-canvas){position:absolute;left:50%;top:50%;pointer-events:none}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  const area = (typeof o.area === "string" ? document.querySelector(o.area) : o.area) || el;
  area.classList.add("slw-root"); slot.classList.add("slw-slot"); slot.style.width = o.slot + "em";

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
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("solidWord: " + gl.getShaderInfoLog(s));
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
  try { data = readMesh(o.mesh || spareMesh(), o.center); } catch (e) { console.warn("solidWord: nie rozumiem opcji mesh (potrzebne parts z tablicą positions). Rysuję prosty hełm."); data = readMesh(spareMesh()); }

  const canvas = document.createElement("canvas"); canvas.className = "slw-canvas"; canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { maxWidth: "none", maxHeight: "none", border: "0", margin: "0", padding: "0" });
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" });
  slot.appendChild(canvas);
  const reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let reduce = reduceQuery.matches, dead = false, R = null, side = 0;
  const ROOM = 2.4, DIST = 6.3, span = spanY(data);

  function build() {
    R = { solid: makeProgram(gl, SOLID_V, solidF(MIRROR, MIRROR_ON)), parts: uploadMesh(gl, data), flares: buildFlares(gl, data, o.sparks) };
    gl.clearColor(0, 0, 0, 0);
  }
  if (gl) try { build(); } catch (e) { console.warn(e.message); R = null; }

  // ---------- ruch ----------
  let yaw = o.startYaw * DEG, push = 0, turn = 0, mirror = 0, tween = null, lit = false;
  const mouse = [0, 0], tilt = [0, 0];
  const expo = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2);
  const back = (t) => { const s = 1.70158 * 1.525; return t < 0.5 ? (Math.pow(2 * t, 2) * ((s + 1) * 2 * t - s)) / 2 : (Math.pow(2 * t - 2, 2) * ((s + 1) * (2 * t - 2) + s) + 2) / 2; };

  function layout() {
    if (dead) return;
    const cs = getComputedStyle(slot), em = parseFloat(cs.fontSize) || 16, css = em * o.size * ROOM;
    // środek bryły w środku wysokości liter, a nie w środku wiersza
    const pen = document.createElement("canvas").getContext("2d"); pen.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = pen.measureText("O"), drop = m.fontBoundingBoxAscent != null ? (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 : 0;
    canvas.style.width = canvas.style.height = css + "px"; canvas.style.transform = `translate(-50%,-50%) translateY(${drop}px)`;
    const px = Math.max(32, Math.min(2200, Math.round(css * Math.min(window.devicePixelRatio || 1, 2))));
    if (px !== side) { side = px; canvas.width = canvas.height = px; if (!gl) paintFlat(canvas, data, modelMatrix(data, yaw, 0.1, 1), ROOM); }
    if (!R && gl) paintedOut();
    if (reduce) draw(); else wake();
  }
  function paintedOut() { canvas.style.visibility = "hidden"; slot.style.color = "inherit"; slot.style.webkitTextFillColor = "currentColor"; } // WebGL jest, ale nie zbudował sceny: wraca litera

  function draw() {
    if (!R || !side) return;
    const model = modelMatrix(data, yaw + turn + tilt[0], tilt[1], 1, "view"), proj = cameraMatrix(DIST, ROOM, ROOM);
    gl.viewport(0, 0, side, side); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    let u = R.solid.u; gl.useProgram(R.solid.pr);
    gl.uniformMatrix4fv(u.uModel, false, model); gl.uniformMatrix4fv(u.uProj, false, proj); gl.uniform3f(u.uEye, 0, 0, DIST);
    gl.uniform1f(u.uMirror, mirror); gl.uniform1f(u.uTile, o.tile); gl.uniform2fv(u.uSpan, span); gl.uniform3fv(u.uCenter, o.tileCenter);
    drawMesh(gl, R.solid, R.parts, o.light, mirror >= 1);
    if (mirror > 0.01) {
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      u = R.flares.prog.u; gl.useProgram(R.flares.prog.pr); gl.bindVertexArray(R.flares.vao);
      gl.uniformMatrix4fv(u.uModel, false, model); gl.uniformMatrix4fv(u.uProj, false, proj); gl.uniform2f(u.uSize, o.flare / ROOM, o.flare / ROOM);
      gl.uniform1f(u.uPower, 1); gl.uniform1f(u.uMirror, mirror); gl.uniform2fv(u.uSpan, span); gl.uniform1f(u.uCover, 0.55); gl.uniform1f(u.uGlint, o.glint);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, R.flares.count); gl.bindVertexArray(null);
    }
  }
  let raf = 0, last = 0, visible = true;
  function frame(now) {
    raf = 0; if (dead || !R) return;
    const dt = Math.min(last ? now - last : 16.7, 100); last = now;
    const follow = 1 - Math.exp((-0.025 * dt) / 10), part = 1 - Math.pow(1 - o.dragEase, dt / 16.67);
    tilt[0] += (mouse[0] * o.tiltY * DEG - tilt[0]) * follow; tilt[1] += (mouse[1] * o.tiltX * DEG - tilt[1]) * follow;
    yaw += push * part; push -= push * part;
    if (!grab && !tween) yaw += o.spin * (dt / 1000);
    if (tween) {
      const t = (now - tween.at) / o.duration; mirror = tween.from + (tween.to - tween.from) * expo(t); yaw = tween.yaw + (o.startYaw * DEG - tween.yaw) * expo(t); push = 0; turn = Math.PI * 2 * back(Math.min(1, t));
      if (t >= 1) { tween = null; turn = 0; mirror = lit ? 1 : 0; }
    }
    draw();
    if (visible && !document.hidden) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && R && visible && !reduce && !dead && !document.hidden) raf = requestAnimationFrame(frame); }

  let grab = null;
  const down = (e) => { if ((e.pointerType === "mouse" && e.button) || (e.target.closest && e.target.closest("a,button,input,select,textarea"))) return; grab = { id: e.pointerId, x: e.clientX }; };
  const move = (e) => {
    if (e.isPrimary !== false) { mouse[0] = (e.clientX / innerWidth) * 2 - 1; mouse[1] = (e.clientY / innerHeight) * 2 - 1; }
    if (grab && e.pointerId === grab.id) { const d = (e.clientX - grab.x) * o.dragSpeed * DEG; grab.x = e.clientX; if (reduce) { yaw += d; draw(); } else push += d; }
  };
  const up = (e) => { if (grab && e.pointerId === grab.id) grab = null; };
  const key = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || e.target !== el) return; e.preventDefault(); spin(d * 30); };
  function spin(deg) { if (reduce) { yaw += deg * DEG; draw(); } else { push += deg * DEG; wake(); } }
  function toggle(on) {
    const want = on == null ? !lit : !!on; if (dead || want === lit) return lit; lit = want;
    if (!R) return lit;
    if (reduce) { mirror = lit ? 1 : 0; draw(); return lit; }
    yaw = ((((yaw + turn) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI; // najbliższa droga z powrotem do przodu
    tween = { from: mirror, to: lit ? 1 : 0, at: performance.now(), yaw }; wake(); return lit;
  }

  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; R = null; }, onRestored = () => { if (dead) return; last = 0; build(); if (reduce) draw(); else wake(); };
  const onVisibility = () => { last = 0; wake(); };
  const onReduce = () => { reduce = reduceQuery.matches; cancelAnimationFrame(raf); raf = 0; last = 0; tween = null; turn = 0; mirror = lit ? 1 : 0; if (reduce) draw(); else wake(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
  area.addEventListener("pointerdown", down); window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); el.addEventListener("keydown", key);
  document.addEventListener("visibilitychange", onVisibility); if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce);
  const ro = new ResizeObserver(layout); ro.observe(el); ro.observe(slot);
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; wake(); }); io.observe(canvas);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();

  return {
    toggle, spin,
    get mirrored() { return lit; },
    destroy() {
      if (dead) return; dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      area.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); el.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", onVisibility); if (reduceQuery.removeEventListener) reduceQuery.removeEventListener("change", onReduce);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      canvas.remove(); area.classList.remove("slw-root"); slot.classList.remove("slw-slot"); slot.style.width = slot.style.color = slot.style.webkitTextFillColor = "";
      const st = document.getElementById("slw-style"); if (st && (st.dataset.uses = String(Number(st.dataset.uses) - 1)) === "0") st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { solidWord };
