/**
 * Menu sprężyste
 * Mały przycisk przy lewej krawędzi po kliknięciu jedzie na środek ekranu, po drodze rozpłaszcza się
 * i odbija jak guma, a dookoła niego z daleka wjeżdża osiem kafli i składa się w mozaikę.
 *
 * Użycie:
 *   <script src="menu-sprezyste.js"></script>
 *   <script>
 *     const menu = springMenu({ tiles: [
 *       { label: "Kursy", color: "#141414", ink: "#FAF8F4", art: "01" }, // ... razem 8 kafli
 *     ], onSelect: (i) => console.log("kafel", i) });
 *   </script>
 *
 * Mozaika to wiatraczek: 8 kafli dookoła kwadratowej dziury, w którą wpada przycisk. W stanie
 * zamkniętym kafle są dwa razy większe i odsunięte daleko poza ekran, a otwarcie zdejmuje te
 * przesunięcia jednym przejściem CSS. Przycisk dostaje osobną animację klatkową (rozpłaszczenie).
 * Menu siedzi w `container` (domyślnie całe okno). Escape zamyka.
 * Telefon (wąski, pionowy ekran): kafle układają się w dwóch kolumnach i czterech rzędach wokół tego samego przycisku,
 * napisy są większe, a wciśnięty kafel lekko się ugina. Na ekranie dotykowym zamknięty przycisk ma co najmniej 44 px
 * i mieści się w całości przy krawędzi, więc zostaw mu z lewej ok. 60 px miejsca.
 * Kolory, zaokrąglenie i odstępy bierze z opcji, reguły button{…} strony ich nie ruszą.
 * Przy włączonym „ogranicz ruch” menu pojawia się i znika bez ruchu.
 *
 * Zależności: brak. Jeden plik.
 */
function springMenu(options) {
  const o = Object.assign(
    {
      container: null, // element, w którym otwiera się menu; null = całe okno (position: fixed)
      tiles: [], // 8 kafli: { label, color, ink, art (HTML w prawym dolnym rogu) }
      buttonColor: "#E8590C", // kolor przycisku
      iconColor: "#FFFFFF", // kolor ikon na przycisku
      backdrop: "#FFFFFF", // tło pod otwartym menu
      buttonSize: null, // bok przycisku w px po otwarciu; null = 10% krótszego boku, od 48 do 90
      gap: null, // odstęp kafli w px; null = 10 (6 na małym ekranie)
      edgeX: null, // środek zamkniętego przycisku od lewej krawędzi w px; null = 1/3 boku przycisku
      radius: 10, // zaokrąglenie kafli w px
      closeOnSelect: true, // zamknij po kliknięciu kafla
      onSelect: null, // funkcja(index, tile, event) po kliknięciu kafla
      onToggle: null, // funkcja(isOpen) po otwarciu albo zamknięciu
      label: "Menu", // etykieta przycisku dla czytników ekranu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "smn-";
  const host = o.container || document.body;

  // kierunki, z których wlatują kafle (w jednostkach „rzutu”), w kolejności: górny rząd od lewej, dolny od lewej
  const YEET = [[4, 2], [-0.1, 1], [-1, -0.1], [-4, 2], [4, -2], [1, 0.1], [0.1, -1], [-4, -2]];
  // to samo na telefonie (cztery rzędy po dwa kafle), wartości z wąskiej wersji oryginału
  const YEET_PHONE = [[2, 3], [-2, 3], [0.25, 1.5], [-1.5, 0.25], [1.5, -0.25], [-0.25, -1.5], [2, -3], [-2, -3]];

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("smn-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "smn-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.smn-host){position:relative}
:where(.smn-root){display:block;inset:0;pointer-events:none;z-index:60;overflow:hidden;--smn-swoop:cubic-bezier(.6,0,0,1);--smn-ease:cubic-bezier(.4,0,.2,1);--smn-fs:clamp(10px,1.25vw,15px);--smn-ta:auto}
:where(.smn-phone){--smn-fs:15px;-webkit-tap-highlight-color:transparent}
:where(.smn-phone.smn-open){--smn-ta:none}
:where(.smn-bg){display:block;position:absolute;inset:0;opacity:0;--smn-tr:opacity .3s var(--smn-ease)}
:where(.smn-open .smn-bg){opacity:1;pointer-events:auto;--smn-tr:opacity .3s var(--smn-ease) .2s}
:where(.smn-menu){display:block;position:absolute;left:0;top:0;transform:translate(var(--smn-mx),var(--smn-my));--smn-tr:transform .5s var(--smn-swoop) .05s}
:where(.smn-open .smn-menu){transform:none;--smn-tr:transform .5s var(--smn-swoop)}
:where(.smn-tile){--smn-tf:scale(2) translate(var(--smn-tx),var(--smn-ty));--smn-op:0;--smn-ol:none;--smn-oo:0px;--smn-tr:transform .5s var(--smn-swoop),opacity .15s linear .4s}
:where(.smn-open .smn-tile){--smn-tf:none;--smn-op:1;pointer-events:auto;--smn-tr:transform .5s var(--smn-swoop) .1s,opacity 0s}
:where(.smn-phone.smn-open .smn-tile:active){--smn-tf:scale(.96);--smn-tr:transform .12s ease-out}
:where(.smn-tile:focus-visible){--smn-ol:3px solid currentColor;--smn-oo:-6px}
:where(.smn-label){display:inline}
:where(.smn-phone .smn-label){position:absolute;left:.9em;top:.8em}
:where(.smn-art){display:block;position:absolute;right:.5em;bottom:.35em;line-height:.85;font-family:"Archivo Black",Inter,sans-serif;font-weight:400}
:where(.smn-btn){pointer-events:auto;--smn-tf:scale(var(--smn-s,.666667))}
:where(.smn-btn svg){grid-area:1/1;--smn-op:1;--smn-tf:none;--smn-tr:opacity .3s cubic-bezier(.25,0,.25,1),transform .3s cubic-bezier(.25,0,.25,1)}
:where(.smn-btn .smn-x){--smn-op:0;--smn-tf:scale(.8)}
:where(.smn-open .smn-btn .smn-x){--smn-op:1;--smn-tf:none}
:where(.smn-open .smn-btn .smn-bars){--smn-op:0;--smn-tf:scale(.8)}
:where(.smn-open .smn-btn){--smn-tf:none}
:where(.smn-warp.smn-open .smn-btn){animation:smn-btn-open .4s linear .1s both}
:where(.smn-warp:not(.smn-open) .smn-btn){animation:smn-btn-close .3s linear .05s both}
:where(.smn-still *){--smn-tr:none;animation:none}
@keyframes smn-btn-open{0%{transform:scale(var(--smn-s,.666667))}20%{transform:scale(2,.7)}40%{transform:scale(1.2,.82)}60%{transform:scale(1,.93)}75%{transform:scale(.98,.97)}90%{transform:scale(.99,.99)}100%{transform:scale(1)}}
@keyframes smn-btn-close{0%{transform:scale(1)}30%{transform:scale(1.2,.85)}60%{transform:scale(1.9,.7)}80%{transform:scale(1.2,var(--smn-s,.666667))}90%{transform:scale(var(--smn-s2,.7),var(--smn-s2,.7))}100%{transform:scale(var(--smn-s,.666667))}}
@media (prefers-reduced-motion: reduce){:where(.smn-root *){--smn-tr:none;animation:none}}`;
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
  // wygląd i ruch przycisków idą wprost na nie, bo reguła button{…} strony wygrałaby z arkuszem o zerowej wadze
  const BTN = "box-sizing:border-box;min-width:0;min-height:0;max-width:none;margin:0;border:0;box-shadow:none;cursor:pointer;letter-spacing:normal;text-transform:none;touch-action:var(--smn-ta);transform:var(--smn-tf);";
  const TILE = BTN + "display:block;position:absolute;overflow:hidden;padding:.8em .9em;text-align:left;font:600 var(--smn-fs)/1.1 Inter,system-ui,sans-serif;outline:var(--smn-ol);outline-offset:var(--smn-oo);opacity:var(--smn-op);transition:var(--smn-tr)";
  const ICON = "width:42%;height:42%;max-width:none;fill:none;stroke:currentColor;opacity:var(--smn-op);transform:var(--smn-tf);transition:var(--smn-tr)";

  const root = document.createElement("smn-root");
  root.className = P + "root";
  root.style.cssText = `position:${host === document.body ? "fixed" : "absolute"};transition:none`;
  if (host !== document.body) {
    keep(host);
  host.classList.add("smn-host");
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  }
  const bg = document.createElement("smn-bg");
  bg.className = P + "bg";
  bg.style.cssText = "touch-action:var(--smn-ta);transition:var(--smn-tr)";
  bg.style.background = o.backdrop;
  const menu = document.createElement("smn-menu");
  menu.className = P + "menu";
  menu.style.transition = "var(--smn-tr)";
  root.append(bg, menu);

  const tiles = o.tiles.slice(0, 8).map((t, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = P + "tile";
    b.tabIndex = -1;
    b.style.cssText = TILE;
    b.style.background = t.color || "#141414";
    b.style.color = t.ink || "#FAF8F4";
    b.style.borderRadius = o.radius + "px";
    b.innerHTML = `<smn-label class="${P}label"></smn-label><smn-art class="${P}art" aria-hidden="true">${t.art || ""}</smn-art>`;
    b.firstChild.textContent = t.label || "";
    b.addEventListener("click", (e) => { if (o.onSelect) o.onSelect(i, t, e); if (o.closeOnSelect) close(); });
    menu.appendChild(b);
    return b;
  });

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = P + "btn";
  btn.style.cssText = BTN + "position:absolute;display:grid;place-items:center;padding:0;border-radius:18%;font:400 13.3333px Arial;transition:none";
  btn.style.background = o.buttonColor;
  btn.style.color = o.iconColor;
  btn.setAttribute("aria-label", o.label);
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML =
    `<svg class="${P}bars" viewBox="0 0 24 24" style="${ICON}" stroke-width="2.4" stroke-linecap="round"><path d="M4 6.5h16M4 12h16M4 17.5h16"/></svg>` +
    `<svg class="${P}x" viewBox="0 0 24 24" style="${ICON}" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
  menu.appendChild(btn);
  host.appendChild(root);

  // ---------- układ wiatraczka ----------
  const coarse = !!window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  function layout() {
    const W = root.clientWidth, H = root.clientHeight;
    if (!W || !H) return;
    const phone = W < 600 && H > W * 1.2, touch = phone || coarse;
    root.classList.toggle(P + "phone", phone);
    const b = Math.max(touch ? 44 : 0, o.buttonSize || Math.round(Math.max(phone ? 56 : 48, Math.min(90, Math.min(W, H) * 0.1))));
    const g = o.gap != null ? o.gap : Math.min(W, H) < 500 ? 6 : 10;
    const n = (W - b - 6 * g) / (2 * 2.4067); // wąska kolumna; średnia jest 1,4 raza szersza
    const B = n * 1.4067, A = B + b + g; // średnia i szeroka kolumna
    const s = (H - b - 4 * g) / 2, T = s + b + g; // niski i wysoki rząd
    let hx = 3 * g + n + B, hy = 2 * g + s; // lewy górny róg dziury na przycisk
    const x1 = g, x2 = 2 * g + n;
    let rows = [
      [x1, g, n, T], [x2, g, A, s], [3 * g + n + A, g, B, T], [4 * g + n + A + B, g, n, s],
      [x1, 2 * g + T, n, s], [x2, 2 * g + s, B, T], [3 * g + n + B, 2 * g + T, A, s], [4 * g + n + A + B, 2 * g + s, n, T],
    ];
    if (phone) {
      // dwie kolumny: rząd na górze, wiatraczek czterech kafli wokół przycisku, rząd na dole
      hx = (W - b) / 2; hy = (H - b) / 2;
      const r = Math.round((H - 5 * g) * 0.24), y1 = 2 * g + r, y2 = H - y1, wide = hx + b - g, slim = hx - 2 * g, x3 = hx + b + g;
      rows = [
        [g, g, slim, r], [hx, g, wide, r],
        [g, y1, wide, hy - g - y1], [x3, y1, slim, hy + b - y1],
        [g, hy, slim, y2 - hy], [hx, hy + b + g, wide, y2 - hy - b - g],
        [g, y2 + g, wide, r], [x3, y2 + g, slim, r],
      ];
    }
    const from = phone ? YEET_PHONE : YEET;
    const yeet = (Math.max(W, H) - b) / -4;
    tiles.forEach((t, i) => {
      const [x, y, w, h] = rows[i];
      Object.assign(t.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
      t.style.setProperty("--" + P + "tx", from[i][0] * yeet + "px");
      t.style.setProperty("--" + P + "ty", from[i][1] * yeet + "px");
      t.querySelector("." + P + "art").style.fontSize = Math.min(w, h) * 0.42 + "px";
    });
    btn.style.left = hx + "px"; btn.style.top = hy + "px";
    btn.style.width = b + "px"; btn.style.height = b + "px";
    menu.style.width = W + "px"; menu.style.height = H + "px";
    // zamknięty przycisk ma 2/3 rozmiaru, ale pod palec nigdy mniej niż 44 px
    const shut = Math.min(1, Math.max(2 / 3, 44 / b));
    if (touch) { root.style.setProperty("--smn-s", shut); root.style.setProperty("--smn-s2", Math.min(1, shut * 1.05)); }
    const edge = o.edgeX != null ? o.edgeX : touch ? Math.max(b / 3, (b * shut) / 2 + (phone ? g : 0)) : b / 3;
    menu.style.setProperty("--" + P + "mx", edge - (hx + b / 2) + "px");
    menu.style.setProperty("--" + P + "my", H / 2 - (hy + b / 2) + "px");
  }

  // zmiana rozmiaru bez animacji, żeby kafle nie przelatywały przez ekran
  let stillTimer = 0;
  const ro = new ResizeObserver(() => {
    root.classList.add(P + "still");
    layout();
    clearTimeout(stillTimer);
    stillTimer = setTimeout(() => root.classList.remove(P + "still"), 60);
  });
  ro.observe(root);
  layout();

  let isOpen = false, dead = false;
  function set(open) {
    if (open === isOpen) return;
    isOpen = open;
    root.classList.add(P + "warp");
    root.classList.toggle(P + "open", open);
    btn.setAttribute("aria-expanded", String(open));
    tiles.forEach((t) => (t.tabIndex = open ? 0 : -1));
    if (o.onToggle) o.onToggle(open);
  }
  const open = () => set(true), close = () => set(false), toggle = () => set(!isOpen);
  btn.addEventListener("click", toggle);
  const onKey = (e) => { if (e.key === "Escape" && isOpen) close(); };
  document.addEventListener("keydown", onKey);

  return {
    open, close, toggle,
    get isOpen() { return isOpen; },
    button: btn, // przycisk (np. do podpięcia wypełnienia z komponentu menu-z-przewiniecia)
    destroy() {
      if (dead) return;
      dead = true;
      ro.disconnect(); clearTimeout(stillTimer);
      document.removeEventListener("keydown", onKey);
      root.remove();
      host.classList.remove("smn-host");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { springMenu };
