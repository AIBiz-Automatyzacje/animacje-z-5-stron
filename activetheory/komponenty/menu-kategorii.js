/**
 * Menu kategorii
 * Lista kategorii ze strzałkami: najechana pozycja szybko rozjaśnia się i długo wyhamowuje, wybrana odsuwa się w bok z poświatą napisu, a pole pytania rozjaśnia ramkę.
 *
 * Użycie:
 *   <nav id="kategorie"><a href="#strony">Strony</a><a href="#gry">Gry</a></nav>
 *   <input id="pytanie" placeholder="Zapytaj o cokolwiek…">
 *   <script src="menu-kategorii.js"></script>
 *   <script>categoryMenu(document.getElementById("kategorie"), { field: document.getElementById("pytanie") });</script>
 *
 * Linki zostają zwykłymi linkami (klawiatura i czytniki ekranu działają). Wszystko to przejścia CSS,
 * bez płótna. Krój i wielkość bierze z Twojego CSS, kolory z opcji.
 *
 * Zależności: brak. Jeden plik.
 */
function categoryMenu(list, options) {
  const o = Object.assign(
    {
      selector: "a,button", // które elementy listy są pozycjami
      arrow: "->", // znak przed każdą pozycją (pusty napis wyłącza)
      color: "#b3a3ff", // kolor pozycji w spoczynku (w oryginale liliowy)
      hoverColor: "#ffffff", // kolor najechanej i wybranej pozycji
      glow: "rgba(255,255,255,.55)", // poświata napisu wybranej pozycji
      shift: 10, // o ile px wybrana pozycja odsuwa się w bok
      duration: 400, // czas przejść koloru i przesunięcia w ms
      ease: "cubic-bezier(.17,.4,.02,.99)", // krzywa: szybki start, bardzo długie hamowanie
      field: null, // pole tekstowe pod listą, któremu rozjaśnia się ramka
      fieldBorder: "rgba(255,255,255,.3)", // ramka pola w spoczynku (2 px)
      fieldBorderHover: "rgba(255,255,255,.75)", // ramka pola po najechaniu i przy pisaniu
      fieldDuration: 800, // czas przejścia ramki pola w ms
      active: -1, // która pozycja jest wybrana na starcie (-1 = żadna)
      onSelect: null, // funkcja(pozycja, numer) wołana po wybraniu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "atcat";
  const ms = (v) => (reduce ? 0 : v) + "ms";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById(`${P}-style`);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = `${P}-style`;
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.${P}){display:flex;flex-direction:column;align-items:flex-start;gap:.75em}
:where(.${P}__item){text-decoration:none;background:none;border:0;padding:0;font:inherit;text-transform:inherit;letter-spacing:inherit;cursor:pointer;width:fit-content;--${P}-now:var(--${P}-c);--${P}-now-x:0px;--${P}-now-g:0 0 0 transparent}
:where(.${P}__item:hover,.${P}__item:focus-visible,.${P}__item.${P}--hot){outline:none;--${P}-now:var(--${P}-h)}
:where(.${P}__item.${P}--on){--${P}-now:var(--${P}-h);--${P}-now-x:var(--${P}-s);--${P}-now-g:0 0 .55em var(--${P}-g)}
:where(.${P}__arrow){display:inline-block;letter-spacing:-.08em}
:where(.${P}__field){border-radius:50px;outline:none;--${P}-now-fb:var(--${P}-fb)}
:where(.${P}__field:hover,.${P}__field:focus,.${P}__field.${P}--hot){--${P}-now-fb:var(--${P}-fbh)}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);
  // to, bez czego efekt nie działa, idzie wprost na element: reguły strony (button{…}, *{transition:…}) tego nie ruszą
  const before = new Map();
  const pin = (node, css) => { if (!before.has(node)) before.set(node, node.getAttribute("style")); for (const k in css) node.style.setProperty(k, css[k]); };
  const unpin = () => before.forEach((v, node) => { if (node.getAttribute("style") !== v) { if (v === null) node.removeAttribute("style"); else node.setAttribute("style", v); } });

  const vars = { c: o.color, h: o.hoverColor, g: o.glow, s: o.shift + "px", d: ms(o.duration), e: o.ease, fb: o.fieldBorder, fbh: o.fieldBorderHover, fd: ms(o.fieldDuration) };
  const setVars = (node) => { for (const k in vars) node.style.setProperty(`--${P}-${k}`, vars[k]); };
  const listStyle = list.getAttribute("style"), fieldStyle = o.field ? o.field.getAttribute("style") : null;
  list.classList.add(P); setVars(list);
  const items = [...list.querySelectorAll(o.selector)];
  const arrows = [];
  items.forEach((it) => {
    it.classList.add(`${P}__item`);
    pin(it, { color: `var(--${P}-now)`, transform: `translateX(var(--${P}-now-x))`, "text-shadow": `var(--${P}-now-g)`, transition: ["color", "transform", "text-shadow"].map((k) => `${k} var(--${P}-d) var(--${P}-e)`).join(",") });
    if (o.arrow) { const s = document.createElement("atcat-arrow"); s.className = `${P}__arrow`; s.style.margin = "0 .6em 0 0"; s.textContent = o.arrow; s.setAttribute("aria-hidden", "true"); it.prepend(s); arrows.push(s); }
  });
  if (o.field) {
    o.field.classList.add(`${P}__field`); setVars(o.field);
    pin(o.field, { border: `2px solid var(--${P}-now-fb)`, transition: `border-color var(--${P}-fd) var(--${P}-e),color var(--${P}-fd) var(--${P}-e)` });
  }

  let active = -1, dead = false;
  function select(i, silent) {
    active = i;
    items.forEach((it, k) => { it.classList.toggle(`${P}--on`, k === i); if (k === i) it.setAttribute("aria-current", "true"); else it.removeAttribute("aria-current"); });
    if (!silent && o.onSelect && i >= 0) o.onSelect(items[i], i);
  }
  const onClick = (e) => {
    const it = e.target.closest(`.${P}__item`);
    if (!it || !list.contains(it)) return;
    select(items.indexOf(it));
  };
  list.addEventListener("click", onClick);
  if (o.active >= 0) select(o.active, true);

  return {
    select, // wybierz pozycję o numerze (-1 czyści wybór)
    // pokaż najazd na pozycji z kodu (np. w pokazie); null zdejmuje
    highlight(i) { items.forEach((it, k) => it.classList.toggle(`${P}--hot`, k === i)); },
    // pokaż najazd na polu z kodu
    highlightField(on) { if (o.field) o.field.classList.toggle(`${P}--hot`, !!on); },
    get active() { return active; },
    destroy() {
      if (dead) return;
      dead = true;
      list.removeEventListener("click", onClick);
      arrows.forEach((a) => a.remove());
      unpin();
      items.forEach((it) => { it.classList.remove(`${P}__item`, `${P}--on`, `${P}--hot`); it.removeAttribute("aria-current"); });
      list.classList.remove(P);
      if (o.field) o.field.classList.remove(`${P}__field`, `${P}--hot`);
      [list, ...items, o.field].forEach((n) => { if (n && !n.getAttribute("class")) n.removeAttribute("class"); });
      const back = (n, v) => { if (n.getAttribute("style") === v) return; if (v === null) n.removeAttribute("style"); else n.setAttribute("style", v); }; // odczyt przed usunięciem: bez niego Chrome zostawia puste style=""
      back(list, listStyle); if (o.field) back(o.field, fieldStyle);
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { categoryMenu };
