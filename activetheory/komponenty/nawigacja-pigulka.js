/**
 * Pigułka nawigacji
 * Ciemna, półprzezroczysta pigułka z linkami, pod którą świeci mieniąca się poświata ze spływającymi kreskami; najechanie jednego linku przygasza pozostałe.
 *
 * Użycie:
 *   <nav id="menu"><a href="/prace">Prace</a><a href="/kontakt">Kontakt</a></nav>
 *   <script src="nawigacja-pigulka.js"></script>
 *   <script>glowPill(document.getElementById("menu"));</script>
 *
 * Linki zostają zwykłymi linkami HTML (klawiatura, czytniki ekranu, wyszukiwarki). Kolor biorą z pigułki
 * (ustaw color na elemencie menu), a krój, odstępy i wielkość z Twojego CSS. Poświata to płótno 2D
 * pod pigułką. Pigułka jest ciemna, więc najlepiej wygląda na ciemnym tle; kolory zmienisz w opcjach.
 *
 * Zależności: brak. Jeden plik.
 */
function glowPill(el, options) {
  const o = Object.assign(
    {
      fill: "rgba(17,17,17,.7)", // wnętrze pigułki (w oryginale #111111 z kryciem 0,7)
      border: "rgba(210,255,240,.22)", // cienka ramka pigułki
      glow: "#a6ffe6", // barwa poświaty (w oryginale RGB 0,65 1,0 0,9)
      hueShift: 0.12, // jak mocno barwa poświaty pływa po kole barw (0..0,5)
      intensity: 1, // ogólna siła poświaty
      streaks: 26, // ile spływających kresek pod pigułką (0 wyłącza)
      hoverBoost: 0.26, // o ile rośnie poświata przy najechaniu (w oryginale uHover do 0,26)
      dim: 0.4, // krycie linków, na które nie wskazuje kursor
      separator: true, // pozioma kreska między pierwszym a drugim linkiem
      speed: 1, // tempo falowania barwy
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "atpill";

  // ---------- style ----------
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById(`${P}-style`);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = `${P}-style`;
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.${P}){position:relative;isolation:isolate;display:inline-flex;align-items:center;gap:1.1em;padding:.85em 1.6em;border-radius:999px;--${P}-now:1}
:where(.${P})::after{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;background:var(--${P}-fill);box-shadow:inset 0 0 0 1px var(--${P}-border);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
:where(.${P}>a,.${P}>button){background:none;border:0;font:inherit;cursor:pointer;white-space:nowrap}
:where(.${P}.${P}--hover>a:not(.${P}--on),.${P}.${P}--hover>button:not(.${P}--on)){--${P}-now:var(--${P}-dim)}
:where(.${P}__sep){width:2.6em;height:1px;background:currentColor;opacity:.55;flex:none}
:where(.${P}__glow){position:absolute;z-index:-1;pointer-events:none}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);
  // to, bez czego efekt nie działa, idzie wprost na element: reguły strony (button{…}, *{transition:…}) tego nie ruszą
  const before = new Map();
  const pin = (node, css) => { if (!before.has(node)) before.set(node, node.getAttribute("style")); for (const k in css) node.style.setProperty(k, css[k]); };
  const unpin = () => before.forEach((v, node) => { if (node.getAttribute("style") !== v) { if (v === null) node.removeAttribute("style"); else node.setAttribute("style", v); } });

  const elStyle = el.getAttribute("style");
  el.classList.add(P);
  if (getComputedStyle(el).position === "static") el.style.position = "relative"; // poświata leży pod pigułką, więc nav{position:static} strony by ją zgubiło
  el.style.setProperty(`--${P}-fill`, o.fill);
  el.style.setProperty(`--${P}-border`, o.border);
  el.style.setProperty(`--${P}-dim`, o.dim);
  const links = [...el.children].filter((c) => c.matches("a,button"));
  links.forEach((l) => pin(l, { color: "inherit", "text-decoration": "none", opacity: `var(--${P}-now)`, transition: "opacity .35s ease-out" }));
  let sep = null;
  if (o.separator && links.length > 1) {
    sep = document.createElement("atpill-sep"); // własny znacznik: reguły span{…} strony go nie dotyczą
    sep.className = `${P}__sep`; sep.setAttribute("aria-hidden", "true");
    links[0].after(sep);
  }

  const canvas = document.createElement("canvas");
  canvas.className = `${P}__glow`; canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;z-index:-1;max-width:none;max-height:none;transition:none";
  el.prepend(canvas); // płótno przed wnętrzem pigułki (::after), więc wnętrze przykrywa środek poświaty
  const ctx = canvas.getContext("2d");

  // ---------- barwy ----------
  const toRgb = (c) => { const t = document.createElement("canvas").getContext("2d"); t.fillStyle = c; const h = t.fillStyle; if (h[0] === "#") { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; } return h.match(/[\d.]+/g).slice(0, 3).map(Number); };
  function rgb2hsv([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; if (h < 0) h += 1; } return [h, mx ? d / mx : 0, mx]; }
  function hsv2rgb(h, s, v) { h = ((h % 1) + 1) % 1; const f = (n) => { const k = (n + h * 6) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5) * 255, f(3) * 255, f(1) * 255].map(Math.round); }
  let base = rgb2hsv(toRgb(o.glow));
  // szum z sum sinusów, jak w shaderze oryginału (gładki i tani)
  const noise = (x, t) => (Math.sin(x * 1.8 + t * 3) + Math.sin(x * 4.8 + t * 4.5) + Math.sin(-x * 7 + t * 1.2) + Math.sin(-x * 5 + t * 2.1)) * 0.25;

  // ---------- kreski ----------
  let streaks = [];
  const seed = () => { streaks = Array.from({ length: o.streaks }, () => ({ x: Math.random(), y: Math.random(), len: 0.15 + Math.random() * 0.35, v: 0.08 + Math.random() * 0.14, a: 0.3 + Math.random() * 0.7 })); };
  seed();

  // ---------- układ ----------
  let W = 0, H = 0, pw = 0, ph = 0, dpr = 1;
  function layout() {
    pw = el.offsetWidth; ph = el.offsetHeight;
    if (!pw || !ph) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.round(pw * 1.5); H = Math.round(ph * 3.2);
    Object.assign(canvas.style, { width: W + "px", height: H + "px", left: (pw - W) / 2 + "px", top: -ph * 0.6 + "px" });
    canvas.width = W * dpr; canvas.height = H * dpr;
    draw(performance.now());
  }

  // ---------- najazd ----------
  let hover = 0, hoverTarget = 0, forced = null;
  function setOn(link) {
    links.forEach((l) => l.classList.toggle(`${P}--on`, l === link));
    el.classList.toggle(`${P}--hover`, !!link);
    hoverTarget = link ? 1 : 0;
    wake();
  }
  const enter = (e) => { if (forced === null) setOn(e.currentTarget); };
  const leave = () => { if (forced === null) setOn(null); };
  links.forEach((l) => { l.addEventListener("pointerenter", enter); l.addEventListener("pointerleave", leave); l.addEventListener("focus", enter); l.addEventListener("blur", leave); });

  // ---------- rysowanie ----------
  function draw(now) {
    if (!W) return;
    const t = (now / 1000) * o.speed;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const ox = (W - pw) / 2, oy = ph * 0.6; // lewy górny róg pigułki na płótnie
    const cx = W / 2, cy = oy + ph; // środek poświaty: dolna krawędź pigułki
    const k = o.intensity * (1 + hover * o.hoverBoost);
    ctx.globalCompositeOperation = "lighter";

    // plama światła: kilka nachodzących elips, każda z własną barwą z szumu
    const n = 7;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const x = ox + pw * (0.1 + u * 0.8);
      const hue = base[0] + noise(u * 2 - t * 0.05, t * 0.05) * o.hueShift;
      const [r, g, b] = hsv2rgb(hue, base[1], base[2]);
      const rx = pw * 0.32, ry = ph * 0.9;
      const edge = 1 - Math.abs(u - 0.5) * 1.1;
      ctx.save();
      ctx.translate(x, cy + ph * 0.05); ctx.scale(rx / ry, 1);
      const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, ry);
      gr.addColorStop(0, `rgba(${r},${g},${b},${0.32 * k * edge})`);
      gr.addColorStop(0.35, `rgba(${r},${g},${b},${0.14 * k * edge})`);
      gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, ry, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // jasna krawędź tuż pod pigułką
    const [r0, g0, b0] = hsv2rgb(base[0] + noise(-t * 0.05, t * 0.04) * o.hueShift, base[1] * 0.6, 1);
    const lg = ctx.createLinearGradient(ox, 0, ox + pw, 0);
    lg.addColorStop(0, `rgba(${r0},${g0},${b0},0)`);
    lg.addColorStop(0.5, `rgba(${r0},${g0},${b0},${0.75 * k})`);
    lg.addColorStop(1, `rgba(${r0},${g0},${b0},0)`);
    ctx.strokeStyle = lg; ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(ox + 0.5, oy + 0.5, pw - 1, ph - 1, ph / 2); else ctx.rect(ox, oy, pw, ph);
    ctx.stroke();

    // spływające kreski: cienkie pionowe linie, wygaszane z odległością od środka poświaty
    ctx.lineWidth = 1;
    for (const s of streaks) {
      s.y += s.v * 0.016 * o.speed;
      if (s.y > 1.2) { s.y = -0.1; s.x = Math.random(); }
      const x = ox + pw * (0.12 + s.x * 0.76);
      const y0 = cy + s.y * ph * 1.6, y1 = y0 + s.len * ph;
      const dx = (x - cx) / (pw * 0.45), dy = (y0 - cy) / (ph * 1.5);
      const m = Math.max(0, 1 - Math.hypot(dx, dy));
      if (m <= 0) continue;
      const [r, g, b] = hsv2rgb(base[0] + noise(s.x * 3, t * 0.05) * o.hueShift, base[1] * 0.5, 1);
      const sg = ctx.createLinearGradient(0, y0, 0, y1);
      sg.addColorStop(0, `rgba(${r},${g},${b},0)`);
      sg.addColorStop(0.5, `rgba(${r},${g},${b},${0.55 * s.a * m * k})`);
      sg.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.strokeStyle = sg; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  // ---------- pętla ----------
  let raf = 0, visible = true, last = 0, dead = false;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
    hover += (hoverTarget - hover) * Math.min(1, dt * 6);
    draw(now);
    if (visible && !reduce) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (reduce) { hover = hoverTarget; draw(performance.now()); return; } if (!raf && visible) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(layout); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout(); wake();

  return {
    // podświetl link o danym numerze z kodu (null wraca do sterowania kursorem)
    highlight(i) { forced = i == null ? null : i; setOn(i == null ? null : links[i]); },
    set(next) { Object.assign(o, next); base = rgb2hsv(toRgb(o.glow)); el.style.setProperty(`--${P}-fill`, o.fill); el.style.setProperty(`--${P}-border`, o.border); el.style.setProperty(`--${P}-dim`, o.dim); if (next && "streaks" in next) seed(); wake(); },
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      links.forEach((l) => { l.removeEventListener("pointerenter", enter); l.removeEventListener("pointerleave", leave); l.removeEventListener("focus", enter); l.removeEventListener("blur", leave); l.classList.remove(`${P}--on`); });
      canvas.remove(); if (sep) sep.remove(); unpin();
      el.classList.remove(P, `${P}--hover`);
      [el, ...links].forEach((n) => { if (!n.getAttribute("class")) n.removeAttribute("class"); });
      if (el.getAttribute("style") !== elStyle) { if (elStyle === null) el.removeAttribute("style"); else el.setAttribute("style", elStyle); } // odczyt przed usunięciem: bez niego Chrome zostawia puste style=""
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { glowPill };
