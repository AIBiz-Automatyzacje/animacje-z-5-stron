/**
 * Pasek z tytułem utworu
 * Mini odtwarzacz z przyciskami „<<” i „>>”, w którym tytuł przesuwa się w poziomie bez końca i bez szwu, a po kliknięciu strzałki gaśnie i wraca jako następny.
 *
 * Użycie:
 *   <div id="player"></div>
 *   <script src="pasek-utworu.js"></script>
 *   <script>
 *     trackTicker(document.getElementById("player"), { tracks: ["Nocna zmiana", "Szum miasta"] });
 *   </script>
 *
 * Przewijanie to animacja CSS (dwie kopie tytułu jadą w lewo o swoją szerokość), więc nie obciąża procesora.
 * Krój i kolor tekstu bierze z elementu. Komponent nie odtwarza dźwięku: podłącz go w onChange.
 *
 * Zależności: brak. Jeden plik.
 */
function trackTicker(el, options) {
  const o = Object.assign(
    {
      tracks: ["Utwór 1", "Utwór 2"], // tytuły po kolei
      start: 0, // od którego tytułu zacząć
      duration: 9000, // czas jednego przejazdu tytułu w ms (w oryginale 9 s, liniowo)
      gap: "3em", // odstęp między kopiami tytułu
      tickerOpacity: 0.5, // krycie tytułu (w oryginale 0,5)
      buttonOpacity: 0.3, // krycie przycisków w spoczynku (po najechaniu 1)
      border: "rgba(255,255,255,.1)", // ramka panelu
      buttonBorder: "rgba(255,255,255,.6)", // ramka przycisków
      buttonFill: "rgba(255,255,255,.1)", // tło przycisków
      blend: true, // mieszanie barw jak w oryginale (rozjaśnia na ciemnym tle); na jasnym tle ustaw false
      prevLabel: "<<", // napis lewego przycisku
      nextLabel: ">>", // napis prawego przycisku
      onChange: null, // funkcja(numer, tytuł) po zmianie utworu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "attick";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById(`${P}-style`);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = `${P}-style`;
    sheet.dataset.uses = "0";
    sheet.textContent = `
@keyframes ${P}-run{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(-100%,0,0)}}
:where(.${P}){display:flex;align-items:center;justify-content:space-between;gap:.6em;padding:.45em .3em;border:1px solid var(--${P}-border);border-radius:7px;box-sizing:border-box}
:where(.${P}--blend){mix-blend-mode:plus-lighter}
:where(.${P}__btn){--${P}-now:var(--${P}-bop)}
:where(.${P}--blend .${P}__btn){mix-blend-mode:color-dodge}
:where(.${P}__btn:hover,.${P}__btn:focus-visible){--${P}-now:1}
:where(.${P}__view){display:block;flex:1;min-width:0;overflow:hidden;white-space:nowrap;-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
:where(.${P}__track){display:flex;width:max-content;--${P}-now:var(--${P}-top);--${P}-tr:opacity 1000ms cubic-bezier(.39,.575,.565,1) 200ms}
:where(.${P}__track.${P}--out){--${P}-now:0;--${P}-tr:opacity 400ms cubic-bezier(.39,.575,.565,1)}
:where(.${P}__copy){flex:none;animation:${P}-run var(--${P}-dur) linear infinite}
:where(.${P}--paused .${P}__copy){animation-play-state:paused}
:where(.${P}--still .${P}__copy){animation:none}
:where(.${P}--still .${P}__copy+.${P}__copy){display:none}
:where(.${P}--still .${P}__view){text-overflow:ellipsis}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);

  const elStyle = el.getAttribute("style");
  const vars = { border: o.border, bborder: o.buttonBorder, bfill: o.buttonFill, bop: o.buttonOpacity, top: o.tickerOpacity, gap: o.gap, dur: o.duration + "ms" };
  for (const k in vars) el.style.setProperty(`--${P}-${k}`, vars[k]);
  el.classList.add(P);
  if (o.blend) el.classList.add(`${P}--blend`);
  if (reduce) el.classList.add(`${P}--still`);

  // wygląd przycisków idzie wprost na element, bo reguła button{…} strony wygrałaby z arkuszem o zerowej wadze
  const BTN = `flex:none;display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:2.6em;height:2.3em;min-width:0;min-height:0;margin:0;padding:0;cursor:pointer;color:inherit;font:inherit;font-weight:700;text-transform:none;letter-spacing:normal;background:var(--${P}-bfill);border:1px solid var(--${P}-bborder);border-radius:5px;box-shadow:none;outline:none;opacity:var(--${P}-now);transition:opacity .4s ease-out`;
  const mkBtn = (label, aria) => { const b = document.createElement("button"); b.type = "button"; b.className = `${P}__btn`; b.textContent = label; b.setAttribute("aria-label", aria); b.style.cssText = BTN; return b; };
  const prev = mkBtn(o.prevLabel, "Poprzedni utwór");
  const next = mkBtn(o.nextLabel, "Następny utwór");
  const view = document.createElement("attick-view"); view.className = `${P}__view`;
  const track = document.createElement("attick-track"); track.className = `${P}__track`;
  track.style.cssText = `opacity:var(--${P}-now);transition:var(--${P}-tr)`;
  const live = document.createElement("attick-live"); live.setAttribute("aria-live", "polite");
  Object.assign(live.style, { position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" });
  view.appendChild(track);
  const saved = [...el.childNodes];
  saved.forEach((n) => n.remove());
  el.append(prev, view, next, live);

  let index = ((o.start % o.tracks.length) + o.tracks.length) % o.tracks.length, timer = 0, dead = false;
  // dwie identyczne kopie obok siebie: każda jedzie o swoją szerokość, więc pętla nie ma szwu
  function fill(title) {
    track.textContent = "";
    for (let i = 0; i < 2; i++) { const s = document.createElement("attick-copy"); s.className = `${P}__copy`; s.style.cssText = `transition:none;margin:0;padding:0 var(--${P}-gap) 0 0`; s.textContent = title; if (i) s.setAttribute("aria-hidden", "true"); track.appendChild(s); }
    live.textContent = title;
  }
  fill(o.tracks[index]);

  function go(step) {
    index = (index + step + o.tracks.length) % o.tracks.length;
    clearTimeout(timer);
    if (reduce) { fill(o.tracks[index]); }
    else {
      track.classList.add(`${P}--out`);
      timer = setTimeout(() => { fill(o.tracks[index]); track.classList.remove(`${P}--out`); }, 400);
    }
    if (o.onChange) o.onChange(index, o.tracks[index]);
  }
  const onPrev = () => go(-1), onNext = () => go(1);
  prev.addEventListener("click", onPrev);
  next.addEventListener("click", onNext);

  // poza ekranem animacja stoi
  const io = new IntersectionObserver((en) => el.classList.toggle(`${P}--paused`, !en[0].isIntersecting));
  io.observe(el);

  return {
    next: onNext,
    prev: onPrev,
    get index() { return index; },
    destroy() {
      if (dead) return;
      dead = true;
      clearTimeout(timer); io.disconnect();
      prev.remove(); next.remove(); view.remove(); live.remove();
      saved.forEach((n) => el.appendChild(n));
      el.classList.remove(P, `${P}--blend`, `${P}--still`, `${P}--paused`);
      if (!el.getAttribute("class")) el.removeAttribute("class");
      if (el.getAttribute("style") !== elStyle) { if (elStyle === null) el.removeAttribute("style"); else el.setAttribute("style", elStyle); } // odczyt przed usunięciem: bez niego Chrome zostawia puste style=""
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { trackTicker };
