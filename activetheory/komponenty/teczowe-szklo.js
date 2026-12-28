/**
 * Tęczowe szkło
 * Znak ze szkła (pierścień i litera), którego brzeg powoli mieni się od niebieskiego przez zielony i żółty do różowego.
 *
 * Użycie:
 *   <div id="logo" style="width:320px;height:320px;font:400 160px 'Archivo Black';color:#fff">a</div>
 *   <script src="teczowe-szklo.js"></script>
 *   <script>rainbowGlass(document.getElementById("logo"));</script>
 *
 * Mechanizm: kształt (pierścień plus tekst elementu jego krojem) jest rysowany jako maska, a jej
 * rozmyte kopie dają wypukłość szkła. Z wypukłości liczona jest normalna: im bardziej powierzchnia
 * odwraca się od widza, tym mocniej świeci (Fresnel z wykładnikiem 1), a kolor tego świecenia
 * pochodzi z tęczy (rainbowColor(f × 0,5)) i powoli wędruje w czasie. Opcjonalne tło (source)
 * widać przez szkło przesunięte o normalną. Światło podąża za kursorem.
 * Przy „ogranicz ruch” znak stoi w jednym kolorze, bez wędrówki barw.
 *
 * Zależności: brak. Jeden plik.
 */
function rainbowGlass(el, options) {
  const o = Object.assign(
    {
      ring: true, // pierścień wokół tekstu
      size: 0.78, // średnica pierścienia względem krótszego boku elementu
      ringWidth: 0.075, // grubość pierścienia (ułamek średnicy)
      textScale: 0.62, // wysokość tekstu względem średnicy pierścienia
      fresnelPow: 1, // wykładnik Fresnela (oryginał: 1)
      rainbow: 0.5, // mnożnik f przy wyborze barwy z tęczy (oryginał: 0,5)
      drift: 0.06, // tempo wędrówki barw (obrót koła barw na sekundę)
      distortion: 5, // przesunięcie tła przez szkło w px
      bevel: 1, // wypukłość szkła
      saturation: 0.55, // nasycenie tęczy (1 = pełne barwy, 0 = srebro)
      glass: "#0f1418", // barwa wnętrza szkła, gdy nie ma tła
      source: null, // tło widziane przez szkło: <canvas>, <img>, <video>; null = bez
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
  el.appendChild(canvas);
  el.style.webkitTextFillColor = "transparent";

  const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `precision highp float;
  varying vec2 vUv;
  uniform sampler2D uMask, uBlurA, uBlurB, uBg; uniform vec2 uSize, uLight; uniform float uTime, uFresPow, uRain, uDist, uBevel, uHasBg;
  uniform vec3 uGlass; uniform float uSoft;
  vec3 rainbowColor(float h){ return clamp(abs(mod(h * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); }
  float height(vec2 uv){ return texture2D(uBlurA, uv).a * .55 + texture2D(uBlurB, uv).a * .45; }
  void main(){
    float m = texture2D(uMask, vUv).a;
    if (m < .002) { gl_FragColor = vec4(0.); return; }
    vec2 e = 1.5 / uSize;
    float gx = height(vUv + vec2(e.x, 0.)) - height(vUv - vec2(e.x, 0.));
    float gy = height(vUv + vec2(0., e.y)) - height(vUv - vec2(0., e.y));
    vec3 n = normalize(vec3(-gx, -gy, .045 / uBevel));
    float f = pow(1. - n.z, uFresPow);
    // barwa z tęczy zależna od kąta i od położenia światła
    float hue = f * uRain + dot(n.xy, uLight) * .35 + uTime + vUv.y * .15;
    vec3 rb = rainbowColor(hue);
    // tło przez szkło: przesunięte o normalną, lekko rozmyte promieniście
    vec3 inside = uGlass;
    if (uHasBg > .5) {
      vec2 off = n.xy * uDist / uSize;
      vec3 acc = vec3(0.);
      for (int i = 0; i < 5; i++) acc += texture2D(uBg, vUv - off * (1. + float(i) * .25)).rgb;
      inside = acc / 5. * .85;
    }
    vec3 l = normalize(vec3(uLight, .8));
    float spec = pow(max(0., dot(reflect(-l, n), vec3(0., 0., 1.))), 40.);
    float rim = smoothstep(.05, .9, f);
    // tęcza przygaszona i zmieszana z bielą: szkło ma się mienić, nie świecić neonem
    vec3 iri = mix(rb, vec3(.85, .9, .95), uSoft);
    vec3 col = inside * (1. - rim * .55) + iri * rim * .75 + vec3(1.) * spec * .85 + iri * .05;
    gl_FragColor = vec4(col * m, m);
  }`;
  const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
  const U = {};
  ["uMask", "uBlurA", "uBlurB", "uBg", "uSize", "uLight", "uTime", "uFresPow", "uRain", "uDist", "uBevel", "uHasBg", "uGlass", "uSoft"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const mkTex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return t; };
  const tMask = mkTex(), tA = mkTex(), tB = mkTex(), tBg = mkTex();
  const put = (t, src) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };

  // ---------- maska kształtu i jej rozmyte kopie (wypukłość) ----------
  const mask = document.createElement("canvas").getContext("2d");
  // rozmycie: ctx.filter tam, gdzie działa, inaczej kilka zmniejszeń i powiększeń
  function blurred(src, radius) {
    const out = document.createElement("canvas"); out.width = src.width; out.height = src.height;
    const x = out.getContext("2d");
    if ("filter" in x) {
      x.filter = `blur(${radius}px)`;
      x.drawImage(src, 0, 0);
      x.filter = "none";
      if (x.getImageData(out.width >> 1, out.height >> 1, 1, 1)) return out;
    }
    let cur = src;
    for (let r = radius; r > 1; r /= 2) {
      const c = document.createElement("canvas");
      c.width = Math.max(2, Math.round(cur.width / 2)); c.height = Math.max(2, Math.round(cur.height / 2));
      c.getContext("2d").drawImage(cur, 0, 0, c.width, c.height);
      cur = c;
    }
    x.clearRect(0, 0, out.width, out.height);
    x.drawImage(cur, 0, 0, out.width, out.height);
    return out;
  }
  let W = 1, H = 1, dpr = 1;
  function layout() {
    const r = el.getBoundingClientRect();
    if (r.width < 2) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const mc = mask.canvas; mc.width = canvas.width; mc.height = canvas.height;
    mask.setTransform(dpr, 0, 0, dpr, 0, 0);
    mask.clearRect(0, 0, W, H);
    const D = Math.min(W, H) * o.size, cx = W / 2, cy = H / 2;
    mask.fillStyle = mask.strokeStyle = "#fff";
    if (o.ring) {
      mask.lineWidth = D * o.ringWidth;
      mask.beginPath(); mask.arc(cx, cy, D / 2 - mask.lineWidth / 2, 0, Math.PI * 2); mask.stroke();
    }
    const txt = (el.textContent || "").trim();
    if (txt) {
      const cs = getComputedStyle(el);
      mask.font = `${cs.fontStyle} ${cs.fontWeight} ${D * o.textScale}px ${cs.fontFamily}`;
      mask.textAlign = "center"; mask.textBaseline = "alphabetic";
      const mt = mask.measureText(txt);
      const h = mt.actualBoundingBoxAscent + mt.actualBoundingBoxDescent;
      mask.fillText(txt, cx, cy + h / 2 - mt.actualBoundingBoxDescent);
    }
    put(tMask, mc);
    const rad = D * dpr * o.ringWidth;
    put(tA, blurred(mc, rad * 0.22));
    put(tB, blurred(mc, rad * 0.5));
    wake();
  }

  // ---------- światło za kursorem ----------
  let light = [0.4, 0.5], lightT = null, time = 0;
  const onMove = (e) => {
    const r = el.getBoundingClientRect();
    lightT = [((e.clientX - r.left) / r.width - 0.5) * 2, -((e.clientY - r.top) / r.height - 0.5) * 2];
    wake();
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const src = o.source;
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    if (!reduce) time += dt * o.drift;
    // bez kursora światło krąży powoli wokół znaku
    const goal = lightT || [Math.cos(now / 2400) * 0.7, Math.sin(now / 3100) * 0.6];
    const k = 1 - Math.pow(0.93, dt * 60);
    light[0] += (goal[0] - light[0]) * k; light[1] += (goal[1] - light[1]) * k;
    if (src && (src.tagName === "CANVAS" || src.tagName === "VIDEO" || src.complete)) put(tBg, src);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    [[tMask, U.uMask], [tA, U.uBlurA], [tB, U.uBlurB], [tBg, U.uBg]].forEach(([t, u], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); });
    gl.uniform2f(U.uSize, canvas.width, canvas.height);
    gl.uniform2fv(U.uLight, light);
    gl.uniform1f(U.uTime, time);
    gl.uniform1f(U.uFresPow, o.fresnelPow); gl.uniform1f(U.uRain, o.rainbow);
    gl.uniform1f(U.uDist, o.distortion * dpr); gl.uniform1f(U.uBevel, o.bevel);
    gl.uniform1f(U.uHasBg, src ? 1 : 0);
    gl.uniform3fv(U.uGlass, hex(o.glass));
    gl.uniform1f(U.uSoft, 1 - o.saturation);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (visible && !reduce) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(layout); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();

  return {
    redraw: layout, // po zmianie tekstu albo kroju
    set(next) { Object.assign(o, next); layout(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove);
      canvas.remove(); el.style.webkitTextFillColor = "";
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { rainbowGlass };
