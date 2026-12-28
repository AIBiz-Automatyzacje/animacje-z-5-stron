/**
 * Wachlarz próbek
 * Rzędy zachodzących na siebie próbek kolorów: wyskakują od dołu z odbiciem, a pod kursorem
 * unoszą się falą i lekko przechylają; najbliższa pokazuje nazwę i kod, kliknięcie kopiuje kod.
 *
 * Użycie:
 *   <div id="paleta"></div>
 *   <script src="wachlarz-probek.js"></script>
 *   <script>
 *     swatchFan(document.getElementById("paleta"), { rows: [
 *       { label: "Główne", colors: [{ name: "Tusz", hex: "#141414" }, { name: "Papier", hex: "#FAF8F4" },
 *         { name: "Żar", hex: "#E8590C" }, { name: "Len", hex: "#E5E1D8" }] }, // co najmniej 3 kolory w rzędzie, przy dwóch ostatni zasłania pierwszy
 *     ] });
 *   </script>
 *
 * Każda próbka jest kilka razy szersza od swojej kolumny i przesunięta w lewo, więc kolejne
 * zachodzą na poprzednie, a ostatnia jest widoczna w całości. Fala to krzywa kosinusowa
 * liczona od odległości próbki do kursora. Wysokość rzędu ustawiasz zmienną CSS --swf-h na .swf-root, wygląd
 * podpisów przez .swf-label i .swf-info, a ich odstępy zmiennymi --swf-label-margin i --swf-info-padding na .swf-root.
 * Same próbki (przyciski) wygląd biorą z opcji.
 * Przy włączonym „ogranicz ruch” próbki stoją od razu na miejscu i nie falują (kopiowanie działa).
 *
 * Zależności: brak. Jeden plik.
 */
function swatchFan(el, options) {
  const o = Object.assign(
    {
      rows: [], // [{ label, colors: [{ name, hex }], width?, shift?, reach?, tilt? }]
      widths: [2, 4, 5], // szerokość próbki w kolumnach dla kolejnych rzędów (ostatnia wartość dla dalszych)
      shifts: [1, 3, 4], // o ile kolumn przesuwa się ostatnia próbka w lewo (reszta proporcjonalnie)
      reach: [0.5, 0.2, 0.2], // zasięg fali jako ułamek szerokości rzędu
      tilt: [-0.75, -1.5, -1.5], // przechył uniesionej próbki w stopniach
      lift: 50, // uniesienie w % wysokości próbki
      chipHeight: 2.4, // wysokość próbki jako wielokrotność widocznej wysokości rzędu
      enterDelay: 150, // ms przed wejściem pierwszej próbki
      stagger: 35, // ms między próbkami w rzędzie
      rowStagger: 150, // ms między rzędami
      copiedText: "Skopiowano!", // napis po kliknięciu
      autoplay: true, // wejście samo, gdy paleta pojawi się na ekranie
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "swf-";
  const pick = (arr, i) => arr[Math.min(i, arr.length - 1)];

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("swf-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "swf-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.swf-root){--swf-h:40px;display:flex;flex-direction:column;gap:calc(var(--swf-h) * .9)}
:where(.swf-row){display:block}
:where(.swf-label){display:block;font:500 12px/1.2 Inter,system-ui,sans-serif;color:#6E6A61}
:where(.swf-track){position:relative;display:flex;height:var(--swf-h);clip-path:inset(-600% -40px 0 -40px)}
:where(.swf-cell){display:block;position:relative;flex:1 1 0;min-width:0}
:where(.swf-info){display:flex;justify-content:space-between;gap:8px;opacity:0;font:600 11px/1.1 Inter,system-ui,sans-serif;white-space:nowrap;overflow:hidden}
:where(.swf-name){display:block;font-weight:600}
:where(.swf-hex){display:block;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:500;opacity:.85}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);
  // wygląd próbki idzie wprost na przycisk, bo reguła button{…} strony wygrałaby z arkuszem o zerowej wadze
  const CHIP = "display:block;position:absolute;top:0;box-sizing:border-box;height:calc(var(--swf-h) * var(--swf-k));min-width:0;min-height:0;max-width:none;margin:0;padding:0;border:0;border-radius:10px 10px 0 0;box-shadow:inset 0 0 0 1px rgba(20,20,20,.07);cursor:pointer;font:400 13.3333px Arial;letter-spacing:normal;text-transform:none;text-align:left;transform-origin:0% 100%;will-change:transform;transition:none";

  const root = document.createElement("swf-root");
  root.className = P + "root";
  el.appendChild(root);

  const lum = (hex) => { const n = parseInt(hex.replace("#", ""), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const cosEase = (x, p) => (1 - Math.cos(Math.pow(x, p) * Math.PI)) / 2;
  const cosDouble = (x, p1, p2) => (1 - Math.cos(Math.pow(cosEase(x, p1), p2) * Math.PI)) / 2;

  const rows = o.rows.map((row, ri) => {
    const wrap = document.createElement("swf-row"); wrap.className = P + "row";
    if (row.label) { const l = document.createElement("swf-label"); l.className = P + "label"; l.style.margin = "var(--swf-label-margin,0 0 8px)"; l.textContent = row.label; wrap.appendChild(l); }
    const track = document.createElement("swf-track");
    track.className = P + "track";
    track.style.setProperty("--swf-k", o.chipHeight);
    const N = row.colors.length;
    const width = row.width || pick(o.widths, ri), shift = row.shift != null ? row.shift : pick(o.shifts, ri);
    const chips = row.colors.map((c, n) => {
      const cell = document.createElement("swf-cell"); cell.className = P + "cell";
      const chip = document.createElement("button");
      chip.type = "button"; chip.className = P + "chip"; chip.style.cssText = CHIP;
      chip.style.background = c.hex;
      chip.style.color = lum(c.hex) > 0.4 ? "#141414" : "#FAF8F4";
      chip.style.width = width * 100 + "%";
      chip.style.left = -(N > 1 ? n / (N - 1) : 0) * shift * 100 + "%";
      chip.style.zIndex = n;
      chip.setAttribute("aria-label", `${c.name} ${c.hex}`);
      chip.innerHTML = `<swf-info class="${P}info" style="padding:var(--swf-info-padding,9px 11px);transition:opacity .2s"><swf-name class="${P}name"></swf-name><swf-hex class="${P}hex"></swf-hex></swf-info>`;
      chip.querySelector(`.${P}name`).textContent = c.name;
      chip.querySelector(`.${P}hex`).textContent = c.hex.toUpperCase();
      chip.style.transform = reduce ? "translateY(0)" : "translateY(70%)";
      cell.appendChild(chip); track.appendChild(cell);
      chip.addEventListener("click", () => copy(chip, c.hex.toUpperCase(), c.name));
      return chip;
    });
    wrap.appendChild(track); root.appendChild(wrap);
    const r = { track, chips, N, width, shift, reach: row.reach || pick(o.reach, ri), tilt: row.tilt != null ? row.tilt : pick(o.tilt, ri), entered: false };
    track.addEventListener("pointermove", (e) => wave(r, e.clientX));
    track.addEventListener("pointerleave", () => rest(r));
    return r;
  });

  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  function copy(chip, hex, name) {
    const b = chip.querySelector(`.${P}name`);
    const done = () => { b.textContent = o.copiedText; later(() => (b.textContent = name), 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(hex).then(done, done); else done();
  }

  // Wejście: każda próbka z dołu z przestrzeleniem, kolejne z opóźnieniem.
  function play() {
    if (reduce) return;
    rows.forEach((r, ri) => {
      r.entered = false;
      r.chips.forEach((chip) => { chip.style.transition = "none"; chip.style.transform = "translateY(70%)"; });
      void r.track.offsetWidth;
      r.chips.forEach((chip, n) => {
        const delay = o.enterDelay + n * o.stagger + ri * o.rowStagger;
        chip.style.transition = `transform 1.1s cubic-bezier(.29,1.59,.1,1) ${delay}ms`;
        chip.style.transform = "translateY(0)";
      });
      const total = o.enterDelay + (r.N - 1) * o.stagger + ri * o.rowStagger + 1100;
      later(() => { r.entered = true; r.chips.forEach((c) => (c.style.transition = "transform .4s cubic-bezier(.15,.5,.05,1)")); }, total);
    });
  }

  // Fala: odległość próbki od kursora przez krzywą kosinusową daje uniesienie i przechył.
  function wave(r, x) {
    if (reduce || !r.entered) return;
    const tr = r.track.getBoundingClientRect();
    const cell = tr.width / r.N;
    const leftOf = (n) => n * cell - (r.N > 1 ? n / (r.N - 1) : 0) * r.shift * cell;
    const offset = leftOf(1) - leftOf(0);
    rows.forEach((other) => { if (other !== r) rest(other); });
    r.chips.forEach((chip, n) => {
      const chipLeft = tr.left + leftOf(n) + offset / 2;
      const delta = n === r.N - 1 ? Math.min(x - chipLeft, 0) : x - chipLeft;
      const norm = 1 - Math.max(0, Math.min(Math.abs(delta) / ((tr.width * r.reach) / 2), 1));
      const eased = delta > 0 ? cosEase(norm, 2) : cosDouble(norm, 3, 2);
      const closest = n === r.N - 1 ? delta === 0 || Math.abs(delta) <= offset / 2 : delta > 0 ? Math.abs(delta) < offset / 2 : Math.abs(delta) <= offset / 2;
      chip.style.transform = `translateY(${eased * -o.lift}%) rotate(${eased * r.tilt}deg)`;
      chip.firstChild.style.opacity = closest ? 1 : 0;
    });
  }
  function rest(r) { if (!r.entered) return; r.chips.forEach((c) => { c.style.transform = "translateY(0)"; c.firstChild.style.opacity = 0; }); }

  let io = null, dead = false;
  if (reduce) rows.forEach((r) => (r.entered = true));
  else if (o.autoplay) {
    io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); io = null; play(); } }, { threshold: 0.3 });
    io.observe(root);
  }

  return {
    play, // odtwórz wejście jeszcze raz
    // pokaż falę tak, jakby kursor stał w punkcie x (px w oknie) nad rzędem rowIndex; null = spokój
    pointAt(x, rowIndex) { if (rowIndex == null) rows.forEach(rest); else wave(rows[rowIndex], x); },
    get rows() { return rows.map((r) => r.track); },
    destroy() {
      if (dead) return;
      dead = true;
      for (const t of timers) clearTimeout(t);
      if (io) io.disconnect();
      root.remove();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { swatchFan };
