/**
 * Loader z pierścieniem pasków
 * Ekran ładowania: licznik procentów w kreskowanym kółku, a wokół wyrastają łuki z falujących pasków, które na końcu obracają się i gasną.
 *
 * Użycie:
 *   <div id="ladowanie" style="position:fixed;inset:0;background:#141414;color:#fff"></div>
 *   <script src="loader-pierscien-paskow.js"></script>
 *   <script>
 *     const l = ringLoader(document.getElementById("ladowanie"));
 *     l.setProgress(0.5); // albo { auto: true } w opcjach
 *   </script>
 *
 * Mechanizm: jeden shader rysuje pionowe paski (20 na szerokość) i wygina je falą liczoną od środka,
 * więc w pierścieniu między 0,08 a 0,4 promienia układają się w łuki. Postęp przesuwa fazę fali
 * i barwę, a na koniec obraz obraca się, powiększa i wygasza. Licznik jest zwykłym tekstem HTML.
 * Przy „ogranicz ruch” zostaje sam licznik i kółko, bez fali.
 *
 * Zależności: brak. Jeden plik.
 */
function ringLoader(el, options) {
  const o = Object.assign(
    {
      bars: 20, // liczba pasków na szerokość pierścienia
      color: "#80ccff", // barwa bazowa pasków (oryginał: RGB 0,5 0,8 1,0)
      hueShift: 0.12, // rozrzut odcienia między paskami
      size: 1, // wielkość pierścienia względem krótszego boku elementu
      auto: false, // sam symuluje ładowanie przez `duration` ms
      duration: 2500, // czas symulowanego ładowania
      exit: 900, // czas obrotu i wygaszenia na końcu w ms
      format: (p) => "/" + String(Math.round(p * 100)).padStart(2, "0"), // tekst licznika
      doneText: ">>>", // tekst po załadowaniu
      onDone: null, // wywołane po wygaszeniu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const ID = "atload";
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById(`${ID}-style`);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = `${ID}-style`;
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.${ID}-c){position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
:where(.${ID}-n){position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:500 clamp(10px,1.4vmin,15px)/1 ui-monospace,"JetBrains Mono","Space Mono",monospace;letter-spacing:.06em;pointer-events:none}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);
  const canvas = document.createElement("canvas");
  canvas.className = ID + "-c";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;transition:none"; // reguła canvas{height:auto} strony nie zmieni rozmiaru płótna
  const label = document.createElement("atload-label"); // własny znacznik: reguły span{…} strony go nie dotyczą
  label.className = ID + "-n";
  label.setAttribute("role", "status");
  el.append(canvas, label);
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true });

  const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `precision highp float;
  varying vec2 vUv;
  uniform vec2 uSize; uniform float uTime, uProgress, uVisible, uBars, uHueShift, uScale, uCalm;
  uniform vec3 uColor;
  vec3 rgb2hsv(vec3 c){ vec4 K = vec4(0., -1. / 3., 2. / 3., -1.); vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
    vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r)); float d = q.x - min(q.w, q.y); float e = 1e-10;
    return vec3(abs(q.z + (q.w - q.x) / (6. * d + e)), d / (q.x + e), q.x); }
  vec3 hsv2rgb(vec3 c){ vec3 p = abs(fract(c.xxx + vec3(1., 2. / 3., 1. / 3.)) * 6. - 3.); return c.z * mix(vec3(1.), clamp(p - 1., 0., 1.), c.y); }
  vec2 rot(vec2 v, float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c) * v; }
  void main(){
    float t = uTime * .1 + uProgress * 4. + 1.6;
    float m = min(uSize.x, uSize.y) * 1.15 * uScale;
    vec2 p = (vUv - .5) * uSize / m;                       // środek = 0, pierścień do 0,4
    p /= 1. + (1. - uVisible) * .2;                         // na końcu lekkie powiększenie
    vec2 p0 = p;
    p = rot(p, uVisible * 3. - 3.);                         // obrót o 3 rad przy gaśnięciu
    float r = length(p);
    // paski: pionowe kreski, skalowane falą biegnącą od środka, więc wyginają się w łuki
    float wave = 1. + sin(t * .5 - r * 30.) * mix(.1, .4, smoothstep(.3, .1, r)) * uCalm;
    vec2 b = p / wave;
    float bars = fract((b.x + .5) * uBars);
    bars *= .5 + sin(t + bars * 10. - r * 30. + t) * .5 * uCalm + (1. - uCalm) * .5;
    vec3 h = rgb2hsv(uColor);
    h.x += (.5 - bars) * uHueShift + sin(t - bars * 2.) * .05 - r * .08 + .09;
    h.y *= .9;
    vec3 rb = hsv2rgb(h) * step(.85, bars) * smoothstep(.5, .3, r);
    rb = mix(rb, vec3(1.), step(.965, bars) * .7 * smoothstep(.5, .3, r)); // jasny rdzeń paska
    float ring = step(.02 * uProgress, r) * step(.08, r) * (1. - step(.4, r));
    vec3 col = rb * ring * .9 * uCalm;
    col += step(.2, bars) * .05 * smoothstep(.5, 0., r) * ring * hsv2rgb(h) * uCalm;
    // obwódka kółka
    vec3 g = hsv2rgb(vec3(fract(h.x + .1), .55, 1.));
    col += g * smoothstep(.0035, 0., abs(r - .08)) * (.55 + sin(t * 4.) * .3);
    col *= smoothstep(0., .4, uProgress);
    // kreskowane wnętrze, które wypełnia się od góry
    float hatch = step(.62, fract((p0.x - p0.y) * 95.));
    float fillTo = .072 - uProgress * .144;
    col += vec3(.55, .7, .75) * hatch * step(r, .072) * step(fillTo, p0.y) * .45 * smoothstep(0., .05, uProgress);
    col *= uVisible;
    col *= smoothstep(.62, .2, r);                          // winieta
    gl_FragColor = vec4(col, max(col.r, max(col.g, col.b)));
  }`;
  let U = null, dead = false;
  if (gl) {
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
    U = {};
    ["uSize", "uTime", "uProgress", "uVisible", "uBars", "uHueShift", "uScale", "uCalm", "uColor"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }

  let W = 1, H = 1, dpr = 1;
  function resize() {
    const r = el.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wake();
  }
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  // ---------- stan ----------
  let target = 0, shown = 0, visibleK = 1, exiting = 0, finished = false, autoStart = 0, clock = 0;
  function draw() {
    label.textContent = finished ? o.doneText : o.format(shown);
    if (!gl) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uSize, W, H);
    gl.uniform1f(U.uTime, clock);
    gl.uniform1f(U.uProgress, shown);
    gl.uniform1f(U.uVisible, visibleK);
    gl.uniform1f(U.uBars, o.bars);
    gl.uniform1f(U.uHueShift, o.hueShift);
    gl.uniform1f(U.uScale, o.size);
    gl.uniform1f(U.uCalm, reduce ? 0 : 1);
    gl.uniform3fv(U.uColor, hex(o.color));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    clock += dt;
    if (o.auto && !exiting && !finished) {
      if (!autoStart) autoStart = now;
      // nierówne tempo jak przy prawdziwym ładowaniu
      const k = Math.min(1, (now - autoStart) / o.duration);
      target = Math.min(1, k + Math.sin(k * 9) * 0.04 * (1 - k));
    }
    shown += (target - shown) * (reduce ? 1 : 1 - Math.pow(0.88, dt * 60));
    if (Math.abs(target - shown) < 0.002) shown = target;
    if (shown >= 1 && !exiting && !finished) exiting = now;
    if (exiting) {
      const k = Math.min(1, (now - exiting) / (reduce ? 1 : o.exit));
      visibleK = 1 - k * k;
      if (k >= 1) { exiting = 0; finished = true; visibleK = 0; if (o.onDone) o.onDone(); }
    }
    draw();
    const busy = !finished || exiting;
    if (visible && busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  resize();

  return {
    setProgress(p) { target = Math.max(target, Math.min(1, Math.max(0, p))); wake(); }, // postęp 0..1
    restart() { target = shown = 0; visibleK = 1; exiting = 0; finished = false; autoStart = 0; wake(); },
    set(next) { Object.assign(o, next); wake(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      if (dead) return;
      dead = true;
      canvas.remove(); label.remove();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { ringLoader };
