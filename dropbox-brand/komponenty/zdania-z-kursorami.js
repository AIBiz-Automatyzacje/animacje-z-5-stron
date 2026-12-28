/**
 * Zdania z kursorami
 * Jasne zdania przy przewijaniu ciemnieją słowo po słowie, a obok tekstu krążą kursory
 * współpracowników z podpisem roli, które pod koniec stają w stałych miejscach; z boku linia
 * i licznik procentów pokazują postęp.
 *
 * Użycie:
 *   <div id="zdania"><p>Każda lekcja przeszła przez kilka par oczu.</p></div>
 *   <script src="zdania-z-kursorami.js"></script>
 *   <script>
 *     cursorSentences(document.getElementById("zdania"), {
 *       cursors: [{ label: "Redaktor", x: 0.7, y: 0.2 }, { label: "Korektor", x: 0.2, y: 0.9 }] });
 *   </script>
 *
 * Kolor słowa liczy się z postępu w krótkim oknie (10% zakresu), przesuniętym dla kolejnych słów
 * na 70% zakresu, z krzywą easeOutQuad; kontur z cienia tekstu gaśnie razem z kolorem.
 * Kursory jadą po torach z sinusa i kosinusa o losowej amplitudzie, które przy postępie 1 schodzą
 * do punktu docelowego. Postęp liczy się z przewijania strony albo z setProgress().
 * Krój i wielkość tekstu ustawiasz w swoim CSS, kolor słów bierze się z opcji `from` i `to`.
 * Przy włączonym „ogranicz ruch” tekst jest od razu ciemny, a kursory stoją na miejscu.
 *
 * Zależności: brak. Jeden plik.
 */
function cursorSentences(el, options) {
  const o = Object.assign(
    {
      from: "#FFFFFF", // kolor słowa przed odsłonięciem
      to: "#141414", // kolor słowa po odsłonięciu
      outline: "115,108,100", // kolor konturu (r,g,b), gaśnie razem ze słowem
      window: 0.1, // ile zakresu trwa ciemnienie jednego słowa
      spread: 0.7, // na jaką część zakresu rozkładają się starty słów
      cursors: [], // [{ label, x, y (0..1 w obrębie el, punkt docelowy), bg, ink }]
      amplitude: [0.06, 0.14], // zakres losowej amplitudy torów jako ułamek szerokości/wysokości el
      side: true, // linia postępu i licznik z boku
      sideLabel: (n) => `${n}% ukończono`, // tekst licznika
      scroll: true, // true = postęp z przewijania okna; false = tylko setProgress()
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "czk-";
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("czk-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "czk-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.czk-host){position:relative}
:where(.czk-w){display:inline}
:where(.czk-side){display:block;position:absolute;left:-2.2em;top:0;bottom:0;width:1px;background:#E5E1D8;font:500 clamp(9px,1vw,12px)/1 Inter,system-ui,sans-serif;color:#6E6A61;pointer-events:none}
:where(.czk-mark){display:block;position:absolute;left:-3px;top:0;width:7px;height:7px;border-radius:50%;background:#E8590C}
:where(.czk-pct){display:block;position:absolute;right:12px;top:-.35em;white-space:nowrap}
:where(.czk-cur){display:block;position:absolute;left:0;top:0;pointer-events:none;will-change:transform;z-index:2}
:where(.czk-tag){position:relative;display:flex;align-items:center;gap:.4em;border-radius:99px;white-space:nowrap;font:600 clamp(9px,1.25vw,14px)/1 Inter,system-ui,sans-serif;box-shadow:0 2px 8px rgba(20,20,20,.12)}
:where(.czk-mono){width:1.55em;height:1.55em;border-radius:50%;display:grid;place-items:center;font-size:.78em;background:rgba(20,20,20,.82);color:#fff}
:where(.czk-label){display:block}
:where(.czk-arrow){position:absolute;top:-.6em;left:-.5em}`;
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
  el.classList.add("czk-host");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";

  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const A = hex(o.from), B = hex(o.to);

  // ---------- słowa ----------
  const swapped = []; // [tekst strony, węzły wstawione w jego miejsce]
  const words = [];
  (function split(node) {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const s = document.createElement("czk-w"); s.className = P + "w"; s.style.transition = "none"; s.textContent = part;
          frag.appendChild(s); words.push(s);
        });
        if (!frag.firstChild) continue;
        swapped.push([child, Array.from(frag.childNodes)]);
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && !child.classList.contains(P + "cur")) split(child);
    }
  })(el);

  // ---------- pasek boczny ----------
  let side = null, mark = null, pct = null;
  if (o.side) {
    side = document.createElement("czk-side"); side.className = P + "side";
    mark = document.createElement("czk-mark"); mark.className = P + "mark"; mark.style.transition = "none";
    pct = document.createElement("czk-pct"); pct.className = P + "pct";
    mark.appendChild(pct); side.appendChild(mark); el.appendChild(side);
  }

  // ---------- kursory ----------
  const rnd = (a, b) => a + Math.random() * (b - a);
  const COLORS = [["#E8590C", "#FFFFFF"], ["#141414", "#FAF8F4"], ["#F9BC93", "#141414"], ["#6E6A61", "#FAF8F4"]];
  const cursors = o.cursors.map((c, i) => {
    const [bg, ink] = [c.bg || COLORS[i % COLORS.length][0], c.ink || COLORS[i % COLORS.length][1]];
    const d = document.createElement("czk-cur"); d.className = P + "cur"; d.style.transition = "none"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = `<czk-tag class="${P}tag" style="padding:.28em .7em .28em .3em;background:${bg};color:${ink}"><czk-mono class="${P}mono"></czk-mono><czk-label class="${P}label"></czk-label>
      <svg class="${P}arrow" viewBox="0 0 16 16" style="width:1.1em;height:1.1em;max-width:none"><path d="M1 1l14 5.5-5.6 2-2 5.6z" style="fill:${bg};stroke:#fff;stroke-width:1.2;stroke-linejoin:round"/></svg></czk-tag>`;
    d.querySelector("." + P + "mono").textContent = (c.label || "?").slice(0, 1).toUpperCase();
    d.querySelector("." + P + "label").textContent = c.label || "";
    el.appendChild(d);
    // losowe tory: częstotliwości i amplitudy jak w oryginale (te same liczby w obu rolach)
    const a = rnd(3, 8), b = rnd(4, 9), ax = rnd(o.amplitude[0], o.amplitude[1]), ay = rnd(o.amplitude[0], o.amplitude[1]) * 1.6;
    return { d, x: c.x, y: c.y, a, b, ax, ay, kind: i % 3 };
  });

  const easeOutQuad = (x) => 1 - (1 - x) * (1 - x);
  let progress = -1;
  function setProgress(p) {
    p = Math.max(0, Math.min(1, p));
    if (p === progress) return;
    progress = p;
    const N = words.length || 1;
    words.forEach((s, i) => {
      const r = easeOutQuad(Math.max(0, Math.min(1, (p - (o.spread * i) / N) / o.window)));
      const c = A.map((v, k) => Math.round(v + (B[k] - v) * r));
      s.style.color = `rgb(${c.join(",")})`;
      const sh = `rgba(${o.outline},${1 - r})`;
      s.style.textShadow = r >= 1 ? "none" : `1px 1px 0 ${sh}, -1px -1px 0 ${sh}, 1px -1px 0 ${sh}, -1px 1px 0 ${sh}`;
    });
    if (side) { mark.style.top = p * 100 + "%"; pct.textContent = o.sideLabel(Math.round(p * 100)); }
    const e = easeOutQuad(p), W = el.clientWidth, H = el.clientHeight, k = 1 - e;
    cursors.forEach((c) => {
      // tor: kosinus/sinus od (1 − postęp); przy postępie 1 przesunięcie jest stałe, więc odejmujemy je
      let dx, dy;
      if (c.kind === 1) { dx = Math.sin(k * c.a) * c.ax; dy = Math.cos(k * c.b) * c.ay - c.ay; }
      else { dx = Math.cos(k * c.a) * c.ax - c.ax; dy = Math.sin(k * c.b) * c.ay; }
      c.d.style.transform = `translate(${(c.x + dx) * W}px,${(c.y + dy) * H}px)`;
    });
  }

  let raf = 0, visible = true, io = null, dead = false;
  function fromScroll() {
    raf = 0;
    const r = el.getBoundingClientRect();
    const path = r.top - r.height * 0.5, limit = r.height * 0.8;
    setProgress(-path / limit);
  }
  const onScroll = () => { if (visible && !raf) raf = requestAnimationFrame(fromScroll); };
  if (reduce) setProgress(1);
  else if (o.scroll) {
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) onScroll(); });
    io.observe(el);
    fromScroll();
  } else setProgress(0);

  return {
    setProgress: (p) => { if (!reduce) setProgress(p); },
    get progress() { return progress; },
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf);
      if (io) io.disconnect();
      removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll);
      if (side) side.remove();
      cursors.forEach((c) => c.d.remove());
      swapped.forEach(([text, put]) => { put[0].replaceWith(text); put.forEach((n) => n.remove()); });
      el.classList.remove(P + "host");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { cursorSentences };
