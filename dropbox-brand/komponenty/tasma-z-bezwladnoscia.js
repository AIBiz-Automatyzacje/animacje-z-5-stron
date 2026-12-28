/**
 * Taśma z bezwładnością
 * Kilka rzędów treści przesuwa się bez końca w poziomie, każdy w swoim tempie; rząd można złapać
 * myszą i rzucić, a on jedzie dalej siłą rozpędu i wraca do swojego tempa.
 *
 * Użycie:
 *   <div id="tasma">
 *     <div><span>ikona</span><span>ikona</span>…</div>   <!-- rząd 1 -->
 *     <div><span>Wyślij</span><span>Edytuj</span>…</div> <!-- rząd 2 -->
 *   </div>
 *   <script src="tasma-z-bezwladnoscia.js"></script>
 *   <script>inertiaMarquee(document.getElementById("tasma"));</script>
 *
 * Każde dziecko `el` to jeden rząd. Treść rzędu jest powielana tyle razy, żeby zawsze wypełniała
 * szerokość, a przesunięcie zawija się co długość jednej kopii, więc nie widać szwu.
 * Na wejściu taśmy jadą 15 razy szybciej i zwalniają do normy przez 4 s.
 * Tło, odstępy (gap, padding) i wygląd elementów rzędu ustawiasz w swoim CSS. Kopie treści siedzą w zwykłym <div>,
 * żeby reguły strony dla elementów w rzędzie dalej na nie działały.
 * Przy włączonym „ogranicz ruch” rzędy stoją, ale da się je przeciągać.
 *
 * Zależności: brak. Jeden plik.
 */
function inertiaMarquee(el, options) {
  const o = Object.assign(
    {
      speeds: [125, 110, 95], // px/s dla kolejnych rzędów (ostatnia wartość dla dalszych)
      directions: [-1], // -1 = w lewo, 1 = w prawo (ostatnia wartość dla dalszych rzędów)
      introMultiplier: 15, // ile razy szybciej na starcie
      introDuration: 4000, // ms zwalniania do normalnego tempa
      momentum: 50, // rozpęd po puszczeniu = prędkość przeciągania (px/ms) × ta liczba (px na klatkę)
      friction: 0.9, // mnożnik rozpędu w każdej klatce
      gap: null, // odstęp między kopiami w px; null = odstęp z CSS rzędu (gap)
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "imq-";
  const pick = (arr, i) => arr[Math.min(i, arr.length - 1)];
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("imq-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "imq-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.imq-row){cursor:grab}
:where(.imq-row.imq-drag){cursor:grabbing}
:where(.imq-track){display:flex;width:max-content;will-change:transform}
:where(.imq-row img,.imq-row svg){pointer-events:none;-webkit-user-drag:none}`;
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

  const rows = Array.from(el.children).map((rowEl, i) => {
    const cs = getComputedStyle(rowEl);
    const gap = o.gap != null ? o.gap : parseFloat(cs.columnGap) || 0;
    const copy = document.createElement("div");
    copy.className = P + "copy";
    copy.style.cssText = "display:flex;flex:none;margin:0;transition:none";
    copy.style.gap = cs.columnGap;
    copy.style.alignItems = cs.alignItems;
    copy.style.paddingRight = gap + "px";
    while (rowEl.firstChild) copy.appendChild(rowEl.firstChild);
    const track = document.createElement("imq-track");
    track.className = P + "track";
    track.style.transition = "none";
    track.appendChild(copy);
    rowEl.appendChild(track);
    rowEl.classList.add(P + "row");
    pin(rowEl, { overflow: "hidden", "touch-action": "pan-y", "user-select": "none", "-webkit-user-select": "none" });
    const r = { el: rowEl, track, copy, width: 1, base: 0, offset: 0, momentum: 0, dragging: false, lastX: 0, lastT: 0,
      speed: reduce ? 0 : pick(o.speeds, i), dir: pick(o.directions, i) };

    r.down = (e) => {
      r.dragging = true; r.lastX = e.clientX; r.lastT = performance.now(); r.momentum = 0;
      rowEl.classList.add(P + "drag");
      try { rowEl.setPointerCapture(e.pointerId); } catch (_) {}
      wake();
    };
    r.move = (e) => {
      if (!r.dragging) return;
      const now = performance.now(), dt = Math.max(1, now - r.lastT), dx = e.clientX - r.lastX;
      r.offset += dx;
      r.momentum = (dx / dt) * o.momentum;
      r.lastX = e.clientX; r.lastT = now;
    };
    r.up = () => { if (!r.dragging) return; r.dragging = false; rowEl.classList.remove(P + "drag"); if (performance.now() - r.lastT > 80) r.momentum = 0; };
    rowEl.addEventListener("pointerdown", r.down);
    rowEl.addEventListener("pointermove", r.move);
    rowEl.addEventListener("pointerup", r.up);
    rowEl.addEventListener("pointercancel", r.up);
    return r;
  });

  // kopie: tyle, żeby taśma zawsze zakrywała rząd mimo przesunięcia o jedną długość
  function layout() {
    rows.forEach((r) => {
      r.width = r.copy.getBoundingClientRect().width || 1;
      const need = Math.ceil(r.el.clientWidth / r.width) + 2;
      while (r.track.children.length < need) { const c = r.copy.cloneNode(true); c.setAttribute("aria-hidden", "true"); r.track.appendChild(c); }
      while (r.track.children.length > need) r.track.lastChild.remove();
    });
  }

  const start = performance.now();
  const intro = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 5);
  let raf = 0, last = 0, visible = true, dead = false;
  function frame(now) {
    raf = 0;
    const dt = last ? Math.min(50, now - last) : 16.7;
    last = now;
    const mult = Math.max(1, intro((now - start) / o.introDuration) * (1 - o.introMultiplier) + o.introMultiplier);
    rows.forEach((r) => {
      r.base += (r.dir * r.speed * mult * dt) / 1000;
      if (!r.dragging && r.momentum !== 0) {
        r.offset += r.momentum;
        r.momentum *= o.friction;
        if (Math.abs(r.momentum) < 0.1) r.momentum = 0;
      }
      const total = r.base + r.offset;
      const x = (((total % r.width) + r.width) % r.width) - r.width; // zawsze od −długość do 0
      r.track.style.transform = `translate3d(${x}px,0,0)`;
    });
    const busy = rows.some((r) => r.speed || r.dragging || r.momentum);
    if (visible && busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(() => { layout(); wake(); });
  ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); });
  io.observe(el);
  layout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  wake();

  return {
    // rzuć rząd z kodu: prędkość w px na klatkę (ujemna w lewo)
    fling(rowIndex, velocity) { const r = rows[rowIndex]; if (r) { r.momentum = velocity; wake(); } },
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      rows.forEach((r) => {
        r.el.removeEventListener("pointerdown", r.down); r.el.removeEventListener("pointermove", r.move);
        r.el.removeEventListener("pointerup", r.up); r.el.removeEventListener("pointercancel", r.up);
        r.track.remove();
        while (r.copy.firstChild) r.el.appendChild(r.copy.firstChild); // te same elementy wracają na miejsce, razem ze swoimi zdarzeniami
        r.el.classList.remove(P + "row", P + "drag");
      });
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { inertiaMarquee };
