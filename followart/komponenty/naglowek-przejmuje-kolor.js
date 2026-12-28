/**
 * Nagłówek, który przejmuje kolor sekcji
 * Pasek nagłówka ma zawsze kolor sekcji, która pod nim leży, a gdy dojeżdża następna, granica kolorów przechodzi przez pasek
 * dokładnie razem z jej krawędzią. Napisy stoją w miejscu i mogą zmieniać kolor na tej samej granicy.
 *
 * Użycie:
 *   <header class="pasek" style="position:fixed;top:0;left:0;right:0;height:60px;z-index:20;border-bottom:1px solid">Logo i menu</header>
 *   <main>
 *     <section data-header-color="#E8590C" data-header-ink="#141414" style="background:#E8590C">…</section>
 *     <section data-header-color="#141414" data-header-ink="#FFFFFF" style="background:#141414">…</section>
 *   </main>
 *   <script src="naglowek-przejmuje-kolor.js"></script>
 *   <script>headerTint(document.querySelector(".pasek"), { sections: "main > section", ink: true });</script>
 *
 * Mechanizm: komponent patrzy, która sekcja leży pod każdą wysokością paska, i maluje tło paska gradientem z ostrymi progami,
 * czyli pasami w kolorach sekcji. Próg leży tam, gdzie górna krawędź dojeżdżającej sekcji, bez czasu trwania i bez wygładzania.
 * Przy ink: true w chwili przejścia nad paskiem pojawia się jego kopia z napisami w nowym kolorze, przycięta tą samą krawędzią, więc litera
 * w połowie na starym, a w połowie na nowym tle ma dwa kolory. Gdy przejście się skończy, kopia znika.
 *
 * Wymagania i ograniczenia:
 * - Nagłówek ma mieć position: fixed albo sticky i leżeć nad treścią (z-index). Własne tło i color dostaje od komponentu,
 *   więc linki i ikony w środku niech biorą kolor z currentColor albo color: inherit.
 * - Kolor sekcji: atrybut data-header-color, a bez niego kolor tła sekcji z CSS. Sekcja z obrazem w tle musi mieć atrybut.
 * - Kolor napisów (tylko ink: true): atrybut data-header-ink, a bez niego jaśniejszy albo ciemniejszy z opcji inks, zależnie od tego,
 *   który jest czytelniejszy na kolorze sekcji. Bez ink: true napisy mają zawsze kolor z CSS (na stronie, z której pochodzi ruch, wszędzie białe),
 *   więc sprawdź kontrast na każdej sekcji.
 * - Kopia paska jest sąsiadem nagłówka, ma aria-hidden i inert, a z identyfikatorów (id) jest oczyszczona: wygląd nagłówka pisz na klasy albo znacznik, nie na id.
 *   Przez ułamek sekundy, gdy krawędź przechodzi przez pasek, kliknięcia trafiają w prawdziwy nagłówek pod kopią.
 * - Sekcje mogą być zwykłe (jedna pod drugą) albo przyklejone i nachodzące na siebie, także z obrotem z komponentu sekcje-przechylone
 *   (uruchom go wcześniej). Liczy się górna krawędź sekcji. Przy większym obrocie granica w pasku jest pozioma, a krawędź sekcji nie, dlatego
 *   pasek powinien być niski: na jego wysokości kartka jest już prawie prosta.
 * - Strona w przewijanej ramce: podaj ją w opcji scroller.
 * - Przy „ogranicz ruch” w systemie (prefers-reduced-motion) nic się nie zmienia: granica idzie tylko razem z przewijaniem.
 *
 * Zależności: brak. Jeden plik.
 */
function headerTint(header, options) {
  const o = Object.assign(
    {
      sections: "[data-header-color]", // sekcje: selektor albo lista elementów, w kolejności na stronie
      scroller: null, // przewijana ramka; null = okno przeglądarki
      ink: false, // true = napisy zmieniają kolor na granicy (druga warstwa przycięta tą samą krawędzią)
      inks: ["#FFFFFF", "#141414"], // kolory napisów do wyboru, gdy sekcja nie ma data-header-ink
      themeColor: false, // true = kolor paska trafia też do <meta name="theme-color"> (pasek przeglądarki na telefonie)
      onChange: null, // funkcja (sekcja, numer) wywoływana, gdy pasek w całości przejdzie na nową sekcję
    },
    options || {}
  );

  if (!header) { console.warn("headerTint: nie podano nagłówka."); return null; }
  const secs = typeof o.sections === "string" ? Array.from(document.querySelectorAll(o.sections)) : Array.from(o.sections || []);
  if (!secs.length) { console.warn(`headerTint: nie ma sekcji „${o.sections}”. Dodaj im atrybut data-header-color albo podaj selektor w opcji sections.`); return null; }

  const source = o.scroller || window;
  const was = header.getAttribute("style");
  const own = { backgroundColor: header.style.backgroundColor, backgroundImage: header.style.backgroundImage, color: header.style.color, transition: header.style.transition };
  // przejście z reguły strony *{transition:all} rozmyłoby zmianę koloru, a granica ma być ostra
  if (/(^|[ ,])(all|color|background-color|background)(,|$)/.test(getComputedStyle(header).transitionProperty)) header.style.transition = "none";

  // ---------- kolory ----------
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const lum = (c) => {
    pen.fillStyle = "#000"; pen.fillStyle = c; pen.clearRect(0, 0, 1, 1); pen.fillRect(0, 0, 1, 1);
    const [r, g, b] = Array.from(pen.getImageData(0, 0, 1, 1).data).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  let paints = [];
  const readColors = () => {
    let blank = 0;
    paints = secs.map((s) => {
      let bg = s.getAttribute("data-header-color");
      if (!bg) { bg = getComputedStyle(s).backgroundColor; if (/^(transparent|rgba\(.*, 0\))$/.test(bg)) { blank++; bg = "transparent"; } }
      const ink = !o.ink ? "" : s.getAttribute("data-header-ink") || (bg === "transparent" ? "" : o.inks.slice().sort((a, b) => contrast(b, bg) - contrast(a, bg))[0]);
      return { bg, ink };
    });
    if (blank) console.warn(`headerTint: ${blank} sekcji nie ma ani data-header-color, ani koloru tła, więc pasek będzie nad nimi przezroczysty.`);
  };
  readColors();

  // ---------- kopia paska z napisami w kolorze dojeżdżającej sekcji ----------
  let copy = null;
  const openCopy = () => {
    copy = header.cloneNode(true);
    copy.removeAttribute("id"); copy.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
    copy.querySelectorAll("video,audio,iframe,script").forEach((e) => e.remove());
    copy.setAttribute("aria-hidden", "true"); copy.inert = true; copy.setAttribute("data-header-copy", "");
    Object.assign(copy.style, { position: "fixed", right: "auto", bottom: "auto", margin: "0", transform: "none", boxSizing: "border-box", pointerEvents: "none", transition: "none", backgroundImage: "none" });
    header.parentNode.appendChild(copy);
  };
  const closeCopy = () => { if (copy) copy.remove(); copy = null; };

  // ---------- która sekcja leży pod paskiem ----------
  let last = -1, raf = 0;
  const meta = o.themeColor ? document.querySelector('meta[name="theme-color"]') || Object.assign(document.createElement("meta"), { name: "theme-color" }) : null;
  const metaWas = meta && meta.isConnected ? meta.content : null;
  if (meta && !meta.isConnected) document.head.appendChild(meta);

  function paint() {
    const h = header.getBoundingClientRect();
    if (h.height < 1) return;
    // pasy od góry: na danej wysokości widać ostatnią sekcję, której górna krawędź jest wyżej
    let base = 0;
    const cuts = [];
    secs.forEach((s, i) => {
      const y = s.getBoundingClientRect().top - h.top;
      if (y <= 0) { base = i; cuts.length = 0; }
      else if (y < h.height) { while (cuts.length && cuts[cuts.length - 1].y >= y) cuts.pop(); cuts.push({ y, i }); }
    });
    const A = paints[base];
    header.style.backgroundColor = A.bg;
    if (o.ink) header.style.color = A.ink;
    if (!cuts.length) {
      header.style.backgroundImage = "none";
      closeCopy();
      if (base !== last) { last = base; if (meta) meta.content = A.bg; if (typeof o.onChange === "function") o.onChange(secs[base], base); }
      return;
    }
    const bands = (list, first) => { // gradient z ostrymi progami; położenie liczone od wewnętrznej krawędzi paska
      const stops = [`${first} 0px`]; let c = first;
      list.forEach(({ y, i }) => { stops.push(`${c} ${y.toFixed(2)}px`, `${paints[i].bg} ${y.toFixed(2)}px`); c = paints[i].bg; });
      return `linear-gradient(180deg, ${stops.join(", ")}, ${c} 100%)`;
    };
    header.style.backgroundImage = bands(cuts, A.bg);
    const Z = paints[cuts[cuts.length - 1].i];
    if (!o.ink || Z.ink === A.ink) { closeCopy(); return; }
    if (!copy) openCopy();
    const cut = cuts.find(({ i }) => paints[i].ink === Z.ink); // od tej krawędzi w dół napisy mają nowy kolor
    Object.assign(copy.style, { left: h.left + "px", top: h.top + "px", width: h.width + "px", height: h.height + "px", color: Z.ink, backgroundColor: "transparent", clipPath: `inset(${cut.y.toFixed(2)}px 0 0 0)` });
    // kopia ma własne tło, żeby zakryć stare napisy pod spodem
    copy.style.backgroundImage = bands(cuts, A.bg);
    // ramka z position: fixed w środku przekształconego przodka liczy się od niego: wyrównaj do prawdziwego paska
    const c = copy.getBoundingClientRect();
    if (Math.abs(c.left - h.left) > 0.5 || Math.abs(c.top - h.top) > 0.5) { copy.style.left = 2 * h.left - c.left + "px"; copy.style.top = 2 * h.top - c.top + "px"; }
  }

  const frame = () => { raf = 0; paint(); };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const onResize = () => { closeCopy(); wake(); };
  source.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", onResize);
  const ro = "ResizeObserver" in window ? new ResizeObserver(wake) : null;
  if (ro) { ro.observe(header); secs.forEach((s) => ro.observe(s)); }
  paint();

  return {
    refresh: paint, // wołaj, gdy sam ustawiasz przewinięcie i chcesz zmiany w tej samej klatce
    recolor() { readColors(); closeCopy(); last = -1; paint(); }, // wołaj po zmianie kolorów sekcji (np. tryb ciemny)
    destroy() {
      cancelAnimationFrame(raf); raf = 0;
      source.removeEventListener("scroll", wake);
      window.removeEventListener("resize", onResize);
      if (ro) ro.disconnect();
      closeCopy();
      Object.assign(header.style, own);
      if (was === null) { if (!header.getAttribute("style")) header.removeAttribute("style"); }
      else { const t = document.createElement("i"); t.setAttribute("style", was); if (t.style.cssText === header.style.cssText) header.setAttribute("style", was); }
      if (meta) { if (metaWas === null) meta.remove(); else meta.content = metaWas; }
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { headerTint };
