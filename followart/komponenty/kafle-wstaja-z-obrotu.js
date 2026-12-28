/**
 * Kafle wjeżdżają schodkami i odwracają się na drugą stronę
 * Przy przewijaniu każdy kafel startuje niżej i węższy, a po drodze rozszerza się i dogania swoje miejsce.
 * Gdy układ stoi, kafel pod kursorem obraca się jak karta i pokazuje odwrót.
 *
 * Użycie:
 *   <section>
 *     <ul id="kafle" style="display:grid;grid-template-columns:1fr 1fr;gap:20px;list-style:none;margin:0;padding:0">
 *       <li style="height:256px"><div style="background:#141414;color:#fff;padding:20px">Przód</div><div style="background:#141414;color:#fff;padding:20px">Opis na odwrocie</div></li>
 *       <li style="height:256px"><div style="background:#141414;color:#fff;padding:20px">Przód</div><div style="background:#141414;color:#fff;padding:20px">Opis na odwrocie</div></li>
 *     </ul>
 *   </section>
 *   <script src="kafle-wstaja-z-obrotu.js"></script>
 *   <script>risingTiles(document.getElementById("kafle"));</script>
 *
 * Mechanizm: postęp p rośnie od 0 do 1, gdy górna krawędź sekcji jedzie od 2/3 wysokości okna do jego góry. Każdy kafel ma
 * własne opóźnienie: q = (p − opóźnienie) / (1 − opóźnienie), a z niego przesunięcie w dół i obrót 75° wokół pionowej osi, oba
 * do zera, dociągane po 0,1 na klatkę. Ten obrót NIE ma perspektywy: kafel tylko się zwęża. Perspektywa 1000 px stoi na kaflu
 * i działa wyłącznie na jego wnętrze, więc skrót widać dopiero przy odwracaniu (180° w 0,8 s).
 *
 * Wymagania i ograniczenia:
 * - Kafel to bezpośrednie dziecko listy i ma w środku dokładnie dwa elementy: przód i odwrót. Tło, kolor i odstępy dajesz im,
 *   nie kaflowi. Obie strony mają tę samą wielkość; bez podanej wysokości kafel jest tak wysoki jak dłuższa strona.
 * - Komponent wkłada obie strony we własny element <rtl-inner>, więc reguły w rodzaju „li > div” przestaną je łapać. Nadaj im klasy.
 *   destroy() oddaje pierwotny układ.
 * - Postęp liczy się od najbliższej <section> nad listą (albo od elementu z opcji track). Sekcja powinna mieć wysokość zbliżoną do
 *   okna, inaczej kafle ułożą się, zanim je widać.
 * - Pierwsze cztery kafle biorą kolejne wartości z shift i delay, następne powtarzają je od początku.
 * - Mysz odwraca kafel samym najazdem. Na dotyku stuknięcie odwraca, drugie stuknięcie (albo stuknięcie innego kafla) wraca.
 *   Z klawiatury Tab i Enter albo spacja; stan jest w aria-pressed. Linki i przyciski na odwrocie działają i nie odwracają kafla.
 * - Przy „ogranicz ruch” kafle stoją od razu na miejscach, a strona zmienia się bez obrotu.
 * - Komponent nie przechwytuje kółka myszy i niczego sam nie przewija.
 *
 * Zależności: brak. Jeden plik.
 */
function risingTiles(root, options) {
  const o = Object.assign(
    {
      scroller: null, // przewijany element; null = okno przeglądarki
      track: null, // element, którego góra steruje wjazdem; null = najbliższa <section> albo sama lista
      distance: 2 / 3, // długość drogi wjazdu w wysokościach okna
      shift: [100, 180, 180, 200], // o ile px niżej startują kolejne kafle
      angle: 75, // obrót na starcie w stopniach (75 = kafel ma 26% szerokości)
      delay: [0.1, 0.3, 0.6, 0.6], // od którego miejsca drogi rusza kolejny kafel (0..1)
      smooth: 0.1, // dociąganie na klatkę 16 ms; 1 = równo z przewijaniem
      perspective: 1000, // głębia odwracania w px
      flipTime: 800, // czas odwracania w ms
      flipEasing: "cubic-bezier(.55,0,.1,1)", // krzywa odwracania
      hover: true, // odwracanie najazdem myszy; false = tylko kliknięciem
      single: true, // stuknięcie w kafel zamyka poprzedni
      onFlip: null, // (numer kafla, czy widać odwrót)
    },
    options || {}
  );
  if (!root) { console.warn("risingTiles: nie podano listy kafli."); return null; }
  const all = Array.from(root.children).filter((c) => !/^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName));
  const tiles = all.filter((c) => c.children.length === 2);
  if (!tiles.length || tiles.length < all.length) console.warn("risingTiles: kafel potrzebuje dokładnie dwóch elementów w środku (przód i odwrót). Pominięto " + (all.length - tiles.length) + " z " + all.length + ".");
  if (!tiles.length) return null;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let sheet = document.getElementById("rtl-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "rtl-style";
    sheet.textContent = `:where(.rtl-tile){display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr)}
:where(rtl-inner){cursor:pointer;-webkit-tap-highlight-color:transparent}
:where(rtl-inner:focus-visible){outline:3px solid currentColor;outline-offset:4px}
:where(.rtl-face){box-sizing:border-box;margin:0}`;
    document.head.insertBefore(sheet, document.head.firstChild); // na początku <head>, przed stylami strony
  }
  sheet.dataset.uses = String((Number(sheet.dataset.uses) || 0) + 1); // styl znika z ostatnim destroy()

  const track = o.track || root.closest("section") || root;
  const before = [];
  const keep = (e) => before.push([e, ["class", "style", "aria-hidden", "inert"].map((n) => [n, e.getAttribute(n)])]);
  const set = tiles.map((tile, i) => {
    const [front, back] = tile.children;
    [tile, front, back].forEach(keep);
    const inner = document.createElement("rtl-inner"), next = [front.nextSibling, back.nextSibling]; // sąsiedzi do odtworzenia układu w destroy()
    tile.insertBefore(inner, front);
    inner.append(front, back);
    tile.classList.add("rtl-tile");
    // transition: none, bo reguła strony *{transition:all .3s} opóźniałaby kafel względem przewijania
    Object.assign(tile.style, { perspective: o.perspective + "px", transition: "none" });
    Object.assign(inner.style, { display: "grid", gridTemplate: "minmax(0,1fr) / minmax(0,1fr)", position: "relative", minWidth: "0", transformStyle: "preserve-3d", transition: "none" });
    [front, back].forEach((f, k) => {
      f.classList.add("rtl-face");
      Object.assign(f.style, { gridArea: "1 / 1", minWidth: "0", backfaceVisibility: "hidden", webkitBackfaceVisibility: "hidden", transition: "none", transform: k ? "rotateY(180deg)" : "rotateY(0deg)" });
    });
    inner.setAttribute("role", "button");
    inner.tabIndex = 0;
    return { tile, inner, front, back, next, i, pinned: false, over: false, shown: false, cur: 0 };
  });

  // ---------- odwracanie ----------
  function apply(t, now) {
    const on = t.pinned || t.over;
    t.inner.setAttribute("aria-pressed", String(t.pinned));
    if (on === t.shown && !now) return;
    const changed = on !== t.shown;
    t.shown = on;
    t.inner.style.transition = reduce || now ? "none" : `transform ${o.flipTime}ms ${o.flipEasing}`;
    t.inner.style.transform = on ? "rotateY(180deg)" : "rotateY(0deg)";
    // niewidoczna strona znika z czytnika ekranu i z kolejności Tab
    const hide = on ? t.front : t.back, seen = on ? t.back : t.front;
    hide.setAttribute("aria-hidden", "true"); hide.setAttribute("inert", "");
    seen.removeAttribute("aria-hidden"); seen.removeAttribute("inert");
    if (changed && o.onFlip) o.onFlip(t.i, on);
  }
  const flip = (t, on) => {
    if (on && o.single) set.forEach((x) => { if (x !== t && x.pinned) { x.pinned = false; apply(x); } });
    t.pinned = on; apply(t);
  };
  const own = (e, t) => { const a = e.target.closest && e.target.closest("a,button,input,select,textarea,label"); return a && t.inner.contains(a); };
  let mouse = false; // ostatnie wciśnięcie było myszą
  const offs = [];
  const on = (e, n, f, opt) => { e.addEventListener(n, f, opt); offs.push(() => e.removeEventListener(n, f, opt)); };
  set.forEach((t) => {
    on(t.tile, "pointerenter", (e) => { if (o.hover && e.pointerType === "mouse") { t.over = true; apply(t); } });
    on(t.tile, "pointerleave", (e) => { if (t.over) { t.over = false; apply(t); } });
    on(t.tile, "pointerdown", (e) => { mouse = e.pointerType === "mouse"; }, { passive: true });
    on(t.inner, "click", (e) => {
      if (own(e, t)) return;
      if (e.detail > 0 && mouse && o.hover) return; // pod myszą rządzi najazd
      flip(t, !t.pinned);
    });
    on(t.inner, "keydown", (e) => {
      if (e.target !== t.inner) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!e.repeat) flip(t, !t.pinned); }
      else if (e.key === "Escape" && t.pinned) flip(t, false);
    });
    apply(t, true);
  });

  // ---------- wjazd ----------
  let manual = null, raf = 0, last = 0, inView = true, first = true, dead = false;
  const progress = () => {
    if (manual !== null) return manual;
    const sc = o.scroller, vh = sc ? sc.clientHeight : window.innerHeight, H = vh * o.distance;
    if (!H) return 1;
    const top = track.getBoundingClientRect().top - (sc ? sc.getBoundingClientRect().top + sc.clientTop : 0);
    return 1 - Math.max(0, Math.min(H, top)) / H;
  };
  const paint = (t) => {
    const k = 1 - t.cur;
    t.tile.style.transform = k < 1e-4 ? "none" : `translateY(${(k * o.shift[t.i % o.shift.length]).toFixed(2)}px) rotateY(${(k * o.angle).toFixed(3)}deg)`;
  };
  function frame(now) {
    raf = -1;
    const p = progress(), dt = last ? Math.min(64, now - last) : 16;
    last = now;
    let moving = false;
    set.forEach((t) => {
      const d = o.delay[t.i % o.delay.length], q = p > d ? (p - d) / (1 - d) : 0;
      const g = first || manual !== null ? 1 : 1 - Math.pow(1 - Math.min(0.9999, o.smooth), dt / 16);
      t.cur += (q - t.cur) * g;
      if (Math.abs(q - t.cur) < 5e-4) t.cur = q; else moving = true;
      paint(t);
    });
    first = false; raf = 0;
    if (moving) wake(); else last = 0;
  }
  function wake() { if (!raf && !dead && !reduce && inView && !document.hidden) raf = requestAnimationFrame(frame); }

  let io = null;
  if (!reduce) {
    on(o.scroller || window, "scroll", wake, { passive: true });
    on(window, "resize", wake);
    on(document, "visibilitychange", wake);
    if ("IntersectionObserver" in window) { // obserwujemy sekcję, bo same kafle są przesunięte
      io = new IntersectionObserver((en) => { inView = en[en.length - 1].isIntersecting; wake(); }, { root: o.scroller || null, rootMargin: "25% 0px" });
      io.observe(track);
    }
    frame(performance.now());
  }

  return {
    flip(i, state) { const t = set[i]; if (t) flip(t, state === undefined ? !t.pinned : !!state); }, // odwraca kafel z kodu
    // p 0..1 ustawia wjazd bez przewijania; null wraca do przewijania
    setProgress(p) { manual = p === null || p === undefined ? null : Math.max(0, Math.min(1, Number(p) || 0)); if (!reduce) { cancelAnimationFrame(raf); frame(performance.now()); } },
    set(next) { Object.assign(o, next); if (!reduce) { set.forEach(paint); wake(); } }, // np. set({ shift: [60, 100, 100, 120] })
    destroy() {
      dead = true; cancelAnimationFrame(raf);
      offs.forEach((f) => f());
      if (io) io.disconnect();
      set.forEach((t) => { t.tile.insertBefore(t.back, t.next[1]); t.tile.insertBefore(t.front, t.next[0]); t.inner.remove(); });
      before.forEach(([e, list]) => list.forEach(([n, v]) => { if (v === null) { e.getAttribute(n); e.removeAttribute(n); } else e.setAttribute(n, v); }));
      const uses = Number(sheet.dataset.uses) - 1;
      if (uses > 0) sheet.dataset.uses = String(uses); else sheet.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { risingTiles };
