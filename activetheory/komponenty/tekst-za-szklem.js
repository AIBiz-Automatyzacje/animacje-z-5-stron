/**
 * Tekst za szkłem
 * Wielki napis wchodzi litera po literze, a przed nim obraca się szklany pierścień, który wygina i rozszczepia litery widziane przez szkło.
 *
 * Użycie:
 *   <div id="scena" style="height:420px;background:#141414;color:#fff">
 *     <h1>Twój<br>napis</h1>
 *   </div>
 *   <script src="tekst-za-szklem.js"></script>
 *   <script>textBehindGlass(document.getElementById("scena"));</script>
 *
 * Mechanizm: najpierw rysowana jest scena z napisem (do tekstury), potem szkło, które bierze ten obraz
 * i przesuwa go według normalnej powierzchni pierścienia (0,05 × normalna), osobno dla czerwieni,
 * zieleni i błękitu. Brzeg świeci barwą z tęczy zależną od kąta patrzenia (Fresnel).
 * Litery wchodzą kolejno z krzywą cubicOut i zapasem 0,3. Krój i kolor napisu z CSS.
 * Tekst zostaje w HTML. Bez WebGL zostaje zwykły napis; przy „ogranicz ruch” litery stoją od razu
 * na miejscu, a pierścień się nie obraca.
 *
 * Zależności: brak. Jeden plik.
 */
function textBehindGlass(stage, options) {
  const o = Object.assign(
    {
      text: null, // element z napisem; domyślnie pierwszy nagłówek w scenie
      ringX: 0.62, // środek pierścienia w poziomie (ułamek szerokości sceny)
      ringY: 0.5, // środek w pionie
      radius: 0.3, // promień pierścienia (ułamek krótszego boku sceny)
      tube: 0.34, // grubość rurki względem promienia
      spin: 0.35, // obroty wokół osi pionowej na sekundę
      follow: 0.08, // jak szybko pierścień podąża za kursorem; 0 = stoi w miejscu
      followArea: null, // [x0, y0, x1, y1] w ułamkach sceny: pierścień idzie za kursorem tylko w tym polu, np. żeby nie stał na czytanym napisie
      refraction: 0.05, // przesunięcie obrazu przez szkło (× normalna, w ułamku sceny)
      dispersion: 0.16, // rozszczepienie barw: różnica przesunięcia między kanałami
      rainbow: 0.55, // siła tęczowego brzegu
      tint: "#ffffff", // barwa odblasku i tafli szkła
      duration: 1800, // czas wejścia liter w ms
      padding: 0.3, // zapas między literami (jak uPadding w oryginale)
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const textEl = o.text || stage.querySelector("h1,h2,h3,p") || stage;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: true });
  if (!gl) return null;

  if (getComputedStyle(stage).position === "static") stage.style.position = "relative";
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none" });
  canvas.setAttribute("aria-hidden", "true");
  stage.appendChild(canvas);
  textEl.style.webkitTextFillColor = "transparent";

  const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `precision highp float;
  varying vec2 vUv;
  uniform sampler2D uScene; uniform vec2 uSize, uCenter; uniform float uR, uTube, uAng, uRefr, uDisp, uRainbow, uTime;
  uniform vec3 uTint;
  vec3 hue(float h){ return clamp(abs(mod(h * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); }
  void main(){
    vec2 px = vUv * uSize;
    vec4 scene = texture2D(uScene, vUv);
    // pierścień obrócony wokół osi pionowej: oś x skrócona o |cos|
    float c = cos(uAng), s = sin(uAng);
    float sx = max(abs(c), .1);
    vec2 q = (px - uCenter); q.x /= sx;
    float d = length(q);
    float u = (d - uR) / (uR * uTube);          // -1..1 w poprzek rurki
    if (abs(u) >= 1.) { gl_FragColor = scene; return; }
    float nz = sqrt(1. - u * u);
    vec2 dir = d > 0. ? q / d : vec2(0.);
    vec2 n2 = dir * u; n2.x *= sign(c) * sx;     // normalna wraca do ekranu
    n2.x += s * .35 * nz;                         // skręt pierścienia przesuwa odbicie
    float fres = pow(1. - nz, 1.);
    // załamanie: przesunięcie obrazu o normalną, każdy kanał trochę inaczej
    vec2 off = n2 * uRefr * min(uSize.x, uSize.y) / uSize;
    vec4 acc = vec4(0.);
    for (int i = 0; i < 5; i++) {
      float k = 1. + (float(i) - 2.) * .06;      // lekkie rozmycie wzdłuż normalnej
      float r = texture2D(uScene, vUv - off * k * (1. - uDisp)).r;
      vec4 g = texture2D(uScene, vUv - off * k);
      float b = texture2D(uScene, vUv - off * k * (1. + uDisp)).b;
      acc += vec4(r, g.g, b, g.a);
    }
    acc /= 5.;
    // tafla, tęczowy brzeg i odblask
    vec3 rb = hue(fres * .5 + uAng * .08 + uTime * .05) * uRainbow * smoothstep(.25, .95, fres);
    float spec = pow(max(0., dot(normalize(vec3(n2, nz)), normalize(vec3(-.45, .55, .7)))), 28.);
    float edge = smoothstep(1., .9, abs(u));
    vec3 col = acc.rgb + rb * .9 + uTint * (spec * .9 + .05 + fres * .12);
    float a = max(acc.a, clamp(.1 + fres * .55 + spec * .9 + length(rb) * .35, 0., 1.));
    gl_FragColor = vec4(col, a) * edge + scene * (1. - edge);
  }`;
  const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
  const U = {};
  ["uScene", "uSize", "uCenter", "uR", "uTube", "uAng", "uRefr", "uDisp", "uRainbow", "uTime", "uTint"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  // ---------- scena z napisem: litery w miejscach z HTML ----------
  const pen = document.createElement("canvas").getContext("2d");
  let W = 1, H = 1, dpr = 1, letters = [];
  function measure() {
    const sb = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, sb.width); H = Math.max(1, sb.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    pen.canvas.width = canvas.width; pen.canvas.height = canvas.height;
    letters = [];
    const walker = document.createTreeWalker(textEl, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const cs = getComputedStyle(node.parentElement);
      const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const chars = Array.from(node.data);
      let idx = 0;
      for (const ch of chars) {
        const len = ch.length;
        if (ch.trim()) {
          range.setStart(node, idx); range.setEnd(node, idx + len);
          const r = range.getClientRects()[0];
          if (r) {
            let g = ch;
            if (cs.textTransform === "uppercase") g = g.toUpperCase();
            letters.push({ g, font, color: cs.color, x: r.left - sb.left, y: r.top - sb.top, w: r.width, h: r.height, size: parseFloat(cs.fontSize) });
          }
        }
        idx += len;
      }
    }
    wake();
  }

  const cubicOut = (x) => 1 - Math.pow(1 - x, 3);
  function paintScene(t) {
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height);
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.textBaseline = "alphabetic";
    const n = letters.length;
    letters.forEach((L, i) => {
      // każda litera ma własne okno czasu: start rośnie z numerem litery
      const st = (i / Math.max(1, n)) * (1 - o.padding);
      const p = cubicOut(Math.min(1, Math.max(0, (t - st) / o.padding)));
      if (p <= 0) return;
      pen.font = L.font;
      const mt = pen.measureText(L.g);
      const asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent;
      const base = L.y + (L.h - asc - desc) / 2 + asc;
      pen.save();
      pen.globalAlpha = p;
      pen.translate(L.x + L.w / 2, base - L.size * 0.35 + (1 - p) * L.size * 0.6);
      pen.rotate((1 - p) * -0.35);
      pen.scale(1, 0.25 + 0.75 * p); // obrót wokół osi poziomej widziany z przodu
      pen.fillStyle = L.color;
      pen.fillText(L.g, -L.w / 2, L.size * 0.35);
      pen.restore();
    });
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pen.canvas);
  }

  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  let pos = null, target = null, ang = 0.6, t0 = 0, textT = reduce ? 1 : 0, painted = -1;
  const onMove = (e) => {
    const r = stage.getBoundingClientRect();
    target = [e.clientX - r.left, e.clientY - r.top];
    if (o.followArea) {
      const [x0, y0, x1, y1] = o.followArea;
      target = [Math.min(W * x1, Math.max(W * x0, target[0])), Math.min(H * y1, Math.max(H * y0, target[1]))];
    }
    wake();
  };
  stage.addEventListener("pointermove", onMove, { passive: true });

  function draw(now) {
    if (!pos) pos = [W * o.ringX, H * o.ringY];
    const R = Math.min(W, H) * o.radius;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1i(U.uScene, 0);
    gl.uniform2f(U.uSize, W, H);
    gl.uniform2f(U.uCenter, pos[0], H - pos[1]);
    gl.uniform1f(U.uR, R);
    gl.uniform1f(U.uTube, o.tube);
    gl.uniform1f(U.uAng, ang);
    gl.uniform1f(U.uRefr, o.refraction * 2.4);
    gl.uniform1f(U.uDisp, o.dispersion);
    gl.uniform1f(U.uRainbow, o.rainbow);
    gl.uniform1f(U.uTime, now / 1000);
    gl.uniform3fv(U.uTint, hex(o.tint));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    if (!t0) t0 = now;
    if (!reduce) {
      textT = Math.min(1, (now - t0) / o.duration);
      ang += dt * o.spin * Math.PI * 2;
      if (target && o.follow > 0 && pos) {
        const k = 1 - Math.pow(1 - o.follow, dt * 60);
        pos[0] += (target[0] - pos[0]) * k; pos[1] += (target[1] - pos[1]) * k;
      }
    }
    if (painted !== textT) { paintScene(textT); painted = textT; }
    draw(now);
    if (visible && !reduce) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(() => { measure(); painted = -1; pos = null; }); ro.observe(stage);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(stage);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); painted = -1; });
  measure();

  return {
    replay() { t0 = 0; painted = -1; wake(); }, // litery wchodzą od nowa
    moveTo(x, y) { target = [x, y]; wake(); }, // pierścień jedzie do punktu (px względem sceny)
    redraw() { measure(); painted = -1; }, // po zmianie treści napisu
    set(next) { Object.assign(o, next); wake(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      stage.removeEventListener("pointermove", onMove);
      canvas.remove(); textEl.style.webkitTextFillColor = "";
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { textBehindGlass };
