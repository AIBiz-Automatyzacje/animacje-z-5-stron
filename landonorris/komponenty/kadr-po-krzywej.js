/**
 * Kadr po krzywej
 * Duże zdjęcie przy przewijaniu maleje i leci łagodnym łukiem przed tekstem do małego miejsca niżej, po drodze przeskakując na kolejne zdjęcia.
 *
 * Użycie:
 *   <section class="lot" style="position:relative;padding:4vw;height:220vh">
 *     <div data-stop style="position:absolute;right:4vw;top:16vw;width:44vw;height:52vw"></div>
 *     <h2 style="margin-top:80vw">Długi tekst, przed którym przelatuje zdjęcie</h2>
 *     <div data-stop style="position:absolute;left:40vw;top:98vw;width:20vw;height:23vw"></div>
 *     <div data-stop style="position:absolute;left:46vw;bottom:24vh;width:7vw;height:8vw"></div>
 *     <div data-fly><img src="1.jpg" alt="Opis"><img src="2.jpg" alt=""><img src="3.jpg" alt=""><img src="4.jpg" alt=""></div>
 *   </section>
 *   <script src="kadr-po-krzywej.js"></script>
 *   <script>curveFlight(document.querySelector(".lot"));</script>
 *
 * Trzy puste ramki `data-stop` wyznaczają drogę: początek, środek i cel. Położenie i rozmiar każdej ustawiasz zwykłym CSS,
 * najlepiej w jednostkach vw, żeby układ trzymał proporcje. Najładniej wygląda, gdy wszystkie mają podobne proporcje boków.
 * Komponent sam je odczytuje, także po zmianie rozmiaru okna, i łączy dwiema łagodnymi krzywymi.
 * `data-fly` to kadr z obrazkami (2 do 12). Leży nad treścią sekcji i nie łapie kursora. Zdjęcia zmieniają się bez
 * przenikania, każde na równym odcinku drogi. Pierwszy obrazek daj największy, następne mogą być mniejsze.
 * Lot zaczyna się, gdy góra sekcji dojdzie do góry okna, a kończy, gdy jej dół dojdzie do środka okna. Sekcja ma więc
 * mieć ponad 1,5 wysokości okna, a cel leżeć blisko jej dołu, żeby było go widać po lądowaniu.
 * Przewijanie w górę cofa cały lot. Rodzice sekcji mogą mieć dowolny overflow, nic nie jest przypinane.
 * „Ogranicz ruch” w systemie: pierwsze zdjęcie stoi w pierwszej ramce, a ostatnie w ramce docelowej.
 *
 * Zależności: brak. Jeden plik.
 */
function curveFlight(section, options) {
  const o = Object.assign(
    {
      start: 0, // góra sekcji na tej części wysokości okna = początek lotu
      end: 0.5, // dół sekcji na tej części wysokości okna = koniec lotu
      startNarrow: -0.2, // to samo poniżej 992 px: lot rusza, gdy zjedzie 20% wysokości sekcji (wartość ujemna = część sekcji)
      endNarrow: 0.8,
      drop: 0.8, // jak długo kadr leci prosto w dół, zanim skręci (0 do 1)
      zIndex: 5, // warstwa kadru w sekcji
      onChange: null, // funkcja (numer zdjęcia) przy każdej zmianie
    },
    options || {}
  );
  const stops = section ? Array.from(section.querySelectorAll("[data-stop]")).slice(0, 3) : [], fly = section && section.querySelector("[data-fly]");
  if (stops.length < 3 || !fly) { console.warn("curveFlight: sekcja potrzebuje trzech ramek data-stop i jednego kadru data-fly z obrazkami."); return null; }
  const pics = Array.from(fly.querySelectorAll("img,video,picture")).filter((p) => !p.parentElement.closest("picture"));
  if (!pics.length) { console.warn("curveFlight: w kadrze data-fly nie ma zdjęć."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!document.getElementById("kpk-style")) {
    const st = document.createElement("style");
    st.id = "kpk-style";
    st.textContent = `:where(.kpk-fly){position:absolute;left:0;top:0;overflow:hidden;pointer-events:none;will-change:transform}
:where(.kpk-pic){position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("kpk-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  const savedPos = section.style.position, savedFly = fly.getAttribute("style");
  if (getComputedStyle(section).position === "static") section.style.position = "relative";
  fly.classList.add("kpk-fly"); fly.style.zIndex = String(o.zIndex);
  pics.forEach((p) => p.classList.add("kpk-pic"));
  stops.forEach((s) => { s.style.pointerEvents = "none"; });

  // ---------- droga ----------
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  let P = [], table = [], len = 0;
  function measure() {
    const a = section.getBoundingClientRect();
    P = stops.map((s) => { const r = s.getBoundingClientRect(); return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, w: r.width, h: r.height }; });
    const [p0, p1, p2] = P, d1 = p1.y - p0.y, d2 = p2.y - p1.y;
    path.setAttribute("d", `M${p0.x} ${p0.y}C${p0.x} ${p0.y + d1 * o.drop} ${p1.x} ${p1.y - Math.min(800, d1 * 0.3)} ${p1.x} ${p1.y}C${p1.x} ${p1.y + Math.min(80, d2 * 0.3)} ${p1.x + (p2.x - p1.x) * 0.6} ${p2.y - d2 * 0.2} ${p2.x} ${p2.y}`);
    len = path.getTotalLength();
    table = Array.from({ length: 161 }, (_, i) => { const q = path.getPointAtLength((len * i) / 160); return [q.x, q.y]; }); // punkty co równy kawałek drogi
    shown = -1; update();
  }

  // ---------- rysowanie ----------
  let shown = -1, manual = null, pic = -1;
  function show(i) { if (i === pic) return; pic = i; pics.forEach((p, k) => { p.style.opacity = k === i ? "1" : "0"; }); if (o.onChange) o.onChange(i); }
  function place(p) {
    if (Math.abs(p - shown) < 0.00005) return; shown = p;
    const t = p * 160, i = Math.min(159, Math.floor(t)), f = t - i, x = table[i][0] + (table[i + 1][0] - table[i][0]) * f, y = table[i][1] + (table[i + 1][1] - table[i][1]) * f;
    const k = p < 0.5 ? p * 2 : p * 2 - 1, a = P[p < 0.5 ? 0 : 1], b = P[p < 0.5 ? 1 : 2]; // rozmiar: równo, w dwóch połowach
    const w = a.w + (b.w - a.w) * k, h = a.h + (b.h - a.h) * k;
    fly.style.width = w.toFixed(2) + "px"; fly.style.height = h.toFixed(2) + "px";
    fly.style.transform = `translate3d(${(x - w / 2).toFixed(2)}px,${(y - h / 2).toFixed(2)}px,0)`;
    show(Math.min(pics.length - 1, Math.floor(p * pics.length)));
  }
  function update() {
    if (manual !== null) { place(manual); return; }
    if (reduce) { place(0); return; }
    const r = section.getBoundingClientRect(), H = window.innerHeight, narrow = window.innerWidth < 992;
    const s = narrow ? o.startNarrow : o.start, e = narrow ? o.endNarrow : o.end;
    const from = s < 0 ? r.height * s : H * s, to = H * e - r.height; // położenie góry sekcji na początku i na końcu lotu
    place(from - to < 1 ? 0 : Math.min(1, Math.max(0, (from - r.top) / (from - to))));
  }

  // przy ograniczonym ruchu: druga, nieruchoma kopia ostatniego zdjęcia w celu
  let still = null;
  if (reduce && pics.length > 1) { still = pics[pics.length - 1].cloneNode(true); still.classList.remove("kpk-pic"); still.setAttribute("aria-hidden", "true"); still.style.cssText = "width:100%;height:100%;object-fit:cover;display:block"; stops[2].appendChild(still); }

  let raf = 0, bound = false;
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
  const bind = (on) => { if (on !== bound) { bound = on; window[on ? "addEventListener" : "removeEventListener"]("scroll", onScroll, { passive: true, capture: true }); } };
  const io = new IntersectionObserver((en) => { bind(en[en.length - 1].isIntersecting && !reduce); update(); }, { rootMargin: "10% 0px" });
  io.observe(section);
  const ro = new ResizeObserver(measure); ro.observe(section); stops.forEach((s) => ro.observe(s));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (fly.classList.contains("kpk-fly")) measure(); });
  measure();

  return {
    update, refresh: measure,
    setProgress(p) { manual = p === null ? null : Math.min(1, Math.max(0, p)); update(); }, // null = znowu z przewijania
    destroy() {
      cancelAnimationFrame(raf); bind(false); io.disconnect(); ro.disconnect(); if (still) still.remove();
      fly.classList.remove("kpk-fly"); savedFly === null ? fly.removeAttribute("style") : fly.setAttribute("style", savedFly);
      pics.forEach((p) => { p.classList.remove("kpk-pic"); p.style.opacity = ""; }); stops.forEach((s) => { s.style.pointerEvents = ""; });
      section.style.position = savedPos;
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { curveFlight };
