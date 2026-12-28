/**
 * Karta na kuli
 * Szeroki ekran (zrzut panelu, strony, raportu) toczy się po powierzchni niewidocznej kuli przed wielkim słowem:
 * wjeżdża od dołu przechylony w jedną stronę, prostuje się i odjeżdża górą przechylony w drugą. Kamera krąży za myszą.
 *
 * Użycie:
 *   <section id="panel" style="height:240vh">
 *     <div id="scena" style="position:sticky;top:0;height:100vh;overflow:hidden;display:grid;place-items:center">
 *       <h2 style="font-size:20vw;margin:0">PANEL</h2>
 *     </div>
 *   </section>
 *   <script src="karta-na-kuli.js"></script>
 *   <script>
 *     sphereCard(document.getElementById("scena"), { track: document.getElementById("panel"), image: "data:image/png;base64,…", radius: 3, shade: 0.5, hold: 0.4 });
 *   </script>
 *
 * Mechanizm: obraz to siatka ułożona na kuli o promieniu `radius` (szerokość obrazu to 2 jednostki łuku). Przewijanie obraca
 * ją po kuli w pionie o 1,3 radiana, więc zmienia się pochylenie i skrót, a cała kula w tym czasie opada, dzięki czemu obraz
 * przechodzi przez okno od dołu do góry. Kamera stoi na kuli o promieniu 18 i patrzy w jej środek, mysz wychyla ją o ±0,2 rad.
 *
 * Wymagania i ograniczenia:
 * - Pierwszy argument to scena: element z wielkim słowem, najlepiej przypięty (`position: sticky`) i wysoki na okno. Dostaje
 *   `position: relative`, gdy był static, oraz `isolation: isolate`. Płótno leży na całej scenie nad jej treścią i nie łapie
 *   kliknięć. Tekst, który ma zostać nad ekranem, dostaje `position: relative; z-index: 2`.
 * - `image`: <img>, <canvas>, ImageBitmap albo data URI, w poziomie. Proporcje bierze z obrazu (w oryginale 1 : 0,534).
 *   Obraz z innej domeny bez CORS (albo plik z dysku przy file://) zablokuje WebGL: daj data URI albo tę samą domenę.
 *   Szeroki zrzut pełen drobnego tekstu jest na telefonie nieczytelny. Przygotuj drugi, wyższy i z większymi napisami,
 *   i podmień go przez `setImage()`.
 * - `radius`: oryginał ma 6,3 i wygięcia prawie nie widać, zmienia się samo pochylenie. Mniejszy promień (2,5 do 3,5) mocniej
 *   wygina ekran, a droga i pochylenie zostają te same. Poniżej 1 obraz zawija się za kulę.
 * - Droga jest liczona względem okna, a nie sceny, więc wygląda tak samo, gdy scena jest przypięta i gdy przewija się ze stroną.
 *   Sekcja (`track`) 200vh daje tempo oryginału, wyższa zwalnia ruch. `hold` zatrzymuje ekran na tyle wysokości okna w chwili,
 *   gdy stoi pośrodku (postęp `rest`). Gdy przewija się element, a nie okno, podaj go w `scroller`.
 * - Ekran na początku i na końcu jest poza oknem. `from` i `to` zawężają drogę, np. { to: 0.75 } zostawia go na końcu w kadrze.
 * - Jasny ekran odcina się od ciemnego tła i odwrotnie. W kolorze liter albo tła zniknie.
 * - Na wąskim ekranie obraz dopasowuje się do szerokości sceny; inne ustawienia dla układu węższego niż wysoki podasz
 *   w `narrow`, np. { zoom: 1.8 }.
 * - Palec przesuwany w poziomie wychyla kamerę i po puszczeniu ona wraca (scena dostaje `touch-action: pan-y`, przewijanie
 *   w pionie działa). W oryginale telefon nie reaguje na palec, wyłączysz to przez `touch: false`. Kółka nie przechwytuje.
 * - Przy „ogranicz ruch” ekran stoi w pozycji `rest`. Bez WebGL i na czas utraty kontekstu ten sam obraz leży płasko na środku.
 * - Jeden kontekst WebGL na scenę. Rysuje tylko, gdy coś się zmienia, a poza ekranem stoi.
 *
 * Zależności: brak. Jeden plik.
 */
function sphereCard(el, options) {
  const o = Object.assign(
    {
      image: null, // obraz ekranu
      track: null, // element, którego przewinięcie daje postęp; domyślnie scena
      scroller: null, // przewijany element; domyślnie okno
      hold: 0, // ile wysokości okna ekran stoi w pozycji `rest`
      rest: 0.47, // postęp, przy którym ekran jest pośrodku
      from: 0, // postęp na początku drogi
      to: 1, // postęp na końcu drogi
      radius: 6.3, // promień kuli; mniejszy = mocniejsze wygięcie
      shade: 0, // światło na wygięciu: 0 = brak (jak w oryginale), 1 = mocne
      roll: 1.305, // o ile radianów ekran obraca się po kuli na całej drodze
      travel: 2, // ile wysokości okna przejeżdża razem ze stroną na całej drodze
      drop: 16, // o ile jednostek kula w tym czasie opada
      position: [-12.4, -3.6, 8.8], // środek kuli w połowie drogi
      rotation: [0.24, 1.95, -0.04], // obrót kuli w radianach
      offset: -5.4, // miejsce obrazu na równiku kuli w radianach
      scale: 4, // skala obrazu
      orbit: 18, // promień kuli, po której krąży kamera
      center: [0, 0, -14], // punkt, na który patrzy kamera
      mouseOrbit: 0.4, // pełny zakres wychylenia kamery w radianach (±połowa)
      mouseEase: 0.05, // wygładzanie myszy na klatkę 16 ms
      touch: true, // palec w poziomie wychyla kamerę
      zoom: 1, // powiększenie
      offsetX: 0, // przesunięcie w poziomie, ułamek szerokości sceny
      offsetY: 0.1, // przesunięcie w pionie, ułamek wysokości okna (dodatnie w dół)
      corner: 0, // zaokrąglenie rogów, ułamek szerokości obrazu
      narrow: null, // nadpisane opcje, gdy scena jest węższa niż wysoka
      segments: 40, // gęstość siatki
      zIndex: 1, // warstwa płótna w scenie
      fallbackWidth: "52%", // szerokość płaskiego obrazu w układzie zapasowym
    },
    options || {}
  );
  const LATE = 0.198; // ekran rusza, gdy sekcja weszła już na tyle wysokości okna (w oryginale leży niżej w sekcji)
  const BASE_R = 6.3; // promień oryginału: droga ekranu jest z niego liczona przy każdym `radius`
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const track = o.track || el, scroller = o.scroller || null;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // ---------- elementy ----------
  const styleText = el.getAttribute("style"), styleWas = el.style.cssText;
  const prev = { position: el.style.position, isolation: el.style.isolation, touchAction: el.style.touchAction };
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.isolation = "isolate";
  if (o.touch && !reduce) el.style.touchAction = "pan-y";
  const cleanStyle = () => { Object.assign(el.style, prev); if (el.style.cssText === styleWas) { if (styleText === null) el.removeAttribute("style"); else el.setAttribute("style", styleText); } }; // oddaj atrybut znak w znak
  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", maxWidth: "none", maxHeight: "none", margin: "0", display: "block", pointerEvents: "none", zIndex: o.zIndex, transition: "none" });
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });

  let source = null, dead = false, flat = null, lost = !gl;
  const ready = () => source && (source.naturalWidth || (!(source instanceof HTMLImageElement) && source.width));
  function take(image) {
    if (!image) { console.warn("sphereCard: brak obrazu w opcji image"); source = null; return; }
    if (typeof image === "string") { source = new Image(); source.onerror = () => console.warn("sphereCard: nie udało się wczytać obrazu"); source.src = image; } else source = image;
    const show = () => { if (!dead) { if (lost) showFlat(); else upload(); } };
    if (ready()) show(); else source.addEventListener("load", show, { once: true });
  }
  function showFlat() { // ten sam obraz płasko, na środku
    if (!ready()) return;
    if (!flat) {
      flat = document.createElement("scard-flat"); flat.setAttribute("aria-hidden", "true");
      Object.assign(flat.style, { position: "absolute", inset: "0", display: "grid", placeItems: "center", pointerEvents: "none", zIndex: o.zIndex, transition: "none" });
      el.appendChild(flat);
    }
    const c = document.createElement("canvas"); c.width = source.naturalWidth || source.width; c.height = source.naturalHeight || source.height;
    c.getContext("2d").drawImage(source, 0, 0);
    Object.assign(c.style, { width: el.clientWidth < el.clientHeight && o.narrow ? "88%" : o.fallbackWidth, height: "auto", transform: "rotate(-3deg)", transition: "none" });
    flat.replaceChildren(c);
  }
  const hideFlat = () => { if (flat) { flat.remove(); flat = null; } };

  // ---------- postęp z przewijania ----------
  let manual = null, p = o.rest;
  const windowHeight = () => (scroller ? scroller.clientHeight : window.innerHeight) || 1;
  const topOf = (n) => n.getBoundingClientRect().top - (scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0);
  function fromScroll() {
    const vh = windowHeight(), went = 1 - topOf(track) / vh, all = Math.max(2, track.getBoundingClientRect().height / vh);
    const hold = clamp(o.hold, 0, all - 1), pace = 2 / (all - hold);
    const stop = (((o.rest - o.from) / Math.max(0.01, o.to - o.from)) * 2 + LATE) / pace; // droga do pozycji środkowej
    const w = went < stop ? went : went < stop + hold ? stop : went - hold;
    const raw = clamp((w * pace - LATE) / 2, 0, 1);
    return o.from + (o.to - o.from) * raw;
  }
  const readGoal = () => { p = manual !== null ? manual : reduce ? o.rest : fromScroll(); };
  const onScroll = () => { if (!reduce) { readGoal(); wake(); } };

  // ---------- shadery ----------
  const VERT = `
  precision highp float;
  attribute vec2 aUv;
  uniform float uR, uHalf, uTurn, uRoll;
  uniform vec3 uShift;
  uniform mat4 uModel, uView, uProj;
  varying vec2 vUv; varying vec3 vN, vP;
  void main(){
    float ax = (aUv.x - .5) * 2. / uR + uTurn, ay = (aUv.y - .5) * 2. * uHalf / uR + uRoll;
    vec3 n = vec3(cos(ax), sin(ay), cos(ay) * sin(ax));   // punkt na kuli jednostkowej
    vec4 q = uView * (uModel * vec4(n * uR, 1.) + vec4(uShift, 0.));
    vUv = aUv; vP = q.xyz; vN = mat3(uView[0].xyz, uView[1].xyz, uView[2].xyz) * (mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz) * n);
    gl_Position = uProj * q;
  }`;
  const FRAG = `#extension GL_OES_standard_derivatives : enable
  precision highp float;
  uniform sampler2D uTex; uniform float uHalf, uCorner, uShade; uniform vec3 uMid;
  varying vec2 vUv; varying vec3 vN, vP;
  void main(){
    vec4 t = texture2D(uTex, vec2(vUv.x, 1. - vUv.y));
    vec2 q = abs(vUv - .5) * vec2(1., uHalf) - vec2(.5, uHalf * .5) + uCorner;
    float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uCorner, w = max(fwidth(d), 1e-5);
    float a = (q.x > 0. && q.y > 0. ? clamp(.5 - d / w, 0., 1.) : 1.) * t.a;
    if (a < .02) discard;
    vec3 n = normalize(vN), m = normalize(uMid), sun = normalize(vec3(-.45, .8, .5));
    if (dot(n, vP) > 0.) n = -n;                          // normalna zawsze do widza
    if (dot(m, vP) > 0.) m = -m;
    float light = (dot(n, sun) - dot(m, sun)) * uShade;   // różnica światła względem środka ekranu
    gl_FragColor = vec4(clamp(t.rgb * (1. + min(light, 0.) * 1.6) + max(light, 0.) * .35, 0., 1.) * a, a);
  }`;
  let pr, U, buf, count, tex = null, half = 0.5342, aniso;
  function build() {
    gl.getExtension("OES_standard_derivatives"); aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(pr, 0, "aUv"); gl.linkProgram(pr); gl.useProgram(pr);
    U = {}; ["uR", "uHalf", "uTurn", "uRoll", "uShift", "uModel", "uView", "uProj", "uTex", "uCorner", "uShade", "uMid"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
    const G = o.segments, v = [];
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const a = x / G, b = (x + 1) / G, c = y / G, d = (y + 1) / G; v.push(a, c, b, c, a, d, a, d, b, c, b, d); }
    count = v.length / 2;
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    tex = null;
  }
  function upload() {
    if (dead || lost || gl.isContextLost() || !ready()) return;
    const w = source.naturalWidth || source.width, h = source.naturalHeight || source.height, c = document.createElement("canvas");
    c.width = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE)); c.height = c.width / (h / w > 0.75 ? 1 : 2); // mipmapy w WebGL 1 wymagają potęgi dwójki
    c.getContext("2d").drawImage(source, 0, 0, c.width, c.height);
    try {
      if (tex) gl.deleteTexture(tex);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    } catch (e) {
      console.warn("sphereCard: przeglądarka nie wpuszcza tego obrazu do WebGL (inna domena albo plik z dysku), pokazuję go płasko");
      tex = null; lost = true; canvas.style.visibility = "hidden"; showFlat(); return;
    }
    gl.generateMipmap(gl.TEXTURE_2D);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    half = h / w; layout(); render();
  }

  // ---------- macierze (kolumnami, jak w WebGL) ----------
  const mul = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; } return r; };
  const rx = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const ry = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const rz = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const turn = (m, v) => [0, 1, 2].map((i) => m[i] * v[0] + m[4 + i] * v[1] + m[8 + i] * v[2]);

  // ---------- rozmiar ----------
  let W = 0, H = 0;
  function layout() {
    const w = el.clientWidth, h = el.clientHeight; // bez wpływu transformacji nadrzędnych
    if (w < 2 || h < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w !== W || h !== H || canvas.width !== Math.round(w * dpr)) { W = w; H = h; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    readGoal(); wake();
  }

  // ---------- mysz i palec ----------
  let mx = 0.5, my = 0.5, sx = 0.5, sy = 0.5;
  const onMove = (e) => {
    if (reduce || (e.pointerType === "touch" && !o.touch)) return;
    mx = e.clientX / Math.max(1, window.innerWidth); my = e.clientY / Math.max(1, window.innerHeight); wake();
  };
  const onLift = (e) => { if (e.pointerType === "touch") { mx = my = 0.5; wake(); } };

  // ---------- rysowanie ----------
  function render() {
    if (!tex || !W || gl.isContextLost()) return;
    const q = o.narrow && W < H ? Object.assign({}, o, o.narrow) : o, e = 0.5 - p, asp = W / H, b = -q.roll * e, off = q.offset;
    const R = Math.max(0.4, q.radius), spot = [Math.cos(off), Math.sin(b), Math.cos(b) * Math.sin(off)]; // środek obrazu na kuli jednostkowej
    const m = mul(mul(rx(q.rotation[0]), ry(q.rotation[1])), rz(q.rotation[2]));
    for (let i = 0; i < 12; i++) m[i] *= q.scale;
    // środek obrazu jedzie zawsze drogą liczoną z promienia oryginału, zmienia się tylko wygięcie
    const back = turn(m, spot.map((v) => v * (BASE_R - R)));
    const at = [q.position[0] + back[0], q.position[1] + q.drop * e + back[1], q.position[2] + back[2]];
    const ax = (sx - 0.5) * q.mouseOrbit, ay = (sy - 0.5) * q.mouseOrbit, c = q.center;
    const view = mul(mul(rx(ay), ry(ax)), new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -c[0], -c[1], -c[2], 1])); view[14] -= q.orbit;
    const f = (2 * Math.min(1.872 * H, 1.17 * W) * q.zoom) / H, far = 80, near = 0.5; // wielkość jak w oryginale: 1,17 szerokości okna na jednostkę odległości
    const proj = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
    const vh = windowHeight(), pinned = reduce ? 0 : topOf(el) / vh, down = (q.travel * e + q.offsetY - pinned) * (vh / H); // droga względem okna, nie sceny
    proj[8] -= q.offsetX * 2; proj[9] += down * 2;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(pr); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.uTex, 0);
    gl.uniform1f(U.uR, R); gl.uniform1f(U.uHalf, half); gl.uniform1f(U.uTurn, off); gl.uniform1f(U.uRoll, b);
    gl.uniform3fv(U.uShift, at); gl.uniformMatrix4fv(U.uModel, false, m); gl.uniformMatrix4fv(U.uView, false, view); gl.uniformMatrix4fv(U.uProj, false, proj);
    gl.uniform1f(U.uCorner, q.corner); gl.uniform1f(U.uShade, q.shade); gl.uniform3fv(U.uMid, turn(view, turn(m, spot)));
    gl.drawArrays(gl.TRIANGLES, 0, count);
  }

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = -1; // wake() w środku klatki nie uruchomi drugiej pętli
    const dt = last ? Math.min(now - last, 64) : 16; last = now;
    const step = 1 - Math.pow(1 - o.mouseEase, dt / 16);
    sx += (mx - sx) * step; sy += (my - sy) * step;
    if (Math.abs(mx - sx) + Math.abs(my - sy) < 0.0006) { sx = mx; sy = my; }
    render(); raf = 0;
    if ((sx !== mx || sy !== my) && visible && !document.hidden && !lost) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible && !document.hidden && !dead && !lost) raf = requestAnimationFrame(frame); }
  const onVis = () => { if (!document.hidden) { readGoal(); wake(); } };
  const onLost = (e) => { e.preventDefault(); lost = true; tex = null; canvas.style.visibility = "hidden"; showFlat(); };
  const onRestored = () => { lost = false; hideFlat(); canvas.style.visibility = ""; build(); upload(); };
  const ro = new ResizeObserver(() => { if (lost) showFlat(); else layout(); }); ro.observe(el); if (track !== el) ro.observe(track);
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) { readGoal(); wake(); } }); io.observe(el);
  if (gl) {
    el.appendChild(canvas);
    window.addEventListener("pointermove", onMove, { passive: true }); window.addEventListener("pointerup", onLift); window.addEventListener("pointercancel", onLift);
    document.addEventListener("visibilitychange", onVis);
    (scroller || window).addEventListener("scroll", onScroll, { passive: true });
    canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
    build(); layout();
  } else console.warn("sphereCard: brak WebGL, pokazuję płaski obraz");
  take(o.image);

  return {
    setProgress(v) { manual = v == null ? null : clamp(v, 0, 1); readGoal(); wake(); }, // 0..1 zamiast przewijania; null oddaje sterowanie przewijaniu
    getProgress: () => p,
    setImage: take, // podmienia obraz, np. na wersję dla telefonu
    redraw: () => { if (lost) showFlat(); else upload(); }, // wczytaj obraz jeszcze raz, np. po zmianie płótna
    set(next) { Object.assign(o, next); readGoal(); wake(); }, // np. { radius: 2.5 }
    destroy() {
      if (dead) return; dead = true;
      if (raf > 0) cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onLift); window.removeEventListener("pointercancel", onLift);
      document.removeEventListener("visibilitychange", onVis); (scroller || window).removeEventListener("scroll", onScroll);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      hideFlat(); canvas.remove(); cleanStyle();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { sphereCard };
