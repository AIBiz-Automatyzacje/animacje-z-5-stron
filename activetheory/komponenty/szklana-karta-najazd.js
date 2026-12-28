/**
 * Szklana karta z najazdem
 * Karta pod kursorem rozjaśnia się, obraz w niej płynie jak pod wodą, zdjęcie przechodzi w film, a tęczowy brzeg szkła mocniej świeci.
 *
 * Użycie:
 *   <div id="karta" style="width:320px;height:220px;border-radius:14px"></div>
 *   <script src="szklana-karta-najazd.js"></script>
 *   <script>
 *     glassCardHover(document.getElementById("karta"), { image: "okladka.jpg", video: "film.mp4" });
 *   </script>
 *
 * Mechanizm: shader karty przesuwa obraz mapą nierówności, która powoli płynie w czasie.
 * Najazd (0 → 1) zwiększa przesunięcie z 0,02 do 0,05 i powiększenie z 1,1 do 1,15, położenie kursora
 * przesuwa obraz o 0,02, a zdjęcie płynnie przechodzi w film. Brzeg świeci barwą z tęczy.
 * image i video przyjmują adres, <img>, <video> albo <canvas> (canvas odświeżany co klatkę).
 * Przy „ogranicz ruch” karta pokazuje obraz bez falowania, najazd tylko podmienia zdjęcie na film.
 *
 * Zależności: brak. Jeden plik.
 */
function glassCardHover(el, options) {
  const o = Object.assign(
    {
      image: null, // obraz w spoczynku: adres, <img>, <canvas>
      video: null, // obraz po najechaniu: adres filmu, <video> albo <canvas>; brak = to samo zdjęcie
      distort: 0.02, // przesunięcie mapą nierówności w spoczynku (ułamek karty)
      distortHover: 0.03, // dodatek przy najechaniu
      zoom: 1.1, // powiększenie obrazu za szkłem
      zoomHover: 0.05, // dodatek przy najechaniu
      parallax: 0.02, // ile kursor przesuwa obraz
      bumpScale: 3, // skala nierówności szkła
      flow: 0.12, // tempo płynięcia nierówności
      rim: 0.35, // siła tęczowego brzegu w spoczynku (przy najechaniu × 2)
      rimWidth: 14, // szerokość brzegu w px
      radius: 14, // zaokrąglenie rogów w px (do rysowania brzegu)
      brighten: 0.08, // rozjaśnienie przy najechaniu
      ease: 0.08, // płynność najazdu (na klatkę 60 Hz)
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true });
  if (!gl) return null;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none", borderRadius: "inherit" });
  canvas.setAttribute("aria-hidden", "true");
  el.prepend(canvas);

  const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `precision highp float;
  varying vec2 vUv;
  uniform sampler2D uImg, uVid; uniform vec2 uSize, uImgAR, uVidAR, uMouse;
  uniform float uHover, uBlend, uTime, uDist, uDistH, uZoom, uZoomH, uPar, uBump, uFlow, uRim, uRimW, uRad, uBright;
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + 1.), f.x), f.y); }
  float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
  vec3 hue(float h){ return clamp(abs(mod(h * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); }
  // dopasowanie obrazu jak object-fit: cover
  vec2 cover(vec2 uv, vec2 ar){ float ca = uSize.x / uSize.y; vec2 s = ca > ar.x / ar.y ? vec2(1., (ar.x / ar.y) / ca) : vec2(ca / (ar.x / ar.y), 1.); return (uv - .5) * s + .5; }
  float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  void main(){
    float t = uTime * uFlow;
    vec2 bp = vUv * uBump * vec2(uSize.x / uSize.y, 1.);
    float e = .02;
    float n0 = fbm(bp + t), nx = fbm(bp + vec2(e, 0.) + t), ny = fbm(bp + vec2(0., e) + t);
    vec2 nrm = vec2(nx - n0, ny - n0) / e;           // nachylenie powierzchni szkła
    float dist = uDist + uDistH * uHover;
    float zoom = uZoom + uZoomH * uHover;
    vec2 uv = (vUv - .5) / zoom + .5;
    uv += nrm * dist * .25 + (uMouse - .5) * uPar * (.5 + uHover);
    vec4 a = texture2D(uImg, clamp(cover(uv, uImgAR), 0., 1.));
    vec4 b = texture2D(uVid, clamp(cover(uv, uVidAR), 0., 1.));
    vec3 col = mix(a.rgb, b.rgb, uBlend);
    col += uBright * uHover;
    // tęczowy brzeg: im bliżej krawędzi, tym mocniej (jak Fresnel na płaskiej tafli)
    vec2 px = (vUv - .5) * uSize;
    float d = -rbox(px, uSize * .5, uRad);
    float edge = 1. - smoothstep(0., uRimW, d);
    float rimK = uRim * (1. + uHover);
    vec3 rb = hue(vUv.x * .35 + vUv.y * .25 + t * .8 + n0 * .3);
    col = mix(col, col + rb * .9 + .15, edge * edge * rimK);
    // odblask po przekątnej, który przesuwa się z kursorem
    float sheen = smoothstep(.12, 0., abs((vUv.x - vUv.y) * .7 + (uMouse.x - .5) * .6 - .1)) * .12 * uHover;
    col += sheen;
    gl_FragColor = vec4(col, 1.);
  }`;
  const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
  const U = {};
  ["uImg", "uVid", "uSize", "uImgAR", "uVidAR", "uMouse", "uHover", "uBlend", "uTime", "uDist", "uDistH", "uZoom", "uZoomH", "uPar", "uBump", "uFlow", "uRim", "uRimW", "uRad", "uBright"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // ---------- źródła obrazu ----------
  function makeTex() {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  function source(src, isVideo) {
    if (!src) return null;
    if (typeof src !== "string") return src;
    const m = isVideo && /\.(mp4|webm|mov)(\?|$)/i.test(src) ? document.createElement("video") : new Image();
    if (m.tagName === "VIDEO") Object.assign(m, { muted: true, loop: true, playsInline: true, crossOrigin: "anonymous" });
    else m.crossOrigin = "anonymous";
    m.src = src;
    m.addEventListener(m.tagName === "VIDEO" ? "loadeddata" : "load", () => { dirty = true; wake(); });
    return m;
  }
  const imgSrc = source(o.image, false);
  const vidSrc = source(o.video, true) || imgSrc;
  const tImg = makeTex(), tVid = makeTex();
  const dims = (m) => m ? [m.videoWidth || m.naturalWidth || m.width || 1, m.videoHeight || m.naturalHeight || m.height || 1] : [1, 1];
  const ready = (m) => m && (m.tagName === "CANVAS" || (m.tagName === "VIDEO" ? m.readyState >= 2 : m.complete && m.naturalWidth));
  function upload(t, m) {
    if (!ready(m)) return;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m);
  }

  let W = 1, H = 1, dpr = 1, dirty = true;
  function resize() {
    const r = el.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wake();
  }

  // ---------- najazd i kursor ----------
  let hover = 0, hoverTarget = 0, blend = 0, mouse = [0.5, 0.5], mouseT = [0.5, 0.5];
  const onEnter = () => { hoverTarget = 1; if (vidSrc && vidSrc.tagName === "VIDEO") vidSrc.play().catch(() => {}); wake(); };
  const onLeave = () => { hoverTarget = 0; mouseT = [0.5, 0.5]; wake(); };
  const onMove = (e) => { const r = el.getBoundingClientRect(); mouseT = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; wake(); };
  el.addEventListener("pointerenter", onEnter);
  el.addEventListener("pointerleave", onLeave);
  el.addEventListener("pointermove", onMove, { passive: true });

  let raf = 0, visible = true, last = 0, time = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    if (!reduce) time += dt;
    const k = reduce ? 1 : 1 - Math.pow(1 - o.ease, dt * 60);
    hover += (hoverTarget - hover) * k;
    blend += (hoverTarget - blend) * k * 0.7; // film wchodzi trochę wolniej niż najazd
    mouse[0] += (mouseT[0] - mouse[0]) * k; mouse[1] += (mouseT[1] - mouse[1]) * k;
    if (dirty) { upload(tImg, imgSrc); if (vidSrc !== imgSrc) upload(tVid, vidSrc); dirty = false; }
    // film i płótno odświeżamy tylko, gdy są widoczne
    if (blend > 0.01 && vidSrc && vidSrc !== imgSrc && vidSrc.tagName !== "IMG") upload(tVid, vidSrc);
    if (imgSrc && imgSrc.tagName === "CANVAS" && blend < 0.99) upload(tImg, imgSrc);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tImg); gl.uniform1i(U.uImg, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, vidSrc === imgSrc ? tImg : tVid); gl.uniform1i(U.uVid, 1);
    gl.uniform2f(U.uSize, W, H);
    gl.uniform2fv(U.uImgAR, dims(imgSrc)); gl.uniform2fv(U.uVidAR, dims(vidSrc));
    gl.uniform2fv(U.uMouse, mouse);
    gl.uniform1f(U.uHover, hover); gl.uniform1f(U.uBlend, blend); gl.uniform1f(U.uTime, time);
    gl.uniform1f(U.uDist, reduce ? 0 : o.distort); gl.uniform1f(U.uDistH, reduce ? 0 : o.distortHover);
    gl.uniform1f(U.uZoom, o.zoom); gl.uniform1f(U.uZoomH, reduce ? 0 : o.zoomHover);
    gl.uniform1f(U.uPar, reduce ? 0 : o.parallax); gl.uniform1f(U.uBump, o.bumpScale); gl.uniform1f(U.uFlow, o.flow);
    gl.uniform1f(U.uRim, o.rim); gl.uniform1f(U.uRimW, o.rimWidth); gl.uniform1f(U.uRad, o.radius); gl.uniform1f(U.uBright, o.brighten);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // w spoczynku szkło dalej powoli płynie; przy „ogranicz ruch” pętla staje po najeździe
    const busy = !reduce || Math.abs(hover - hoverTarget) > 0.002;
    if (visible && busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  resize();

  return {
    hover(on) { on ? onEnter() : onLeave(); }, // ręczne włączenie najazdu
    pointer(x, y) { mouseT = [x, 1 - y]; wake(); }, // kursor w ułamkach karty (0..1)
    set(next) { Object.assign(o, next); wake(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointermove", onMove);
      canvas.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { glassCardHover };
