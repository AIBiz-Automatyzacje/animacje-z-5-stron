/**
 * Słońce zachodzi, wschodzi księżyc
 * Kafel z obrazkiem (wzgórza i słońce). Po najechaniu kolory gasną do białych konturów, słońce zachodzi
 * po łuku za wzgórze, a z drugiej strony wschodzi księżyc. Po zjechaniu wraca dzień.
 *
 * Użycie:
 *   <a class="kafel" href="#" style="position:relative;display:block;width:420px;height:320px">Obrazy</a>
 *   <script src="dzien-i-noc.js"></script>
 *   <script>dayNightOnHover(document.querySelector(".kafel"));</script>
 *
 * Słońce i księżyc siedzą na przeciwnych końcach jednego koła, które obraca się zawsze do przodu
 * (licznik obrotów), a księżyc kręci się w przeciwną stronę, żeby nie stanął do góry nogami.
 * Wygląd kafla w spoczynku (tło, kolor, krój) ustawiasz w swoim CSS. Kolory po najechaniu bierze z opcji, a przejście
 * (transition) kafla ustawia komponent.
 * Zależności: brak. Jeden plik.
 */
function dayNightOnHover(tile, options) {
  const o = Object.assign(
    {
      width: "46%", // szerokość obrazka względem kafla
      ratio: 1.25, // proporcje obrazka (szerokość / wysokość)
      pad: "9%", // odstęp obrazka od prawego dolnego rogu
      sky: "#FFFFFF", // tło obrazka
      hills: "#E8590C", // kolor wzgórz
      sun: "#141414", // kolor słońca i księżyca
      hoverBg: "#141414", // tło kafla po najechaniu
      hoverFg: "#FFFFFF", // kolor tekstu i konturów po najechaniu
      tilt: -25, // kąt koła w dzień, stopnie
      delay: 100, // po ilu ms od najechania zaczyna się noc
      hillsPath: "M0 36 C18 14 34 54 58 38 S88 8 100 14 V75 H0 Z", // kształt wzgórz w układzie 100 × 75
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = ".35s cubic-bezier(.4,0,.2,1)", R = ".7s cubic-bezier(.4,.2,.2,1)";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("ddn-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "ddn-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.ddn-tile){position:relative}
:where(.ddn-pic){display:block;position:absolute;right:var(--ddn-pad);bottom:var(--ddn-pad);overflow:hidden;pointer-events:none;background:var(--ddn-sky);--ddn-hf:var(--ddn-hills);--ddn-bf:var(--ddn-sun);--ddn-s:transparent}
:where(.ddn-frame){display:block;position:absolute;inset:0;border:2px solid var(--ddn-hfg);opacity:0;z-index:4}
:where(.ddn-wheel){display:block;position:absolute;top:25%;left:17%;height:70%;aspect-ratio:1}
:where(.ddn-body *,.ddn-hills path){vector-effect:non-scaling-stroke}
:where(.ddn-sunb){top:0}
:where(.ddn-moonb){bottom:0}
:where(.ddn-on .ddn-pic){background-color:transparent;--ddn-hf:var(--ddn-hbg);--ddn-bf:transparent;--ddn-s:var(--ddn-hfg)}
:where(.ddn-on .ddn-frame){opacity:1}`;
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
  tile.classList.add("ddn-tile");
  if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
  if (reduce) tile.classList.add("ddn-still");
  const vars = { "--ddn-pad": o.pad, "--ddn-sky": o.sky, "--ddn-hills": o.hills, "--ddn-sun": o.sun, "--ddn-hbg": o.hoverBg, "--ddn-hfg": o.hoverFg };
  pin(tile, vars);
  pin(tile, { transition: reduce ? "none" : `background-color ${T},color ${T}` });

  const pic = document.createElement("ddn-pic");
  pic.className = "ddn-pic";
  pic.setAttribute("aria-hidden", "true");
  pic.style.width = o.width;
  pic.style.aspectRatio = String(o.ratio);
  const tr = (v) => (reduce ? "none" : v);
  pic.style.transition = tr(`background-color ${T}`);
  const BODY = `position:absolute;left:35%;width:auto;height:30%;max-width:none;aspect-ratio:1;overflow:visible;fill:var(--ddn-bf);stroke:var(--ddn-s);stroke-width:2px;transition:${tr(`fill ${T},stroke ${T},transform ${R}`)}`;
  const HILLS = `position:absolute;left:-4px;bottom:-4px;width:calc(100% + 8px);height:calc(75% + 4px);max-width:none;z-index:2;fill:var(--ddn-hf);stroke:var(--ddn-s);stroke-width:2px;transition:${tr(`fill ${T},stroke ${T}`)}`;
  pic.innerHTML =
    `<ddn-wheel class="ddn-wheel" style="transition:${tr(`transform ${R}`)}">` +
    `<svg class="ddn-body ddn-sunb" viewBox="0 0 100 100" style="${BODY}"><circle cx="50" cy="50" r="46" style="transition:none"/></svg>` +
    `<svg class="ddn-body ddn-moonb" viewBox="0 0 100 100" style="${BODY}"><path d="M58 6 A46 46 0 1 0 94 62 A36 36 0 1 1 58 6 Z" style="transition:none"/></svg>` +
    "</ddn-wheel>" +
    `<svg class="ddn-hills" viewBox="0 0 100 75" preserveAspectRatio="none" style="${HILLS}"><path d="${o.hillsPath}" style="transition:none"/></svg>` +
    `<ddn-frame class="ddn-frame" style="transition:${tr(`opacity ${T}`)}"></ddn-frame>`;
  tile.appendChild(pic);
  const wheel = pic.querySelector(".ddn-wheel"), moon = pic.querySelector(".ddn-moonb");

  // licznik dni: koło zawsze obraca się do przodu, w nocy o pół obrotu dalej niż w dzień
  let days = 0, timer = 0, night = false;
  const turn = (deg) => { wheel.style.transform = `rotate(${deg}deg)`; moon.style.transform = `rotate(${-deg}deg)`; };
  const setNight = () => { turn(360 * days + o.tilt + 180); days += 1; night = true; };
  const setDay = () => { turn(360 * days + o.tilt); night = false; };
  setDay();

  // stan najechania: tło i kolor napisu idą parą wprost na kafel, po zjechaniu wraca to, co ustawiła strona
  const own = { all: tile.style.background, bg: tile.style.backgroundColor, ink: tile.style.color };
  const paint = (on) => {
    tile.classList.toggle("ddn-on", on);
    tile.style.backgroundColor = on ? "var(--ddn-hbg)" : own.bg;
    if (!on && own.all && !own.bg) tile.style.background = own.all;
    tile.style.color = on ? "var(--ddn-hfg)" : own.ink;
  };
  let dead = false;
  const enter = () => { clearTimeout(timer); paint(true); timer = setTimeout(setNight, reduce ? 0 : o.delay); };
  const leave = () => { clearTimeout(timer); paint(false); if (night) setDay(); };
  const canHover = !window.matchMedia || window.matchMedia("(any-hover: hover)").matches;
  if (canHover) { tile.addEventListener("mouseenter", enter); tile.addEventListener("mouseleave", leave); }

  return {
    hover(on) { on ? enter() : leave(); }, // stan najechania z kodu
    destroy() {
      if (dead) return;
      dead = true;
      clearTimeout(timer);
      tile.removeEventListener("mouseenter", enter); tile.removeEventListener("mouseleave", leave);
      pic.remove();
      tile.classList.remove("ddn-tile", "ddn-on", "ddn-still");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { dayNightOnHover };
