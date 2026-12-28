/**
 * Rozmazany tytuł
 * Wielki napis zachowuje się jak mokra farba: każde przejechanie kursorem lekko rozciera brzegi liter i zostawia ziarnisty ślad.
 *
 * Użycie:
 *   <h2 id="tytul" style="font:italic 160px Georgia,serif;color:#fff;background:#090b0b;padding:90px;margin:0">Dobranoc</h2>
 *   <script src="rozmazany-tytul.js"></script>
 *   <script>smearTitle(document.getElementById("tytul"));</script>
 *
 * Napis zostaje w HTML (czytniki ekranu, SEO i zaznaczanie działają), tylko jego litery są przezroczyste, a na wierzchu leży
 * płótno WebGL2 z tym samym tekstem. Krój, rozmiar i kolor bierze z CSS. Płótno wystaje poza napis (opcje bleedX i bleedY),
 * więc wokół potrzebne jest wolne miejsce, a rodzic nie może mieć overflow: hidden tuż przy literach. Płótno nie łapie kliknięć.
 *
 * Efekt jest celowo delikatny: brzegi robią się miękkie i ziarniste, bez płynięcia. Najlepiej widać go na grubym lub dużym kroju
 * (powyżej 80 px) w dużym kontraście z tłem. Mocniej: strength: 0.05. Tak jak na stronie, z której pochodzi pomysł: strength: 0.02.
 *
 * Mechanizm: napis jest trzymany w obrazie, który przy każdym ruchu pobiera kolor przesunięty w stronę kursora, ale tylko w miękkim kole
 * wokół niego. Szum papieru sprawia, że ślad jest nierówny. Nic nie wraca samo: rozmazania się nakładają, a część czystego napisu (keep)
 * zostaje zawsze pod spodem. Pełne wyczyszczenie to clear(). Zmiana rozmiaru okna albo treści drukuje napis od nowa, bez śladów.
 *
 * Bez WebGL2 albo przy „ogranicz ruch” zostaje zwykły napis (funkcja zwraca wtedy null). Na telefonie działa przesuwanie palcem w poziomie.
 *
 * Zależności: brak. Jeden plik.
 */
function smearTitle(el, options) {
  const o = Object.assign(
    {
      strength: 0.03, // przesunięcie farby na jeden ruch, w wysokościach pisma
      radius: 0.25, // promień palca, w wysokościach pisma
      steps: 4, // najwięcej kroków na klatkę (gładkość przy szybkim ruchu)
      grain: 25, // wielkość ziarna papieru w px
      keep: 0.3, // ile czystego napisu zostaje zawsze (0 do 1)
      fade: 0.4, // największe zanikanie rozmazania poza literami na jedną klatkę
      fullStroke: 100, // po ilu px drogi zanikanie jest pełne
      bleedX: 0.5, // margines płótna na boki, w wysokościach napisu
      bleedY: 0.6, // margines płótna w górę i w dół
      clearTime: 0.9, // czas czyszczenia w sekundach
      maxDpr: 2, // górna granica gęstości obrazu
    },
    options || {}
  );
  if (!el) { console.warn("smearTitle: nie ma elementu z napisem."); return null; }
  if (!el.textContent.trim()) console.warn("smearTitle: element jest pusty, nie ma czego rozmazywać.");
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = !reduce && canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;

  // ---------- płótno nad napisem ----------
  const old = { position: el.style.position, fill: el.style.webkitTextFillColor };
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  Object.assign(canvas.style, { position: "absolute", pointerEvents: "none", maxWidth: "none" });
  canvas.setAttribute("aria-hidden", "true"); el.appendChild(canvas);

  // ---------- shadery ----------
  const VERT = `#version 300 es
  in vec2 p; out vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  // Jeden krok palca: farba przesunięta wzdłuż ruchu, zanikanie poza literami, pod spodem czysty napis
  const STEP = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uPaint, uWord; uniform vec2 uDir, uAt, uSize; uniform float uRadius, uPush, uGrain, uKeep, uFade, uLost, uClear;
  float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
  void main(){
    vec2 asp = vec2(uSize.x / uSize.y, 1.), q = vUv * asp; float d = length(q - uAt * asp), hand = smoothstep(uRadius, 0., d), speck = h1(floor(gl_FragCoord.xy) + 3.);
    vec2 g = q * uSize.y / uGrain; float paper = 0., a = .5; for (int i = 0; i < 4; i++) { float n = vn(g); paper += n * n * a; g = mat2(.8776, .4794, -.4794, .8776) * g * 2. + 100.; a *= .5; }
    vec4 word = texture(uWord, vUv), was = texture(uPaint, vUv), moved = texture(uPaint, vUv - uDir / asp * hand * uPush * (speck + .5) * paper);
    vec4 c = mix(was, moved, clamp(moved.a, 0., 1.)); // farba tylko się rozciąga, puste miejsce jej nie zdejmuje
    c = max(c, was * word.a * .9965); // środek liter ściera się znacznie wolniej niż brzegi
    float lost = clamp(smoothstep(uRadius, uRadius * .75, d), 0., 1.) * (1. - word.a) * min(uLost * (speck + 1.), uFade);
    o = mix(max(c * (1. - min(lost, 1.)), word * uKeep), word, uClear);
  }`;
  const SHOW = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uPaint; void main(){ vec2 e = min(vUv, 1. - vUv); o = texture(uPaint, vUv) * smoothstep(0., .08, e.x) * smoothstep(0., .1, e.y); }`;
  const program = (fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("smearTitle: " + gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };

  let step, show, word, paint, rel = 1, W = 1, H = 1, left = 0, top = 0;
  const blank = (w, h, src) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (src) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const target = (w, h) => { const tex = blank(w, h), fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); return { tex, fbo }; };
  function setup() {
    step = program(STEP); show = program(SHOW); word = null; paint = null;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }

  // ---------- napis przepisany z HTML na płótno, słowo po słowie ----------
  const pen = document.createElement("canvas").getContext("2d");
  function print() {
    if (gl.isContextLost()) return;
    const box = el.getBoundingClientRect(), words = [], range = document.createRange(), walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) for (const m of node.data.matchAll(/\S+/g)) { range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length); const r = range.getClientRects()[0]; if (r) words.push({ t: m[0], r, cs: getComputedStyle(node.parentElement) }); }
    if (!words.length || box.width < 2) return;
    const x0 = Math.min(...words.map((w) => w.r.left)), x1 = Math.max(...words.map((w) => w.r.right)), y0 = Math.min(...words.map((w) => w.r.top)), y1 = Math.max(...words.map((w) => w.r.bottom)), size = parseFloat(words[0].cs.fontSize);
    const px = o.bleedX * size, py = o.bleedY * size * 0.6, dpr = Math.min(window.devicePixelRatio || 1, o.maxDpr, 4096 / (x1 - x0 + 2 * px)); left = x0 - box.left - px; top = y0 - box.top - py; W = x1 - x0 + 2 * px; H = y1 - y0 + 2 * py; rel = size / H;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); Object.assign(canvas.style, { width: W + "px", height: H + "px", left: left - el.clientLeft + "px", top: top - el.clientTop + "px" });
    el.style.webkitTextFillColor = old.fill; pen.canvas.width = canvas.width; pen.canvas.height = canvas.height; pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.textBaseline = "alphabetic";
    for (const { t, r, cs } of words) {
      pen.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; if ("letterSpacing" in pen) pen.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing; pen.fillStyle = cs.color;
      const s = cs.textTransform === "uppercase" ? t.toUpperCase() : cs.textTransform === "lowercase" ? t.toLowerCase() : t, m = pen.measureText(s), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent; pen.fillText(s, r.left - box.left - left, r.top - box.top - top + (r.height - up - down) / 2 + up);
    }
    if (word) { gl.deleteTexture(word); paint.forEach((q) => { gl.deleteTexture(q.tex); gl.deleteFramebuffer(q.fbo); }); }
    word = blank(0, 0, pen.canvas); paint = [target(canvas.width, canvas.height), target(canvas.width, canvas.height)]; brush([0, 0], [-9, -9], 0, 0, 1); draw(); el.style.webkitTextFillColor = "transparent";
  }
  function brush(dir, at, push, lost, clear) {
    gl.useProgram(step.p); const u = step.u; gl.bindFramebuffer(gl.FRAMEBUFFER, paint[1].fbo); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, paint[0].tex); gl.uniform1i(u.uPaint, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, word); gl.uniform1i(u.uWord, 1);
    gl.uniform2f(u.uDir, dir[0], dir[1]); gl.uniform2f(u.uAt, at[0], at[1]); gl.uniform2f(u.uSize, W, H); gl.uniform1f(u.uRadius, o.radius * rel); gl.uniform1f(u.uPush, push * rel); gl.uniform1f(u.uGrain, o.grain); gl.uniform1f(u.uKeep, o.keep); gl.uniform1f(u.uFade, o.fade); gl.uniform1f(u.uLost, lost); gl.uniform1f(u.uClear, clear);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); paint.reverse();
  }
  function draw() { gl.useProgram(show.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, paint[0].tex); gl.uniform1i(show.u.uPaint, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

  // ---------- kursor i pętla: liczy się tylko wtedy, gdy coś się rusza ----------
  let raf = 0, seen = true, mouse = null, prev = null, clearing = 0, last = 0, dead = false;
  function frame(now) {
    raf = 0; if (dead || !paint || gl.isContextLost()) return; const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
    if (mouse && prev) {
      const dx = mouse[0] - prev[0], dy = mouse[1] - prev[1], way = Math.hypot(dx, dy);
      if (way > 0.2) { const n = Math.max(1, Math.min(o.steps, Math.ceil(way / (o.radius * rel * H * 0.5)))); for (let i = 1; i <= n; i++) brush([dx / way, -dy / way], [(prev[0] + (dx * i) / n) / W, 1 - (prev[1] + (dy * i) / n) / H], (o.strength / n) * Math.min(1, 0.25 + way / 24), way / n / o.fullStroke, 0); }
      prev = mouse; mouse = null;
    }
    if (clearing > 0) { clearing -= dt; brush([0, 0], [-9, -9], 0, 0, clearing <= 0 ? 1 : 1 - Math.exp((-dt * 5) / o.clearTime)); }
    draw(); if (clearing > 0 || mouse) wake(); else last = 0;
  }
  function wake() { if (!raf && seen && !dead) raf = requestAnimationFrame(frame); }
  const onMove = (e) => { const r = canvas.getBoundingClientRect(), p = [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height], R = o.radius * rel * H; if (p[0] < -R || p[1] < -R || p[0] > W + R || p[1] > H + R) { prev = mouse = null; return; } if (!prev) prev = p; mouse = p; wake(); };
  window.addEventListener("pointermove", onMove, { passive: true });
  let width = 0; const ro = new ResizeObserver(() => { const r = el.getBoundingClientRect(), key = r.width + r.height * 7919; if (key !== width) { width = key; print(); } }); ro.observe(el);
  const io = new IntersectionObserver((en) => { seen = en[en.length - 1].isIntersecting; if (seen) wake(); }); io.observe(el);
  const mo = new MutationObserver((list) => { if (list.some((m) => m.target !== canvas && ![...m.addedNodes, ...m.removedNodes].includes(canvas))) { if (!canvas.isConnected) el.appendChild(canvas); print(); } }); mo.observe(el, { childList: true, characterData: true, subtree: true });
  const onLost = (e) => { e.preventDefault(); el.style.webkitTextFillColor = old.fill; }, onBack = () => { setup(); print(); }; canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  setup(); print(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) print(); });

  return {
    clear() { clearing = o.clearTime; wake(); }, // zetrzyj wszystkie ślady
    redraw: print, // po zmianie CSS napisu
    set(next) { Object.assign(o, next); }, // np. { strength: 0.05 }
    destroy() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect(); window.removeEventListener("pointermove", onMove); canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); el.style.position = old.position; el.style.webkitTextFillColor = old.fill;
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { smearTitle };
