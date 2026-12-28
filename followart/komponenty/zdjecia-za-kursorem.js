/**
 * Zdjęcia sypią się za kursorem
 * Kursor zostawia za sobą kolejne zdjęcia z listy: najnowsze jest największe, dwa poprzednie mniejsze, starsze gasną.
 * Pół sekundy po odejściu kursora trzy następne zdjęcia siadają w stałych miejscach.
 *
 * Użycie:
 *   <div style="position:relative">
 *     <h2>Twoje wielkie słowo</h2>
 *     <div id="slad" style="position:absolute;inset:0">
 *       <img src="1.jpg" alt=""> <img src="2.jpg" alt=""> <img src="3.jpg" alt=""> <img src="4.jpg" alt="">
 *       <img src="5.jpg" alt=""> <img src="6.jpg" alt=""> <img src="7.jpg" alt=""> <img src="8.jpg" alt="">
 *     </div>
 *   </div>
 *   <script src="zdjecia-za-kursorem.js"></script>
 *   <script>imageTrail(document.getElementById("slad"));</script>
 *
 * Mechanizm: gdy kursor odejdzie o 80 px od miejsca ostatniego zdjęcia, następne zdjęcie z zamkniętej listy dostaje jego
 * położenie i numer 0, a pozostałe numery rosną o jeden. Zdjęcia się nie przesuwają: numer 0 ma skalę 1, numer 1 skalę
 * 0,636, numer 2 skalę 0,545, a dalsze kurczą się do 0,4545 i gasną. Wszystko w 0,4 s, więc przy szybkim ruchu widać
 * naraz do pięciu zdjęć. Szybki skok myszy daje jedno zdjęcie na zdarzenie, a nie cały sznur.
 *
 * Wymagania i ograniczenia:
 * - Zdjęcia to bezpośrednie dzieci kontenera (img, canvas, picture albo div), co najmniej 3, najlepiej 8 do 18. Przy mniej niż 6
 *   zdjęcie wraca, zanim zgasło, i widać przeskok.
 * - Kontener musi mieć rozmiar (tu: position absolute i inset 0 nad słowem). To on jest obszarem, w którym działa efekt.
 *   Nie zabiera kliknięć: elementy pod nim działają normalnie.
 * - Wielkość zdjęcia: 10,96vw (na ekranie do 767 px 28,2vw), kwadrat. Zmienisz ją zwykłą regułą CSS, na przykład
 *   #slad > * { width: 200px }.
 * - Środek zdjęcia zostaje w obszarze zmniejszonym o margines (edge), dlatego przy brzegu odrobinę odstaje od kursora.
 * - Zdjęcia są ozdobą: dawaj im alt="".
 * - Dotyk: zdjęcia sypią się za palcem, a po puszczeniu trzy siadają na miejscach. Nasłuch jest pasywny i nie blokuje przewijania strony.
 *   Gdy obszar zajmuje cały ekran bez przewijania, daj mu touch-action: none. Opcja touch: false zostawia same trzy zdjęcia.
 * - Przy „ogranicz ruch” w systemie leżą trzy zdjęcia i nic się nie rusza.
 *
 * Zależności: brak. Jeden plik.
 */
function imageTrail(el, options) {
  const o = Object.assign(
    {
      step: 80, // co ile px drogi kursora pojawia się następne zdjęcie
      scales: [1, 0.6364, 0.5455], // skale kolejnych widocznych zdjęć, od najnowszego
      endScale: 0.4545, // do tej skali kurczy się gasnące zdjęcie
      duration: 400, // czas zmiany skali i krycia w ms
      easing: "ease", // krzywa tej zmiany
      rest: [[0.397, 0.619], [0.474, 0.503], [0.311, 0.369]], // miejsca spoczynku (środki, ułamki obszaru); ostatnie dostaje największe zdjęcie
      restDelay: 500, // ile ms po wyjściu kursora zdjęcia siadają na miejscach
      restStagger: 60, // odstęp między nimi w ms
      edge: 90 / 700, // margines środka zdjęcia od krawędzi, ułamek szerokości i wysokości obszaru
      touch: true, // sypanie za palcem
    },
    options || {}
  );
  if (!el) { console.warn("imageTrail: nie podano kontenera."); return null; }
  const items = Array.from(el.children).filter((c) => !/^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName));
  const N = items.length;
  if (N < 3) { console.warn("imageTrail: kontener potrzebuje co najmniej 3 zdjęć jako bezpośrednich dzieci, ma " + N + "."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let sheet = document.getElementById("itr-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "itr-style";
    sheet.textContent = `:where(.itr-root){isolation:isolate}
:where(.itr-item){display:block;width:10.96vw;aspect-ratio:1;height:auto;object-fit:cover}
@media (max-width:767px){:where(.itr-item){width:28.2vw}}`;
    document.head.insertBefore(sheet, document.head.firstChild); // na początku <head>, przed stylami strony
  }
  sheet.dataset.uses = String((Number(sheet.dataset.uses) || 0) + 1); // styl znika z ostatnim destroy()

  // stan sprzed startu, żeby destroy() oddało HTML bez śladu
  const before = [el, ...items].map((e) => [e, e.getAttribute("class"), e.getAttribute("style")]);
  el.classList.add("itr-root");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.pointerEvents = "none"; // położenie kursora liczymy z okna, więc nic pod spodem nie traci kliknięć
  items.forEach((e) => {
    e.classList.add("itr-item");
    Object.assign(e.style, { position: "absolute", left: "0", top: "0", margin: "0", maxWidth: "none", transition: "none", opacity: "0", transformOrigin: "50% 50%", willChange: "transform, opacity" });
  });

  const V = o.scales.length;
  const st = items.map(() => ({ x: 0, y: 0, u: 0, v: 0, order: N, on: false, scale: o.endScale, opacity: 0 }));
  const anims = items.map(() => null);
  const tf = (s, k) => `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) translate(-50%,-50%) scale(${k})`;
  let W = 0, H = 0, head = -1, timers = [], inside = false, last = null, dead = false;

  // przejście zdjęcia do nowego numeru; `placed` = dostało właśnie nowe miejsce
  function show(i, order, placed) {
    const s = st[i], e = items[i], on = order < V;
    const scale = on ? o.scales[order] : o.endScale, opacity = on ? 1 : 0;
    s.order = order; s.on = on;
    e.style.zIndex = String(Math.max(0, N - order));
    if (!placed && scale === s.scale && opacity === s.opacity) return;
    // skala i krycie z tej chwili, także w środku poprzedniego przejścia
    const cs = getComputedStyle(e), m = /matrix\(([^,]+)/.exec(cs.transform);
    const from = { k: anims[i] && m ? Number(m[1]) : s.scale, a: anims[i] ? Number(cs.opacity) : s.opacity };
    if (anims[i]) { anims[i].cancel(); anims[i] = null; }
    s.scale = scale; s.opacity = opacity;
    e.style.transform = tf(s, scale); e.style.opacity = String(opacity);
    if (reduce || !o.duration || !e.animate) return;
    const a = e.animate([{ transform: tf(s, from.k), opacity: from.a }, { transform: tf(s, scale), opacity }], { duration: o.duration, easing: o.easing });
    anims[i] = a;
    a.onfinish = () => { if (anims[i] === a) anims[i] = null; };
  }

  // następne zdjęcie z listy ląduje środkiem w (x, y), licząc w px od rogu kontenera
  function drop(x, y) {
    head = (head + 1) % N;
    const s = st[head];
    s.x = x; s.y = y; s.u = W ? x / W : 0; s.v = H ? y / H : 0;
    show(head, 0, true);
    for (let k = 1; k < N; k++) show((head - k + N) % N, k, false);
  }

  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const seat = () => o.rest.slice(0, V).forEach(([u, v], k) => timers.push(setTimeout(() => drop(u * W, v * H), k * o.restStagger)));

  // kursor w px od rogu kontenera
  function point(x, y) {
    if (dead || !W) return;
    if (!inside) { inside = true; last = null; stop(); }
    const cx = x * (1 - o.edge * 2) + W * o.edge, cy = y * (1 - o.edge * 2) + H * o.edge;
    if (last && Math.hypot(cx - last[0], cy - last[1]) <= o.step) return;
    last = [cx, cy];
    drop(cx, cy);
  }
  function leave() {
    if (!inside) return;
    inside = false; last = null; stop();
    timers.push(setTimeout(seat, o.restDelay));
  }

  const track = (x, y) => {
    const r = el.getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) point(x - r.left, y - r.top); else leave();
  };
  const onMove = (e) => { if (e.pointerType !== "touch") track(e.clientX, e.clientY); };
  const onOut = (e) => { if (!e.relatedTarget) leave(); }; // kursor wyszedł poza okno
  const onTouch = (e) => { const t = e.touches[0]; if (t) track(t.clientX, t.clientY); };
  const live = !reduce;
  if (live) {
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseout", onOut);
    if (o.touch) {
      window.addEventListener("touchstart", onTouch, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
      window.addEventListener("touchend", leave);
      window.addEventListener("touchcancel", leave);
    }
  }

  // zmiana rozmiaru: zdjęcia zostają w tym samym miejscu słowa
  function layout() {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h || (w === W && h === H)) return;
    const first = !W;
    W = w; H = h;
    if (first) { // trzy zdjęcia leżą od początku, bez wjazdu
      const d = o.duration; o.duration = 0;
      o.rest.slice(0, V).forEach(([u, v]) => drop(u * W, v * H));
      o.duration = d;
      return;
    }
    st.forEach((s, i) => { s.x = s.u * W; s.y = s.v * H; items[i].style.transform = tf(s, s.scale); });
  }
  const ro = "ResizeObserver" in window ? new ResizeObserver(layout) : null;
  if (ro) ro.observe(el);
  layout();

  return {
    point, // sterowanie z kodu: położenie „kursora” w px od lewego górnego rogu kontenera
    leave, // koniec ruchu: po restDelay trzy zdjęcia siadają na miejscach
    set(next) { Object.assign(o, next); }, // np. set({ step: 60 })
    destroy() {
      dead = true; stop();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseout", onOut);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", leave);
      window.removeEventListener("touchcancel", leave);
      if (ro) ro.disconnect();
      anims.forEach((a) => a && a.cancel());
      before.forEach(([e, cls, sty]) => {
        if (cls === null) e.removeAttribute("class"); else e.setAttribute("class", cls);
        if (sty === null) { e.getAttribute("style"); e.removeAttribute("style"); } else e.setAttribute("style", sty);
      });
      const uses = Number(sheet.dataset.uses) - 1;
      if (uses > 0) sheet.dataset.uses = String(uses); else sheet.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { imageTrail };
