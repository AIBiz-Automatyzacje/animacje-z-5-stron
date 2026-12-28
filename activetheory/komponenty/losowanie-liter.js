/**
 * Losowanie liter
 * Napis wchodzi z grubych pikseli, litery mieszają się z losowymi cyframi i po kolei układają w docelowy tekst; wyjście idzie tą samą drogą w odwrotną stronę.
 *
 * Użycie:
 *   <h1 id="miasta">WAW → KRK → GDA</h1>
 *   <script src="losowanie-liter.js"></script>
 *   <script>
 *     const s = scrambleText(document.getElementById("miasta"));
 *     s.play("POZ → WRO → SZZ"); // nowy napis z losowaniem
 *   </script>
 *
 * Tekst zostaje w HTML (czytniki ekranu i wyszukiwarki widzą docelowy napis). Na czas animacji komponent
 * rysuje litery na płótnie nałożonym na element, w kroju, rozmiarze i kolorze z CSS elementu.
 * Najlepiej wygląda z krojem o stałej szerokości znaków, ale działa z każdym.
 *
 * Zależności: brak. Jeden plik.
 */
function scrambleText(el, options) {
  const o = Object.assign(
    {
      duration: 1000, // czas całego wejścia albo wyjścia w ms
      chars: "0123456789", // z czego losowane są podmienione znaki
      scramble: /[\p{L}\p{N}]/u, // które znaki się losują (strzałki, spacje i kropki zostają)
      changeEvery: 3, // co ile klatek losowy znak zmienia się na inny
      pixelEnd: 0.55, // do jakiej części czasu trwa etap pikseli (0..1)
      lockFrom: 0.35, // od jakiej części czasu litery zaczynają trafiać na swoje miejsce
      pixelSize: 0.2, // wielkość kratki na starcie jako część wysokości liter (0.2 = litera ma ok. 5 kratek)
      ghost: 0.35, // krycie „ducha”, czyli przesuniętej kopii liter w etapie pikseli (0 wyłącza)
      flicker: 0.1, // migotanie krycia w połowie wejścia
      autoplay: true, // od razu odegraj wejście
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PAD = 24;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const small = document.createElement("canvas");
  const sctx = small.getContext("2d", { willReadFrequently: true });
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", left: -PAD + "px", top: -PAD + "px", pointerEvents: "none", display: "none" });
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.appendChild(canvas);

  let glyphs = [], W = 0, H = 0, dpr = 1, font = "", color = "#000", fontPx = 16;
  let raf = 0, t0 = 0, dir = 1, frameNo = 0, visible = true, onDone = null, pending = 0;

  // pozycje każdego znaku odczytane z prawdziwego układu tekstu
  function measure() {
    const cs = getComputedStyle(el);
    font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    color = cs.color;
    fontPx = parseFloat(cs.fontSize) || 16;
    const box = el.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.ceil(box.width + PAD * 2); H = Math.ceil(box.height + PAD * 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.font = font;
    glyphs = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.data;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (/\s/.test(ch)) continue;
        range.setStart(node, i); range.setEnd(node, i + 1);
        const r = range.getClientRects()[0];
        if (!r) continue;
        const up = cs.textTransform === "uppercase" ? ch.toUpperCase() : ch;
        const mt = ctx.measureText(up);
        glyphs.push({
          ch: up,
          x: r.left - box.left + PAD + r.width / 2,
          y: r.top - box.top + PAD + (r.height - mt.fontBoundingBoxAscent - mt.fontBoundingBoxDescent) / 2 + mt.fontBoundingBoxAscent,
          random: o.scramble.test(ch),
          lock: 0,
          cur: up,
        });
      }
    }
  }

  const pick = () => o.chars[(Math.random() * o.chars.length) | 0];
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function drawText(c, scale, dx, dy) {
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.font = font; c.textAlign = "center"; c.textBaseline = "alphabetic";
    for (const g of glyphs) c.fillText(g.cur, g.x + dx, g.y + dy);
  }

  // jeden kadr: p = postęp wejścia od 0 (nic) do 1 (gotowy napis)
  function render(p) {
    frameNo++;
    for (const g of glyphs) {
      if (!g.random) continue;
      if (p >= g.lock) g.cur = g.ch;
      else if (frameNo % o.changeEvery === 0 || g.cur === g.ch) g.cur = pick();
    }
    const tr = smooth(0.12, o.pixelEnd, p); // 0 = grube piksele, 1 = ostro
    let alpha = Math.min(1, 0.3 + p * 1.4);
    alpha *= 1 - o.flicker + Math.sin(performance.now() * 0.04) * o.flicker * (1 - smooth(0.15, 0.2, Math.abs(p - 0.5)));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    if (tr >= 0.999) {
      drawText(ctx, dpr, 0, 0);
      return;
    }
    // etap pikseli: napis w małej rozdzielczości, progowany do pełnych kratek i powiększony bez wygładzania
    // liczba kratek rośnie liniowo (jak w oryginale od 50 do 500), więc kratka maleje szybko pod koniec
    const big = Math.max(2, fontPx * o.pixelSize);
    const cell = Math.max(1, 1 / (1 / big + (1 - 1 / big) * tr));
    const sw = Math.max(1, Math.ceil(W / cell)), sh = Math.max(1, Math.ceil(H / cell));
    if (small.width !== sw || small.height !== sh) { small.width = sw; small.height = sh; }
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.clearRect(0, 0, sw, sh);
    sctx.fillStyle = "#000";
    const off = 1 - tr;
    if (o.ghost > 0) { sctx.globalAlpha = 1; drawText(sctx, 1 / cell, cell * 1 * off, cell * 2 * off); }
    const img = sctx.getImageData(0, 0, sw, sh);
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.clearRect(0, 0, sw, sh);
    drawText(sctx, 1 / cell, cell * 0.2 * off, cell * 0.5 * off);
    const main = sctx.getImageData(0, 0, sw, sh);
    const d = main.data, gd = img.data;
    for (let i = 3; i < d.length; i += 4) {
      const m = d[i] > 110 ? 255 : 0;
      const gh = gd[i] > 110 ? Math.round(255 * o.ghost * off) : 0;
      d[i] = Math.max(m, gh);
    }
    sctx.putImageData(main, 0, 0);
    // kolor napisu nakładany na maskę z kratek
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.globalCompositeOperation = "source-in";
    sctx.fillStyle = color; sctx.fillRect(0, 0, sw, sh);
    sctx.globalCompositeOperation = "source-over";
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, 0, 0, sw * cell * dpr, sh * cell * dpr);
  }

  function frame(now) {
    raf = 0;
    if (!visible) { pending = 1; return; }
    const k = Math.min(1, (now - t0) / o.duration);
    const p = dir > 0 ? k : 1 - k;
    render(p);
    if (k < 1) raf = requestAnimationFrame(frame);
    else finish();
  }

  function finish() {
    canvas.style.display = "none";
    if (dir > 0) { el.style.webkitTextFillColor = ""; el.style.visibility = ""; }
    else el.style.visibility = "hidden";
    const cb = onDone; onDone = null;
    if (cb) cb();
  }

  function start(direction) {
    cancelAnimationFrame(raf); raf = 0;
    dir = direction;
    el.style.visibility = "";
    measure();
    const span = 1 - o.lockFrom;
    for (const g of glyphs) { g.lock = o.lockFrom + Math.random() * span * 0.92; g.cur = g.random ? pick() : g.ch; }
    if (reduce) { dir > 0 ? (el.style.webkitTextFillColor = "") : (el.style.visibility = "hidden"); const cb = onDone; onDone = null; if (cb) cb(); return; }
    el.style.webkitTextFillColor = "transparent";
    canvas.style.display = "block";
    t0 = performance.now(); frameNo = 0;
    render(dir > 0 ? 0 : 1);
    raf = requestAnimationFrame(frame);
  }

  // nowy tekst: podmiana treści, a potem wejście z losowaniem
  function setText(text) {
    canvas.remove();
    el.textContent = text;
    el.appendChild(canvas);
  }

  const io = new IntersectionObserver((en) => {
    visible = en[0].isIntersecting;
    if (visible && pending) { pending = 0; t0 = performance.now() - 0; raf = requestAnimationFrame(frame); }
  });
  io.observe(el);

  const api = {
    // wejście; z argumentem najpierw podmienia napis
    play(text) {
      return new Promise((res) => {
        if (text != null && text !== el.textContent) setText(text);
        onDone = res; start(1);
      });
    },
    // wyjście: litery rozsypują się w cyfry i piksele, potem napis znika
    out() { return new Promise((res) => { onDone = res; start(-1); }); },
    // wyjście, podmiana napisu i wejście jednym wywołaniem
    async swap(text) { await api.out(); await api.play(text); },
    destroy() {
      cancelAnimationFrame(raf); io.disconnect(); canvas.remove();
      el.style.webkitTextFillColor = ""; el.style.visibility = "";
    },
  };
  if (o.autoplay) {
    if (document.fonts && document.fonts.ready) { el.style.visibility = "hidden"; document.fonts.ready.then(() => api.play()); }
    else api.play();
  }
  return api;
}

if (typeof module !== "undefined" && module.exports) module.exports = { scrambleText };
