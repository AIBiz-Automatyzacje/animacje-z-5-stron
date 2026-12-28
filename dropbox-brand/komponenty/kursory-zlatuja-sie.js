/**
 * Kursory zlatują się
 * Po najechaniu na wybrany element ze wszystkich stron zlatują się kolorowe kursory z podpisami,
 * jak przy wspólnej pracy w dokumencie; po zjechaniu rozlatują się i gasną.
 *
 * Użycie:
 *   <div id="outro" style="position:relative;height:400px">
 *     <p id="podpis">Zrobił to zespół</p>
 *   </div>
 *   <script src="kursory-zlatuja-sie.js"></script>
 *   <script>cursorsGather(document.getElementById("outro"), { trigger: document.getElementById("podpis") });</script>
 *
 * Kursory leżą w siatce 5 na 2 (margines 10%) w losowym miejscu swojego pola. W spoczynku są
 * przezroczyste i odsunięte na zewnątrz o losowe do 200 px; najechanie zdejmuje odsunięcie
 * i każdy wraca z własnym losowym opóźnieniem do 250 ms. Podpisy i kolory etykiet podajesz w opcjach.
 * Przy włączonym „ogranicz ruch” kursory pojawiają się i znikają bez przelotu.
 *
 * Zależności: brak. Jeden plik.
 */
function cursorsGather(el, options) {
  const o = Object.assign(
    {
      trigger: null, // element, którego najechanie zwołuje kursory; null = sam `el`
      cursors: [ // podpisy i kolory etykiet (bg, tekst)
        { label: "Projektant", bg: "#E8590C", ink: "#FFFFFF" }, { label: "Redaktor", bg: "#141414", ink: "#FAF8F4" },
        { label: "Montażysta", bg: "#FFE3D1", ink: "#C2410C" }, { label: "Lektor", bg: "#E5E1D8", ink: "#141414" },
        { label: "Programista", bg: "#6E6A61", ink: "#FAF8F4" }, { label: "Grafik", bg: "#F9BC93", ink: "#141414" },
        { label: "Mentor", bg: "#FFFFFF", ink: "#141414" }, { label: "Copywriter", bg: "#2A2723", ink: "#F9BC93" },
        { label: "Moderator", bg: "#F07A3A", ink: "#FFFFFF" }, { label: "Kursant", bg: "#F1ECE3", ink: "#E8590C" },
      ],
      columns: 5, // siatka: kolumny
      rows: 2, // siatka: rzędy
      margin: 10, // margines siatki w % obszaru
      maxOffset: 200, // największe odsunięcie w spoczynku w px
      maxDelay: 250, // największe losowe opóźnienie powrotu w ms
      duration: 400, // czas przelotu w ms
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "cgt-";
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("cgt-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "cgt-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.cgt-host){position:relative}
:where(.cgt-layer){display:block;position:absolute;inset:0;pointer-events:none;overflow:visible}
:where(.cgt-anchor){display:block;position:absolute;opacity:0;--cgt-now:var(--cgt-off)}
:where(.cgt-on .cgt-anchor){opacity:1;--cgt-now:translate(0,0)}
:where(.cgt-tag){position:relative;display:flex;align-items:center;gap:.4em;border-radius:99px;white-space:nowrap;font:600 clamp(9px,1.3vw,15px)/1 Inter,system-ui,sans-serif;box-shadow:0 2px 8px rgba(20,20,20,.12),inset 0 0 0 1px rgba(20,20,20,.06)}
:where(.cgt-mono){width:1.55em;height:1.55em;border-radius:50%;display:grid;place-items:center;font-size:.78em;background:rgba(20,20,20,.82);color:#fff}
:where(.cgt-label){display:block}
:where(.cgt-arrow){position:absolute;top:-.55em;right:-.45em}
:where(.cgt-left .cgt-arrow){right:auto;left:-.45em;transform:scaleX(-1)}`;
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

  keep(el);
  el.classList.add("cgt-host");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const layer = document.createElement("cgt-layer");
  layer.className = P + "layer";
  layer.setAttribute("aria-hidden", "true");
  el.appendChild(layer);

  const list = o.cursors.slice().sort(() => Math.random() - 0.5);
  const cw = (100 - o.margin * 2) / o.columns, chh = (100 - o.margin * 2) / o.rows;
  const anchors = list.slice(0, o.columns * o.rows).map((c, i) => {
    const col = i % o.columns, row = Math.floor(i / o.columns);
    const x = o.margin + col * cw + 3 + Math.random() * (cw - 6);
    const y = o.margin + row * chh + 5 + Math.random() * (chh - 10);
    const a = document.createElement("cgt-anchor");
    a.className = P + "anchor";
    a.style.left = x + "%"; a.style.top = y + "%";
    let dx = Math.random() * o.maxOffset, dy = Math.random() * o.maxOffset;
    const left = x < 50;
    if (left) { dx *= -1; a.classList.add(P + "left"); }
    if (row === 0) dy *= -1;
    const wait = Math.random() * o.maxDelay;
    const E = `${o.duration}ms cubic-bezier(.15,.5,.05,1)`;
    a.style.setProperty("--cgt-off", reduce ? "none" : `translate(${dx}px,${dy}px)`);
    a.style.transform = reduce ? "none" : "var(--cgt-now)";
    a.style.transition = reduce ? "opacity .2s linear" : `transform ${E},opacity ${E}`;
    if (!reduce) a.style.transitionDelay = wait + "ms";
    a.innerHTML = `<cgt-tag class="${P}tag" style="padding:.28em .7em .28em .3em;background:${c.bg};color:${c.ink}">
      <cgt-mono class="${P}mono"></cgt-mono><cgt-label class="${P}label"></cgt-label>
      <svg class="${P}arrow" viewBox="0 0 16 16" style="width:1.05em;height:1.05em;max-width:none"><path d="M15 1L1 6.5l5.6 2 2 5.6z" style="fill:${c.bg === "#FFFFFF" ? "#141414" : c.bg};stroke:#fff;stroke-width:1.2;stroke-linejoin:round"/></svg></cgt-tag>`;
    a.querySelector("." + P + "mono").textContent = c.label.slice(0, 1).toUpperCase();
    a.querySelector("." + P + "label").textContent = c.label;
    layer.appendChild(a);
    return a;
  });

  const gather = () => layer.classList.add(P + "on");
  const scatter = () => layer.classList.remove(P + "on");
  const trigger = o.trigger || el;
  trigger.addEventListener("pointerenter", gather);
  trigger.addEventListener("pointerleave", scatter);
  trigger.addEventListener("focus", gather);
  trigger.addEventListener("blur", scatter);
  let dead = false;

  return {
    gather, scatter,
    get anchors() { return anchors; },
    destroy() {
      if (dead) return;
      dead = true;
      trigger.removeEventListener("pointerenter", gather); trigger.removeEventListener("pointerleave", scatter);
      trigger.removeEventListener("focus", gather); trigger.removeEventListener("blur", scatter);
      layer.remove();
      el.classList.remove("cgt-host");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { cursorsGather };
