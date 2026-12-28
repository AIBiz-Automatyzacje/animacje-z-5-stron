/**
 * Wejście szklanego pierścienia
 * Szklany pierścień z logo w środku wlatuje z bardzo bliska, obraca się wokół osi pionowej przez widok z boku (sama krawędź) i staje przodem, a jego brzeg mieni się tęczą zależnie od kąta.
 *
 * Użycie:
 *   <div id="logo" style="width:220px;height:220px"><b>A</b></div>
 *   <script src="wejscie-szklanego-pierscienia.js"></script>
 *   <script>glassRingIntro(document.getElementById("logo"));</script>
 *
 * Pierścień to kilka warstw HTML ułożonych w głąb w CSS 3D (bez WebGL), więc z boku ma prawdziwą grubość.
 * Treść elementu (np. logo w SVG albo literę) wstawia w środek pierścienia. Najlepiej wygląda na ciemnym tle.
 *
 * Zależności: brak. Jeden plik.
 */
function glassRingIntro(el, options) {
  const o = Object.assign(
    {
      duration: 3500, // od pierwszej klatki do spoczynku w ms (w oryginale ok. 3,5 s)
      delay: 200, // opóźnienie startu w ms
      fromScale: 5, // jak blisko widza startuje (wielokrotność rozmiaru)
      fromAngle: 180, // od jakiego obrotu wokół osi pionowej startuje (stopnie); kończy na 360, czyli przodem
      tilt: 22, // przechył do przodu na starcie (stopnie)
      thickness: 0.13, // grubość pierścienia w głąb jako część średnicy
      band: 0.12, // szerokość obręczy jako część średnicy
      layers: 12, // ile warstw buduje grubość (więcej = gładszy bok)
      color: "rgba(255,255,255,.55)", // kolor krawędzi szkła
      rainbow: ["#ff6b8b", "#ffd166", "#7cf5b4", "#5cc8ff", "#9d7bff", "#ff6b8b"], // tęcza na brzegu
      idle: 7, // kołysanie w spoczynku w stopniach, żeby tęcza się mieniła (0 wyłącza)
      autoplay: true, // od razu odegraj wejście
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "atring";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById(`${P}-style`);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = `${P}-style`;
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.${P}){position:relative}
:where(.${P}__stage){display:block;position:absolute;inset:0;perspective:900px;perspective-origin:50% 50%}
:where(.${P}__body){display:block;position:absolute;inset:0;transform-style:preserve-3d;will-change:transform}
:where(.${P}__layer){position:absolute;inset:0;border-radius:50%;box-sizing:border-box;border:1px solid var(--${P}-edge);pointer-events:none}
:where(.${P}__layer)::after{content:"";position:absolute;inset:var(--${P}-band);border-radius:50%;border:1px solid var(--${P}-edge)}
:where(.${P}__face){position:absolute;inset:0;border-radius:50%;pointer-events:none;
  background:radial-gradient(farthest-side,transparent calc(100% - var(--${P}-band) - 1px),rgba(255,255,255,.07) calc(100% - var(--${P}-band)),rgba(255,255,255,.02) calc(100% - 2px),transparent 100%)}
:where(.${P}__rim){position:absolute;inset:0;border-radius:50%;pointer-events:none;opacity:var(--${P}-k);
  background:conic-gradient(from var(--${P}-a),var(--${P}-rainbow));
  -webkit-mask:radial-gradient(farthest-side,transparent calc(100% - var(--${P}-band) - 1px),#000 calc(100% - var(--${P}-band)),transparent calc(100% - var(--${P}-band) + 3px),transparent calc(100% - 4px),#000 calc(100% - 2px),#000 100%,transparent 100%);
  mask:radial-gradient(farthest-side,transparent calc(100% - var(--${P}-band) - 1px),#000 calc(100% - var(--${P}-band)),transparent calc(100% - var(--${P}-band) + 3px),transparent calc(100% - 4px),#000 calc(100% - 2px),#000 100%,transparent 100%)}
:where(.${P}__spec){position:absolute;inset:0;border-radius:50%;pointer-events:none;opacity:calc(.35 + var(--${P}-k) * .65);
  background:conic-gradient(from calc(var(--${P}-a) * -1 + 200deg),transparent 0 20deg,rgba(255,255,255,.95) 34deg,transparent 52deg 200deg,rgba(255,255,255,.6) 214deg,transparent 230deg);
  -webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px))}
:where(.${P}__content){position:absolute;inset:var(--${P}-band);display:grid;place-items:center;border-radius:50%;transform:translateZ(0)}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);

  const elStyle = el.getAttribute("style");
  el.classList.add(P);
  if (getComputedStyle(el).position === "static") el.style.position = "relative"; // reguła strony position:static rozsypałaby warstwy
  // warstwy mają własne znaczniki, więc reguły div{…} strony ich nie dotyczą; ruch liczony co klatkę nie może dostać cudzego przejścia
  const make = (name) => { const n = document.createElement(`${P}-${name}`); n.className = `${P}__${name}`; n.style.transition = "none"; return n; };
  const kids = [...el.childNodes];
  // krycie i rozmycie idą na scenę, nie na bryłę: na bryle spłaszczyłyby głębię warstw
  const stage = make("stage");
  const body = make("body");
  stage.appendChild(body);
  const content = make("content");
  kids.forEach((n) => content.appendChild(n));

  // warstwy w głąb: każda to obrys zewnętrzny i wewnętrzny, z boku składają się w krawędź
  const layers = [];
  for (let i = 0; i < o.layers; i++) { const l = make("layer"); body.appendChild(l); layers.push(l); }
  const front = make("face"), back = make("face");
  for (const f of [front, back]) {
    f.append(make("rim"), make("spec")); body.appendChild(f);
  }
  body.appendChild(content);
  el.appendChild(stage);

  let D = 0;
  function layout() {
    D = Math.min(el.clientWidth, el.clientHeight) || 200;
    const T = D * o.thickness;
    el.style.setProperty(`--${P}-band`, D * o.band + "px");
    el.style.setProperty(`--${P}-edge`, o.color);
    el.style.setProperty(`--${P}-rainbow`, o.rainbow.join(","));
    layers.forEach((l, i) => { const z = -T / 2 + (T * i) / Math.max(1, o.layers - 1); l.style.transform = `translateZ(${z}px)`; l.style.opacity = 0.35 + 0.65 * (1 - Math.abs(z) / (T / 2 + 1e-6)) ; });
    front.style.transform = `translateZ(${T / 2}px)`;
    back.style.transform = `translateZ(${-T / 2}px) rotateY(180deg)`;
  }

  const outExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
  const outCubic = (x) => 1 - Math.pow(1 - x, 3);
  const clamp = (x) => Math.max(0, Math.min(1, x));

  // ustawia pierścień w chwili t (ms od startu wejścia)
  function pose(t) {
    const p = clamp(t / o.duration);
    const near = outExpo(clamp(t / (o.duration * 0.42)));
    const s = o.fromScale + (1 - o.fromScale) * near;
    let ry = o.fromAngle + (360 - o.fromAngle) * outCubic(p);
    const rx = o.tilt * (1 - outCubic(clamp(t / (o.duration * 0.6))));
    const settle = clamp((t - o.duration) / 1200);
    if (o.idle && t > o.duration * 0.7) ry += Math.sin((t - o.duration * 0.7) / 1400) * o.idle * clamp((t - o.duration * 0.7) / 1500);
    const op = clamp(t / 350);
    const blur = 8 * (1 - near);
    body.style.transform = `translateZ(0) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`;
    stage.style.opacity = op;
    stage.style.filter = blur > 0.2 ? `blur(${blur}px)` : "none";
    // tęcza jak fresnel: najmocniejsza, gdy pierścień stoi bokiem, i przesuwa się z kątem
    const k = Math.abs(Math.sin((ry * Math.PI) / 180));
    el.style.setProperty(`--${P}-k`, (0.45 + 0.55 * Math.pow(k, 0.6)).toFixed(3));
    el.style.setProperty(`--${P}-a`, (ry * 1.6 + rx * 2).toFixed(1) + "deg");
    return settle;
  }

  let raf = 0, t0 = 0, visible = true, running = false, dead = false;
  function frame(now) {
    raf = 0;
    if (!visible) return;
    const t = now - t0;
    pose(Math.max(0, t));
    // po wejściu pętla zostaje tylko dla kołysania; bez kołysania staje
    if (o.idle || t < o.duration + 50) raf = requestAnimationFrame(frame);
    else running = false;
  }
  function play() {
    layout();
    cancelAnimationFrame(raf);
    if (reduce) { pose(o.duration); return; }
    running = true;
    t0 = performance.now() + o.delay;
    pose(0);
    raf = requestAnimationFrame(frame);
  }

  const ro = new ResizeObserver(() => { layout(); if (!running) pose(o.duration); }); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible && running && !raf) raf = requestAnimationFrame(frame); }); io.observe(el);
  layout();
  if (o.autoplay) play(); else pose(o.duration);

  return {
    play, // odegraj wejście od nowa
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      [...content.childNodes].forEach((n) => el.appendChild(n));
      stage.remove(); el.classList.remove(P);
      if (!el.getAttribute("class")) el.removeAttribute("class");
      if (el.getAttribute("style") !== elStyle) { if (elStyle === null) el.removeAttribute("style"); else el.setAttribute("style", elStyle); } // odczyt przed usunięciem: bez niego Chrome zostawia puste style=""
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { glassRingIntro };
