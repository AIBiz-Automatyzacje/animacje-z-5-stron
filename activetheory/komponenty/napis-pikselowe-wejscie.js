/**
 * Napis z pikselowym wejściem
 * Tytuł wchodzi jako grube piksele z przesuniętymi kopiami liter, a w ciągu sekundy piksele drobnieją i zostaje ostry napis.
 *
 * Użycie:
 *   <h2 id="tytul">Nowy projekt</h2>
 *   <script src="napis-pikselowe-wejscie.js"></script>
 *   <script>pixelTextReveal(document.getElementById("tytul"));</script>
 *
 * Mechanizm: napis z HTML jest przerysowywany do tekstury i próbkowany na siatce kratek, która gęstnieje
 * w czasie wejścia (od rzadkiej do pełnej rozdzielczości). Dwie kopie liter przesunięte o ułamek
 * odległości dają duchy, które zlewają się z napisem. W połowie przejścia napis migocze.
 * Tekst zostaje w HTML (czytniki ekranu, SEO, zaznaczanie). Krój i kolor bierze z CSS elementu.
 * Animacja rusza, gdy napis wjedzie na ekran; play() odpala ją ponownie.
 * Bez WebGL albo przy włączonym „ogranicz ruch” w systemie zostaje zwykły napis.
 *
 * Zależności: brak. Jeden plik.
 */
function pixelTextReveal(el, options) {
  const o = Object.assign(
    {
      duration: 1200, // czas wejścia w ms
      delay: 0, // opóźnienie startu w ms
      cellStart: 0.13, // wielkość kratki na starcie, w ułamku wysokości litery
      cellEnd: 0.012, // wielkość kratki przed wyostrzeniem, w ułamku wysokości litery
      cellAspect: 1.7, // kratka jest tyle razy wyższa niż szersza (poziome smugi jak w oryginale)
      ghostShift: 0.55, // przesunięcie duchów na starcie, w ułamku wysokości litery
      ghostColors: ["#ffd84a", "#58a6ff"], // barwy dwóch kopii liter
      flicker: 0.1, // siła migotania w połowie przejścia (sin(czas × 40))
      autoplay: true, // start po wjechaniu na ekran
      once: true, // przy autoplay: tylko pierwsze wejście
      padding: 60, // margines płótna wokół napisu w px (na duchy)
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = !reduce && canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;

  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  Object.assign(canvas.style, { position: "absolute", pointerEvents: "none" });
  canvas.setAttribute("aria-hidden", "true");
  el.appendChild(canvas);
  el.style.webkitTextFillColor = "transparent";

  // ---------- shader ----------
  const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `precision highp float;
  varying vec2 vUv;
  uniform sampler2D uText; uniform vec2 uSize; uniform float uT, uTime, uCell, uAspect, uShift, uFlicker, uEm;
  uniform vec3 uG1, uG2;
  // próbka napisu na siatce kratek; przy pełnej ostrości zwykła próbka
  float sampleGrid(vec2 uv, float tr){
    vec2 cell = vec2(uCell, uCell * uAspect) / uSize;
    vec2 q = (floor(uv / cell) + .5) * cell;
    q += (1. - tr) * cell * vec2(.2, .5);
    float a = texture2D(uText, mix(q, uv, smoothstep(.85, 1., tr))).a;
    return mix(smoothstep(.3, .6, a), a, tr);
  }
  void main(){
    float tr = smoothstep(.3, .8, uT);
    vec2 sh = uShift * (1. - tr) * vec2(1., .08) / uSize;
    float a0 = sampleGrid(vUv, tr);
    float a1 = sampleGrid(vUv - sh, tr) * (1. - tr);
    float a2 = sampleGrid(vUv + sh * .45 + vec2(0., uShift * .04 * (1. - tr)) / uSize, tr) * (1. - tr);
    // nakładanie: napis na wierzchu, pod nim dwie kopie
    vec3 c = uG2 * a2;
    float a = a2;
    c = uG1 * a1 + c * (1. - a1); a = a1 + a * (1. - a1);
    vec3 ink = uInk;
    c = ink * a0 + c * (1. - a0); a = a0 + a * (1. - a0);
    float vis = smoothstep(0., .3, uT);
    float fl = 1. - uFlicker * 2. * (.5 + .5 * sin(uTime * 40.)) * smoothstep(.2, .15, abs(uT - .5));
    a *= vis * fl; c *= vis * fl;
    gl_FragColor = vec4(c, a);
  }`;
  const FRAG2 = FRAG.replace("uniform vec3 uG1, uG2;", "uniform vec3 uG1, uG2, uInk;");

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG2));
  gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
  const U = {};
  ["uText", "uSize", "uT", "uTime", "uCell", "uAspect", "uShift", "uFlicker", "uEm", "uG1", "uG2", "uInk"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  // ---------- napis jako tekstura ----------
  const pen = document.createElement("canvas").getContext("2d");
  let W = 1, H = 1, dpr = 1, em = 40, ink = [0, 0, 0];
  const toRgb = (css) => { pen.fillStyle = "#000"; pen.fillStyle = css; const h = pen.fillStyle; if (h[0] === "#") { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; } const m = h.match(/[\d.]+/g) || [0, 0, 0]; return [m[0] / 255, m[1] / 255, m[2] / 255]; };

  function layout() {
    if (canvas.parentNode !== el) el.appendChild(canvas); // treść podmieniona przez innerHTML
    const box = el.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return;
    const pad = o.padding;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.ceil(box.width + pad * 2); H = Math.ceil(box.height + pad * 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    Object.assign(canvas.style, { width: W + "px", height: H + "px", left: -pad + "px", top: -pad + "px" });
    pen.canvas.width = canvas.width; pen.canvas.height = canvas.height;
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.clearRect(0, 0, W, H);
    pen.textBaseline = "alphabetic";
    const cs0 = getComputedStyle(el);
    em = parseFloat(cs0.fontSize) || 40;
    ink = toRgb(cs0.color);
    // każde słowo tam, gdzie stoi w HTML, jego krojem; kolor jako maska (barwę daje uInk)
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const cs = getComputedStyle(node.parentElement);
      pen.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      if ("letterSpacing" in pen) pen.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      pen.fillStyle = "#fff";
      const re = /\S+/g;
      for (let m = re.exec(node.data); m; m = re.exec(node.data)) {
        range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
        const r = range.getClientRects()[0];
        if (!r) continue;
        let word = m[0];
        if (cs.textTransform === "uppercase") word = word.toUpperCase();
        else if (cs.textTransform === "lowercase") word = word.toLowerCase();
        const mt = pen.measureText(word);
        const asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent;
        pen.fillText(word, r.left - box.left + pad, r.top - box.top + pad + (r.height - asc - desc) / 2 + asc);
      }
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pen.canvas);
    draw();
  }

  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  let t = reduce ? 1 : 0, start = 0, dir = 1, raf = 0, clock = 0;

  function draw() {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const tr = Math.min(1, Math.max(0, (t - 0.3) / 0.5));
    const cellFrac = o.cellStart * Math.pow(o.cellEnd / o.cellStart, tr); // gęstnienie w skali logarytmicznej
    gl.uniform1i(U.uText, 0);
    gl.uniform2f(U.uSize, W, H);
    gl.uniform1f(U.uT, t);
    gl.uniform1f(U.uTime, clock);
    gl.uniform1f(U.uCell, Math.max(1, cellFrac * em));
    gl.uniform1f(U.uAspect, o.cellAspect);
    gl.uniform1f(U.uShift, o.ghostShift * em);
    gl.uniform1f(U.uFlicker, o.flicker);
    gl.uniform1f(U.uEm, em);
    gl.uniform3fv(U.uG1, hex(o.ghostColors[0]));
    gl.uniform3fv(U.uG2, hex(o.ghostColors[1] || o.ghostColors[0]));
    gl.uniform3fv(U.uInk, ink);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function frame(now) {
    raf = 0;
    clock = now / 1000;
    const k = Math.min(1, Math.max(0, (now - start) / o.duration));
    t = dir > 0 ? k : 1 - k;
    draw();
    if (k < 1) raf = requestAnimationFrame(frame);
  }
  function run(d) {
    if (reduce) return;
    dir = d; cancelAnimationFrame(raf);
    start = performance.now() + (d > 0 ? o.delay : 0);
    raf = requestAnimationFrame(frame);
  }

  let played = false;
  const io = new IntersectionObserver((en) => {
    if (!o.autoplay) return;
    if (en[0].isIntersecting && !(o.once && played)) { played = true; run(1); }
    else if (!en[0].isIntersecting && !o.once) { cancelAnimationFrame(raf); t = 0; draw(); }
  }, { threshold: 0.3 });
  io.observe(el);
  const ro = new ResizeObserver(layout); ro.observe(el);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();

  return {
    play() { run(1); }, // wejście od początku
    hide() { run(-1); }, // wyjście tą samą drogą
    redraw: layout, // wywołaj po zmianie treści napisu
    set(next) { Object.assign(o, next); draw(); },
    destroy() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      canvas.remove(); el.style.webkitTextFillColor = "";
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { pixelTextReveal };
