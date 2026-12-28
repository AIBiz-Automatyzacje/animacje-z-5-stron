/**
 * Obrys na obrotnicy
 * Płaski kształt z jednej linii kręci się w miejscu, jakby leżał na talerzu oglądanym z ukosa. Po najechaniu kolor obiega całą linię.
 *
 * Użycie:
 *   <a class="karta" href="/wyspa">
 *     <svg class="obrys" viewBox="0 0 100 100" width="180" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 12 82 30 64 48 88 80 40 90 30 60 10 50Z"/></svg>
 *     Wyspa Północna
 *   </a>
 *   <script src="obrys-na-obrotnicy.js"></script>
 *   <script>
 *     document.querySelectorAll(".obrys").forEach((svg) => turntable(svg, { trigger: svg.closest(".karta") }));
 *   </script>
 *
 * Kształt to jedna ścieżka (path) narysowana z góry, jak na mapie: komponent sam ją obraca, spłaszcza i dopasowuje
 * do szerokości svg. Grubość linii zostaje stała, bo przeliczane są punkty, a nie obrazek. Najlepiej wygląda
 * linia zamknięta (z literą Z na końcu), ale otwarta też działa. Bierze pierwszą ścieżkę w svg, pozostałe zostawia.
 * Wysokość elementu svg ustala viewBox: na obrót wystarczy pas o połowie szerokości, np. viewBox="0 0 100 50".
 * Kolor i grubość linii bierze ze stroke i stroke-width ścieżki (atrybut albo CSS). `trigger` to element, na którym
 * ma działać najazd i fokus z klawiatury, np. cała karta. Na dotyku kolor włącza dotknięcie i gaśnie po 1,6 s.
 * Ruch stoi, gdy svg jest poza ekranem albo karta przeglądarki w tle. „Ogranicz ruch”: kształt stoi, kolor zapala się od razu.
 *
 * Zależności: brak. Jeden plik.
 */
function turntable(svg, options) {
  const o = Object.assign(
    {
      duration: 3.4, // s na pełny obrót
      direction: -1, // -1 = przeciwnie do ruchu wskazówek zegara, 1 = zgodnie
      tilt: 0.45, // spłaszczenie: 1 = widok z góry, 0 = z boku
      angle: 0, // kąt startowy w stopniach
      size: 0.96, // szerokość talerza jako część szerokości viewBox
      color: "#D2FF00", // kolor po najechaniu
      colorWidth: 1.6, // ile razy grubsza jest kolorowa linia
      fill: 0.55, // s: kolor obiega linię, po zjechaniu wraca tą samą drogą
      origin: 0, // miejsce na linii (0 do 1), od którego kolor zaczyna bieg
      trigger: null, // element z najazdem; null = samo svg
      samples: 260, // liczba punktów linii
    },
    options || {}
  );
  const src = svg && svg.querySelector ? svg.querySelector("path") : null;
  if (!src || !src.getAttribute("d")) { console.warn("turntable: w podanym elemencie svg nie ma ścieżki (path) z kształtem."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg", TAU = Math.PI * 2;

  // ---------- punkty kształtu, wyśrodkowane, w skali koła o promieniu 1 ----------
  const len = src.getTotalLength(), closed = /z\s*$/i.test(src.getAttribute("d").trim());
  const n = Math.max(24, o.samples), P = [];
  for (let i = 0; i < (closed ? n : n + 1); i++) { const q = src.getPointAtLength((len * i) / n); P.push([q.x, q.y]); }
  // środek najmniejszego koła (przybliżenie: krok po kroku w stronę najdalszego punktu), żeby nic nie bujało się na boki
  let cx = 0, cy = 0; P.forEach((p) => { cx += p[0] / P.length; cy += p[1] / P.length; });
  let R = 0;
  for (let k = 0, step = 0.5; k < 400; k++, step *= 0.985) { let far = P[0], d = -1; for (const p of P) { const l = (p[0] - cx) ** 2 + (p[1] - cy) ** 2; if (l > d) { d = l; far = p; } } R = Math.sqrt(d); cx += (far[0] - cx) * step * 0.2; cy += (far[1] - cy) * step * 0.2; }
  P.forEach((p) => { p[0] = (p[0] - cx) / R; p[1] = (p[1] - cy) / R; });

  const vb = svg.viewBox.baseVal && svg.viewBox.baseVal.width ? svg.viewBox.baseVal : { x: 0, y: 0, width: svg.clientWidth || 100, height: svg.clientHeight || 100 };
  const rx = (vb.width * o.size) / 2, mx = vb.x + vb.width / 2, my = vb.y + vb.height / 2;
  const cs = getComputedStyle(src), base = document.createElementNS(NS, "path"), hot = document.createElementNS(NS, "path");
  const old = src.style.display;
  for (const [e, w] of [[base, 1], [hot, o.colorWidth]]) {
    e.setAttribute("fill", "none"); e.setAttribute("stroke-linejoin", "round"); e.setAttribute("stroke-linecap", w === 1 ? "round" : "butt");
    e.setAttribute("stroke-width", String(parseFloat(cs.strokeWidth) * w || 1));
    e.setAttribute("vector-effect", cs.vectorEffect || "none");
    src.parentNode.insertBefore(e, src);
  }
  const ownStroke = src.getAttribute("stroke") || src.style.stroke;
  if (ownStroke) base.setAttribute("stroke", ownStroke); // inaczej dziedziczy ze svg
  hot.setAttribute("stroke", o.color);
  src.style.display = "none";

  // ---------- rysowanie ----------
  let angle = (o.angle * Math.PI) / 180, glow = 0, on = false;
  const Q = P.map(() => ""), xy = P.map(() => [0, 0]);
  function draw() {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let i = 0; i < P.length; i++) {
      const x = mx + (P[i][0] * c - P[i][1] * s) * rx, y = my + (P[i][0] * s + P[i][1] * c) * rx * o.tilt;
      xy[i][0] = x; xy[i][1] = y; Q[i] = x.toFixed(2) + " " + y.toFixed(2);
    }
    base.setAttribute("d", "M" + Q.join("L") + (closed ? "Z" : ""));
    if (glow <= 0) { hot.setAttribute("d", ""); return; }
    if (glow >= 1) { hot.setAttribute("d", base.getAttribute("d")); return; }
    const g = glow * glow * (3 - 2 * glow); // łagodny start i koniec biegu
    const m = P.length, last = closed ? m : m - 1, at = (t) => { // punkt w miejscu t liczonym w próbkach
      const i = Math.floor(t), f = t - i, a = xy[((i % m) + m) % m], b = xy[(((i + 1) % m) + m) % m];
      return (a[0] + (b[0] - a[0]) * f).toFixed(2) + " " + (a[1] + (b[1] - a[1]) * f).toFixed(2);
    };
    let from, to;
    if (closed) { from = o.origin * last; to = (o.origin + g) * last; }
    else { from = 0; to = g * last - 1e-6; } // linia otwarta: zawsze od początku
    let d = "M" + at(from);
    for (let i = Math.floor(from) + 1; i <= to; i++) d += "L" + Q[((i % m) + m) % m];
    hot.setAttribute("d", d + "L" + at(to));
  }

  // ---------- pętla ----------
  let raf = 0, last = 0, seen = false, dead = false;
  function frame(now) {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
    if (!reduce) angle = (angle + (o.direction * TAU * dt) / o.duration) % TAU;
    const goal = on ? 1 : 0;
    if (glow !== goal) glow = reduce ? goal : on ? Math.min(1, glow + dt / o.fill) : Math.max(0, glow - dt / o.fill);
    draw();
    if (seen && !dead && (!reduce || glow !== goal)) raf = requestAnimationFrame(frame); else last = 0;
  }
  const wake = () => { if (!raf && !dead && seen) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver((en) => { seen = en[en.length - 1].isIntersecting; if (seen) wake(); });
  io.observe(svg);

  // ---------- najazd, fokus, dotyk ----------
  const area = o.trigger || svg; let timer = 0;
  const set = (v) => { on = v; wake(); };
  const enter = (e) => { if (e.pointerType !== "touch") set(true); };
  const leave = (e) => { if (e.pointerType !== "touch") set(false); };
  const down = (e) => { if (e.pointerType === "touch") { set(true); clearTimeout(timer); timer = setTimeout(() => set(false), 1600); } };
  const focus = () => { if (area.matches(":focus-visible, :has(:focus-visible)")) set(true); };
  const blur = () => set(false);
  const list = [["pointerenter", enter], ["pointerleave", leave], ["pointerdown", down], ["focusin", focus], ["focusout", blur]];
  list.forEach(([t, f]) => area.addEventListener(t, f));
  draw();

  return {
    highlight: set, // włącz albo wyłącz kolor z własnego kodu
    set(next) { Object.assign(o, next); hot.setAttribute("stroke", o.color); draw(); wake(); },
    destroy() {
      dead = true; cancelAnimationFrame(raf); clearTimeout(timer); io.disconnect();
      list.forEach(([t, f]) => area.removeEventListener(t, f));
      base.remove(); hot.remove(); src.style.display = old;
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { turntable };
