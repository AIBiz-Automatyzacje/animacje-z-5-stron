/**
 * Kartka do pisania
 * Krzywo leżąca kartka po kliknięciu prostuje się i przybliża, a wtedy można na niej pisać i zmieniać odstępy na żywo.
 *
 * Użycie:
 *   <div id="biurko" style="height:100vh;background:#8a4a1c">
 *     <div data-sheet style="width:600px;height:860px;background:#f6ecd4;box-sizing:border-box;padding:80px">
 *       <div data-sheet-text style="color:#4a3624;font:20px/1.45 Georgia,serif"><h2>Tytuł</h2><p>Pierwszy akapit.</p><p>Drugi akapit.</p></div>
 *     </div>
 *   </div>
 *   <script src="kartka-do-pisania.js"></script>
 *   <script>writingSheet(document.getElementById("biurko"), { onChange: (html) => console.log(html) });</script>
 *
 * Wymagany układ: element z ustaloną wysokością, w nim data-sheet (kartka o stałej szerokości i wysokości w px), w niej data-sheet-text.
 * Tło, które ma się obracać i przybliżać razem z kartką (blat, liście), daj jako dzieci elementu z data-sheet-world i włóż do niego też kartkę.
 * Punkt (0, 0) tego elementu to środek kartki, więc obrazek 2000 na 1400 px ustawiasz na left:-1000px; top:-700px.
 *
 * Tekst to zwykłe contenteditable: działa pisanie, cofanie, schowek (wkleja się sam tekst) i czytnik ekranu. Bezpośrednie dzieci
 * data-sheet-text to akapity, odstępy zmieniają się w akapicie z kursorem. Podwójny klik zaznacza słowo, potrójny zdanie, poczwórny akapit.
 * Po zaznaczeniu pojawia się pigułka B I. Ikony na dolnym pasku przeciąga się w bok: co 4 px jeden krok, z Shift 10 razy szybciej, z Alt 10 razy
 * wolniej; działają też strzałki. Kółko myszy nad paskiem jest domyślnie wyłączone (wheel: true), bo blokuje przewijanie strony.
 * Kończy: przycisk, Escape albo klik poza kartką. Nic nie zapisuje się samo: treść dostajesz w onChange i onClose jako HTML,
 * przed pokazaniem jej innym oczyść ją po swojej stronie. Kopiuje style akapitów inline (line-height, letter-spacing).
 * Kartka skaluje się do wysokości i szerokości elementu, więc na telefonie litery są małe: daj tam węższą kartkę.
 * Przy „ogranicz ruch” kartka prostuje się od razu i nie rusza się za myszą. Zależności: brak.
 */
function writingSheet(el, options) {
  const o = Object.assign(
    {
      duration: 0.9, // czas prostowania w sekundach (w obie strony)
      angle: -11, // obrót leżącej kartki w stopniach
      restScale: 0.7, // wielkość leżącej kartki względem otwartej
      restOffset: [-0.02, 0.065], // przesunięcie leżącej kartki, w ułamkach szerokości i wysokości elementu
      fit: 0.98, // jaką część wysokości elementu zajmuje otwarta kartka
      lean: 6, // pochylenie do tyłu po otwarciu w stopniach
      sway: [3, 2], // przechył za myszą: poziomo i pionowo, w stopniach
      swaySpeed: 3.5, // jak szybko przechył dogania mysz (na sekundę)
      perspective: 1600, // odległość patrzenia w px
      lineHeight: { min: 0.8, max: 3, step: 0.05, start: 1.45 },
      letterSpacing: { min: -10, max: 50, step: 1, start: 0 }, // w procentach wielkości litery
      dragStep: 4, // ile px przeciągania na jeden krok
      wheel: false, // zmiana wartości kółkiem nad ikoną (co 40 px krok); zatrzymuje wtedy przewijanie strony
      openOnSheet: true, // klik w leżącą kartkę też otwiera
      labels: { edit: "Edytuj", done: "Gotowe", line: "Odstęp wierszy", letter: "Odstęp liter", bold: "Pogrubienie", italic: "Pochylenie" },
      onOpen: null, onClose: null, onChange: null, // funkcje; onClose i onChange dostają HTML tekstu
    },
    options || {}
  );
  const sheet = el.querySelector("[data-sheet]"), text = el.querySelector("[data-sheet-text]");
  if (!sheet || !text) { console.warn("writingSheet: w elemencie musi być kartka z data-sheet, a w niej tekst z data-sheet-text."); return { open() {}, close() {}, destroy() {} }; }

  // ---------- style: przegrywają ze stylami strony ----------
  const STYLE = "wsheet-style";
  let st = document.getElementById(STYLE);
  if (!st) {
    st = document.createElement("style"); st.id = STYLE; st.dataset.uses = 0;
    st.textContent = `:where(.wsheet){overflow:hidden;isolation:isolate}
:where(.wsheet-world){position:absolute;left:50%;top:50%;width:0;height:0;transform-origin:0 0}
:where(.wsheet-text){outline:none;caret-color:#1c120a;overflow-wrap:break-word;-webkit-tap-highlight-color:transparent}
:where(.wsheet-text)::selection,:where(.wsheet-text) ::selection{background:rgba(92,150,140,.32)}
:where(.wsheet[data-state=closed]) :where([data-sheet]){cursor:pointer}
:where(.wsheet[data-state=closed]) :where(.wsheet-text){-webkit-user-select:none;user-select:none}
:where(.wsheet-ui){position:absolute;left:0;top:0;z-index:2;display:flex;align-items:center;font:500 14px/1 sans-serif;height:2.472em;padding:0 .2143em;gap:.471em;color:#fff;-webkit-user-select:none;user-select:none;transition:opacity .2s ease-out,filter .2s ease-out,scale .2s ease-out;--wsheet-back:rgba(0,0,0,.2)}
:where(.wsheet-ui[data-off]){opacity:0;filter:blur(4px);pointer-events:none;visibility:hidden;transition:opacity .15s ease-out,filter .15s ease-out,scale .15s ease-out,visibility 0s .15s}
:where(.wsheet-bar[data-off]){scale:.9}
:where(.wsheet-ui button,.wsheet-ui .wsheet-knob){position:relative;display:inline-flex;align-items:center;justify-content:center;gap:.55em;box-sizing:border-box;height:2em;padding:0 1.15em;margin:0;border:0;border-radius:99px;background:#000;color:inherit;font:inherit;white-space:nowrap;cursor:pointer;box-shadow:inset 0 -2px 2px rgba(0,0,0,.25);transition:background-color .15s,color .15s,scale .15s cubic-bezier(.23,1,.32,1)}
:where(.wsheet-ui .wsheet-round){width:2em;padding:0;flex:none}
:where(.wsheet-ui button:hover,.wsheet-ui .wsheet-knob:hover){background:#1f1f1f}
:where(.wsheet-ui button:active){scale:.96}
:where(.wsheet-ui button:focus-visible,.wsheet-ui .wsheet-knob:focus-visible){outline:2px solid #fff;outline-offset:1px}
:where(.wsheet-ui .wsheet-knob){cursor:ew-resize;touch-action:none;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums}
:where(.wsheet-ui .wsheet-knob small){font-size:1em;opacity:.45}
:where(.wsheet-ui button[aria-pressed=true]){background:#fff;color:#1a1a1a;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}
:where(.wsheet-ui button[aria-pressed=true]:hover){background:#d9d9d9}
:where(.wsheet-split){margin-left:.543em}
@media (prefers-reduced-motion:reduce){:where(.wsheet-ui){transition:none}}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;

  // ---------- układ ----------
  const saved = [el, sheet, text].map((n) => [n, n.getAttribute("style")]);
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  let world = el.querySelector("[data-sheet-world]"), made = false;
  if (!world) { world = document.createElement("div"); sheet.replaceWith(world); world.appendChild(sheet); made = true; }
  const worldCss = world.getAttribute("style");
  el.classList.add("wsheet"); world.classList.add("wsheet-world"); text.classList.add("wsheet-text");
  el.dataset.state = "closed";
  Object.assign(sheet.style, { position: "absolute", left: -sheet.offsetWidth / 2 + "px", top: -sheet.offsetHeight / 2 + "px" });
  text.setAttribute("role", "textbox"); text.setAttribute("aria-multiline", "true");
  const pin = document.createElement("i"); // znacznik na górnej krawędzi: tu wisi przycisk „Edytuj”
  pin.style.cssText = "position:absolute;left:58%;top:0;width:0;height:0"; pin.setAttribute("aria-hidden", "true"); sheet.appendChild(pin);

  const ICON = (p) => `<svg viewBox="0 0 16 16" width="1.15em" height="1.15em" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none">${p}</svg>`;
  const L = o.labels, ui = (cls, html) => { const n = document.createElement("div"); n.className = "wsheet-ui " + cls; n.dataset.off = ""; n.innerHTML = html; el.appendChild(n); return n; };
  const edit = ui("wsheet-edit", `<button type="button" class="wsheet-round" tabindex="-1" aria-hidden="true">${ICON('<path d="M9.7 3.6 12.4 6.3 6 12.7l-3.1.4.4-3.1zM8.3 5l2.7 2.7"/>')}</button><button type="button" data-do="open"></button>`);
  const marks = ui("wsheet-marks", `<button type="button" class="wsheet-round" data-do="bold" aria-pressed="false" style="font-family:serif"><b>B</b></button><button type="button" class="wsheet-round" data-do="italic" aria-pressed="false" style="font-family:serif"><i>I</i></button>`);
  const bar = ui("wsheet-bar", `<div class="wsheet-knob" data-knob="line" role="slider" tabindex="0">${ICON('<path d="M2.5 2.8h11M2.5 13.2h11M6.4 6.4 8 4.9l1.6 1.5M6.4 9.6 8 11.1l1.6-1.5"/>')}<span></span></div><div class="wsheet-knob" data-knob="letter" role="slider" tabindex="0">${ICON('<path d="M2.8 2.5v11M13.2 2.5v11M6.4 6.4 4.9 8l1.5 1.6M9.6 6.4 11.1 8 9.6 9.6"/>')}<span></span></div><button type="button" class="wsheet-split" data-do="done"></button><button type="button" class="wsheet-round" data-do="done" tabindex="-1" aria-hidden="true">${ICON('<path d="m3.4 8.6 3 3 6.2-7"/>')}</button>`);
  edit.querySelector("[data-do=open]").textContent = L.edit; bar.querySelector("[data-do=done]").textContent = L.done;
  marks.querySelector("[data-do=bold]").setAttribute("aria-label", L.bold); marks.querySelector("[data-do=italic]").setAttribute("aria-label", L.italic);
  const knobs = { line: bar.querySelector("[data-knob=line]"), letter: bar.querySelector("[data-knob=letter]") };
  knobs.line.setAttribute("aria-label", L.line); knobs.letter.setAttribute("aria-label", L.letter);

  // ---------- wspólne tło pigułek z szyjką między częściami ----------
  function backing(node) {
    const parts = Array.from(node.children).filter((c) => c.tagName !== "svg"), H = node.offsetHeight, s = H / 34.6133, r = H / 2, f = (v) => v.toFixed(2);
    if (!H) return;
    const seg = (x0, x1, necks) => {
      const P = [[5.5191, 0, 10.4344, 2.5835, 13.6033, 6.6071], [14.7599, 8.0757, 17.787, 8.0757, 18.9436, 6.6071], [22.1127, 2.5835, 27.0286, 0, 32.5475, 0]];
      const top = necks.map((x) => { const l = x - 16.27375 * s; return `L${f(l)} 0` + P.map((p) => "C" + p.map((v, i) => f(i % 2 ? v * s : l + v * s)).join(" ")).join(""); });
      const low = necks.map((x) => { const l = x - 16.27375 * s; return `L${f(l + 32.5475 * s)} ${f(H)}` + P.map((p) => "C" + p.map((v, i) => f(i % 2 ? H - v * s : l + (32.5475 - v) * s)).join(" ")).join(""); }).reverse();
      return `M${f(x0 + r)} 0${top.join("")}L${f(x1 - r)} 0A${f(r)} ${f(r)} 0 0 1 ${f(x1 - r)} ${f(H)}${low.join("")}L${f(x0 + r)} ${f(H)}A${f(r)} ${f(r)} 0 0 1 ${f(x0 + r)} 0Z`;
    };
    let d = "", start = 0, necks = [];
    parts.forEach((p, i) => { if (!i) return; const a = parts[i - 1].offsetLeft + parts[i - 1].offsetWidth, b = p.offsetLeft; if (p.classList.contains("wsheet-split")) { d += seg(start, a + 3 * s, necks); start = b - 3 * s; necks = []; } else necks.push((a + b) / 2); });
    d += seg(start, node.offsetWidth, necks);
    let svg = node.querySelector(":scope>svg");
    if (!svg) { svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path")); svg.setAttribute("aria-hidden", "true"); svg.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;z-index:-1"; svg.firstChild.style.cssText = "fill:var(--wsheet-back);stroke:none"; node.prepend(svg); }
    svg.firstChild.setAttribute("d", d);
  }

  // ---------- kamera ----------
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduce && reduce.matches;
  let isOpen = false, k = 0, yaw = 0, pitch = 0, aim = [0, 0], raf = 0, last = 0, W = 1, H = 1, scale = 1;
  const smooth = (t) => t * t * (3 - 2 * t);
  function draw() {
    const e = smooth(k), mix = (a, b) => a + (b - a) * e;
    const s = scale * mix(o.restScale, 1), x = mix(o.restOffset[0] * W, 0), y = mix(o.restOffset[1] * H, 0);
    world.style.transform = `perspective(${o.perspective}px) translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotateX(${(o.lean * e + pitch).toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg) rotateZ(${mix(o.angle, 0).toFixed(3)}deg) scale(${s.toFixed(5)})`;
  }
  function layout() {
    W = el.clientWidth; H = el.clientHeight; if (!W || !H) return;
    scale = Math.min((H * o.fit) / sheet.offsetHeight, (W * 0.96) / sheet.offsetWidth);
    draw();
    [edit, marks, bar].forEach(backing);
    bar.style.transform = `translate(${(W - bar.offsetWidth) / 2}px,${H - bar.offsetHeight - 24}px)`;
    placeEdit(); placeMarks();
  }
  function placeEdit() { const b = el.getBoundingClientRect(), p = pin.getBoundingClientRect(); edit.style.transform = `translate(${Math.max(4, Math.min(W - edit.offsetWidth - 4, p.left - b.left - edit.offsetWidth / 2)).toFixed(1)}px,${Math.max(4, p.top - b.top - edit.offsetHeight - 14).toFixed(1)}px)`; }
  function frame(now) {
    raf = 0; const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    const to = isOpen ? 1 : 0, dir = Math.sign(to - k);
    k = still() ? to : dir > 0 ? Math.min(1, k + dt / o.duration) : dir < 0 ? Math.max(0, k - dt / o.duration) : k;
    const q = 1 - Math.exp(-o.swaySpeed * dt), ax = isOpen && !still() ? aim[0] : 0, ay = isOpen && !still() ? aim[1] : 0;
    yaw += (ax - yaw) * q; pitch += (ay - pitch) * q;
    draw(); placeMarks();
    if (k === 0) { if ("off" in edit.dataset) { placeEdit(); delete edit.dataset.off; } }
    const moving = k !== to || Math.abs(ax - yaw) > 0.004 || Math.abs(ay - pitch) > 0.004;
    if (moving && visible) raf = requestAnimationFrame(frame); else last = 0;
  }
  let visible = true;
  const wake = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

  // ---------- akapity i odstępy ----------
  const block = (node) => { while (node && node.parentNode !== text) node = node.parentNode; return node && node.nodeType === 1 ? node : null; };
  let caret = null; // ostatnie zaznaczenie w tekście, żeby pasek działał także po kliknięciu w niego
  function chosen() {
    if (caret && text.contains(caret.commonAncestorContainer)) { const list = Array.from(text.children).filter((b) => caret.intersectsNode(b)); if (list.length) return list; }
    return text.lastElementChild ? [text.lastElementChild] : [];
  }
  const value = { line: o.lineHeight.start, letter: o.letterSpacing.start }, LIMIT = { line: o.lineHeight, letter: o.letterSpacing };
  function read() {
    const b = chosen()[0]; if (!b) return; const cs = getComputedStyle(b), size = parseFloat(cs.fontSize);
    value.line = b.style.lineHeight ? parseFloat(b.style.lineHeight) : cs.lineHeight === "normal" ? 1.2 : parseFloat(cs.lineHeight) / size;
    value.letter = cs.letterSpacing === "normal" ? 0 : (parseFloat(cs.letterSpacing) / size) * 100;
    show();
  }
  function show() {
    const l = (Math.round(value.line * 100) / 100).toFixed(2).replace(".", ","), c = Math.round(value.letter * 10) / 10;
    knobs.line.querySelector("span").textContent = l;
    knobs.letter.querySelector("span").innerHTML = `${(c < 0 ? "-" : "") + String(Math.abs(c)).replace(".", ",").padStart(2, "0")} <small>%</small>`;
    Object.keys(knobs).forEach((n) => { knobs[n].setAttribute("aria-valuemin", LIMIT[n].min); knobs[n].setAttribute("aria-valuemax", LIMIT[n].max); knobs[n].setAttribute("aria-valuenow", Math.round(value[n] * 100) / 100); });
  }
  function change(name, steps) {
    const lim = LIMIT[name], v = Math.max(lim.min, Math.min(lim.max, Math.round((value[name] + steps * lim.step) * 1000) / 1000));
    if (v === value[name]) return; value[name] = v;
    chosen().forEach((b) => { if (name === "line") b.style.lineHeight = String(v); else b.style.letterSpacing = v / 100 + "em"; });
    show(); placeMarks(); changed();
  }
  const changed = () => { if (o.onChange) o.onChange(text.innerHTML); };

  // przeciąganie ikony: droga myszy zamienia się na kroki
  let pull = null;
  const factor = (e) => (e.shiftKey ? 10 : e.altKey ? 0.1 : 1);
  const onKnobDown = (e) => { const n = e.target.closest("[data-knob]"); if (!n || !isOpen) return; e.preventDefault(); pull = { name: n.dataset.knob, x: e.clientX, rest: 0 }; n.setPointerCapture(e.pointerId); };
  const onKnobMove = (e) => { if (!pull) return; pull.rest += (e.clientX - pull.x) / o.dragStep; pull.x = e.clientX; const n = Math.trunc(pull.rest); if (n) { pull.rest -= n; change(pull.name, n * factor(e)); } };
  const onKnobUp = () => { pull = null; };
  const onKnobKey = (e) => { const n = e.target.closest && e.target.closest("[data-knob]"), s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (n && s) { e.preventDefault(); change(n.dataset.knob, s * factor(e)); } };
  let roll = 0;
  const onKnobWheel = (e) => { const n = e.target.closest("[data-knob]"); if (!n || !isOpen) return; e.preventDefault(); roll -= e.deltaY; const s = Math.trunc(roll / 40); if (s) { roll -= s * 40; change(n.dataset.knob, s * factor(e)); } };

  // ---------- zaznaczenie i pigułka B I ----------
  let down = false;
  const live = () => { const s = window.getSelection(); return s.rangeCount && text.contains(s.anchorNode) && text.contains(s.focusNode) ? s : null; };
  function placeMarks() {
    const s = isOpen && !down ? live() : null, on = s && !s.isCollapsed && String(s).trim();
    if (!on) { marks.dataset.off = ""; return; }
    const r = document.createRange(); r.setStart(s.focusNode, s.focusOffset); r.collapse(true);
    let q = r.getClientRects()[0]; const all = s.getRangeAt(0).getClientRects(); q = q || all[all.length - 1]; if (!q) return;
    const topY = all.length ? Math.min(q.top, all[0].top) : q.top; // nad pierwszym wierszem, żeby nie zasłaniać zaznaczenia
    const b = el.getBoundingClientRect(), fresh = "off" in marks.dataset;
    if (fresh) { marks.style.transition = "none"; }
    marks.style.transform = `translate(${Math.max(4, Math.min(W - marks.offsetWidth - 4, q.left - b.left - marks.offsetWidth / 2)).toFixed(1)}px,${Math.max(4, topY - b.top - marks.offsetHeight - 6).toFixed(1)}px)`;
    if (fresh) { void marks.offsetWidth; marks.style.transition = ""; delete marks.dataset.off; }
    ["bold", "italic"].forEach((c) => { let v = false; try { v = document.queryCommandState(c); } catch (_) {} if (!v) { let n = s.getRangeAt(0).startContainer; if (n.nodeType === 1 && n.childNodes[s.getRangeAt(0).startOffset]) n = n.childNodes[s.getRangeAt(0).startOffset]; const p = n.nodeType === 1 ? n : n.parentElement, cs = getComputedStyle(p); v = c === "bold" ? +cs.fontWeight >= 600 : cs.fontStyle === "italic"; } marks.querySelector(`[data-do=${c}]`).setAttribute("aria-pressed", String(v)); });
  }
  const onSelection = () => { if (!isOpen) return; const s = live(); if (s) { caret = s.getRangeAt(0).cloneRange(); read(); } placeMarks(); };
  function format(cmd) {
    if (!isOpen) return; text.focus({ preventScroll: true });
    if (caret) { const s = window.getSelection(); if (!live()) { s.removeAllRanges(); s.addRange(caret); } }
    document.execCommand(cmd); placeMarks(); changed();
  }
  // potrójny klik: zdanie, poczwórny: akapit
  function grab(e) {
    if (!isOpen || e.detail < 3 || e.button) return;
    const s = live(), b = s && block(s.focusNode); if (!b) return; e.preventDefault();
    const all = b.textContent, pre = document.createRange(); pre.selectNodeContents(b); pre.setEnd(s.focusNode, s.focusOffset);
    let from = 0, to = all.length; const at = pre.toString().length;
    if (e.detail === 3) { const re = /[^.!?…]+[.!?…]*\s*/g; for (let m = re.exec(all); m; m = re.exec(all)) if (at >= m.index && at <= m.index + m[0].length) { from = m.index; to = m.index + m[0].trimEnd().length; if (at < m.index + m[0].length) break; } }
    const point = (n) => { const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let t = w.nextNode(), left = n; while (t && left > t.length) { left -= t.length; const next = w.nextNode(); if (!next) break; t = next; } return t ? [t, Math.min(left, t.length)] : [b, 0]; };
    s.setBaseAndExtent(...point(from), ...point(to));
  }

  // ---------- otwieranie i zamykanie ----------
  function open(how) {
    if (isOpen) return; isOpen = true; el.dataset.state = "open"; edit.dataset.off = ""; delete bar.dataset.off;
    text.contentEditable = "true"; try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (_) {}
    read(); wake();
    if (!how || how.focus !== false) {
      text.focus({ preventScroll: true });
      const r = document.createRange(), end = text.lastElementChild || text; r.selectNodeContents(end); r.collapse(false); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    }
    if (o.onOpen) o.onOpen();
  }
  function close() {
    if (!isOpen) return; isOpen = false; el.dataset.state = "closed"; bar.dataset.off = ""; marks.dataset.off = ""; aim = [0, 0];
    text.contentEditable = "false"; if (live()) window.getSelection().removeAllRanges(); if (text.contains(document.activeElement) || text === document.activeElement) text.blur();
    wake(); if (o.onClose) o.onClose(text.innerHTML);
  }

  // ---------- zdarzenia ----------
  const onClick = (e) => {
    const b = e.target.closest("[data-do]"), what = b && b.dataset.do;
    if (what === "open" || e.target.closest(".wsheet-edit")) open(); else if (what === "done") close(); else if (what) format(what);
    else if (!isOpen && o.openOnSheet && sheet.contains(e.target)) open();
  };
  const onDown = (e) => {
    if (e.target.closest(".wsheet-ui")) { if (e.target.closest("button")) e.preventDefault(); return; } // nie gub zaznaczenia
    if (isOpen && !sheet.contains(e.target)) { close(); return; }
    down = text.contains(e.target); if (down) placeMarks();
  };
  const onOutside = (e) => { if (isOpen && !el.contains(e.target)) close(); };
  const onUp = () => { if (down) { down = false; placeMarks(); } };
  const onMove = (e) => { if (!isOpen || e.pointerType === "touch") return; const b = el.getBoundingClientRect(); aim = [((e.clientX - b.left) / b.width - 0.5) * 2 * o.sway[0], -((e.clientY - b.top) / b.height - 0.5) * 2 * o.sway[1]]; wake(); };
  const onKey = (e) => { if (e.key === "Escape" && isOpen) { e.preventDefault(); close(); const b = edit.querySelector("[data-do=open]"); if (b) b.focus({ preventScroll: true }); } };
  const onPaste = (e) => { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain")); };
  const onInput = () => { if (!text.firstElementChild) { const p = document.createElement("p"); p.innerHTML = text.textContent ? "" : "<br>"; while (text.firstChild) p.appendChild(text.firstChild); text.appendChild(p); const r = document.createRange(); r.selectNodeContents(p); r.collapse(false); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } changed(); };
  const links = [[el, "click", onClick], [el, "pointerdown", onDown], [el, "mousedown", grab], [document, "pointerdown", onOutside], [window, "pointerup", onUp], [el, "pointermove", onMove], [document, "keydown", onKey], [text, "paste", onPaste], [text, "input", onInput], [document, "selectionchange", onSelection],
    [bar, "pointerdown", onKnobDown], [bar, "pointermove", onKnobMove], [bar, "pointerup", onKnobUp], [bar, "pointercancel", onKnobUp], [bar, "keydown", onKnobKey]];
  links.forEach(([n, t, f]) => n.addEventListener(t, f));
  if (o.wheel) bar.addEventListener("wheel", onKnobWheel, { passive: false });
  const ro = new ResizeObserver(layout); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  text.contentEditable = "false"; read(); layout(); delete edit.dataset.off;
  if (document.fonts) document.fonts.ready.then(() => { if (el.classList.contains("wsheet")) { read(); layout(); } });

  return {
    /** otwórz kartkę; open({ focus: false }) nie przenosi kursora do tekstu */
    open, close, format,
    /** zmień odstęp o tyle kroków: nudge("line", 3), nudge("letter", -2) */
    nudge: change,
    get isOpen() { return isOpen; },
    get html() { return text.innerHTML; },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      links.forEach(([n, t, f]) => n.removeEventListener(t, f)); bar.removeEventListener("wheel", onKnobWheel);
      [edit, marks, bar, pin].forEach((n) => n.remove());
      text.removeAttribute("contenteditable"); text.removeAttribute("role"); text.removeAttribute("aria-multiline"); text.classList.remove("wsheet-text");
      world.classList.remove("wsheet-world"); if (made) { world.replaceWith(sheet); } else if (worldCss === null) world.removeAttribute("style"); else world.setAttribute("style", worldCss);
      saved.forEach(([n, css]) => (css === null ? n.removeAttribute("style") : n.setAttribute("style", css)));
      el.classList.remove("wsheet"); delete el.dataset.state;
      st.dataset.uses = +st.dataset.uses - 1; if (st.dataset.uses < 1) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { writingSheet };
