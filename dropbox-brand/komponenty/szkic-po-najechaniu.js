/**
 * Szkic rysowany po najechaniu
 * Kafel z prostym schematem (trzy punkty i dwie linie): po najechaniu tło ciemnieje, schemat gaśnie,
 * a w jego miejscu ręcznie dorysowują się dwie zakręcone strzałki, druga z lekkim opóźnieniem.
 *
 * Użycie:
 *   <a class="kafel" href="#" style="position:relative;display:block;width:260px;height:420px">Strategia</a>
 *   <script src="szkic-po-najechaniu.js"></script>
 *   <script>sketchOnHover(document.querySelector(".kafel"));</script>
 *
 * Rysunek wstawia sam do kafla. Własne strzałki podasz jako ścieżki SVG w układzie 200 × 300 (opcja arrows).
 * Wygląd kafla w spoczynku (tło, kolor, krój) ustawiasz w swoim CSS. Kolory po najechaniu bierze z opcji, a przejście
 * (transition) kafla ustawia komponent.
 * Zależności: brak. Jeden plik.
 */
function sketchOnHover(tile, options) {
  const o = Object.assign(
    {
      color: "#141414", // kolor schematu w spoczynku
      hoverBg: "#141414", // tło kafla po najechaniu
      hoverFg: "#FFFFFF", // kolor tekstu i szkicu po najechaniu
      stroke: 3, // grubość szkicu (jednostki rysunku 200 × 300)
      points: [[22, 62], [178, 150], [22, 238]], // punkty schematu
      arrows: [
        // 1: z pierwszego punktu, pętla, grot przy drugim punkcie
        "M38 58 C86 34 138 44 128 86 C120 118 86 110 98 84 C112 56 164 84 170 132 M156 124 L170 136 L176 118",
        // 2: z drugiego punktu łukiem w dół do trzeciego
        "M164 160 C110 152 52 168 34 224 M24 210 L32 228 L48 218",
      ],
      inset: "22% 10% 10% 10%", // gdzie w kaflu leży rysunek (góra prawo dół lewo)
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const E = "cubic-bezier(.4,0,.2,1)";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dsk-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dsk-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dsk-tile){position:relative}
:where(.dsk-art){display:block;position:absolute;pointer-events:none}
:where(.dsk-pt){--dsk-f:var(--dsk-c);--dsk-s:var(--dsk-c)}
:where(.dsk-sk){stroke-linecap:round;stroke-linejoin:round;opacity:0;--dsk-off:var(--dsk-len);--dsk-tr:none}
:where(.dsk-sk1){--dsk-tr:stroke-dashoffset .2s cubic-bezier(.2,.1,0,1),opacity .4s}
:where(.dsk-sk2){--dsk-tr:stroke-dashoffset .3s cubic-bezier(.2,.1,0,1),opacity .4s}
:where(.dsk-on .dsk-line){opacity:0}
:where(.dsk-on .dsk-pt){--dsk-f:var(--dsk-hbg);--dsk-s:var(--dsk-hfg)}
:where(.dsk-on .dsk-sk){--dsk-off:0;opacity:1}
:where(.dsk-on .dsk-sk1){--dsk-tr:stroke-dashoffset .75s cubic-bezier(.5,0,.3,1),opacity .4s}
:where(.dsk-on .dsk-sk2){--dsk-tr:stroke-dashoffset .7s cubic-bezier(.2,.1,0,1) .3s,opacity .4s}`;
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
  tile.classList.add("dsk-tile");
  if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
  if (reduce) tile.classList.add("dsk-still");
  pin(tile, { "--dsk-c": o.color, "--dsk-hbg": o.hoverBg, "--dsk-hfg": o.hoverFg, transition: reduce ? "none" : `background-color .35s ${E},color .35s ${E}` });

  const art = document.createElement("dsk-art");
  art.style.transition = "none";
  art.className = "dsk-art";
  art.setAttribute("aria-hidden", "true");
  const [t, r, b, l] = o.inset.split(/\s+/);
  Object.assign(art.style, { top: t, right: r, bottom: b, left: l });
  const P = o.points, s = 13;
  const tr = (v) => (reduce ? "none" : v);
  art.innerHTML =
    `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;max-width:none;overflow:visible;transition:none">` +
    `<path class="dsk-line" d="M${P[0]} L${P[1]} L${P[2]}" style="fill:none;stroke:var(--dsk-c);stroke-width:1.6;transition:${tr(`opacity .35s ${E}`)}"/>` +
    o.arrows.map((d, i) => `<path class="dsk-sk dsk-sk${i + 1}" d="${d}" stroke-width="${o.stroke}" style="fill:none;stroke:var(--dsk-hfg);transition:${tr("var(--dsk-tr)")}"/>`).join("") +
    P.map((p) => `<rect class="dsk-pt" x="${p[0] - s / 2}" y="${p[1] - s / 2}" width="${s}" height="${s}" rx="3" style="fill:var(--dsk-f);stroke:var(--dsk-s);stroke-width:2;transition:${tr(`fill .35s ${E},stroke .35s ${E}`)}"/>`).join("") +
    `</svg>`;
  tile.appendChild(art);

  // przerwa w kresce ma długość całej ścieżki: przesunięcie od pełnej długości do zera rysuje linię
  art.querySelectorAll(".dsk-sk").forEach((p) => {
    const L = Math.ceil(p.getTotalLength()) + 2;
    p.style.strokeDasharray = L;
    p.style.setProperty("--dsk-len", L);
    p.style.strokeDashoffset = "var(--dsk-off)";
  });

  // stan najechania: tło i kolor napisu idą parą wprost na kafel, po zjechaniu wraca to, co ustawiła strona
  const own = { all: tile.style.background, bg: tile.style.backgroundColor, ink: tile.style.color };
  const paint = (on) => {
    tile.classList.toggle("dsk-on", on);
    tile.style.backgroundColor = on ? "var(--dsk-hbg)" : own.bg;
    if (!on && own.all && !own.bg) tile.style.background = own.all;
    tile.style.color = on ? "var(--dsk-hfg)" : own.ink;
  };
  let forced = false, over = false, dead = false;
  const enter = () => { over = true; paint(true); }, leave = () => { over = false; paint(forced); };
  const canHover = !window.matchMedia || window.matchMedia("(any-hover: hover)").matches;
  if (canHover) { tile.addEventListener("mouseenter", enter); tile.addEventListener("mouseleave", leave); if (tile.matches(":hover")) enter(); }

  return {
    hover(on) { forced = !!on; paint(forced || over); }, // włącz albo wyłącz stan najechania z kodu
    destroy() {
      if (dead) return;
      dead = true;
      tile.removeEventListener("mouseenter", enter); tile.removeEventListener("mouseleave", leave);
      art.remove();
      tile.classList.remove("dsk-tile", "dsk-on", "dsk-still");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { sketchOnHover };
