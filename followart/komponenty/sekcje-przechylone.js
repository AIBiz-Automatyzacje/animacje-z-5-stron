/**
 * Sekcje wjeżdżające jak przechylone karty
 * Przy przewijaniu każda kolejna sekcja wjeżdża od dołu obrócona i przesunięta w prawo, prostuje się po drodze
 * i przykrywa poprzednią, która w tym czasie stoi przyklejona do góry okna.
 *
 * Użycie:
 *   <main id="sekcje">
 *     <section style="background:#E8590C">Pierwsza</section>
 *     <section style="background:#fff">Druga</section>
 *     <section style="background:#141414;color:#fff">Trzecia</section>
 *   </main>
 *   <script src="sekcje-przechylone.js"></script>
 *   <script>tiltedSections(document.getElementById("sekcje"), { hold: 0.5 });</script>
 *
 * Mechanizm: każda sekcja (bezpośrednie dziecko kontenera) dostaje position: sticky; top: 0 i wysokość okna,
 * więc następna przewija się nad poprzednią. Komponent liczy, jak daleko górna krawędź wjeżdżającej sekcji
 * jest od góry okna (n od 1 na dole okna do 0 u góry), podnosi to do kwadratu (r = n²) i ustawia
 * translateX(r · 8,61%) rotate(r · 15deg) z punktem obrotu w lewym górnym rogu. Pierwsza sekcja się nie rusza.
 *
 * Wymagania i ograniczenia:
 * - Sekcje to bezpośrednie dzieci kontenera i muszą mieć własne, nieprzezroczyste tło (inaczej widać
 *   przykrytą sekcję). Każda ma wysokość okna; co się nie zmieści, zostaje przycięte, więc dłuższą treść
 *   dziel na kilka sekcji.
 * - Żaden przodek kontenera nie może mieć overflow: hidden ani auto (wyłącza sticky), chyba że to on jest
 *   przewijanym oknem: wtedy podaj go w opcji scroller. Kontener sam ma overflow-x: clip, żeby obrócone
 *   rogi nie robiły poziomego paska przewijania.
 * - Opcja hold dokłada przerwę między sekcjami: ułożona sekcja stoi tyle wysokości okna, zanim wjedzie
 *   następna (ostatnia też stoi tyle, zanim całość odjedzie: komponent dokłada na końcu kontenera
 *   pusty element .tsec-tail o tej wysokości). Przy hold: 0 następna sekcja zaczyna
 *   wjeżdżać w chwili, gdy poprzednia się ułożyła.
 * - Na wąskim ekranie (poniżej mobileBreakpoint) sekcja przesuwa się w lewo o 12,82%, a prostuje się na pierwszych
 *   trzech czwartych drogi: ostatnią ćwiartkę jedzie już prosto. Z prawej widać wtedy klin poprzedniej sekcji, tak jak
 *   w oryginale. Domyślny próg to 768 px. Oryginał przełącza się dopiero przy 567 px szerokości, więc żeby mieć to samo
 *   co tamta strona, ustaw mobileBreakpoint: 568.
 * - Bliżej końca ruchu brzeg kartki odchodzi od brzegu okna o ułamek procenta (na oknie 1440 × 900 najwyżej 5 px, tak samo
 *   jest w oryginale), a w oknie wyższym niż szerszym więcej. Gdy ta szparka przeszkadza, opcja bleed: 8 dokłada wokół
 *   kartki 8 px w jej kolorze tła (box-shadow, tylko w ruchu; na tle z samego obrazu nic nie zmienia).
 * - Przy „ogranicz ruch” w systemie sekcje dalej przykrywają się przy przewijaniu, ale bez obrotu.
 * - Komponent nie przechwytuje kółka myszy i niczego sam nie przewija.
 *
 * Zależności: brak. Jeden plik.
 */
function tiltedSections(root, options) {
  const o = Object.assign(
    {
      scroller: null, // przewijany element; null = okno przeglądarki
      angle: 15, // obrót wjeżdżającej sekcji na starcie, w stopniach
      shift: 8.611, // przesunięcie w prawo na starcie, w % szerokości sekcji
      hold: 1, // postój ułożonej sekcji przed wjazdem następnej, w wysokościach okna
      mobileBreakpoint: 768, // poniżej tej szerokości okna (px) wariant telefonu
      mobileShift: -12.82, // przesunięcie na telefonie, w % (ujemne = w lewo)
      mobileStart: 0.25, // na telefonie ruch zaczyna się od tego miejsca drogi (0..1)
      smooth: 0, // 0 = sekcja idzie równo z przewijaniem; 0,1 = lekko dociąga
      bleed: 0, // o ile px poszerzyć kolor kartki poza jej brzeg w czasie ruchu; 0 = wcale
    },
    options || {}
  );

  if (!root) { console.warn("tiltedSections: nie podano kontenera."); return null; }
  const secs = Array.from(root.children).filter((c) => c.nodeType === 1 && !/^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName));
  if (secs.length < 2) { console.warn("tiltedSections: kontener potrzebuje co najmniej 2 sekcji jako bezpośrednich dzieci, ma " + secs.length + "."); return null; }

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let sheet = document.getElementById("tsec-style");
  if (!sheet) {
    const st = sheet = document.createElement("style");
    st.id = "tsec-style";
    st.textContent = `:where(.tsec-root){position:relative;overflow-x:clip}
:where(.tsec-sec){position:sticky;top:0;box-sizing:border-box;height:var(--tsec-vh,100vh);overflow:hidden;transform-origin:0 0}
:where(.tsec-sec + .tsec-sec){margin-top:var(--tsec-hold,0px)}
:where(.tsec-tail){height:var(--tsec-hold,0px);pointer-events:none}`;
    document.head.insertBefore(st, document.head.firstChild); // na początku <head>, przed stylami strony
  }
  sheet.dataset.uses = String((Number(sheet.dataset.uses) || 0) + 1); // styl znika z ostatnim destroy()

  // zwraca atrybut style w pierwotnym zapisie, jeśli nic poza nami go nie zmieniło (przeglądarka przepisuje go po swojemu)
  const putStyle = (e, was) => {
    if (was === null) { if (!e.getAttribute("style")) e.removeAttribute("style"); return; }
    const t = document.createElement("i"); t.setAttribute("style", was);
    if (t.style.cssText === e.style.cssText) e.setAttribute("style", was);
  };
  // stan sprzed startu, żeby destroy() oddało HTML bez śladu
  const before = [root, ...secs].map((e) => [e, e.getAttribute("class"), e.getAttribute("style")]);
  root.classList.add("tsec-root");
  const glow = [], ownTransition = [];
  secs.forEach((s, i) => {
    s.classList.add("tsec-sec");
    const cs = getComputedStyle(s);
    // reguła strony *{transition:all .3s} opóźniałaby kartkę względem przewijania; inne przejścia sekcji zostają
    if (/(^|[ ,])(all|transform)(,|$)/.test(cs.transitionProperty) && /[1-9]/.test(cs.transitionDuration)) { ownTransition[i] = s.style.transition; s.style.transition = "none"; }
    glow[i] = o.bleed > 0 && !/^(transparent|rgba\(.*, 0\))$/.test(cs.backgroundColor) ? `0 0 0 ${o.bleed}px ${cs.backgroundColor}` : "";
  });
  // pusty odstęp za ostatnią sekcją: dzięki niemu ona też stoi przez czas postoju
  const tail = document.createElement("div");
  tail.className = "tsec-tail";
  tail.setAttribute("aria-hidden", "true");
  root.appendChild(tail);

  const sc = o.scroller;
  const target = sc || window;
  let vh = 0, vw = 0;
  const size = () => {
    vh = sc ? sc.clientHeight : window.innerHeight;
    vw = window.innerWidth;
    root.style.setProperty("--tsec-vh", vh + "px");
    root.style.setProperty("--tsec-hold", Math.max(0, o.hold) * vh + "px");
  };
  size();

  const cur = secs.map(() => 1); // wygładzony postęp n każdej sekcji
  let manual = null, raf = 0, inView = true;

  const nFor = (i) => {
    if (manual !== null) {
      // podgląd bez przewijania: p 0..1 przechodzi przez wszystkie wjazdy po kolei
      const seg = manual * (secs.length - 1);
      return Math.max(0, Math.min(1, i - seg));
    }
    const top0 = sc ? sc.getBoundingClientRect().top + sc.clientTop : 0;
    const top = secs[i].getBoundingClientRect().top - top0; // obrót wokół lewego górnego rogu nie zmienia tej krawędzi
    return Math.max(0, Math.min(1, top / (vh || 1)));
  };

  const paint = (i, n) => {
    const s = secs[i];
    if (reduce) { s.style.transform = ""; return; }
    const mobile = vw < o.mobileBreakpoint;
    const m = mobile ? Math.max(0, Math.min(1, (n - o.mobileStart) / (1 - o.mobileStart))) : n;
    const r = m * m;
    if (glow[i]) s.style.boxShadow = r < 1e-5 ? "" : glow[i];
    if (r < 1e-5) { s.style.transform = ""; return; }
    s.style.transform = `translateX(${(r * (mobile ? o.mobileShift : o.shift)).toFixed(3)}%) rotate(${(r * o.angle).toFixed(3)}deg)`;
  };

  const frame = () => {
    raf = 0;
    let moving = false;
    for (let i = 1; i < secs.length; i++) {
      const n = nFor(i);
      if (o.smooth > 0 && manual === null) {
        cur[i] += (n - cur[i]) * o.smooth;
        if (Math.abs(n - cur[i]) < 1e-4) cur[i] = n; else moving = true;
      } else cur[i] = n;
      paint(i, cur[i]);
    }
    if (moving) wake();
  };
  function wake() {
    if (raf || !inView || document.hidden) return;
    raf = requestAnimationFrame(frame);
  }

  const onScroll = () => wake();
  const onResize = () => { size(); wake(); };
  const onVis = () => { if (!document.hidden) wake(); };
  target.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", onVis);
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((en) => { inView = en[0].isIntersecting; if (inView) wake(); }, { root: sc || null })
    : null;
  if (io) io.observe(root);
  frame();

  return {
    // p 0..1 ustawia scenę bez przewijania (np. suwak, podgląd); null wraca do przewijania
    setProgress(p) { manual = p === null || p === undefined ? null : Math.max(0, Math.min(1, Number(p) || 0)); frame(); },
    refresh() { size(); frame(); },
    destroy() {
      cancelAnimationFrame(raf); raf = 0;
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      if (io) io.disconnect();
      root.classList.remove("tsec-root");
      root.style.removeProperty("--tsec-vh");
      root.style.removeProperty("--tsec-hold");
      secs.forEach((s, i) => { s.classList.remove("tsec-sec"); s.style.transform = ""; if (glow[i]) s.style.boxShadow = ""; if (ownTransition[i] !== undefined) s.style.transition = ownTransition[i]; });
      before.forEach(([e, cls, sty]) => {
        putStyle(e, sty);
        if (cls === null && !e.getAttribute("class")) e.removeAttribute("class");
      });
      tail.remove();
      const uses = Number(sheet.dataset.uses) - 1;
      if (uses > 0) sheet.dataset.uses = String(uses); else sheet.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { tiltedSections };
