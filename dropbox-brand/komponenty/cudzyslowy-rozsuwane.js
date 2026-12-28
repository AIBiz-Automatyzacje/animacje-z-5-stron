/**
 * Rozsuwane cudzysłowy
 * Dwa duże cudzysłowy w przeciwległych rogach kafla. Po najechaniu tło ciemnieje, znaki zmieniają się
 * w białe kontury i przesuwają ku środkowi o 40% swojej szerokości.
 *
 * Użycie:
 *   <a class="kafel" href="#" style="position:relative;display:block;width:420px;height:320px">Ton głosu</a>
 *   <script src="cudzyslowy-rozsuwane.js"></script>
 *   <script>quotesOnHover(document.querySelector(".kafel"));</script>
 *
 * Oba znaki to ten sam rysunek, drugi obrócony o 180 stopni. Własny kształt podasz jako ścieżkę SVG (opcja path).
 * Wygląd kafla w spoczynku (tło, kolor, krój) ustawiasz w swoim CSS. Kolory po najechaniu bierze z opcji, a przejście
 * (transition) kafla ustawia komponent.
 * Zależności: brak. Jeden plik.
 */
function quotesOnHover(tile, options) {
  const o = Object.assign(
    {
      color: "#141414", // kolor znaków w spoczynku
      hoverBg: "#141414", // tło kafla po najechaniu
      hoverFg: "#FFFFFF", // kolor tekstu i konturów po najechaniu
      size: "calc(min(6vw, 8vh) + 32px)", // szerokość jednego znaku (dowolna wartość CSS)
      shift: "40%", // o ile znaki jadą do środka (część ich szerokości)
      strokeWidth: 4, // grubość konturu po najechaniu, px
      inset: "24% 8% 9% 8%", // pole na znaki w kaflu (góra prawo dół lewo)
      viewBox: "0 0 58 46", // układ rysunku znaku
      path: "M2 30 C2 14 10 4 24 0 L26 5 C18 9 14 14 13 19 C20 19 26 24 26 31 C26 38 20 44 13 44 C6 44 2 38 2 30 Z M32 30 C32 14 40 4 54 0 L56 5 C48 9 44 14 43 19 C50 19 56 24 56 31 C56 38 50 44 43 44 C36 44 32 38 32 30 Z", // kształt znaku
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = ".35s cubic-bezier(.4,0,.2,1)";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dqt-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dqt-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dqt-tile){position:relative}
:where(.dqt-box){display:block;position:absolute;pointer-events:none}
:where(.dqt-q){--dqt-f:var(--dqt-c);--dqt-s:transparent;--dqt-t:none}
:where(.dqt-q path){vector-effect:non-scaling-stroke;stroke-linejoin:round}
:where(.dqt-l){left:0;top:0}
:where(.dqt-r){right:0;bottom:0;--dqt-t:rotate(180deg)}
:where(.dqt-on .dqt-q){--dqt-f:var(--dqt-hbg);--dqt-s:var(--dqt-hfg)}
:where(.dqt-on .dqt-l){--dqt-t:translateX(var(--dqt-shift))}
:where(.dqt-on .dqt-r){--dqt-t:rotate(180deg) translateX(var(--dqt-shift))}`;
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
  tile.classList.add("dqt-tile");
  if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
  if (reduce) tile.classList.add("dqt-still");
  const vars = { "--dqt-c": o.color, "--dqt-hbg": o.hoverBg, "--dqt-hfg": o.hoverFg, "--dqt-size": o.size, "--dqt-shift": o.shift, "--dqt-sw": o.strokeWidth + "px" };
  pin(tile, vars);
  pin(tile, { transition: reduce ? "none" : `background-color ${T},color ${T}` });

  const box = document.createElement("dqt-box");
  box.className = "dqt-box";
  box.setAttribute("aria-hidden", "true");
  const [t, r, b, l] = o.inset.split(/\s+/);
  Object.assign(box.style, { top: t, right: r, bottom: b, left: l });
  const Q = `position:absolute;width:var(--dqt-size);height:auto;max-width:none;overflow:visible;fill:var(--dqt-f);stroke:var(--dqt-s);stroke-width:var(--dqt-sw);transform:var(--dqt-t);transition:${reduce ? "none" : `fill ${T},stroke ${T},transform ${T}`}`;
  const svg = (cls) => `<svg class="dqt-q ${cls}" viewBox="${o.viewBox}" style="${Q}"><path d="${o.path}" style="transition:none"/></svg>`;
  box.innerHTML = svg("dqt-l") + svg("dqt-r");
  box.style.transition = "none"; // sam kafel zmienia kolor napisu, cudze *{transition:…} nie dokłada tu drugiego przejścia
  tile.appendChild(box);

  // stan najechania: tło i kolor napisu idą parą wprost na kafel, po zjechaniu wraca to, co ustawiła strona
  const own = { all: tile.style.background, bg: tile.style.backgroundColor, ink: tile.style.color };
  const paint = (on) => {
    tile.classList.toggle("dqt-on", on);
    tile.style.backgroundColor = on ? "var(--dqt-hbg)" : own.bg;
    if (!on && own.all && !own.bg) tile.style.background = own.all;
    tile.style.color = on ? "var(--dqt-hfg)" : own.ink;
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
      box.remove();
      tile.classList.remove("dqt-tile", "dqt-on", "dqt-still");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { quotesOnHover };
