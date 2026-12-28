/**
 * Kafel rozrasta się w podstronę
 * Po kliknięciu kafla pozostałe gasną, a kliknięty rośnie do rozmiaru całego pola, ciemnieje,
 * a jego mały tytuł powiększa się do nagłówka. Po 600 ms przejście oddaje stery: zmienia adres albo woła funkcję.
 *
 * Użycie:
 *   <nav id="menu" style="display:grid;grid-template-columns:1fr 1fr;height:100vh">
 *     <a data-tile href="/lekcja-1"><span data-tile-title>Lekcja 1</span></a>
 *     <a data-tile href="/lekcja-2"><span data-tile-title>Lekcja 2</span></a>
 *   </nav>
 *   <script src="kafel-w-podstrone.js"></script>
 *   <script>tileToPage(document.getElementById("menu"));</script>
 *
 * Kafel rośnie do rozmiaru kontenera (na pełnym ekranie: do całego okna). Na wąskich ekranach
 * i przy ograniczonym ruchu działa zwykły link. Wygląd kafli ustawiasz w swoim CSS, kolory podstrony (tło razem
 * z kolorem tytułu) w opcjach. Przejście (transition) kafli ustawia komponent.
 * Zależności: brak. Jeden plik.
 */
function tileToPage(container, options) {
  const o = Object.assign(
    {
      tiles: "[data-tile]", // selektor kafli
      title: "[data-tile-title]", // selektor tytułu w kaflu
      pageBg: "#141414", // kolor, w który przechodzi kafel
      pageFg: "#FFFFFF", // kolor tytułu na podstronie
      titleScale: 4, // ile razy rośnie tytuł
      duration: 600, // czas przejścia, ms
      minWidth: 992, // poniżej tej szerokości okna: zwykły link
      onNavigate: null, // (href, page, tile) => {} zamiast zmiany adresu; page to powiększony kafel
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dtp-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dtp-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dtp-root){position:relative}
:where(.dtp-page>*:not(.dtp-title)){transition:opacity .3s ease}
:where(.dtp-page.dtp-big>*:not(.dtp-title)){opacity:0}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);
  // to, bez czego efekt nie działa, idzie wprost na element: reguły strony (*{transition:…}, svg{height:auto}) tego nie ruszą
  const before = new Map();
  const keep = (n) => { if (!before.has(n)) before.set(n, n.getAttribute("style")); };
  const pin = (n, css) => { keep(n); for (const k in css) n.style.setProperty(k, css[k]); };
  const giveBack = () => before.forEach((v, n) => {
    if (n.getAttribute("style") !== v) { if (v === null) n.removeAttribute("style"); else n.setAttribute("style", v); } // odczyt przed usunięciem: bez niego Chrome zostawia puste style=""
    if (!n.getAttribute("class")) n.removeAttribute("class");
  });

  keep(container);
  container.classList.add("dtp-root");
  if (getComputedStyle(container).position === "static") container.style.position = "relative";
  const tiles = Array.from(container.querySelectorAll(o.tiles));
  tiles.forEach((t) => { t.classList.add("dtp-fade"); pin(t, { transition: "opacity .2s ease" }); });
  // gaszenie siatki: wprost na kaflach, a przy powrocie wraca to, co miały wcześniej
  const own = new Map(tiles.map((t) => [t, [t.style.opacity, t.style.pointerEvents]]));
  const closing = (on) => {
    container.classList.toggle("dtp-closing", on);
    own.forEach(([op, ev], t) => { t.style.opacity = on ? "0" : op; t.style.pointerEvents = on ? "none" : ev; });
  };

  let page = null, source = null, timer = 0, busy = false, dead = false, kids = [], seen = "";

  function open(tile) {
    if (busy) return;
    busy = true;
    const cr = container.getBoundingClientRect(), r = tile.getBoundingClientRect();
    const titleEl = tile.querySelector(o.title);
    const tr = titleEl ? titleEl.getBoundingClientRect() : null;
    const cs = getComputedStyle(tile);

    // kopia kafla nad siatką: to ona rośnie, oryginał chowa się razem z resztą
    page = tile.cloneNode(true);
    page.classList.remove("dtp-fade");
    page.classList.add("dtp-page");
    page.removeAttribute("href");
    page.setAttribute("aria-hidden", "true");
    // to jest kopia, więc wszystko, co ją ustawia i porusza, siedzi na niej wprost
    Object.assign(page.style, {
      position: "absolute", margin: "0", zIndex: "99", boxSizing: "border-box", overflow: "hidden", maxWidth: "none", maxHeight: "none", minWidth: "0", minHeight: "0",
      transitionProperty: "left,top,width,height,border-radius,background-color", transitionTimingFunction: "cubic-bezier(.65,0,.15,1)",
    });
    const x = r.left - cr.left + container.scrollLeft, y = r.top - cr.top + container.scrollTop;
    Object.assign(page.style, {
      left: x + "px", top: y + "px", width: r.width + "px", height: r.height + "px",
      transitionDuration: "0s", backgroundColor: cs.backgroundColor, borderRadius: cs.borderRadius, transform: "none",
    });
    const pTitle = titleEl && page.querySelector(o.title);
    if (pTitle) {
      pTitle.classList.add("dtp-title");
      Object.assign(pTitle.style, { position: "absolute", margin: "0", transformOrigin: "0 50%", whiteSpace: "nowrap", transitionProperty: "top,transform,color", transitionTimingFunction: "cubic-bezier(.4,0,.2,1)", transitionDelay: "0s" });
      Object.assign(pTitle.style, { left: tr.left - r.left + "px", top: tr.top - r.top + "px", transitionDuration: "0s", transform: "translateY(0) scale(1)" });
      pTitle.dataset.y0 = tr.top - r.top;
    }
    kids = Array.from(page.children).filter((c) => c !== pTitle).map((c) => [c, c.style.opacity]);
    kids.forEach(([c]) => { c.style.transition = "opacity .3s ease"; });
    container.appendChild(page);
    source = tile;
    keep(tile);
    seen = tile.style.visibility;
    tile.style.visibility = "hidden";
    closing(true);
    void page.offsetWidth;

    const d = o.duration / 1000 + "s";
    Object.assign(page.style, {
      transitionDuration: d, left: 0, top: 0, width: container.clientWidth + "px", height: container.clientHeight + "px",
      borderRadius: "0px", backgroundColor: o.pageBg, color: o.pageFg,
    });
    page.classList.add("dtp-big");
    kids.forEach(([c]) => { c.style.opacity = "0"; });
    if (pTitle) Object.assign(pTitle.style, { transitionDuration: d, top: "50%", transform: `translateY(-50%) scale(${o.titleScale})`, color: o.pageFg });

    timer = setTimeout(() => {
      busy = false;
      const href = tile.getAttribute("href");
      if (o.onNavigate) o.onNavigate(href, page, tile);
      else if (href) window.location.href = href;
    }, o.duration);
  }

  // powrót do siatki (przydaje się, gdy podstrona otwiera się w tym samym dokumencie)
  function back() {
    if (!page || busy) return;
    busy = true;
    const cr = container.getBoundingClientRect(), r = source.getBoundingClientRect();
    const cs = getComputedStyle(source);
    const pTitle = page.querySelector(".dtp-title");
    Object.assign(page.style, {
      left: r.left - cr.left + "px", top: r.top - cr.top + "px", width: r.width + "px", height: r.height + "px",
      borderRadius: cs.borderRadius, backgroundColor: cs.backgroundColor, color: cs.color,
    });
    page.classList.remove("dtp-big");
    kids.forEach(([c, op]) => { c.style.opacity = op; });
    if (pTitle) Object.assign(pTitle.style, { top: pTitle.dataset.y0 + "px", transform: "translateY(0) scale(1)", color: "" });
    closing(false);
    timer = setTimeout(() => { page.remove(); page = null; source.style.visibility = seen; busy = false; }, o.duration);
  }

  const onClick = (e) => {
    const tile = e.target.closest(o.tiles);
    if (!tile || !container.contains(tile) || tile.classList.contains("dtp-page")) return;
    if (reduce || window.innerWidth < o.minWidth) return; // zwykły link
    e.preventDefault();
    open(tile);
  };
  container.addEventListener("click", onClick);

  return {
    open(i) { const t = typeof i === "number" ? tiles[i] : i; if (t && !reduce) open(t); }, // otwórz kafel z kodu
    back, // wróć do siatki
    get page() { return page; },
    destroy() {
      if (dead) return;
      dead = true;
      clearTimeout(timer);
      container.removeEventListener("click", onClick);
      if (page) page.remove();
      tiles.forEach((t) => t.classList.remove("dtp-fade"));
      container.classList.remove("dtp-root", "dtp-closing");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { tileToPage };
