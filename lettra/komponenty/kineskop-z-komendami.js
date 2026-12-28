/**
 * Kineskop z komendami
 * Stary telewizor, na którym naprawdę można pisać: klawisze na modelu klawiatury się wciskają, a niektóre słowa uruchamiają efekty ekranu.
 *
 * Użycie:
 *   <div id="ekran" style="height:100vh"></div>
 *   <script src="kineskop-z-komendami.js"></script>
 *   <script>crtTerminal(document.getElementById("ekran"), { heading: ["Napisz coś", "i wciśnij Enter."] });</script>
 *
 * Element musi mieć wysokość. Kliknięcie sceny (albo Tab) ustawia kursor w ukrytym polu tekstowym i dopiero wtedy klawiatura
 * pisze na ekranie, więc strona nie traci swoich skrótów ani przewijania. Na telefonie wysuwa się zwykła klawiatura.
 *
 * Wbudowane komendy (bez rozróżniania wielkości liter i polskich znaków): tęcza, drgaj, śnieg, zgaś, hop, cześć, pomoc, czyść.
 * Własne dodajesz opcją commands: { "kawa": { effect: "rainbow", reply: "Już się parzy." }, "tęcza": null } (null usuwa wbudowaną).
 *   effect: "rainbow" pasy tęczy 2 s, "wobble" drżenie 1,2 s, "static" śnieg 0,8 s, "off" wyłączenie w kreskę i powrót 2 s,
 *           "hop" podskok znaku, "type" odpowiedź pisana klawisz po klawiszu, "clear" czyszczenie, "help" lista komend.
 *   reply:  odpowiedź pod spodem (tekst) albo funkcja (wpisany_tekst) => tekst.
 * Każdy zatwierdzony wiersz trafia do onEnter(tekst). Tęcza i śnieg przechodzą też po małych telewizorach.
 *
 * Obraz znaku w tle ekranu (opcja mark) to funkcja (ctx, szer, wys, nr_klatki), rysowana 4 razy na sekundę.
 * Ekrany boczne (opcja side, najwyżej 4): płótno, obrazek, wideo albo funkcja (ctx, szer, wys, czas). Obrazek z innej domeny wymaga
 * CORS, a ze strony otwartej z dysku (file://) przeglądarka go nie wpuści. Bez wpisu ekran boczny pokazuje obraz kontrolny.
 *
 * Telewizor, klawiatura i biurko są narysowane kodem (WebGL2), jeden kontekst na scenę. Bez WebGL2 zostaje działający
 * terminal na zwykłym płótnie w prostej ramce, bez efektów. Przy „ogranicz ruch” można pisać i dostawać odpowiedzi, a efekty są wyłączone.
 * Na wąskim ekranie kamera cofa się tak, żeby główny telewizor zmieścił się w całości.
 *
 * Zależności: brak. Jeden plik.
 */
function crtTerminal(root, options) {
  const o = Object.assign(
    {
      heading: ["Napisz coś", "i wciśnij Enter."], // wiersze nagłówka na ekranie
      headingFont: "Georgia, serif", // krój nagłówka
      font: "ui-monospace, Menlo, Consolas, monospace", // krój o stałej szerokości
      color: "#ffedd2", // litery i ich poświata
      screen: "#1b2a33", // tło ekranu
      commands: {}, // własne komendy, opis wyżej
      mark: null, // znak w tle ekranu
      side: [], // treść bocznych telewizorów
      label: "Terminal: napisz komendę i wciśnij Enter", // opis pola dla czytników ekranu
      maxLength: 60, // najdłuższy wiersz
      scanlines: 92, // linie na wysokość ekranu
      scanlineStrength: 0.3,
      noiseCells: 166, // drobność ziarna ekranu, zmienia się 5 razy na sekundę
      noiseStrength: 0.035,
      band: 0.25, // siła wędrującego pasa
      distortion: 0.088, // beczkowate wygięcie
      vignette: 1.09, // przyciemnienie rogów
      flicker: 0.021,
      grain: 0.1, // ziarno całego kadru (na ekranach dwa razy mocniejsze)
      tilt: 7, // o ile stopni sterta pochyla się za myszą (0 = wcale)
      props: true, // boczne telewizory, lampa, książki, kubek, doniczka
      main: "#683a1c", // kolor obudowy
      zoom: 1, // przybliżenie kadru
      maxDpr: 1.75, // górna granica gęstości obrazu
      onEnter: null, // (tekst) po wciśnięciu Enter
    },
    options || {}
  );
  if (!root) { console.warn("crtTerminal: nie ma elementu, w którym mam ustawić telewizor."); return null; }
  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const plain = (s) => s.toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim(); // bez polskich znaków

  // ---------- style, które zawsze przegrywają ze stylami strony ----------
  let style = document.getElementById("crtt-style");
  if (!style) {
    style = document.createElement("style"); style.id = "crtt-style";
    style.textContent = `:where(.crtt-root){position:relative;overflow:hidden;background-color:#0b0a08;cursor:text}
:where(.crtt-canvas){position:absolute;inset:0;width:100%;height:100%;display:block}
:where(.crtt-input){position:absolute;left:30%;top:45%;width:40%;height:2em;margin:0;padding:0;border:0;opacity:0;font-size:16px;pointer-events:none}
:where(.crtt-log){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
:where(.crtt-plain){position:absolute;inset:0;margin:auto;width:min(86%,92vmin);aspect-ratio:1.2;padding:3vmin;box-sizing:border-box;border-radius:3vmin;background:#8a3c17}
:where(.crtt-plain canvas){display:block;width:100%;height:100%;border-radius:4%}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = Number(style.dataset.uses || 0) + 1; root.classList.add("crtt-root");
  const dropStyle = () => { const n = Number(style.dataset.uses) - 1; style.dataset.uses = n; if (n < 1) style.remove(); };

  // ---------- terminal: tekst, komendy, ukryte pole ----------
  const builtIn = {
    "tęcza": { effect: "rainbow", reply: "wszystkie kolory naraz." }, "drgaj": { effect: "wobble", reply: "*łup*" }, "śnieg": { effect: "static", reply: "kszszsz…" }, "zgaś": { effect: "off", reply: "dobranoc." },
    "hop": { effect: "hop", reply: "hop!" }, "cześć": { effect: "type", reply: "cześć, miło cię widzieć" }, "pomoc": { effect: "help" }, "czyść": { effect: "clear" },
  };
  const commands = new Map(); for (const [k, v] of Object.entries(Object.assign({}, builtIn, o.commands))) if (v) commands.set(plain(k), Object.assign({ name: k }, v));
  const lines = []; let current = "", clock = 0, lastKey = -9, hopAt = -9, screenDirty = true;
  const fx = {}; // działające efekty: nazwa → chwila startu
  const LEN = { rainbow: 2, wobble: 1.2, static: 0.8, off: 2 };
  const input = document.createElement("input"); input.className = "crtt-input"; input.type = "text"; input.maxLength = o.maxLength; input.setAttribute("aria-label", o.label);
  for (const [k, v] of [["autocomplete", "off"], ["autocapitalize", "off"], ["autocorrect", "off"], ["spellcheck", "false"], ["enterkeyhint", "enter"]]) input.setAttribute(k, v);
  const log = document.createElement("div"); log.className = "crtt-log"; log.setAttribute("role", "log"); log.setAttribute("aria-live", "polite");
  const say = (text) => { lines.push({ t: text, out: true }); const p = document.createElement("p"); p.textContent = text; log.appendChild(p); while (log.childNodes.length > 12) log.firstChild.remove(); };
  const changed = () => { screenDirty = true; lastKey = clock; wake(); };

  function enter() {
    const text = current; lines.push({ t: text }); current = ""; input.value = ""; const c = commands.get(plain(text));
    if (c) {
      const reply = typeof c.reply === "function" ? c.reply(text) : c.reply;
      if (c.effect === "clear") lines.length = 0;
      else if (c.effect === "help") say([...commands.values()].map((x) => x.name).join(", "));
      else if (c.effect === "type" && reply && !reduce) typeOut(reply, 140);
      else if (reply) say(reply);
      if (LEN[c.effect] && !reduce) fx[c.effect] = clock;
      if (c.effect === "hop" && !reduce) hopAt = clock;
    }
    while (lines.length > 60) lines.shift();
    if (o.onEnter) o.onEnter(text); changed();
  }

  // klawisze modelu klawiatury: 5 rzędów po układzie QWERTY
  const KEYS = [], byCode = {};
  [["Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace", { Backspace: 1.7 }], ["Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash", { Tab: 1.4, Backslash: 1.3 }], ["CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter", { CapsLock: 1.7, Enter: 2 }], ["ShiftLeft KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight", { ShiftLeft: 2.2, ShiftRight: 2.5 }], ["ControlLeft AltLeft Space AltRight ControlRight", { ControlLeft: 1.6, AltLeft: 1.6, Space: 7.5, AltRight: 1.6, ControlRight: 2.4 }]].forEach(([row, wide], r) => {
    const codes = row.split(" "), total = codes.reduce((a, c) => a + (wide[c] || 1), 0); let x = -0.62;
    codes.forEach((c) => { const w = ((wide[c] || 1) / total) * 1.24; byCode[c] = KEYS.length; KEYS.push({ x: x + w / 2, w, row: r, dark: (wide[c] || 0) > 1 && c !== "Space" }); x += w; });
  });
  const keyDown = new Float32Array(64), keyGoal = new Float32Array(64), keyUntil = new Float32Array(64);
  const press = (code, ms) => { const i = byCode[code]; if (i == null) return; keyGoal[i] = 1; keyUntil[i] = ms ? clock + ms / 1000 : 1e9; wake(); };
  const codeOf = (ch) => { const c = plain(ch); return /[a-z]/.test(c) ? "Key" + c.toUpperCase() : /\d/.test(c) ? "Digit" + c : { "": "Space", ",": "Comma", ".": "Period", "!": "Digit1", "?": "Slash", "-": "Minus" }[c] || "Space"; };
  const onDown = (e) => { press(e.code); if (e.key === "Enter") { e.preventDefault(); enter(); } }, onUp = (e) => { const i = byCode[e.code]; if (i != null) keyGoal[i] = 0; };
  const onInput = () => { const v = input.value.slice(0, o.maxLength); if (v.length > current.length) press(codeOf(v[v.length - 1]), 130); current = v; changed(); };
  const onBlur = () => { keyGoal.fill(0); screenDirty = true; wake(); }, onFocus = () => { screenDirty = true; lastKey = clock; wake(); };
  const onTap = (e) => { if (e.target.closest && e.target.closest("a,button,input,textarea,select") && e.target !== input) return; if (e.type === "pointerdown") { e.preventDefault(); input.focus({ preventScroll: true }); } };
  root.append(input, log); input.addEventListener("keydown", onDown); input.addEventListener("keyup", onUp); input.addEventListener("input", onInput); input.addEventListener("blur", onBlur); input.addEventListener("focus", onFocus); root.addEventListener("pointerdown", onTap);

  // pisanie bez udziału użytkownika (pokaz albo komenda "type")
  const timers = new Set(); const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); };
  let typing = 0, busy = false;
  function typeText(text, ms) { const id = ++typing; busy = true; return new Promise((done) => { let i = 0; const step = () => { if (id !== typing || dead) return done(false); if (i >= text.length) { busy = false; return done(true); } const ch = text[i++]; if (ch === "\n") { press("Enter", 130); enter(); } else { press(codeOf(ch), 130); current = (current + ch).slice(0, o.maxLength); input.value = current; changed(); } later(step, ms); }; step(); }); }
  function typeOut(text, ms) { const line = { t: "", out: true }; lines.push(line); let i = 0; const step = () => { if (dead) return; if (i >= text.length) { const p = document.createElement("p"); p.textContent = text; log.appendChild(p); return; } press(codeOf(text[i]), 130); line.t += text[i++]; changed(); later(step, ms); }; step(); }

  let dead = false, hoverGlow = 0, hovering = false, lastBlink = -1, lastMark = -1, markPen = null;
  const term = document.createElement("canvas").getContext("2d"), TW = 1000, TH = 833; term.canvas.width = TW; term.canvas.height = TH;
  function drawTerminal() { // zwykłe płótno 1000 x 833, potem trafia na wypukłą szybę
    const c = term, M = 90, S = 42, LH = 46; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.shadowBlur = 0; c.fillStyle = o.screen; c.fillRect(0, 0, TW, TH);
    const hop = clock - hopAt < 0.45 ? Math.sin(((clock - hopAt) / 0.45) * Math.PI) * 60 : 0;
    if (o.mark) { if (!markPen) { markPen = document.createElement("canvas").getContext("2d"); markPen.canvas.width = TW; markPen.canvas.height = TH; } markPen.clearRect(0, 0, TW, TH); markPen.save(); o.mark(markPen, TW, TH, reduce ? 0 : Math.floor(clock / 0.25)); markPen.restore(); c.globalAlpha = 0.27; c.drawImage(markPen.canvas, 0, -hop); c.globalAlpha = 1; }
    c.fillStyle = o.color; c.shadowColor = o.color; c.textBaseline = "alphabetic"; c.textAlign = "left";
    let hs = 104; for (const h of o.heading) { c.font = `${hs}px ${o.headingFont}`; hs = Math.min(hs, (hs * (TW - 2 * M)) / Math.max(1, c.measureText(h).width)); } c.font = `${hs}px ${o.headingFont}`; c.shadowBlur = 18; o.heading.forEach((h, i) => c.fillText(h, M, 105 + hs * 0.72 + i * hs * 1.02));
    const top = 105 + hs * 1.02 * o.heading.length + 62, rows = []; c.font = `600 ${S}px ${o.font}`; const cw = c.measureText("m").width, per = Math.max(4, Math.floor((TW - 2 * M) / cw));
    const wrap = (text, out) => { while (text.length > per) { let at = text.lastIndexOf(" ", per); if (at < per * 0.4) at = per; rows.push({ t: text.slice(0, at), out }); text = (out ? "  " : "") + text.slice(at).trimStart(); } rows.push({ t: text, out }); };
    lines.forEach((l) => wrap((l.out ? "  " : "> ") + l.t, l.out)); wrap("> " + current); const caret = rows[rows.length - 1]; if (caret.t.length >= per) rows.push({ t: "" });
    const fit = Math.max(1, Math.floor((TH - top - 40) / LH)), shown = rows.slice(-fit), last = shown.length - 1;
    shown.forEach((r, i) => { c.globalAlpha = r.out ? 0.6 : 1; c.shadowBlur = r.out ? 8 : 18; c.fillText(r.t, M, top + i * LH); });
    if (reduce || clock - lastKey < 0.5 || Math.floor((clock - lastKey) / 0.5) % 2 === 0) { c.globalAlpha = 1; c.shadowBlur = 10 + 20 * hoverGlow; c.fillRect(M + shown[last].t.length * cw + 3, top + last * LH - S * 0.78, cw * 0.95, S * 0.98); }
    c.globalAlpha = 1; c.shadowBlur = 0; return c.canvas;
  }

  // ---------- treść bocznych ekranów ----------
  const testCard = (n) => (c, w, h) => { ["#d8d2c4", "#d9a441", "#3f8f8a", "#4f8f4a", "#a5528a", "#b9452f", "#2f4a8a"].forEach((k, i) => { c.fillStyle = k; c.fillRect((i * w) / 7, 0, w / 7 + 1, h * 0.72); }); c.fillStyle = "#1a1a1a"; c.fillRect(0, h * 0.72, w, h * 0.28); c.fillStyle = "#f3ecdc"; c.font = `700 ${h * 0.18}px sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(n), w / 2, h * 0.86); };
  const isFn = (s) => typeof s === "function", sizeOf = (s) => [s.videoWidth || s.naturalWidth || s.width || 1, s.videoHeight || s.naturalHeight || s.height || 1];
  const pics = Array.from({ length: 5 }, (_, i) => ({ src: i ? o.side[i - 1] || testCard(i) : null, dirty: true, last: -1 })), pens = [];
  function paint(i, src, w, h, time) {
    if (i === 0) return drawTerminal(); const c = pens[i] || (pens[i] = document.createElement("canvas").getContext("2d"));
    if (c.canvas.width !== w || c.canvas.height !== h) { c.canvas.width = w; c.canvas.height = h; }
    if (isFn(src)) { c.save(); src(c, w, h, time); c.restore(); return c.canvas; }
    const [sw, sh] = sizeOf(src), k = Math.max(w / sw, h / sh); c.fillStyle = "#000"; c.fillRect(0, 0, w, h); try { if (sw > 1) c.drawImage(src, (w - sw * k) / 2, (h - sh * k) / 2, sw * k, sh * k); } catch (e) { /* obrazek jeszcze się wczytuje */ } return c.canvas;
  }

  const canvas = document.createElement("canvas"); canvas.className = "crtt-canvas"; canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
  const cleanInput = () => { dead = true; timers.forEach(clearTimeout); root.removeEventListener("pointerdown", onTap); input.remove(); log.remove(); root.classList.remove("crtt-root"); dropStyle(); };
  let raf = 0, seen = true, frame = null, still = null; // still: narysuj raz, bez pętli
  function wake() { if (dead) return; if (still) { still(); return; } if (frame && !raf && seen) raf = requestAnimationFrame(frame); }
  const api = { type: (text, ms = 110) => typeText(text, ms), stop() { if (!busy) return; busy = false; typing++; current = input.value = ""; changed(); }, // przerywa pisanie i czyści niedokończony wiersz
    run(word) { current = word; enter(); }, focus: () => input.focus({ preventScroll: true }), clear() { lines.length = 0; changed(); } };
  if (!gl) { // bez WebGL2: ten sam terminal na zwykłym płótnie
    const box = document.createElement("div"); box.className = "crtt-plain"; box.appendChild(term.canvas); root.appendChild(box); let id = 0;
    const loop = () => { clock = performance.now() / 1000; drawTerminal(); }; if (reduce) still = loop; else id = setInterval(loop, 250); loop(); const seenLine = changed; void seenLine;
    return Object.assign(api, { destroy() { clearInterval(id); box.remove(); cleanInput(); } });
  }
  root.insertBefore(canvas, root.firstChild);

  // ---------- macierze (kolumnami, jak w WebGL) ----------
  const mul = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) r[c * 4 + i] = a[i] * b[c * 4] + a[4 + i] * b[c * 4 + 1] + a[8 + i] * b[c * 4 + 2] + a[12 + i] * b[c * 4 + 3]; return r; };
  const pose = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { // przesunięcie · obrót Y · X · Z · skala
    const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
    return new Float32Array([(c * e + d * b * f) * s, a * f * s, (-d * e + c * b * f) * s, 0, (-c * f + d * b * e) * s, a * e * s, (d * f + c * b * e) * s, 0, d * a * s, -b * s, c * a * s, 0, x, y, z, 1]);
  };
  const point = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
  const dir = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const look = (eye, at, up = [0, 1, 0]) => { const z = norm(sub(eye, at)), x = norm(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * eye[0] + x[1] * eye[1] + x[2] * eye[2]), -(y[0] * eye[0] + y[1] * eye[1] + y[2] * eye[2]), -(z[0] * eye[0] + z[1] * eye[1] + z[2] * eye[2]), 1]); };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
  const ortho = (w, h, n, f) => new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [((n >> 16) / 255) ** 2.2, (((n >> 8) & 255) / 255) ** 2.2, ((n & 255) / 255) ** 2.2]; }; // od razu w świetle liniowym

  // ---------- budowanie brył ----------
  // Rodzaje powierzchni: 0 plastik, 1 drewno, 2 wnętrze ramy (łapie blask ekranu), 3 papier, 4 żarówka, 5 matowa ceramika, 6 liść
  function mesh() {
    const v = [], M = { m: pose(0, 0, 0), col: [1, 1, 1], mat: 0 };
    const put = (p, n, e) => { const q = point(M.m, p), k = norm(dir(M.m, n)); v.push(q[0], q[1], q[2], k[0], k[1], k[2], M.col[0], M.col[1], M.col[2], M.mat, e || 0); };
    M.use = (c, mat) => { M.col = typeof c === "string" ? hex(c) : c; M.mat = mat || 0; return M; };
    M.at = (x, y, z, rx, ry, rz) => { M.m = pose(x, y, z, rx, ry, rz); return M; };
    M.quad = (a, b, c, d, n, ea, eb) => { put(a, n[0], ea); put(b, n[1], ea); put(c, n[2], eb); put(a, n[0], ea); put(c, n[2], eb); put(d, n[3], eb); };
    // pierścienie punktów połączone w powłokę. rings: [{pts, sharp, col, mat, e}], normalne wygładzane, chyba że sharp
    M.shell = (rings, capA, capB) => {
      const N = rings[0].pts.length, bands = [];
      for (let i = 0; i + 1 < rings.length; i++) bands.push(rings[i].pts.map((p, j) => { const q = rings[i].pts, r = rings[i + 1].pts, big = Math.hypot(...sub(q[(j + 1) % N], q[(j + N - 1) % N])) > 1e-6 ? q : r; return norm(cross(sub(big[(j + 1) % N], big[(j + N - 1) % N]), sub(r[j], p))); }));
      const nAt = (i, j, b) => { const other = b === i ? i - 1 : i; return rings[i].sharp || other < 0 || other >= bands.length ? bands[b][j] : norm(add(bands[b][j], bands[other][j])); };
      for (let i = 0; i + 1 < rings.length; i++) {
        const R = rings[i], S = rings[i + 1]; if (R.col) M.col = typeof R.col === "string" ? hex(R.col) : R.col; if (R.mat != null) M.mat = R.mat;
        for (let j = 0; j < N; j++) { const k = (j + 1) % N; M.quad(R.pts[j], R.pts[k], S.pts[k], S.pts[j], [nAt(i, j, i), nAt(i, k, i), nAt(i + 1, k, i), nAt(i + 1, j, i)], R.e, S.e); }
      }
      for (const [on, R, s] of [[capA, rings[0], -1], [capB, rings[rings.length - 1], 1]]) if (on) {
        const c = R.pts.reduce((a, p) => add(a, p, 1 / N), [0, 0, 0]); let n = norm(cross(sub(R.pts[1], R.pts[0]), sub(c, R.pts[0]))); if (s < 0) n = n.map((x) => -x);
        for (let j = 0; j < N; j++) { const a = R.pts[j], b = R.pts[(j + 1) % N]; put(s > 0 ? a : b, n, R.e); put(s > 0 ? b : a, n, R.e); put(c, n, 0); }
      }
      return M;
    };
    const rr = (x, y, w, h, r, z, seg = 5) => { // zaokrąglony prostokąt w płaszczyźnie z
      const pts = []; r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4);
      [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]].forEach(([sx, sy, a]) => { for (let i = 0; i <= seg; i++) { const t = ((a + (90 * i) / seg) * Math.PI) / 180; pts.push([x + sx * (w / 2 - r) + Math.cos(t) * r, y + sy * (h / 2 - r) + Math.sin(t) * r, z]); } });
      return pts;
    };
    M.rr = rr;
    M.box = (x, y, z, w, h, d, r = 0.02, corner = r) => { // pudełko z fazą r i zaokrągleniem narożników
      const R = [], s = 3; for (let i = 0; i <= s; i++) { const a = (i / s) * Math.PI * 0.5, k = r * (1 - Math.sin(a)); R.push({ pts: rr(x, y, w - 2 * k, h - 2 * k, Math.max(corner - k, 0.002), z - d / 2 + r * (1 - Math.cos(a)), 3), e: i === 1 || i === 2 ? 1 : 0.25 }); }
      for (let i = s; i >= 0; i--) { const a = (i / s) * Math.PI * 0.5, k = r * (1 - Math.sin(a)); R.push({ pts: rr(x, y, w - 2 * k, h - 2 * k, Math.max(corner - k, 0.002), z + d / 2 - r * (1 - Math.cos(a)), 3), e: i === 1 || i === 2 ? 1 : 0.25 }); }
      R[0].sharp = R[R.length - 1].sharp = true; return M.shell(R, true, true);
    };
    M.lathe = (prof, seg = 20, wob = 0) => M.shell(prof.map(([r, y, sharp, e]) => ({ pts: Array.from({ length: seg }, (_, i) => { const a = (-i / seg) * Math.PI * 2, k = r * (1 + wob * Math.sin(a * 3 + y * 5)); return [Math.cos(a) * k, y, Math.sin(a) * k]; }), sharp, e: e || 0 })), false, false);
    M.tube = (pts, r, seg = 8) => M.shell(pts.map((p, i) => { const t = norm(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)])), a = norm(cross(Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], t)), b = cross(t, a); return { pts: Array.from({ length: seg }, (_, j) => { const q = (j / seg) * Math.PI * 2; return add(add(p, a, Math.cos(q) * r), b, Math.sin(q) * r); }), e: 0.3 }; }), true, true);
    M.data = () => new Float32Array(v);
    return M;
  }

  // Telewizor: tył, obły przód, lej ramy schodzący do szyby. Szyba (g) jest osobną, wypukłą siatką
  function tv(s) {
    const M = mesh(), g = s.glass, b = s.bevel || 0.05, F = s.lip || 0.1, z = 0;
    const L = (x, y, w, h, r, zz, extra) => Object.assign({ pts: M.rr(x, y, w, h, r, zz, 6) }, extra);
    const fw = s.window ? s.window.w : g.w + (s.gap || 0.08), fh = s.window ? s.window.h : g.h + (s.gap || 0.08), fx = s.window ? s.window.x : g.x, fy = s.window ? s.window.y : g.y;
    M.use(s.color, s.mat);
    M.shell([
      L(0, s.h * 0.02, s.w * 0.62, s.h * 0.6, 0.1, z - s.d, { sharp: true }), L(0, s.h * 0.02, s.w * 0.66, s.h * 0.64, 0.12, z - s.d + 0.03, { e: 0.6 }),
      L(0, 0, s.w * 0.93, s.h * 0.92, s.r, z - s.d * 0.52, { sharp: true, e: 0.4 }), L(0, 0, s.w, s.h, s.r, z - s.d * 0.5, { sharp: true, e: 0.6 }),
      L(0, 0, s.w, s.h, s.r, z - b, { e: 0.15 }), L(0, 0, s.w - b * 0.6, s.h - b * 0.6, s.r - b * 0.3, z - b * 0.3, { e: 0.9 }), L(0, 0, s.w - 2 * b, s.h - 2 * b, s.r - b * 0.7, z, { e: 1 }),
      L(fx, fy, fw + F, fh + F, 0.12, z, { e: 0.35 }), L(fx, fy, fw + F * 0.5, fh + F * 0.5, 0.115, z - 0.025, { e: 1, sharp: true }), // brzeg otworu
      L(fx, fy, fw + F * 0.2, fh + F * 0.2, 0.11, z - 0.1, { sharp: true, e: 0.1, col: s.inner, mat: 2 }), // ciemny lej
      ...(s.window ? [L(fx, fy, fw - 0.02, fh - 0.02, 0.1, z - 0.12, { sharp: true, e: 0.05 })] : []),
      L(g.x, g.y, g.w + 0.05, g.h + 0.05, 0.13, z - 0.15, { e: 0.55 }), L(g.x, g.y, g.w - 0.005, g.h - 0.005, 0.11, z - 0.185, { e: 1 }), L(g.x, g.y, g.w - 0.01, g.h - 0.01, 0.11, z - 0.27, { e: 1 }),
    ], true, false);
    return M;
  }
  const grille = (M, x, y, z, w, n, h = 0.045) => { M.use("#0b0c0a"); M.box(x, y, z, w, h, 0.03, 0.006); M.use("#2a2a22"); for (let i = 0; i < n; i++) M.box(x - w / 2 + ((i + 0.5) * w) / n, y, z + 0.012, (w / n) * 0.62, h * 0.8, 0.03, 0.006); };

  function buildItems() {
    const I = [], S = Math.PI / 180;
    // --- główny telewizor ---
    let g = { w: 1.26, h: 1.05, x: 0, y: 0.12 }, M = tv({ w: 1.68, h: 1.64, d: 1.15, r: 0.11, gap: 0.13, glass: g, color: o.main, mat: 1, inner: "#0c2a1e", bevel: 0.045, lip: 0.09 });
    grille(M, 0.02, -0.475, -0.01, 1.04, 22);
    M.use("#5e2409", 1); M.box(0, -0.68, 0.005, 1.54, 0.2, 0.04, 0.012); M.use("#160a05").box(-0.14, -0.665, 0.02, 0.2, 0.17, 0.03, 0.008);
    M.use("#7a3210", 1).box(-0.49, -0.6, 0.03, 0.44, 0.035, 0.03, 0.008); M.use("#8b3a13", 1).box(0.42, -0.6, 0.03, 0.62, 0.05, 0.03, 0.008);
    M.use("#c8bda4"); for (const x of [0.52, 0.6]) M.box(x, -0.6, 0.05, 0.055, 0.045, 0.03, 0.008);
    M.use("#e07a22").box(0.34, -0.7, 0.03, 0.05, 0.05, 0.03, 0.008); M.at(0.62, -0.7, 0.03, Math.PI / 2).use("#cdbf9f").lathe([[0.001, 0.06, true], [0.034, 0.06, false, 1], [0.04, 0.05], [0.042, 0]], 18); M.at(0, 0, 0);
    M.use("#2b1006", 1); for (const x of [-0.62, 0.62]) M.box(x, -0.835, -0.25, 0.2, 0.06, 0.5, 0.01);
    I.push({ M, glass: g, pos: [0, 0.865, 0], rot: [-1.5 * S, 2.2 * S, 0], tv: 0, foot: [0.85, 0.62, -0.5] });

    // --- lewy górny: kremowy monitor na podstawie ---
    g = { w: 0.6, h: 0.44, x: 0, y: 0.02 }; M = tv({ w: 0.86, h: 0.68, d: 0.62, r: 0.06, glass: g, color: "#a3946f", inner: "#14301f", bevel: 0.035, lip: 0.05 });
    M.use("#a39168").box(0, -0.5, -0.3, 0.84, 0.3, 0.6, 0.025); M.use("#1a1710").box(-0.24, -0.45, 0.0, 0.2, 0.025, 0.02, 0.005); M.use("#d8cba8"); for (const x of [-0.29, -0.2]) M.box(x, -0.56, 0.01, 0.07, 0.05, 0.03, 0.008); M.use("#29251a").box(0.12, -0.52, 0.0, 0.4, 0.1, 0.012, 0.004);
    M.use("#7a6c49").box(0, -0.357, -0.3, 0.6, 0.05, 0.45, 0.01);
    I.push({ M, glass: g, pos: [-0.66, 1.66, -0.62], rot: [2 * S, 6 * S, 2.4 * S], tv: 1 });

    // --- prawy górny: czerwony przenośny z uchwytem ---
    g = { w: 0.6, h: 0.42, x: 0, y: 0.05 }; M = tv({ w: 0.9, h: 0.74, d: 0.66, r: 0.07, glass: g, color: "#7d2a1c", inner: "#0d2018", bevel: 0.04, lip: 0.06 });
    grille(M, 0, -0.215, -0.01, 0.56, 16, 0.03); M.use("#54120a").box(0, -0.295, 0.005, 0.8, 0.09, 0.03, 0.008); M.use("#c9b48a"); M.box(0.3, -0.295, 0.025, 0.05, 0.04, 0.03, 0.006); M.box(0.22, -0.295, 0.025, 0.05, 0.04, 0.03, 0.006); M.use("#1a0806").box(-0.18, -0.295, 0.016, 0.36, 0.045, 0.02, 0.005);
    M.use("#c4bda9").tube([[-0.12, 0.36, -0.3], [-0.24, 0.62, -0.32], [-0.36, 0.86, -0.34]], 0.008, 6); M.tube([[0.12, 0.36, -0.3], [0.21, 0.6, -0.32], [0.3, 0.8, -0.34]], 0.008, 6); M.use("#3a0d07").box(0, 0.37, -0.3, 0.36, 0.05, 0.16, 0.02);
    I.push({ M, glass: g, pos: [0.99, 1.62, -0.66], rot: [0, -5 * S, -1.6 * S], tv: 2 });

    // --- lewy dolny: oliwkowy ---
    g = { w: 0.66, h: 0.56, x: 0, y: 0.06 }; M = tv({ w: 0.98, h: 0.92, d: 0.7, r: 0.07, glass: g, color: "#6d6741", inner: "#102a1c", bevel: 0.04, lip: 0.06 });
    grille(M, 0, -0.285, -0.01, 0.6, 14, 0.035); M.use("#3b3822").box(0, -0.375, 0.005, 0.86, 0.09, 0.03, 0.008); M.use("#d2c49b"); for (const x of [-0.34, -0.26, -0.18]) M.box(x, -0.375, 0.025, 0.05, 0.04, 0.03, 0.006);
    I.push({ M, glass: g, pos: [-1.27, 0.47, -0.42], rot: [-3 * S, 15 * S, 1 * S], tv: 3 });

    // --- prawy dolny: szeroki, orzechowy, z głośnikiem ---
    g = { w: 0.76, h: 0.6, x: 0.24, y: 0.07 }; M = tv({ w: 1.6, h: 1, d: 0.72, r: 0.08, glass: g, window: { w: 1.3, h: 0.72, x: 0, y: 0.06 }, color: "#4a2f1c", mat: 1, inner: "#0a1a12", bevel: 0.04, lip: 0.07 });
    M.use("#8a6b46").box(-0.42, 0.07, -0.1, 0.26, 0.36, 0.03, 0.01); M.use("#1c140c"); for (let i = 0; i < 7; i++) M.box(-0.42, 0.19 - i * 0.042, -0.08, 0.19, 0.011, 0.012, 0.003);
    grille(M, 0.24, -0.335, -0.01, 0.7, 14, 0.035); M.use("#241509", 1).box(0, -0.415, 0.005, 1.4, 0.09, 0.03, 0.008); M.use("#d7c9aa"); for (const x of [0.02, 0.1, 0.18]) M.box(x, -0.415, 0.025, 0.055, 0.045, 0.03, 0.006); M.use("#d8691c"); for (const x of [-0.56, -0.48]) M.box(x, -0.415, 0.025, 0.055, 0.04, 0.03, 0.006);
    I.push({ M, glass: g, pos: [1.72, 0.53, -0.38], rot: [-4 * S, -12 * S, 1.2 * S], tv: 4 });

    if (!o.props) return I;
    const item = (M, pos, rot, foot) => I.push({ M, pos, rot: rot.map((a) => a * S), foot });
    const book = (w, h, d, c) => { const B = mesh(); B.use(c).box(0, h - 0.012, 0, w, 0.024, d, 0.008); B.box(0, 0.012, 0, w, 0.024, d, 0.008); B.box(-w / 2 + 0.012, h / 2, 0, 0.024, h - 0.01, d, 0.008); B.use("#cdb98e", 3).box(0.01, h / 2, 0, w - 0.05, h - 0.045, d - 0.05, 0.004); return B; };
    item(book(0.98, 0.12, 0.7, "#c07a1e"), [1.04, 1.13, -0.62], [0, -9, 0]);
    item(book(0.96, 0.13, 0.66, "#4b1518"), [-0.72, 0.945, -0.62], [0, 5, 0]);
    item(book(0.7, 0.085, 0.52, "#6a7a1f"), [0.98, 0, 0.62], [0, 14, 0], [0.36, 0.27]);
    { const B = mesh(); for (const [x, h, c] of [[0, 0.66, "#a8621a"], [0.115, 0.6, "#7a4a18"], [0.225, 0.63, "#b98426"]]) { B.use(c).box(x, h / 2, 0.0, 0.1, h, 0.42, 0.01); B.use("#cdb98e", 3).box(x, h - 0.004, -0.01, 0.075, 0.02, 0.39, 0.003); } item(B, [0.9, 0, -0.36], [0, -4, -2], [0.18, 0.25]); }

    // --- klawiatura: każdy klawisz ma numer (20 + nr w polu materiału), dzięki temu shader może go wcisnąć ---
    { const C = mesh(); C.at(0, 0.06, 0, 7 * S).use("#a39168").box(0, 0, 0, 1.36, 0.075, 0.5, 0.02); C.use("#2a251a").box(-0.02, -0.004, 0.246, 0.6, 0.02, 0.02, 0.004); C.use("#4a4230").box(0, 0.034, -0.0, 1.27, 0.012, 0.44, 0.004);
      KEYS.forEach((k, i) => C.use(k.dark ? "#8f7a52" : "#ae9f78", 20 + i).box(k.x, 0.064, -0.175 + k.row * 0.088, k.w * 0.86, 0.045, 0.074, 0.012));
      item(C, [0.74, o.props ? 0.075 : 0, 0.62], [0, -6, 0], [0.7, 0.28]); }

    // --- lampa z przegubem ---
    { const P = mesh(); P.use("#8e1712").lathe([[0.001, 0.05, true], [0.2, 0.05, false, 1], [0.225, 0.035, false, 0.8], [0.23, 0, true]], 26); P.use("#5a100c");
      for (const d of [-0.022, 0.022]) { P.tube([[d, 0.05, 0], [-0.12 + d, 0.52, 0]], 0.012, 7); P.tube([[-0.12 + d, 0.52, 0], [0.12 + d, 0.98, 0]], 0.012, 7); } P.use("#a5281a").box(-0.12, 0.52, 0, 0.1, 0.07, 0.07, 0.02); P.box(0.12, 0.98, 0, 0.09, 0.06, 0.07, 0.02);
      P.at(0.2, 1.0, 0.06, -0.75, 0, 0.6).use("#a01c14").lathe([[0.05, 0.13, true, 0.6], [0.075, 0.11, false, 0.6], [0.1, 0.04], [0.19, -0.08], [0.215, -0.15, true, 1], [0.2, -0.15, false, 1], [0.17, -0.07], [0.06, 0.03]], 26); P.use("#fff4d8", 4).lathe([[0.001, 0.0], [0.05, -0.03], [0.066, -0.08], [0.05, -0.135], [0.001, -0.15]], 28); P.at(0, 0, 0);
      item(P, [-2.05, 0, -0.3], [0, 14, 0], [0.26, 0.26]); }

    // --- kubek ---
    { const K = mesh(); K.use("#2f5d62", 5).lathe([[0.001, 0.012, true], [0.1, 0.01], [0.125, 0.03, false, 0.8], [0.13, 0.26], [0.133, 0.285, false, 1], [0.12, 0.285, false, 1], [0.115, 0.25, true], [0.001, 0.25]], 24); K.tube(Array.from({ length: 9 }, (_, i) => { const a = -1.45 + (i / 8) * 2.9; return [0.12 + Math.cos(a) * 0.085, 0.15 + Math.sin(a) * 0.085, 0]; }), 0.018, 7);
      item(K, [-1.02, 0, 0.42], [0, -35, 0], [0.15, 0.15]); }

    // --- roślina w doniczce ---
    { const D = mesh(); D.use("#b0603a", 5).lathe([[0.001, 0.005, true], [0.13, 0, true, 0.6], [0.185, 0.25, false, 0.4], [0.205, 0.255, true, 1], [0.21, 0.32, false, 1], [0.19, 0.32, false, 1], [0.18, 0.28, true], [0.001, 0.28]], 24, 0.02);
      for (let i = 0; i < 17; i++) { const a = i * 2.4, up = 0.25 + ((i * 37) % 17) / 26, len = 0.34 + ((i * 53) % 11) / 40, c = [Math.cos(a), Math.sin(a)], pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6, out = len * t * (1.15 - 0.3 * up), y = 0.28 + len * (up * 2.1 * t - 1.05 * t * t * (1.25 - up)); pts.push([c[0] * out, y, c[1] * out]); }
        D.use(i % 4 === 0 ? "#8a9a30" : i % 3 ? "#3f7a34" : "#2c5f2f", 6); for (let k = 0; k < 6; k++) { const w = (t) => 0.055 * Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.07)) + 0.004, p = pts[k], q = pts[k + 1], s = [-c[1], 0, c[0]], n = norm(cross(s, sub(q, p))), nn = n[1] < 0 ? n.map((x) => -x) : n; const f = (P2, t, d2) => add(add(P2, s, d2 * w(t)), nn, Math.abs(d2) * w(t) * 0.35); for (const e of [1, -1]) D.quad(p, f(p, k / 6, e), f(q, (k + 1) / 6, e), q, [nn, norm(add(nn, s, -e * 0.4)), norm(add(nn, s, -e * 0.4)), nn], 0.2, 0.2); } }
      item(D, [2.42, 0, 0.28], [0, 20, 0], [0.24, 0.24]); }
    // --- kilka suchych liści na blacie ---
    [[-0.45, 0.95, 20, "#d2621c"], [-1.55, 0.85, 80, "#b8361a"], [1.75, 0.98, -30, "#d98322"], [2.5, 1.02, 40, "#c4501a"], [0.12, 0.78, 150, "#a83a1c"]].forEach(([x, z, a, c], i) => { const L = mesh(); L.use(c, 6); const n = 8; for (let k = 0; k < n; k++) { const P = (t, s) => { const w = 0.055 * Math.sin(Math.PI * Math.pow(t, 0.8)); return [(t - 0.5) * 0.3, 0.012 + 0.05 * (t - 0.5) ** 2 * 4 * 0.6 + s * s * w * 0.5, s * w]; }; for (const s of [-1, 1]) { const A = P(k / n, 0), B2 = P(k / n, s), C = P((k + 1) / n, s), D2 = P((k + 1) / n, 0); let q = norm(cross(sub(B2, A), sub(D2, A))); if (q[1] < 0) q = q.map((v2) => -v2); L.quad(A, B2, C, D2, [q, q, q, q], 0, 0.5); } } item(L, [x, 0, z], [0, a, 0], [0.12, 0.06]); });
    return I;
  }

  // ---------- shadery ----------
  const NOISE_FN = `
  float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vn(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(mod(i, per)), h1(mod(i + vec2(1, 0), per)), f.x), mix(h1(mod(i + vec2(0, 1), per)), h1(mod(i + 1., per)), f.x), f.y); }`;
  const FULL_V = `#version 300 es
  in vec3 p; out vec2 vUv; void main(){ vUv = p.xy * .5 + .5; gl_Position = vec4(p.xy, 0., 1.); }`;
  // Obrazy pomocnicze liczone raz: szum (xyz) i wzór tapety
  const BAKE = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform float uKind; ${NOISE_FN}
  void main(){
    if (uKind < .5) { vec3 c = vec3(0.); for (int k = 0; k < 3; k++) { float a = .5, f = 4.; for (int i = 0; i < 6; i++) { c[k] += a * vn(vUv * f + float(k * 19 + i * 7), f); a *= .5; f *= 2.; } } o = vec4(clamp((c - .5) * 1.5 + .5, 0., 1.), 1.); return; }
    // tapeta: zachodzące na siebie rzędy liści i pączków, od góry do dołu
    float light = .1, hue = .5; const float N = 9.;
    for (int r = 0; r <= 14; r++) for (int j = -2; j <= 2; j++) {
      float row = 11. - float(r), off = h1(vec2(mod(row, N), 3.)); float cx = floor(vUv.x * N) + float(j); vec2 id = vec2(mod(cx, N), mod(row, N));
      float a = h1(id + 1.3), b = h1(id + 7.7), c = h1(id + 4.1);
      vec2 q = vUv * N - vec2(cx + .5 + (a - .5) * .7 + off * .5, row + (b - .5) * .5); q.x += (c - .5) * .3 * q.y;
      float tall = 1.15 + .8 * b, wide = .42 + .24 * a; float y = q.y / tall; // stoi na dole (0), czubek w górze (1)
      float shape = c < .55 ? sqrt(max(1. - pow(abs(y * 2. - 1.), 2.2), 0.)) * (1. - .45 * y) : c < .75 ? .1 + 1.15 * pow(clamp((y - .3) / .5, 0., 1.), .8) * sqrt(max(1. - pow(max(y - .72, 0.) / .28, 2.), 0.)) : sqrt(max(1. - pow(abs(y * 2. - 1.), 3.), 0.));
      float d = abs(q.x) - wide * shape * (1. + .022 * sin(q.y * 34. + a * 20.)); if (y < 0. || y > 1.) d = 1.;
      float m = smoothstep(.012, -.012, d), rim = smoothstep(-.12, -.01, d), fuzz = vn(vUv * 256. + a * 40., 512.);
      float vein = c < .55 ? smoothstep(.025, .0, abs(q.x)) * .35 : smoothstep(.6, 1., sin(q.x * 38.)) * .14;
      float l = (.2 + .5 * smoothstep(-.1, 1., y) + .28 * rim * (.6 + .6 * fuzz)) * (.62 + .55 * c) - vein * (1. - rim);
      light = mix(light, max(l, .05), m); hue = mix(hue, a, m); light *= 1. - .35 * smoothstep(.1, .0, d) * (1. - m);
    }
    o = vec4(light, hue, 0., 1.);
  }`;
  const BODY_V = `#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in vec2 e;
  uniform mat4 uM, uVP, uLVP; uniform float uKeys[64]; out vec3 vW, vL, vN, vNL, vC; out vec4 vS; flat out float vMat; out float vE;
  void main(){ float down = 0., mat = e.x; if (mat > 19.5) { down = uKeys[int(mat - 19.5)]; mat = 0.; } vec4 w = uM * vec4(p - vec3(0., down * .03, 0.), 1.); vW = w.xyz; vL = p; vN = mat3(uM) * n; vNL = n; vC = c; vMat = mat; vE = e.y; vS = uLVP * w; gl_Position = uVP * w; }`;
  const LIGHT = `
  uniform sampler2D uNoise; uniform highp sampler2DShadow uShadow; uniform vec3 uL, uEye; uniform float uGrain, uTime, uLit; uniform vec2 uRes;
  float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float shade(vec4 s, float nl){ vec3 q = s.xyz / s.w * .5 + .5; q.z -= .0012 + .003 * (1. - nl); if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 1.;
    float a = 0.; vec2 t = vec2(1.6 / 2048.); float r = h1(gl_FragCoord.xy) * 6.28; vec2 d = vec2(cos(r), sin(r));
    for (int i = 0; i < 6; i++) { a += texture(uShadow, vec3(q.xy + d * t * (.5 + float(i) * .42), q.z)); d = mat2(-.737, .676, -.676, -.737) * d; } return a / 6.; }
  // światło wpada ukośnie jak przez okno: rzut na ścianę daje jasny pas z miękkimi brzegami
  float beam(vec3 w){ vec2 q = (w - uL * ((w.z + 2.) / uL.z)).xy; float n = (texture(uNoise, q * .07).x - .5) * .5;
    float top = smoothstep(.75, -.55, q.y - (2.2 + .34 * q.x) + n), low = mix(1., smoothstep(-.35, .45, q.y - (1.05 + .22 * (q.x - 3.)) + n), smoothstep(2.4, 3.8, q.x)); return top * mix(.25, 1., low); }
  vec3 finish(vec3 c){ // z powrotem na ekran: lekki kontrast, ziarno w trybie overlay
    c = pow(max(c, 0.), vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .35);
    float g = h1(gl_FragCoord.xy + floor(uTime * 24.) * 7.13); vec3 ov = mix(2. * c * g, 1. - 2. * (1. - c) * (1. - g), step(.5, c)); return mix(c, ov, uGrain) + (g - .5) * .03 * step(.001, uGrain); }`;
  const BODY = `#version 300 es
  precision highp float; in vec3 vW, vL, vN, vNL, vC; in vec4 vS; flat in float vMat; in float vE; out vec4 o; ${LIGHT}
  uniform sampler2D uPic; uniform float uGlow, uSeed; uniform vec4 uGlass;
  void main(){
    vec3 n = normalize(vN), V = normalize(uEye - vW), a = abs(vNL); if (!gl_FrontFacing && vMat > 5.5) n = -n;
    vec2 q = a.z > a.x && a.z > a.y ? vL.xy : a.x > a.y ? vL.zy : vL.xz; q += uSeed;
    vec3 base = vC; vec3 big = texture(uNoise, q * .42).xyz, fine = texture(uNoise, q * 2.3).xyz;
    if (vMat > .5 && vMat < 1.5) { // drewno: słoje wzdłuż dłuższego boku
      vec2 w = a.x > .7 ? vec2(vL.y * .22, vL.z * 2.6) : abs(vL.y) > .62 && a.z > .5 ? vec2(vL.x * .22, vL.y * 2.6) : vec2(vL.y * .22, vL.x * 2.6);
      float g = texture(uNoise, w + uSeed + big.x * .05).y; base *= .72 + .62 * g; base = mix(base, base * vec3(.6, .45, .35), smoothstep(.62, .75, texture(uNoise, w * vec2(1., 2.4) + .4).z) * .6);
    } else base *= .78 + .44 * big.x;
    base = mix(base, base * vec3(.72, .78, .8), smoothstep(.5, .62, big.y) * .4); // plamy jak z pędzla
    base = mix(base, min(base * 1.9 + .05, 1.), smoothstep(.45, 1., vE) * smoothstep(.3, .62, fine.y + .12) * (vMat < 1.5 ? .5 : .12)); // przetarte krawędzie
    float nl = max(dot(n, uL), 0.), sh = nl > 0. ? shade(vS, nl) : 0.; float key = nl * sh * beam(vW) * mix(.62, 1.18, smoothstep(.38, .6, texture(uNoise, q * .5 + .37).z)); // plamy światła, jak przez liście

    key = mix(key, smoothstep(.02, .1, key) * .16 + smoothstep(.22, .34, key) * .26 + smoothstep(.5, .64, key) * .36 + smoothstep(.8, .9, key) * .2, .45); // światło w kilku tonach, jak malowane
    float ao = mix(.35, 1., smoothstep(0., .4, vW.y + n.y * .25));
    vec3 amb = mix(vec3(.028, .02, .016), vec3(.075, .07, .062), n.y * .5 + .5) * ao + vec3(.085, .07, .052) * max(dot(n, normalize(vec3(-.3, .25, .9))), 0.) * ao;
    vec3 col = base * (vec3(1.82, 1.4, .98) * key + amb * .95);
    float spec = pow(max(dot(n, normalize(uL + V)), 0.), vMat > 4.5 ? 18. : 34.) * sh * beam(vW); col += vec3(1., .82, .55) * spec * (vMat < .5 ? .15 : vMat < 1.5 ? .12 : .05);
    if (vMat > 1.5 && vMat < 2.5) { // wnętrze ramy odbija obraz z szyby
      vec2 u = clamp((vL.xy - uGlass.xy) / uGlass.zw + .5, 0.02, .98); vec3 pic = pow(textureLod(uPic, vec2(u.x, 1. - u.y), 7.).rgb, vec3(2.2));
      vec2 far = max(abs(vL.xy - uGlass.xy) - uGlass.zw * .5, 0.); float near = exp(-length(far) * 24.);
      col += (base * 2.4 + .02) * pic * near * 1.1 + pic * pow(vE, 2.) * .07; col *= mix(.12, 1., smoothstep(.3, 1., vE)); col += vec3(.002, .045, .023) * smoothstep(.55, 1., vE);
    } else if (uGlow > 0.) { vec2 far = max(abs(vL.xy - uGlass.xy) - uGlass.zw * .5, 0.); vec3 pic = pow(textureLod(uPic, vec2(.5), 9.).rgb, vec3(2.2)); col += base * pic * exp(-length(far) / .154) * step(-.3, vL.z) * (.31 + uGlow) * 1.6 * max(vNL.z, .15); }
    if (vMat > 3.5 && vMat < 4.5) col = vec3(2.2, 1.9, 1.35);
    if (vMat > 5.5) col += base * vec3(1.6, 1.1, .6) * max(-dot(n, uL), 0.) * .5 * beam(vW);
    o = vec4(finish(col * uLit), 1.);
  }`;
  // Pokój: ściana z tapetą i blat. uKind 0 = ściana, 1 = blat
  const ROOM = `#version 300 es
  precision highp float; in vec3 vW, vL, vN, vNL, vC; in vec4 vS; flat in float vMat; in float vE; out vec4 o; ${LIGHT}
  uniform sampler2D uPaper; uniform vec4 uFoot[16]; uniform float uKind;
  void main(){
    vec3 n = normalize(vN); float sh = shade(vS, max(dot(n, uL), 0.)), b = beam(vW); vec3 col;
    if (uKind < .5) {
      vec2 q = vW.xy; vec2 t = texture(uPaper, q / 3.1 + vec2(.13, .31)).xy; float l = t.x;
      vec3 base = mix(vec3(.012, .014, .006), vec3(.33, .3, .165), l * l * 1.25) * mix(vec3(.85, 1., .8), vec3(1.15, 1., .9), t.y);
      base *= .75 + .5 * texture(uNoise, q * .21).x; col = base * (vec3(.78, .65, .46) * b * mix(.12, 1., sh) + .008);
      col *= mix(.4, 1., smoothstep(-.1, .7, vW.y)) * step(-.01, vW.y);
      col *= 1. - .75 * smoothstep(3.6, 5.6, abs(vW.x - .3)) * .6;
    } else {
      vec2 q = vW.xz; float plank = floor(q.y / .62 + 40.); vec2 g = vec2(q.x * .09 + plank * .37, q.y * 1.1 + plank * .21); float w1 = texture(uNoise, g + texture(uNoise, q * vec2(.05, .2)).x * .06).y, w2 = texture(uNoise, g * vec2(1.6, 4.5)).x;
      vec3 base = mix(vec3(.13, .05, .018), vec3(.5, .245, .095), smoothstep(.3, .72, w1 * .65 + w2 * .4)); base *= .85 + .3 * h1(vec2(plank, 2.)); base = mix(base, base * .3, smoothstep(.6, .72, w2) * .55); base *= 1. - .6 * smoothstep(.02, .0, abs(fract(q.y / .62) - .5) * -1. + .5);
      float occ = 1.; for (int i = 0; i < 16; i++) { if (uFoot[i].w <= 0.) continue; vec2 d = max(abs(vW.xz - uFoot[i].xy) - vec2(uFoot[i].z, fract(uFoot[i].w) * 2.) , 0.); float k = floor(uFoot[i].w) / 100.; occ *= 1. - .72 * k * exp(-dot(d, d) * 90.); }
      float nl = max(dot(n, uL), 0.); vec3 V = normalize(uEye - vW); float sp = pow(max(dot(normalize(uL + V), n), 0.), 22.);
      if (n.y > .5) col = base * (vec3(1.7, 1.3, .86) * nl * sh * b + .03) * occ + vec3(1., .75, .42) * sp * sh * b * .06 * w1; else col = base * (vec3(.95, .7, .46) * b * .5 + .02) * (.5 + w1 * .6);
      col *= 1. - .65 * smoothstep(3., 5.2, abs(vW.x - .5));
    }
    o = vec4(finish((col + vec3(.0018, .0026, .0026)) * uLit), 1.);
  }`;
  // Szyba: obraz użytkownika plus wszystko, co robi kineskop
  const GLASS_V = `#version 300 es
  layout(location=0) in vec3 p; uniform mat4 uM, uVP; uniform vec3 uSize; out vec2 vUv; out vec3 vW, vN;
  void main(){ vec2 q = p.xy; vUv = q + .5; float r = (1. - 4. * q.x * q.x) * (1. - 4. * q.y * q.y); vec3 l = vec3(q * uSize.xy, uSize.z * r); vN = mat3(uM) * normalize(vec3(8. * q.x * uSize.z / uSize.x, 8. * q.y * uSize.z / uSize.y, 1.)); vec4 w = uM * vec4(l, 1.); vW = w.xyz; gl_Position = uVP * w; }`;
  const GLASS = `#version 300 es
  precision highp float; in vec2 vUv; in vec3 vW, vN; out vec4 o; uniform sampler2D uPic; uniform vec2 uCover, uPower; uniform vec3 uEye, uL, uBack;
  uniform float uTime, uLines, uCount, uNoise, uCells, uBand, uBend, uVig, uFlick, uSnow, uRain, uWob, uWhite, uBright, uGrain, uStripe;
  float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  void main(){
    vec2 c = vUv - .5; float r2 = dot(c, c); vec2 u = c * (1. + r2 * uBend); u.x += sin(vUv.y * 36. + uTime * 48.) * .05 * uWob; // drżenie
    u = u / max(uPower, vec2(.001)); float inside = step(abs(u.x), .5) * step(abs(u.y), .5); // wyłączanie: obraz ściśnięty do kreski
    vec2 q = u * uCover + .5; q.y = 1. - q.y; vec3 col = mix(uBack, mix(texture(uPic, q, -.8).rgb, vec3(1., .99, .95), uWhite), inside);
    float lum = dot(col, vec3(.2126, .7152, .0722)); vec3 rb = cos(6.28318 * (vec3((vW.x + vW.y * .5) * uStripe - uTime * .8) + vec3(0., .3333, .6667))) * .5 + .5; col = mix(col, rb * (lum * 1.4 + .12), uRain);
    float cell = h1(floor(vUv * vec2(uCells * 1.13, uCells)) + floor(uTime * 5.) * 7.7), fast = h1(floor(vUv * vec2(uCells * 1.15, uCells * .92)) + floor(uTime * 30.) * 3.1);
    col = mix(col, vec3(smoothstep(.15, .62, fast)) * vec3(1., 1.05, 1.1), uSnow); col *= uBright * (1. - r2 * uVig);
    float ph = vUv.y * uCount * 6.28318, band = (1. - smoothstep(0., .32, abs(fract(vUv.y + uTime * .28) - .5))) * uBand;
    col *= 1. + sin(ph) * uLines * (1. - smoothstep(1., 3.1416, fwidth(ph))) + sin(uTime * 57.) * uFlick - band; // gęste linie gasną, żeby nie było mory
    col += (cell - .5) * uNoise * 2. + .012;
    vec3 n = normalize(vN), V = normalize(uEye - vW); float fres = pow(1. - max(dot(n, V), 0.), 3.), sp = pow(max(dot(reflect(-V, n), normalize(uL + vec3(0., .25, .3))), 0.), 40.); col += vec3(.5, .42, .32) * fres * .35 + vec3(1., .86, .62) * sp * .1;
    float g = h1(gl_FragCoord.xy + floor(uTime * 24.) * 7.13); col = mix(col, mix(2. * col * g, 1. - 2. * (1. - col) * (1. - g), step(.5, col)), uGrain * .55);
    o = vec4(clamp(col, 0., 1.), 1.);
  }`;
  const DEPTH = `#version 300 es
  precision highp float; void main(){}`;

  const program = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); return { p, u: null }; };
  const use = (P) => {
    if (!P.u) {
      if (!gl.getProgramParameter(P.p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error("crtTerminal: shader się nie skompilował. " + gl.getAttachedShaders(P.p).map((s) => gl.getShaderInfoLog(s)).join("\n"));
      P.u = {}; const n = gl.getProgramParameter(P.p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(P.p, i).name; P.u[a.replace("[0]", "")] = gl.getUniformLocation(P.p, a); }
    }
    gl.useProgram(P.p); return P.u;
  };
  const texture = (unit, t, loc) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); };

  // ---------- zasoby karty ----------
  let P, items, room, quad, glassMesh, noiseTex, paperTex, shadowTex, shadowFbo, picTex;
  const L = norm([0.98, 0.82, 0.5]), lightVP = mul(ortho(4.2, 3, 0.5, 16), look(add([0.2, 0.7, -0.4], L, 8), [0.2, 0.7, -0.4]));
  function vao(data, layout) { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); const st = layout.reduce((x, y) => x + y, 0) * 4; let off = 0; layout.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, off); off += n * 4; }); return { a, n: (data.length * 4) / st }; }
  function setup() {
    P = { bake: program(FULL_V, BAKE), body: program(BODY_V, BODY), room: program(BODY_V, ROOM), glass: program(GLASS_V, GLASS), depth: program(BODY_V, DEPTH) };
    items = buildItems(); for (const it of items) { it.vao = vao(it.M.data(), [3, 3, 3, 2]); it.M = null; }
    const R = mesh(); R.use([1, 1, 1]); const n = [[0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1]], y = [0, 1, 0].concat(), yy = [y, y, y, y];
    R.quad([-9, -2, -2], [9, -2, -2], [9, 8, -2], [-9, 8, -2], n); const wall = 6;
    R.quad([-9, 0, 1.55], [9, 0, 1.55], [9, 0, -2], [-9, 0, -2], yy); R.quad([-9, -0.2, 1.55], [9, -0.2, 1.55], [9, 0, 1.55], [-9, 0, 1.55], n);
    room = vao(R.data(), [3, 3, 3, 2]); room.wall = wall;
    quad = vao(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1, 1, 0]), [3]);
    const g = [], N = 20; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) g.push((i + a) / N - 0.5, (j + b) / N - 0.5, 0);
    glassMesh = vao(new Float32Array(g), [3]);
    const bake = (kind, s) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, Math.log2(s) + 1, gl.RGBA8, s, s); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, s, s); gl.disable(gl.DEPTH_TEST); const u = use(P.bake); gl.uniform1f(u.uKind, kind); gl.bindVertexArray(quad.a); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.deleteFramebuffer(f); return t; };
    noiseTex = bake(0, 512); paperTex = bake(1, 1024);
    shadowTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
    for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    shadowFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0); gl.drawBuffers([gl.NONE]);
    picTex = pics.map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 12, 12, 255])); return t; });
    pics.forEach((p) => { p.dirty = true; p.key = ""; });
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  }
  function upload(i, src, w, h, time) {
    const pic = paint(i, src, w, h, time); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, picTex[i]);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); } catch (e) { if (!pics[i].warned) { pics[i].warned = true; console.warn("crtTerminal: przeglądarka nie pozwala użyć obrazu " + (i + 1) + " (inna domena bez CORS albo plik z dysku). Podaj płótno, data URI albo funkcję rysującą."); } pens[i] = null; pics[i].src = testCard(i + 1); return; }
    gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }

  // ---------- jedna klatka ----------
  const FOV = (35 * Math.PI) / 180; let W = 1, H = 1, last = 0, mouse = [0, 0]; const sway = [0, 0], swayV = [0, 0];
  const age = (n) => (fx[n] == null ? 1 : (clock - fx[n]) / LEN[n]); // 0..1 w trakcie efektu, od 1 koniec
  function power() { // [szerokość, wysokość, biel] w czasie wyłączenia
    const t = fx.off == null ? 9 : clock - fx.off; if (t >= 2) return [1, 1, 0];
    if (t < 0.25) { const k = t / 0.25; return [1, mix(1, 0.006, k * k * (3 - 2 * k)), ss(0, 0.6, k)]; }
    if (t < 0.45) return [mix(1, 0.02, ss(0.25, 0.45, t)), 0.006, 1];
    if (t < 1.05) return [0.02, t < 0.55 ? 0.006 : 0.0001, 1]; // ciemno
    if (t < 1.4) return [mix(0.02, 1, ss(1.05, 1.4, t)), 0.006, 1];
    const k = ss(1.4, 1.95, t); return [1, mix(0.006, 1, k), 1 - ss(0.35, 1, k)];
  }
  function render() {
    const w = root.clientWidth, h = root.clientHeight; if (w < 2 || h < 2 || gl.isContextLost()) return;
    const k = Math.min(window.devicePixelRatio || 1, o.maxDpr), cw = Math.round(w * k), ch = Math.round(h * k); W = w; H = h; if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    const grain = o.grain * clamp(canvas.height / 900, 0.45, 1); // na małym płótnie ziarno byłoby za grube
    const asp = W / H, S = Math.PI / 180, R = mul(pose(0, 0, -0.4, sway[1] * o.tilt * 0.35 * S, sway[0] * o.tilt * S), pose(0, 0, 0.4));
    items.forEach((it, i) => { it.seed = i * 1.37 + 0.4; it.at = it.pos; it.h = 0; it.m = pose(...it.pos, ...it.rot); if (it.tv != null || it.pos[2] < 0.35) it.m = mul(R, it.m); if (it.glass) { it.gm = mul(it.m, pose(it.glass.x, it.glass.y, -0.27)); it.gz = 0.075 * it.glass.h; } });
    const far = (Math.max(1, 0.97 / asp) * 3.35) / o.zoom, eye = [0.1 + sway[0] * 0.06, 1.06 - sway[1] * 0.04, 0.35 + far], at = [0.06, 0.83 + Math.max(0, 1 - asp) * 0.25, 0], VP = mul(persp(FOV, asp, 0.05, 40), look(eye, at));

    // treść: terminal przy zmianie, mruganiu kursora i nowej klatce znaku, boczne ekrany 20 razy na sekundę
    const blink = Math.floor((clock - lastKey) / 0.5), mk = o.mark ? Math.floor(clock / 0.25) : 0;
    if (screenDirty || blink !== lastBlink || mk !== lastMark || clock - hopAt < 0.5 || (hoverGlow > 0.02 && hoverGlow < 0.98)) { upload(0, null, TW, TH, clock); screenDirty = false; lastBlink = blink; lastMark = mk; }
    for (let i = 1; i < 5; i++) { const q = pics[i], it = items.find((x) => x.tv === i); if (!it) continue; const s = q.src, live = isFn(s) || s.tagName === "VIDEO" || s.tagName === "CANVAS" || (s.tagName === "IMG" && !q.done); if (s.tagName === "IMG" && s.complete) q.done = true; if (q.dirty || (live && !reduce && clock - q.last > 0.05)) { upload(i, s, Math.round((240 * it.glass.w) / it.glass.h), 240, clock); q.dirty = false; q.last = clock; } }

    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); let u = use(P.depth); gl.uniformMatrix4fv(u.uVP, false, lightVP); gl.uniform1fv(u.uKeys, keyDown); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
    for (const it of items) { gl.uniformMatrix4fv(u.uM, false, it.m); gl.bindVertexArray(it.vao.a); gl.drawArrays(gl.TRIANGLES, 0, it.vao.n); } gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0.035, 0.043, 0.043, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const light = (v) => { texture(4, noiseTex, v.uNoise); texture(5, shadowTex, v.uShadow); gl.uniformMatrix4fv(v.uVP, false, VP); gl.uniformMatrix4fv(v.uLVP, false, lightVP); gl.uniform3fv(v.uL, L); gl.uniform3fv(v.uEye, eye); gl.uniform1f(v.uGrain, grain); gl.uniform1f(v.uTime, clock); gl.uniform1f(v.uLit, 1); if (v.uKeys) gl.uniform1fv(v.uKeys, keyDown); };
    u = use(P.body); light(u);
    for (const it of items) { const s = it.tv != null; texture(6, s ? picTex[it.tv] : noiseTex, u.uPic); gl.uniform1f(u.uGlow, s ? 0.05 + (it.tv === 0 ? hoverGlow * 0.1 : 0) : 0); gl.uniform1f(u.uSeed, it.seed); if (s) gl.uniform4f(u.uGlass, it.glass.x, it.glass.y, it.glass.w, it.glass.h); gl.uniformMatrix4fv(u.uM, false, it.m); gl.bindVertexArray(it.vao.a); gl.drawArrays(gl.TRIANGLES, 0, it.vao.n); }
    u = use(P.room); light(u); texture(6, paperTex, u.uPaper); gl.uniformMatrix4fv(u.uM, false, pose(0, 0, 0)); gl.bindVertexArray(room.a);
    const foot = new Float32Array(64); items.filter((it) => it.foot).slice(0, 16).forEach((it, i) => foot.set([it.at[0], it.at[2] + (it.foot[2] || 0), it.foot[0] - 0.04, 99 + Math.min(0.49, it.foot[1] / 2)], i * 4)); gl.uniform4fv(u.uFoot, foot);
    gl.uniform1f(u.uKind, 0); gl.drawArrays(gl.TRIANGLES, 0, room.wall); gl.uniform1f(u.uKind, 1); gl.drawArrays(gl.TRIANGLES, room.wall, room.n - room.wall);

    u = use(P.glass); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uL, L); gl.uniform1f(u.uTime, reduce ? 0.3 : clock); gl.bindVertexArray(glassMesh.a);
    const a = age("rainbow") * 2, rain = a < 2 ? ss(0, 0.2, a) * (1 - ss(1.6, 2, a)) : 0, b = age("static"), snow = b < 1 ? 0.92 * (1 - ss(0.5, 1, b)) : 0, d = age("wobble"), wob = d < 1 ? Math.exp(-3.2 * d) * (1 - d) : 0, pw = power(), back = hex(o.screen).map((x) => x ** (1 / 2.2) * (pw[1] < 0.99 ? 0.72 : 1));
    for (const it of items) if (it.tv != null) {
      const g = it.glass, main = it.tv === 0; texture(0, picTex[it.tv], u.uPic); gl.uniformMatrix4fv(u.uM, false, it.gm); gl.uniform3f(u.uSize, g.w + 0.03, g.h + 0.03, it.gz); gl.uniform2f(u.uCover, 1, 1); gl.uniform2f(u.uPower, main ? pw[0] : 1, main ? pw[1] : 1); gl.uniform1f(u.uWhite, main ? pw[2] : 0); gl.uniform3fv(u.uBack, back);
      gl.uniform1f(u.uLines, o.scanlineStrength); gl.uniform1f(u.uCount, o.scanlines); gl.uniform1f(u.uNoise, o.noiseStrength); gl.uniform1f(u.uCells, o.noiseCells); gl.uniform1f(u.uBand, o.band); gl.uniform1f(u.uBend, o.distortion); gl.uniform1f(u.uVig, o.vignette); gl.uniform1f(u.uFlick, o.flicker); gl.uniform1f(u.uGrain, Math.min(1, grain * 2));
      gl.uniform1f(u.uRain, rain * (main ? 1 : 0.85)); gl.uniform1f(u.uStripe, main ? 4.4 : 7); gl.uniform1f(u.uSnow, snow); gl.uniform1f(u.uWob, main ? wob : 0); gl.uniform1f(u.uBright, main ? 1 + 0.12 * hoverGlow : 1); gl.drawArrays(gl.TRIANGLES, 0, glassMesh.n);
    }
  }

  // ---------- pętla i sprzątanie ----------
  const onMouse = (e) => { const r = root.getBoundingClientRect(); mouse = [clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1), clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1)]; const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; hovering = Math.abs(x) < r.height * 0.33 && Math.abs(y) < r.height * 0.33; };
  const step = (now) => {
    raf = 0; if (dead || gl.isContextLost()) return; const dt = clamp(last ? (now - last) / 1000 : 1 / 60, 0.001, 0.05); last = now; clock += dt;
    for (const k of [0, 1]) { swayV[k] += (9 * (Math.tanh(1.4 * mouse[k]) - sway[k]) - 2.7 * swayV[k]) * dt; sway[k] += swayV[k] * dt; }
    hoverGlow += ((hovering ? 1 : 0) - hoverGlow) * (1 - Math.exp(-16 * dt));
    for (let i = 0; i < KEYS.length; i++) { if (clock > keyUntil[i]) keyGoal[i] = 0; keyDown[i] += (keyGoal[i] - keyDown[i]) * (1 - Math.exp(-45 * dt)); }
    for (const n in fx) if (clock - fx[n] > LEN[n]) delete fx[n];
    render(); if (seen) raf = requestAnimationFrame(frame);
  };
  let queued = false; const once = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; if (!dead) { keyDown.fill(0); screenDirty = true; render(); } }); };
  if (reduce) still = once; else { frame = step; window.addEventListener("pointermove", onMouse, { passive: true }); }
  const ro = new ResizeObserver(wake); ro.observe(root);
  const io = new IntersectionObserver((en) => { seen = en[en.length - 1].isIntersecting; if (seen) wake(); else { cancelAnimationFrame(raf); raf = 0; last = 0; } }); io.observe(root);
  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; }, onBack = () => { setup(); screenDirty = true; last = 0; wake(); }; canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  setup(); wake(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { screenDirty = true; wake(); });
  return Object.assign(api, {
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener("pointermove", onMouse); canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); cleanInput();
    },
  });
}

if (typeof module !== "undefined" && module.exports) module.exports = { crtTerminal };
