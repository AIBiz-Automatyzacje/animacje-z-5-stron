/**
 * Mrożone szkło nad sceną
 * Jedna wartość od 0 do 1 chowa scenę pod warstwą matowego, nierównego szkła, a na wierzch wchodzi treść (np. okno kontaktu).
 *
 * Użycie:
 *   <div id="scena" style="height:420px">
 *     <div class="panel">Napisz do nas</div>
 *   </div>
 *   <script src="mrozone-szklo-nakladka.js"></script>
 *   <script>const f = frostedOverlay(document.getElementById("scena"), { source: mojCanvas }); f.open();</script>
 *
 * Mechanizm: ostatni etap składania obrazu przesuwa piksele sceny według mapy nierówności
 * i lekko powiększa obraz od środka. W spoczynku mrożony jest tylko róg (promień 0,3), po otwarciu
 * całość (siła 0,14), a przez szkło biegnie fala sin(czas − odległość × 30). Scena jest przyciemniana
 * w stronę koloru `dim`, więc treść na wierzchu jest czytelna.
 * source to <canvas>, <img> albo <video> (canvas i wideo odświeżane co klatkę).
 * Komponent ustawia na elemencie atrybut data-frosted="true|false": po nim pokażesz własną treść w CSS.
 * Przy „ogranicz ruch” przejście jest natychmiastowe i bez fali.
 *
 * Zależności: brak. Jeden plik.
 */
function frostedOverlay(el, options) {
  const o = Object.assign(
    {
      source: null, // scena pod szkłem: <canvas>, <img> albo <video>
      frost: 0.14, // siła mrożenia po otwarciu
      cornerFrost: 0.08, // siła mrożenia rogu w spoczynku; 0 = czysta scena
      corner: [1, 1], // który róg jest mrożony w spoczynku (1,1 = prawy górny)
      cornerRadius: 0.3, // zasięg mrożenia rogu
      bumpScale: 3, // skala nierówności szkła
      ripple: 0.9, // siła fali biegnącej od środka
      zoom: 0.1, // powiększenie środka sceny po otwarciu
      rgbShift: 0.0015, // rozszczepienie barw po otwarciu
      blur: 0.035, // promień matowienia po otwarciu (ułamek wysokości sceny)
      dim: "#000000", // kolor, w stronę którego scena gaśnie po otwarciu
      dimAmount: 0.7, // jak mocno (0,7 = jasność 0,3 jak w oryginale)
      duration: 1200, // czas przejścia w ms
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true });
  if (!gl) return null;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none" });
  canvas.setAttribute("aria-hidden", "true");
  el.prepend(canvas);
  el.setAttribute("data-frosted", "false");

  const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `precision highp float;
  varying vec2 vUv;
  uniform sampler2D uScene; uniform vec2 uSize, uSrcAR, uCorner; uniform float uBlur, uC, uTime, uFrost, uCornerF, uCornerR, uBump, uRipple, uZoom, uRgb, uDimK;
  uniform vec3 uDim;
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + 1.), f.x), f.y); }
  // mapa nierówności: drobne kryształki szronu na łagodnych falach
  float bump(vec2 p){ return vnoise(p) * .45 + vnoise(p * 2.7 + 3.1) * .3 + vnoise(p * 7.9 + 1.7) * .25; }
  vec2 cover(vec2 uv){ float ca = uSize.x / uSize.y, sa = uSrcAR.x / uSrcAR.y; vec2 s = ca > sa ? vec2(1., sa / ca) : vec2(ca / sa, 1.); return (uv - .5) * s + .5; }
  void main(){
    vec2 sq = (vUv - .5) * vec2(uSize.x / uSize.y, 1.) / 1.4 + .5;    // współrzędne bez rozciągania
    float d = length(sq - .5);
    vec2 uv = (vUv - .5) / (1. + uC * .01 + uC * uZoom * smoothstep(1., .1, d)) + .5;
    vec2 np = sq * uBump * 18.;
    float e = .35;
    float b0 = bump(np);
    vec2 nrm = vec2(bump(np + vec2(e, 0.)) - b0, bump(np + vec2(0., e)) - b0) / e;
    float corner = smoothstep(uCornerR, 0., length(vUv - uCorner));
    float frost = mix(corner * uCornerF, uFrost, pow(uC, 3.));
    frost *= 1. + sin(uTime - d * 30.) * uRipple;
    uv += nrm * frost * .5 * .25;
    // matowienie: 8 próbek rozrzuconych losowo wokół punktu (szron rozprasza światło),
    // każda z rozszczepieniem barw co 120 stopni
    float s = uRgb * uC;
    float blur = uBlur * (pow(uC, 2.) + corner * uCornerF * 3.);
    float rnd = h21(vUv * uSize) * 6.2832;
    vec3 col = vec3(0.);
    for (int i = 0; i < 8; i++) {
      float a = rnd + float(i) * 2.39996;
      vec2 o = vec2(cos(a), sin(a)) * blur * sqrt((float(i) + .5) / 8.) * vec2(uSize.y / uSize.x, 1.);
      col.r += texture2D(uScene, cover(uv + o + vec2(s, 0.))).r;
      col.g += texture2D(uScene, cover(uv + o + vec2(-.5, .866) * s)).g;
      col.b += texture2D(uScene, cover(uv + o + vec2(-.5, -.866) * s)).b;
    }
    col /= 8.;
    col = mix(col, uDim, pow(uC, 3.) * uDimK);
    // delikatny połysk szronu
    col += (b0 - .5) * .06 * (corner + uC);
    gl_FragColor = vec4(col, 1.);
  }`;
  const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
  const U = {};
  ["uBlur", "uScene", "uSize", "uSrcAR", "uCorner", "uC", "uTime", "uFrost", "uCornerF", "uCornerR", "uBump", "uRipple", "uZoom", "uRgb", "uDimK", "uDim"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  const src = o.source;
  const ready = () => src && (src.tagName === "CANVAS" || (src.tagName === "VIDEO" ? src.readyState >= 2 : src.complete && src.naturalWidth));
  const dims = () => [src.videoWidth || src.naturalWidth || src.width || 1, src.videoHeight || src.naturalHeight || src.height || 1];
  let uploaded = false;
  function upload() {
    if (!ready()) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    uploaded = true;
  }
  if (src && src.tagName === "IMG") src.addEventListener("load", () => { uploaded = false; wake(); });

  let W = 1, H = 1, dpr = 1;
  function resize() {
    const r = el.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wake();
  }
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  let c = 0, from = 0, to = 0, start = 0, time = 0;
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    if (!reduce) time += dt;
    const k = reduce ? 1 : Math.min(1, (now - start) / o.duration);
    c = from + (to - from) * ease(k);
    const live = src && src.tagName !== "IMG";
    if (!uploaded || live) upload();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1i(U.uScene, 0);
    gl.uniform2f(U.uSize, W, H);
    gl.uniform2fv(U.uSrcAR, src ? dims() : [1, 1]);
    gl.uniform2fv(U.uCorner, o.corner);
    gl.uniform1f(U.uBlur, o.blur); gl.uniform1f(U.uC, c); gl.uniform1f(U.uTime, time);
    gl.uniform1f(U.uFrost, o.frost); gl.uniform1f(U.uCornerF, o.cornerFrost); gl.uniform1f(U.uCornerR, o.cornerRadius);
    gl.uniform1f(U.uBump, o.bumpScale); gl.uniform1f(U.uRipple, reduce ? 0 : o.ripple);
    gl.uniform1f(U.uZoom, o.zoom); gl.uniform1f(U.uRgb, o.rgbShift); gl.uniform1f(U.uDimK, o.dimAmount);
    gl.uniform3fv(U.uDim, hex(o.dim));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // scena na płótnie albo wideo i fala w szkle potrzebują ciągłej pętli
    const busy = k < 1 || live || (!reduce && (c > 0.001 || o.cornerFrost > 0));
    if (visible && busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }
  function go(v) {
    from = c; to = v; start = performance.now();
    el.setAttribute("data-frosted", v > 0.5 ? "true" : "false");
    wake();
  }

  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  resize();

  return {
    open() { go(1); }, // szkło na całą scenę
    close() { go(0); }, // powrót do sceny
    toggle() { go(to > 0.5 ? 0 : 1); return to > 0.5; },
    get value() { return c; }, // bieżąca wartość 0..1
    set(next) { Object.assign(o, next); wake(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      canvas.remove(); el.removeAttribute("data-frosted");
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { frostedOverlay };
