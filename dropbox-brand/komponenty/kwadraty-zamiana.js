/**
 * Kwadraty zamieniają się miejscami
 * Dwa kwadraty z kółkami ułożone po przekątnej. Po najechaniu kafel ciemnieje, kwadraty stają się
 * białymi ramkami i jednocześnie przeskakują na przeciwną przekątną.
 *
 * Użycie:
 *   <a class="kafel" href="#" style="position:relative;display:block;width:320px;height:400px">Kolor</a>
 *   <script src="kwadraty-zamiana.js"></script>
 *   <script>swapSquares(document.querySelector(".kafel"));</script>
 *
 * Każdy kwadrat jedzie o pełną swoją szerokość w bok, więc oba lądują w wolnych rogach.
 * Wygląd kafla w spoczynku (tło, kolor, krój) ustawiasz w swoim CSS. Kolory po najechaniu bierze z opcji, a przejście
 * (transition) kafla ustawia komponent.
 * Zależności: brak. Jeden plik.
 */
function swapSquares(tile, options) {
  const o = Object.assign(
    {
      size: "min(7vw, 10vh)", // bok jednego kwadratu (dowolna wartość CSS)
      blocks: ["#E8590C", "#141414"], // kolory kwadratów: lewy górny, prawy dolny
      dots: ["#141414", "#E8590C"], // kolory kółek w kwadratach
      hoverBg: "#141414", // tło kafla po najechaniu
      hoverFg: "#FFFFFF", // kolor tekstu i ramek po najechaniu
      border: 2, // grubość ramek, px
      pad: "9%", // odstęp pary od prawego dolnego rogu kafla
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = ".35s cubic-bezier(.4,0,.2,1)";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dsw-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dsw-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dsw-tile){position:relative}
:where(.dsw-pair){display:block;position:absolute;right:var(--dsw-pad);bottom:var(--dsw-pad);width:calc(var(--dsw-size) * 2);height:calc(var(--dsw-size) * 2);pointer-events:none}
:where(.dsw-b){display:block;position:absolute;width:var(--dsw-size);height:var(--dsw-size);box-sizing:border-box;border:var(--dsw-bw) solid transparent}
:where(.dsw-b1){left:0;top:0;background:var(--dsw-b1)}
:where(.dsw-b2){right:0;bottom:0;background:var(--dsw-b2)}
:where(.dsw-d){display:block;position:absolute;inset:20%;border-radius:42%;box-sizing:border-box;border:var(--dsw-bw) solid transparent}
:where(.dsw-b1 .dsw-d){background:var(--dsw-d1)}
:where(.dsw-b2 .dsw-d){background:var(--dsw-d2)}
:where(.dsw-on .dsw-b,.dsw-on .dsw-d){background-color:transparent;border-color:var(--dsw-hfg)}
:where(.dsw-on .dsw-b1){transform:translate(calc(100% - 1px),1px)}
:where(.dsw-on .dsw-b2){transform:translate(calc(-100% + 1px),-1px)}`;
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
  tile.classList.add("dsw-tile");
  if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
  if (reduce) tile.classList.add("dsw-still");
  const vars = {
    "--dsw-size": o.size, "--dsw-pad": o.pad, "--dsw-bw": o.border + "px", "--dsw-hbg": o.hoverBg, "--dsw-hfg": o.hoverFg,
    "--dsw-b1": o.blocks[0], "--dsw-b2": o.blocks[1], "--dsw-d1": o.dots[0], "--dsw-d2": o.dots[1],
  };
  pin(tile, vars);
  pin(tile, { transition: reduce ? "none" : `background-color ${T},color ${T}` });

  const pair = document.createElement("dsw-pair");
  pair.className = "dsw-pair";
  pair.setAttribute("aria-hidden", "true");
  const move = `style="transition:${reduce ? "none" : `background-color ${T},border-color ${T},transform ${T}`}"`;
  const dot = `<dsw-d class="dsw-d" style="transition:${reduce ? "none" : `background-color ${T},border-color ${T}`}"></dsw-d>`;
  pair.innerHTML = `<dsw-b class="dsw-b dsw-b1" ${move}>${dot}</dsw-b><dsw-b class="dsw-b dsw-b2" ${move}>${dot}</dsw-b>`;
  pair.style.transition = "none"; // sam kafel zmienia kolor napisu, cudze *{transition:…} nie dokłada tu drugiego przejścia
  tile.appendChild(pair);

  // stan najechania: tło i kolor napisu idą parą wprost na kafel, po zjechaniu wraca to, co ustawiła strona
  const own = { all: tile.style.background, bg: tile.style.backgroundColor, ink: tile.style.color };
  const paint = (on) => {
    tile.classList.toggle("dsw-on", on);
    tile.style.backgroundColor = on ? "var(--dsw-hbg)" : own.bg;
    if (!on && own.all && !own.bg) tile.style.background = own.all;
    tile.style.color = on ? "var(--dsw-hfg)" : own.ink;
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
      pair.remove();
      tile.classList.remove("dsw-tile", "dsw-on", "dsw-still");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { swapSquares };
