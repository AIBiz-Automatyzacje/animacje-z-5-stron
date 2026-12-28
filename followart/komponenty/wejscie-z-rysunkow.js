/**
 * Wejście strony z migającymi rysunkami
 * W czasie ładowania na środku pokazują się po jednym małe rysunki, a potem wielki napis zjeżdża z góry i rozciąga się
 * od zera, stopka wjeżdża od dołu, a sekundę później główny element podjeżdża spod ekranu i w locie się prostuje.
 *
 * Użycie:
 *   <section id="start" style="position:relative;overflow:hidden;height:100vh;background:#E8590C">
 *     <h1 data-intro="title">Twój napis</h1>
 *     <div data-intro="main" style="position:absolute;inset:0"><img src="produkt.png" alt=""></div>
 *     <p data-intro="footer">Zdanie u dołu</p>
 *     <div data-intro="loader" hidden><img src="rysunek1.svg" alt=""><img src="rysunek2.svg" alt=""><img src="rysunek3.svg" alt=""></div>
 *   </section>
 *   <script src="wejscie-z-rysunkow.js"></script>
 *   <script>const wejscie = sketchIntro(document.getElementById("start"));</script>
 *
 * Kiedy kończy się ładowanie: domyślnie po zdarzeniu load strony (obrazki, style). Inny sygnał: { until: obietnica } albo
 * { until: "manual" } i własne wejscie.done(). Rysunki migają co najmniej minTime, żeby nie błysnęły na ułamek sekundy,
 * a po maxTime strona odsłania się sama, nawet gdy sygnał nie przyszedł albo obietnica się nie udała.
 * Powtórka: wejscie.play() (cały pokaz) albo wejscie.play({ loader: false }) (samo wejście).
 *
 * Mechanizm: każdy rysunek ma krycie od 0 do 1 i z powrotem w ciągu 0,3 s, następny zaczyna, gdy poprzedni zgaśnie (pięć rysunków =
 * pętla 1,5 s). Napis startuje z translateY(-80%) scaleY(0) wokół własnego środka, stopka z translateY(120%), element główny
 * z translateY(100%) rotate(35deg) i rusza sekundę później. Wszystko 1,5 s na krzywej cubic-bezier(.55, 0, .1, 1).
 * Na wąskim ekranie element główny nadlatuje z lewej: translate(-100%, 50%) rotate(35deg).
 *
 * Wymagania i ograniczenia:
 * - Elementy zaznaczasz atrybutem data-intro: title, main, footer, loader (rysunki to jego bezpośrednie dzieci: img albo svg) i accent
 *   (drobny ozdobnik, wjeżdża z main z trzykrotnej własnej wysokości). Kilka elementów z tą samą rolą jest w porządku, żadna nie jest
 *   obowiązkowa. Zamiast atrybutów możesz podać selektory w opcjach.
 * - Atrybut hidden na ładowaniu zostaw w HTML: gdy skrypt się nie wczyta, rysunki nie zasłonią strony. Komponent sam go zdejmuje i zakłada.
 * - Skrypt wstaw zaraz za sekcją. Wczytany dopiero na końcu długiej strony pozwoli napisowi mignąć, zanim się schowa.
 * - Element główny najprościej daj jako warstwę na całą sekcję (inset:0). Mniejszy też działa: komponent liczy, ile musi zjechać,
 *   żeby cały schował się pod dolną krawędzią (na telefonie: za lewą). Własny transform elementu (np. stałe przechylenie) zostaje.
 * - Sekcja bez własnego overflow dostaje na czas wejścia overflow: clip, żeby schowane elementy nie robiły pasków przewijania. Element główny, który
 *   ma wystawać poza sekcję, zostanie przycięty tylko w trakcie ruchu.
 * - Rysunki leżą na warstwie bez tła, bo pod spodem widać samo tło sekcji. Gdy w sekcji jest coś jeszcze, co ma być zakryte, daj elementowi
 *   data-intro="loader" własne background. Opcja cover: "window" rozciąga go na całe okno (z-index 9999), także nad nagłówkiem strony.
 * - Przy „ogranicz ruch” w systemie nie ma ani rysunków, ani ruchu: strona jest od razu gotowa.
 * - Komponent nie blokuje przewijania ani klikania. Rusza elementami przez element.animate(), więc własne transition strony mu nie przeszkadzają.
 *
 * Zależności: brak. Jeden plik.
 */
function sketchIntro(root, options) {
  const o = Object.assign(
    {
      title: "[data-intro=title]", // napis (selektor wewnątrz sekcji)
      main: "[data-intro=main]", // element główny, wjeżdża od dołu z obrotem
      footer: "[data-intro=footer]", // stopka, wjeżdża od dołu
      accent: "[data-intro=accent]", // drobny ozdobnik, wjeżdża razem z main
      loader: "[data-intro=loader]", // pojemnik z rysunkami
      until: "load", // koniec ładowania: "load" (zdarzenie strony), obietnica albo "manual" (sam wołasz done())
      minTime: 1500, // najkrótszy czas migania rysunków w ms
      maxTime: 8000, // po tylu ms strona odsłania się mimo braku sygnału
      sketchTime: 300, // jak długo widać jeden rysunek w ms
      fade: 200, // gaśnięcie ekranu ładowania w ms
      duration: 1500, // czas wjazdu w ms
      ease: "cubic-bezier(.55, 0, .1, 1)", // krzywa wjazdu
      mainDelay: 1000, // o ile później rusza element główny
      titleFrom: "translateY(-80%) scaleY(0)", // początek napisu
      footerFrom: null, // początek stopki; null = translateY(120%), a gdy to za mało, tyle, żeby cała zniknęła pod sekcją
      angle: 35, // obrót elementu głównego na starcie, w stopniach
      mobileBreakpoint: 568, // poniżej tej szerokości okna (px) element główny nadlatuje z lewej
      cover: "section", // "window" = rysunki na całym oknie, nad całą stroną
      autoplay: true, // false = czeka na play()
      onFinish: null, // funkcja wywoływana, gdy wszystko stanęło na miejscu
    },
    options || {}
  );

  if (!root) { console.warn("sketchIntro: nie podano sekcji."); return null; }
  const find = (s) => (!s ? [] : typeof s === "string" ? Array.from(root.querySelectorAll(s)) : s.nodeType ? [s] : Array.from(s));
  const titles = find(o.title), mains = find(o.main), footers = find(o.footer), accents = find(o.accent), loader = find(o.loader)[0] || null;
  const sketches = loader ? Array.from(loader.children) : [];
  if (!titles.length && !mains.length && !footers.length && !accents.length) { console.warn('sketchIntro: w sekcji nie ma elementów z atrybutem data-intro="title", "main" ani "footer", nie ma czego animować.'); return null; }
  if (loader && !sketches.length) console.warn('sketchIntro: element data-intro="loader" jest pusty, wstaw do niego rysunki (img albo svg) jako bezpośrednie dzieci.');

  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  // zwraca atrybut style w pierwotnym zapisie, jeśli nic poza nami go nie zmieniło (przeglądarka przepisuje go po swojemu)
  const putStyle = (e, was) => {
    if (was === null) { if (!e.getAttribute("style")) e.removeAttribute("style"); return; }
    const t = document.createElement("i"); t.setAttribute("style", was);
    if (t.style.cssText === e.style.cssText) e.setAttribute("style", was);
  };
  const wasStyle = [root, loader].map((e) => e && e.getAttribute("style"));
  const saved = [root, loader].map((e) => e && { position: e.style.position, zIndex: e.style.zIndex, display: e.style.display });
  const loaderHidden = loader ? loader.hidden : false, loaderAria = loader ? loader.getAttribute("aria-hidden") : null, rootBusy = root.getAttribute("aria-busy");

  let st = document.getElementById("skin-style");
  if (!st) {
    st = document.createElement("style");
    st.id = "skin-style";
    st.textContent = `:where(.skin-loader){inset:0;pointer-events:none}
:where(.skin-loader)>:where(*){position:absolute;left:50%;top:50%;width:max(7vw,min(18vw,100px));height:auto;max-width:none;transform:translate(-50%,-50%)}`;
    document.head.insertBefore(st, document.head.firstChild); // na początku <head>, przed stylami strony
  }
  st.dataset.uses = String((Number(st.dataset.uses) || 0) + 1);

  if (loader) {
    loader.classList.add("skin-loader");
    loader.style.position = o.cover === "window" ? "fixed" : "absolute";
    if (o.cover === "window") loader.style.zIndex = "9999";
    else {
      if (getComputedStyle(loader).zIndex === "auto") loader.style.zIndex = "5";
      if (getComputedStyle(root).position === "static") root.style.position = "relative";
    }
    loader.setAttribute("aria-hidden", "true");
  }

  let phase = "idle"; // idle, loading, entering, ready
  let moves = [], blinks = [], timers = [], run = 0, startedAt = 0, signalled = false, clipBefore = null, dead = false;
  const later = (fn, ms) => { timers.push(setTimeout(fn, Math.max(0, ms))); };
  const stopAll = (list) => { list.forEach((a) => { a.onfinish = null; a.cancel(); }); list.length = 0; };
  const setLoader = (on) => { if (!loader) return; loader.hidden = !on; loader.style.display = on ? "" : "none"; if (on && getComputedStyle(loader).display === "none") loader.style.display = "block"; };

  // własny transform elementu zostaje na końcu listy funkcji: rusza się tylko to, co dokłada komponent
  const own = (e) => { const t = getComputedStyle(e).transform; return t && t !== "none" ? " " + t : ""; };

  // skąd nadlatuje element główny: 100% własnej wysokości (k razy), a gdy to za mało, tyle, żeby po obrocie cała jego treść zniknęła za krawędzią
  function fromEdge(e, k) {
    const small = window.innerWidth < o.mobileBreakpoint, R = root.getBoundingClientRect(), b = e.getBoundingClientRect();
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2, a = (o.angle * Math.PI) / 180, sin = Math.sin(a), cos = Math.cos(a);
    // warstwa na całą sekcję bywa w większości pusta, więc liczą się prostokąty tego, co w niej leży
    const layer = b.width >= R.width * 0.95 && b.height >= R.height * 0.95 && e.children.length;
    const boxes = (layer ? Array.from(e.querySelectorAll("*")).slice(0, 80).map((c) => c.getBoundingClientRect()) : [b]).filter((r) => r.width > 0 && r.height > 0);
    let top = Infinity, right = -Infinity;
    boxes.forEach((r) => [r.left, r.right].forEach((x) => [r.top, r.bottom].forEach((y) => {
      top = Math.min(top, cy + (x - cx) * sin + (y - cy) * cos);
      right = Math.max(right, cx + (x - cx) * cos - (y - cy) * sin);
    })));
    const bottom = Math.min(R.bottom, Math.max(R.top + 1, window.innerHeight));
    const x = small ? -Math.ceil(Math.max(b.width, right - R.left)) : 0, y = Math.ceil(small ? b.height * 0.5 * k : Math.max(b.height * k, bottom - top));
    return `translate(${x}px, ${y}px) rotate(${o.angle}deg)`;
  }

  // ustawia wszystko w pozycji startowej: animacje stoją na zerze, a po go() ruszają
  function prepare() {
    stopAll(moves); // pomiar niżej ma widzieć układ bez naszych przesunięć
    const add = (e, from, to, delay) => {
      const t = own(e);
      const a = e.animate([{ transform: from + t }, { transform: to + t }], { duration: o.duration, delay, easing: o.ease, fill: "both" });
      a.pause(); a.currentTime = 0;
      moves.push(a);
    };
    titles.forEach((e) => add(e, o.titleFrom, "translateY(0%) scaleY(1)", 0));
    footers.forEach((e) => {
      const b = e.getBoundingClientRect(), need = Math.min(root.getBoundingClientRect().bottom, Math.max(b.bottom, window.innerHeight)) - b.top; // odstęp stopki od dołu
      const from = o.footerFrom || (need > b.height * 1.2 ? `translateY(${Math.ceil(need)}px)` : "translateY(120%)");
      add(e, from, "translateY(0px)", 0);
    });
    const end = "translate(0px, 0px) rotate(0deg)";
    mains.forEach((e) => add(e, fromEdge(e, 1), end, o.mainDelay));
    accents.forEach((e) => add(e, fromEdge(e, 3), end, o.mainDelay));
  }

  function blink() {
    stopAll(blinks);
    const n = sketches.length, loop = Math.max(1, n) * o.sketchTime, on = o.sketchTime / 2 / loop;
    sketches.forEach((s, i) => {
      const k = n === 1 ? [{ opacity: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1, offset: on }, { opacity: 0, offset: on * 2 }, { opacity: 0 }];
      blinks.push(s.animate(k, { duration: n === 1 ? loop * 2 : loop, delay: i * o.sketchTime, iterations: Infinity, fill: "backwards" }));
    });
  }

  // strona gotowa: znikają animacje, przycięcie i ekran ładowania, zostają zwykłe style wdrażającego
  function release(id) {
    if (id !== run || phase === "ready") return;
    phase = "ready";
    timers.forEach(clearTimeout); timers = [];
    stopAll(moves); stopAll(blinks); setLoader(false);
    if (clipBefore !== null) { root.style.overflow = clipBefore; clipBefore = null; }
    if (rootBusy === null) root.removeAttribute("aria-busy"); else root.setAttribute("aria-busy", rootBusy);
    if (typeof o.onFinish === "function" && !dead) o.onFinish();
  }

  function enter(id) {
    if (id !== run || phase !== "loading") return;
    phase = "entering";
    timers.forEach(clearTimeout); timers = [];
    try {
      prepare(); // jeszcze raz: w czasie ładowania układ mógł się zmienić (obrazki, kroje, obrót telefonu)
      moves.forEach((a) => a.play());
      if (loader && !loader.hidden) {
        const f = loader.animate([{ opacity: 1 }, { opacity: 0 }], { duration: o.fade, fill: "forwards" });
        blinks.push(f);
        later(() => { if (id === run) { setLoader(false); stopAll(blinks); } }, o.fade + 20);
      }
      // zabezpieczenie na zegarze: koniec animacji bywa zgłaszany z opóźnieniem albo wcale (karta w tle)
      const all = o.duration + (mains.length || accents.length ? o.mainDelay : 0);
      later(() => release(id), all + 60);
    } catch (err) { console.warn("sketchIntro: wejście przerwane, pokazuję stronę bez ruchu.", err); release(id); }
  }

  // koniec ładowania; działa też wywołane przed upływem minTime
  function done() {
    signalled = true;
    if (phase !== "loading") return;
    const id = run;
    later(() => enter(id), startedAt + (loader && sketches.length ? o.minTime : 0) - performance.now());
  }

  function play(opts) {
    if (dead) return;
    const id = ++run, withLoader = !(opts && opts.loader === false);
    timers.forEach(clearTimeout); timers = [];
    if (reduce) { phase = "entering"; release(id); return; }
    phase = "loading"; startedAt = performance.now();
    root.setAttribute("aria-busy", "true");
    if (clipBefore === null && getComputedStyle(root).overflow === "visible") { clipBefore = root.style.overflow; root.style.overflow = "clip"; } // clip nie zmienia układu, hidden by zmieniło
    try {
      if (!root.animate) throw new Error("brak element.animate");
      stopAll(blinks);
      prepare();
      setLoader(withLoader && sketches.length > 0);
      if (!withLoader) { enter(id); return; }
      blink();
    } catch (err) { console.warn("sketchIntro: nie mogę uruchomić wejścia, pokazuję stronę od razu.", err); release(id); return; }
    later(() => enter(id), Math.max(o.maxTime, o.minTime));
    if (signalled) done(); // powtórka: treść jest już wczytana, więc liczy się tylko minTime
  }

  // układ zmienił się w czasie ładowania (kroje, obrazki, obrót telefonu): schowane elementy dostają nowe miejsca startu
  const ro = !reduce && "ResizeObserver" in window ? new ResizeObserver(() => { if (phase === "loading") prepare(); }) : null;
  if (ro) [root, ...titles, ...footers, ...mains, ...accents].forEach((e) => ro.observe(e));

  // sygnał końca ładowania
  const onLoad = () => done();
  if (o.until === "load") { if (document.readyState === "complete") signalled = true; else window.addEventListener("load", onLoad, { once: true }); }
  else if (o.until && typeof o.until.then === "function") o.until.then(done, done);

  if (o.autoplay) play(); else setLoader(false);

  return {
    done, // koniec ładowania: rysunki gasną, wjeżdża napis, stopka i element główny
    play, // cały pokaz od nowa; play({ loader: false }) pomija rysunki
    get state() { return phase; }, // "idle", "loading", "entering" albo "ready"
    destroy() {
      if (dead) return;
      dead = true;
      release(run); run++;
      timers.forEach(clearTimeout); timers = [];
      stopAll(moves); stopAll(blinks);
      window.removeEventListener("load", onLoad);
      if (ro) ro.disconnect();
      if (loader) { loader.hidden = loaderHidden; if (loaderAria === null) loader.removeAttribute("aria-hidden"); else loader.setAttribute("aria-hidden", loaderAria); }
      // HTML wraca bez śladu: nasze style, klasa i puste atrybuty znikają
      if (loader) loader.classList.remove("skin-loader");
      [root, loader].forEach((e, i) => {
        if (!e) return;
        Object.assign(e.style, i ? saved[i] : { position: saved[i].position });
        putStyle(e, wasStyle[i]);
        if (e.getAttribute("class") === "") e.removeAttribute("class");
      });
      const uses = Number(st.dataset.uses) - 1;
      if (uses > 0) st.dataset.uses = String(uses); else st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { sketchIntro };
