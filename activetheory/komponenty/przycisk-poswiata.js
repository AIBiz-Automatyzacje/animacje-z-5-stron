/**
 * Przyciski z poświatą
 * Zaokrąglone przyciski, które po najechaniu dostają jasną poświatę wokół ramki i pogrubiony napis; kliknięcie gasi panel i z opóźnieniem wysuwa kolejny element.
 *
 * Użycie:
 *   <div id="zgoda"><p>Używamy plików cookie.</p>
 *     <button data-primary>Akceptuję</button> <button>Odrzucam</button></div>
 *   <div id="player" hidden>…</div>
 *   <script src="przycisk-poswiata.js"></script>
 *   <script>glowButtons(document.getElementById("zgoda"), { reveal: document.getElementById("player") });</script>
 *
 * Wszystko to zwykły CSS (przejścia koloru tła i cienia), więc działa bez płótna i bez WebGL.
 * Ramkę, tło i poświatę bierze z opcji, a kolor napisu z panelu (wygrywają z regułą button{…} strony). Krój, odstępy
 * i zaokrąglenie przycisku możesz ustawić w swoim CSS.
 *
 * Zależności: brak. Jeden plik.
 */
function glowButtons(panel, options) {
  const o = Object.assign(
    {
      selector: "button", // które elementy w panelu są przyciskami
      border: "rgba(255,255,255,.5)", // ramka 2 px (w oryginale biel z kryciem 0,5)
      borderHover: "rgba(255,255,255,.95)", // ramka po najechaniu
      glow: "rgba(255,255,255,.45)", // kolor poświaty wokół ramki
      glowSize: 12, // rozmycie poświaty w px
      fill: "transparent", // tło zwykłego przycisku
      fillHover: "rgba(255,255,255,.08)", // tło zwykłego przycisku po najechaniu
      primaryFill: "rgba(150,150,230,.45)", // tło przycisku z atrybutem data-primary
      primaryFillHover: "rgba(170,170,245,.6)", // to samo po najechaniu
      duration: 200, // czas przejścia tła i cienia w ms (ease-out)
      fadeOut: 400, // czas gaszenia panelu po kliknięciu w ms
      enter: true, // panel wjeżdża przy starcie
      reveal: null, // element, który wysuwa się po kliknięciu (np. odtwarzacz)
      revealDuration: 2000, // czas wjazdu tego elementu w ms
      revealDelay: 1500, // opóźnienie wjazdu w ms
      revealFrom: "translate3d(0,-24px,0)", // skąd wjeżdża
      revealOpacity: 1, // krycie po wjeździe (w oryginale 0,8)
      ease: "cubic-bezier(.215,.61,.355,1)", // krzywa wjazdów (szybki start, długie hamowanie)
      onChoice: null, // funkcja(przycisk) wołana po kliknięciu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "atglow";
  const ms = (v) => (reduce ? 0 : v) + "ms";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById(`${P}-style`);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = `${P}-style`;
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.${P}__btn){cursor:pointer;font:inherit;text-transform:inherit;letter-spacing:inherit;padding:.45em 1.35em;border-radius:500px;--${P}-now-b:var(--${P}-border);--${P}-now-f:var(--${P}-fill);--${P}-now-s:0 0 0 0 transparent;--${P}-now-t:none}
:where(.${P}__btn[data-primary]){--${P}-now-f:var(--${P}-pfill)}
:where(.${P}__btn:hover,.${P}__btn:focus-visible,.${P}__btn.${P}--hot){--${P}-now-b:var(--${P}-border-h);--${P}-now-f:var(--${P}-fill-h);--${P}-now-s:0 0 var(--${P}-gs) 0 var(--${P}-glow),inset 0 0 calc(var(--${P}-gs) * .5) 0 var(--${P}-glow);--${P}-now-t:.35px 0 0 currentColor,-.35px 0 0 currentColor}
:where(.${P}__btn[data-primary]:hover,.${P}__btn[data-primary]:focus-visible,.${P}__btn[data-primary].${P}--hot){--${P}-now-f:var(--${P}-pfill-h)}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);
  // to, bez czego efekt nie działa, idzie wprost na element: reguły strony (button{…}, *{transition:…}) tego nie ruszą
  const before = new Map();
  const pin = (node, css) => { if (!before.has(node)) before.set(node, node.getAttribute("style")); for (const k in css) node.style.setProperty(k, css[k]); };
  const unpin = () => before.forEach((v, node) => { if (node.getAttribute("style") !== v) { if (v === null) node.removeAttribute("style"); else node.setAttribute("style", v); } });

  const panelStyle = panel.getAttribute("style");
  const vars = { border: o.border, "border-h": o.borderHover, glow: o.glow, gs: o.glowSize + "px", fill: o.fill, "fill-h": o.fillHover, pfill: o.primaryFill, "pfill-h": o.primaryFillHover, d: ms(o.duration) };
  for (const k in vars) panel.style.setProperty(`--${P}-${k}`, vars[k]);
  const buttons = [...panel.querySelectorAll(o.selector)];
  buttons.forEach((b) => {
    b.classList.add(`${P}__btn`);
    pin(b, { color: "inherit", border: `2px solid var(--${P}-now-b)`, "background-color": `var(--${P}-now-f)`, "box-shadow": `var(--${P}-now-s)`, "text-shadow": `var(--${P}-now-t)`, outline: "none",
      transition: ["background-color", "box-shadow", "border-color", "text-shadow"].map((k) => `${k} var(--${P}-d) ease-out`).join(",") });
  });

  // wjazd elementu: krycie i przesunięcie z krzywą wyhamowania
  function slideIn(el, duration, delay, opacity) {
    el.hidden = false;
    el.style.transition = "none";
    el.style.opacity = "0";
    el.style.transform = o.revealFrom;
    el.style.pointerEvents = "none";
    void el.offsetWidth; // wymuś przeliczenie, żeby przejście ruszyło od stanu startowego
    el.style.transition = `opacity ${ms(duration)} ${o.ease} ${ms(delay)},transform ${ms(duration)} ${o.ease} ${ms(delay)}`;
    el.style.opacity = String(opacity);
    el.style.transform = "translate3d(0,0,0)";
    el.style.pointerEvents = "";
  }

  let timer = 0, dead = false;
  const onClick = (e) => {
    const b = e.target.closest(`.${P}__btn`);
    if (!b || !panel.contains(b)) return;
    panel.style.transition = `opacity ${ms(o.fadeOut)} ease-out`;
    panel.style.opacity = "0";
    panel.style.pointerEvents = "none";
    clearTimeout(timer);
    timer = setTimeout(() => { panel.hidden = true; }, reduce ? 0 : o.fadeOut);
    if (o.reveal) slideIn(o.reveal, o.revealDuration, o.revealDelay, o.revealOpacity);
    if (o.onChoice) o.onChoice(b);
  };
  panel.addEventListener("click", onClick);

  const api = {
    // pokaż panel ponownie (z wjazdem) i schowaj element odsłaniany kliknięciem
    show() {
      clearTimeout(timer);
      panel.style.pointerEvents = "";
      if (o.reveal) { o.reveal.style.transition = `opacity ${ms(o.fadeOut)} ease-out`; o.reveal.style.opacity = "0"; o.reveal.style.pointerEvents = "none"; }
      slideIn(panel, o.revealDuration * 0.5, 0, 1);
    },
    // odsłoń dowolny element tym samym wjazdem (czas, opóźnienie, krycie)
    reveal(el, duration = o.revealDuration, delay = o.revealDelay, opacity = o.revealOpacity) { slideIn(el, duration, delay, opacity); },
    destroy() {
      if (dead) return;
      dead = true;
      clearTimeout(timer);
      panel.removeEventListener("click", onClick);
      buttons.forEach((b) => { b.classList.remove(`${P}__btn`, `${P}--hot`); if (!b.getAttribute("class")) b.removeAttribute("class"); });
      unpin();
      ["transition", "opacity", "transform", "pointerEvents"].forEach((k) => (panel.style[k] = ""));
      if (panel.getAttribute("style") !== panelStyle) { if (panelStyle === null) panel.removeAttribute("style"); else panel.setAttribute("style", panelStyle); } // odczyt przed usunięciem: bez niego Chrome zostawia puste style=""
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
  if (o.enter) slideIn(panel, o.revealDuration * 0.5, 150, 1);
  return api;
}

if (typeof module !== "undefined" && module.exports) module.exports = { glowButtons };
