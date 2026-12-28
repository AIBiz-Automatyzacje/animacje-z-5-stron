/**
 * Pierścień kart
 * Karty wygięte wzdłuż pochylonego okręgu krążą wokół wielkiego napisu: bliższa połowa przechodzi przed literami,
 * dalsza prześwituje za nimi jako jednolite sylwetki.
 *
 * Użycie:
 *   <section id="hero" style="height:100vh;display:grid;place-items:center">
 *     <h1 style="font-size:12vw;margin:0">TWÓJ NAPIS</h1>
 *   </section>
 *   <script src="pierscien-kart.js"></script>
 *   <script>
 *     cardRing(document.getElementById("hero"), { sharp: true, touch: true,
 *       cards: [{ name: "Anna", handle: "@anna", text: "Treść wpisu", stats: ["12", "48", "1,2 tys."] }] });
 *   </script>
 *
 * Mechanizm: każda karta to pasek siatki wygięty w shaderze po okręgu leżącym poziomo (promień 15 jednostek,
 * karta 9 × 12,6), kamera patrzy z dołu i jest przekręcona o −25°, więc okrąg wygląda na pochylony.
 * Obrót to przesuwanie punktu startu po okręgu (domyślnie pełne okrążenie w 20 s), mysz w poziomie
 * dokłada przechył kamery ±0,1 rad. Scenę rysuje jeden kontekst WebGL dwa razy na klatkę: dalsza połowa
 * (dalej niż `split` od kamery) w jednym kolorze trafia na płótno POD treścią elementu, bliższa połowa
 * z obrazkami kart zostaje na płótnie NAD treścią.
 *
 * Wymagania i ograniczenia:
 * - Element dostaje `position: relative` (jeśli był static) i `isolation: isolate`. Płótna leżą na całym
 *   elemencie (inset 0), tylne ma z-index −1, przednie 1. Napis ma być zwykłym, niepozycjonowanym dzieckiem
 *   elementu (bez własnego z-index), inaczej przykryje przednie karty albo schowa się pod tylnymi.
 * - Tło sekcji ustaw na samym elemencie (albo wyżej). Tylne sylwetki leżą nad tłem elementu, pod napisem.
 * - Trzy warstwy mają się różnić: kolor kart (`cardBg`), liter i sylwetek (`backColor`). Czarne karty na czarnych
 *   literach zlewają się w jedną plamę, a karty zasłaniają dół liter, więc wybierz słowo bez ogonków (ą, ę).
 * - `cards`: tablica obiektów { name, handle, text, stats: [3 liczby jako tekst], image } (komponent sam rysuje kartę
 *   w stylu wpisu: awatar z inicjałami, nazwa, treść, obrazek, liczniki; `image` jest nieobowiązkowe i skraca treść
 *   do 4 wierszy) albo gotowych obrazów: <img>, <canvas>,
 *   ImageBitmap lub data URI. Obraz z innej domeny bez CORS (albo z dysku przy file://) zablokuje WebGL,
 *   więc podawaj data URI albo pliki z tej samej domeny. Proporcje karty 1 : 1,4. Kart jest `count`
 *   (domyślnie 9), krótsza lista powtarza się po kolei. Bez `cards` rysuje puste karty-szkielety.
 * - `sharp: true` daje gładki brzeg kart i ostry tekst na gęstych ekranach (większe tekstury, mipmapy). Domyślnie
 *   wyłączone, żeby starsze wdrożenia wyglądały jak dotąd.
 * - `touch: true`: palec przesuwany w poziomie przechyla pierścień jak mysz, po puszczeniu pierścień wraca do środka.
 *   Element dostaje wtedy `touch-action: pan-y` (przewijanie strony w pionie działa dalej).
 * - Na wąskim ekranie (element węższy niż wysoki) kamera sama poszerza kąt widzenia, żeby pierścień się
 *   zmieścił; karty są wtedy mniejsze. Inne ustawienia dla tego układu podasz w `narrow`,
 *   np. { offsetY: -0.1, tiltZ: -38 }. Gęstość pikseli ograniczona do 2.
 * - Przy włączonym „ogranicz ruch” pierścień stoi (jedna klatka). Bez WebGL (i na czas utraty kontekstu) nad dolną
 *   krawędzią elementu pojawia się statyczny rząd trzech kart o szerokości `fallbackWidth`.
 * - Pętla stoi, gdy element jest poza ekranem albo karta przeglądarki w tle. Kółka myszy nie przechwytuje.
 *
 * Zależności: brak. Jeden plik.
 */
function cardRing(el, options) {
  const o = Object.assign(
    {
      cards: null, // tablica obiektów wpisów albo obrazów (patrz komentarz wyżej)
      count: 9, // ile kart na okręgu
      radius: 15, // promień okręgu w jednostkach sceny
      cardWidth: 9, // szerokość karty (łuk) w jednostkach
      cardHeight: 12.6, // wysokość karty w jednostkach
      period: 20, // sekundy na pełne okrążenie; ujemne odwraca kierunek
      fov: 28, // pionowy kąt widzenia kamery w stopniach
      camera: [0, -14, -70], // pozycja kamery
      tiltX: -192, // obrót kamery w osi X w stopniach
      tiltZ: -25, // obrót kamery w osi Z (pochylenie pierścienia) w stopniach
      mouseTilt: 0.2, // pełny zakres przechyłu od myszy w radianach (±połowa)
      mouseEase: 0.05, // wygładzanie myszy na klatkę 16 ms
      split: 69, // odległość od kamery, za którą karty idą na tylne płótno
      backColor: "#B05A2E", // kolor sylwetek tylnej połowy
      backFaceColor: "#141414", // kolor odwrotnej strony karty
      cardBg: "#141414", // tło rysowanej karty-wpisu
      cardInk: "#ffffff", // kolor tekstu karty
      cardMuted: "rgba(255,255,255,.55)", // kolor drugorzędnego tekstu i ikon
      cardAccent: "#E8590C", // kolor awatara
      font: null, // krój na kartach; domyślnie krój elementu
      segments: 24, // na ile pasków dzielić kartę (gładkość łuku)
      offsetX: 0, // przesunięcie środka pierścienia w poziomie, ułamek szerokości elementu
      offsetY: 0, // przesunięcie w pionie, ułamek wysokości (dodatnie w dół)
      sharp: false, // true: gładki brzeg i ostry tekst kart (zalecane w nowych wdrożeniach)
      touch: false, // true: palec w poziomie przechyla pierścień, po puszczeniu wraca (touch-action: pan-y)
      narrow: null, // nadpisane opcje sceny, gdy element jest węższy niż wysoki, np. { offsetY: -0.1 }
      statIcons: ["heart", "repeat", "views"], // ikony liczników; do wyboru też "reply" (dymek) i "save" (zakładka)
      fallbackWidth: "18%", // szerokość karty w układzie zapasowym bez WebGL
      fallbackBottom: "4%", // odstęp tego układu od dołu elementu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const styleText = el.getAttribute("style"), styleWas = el.style.cssText;
  const prev = { position: el.style.position, isolation: el.style.isolation, touchAction: el.style.touchAction };
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.isolation = "isolate";
  if (o.touch) el.style.touchAction = "pan-y";
  const restoreStyle = () => {
    Object.assign(el.style, prev);
    if (el.style.cssText === styleWas) { if (styleText === null) el.removeAttribute("style"); else el.setAttribute("style", styleText); } // oddaj atrybut znak w znak, bez pustego style=""
  };

  const front = document.createElement("canvas");
  const back = document.createElement("canvas");
  for (const [c, z] of [[back, "-1"], [front, "1"]]) {
    Object.assign(c.style, { position: "absolute", inset: "0", width: "100%", height: "100%", maxWidth: "none", pointerEvents: "none", zIndex: z, transition: "none" });
    c.setAttribute("aria-hidden", "true");
  }
  const gl = front.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
  const bctx = back.getContext("2d");

  // ---------- karty jako obrazy ----------
  const TW = 420, TH = 588;
  const font = () => o.font || getComputedStyle(el).fontFamily || "sans-serif";
  let items = null, repaint = null;
  const loaded = new Map(); // data URI -> Image
  function readCards() {
    items = Array.isArray(o.cards) && o.cards.length ? o.cards : null;
    if (o.cards && !items) console.warn("cardRing: opcja cards ma być niepustą tablicą; rysuję puste karty");
    // data URI i niewczytane jeszcze <img> dochodzą w tle, potem przerysuj
    if (items) items.forEach((it) => [it, it && typeof it === "object" ? it.image : null].forEach((src) => {
      if (typeof src === "string" && !loaded.has(src)) { const im = new Image(); im.onload = () => { loaded.set(src, im); if (repaint) repaint(); }; im.src = src; }
      else if (src instanceof HTMLImageElement && !src.complete) src.addEventListener("load", () => { if (repaint) repaint(); }, { once: true });
    }));
  }
  readCards();
  const isImage = (it) => typeof it === "string" || it instanceof HTMLImageElement || it instanceof HTMLCanvasElement || (typeof ImageBitmap !== "undefined" && it instanceof ImageBitmap);
  const ready = (it) => { const im = typeof it === "string" ? loaded.get(it) : isImage(it) ? it : null; return im && (im.naturalWidth || im.width) ? im : null; };
  function cover(c, img, x, y, w, h) { // obraz wypełnia prostokąt, nadmiar jest obcięty
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.max(w / iw, h / ih);
    c.drawImage(img, x + (w - iw * s) / 2, y + (h - ih * s) / 2, iw * s, ih * s);
  }

  function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function wrap(c, text, maxW, maxLines) {
    const words = String(text || "").split(/\s+/), lines = [];
    let line = "";
    for (const w of words) { const t = line ? line + " " + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…"; }
    return lines;
  }
  const ICONS = {
    heart(c, x, y) { c.moveTo(x + 12, y + 8); c.bezierCurveTo(x - 6, y - 4, x + 2, y - 16, x + 12, y - 6); c.bezierCurveTo(x + 22, y - 16, x + 30, y - 4, x + 12, y + 8); },
    repeat(c, x, y) { c.moveTo(x, y - 4); c.lineTo(x, y - 10); c.lineTo(x + 20, y - 10); c.moveTo(x + 24, y + 2); c.lineTo(x + 24, y + 8); c.lineTo(x + 4, y + 8); },
    views(c, x, y) { c.moveTo(x + 2, y + 8); c.lineTo(x + 2, y); c.moveTo(x + 12, y + 8); c.lineTo(x + 12, y - 10); c.moveTo(x + 22, y + 8); c.lineTo(x + 22, y - 4); },
    reply(c, x, y) { c.moveTo(x + 6, y + 9); c.lineTo(x + 6, y + 3); c.lineTo(x + 1, y + 3); c.lineTo(x + 1, y - 11); c.lineTo(x + 24, y - 11); c.lineTo(x + 24, y + 3); c.lineTo(x + 12, y + 3); c.closePath(); },
    save(c, x, y) { c.moveTo(x + 4, y - 12); c.lineTo(x + 20, y - 12); c.lineTo(x + 20, y + 9); c.lineTo(x + 12, y + 2); c.lineTo(x + 4, y + 9); c.closePath(); },
  };
  // `texture`: karta do tekstury w trybie sharp (kwadrat 1024, bo mipmapy w WebGL 1 chcą potęgi dwójki; rogi zaokrągla shader)
  function paintCard(i, texture) {
    const cv = document.createElement("canvas"), big = o.sharp;
    cv.width = texture ? 1024 : big ? TW * 2 : TW; cv.height = texture ? 1024 : big ? TH * 2 : TH;
    const c = cv.getContext("2d");
    c.scale(cv.width / TW, cv.height / TH);
    const it = items ? items[i % items.length] : null;
    c.save();
    if (!texture) { roundRect(c, 2, 2, TW - 4, TH - 4, 26); c.clip(); }
    const isImg = isImage(it), img = ready(it);
    if (img) { cover(c, img, 0, 0, TW, TH); c.restore(); return cv; }
    c.fillStyle = o.cardBg; c.fillRect(0, 0, TW, TH);
    const f = font(), P = 34;
    if (!it || typeof it !== "object" || isImg) {
      // pusta karta-szkielet
      c.fillStyle = o.cardMuted; c.globalAlpha = 0.35;
      c.beginPath(); c.arc(P + 30, P + 30, 30, 0, 7); c.fill();
      roundRect(c, P + 78, P + 12, 170, 18, 9); c.fill(); roundRect(c, P + 78, P + 40, 110, 14, 7); c.fill();
      for (let k = 0; k < 5; k++) { roundRect(c, P, 140 + k * 40, k === 4 ? 200 : TW - P * 2, 16, 8); c.fill(); }
      c.globalAlpha = 1; c.restore(); return cv;
    }
    const name = String(it.name || "");
    c.fillStyle = o.cardAccent; c.beginPath(); c.arc(P + 30, P + 30, 30, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.font = `700 24px ${f}`; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase(), P + 30, P + 31);
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.fillStyle = o.cardInk; c.font = `700 28px ${f}`; c.fillText(wrap(c, name, TW - P * 2 - 78, 1)[0] || "", P + 76, P + 26);
    c.fillStyle = o.cardMuted; c.font = `500 22px ${f}`; c.fillText(String(it.handle || ""), P + 76, P + 56);
    c.fillStyle = o.cardInk; c.font = `500 27px ${f}`;
    wrap(c, it.text, TW - P * 2, it.image ? 4 : 9).forEach((l, k) => c.fillText(l, P, 140 + k * 36));
    const pic = ready(it.image);
    if (pic) { c.save(); roundRect(c, P, 276, TW - P * 2, 200, 14); c.clip(); cover(c, pic, P, 276, TW - P * 2, 200); c.restore(); }
    else { c.strokeStyle = o.cardMuted; c.globalAlpha = 0.5; c.beginPath(); c.moveTo(P, TH - 92); c.lineTo(TW - P, TH - 92); c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; }
    // liczniki pod treścią
    const stats = it.stats || [];
    c.font = `600 22px ${f}`;
    [0, 1, 2].forEach((k) => {
      const x = P + k * 120, y = TH - 48;
      c.strokeStyle = c.fillStyle = o.cardMuted; c.lineWidth = 2.5; c.beginPath();
      (ICONS[(o.statIcons || [])[k]] || (() => {}))(c, x, y);
      c.stroke();
      c.fillStyle = o.cardMuted; c.fillText(String(stats[k] == null ? "" : stats[k]), x + 34, y + 8);
    });
    c.restore();
    return cv;
  }
  function cardImages(texture) { const out = []; for (let i = 0; i < o.count; i++) out.push(paintCard(i, texture)); return out; }

  // ---------- bez WebGL albo po utracie kontekstu: statyczny rząd kart ----------
  let row = null;
  function showRow() {
    if (!row) {
      row = document.createElement("cring-row"); row.setAttribute("aria-hidden", "true");
      Object.assign(row.style, { position: "absolute", left: "0", right: "0", bottom: o.fallbackBottom, display: "flex", justifyContent: "center", gap: "2%", zIndex: "1", pointerEvents: "none", transition: "none" });
      el.appendChild(row);
    }
    row.textContent = "";
    [0, 1, 2].slice(0, o.count).forEach((i) => { const cv = paintCard(i); cv.style.width = o.fallbackWidth; cv.style.height = "auto"; row.appendChild(cv); });
  }
  const hideRow = () => { if (row) { row.remove(); row = null; } };
  if (!gl) {
    repaint = showRow; showRow();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (row) showRow(); });
    console.warn("cardRing: brak WebGL, pokazuję statyczne karty");
    return {
      destroy() { repaint = null; hideRow(); restoreStyle(); },
      setCards(next) { o.cards = next; readCards(); showRow(); }, redraw: showRow, set(next) { Object.assign(o, next); },
    };
  }
  el.insertBefore(back, el.firstChild);
  el.appendChild(front);

  // ---------- shadery ----------
  const VERT = `
  attribute vec2 aUv;
  uniform float uTheta, uR, uW, uH;
  uniform mat4 uView, uProj;
  uniform vec3 uCam;
  varying vec2 vUv; varying float vDepth; varying float vFacing;
  void main(){
    float th = uTheta + (aUv.x - .5) * uW / uR;
    vec3 p = vec3(uR * sin(th), (aUv.y - .5) * uH, uR * cos(th));
    vec4 vp = uView * vec4(p, 1.);
    vDepth = -vp.z;
    vFacing = dot(vec3(sin(th), 0., cos(th)), uCam - p);
    vUv = aUv;
    gl_Position = uProj * vp;
  }`;
  const FRAG = `
  precision mediump float;
  uniform sampler2D uTex; uniform float uBack, uSplit; uniform vec3 uBackCol, uFaceCol;
  varying vec2 vUv; varying float vDepth; varying float vFacing;
  void main(){
    if (uBack > .5 ? vDepth <= uSplit : vDepth > uSplit) discard;
    bool outside = vFacing > 0.;
    vec4 t = texture2D(uTex, vec2(outside ? 1. - vUv.x : vUv.x, vUv.y));
    if (t.a < .5) discard;
    vec3 c = uBack > .5 ? uBackCol : (outside ? t.rgb / max(t.a, .001) : uFaceCol);
    gl_FragColor = vec4(c, 1.);
  }`;
  // wariant sharp: rogi liczone w shaderze, brzeg wygładza wielopróbkowanie (alpha to coverage, bez sortowania kart)
  const FRAG_SHARP = `
  #extension GL_OES_standard_derivatives : enable
  precision highp float;
  uniform sampler2D uTex; uniform float uBack, uSplit, uW, uH, uCorner; uniform vec3 uBackCol, uFaceCol;
  varying vec2 vUv; varying float vDepth; varying float vFacing;
  void main(){
    vec4 t = texture2D(uTex, vec2(vFacing > 0. ? 1. - vUv.x : vUv.x, vUv.y));
    vec2 q = abs(vUv - .5) * vec2(uW, uH) - vec2(uW, uH) * .5 + uCorner;
    float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uCorner;
    float fw = max(fwidth(d), 1e-4), a = (q.x > 0. && q.y > 0. ? clamp(.5 - d / fw, 0., 1.) : 1.) * t.a; // proste krawędzie wygładza sama siatka
    if (uBack > .5 ? vDepth <= uSplit : vDepth > uSplit) discard;
    if (a < .02) discard;
    vec3 c = uBack > .5 ? uBackCol : (vFacing > 0. ? t.rgb : uFaceCol);
    gl_FragColor = vec4(c * a, a);
  }`;
  let pr, U, buf, nVerts, sharp, aniso, textures = null;
  function build() {
    sharp = !!o.sharp && !!gl.getExtension("OES_standard_derivatives");
    aniso = sharp && gl.getExtension("EXT_texture_filter_anisotropic");
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, sharp ? FRAG_SHARP.trim() : FRAG));
    gl.bindAttribLocation(pr, 0, "aUv"); gl.linkProgram(pr); gl.useProgram(pr);
    U = {}; ["uTheta", "uR", "uW", "uH", "uView", "uProj", "uCam", "uTex", "uBack", "uSplit", "uBackCol", "uFaceCol", "uCorner"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
    // siatka karty: pasek z `segments` kolumn, 2 wiersze wierzchołków
    const verts = [];
    for (let s = 0; s < o.segments; s++) {
      const a = s / o.segments, b = (s + 1) / o.segments;
      verts.push(a, 0, b, 0, a, 1, a, 1, b, 0, b, 1);
    }
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    nVerts = verts.length / 2;
    if (sharp) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    textures = null;
  }
  build();

  function upload() {
    if (gl.isContextLost()) return;
    (textures || []).forEach((t) => gl.deleteTexture(t));
    textures = cardImages(sharp).map((cv) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      if (sharp) {
        gl.generateMipmap(gl.TEXTURE_2D);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, sharp ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    });
    wake();
  }

  // ---------- macierze (kolumnami, jak w WebGL) ----------
  const mul = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; } return r; };
  const rx = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const rz = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const tr = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const transpose3 = (m) => new Float32Array([m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, 0, 0, 0, 1]);
  const persp = (fovy, asp, n, f) => { const t = 1 / Math.tan(fovy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
  const hex = (h) => { const n = parseInt(String(h).replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  // ---------- rozmiar ----------
  let W = 1, H = 1, dpr = 1;
  function layout() {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    for (const c of [front, back]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    wake();
  }

  // ---------- mysz i palec ----------
  let mx = 0.5, mxs = 0.5;
  const onMove = (e) => { mx = e.clientX / Math.max(1, window.innerWidth); wake(); };
  const onLift = (e) => { if (o.touch && e.pointerType === "touch") { mx = 0.5; wake(); } }; // palec puszczony: wróć do środka
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerup", onLift);
  window.addEventListener("pointercancel", onLift);

  // ---------- rysowanie ----------
  let offset = 0; // przesunięcie po obwodzie (ułamek)
  function render() {
    if (!textures || gl.isContextLost()) return;
    const asp = W / H, q = o.narrow && W < H ? Object.assign({}, o, o.narrow) : o;
    // na wąskim ekranie poszerz kąt, żeby pierścień zmieścił się w szerokości
    const fovy = 2 * Math.atan(Math.tan((q.fov * Math.PI) / 360) * Math.max(1, 1.2 / asp));
    const proj = persp(fovy, asp, 1, 400);
    // przesunięcie środka na ekranie: przesuwamy obraz w przestrzeni rzutu
    proj[8] -= q.offsetX * 2; proj[9] += q.offsetY * 2;
    const rot = mul(rx((q.tiltX * Math.PI) / 180), rz((q.tiltZ * Math.PI) / 180 + (mxs - 0.5) * q.mouseTilt));
    const view = mul(transpose3(rot), tr(-q.camera[0], -q.camera[1], -q.camera[2]));
    gl.viewport(0, 0, front.width, front.height);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(pr);
    gl.uniformMatrix4fv(U.uView, false, view); gl.uniformMatrix4fv(U.uProj, false, proj);
    gl.uniform3fv(U.uCam, q.camera); gl.uniform1f(U.uR, q.radius); gl.uniform1f(U.uW, q.cardWidth); gl.uniform1f(U.uH, q.cardHeight);
    gl.uniform1f(U.uSplit, q.split); gl.uniform3fv(U.uBackCol, hex(q.backColor)); gl.uniform3fv(U.uFaceCol, hex(q.backFaceColor));
    gl.uniform1f(U.uCorner, (26 / TW) * q.cardWidth);
    gl.uniform1i(U.uTex, 0); gl.activeTexture(gl.TEXTURE0);
    const pass = (isBack) => {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(U.uBack, isBack ? 1 : 0);
      for (let i = 0; i < textures.length; i++) {
        gl.uniform1f(U.uTheta, Math.PI * 2 * (i / textures.length + offset));
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        gl.drawArrays(gl.TRIANGLES, 0, nVerts);
      }
    };
    pass(true);
    bctx.clearRect(0, 0, back.width, back.height);
    bctx.drawImage(front, 0, 0); // ta sama klatka, zanim przeglądarka wyczyści bufor
    pass(false);
  }

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = 0;
    const dt = last ? Math.min(now - last, 64) : 16; last = now;
    if (!reduce) {
      offset += dt / (o.period * 1000); // karty z przodu jadą od prawej do lewej
      offset -= Math.floor(offset);
      mxs += (mx - mxs) * (1 - Math.pow(1 - o.mouseEase, dt / 16));
    }
    render();
    if (visible && !document.hidden && !reduce && !gl.isContextLost()) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
  const onVis = () => { if (!document.hidden) wake(); };
  document.addEventListener("visibilitychange", onVis);

  // przeglądarka bywa, że odbiera kontekst (uśpienie, dużo kart): na ten czas pokaż rząd kart, potem zbuduj scenę od nowa
  const onLost = (e) => { e.preventDefault(); textures = null; front.style.visibility = back.style.visibility = "hidden"; showRow(); };
  const onRestored = () => { hideRow(); front.style.visibility = back.style.visibility = ""; build(); upload(); };
  front.addEventListener("webglcontextlost", onLost);
  front.addEventListener("webglcontextrestored", onRestored);

  const ro = new ResizeObserver(layout); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) wake(); }); io.observe(el);
  let dead = false;
  repaint = upload;
  layout();
  upload();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) upload(); });

  return {
    setCards(next) { o.cards = next; readCards(); upload(); }, // podmienia treść kart
    redraw: () => upload(), // przerysuj karty, np. po wczytaniu kroju
    set(next) { Object.assign(o, next); wake(); }, // np. { period: 30 } albo { backColor: "#000" }
    destroy() {
      if (dead) return; dead = true; repaint = null;
      cancelAnimationFrame(raf); visible = false; ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onLift); window.removeEventListener("pointercancel", onLift);
      document.removeEventListener("visibilitychange", onVis);
      front.removeEventListener("webglcontextlost", onLost); front.removeEventListener("webglcontextrestored", onRestored);
      (textures || []).forEach((t) => gl.deleteTexture(t)); gl.deleteBuffer(buf); gl.deleteProgram(pr);
      const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext();
      hideRow(); front.remove(); back.remove(); restoreStyle();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { cardRing };
