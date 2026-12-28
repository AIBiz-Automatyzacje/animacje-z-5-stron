/**
 * Pociągnięcie pędzla
 * Po najechaniu na link, przycisk albo ikonę pod napisem rośnie od lewej poszarpana plama farby, a wybrane słowa w tekście
 * dostają malowane podkreślenie, gdy wjadą w okno.
 *
 * Użycie:
 *   <nav><a href="/kurs" data-brush>Kurs</a> <a href="/cennik" data-brush>Cennik</a></nav>
 *   <a href="/zapis" class="przycisk"><span data-brush>Zapisz się</span></a>
 *   <a href="/poczta" class="ikona" data-brush="icon" aria-label="Poczta"><svg viewBox="0 0 24 24">…</svg></a>
 *   <p>Jedno zdanie <span data-brush-line>robi wrażenie</span>, reszta je niesie.</p>
 *   <script src="pociagniecie-pedzla.js"></script>
 *   <script>brushStroke(document.body, { color: "#E8590C" });</script>
 *
 * Mechanizm: pod literami leży rysunek pociągnięcia z kilkunastu smug włosia, narysowany przez komponent do rozmiaru elementu, więc każde
 * pociągnięcie jest trochę inne, a koniec zawsze tak samo postrzępiony. W spoczynku jest przezroczysty i ściśnięty do 0,23 szerokości
 * (przy ikonie do 0,5). Najazd rozciąga go w 0,3 s od lewego brzegu, zjazd cofa tym samym ruchem. Podkreślenie odsłania się od lewej w 0,4 s.
 *
 * Wymagania i ograniczenia:
 * - data-brush: napis albo ikona, pod którą ma być plama. W przycisku z własnym tłem daj atrybut na napis w środku; najazd liczy się
 *   dla całego przycisku albo linku (najbliższe a, button albo element z data-brush-area).
 * - data-brush="icon": plama nie wystaje poza kwadrat ikony.
 * - data-brush-line: krótka fraza (jedno do trzech słów). Nie łamie się między wierszami, więc na telefonie musi się zmieścić w jednym.
 * - Kolor plamy: opcja color albo zmienna CSS --brush na elemencie lub jego przodku (wygrywa z opcją). Napis ma być czytelny i bez plamy, i na niej.
 *   Gdy trzeba go zmienić, użyj atrybutu data-brushed, który element z plamą ma w czasie najazdu: a[data-brushed]{color:#fff}.
 * - Ekran dotykowy: plama pojawia się pod palcem i gaśnie po puszczeniu. Klawiatura: fokus (:focus-visible) robi to samo co najazd.
 *   Własnej obwódki fokusu nie usuwaj, plama jej nie zastępuje.
 * - Podkreślenie chowa się, gdy fraza wyjedzie z okna dołem, i maluje się od nowa. Opcja once: true zostawia je na stałe.
 * - Przy „ogranicz ruch” w systemie plama pojawia się i znika od razu, a podkreślenia są gotowe od początku.
 *
 * Zależności: brak. Jeden plik.
 */
function brushStroke(root, options) {
  const o = Object.assign(
    {
      color: "#141414", // kolor farby, gdy element nie ma zmiennej --brush
      duration: 300, // czas pociągnięcia w ms
      ease: "cubic-bezier(.25, .74, .22, .99)", // krzywa pociągnięcia
      from: 0.23, // szerokość plamy pod napisem na starcie, 0..1
      fromIcon: 0.5, // to samo pod ikoną
      height: 1.55, // wysokość plamy względem wielkości pisma
      reach: 0.8, // o ile plama wystaje z każdej strony napisu, względem wielkości pisma
      lineHeight: 0.24, // grubość podkreślenia względem wielkości pisma
      lineGap: 0.02, // odstęp podkreślenia od dolnej krawędzi wiersza, względem wielkości pisma
      lineDuration: 400, // czas malowania podkreślenia w ms
      lineEase: "cubic-bezier(.55, 0, .1, 1)", // krzywa podkreślenia
      lineDelay: 200, // ile ms po wjechaniu w okno zacząć malować
      lineEdge: 0.15, // jaka część okna u dołu jeszcze się nie liczy (0,15 = fraza musi wjechać na 15% wysokości)
      once: false, // true = podkreślenie raz namalowane zostaje
      seed: 1, // inny numer = inne kształty pociągnięć
    },
    options || {}
  );

  if (!root) { console.warn("brushStroke: nie podano elementu."); return null; }
  const all = (q) => [...(root.matches && root.matches(q) ? [root] : []), ...root.querySelectorAll(q)];
  const marks = all("[data-brush]"), lines = all("[data-brush-line]");
  if (!marks.length && !lines.length) { console.warn("brushStroke: nie ma elementów z atrybutem data-brush ani data-brush-line."); return null; }
  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  let sheet = document.getElementById("brs-style");
  if (!sheet) {
    const st = sheet = document.createElement("style");
    st.id = "brs-style";
    st.textContent = `:where([data-brush]){position:relative;isolation:isolate}
:where([data-brush=icon]){overflow:hidden}
:where([data-brush-line]){position:relative;display:inline-block;white-space:nowrap;isolation:isolate}
:where(brs-ink){position:absolute;z-index:-1;pointer-events:none;display:block}
:where(brs-ink)>:where(svg){position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;display:block}`;
    document.head.insertBefore(st, document.head.firstChild); // na początku <head>, przed stylami strony
  }
  sheet.dataset.uses = String((Number(sheet.dataset.uses) || 0) + 1);

  // ---------- pędzel ----------
  const dice = (n) => { let s = (n * 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // Smuga włosia od x0 do x1: środek y, połowa grubości h; chudnie na obu końcach, brzeg lekko drży.
  const bristle = (R, x0, x1, y, h, bend, thinTail) => {
    const n = Math.max(5, Math.round((x1 - x0) / (h * 3.2 + 2))), up = [], down = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t;
      const start = Math.min(1, 0.35 + t * n * 0.4), tail = t > 1 - thinTail ? Math.pow((1 - t) / thinTail, 0.7) : 1;
      const w = h * start * (0.12 + 0.88 * tail), c = y + bend(x);
      up.push([x, c - w * (0.82 + R() * 0.36)]); down.unshift([x + (R() - 0.5) * h * 0.8, c + w * (0.82 + R() * 0.36)]);
    }
    return "M" + up.concat(down).map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z";
  };
  // Pociągnięcie W × H px: gęsty środek z nachodzących smug, z prawej każda kończy się gdzie indziej, z lewej zaokrąglony początek.
  function strokePath(W, H, seed) {
    const R = dice(seed), n = 11, out = [], tail = Math.min(W * 0.3, H * 1.6), lift = H * (0.07 + R() * 0.05), wave = R() * 6;
    const bend = (x) => lift * (0.5 - x / W) * 1.6 + Math.sin(x / (H * 1.7) + wave) * H * 0.018;
    for (let i = 0; i < n; i++) {
      const v = (i + 0.5) / n, round = 1 - Math.sqrt(Math.max(0, 1 - Math.pow(v * 2 - 1, 2)));
      const x0 = round * H * 0.42 + R() * H * 0.12;
      const x1 = W - tail * (R() * R() * 0.95) - (i % 4 === 2 ? tail * 0.45 : 0) - round * H * 0.35;
      out.push(bristle(R, x0, Math.max(x0 + H * 0.3, x1), H * (0.1 + v * 0.8), (H / n) * (0.62 + R() * 0.3), bend, Math.min(0.55, (H * 1.3) / Math.max(1, x1 - x0))));
    }
    for (let i = 0; i < 4; i++) { // pojedyncze włoski, które uciekły poza plamę
      const x0 = W * (0.3 + R() * 0.35), len = H * (0.7 + R() * 1.6), y = i % 2 ? H * (0.95 + R() * 0.05) : H * (0.03 + R() * 0.04);
      out.push(bristle(R, x0, Math.min(W, x0 + len), y, H * 0.022, bend, 0.6));
    }
    return out.join("");
  }
  // Podkreślenie: dwie smugi, grubsza i cieńsza, schodzące się na końcu w kilka włosków.
  function linePath(W, H, seed) {
    const R = dice(seed), sag = H * (0.16 + R() * 0.1), bend = (x) => Math.sin((x / W) * Math.PI) * sag * (seed % 2 ? 1 : -1);
    return [
      bristle(R, R() * H * 0.3, W - R() * H * 0.8, H * 0.42, H * 0.2, bend, 0.35),
      bristle(R, H * (0.4 + R()), W * (0.8 + R() * 0.12), H * 0.62, H * 0.15, bend, 0.45),
      bristle(R, W * (0.45 + R() * 0.15), W, H * 0.3, H * 0.07, bend, 0.6),
      bristle(R, W * (0.12 + R() * 0.2), W * (0.6 + R() * 0.2), H * 0.86, H * 0.05, bend, 0.6),
    ].join("");
  }

  const NS = "http://www.w3.org/2000/svg";
  const color = (e) => getComputedStyle(e).getPropertyValue("--brush").trim() || o.color;
  const make = (host, kind, i) => {
    const ink = document.createElement("brs-ink"), svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path");
    ink.setAttribute("aria-hidden", "true"); svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("focusable", "false");
    svg.append(path); ink.append(svg); host.prepend(ink);
    return { host, kind, ink, svg, path, seed: o.seed * 97 + i * 31 + (kind === "line" ? 500 : 0), on: false, w: 0, h: 0 };
  };
  const was = [...marks, ...lines].map((e) => [e, e.getAttribute("style")]);
  const inks = marks.map((e, i) => make(e, e.getAttribute("data-brush") === "icon" ? "icon" : "text", i));
  const unders = lines.map((e, i) => make(e, "line", i));

  // ---------- rozmiar i stan ----------
  function fit(k) {
    const W = k.host.offsetWidth, H = k.host.offsetHeight, fs = parseFloat(getComputedStyle(k.host).fontSize) || 16;
    if (!W || !H) return;
    let w, h, x, y;
    if (k.kind === "icon") { w = W * 1.04; h = H * 0.72; x = -W * 0.02; y = (H - h) / 2; }
    else if (k.kind === "text") { const r = fs * o.reach; w = W + r * 2; h = fs * o.height; x = -r * 0.75; // z prawej więcej, bo tam wychodzą włoski
       y = (H - h) / 2; }
    else { w = W + fs * 0.16; h = fs * o.lineHeight; x = -fs * 0.08; y = H * 0.5 + fs * 0.42 + fs * o.lineGap; }
    Object.assign(k.ink.style, { left: x.toFixed(1) + "px", top: y.toFixed(1) + "px", width: w.toFixed(1) + "px", height: h.toFixed(1) + "px", margin: "0", maxWidth: "none" });
    if (Math.abs(w - k.w) > 0.5 || Math.abs(h - k.h) > 0.5) {
      k.w = w; k.h = h;
      k.svg.setAttribute("viewBox", `0 0 ${w.toFixed(1)} ${h.toFixed(1)}`);
      k.path.setAttribute("d", k.kind === "line" ? linePath(w, h, k.seed) : strokePath(w, h, k.seed));
    }
    k.path.style.fill = color(k.host); k.path.style.transition = "none";
  }
  function paint(k, now) {
    const s = k.ink.style;
    if (k.kind === "line") {
      s.transition = reduce || now ? "none" : `clip-path ${o.lineDuration}ms ${o.lineEase}`;
      s.clipPath = k.on ? "inset(-60% -2% -60% -2%)" : "inset(-60% 102% -60% -2%)";
    } else {
      s.transition = reduce || now ? "none" : `transform ${o.duration}ms ${o.ease}, opacity ${o.duration}ms ${o.ease}`;
      s.transformOrigin = "0 50%";
      s.transform = `scaleX(${k.on ? 1 : k.kind === "icon" ? o.fromIcon : o.from})`;
      s.opacity = k.on ? "1" : "0";
    }
  }
  const setOn = (k, on) => { if (k.on === on) return; k.on = on; k.host.toggleAttribute("data-brushed", on); paint(k); };
  [...inks, ...unders].forEach((k) => { fit(k); if (reduce && k.kind === "line") { k.on = true; } paint(k, true); });

  // ---------- najazd, palec, klawiatura ----------
  const off = [];
  const listen = (t, n, f, opt) => { t.addEventListener(n, f, opt); off.push(() => t.removeEventListener(n, f, opt)); };
  inks.forEach((k) => {
    const area = k.host.closest("a,button,summary,label,[data-brush-area]") || k.host;
    const st = { mouse: false, finger: null, focus: false, since: 0, timer: 0 };
    const update = () => {
      const on = st.mouse || st.finger !== null || st.focus;
      clearTimeout(st.timer);
      if (on) { if (!k.on) st.since = performance.now(); fitColor(k); setOn(k, true); return; }
      // krótkie stuknięcie palcem też ma pokazać całe pociągnięcie
      const left = st.touch ? o.duration + 60 - (performance.now() - st.since) : 0;
      if (left > 0) st.timer = setTimeout(() => setOn(k, false), left); else setOn(k, false);
    };
    listen(area, "pointerenter", (e) => { if (e.pointerType !== "touch") { st.touch = false; st.mouse = true; update(); } });
    listen(area, "pointerleave", (e) => { if (e.pointerType !== "touch") { st.mouse = false; update(); } });
    listen(area, "pointerdown", (e) => { if (e.pointerType === "touch") { st.touch = true; st.finger = e.pointerId; update(); } }, { passive: true });
    const lift = (e) => { if (st.finger === e.pointerId) { st.finger = null; update(); } };
    listen(window, "pointerup", lift); listen(window, "pointercancel", lift);
    listen(area, "focusin", (e) => { st.focus = e.target.matches(":focus-visible"); update(); });
    listen(area, "focusout", () => { st.focus = false; update(); });
    off.push(() => clearTimeout(st.timer));
  });
  const fitColor = (k) => { k.path.style.fill = color(k.host); };

  // ---------- podkreślenia przy wjeździe w okno ----------
  const io = !reduce && unders.length && "IntersectionObserver" in window
    ? new IntersectionObserver((en) => en.forEach((e) => {
        const k = unders.find((u) => u.host === e.target);
        clearTimeout(k.timer);
        if (e.isIntersecting && e.intersectionRatio > 0.95) k.timer = setTimeout(() => setOn(k, true), o.lineDelay);
        else if (!o.once && e.rootBounds && e.boundingClientRect.bottom > e.rootBounds.bottom) setOn(k, false); // fraza wróciła pod dolną krawędź
      }), { rootMargin: `0px 0px -${Math.round(o.lineEdge * 100)}% 0px`, threshold: [0, 0.96] })
    : null;
  if (io) unders.forEach((k) => io.observe(k.host)); else unders.forEach((k) => setOn(k, true));

  const refit = () => [...inks, ...unders].forEach(fit);
  const ro = "ResizeObserver" in window ? new ResizeObserver((en) => en.forEach((e) => { const k = [...inks, ...unders].find((x) => x.host === e.target); if (k) fit(k); })) : null;
  if (ro) [...marks, ...lines].forEach((e) => ro.observe(e));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (sheet.isConnected) refit(); });

  const pick = (e) => [...inks, ...unders].filter((k) => k.host === e || (e.contains && e.contains(k.host)));
  return {
    show(e) { pick(e).forEach((k) => setOn(k, true)); }, // plama albo podkreślenie z kodu (np. aktywna pozycja menu)
    hide(e) { pick(e).forEach((k) => { clearTimeout(k.timer); setOn(k, false); }); },
    refresh: refit, // wołaj po zmianie napisów, kroju albo zmiennej --brush
    destroy() {
      off.forEach((f) => f()); if (io) io.disconnect(); if (ro) ro.disconnect();
      [...inks, ...unders].forEach((k) => { clearTimeout(k.timer); k.ink.remove(); k.host.removeAttribute("data-brushed"); });
      was.forEach(([e, s]) => { if (s === null && !e.getAttribute("style")) e.removeAttribute("style"); });
      const uses = Number(sheet.dataset.uses) - 1;
      if (uses > 0) sheet.dataset.uses = String(uses); else sheet.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { brushStroke };
