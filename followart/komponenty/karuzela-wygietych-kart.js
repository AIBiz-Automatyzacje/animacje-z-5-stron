/**
 * Karuzela wygiętych kart
 * Karty ustawione w łuk: środkowa leży płasko na wprost, boczne odchodzą w głąb i zawijają się jak kartki
 * na kuli; przyciski albo przeciągnięcie przesuwają je po łuku, a nowa środkowa się prostuje.
 *
 * Użycie:
 *   <div id="opinie" style="position:relative;height:80vh"></div>
 *   <button id="wstecz">Poprzednia</button> <button id="dalej">Następna</button>
 *   <script src="karuzela-wygietych-kart.js"></script>
 *   <script>
 *     curvedCardCarousel(document.getElementById("opinie"), {
 *       cards: [{ name: "Anna", handle: "@anna", text: "Treść wpisu", stats: ["12", "48", "1,2 tys."] }],
 *       prev: document.getElementById("wstecz"), next: document.getElementById("dalej"),
 *       motion: "ease", mouseMode: "slide", distance: 17.19, fov: 41, turn: 0.87, sharp: true,
 *     });
 *   </script>
 *
 * Mechanizm: każda karta to siatka, którą shader kładzie na wycinku kuli. Opcja „effect” miesza płaską kartę
 * (0, środek) z wygiętą (1, boki), a promień kuli przechodzi z 4,24 na 2,07, więc boczne karty zawijają się
 * mocniej. Miejsca na łuku (7 pozycji z pochyleniem w osi X) są zapisane w tabeli, karta między miejscami
 * jest liczona płynnie krzywą sin(t·π/2). Numer bieżącej karty dochodzi do celu w ok. 1 s,
 * przeciąganie ma bezwładność, a ruch myszy w poziomie lekko przesuwa boczne karty.
 *
 * Zgodność z oryginałem: strona, z której pochodzi mechanizm, używa ustawień z bloku „Użycie”. `motion: "ease"`
 * rusza od razu pełnym tempem i wyhamowuje przy celu (po `settle` ms zostaje 0,2% drogi), `mouseMode: "slide"` przesuwa
 * boczne karty po łuku za myszą, a kamera stoi 17,19 jednostki od środkowej karty, więc boczne maleją mocniej.
 * Wartości domyślne ("spring", "turn", 28, 28°, 0,9) zostały takie jak w pierwszej wersji komponentu: sprężyna rusza
 * łagodnie, boczne karty są większe. Wielkość karty względem elementu ustawiasz przez `fov` (mniejszy kąt, większa karta).
 *
 * Wymagania i ograniczenia:
 * - Element musi mieć wysokość (np. 80vh). Komponent kładzie w nim płótno na całą powierzchnię (inset 0)
 *   i dostaje tabindex="0": strzałki w lewo i w prawo przewijają karty, gdy element ma fokus.
 * - `cards`: tablica obiektów { name, handle, text, stats: [3 liczby jako tekst] } (komponent sam rysuje kartę
 *   wpisu; nieobowiązkowe `image` zastępuje kółko z inicjałami małym obrazkiem) albo gotowych obrazów kwadratowych: <img>, <canvas>, ImageBitmap lub data URI. Obraz z innej domeny
 *   bez CORS albo z dysku przy file:// zablokuje WebGL. Lista ma koniec z obu stron (bez zapętlenia),
 *   widać naraz najwyżej 7 kart.
 * - Treść kart trafia też do ukrytego regionu aria-live, więc czytnik ekranu ogłasza bieżącą kartę.
 * - Białe karty potrzebują tła, od którego się odcinają: ustaw kolor na elemencie albo wyżej (płótno jest przezroczyste).
 *   Wielkie słowo za kartami połóż w HTML przed elementem karuzeli.
 * - `sharp: true` daje ostry tekst na gęstych ekranach (większe tekstury, mipmapy).
 * - Na wąskim ekranie kamera poszerza kąt widzenia, karty są mniejsze (inne ustawienia dla układu węższego niż wysoki
 *   podasz w `narrow`, np. { fov: 30 }), a przeciąganie palcem działa w poziomie
 *   (touch-action: pan-y, przewijanie strony w pionie zostaje). Kółka myszy komponent nie przechwytuje.
 * - Przy „ogranicz ruch” karty przeskakują bez animacji. Bez WebGL (i na czas utraty kontekstu) zostaje jedna płaska karta i przyciski.
 * - Jeden kontekst WebGL na karuzelę. Pętla stoi, gdy karty stoją, element jest poza ekranem albo karta
 *   przeglądarki jest w tle.
 *
 * Zależności: brak. Jeden plik.
 */
function curvedCardCarousel(el, options) {
  const o = Object.assign(
    {
      cards: null, // tablica obiektów wpisów albo obrazów (patrz komentarz wyżej)
      start: 0, // numer karty na środku na starcie
      prev: null, // element przycisku „poprzednia”
      next: null, // element przycisku „następna”
      onChange: null, // funkcja(i) po zmianie bieżącej karty
      slots: [[-22, -4.1, -29], [-10.6, -2.3, -23], [-3.9, 2.5, -17], [0, 0, 0], [3.9, 2.5, -17], [9.2, -1.4, -23], [22, -4.1, -29]], // miejsca na łuku od −3 do 3
      tilts: [-0.8, 0.4, -0.6, 0, -0.6, 0.4, -0.8], // pochylenie kart w osi X na tych miejscach (radiany)
      radiusCenter: 4.24, // promień kuli dla środkowej karty
      radiusSide: 2.07, // promień kuli dla bocznych kart (mniejszy = mocniej zawinięte)
      turn: 0.9, // jak mocno boczna karta obraca się po kuli na każde miejsce od środka
      scale: 3.2, // skala karty
      fov: 28, // pionowy kąt widzenia w stopniach
      distance: 28, // odległość kamery od środkowej karty
      motion: "spring", // "spring": łagodny start na sprężynie; "ease": rusza od razu i wyhamowuje (jak w oryginale)
      stiffness: 8.5, // sprężyna: większa = szybciej; 8,5 daje dojście w ok. 1 s
      settle: 1000, // przy motion "ease": po tylu ms zostaje 0,2% drogi
      dragDistance: 460, // ile px przeciągnięcia (przy oknie 1460 px) przesuwa o pół karty
      mouseShift: 0.2, // przesunięcie bocznych kart za myszą
      mouseMode: "turn", // "turn": mysz dokłada obrót bocznych kart; "slide": przesuwa je po łuku (jak w oryginale)
      cardBg: "#ffffff", // tło rysowanej karty
      cardInk: "#141414", // tekst karty
      cardMuted: "#6E6A61", // tekst drugorzędny
      cardLine: "#E5E1D8", // linia oddzielająca
      cardAccent: "#E8590C", // awatar
      backColor: "#E5E1D8", // odwrotna strona karty
      font: null, // krój na kartach; domyślnie krój elementu
      sharp: false, // true: ostry tekst na gęstych ekranach (zalecane w nowych wdrożeniach)
      fallbackWidth: "min(46%, 60vh)", // szerokość płaskiej karty w układzie zapasowym bez WebGL
      narrow: null, // nadpisane opcje sceny, gdy element jest węższy niż wysoki, np. { fov: 30 }
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const had = { style: el.getAttribute("style"), css: el.style.cssText, tab: el.hasAttribute("tabindex"), role: el.getAttribute("aria-roledescription"), position: el.style.position, touch: el.style.touchAction };
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  if (!had.tab) el.tabIndex = 0;
  el.setAttribute("aria-roledescription", "karuzela");
  el.style.touchAction = "pan-y";
  const restoreEl = () => {
    el.style.position = had.position; el.style.touchAction = had.touch;
    if (el.style.cssText === had.css) { if (had.style === null) el.removeAttribute("style"); else el.setAttribute("style", had.style); } // oddaj atrybut znak w znak, bez pustego style=""
    if (!had.tab) el.removeAttribute("tabindex");
    if (had.role === null) el.removeAttribute("aria-roledescription"); else el.setAttribute("aria-roledescription", had.role);
  };

  let items = Array.isArray(o.cards) && o.cards.length ? o.cards : null;
  if (!items) { console.warn("curvedCardCarousel: brak kart w opcji cards; pokazuję 5 pustych"); items = [0, 0, 0, 0, 0].map(() => null); }
  const N = () => items.length;

  const live = document.createElement("div");
  live.setAttribute("aria-live", "polite");
  Object.assign(live.style, { position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" });
  el.appendChild(live);

  // ---------- rysowanie karty ----------
  const TS = 560;
  const font = () => o.font || getComputedStyle(el).fontFamily || "sans-serif";
  const loaded = new Map();
  function wrap(c, text, maxW, maxLines) {
    const words = String(text || "").split(/\s+/), lines = [];
    let line = "";
    for (const w of words) { const t = line ? line + " " + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…"; }
    return lines;
  }
  const isImage = (it) => typeof it === "string" || it instanceof HTMLImageElement || it instanceof HTMLCanvasElement || (typeof ImageBitmap !== "undefined" && it instanceof ImageBitmap);
  const ready = (it) => { const im = typeof it === "string" ? loaded.get(it) : isImage(it) ? it : null; return im && (im.naturalWidth || im.width) ? im : null; };
  function cover(c, img, x, y, w, h) { // obraz wypełnia prostokąt, nadmiar jest obcięty
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.max(w / iw, h / ih);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(img, x + (w - iw * s) / 2, y + (h - ih * s) / 2, iw * s, ih * s); c.restore();
  }
  function paintCard(it) {
    const cv = document.createElement("canvas"); cv.width = cv.height = o.sharp ? 1024 : TS; // potęga dwójki, bo mipmapy w WebGL 1 jej wymagają
    const c = cv.getContext("2d");
    c.scale(cv.width / TS, cv.height / TS);
    const isImg = isImage(it), img = ready(it);
    if (img) { cover(c, img, 0, 0, TS, TS); return cv; }
    c.fillStyle = o.cardBg; c.fillRect(0, 0, TS, TS);
    const f = font(), P = 40;
    if (!it || typeof it !== "object" || isImg) {
      c.fillStyle = o.cardLine;
      for (let k = 0; k < 5; k++) c.fillRect(P, P + k * 44, k === 4 ? 220 : TS - P * 2, 18);
      c.beginPath(); c.arc(P + 28, TS - P - 28, 28, 0, 7); c.fill();
      return cv;
    }
    c.fillStyle = o.cardInk; c.font = `500 31px ${f}`; c.textBaseline = "alphabetic";
    wrap(c, it.text, TS - P * 2, 8).forEach((l, k) => c.fillText(l, P, P + 32 + k * 40));
    c.fillStyle = o.cardLine; c.fillRect(P, TS - 150, TS - P * 2, 2);
    const name = String(it.name || "");
    const pic = ready(it.image), tx = pic ? P + 106 : P + 82; // początek podpisu obok obrazka albo kółka
    if (pic) cover(c, pic, P, TS - 126, 86, 86);
    else {
      c.fillStyle = o.cardAccent; c.beginPath(); c.arc(P + 32, TS - 86, 32, 0, 7); c.fill();
      c.fillStyle = "#fff"; c.font = `700 25px ${f}`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase(), P + 32, TS - 85);
      c.textAlign = "left"; c.textBaseline = "alphabetic";
    }
    c.fillStyle = o.cardInk; c.font = `700 25px ${f}`; c.fillText(name, tx, TS - 92);
    c.fillStyle = o.cardMuted; c.font = `500 21px ${f}`; c.fillText(String(it.handle || ""), tx, TS - 62);
    const st = (it.stats || []).filter((x) => x != null && x !== "");
    if (st.length) { c.textAlign = "right"; c.fillStyle = o.cardMuted; c.font = `600 21px ${f}`; c.fillText(st.join("  ·  "), TS - P, TS - 76); c.textAlign = "left"; }
    return cv;
  }

  function announce() {
    const it = items[Math.round(target)];
    live.textContent = it && typeof it === "object" && !(it instanceof HTMLElement) ? [it.name, it.text].filter(Boolean).join(": ") : "Karta " + (Math.round(target) + 1) + " z " + N();
  }

  // ---------- stan ----------
  let target = Math.max(0, Math.min(N() - 1, o.start | 0)), pos = target, vel = 0;
  let mx = 0.5, mxs = 0.5;

  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", maxWidth: "none", display: "block", transition: "none" });
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });

  // ---------- bez WebGL: jedna płaska karta ----------
  let fallback = null;
  function showFallback() {
    if (!fallback) { fallback = document.createElement("div"); Object.assign(fallback.style, { position: "absolute", inset: "0", display: "grid", placeItems: "center" }); el.appendChild(fallback); }
    fallback.textContent = "";
    const cv = paintCard(items[Math.round(target)]); cv.style.width = o.fallbackWidth; cv.style.height = "auto"; cv.style.borderRadius = "6px"; cv.style.boxShadow = "0 10px 30px rgba(0,0,0,.12)";
    fallback.appendChild(cv);
  }

  // ---------- sterowanie ----------
  function goTo(i) {
    target = Math.max(0, Math.min(N() - 1, Math.round(i)));
    if (reduce) { pos = target; vel = 0; }
    announce(); if (o.onChange) o.onChange(target);
    if (fallback) showFallback();
    if (gl) wake();
  }
  const onPrev = () => goTo(target - 1), onNext = () => goTo(target + 1);
  if (o.prev) o.prev.addEventListener("click", onPrev);
  if (o.next) o.next.addEventListener("click", onNext);
  const onKey = (e) => { if (e.key === "ArrowLeft") { e.preventDefault(); onPrev(); } else if (e.key === "ArrowRight") { e.preventDefault(); onNext(); } };
  el.addEventListener("keydown", onKey);

  let dead = false, repaint = null;
  function loadImages() { // data URI i niewczytane jeszcze <img> dochodzą w tle
    items.forEach((it) => [it, it && typeof it === "object" ? it.image : null].forEach((src) => {
      if (typeof src === "string" && !loaded.has(src)) { const im = new Image(); im.onload = () => { loaded.set(src, im); if (repaint) repaint(); }; im.src = src; }
      else if (src instanceof HTMLImageElement && !src.complete) src.addEventListener("load", () => { if (repaint) repaint(); }, { once: true });
    }));
  }
  if (!gl) {
    console.warn("curvedCardCarousel: brak WebGL, pokazuję płaską kartę");
    repaint = showFallback; loadImages(); showFallback(); announce();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) showFallback(); });
    return {
      next: onNext, prev: onPrev, goTo, getIndex: () => target, redraw: showFallback, set(next) { Object.assign(o, next); },
      setCards(next) { items = Array.isArray(next) && next.length ? next : items; target = Math.min(target, N() - 1); loadImages(); showFallback(); announce(); },
      destroy() { dead = true; repaint = null; el.removeEventListener("keydown", onKey); if (o.prev) o.prev.removeEventListener("click", onPrev); if (o.next) o.next.removeEventListener("click", onNext); fallback && fallback.remove(); live.remove(); restoreEl(); },
    };
  }
  el.appendChild(canvas);

  // przeciąganie z bezwładnością
  let drag = null;
  const perIndex = () => (window.innerWidth / 1460) * o.dragDistance * 2; // px na jedną kartę
  const onDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    drag = { x: e.clientX, start: pos, moved: false, lastX: e.clientX, lastT: performance.now(), v: 0, id: e.pointerId };
  };
  const onDragMove = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 10) return; // krótszy ruch to kliknięcie
    if (!drag.moved) { drag.moved = true; try { el.setPointerCapture(e.pointerId); } catch (_) {} }
    const now = performance.now(), dt = Math.max(1, now - drag.lastT);
    drag.v = 0.8 * drag.v + 0.2 * ((e.clientX - drag.lastX) / dt); drag.lastX = e.clientX; drag.lastT = now;
    let p = drag.start - dx / perIndex();
    if (p < 0) p /= 5; else if (p > N() - 1) p = N() - 1 + (p - (N() - 1)) / 5; // opór za końcem listy
    pos = p; target = p; vel = 0; wake();
  };
  const onUp = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.moved) return;
    // szybkie puszczenie: następna karta w stronę ruchu, wolne: najbliższa
    const fling = Math.abs(d.v) > 0.3 ? (d.v < 0 ? Math.floor(pos) + 1 : Math.ceil(pos) - 1) : Math.round(pos);
    goTo(fling);
  };
  el.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onDragMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  const onMouse = (e) => { mx = e.clientX / Math.max(1, window.innerWidth); wake(); };
  window.addEventListener("pointermove", onMouse, { passive: true });

  // ---------- shader: karta na wycinku kuli ----------
  const VERT = `
  attribute vec2 aUv;
  uniform float uR, uEffect, uAngle;
  uniform mat4 uModel, uView, uProj;
  varying vec2 vUv;
  vec3 onSphere(float r, float ax, float ay){ return vec3(cos(ax) * r, sin(ay) * r, cos(ay) * sin(ax) * r); }
  vec3 rotY(vec3 p, float a){ return vec3(cos(a) * p.x - sin(a) * p.z, p.y, sin(a) * p.x + cos(a) * p.z); }
  void main(){
    vUv = aUv;
    float ax = (1. / uR) * (aUv.x - .5) * 2. + uAngle;
    float ay = (1. / uR) * (aUv.y - .5) * 2.;
    vec3 bent = onSphere(uR, ax, ay);
    // płaska karta tej samej wielkości i w tym samym miejscu co wygięta
    vec3 base = rotY(vec3(aUv - .5, 0.) * uR * sin(1. / uR) * 2., 1.5707963);
    base = rotY(base + vec3(uR * cos(1. / uR), 0., 0.), uAngle);
    gl_Position = uProj * uView * uModel * vec4(mix(base, bent, uEffect), 1.);
  }`;
  const FRAG = `
  precision mediump float;
  uniform sampler2D uTex; uniform vec3 uBackCol; uniform float uFade;
  varying vec2 vUv;
  void main(){
    vec4 t = gl_FrontFacing ? texture2D(uTex, vec2(vUv.x, 1. - vUv.y)) : vec4(uBackCol, 1.);
    gl_FragColor = vec4(t.rgb * uFade, uFade);
  }`;
  let pr, U, buf, nVerts, aniso, textures = [];
  function build() {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(pr, 0, "aUv"); gl.linkProgram(pr); gl.useProgram(pr);
    aniso = o.sharp && gl.getExtension("EXT_texture_filter_anisotropic");
    U = {}; ["uR", "uEffect", "uAngle", "uModel", "uView", "uProj", "uTex", "uBackCol", "uFade"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  
    const G = 20, verts = [];
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const a = x / G, b = (x + 1) / G, c = y / G, d = (y + 1) / G;
      verts.push(a, c, b, c, a, d, a, d, b, c, b, d);
    }
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    nVerts = verts.length / 2;
    textures = [];
  }
  build();

  function upload() {
    if (gl.isContextLost()) return;
    textures.forEach((t) => gl.deleteTexture(t));
    textures = items.map((it) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintCard(it));
      if (o.sharp) gl.generateMipmap(gl.TEXTURE_2D);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.sharp ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    });
    wake();
  }
  repaint = upload; loadImages();

  // ---------- macierze ----------
  const persp = (fovy, asp, n, f) => { const t = 1 / Math.tan(fovy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
  const model = (p, tilt, s) => { const c = Math.cos(tilt), si = Math.sin(tilt); return new Float32Array([s, 0, 0, 0, 0, c * s, si * s, 0, 0, -si * s, c * s, 0, p[0], p[1], p[2], 1]); };
  const hex = (h) => { const n = parseInt(String(h).replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const lerp = (a, b, t) => a + (b - a) * t;

  // miejsce i pochylenie dla ułamkowej pozycji k od środka (−3..3)
  let q = o; // opcje sceny na tę klatkę (z nadpisaniami `narrow` w układzie węższym niż wysoki)
  function slot(k) {
    const kk = Math.max(-3, Math.min(3, k)), lo = Math.min(5, Math.floor(kk + 3)), t = Math.sin((kk + 3 - lo) * Math.PI / 2);
    const a = q.slots[lo], b = q.slots[lo + 1];
    return { p: [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], tilt: lerp(q.tilts[lo], q.tilts[lo + 1], t) };
  }

  let W = 1, H = 1;
  function layout() {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wake();
  }

  function render() {
    if (gl.isContextLost() || !textures.length) return;
    const asp = W / H;
    q = o.narrow && W < H ? Object.assign({}, o, o.narrow) : o;
    const fovy = 2 * Math.atan(Math.tan((q.fov * Math.PI) / 360) * Math.max(1, 0.95 / asp));
    const camZ = q.distance - q.scale * q.radiusCenter * Math.cos(1 / q.radiusCenter);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(pr);
    gl.uniformMatrix4fv(U.uProj, false, persp(fovy, asp, 0.5, 200));
    gl.uniformMatrix4fv(U.uView, false, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -camZ, 1]));
    gl.uniform3fv(U.uBackCol, hex(o.backColor)); gl.uniform1i(U.uTex, 0); gl.activeTexture(gl.TEXTURE0);
    const order = items.map((_, i) => i).filter((i) => Math.abs(i - pos) < 3.2).sort((a, b) => Math.abs(b - pos) - Math.abs(a - pos));
    for (const i of order) {
      // "slide": mysz przesuwa miejsce karty na łuku (0 przy lewym brzegu okna, 0,2 miejsca w lewo przy prawym)
      const k = i - pos, e = Math.min(1, Math.abs(k)), slide = q.mouseMode === "slide", s = slot(slide ? k - mxs * q.mouseShift * e : k);
      gl.uniform1f(U.uR, lerp(q.radiusCenter, q.radiusSide, e));
      gl.uniform1f(U.uEffect, e);
      gl.uniform1f(U.uAngle, -Math.PI / 2 + k * q.turn + (slide ? 0 : (mxs - 0.5) * q.mouseShift * e));
      gl.uniform1f(U.uFade, Math.max(0, Math.min(1, (3.2 - Math.abs(k)) / 0.5)));
      gl.uniformMatrix4fv(U.uModel, false, model(s.p, s.tilt, q.scale));
      gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      gl.drawArrays(gl.TRIANGLES, 0, nVerts);
    }
  }

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    if (!drag && o.motion === "ease") {
      // wyhamowanie: w każdej chwili ubywa ta sama część pozostałej drogi, więc karta rusza od razu najszybciej
      pos += (target - pos) * (1 - Math.pow(0.002, dt / (o.settle / 1000))); vel = 0;
      if (Math.abs(pos - target) < 1 / 2500) pos = target;
    } else if (!drag) {
      // sprężyna krytycznie tłumiona
      const w = o.stiffness, acc = -w * w * (pos - target) - 2 * w * vel;
      vel += acc * dt; pos += vel * dt;
      if (Math.abs(pos - target) < 0.002 && Math.abs(vel) < 0.002) { pos = target; vel = 0; }
    }
    const before = mxs;
    mxs += (mx - mxs) * (1 - Math.pow(0.95, dt * 60));
    if (reduce) mxs = 0.5;
    render();
    const busy = drag || pos !== target || Math.abs(mxs - before) > 1e-4;
    if (busy && visible && !document.hidden && !gl.isContextLost()) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
  const onVis = () => { if (!document.hidden) wake(); };
  document.addEventListener("visibilitychange", onVis);
  // przeglądarka bywa, że odbiera kontekst: na ten czas pokaż płaską kartę, potem zbuduj scenę od nowa
  const onLost = (e) => { e.preventDefault(); textures = []; canvas.style.visibility = "hidden"; showFallback(); };
  const onRestored = () => { if (fallback) { fallback.remove(); fallback = null; } canvas.style.visibility = ""; build(); upload(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
  const ro = new ResizeObserver(layout); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) wake(); }); io.observe(el);
  layout(); upload(); announce();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) upload(); });

  return {
    next: onNext, prev: onPrev, goTo, getIndex: () => target,
    setCards(next) { items = Array.isArray(next) && next.length ? next : items; target = Math.min(target, N() - 1); pos = Math.min(pos, N() - 1); loadImages(); upload(); announce(); }, // podmienia treść kart
    redraw: () => upload(), // przerysuj karty, np. po zmianie kolorów przez set()
    set(next) { Object.assign(o, next); wake(); },
    destroy() {
      if (dead) return; dead = true; repaint = null; visible = false;
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      el.removeEventListener("keydown", onKey); el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onDragMove); window.removeEventListener("pointerup", onUp); window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("pointermove", onMouse); document.removeEventListener("visibilitychange", onVis);
      if (o.prev) o.prev.removeEventListener("click", onPrev); if (o.next) o.next.removeEventListener("click", onNext);
      textures.forEach((t) => gl.deleteTexture(t)); gl.deleteBuffer(buf); gl.deleteProgram(pr);
      const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext();
      if (fallback) fallback.remove();
      canvas.remove(); live.remove(); restoreEl();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { curvedCardCarousel };
