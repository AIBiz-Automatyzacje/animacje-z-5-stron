/**
 * Nagłówek z łuku
 * Wielki nagłówek odsłania się od góry wygiętą krawędzią, a litery opadają na miejsce falą od środka na boki.
 *
 * Użycie:
 *   <h1 class="z-luku">Wielki tytuł<br><em>w dwóch wierszach</em></h1>
 *   <script src="naglowek-z-luku.js"></script>
 *   <script>
 *     document.querySelectorAll(".z-luku").forEach((el) => arcHeading(el));
 *   </script>
 *
 * Komponent sam sprawdza, gdzie łamią się wiersze, i na czas ruchu dzieli je na litery. Po animacji w elemencie
 * wraca dokładnie Twój HTML, więc odnośniki, zaznaczanie i zmiana szerokości okna działają zwyczajnie.
 * W środku mogą być znaczniki wierszowe (em, strong, span, a, br), każdy we własnym kroju i kolorze.
 * Blokowych (p, div, img) nie dawaj. Efekt jest dla krótkich, dużych napisów: do ok. 8 wierszy i 200 liter.
 * Przy ciasnej interlinii (0,85 do 1) łuki kolejnych wierszy zachodzą na siebie tak jak w oryginale.
 * Ruch rusza raz, gdy góra elementu dojdzie do 95% wysokości okna. Pismo łączone (np. arabskie) i ligatury
 * rozpadają się na czas ruchu na osobne litery, dla nich ustaw letters: false.
 * „Ogranicz ruch” w systemie: napis jest od razu widoczny.
 *
 * Zależności: brak. Jeden plik.
 */
function arcHeading(el, options) {
  const o = Object.assign(
    {
      from: "top", // "top" = łuk schodzi z góry, "bottom" = rośnie od dołu
      duration: 1.5, // s: odsłona jednego wiersza
      stagger: 0.15, // s między wierszami
      lineDelay: 0.1, // s między wierszami dla samego opadania wiersza (startuje 0,15 s po odsłonie)
      shift: 40, // z jakiej wysokości opadają wiersze i litery, w % wysokości wiersza
      spread: 0.015, // s na każdą literę: razem tyle trwa fala od środka na boki
      letters: true, // false = opada cały wiersz, bez dzielenia na litery
      width: 20, // szerokość łuku na starcie, w % szerokości wiersza
      delay: 0, // s przed pierwszym wierszem
      start: 0.95, // góra elementu na tej części wysokości okna uruchamia ruch
      auto: true, // false = rusza dopiero po play()
      onDone: null, // funkcja po zakończeniu
    },
    options || {}
  );
  if (!el) { console.warn("arcHeading: nie ma takiego elementu na stronie."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(.65,0,.35,1)"; // power2.inOut
  const top = o.from !== "bottom";

  if (!document.getElementById("nzl-style")) {
    const st = document.createElement("style");
    st.id = "nzl-style";
    st.textContent = `:where(.nzl-line){display:block;white-space:nowrap}
:where(.nzl-mask){display:inline-block;position:relative;will-change:clip-path}
:where(.nzl-move,.nzl-ch){display:inline-block;will-change:transform}
:where(.nzl-sr){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("nzl-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  let anims = [], kept = null, saved = "", run = 0, state = "idle", dead = false;
  const oldOpacity = el.style.opacity;
  const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter() : null;
  const chars = (s) => (seg ? Array.from(seg.segment(s), (x) => x.segment) : Array.from(s));

  // ---------- podział na wiersze: litera po literze, z zapamiętanym miejscem ----------
  function readLines() {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(), out = [];
    const rtl = getComputedStyle(el).direction === "rtl";
    let cur = null, last = null;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      let i = 0;
      for (const c of chars(n.data)) {
        const a = i; i += c.length;
        if (!/\S/.test(c)) continue;
        r.setStart(n, a); r.setEnd(n, i);
        const q = r.getClientRects()[0]; if (!q) continue;
        const back = last && (rtl ? q.left > last.left + 1 : q.right < last.right - 1) && Math.abs(q.top + q.height / 2 - last.top - last.height / 2) > q.height * 0.3;
        if (!cur || back) { cur = { sn: n, so: a, xs: [], y: q.top }; out.push(cur); }
        cur.en = n; cur.eo = i; cur.xs.push(q.left); last = q;
      }
    }
    return out;
  }
  function cloneLine(L) { // kopia wiersza razem ze znacznikami, w których stoi
    const r = document.createRange(); r.setStart(L.sn, L.so); r.setEnd(L.en, L.eo);
    let node = r.cloneContents(), up = r.commonAncestorContainer;
    if (up.nodeType === 3) up = up.parentNode;
    for (; up && up !== el; up = up.parentNode) { const c = up.cloneNode(false); c.removeAttribute("id"); c.appendChild(node); node = c; }
    return node;
  }
  function wrapLetters(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [], out = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const f = document.createDocumentFragment();
      for (const c of chars(n.data)) {
        if (/\S/.test(c)) { const s = document.createElement("span"); s.className = "nzl-ch"; s.textContent = c; f.appendChild(s); out.push(s); }
        else f.appendChild(document.createTextNode(" "));
      }
      n.replaceWith(f);
    }
    return out;
  }
  function split() {
    const list = readLines();
    if (!list.length) return [];
    const box = el.getBoundingClientRect(), cs = getComputedStyle(el), k = el.offsetWidth ? box.width / el.offsetWidth : 1; // k: skala, gdy rodzic ma transform
    const frags = list.map(cloneLine);
    saved = el.style.height;
    const h = cs.boxSizing === "border-box" ? el.offsetHeight : el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (cs.display !== "inline") el.style.height = h + "px"; // strona nie drgnie w czasie ruchu
    kept = document.createDocumentFragment();
    const sr = document.createElement("span"); sr.className = "nzl-sr"; sr.textContent = el.textContent;
    while (el.firstChild) kept.appendChild(el.firstChild);
    el.appendChild(sr);
    const lines = list.map((L, i) => {
      const line = document.createElement("span"), mask = document.createElement("span"), move = document.createElement("span");
      line.className = "nzl-line"; mask.className = "nzl-mask"; move.className = "nzl-move";
      line.setAttribute("aria-hidden", "true");
      move.appendChild(frags[i]);
      const ch = o.letters ? wrapLetters(move) : [];
      mask.appendChild(move); line.appendChild(mask); el.appendChild(line);
      return { L, mask, move, ch };
    });
    const r = document.createRange();
    for (const it of lines) { // dosuń wiersz i litery dokładnie tam, gdzie stały w Twoim układzie
      const t = document.createTreeWalker(it.move, NodeFilter.SHOW_TEXT); let n = t.nextNode();
      while (n && !/\S/.test(n.data)) n = t.nextNode();
      const s = n.data.search(/\S/); r.setStart(n, s); r.setEnd(n, s + 1);
      const q = r.getClientRects()[0]; if (!q) continue;
      it.mask.style.left = (it.L.xs[0] - q.left) / k + "px"; it.mask.style.top = (it.L.y - q.top) / k + "px";
      const now = it.ch.map((c) => c.getBoundingClientRect().left), d0 = it.L.xs[0] - (now[0] || 0);
      const fix = it.ch.map((c, i) => (it.L.xs[i] - now[i] - d0) / k);
      it.ch.forEach((c, i) => { if (Math.abs(fix[i]) > 0.01) { c.style.position = "relative"; c.style.left = fix[i] + "px"; } });
    }
    return lines;
  }
  function restore() {
    anims.forEach((a) => a.cancel()); anims = [];
    if (kept) { while (el.firstChild) el.firstChild.remove(); el.appendChild(kept); kept = null; el.style.height = saved; }
  }

  // ---------- ruch ----------
  const move1 = (node, frames, delay) => anims.push(node.animate(frames, { duration: o.duration * 1000, delay: (o.delay + delay) * 1000, easing: EASE, fill: "both" }));
  function play() {
    if (dead) return Promise.resolve();
    restore(); state = "playing"; const id = ++run;
    if (reduce) { el.style.opacity = oldOpacity; state = "done"; if (o.onDone) o.onDone(); return Promise.resolve(); }
    const lines = split();
    if (!lines.length) console.warn("arcHeading: element nie ma tekstu do odsłonięcia.");
    const sign = top ? -1 : 1;
    lines.forEach((it, n) => {
      const h = it.mask.offsetHeight, em = parseFloat(getComputedStyle(it.mask).fontSize), up = em * 0.25; // środek łuku leży nieco nad wierszem, żeby nie ścinał rogów liter
      const ry = (h + up + em * 0.3) * 1.17, at = top ? `50% ${-up}px` : `50% ${h + up}px`; // zapas na ogonki i akcenty
      move1(it.mask, { clipPath: [`ellipse(${o.width}% 0px at ${at})`, `ellipse(100% ${ry.toFixed(1)}px at ${at})`] }, n * o.stagger);
      move1(it.move, { transform: [`translateY(${(sign * o.shift * h) / 100}px)`, "translateY(0)"] }, 0.15 + n * o.lineDelay);
      const mid = (it.ch.length - 1) / 2, all = o.spread * it.ch.length;
      it.ch.forEach((c, i) => move1(c, { transform: [`translateY(${(sign * o.shift * h) / 100}px)`, "translateY(0)"] }, n * o.stagger + (mid ? (Math.abs(i - mid) / mid) * all : 0)));
    });
    el.style.opacity = oldOpacity;
    return Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {
      if (id !== run || dead) return;
      restore(); state = "done"; if (o.onDone) o.onDone();
    });
  }
  function reset() { run++; restore(); state = "idle"; if (!reduce) el.style.opacity = "0"; } // schowaj i czekaj na play()
  const ready = (fn) => (document.fonts && document.fonts.status !== "loaded" ? document.fonts.ready.then(fn) : fn());

  let io = null, width = el.clientWidth;
  if (!reduce) el.style.opacity = "0"; // przezroczysty, ale nadal czytany przez czytniki
  if (o.auto && !reduce) {
    io = new IntersectionObserver((en) => {
      if (!en.some((e) => e.isIntersecting || e.boundingClientRect.top < 0)) return;
      io.disconnect(); io = null;
      ready(() => { if (state === "idle" && !dead) play(); });
    }, { rootMargin: `0px 0px ${-Math.round((1 - o.start) * 100)}% 0px` });
    io.observe(el);
  }
  // zmiana szerokości w trakcie: pokaż od razu gotowy napis, bo wiersze łamią się już gdzie indziej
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

if (typeof module !== "undefined" && module.exports) module.exports = { arcHeading };
