/**
 * Dwa profile
 * Dwa duże wycięte obrazy wjeżdżają przy przewijaniu z lewej i z prawej, a teksty między nimi zbliżają się do siebie.
 *
 * Użycie:
 *   <section class="profile" style="position:relative;height:100vh;overflow:hidden;background:#F4F4ED;display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center">
 *     <img data-side="left" src="lewy.webp" alt="Opis" style="position:absolute;left:0;top:10vh;width:min(38vw,88vh)">
 *     <img data-side="right" src="prawy.webp" alt="Opis" style="position:absolute;right:0;top:10vh;width:min(38vw,88vh)">
 *     <div data-text="left" style="text-align:right"><h2>Pierwsza droga</h2><a href="/a">Wejdź</a></div>
 *     <div data-text="right"><h2>Druga droga</h2><a href="/b">Wejdź</a></div>
 *   </section>
 *   <section style="background:#222;height:100vh">Następna sekcja</section>
 *   <script src="dwa-profile.js"></script>
 *   <script>facingPair(document.querySelector(".profile"));</script>
 *
 * Układ jest Twój, komponent tylko przesuwa w bok elementy z `data-side` (duże obrazy) i `data-text` (teksty). Obrazy
 * najlepiej wycięte, na przezroczystym tle, zwrócone do siebie, wyższe od sekcji i ucięte jej dolnym brzegiem.
 * Ruch trwa od chwili, gdy góra sekcji wejdzie na dół okna, do chwili, gdy dojdzie tam jej dół. Obrazy hamują pod koniec.
 * Potem sekcja przypina się do okna, a następna najeżdża na nią od dołu, jak w oryginale. Do tego następna sekcja musi mieć
 * własne tło i mieć co najmniej wysokość okna, a żaden rodzic nie może mieć overflow: hidden. Komponent wkłada wtedy obie
 * sekcje we wspólny <div class="dpr-wrap">, żeby przypięcie skończyło się razem z następną sekcją. Nie chcesz tego: pin: false.
 * Sekcja ma mieć overflow: hidden (albo clip), inaczej wysunięte obrazy poszerzą stronę.
 * Przesuwane elementy nie mogą mieć własnego transform (do wyśrodkowania użyj grid, flex albo top i bottom).
 * Na telefonie przesunięcie maleje razem z oknem, a układ zmieniasz sam przez @media: najlepiej obrazy u góry (po ok. 48vw),
 * teksty jeden pod drugim na dole sekcji. „Ogranicz ruch”: wszystko stoi od razu na miejscu.
 *
 * Zależności: brak. Jeden plik.
 */
function facingPair(section, options) {
  const o = Object.assign(
    {
      images: 20, // o ile odsunięte są na starcie obrazy, w jednostkach (szerokość okna / 108)
      texts: 5, // o ile odsunięte są teksty
      textsEnd: 0.6, // teksty kończą ruch przy tej części wysokości sekcji
      pin: true, // przypnij gotową sekcję, następna najedzie na nią
    },
    options || {}
  );
  const sides = section ? Array.from(section.querySelectorAll("[data-side]")) : [], texts = section ? Array.from(section.querySelectorAll("[data-text]")) : [];
  if (!sides.length) { console.warn("facingPair: sekcja potrzebuje obrazów z atrybutem data-side=\"left\" i data-side=\"right\"."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const next = section.nextElementSibling, saved = [section.style.position, section.style.top, next && next.style.position, next && next.style.zIndex];
  let wrap = null;
  if (o.pin) {
    if (next) { wrap = document.createElement("div"); wrap.className = "dpr-wrap"; section.before(wrap); wrap.append(section, next); } // sticky puszcza na końcu tego pudełka
    section.style.position = "sticky"; section.style.top = "0px";
    if (next) { if (getComputedStyle(next).position === "static") next.style.position = "relative"; if (getComputedStyle(next).zIndex === "auto") next.style.zIndex = "1"; }
  }
  const items = [...sides.map((el) => [el, el.dataset.side, o.images, false]), ...texts.map((el) => [el, el.dataset.text, o.texts, true])]
    .map(([el, dir, amount, text]) => { el.style.willChange = "transform"; return { el, sign: dir === "right" ? 1 : -1, amount, text }; });

  let shown = -1, manual = null, unit = 13.3;
  function place(p) {
    if (Math.abs(p - shown) < 0.0002) return; shown = p;
    const img = Math.pow(1 - p, 3), txt = 1 - Math.min(1, p / o.textsEnd); // obrazy: power2.out, teksty: równo
    for (const it of items) { const x = it.sign * it.amount * unit * (it.text ? txt : img); it.el.style.transform = Math.abs(x) > 0.01 ? `translate3d(${x.toFixed(2)}px,0,0)` : "none"; }
  }
  function update() {
    if (manual !== null) { place(manual); return; }
    if (reduce) { place(1); return; }
    const r = section.getBoundingClientRect();
    place(Math.min(1, Math.max(0, (window.innerHeight - r.top) / Math.max(1, r.height))));
  }
  const measure = () => { unit = Math.min(1920, window.innerWidth) / 108; shown = -1; update(); };

  let raf = 0, bound = false;
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
  const bind = (on) => { if (on !== bound) { bound = on; window[on ? "addEventListener" : "removeEventListener"]("scroll", onScroll, { passive: true, capture: true }); } };
  const io = new IntersectionObserver((en) => { bind(en[en.length - 1].isIntersecting && !reduce); update(); }, { rootMargin: "10% 0px" });
  io.observe(section);
  window.addEventListener("resize", measure);
  measure();

  return {
    update,
    setProgress(p) { manual = p === null ? null : Math.min(1, Math.max(0, p)); update(); }, // null = znowu z przewijania
    destroy() {
      cancelAnimationFrame(raf); bind(false); io.disconnect(); window.removeEventListener("resize", measure);
      items.forEach((it) => { it.el.style.transform = ""; it.el.style.willChange = ""; });
      section.style.position = saved[0]; section.style.top = saved[1];
      if (wrap) wrap.replaceWith(...wrap.childNodes);
      if (next && o.pin) { next.style.position = saved[2]; next.style.zIndex = saved[3]; }
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { facingPair };
