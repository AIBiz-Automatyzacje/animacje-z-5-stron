/**
 * Wiersze spod paska
 * Każdy wiersz tekstu zakrywa się kolorowym paskiem, który wyjeżdża od lewej, a potem pasek zjeżdża w prawo i zostawia napis.
 *
 * Użycie:
 *   <h2 class="spod-paska">Dwa kroje <em>w jednym</em> zdaniu, które samo dzieli się na wiersze</h2>
 *   <ul class="tabela"><li>Pierwszy rząd</li><li>Drugi rząd</li><li>Trzeci rząd</li></ul>
 *   <script src="wiersze-spod-paska.js"></script>
 *   <script>
 *     document.querySelectorAll(".spod-paska").forEach((el) => barLines(el));       // tekst: wiersz po wierszu
 *     document.querySelectorAll(".tabela").forEach((el) => barLines(el, { rows: "li" })); // lista: całe rzędy
 *   </script>
 *
 * Tryb tekstu (domyślny): komponent sam sprawdza, gdzie łamią się wiersze, i na czas ruchu dzieli tekst. Po animacji
 * w elemencie wraca dokładnie Twój HTML, więc odnośniki, zaznaczanie i zmiana szerokości okna działają zwyczajnie.
 * W środku mogą być znaczniki wierszowe (em, strong, a, span, br). Blokowych (p, div, ul, img) nie dawaj: dla akapitów
 * zrób osobne wywołanie na każdy. Tekst justowany w czasie ruchu wygląda jak wyrównany do lewej.
 * Tryb rzędów: `rows` to selektor elementów w środku, które mają wchodzić spod paska w całości (li, div, tr). Rząd bez
 * position dostaje position: relative, a jego treść przycina się do prostokąta rzędu.
 * Ruch rusza raz, gdy góra elementu dojdzie do 90% wysokości okna. Pasek ma wysokość wiersza, czyli line-height:
 * przy ciasnej interlinii (0,85 do 1) paski stykają się w schodki, przy luźnej są między nimi przerwy.
 * Duże nagłówki ustaw po wczytaniu kroju: komponent sam czeka na document.fonts.ready.
 * „Ogranicz ruch” w systemie: tekst jest od razu widoczny, bez pasków.
 *
 * Zależności: brak. Jeden plik.
 */
function barLines(el, options) {
  const o = Object.assign(
    {
      rows: null, // selektor rzędów; null = dziel tekst na wiersze
      color: "#D2FF00", // kolor paska
      stagger: null, // s między kolejnymi wierszami; null = 0.15 dla tekstu, 0.05 dla rzędów
      duration: 0.6, // s: wyjazd paska
      exit: 0.6, // s: zjazd paska
      exitDelay: 0.3, // s od startu wiersza do początku zjazdu
      delay: 0, // s przed pierwszym wierszem
      direction: "right", // "right" = od lewej do prawej, "left" = lustrzane odbicie
      start: 0.9, // góra elementu na tej części wysokości okna uruchamia ruch
      auto: true, // false = rusza dopiero po play()
      onDone: null, // funkcja po zakończeniu
    },
    options || {}
  );
  if (!el) { console.warn("barLines: nie ma takiego elementu na stronie."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const OUT = "cubic-bezier(.333,1,.667,1)", INOUT = "cubic-bezier(.65,0,.35,1)"; // power2.out i power2.inOut
  const step = o.stagger == null ? (o.rows ? 0.05 : 0.15) : o.stagger;
  const left = o.direction === "left";
  const HID = left ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
  const rowsNow = () => Array.from(el.querySelectorAll(o.rows));

  if (!document.getElementById("wsp-style")) {
    const st = document.createElement("style");
    st.id = "wsp-style";
    st.textContent = `:where(.wsp-line){display:block;white-space:nowrap}
:where(.wsp-in){display:inline-block;position:relative}
:where(.wsp-txt){display:inline-block}
:where(.wsp-mask){position:absolute;inset:0;pointer-events:none;overflow:hidden}
:where(.wsp-bar){position:absolute;inset:0}
:where(.wsp-sr){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("wsp-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  let anims = [], bars = [], moved = [], kept = null, saved = "", run = 0, state = "idle", dead = false;
  const oldOpacity = el.style.opacity;

  const makeBar = () => {
    const mask = document.createElement("span"), bar = document.createElement("span");
    mask.className = "wsp-mask"; bar.className = "wsp-bar";
    mask.setAttribute("aria-hidden", "true");
    bar.style.background = o.color; bar.style.transformOrigin = left ? "0 50%" : "100% 50%";
    mask.appendChild(bar);
    return { mask, bar };
  };
  const play1 = (node, frames, ms, delay, easing) => { const a = node.animate(frames, { duration: ms * 1000, delay: delay * 1000, easing, fill: "both" }); anims.push(a); return a; };

  // ---------- podział na wiersze ----------
  function readLines() {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(), out = [];
    let cur = null, lastRight = null, lastY = 0, tail = "";
    const rtl = getComputedStyle(el).direction === "rtl";
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const re = /\S+/g;
      for (let m = re.exec(n.data); m; m = re.exec(n.data)) {
        // długie słowo może się złamać w środku: czytaj je po kawałku tylko wtedy
        r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const rects = r.getClientRects();
        if (!rects.length) continue;
        const pieces = rects.length === 1 ? [[m.index, m.index + m[0].length, rects[0]]] : breakWord(n, m.index, m.index + m[0].length, r);
        for (const [a, b, q] of pieces) {
          const back = lastRight !== null && (rtl ? q.right > lastRight + q.height * 0.3 : q.left < lastRight - q.height * 0.3) && Math.abs(q.top + q.height / 2 - lastY) > q.height * 0.3;
          if (!cur || back) { cur = { sn: n, so: a, en: n, eo: b, x: q.left, y: q.top }; out.push(cur); }
          else { cur.en = n; cur.eo = b; }
          lastRight = rtl ? q.left : q.right; lastY = q.top + q.height / 2;
        }
      }
    }
    return out;
  }
  function breakWord(n, from, to, r) {
    const out = []; let a = from, last = null;
    for (let i = from; i < to; i++) {
      r.setStart(n, i); r.setEnd(n, i + 1);
      const q = r.getClientRects()[0]; if (!q) continue;
      if (last && Math.abs(q.top - last.top) > q.height * 0.4) { out.push([a, i, first(n, a, i, r)]); a = i; }
      last = q;
    }
    out.push([a, to, first(n, a, to, r)]);
    return out;
  }
  const first = (n, a, b, r) => { r.setStart(n, a); r.setEnd(n, b); return r.getClientRects()[0]; };
  function cloneLine(L) { // kopia wiersza razem ze znacznikami, w których stoi
    const r = document.createRange(); r.setStart(L.sn, L.so); r.setEnd(L.en, L.eo);
    let node = r.cloneContents(), up = r.commonAncestorContainer;
    if (up.nodeType === 3) up = up.parentNode;
    for (; up && up !== el; up = up.parentNode) { const c = up.cloneNode(false); c.removeAttribute("id"); c.appendChild(node); node = c; }
    return node;
  }
  function split() {
    const list = readLines();
    if (!list.length) return [];
    const box = el.getBoundingClientRect(), cs = getComputedStyle(el);
    const lines = list.map((L) => ({ L, frag: cloneLine(L) }));
    kept = document.createDocumentFragment();
    saved = el.style.height;
    const h = cs.boxSizing === "border-box" ? box.height : box.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth);
    if (cs.display !== "inline") el.style.height = h + "px"; // strona nie drgnie w czasie ruchu
    const sr = document.createElement("span"); sr.className = "wsp-sr"; sr.textContent = el.textContent;
    while (el.firstChild) kept.appendChild(el.firstChild);
    el.appendChild(sr);
    return lines.map(({ L, frag }) => {
      const line = document.createElement("span"), box2 = document.createElement("span"), txt = document.createElement("span");
      line.className = "wsp-line"; box2.className = "wsp-in"; txt.className = "wsp-txt";
      line.setAttribute("aria-hidden", "true");
      txt.appendChild(frag);
      const b = makeBar();
      box2.append(txt, b.mask); line.appendChild(box2); el.appendChild(line);
      return { L, box: box2, txt, ...b };
    }).map((it) => { // dosuń co do piksela tam, gdzie wiersz stał w Twoim układzie
      const t = document.createTreeWalker(it.txt, NodeFilter.SHOW_TEXT); let n = t.nextNode();
      while (n && !/\S/.test(n.data)) n = t.nextNode();
      const r = document.createRange(), s = n.data.search(/\S/); r.setStart(n, s); r.setEnd(n, s + 1);
      const q = r.getClientRects()[0];
      if (q) { it.dx = it.L.x - q.left; it.dy = it.L.y - q.top; }
      return it;
    }).map((it) => { if (it.dx || it.dy) { it.box.style.left = it.dx + "px"; it.box.style.top = it.dy + "px"; } return it; });
  }
  function restore() {
    anims.forEach((a) => a.cancel()); anims = [];
    bars.forEach((b) => b.remove()); bars = [];
    moved.forEach((r) => { r.style.position = ""; }); moved = [];
    if (kept) { while (el.firstChild) el.firstChild.remove(); el.appendChild(kept); kept = null; el.style.height = saved; }
  }

  // ---------- ruch ----------
  function play() {
    if (dead) return Promise.resolve();
    restore(); state = "playing"; const id = ++run;
    if (reduce) { el.style.opacity = oldOpacity; state = "done"; if (o.onDone) o.onDone(); return Promise.resolve(); }
    let count = 0;
    if (o.rows) {
      const list = rowsNow(); count = list.length;
      if (!count) console.warn("barLines: w elemencie nie ma rzędów pasujących do „" + o.rows + "”.");
      list.forEach((row, i) => {
        if (getComputedStyle(row).position === "static") { row.style.position = "relative"; moved.push(row); }
        const { mask, bar } = makeBar(); mask.style.clipPath = "none"; mask.style.zIndex = "1";
        row.appendChild(mask); bars.push(mask);
        const t = o.delay + i * step;
        play1(row, { clipPath: [HID, "inset(0 0 0 0)"] }, o.duration, t, OUT);
        play1(bar, { transform: ["scaleX(1)", "scaleX(0)"] }, o.exit, t + o.exitDelay, INOUT);
      });
    } else {
      const list = split(); count = list.length;
      if (!count) console.warn("barLines: element nie ma tekstu do odsłonięcia.");
      list.forEach((it, i) => {
        const t = o.delay + i * step;
        play1(it.mask, { clipPath: [HID, "inset(0 0 0 0)"] }, o.duration, t, OUT);
        // ten sam rodzaj ruchu co tekst niżej, żeby brzeg paska i napisu szły co do piksela razem
        play1(it.bar, { clipPath: ["inset(0 0 0 0)", left ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)"] }, o.exit, t + o.exitDelay, INOUT);
        // tekst odsłania się razem z lewym brzegiem paska; zapas w pionie na ogonki i akcenty
        const a = left ? "inset(-.4em 0 -.4em 100%)" : "inset(-.4em 100% -.4em 0)", b = left ? "inset(-.4em 0 -.4em 0)" : "inset(-.4em 0 -.4em 0)";
        play1(it.txt, { clipPath: [a, b] }, o.exit, t + o.exitDelay, INOUT);
      });
    }
    el.style.opacity = oldOpacity;
    return Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {
      if (id !== run || dead) return;
      restore(); state = "done"; if (o.onDone) o.onDone();
    });
  }
  function reset() { // schowaj z powrotem i czekaj na play()
    run++; restore(); state = "idle";
    if (!reduce) el.style.opacity = "0";
  }
  const ready = (fn) => (document.fonts && document.fonts.status !== "loaded" ? document.fonts.ready.then(fn) : fn());

  let io = null, width = el.clientWidth;
  if (!reduce) el.style.opacity = "0"; // przezroczysty, ale nadal czytany przez czytniki
  if (o.auto && !reduce) {
    io = new IntersectionObserver((en) => {
      if (!en.some((e) => e.isIntersecting || e.boundingClientRect.top < 0)) return;
      io.disconnect(); io = null;
      ready(() => { if (state === "idle") play(); });
    }, { rootMargin: `0px 0px ${-Math.round((1 - o.start) * 100)}% 0px` });
    io.observe(el);
  }
  // zmiana szerokości w trakcie: pokaż od razu gotowy tekst, bo wiersze łamią się już gdzie indziej
  const onResize = () => { if (el.clientWidth === width) return; width = el.clientWidth; if (state === "playing") { run++; restore(); state = "done"; if (o.onDone) o.onDone(); } };
  window.addEventListener("resize", onResize);

  return {
    play, reset,
    destroy() {
      dead = true; run++; restore();
      if (io) io.disconnect();
      window.removeEventListener("resize", onResize);
      el.style.opacity = oldOpacity;
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { barLines };
