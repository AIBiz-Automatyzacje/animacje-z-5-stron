/**
 * Wstążka przewijania
 * Kreska w menu, która w czasie przewijania zamienia się w falującą wstążkę z trzech nitek, a po zatrzymaniu wraca do prostej linii.
 *
 * Użycie:
 *   <nav>Prace <span id="wstazka" style="display:inline-block;width:60px;height:18px"></span> Kontakt</nav>
 *   <script src="wstazka-przewijania.js"></script>
 *   <script>scrollRibbon(document.getElementById("wstazka"));</script>
 *
 * Mechanizm: prędkość przewijania (wygładzona, od −3 do 3) podnosi amplitudę fali, a położenie
 * przewijania przesuwa jej fazę, więc wstążka wije się tym mocniej, im szybciej kręci się kółkiem.
 * Trzy nitki mają fazę przesuniętą o ±0,4 × sin, dlatego splatają się i rozchodzą.
 * Opcjonalnie wygina też pigułkę menu (0,03 × prędkość). Kolor z CSS (`color` elementu).
 * Przy „ogranicz ruch” zostaje prosta kreska.
 *
 * Zależności: brak. Jeden plik.
 */
function scrollRibbon(el, options) {
  const o = Object.assign(
    {
      scroller: window, // co przewijamy: window albo element z overflow:auto
      color: null, // kolor nitek; domyślnie `color` elementu
      shimmer: "#b3ccff", // druga barwa, w którą nitki przechodzą przy mocnym ruchu; null = bez
      strands: 3, // liczba nitek
      waves: 6, // ile radianów fali na szerokość (× x)
      maxAmplitude: 0.38, // największe wychylenie (ułamek wysokości elementu)
      sensitivity: 0.05, // ile px przewinięcia na klatkę daje prędkość 1
      maxVelocity: 3, // granica prędkości (jak uScrollDelta w oryginale)
      calm: 0.94, // wygaszanie prędkości na klatkę 60 Hz
      thickness: 1.6, // grubość nitki w środku w px
      pill: null, // element pigułki do lekkiego wygięcia; null = bez
      bend: 0.03, // siła wygięcia pigułki × prędkość
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { display: "block", width: "100%", height: "100%", pointerEvents: "none" });
  el.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  let W = 1, H = 1, dpr = 1;
  function resize() {
    const r = el.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    draw();
  }

  const target = o.scroller === window ? window : o.scroller;
  const pos = () => (target === window ? window.scrollY : target.scrollTop);
  let lastPos = pos(), velocity = 0, amp = 0, phase = 0, time = 0;
  const onScroll = () => wake();
  target.addEventListener("scroll", onScroll, { passive: true });

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const base = o.color || getComputedStyle(el).color;
    const n = 48, mid = H / 2;
    for (let s = 0; s < o.strands; s++) {
      // pierwsza nitka biegnie równo, kolejne z fazą przesuniętą o ±0,4 × sin / cos
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const shift = s === 0 ? 0 : (s % 2 ? Math.sin : Math.cos)(phase * 2 + u) * 0.4 * Math.ceil(s / 2);
        const taper = Math.sin(Math.PI * u); // końce przyklejone do osi
        const y = mid + Math.sin(u * o.waves + (phase + shift) * 4) * amp * H * taper - amp * H * 0.08;
        pts.push([u * W, y]);
      }
      const k = Math.min(1, amp / o.maxAmplitude);
      // nitka grubsza w środku, cienka na końcach: rysowana jako wypełniony kształt soczewki
      const th = o.thickness * (s === 0 ? 1 : 0.7) * (0.6 + 0.4 * (1 - k * 0.5));
      ctx.beginPath();
      pts.forEach(([x, y], i) => { const w = th * Math.sin(Math.PI * (i / n)) + 0.25; i ? ctx.lineTo(x, y - w) : ctx.moveTo(x, y - w); });
      for (let i = n; i >= 0; i--) { const [x, y] = pts[i]; const w = th * Math.sin(Math.PI * (i / n)) + 0.25; ctx.lineTo(x, y + w); }
      ctx.closePath();
      if (o.shimmer && k > 0.02) {
        const g = ctx.createLinearGradient(0, 0, W, 0);
        const off = (Math.sin(time * 3) + 1) / 2;
        g.addColorStop(0, base); g.addColorStop(Math.min(0.95, 0.25 + off * 0.5), o.shimmer); g.addColorStop(1, base);
        ctx.fillStyle = g;
      } else ctx.fillStyle = base;
      ctx.globalAlpha = s === 0 ? 1 : 0.35 + 0.5 * k;
      if (s > 0 && k < 0.02) continue; // w spoczynku jedna prosta kreska
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (o.pill) o.pill.style.transform = Math.abs(velocity) > 0.01 ? `skewY(${(velocity * o.bend * 20).toFixed(2)}deg)` : "";
  }

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    const f = dt * 60;
    const p = pos(), d = p - lastPos; lastPos = p;
    const v = Math.max(-o.maxVelocity, Math.min(o.maxVelocity, (d / f) * o.sensitivity * 3));
    velocity += (v - velocity) * Math.min(1, 0.25 * f);
    velocity *= Math.pow(o.calm, f);
    const ampT = reduce ? 0 : Math.sqrt(Math.min(1, Math.abs(velocity) / o.maxVelocity)) * o.maxAmplitude * 1.3;
    amp += (Math.min(o.maxAmplitude, ampT) - amp) * Math.min(1, 0.12 * f);
    time += dt;
    phase = time * 0.5 + p * 0.003; // położenie przewijania przesuwa fazę fali
    draw();
    const busy = Math.abs(velocity) > 0.002 || amp > 0.002;
    if (visible && busy) raf = requestAnimationFrame(frame);
    else { last = 0; amp = 0; velocity = 0; draw(); }
  }
  function wake() { if (!raf && visible && !reduce) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  resize();

  return {
    // ręczny impuls (np. od własnego przewijania w JS): prędkość od −3 do 3
    push(v) { velocity = Math.max(-o.maxVelocity, Math.min(o.maxVelocity, velocity + v)); wake(); },
    set(next) { Object.assign(o, next); draw(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      target.removeEventListener("scroll", onScroll);
      if (o.pill) o.pill.style.transform = "";
      canvas.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { scrollRibbon };
