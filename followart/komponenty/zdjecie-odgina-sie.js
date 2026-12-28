/**
 * Zdjęcie odgina się
 * Obraz wjeżdża zwinięty w wąski pasek, przy przewijaniu rozkłada się wiersz po wierszu na płasko, a gdy stoi,
 * miejsce pod kursorem albo palcem wybrzusza się w stronę widza. Dalsze przewijanie odchyla go z powrotem w głąb.
 *
 * Użycie:
 *   <section id="okladka" style="height:300vh">
 *     <div style="position:sticky;top:0;height:100vh;display:grid;place-items:center">
 *       <div id="zdjecie" style="width:32vw"><img src="data:image/jpeg;base64,…" alt="Okładka raportu" style="display:block;width:100%"></div>
 *     </div>
 *   </section>
 *   <script src="zdjecie-odgina-sie.js"></script>
 *   <script>
 *     foldImage(document.getElementById("zdjecie"), { track: document.getElementById("okladka"), bulge: 0.4, shade: 0.5 });
 *   </script>
 *
 * Mechanizm: obraz to gęsta siatka w scenie WebGL. Każdy wiersz obraca się wokół poziomej osi o kąt (1 − postęp) · 180°,
 * a niższe wiersze wyprzedzają wyższe o ćwierć postępu, stąd zagięcie zamiast sztywnego obrotu. Postęp idzie krzywą
 * easeInOutSine od −0,25 do 1, zwinięty obraz leży cztery jednostki w głębi i przyjeżdża do przodu. Całe płótno jest
 * dodatkowo obrócone w CSS (35° i 20° na początku) i prostuje się z lekkim opóźnieniem. Kursor podnosi punkty leżące
 * blisko niego: siła maleje do zera na promieniu `bulgeRadius` (1 = połowa płótna).
 *
 * Wymagania i ograniczenia:
 * - Pierwszy argument to pole obrazu: element, który ma szerokość i wysokość gotowego zdjęcia. Obraz jest wzięty z pierwszego
 *   <img> albo <canvas> w środku (zostaje w HTML dla czytników i jako układ zapasowy, na czas działania ma `opacity: 0`)
 *   albo z opcji `image` (<img>, <canvas>, ImageBitmap, data URI). Obraz jest rozciągany do pola, więc zachowaj proporcje.
 * - Obraz z innej domeny bez CORS (albo plik z dysku przy file://) nie wejdzie do WebGL: komponent pisze ostrzeżenie i zostawia
 *   zwykłe zdjęcie. Podaj data URI albo plik z tej samej domeny.
 * - Płótno jest większe od pola (`pad`, domyślnie o 40% z każdej strony), bo obraz przy odginaniu i wybrzuszaniu wychodzi poza nie.
 *   Rodzic z `overflow: hidden` go utnie. Płótno nie łapie kliknięć.
 * - `track`: sekcja, której przewinięcie daje postęp (domyślnie samo pole). Obraz rozkłada się, gdy góra sekcji jedzie od 75%
 *   wysokości okna do jego góry, stoi przez `hold` wysokości okna, a potem przez `exit` wysokości odchyla się w głąb.
 *   Sekcja 300vh z przypiętym środkiem mieści oba. W sekcji niższej postój skraca się pierwszy. Gdy przewija się element,
 *   a nie okno, podaj go w `scroller`.
 * - `setProgress(p)` zamiast przewijania: 0 zwinięty, 0,5 prosty, 1 odchylony.
 * - `caption`: element z podpisem na zdjęciu, który ma się poruszać razem z nim. Ma leżeć na całym polu (position: absolute;
 *   inset: 0). Pojawia się dopiero, gdy obraz jest prawie rozłożony, a przy odchodzeniu spłaszcza się i podnosi.
 * - Oryginał: `bulge` 0.2 i `shade` 0. Na płaskiej grafice widać to słabo, dlatego przykład ma 0.4 i cieniowanie.
 * - Telefon: palec na zdjęciu wybrzusza je, po puszczeniu obraz się prostuje (pole dostaje `touch-action: pan-y`,
 *   przewijanie w pionie działa). W oryginale na telefonie wybrzuszenia nie ma; wyłączysz je przez `touch: false`.
 * - Przy „ogranicz ruch” obraz jest od razu płaski i stoi. Bez WebGL i na czas utraty kontekstu widać zwykłe zdjęcie.
 * - Jeden kontekst WebGL na zdjęcie, rysuje tylko, gdy coś się zmienia. Kółka myszy nie przechwytuje.
 *
 * Zależności: brak. Jeden plik.
 */
function foldImage(el, options) {
  const o = Object.assign(
    {
      image: null, // obraz, gdy nie ma go w HTML pola
      track: null, // element, którego przewinięcie daje postęp; domyślnie samo pole
      scroller: null, // przewijany element; domyślnie okno
      enter: 0.75, // od jakiej wysokości okna góra sekcji zaczyna rozkładać obraz
      hold: 1, // ile wysokości okna obraz stoi prosto
      exit: 1, // na ilu wysokościach okna odchyla się na końcu
      exitAmount: 0.5, // jak daleko się odchyla: 0.5 = pochylony, 1 = znowu zwinięty i poza polem
      bulge: 0.2, // wysokość wybrzuszenia pod kursorem w szerokościach obrazu
      bulgeRadius: 0.9, // promień wybrzuszenia (1 = połowa płótna o 35% większego od pola)
      mouseEase: 0.2, // wygładzanie kursora na klatkę 16 ms
      touch: true, // palec też wybrzusza obraz
      shade: 0, // światło na zagięciu i wybrzuszeniu: 0 = brak (jak w oryginale), 1 = mocne
      tilt: [-35, -20, 10], // obrót całego płótna w stopniach: na starcie (dwie osie) i na końcu
      tiltEase: 0.1, // wygładzanie tego obrotu na klatkę 16 ms
      caption: null, // element z podpisem na zdjęciu
      pad: 0.8, // o ile większe jest płótno od pola (0.8 = po 40% z każdej strony)
      segments: 48, // gęstość siatki
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const track = o.track || el, scroller = o.scroller || null, cap = o.caption;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // ---------- elementy ----------
  const keep = (n) => (n ? { n, text: n.getAttribute("style"), was: n.style.cssText } : null);
  const giveBack = (k, props) => { // cofnij tylko własne właściwości, potem oddaj atrybut znak w znak
    if (!k) return;
    const w = document.createElement("i"); w.style.cssText = k.was;
    props.forEach((p) => { k.n.style[p] = w.style[p]; });
    if (k.n.style.cssText === k.was) { if (k.text === null) k.n.removeAttribute("style"); else k.n.setAttribute("style", k.text); }
  };
  const inner = el.querySelector("img, canvas");
  const innerOpacity = inner ? inner.style.opacity : "";
  const kEl = keep(el), kInner = keep(inner), kCap = keep(cap);
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  if (o.touch && !reduce) el.style.touchAction = "pan-y";
  let source = o.image || inner, dead = false, flat = null;
  if (!source) console.warn("foldImage: brak obrazu. Włóż <img> do elementu albo podaj opcję image");
  if (typeof source === "string") { const src = source; source = new Image(); source.src = src; }

  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "absolute", maxWidth: "none", maxHeight: "none", margin: "0", display: "block", pointerEvents: "none", transition: "none" });
  canvas.setAttribute("aria-hidden", "true");
  const gl = source && canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
  const ready = () => source && (source.naturalWidth || (!(source instanceof HTMLImageElement) && source.width));

  // zwykły obraz: przed wczytaniem, bez WebGL i po utracie kontekstu
  function plain(on) {
    if (inner) { inner.style.transition = "none"; inner.style.opacity = on ? innerOpacity : "0"; }
    else if (on && ready()) {
      if (!flat) { flat = document.createElement("canvas"); flat.setAttribute("aria-hidden", "true"); Object.assign(flat.style, { position: "absolute", inset: "0", width: "100%", height: "100%", transition: "none" }); el.appendChild(flat); }
      flat.width = source.naturalWidth || source.width; flat.height = source.naturalHeight || source.height;
      flat.getContext("2d").drawImage(source, 0, 0);
    } else if (flat) { flat.remove(); flat = null; }
    canvas.style.visibility = on ? "hidden" : "";
    if (on && cap) { cap.style.transform = ""; cap.style.opacity = ""; }
  }

  // ---------- postęp z przewijania ----------
  let manual = null, goal = 0.5, usable = !!gl;
  function fromScroll() {
    const r = track.getBoundingClientRect(), vh = (scroller ? scroller.clientHeight : window.innerHeight) || 1;
    const top = (r.top - (scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0)) / vh;
    if (top > 0) return 0.5 * clamp(1 - top / o.enter, 0, 1);
    const hold = Math.min(o.hold, Math.max(0, r.height / vh - 1 - o.exit));
    return 0.5 + 0.5 * clamp((-top - hold) / o.exit, 0, 1);
  }
  const readGoal = () => { goal = manual !== null ? manual : reduce ? 0.5 : fromScroll(); };
  const onScroll = () => { if (manual === null && !reduce) { readGoal(); wake(); } };

  const api = {
    setProgress(p) { manual = p == null ? null : clamp(p, 0, 1); readGoal(); wake(); }, // 0 zwinięty, 0.5 prosty, 1 odchylony; null oddaje sterowanie przewijaniu
    getProgress: () => goal,
    setImage(next) { source = next; if (typeof next === "string") { source = new Image(); source.src = next; } load(); }, // podmienia obraz
    redraw: () => load(), // wczytaj obraz jeszcze raz, np. po zmianie płótna
    set(next) { Object.assign(o, next); readGoal(); layout(); }, // np. { bulge: 0.5 }
    destroy,
  };
  function load() {
    if (dead || !source) return;
    if (ready()) upload();
    else source.addEventListener("load", () => { if (!dead) upload(); }, { once: true });
  }

  // ---------- shadery ----------
  const VERT = `
  precision highp float;
  attribute vec2 aUv;
  uniform float uRatio, uStart, uEnd, uZoomY, uAspect, uView, uBulge, uRadius;
  uniform vec2 uMouse;
  varying vec2 vUv, vScreen; varying float vTurn;
  void main(){
    float k = uRatio / 1.1739;            // skala wysokości względem proporcji oryginału
    float y = (aUv.y - .5) * 1.1739;
    float late = uStart + (1. - y) * .25; // wyższy wiersz jest spóźniony
    float t = clamp((uStart - .5) * 2., 0., 1.);
    late = mix(late, uStart, t);          // w drugiej połowie opóźnienie znika
    float turn = cos((1. - late) * 3.14159265);
    vec3 p = vec3(aUv.x - .5, (y * turn + (1. - uStart) * .25 + uEnd * 2.25 + .048) * k, -(2. - 2. * turn) * k - 2.04);
    vec2 s = p.xy * vec2(uZoomY / uAspect, uZoomY) / -p.z;
    vScreen = s * uView;                  // współrzędne niezależne od wielkości płótna
    p.z += (1. - smoothstep(0., uRadius, distance(uMouse, vScreen))) * uBulge;
    vUv = aUv; vTurn = turn;
    gl_Position = vec4(p.xy * vec2(uZoomY / uAspect, uZoomY), -p.z * 1.01005 - .20101, -p.z); // widać od 0,1 do 20 jednostek
  }`;
  const FRAG = `
  precision highp float;
  uniform sampler2D uTex; uniform float uShade, uRadius, uSwell; uniform vec2 uMouse;
  varying vec2 vUv, vScreen; varying float vTurn;
  void main(){
    vec4 c = texture2D(uTex, vec2(vUv.x, 1. - vUv.y));
    vec2 away = vScreen - uMouse; float d = length(away), t = clamp(d / uRadius, 0., 1.);
    float slope = 4. * t * (1. - t) * uSwell;                       // stok wybrzuszenia
    float light = dot(away / max(d, 1e-4), vec2(-.6, .8)) * slope;  // światło z lewej u góry
    float fold = (1. - abs(vTurn)) * .6;                            // zagięty wiersz jest ciemniejszy
    c.rgb = c.rgb * (1. + uShade * (min(light, 0.) * .75 - fold)) + uShade * max(light, 0.) * .22 * c.a;
    gl_FragColor = vec4(clamp(c.rgb, 0., c.a), c.a);
  }`;
  let pr, U, buf, count, tex = null, aniso;
  function build() {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(pr, 0, "aUv"); gl.linkProgram(pr); gl.useProgram(pr);
    U = {}; ["uRatio", "uStart", "uEnd", "uZoomY", "uAspect", "uView", "uBulge", "uRadius", "uMouse", "uTex", "uShade", "uSwell"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
    const G = o.segments, v = [];
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const a = x / G, b = (x + 1) / G, c = y / G, d = (y + 1) / G; v.push(a, c, b, c, a, d, a, d, b, c, b, d); }
    count = v.length / 2;
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    tex = null;
  }
  function upload() {
    if (!gl || dead || gl.isContextLost()) { if (!gl) plain(true); return; }
    const w = source.naturalWidth || source.width, h = source.naturalHeight || source.height;
    const pot = (n) => Math.min(2048, Math.pow(2, Math.ceil(Math.log2(Math.max(2, n) * 0.8)))); // mipmapy w WebGL 1 wymagają potęgi dwójki
    const c = document.createElement("canvas"); c.width = pot(w); c.height = pot(h);
    try {
      c.getContext("2d").drawImage(source, 0, 0, c.width, c.height);
      if (tex) gl.deleteTexture(tex);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    } catch (e) {
      console.warn("foldImage: przeglądarka nie wpuszcza tego obrazu do WebGL (inna domena albo plik z dysku), zostaje zwykłe zdjęcie");
      usable = false; tex = null; plain(true); return;
    }
    gl.generateMipmap(gl.TEXTURE_2D);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    usable = true; plain(false); layout(); render();
  }

  // ---------- rozmiar ----------
  const BASE = 1.3478, AXIS = 0.0409; // płótno oryginału jest o 34,78% większe od pola, a oś kamery leży 4,09% wysokości pod środkiem
  let W = 0, H = 0;
  function layout() {
    if (!usable) return;
    const w = el.clientWidth, h = el.clientHeight, S = 1 + Math.max(0.35, o.pad); // bez wpływu transformacji nadrzędnych
    if (w < 2 || h < 2) return;
    W = w; H = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), left = (w - S * w) / 2, top = h * (0.5 + AXIS - S / 2);
    canvas.width = Math.round(S * w * dpr); canvas.height = Math.round(S * h * dpr);
    Object.assign(canvas.style, { left: left + "px", top: top + "px", width: S * w + "px", height: S * h + "px", transformOrigin: `${w / 2 - left}px ${h / 2 - top}px` });
    readGoal(); wake();
  }

  // ---------- kursor i palec ----------
  let tx = 0, ty = 0, sx = 0, sy = 0, force = 0, forceTo = 0, seen = false;
  const onMove = (e) => {
    if (e.pointerType === "touch" && !(o.touch && holding)) return;
    const r = el.getBoundingClientRect(); if (!r.width) return;
    tx = (e.clientX - r.left - r.width / 2) / (r.width * BASE / 2);
    ty = -(e.clientY - r.top - r.height * (0.5 + AXIS)) / (r.height * BASE / 2);
    if (!seen || force < 0.02) { sx = tx; sy = ty; seen = true; } // pierwszy ruch: bez dojazdu ze środka
    forceTo = 1; wake();
  };
  let holding = false;
  const onDown = (e) => { if (e.pointerType === "touch" && o.touch) { holding = true; onMove(e); } };
  const onEnd = (e) => { if (e.pointerType === "touch") { holding = false; forceTo = 0; wake(); } };
  const onLeave = () => { forceTo = 0; wake(); };

  // ---------- rysowanie ----------
  let ta = null, tb = null; // obrót płótna z wygładzaniem
  const sine = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x, 0, 1));
  function render() {
    if (!tex || !W || gl.isContextLost()) return;
    const open = clamp(goal * 2, 0, 1), away = clamp(goal * 2 - 1, 0, 1) * o.exitAmount, S = 1 + Math.max(0.35, o.pad);
    const start = -0.25 + 1.25 * sine(open - away), end = 1 - Math.cos((away * Math.PI) / 2), ratio = H / W;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(pr); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.uTex, 0);
    gl.uniform1f(U.uRatio, ratio); gl.uniform1f(U.uStart, start); gl.uniform1f(U.uEnd, end);
    gl.uniform1f(U.uZoomY, (2 * 2.04) / (S * ratio)); gl.uniform1f(U.uAspect, 1 / ratio); gl.uniform1f(U.uView, S / BASE);
    gl.uniform1f(U.uBulge, o.bulge * force); gl.uniform1f(U.uSwell, force); gl.uniform1f(U.uRadius, o.bulgeRadius); gl.uniform2f(U.uMouse, sx, sy);
    gl.uniform1f(U.uShade, o.shade);
    gl.drawArrays(gl.TRIANGLES, 0, count);
    canvas.style.transform = `rotate3d(0,1,1,${ta.toFixed(3)}deg) rotateX(${tb.toFixed(3)}deg)`;
    if (cap) {
      const m = 1 - Math.cos(Math.min(0.75, away) * Math.PI); // podpis spłaszcza się dwa razy szybciej niż zdjęcie
      cap.style.transform = canvas.style.transform + ` translateY(${-40 * m}%) scale(${1 - 0.25 * m}, ${1 - 0.75 * m})`;
      cap.style.opacity = away > 0 ? "1" : String(clamp((start - 0.75) / 0.2, 0, 1));
    }
  }
  const tiltGoal = () => {
    const open = clamp(goal * 2, 0, 1), away = clamp(goal * 2 - 1, 0, 1) * o.exitAmount;
    const left = clamp(1.125 * (1 - open), 0, 1), out = clamp(away * 2, 0, 1) * o.tilt[2];
    return [o.tilt[0] * left + out, o.tilt[1] * left + out];
  };

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = -1; // wake() w środku klatki nie uruchomi drugiej pętli
    const dt = last ? Math.min(now - last, 64) : 16; last = now;
    const step = (k) => 1 - Math.pow(1 - k, dt / 16), [ga, gb] = tiltGoal();
    if (ta === null || reduce) { ta = ga; tb = gb; }
    ta += (ga - ta) * step(o.tiltEase); tb += (gb - tb) * step(o.tiltEase);
    sx += (tx - sx) * step(o.mouseEase); sy += (ty - sy) * step(o.mouseEase);
    force += (forceTo - force) * step(0.14);
    if (Math.abs(ga - ta) < 0.02) { ta = ga; tb = gb; }
    if (Math.abs(tx - sx) + Math.abs(ty - sy) < 0.0008) { sx = tx; sy = ty; }
    if (Math.abs(forceTo - force) < 0.002) force = forceTo;
    render();
    raf = 0;
    if ((ta !== ga || sx !== tx || sy !== ty || force !== forceTo) && visible && !document.hidden && usable) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible && !document.hidden && !dead && usable) raf = requestAnimationFrame(frame); }
  const onVis = () => { if (!document.hidden) { readGoal(); wake(); } };
  const onLost = (e) => { e.preventDefault(); tex = null; usable = false; plain(true); }; // zwykłe zdjęcie na czas utraty kontekstu
  const onRestored = () => { build(); load(); };

  let ro = null, io = null;
  function destroy() {
    if (dead) return; dead = true;
    if (raf > 0) cancelAnimationFrame(raf);
    if (ro) ro.disconnect(); if (io) io.disconnect();
    window.removeEventListener("pointermove", onMove); el.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onEnd); window.removeEventListener("pointercancel", onEnd);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    document.removeEventListener("visibilitychange", onVis); (scroller || window).removeEventListener("scroll", onScroll);
    canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
    if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
    canvas.remove(); if (flat) flat.remove();
    giveBack(kInner, ["opacity", "transition"]); giveBack(kCap, ["transform", "opacity", "transition"]); giveBack(kEl, ["position", "touchAction"]);
  }
  if (!gl) {
    if (source) { console.warn("foldImage: brak WebGL, zostaje zwykłe zdjęcie"); load(); }
    return api;
  }
  el.appendChild(canvas);
  if (cap) cap.style.transition = "none";
  if (cap && cap.parentElement === el) el.insertBefore(canvas, cap); // podpis nad obrazem
  canvas.style.visibility = "hidden";
  if (!reduce) {
    window.addEventListener("pointermove", onMove, { passive: true }); el.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onEnd); window.addEventListener("pointercancel", onEnd);
    document.documentElement.addEventListener("pointerleave", onLeave);
  }
  document.addEventListener("visibilitychange", onVis);
  (scroller || window).addEventListener("scroll", onScroll, { passive: true });
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
  ro = new ResizeObserver(layout); ro.observe(el);
  io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) { readGoal(); wake(); } }, { rootMargin: "50% 0px" }); io.observe(el);
  readGoal(); [ta, tb] = tiltGoal();
  build(); load();
  return api;
}

if (typeof module !== "undefined" && module.exports) module.exports = { foldImage };
