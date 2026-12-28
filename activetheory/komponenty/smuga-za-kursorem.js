/**
 * Smuga za kursorem
 * Za myszą ciągnie się warkocz krótkich świetlnych kresek, które układają się w łuk drogi kursora i gasną od ogona.
 *
 * Użycie:
 *   <div id="scena" style="height:400px;background:#141414"></div>
 *   <script src="smuga-za-kursorem.js"></script>
 *   <script>cursorTrail(document.getElementById("scena"));</script>
 *
 * Mechanizm: zbiór łańcuchów po 12 punktów. Nowy łańcuch rodzi się przy kursorze, jego głowa leci
 * z prędkością myszy i dryfuje w polu wirowym (szum curl), a każdy kolejny punkt dogania poprzedni
 * (lerp 0,2). Łańcuch rysowany jest jako cienka rurka, której barwa zmienia się wzdłuż długości.
 * Płótno 2D nałożone na element. Na jasnym tle ustaw blend: "source-over" i ciemniejsze kolory.
 * Przy włączonym „ogranicz ruch” w systemie nic się nie rysuje.
 *
 * Zależności: brak. Jeden plik.
 */
function cursorTrail(el, options) {
  const o = Object.assign(
    {
      colors: ["#ffffff", "#c9b6ff", "#ff7cc6"], // barwa wzdłuż łańcucha: od głowy do ogona
      segments: 12, // punktów w łańcuchu
      lerp: 0.2, // jak szybko punkt dogania poprzedni (na klatkę 60 Hz)
      maxChains: 320, // ile łańcuchów żyje naraz
      spawnPerPx: 0.22, // ile nowych łańcuchów na piksel drogi kursora
      spread: 18, // rozrzut miejsc narodzin wokół kursora w px
      velocity: 0.14, // ile prędkości myszy dostaje głowa
      maxSpeed: 4, // górna granica prędkości głowy w px na klatkę
      drag: 0.94, // hamowanie głowy na klatkę
      curlScale: 0.5, // skala pola wirowego (mniej = większe wiry)
      curlSpeed: 5, // tempo zmian pola wirowego
      curlForce: 1.1, // jak mocno pole wirowe znosi głowę (px na klatkę)
      life: 1.3, // czas życia łańcucha w sekundach (losowo od 60 do 100%)
      width: 2.2, // grubość rurki w px
      glow: 3.2, // mnożnik szerokości poświaty wokół rurki; 0 = bez poświaty
      blend: "lighter", // "lighter" na ciemne tło, "source-over" na jasne
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none" });
  el.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  let W = 1, H = 1, dpr = 1;
  function resize() {
    const r = el.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wake();
  }

  // ---------- paleta wzdłuż łańcucha ----------
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  let ramp = [];
  function buildRamp() {
    const c = o.colors.map(hex), n = o.segments;
    ramp = [];
    for (let i = 0; i < n; i++) {
      const t = (i / Math.max(1, n - 1)) * (c.length - 1), k = Math.min(c.length - 2, Math.floor(t)), f = t - k;
      const a = c[k], b = c[Math.min(c.length - 1, k + 1)];
      ramp.push([0, 1, 2].map((j) => Math.round(a[j] + (b[j] - a[j]) * f)));
    }
  }
  buildRamp();

  // ---------- pole wirowe: curl z gładkiego szumu ----------
  function psi(x, y, t) {
    return Math.sin(x * 1.7 + t) * Math.cos(y * 1.3 - t * 0.7) + 0.6 * Math.sin((x + y) * 0.9 + t * 1.3) + 0.35 * Math.cos(x * 2.9 - y * 2.3 - t * 0.5);
  }
  function curl(x, y, t) {
    const e = 0.01, s = (o.curlScale * 0.01);
    const X = x * s, Y = y * s;
    const dy = (psi(X, Y + e, t) - psi(X, Y - e, t)) / (2 * e);
    const dx = (psi(X + e, Y, t) - psi(X - e, Y, t)) / (2 * e);
    return [dy, -dx];
  }

  // ---------- łańcuchy ----------
  const chains = [];
  function spawn(x, y, vx, vy) {
    if (chains.length >= o.maxChains) chains.shift();
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * o.spread;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    const pts = new Float32Array(o.segments * 2);
    for (let i = 0; i < o.segments; i++) { pts[i * 2] = px; pts[i * 2 + 1] = py; }
    const k = o.velocity * (0.45 + Math.random() * 0.75);
    let hx = vx * k + (Math.random() - 0.5) * 0.8, hy = vy * k + (Math.random() - 0.5) * 0.8;
    const sp = Math.hypot(hx, hy);
    if (sp > o.maxSpeed) { hx *= o.maxSpeed / sp; hy *= o.maxSpeed / sp; }
    const life = o.life * (0.6 + Math.random() * 0.4);
    chains.push({ pts, vx: hx, vy: hy, life, max: life, w: 0.55 + Math.random() * 0.9 });
  }

  let mouse = null, prev = null, time = 0;
  function feed(x, y) {
    mouse = [x, y];
    wake();
  }
  const onMove = (e) => {
    const r = el.getBoundingClientRect();
    feed(e.clientX - r.left, e.clientY - r.top);
  };
  const onLeave = () => { mouse = prev = null; };
  el.addEventListener("pointermove", onMove, { passive: true });
  el.addEventListener("pointerleave", onLeave);

  function step(dt) {
    const f = dt * 60; // 1 = klatka 60 Hz
    time += dt;
    if (mouse) {
      if (prev) {
        const dx = mouse[0] - prev[0], dy = mouse[1] - prev[1], d = Math.hypot(dx, dy);
        let n = d * o.spawnPerPx, i = 0;
        // ułamek zamieniamy na szansę, żeby wolny ruch też coś rodził
        n = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
        n = Math.min(n, 24);
        for (; i < n; i++) { const t = Math.random(); spawn(prev[0] + dx * t, prev[1] + dy * t, dx / f, dy / f); }
      }
      prev = mouse.slice();
    }
    const lerp = 1 - Math.pow(1 - o.lerp, f), drag = Math.pow(o.drag, f), ts = time * o.curlSpeed * 0.1;
    for (let c = chains.length - 1; c >= 0; c--) {
      const ch = chains[c];
      ch.life -= dt;
      if (ch.life <= 0) { chains.splice(c, 1); continue; }
      const p = ch.pts;
      const cu = curl(p[0], p[1], ts);
      ch.vx *= drag; ch.vy *= drag;
      p[0] += (ch.vx + cu[0] * o.curlForce) * f;
      p[1] += (ch.vy + cu[1] * o.curlForce) * f;
      for (let i = 1; i < o.segments; i++) {
        p[i * 2] += (p[i * 2 - 2] - p[i * 2]) * lerp;
        p[i * 2 + 1] += (p[i * 2 - 1] - p[i * 2 + 1]) * lerp;
      }
    }
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = o.blend;
    ctx.lineCap = "round";
    const n = o.segments;
    for (const ch of chains) {
      const lf = ch.life / ch.max; // 1 przy narodzinach, 0 na końcu
      const born = Math.min(1, (1 - lf) * 8); // szybkie pojawienie
      // gaśnięcie od ogona: pod koniec życia znikają kolejne odcinki od tyłu
      const cut = Math.min(1, lf / 0.35);
      const shown = Math.max(1, Math.round((n - 1) * cut));
      const p = ch.pts;
      const alpha = born * (0.35 + 0.65 * cut);
      // poświata: jedna łamana na cały łańcuch, żeby łączenia nie dawały jasnych kropek
      if (o.glow > 0 && shown > 1) {
        const [r, g, b] = ramp[Math.floor(n / 2)];
        ctx.lineCap = "round";
        ctx.strokeStyle = `rgba(${r},${g},${b},${(alpha * 0.13).toFixed(3)})`;
        ctx.lineWidth = o.width * ch.w * o.glow;
        ctx.beginPath(); ctx.moveTo(p[0], p[1]);
        for (let i = 1; i <= shown; i++) ctx.lineTo(p[i * 2], p[i * 2 + 1]);
        ctx.stroke();
      }
      ctx.lineCap = "butt";
      for (let i = 0; i < shown; i++) {
        const x0 = p[i * 2], y0 = p[i * 2 + 1], x1 = p[i * 2 + 2], y1 = p[i * 2 + 3];
        if (Math.abs(x1 - x0) + Math.abs(y1 - y0) < 0.05) continue;
        const along = i / (n - 1);
        const taper = Math.sin(Math.PI * (0.15 + along * 0.85)) * 0.8 + 0.2; // grubsza w środku, cienka na końcach
        const a = alpha * (1 - along * 0.45) * 0.85;
        const [r, g, b] = ramp[i];
        ctx.strokeStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
        ctx.lineWidth = o.width * ch.w * taper;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = "source-over";
  }

  let raf = 0, visible = true, last = 0, idleSince = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    step(dt);
    draw();
    const moving = mouse && prev && (mouse[0] !== prev[0] || mouse[1] !== prev[1]);
    if (chains.length || moving) idleSince = now;
    // ruch myszy zgłasza feed(); bez łańcuchów i ruchu przez 0,3 s pętla staje
    if (visible && now - idleSince < 300) raf = requestAnimationFrame(frame);
    else { last = 0; prev = null; }
  }
  function wake() { if (!reduce && !raf && visible) { idleSince = performance.now(); raf = requestAnimationFrame(frame); } }

  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  resize();

  return {
    // ręczne sterowanie (np. animacja w pokazie): współrzędne w px względem elementu
    moveTo(x, y) { feed(x, y); },
    set(next) { Object.assign(o, next); buildRamp(); wake(); },
    clear() { chains.length = 0; draw(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      canvas.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { cursorTrail };
