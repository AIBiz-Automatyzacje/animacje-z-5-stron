/**
 * Napis z literami na huśtawce
 * Wielki napis, w którym każda litera ma trochę inną wysokość, a ruch kursora w poziomie przechyla je jak huśtawkę.
 *
 * Użycie:
 *   <h1 id="tytul" style="font:900 12vw/1 'Archivo', sans-serif; font-stretch:62%">DOBRY WPIS</h1>
 *   <script src="napis-hustawka.js"></script>
 *   <script>
 *     const napis = letterSwing(document.getElementById("tytul"), { stretch: 1.7, intro: true, toward: "cursor" });
 *     // na telefonie: letterSwing(el, { stretch: 2.4, toward: "cursor", settle: "touch", touchDrag: true, byX: true })
 *     // napis.playIntro() powtarza wjazd, napis.destroy() przywraca zwykły tekst
 *   </script>
 *
 * Mechanizm: komponent dzieli tekst elementu na litery (spany) i każdą rozciąga w pionie od górnej krawędzi
 * (scaleY, punkt zaczepienia u góry litery). Każda litera ma bazową wysokość od 0,68 do 0,99 (opcja scales).
 * Położenie kursora w poziomie (0 = lewa krawędź okna, 1 = prawa) jest wygładzane i przechyla litery:
 * z opcją toward: "cursor" wydłużają się litery po stronie kursora, a po przeciwnej skracają. Tak działa strona,
 * z której pochodzi ten ruch, więc w nowych wdrożeniach ustawiaj "cursor". Wartość domyślna "away" robi odwrotnie
 * (rosną litery po stronie przeciwnej do kursora) i zostaje tylko po to, żeby starsze wdrożenia wyglądały jak dotąd.
 * Palec i samoczynne kołysanie używają tego samego kierunku. Na środku okna litery stoją na wysokościach bazowych. Wynik każdej litery jest ograniczony do 0,1 do 1 wysokości bazowej napisu.
 *
 * Wymagania i ograniczenia:
 * - Element ma zawierać sam tekst. Wewnętrzne znaczniki (np. <em>, <br>) zostaną spłaszczone do tekstu;
 *   destroy() przywraca oryginalny HTML. Słowa nie łamią się w środku, łamanie wierszy działa między słowami.
 * - Wysokość wiersza liczy się z opcji stretch: każda litera dostaje dolny margines, żeby wydłużone litery
 *   nie wjeżdżały na tekst pod spodem. Punkt zaczepienia to górna krawędź wersalików (mierzona z kroju),
 *   więc góry liter tworzą równą linię, a dół napisu jest poszarpany jak w oryginale. Element ma mieć line-height od 0.8 do 1:
 *   większa wartość odsuwa litery od góry elementu. Kolor i krój bierze z CSS elementu. Najlepiej wygląda krój wąski
 *   i gruby (condensed, black) pisany wersalikami.
 * - Na urządzeniach bez myszy (telefon) litery domyślnie stoją na wysokościach bazowych. Ożywiają je trzy opcje:
 *   settle: "touch" (litery zaczynają równe, w pełnej wysokości, i raz, gdy cały napis wejdzie w okno, przechodzą
 *   do wysokości bazowych, wygładzanie 0,05), touchDrag: true (palec przesuwany w bok po napisie przechyla litery,
 *   po puszczeniu wracają; przewijanie strony w pionie działa dalej, bo element dostaje touch-action: pan-y)
 *   i idleSway: true (powolne, samoczynne kołysanie).
 * - Napis w kilku wierszach: z byX: true miejsce litery liczy się z jej położenia w poziomie, więc każdy wiersz
 *   kołysze się osobno. Bez tej opcji liczy się kolejność liter w całym tekście (tak jak w napisie jednowierszowym).
 * - Opcja intro: napis zjeżdża z góry i rozciąga się od zera (1,5 s). Element nadrzędny z overflow:hidden
 *   przytnie go w trakcie wjazdu, co zwykle jest pożądane.
 * - Opcja scrollIn: przy wjeździe elementu w okno napis rozciąga się z np. 0,6 do pełnej wysokości.
 * - Przy „ogranicz ruch” w systemie litery stoją na wysokościach bazowych, bez wjazdu i przechyłu.
 *
 * Zależności: brak. Jeden plik.
 */
function letterSwing(el, options) {
  const o = Object.assign(
    {
      scales: null, // bazowe wysokości liter 0..1 po kolei (powtarzane); null = stałe losowanie z 0,68..0,99
      stretch: 1, // mnożnik wysokości całego napisu (1 = wysokość kroju, 1,7 = wydłużone litery)
      toward: "away", // "cursor" = rosną litery po stronie kursora (zgodnie z oryginałem); "away" = po przeciwnej (dawne zachowanie)
      tilt: 0.2, // największa zmiana wysokości litery przy kursorze na krawędzi okna
      min: 0.1, // najniższa dopuszczalna wysokość litery
      smoothing: 0.05, // wygładzanie kursora na klatkę 16 ms (mniej = wolniej dociąga)
      lineHeight: 0.8, // wysokość pola litery w em; góry wersalików są wyrównane niezależnie od tej wartości
      idleSway: false, // true = samoczynne kołysanie, gdy kursor się nie rusza (telefon, pokaz)
      idleAfter: 2500, // po ilu ms bez ruchu kursora zaczyna się kołysanie
      swayPeriod: 5000, // czas jednego wahnięcia w ms
      intro: false, // true = wjazd z góry z rozciąganiem od zera przy starcie
      introDuration: 1500, // czas wjazdu w ms
      introEase: "cubic-bezier(.55,0,.1,1)", // krzywa wjazdu
      introDelay: 0, // opóźnienie wjazdu w ms
      introFrom: "translateY(-80%) scaleY(0)", // stan początkowy wjazdu
      scrollIn: 0, // 0 = wyłączone; np. 0.6 = napis rozciąga się z 0,6 do 1, gdy wjeżdża w okno
      scrollLerp: 0.175, // wygładzanie rozciągania przy przewijaniu
      settle: false, // true = litery raz przechodzą z pełnej wysokości do bazowej, gdy cały napis wejdzie w okno; "touch" = tylko bez myszy
      settleLerp: 0.05, // wygładzanie tego przejścia na klatkę 16 ms
      touchDrag: false, // true = palec przesuwany w bok po napisie przechyla litery; element albo selektor = większe pole dotyku
      byX: false, // true = miejsce litery z jej położenia w poziomie, a nie z kolejności (napis w kilku wierszach)
    },
    options || {}
  );

  if (!el) { console.warn("letterSwing: nie podano elementu."); return null; }
  const text = (el.textContent || "").replace(/\s+/g, " ").trim();
  if (!text) { console.warn("letterSwing: element nie ma tekstu, nie ma czego animować."); return null; }

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let sheet = document.getElementById("lsw-style");
  if (!sheet) {
    const st = sheet = document.createElement("style");
    st.id = "lsw-style";
    st.textContent = `:where(.lsw-in),:where(.lsw-sc){display:block;transform-origin:50% 0}
:where(.lsw-word){display:inline-block;white-space:nowrap}
:where(.lsw-ch){display:inline-block;transform-origin:50% var(--lsw-oy,0);line-height:var(--lsw-lh,.8);margin-bottom:var(--lsw-mb,0);will-change:transform}`;
    document.head.insertBefore(st, document.head.firstChild); // na początku <head>, przed stylami strony
  }
  sheet.dataset.uses = String((Number(sheet.dataset.uses) || 0) + 1); // styl znika z ostatnim destroy()

  // zwraca atrybut style w pierwotnym zapisie, jeśli nic poza nami go nie zmieniło (przeglądarka przepisuje go po swojemu)
  const putStyle = (e, was) => {
    if (was === null) { if (!e.getAttribute("style")) e.removeAttribute("style"); return; }
    const t = document.createElement("i"); t.setAttribute("style", was);
    if (t.style.cssText === e.style.cssText) e.setAttribute("style", was);
  };

  // ---------- podział na litery ----------
  const originalHTML = el.innerHTML;
  const hadStyle = el.getAttribute("style"), hadClass = el.getAttribute("class");
  const hadLabel = el.hasAttribute("aria-label");
  const inner = document.createElement("span");
  inner.className = "lsw-in";
  const sc = document.createElement("span");
  sc.className = "lsw-sc";
  inner.appendChild(sc);
  const chars = [];
  text.split(" ").forEach((word, wi) => {
    if (wi) sc.appendChild(document.createTextNode(" "));
    const w = document.createElement("span");
    w.className = "lsw-word";
    for (const c of Array.from(word)) {
      const s = document.createElement("span");
      s.className = "lsw-ch";
      s.textContent = c;
      s.style.transition = "none"; // reguła strony *{transition:all} opóźniałaby każdą klatkę
      w.appendChild(s);
      chars.push(s);
    }
    sc.appendChild(w);
  });
  sc.style.transition = "none";
  el.textContent = "";
  el.appendChild(inner);
  inner.setAttribute("aria-hidden", "true");
  if (!hadLabel) el.setAttribute("aria-label", text);
  el.classList.add("lsw-root");
  el.style.setProperty("--lsw-stretch", o.stretch);
  el.style.setProperty("--lsw-lh", o.lineHeight);

  // punkt zaczepienia = górna krawędź wersalików, żeby góry liter tworzyły równą linię
  // (mierzone na płótnie krojem elementu; po wczytaniu fontów liczone ponownie)
  const measure = () => {
    const cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize) || 16;
    let asc = 0.8 * fs, desc = 0.2 * fs, cap = 0.7 * fs;
    try {
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      const m = ctx.measureText("H");
      if (m.fontBoundingBoxAscent) { asc = m.fontBoundingBoxAscent; desc = m.fontBoundingBoxDescent; }
      if (m.actualBoundingBoxAscent) cap = m.actualBoundingBoxAscent;
    } catch (e) { /* zostają przybliżenia */ }
    const L = o.lineHeight * fs;
    const baseline = (L - (asc + desc)) / 2 + asc;
    const oy = baseline - cap;
    const extra = Math.max(0, oy + (baseline - oy) * o.stretch - L);
    el.style.setProperty("--lsw-oy", (oy / fs).toFixed(4) + "em");
    el.style.setProperty("--lsw-mb", (extra / fs).toFixed(4) + "em");
  };
  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (el.classList.contains("lsw-root")) measure(); });

  // bazowe wysokości: z opcji albo stałe pseudolosowe z zakresu oryginału
  const n = chars.length;
  const base = chars.map((_, i) => {
    if (Array.isArray(o.scales) && o.scales.length) return Math.max(o.min, Math.min(1, Number(o.scales[i % o.scales.length]) || 1));
    const r = Math.sin((i + 1) * 12.9898) * 43758.5453;
    return 0.68 + (r - Math.floor(r)) * 0.31;
  });
  // miejsce litery w napisie od ok. -1 do 1 (wzór z oryginału)
  const pos = chars.map((_, i) => (n > 1 ? ((i + 0.5) / n) * 2 - 1 + 1 / n : 0));
  // wariant byX: miejsce z położenia środka litery w szerokości elementu (offsetLeft nie zależy od transformacji)
  const place = () => {
    if (!o.byX) return;
    const mids = chars.map((c) => c.offsetLeft + c.offsetWidth / 2);
    const a = Math.min(...mids), b = Math.max(...mids);
    if (b - a > 1) mids.forEach((m, i) => { pos[i] = ((m - a) / (b - a)) * 2 - 1; });
  };
  place();

  // wejście liter: 0 = wszystkie w pełnej wysokości, 1 = wysokości bazowe
  const noMouse = !!(window.matchMedia && window.matchMedia("(hover: none)").matches);
  const settling = !reduce && (o.settle === true || (o.settle === "touch" && noMouse));
  let mix = settling ? 0 : 1, mixGo = false;

  const side = o.toward === "cursor" ? 1 : -1;
  const apply = (x) => {
    const l = x > 0.5 ? 1 : -1;
    const u = Math.abs(x - 0.5) * 2;
    for (let i = 0; i < n; i++) {
      const d = base[i];
      let p = d;
      if (u > 0) p = Math.max(o.min, Math.min(1, d + pos[i] * l * u * side * Math.min(1.5 - d, o.tilt)));
      if (mix < 1) p = 1 + (p - 1) * mix;
      chars[i].style.transform = `scaleY(${(p * o.stretch).toFixed(4)})`;
    }
  };

  // ---------- stan ----------
  let target = 0.5, cur = 0.5, lastMove = -1e9, inView = true, raf = 0, last = 0, manual = false;
  let scrollCur = 1, scrollTarget = 1;
  const t0 = performance.now();

  const readScroll = () => {
    if (!o.scrollIn) return;
    const h = window.innerHeight / 1.5;
    const top = el.getBoundingClientRect().top;
    const p = 1 - Math.max(0, Math.min(h, top)) / h;
    scrollTarget = o.scrollIn + (1 - o.scrollIn) * p;
  };

  const frame = (now) => {
    raf = 0;
    const dt = Math.min(64, last ? now - last : 16.67);
    last = now;
    let tgt = target;
    const swaying = o.idleSway && !manual && mix > 0.98 && now - lastMove > o.idleAfter;
    if (swaying) tgt = 0.5 + 0.45 * Math.sin(((now - t0) / o.swayPeriod) * Math.PI * 2);
    const k = 1 - Math.pow(1 - o.smoothing, dt / 16.67);
    cur += (tgt - cur) * k;
    if (Math.abs(tgt - cur) < 1e-4) cur = tgt;
    if (mixGo && mix < 1) { mix += (1 - mix) * (1 - Math.pow(1 - o.settleLerp, dt / 16.67)); if (mix > 0.9996) mix = 1; }
    apply(cur);
    let moving = cur !== tgt || swaying || (mixGo && mix < 1);
    if (o.scrollIn) {
      const ks = 1 - Math.pow(1 - o.scrollLerp, dt / 16.67);
      scrollCur += (scrollTarget - scrollCur) * ks;
      if (Math.abs(scrollTarget - scrollCur) < 1e-4) scrollCur = scrollTarget;
      sc.style.transform = `scaleY(${scrollCur.toFixed(4)})`;
      if (scrollCur !== scrollTarget) moving = true;
    }
    if (moving || o.idleSway) wake(); else last = 0;
  };
  function wake() {
    if (raf || !inView || document.hidden || reduce) return;
    raf = requestAnimationFrame(frame);
  }

  const onMove = (e) => {
    if (e.pointerType === "touch") return;
    target = Math.max(0, Math.min(1, e.clientX / (window.innerWidth || 1)));
    lastMove = performance.now();
    manual = false;
    wake();
  };
  const onScroll = () => { readScroll(); wake(); };

  // ---------- palec ----------
  const pad = o.touchDrag && !reduce ? (o.touchDrag === true ? el : typeof o.touchDrag === "string" ? document.querySelector(o.touchDrag) : o.touchDrag) : null;
  const padAction = pad ? pad.style.touchAction : "", padStyle = pad ? pad.getAttribute("style") : null;
  let finger = null;
  const onTouch = (e) => {
    if (e.pointerType !== "touch") return;
    if (e.type === "pointerdown") finger = e.pointerId;
    if (e.pointerId !== finger) return;
    target = Math.max(0, Math.min(1, e.clientX / (window.innerWidth || 1)));
    lastMove = performance.now(); manual = false;
    wake();
  };
  const onLift = (e) => {
    if (e.pointerId !== finger) return;
    finger = null; target = 0.5; lastMove = performance.now(); // palec puszczony: litery wracają do wysokości bazowych
    wake();
  };
  if (pad) {
    pad.style.touchAction = "pan-y"; // ruch w bok zostaje dla napisu, przewijanie w pionie dla strony
    pad.addEventListener("pointerdown", onTouch, { passive: true });
    window.addEventListener("pointermove", onTouch, { passive: true });
    window.addEventListener("pointerup", onLift);
    window.addEventListener("pointercancel", onLift);
  }

  // ---------- jednorazowe przejście liter do wysokości bazowych ----------
  let settleTimer = 0, seen = false;
  const settle = (delay) => { clearTimeout(settleTimer); settleTimer = setTimeout(() => { mixGo = true; last = 0; wake(); }, delay); };
  const ioFull = settling && "IntersectionObserver" in window
    ? new IntersectionObserver((en) => {
        const e = en[en.length - 1], full = e.intersectionRatio > 0.98 || (e.rootBounds && e.intersectionRect.height > e.rootBounds.height * 0.9);
        if (!full || seen) return;
        seen = true; ioFull.disconnect();
        settle(o.intro ? Math.max(16, o.introDelay) + o.introDuration * 0.8 : 0); // z wjazdem: dopiero gdy napis prawie stoi
      }, { threshold: [0, 0.25, 0.5, 0.75, 0.9, 1] })
    : null;
  if (ioFull) ioFull.observe(el); else if (settling) settle(0);
  const ro = o.byX && "ResizeObserver" in window ? new ResizeObserver(() => { place(); wake(); }) : null;
  if (ro) ro.observe(el);
  const onVis = () => { if (!document.hidden) wake(); };

  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((en) => { inView = en[0].isIntersecting; if (inView) { last = 0; wake(); } })
    : null;
  if (io) io.observe(el);

  apply(0.5);
  if (reduce) {
    // stan końcowy bez ruchu
  } else {
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    if (o.scrollIn) {
      readScroll();
      scrollCur = scrollTarget;
      sc.style.transform = `scaleY(${scrollCur})`;
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    }
    wake();
  }

  // ---------- wjazd ----------
  let introTimer = 0;
  const playIntro = (from) => {
    if (reduce) return;
    clearTimeout(introTimer);
    if (settling && seen) { mix = 0; mixGo = false; apply(cur); settle(Math.max(16, o.introDelay) + o.introDuration * 0.8); }
    inner.style.transition = "none";
    inner.style.transform = typeof from === "string" ? from : o.introFrom; // playIntro("scaleY(.4)") = jednorazowo inny początek
    void inner.offsetHeight; // wymusza zapis stanu początkowego przed przejściem
    introTimer = setTimeout(() => {
      inner.style.transition = `transform ${o.introDuration}ms ${o.introEase}`;
      inner.style.transform = "translateY(0) scaleY(1)";
    }, Math.max(16, o.introDelay));
  };
  if (o.intro) playIntro();

  return {
    playIntro,
    // ręczne ustawienie kursora 0..1 (np. z żyroskopu albo suwaka); ruch myszy znów przejmuje sterowanie
    setPointer(x) { target = Math.max(0, Math.min(1, Number(x) || 0)); lastMove = performance.now(); manual = true; wake(); },
    destroy() {
      cancelAnimationFrame(raf); raf = 0;
      clearTimeout(introTimer);
      clearTimeout(settleTimer);
      if (ioFull) ioFull.disconnect();
      if (ro) ro.disconnect();
      const uses = Number(sheet.dataset.uses) - 1;
      if (uses > 0) sheet.dataset.uses = String(uses); else sheet.remove();
      if (pad) {
        pad.removeEventListener("pointerdown", onTouch);
        window.removeEventListener("pointermove", onTouch);
        window.removeEventListener("pointerup", onLift);
        window.removeEventListener("pointercancel", onLift);
        pad.style.touchAction = padAction;
        if (pad !== el) putStyle(pad, padStyle);
      }
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("visibilitychange", onVis);
      if (io) io.disconnect();
      el.innerHTML = originalHTML;
      el.classList.remove("lsw-root");
      el.style.removeProperty("--lsw-stretch");
      el.style.removeProperty("--lsw-lh");
      el.style.removeProperty("--lsw-oy");
      el.style.removeProperty("--lsw-mb");
      if (!hadLabel) el.removeAttribute("aria-label");
      putStyle(el, hadStyle);
      if (hadClass === null && !el.getAttribute("class")) el.removeAttribute("class");
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { letterSwing };
