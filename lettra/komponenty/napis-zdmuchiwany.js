/**
 * Napis zdmuchiwany
 * Przy przewijaniu napis odjeżdża w lewo i od lewej strony rozsypuje się w pył, który wiruje i odlatuje z wiatrem.
 * Gdy napis jest cały, kursor strąca z liter pojedyncze jasne pyłki.
 *
 * Użycie:
 *   <div id="tor" style="height:300vh">
 *     <section id="scena" style="position:sticky;top:0;height:100vh;overflow:hidden;background:#1a86f0;color:#fff">
 *       <h1 data-blow style="margin:30vh 0 0 45vw;font:600 7vw/1 Georgia,serif">Twój napis,<br>dwa wiersze</h1>
 *       <p data-blow style="margin:2vw 0 0 50vw;font:1.4vw/1.3 Georgia,serif">Krótki podpis pod tytułem.</p>
 *     </section>
 *   </div>
 *   <script src="napis-zdmuchiwany.js"></script>
 *   <script>blownText(document.getElementById("scena"), { track: document.getElementById("tor") });</script>
 *
 * Napis zostaje w HTML: układ, krój, rozmiar i kolor bierze się z Twojego CSS, a komponent rysuje go w tym samym miejscu na
 * przezroczystym płótnie nad treścią sekcji. Oznacz atrybutem data-blow każdy element, który ma się rozsypać (razem do ok. 12 wierszy).
 * Kroje sieciowe są obsługiwane, po zmianie treści wywołaj redraw(). Płótno nie łapie kliknięć.
 * Postęp liczy się z przewinięcia elementu `track` (wysoka sekcja z przypiętym środkiem). Bez `track` sterujesz przez setProgress(0..1).
 * Przewinięcie w górę składa napis z powrotem. Elementów tła komponent nie przesuwa: do paralaksy użyj opcji `onProgress`.
 * Na wąskim ekranie drobin jest mniej, bo ich liczba zależy od powierzchni liter. Bez WebGL2 i przy „ogranicz ruch” zostaje zwykły napis.
 *
 * Mechanizm: jedna liczba przesuwa przez tekst front rozpadu, zmieszany z szumem (70% położenia, 30% szumu). Litery za frontem
 * są wycinane, a w tych samych miejscach startują drobiny, rozłożone wcześniej na powierzchni liter.
 *
 * Zależności: brak. Jeden plik, jeden kontekst WebGL.
 */
function blownText(root, options) {
  const o = Object.assign(
    {
      track: null, // wysoki element, z którego przewinięcia liczymy postęp
      hold: 0.2, // postój na końcu, w wysokościach okna
      travel: 0.95, // o ile szerokości sekcji napis odjeżdża w lewo (najszybciej na początku)
      grow: 0.12, // o ile napis się przy tym przybliża
      edge: ["#fbf3e6", "#efc7a2"], // kolor samego brzegu rozpadu i cieplejszej poświaty za nim
      density: 3200, // drobiny na kwadrat o boku wysokości pisma
      maxPerLine: 5200, // najwięcej drobin na wiersz
      wind: [5, 1.5], // lot drobin w prawo i w górę, w wysokościach pisma
      dust: true, // pyłki pod kursorem
      follow: 8, // jak szybko scena dogania przewijanie (na sekundę)
      onProgress: null, // funkcja (postep) przy każdej zmianie, 0..1
    },
    options || {}
  );
  const els = root ? [...root.querySelectorAll("[data-blow]")] : [];
  if (!els.length) { console.warn("napis-zdmuchiwany: w scenie nie ma elementu z atrybutem data-blow."); return null; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = !reduce && canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return { setProgress(p) { if (o.onProgress) o.onProgress(p); }, redraw() {}, destroy() {} };

  let st = document.getElementById("blow-style");
  if (!st) { st = document.createElement("style"); st.id = "blow-style"; st.dataset.uses = "0";
    st.textContent = ":where(.blow-canvas){position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1}"; document.head.insertBefore(st, document.head.firstChild); }
  st.dataset.uses = +st.dataset.uses + 1;
  const hadPos = root.style.position; if (getComputedStyle(root).position === "static") root.style.position = "relative";
  canvas.className = "blow-canvas"; canvas.setAttribute("aria-hidden", "true"); root.appendChild(canvas);
  const fills = els.map((e) => e.style.webkitTextFillColor); els.forEach((e) => { e.style.webkitTextFillColor = "transparent"; });

  // ---------- shadery ----------
  const NOISE = `
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y) * 2. - 1.; }
    float fbm(vec2 p, int n){ float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
  float field(vec2 q, float x, float seed){ return .7 * x + .3 * clamp(.5 + fbm(q * 5. + seed * 17., 3) * 1.15, 0., 1.); }  // pole rozpadu: x 0..1 w wierszu, q w wysokościach pisma
  `;
  const COMMON = `uniform vec2 uRes; uniform float uK, uShift, uGrow;
  vec4 place(vec2 p){ p = (p - vec2(uRes.x * .5, uRes.y * .42)) * uGrow + vec2(uRes.x * .5, uRes.y * .42); p.x -= uShift; return vec4(p / uRes * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
  const TV = `#version 300 es
  precision highp float; uniform vec4 uBox; ${COMMON} out vec2 vUv, vP;
  void main(){ vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1); vP = uBox.xy + vUv * uBox.zw; gl_Position = place(vP); }`;
  const TF = `#version 300 es
  precision highp float; in vec2 vUv, vP; out vec4 o; uniform sampler2D uTex; uniform vec4 uLine; uniform float uFront; uniform vec3 uInk, uE0, uE1;${NOISE}
  void main(){ float a = texture(uTex, vUv).a; if (a < .004) discard;
    vec2 q = vec2(vP.x - uLine.x, vP.y - uLine.y) / uLine.w; float x = clamp((vP.x - uLine.x) / uLine.z, 0., 1.);
    float d = field(q, x, uLine.y) - uFront; a *= uFront <= 0. ? 1. : smoothstep(-.004, .004, d);
    vec3 c = mix(mix(uE1, uInk, .2), uInk, smoothstep(.03, .18, d)); c = mix(uE0, c, smoothstep(.02, .035, d)); if (uFront <= 0.) c = uInk;
    o = vec4(c * a, a); }`;
  const PV = `#version 300 es
  precision highp float; in vec4 aHome, aRnd; ${COMMON} uniform vec4 uLine; uniform float uFront; uniform vec2 uWind; out float vA; out float vT;${NOISE}
  void main(){ vec2 q = vec2(aHome.x - uLine.x, aHome.y - uLine.y) / uLine.w; float x = clamp((aHome.x - uLine.x) / uLine.z, 0., 1.);
    float D = field(q, x, uLine.y), a = clamp((uFront - D) / (.55 * mix(.7, 1.3, aRnd.x)), 0., 1.);
    float k = 6.2832 * (1.3 * a + aRnd.y), r = .55 * a * mix(.3, 1.2, aRnd.z);
    vec2 m = vec2(uWind.x * pow(a, 1.4) * mix(.6, 1.4, aRnd.w) + (cos(k) - cos(6.2832 * aRnd.y)) * r, -(uWind.y * a * mix(.25, 1.2, aRnd.z) + (sin(k) - sin(6.2832 * aRnd.y)) * r));
    gl_Position = place(aHome.xy + m * uLine.w);
    float big = step(.5, fract(aRnd.w * 7.3)); float s = mix(.012, .040, aRnd.z * aRnd.x) * mix(1., mix(1., 2.4, a), big);
    vA = (a <= 0. || a >= 1.) ? 0. : smoothstep(0., .02, a) * smoothstep(1., .7, a) * mix(1., .55, big * a); vT = aRnd.y;
    gl_PointSize = vA > 0. ? max(1.5, s * uLine.w * uK * uGrow) : 0.; if (vA <= 0.) gl_Position = vec4(9., 9., 9., 1.); }`;
  const PF = `#version 300 es
  precision highp float; in float vA; in float vT; out vec4 o; uniform vec3 uE0, uE1;
  void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., .45, d) * vA; o = vec4(mix(uE0, uE1, step(.45, vT) * .75) * a, a); }`;
  const DV = `#version 300 es
  precision highp float; in vec4 aHome; in vec4 aRnd; ${COMMON} out float vA; out float vT;
  void main(){ gl_Position = place(aHome.xy); vA = aHome.w; vT = aRnd.x; gl_PointSize = max(1.5, aHome.z * uK); }`;

  let P, ink = {}, lines = [], homes = [], W = 1, H = 1, k = 1, dustBuf = null, box = null;
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const rgb = (c) => { const m = c.match(/[\d.]+/g); return m ? m.slice(0, 3).map((x) => x / 255) : [1, 1, 1]; };
  function initGL() {
    const comp = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, v)); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, "aHome"); gl.bindAttribLocation(p, 1, "aRnd"); gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
    P = { text: prog(TV, TF), dust: prog(PV, PF), mote: prog(DV, PF) }; dustBuf = gl.createBuffer();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  // Zbiera wiersze napisu tak, jak ułożyła je przeglądarka: położenie słów, krój i kolor z CSS elementów.
  function collectLines(els, box) {
    const pen = document.createElement("canvas").getContext("2d"), lines = [], range = document.createRange();
    els.forEach((el, ei) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let cur = null;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const cs = getComputedStyle(node.parentElement), font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, ls = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing, size = parseFloat(cs.fontSize);
        pen.font = font; if ("letterSpacing" in pen) pen.letterSpacing = ls;
        const re = /\S+/g;
        for (let m = re.exec(node.data); m; m = re.exec(node.data)) {
          range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length); const r = range.getClientRects()[0]; if (!r || !r.width) continue;
          const word = cs.textTransform === "uppercase" ? m[0].toUpperCase() : cs.textTransform === "lowercase" ? m[0].toLowerCase() : m[0];
          const mt = pen.measureText(word), asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent, base = r.top - box.top + (r.height - asc - desc) / 2 + asc, x = r.left - box.left;
          if (!cur || Math.abs(cur.base - base) > size * 0.45) { cur = { el, ei, words: [], base, left: x, right: x, asc: 0, desc: 0, size: 0, color: cs.color }; lines.push(cur); }
          cur.words.push({ word, x, font, ls, color: cs.color }); cur.left = Math.min(cur.left, x); cur.right = Math.max(cur.right, r.right - box.left); cur.asc = Math.max(cur.asc, asc); cur.desc = Math.max(cur.desc, desc); cur.size = Math.max(cur.size, size);
        }
      }
    });
    return lines;
  }
  // Rysuje jeden wiersz na osobnym płótnie w skali k, z marginesem pad (w pikselach strony).
  function paintLine(line, k, pad) {
    const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
    line.x = line.left - pad; line.y = line.base - line.asc - pad; line.w = line.right - line.left + pad * 2; line.h = line.asc + line.desc + pad * 2;
    c.width = Math.ceil(line.w * k); c.height = Math.ceil(line.h * k); g.setTransform(k, 0, 0, k, -line.x * k, -line.y * k); g.textBaseline = "alphabetic";
    for (const q of line.words) { g.font = q.font; if ("letterSpacing" in g) g.letterSpacing = q.ls; g.fillStyle = "#fff"; g.fillText(q.word, q.x, line.base); }
    return c;
  }

  function build() { // wiersze do obrazów i drobiny rozsypane po powierzchni liter
    if (gl.isContextLost()) return;
    box = root.getBoundingClientRect(); if (box.width < 2 || box.height < 2) return;
    k = Math.min(devicePixelRatio || 1, 2); W = box.width; H = box.height; canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
    lines.forEach((l) => { gl.deleteTexture(l.tex); gl.deleteBuffer(l.buf); });
    lines = collectLines(els, box); homes = [];
    for (const l of lines) {
      const c = paintLine(l, k, Math.ceil(l.size * 0.12)), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; l.ink = rgb(l.color);
      l.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      const solid = []; for (let i = 3; i < d.length; i += 4) if (d[i] > 140) solid.push((i - 3) >> 2);
      const area = solid.length / (l.size * k * l.size * k), n = Math.min(o.maxPerLine, Math.round(area * o.density)), v = new Float32Array(n * 8);
      for (let i = 0; i < n; i++) { const s = solid[(Math.random() * solid.length) | 0], x = l.x + ((s % c.width) + Math.random()) / k, y = l.y + (Math.floor(s / c.width) + Math.random()) / k;
        v.set([x, y, 0, 0, Math.random(), Math.random(), Math.random(), Math.random()], i * 8); if (i % 4 === 0) homes.push([x, y, l.size]); }
      l.count = n; l.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, l.buf); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    }
    wake();
  }

  // ---------- pyłki pod kursorem ----------
  const motes = []; let mouse = null, prev = null, debt = 0; const data = new Float32Array(400 * 8);
  function shed(dt) {
    for (let i = motes.length - 1; i >= 0; i--) { const m = motes[i]; m.t += dt; if (m.t > m.life) motes.splice(i, 1); }
    if (!o.dust || !mouse || cur > 0.02 || !homes.length) { prev = mouse; return; }
    const near = []; const size = lines[0].size;
    for (let i = 0; i < 260; i++) { const h = homes[(Math.random() * homes.length) | 0], d = Math.hypot(h[0] - mouse[0], h[1] - mouse[1]); if (d < size * 0.5) near.push(h); }
    const way = prev ? Math.hypot(mouse[0] - prev[0], mouse[1] - prev[1]) / size : 0; prev = mouse;
    if (!near.length) { debt = 0; return; }
    debt += dt * 2.5 + way * 11;
    while (debt >= 1 && motes.length < 400) { debt--; const h = near[(Math.random() * near.length) | 0], r = Math.random; motes.push({ x: h[0], y: h[1], s: size, t: 0, life: 2 * (0.7 + 0.6 * r()), a: r(), b: r(), c: r() }); }
  }

  // ---------- pętla ----------
  const clamp = (x) => Math.max(0, Math.min(1, x));
  let target = 0, cur = 0, told = -1, raf = 0, last = 0, visible = true, dead = false;
  function common(p) { gl.useProgram(p.p); gl.uniform2f(p.u.uRes, W, H); gl.uniform1f(p.u.uK, k); gl.uniform1f(p.u.uShift, (1 - Math.pow(1 - cur, 3)) * o.travel * W); gl.uniform1f(p.u.uGrow, 1 + o.grow * cur); return p.u; }
  const attrs = (buf) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); } };
  function draw() {
    if (gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const E0 = hex(o.edge[0]), E1 = hex(o.edge[1]);
    const front = (l) => Math.max(0, cur * 2.015 - (Math.max(0, l.left - lines[0].left) / W) * 0.3), geo = (u, l) => gl.uniform4f(u.uLine, l.left, l.base, Math.max(1, l.right - l.left), l.size);
    gl.disableVertexAttribArray(0); gl.disableVertexAttribArray(1); let u = common(P.text); gl.uniform3fv(u.uE0, E0); gl.uniform3fv(u.uE1, E1); gl.uniform1i(u.uTex, 0);
    for (const l of lines) { const f = front(l); if (f > 1.02) continue; gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.uniform4f(u.uBox, l.x, l.y, l.w, l.h); geo(u, l); gl.uniform1f(u.uFront, f); gl.uniform3fv(u.uInk, l.ink); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (cur > 0) { u = common(P.dust); gl.uniform3fv(u.uE0, E0); gl.uniform3fv(u.uE1, E1); gl.uniform2fv(u.uWind, o.wind);
      for (const l of lines) { const f = front(l); if (f <= 0 || !l.count) continue; attrs(l.buf); geo(u, l); gl.uniform1f(u.uFront, f); gl.drawArrays(gl.POINTS, 0, l.count); } }
    if (motes.length) { motes.forEach((m, i) => { const a = m.t / m.life, q = 6.28 * (1.1 * a + m.a), r = 0.16 * a * m.s;
        data.set([m.x + (Math.pow(a, 1.3) * (0.6 + 0.8 * m.b)) * m.s + Math.cos(q) * r, m.y - a * 0.55 * (0.5 + m.c) * m.s + Math.sin(q) * r, (0.022 + 0.035 * m.b) * m.s, Math.min(1, a * 12) * Math.min(1, (1 - a) / 0.35), m.c, 0, 0, 0], i * 8); });
      u = common(P.mote); gl.uniform3fv(u.uE0, E0); gl.uniform3fv(u.uE1, E1); attrs(dustBuf); gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, motes.length * 8), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, motes.length); }
    if (o.onProgress && told !== cur) { told = cur; o.onProgress(cur); }
  }
  function frame(now) {
    raf = 0; if (dead) return; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    cur += (target - cur) * (1 - Math.exp(-o.follow * dt)); if (Math.abs(target - cur) < 2e-5) cur = target;
    shed(dt); draw();
    if (visible && !document.hidden && (cur !== target || motes.length || (mouse && cur < 0.02))) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && !dead && visible) raf = requestAnimationFrame(frame); }
  function readScroll() { if (!o.track) return; const r = o.track.getBoundingClientRect(), way = r.height - innerHeight * (1 + o.hold); target = clamp(-r.top / Math.max(1, way)); wake(); }

  // ---------- zdarzenia ----------
  const onMove = (e) => { const r = root.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top]; wake(); }, onLeave = () => { mouse = prev = null; };
  let timer = 0; const later = () => { clearTimeout(timer); timer = setTimeout(() => { if (!dead) build(); }, 100); };
  const onVis = () => { last = 0; wake(); }, onLost = (e) => e.preventDefault(), onBack = () => { lines = []; initGL(); build(); };
  root.addEventListener("pointermove", onMove, { passive: true }); root.addEventListener("pointerleave", onLeave); addEventListener("scroll", readScroll, { passive: true }); document.addEventListener("visibilitychange", onVis);
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  let first = true; const ro = new ResizeObserver(() => { if (first) first = false; else later(); }); ro.observe(root);
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; if (visible) { readScroll(); wake(); } }); io.observe(root);
  initGL(); readScroll(); cur = target; build(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) build(); });

  return {
    setProgress(p, now) { target = clamp(p); if (now) cur = target; wake(); },
    redraw: build, // po zmianie treści albo stylu napisu
    destroy() {
      dead = true; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect(); root.removeEventListener("pointermove", onMove); root.removeEventListener("pointerleave", onLeave); removeEventListener("scroll", readScroll); document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); root.style.position = hadPos; els.forEach((e, i) => { e.style.webkitTextFillColor = fills[i]; });
      st.dataset.uses = +st.dataset.uses - 1; if (+st.dataset.uses <= 0) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { blownText };
