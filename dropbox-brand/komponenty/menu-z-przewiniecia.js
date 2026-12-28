/**
 * Menu z przewinięcia
 * Na samym dole strony dalsze kręcenie kółkiem wygasza i lekko zmniejsza treść, a przycisk menu
 * wypełnia się ciemniejszym kolorem jak wskazówka zegara. Gdy koło się domknie, woła onOpen.
 *
 * Użycie:
 *   <main id="tresc">…długa strona…</main>
 *   <button id="menu">☰</button>
 *   <script src="menu-z-przewiniecia.js"></script>
 *   <script>
 *     overscrollMenu({ content: document.getElementById("tresc"), button: document.getElementById("menu"),
 *                      onOpen: () => mojeMenu.open() });
 *   </script>
 *
 * Skrypt sumuje ruch kółka tylko wtedy, gdy strona jest już na dole, i cały czas tę sumę zmniejsza,
 * więc trzeba kręcić odpowiednio szybko (przypadkowe dociągnięcie do końca nic nie otwiera).
 * Postęp jest wygładzany średnią z 3 ostatnich wartości i krokiem 0,2 na klatkę; trafia też do
 * zmiennej CSS --overscroll-progress na `content`. Pasuje do komponentu menu-sprezyste.js (jego `button`).
 * Przycisk stylizujesz w swoim CSS, wypełnienie samo bierze jego tło i zaokrąglenie. Na `content` i `footer`
 * komponent wyłącza przejścia (transition), bo rusza nimi w każdej klatce.
 * Przy włączonym „ogranicz ruch” treść nie gaśnie, a przycisk wypełnia się bez wygładzania.
 *
 * Zależności: brak. Jeden plik.
 */
function overscrollMenu(options) {
  const o = Object.assign(
    {
      scroller: window, // co jest przewijane: window albo element z overflow: auto
      content: null, // element, który gaśnie i maleje (opacity 1 − p, scale 1 − 0,05·p)
      footer: null, // opcjonalny element podjeżdżający do góry o 2vh · p
      button: null, // przycisk, który wypełnia się jak wskazówka zegara
      fill: null, // kolor wypełnienia; null = kolor przycisku zmieszany w 60% z czernią
      threshold: 1500, // ile jednostek kółka trzeba nazbierać
      decayPerSecond: 3750, // ile ubywa na sekundę (oryginał: 15 co 2 ms, w praktyce ok. 3750/s)
      resetDelay: 1000, // ms po otwarciu, po których licznik się zeruje
      when: null, // funkcja() => boolean; gdy zwróci false, kółko jest ignorowane (np. menu już otwarte)
      onOpen: null, // funkcja() wołana, gdy postęp dojdzie do 1
      onProgress: null, // funkcja(p) przy każdej zmianie postępu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "osm-";
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("osm-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "osm-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.osm-btn){position:relative}
:where(.osm-fill){display:block;position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1}`;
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
  if (o.content) pin(o.content, { transition: "none" });
  if (o.footer) pin(o.footer, { transition: "none" });

  let fillEl = null;
  // z przycisku oddajemy tylko te dwie własności: resztę stylu może w tym czasie zmieniać jego właściciel (np. menu-sprezyste.js)
  const mine = o.button && [o.button.style.position, o.button.style.isolation];
  if (o.button) {
    o.button.classList.add("osm-btn");
    if (getComputedStyle(o.button).position === "static") o.button.style.position = "relative";
    o.button.style.isolation = "isolate"; // bez tego wypełnienie schowałoby się pod tłem przycisku
    fillEl = document.createElement("osm-fill");
    fillEl.style.transition = "none";
    fillEl.className = P + "fill";
    fillEl.setAttribute("aria-hidden", "true");
    o.button.insertBefore(fillEl, o.button.firstChild);
  }
  const fillColor = () => o.fill || `color-mix(in srgb, ${getComputedStyle(o.button).backgroundColor} 60%, #000)`;

  let overscroll = 0, current = 0, frozen = false, dead = false, raf = 0, last = 0, resetTimer = 0;
  const history = [0, 0, 0];

  function atBottom() {
    const s = o.scroller;
    if (s === window) return Math.ceil(window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 2;
    return Math.ceil(s.scrollTop + s.clientHeight) >= s.scrollHeight - 2;
  }

  function apply(p) {
    const v = Math.max(0, Math.min(1, p));
    if (o.content) {
      o.content.style.setProperty("--overscroll-progress", v);
      if (!reduce) { o.content.style.opacity = 1 - v; o.content.style.transform = v ? `scale(${1 - 0.05 * v})` : ""; }
    }
    if (o.footer && !reduce) o.footer.style.transform = v ? `translateY(${-2 * v}vh)` : "";
    if (fillEl) fillEl.style.background = v ? `conic-gradient(${fillColor()} ${v * 360}deg, transparent 0deg)` : "";
    if (o.onProgress) o.onProgress(v);
  }

  function frame(now) {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    if (!frozen) overscroll = Math.max(0, overscroll - o.decayPerSecond * dt);
    // wygładzenie: średnia z 3 ostatnich wartości i krok 0,2 na klatkę
    const raw = Math.min(overscroll / o.threshold, 1.1);
    history.shift(); history.push(raw);
    const avg = (history[0] + history[1] + history[2]) / 3;
    current = reduce ? raw : current + (avg - current) * 0.2;
    if (current <= 0.01 && overscroll === 0) current = 0;
    apply(current);
    if (current >= 1 && !frozen) {
      frozen = true;
      if (o.onOpen) o.onOpen();
      resetTimer = setTimeout(() => { overscroll = 0; frozen = false; wake(); }, o.resetDelay);
    }
    if (overscroll > 0 || current > 0) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }

  // dodaj ruch kółka (z kodu albo z prawdziwego zdarzenia)
  function feed(deltaY) {
    if (frozen || deltaY <= 0) return;
    if (o.when && !o.when()) return;
    overscroll = Math.min(overscroll + deltaY, o.threshold * 1.1);
    wake();
  }
  const onWheel = (e) => { if (atBottom()) feed(e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY); };
  o.scroller.addEventListener("wheel", onWheel, { passive: true });

  return {
    feed,
    get progress() { return current; },
    reset() { overscroll = 0; frozen = false; clearTimeout(resetTimer); wake(); },
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf); clearTimeout(resetTimer);
      o.scroller.removeEventListener("wheel", onWheel);
      apply(0);
      if (fillEl) fillEl.remove();
      if (o.button) {
        o.button.classList.remove(P + "btn");
        [o.button.style.position, o.button.style.isolation] = mine;
        for (const k of ["style", "class"]) if (!o.button.getAttribute(k)) o.button.removeAttribute(k);
      }
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { overscrollMenu };
