/**
 * Wachlarz kart
 * Stos kart wjeżdża od dołu i rozkłada się w sprężysty wachlarz. Karta pod kursorem unosi się, a sąsiednie się rozsuwają.
 *
 * Użycie:
 *   <div class="wachlarz">
 *     <a href="#1"><img src="1.jpg" alt="Opis zdjęcia 1"></a><a href="#2"><img src="2.jpg" alt="Opis zdjęcia 2"></a>
 *     <a href="#3"><img src="3.jpg" alt="Opis zdjęcia 3"></a><a href="#4"><img src="4.jpg" alt="Opis zdjęcia 4"></a>
 *     <a href="#5"><img src="5.jpg" alt="Opis zdjęcia 5"></a><a href="#6"><img src="6.jpg" alt="Opis zdjęcia 6"></a>
 *     <a href="#7"><img src="7.jpg" alt="Opis zdjęcia 7"></a>
 *   </div>
 *   <script src="wachlarz-kart.js"></script>
 *   <script>cardFan(document.querySelector(".wachlarz"));</script>
 *
 * Karta to każde bezpośrednie dziecko elementu (a, div, button). Od 3 do 9 kart, najładniej 7. Najważniejszą daj w środku:
 * leży na wierzchu. Zdjęcie wypełnia kartę samo, może być w niej też podpis albo wideo.
 * Element ma mieć pełną szerokość strony. Wysokość ustawia się sama, zostaw nad nim ok. 40 px luzu na uniesioną kartę.
 * Rozmiary liczą się w jednostce --wkr-u (domyślnie szerokość elementu / 108, na telefonie / 36): karta ma 20 na 35 takich
 * jednostek i róg 3,3. Własny rozmiar karty: width, height i border-radius w CSS strony, wachlarz dalej się złoży.
 * Rozłożenie rusza raz, gdy góra elementu dojdzie do 90% wysokości okna. Kolejność warstw się nie zmienia, więc uniesiona
 * karta częściowo zostaje pod sąsiadem, tak jak w oryginale. Klawiatura (Tab) działa tak samo jak najazd, na dotyku
 * kartę unosi dotknięcie. Komponent sam ustawia transform kart, nie dawaj im własnego.
 * „Ogranicz ruch” w systemie: wachlarz jest od razu rozłożony, a karta unosi się bez animacji.
 *
 * Zależności: brak. Jeden plik.
 */
function cardFan(root, options) {
  const o = Object.assign(
    {
      scale: [1, 0.9346, 0.8498, 0.7756], // skala karty w odległości 0, 1, 2, 3 od środka
      rotate: [0, 7, 14, 21], // obrót w stopniach
      x: [0, 11, 22, 30], // przesunięcie w bok, w jednostkach
      xNarrow: [0, 6, 11, 15], // to samo na wąskim ekranie
      y: [0, 1.3, 4, 7.3], // opadanie bocznych kart, w jednostkach
      lift: 2.5, // o ile unosi się karta pod kursorem, w jednostkach
      grow: 1.08, // ile razy rośnie
      push: 8, // jak mocno odsuwają się pozostałe, w jednostkach
      hover: 0.5, // s: ruch po najechaniu
      rise: 0.8, // s: wjazd stosu
      riseFrom: 10, // z jakiej głębokości wjeżdża, w jednostkach
      spread: 1.2, // s: rozłożenie wachlarza
      unit: null, // własna jednostka: liczba px albo funkcja (szerokość elementu) => px; null = automatycznie
      narrow: 768, // poniżej tej szerokości elementu działa układ wąski
      start: 0.9, // góra elementu na tej części wysokości okna uruchamia wjazd
      auto: true, // false = rusza dopiero po play()
      onHover: null, // funkcja (numer karty od 0 albo -1)
    },
    options || {}
  );
  const cards = root ? Array.from(root.children) : [], n = cards.length;
  if (n < 3) { console.warn("cardFan: element potrzebuje co najmniej trzech kart jako bezpośrednich dzieci."); return null; }
  if (n > 9) console.warn("cardFan: wachlarz jest czytelny do 9 kart, masz " + n + ".");
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!document.getElementById("wkr-style")) {
    const st = document.createElement("style");
    st.id = "wkr-style";
    st.textContent = `:where(.wkr-root){position:relative;overflow-x:clip;overflow-y:visible;min-height:calc(var(--wkr-u)*38)}
:where(.wkr-card){position:absolute;left:0;right:0;top:0;margin:0 auto;display:block;width:calc(var(--wkr-u)*20);height:calc(var(--wkr-u)*35);border-radius:calc(var(--wkr-u)*3.3);overflow:hidden;will-change:transform;transform-origin:50% 50%}
:where(.wkr-card img,.wkr-card video){display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("wkr-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  root.classList.add("wkr-root");

  // ---------- miejsca w wachlarzu ----------
  const mid = (n - 1) / 2, D = cards.map((_, i) => i - mid), far = Math.max(3, mid);
  const pick = (t, a) => { const k = Math.min(Math.floor(a), t.length - 2), f = a - k; return t[k] + (t[k + 1] - t[k]) * f; }; // między wpisami i dalej poza tabelę
  let U = 10, narrow = false;
  const slot = (i) => { const a = Math.abs(D[i]), s = Math.sign(D[i]); return [Math.max(0.3, pick(o.scale, a)), s * pick(o.rotate, a), s * pick(narrow ? o.xNarrow : o.x, a), pick(o.y, a)]; };
  cards.forEach((c, i) => { c.classList.add("wkr-card"); c.style.zIndex = String(Math.round(100 - Math.abs(D[i]) * 10)); });

  // ---------- krzywe ----------
  const elastic = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : Math.pow(2, -10 * p) * Math.sin(((p - 0.1875) * Math.PI * 2) / 0.75) + 1); // elastic.out(1, 0.75)
  const out = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.pow(1 - p, 3)); // power2.out

  // ---------- ruch: każda karta ma jeden przepis na stan w czasie ----------
  const T = cards.map(() => null);
  const css = (v) => `translate3d(${(v[2] * U).toFixed(2)}px,${(v[3] * U).toFixed(2)}px,0) rotate(${v[1].toFixed(3)}deg) scale(${v[0].toFixed(4)})`;
  const now = () => performance.now() / 1000;
  const state = (i) => { const t = T[i]; return t.at(Math.min(t.len, now() - t.t0)); };
  function run(i, at, len) { // przepis zamieniony na klatki, więc transition z CSS strony go nie zepsuje
    const old = T[i], frames = [], m = Math.max(1, Math.ceil(len * 60));
    for (let k = 0; k <= m; k++) frames.push({ transform: css(at((k / m) * len)) });
    const anim = cards[i].animate(frames, { duration: Math.max(1, len * 1000), fill: "both", easing: "linear" });
    T[i] = { at, len, t0: now(), anim };
    if (old) old.anim.cancel();
  }
  const still = (i, v) => run(i, () => v, 0);
  const lerp = (a, b, q) => a.map((x, k) => x + (b[k] - x) * q);

  function goalFor(h, i) {
    const v = slot(i);
    if (h < 0) return v;
    if (i === h) return [v[0] * o.grow, v[1], v[2], v[3] - o.lift];
    const dir = Math.sign(i - h), dist = Math.abs(i - h);
    v[2] += dir * o.push * (narrow ? 0.55 : 1) * Math.max(0, 1 - Math.abs(D[i]) / far) * (1 + 0.2 * Math.max(0, 3 - dist));
    v[1] += (dir * 3) / (dist + 1);
    return v;
  }
  let hovered = -1, phase = "wait", busy = 0, timer = 0;
  function hover(h) {
    if (phase !== "ready" || h === hovered) return;
    const from = h >= 0 ? h : hovered; hovered = h;
    cards.forEach((_, i) => {
      const a = state(i), b = goalFor(h, i), wait = Math.abs(i - from) * 0.02;
      if (reduce) still(i, b); else run(i, (t) => lerp(a, b, elastic((t - wait) / o.hover)), o.hover + wait);
    });
    if (o.onHover) o.onHover(h);
  }

  // ---------- wjazd i rozłożenie ----------
  const packed = [1, 0, 0, 0];
  function rest() { cards.forEach((_, i) => still(i, reduce || phase === "ready" ? goalFor(hovered, i) : [1, 0, 0, o.riseFrom])); }
  function play() {
    clearTimeout(busy); hovered = -1;
    if (reduce) { phase = "ready"; rest(); return; }
    phase = "play";
    const open = o.rise + 0.5 - 0.4, len = open + 0.2 + o.spread;
    cards.forEach((_, i) => {
      const inAt = ((n - 1 - i) / (n - 1)) * 0.5, outAt = open + (Math.abs(D[i]) / mid) * 0.2;
      run(i, (t) => { const v = lerp(packed, slot(i), elastic((t - outAt) / o.spread)); v[3] += o.riseFrom * (1 - out((t - inAt) / o.rise)); return v; }, len);
    });
    // najazd działa już, gdy wachlarz jest prawie rozłożony
    busy = setTimeout(() => { phase = "ready"; if (inside >= 0) hover(inside); }, (open + o.spread * 0.55) * 1000);
  }
  function reset() { clearTimeout(busy); clearTimeout(timer); hovered = -1; phase = reduce ? "ready" : "wait"; rest(); }

  // ---------- kursor, dotyk, klawiatura ----------
  let inside = -1;
  const indexOf = (t) => cards.findIndex((c) => c.contains(t));
  const enter = (i) => { clearTimeout(timer); inside = i; hover(i); };
  const leave = () => { clearTimeout(timer); inside = -1; timer = setTimeout(() => hover(-1), 50); }; // chwila zwłoki, żeby przeskok między kartami nie migał
  const over = (e) => { const i = indexOf(e.target); if (i >= 0) enter(i); else if (inside >= 0) leave(); };
  const outE = (e) => { if (e.pointerType !== "touch" && !root.contains(e.relatedTarget)) leave(); };
  const focus = (e) => { const i = indexOf(e.target); if (i >= 0 && e.target.matches(":focus-visible")) enter(i); };
  const away = (e) => { if (inside >= 0 && !root.contains(e.target)) leave(); };
  root.addEventListener("pointerover", over); root.addEventListener("pointerout", outE);
  root.addEventListener("focusin", focus); root.addEventListener("focusout", leave);
  document.addEventListener("pointerdown", away);

  // ---------- rozmiar ----------
  let width = 0;
  function measure() {
    const w = root.clientWidth; if (!w || w === width) return; width = w;
    narrow = w < o.narrow;
    if (o.unit) U = typeof o.unit === "function" ? o.unit(w) : o.unit;
    else U = w < 480 ? w / 36 : w < 992 ? Math.max(8.9, w / 86.4) : Math.min(17.8, w / 108);
    root.style.setProperty("--wkr-u", U.toFixed(3) + "px");
    if (phase !== "play") rest(); else { phase = "ready"; clearTimeout(busy); rest(); } // zmiana okna w trakcie: od razu gotowy układ
  }
  if (reduce) phase = "ready";
  measure();
  const ro = new ResizeObserver(measure); ro.observe(root);
  let io = null;
  if (o.auto && !reduce) {
    io = new IntersectionObserver((en) => { if (en.some((e) => e.isIntersecting || e.boundingClientRect.top < 0)) { io.disconnect(); io = null; if (phase === "wait") play(); } }, { rootMargin: `0px 0px ${-Math.round((1 - o.start) * 100)}% 0px` });
    io.observe(root);
  }

  return {
    play, reset, hover, // hover(numer) albo hover(-1)
    destroy() {
      clearTimeout(busy); clearTimeout(timer); ro.disconnect(); if (io) io.disconnect();
      root.removeEventListener("pointerover", over); root.removeEventListener("pointerout", outE);
      root.removeEventListener("focusin", focus); root.removeEventListener("focusout", leave);
      document.removeEventListener("pointerdown", away);
      T.forEach((t) => t && t.anim.cancel());
      cards.forEach((c) => { c.classList.remove("wkr-card"); c.style.zIndex = ""; });
      root.classList.remove("wkr-root"); root.style.removeProperty("--wkr-u");
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { cardFan };
