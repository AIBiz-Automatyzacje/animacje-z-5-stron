/**
 * Kafle składane przewijaniem
 * Przewijanie zamienia dużą kartę z nagłówkiem w kolorowy kwadrat, a osiem kafli wlatuje z czterech stron
 * i składa się w mozaikę z małym przyciskiem pośrodku. Przewinięcie w górę rozrzuca je z powrotem.
 *
 * Użycie:
 *   <section id="trasa" style="height:400vh"><div id="mozaika" style="position:sticky;top:0;height:100vh">
 *     <a data-tile href="#">…</a> (8 razy)
 *     <div data-center><div data-center-start>Duża karta</div><div data-center-mid>Kwadrat</div></div>
 *   </div></section>
 *   <script src="kafle-z-przewijania.js"></script>
 *   <script>
 *     // droga przewijania to 400vh minus jedno okno, czyli 300vh; jej ostatnia 1/3 (100vh) to postój z ułożoną mozaiką
 *     scrollTiles(document.getElementById("mozaika"), { track: document.getElementById("trasa"), hold: 1 / 3 });
 *   </script>
 *
 * Postęp liczy sam z przewijania strony (opcja track) albo przyjmuje go z zewnątrz: setProgress(0..1).
 * Kafle rozkłada w wiatraczek wokół środka: kolejność kafli od lewego górnego do prawego dolnego.
 * Wygląd kafli, krój i odstępy w środku ustawiasz w swoim CSS. Miejsce i rozmiar kafli oraz kolory środkowego pola
 * (tło razem z kolorem napisu) ustawia komponent, kolory bierze z opcji.
 * Zależności: brak. Jeden plik.
 */
function scrollTiles(el, options) {
  const o = Object.assign(
    {
      track: null, // element, którego przewinięcie daje postęp; null = steruj przez setProgress()
      gap: 10, // odstęp między kaflami, px
      button: null, // bok środkowego przycisku w px; null = 10% krótszego boku (od 44 do 90)
      edgeColumn: 0.186, // szerokość skrajnych kolumn jako część szerokości
      startScale: 2, // skala kafli na początku
      vectors: [[4, 2], [-0.1, 1], [-1, -0.1], [-4, 2], [4, -2], [1, 0.1], [0.1, -1], [-4, -2]], // kierunki odlotu kafli
      curve: [1, 0.25, 0.85, 1], // krzywa postępu (cubic-bezier): wolno na początku, szybko na końcu
      startBg: "#FFFFFF", startColor: "#141414", // duża karta na starcie
      midBg: "#E8590C", midColor: "#FFFFFF", // kwadrat i przycisk
      lineColor: "#141414", // linie wokół środka (gasną pod koniec)
      maxStart: 800, maxMid: 500, // największy bok karty i kwadratu, px
      snap: true, // przy przewijaniu strony dosuń do ułożonej mozaiki, gdy brakuje do niej mniej niż 200 px
      hold: 0, // postój: jaka część drogi przewijania na końcu stoi z ułożoną mozaiką (0 = układa się do samego końca trasy, 0.33 przy trasie 400vh = jedna wysokość okna postoju); działa z opcją track
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tiles = Array.from(el.querySelectorAll("[data-tile]")).slice(0, 8);
  const center = el.querySelector("[data-center]");
  const cStart = center && center.querySelector("[data-center-start]");
  const cMid = center && center.querySelector("[data-center-mid]");
  const cEnd = center && center.querySelector("[data-center-end]");

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dst-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dst-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dst-root){position:relative;overflow:hidden}
:where(.dst-center>[data-center-end]){position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
:where(.dst-line){display:block;position:absolute;pointer-events:none;z-index:4;opacity:.4}
:where(.dst-lh){left:0;width:100%;height:1px}
:where(.dst-lv){top:0;height:100%;width:1px}`;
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
  el.classList.add("dst-root");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  tiles.forEach((t) => { t.classList.add("dst-tile"); pin(t, { position: "absolute", "box-sizing": "border-box", margin: "0", "max-width": "none", "will-change": "transform", "transform-origin": "50% 50%", transition: "opacity .45s ease" }); });
  if (center) { center.classList.add("dst-center"); pin(center, { position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", "box-sizing": "border-box", margin: "0", "max-width": "none", overflow: "hidden", "z-index": "5" }); }
  [cStart, cMid].forEach((c) => { if (c) pin(c, { transition: "opacity .2s cubic-bezier(.2,.5,.5,1) .1s", "transform-origin": "0 0" }); });
  if (cEnd) pin(cEnd, { opacity: "0", transition: "none" });

  const lines = ["dst-lh", "dst-lh", "dst-lv", "dst-lv"].map((c) => {
    const d = document.createElement("dst-line");
    d.className = "dst-line " + c; d.style.background = o.lineColor; d.style.transition = "none"; el.appendChild(d); return d;
  });

  // krzywa cubic-bezier: x -> y przez wyszukiwanie połówkowe
  const bez = (t, a, b) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  const ease = (x) => {
    if (x <= 0 || x >= 1) return Math.max(0, Math.min(1, x));
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 20; i++) { t = (lo + hi) / 2; if (bez(t, o.curve[0], o.curve[2]) > x) hi = t; else lo = t; }
    return bez(t, o.curve[1], o.curve[3]);
  };

  let W = 0, H = 0, B = 60, progress = 0, state = 0, fromState1 = false, smooth3 = false, smoothTimer = 0, dead = false;

  function layout() {
    W = el.clientWidth; H = el.clientHeight;
    if (!W || !H) return;
    const g = o.gap;
    B = o.button || Math.round(Math.max(44, Math.min(90, Math.min(W, H) * 0.1)));
    const cx = W / 2, cy = H / 2, a = W * o.edgeColumn;
    const x1 = g, x2 = g + a, x5 = W - g - a, x6 = W - g; // skrajne kolumny
    const top = g, bot = H - g;
    // wiatraczek wokół przycisku (B × B) na środku
    const R = [
      [x1, top, x2, cy + B / 2], // 1 lewy górny, wysoki
      [x2 + g, top, cx + B / 2, cy - B / 2 - g], // 2 górny środkowy, szeroki
      [cx + B / 2 + g, top, x5 - g, cy + B / 2], // 3 górny środkowy, wysoki
      [x5, top, x6, cy - B / 2 - g], // 4 prawy górny, niski
      [x1, cy + B / 2 + g, x2, bot], // 5 lewy dolny, niski
      [x2 + g, cy - B / 2, cx - B / 2 - g, bot], // 6 dolny środkowy, wysoki
      [cx - B / 2, cy + B / 2 + g, x5 - g, bot], // 7 dolny środkowy, szeroki
      [x5, cy - B / 2, x6, bot], // 8 prawy dolny, wysoki
    ];
    tiles.forEach((t, i) => {
      const [l, tp, r, b] = R[i];
      Object.assign(t.style, { left: l + "px", top: tp + "px", width: r - l + "px", height: b - tp + "px" });
    });
    lines[0].style.top = cy - B / 2 + "px"; lines[1].style.top = cy + B / 2 + "px";
    lines[2].style.left = cx - B / 2 + "px"; lines[3].style.left = cx + B / 2 + "px";
    state = 0; // wymuś ponowne ustawienie przycisku
    render(false);
  }

  function setSize(px, trans) {
    if (!center) return;
    center.style.transition = trans || "none";
    center.style.width = px + "px"; center.style.height = px + "px";
  }

  function render(animated) {
    if (!W) return;
    const e = ease(progress);
    const s = o.startScale - (o.startScale - 1) * e;
    const fwd = e - 1, bwd = 1 - e;
    const yeet = (Math.max(W, H) - B) / 2 / o.startScale;
    tiles.forEach((t, i) => {
      const [x, y] = o.vectors[i] || [0, 0];
      const tx = (x > 0 ? fwd : bwd) * Math.abs(x * yeet), ty = (y > 0 ? fwd : bwd) * Math.abs(y * yeet);
      t.style.transform = `scale(${s}) translate(${tx}px, ${ty}px)`;
      t.style.pointerEvents = e > 0.95 ? "auto" : "none";
      t.style.opacity = e <= 0 && center ? 0 : 1; // przy dużej karcie kafle czekają ukryte
    });
    if (!center) return;
    const short = Math.min(W, H) - 64;
    const S1 = Math.min(o.maxStart, short), S2 = Math.min(o.maxMid, short);
    const bp2 = 0.05 + Math.max(W, H) / 5000;
    const T = animated ? "width .6s cubic-bezier(.5,0,.2,1), height .6s cubic-bezier(.5,0,.2,1), background-color .6s cubic-bezier(.5,0,.2,1), color .6s cubic-bezier(.5,0,.2,1)" : "none";
    let lineOp = 0.4, k = 0;
    if (e <= 0) {
      if (state !== 1) { state = 1; fromState1 = true; center.style.background = o.startBg; center.style.color = o.startColor; }
      setSize(S1 - 2, T);
      if (cStart) cStart.style.opacity = 1; if (cMid) cMid.style.opacity = 0;
    } else if (e < bp2) {
      if (state !== 2) {
        state = 2; smooth3 = true; clearTimeout(smoothTimer); smoothTimer = setTimeout(() => (smooth3 = false), 650);
        center.style.background = o.midBg; center.style.color = o.midColor;
      }
      setSize(S2, animated && fromState1 ? T : "none");
      if (cStart) cStart.style.opacity = 0; if (cMid) cMid.style.opacity = 1;
    } else {
      k = (e - bp2) / (1 - bp2);
      if (state !== 3) { state = 3; fromState1 = false; center.style.background = o.midBg; center.style.color = o.midColor; }
      const smooth = animated && smooth3 && e < bp2 + 0.1;
      setSize(S2 - k * (S2 - B), smooth ? "width .3s cubic-bezier(0,.8,.4,1), height .3s cubic-bezier(0,.8,.4,1)" : "none");
      if (cStart) cStart.style.opacity = 0; if (cMid) cMid.style.opacity = 0;
      if (e > 0.95) lineOp = 0.4 - ((e - 0.95) / 0.05) * 0.4;
    }
    const sc = `scale(${1 - k * 0.9})`;
    if (cStart) cStart.style.transform = sc; if (cMid) cMid.style.transform = sc;
    if (cEnd) cEnd.style.opacity = Math.max(0, Math.min(1, (k - 0.75) / 0.25));
    lines.forEach((l) => (l.style.opacity = lineOp));
  }

  // ---------- postęp z przewijania strony ----------
  let snapTimer = 0;
  const moving = 1 - Math.max(0, Math.min(0.95, o.hold)); // część drogi, na której mozaika się układa; reszta to postój
  function fromScroll() {
    const r = o.track.getBoundingClientRect();
    const run = (r.height - innerHeight) * moving;
    progress = run > 0 ? Math.max(0, Math.min(1, -r.top / run)) : 0;
    render(true);
    if (!o.snap) return;
    clearTimeout(snapTimer);
    snapTimer = setTimeout(() => {
      const now = o.track.getBoundingClientRect();
      const rest = (now.height - innerHeight) * moving + now.top; // ile zostało do ułożonej mozaiki
      if (now.top < 0 && rest > 0 && rest < 200) window.scrollBy({ top: rest, behavior: "smooth" });
    }, 250);
  }

  const ro = new ResizeObserver(layout);
  ro.observe(el);
  if (o.track && !reduce) { window.addEventListener("scroll", fromScroll, { passive: true }); }
  if (reduce) progress = 1;
  layout();
  if (o.track && !reduce) fromScroll();

  return {
    setProgress(p, animated) { progress = reduce ? 1 : Math.max(0, Math.min(1, p)); render(animated !== false); },
    get progress() { return progress; },
    destroy() {
      if (dead) return;
      dead = true;
      ro.disconnect(); clearTimeout(snapTimer); clearTimeout(smoothTimer);
      window.removeEventListener("scroll", fromScroll);
      lines.forEach((l) => l.remove());
      tiles.forEach((t) => t.classList.remove("dst-tile"));
      if (center) center.classList.remove("dst-center");
      el.classList.remove("dst-root");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { scrollTiles };
