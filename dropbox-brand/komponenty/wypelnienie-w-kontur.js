/**
 * Ikona z wypełnienia w kontur
 * Po najechaniu kafel ciemnieje, a jego znak traci kolor i zostaje sam biały kontur.
 * Napis (np. „Aa”) dodatkowo pochyla się jak kursywa i lekko przesuwa w prawo.
 *
 * Użycie:
 *   <a class="kafel" href="#" style="position:relative;display:block;width:260px;height:380px">Ikony</a>
 *   <script src="wypelnienie-w-kontur.js"></script>
 *   <script>
 *     fillToOutline(document.querySelector(".kafel"), { mark: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40"/></svg>' });
 *     // albo napis: fillToOutline(kafel, { text: "Aa" });
 *   </script>
 *
 * Znak: dowolny SVG (kształty dostają wypełnienie i kontur) albo tekst w kroju strony.
 * Wygląd kafla w spoczynku (tło, kolor, krój) ustawiasz w swoim CSS. Kolory po najechaniu bierze z opcji, a przejście
 * (transition) kafla ustawia komponent.
 * Zależności: brak. Jeden plik.
 */
function fillToOutline(tile, options) {
  const o = Object.assign(
    {
      mark: null, // SVG jako tekst albo element; null = element [data-mark] w kaflu
      text: null, // zamiast SVG: napis, np. "Aa"
      color: "#141414", // kolor wypełnienia w spoczynku
      hoverBg: "#141414", // tło kafla po najechaniu
      hoverFg: "#FFFFFF", // kolor tekstu i konturu po najechaniu
      strokeWidth: 2, // grubość konturu, px
      size: "46%", // szerokość znaku (SVG) względem kafla
      font: "inherit", // krój napisu
      fontSize: "min(12vw, 20vh)", // wielkość napisu
      slant: -9, // pochylenie napisu po najechaniu, stopnie (0 = bez)
      nudge: "2%", // przesunięcie napisu w prawo po najechaniu
      pad: "9%", // odstęp znaku od prawego dolnego rogu
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = ".35s cubic-bezier(.4,0,.2,1)";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dfo-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dfo-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dfo-tile){position:relative}
:where(.dfo-mark){display:block;position:absolute;right:var(--dfo-pad);bottom:var(--dfo-pad);pointer-events:none;line-height:0;--dfo-f:var(--dfo-c);--dfo-s:transparent}
:where(.dfo-text){display:block;position:absolute;right:var(--dfo-pad);bottom:calc(var(--dfo-pad) - .12em);pointer-events:none;line-height:1;color:var(--dfo-c);-webkit-text-stroke:var(--dfo-sw) transparent;transform-origin:50% 100%;white-space:nowrap}
:where(.dfo-on .dfo-mark){--dfo-f:transparent;--dfo-s:var(--dfo-hfg)}
:where(.dfo-on .dfo-text){color:transparent;-webkit-text-stroke-color:var(--dfo-hfg);transform:translateX(var(--dfo-nudge)) skewX(var(--dfo-slant))}`;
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

  keep(tile);
  tile.classList.add("dfo-tile");
  if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
  if (reduce) tile.classList.add("dfo-still");
  const vars = { "--dfo-c": o.color, "--dfo-hbg": o.hoverBg, "--dfo-hfg": o.hoverFg, "--dfo-sw": o.strokeWidth + "px", "--dfo-pad": o.pad, "--dfo-nudge": o.nudge, "--dfo-slant": o.slant + "deg" };
  pin(tile, vars);
  pin(tile, { transition: reduce ? "none" : `background-color ${T},color ${T}` });

  let node, made = true;
  if (o.text != null) {
    node = document.createElement("dfo-text");
    node.className = "dfo-text";
    node.textContent = o.text;
    node.style.fontFamily = o.font;
    node.style.fontSize = o.fontSize;
    node.style.transition = reduce ? "none" : `color ${T},-webkit-text-stroke-color ${T},transform ${T}`;
  } else {
    node = document.createElement("dfo-mark");
    node.style.transition = "none";
    node.className = "dfo-mark";
    node.style.width = o.size;
    const src = o.mark || tile.querySelector("[data-mark]");
    if (typeof src === "string") node.innerHTML = src;
    else if (src) { made = false; src.parentNode.insertBefore(node, src); node.appendChild(src); }
    // styl inline, który znak miał już wcześniej, zostaje (np. kształt z fill:none)
    const soft = (n, css) => { for (const k in css) if (!n.style.getPropertyValue(k)) pin(n, { [k]: css[k] }); };
    node.querySelectorAll("svg").forEach((s) => pin(s, { width: "100%", height: "auto", "max-width": "none", overflow: "visible", transition: "none" }));
    node.querySelectorAll("svg *").forEach((n) => soft(n, { fill: "var(--dfo-f)", stroke: "var(--dfo-s)", "stroke-width": "var(--dfo-sw)", "vector-effect": "non-scaling-stroke", "stroke-linejoin": "round", transition: reduce ? "none" : `fill ${T},stroke ${T}` }));
  }
  node.setAttribute("aria-hidden", "true");
  if (!node.parentNode) tile.appendChild(node);

  // stan najechania: tło i kolor napisu idą parą wprost na kafel, po zjechaniu wraca to, co ustawiła strona
  const own = { all: tile.style.background, bg: tile.style.backgroundColor, ink: tile.style.color };
  const paint = (on) => {
    tile.classList.toggle("dfo-on", on);
    tile.style.backgroundColor = on ? "var(--dfo-hbg)" : own.bg;
    if (!on && own.all && !own.bg) tile.style.background = own.all;
    tile.style.color = on ? "var(--dfo-hfg)" : own.ink;
  };
  let forced = false, over = false, dead = false;
  const enter = () => { over = true; paint(true); }, leave = () => { over = false; paint(forced); };
  const canHover = !window.matchMedia || window.matchMedia("(any-hover: hover)").matches;
  if (canHover) { tile.addEventListener("mouseenter", enter); tile.addEventListener("mouseleave", leave); if (tile.matches(":hover")) enter(); }

  return {
    hover(on) { forced = !!on; paint(forced || over); }, // stan najechania z kodu
    destroy() {
      if (dead) return;
      dead = true;
      tile.removeEventListener("mouseenter", enter); tile.removeEventListener("mouseleave", leave);
      if (!made && node.firstChild) node.parentNode.insertBefore(node.firstChild, node);
      node.remove();
      tile.classList.remove("dfo-tile", "dfo-on", "dfo-still");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { fillToOutline };
