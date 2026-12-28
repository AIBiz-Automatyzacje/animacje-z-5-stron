/**
 * Taśma zdjęć, która zatrzymuje się na wybranej osobie
 * Zdjęcia suną powoli w bok bez końca. Po najechaniu na jedno taśma staje, pozostałe bledną prawie do tła,
 * a na wybranym pojawiają się plakietki. Po zjechaniu wszystko wraca i taśma rusza dalej.
 *
 * Użycie:
 *   <div id="tasma">
 *     <div class="osoba"><img src="1.jpg" alt="Imię Nazwisko"><b data-label="name">Imię Nazwisko</b><i data-label="role">Rola</i></div>
 *     <div class="osoba"><img src="2.jpg" alt="Imię Nazwisko"><b data-label="name">Imię Nazwisko</b><i data-label="role">Rola</i></div>
 *     <div class="osoba"><img src="3.jpg" alt="Imię Nazwisko"><b data-label="name">Imię Nazwisko</b><i data-label="role">Rola</i></div>
 *   </div>
 *   <script src="tasma-z-wygaszaniem.js"></script>
 *   <script>focusMarquee(document.getElementById("tasma"));</script>
 *
 * Mechanizm: karty leżą w kilku takich samych grupach obok siebie, a całość jedzie ruchem liniowym o szerokość jednej grupy,
 * więc pętla nie ma szwu. Grup jest tyle, ile trzeba do zakrycia pojemnika (najmniej dwie), dlatego działa każda liczba kart.
 * Wybranie karty wstrzymuje ruch w miejscu, resztę wygasza do 10%, a elementy z atrybutem data-label pokazuje na wybranej, oba w 0,3 s.
 *
 * Wymagania i ograniczenia:
 * - Karta to bezpośrednie dziecko pojemnika. Domyślnie 160 × 160 px, zmienisz to regułą CSS na jej klasie (width, height).
 *   Zdjęcie w środku wypełnia kartę. Wszystkie karty mają tę samą szerokość.
 * - Plakietki dostają tylko położenie: data-label="name" 10 px za lewym brzegiem u góry, data-label="role" 8 px za prawym na dole.
 *   Tło, krój i kolor nadajesz sam. Zanim komponent ruszy, plakietki są widoczne (strona bez JavaScriptu pokazuje podpisy).
 * - Komponent przekłada karty do własnych elementów <tsw-track>, <tsw-group> i <tsw-item>, więc reguły w rodzaju „#tasma > div”
 *   przestaną działać. Używaj klasy karty. destroy() oddaje pierwotny układ.
 * - Kopie kart mają aria-hidden i nie łapią fokusu. Identyfikatory (id) w kopiach są usuwane. Zdarzenia dodane do kart w JavaScripcie
 *   nie działają na kopiach: słuchaj na pojemniku albo użyj opcji onSelect.
 * - Klawiatura: Tab przechodzi po kartach, fokus działa jak najazd (taśma sama dowozi kartę w pole widzenia), Escape puszcza.
 * - Dotyk: dotknięcie zdjęcia wybiera osobę, drugie dotknięcie albo dotknięcie tła puszcza taśmę. Gdy karta jest linkiem, pierwsze
 *   dotknięcie wybiera, a drugie otwiera link.
 * - Na wąskim ekranie (do mobileBreakpoint) taśma ma dwa rzędy, drugi przesunięty o 50 px.
 * - Przy „ogranicz ruch” taśma stoi, a karty przewija się palcem w bok. Wybieranie działa.
 *
 * Zależności: brak. Jeden plik.
 */
function focusMarquee(root, options) {
  const o = Object.assign(
    {
      speed: 36, // px na sekundę
      direction: 1, // 1 = w prawo, -1 = w lewo
      gap: 20, // odstęp między kartami w px
      dim: 0.1, // krycie pozostałych kart, gdy jedna jest wybrana
      fadeTime: 300, // czas wygaszania i plakietek w ms
      fadeEasing: "cubic-bezier(.25,.74,.22,.99)",
      rows: 1, // liczba rzędów
      mobileRows: 2, // liczba rzędów na wąskim ekranie
      mobileGap: 10, // odstęp na wąskim ekranie w px
      mobileBreakpoint: 767, // do tej szerokości okna (px) wariant telefonu
      rowShift: -50, // przesunięcie co drugiego rzędu w px (na szerokim ekranie z jednym rzędem nic nie zmienia)
      onSelect: null, // (numer karty albo -1)
    },
    options || {}
  );
  if (!root) { console.warn("focusMarquee: nie podano pojemnika."); return null; }
  const cards = Array.from(root.children).filter((c) => !/^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName));
  if (!cards.length) { console.warn("focusMarquee: pojemnik nie ma żadnej karty jako bezpośredniego dziecka."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let sheet = document.getElementById("tsw-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "tsw-style";
    sheet.textContent = `:where(.tsw-root){position:relative;overflow-x:clip}
:where(tsw-track){display:flex;will-change:transform}
:where(tsw-group){display:grid;flex:none}
:where(tsw-item){display:block;position:relative}
:where(.tsw-card){display:block;position:relative;box-sizing:border-box;width:160px;height:160px;cursor:pointer;-webkit-tap-highlight-color:transparent}
:where(.tsw-card:focus-visible){outline:3px solid currentColor;outline-offset:3px}
:where(.tsw-card img,.tsw-card canvas,.tsw-card picture){display:block;width:100%;height:100%;max-width:none;object-fit:cover}
:where(.tsw-card [data-label]){position:absolute;z-index:1;white-space:nowrap;pointer-events:none}
:where(.tsw-card [data-label=name]){left:-10px;top:10px}
:where(.tsw-card [data-label=role]){right:-8px;bottom:13px}`;
    document.head.insertBefore(sheet, document.head.firstChild); // na początku <head>, przed stylami strony
  }
  sheet.dataset.uses = String((Number(sheet.dataset.uses) || 0) + 1); // styl znika z ostatnim destroy()

  // ---------- budowa ----------
  const before = [root, ...cards, ...cards.flatMap((c) => Array.from(c.querySelectorAll("[data-label],img,canvas,video")))].map((e) => [e, ["class", "style", "tabindex"].map((n) => [n, e.getAttribute(n)])]);
  const nodes = Array.from(root.childNodes); // z odstępami, żeby destroy() oddało ten sam HTML
  const canFocus = (c) => c.matches("a[href],button,input,[tabindex]") || c.querySelector("a[href],button,input,[tabindex]");
  root.classList.add("tsw-root");
  cards.forEach((c) => { c.classList.add("tsw-card"); if (!canFocus(c)) c.tabIndex = 0;
    // inline, bo częsta reguła strony img{height:auto} zostawiałaby pod zdjęciem pusty pas
    c.querySelectorAll("img,canvas,video").forEach((m) => { if (!m.closest("[data-label]")) { m.style.width = "100%"; m.style.height = "100%"; } });
  });
  const track = document.createElement("tsw-track");
  // szerokość 0 z minimum 100%: zdjęcia nie rozpychają pojemnika, gdy ten leży w gridzie albo flexie
  Object.assign(track.style, { transition: "none", width: "0", minWidth: "100%", maxWidth: "none" });
  root.append(track);
  const copyCanvas = (from, to) => { const a = from.querySelectorAll("canvas"); to.querySelectorAll("canvas").forEach((c, i) => c.getContext("2d").drawImage(a[i], 0, 0)); }; // cloneNode oddaje puste płótno
  const labels = (item) => item.querySelectorAll("[data-label]");
  let items = [], picked = null, W = 0, G = 0, groups = 0, key = "", anim = null, inView = true, dead = false;

  const wrap = (card, i) => {
    const it = document.createElement("tsw-item");
    it.style.transition = "none"; it.style.opacity = "1";
    it._i = i; it.append(card);
    labels(it).forEach((l) => { l.style.transition = "none"; l.style.opacity = "0"; });
    return it;
  };
  const clone = (i) => {
    const c = cards[i].cloneNode(true);
    copyCanvas(cards[i], c);
    [c, ...c.querySelectorAll("*")].forEach((e) => { e.removeAttribute("id"); if (e.matches("a[href],button,input,select,textarea,[tabindex]")) e.tabIndex = -1; });
    return wrap(c, i);
  };

  function build() {
    if (dead) return;
    W = root.clientWidth;
    if (!W) return;
    const small = window.innerWidth <= o.mobileBreakpoint, rows = Math.max(1, reduce ? 1 : small ? o.mobileRows : o.rows), gap = small ? o.mobileGap : o.gap;
    const cw = cards[0].offsetWidth || 160;
    // przy kilku rzędach lista powtarza się, aż wypełni prostokąt: inaczej na styku grup zostałaby dziura
    let rep = 1; while ((cards.length * rep) % rows) rep++;
    const cols = (cards.length * rep) / rows;
    const newG = cols * (cw + gap), shift = rows > 1 ? Math.abs(o.rowShift) : 0;
    const need = reduce ? 1 : Math.max(2, Math.ceil((W + shift + 40) / newG) + 1);
    const phase = anim && G ? (Number(anim.currentTime) || 0) / ((G / o.speed) * 1000) : 0; // miejsce w pętli zostaje po zmianie rozmiaru
    const k = [rows, rep, need].join();
    if (k !== key) {
      key = k; select(null);
      cards.forEach((c) => c.remove());
      track.textContent = ""; items = [];
      for (let g = 0; g < need; g++) {
        const group = document.createElement("tsw-group");
        for (let r = 0; r < rep; r++) cards.forEach((c, i) => {
          const it = g || r ? clone(i) : wrap(c, i);
          if (r && !g) it.setAttribute("aria-hidden", "true");
          group.append(it); items.push(it);
        });
        if (g) group.setAttribute("aria-hidden", "true");
        track.append(group);
      }
    }
    G = newG; groups = need;
    track.querySelectorAll("tsw-group").forEach((g) => { g.style.gap = gap + "px"; g.style.paddingLeft = gap + "px"; g.style.gridTemplateColumns = `repeat(${cols},auto)`; });
    items.forEach((it, i) => { const row = Math.floor((i % (cards.length * rep)) / cols); it.style.left = rows > 1 && row % 2 ? o.rowShift + "px" : "0"; });
    if (reduce) { root.style.overflowX = "auto"; return; }
    if (anim) anim.cancel();
    const a = `translateX(${-G}px)`, b = "translateX(0px)";
    anim = track.animate({ transform: o.direction < 0 ? [b, a] : [a, b] }, { duration: (G / o.speed) * 1000, iterations: Infinity });
    anim.currentTime = (phase % 1) * (G / o.speed) * 1000;
    run();
  }
  const run = () => { if (anim) { if (picked || !inView || document.hidden) anim.pause(); else anim.play(); } };

  // ---------- wybieranie ----------
  const fade = (e, to) => {
    const from = Number(getComputedStyle(e).opacity);
    if (e._f) { e._f.cancel(); e._f = null; }
    e.style.opacity = String(to);
    if (reduce || !o.fadeTime || Math.abs(from - to) < 0.004) return;
    e._f = e.animate({ opacity: [from, to] }, { duration: o.fadeTime, easing: o.fadeEasing });
  };
  function select(item) {
    if (item === picked) return;
    const old = picked; picked = item;
    items.forEach((it) => { const to = !item || it === item ? 1 : o.dim; if (Number(it.style.opacity) !== to) fade(it, to); });
    if (old) labels(old).forEach((l) => fade(l, 0));
    if (item) labels(item).forEach((l) => fade(l, 1));
    // wybrana nad sąsiadami, bo plakietki wystają poza zdjęcie
    if (old) old.style.zIndex = "";
    if (item) item.style.zIndex = "2";
    cancelAnimationFrame(ride); ride = 0;
    run();
    if (o.onSelect) o.onSelect(item ? item._i : -1);
  }

  // karta spoza kadru dojeżdża na widok (fokus z klawiatury, select(i))
  let ride = 0;
  function bring(item) {
    if (!anim) { item.scrollIntoView({ block: "nearest", inline: "center" }); return; }
    const r = root.getBoundingClientRect(), c = item.getBoundingClientRect(), x = c.left - r.left, pad = Math.min(24, W * 0.04);
    let to = Math.max(pad, Math.min(W - c.width - pad, x));
    const T = (G / o.speed) * 1000, sign = o.direction < 0 ? -1 : 1, t0 = Number(anim.currentTime) || 0, base = ((t0 % T) + T) % T;
    // przesunięcie mieści się w jednej pętli, inaczej pod kursorem stanęłaby inna kopia
    let d = (sign * (to - x) * 1000) / o.speed;
    d = Math.max(-base, Math.min(T - base - 1, d));
    if (Math.abs(d) < 1) return;
    cancelAnimationFrame(ride);
    const s = performance.now(), ms = 420;
    const step = (now) => { const q = Math.min(1, Math.max(0, (now - s) / ms)), e = 1 - Math.pow(1 - q, 3); if (!anim) return; anim.currentTime = base + d * e; ride = q < 1 ? requestAnimationFrame(step) : 0; };
    ride = requestAnimationFrame(step);
  }

  const itemOf = (n) => { const it = n && n.closest ? n.closest("tsw-item") : null; return it && track.contains(it) ? it : null; };
  let touch = false, downAt = -1e9, downXY = [0, 0], hovered = false;
  const offs = [];
  const on = (e, n, f, opt) => { e.addEventListener(n, f, opt); offs.push(() => e.removeEventListener(n, f, opt)); };
  on(root, "pointerover", (e) => { if (e.pointerType !== "mouse") return; const it = itemOf(e.target); hovered = !!it; select(it); });
  on(root, "pointerleave", (e) => { if (e.pointerType === "mouse" && hovered) { hovered = false; select(null); } });
  on(document, "pointerdown", (e) => { touch = e.pointerType !== "mouse"; downAt = performance.now(); downXY = [e.clientX, e.clientY]; }, { passive: true, capture: true });
  // tło: Safari na telefonie nie wysyła click z elementów, które nie są klikalne
  on(document, "pointerup", (e) => { if (touch && picked && !itemOf(e.target) && Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]) < 10) select(null); }, { passive: true });
  on(document, "click", (e) => { // dotyk: wybierz, puść, tło puszcza
    if (!touch) return;
    const it = itemOf(e.target), link = it && e.target.closest("a[href]");
    if (it && it !== picked) { if (link) e.preventDefault(); select(it); }
    else if (picked && !link) select(null);
  });
  on(root, "focusin", (e) => {
    const it = itemOf(e.target);
    if (!it || performance.now() - downAt < 600) return; // fokus z kliknięcia albo dotknięcia nie wybiera
    select(it); bring(it);
  });
  on(root, "focusout", (e) => { if (!hovered && !itemOf(e.relatedTarget) && performance.now() - downAt > 600) select(null); });
  on(document, "keydown", (e) => { if (e.key === "Escape" && picked) select(null); });
  on(document, "visibilitychange", run);
  const io = "IntersectionObserver" in window ? new IntersectionObserver((en) => { inView = en[en.length - 1].isIntersecting; run(); }) : null;
  if (io) io.observe(root);
  const ro = "ResizeObserver" in window ? new ResizeObserver(() => { const w = root.clientWidth; if (w && w !== W) build(); }) : null;
  if (ro) ro.observe(root);
  build();
  if (!W) on(window, "load", build);

  return {
    // wybiera kartę o numerze i (dojeżdża, jeśli jest poza kadrem); null puszcza taśmę
    select(i) { const it = i === null || i === undefined ? null : items.find((x) => x._i === i); select(it || null); if (it) bring(it); },
    // wybiera kartę, która jest teraz najbliżej miejsca x (0 = lewy brzeg, 1 = prawy) w rzędzie y (0 = górny, 1 = dolny)
    selectAt(x, y) {
      const r = root.getBoundingClientRect(); let best = null, bd = Infinity;
      items.forEach((it) => { const c = it.getBoundingClientRect(); if (c.left < r.left + 12 || c.right > r.right - 12) return; const d = Math.abs(c.left + c.width / 2 - r.left - x * r.width) + (y === undefined ? 0 : 3 * Math.abs(c.top + c.height / 2 - r.top - y * r.height)); if (d < bd) { bd = d; best = it; } });
      select(best); return best ? best._i : -1;
    },
    release() { select(null); },
    set(next) { Object.assign(o, next); build(); }, // np. set({ speed: 60 })
    destroy() {
      select(null); dead = true; cancelAnimationFrame(ride);
      offs.forEach((f) => f());
      if (io) io.disconnect(); if (ro) ro.disconnect();
      if (anim) anim.cancel(); anim = null;
      items.forEach((it) => [it, ...labels(it)].forEach((e) => { if (e._f) e._f.cancel(); delete e._f; }));
      track.remove();
      nodes.forEach((n) => root.append(n));
      before.forEach(([e, list]) => list.forEach(([n, v]) => { if (v === null) { e.getAttribute(n); e.removeAttribute(n); } else e.setAttribute(n, v); }));
      const uses = Number(sheet.dataset.uses) - 1;
      if (uses > 0) sheet.dataset.uses = String(uses); else sheet.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { focusMarquee };
