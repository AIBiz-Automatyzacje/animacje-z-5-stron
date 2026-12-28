/**
 * Pigułka przemiana
 * Jeden przycisk u dołu ekranu, który po przewinięciu rozrasta się w inną pigułkę, a na żądanie dzieli się na kilka.
 *
 * Użycie:
 *   <div id="pigulka" style="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);font:500 14px sans-serif">
 *     <div data-pill-state="gora"><button>Przewiń w dół</button><button aria-label="W dół">↓</button></div>
 *     <div data-pill-state="kod"><button>KOD: JESIEN20</button><button aria-label="Kopiuj">⧉</button></div>
 *     <div data-pill-state="edycja"><button>Większe</button><button>Mniejsze</button><button data-pill-gap>Gotowe</button><button aria-label="Zamknij">✓</button></div>
 *   </div>
 *   <script src="pigulka-przemiana.js"></script>
 *   <script>const pill = morphPill(document.getElementById("pigulka")); // pill.go("edycja"), pill.auto()</script>
 *
 * Każdy stan to jeden element z atrybutem data-pill-state (od 2 do 6 stanów). Jego dzieci to kolejne części pigułki,
 * a OSTATNIE dziecko zawsze jest kółkiem z ikoną, więc stan ma co najmniej dwoje dzieci. Dzieci zostają Twoimi
 * prawdziwymi przyciskami: komponent ich nie klonuje, tylko układa i przenika.
 * Atrybut data-pill-gap na dziecku robi przed nim prawdziwą przerwę: tło pęka tam na dwa kształty.
 * Atrybut data-pill-look="glass" na stanie włącza jasne szkło: tylko na kolorowe tło, na białym znika. Bez niego pigułka jest ciemna.
 *
 * Pierwszy i drugi stan przełączają się same: pierwszy na górze strony, drugi po przewinięciu o `dockAt` pikseli.
 * Do pozostałych przechodzisz metodą go("nazwa"), a auto() oddaje sterowanie przewijaniu. Przewijania komponent nie rusza.
 * Wszystkie wymiary rosną z rozmiarem czcionki elementu (przy 14 px pigułka ma 34,6 px wysokości).
 * Na wąskim ekranie stan szerszy niż okno zwęża najdłuższą część i ucina jej tekst wielokropkiem.
 * Przy „ogranicz ruch” stany zmieniają się od razu, bez animacji. Zależności: brak.
 */
function morphPill(el, options) {
  const o = Object.assign(
    {
      response: 0.55, // czas odpowiedzi sprężyny w sekundach, bez odbicia
      dockAt: 117, // po ilu pikselach przewinięcia pierwszy stan zmienia się w drugi
      scroller: window, // okno albo element z własnym przewijaniem
      hideNear: null, // element (np. stopka), przy którym pigułka gaśnie
      margin: 12, // najmniejszy odstęp od boków okna w px
      gap: 6.6, // odstęp między częściami, na którym siedzi szyjka (jednostki przy wysokości 34,6)
      split: 14.2, // odstęp przed częścią z data-pill-gap (z tego 8 to prawdziwa dziura)
      blur: 4, // największe rozmycie znikającej treści (te same jednostki)
      onChange: null, // funkcja(nazwa stanu) po rozpoczęciu przejścia
    },
    options || {}
  );
  const states = Array.from(el.querySelectorAll("[data-pill-state]")).map((node) => ({
    node, name: node.dataset.pillState, glass: node.dataset.pillLook === "glass", items: Array.from(node.children),
  }));
  if (states.length < 2 || states.some((s) => s.items.length < 2)) {
    console.warn("morphPill: potrzeba co najmniej dwóch elementów z data-pill-state, a w każdym co najmniej dwojga dzieci (ostatnie to kółko z ikoną).");
    return { go() {}, auto() {}, destroy() {} };
  }

  // ---------- style: przegrywają ze stylami strony ----------
  const STYLE = "mpill-style";
  let st = document.getElementById(STYLE);
  if (!st) {
    st = document.createElement("style");
    st.id = STYLE;
    st.dataset.uses = 0;
    st.textContent = `:where(.mpill){--mpill-u:calc(1em/14);--mpill-back:rgba(0,0,0,.2);height:calc(34.6133*var(--mpill-u));pointer-events:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mpill-glass){--mpill-back:rgba(255,255,255,.2)}
:where(.mpill-piece){position:absolute;left:0;top:0;border-radius:9999px;background:#000;box-shadow:inset 0 0 0 0 rgba(255,255,255,0),inset 0 0 0 0 rgba(255,255,255,0),inset 0 calc(-2*var(--mpill-u)) calc(2*var(--mpill-u)) 0 rgba(0,0,0,.25);transition:background-color .3s,box-shadow .3s}
:where(.mpill-piece[data-hover]){background:#1f1f1f;transition-duration:.15s}
:where(.mpill-glass>.mpill-piece){background:rgba(255,255,255,.2);-webkit-backdrop-filter:blur(calc(2*var(--mpill-u)));backdrop-filter:blur(calc(2*var(--mpill-u)));box-shadow:inset 0 0 calc(12*var(--mpill-u)) 0 rgba(255,255,255,.12),inset 0 0 calc(6*var(--mpill-u)) calc(2*var(--mpill-u)) rgba(255,255,255,.55),inset 0 0 calc(2*var(--mpill-u)) 0 rgba(255,255,255,.67)}
:where(.mpill-glass>.mpill-piece[data-hover]){background:rgba(255,255,255,.35)}
:where(.mpill-glass>.mpill-cap){background:rgba(255,255,255,.8);box-shadow:inset 0 0 calc(2*var(--mpill-u)) calc(2*var(--mpill-u)) #fff,inset 0 0 0 0 rgba(255,255,255,0),inset 0 calc(-1*var(--mpill-u)) calc(2*var(--mpill-u)) 0 rgba(39,255,255,.32)}
:where(.mpill-glass>.mpill-cap[data-hover]){background:rgba(255,255,255,.95)}
:where(.mpill-item){-webkit-appearance:none;appearance:none;box-sizing:border-box;margin:0;border:0;background:none;color:#fff;font:inherit;line-height:1;white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:.5em;padding:0 calc(16.5*var(--mpill-u));text-decoration:none;border-radius:9999px;outline-offset:2px}
:where(.mpill-item:focus-visible){outline:2px solid currentColor}
:where(.mpill-item.mpill-round){padding:0}
:where([data-pill-look=glass]>.mpill-item){text-shadow:0 1px 1px rgba(0,0,0,.15)}
:where([data-pill-look=glass]>.mpill-round){color:#1a1a1a;text-shadow:none}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  const saved = [el, ...states.flatMap((s) => [s.node, ...s.items])].map((n) => [n, n.getAttribute("style")]);
  const count = Math.max(...states.map((s) => s.items.length)) - 1; // tyle podłużnych części rysujemy zawsze
  el.classList.add("mpill");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";

  // ---------- tło i ruchome części pod treścią ----------
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path");
  svg.setAttribute("class", "mpill-back"); svg.setAttribute("aria-hidden", "true"); svg.appendChild(path);
  svg.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible"; path.style.cssText = "fill:var(--mpill-back);stroke:none;transition:fill .3s"; // inline, żeby reguły strony dla ikon svg nie ruszyły tła
  const pieces = Array.from({ length: count + 1 }, (_, i) => { const p = document.createElement("i"); p.className = "mpill-piece" + (i === count ? " mpill-cap" : ""); p.setAttribute("aria-hidden", "true"); return p; });
  el.prepend(svg, ...pieces);
  states.forEach((s) => {
    Object.assign(s.node.style, { position: "absolute", left: "0", top: "0", width: "100%", height: "100%", display: "block" });
    s.items.forEach((it, i) => {
      it.classList.add("mpill-item"); if (i === s.items.length - 1) it.classList.add("mpill-round");
      Object.assign(it.style, { position: "absolute", left: "0", top: "0" });
    });
  });

  // ---------- pomiar: docelowy układ każdego stanu, rozpisany na tę samą liczbę części ----------
  let U = 1, H = 0, h = 0, layouts = [], full = 0;
  function measure() {
    U = parseFloat(getComputedStyle(el).fontSize) / 14; H = 34.6133 * U; h = 28 * U;
    const room = document.documentElement.clientWidth - o.margin * 2;
    full = 0;
    layouts = states.map((s) => {
      const n = s.items.length;
      const w = s.items.map((it, i) => { it.style.height = h + "px"; it.style.maxWidth = ""; it.style.width = i === n - 1 ? h + "px" : "max-content"; return i === n - 1 ? h : it.offsetWidth; });
      const gaps = s.items.map((it, i) => (i ? (it.hasAttribute("data-pill-gap") ? o.split : o.gap) * U : 0));
      let total = 6 * U + w.reduce((a, b) => a + b, 0) + gaps.reduce((a, b) => a + b, 0);
      if (total > room) { // za szeroko: zwęź najdłuższą część
        const i = w.indexOf(Math.max(...w)); const cut = Math.min(total - room, w[i] - h); w[i] -= cut; total -= cut;
        Object.assign(s.items[i].style, { width: w[i] + "px", overflow: "hidden", textOverflow: "ellipsis", display: "block" });
      }
      full = Math.max(full, total);
      let x = -total / 2 + 3 * U; // wszystko liczone od środka
      const own = w.map((v, i) => { x += gaps[i]; const r = [x, x + v]; x += v; return r; });
      return { total, own, gaps, n };
    });
    const max = Math.max(...layouts.map((l) => l.n - 1));
    // stan z mniejszą liczbą części: pierwsza część dzieli się na kilka zlanych (odstęp = minus wysokość)
    layouts.forEach((l) => {
      const extra = max - (l.n - 1), rich = layouts.find((q) => q.n - 1 === max);
      l.from = l.own.map((_, i) => (i ? i + extra : 0)); l.to = l.own.map((_, i) => i + extra); // które części należą do której treści
      l.pieces = []; l.links = [];
      const [a, b] = l.own[0], span = rich.own[extra][1] - rich.own[0][0];
      for (let i = 0; i <= extra; i++) {
        const cut = (k) => a + ((k < 0 ? 0 : k >= extra ? span : (rich.own[k][1] + rich.own[k + 1][0]) / 2 - rich.own[0][0]) / span) * (b - a);
        l.pieces.push([i ? cut(i - 1) - h / 2 : a, i < extra ? cut(i) + h / 2 : b]);
        if (i) l.links.push({ depth: 0, hole: 0, gap: -H, join: 1 });
      }
      for (let i = 1; i < l.n; i++) { l.pieces.push(l.own[i]); const hole = l.gaps[i] > o.gap * U + 0.01; l.links.push({ depth: hole ? 0 : 1, hole: hole ? 1 : 0, gap: hole ? l.gaps[i] - 6 * U : -H, join: 0 }); }
    });
    el.style.width = full + "px";
  }

  // ---------- obrys tła: prostokąt o pełnych rogach z przewężeniem na każdej granicy ----------
  const f = (v) => v.toFixed(2);
  function outline(x0, x1, necks) {
    const r = H / 2, s = U, top = [], bottom = [];
    const pts = [[5.5191, 0, 10.4344, 2.5835, 13.6033, 6.6071], [14.7599, 8.0757, 17.787, 8.0757, 18.9436, 6.6071], [22.1127, 2.5835, 27.0286, 0, 32.5475, 0]];
    necks.forEach(({ x, d }) => {
      if (d < 0.01) return;
      const l = x - 16.27375 * s;
      top.push(`L${f(l)} 0` + pts.map((p) => "C" + p.map((v, i) => f(i % 2 ? v * s * d : l + v * s)).join(" ")).join(""));
      bottom.unshift(`L${f(l + 32.5475 * s)} ${f(H)}` + pts.map((p) => "C" + p.map((v, i) => f(i % 2 ? H - v * s * d : l + (32.5475 - v) * s)).join(" ")).join(""));
    });
    return `M${f(x0 + r)} 0${top.join("")}L${f(x1 - r)} 0A${f(r)} ${f(r)} 0 0 1 ${f(x1 - r)} ${f(H)}${bottom.join("")}L${f(x0 + r)} ${f(H)}A${f(r)} ${f(r)} 0 0 1 ${f(x0 + r)} 0Z`;
  }

  // ---------- sprężyny: c[i] mówi, jak bardzo minęliśmy granicę między stanem i oraz i+1 ----------
  const spring = states.slice(1).map(() => ({ x: 0, v: 0, to: 0 }));
  const clamp = (v) => Math.max(0, Math.min(1, v));
  let current = -1, manual = -1, glass = null, spots = [];

  function render() {
    const c = [1, ...spring.map((s) => s.x), 0];
    const weight = states.map((_, i) => c[i] - c[i + 1]);
    const mix = (pick) => layouts.reduce((sum, l, i) => sum + weight[i] * pick(l), 0);
    const P = pieces.map((_, i) => [mix((l) => l.pieces[i][0]), mix((l) => l.pieces[i][1])]);
    const mid = full / 2, pad = 3 * U, y = (H - h) / 2;
    let head = 0; // części zlane w całości rysuje jedna (inaczej szkło miałoby widoczne zakładki)
    pieces.forEach((p, i) => {
      const joined = i > 0 && mix((l) => l.links[i - 1].join) > 0.998;
      p.style.visibility = joined ? "hidden" : "";
      if (joined) { pieces[head].style.width = f(P[i][1] - P[head][0]) + "px"; return; }
      head = i;
      p.style.transform = `translate(${f(mid + P[i][0])}px,${f(y)}px)`; p.style.width = f(P[i][1] - P[i][0]) + "px"; p.style.height = f(h) + "px";
    });
    // tło: kształt pęka tam, gdzie rośnie prawdziwa przerwa
    let d = "", start = mid + P[0][0] - pad, necks = [];
    for (let i = 1; i <= count; i++) {
      const link = { depth: mix((l) => l.links[i - 1].depth), hole: mix((l) => l.links[i - 1].hole), gap: mix((l) => l.links[i - 1].gap) };
      const x = mid + (P[i - 1][1] + P[i][0]) / 2;
      if (link.hole > 0.002) { d += outline(start, x - link.gap / 2, necks); start = x + link.gap / 2; necks = []; } else necks.push({ x, d: clamp(link.depth) });
    }
    path.setAttribute("d", d + outline(start, mid + P[count][1] + pad, necks));

    states.forEach((s, i) => {
      const inn = i ? 1 - Math.pow(1 - clamp((c[i] - 0.25) / 0.75), 3) : 1, out = i < states.length - 1 ? 1 - clamp((c[i + 1] - 0.1) / 0.25) : 1;
      const vis = inn * out, l = layouts[i];
      s.node.style.visibility = vis < 0.005 ? "hidden" : "";
      if (vis < 0.005) return;
      s.items.forEach((it, k) => {
        const last = k === l.n - 1, a = P[l.from[k]][0], b = P[l.to[k]][1], w = l.own[k][1] - l.own[k][0], cx = (a + b) / 2;
        const inset = Math.max(0, (w - (b - a)) / 2);
        it.style.transform = `translate(${f(mid + cx - w / 2)}px,${f(y)}px)` + (last && vis < 0.995 ? ` scale(${f(0.25 + 0.75 * vis)})` : "");
        it.style.opacity = vis.toFixed(3);
        it.style.filter = vis > 0.995 ? "" : `blur(${f((1 - vis) * o.blur * U)}px)`;
        it.style.clipPath = inset > 0.3 ? `inset(0 ${f(inset)}px round ${f(h / 2)}px)` : "";
      });
    });
  }

  // ---------- pętla działa tylko w czasie ruchu ----------
  let raf = 0, last = 0;
  function frame(now) {
    raf = 0;
    let dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60), moving = false;
    last = now;
    const w = (2 * Math.PI) / o.response;
    for (; dt > 0; dt -= 1 / 240) { const q = Math.min(dt, 1 / 240); spring.forEach((s) => { s.v += (w * w * (s.to - s.x) - 2 * w * s.v) * q; s.x += s.v * q; }); }
    spring.forEach((s) => { if (Math.abs(s.to - s.x) < 0.0004 && Math.abs(s.v) < 0.004) { s.x = s.to; s.v = 0; } else moving = true; });
    render();
    if (moving) raf = requestAnimationFrame(frame); else last = 0;
  }
  function target(i, instant) {
    if (i === current) return;
    current = i;
    spring.forEach((s, k) => { s.to = k < i ? 1 : 0; });
    states.forEach((s, k) => { s.node.inert = k !== i; s.node.style.pointerEvents = k === i ? "auto" : "none"; });
    if (glass !== states[i].glass) { glass = states[i].glass; el.classList.toggle("mpill-glass", glass); }
    spots.forEach((p) => p.removeAttribute("data-hover")); spots = [];
    if (instant || (reduce && reduce.matches)) { spring.forEach((s) => { s.x = s.to; s.v = 0; }); render(); } else if (!raf) raf = requestAnimationFrame(frame);
    if (o.onChange && !instant) o.onChange(states[i].name);
  }

  // ---------- przewijanie ----------
  const position = () => (o.scroller === window ? window.scrollY : o.scroller.scrollTop);
  function onScroll(instant) {
    if (manual < 0) target(position() > o.dockAt ? 1 : 0, instant === true);
    if (o.hideNear) { const v = 1 - clamp((window.innerHeight - 72 - o.hideNear.getBoundingClientRect().top) / 64); el.style.opacity = v; el.style.visibility = v ? "" : "hidden"; }
  }

  // ---------- najazd i naciśnięcie ----------
  const itemAt = (e) => { const it = e.target.closest && e.target.closest(".mpill-item"); if (!it) return null; const k = states[current].items.indexOf(it); return k < 0 ? null : { it, k }; };
  const own = (k) => { const l = layouts[current]; return pieces.slice(l.from[k], l.to[k] + 1); };
  const onOver = (e) => { const t = itemAt(e); spots.forEach((p) => p.removeAttribute("data-hover")); spots = t && e.pointerType !== "touch" ? own(t.k) : []; spots.forEach((p) => p.setAttribute("data-hover", "")); };
  const onLeave = () => { spots.forEach((p) => p.removeAttribute("data-hover")); spots = []; };
  const PRESS = { duration: 150, easing: "cubic-bezier(.23,1,.32,1)", fill: "forwards", composite: "add" };
  let pressed = [];
  const release = () => { pressed.forEach((a) => a.reverse()); pressed.forEach((a) => { a.onfinish = () => a.cancel(); }); pressed = []; };
  const onDown = (e) => {
    const t = itemAt(e); if (!t || (reduce && reduce.matches)) return;
    release();
    pressed = [...own(t.k), svg].map((p, i, all) => p.animate([{ transform: "scale(1)" }, { transform: `scale(${i === all.length - 1 ? 0.985 : 0.96})` }], PRESS));
  };
  el.addEventListener("pointerover", onOver); el.addEventListener("pointerleave", onLeave); el.addEventListener("pointerdown", onDown);
  window.addEventListener("pointerup", release); window.addEventListener("pointercancel", release);

  const relayout = () => { measure(); render(); };
  o.scroller.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", relayout);
  if (document.fonts) { document.fonts.ready.then(() => { if (current >= 0) relayout(); }); if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", relayout); }
  measure();
  onScroll(true);

  return {
    /** przejdź do stanu o podanej nazwie i zostań w nim */
    go(name) { const i = states.findIndex((s) => s.name === name); if (i < 0) { console.warn(`morphPill: nie ma stanu „${name}”.`); return; } manual = i; target(i); },
    /** oddaj sterowanie przewijaniu */
    auto() { manual = -1; onScroll(); },
    /** wywołaj po zmianie tekstu w pigułce */
    refresh: relayout,
    get state() { return states[current].name; },
    destroy() {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerover", onOver); el.removeEventListener("pointerleave", onLeave); el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", release); window.removeEventListener("pointercancel", release); window.removeEventListener("resize", relayout);
      o.scroller.removeEventListener("scroll", onScroll);
      if (document.fonts && document.fonts.removeEventListener) document.fonts.removeEventListener("loadingdone", relayout);
      svg.remove(); pieces.forEach((p) => p.remove());
      states.forEach((s) => { s.node.inert = false; s.items.forEach((it) => it.classList.remove("mpill-item", "mpill-round")); });
      el.classList.remove("mpill", "mpill-glass");
      saved.forEach(([n, css]) => (css === null ? n.removeAttribute("style") : n.setAttribute("style", css)));
      st.dataset.uses = +st.dataset.uses - 1; if (st.dataset.uses < 1) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { morphPill };
