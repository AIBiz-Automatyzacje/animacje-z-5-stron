/**
 * Krawędź w łuk
 * Prosta granica między dwiema sekcjami przy przewijaniu wybrzusza się w łuk i zachodzi na sekcję pod spodem.
 *
 * Użycie:
 *   <section style="background:#141414;min-height:100vh">Ciemna sekcja</section>
 *   <section class="z-lukiem" style="background:#faf8f4;min-height:100vh">Jasna sekcja</section>
 *   <script src="krawedz-luk.js"></script>
 *   <script>
 *     document.querySelectorAll(".z-lukiem").forEach((el) => arcEdge(el));
 *   </script>
 *
 * Wywołujesz to na DRUGIEJ sekcji, tej pod granicą. Komponent dokłada na jej początku pas w kolorze sekcji powyżej
 * i sam ten kolor odczytuje. Gdy sekcja wyżej ma w tle zdjęcie albo gradient, podaj color ręcznie: kolor dolnego brzegu.
 * direction: "up" odwraca łuk: jasna sekcja wybrzusza się w górę i zachodzi na ciemną.
 * Pas leży na treści sekcji, ale pod elementami z własnym position i z-index od 1 w górę. Zdjęcie, które ma wystawać
 * ponad łuk (jak w oryginale), dostaje więc position: relative; z-index: 1. Zostaw u góry sekcji odstęp na wysokość łuku.
 * Sekcja bez position dostaje position: relative. overflow: hidden w sekcji nie przeszkadza przy "down",
 * przy "up" ucina łuk. Komponent nie zmienia przewijania, tylko czyta położenie pasa w oknie.
 * „Ogranicz ruch” w systemie: łuk jest od razu pełny i stoi.
 *
 * Zależności: brak. Jeden plik.
 */
function arcEdge(section, options) {
  const o = Object.assign(
    {
      color: null, // kolor łuku; null = tło sekcji powyżej ("down") albo tej sekcji ("up")
      height: "clamp(44px, 7.4vw, 142px)", // głębokość łuku (CSS), w oryginale 8 rem = 107 px przy oknie 1440 px
      width: 70, // pół szerokości elipsy w % szerokości sekcji: mniej = mocniej zaokrąglone boki
      direction: "down", // "down" = górna sekcja opada łukiem, "up" = dolna wybrzusza się w górę
      from: 1, // góra pasa na tej części wysokości okna = prosta krawędź
      to: 0.5, // dół pasa na tej części wysokości okna = pełny łuk
      auto: true, // false = tylko setProgress()
    },
    options || {}
  );
  if (!section) { console.warn("arcEdge: nie ma takiej sekcji na stronie."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const up = o.direction === "up";

  if (!document.getElementById("krl-style")) {
    const st = document.createElement("style");
    st.id = "krl-style";
    st.textContent = ":where(.krl-band){position:absolute;left:0;right:0;pointer-events:none;z-index:0;will-change:clip-path}";
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("krl-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  // kolor: pierwszy nieprzezroczysty wśród elementu, jego ostatnich dzieci i rodziców
  const solid = (el) => { const c = getComputedStyle(el).backgroundColor; return c && c !== "transparent" && !/,\s*0\)$|\/\s*0\)$/.test(c) ? c : null; };
  function findColor() {
    if (up) { for (let e = section; e; e = e.parentElement) { const c = solid(e); if (c) return c; } return "#fff"; }
    const prev = section.previousElementSibling;
    for (let e = prev; e; e = e.lastElementChild) { const c = solid(e); if (c) return c; }
    for (let e = section.parentElement; e; e = e.parentElement) { const c = solid(e); if (c) return c; }
    console.warn("arcEdge: nie udało się odczytać koloru sekcji powyżej, podaj go w opcji color.");
    return "#141414";
  }

  const oldPos = section.style.position;
  if (getComputedStyle(section).position === "static") section.style.position = "relative";
  const band = document.createElement("div");
  band.className = "krl-band"; band.setAttribute("aria-hidden", "true");
  band.style.background = o.color || findColor();
  band.style.height = o.height;
  band.style[up ? "bottom" : "top"] = up ? "calc(100% - 1px)" : "-1px"; // 1 px zakładki, żeby nie było szczeliny
  section.insertBefore(band, section.firstChild);

  let p = -1, manual = false;
  function render(v) {
    v = Math.min(1, Math.max(0, v));
    if (Math.abs(v - p) < 0.0002) return; p = v;
    band.style.clipPath = `ellipse(${o.width}% ${(v * 100).toFixed(2)}% at 50% ${up ? 100 : 0}%)`;
  }
  function update() {
    if (manual) return;
    if (reduce) { render(1); return; }
    const r = band.getBoundingClientRect(), H = window.innerHeight;
    const a = H * o.from, b = H * o.to - r.height; // położenie góry pasa na początku i na końcu ruchu
    render((a - r.top) / (a - b));
  }

  let raf = 0;
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
  let bound = false;
  const bind = (on) => { if (on === bound) return; bound = on; window[on ? "addEventListener" : "removeEventListener"]("scroll", onScroll, { passive: true, capture: true }); };
  let io = null;
  if (o.auto && !reduce) {
    io = new IntersectionObserver((en) => { bind(en[en.length - 1].isIntersecting); update(); }, { rootMargin: "25% 0px" }); // poza ekranem nic nie liczy
    io.observe(band);
    window.addEventListener("resize", onScroll);
  }
  if (o.auto || reduce) update(); else render(0);

  return {
    update, // policz jeszcze raz, gdy przesuwasz stronę własnym transform
    setProgress(v) { manual = true; render(v); },
    destroy() {
      cancelAnimationFrame(raf); if (io) io.disconnect(); bind(false);
      window.removeEventListener("resize", onScroll);
      band.remove(); section.style.position = oldPos;
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { arcEdge };
