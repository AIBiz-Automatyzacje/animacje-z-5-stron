/**
 * Karty wokół szklanego kręgosłupa
 * Przewijanie zjeżdża kamerą wzdłuż szklanej, segmentowej kolumny, a karty HTML zawieszone wokół niej w spirali
 * kolejno wysuwają się na pierwszy plan, mijają widza i odchodzą w górę. Wokół kolumny płyną chmury cząsteczek.
 *
 * Użycie:
 *   <section id="trasa" style="height:900vh">
 *     <div id="scena" style="position:sticky;top:0;height:100vh">
 *       <a data-card href="/kurs-1"><img src="okladka.jpg" alt=""><h3>Kurs n8n</h3><p>34 lekcje</p></a>
 *     </div>
 *   </section>
 *   <script src="spirala-kart-przewijanie.js"></script>
 *   <script>spiralCards(document.getElementById("scena"), { track: document.getElementById("trasa") });</script>
 *
 * Mechanizm: jedno płótno WebGL rysuje kolumnę (stos szklanych kręgów z tęczowym połyskiem) i cząsteczki.
 * Karty zostają elementami DOM: każda dostaje matrix3d policzone z tej samej kamery co płótno, więc jest ostra,
 * klikalna i dostępna z klawiatury. Zasłanianie: płótno leży między dwiema grupami kart. Karty bliżej kamery
 * niż oś kolumny mają z-index nad płótnem, dalsze pod nim (kolumna przykrywa je i prześwituje przez szkło).
 * Kolumna i cząsteczki powtarzają się okresowo wokół kamery, więc długość sekcji nie zwiększa kosztu.
 * Ograniczony ruch, brak WebGL albo wąski ekran (poniżej minWidth): karty w zwykłej siatce, bez sceny.
 * Zdarzenia na elemencie: "spiral:active" i "spiral:select" (detail: { index, card }).
 *
 * Zależności: brak. Jeden plik.
 */
function spiralCards(el, options) {
  const o = Object.assign(
    {
      track: null, // element, którego przewinięcie daje postęp; null = steruj przez setProgress()
      cards: "[data-card]", // selektor kart wewnątrz el; brak trafień = wszystkie dzieci el
      aspect: 1.6, // proporcje karty (szerokość / wysokość)
      cardSize: 0.5, // szerokość karty na pierwszym planie jako część szerokości sceny
      maxCardHeight: 0.6, // ale nie wyżej niż ta część wysokości sceny
      resolution: 1.3, // zapas rozdzielczości: karta w CSS jest tyle razy większa niż na pierwszym planie, więc mijając widza nie rozmywa się
      spacing: 1.45, // kąt między kolejnymi kartami wokół kolumny (radiany)
      drop: 0.85, // spadek w dół między kolejnymi kartami (jednostki sceny; karta ma 4 szerokości)
      radius: 3.3, // odległość kart od osi kolumny
      cameraRadius: 9.5, // odległość kamery od osi
      shift: 2.5, // przesunięcie karty w bok od osi (w lewo patrząc od kamery), żeby kolumna była widoczna obok
      lead: 0, // o ile kamera wyprzedza aktywną kartę po okręgu (radiany)
      yaw: -0.15, // dodatkowy obrót karty wokół pionu (radiany)
      face: 0.55, // jak mocno karty mijane z boku obracają się w stronę kamery (0 = sztywno na spirali)
      aim: 0.7, // o ile kamera celuje w lewo od osi (kolumna wypada na prawo od środka ekranu)
      hold: 0, // postój: jaka część przewinięcia każdej karty stoi w miejscu na pierwszym planie (0 = karty mijają widza bez zatrzymania, 0.55 = czytelny postój)
      ease: 0.09, // bezwładność kamery względem przewijania (na klatkę 60 Hz)
      particles: 90000, // liczba cząsteczek (kwiaty i pył)
      mouseRadius: 0.22, // zasięg odpychania cząsteczek przez kursor (część wysokości ekranu)
      mouseStrength: 0.9, // siła odpychania
      sway: 0.25, // jak mocno kamera wychyla się za kursorem
      dim: 0.5, // przyciemnienie kart, które nie są aktywne (0 = bez)
      background: "radial-gradient(70% 60% at 85% 10%, rgba(40,150,140,.35), transparent 70%), radial-gradient(60% 70% at 10% 95%, rgba(110,60,170,.35), transparent 70%), #070912", // tło sceny (CSS)
      colors: ["#ff4fbf", "#e86bff", "#a865ff", "#7a7dff", "#ff7ad0", "#4fb8ff", "#3fd8c8"], // barwy chmur cząsteczek
      minWidth: 768, // poniżej tej szerokości okna: siatka kart zamiast sceny
      onActive: null, // funkcja (index, card) przy zmianie aktywnej karty
      onSelect: null, // funkcja (index, card, event) przy kliknięciu aktywnej karty
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cards = Array.from(el.querySelectorAll(o.cards));
  if (!cards.length) cards = Array.from(el.children);
  const N = cards.length;
  const home = cards.map((c) => [c.parentNode, c.nextSibling]);
  const savedTabindex = cards.map((c) => c.getAttribute("tabindex"));

  // ---------- style: :where() = zerowa waga, wstawione na początku <head>, więc style strony wygrywają ----------
  if (!document.getElementById("spk-style")) {
    const st = document.createElement("style");
    st.id = "spk-style";
    st.textContent = `
:where(.spk-stage){position:absolute;inset:0;overflow:hidden;contain:strict}
:where(.spk-stage>canvas){position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:50}
:where(.spk-card){backface-visibility:hidden;position:absolute;left:50%;top:50%;margin:0;box-sizing:border-box;overflow:hidden;border-radius:14px;transform-origin:50% 50%;background:#1b1e2b;box-shadow:0 24px 60px rgba(0,0,0,.45);color:#fff;cursor:pointer}
:where(.spk-card:focus-visible){outline:2px solid #fff;outline-offset:4px}
:where(.spk-shade){position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:9}
:where(.spk-dimmer){position:absolute;inset:0;background:#05060c;opacity:0;border-radius:inherit}
:where(.spk-rim){position:absolute;inset:0;border-radius:inherit;padding:1.5px;background:conic-gradient(from 210deg,rgba(255,255,255,.65),rgba(120,220,255,.5),rgba(255,120,220,.55),rgba(255,255,255,.15),rgba(160,140,255,.55),rgba(255,255,255,.65));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
:where(.spk-sheen){position:absolute;inset:0;border-radius:inherit;background:linear-gradient(115deg,rgba(255,255,255,.16),rgba(255,255,255,0) 38%,rgba(255,255,255,0) 70%,rgba(255,255,255,.07))}
:where(.spk-flat){display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:20px;align-content:start}
:where(.spk-flat-card){position:relative;aspect-ratio:var(--spk-aspect,1.6);overflow:hidden;border-radius:14px}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  spiralCards._n = (spiralCards._n || 0) + 1;

  const emit = (name, i, ev) => {
    el.dispatchEvent(new CustomEvent("spiral:" + name, { bubbles: true, detail: { index: i, card: cards[i] } }));
    const fn = name === "active" ? o.onActive : o.onSelect;
    if (typeof fn === "function") fn(i, cards[i], ev);
  };

  // ---------- tryb płaski (siatka) ----------
  let mode = "", flatSaved = null;
  function mountFlat() {
    mode = "flat";
    flatSaved = { elH: el.style.height, elPos: el.style.position, trH: o.track ? o.track.style.height : "" };
    el.classList.add("spk-flat");
    el.style.setProperty("--spk-aspect", o.aspect);
    el.style.height = "auto";
    el.style.position = "relative";
    if (o.track) o.track.style.height = "auto";
    cards.forEach((c) => c.classList.add("spk-flat-card"));
  }
  function unmountFlat() {
    el.classList.remove("spk-flat");
    el.style.removeProperty("--spk-aspect");
    if (flatSaved) { el.style.height = flatSaved.elH; el.style.position = flatSaved.elPos; if (o.track) o.track.style.height = flatSaved.trH; }
    cards.forEach((c) => c.classList.remove("spk-flat-card"));
  }

  // ---------- tryb sceny ----------
  let stage = null, canvas = null, gl = null, shades = [], G = null;
  let W = 1, H = 1, dpr = 1, P = 1000, fovY = 0.7, sUnit = 100;
  const CW = 4; // szerokość karty w jednostkach sceny
  let progress = 0, sCur = 0, sTarget = 0, tweenTo = null, activeIdx = -1, time = 0;
  let mouse = [0, 0], mouseT = [0, 0], mouseS = 0, mouseST = 0;
  const S0 = -0.3, S1 = Math.max(0, N - 1) + 0.3; // zakres pozycji kamery w „numerach kart”
  const sOf = (p) => {
    const s = S0 + (S1 - S0) * p, i = Math.round(s), d = Math.abs(s - i), h = Math.min(0.95, o.hold) / 2;
    if (!(h > 0)) return s;
    if (d <= h) return i; // postój karty i
    const t = ((d - h) / (0.5 - h)) * 0.5; // połowa przejścia do sąsiedniej karty, start i koniec miękkie
    return i + Math.sign(s - i) * t * t * (3 - 2 * t);
  };
  const pOf = (s) => (S1 > S0 ? (s - S0) / (S1 - S0) : 0);

  function canWebGL() {
    try { const c = document.createElement("canvas"); return !!(c.getContext("webgl") || c.getContext("experimental-webgl")); } catch (e) { return false; }
  }

  function mountScene() {
    mode = "scene";
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    stage = document.createElement("div");
    stage.className = "spk-stage";
    stage.style.background = o.background;
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    stage.appendChild(canvas);
    cards.forEach((c, i) => {
      c.classList.add("spk-card");
      const sh = document.createElement("span");
      sh.className = "spk-shade"; sh.setAttribute("aria-hidden", "true");
      sh.innerHTML = '<span class="spk-sheen"></span><span class="spk-rim"></span><span class="spk-dimmer"></span>';
      c.appendChild(sh); shades[i] = sh.lastChild;
      const focusable = c.matches("a[href],button,[tabindex]") || c.querySelector("a[href],button,input,select,textarea,[tabindex]");
      if (!focusable) c.setAttribute("tabindex", "0");
      stage.appendChild(c);
    });
    el.appendChild(stage);
    gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) { unmountScene(); mountFlat(); return; }
    G = buildGL(gl);
    stage.addEventListener("click", onClick, true);
    stage.addEventListener("keydown", onKey);
    stage.addEventListener("focusin", onFocus);
    stage.addEventListener("scroll", onStageScroll);
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    resize();
    if (o.track) readScroll();
    sCur = sTarget = sOf(progress);
    wake();
  }
  function unmountScene() {
    cancelAnimationFrame(raf); raf = 0;
    if (stage) {
      stage.removeEventListener("click", onClick, true);
      stage.removeEventListener("keydown", onKey);
      stage.removeEventListener("focusin", onFocus);
      stage.removeEventListener("scroll", onStageScroll);
    }
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerleave", onLeave);
    cards.forEach((c, i) => {
      c.classList.remove("spk-card");
      ["transform", "width", "height", "marginLeft", "marginTop", "zIndex", "opacity", "pointerEvents", "visibility"].forEach((k) => (c.style[k] = ""));
      if (shades[i]) shades[i].parentNode.remove();
      if (savedTabindex[i] === null) c.removeAttribute("tabindex"); else c.setAttribute("tabindex", savedTabindex[i]);
      const [par, next] = home[i];
      if (par) par.insertBefore(c, next && next.parentNode === par ? next : null);
    });
    shades = [];
    if (gl) { const ext = gl.getExtension("WEBGL_lose_context"); if (ext) ext.loseContext(); }
    gl = null; G = null;
    if (stage) stage.remove();
    stage = canvas = null;
  }

  // ---------- WebGL: kolumna i cząsteczki ----------
  const PITCH = 0.82, PERIOD = 18; // wysokość jednego kręgu i okres powtarzania sceny

  function buildGL(gl) {
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const prog = (v, f, attrs) => {
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
      attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a));
      gl.linkProgram(p);
      const U = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; U[name] = gl.getUniformLocation(p, name); }
      return { p, U };
    };

    // kolumna: kręg (ciało + wyrostki) i krążek między kręgami; wierzchołki liczone raz, skręt i kołysanie w shaderze
    const pos = [], nrm = [], idx = [], unit = [];
    function shape(k, yOff, rb, squash, lobes, nu, nv, wob) {
      const base = pos.length / 3;
      const P3 = (u, v) => {
        const d = [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)];
        let r = rb * (1 + wob * Math.sin(3 * u) * Math.sin(v) * 0.6 + wob * Math.sin(5 * u + 1.3) * 0.25);
        lobes.forEach(([ax, ay, az, amp, sharp]) => {
          const l = Math.hypot(ax, ay, az); const dd = (d[0] * ax + d[1] * ay + d[2] * az) / l;
          if (dd > 0) r += rb * amp * Math.pow(dd, sharp);
        });
        return [d[0] * r, d[1] * r * squash + yOff, d[2] * r];
      };
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const u = (i / nu) * Math.PI * 2, v = 0.001 + (j / nv) * (Math.PI - 0.002);
        const p0 = P3(u, v), pu = P3(u + 0.01, v), pv = P3(u, v + 0.01);
        const a = [pu[0] - p0[0], pu[1] - p0[1], pu[2] - p0[2]], b = [pv[0] - p0[0], pv[1] - p0[1], pv[2] - p0[2]];
        let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        let l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-9) n = [p0[0], p0[1] - yOff, p0[2]], (l = Math.hypot(n[0], n[1], n[2]) || 1);
        // normalna na zewnątrz
        if (n[0] * p0[0] + n[1] * (p0[1] - yOff) + n[2] * p0[2] < 0) l = -l;
        pos.push(p0[0], p0[1], p0[2]); nrm.push(n[0] / l, n[1] / l, n[2] / l); unit.push(k);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const a = base + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const VERT_LOBES = [
      [1, -0.2, 0.25, 0.95, 9], [-1, -0.2, 0.25, 0.95, 9], // wyrostki poprzeczne
      [0, -0.55, -1, 1.25, 10], // wyrostek kolczysty (do tyłu i w dół)
      [0.55, 0.7, -0.45, 0.3, 8], [-0.55, 0.7, -0.45, 0.3, 8], // stawy u góry
      [0, 0.1, 1, 0.12, 4], // przód trzonu
    ];
    const UNITS = Math.ceil(PERIOD / PITCH) + 2;
    for (let k = 0; k < UNITS; k++) {
      shape(k, 0, 0.62, 0.72, VERT_LOBES, 40, 22, 0.08);
      shape(k, PITCH * 0.5, 0.5, 0.28, [], 20, 8, 0.03);
    }
    const colVB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, colVB);
    const vb = new Float32Array((pos.length / 3) * 7);
    for (let i = 0; i < pos.length / 3; i++) vb.set([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], nrm[i * 3], nrm[i * 3 + 1], nrm[i * 3 + 2], unit[i]], i * 7);
    gl.bufferData(gl.ARRAY_BUFFER, vb, gl.STATIC_DRAW);
    const colIB = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, colIB);
    const use32 = pos.length / 3 > 65535 && gl.getExtension("OES_element_index_uint");
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, use32 ? new Uint32Array(idx) : new Uint16Array(idx), gl.STATIC_DRAW);

    const COMMON = `
      uniform mat4 uPV; uniform vec3 uEye; uniform float uCamY, uTime, uPeriod;
      vec3 sway(float y){ return vec3(.16 * sin(y * .33), 0., .1 * cos(y * .27)); }`;
    const colV = `precision highp float;
      attribute vec3 aPos; attribute vec3 aNrm; attribute float aUnit;
      ${COMMON}
      uniform float uBase, uPitch;
      varying vec3 vN, vW; varying float vG;
      float h(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
      void main(){
        float g = uBase + aUnit;                       // numer kręgu w całej kolumnie
        float y = g * uPitch;
        float a = .5 * sin(g * .37) + .35 * (h(g) - .5) + uTime * .05; // skręt kręgów
        float sc = .92 + .16 * h(g + 7.);
        mat2 R = mat2(cos(a), -sin(a), sin(a), cos(a));
        vec3 p = aPos * sc; p.xz = R * p.xz;
        vec3 n = aNrm; n.xz = R * n.xz;
        vec3 w = p + vec3(0., y, 0.) + sway(y);
        vN = n; vW = w; vG = g;
        gl_Position = uPV * vec4(w, 1.);
      }`;
    const colF = `precision highp float;
      ${COMMON}
      varying vec3 vN, vW; varying float vG;
      vec3 hue(float h){ // tęcza bez zieleni: róż, błękit, fiolet
        h = fract(h) * 3.; vec3 a = vec3(1., .45, .85), b = vec3(.45, .9, 1.), c = vec3(.6, .5, 1.);
        return h < 1. ? mix(a, b, h) : h < 2. ? mix(b, c, h - 1.) : mix(c, a, h - 2.); }
      vec3 env(vec3 r){
        vec3 c = mix(vec3(.07, .06, .12), vec3(.78, .74, .92), smoothstep(-.5, .8, r.y));
        c += pow(.5 + .5 * sin(r.x * 4. + r.y * 7. + r.z * 3.), 14.) * vec3(1.2, 1.15, 1.3);    // pasy świateł studyjnych
        c += vec3(.35, .7, .75) * pow(max(0., r.x), 3.) * .35 + vec3(.85, .4, .85) * pow(max(0., -r.x), 3.) * .45;
        return c;
      }
      void main(){
        vec3 n = normalize(vN), v = normalize(uEye - vW);
        float nv = abs(dot(n, v));
        float fr = pow(1. - nv, 1.6);
        vec3 r = reflect(-v, n);
        vec3 col = env(r) * (.38 + .62 * fr);
        col += hue(fr * .55 + vW.y * .04 + uTime * .04) * fr * .75;        // tęczowy brzeg szkła
        col += vec3(.22, .2, .32) * pow(nv, 3.) * .5;                       // wnętrze
        float d = length(uEye - vW);
        col *= 1. - .65 * smoothstep(8., 15., d);
        float a = mix(.62, .97, fr);
        gl_FragColor = vec4(col * a, a);
      }`;
    const col = prog(colV, colF, ["aPos", "aNrm", "aUnit"]);

    // cząsteczki: kwiaty (gęste kępy) i rzadki pył
    const NP = Math.max(0, o.particles | 0);
    const pal = o.colors.map((h) => { const n = parseInt(h.replace("#", ""), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; });
    const rnd = (() => { let s = 1234567; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
    const gauss = () => { let u = 0; for (let i = 0; i < 4; i++) u += rnd(); return (u - 2) * 0.87; };
    const blobs = [];
    const NB = 14;
    for (let b = 0; b < NB; b++) {
      const ang = rnd() * Math.PI * 2, rad = 0.8 + rnd() * 1.5;
      const c = pal[(rnd() * pal.length) | 0];
      blobs.push({ x: Math.cos(ang) * rad, z: Math.sin(ang) * rad, y: rnd() * PERIOD, s: 0.9 + rnd() * 0.9, c, subs: Array.from({ length: 16 }, () => [gauss(), gauss() * 1.4, gauss()]), r2: 0.6 + rnd() * 0.8 });
    }
    const pb = new Float32Array(NP * 8);
    for (let i = 0; i < NP; i++) {
      let x, y, z, c, size;
      if (rnd() < 0.93) {
        const b = blobs[(rnd() * NB) | 0];
        const s = b.subs[(rnd() * 16) | 0];
        // kępa z kilku podkęp, punkty bliżej powierzchni (kalafior)
        const g = [gauss(), gauss(), gauss()]; const gl2 = Math.hypot(g[0], g[1], g[2]) || 1;
        const rr = b.s * 0.17 * b.r2 * (0.8 + 0.2 * Math.pow(rnd(), 0.5));
        x = b.x + s[0] * b.s * 0.45 + (g[0] / gl2) * rr;
        y = b.y + s[1] * b.s * 0.45 + (g[1] / gl2) * rr;
        z = b.z + s[2] * b.s * 0.45 + (g[2] / gl2) * rr;
        const k = 0.85 + rnd() * 0.45, m = rnd() < 0.15 ? pal[(rnd() * pal.length) | 0] : b.c;
        c = [m[0] * k, m[1] * k, m[2] * k]; size = 0.6 + rnd() * 0.8;
      } else {
        const ang = rnd() * Math.PI * 2, rad = 0.6 + Math.pow(rnd(), 0.7) * 5.5;
        x = Math.cos(ang) * rad; z = Math.sin(ang) * rad; y = rnd() * PERIOD;
        const m = pal[(rnd() * pal.length) | 0]; c = [0.5 + m[0] * 0.5, 0.5 + m[1] * 0.5, 0.5 + m[2] * 0.5]; size = 0.35 + rnd() * 0.5;
      }
      pb.set([x, y, z, c[0], c[1], c[2], rnd(), size], i * 8);
    }
    const ptVB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ptVB); gl.bufferData(gl.ARRAY_BUFFER, pb, gl.STATIC_DRAW);
    const ptV = `precision highp float;
      attribute vec3 aPos; attribute vec3 aCol; attribute float aRnd; attribute float aSize;
      ${COMMON}
      uniform float uPx, uDpr, uAspect; uniform vec2 uMouse; uniform float uMouseR, uMouseS;
      varying vec3 vC; varying float vA;
      void main(){
        vec3 p = aPos;
        p.y = uCamY + mod(p.y - uCamY + uPeriod * .5, uPeriod) - uPeriod * .5;   // okresowo wokół kamery
        float t = uTime;
        p += .07 * vec3(sin(t * .7 + p.y * 2.1 + aRnd * 6.3), sin(t * .5 + p.x * 3.1 + aRnd * 4.), cos(t * .6 + p.z * 2.4 + aRnd * 5.));
        p += sway(p.y);
        vec4 c = uPV * vec4(p, 1.);
        // odpychanie od kursora w przestrzeni ekranu
        vec2 ndc = c.xy / c.w;
        vec2 d = (ndc - uMouse) * vec2(uAspect, 1.);
        float f = uMouseS * exp(-dot(d, d) / (uMouseR * uMouseR));
        ndc += normalize(d + 1e-5) / vec2(uAspect, 1.) * f * uMouseR * .9;
        c.xy = ndc * c.w;
        gl_Position = c;
        float dist = c.w;
        float sp = .75 + .5 * sin(t * 2.6 + aRnd * 40.);                        // iskrzenie
        vC = aCol * sp;
        vA = smoothstep(1.2, 3.5, dist) * (1. - .7 * smoothstep(9., 15., dist));
        gl_PointSize = clamp(aSize * uPx * .03 * uDpr / dist, 1., 8. * uDpr);
      }`;
    const ptF = `precision highp float;
      varying vec3 vC; varying float vA;
      void main(){
        vec2 q = gl_PointCoord - .5; float r = dot(q, q) * 4.;
        float a = (1. - smoothstep(.35, 1., r)) * vA;
        gl_FragColor = vec4(vC * a, a);
      }`;
    const pt = prog(ptV, ptF, ["aPos", "aCol", "aRnd", "aSize"]);
    return { col, pt, colVB, colIB, nIdx: idx.length, idxType: use32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, ptVB, NP, UNITS };
  }

  // ---------- macierze ----------
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  function camera(s) {
    const ang = s * o.spacing + o.lead + mouse[0] * o.sway * 0.25;
    const y = -s * o.drop + 0.1;
    const eye = [Math.sin(ang) * o.cameraRadius, y + mouse[1] * o.sway * 0.6, Math.cos(ang) * o.cameraRadius];
    const side = mouse[0] * o.sway * 0.4 - o.aim; // przesunięcie celu kamery w bok (ujemne = w lewo)
    const target = [side * Math.cos(ang), y - 0.3, -side * Math.sin(ang)];
    const f = norm(sub(target, eye)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
    return { eye, f, r, u, y };
  }
  const toCam = (c, w) => [dot(w, c.r), dot(w, c.u), -dot(w, c.f)];
  function cardPose(i, at) {
    const th = i * o.spacing;
    const sn = Math.sin(th), cs = Math.cos(th);
    return { p: [sn * o.radius - cs * o.shift, -i * o.drop, cs * o.radius + sn * o.shift], a: th + o.yaw + ((at === undefined ? th : at * o.spacing) - th) * o.face };
  }

  function resize() {
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    // ogniskowa dobrana tak, żeby aktywna karta miała zadaną szerokość na ekranie; jej piksele CSS = resolution × ekran
    const c = camera(0); const pc = toCam(c, sub(cardPose(0).p, c.eye)); const dA = -pc[2];
    const wc = Math.min(W * o.cardSize, H * o.maxCardHeight * o.aspect);
    P = (wc * dA) / CW; fovY = 2 * Math.atan(H / 2 / P); sUnit = (P / dA) * o.resolution;
    stage.style.perspective = P + "px";
    const cw = Math.round(CW * sUnit), ch = Math.round((CW / o.aspect) * sUnit);
    cards.forEach((el) => { el.style.width = cw + "px"; el.style.height = ch + "px"; el.style.marginLeft = -cw / 2 + "px"; el.style.marginTop = -ch / 2 + "px"; });
    lastKey = "";
    wake();
  }

  // ---------- kadr ----------
  let raf = 0, visible = true, last = 0, lastKey = "", frameMs = 0, frames = 0;
  function frame(now) {
    raf = 0;
    if (!gl) return;
    const t0 = performance.now();
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    time += dt;
    const k = 1 - Math.pow(1 - o.ease, dt * 60);
    if (tweenTo !== null) { sTarget += (tweenTo - sTarget) * (1 - Math.pow(0.9, dt * 60)); if (Math.abs(tweenTo - sTarget) < 0.002) { sTarget = tweenTo; tweenTo = null; } progress = pOf(sTarget); }
    sCur += (sTarget - sCur) * k;
    mouse[0] += (mouseT[0] - mouse[0]) * k * 0.6; mouse[1] += (mouseT[1] - mouse[1]) * k * 0.6;
    mouseS += (mouseST - mouseS) * k * 0.8; mouseST *= Math.pow(0.97, dt * 60);

    const cam = camera(sCur);
    const key = sCur.toFixed(4) + mouse[0].toFixed(4) + mouse[1].toFixed(4) + W + H;
    if (key !== lastKey) { placeCards(cam); lastKey = key; }
    const ai = Math.max(0, Math.min(N - 1, Math.round(sCur)));
    if (ai !== activeIdx && N) { activeIdx = ai; emit("active", ai); }
    draw(cam);
    frameMs += performance.now() - t0; frames++;
    if (visible && !document.hidden) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible && gl && !document.hidden) raf = requestAnimationFrame(frame); }

  function placeCards(cam) {
    const axisDepth = dot(sub([0, cam.y, 0], cam.eye), cam.f);
    cards.forEach((c, i) => {
      const pose = cardPose(i, sCur);
      const t = toCam(cam, sub(pose.p, cam.eye));
      const d = -t[2];
      const w = Math.abs(sCur - i);
      let op = (1 - smoothstep(2.6, 3.6, w)) * smoothstep(1.2, 2.6, d);
      if (op <= 0.003 || d < 0.6) {
        c.style.opacity = "0"; c.style.pointerEvents = "none"; c.style.transform = "scale(0)"; return;
      }
      const ca = Math.cos(pose.a), sa = Math.sin(pose.a);
      const X = toCam(cam, [ca, 0, -sa]), Y = toCam(cam, [0, 1, 0]), Z = toCam(cam, [sa, 0, ca]);
      // CSS ma oś y w dół: F·R·F, F = diag(1,-1,1)
      const m = [X[0], -X[1], X[2], 0, -Y[0], Y[1], -Y[2], 0, Z[0], -Z[1], Z[2], 0, t[0] * sUnit, -t[1] * sUnit, t[2] * sUnit + P, 1];
      c.style.transform = "matrix3d(" + m.map((v) => +v.toFixed(5)).join(",") + ")";
      const facing = Math.abs(Z[2]);
      op *= smoothstep(0.25, 0.6, facing);
      const act = 1 - smoothstep(0.15, 0.75, w);
      const front = d < axisDepth;
      c.style.zIndex = front ? String(100 + Math.round(1000 - d * 10)) : String(Math.max(1, Math.round(49 - d)));
      c.style.opacity = op.toFixed(3);
      c.style.pointerEvents = op > 0.35 ? "auto" : "none";
      const fog = smoothstep(7, 14, d) * 0.5;
      shades[i].style.opacity = Math.min(0.9, o.dim * (1 - act) + fog).toFixed(3);
    });
  }
  function smoothstep(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  function perspective(fy, asp, n, f) {
    const q = 1 / Math.tan(fy / 2), nf = 1 / (n - f);
    return [q / asp, 0, 0, 0, 0, q, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0];
  }
  function mul(a, b) {
    const r = new Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; }
    return r;
  }
  function draw(cam) {
    const { r, u, f, eye } = cam;
    const view = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1];
    const PV = new Float32Array(mul(perspective(fovY, W / H, 0.1, 60), view));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);

    // kolumna
    const C = G.col; gl.useProgram(C.p);
    gl.enable(gl.CULL_FACE); gl.depthMask(true);
    gl.bindBuffer(gl.ARRAY_BUFFER, G.colVB); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.colIB);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);
    gl.disableVertexAttribArray(3);
    gl.uniformMatrix4fv(C.U.uPV, false, PV); gl.uniform3fv(C.U.uEye, eye);
    gl.uniform1f(C.U.uTime, time); gl.uniform1f(C.U.uCamY, cam.y); gl.uniform1f(C.U.uPeriod, PERIOD);
    gl.uniform1f(C.U.uBase, Math.floor((cam.y - PERIOD / 2) / PITCH)); gl.uniform1f(C.U.uPitch, PITCH);
    gl.drawElements(gl.TRIANGLES, G.nIdx, G.idxType, 0);

    // cząsteczki
    if (G.NP) {
      const T = G.pt; gl.useProgram(T.p);
      gl.disable(gl.CULL_FACE); gl.depthMask(false);
      gl.bindBuffer(gl.ARRAY_BUFFER, G.ptVB);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
      gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 32, 24);
      gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 32, 28);
      gl.uniformMatrix4fv(T.U.uPV, false, PV); gl.uniform3fv(T.U.uEye, eye);
      gl.uniform1f(T.U.uTime, time); gl.uniform1f(T.U.uCamY, cam.y); gl.uniform1f(T.U.uPeriod, PERIOD);
      gl.uniform1f(T.U.uPx, P); gl.uniform1f(T.U.uDpr, dpr); gl.uniform1f(T.U.uAspect, W / H);
      gl.uniform2f(T.U.uMouse, mouse[0], mouse[1]); gl.uniform1f(T.U.uMouseR, o.mouseRadius); gl.uniform1f(T.U.uMouseS, mouseS * o.mouseStrength);
      gl.drawArrays(gl.POINTS, 0, G.NP);
      gl.depthMask(true);
    }
  }

  // ---------- wejście: przewijanie, kursor, klik, klawiatura ----------
  function readScroll() {
    if (!o.track || mode !== "scene") return;
    const r = o.track.getBoundingClientRect();
    const run = r.height - innerHeight;
    progress = run > 0 ? Math.max(0, Math.min(1, -r.top / run)) : 0;
    tweenTo = null; sTarget = sOf(progress); wake();
  }
  let lastMove = null;
  function onMove(e) {
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2;
    if (lastMove) mouseST = Math.min(1, mouseST + Math.hypot(x - lastMove[0], y - lastMove[1]) * 4);
    lastMove = [x, y]; mouseT = [x, y]; wake();
  }
  function onLeave() { lastMove = null; mouseT = [0, 0]; }
  const indexOf = (node) => { const c = node && node.closest && node.closest(".spk-card"); return c ? cards.indexOf(c) : -1; };
  function onClick(e) {
    const i = indexOf(e.target);
    if (i < 0) return;
    if (i !== activeIdx) { e.preventDefault(); e.stopPropagation(); api.scrollToCard(i); return; }
    emit("select", i, e);
  }
  function onKey(e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("spk-card") && !e.target.matches("a,button")) {
      e.preventDefault(); e.target.click();
    }
  }
  function onFocus(e) { const i = indexOf(e.target); if (i >= 0 && i !== activeIdx) api.scrollToCard(i); }
  function onStageScroll() { if (stage) { stage.scrollTop = 0; stage.scrollLeft = 0; } }
  const onVis = () => { if (!document.hidden) wake(); };

  // ---------- wybór trybu ----------
  function pickMode() {
    const want = reduce || !canWebGL() || window.innerWidth < o.minWidth || !N ? "flat" : "scene";
    if (want === mode) { if (mode === "scene") resize(); return; }
    if (mode === "scene") unmountScene(); else if (mode === "flat") unmountFlat();
    if (want === "scene") mountScene(); else mountFlat();
  }
  const onResize = () => pickMode();
  const onScroll = () => readScroll();

  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); });
  io.observe(el);
  window.addEventListener("resize", onResize);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVis);
  pickMode();

  const api = {
    // postęp z zewnątrz (0..1), gdy nie podano track
    setProgress(p) { progress = Math.max(0, Math.min(1, p)); tweenTo = null; sTarget = sOf(progress); wake(); },
    get progress() { return progress; },
    get active() { return activeIdx; },
    get mode() { return mode; }, // "scene" albo "flat"
    // przewiń do karty: przy track przewija stronę, bez track płynnie zmienia postęp
    scrollToCard(i, smooth) {
      i = Math.max(0, Math.min(N - 1, i | 0));
      if (mode !== "scene") { if (cards[i]) cards[i].scrollIntoView({ behavior: reduce || smooth === false ? "auto" : "smooth", block: "center" }); return; }
      if (o.track) {
        const r = o.track.getBoundingClientRect(); const run = r.height - innerHeight;
        const top = window.scrollY + r.top + pOf(i) * run;
        window.scrollTo({ top, behavior: smooth === false ? "auto" : "smooth" });
      } else { tweenTo = i; if (smooth === false) { sTarget = tweenTo; tweenTo = null; progress = pOf(i); } wake(); }
    },
    // średni czas pracy JS na klatkę (ms) od ostatniego odczytu
    stats() { const r = { frames, msPerFrame: frames ? frameMs / frames : 0 }; frameMs = 0; frames = 0; return r; },
    destroy() {
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
      if (mode === "scene") unmountScene(); else if (mode === "flat") unmountFlat();
      mode = "";
      spiralCards._n--;
      if (!spiralCards._n) { const st = document.getElementById("spk-style"); if (st) st.remove(); }
    },
  };
  return api;
}

if (typeof module !== "undefined" && module.exports) module.exports = { spiralCards };
