/**
 * Siatka z elipsą
 * Siatka kafli, której co druga kolumna stoi niżej i przy przewijaniu dogania sąsiadki. Po najechaniu z góry spływa łukiem zdjęcie.
 *
 * Użycie:
 *   <section style="background:#111112;color:#F4F4ED;padding:4vw 1.2vw 14vw"><div class="siatka">
 *     <a href="/1"><img src="przedmiot-1.webp" alt="Przedmiot 1"><img data-cover src="zdjecie-1.jpg" alt=""><span data-caption>Nazwa <b>2024</b></span></a>
 *     <a href="/2"><img src="przedmiot-2.webp" alt="Przedmiot 2"><img data-cover src="zdjecie-2.jpg" alt=""><span data-caption>Nazwa <b>2023</b></span></a>
 *     <a href="/3"><img src="przedmiot-3.webp" alt="Przedmiot 3"><img data-cover src="zdjecie-3.jpg" alt=""><span data-caption>Nazwa <b>2022</b></span></a>
 *     <a href="/4"><img src="przedmiot-4.webp" alt="Przedmiot 4"><img data-cover src="zdjecie-4.jpg" alt=""><span data-caption>Nazwa <b>2021</b></span></a>
 *   </div></section>
 *   <script src="siatka-z-elipsa.js"></script>
 *   <script>arcGrid(document.querySelector(".siatka"));</script>
 *
 * Kafel to każde bezpośrednie dziecko siatki. W środku: obrazek przedmiotu z przezroczystym tłem (zwykły img), zdjęcie
 * na najazd (`data-cover`, img albo video) i podpis (`data-caption`), który staje w wycięciu w prawym dolnym rogu.
 * Wyróżnienie w podpisie (b) dostaje kolor akcentu. Zdjęcie i podpis można pominąć.
 * Ramkę ze ściętym rogiem komponent rysuje sam w proporcjach 407 na 411. Kolumny są 4, poniżej 700 px szerokości 2;
 * inny układ ustawisz zwykłym grid-template-columns w CSS strony, komponent sam policzy kolumny.
 * Przesunięcie kolumn znika dopiero, gdy siatka wyjedzie za górę okna, więc w sekcji pod siatką zostaw odstęp ok. 14vw.
 * Komponent ustawia kaflom transform, nie dawaj im własnego. Klawiatura (Tab) działa jak najazd. Na dotyku zdjęcie
 * odsłania pierwsze dotknięcie, drugie otwiera odnośnik.
 * „Ogranicz ruch” w systemie: kolumny równe, zdjęcie pojawia się od razu.
 *
 * Zależności: brak. Jeden plik.
 */
function arcGrid(grid, options) {
  const o = Object.assign(
    {
      offsets: [5, 25, 5, 25], // o ile niżej startują kolejne kolumny, w jednostkach (szerokość okna / 108); lista się powtarza
      offsetsNarrow: [0, 12], // to samo przy układzie wąskim
      accent: "#D2FF00", // ramka i wyróżnienie w podpisie
      line: "#3B3C38", // ramka w spoczynku
      duration: 750, // ms
      easing: "cubic-bezier(0.65, 0.05, 0, 1)",
      coverScale: 1.05, // skala zdjęcia przed odsłonięciem
      itemScale: 1.1, // skala przedmiotu po najechaniu
      itemSize: 62, // szerokość przedmiotu w % kafla
      radius: 0.02, // promień rogów jako część szerokości kafla
      notch: 0.095, // wysokość wycięcia na podpis jako część wysokości kafla
      notchFrom: 0.53, // gdzie zaczyna się wycięcie, część szerokości od lewej
      narrow: 700, // poniżej tej szerokości siatki układ wąski
    },
    options || {}
  );
  const tiles = grid ? Array.from(grid.children) : [];
  if (!tiles.length) { console.warn("arcGrid: siatka nie ma kafli (bezpośrednich dzieci)."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";

  if (!document.getElementById("sze-style")) {
    const st = document.createElement("style");
    st.id = "sze-style";
    st.textContent = `:where(.sze-root){display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(8px,1.11vw,20px)}
:where(.sze-root.sze-narrow){grid-template-columns:repeat(2,minmax(0,1fr))}
:where(.sze-tile){position:relative;display:block;aspect-ratio:406.89/411;color:inherit;text-decoration:none;-webkit-tap-highlight-color:transparent;outline-offset:4px}
:where(.sze-item,.sze-shape,.sze-cover){position:absolute;inset:0;display:block}
:where(.sze-item){transition:transform var(--sze-t)}
:where(.sze-item>*){position:absolute;left:50%;top:44%;width:var(--sze-w);height:auto;transform:translate(-50%,-50%)}
:where(.sze-cover){clip-path:ellipse(100% 0% at 50% 0%);transform:scale(var(--sze-s));transition:clip-path var(--sze-t),transform var(--sze-t)}
:where(.sze-cover>*){width:100%;height:100%;object-fit:cover;display:block}
:where(.sze-frame){position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
:where(.sze-frame path){fill:none;stroke-width:1.2}
:where(.sze-hot){opacity:0;transition:opacity var(--sze-t)}
:where(.sze-tile [data-caption]){position:absolute;right:0;bottom:0;height:var(--sze-n);display:flex;align-items:center;gap:.8em;font-size:clamp(9px,.86vw,14px);font-weight:600;line-height:1;white-space:nowrap}
:where(.sze-tile [data-caption] b){color:var(--sze-a);font-weight:inherit}
:where(.sze-on .sze-item){transform:scale(var(--sze-i))}
:where(.sze-on .sze-cover){clip-path:ellipse(100% 120% at 50% 0%);transform:scale(1)}
:where(.sze-on .sze-hot){opacity:1}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("sze-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  grid.classList.add("sze-root");
  const vars = { "--sze-t": reduce ? "0s" : `${o.duration}ms ${o.easing}`, "--sze-s": o.coverScale, "--sze-i": o.itemScale, "--sze-a": o.accent, "--sze-w": o.itemSize + "%", "--sze-n": `calc(${o.notch * 100}% - 1px)` };
  for (const k in vars) grid.style.setProperty(k, String(vars[k]));

  // ---------- budowa kafla ----------
  const T = tiles.map((tile) => {
    const html = tile.innerHTML, cls = tile.getAttribute("class");
    tile.classList.add("sze-tile");
    const span = (c) => { const e = document.createElement("span"); e.className = c; return e; };
    const cover = tile.querySelector("[data-cover]"), caption = tile.querySelector("[data-caption]");
    const item = span("sze-item"), shape = span("sze-shape"), wrap = span("sze-cover");
    Array.from(tile.children).forEach((c) => { if (c !== cover && c !== caption) item.appendChild(c); });
    if (cover) { wrap.appendChild(cover); shape.appendChild(wrap); }
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "sze-frame"); svg.setAttribute("aria-hidden", "true");
    const base = svg.appendChild(document.createElementNS(NS, "path")), hot = svg.appendChild(document.createElementNS(NS, "path"));
    base.style.stroke = o.line; hot.style.stroke = o.accent; hot.setAttribute("class", "sze-hot");
    tile.replaceChildren(item, shape, svg); if (caption) tile.appendChild(caption);
    return { tile, html, cls, shape, svg, base, hot, col: 0 };
  });
  // prostokąt z obniżonym prawym dolnym rogiem: dwa łagodne łuki zamiast ostrego schodka
  function outline(w, h) {
    const r = w * o.radius, n = h * o.notch, x = w * o.notchFrom, d = n * 1.05, f = (v) => v.toFixed(1), y = h - n;
    return `M${f(r)} 0H${f(w - r)}Q${f(w)} 0 ${f(w)} ${f(r)}V${f(y - r)}Q${f(w)} ${f(y)} ${f(w - r)} ${f(y)}H${f(x + d * 1.45)}C${f(x + d * 1.08)} ${f(y)} ${f(x + d * 0.98)} ${f(y + n * 0.12)} ${f(x + d * 0.8)} ${f(y + n * 0.36)}L${f(x + d * 0.42)} ${f(y + n * 0.8)}C${f(x + d * 0.28)} ${f(y + n * 0.96)} ${f(x + d * 0.12)} ${f(h)} ${f(x - d * 0.12)} ${f(h)}H${f(r)}Q0 ${f(h)} 0 ${f(h - r)}V${f(r)}Q0 0 ${f(r)} 0Z`;
  }

  // ---------- kolumny ----------
  let U = 13.3, narrow = false, cols = 1;
  function measure() {
    const w = grid.clientWidth; if (!w) return;
    narrow = w < o.narrow; grid.classList.toggle("sze-narrow", narrow);
    U = Math.min(17.8, Math.max(narrow ? 5 : 9.2, window.innerWidth / 108));
    const xs = [...new Set(T.map((t) => t.tile.offsetLeft))].sort((a, b) => a - b); cols = xs.length;
    for (const t of T) {
      t.col = xs.indexOf(t.tile.offsetLeft);
      const a = t.tile.offsetWidth, b = t.tile.offsetHeight, d = outline(a, b);
      t.svg.setAttribute("viewBox", `0 0 ${a} ${b}`); t.base.setAttribute("d", d); t.hot.setAttribute("d", d);
      t.shape.style.clipPath = `path("${d}")`;
    }
    shown = -1; update();
  }
  let shown = -1, manual = null;
  function place(p) {
    if (Math.abs(p - shown) < 0.0002) return; shown = p;
    const list = narrow ? o.offsetsNarrow : o.offsets;
    for (const t of T) { const y = cols > 1 && !reduce ? list[t.col % list.length] * U * (1 - p) : 0; t.tile.style.transform = y ? `translate3d(0,${y.toFixed(2)}px,0)` : "none"; }
  }
  function update() {
    if (manual !== null) { place(manual); return; }
    const r = grid.getBoundingClientRect(), H = window.innerHeight;
    place(Math.min(1, Math.max(0, (H - r.top) / (H + r.height)))); // od „góra siatki na dole okna” do „dół siatki u góry okna”
  }
  let raf = 0, bound = false;
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
  const bind = (on) => { if (on !== bound) { bound = on; window[on ? "addEventListener" : "removeEventListener"]("scroll", onScroll, { passive: true, capture: true }); } };
  const io = new IntersectionObserver((en) => { bind(en[en.length - 1].isIntersecting && !reduce); update(); }, { rootMargin: "20% 0px" });
  io.observe(grid);
  const ro = new ResizeObserver(measure); ro.observe(grid);
  measure();

  // ---------- najazd, klawiatura, dotyk ----------
  let active = -1;
  function hover(i) { if (i === active) return; active = i; T.forEach((t, k) => t.tile.classList.toggle("sze-on", k === i)); }
  const indexOf = (e) => T.findIndex((t) => t.tile.contains(e.target));
  const over = (e) => { if (e.pointerType !== "touch") hover(indexOf(e)); };
  const out = (e) => { if (e.pointerType !== "touch" && !grid.contains(e.relatedTarget)) hover(-1); };
  const focus = (e) => { if (e.target.matches(":focus-visible")) hover(indexOf(e)); };
  const blur = () => hover(-1);
  let touch = false;
  const down = (e) => { touch = e.pointerType === "touch"; if (touch && !grid.contains(e.target)) hover(-1); };
  const click = (e) => { const i = indexOf(e); if (touch && i >= 0 && i !== active && T[i].shape.firstChild) { e.preventDefault(); hover(i); } };
  grid.addEventListener("pointerover", over); grid.addEventListener("pointerout", out);
  grid.addEventListener("focusin", focus); grid.addEventListener("focusout", blur);
  document.addEventListener("pointerdown", down); grid.addEventListener("click", click);

  return {
    hover, update, // hover(numer kafla od 0 albo -1)
    setProgress(p) { manual = p === null ? null : Math.min(1, Math.max(0, p)); update(); },
    destroy() {
      cancelAnimationFrame(raf); bind(false); io.disconnect(); ro.disconnect();
      grid.removeEventListener("pointerover", over); grid.removeEventListener("pointerout", out);
      grid.removeEventListener("focusin", focus); grid.removeEventListener("focusout", blur);
      document.removeEventListener("pointerdown", down); grid.removeEventListener("click", click);
      T.forEach((t) => { t.tile.innerHTML = t.html; t.tile.style.transform = ""; t.cls === null ? t.tile.removeAttribute("class") : t.tile.setAttribute("class", t.cls); });
      grid.classList.remove("sze-root", "sze-narrow"); for (const k in vars) grid.style.removeProperty(k);
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { arcGrid };
