/**
 * Przycisk, który dokuje na końcu strony
 * Przypięty przycisk stoi w rogu okna przez całą stronę, a gdy podjedzie przygotowane dla niego miejsce, wsiada w nie i jedzie dalej z treścią.
 *
 * Użycie:
 *   <main>… cała treść strony …</main>
 *   <a id="zapis" href="/zapis" style="position:fixed;right:20px;bottom:20px;z-index:10">Zapisz się</a>
 *   <footer>
 *     <div id="miejsce" style="margin:80px 20px 40px auto"></div>
 *     <p>Regulamin, kontakt, faktury</p>
 *   </footer>
 *   <script src="przycisk-dokuje.js"></script>
 *   <script>dockButton(document.getElementById("zapis"), { slot: "#miejsce" });</script>
 *
 * Mechanizm: puste miejsce w treści dostaje rozmiar przycisku. Dopóki jest niżej niż przycisk, przycisk stoi w rogu, a treść
 * przejeżdża pod nim. Gdy górna krawędź miejsca zrówna się z górną krawędzią przycisku, przycisk zostaje w miejscu i przewija się
 * razem ze stroną, bez żadnego wygładzania. Przy przewijaniu w górę odłącza się w tym samym punkcie i wraca do rogu.
 *
 * Wymagania i ograniczenia:
 * - To jest cały czas jeden i ten sam przycisk (na oryginalnej stronie są dwa, które się podmieniają). Klawiatura i czytnik ekranu widzą go raz,
 *   fokus nie ginie w chwili dokowania, a puste miejsce ma aria-hidden. W HTML wstaw przycisk tam, gdzie ma wypaść w kolejności klawisza Tab,
 *   najlepiej zaraz przed stopką.
 * - Przycisk ma mieć position: fixed i ustawione krawędzie (right i bottom albo left, right i bottom). Na telefonie zwykle: left:16px; right:16px;
 *   bottom:16px. Rozmiar miejsca zmienia się razem z rozmiarem przycisku.
 * - Miejsce ma leżeć w poziomie tam, gdzie przycisk (ten sam margines). Gdy leży gdzie indziej, przycisk przesunie się w bok płynnie
 *   na ostatnich glide pikselach przewijania przed zadokowaniem.
 * - Żaden przodek przycisku nie może mieć transform, filter ani contain: position: fixed liczy się wtedy od niego, a nie od okna.
 * - Strona w przewijanej ramce: podaj ją w opcji scroller, a przycisk połóż obok niej (position: absolute w rogu wspólnego opakowania), nie w środku.
 * - Zadokowany przycisk ma atrybut data-docked, więc możesz mu dać inny wygląd: #zapis[data-docked]{…}. Własny transform i transition zostają.
 * - Przypięty przycisk zasłania kawałek treści. Ostatnim wierszom, które mają być czytelne, zostaw miejsce z boku.
 * - Przy „ogranicz ruch” w systemie (prefers-reduced-motion) znika tylko wjazd na starcie (opcja enter). Dokowanie zostaje, bo to zwykłe przewijanie.
 *
 * Zależności: brak. Jeden plik.
 */
function dockButton(button, options) {
  const o = Object.assign(
    {
      slot: null, // miejsce dokowania: selektor albo element (wymagane)
      scroller: null, // przewijana ramka; null = okno przeglądarki
      glide: 140, // na ilu px przewijania przed dokowaniem wyrównać położenie w poziomie, gdy miejsce leży gdzie indziej
      enter: false, // true = na starcie przycisk wjeżdża spod dolnej krawędzi
      enterFrom: "500%", // skąd wjeżdża, w wysokościach przycisku
      enterDuration: 1500, // czas wjazdu w ms
      enterEase: "cubic-bezier(.55, 0, .1, 1)", // krzywa wjazdu
      enterDelay: 0, // opóźnienie wjazdu w ms
      onChange: null, // funkcja (docked) wywoływana przy zadokowaniu i odłączeniu
    },
    options || {}
  );

  const slot = typeof o.slot === "string" ? document.querySelector(o.slot) : o.slot;
  if (!button) { console.warn("dockButton: nie podano przycisku."); return null; }
  if (!slot) { console.warn("dockButton: nie ma miejsca dokowania. Podaj je w opcji slot, np. { slot: \"#miejsce\" }."); return null; }
  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const sc = o.scroller, source = sc || window;
  if (!/fixed|absolute/.test(getComputedStyle(button).position)) console.warn("dockButton: przycisk powinien mieć position: fixed (w przewijanej ramce: absolute obok niej).");

  // stan sprzed startu, żeby destroy() oddało HTML bez śladu
  const was = [button, slot].map((e) => e.getAttribute("style")), slotAria = slot.getAttribute("aria-hidden");
  const putStyle = (e, before) => {
    if (before === null) { if (!e.getAttribute("style")) e.removeAttribute("style"); return; }
    const t = document.createElement("i"); t.setAttribute("style", before);
    if (t.style.cssText === e.style.cssText) e.setAttribute("style", before);
  };
  const PIN = ["position", "top", "left", "right", "bottom", "width", "boxSizing", "margin"], own = {};
  PIN.forEach((k) => { own[k] = button.style[k]; });
  const ownSlot = { width: slot.style.width, height: slot.style.height, boxSizing: slot.style.boxSizing, transition: slot.style.transition };
  if (!slot.childElementCount) slot.setAttribute("aria-hidden", "true");
  Object.assign(slot.style, { boxSizing: "border-box", transition: "none" });

  // Przesunięcie idzie przez zatrzymaną animację właściwości translate: nie rusza własnego transform przycisku (np. skali po najechaniu),
  // a reguła strony *{transition:all .3s} nie może go opóźnić.
  let shift = null, sx = 0, sy = 0;
  const move = (x, y) => {
    if (Math.abs(x - sx) < 0.05 && Math.abs(y - sy) < 0.05) return;
    sx = x; sy = y;
    if (!x && !y) { if (shift) shift.cancel(); shift = null; return; }
    const k = [{ translate: `${x}px ${y}px` }, { translate: `${x}px ${y}px` }];
    if (shift) shift.effect.setKeyframes(k);
    else { shift = button.animate(k, { duration: 1, fill: "both" }); shift.pause(); }
  };

  let rest = null; // położenie przycisku w rogu
  let docked = false, anchored = false, raf = 0;

  // przypnij do treści: position: absolute przewija się razem ze stroną, więc przycisk nie drży klatkę za nią
  const anchor = (on) => {
    if (on === anchored || sc) return;
    anchored = on;
    const fade = button.style.transition;
    button.style.transition = "none"; // na czas zmiany: reguła *{transition:all} rozciągnęłaby ją na 0,3 s
    if (on) Object.assign(button.style, { position: "absolute", top: "0px", left: "0px", right: "auto", bottom: "auto", margin: "0", boxSizing: "border-box", width: rest.width + "px" });
    else PIN.forEach((k) => { button.style[k] = own[k]; });
    void button.offsetWidth;
    button.style.transition = fade;
  };

  // prostokąt bez naszego przesunięcia (i bez wjazdu z opcji enter)
  const bare = () => { const r = button.getBoundingClientRect(); return { left: r.left - sx, top: r.top - sy, width: r.width, height: r.height }; };

  const measure = () => {
    if (entering) return;
    anchor(false); move(0, 0);
    rest = bare();
    slot.style.width = button.offsetWidth + "px"; slot.style.height = button.offsetHeight + "px";
  };

  function place() {
    if (!rest) return;
    const s = slot.getBoundingClientRect(), gap = s.top - rest.top, on = gap <= 0;
    if (on) {
      anchor(true);
      const b = bare(); // w stronie: stały punkt dokumentu, w ramce: róg opakowania
      move(s.left - b.left, s.top - b.top);
    } else {
      anchor(false);
      const dx = s.left - rest.left;
      move(Math.abs(dx) < 0.5 || !o.glide ? 0 : dx * Math.max(0, 1 - gap / o.glide), 0);
    }
    if (on !== docked) {
      docked = on;
      button.toggleAttribute("data-docked", on);
      if (typeof o.onChange === "function") o.onChange(on);
    }
  }

  const frame = () => { raf = 0; if (!entering) place(); };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const layout = () => { measure(); place(); };

  // ---------- wjazd na starcie ----------
  let entering = false, timer = 0, ride = null;
  function enter() {
    if (reduce || !button.animate) return;
    layout();
    if (docked) return; // przycisk siedzi już w miejscu, np. po odświeżeniu na końcu strony
    if (ride) ride.cancel();
    clearTimeout(timer);
    entering = true;
    ride = button.animate([{ translate: `0px ${o.enterFrom}` }, { translate: "0px 0px" }], { duration: o.enterDuration, delay: o.enterDelay, easing: o.enterEase, fill: "backwards" });
    timer = setTimeout(() => { entering = false; if (ride) ride.cancel(); ride = null; layout(); }, o.enterDelay + o.enterDuration + 40);
  }

  source.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", layout);
  // rozmiar przycisku (kroje, inny napis) i wysokość treści nad miejscem też zmieniają punkt dokowania
  const ro = "ResizeObserver" in window ? new ResizeObserver(() => { if (!entering) { if (rest && !docked && Math.abs(button.offsetWidth - rest.width) + Math.abs(button.offsetHeight - rest.height) > 0.5) measure(); wake(); } }) : null;
  if (ro) { ro.observe(button); ro.observe(sc ? sc.firstElementChild || sc : document.body); }
  layout();
  if (o.enter) enter();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead && !entering) layout(); });

  let dead = false;
  return {
    refresh: () => { if (!entering) place(); }, // wołaj, gdy sam ustawiasz przewinięcie i chcesz ruchu w tej samej klatce
    relayout: layout, // wołaj po zmianie stylów przycisku albo jego krawędzi
    enter, // wjazd spod krawędzi jeszcze raz
    get docked() { return docked; },
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf); clearTimeout(timer);
      source.removeEventListener("scroll", wake);
      window.removeEventListener("resize", layout);
      if (ro) ro.disconnect();
      if (ride) ride.cancel();
      if (shift) shift.cancel();
      anchor(false);
      Object.assign(slot.style, ownSlot);
      button.removeAttribute("data-docked");
      if (slotAria === null) slot.removeAttribute("aria-hidden"); else slot.setAttribute("aria-hidden", slotAria);
      putStyle(button, was[0]); putStyle(slot, was[1]);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { dockButton };
