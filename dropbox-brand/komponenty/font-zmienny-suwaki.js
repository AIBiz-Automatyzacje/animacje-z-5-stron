/**
 * Font zmienny na suwakach
 * Mozaika napisów w foncie zmiennym: część sama grubieje i chudnie albo rozciąga się i zwęża,
 * pionowy suwak zmienia grubość wszystkich bloków naraz, a każdy blok zostaje tej samej szerokości,
 * bo skrypt dobiera mu szerokość liter. Przyciski B, I i ↔ przełączają grubość, kursywę i szerokość nagłówka.
 *
 * Użycie:
 *   <div id="typo" style="font-family:'Archivo'">
 *     <div data-vf-fit><span>Na wszystko,</span><span>co warto</span></div>  <!-- stała szerokość -->
 *     <div data-vf-loop="weight">!@#$%</div>  <!-- pętla grubości -->
 *     <h2 data-vf-target>Typografia</h2>      <!-- cel przycisków B, I, ↔ -->
 *   </div>
 *   <script src="font-zmienny-suwaki.js"></script>
 *   <script>variableFontSliders(document.getElementById("typo"));</script>
 *
 * Działa z dowolnym fontem zmiennym, który ma osie grubości (wght) i szerokości (wdth); podaj
 * ich zakresy w opcjach. Dopasowanie: dla każdej linii bloku `data-vf-fit` wyszukiwanie połówkowe
 * (do 12 kroków, tolerancja 2 px) szuka takiej szerokości liter, przy której linia ma szerokość bloku.
 * Linie to dzieci bloku (np. <span>) albo cały blok, gdy dzieci nie ma.
 * Krój, wielkość i kolory napisów ustawiasz w swoim CSS, kolor suwaka i przycisków w opcji `accent`. Miejsce suwaka
 * w układzie ustawisz przez .vfs-slider.
 * Przy włączonym „ogranicz ruch” pętle stoją, a suwak i przyciski działają bez przejść.
 *
 * Zależności: brak. Jeden plik.
 */
function variableFontSliders(el, options) {
  const o = Object.assign(
    {
      wght: [100, 900], // zakres osi grubości fontu
      wdth: [62, 125], // zakres osi szerokości fontu
      loopWeight: [250, 850], // pętla grubości (od, do)
      loopWidth: [62, 125], // pętla szerokości (od, do), przy grubości loopWidthWeight
      loopWidthWeight: 250, // grubość w pętli szerokości
      loopDuration: 5000, // ms jednego przejścia pętli
      weight: 50, // startowa pozycja suwaka w % (grubość = min + zakres · %)
      slider: true, // pokaż pionowy suwak
      sliderMount: null, // gdzie wstawić suwak; null = na początku `el`
      toolbar: true, // pokaż przyciski B, I, ↔ nad elementem [data-vf-target]
      accent: "#E8590C", // kolor suwaka i aktywnych przycisków
      italic: "style", // jak robić kursywę: "style" (font-style: italic) albo "axis" (oś ital)
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "vfs-";
  const fvs = (w, d, i) => `"wght" ${w.toFixed(1)}, "wdth" ${d.toFixed(2)}` + (o.italic === "axis" ? `, "ital" ${i || 0}` : "");
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("vfs-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "vfs-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
@keyframes vfs-weight{from{font-variation-settings:var(--vfs-w0)}to{font-variation-settings:var(--vfs-w1)}}
@keyframes vfs-width{from{font-variation-settings:var(--vfs-d0)}to{font-variation-settings:var(--vfs-d1)}}
:where([data-vf-loop="weight"]){animation:vfs-weight var(--vfs-dur) cubic-bezier(.45,0,.55,1) infinite alternate}
:where([data-vf-loop="width"]){animation:vfs-width var(--vfs-dur) cubic-bezier(.45,0,.55,1) infinite alternate}
:where([data-vf-fit]){overflow:hidden}
:where(.vfs-slider){position:relative;width:26px;height:100%;min-height:80px;touch-action:none;cursor:grab;display:flex;justify-content:center}
:where(.vfs-slider)::before{content:"";width:2px;height:100%;background:#E5E1D8;border-radius:2px}
:where(.vfs-fill){display:block;position:absolute;bottom:0;left:12px;width:2px;border-radius:2px}
:where(.vfs-knob){display:block;position:absolute;left:50%;width:18px;height:18px;border-radius:50%;background:#fff;border:2px solid;box-sizing:border-box}
:where(.vfs-slider:focus-visible){outline:2px solid #141414;outline-offset:4px;border-radius:4px}
:where(.vfs-tools){display:inline-flex;gap:2px;border-radius:8px;background:#fff;border:1px solid #E5E1D8}
:where(.vfs-tools button){--vfs-ink:#141414}
:where(.vfs-tools button[aria-pressed="true"]){--vfs-ink:#fff}
@media (prefers-reduced-motion: reduce){:where([data-vf-loop]){animation:none}}`;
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
  const mid = (o.wdth[0] + o.wdth[1]) / 2;
  pin(el, { "--vfs-w0": fvs(o.loopWeight[0], mid), "--vfs-w1": fvs(o.loopWeight[1], mid), "--vfs-d0": fvs(o.loopWidthWeight, o.loopWidth[0]), "--vfs-d1": fvs(o.loopWidthWeight, o.loopWidth[1]), "--vfs-dur": o.loopDuration + "ms" });

  // ---------- bloki o stałej szerokości ----------
  const blocks = Array.from(el.querySelectorAll("[data-vf-fit]")).map((b) => {
    let lines = Array.from(b.children), own = null;
    if (!lines.length) { own = document.createElement("vfs-line"); own.append(...b.childNodes); b.appendChild(own); lines = [own]; }
    // bez przejścia: linia jest mierzona zaraz po zmianie szerokości liter
    lines.forEach((l) => { l.classList.add(P + "line"); pin(l, { display: "block", width: "max-content", "max-width": "none", "white-space": "nowrap", transition: "none" }); });
    return { b, lines, own };
  });

  let pct = o.weight;
  const weightOf = (p) => o.wght[0] + ((o.wght[1] - o.wght[0]) * p) / 100;

  // wyszukiwanie połówkowe: szerokość liter, przy której linia ma szerokość bloku
  function fit() {
    const w = weightOf(pct);
    blocks.forEach(({ b, lines }) => {
      const target = b.clientWidth;
      if (!target) return;
      lines.forEach((line) => {
        let lo = o.wdth[0], hi = o.wdth[1], d = (lo + hi) / 2;
        for (let i = 0; i < 12; i++) {
          d = (lo + hi) / 2;
          line.style.fontVariationSettings = fvs(w, d);
          const lw = line.getBoundingClientRect().width;
          if (Math.abs(lw - target) < 2) break;
          if (lw > target) hi = d; else lo = d;
        }
      });
    });
  }

  // ---------- suwak ----------
  let slider = null, knob = null, fill = null;
  function paintSlider() {
    if (!slider) return;
    knob.style.top = 100 - pct + "%";
    fill.style.height = pct + "%";
    slider.setAttribute("aria-valuenow", Math.round(pct));
  }
  function setWeight(p) { pct = Math.max(0, Math.min(100, p)); paintSlider(); fit(); }
  let dragId = null;
  const fromPointer = (e) => { const r = slider.getBoundingClientRect(); setWeight(100 - ((e.clientY - r.top) / r.height) * 100); };
  const sDown = (e) => { dragId = e.pointerId; try { slider.setPointerCapture(e.pointerId); } catch (_) {} fromPointer(e); };
  const sMove = (e) => { if (e.pointerId === dragId) fromPointer(e); };
  const sUp = (e) => { if (e.pointerId === dragId) dragId = null; };
  const sKey = (e) => { if (e.key === "ArrowUp" || e.key === "ArrowRight") { setWeight(pct + 5); e.preventDefault(); } if (e.key === "ArrowDown" || e.key === "ArrowLeft") { setWeight(pct - 5); e.preventDefault(); } };
  if (o.slider) {
    slider = document.createElement("vfs-slider");
    slider.className = P + "slider";
    slider.tabIndex = 0;
    slider.setAttribute("role", "slider");
    slider.setAttribute("aria-label", "Grubość");
    slider.setAttribute("aria-orientation", "vertical");
    slider.setAttribute("aria-valuemin", "0"); slider.setAttribute("aria-valuemax", "100");
    fill = document.createElement("vfs-fill"); fill.className = P + "fill"; fill.style.transition = "none"; fill.style.background = o.accent;
    knob = document.createElement("vfs-knob"); knob.className = P + "knob"; knob.style.cssText = "margin:-9px 0 0 -9px;transition:none"; knob.style.borderColor = o.accent;
    slider.append(fill, knob);
    (o.sliderMount || el).insertBefore(slider, (o.sliderMount || el).firstChild);
    slider.addEventListener("pointerdown", sDown); slider.addEventListener("pointermove", sMove);
    slider.addEventListener("pointerup", sUp); slider.addEventListener("pointercancel", sUp);
    slider.addEventListener("keydown", sKey);
  }

  // ---------- przyciski B, I, ↔ ----------
  const targets = Array.from(el.querySelectorAll("[data-vf-target]"));
  targets.forEach((t) => pin(t, { transition: reduce ? "none" : "font-variation-settings .45s cubic-bezier(.45,0,.55,1)" }));
  // wygląd przycisków idzie wprost na nie, bo reguła button{…} strony wygrałaby z arkuszem o zerowej wadze
  const BTN = "box-sizing:border-box;min-width:26px;height:24px;min-height:auto;margin:0;padding:1px 6px;border:0;border-radius:5px;background:transparent;box-shadow:none;cursor:pointer;font:700 13px/1 Inter,system-ui,sans-serif;letter-spacing:normal;text-transform:none;color:var(--vfs-ink);transition:none";
  const state = { bold: false, italic: false, wide: false };
  const paintTargets = () => targets.forEach((t) => {
    t.style.fontVariationSettings = fvs(state.bold ? o.wght[1] : weightOf(40), state.wide ? o.wdth[1] : o.wdth[0], state.italic ? 1 : 0);
    if (o.italic === "style") t.style.fontStyle = state.italic ? "italic" : "normal";
  });
  const toolbars = [];
  if (o.toolbar) targets.forEach((t) => {
    const bar = document.createElement("vfs-tools");
    bar.className = P + "tools";
    bar.style.cssText = "padding:3px;margin:0 0 .5em"; // odstępy wprost: *{margin:0;padding:0} strony wygrałoby z arkuszem
    [["bold", "B", "Pogrubienie"], ["italic", "I", "Kursywa"], ["wide", "↔", "Szerokość"]].forEach(([key, txt, label]) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.style.cssText = BTN; btn.textContent = txt; btn.setAttribute("aria-label", label); btn.setAttribute("aria-pressed", "false");
      if (key === "italic") btn.style.fontStyle = "italic";
      btn.addEventListener("click", () => { state[key] = !state[key]; btn.setAttribute("aria-pressed", String(state[key])); btn.style.background = state[key] ? o.accent : "transparent"; paintTargets(); });
      bar.appendChild(btn);
    });
    t.parentNode.insertBefore(bar, t);
    toolbars.push(bar);
  });
  paintTargets();

  const ro = new ResizeObserver(() => fit());
  ro.observe(el);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fit());
  paintSlider();
  fit();
  let dead = false;

  return {
    setWeight, // ustaw suwak z kodu (0–100)
    get weight() { return pct; },
    toggle(key) { const btn = toolbars[0] && toolbars[0].children[["bold", "italic", "wide"].indexOf(key)]; if (btn) btn.click(); },
    fit, // dopasuj szerokości jeszcze raz (np. po zmianie treści)
    destroy() {
      if (dead) return;
      dead = true;
      ro.disconnect();
      if (slider) slider.remove();
      toolbars.forEach((b) => b.remove());
      blocks.forEach(({ lines, own }) => { lines.forEach((l) => l.classList.remove(P + "line")); if (own) own.replaceWith(...own.childNodes); });
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { variableFontSliders };
