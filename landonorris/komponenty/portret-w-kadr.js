/**
 * Portret w kadr
 * Obraz na cały ekran przy przewijaniu maleje do małego kadru i traci kolory, a za nim biegną w przeciwne strony wielkie napisy.
 *
 * Użycie:
 *   <section class="hero" style="height:300vh">
 *     <div data-pin style="position:sticky;top:0;height:100vh;overflow:hidden;background:#1f1e1b;color:#fff;display:grid;place-content:center;justify-items:center">
 *       <div data-row style="font:900 9vw/1 sans-serif">Pierwszy biegnący napis</div>
 *       <div data-row style="font:900 9vw/1 sans-serif">Drugi biegnący napis</div>
 *       <div data-target style="position:absolute;left:33vw;top:33vh;width:34vw;height:34vh"></div>
 *       <div data-frame style="position:absolute;inset:0"><img src="portret.jpg" alt="Opis" style="width:100%;height:100%;object-fit:cover"></div>
 *     </div>
 *   </section>
 *   <script src="portret-w-kadr.js"></script>
 *   <script>heroToFrame(document.querySelector(".hero"));</script>
 *
 * Jak to działa: `data-target` to pusta ramka, w której obraz ma wylądować (dowolne miejsce i rozmiar w CSS).
 * `data-frame` to warstwa z obrazem na całe okno, leży nad napisami. Na długości jednej wysokości okna kadr zwęża się
 * od pełnego okna do ramki, a treść w środku maleje wolniej, więc postać z czasem wypełnia kadr. Potem gotowy układ
 * stoi tak długo, jak wysoka jest sekcja: 200vh = bez postoju, 300vh = postój na jedną wysokość okna.
 * Żaden rodzic sekcji nie może mieć overflow: hidden, inaczej position: sticky nie zadziała.
 * Wiersze `data-row` (dowolnie wiele) powielają się same i zapętlają: pierwszy jedzie w lewo, drugi w prawo i tak dalej.
 * Czytnik ekranu dostaje tylko jedną kopię. Obraz z przezroczystym tłem: podaj backdrop, dwa kolory tła kadru, na start i na koniec.
 * Sekcja dostaje zmienną CSS --progress (0 do 1), możesz nią sterować własnymi elementami, np. opacity: calc(1 - var(--progress)).
 * „Ogranicz ruch” w systemie: od razu mały kadr, napisy stoją. Ruch napisów stoi, gdy sekcja jest poza ekranem.
 *
 * Zależności: brak. Jeden plik.
 */
function heroToFrame(section, options) {
  const o = Object.assign(
    {
      distance: 1, // droga zmniejszania, w wysokościach okna
      zoom: 1.5, // o ile większa jest na końcu treść względem kadru (1 = maleje razem z nim)
      grayscale: 1, // 0 do 1: ile koloru znika na końcu
      contrast: 0.8, // kontrast na końcu
      brightness: 0.75, // jasność na końcu
      tint: "#50593F", // barwa nakładana trybem ostrego światła; null = bez barwienia
      backdrop: null, // [kolor na starcie, kolor na końcu] tła kadru, dla obrazów z przezroczystością
      speed: 60, // px na sekundę: spokojny bieg napisów
      boost: 0.8, // ile z prędkości przewijania dochodzi do biegu napisów
      gap: "0.35em", // odstęp między powtórzeniami napisu (CSS)
    },
    options || {}
  );
  const pin = section && section.querySelector("[data-pin]"), frame = section && section.querySelector("[data-frame]"), target = section && section.querySelector("[data-target]");
  if (!pin || !frame || !target) { console.warn("heroToFrame: sekcja potrzebuje w środku elementów z atrybutami data-pin, data-target i data-frame."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!document.getElementById("pwk-style")) {
    const st = document.createElement("style");
    st.id = "pwk-style";
    st.textContent = `:where(.pwk-row){white-space:nowrap;width:max-content;will-change:transform}
:where(.pwk-copy){display:inline-block}
:where(.pwk-in){position:absolute;inset:0}
:where(.pwk-tint){position:absolute;inset:0;pointer-events:none;mix-blend-mode:hard-light;opacity:0}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("pwk-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  // ---------- kadr: treść w środku skaluje się osobno ----------
  const saved = { frame: frame.getAttribute("style"), rows: [] };
  if (getComputedStyle(frame).position === "static") frame.style.position = "relative";
  frame.style.overflow = "hidden"; frame.style.isolation = "isolate"; frame.style.willChange = "clip-path"; frame.style.zIndex = getComputedStyle(frame).zIndex === "auto" ? "1" : "";
  const inner = document.createElement("div"); inner.className = "pwk-in"; inner.style.willChange = "transform";
  const stage = document.createElement("div"); stage.className = "pwk-in"; stage.style.willChange = "filter"; // tu filtr i tło, barwa leży już nad nim
  if (o.backdrop) frame.style.background = "none";
  while (frame.firstChild) inner.appendChild(frame.firstChild);
  stage.appendChild(inner);
  const tint = document.createElement("div"); tint.className = "pwk-tint"; tint.style.background = o.tint || "transparent";
  frame.append(stage, tint);
  target.style.visibility = "hidden";

  // ---------- biegnące napisy ----------
  const rows = Array.from(section.querySelectorAll("[data-row]")).map((el, i) => {
    saved.rows.push([el, el.innerHTML, el.getAttribute("style"), el.getAttribute("class")]);
    el.classList.add("pwk-row");
    const first = document.createElement("span"); first.className = "pwk-copy"; first.style.paddingRight = o.gap;
    while (el.firstChild) first.appendChild(el.firstChild);
    el.appendChild(first);
    return { el, first, dir: i % 2 ? 1 : -1, x: 0, w: 0 };
  });
  let H = 1, W = 1, T = { x: 0, y: 0, w: 1, h: 1 };
  function measure() {
    W = pin.clientWidth; H = pin.clientHeight;
    const a = pin.getBoundingClientRect(), b = target.getBoundingClientRect();
    T = { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height };
    for (const r of rows) {
      r.w = r.first.getBoundingClientRect().width;
      const need = r.w ? Math.min(20, Math.ceil(W / r.w) + 2) : 1;
      while (r.el.children.length < need) { const c = r.first.cloneNode(true); c.setAttribute("aria-hidden", "true"); r.el.appendChild(c); }
      r.el.style.justifySelf = "start"; r.el.style.alignSelf = "start"; r.el.style.marginLeft = r.el.style.marginRight = "0";
      r.off = r.el.offsetLeft; // wiersz liczymy zawsze od lewej krawędzi okna
    }
    shown = -1; update(); slide(0);
  }

  // ---------- kolory tła kadru ----------
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return pen.getImageData(0, 0, 1, 1).data; };
  const back = o.backdrop ? o.backdrop.map(rgb) : null;

  // ---------- rysowanie postępu ----------
  let shown = -1, manual = null;
  function draw(p) {
    if (Math.abs(p - shown) < 0.0001) return; shown = p;
    const e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); // power1.inOut
    const mix = (a, b) => a + (b - a) * e, x = mix(0, T.x), y = mix(0, T.y), w = mix(W, T.w), h = mix(H, T.h);
    frame.style.clipPath = e > 0 ? `inset(${y.toFixed(2)}px ${(W - x - w).toFixed(2)}px ${(H - y - h).toFixed(2)}px ${x.toFixed(2)}px)` : "none";
    const s = Math.max(w / W, h / H) / (1 - e * (1 - 1 / o.zoom)); // kamera podjeżdża, więc treść maleje wolniej niż kadr
    inner.style.transform = `translate(${(x + w / 2 - W / 2).toFixed(2)}px, ${(y + h / 2 - H / 2).toFixed(2)}px) scale(${s.toFixed(5)})`;
    stage.style.filter = e > 0 ? `grayscale(${(o.grayscale * e).toFixed(3)}) contrast(${mix(1, o.contrast).toFixed(3)}) brightness(${mix(1, o.brightness).toFixed(3)})` : "none";
    tint.style.opacity = o.tint ? (e * e).toFixed(3) : "0";
    if (back) stage.style.backgroundColor = `rgb(${[0, 1, 2].map((i) => Math.round(mix(back[0][i], back[1][i]))).join(",")})`;
    section.style.setProperty("--progress", e.toFixed(4));
  }
  function update() {
    if (reduce) { draw(1); return; }
    if (manual !== null) { draw(manual); return; }
    draw(Math.min(1, Math.max(0, -section.getBoundingClientRect().top / (H * o.distance))));
  }
  function slide(px) {
    for (const r of rows) if (r.w) { r.x = (((r.x + r.dir * px) % r.w) + r.w) % r.w; r.el.style.transform = `translate3d(${(r.x - r.w - (r.off || 0)).toFixed(2)}px,0,0)`; }
  }

  // ---------- pętla: tylko gdy sekcja jest na ekranie ----------
  let raf = 0, last = 0, top0 = null, v = 0;
  function frameLoop(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    const t = section.getBoundingClientRect().top;
    if (dt) { const raw = top0 === null ? 0 : Math.min(6000, Math.abs(t - top0) / dt); v += (raw - v) * Math.min(1, dt * 8); }
    top0 = t;
    update(); slide((o.speed + v * o.boost) * dt);
    raf = requestAnimationFrame(frameLoop);
  }
  const io = new IntersectionObserver((en) => {
    const on = en[en.length - 1].isIntersecting;
    if (on && !raf && !reduce) { last = 0; top0 = null; raf = requestAnimationFrame(frameLoop); }
    else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; update(); }
  });
  io.observe(section);
  const ro = new ResizeObserver(measure); ro.observe(pin); ro.observe(target);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (raf !== null) measure(); });
  measure();

  return {
    setProgress(p) { manual = p === null ? null : Math.min(1, Math.max(0, p)); update(); }, // null = znowu z przewijania
    destroy() {
      cancelAnimationFrame(raf); raf = null; io.disconnect(); ro.disconnect();
      while (inner.firstChild) frame.appendChild(inner.firstChild);
      stage.remove(); tint.remove();
      saved.frame === null ? frame.removeAttribute("style") : frame.setAttribute("style", saved.frame);
      saved.rows.forEach(([el, html, st, cl]) => { el.innerHTML = html; st === null ? el.removeAttribute("style") : el.setAttribute("style", st); cl === null ? el.removeAttribute("class") : el.setAttribute("class", cl); });
      target.style.visibility = ""; section.style.removeProperty("--progress");
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { heroToFrame };
