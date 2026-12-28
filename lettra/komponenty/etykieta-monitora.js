/**
 * Etykieta monitora
 * Najechanie na mały ekran rozjaśnia go, kładzie łunę na obudowie i pokazuje przy kursorze etykietę, która z rozpędem przechyla się tak jak ten ekran.
 *
 * Użycie:
 *   <div id="sterta" style="position:relative;height:420px;background:#241a14">
 *     <div data-tv style="position:absolute;left:12%;top:80px;padding:22px;background:#7a4a26;border-radius:18px;transform:rotate(6deg)"><a data-tv-screen data-tv-label="Do sadu" href="#sad" style="display:block;width:200px;height:150px;border-radius:14px;background:#c2410c"></a></div>
 *     <div data-tv style="position:absolute;left:55%;top:110px;padding:22px;background:#3a2c24;border-radius:18px;transform:rotate(-5deg)"><a data-tv-screen data-tv-label="Nad staw" href="#staw" style="display:block;width:220px;height:140px;border-radius:14px;background:#0f7a55"></a></div>
 *   </div>
 *   <script src="etykieta-monitora.js"></script>
 *   <script>monitorTips(document.getElementById("sterta"));</script>
 *
 * data-tv to obudowa, w niej jeden element data-tv-screen (odnośnik albo przycisk) z napisem etykiety w data-tv-label.
 * Obudowę możesz obrócić dowolnym transform, także 3D: komponent co klatkę mierzy, pod jakim kątem ekran widać, i taki kąt dostaje etykieta.
 * Etykieta stoi po lewej od kursora dla ekranów z lewej połowy i po prawej dla prawych; data-tv-side="left" albo "right" to zmienia.
 * Kolor łuny to średni kolor obrazka albo płótna w ekranie, tła ekranu lub atrybut data-tv-glow="#rrggbb" (obrazki z obcej domeny wymagają atrybutu).
 * Cała sterta pochyla się za myszą. Domyślnie obraca się sam element główny, a gdy ma dziecko z data-tv-stack, to tylko ono (tło zostaje).
 * Dla głębi daj częściom translateZ() w transform. Ujemne wartości (w głąb) wymagają osobnego data-tv-stack, inaczej kursor nie trafi w ekran,
 * a części wychodzące poza okno trzymaj właśnie z ujemnym translateZ(), bo wysunięte do przodu przeglądarka potrafi przyciąć. Etykieta wychodzi poza element, więc nie dawaj mu overflow:hidden, jeśli ekrany stoją przy brzegu.
 * Na dotyku etykiety nie ma, odnośniki działają zwyczajnie; z klawiatury etykieta staje na środku ekranu. Kolory i krój etykiety: CSS dla .mtip-label.
 * Przy „ogranicz ruch” nic się nie pochyla, a etykieta pojawia się od razu pod kątem. Zależności: brak.
 */
function monitorTips(el, options) {
  const o = Object.assign(
    {
      brighten: 1.29, // jasność ekranu pod kursorem
      glow: 0.31, // siła łuny na obudowie, od 0 do 1
      glowReach: 0.15, // zasięg łuny w wysokościach ekranu
      follow: 12, // jak szybko jasność i łuna dochodzą do celu (na sekundę)
      sway: 7, // największe pochylenie sterty w stopniach
      swayPitch: 0.35, // jaka część pochylenia idzie w górę i w dół
      stiffness: 9, damping: 2.7, // sprężyna pochylenia: mniejsze tłumienie to dłuższe bujanie
      perspective: 1600, // odległość patrzenia w px
      gap: 6, // odstęp etykiety nad kursorem w px
      arrow: "↑", // znak za napisem, "" wyłącza
      onHover: null, // funkcja(element ekranu albo null)
    },
    options || {}
  );
  const screens = Array.from(el.querySelectorAll("[data-tv-screen]")).map((node) => ({ node, body: node.closest("[data-tv]") }));
  if (!screens.length || screens.some((s) => !s.body)) { console.warn("monitorTips: potrzebny co najmniej jeden element data-tv z elementem data-tv-screen w środku."); return { hover() {}, destroy() {} }; }

  // ---------- style: przegrywają ze stylami strony ----------
  const STYLE = "mtip-style";
  let st = document.getElementById(STYLE);
  if (!st) {
    st = document.createElement("style"); st.id = STYLE; st.dataset.uses = 0;
    st.textContent = `:where(.mtip-layer){position:fixed;left:0;top:0;width:0;height:0;z-index:70;pointer-events:none}
:where(.mtip-label){position:absolute;left:0;top:0;display:flex;align-items:center;gap:6px;box-sizing:border-box;height:32px;padding:0 12px;border:4px solid transparent;border-radius:20px;background:linear-gradient(rgba(181,181,181,.6),rgba(181,181,181,.6)) padding-box,rgba(0,0,0,.2) border-box;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);color:rgba(255,255,255,.8);font:600 14px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;text-shadow:0 .7px .7px rgba(0,0,0,.15);white-space:nowrap;opacity:0;scale:.92;transform-origin:0 0;transition:opacity .15s ease-out,scale .15s ease-out}
:where(.mtip-label[data-on]){opacity:1;scale:1;animation:mtip-tilt .4s cubic-bezier(.48,.3,.46,2.06)}
:where(.mtip-glow){position:absolute;pointer-events:none;mix-blend-mode:screen;opacity:0}
:where([data-tv-screen]){-webkit-tap-highlight-color:transparent}
@keyframes mtip-tilt{0%{rotate:0deg}}
@media (prefers-reduced-motion:reduce){:where(.mtip-label){scale:1;transition:opacity .15s ease-out}:where(.mtip-label[data-on]){animation:none}}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduce && reduce.matches;
  const stack = el.querySelector("[data-tv-stack]") || el, saved = [stack, ...screens.map((s) => s.node), ...screens.map((s) => s.body)].map((n) => [n, n.getAttribute("style")]);
  const own = getComputedStyle(stack).transform, base = own === "none" ? "" : own;
  stack.style.transformStyle = "preserve-3d";
  if (stack !== el) { stack.style.pointerEvents = "none"; screens.forEach((s) => { s.node.style.pointerEvents = "auto"; }); } // części cofnięte w głąb leżą za płaszczyzną sterty i kursor by do nich nie trafił

  // ---------- etykieta, łuna i dwa punkty pomiarowe w każdym ekranie ----------
  const layer = document.createElement("div"); layer.className = "mtip-layer"; layer.setAttribute("aria-hidden", "true"); document.body.appendChild(layer);
  screens.forEach((s) => {
    s.k = 0; s.label = document.createElement("div"); s.label.className = "mtip-label"; s.label.append(document.createTextNode(s.node.dataset.tvLabel || s.node.textContent.trim()));
    if (o.arrow) { const a = document.createElement("span"); a.textContent = o.arrow; s.label.appendChild(a); }
    if (s.node.dataset.tvLabel && !s.node.textContent.trim() && !s.node.hasAttribute("aria-label")) { s.node.setAttribute("aria-label", s.node.dataset.tvLabel); s.named = true; }
    layer.appendChild(s.label);
    if (getComputedStyle(s.body).position === "static") s.body.style.position = "relative";
    if (getComputedStyle(s.node).position === "static") s.node.style.position = "relative";
    s.marks = [0, 100].map((x) => { const m = document.createElement("i"); m.style.cssText = `position:absolute;left:${x}%;top:50%;width:0;height:0;pointer-events:none`; m.setAttribute("aria-hidden", "true"); s.node.appendChild(m); return m; });
    s.glow = document.createElement("i"); s.glow.className = "mtip-glow"; s.glow.setAttribute("aria-hidden", "true"); s.body.appendChild(s.glow);
  });
  const probe = document.createElement("canvas"); probe.width = probe.height = 6;
  function meanColor(s) {
    if (s.node.dataset.tvGlow) return s.node.dataset.tvGlow;
    const src = s.node.querySelector("canvas,img,video");
    if (src) try { const x = probe.getContext("2d", { willReadFrequently: true }); x.clearRect(0, 0, 6, 6); x.drawImage(src, 0, 0, 6, 6); const d = x.getImageData(0, 0, 6, 6).data, c = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { c[0] += d[i]; c[1] += d[i + 1]; c[2] += d[i + 2]; n++; } if (n) return `rgb(${c.map((v) => Math.round(v / n)).join(",")})`; } catch (_) {}
    const bg = getComputedStyle(s.node).backgroundColor; return bg && bg !== "rgba(0, 0, 0, 0)" ? bg : "rgb(150,190,255)";
  }
  function placeGlow(s) { // świetlista ramka dokładnie wokół ekranu, środek zostaje pusty
    let x = 0, y = 0, n = s.node; while (n && n !== s.body) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    const h = s.node.offsetHeight, r = h * o.glowReach, c = meanColor(s);
    Object.assign(s.glow.style, { left: x + "px", top: y + "px", width: s.node.offsetWidth + "px", height: h + "px", borderRadius: getComputedStyle(s.node).borderRadius, boxShadow: `0 0 ${r * 0.5}px ${r * 0.16}px ${c},0 0 ${r * 1.7}px ${r * 0.75}px ${c}` });
  }

  // ---------- ruch ----------
  let hot = null, mouse = [0, 0], byKey = false, aim = [0, 0], pos = [0, 0], vel = [0, 0], raf = 0, last = 0, visible = true;
  const angle = (s) => { const [a, b] = s.marks.map((m) => m.getBoundingClientRect()); return (Math.atan2(b.top - a.top, b.left - a.left) * 180) / Math.PI; };
  function placeLabel(s) {
    s.label.style.rotate = angle(s).toFixed(2) + "deg";
    if (byKey) { const [a, b] = s.marks.map((m) => m.getBoundingClientRect()); s.label.style.translate = `${(a.left + b.left) / 2}px ${(a.top + b.top) / 2}px`; s.label.style.transformOrigin = "0 0"; s.label.style.transform = "translate(-50%,-50%)"; return; }
    s.label.style.translate = `${mouse[0]}px ${mouse[1]}px`;
    s.label.style.transform = s.right ? `translate(14px,calc(-100% - ${o.gap}px))` : `translate(calc(4px - 100%),calc(-100% - ${o.gap}px))`;
  }
  function frame(now) {
    raf = 0; const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now; let busy = false;
    const calm = still();
    if (o.sway && !calm) {
      for (let left = dt; left > 0; left -= 1 / 240) { const q = Math.min(left, 1 / 240); for (let i = 0; i < 2; i++) { vel[i] += (o.stiffness * (aim[i] - pos[i]) - o.damping * vel[i]) * q; pos[i] += vel[i] * q; } }
      if ([0, 1].some((i) => Math.abs(aim[i] - pos[i]) > 0.01 || Math.abs(vel[i]) > 0.02)) busy = true;
      stack.style.transform = `perspective(${o.perspective}px) rotateY(${pos[0].toFixed(3)}deg) rotateX(${pos[1].toFixed(3)}deg) ${base}`;
    }
    screens.forEach((s) => {
      const to = s === hot ? 1 : 0; if (s.k === to) return;
      s.k += (to - s.k) * (1 - Math.exp(-o.follow * dt)); if (Math.abs(to - s.k) < 0.004) s.k = to; else busy = true;
      s.node.style.filter = s.k ? `brightness(${(1 + (o.brighten - 1) * s.k).toFixed(3)})` : ""; s.glow.style.opacity = (Math.min(1, o.glow * 2.2) * s.k).toFixed(3);
    });
    if (hot) placeLabel(hot);
    if (busy && visible) raf = requestAnimationFrame(frame); else last = 0;
  }
  const wake = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
  function enter(s, keyboard) {
    if (hot === s) return; if (hot) hot.label.removeAttribute("data-on");
    hot = s; byKey = !!keyboard;
    if (s) { const a = s.node.getBoundingClientRect(), b = el.getBoundingClientRect(); s.right = s.node.dataset.tvSide ? s.node.dataset.tvSide === "right" : a.left + a.width / 2 > b.left + b.width / 2; placeGlow(s); placeLabel(s); s.label.setAttribute("data-on", ""); }
    if (o.onHover) o.onHover(s ? s.node : null); wake();
  }

  // ---------- zdarzenia ----------
  const owner = (t) => screens.find((s) => t instanceof Node && s.node.contains(t)) || null;
  const onMove = (e) => {
    if (e.pointerType === "touch") return; mouse = [e.clientX, e.clientY];
    const b = el.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * 2 - 1, y = ((e.clientY - b.top) / b.height) * 2 - 1;
    aim = [Math.tanh(1.4 * x) * o.sway, -Math.tanh(1.4 * y) * o.sway * o.swayPitch];
    enter(owner(e.target)); if (hot) placeLabel(hot); wake();
  };
  const onLeave = () => { aim = [0, 0]; if (!byKey) enter(null); wake(); };
  const onFocus = (e) => { const s = owner(e.target); if (s && e.target.matches(":focus-visible")) enter(s, true); };
  const onBlur = () => { if (byKey) enter(null); };
  const links = [[el, "pointermove", onMove], [el, "pointerleave", onLeave], [el, "focusin", onFocus], [el, "focusout", onBlur]];
  links.forEach(([n, t, f]) => n.addEventListener(t, f)); const onScroll = () => { if (hot) wake(); }; window.addEventListener("scroll", onScroll, { passive: true });
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);

  return {
    /** pokaż etykietę z kodu: hover(numer ekranu, [x, y] w oknie), hover(null) chowa */
    hover(i, at) { if (at) { mouse = at; const b = el.getBoundingClientRect(); aim = [Math.tanh(1.4 * (((at[0] - b.left) / b.width) * 2 - 1)) * o.sway, -Math.tanh(1.4 * (((at[1] - b.top) / b.height) * 2 - 1)) * o.sway * o.swayPitch]; } enter(i === null || i === undefined ? null : screens[i]); if (hot) placeLabel(hot); wake(); },
    destroy() {
      cancelAnimationFrame(raf); io.disconnect(); links.forEach(([n, t, f]) => n.removeEventListener(t, f)); window.removeEventListener("scroll", onScroll);
      layer.remove(); screens.forEach((s) => { s.marks.forEach((m) => m.remove()); s.glow.remove(); if (s.named) s.node.removeAttribute("aria-label"); });
      saved.forEach(([n, css]) => (css === null ? n.removeAttribute("style") : n.setAttribute("style", css)));
      st.dataset.uses = +st.dataset.uses - 1; if (st.dataset.uses < 1) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { monitorTips };
