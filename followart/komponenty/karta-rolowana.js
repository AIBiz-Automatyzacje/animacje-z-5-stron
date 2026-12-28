/**
 * Karta rolowana
 * Karty nawinięte na niewidoczne walce wiszą przed wielkim słowem: przewijanie przesuwa je po walcu, więc zwijają się
 * i odwijają jak kartka na wałku, na końcu odjeżdżają w górę, a kamera lekko krąży wokół nich za myszą albo palcem.
 *
 * Użycie:
 *   <section id="raport" style="height:280vh">
 *     <div id="scena" style="position:sticky;top:0;height:100vh;overflow:hidden;display:grid;place-items:center">
 *       <h2 style="font-size:20vw;margin:0">RAPORT</h2>
 *     </div>
 *   </section>
 *   <script src="karta-rolowana.js"></script>
 *   <script>
 *     rolledCards(document.getElementById("scena"), { track: document.getElementById("raport"), cards: ["data:image/png;base64,…", document.querySelector("#ekran2")] });
 *   </script>
 *
 * Mechanizm: karta to siatka o szerokości 1, której wiersze leżą na walcu o promieniu `radius`:
 * kąt = (v − 0,5) · długość / promień + offset + postęp, y = sin(kąt) · promień, z = cos(kąt) · promień.
 * Postęp przewijania (0 do 1) przechodzi przez easeInOutSine i jest przeskalowany na −0,25 do 1 radiana, więc karta
 * ślizga się po walcu i zmienia widoczne zagięcie. Na ostatnich 20% drogi wszystkie karty jadą w górę o `lift` jednostki.
 * Kamera stoi na kuli o promieniu 8 i patrzy w jej środek, mysz wychyla ją o ±0,2 radiana w obu osiach.
 *
 * Wymagania i ograniczenia:
 * - Pierwszy argument to scena: element z wielkim słowem, najlepiej przypięty (`position: sticky`) i wysoki na okno.
 *   Dostaje `position: relative`, gdy był static, oraz `isolation: isolate`. Płótno leży na całej scenie (inset 0)
 *   nad jej treścią i nie łapie kliknięć. Tekst, który ma zostać nad kartami, dostaje `position: relative; z-index: 2`.
 * - `track`: wysoka sekcja, której przewinięcie daje postęp (domyślnie sama scena). Wjazd sekcji od dołu okna do góry to
 *   postęp od 0 do `rest`, potem karty stoją przez `hold` wysokości okna, a reszta wysokości sekcji prowadzi do 1.
 *   Sekcja 280vh: wjazd 100vh, postój 100vh, wyjście 80vh. Sekcja wysoka na jedno okno nie ma postoju, a wyjście idzie
 *   razem z jej odjazdem. Gdy przewija się element, a nie okno, podaj go w `scroller`.
 * - `cards`: od 1 do kilku kart. Każda to obraz (<img>, <canvas>, ImageBitmap, data URI) albo obiekt { image, back, … }.
 *   Karta bierze proporcje z obrazu (w oryginale 1 : 2, pionowy ekran telefonu). Czytelna jest wewnętrzna strona zwoju,
 *   zewnętrzna pokazuje ten sam obraz w odbiciu; własny tył podasz w `back` (obraz albo kolor "#RRGGBB").
 *   Obraz z innej domeny bez CORS (albo plik z dysku przy file://) zablokuje WebGL: daj data URI albo tę samą domenę.
 * - Gotowe położenia są dla jednej, dwóch i trzech kart. Własne wpisujesz w obiekcie karty: { image, radius, offset,
 *   position: [x, y, z], rotation: [x, y, z], scale }. Mniejszy promień to mocniej zawinięta karta.
 * - Karta w kolorze liter zlewa się z nimi: czarna karta na czarnym słowie potrzebuje jasnego brzegu albo innego koloru.
 * - Na wąskim ekranie karty dopasowują się do szerokości sceny; inne ustawienia dla układu węższego niż wysoki podasz
 *   w `narrow`, np. { zoom: 1.2, offsetY: 0.05 }.
 * - Palec przesuwany w poziomie wychyla kamerę i po puszczeniu ona wraca (scena dostaje `touch-action: pan-y`,
 *   przewijanie w pionie działa). `touch: false` to wyłącza. Kółka myszy komponent nie przechwytuje.
 * - Przy „ogranicz ruch” karty stoją w pozycji `rest`. Bez WebGL (i na czas utraty kontekstu) te same obrazy leżą płasko,
 *   lekko obrócone, na środku sceny.
 * - Jeden kontekst WebGL na scenę. Rysuje tylko, gdy coś się zmienia, a poza ekranem stoi.
 *
 * Zależności: brak. Jeden plik.
 */
function rolledCards(el, options) {
  const o = Object.assign(
    {
      cards: null, // tablica kart (patrz komentarz wyżej)
      track: null, // element, którego przewinięcie daje postęp; domyślnie scena
      scroller: null, // przewijany element; domyślnie okno
      hold: 1, // ile wysokości okna karty stoją w pozycji spoczynku
      rest: 0.58, // postęp w chwili, gdy sekcja stoi na górze okna
      smooth: 0, // wygładzanie postępu na klatkę 16 ms (0 = wprost z przewijania, 0.1 = miękko)
      rollFrom: -0.25, // przesunięcie po walcu na początku (radiany)
      rollTo: 1, // przesunięcie po walcu na końcu (radiany)
      lift: 1.1, // o ile jednostek karty jadą w górę na końcu
      liftFrom: 0.8, // od którego postępu zaczynają jechać w górę
      orbit: 8, // promień kuli, po której krąży kamera
      center: [0, 0, -4], // punkt, na który patrzy kamera
      mouseOrbit: 0.4, // pełny zakres wychylenia kamery w radianach (±połowa)
      mouseEase: 0.05, // wygładzanie myszy na klatkę 16 ms
      touch: true, // palec w poziomie wychyla kamerę
      fov: 41.7, // pionowy kąt widzenia w stopniach przy scenie co najmniej tak szerokiej jak 0,81 wysokości
      zoom: 1, // powiększenie całej sceny
      offsetX: 0, // przesunięcie kart w poziomie, ułamek szerokości sceny
      offsetY: 0, // przesunięcie w pionie, ułamek wysokości (dodatnie w dół)
      corner: 0.05, // zaokrąglenie rogów karty, ułamek jej szerokości
      narrow: null, // nadpisane opcje, gdy scena jest węższa niż wysoka
      segments: 48, // na ile pasków dzielić kartę (gładkość zwoju)
      zIndex: 1, // warstwa płótna w scenie
    },
    options || {}
  );
  // położenia zmierzone na oryginale (dwie karty) i dwa własne układy: jedna karta, trzy karty
  const A = { radius: 1.96, offset: -0.48, position: [-0.59, 0.4, 0.5], rotation: [0, 2.6, 0.4], scale: 1.3 };
  const B = { radius: 0.87, offset: -1.04, position: [-0.3, 1.2, -3.5], rotation: [0, -2.4, -0.41], scale: 1.8 };
  const PLACES = {
    1: [{ radius: 1.5, offset: -0.6, position: [-0.55, 0.5, 0.2], rotation: [0, 2.75, 0.22], scale: 1.45 }],
    2: [A, B],
    3: [A, B, { radius: 1.3, offset: -0.7, position: [2.1, 1.1, -3.2], rotation: [0, 2.3, 0.16], scale: 1.35 }],
  };

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const track = o.track || el, scroller = o.scroller || null;
  const isImage = (it) => typeof it === "string" || it instanceof HTMLImageElement || it instanceof HTMLCanvasElement || (typeof ImageBitmap !== "undefined" && it instanceof ImageBitmap);
  const isColor = (it) => typeof it === "string" && /^#[0-9a-f]{3,8}$/i.test(it);

  // ---------- karty ----------
  let cards = [], dead = false, repaint = null;
  const loaded = new Map(); // data URI -> Image
  const ready = (it) => { const im = typeof it === "string" ? loaded.get(it) : it; return im && (im.naturalWidth || im.width) ? im : null; };
  function readCards(list) {
    if (!Array.isArray(list) || !list.length) { console.warn("rolledCards: opcja cards ma być tablicą z co najmniej jednym obrazem"); list = []; }
    const places = PLACES[Math.min(3, Math.max(1, list.length))];
    if (list.length > 3 && list.slice(3).some((it) => isImage(it) || !it.position)) console.warn("rolledCards: gotowe położenia są dla trzech kart, następnym podaj position, rotation, radius i offset");
    cards = list.map((it, i) => Object.assign({}, places[i % places.length], isImage(it) ? { image: it } : it)).filter((c) => {
      if (isImage(c.image)) return true;
      console.warn("rolledCards: karta bez obrazu (potrzebny <img>, <canvas>, ImageBitmap albo data URI), pomijam ją"); return false;
    });
    cards.forEach((c) => [c.image, c.back].forEach((src) => { // data URI i niewczytane jeszcze <img> dochodzą w tle
      if (typeof src === "string" && !isColor(src) && !loaded.has(src)) { const im = new Image(); im.onload = () => { loaded.set(src, im); if (repaint) repaint(); }; im.onerror = () => console.warn("rolledCards: nie udało się wczytać obrazu karty"); im.src = src; }
      else if (src instanceof HTMLImageElement && !src.complete) src.addEventListener("load", () => { if (repaint) repaint(); }, { once: true });
    }));
  }
  readCards(o.cards);

  // ---------- elementy ----------
  const styleText = el.getAttribute("style"), styleWas = el.style.cssText;
  const prev = { position: el.style.position, isolation: el.style.isolation, touchAction: el.style.touchAction };
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.isolation = "isolate";
  if (o.touch) el.style.touchAction = "pan-y";
  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", maxWidth: "none", maxHeight: "none", margin: "0", display: "block", pointerEvents: "none", zIndex: o.zIndex, transition: "none" });
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });

  // układ zapasowy: te same obrazy płasko, obok siebie, lekko obrócone
  let flat = null;
  function showFlat() {
    if (!flat) {
      flat = document.createElement("rcard-flat"); flat.setAttribute("aria-hidden", "true");
      Object.assign(flat.style, { position: "absolute", inset: "0", display: "flex", alignItems: "center", justifyContent: "center", gap: "2%", pointerEvents: "none", zIndex: o.zIndex, transition: "none" });
      el.appendChild(flat);
    }
    flat.textContent = "";
    cards.forEach((c, i) => {
      const im = ready(c.image); if (!im) return;
      const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, cv = document.createElement("canvas");
      cv.width = 720; cv.height = Math.round((720 * ih) / iw);
      const x = cv.getContext("2d"), r = o.corner * 720;
      x.beginPath(); x.moveTo(r, 0); x.arcTo(720, 0, 720, cv.height, r); x.arcTo(720, cv.height, 0, cv.height, r); x.arcTo(0, cv.height, 0, 0, r); x.arcTo(0, 0, 720, 0, r); x.closePath(); x.clip();
      x.drawImage(im, 0, 0, 720, cv.height);
      const h = Math.min(el.clientHeight * 0.66, (el.clientWidth * 0.8 * ih) / iw / cards.length);
      Object.assign(cv.style, { height: h + "px", width: (h * iw) / ih + "px", flex: "none", transform: `rotate(${[9, -11, 5][i % 3]}deg)`, transition: "none" });
      flat.insertBefore(cv, flat.firstChild); // druga karta stoi po lewej, jak w scenie
    });
  }
  const hideFlat = () => { if (flat) { flat.remove(); flat = null; } };

  // ---------- postęp z przewijania ----------
  let manual = null, goal = o.rest, shown = o.rest;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function fromScroll() {
    const r = track.getBoundingClientRect(), vh = (scroller ? scroller.clientHeight : window.innerHeight) || 1;
    const top = r.top - (scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0);
    const went = 1 - top / vh, all = r.height / vh; // ile okien przejechała góra sekcji od dolnej krawędzi okna
    const end = all > 1.05 ? all : 1.72; // przypięta scena kończy na dole sekcji, zwykła razem z odjazdem
    const hold = clamp(all > 1.05 ? o.hold : 0, 0, Math.max(0, end - 1.2)); // krótka sekcja skraca postój, nie wyjście
    if (went <= 1) return clamp(went, 0, 1) * o.rest;
    if (went <= 1 + hold) return o.rest;
    return clamp(o.rest + ((1 - o.rest) * (went - 1 - hold)) / (end - 1 - hold), 0, 1);
  }
  const readGoal = () => { goal = reduce && manual === null ? o.rest : manual === null ? fromScroll() : manual; };
  const onScroll = () => { if (manual === null && !reduce) { readGoal(); wake(); } };
  const cleanStyle = () => { Object.assign(el.style, prev); if (el.style.cssText === styleWas) { if (styleText === null) el.removeAttribute("style"); else el.setAttribute("style", styleText); } }; // oddaj atrybut znak w znak, bez pustego style=""

  if (!gl) {
    console.warn("rolledCards: brak WebGL, pokazuję płaskie karty");
    repaint = showFlat; showFlat();
    const rs = new ResizeObserver(() => showFlat()); rs.observe(el);
    return {
      setProgress(p) { manual = p == null ? null : clamp(p, 0, 1); }, getProgress: () => (manual === null ? fromScroll() : manual),
      setCards(next) { readCards(next); showFlat(); }, redraw: showFlat, set(next) { Object.assign(o, next); showFlat(); },
      destroy() { if (dead) return; dead = true; repaint = null; rs.disconnect(); hideFlat(); cleanStyle(); },
    };
  }
  el.appendChild(canvas);

  // ---------- shadery ----------
  const VERT = `
  precision highp float;
  attribute vec2 aUv;
  uniform float uRadius, uAngle, uHalf;
  uniform mat4 uModel, uCam;
  varying vec2 vUv;
  void main(){
    float a = uHalf / uRadius * (aUv.y - .5) * 2. + uAngle; // miejsce wiersza na walcu
    vUv = aUv;
    gl_Position = uCam * uModel * vec4(aUv.x - .5, sin(a) * uRadius, cos(a) * uRadius, 1.);
  }`;
  const FRAG = `#extension GL_OES_standard_derivatives : enable
  precision highp float;
  uniform sampler2D uTex; uniform float uHalf, uCorner, uMode; uniform vec3 uColor;
  varying vec2 vUv;
  void main(){
    // wewnętrzna strona zwoju czyta się normalnie, zewnętrzna w odbiciu albo pokazuje własny tył
    float u = uMode > .5 && gl_FrontFacing ? vUv.x : 1. - vUv.x;
    vec4 t = texture2D(uTex, vec2(u, 1. - vUv.y));
    vec2 q = abs(vUv - .5) * vec2(1., 2. * uHalf) - vec2(.5, uHalf) + uCorner;
    float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uCorner, w = max(fwidth(d), 1e-4);
    float a = (q.x > 0. && q.y > 0. ? clamp(.5 - d / w, 0., 1.) : 1.) * t.a;
    if (uMode > .5 != gl_FrontFacing && uMode > -.5) discard; // osobny przebieg dla przodu i tyłu
    if (a < .02) discard;
    gl_FragColor = vec4((uMode > 1.5 ? uColor : t.rgb) * a, a);
  }`;
  let pr, U, buf, count, aniso, textures = null;
  function build() {
    gl.getExtension("OES_standard_derivatives");
    aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(pr, 0, "aUv"); gl.linkProgram(pr); gl.useProgram(pr);
    U = {}; ["uRadius", "uAngle", "uHalf", "uModel", "uCam", "uTex", "uCorner", "uMode", "uColor"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
    const v = [];
    for (let i = 0; i < o.segments; i++) { const a = i / o.segments, b = (i + 1) / o.segments; v.push(0, a, 1, a, 0, b, 0, b, 1, a, 1, b); }
    count = v.length / 2;
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); // gładkie rogi bez sortowania kart
    textures = null;
  }
  const scratch = document.createElement("canvas");
  function texture(im) { // każdy obraz trafia na płótno 1024 × 2048: mipmapy w WebGL 1 wymagają potęgi dwójki
    scratch.width = 1024; scratch.height = 2048;
    scratch.getContext("2d").drawImage(im, 0, 0, 1024, 2048);
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scratch);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    scratch.width = scratch.height = 1;
    return t;
  }
  function upload() {
    if (dead || gl.isContextLost()) return;
    (textures || []).forEach((t) => { gl.deleteTexture(t.front); if (t.back) gl.deleteTexture(t.back); });
    textures = [];
    cards.forEach((c) => {
      const im = ready(c.image); if (!im) return;
      const bk = c.back && !isColor(c.back) ? ready(c.back) : null;
      textures.push({ card: c, front: texture(im), back: bk ? texture(bk) : null, half: ((im.naturalHeight || im.height) / (im.naturalWidth || im.width)) * 0.5 });
    });
    wake();
  }

  // ---------- macierze (kolumnami, jak w WebGL) ----------
  const mul = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; } return r; };
  const rx = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const ry = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const rz = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const place = (p, r, k, up) => { const m = mul(mul(rx(r[0]), ry(r[1])), rz(r[2])); for (let i = 0; i < 12; i++) m[i] *= k; m[12] = p[0]; m[13] = p[1] + up; m[14] = p[2]; return m; };
  const persp = (t, asp, n, f) => new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]);
  const hex = (h) => { let s = h.slice(1); if (s.length < 6) s = s.replace(/./g, "$&$&"); const n = parseInt(s.slice(0, 6), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  // ---------- rozmiar ----------
  let W = 0, H = 0;
  function layout() {
    const w = el.clientWidth, h = el.clientHeight; // bez wpływu transformacji nadrzędnych elementów
    if (w < 2 || h < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = w; H = h; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    readGoal(); wake();
  }

  // ---------- mysz i palec ----------
  let mx = 0.5, my = 0.5, sx = 0.5, sy = 0.5;
  const onMove = (e) => {
    if (reduce || (e.pointerType === "touch" && !o.touch)) return;
    mx = e.clientX / Math.max(1, window.innerWidth); my = e.clientY / Math.max(1, window.innerHeight); wake();
  };
  const onLift = (e) => { if (e.pointerType === "touch") { mx = my = 0.5; wake(); } };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerup", onLift); window.addEventListener("pointercancel", onLift);

  // ---------- rysowanie ----------
  function render() {
    if (!textures || !W || gl.isContextLost()) return;
    const q = o.narrow && W < H ? Object.assign({}, o, o.narrow) : o, asp = W / H;
    const roll = q.rollFrom + (q.rollTo - q.rollFrom) * (0.5 - 0.5 * Math.cos(Math.PI * shown));
    const up = q.lift * (1 - Math.cos((clamp((shown - q.liftFrom) / Math.max(0.001, 1 - q.liftFrom), 0, 1) * Math.PI) / 2));
    // kamera na kuli wokół środka; obrót widoku to odwrotność obrotu kamery
    const ax = (sx - 0.5) * q.mouseOrbit, ay = (sy - 0.5) * q.mouseOrbit, c = q.center;
    const view = mul(mul(rx(ay), ry(ax)), new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -c[0], -c[1], -c[2], 1]));
    view[14] -= q.orbit;
    const proj = persp(q.zoom / (Math.tan((q.fov * Math.PI) / 360) * Math.max(1, 0.81 / asp)), asp, 0.1, 69);
    proj[8] -= q.offsetX * 2; proj[9] += q.offsetY * 2; // przesunięcie gotowego obrazu, bez zmiany perspektywy
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(pr); gl.uniform1i(U.uTex, 0); gl.activeTexture(gl.TEXTURE0);
    gl.uniformMatrix4fv(U.uCam, false, mul(proj, view)); gl.uniform1f(U.uCorner, q.corner);
    for (const t of textures) {
      const k = t.card;
      gl.uniform1f(U.uRadius, k.radius); gl.uniform1f(U.uAngle, k.offset + roll); gl.uniform1f(U.uHalf, t.half);
      gl.uniformMatrix4fv(U.uModel, false, place(k.position, k.rotation, k.scale, up));
      const pass = (mode, tex) => { gl.uniform1f(U.uMode, mode); gl.bindTexture(gl.TEXTURE_2D, tex); gl.drawArrays(gl.TRIANGLES, 0, count); };
      const color = k.back && isColor(k.back);
      if (!t.back && !color) pass(-1, t.front); // obie strony z jednego obrazu
      else { pass(0, t.front); if (color) gl.uniform3fv(U.uColor, hex(k.back)); pass(color ? 2 : 1, color ? t.front : t.back); }
    }
  }

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = -1; // wake() w środku klatki nie uruchomi drugiej pętli
    const dt = last ? Math.min(now - last, 64) : 16; last = now;
    const lerp = (k) => 1 - Math.pow(1 - k, dt / 16);
    sx += (mx - sx) * lerp(o.mouseEase); sy += (my - sy) * lerp(o.mouseEase);
    if (Math.abs(mx - sx) + Math.abs(my - sy) < 0.0006) { sx = mx; sy = my; }
    if (o.smooth > 0 && !reduce) { shown += (goal - shown) * lerp(o.smooth); if (Math.abs(goal - shown) < 0.0004) shown = goal; } else shown = goal;
    render();
    raf = 0;
    if ((sx !== mx || sy !== my || shown !== goal) && visible && !document.hidden) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible && !document.hidden && !dead) raf = requestAnimationFrame(frame); }
  const onVis = () => { if (!document.hidden) { readGoal(); wake(); } };
  document.addEventListener("visibilitychange", onVis);
  (scroller || window).addEventListener("scroll", onScroll, { passive: true });

  // przeglądarka bywa, że odbiera kontekst (uśpienie, dużo kart): na ten czas płaskie karty, potem scena od nowa
  const onLost = (e) => { e.preventDefault(); textures = null; canvas.style.visibility = "hidden"; showFlat(); };
  const onRestored = () => { hideFlat(); canvas.style.visibility = ""; build(); upload(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);

  const ro = new ResizeObserver(layout); ro.observe(el); if (track !== el) ro.observe(track);
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) { readGoal(); wake(); } }); io.observe(el);
  build(); repaint = upload; layout(); shown = goal; upload(); render();

  return {
    setProgress(p) { manual = p == null ? null : clamp(p, 0, 1); readGoal(); wake(); }, // 0..1 zamiast przewijania; null oddaje sterowanie przewijaniu
    getProgress: () => shown,
    setCards(next) { readCards(next); upload(); }, // podmienia karty
    redraw: () => upload(), // przerysuj, np. gdy zmieniłeś treść płótna albo wczytał się krój
    set(next) { Object.assign(o, next); readGoal(); wake(); }, // np. { zoom: 1.2 } albo { hold: 0.5 }
    destroy() {
      if (dead) return; dead = true; repaint = null;
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onLift); window.removeEventListener("pointercancel", onLift);
      document.removeEventListener("visibilitychange", onVis); (scroller || window).removeEventListener("scroll", onScroll);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); // zwalnia też tekstury
      hideFlat(); canvas.remove(); cleanStyle();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { rolledCards };
