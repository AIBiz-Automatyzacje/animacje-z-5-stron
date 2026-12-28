/**
 * Tekst i tło z przewijania
 * Duży akapit stoi jako kontury liter; przy przewijaniu słowa po kolei wypełniają się kolorem od lewej,
 * a tło sekcji przeskakuje na kolejne kolory razem z kolorem liter.
 *
 * Użycie:
 *   <section id="sekcja"><h2 id="manifest">Paleta to głos marki</h2></section>
 *   <script src="tekst-i-tlo-z-przewijania.js"></script>
 *   <script>
 *     scrollFillText(document.getElementById("manifest"), { section: document.getElementById("sekcja"),
 *       stages: [{ from: 0, bg: "#fff", fg: "#141414" }, { from: 2, bg: "#141414", fg: "#E8590C" }] });
 *   </script>
 *
 * Każde słowo ma dwie warstwy: pod spodem kontur (litery w kolorze tła z obwódką z cienia tekstu),
 * na wierzchu pełny kolor odsłaniany maską. Postęp dzieli się między słowa według liczby liter.
 * Krój i wielkość tekstu ustawiasz w swoim CSS. Tło sekcji i kolor słów idą parą z opcji `stages`; inny tekst
 * w tej samej sekcji zostaje w swoim kolorze (przemalujesz go w onStage).
 * Postęp liczy się sam z przewijania strony (start, gdy sekcja jest 40% wysokości okna od góry)
 * albo podajesz go ręcznie: scroll: false i setProgress(0..1).
 * Przy włączonym „ogranicz ruch” tekst jest od razu wypełniony, a tło ma kolor ostatniego etapu.
 *
 * Zależności: brak. Jeden plik.
 */
function scrollFillText(el, options) {
  const o = Object.assign(
    {
      section: null, // element, któremu zmienia się tło; null = sam `el`
      stages: [{ from: 0, bg: "#FFFFFF", fg: "#141414" }], // od którego słowa (indeks) jaki kolor tła i liter
      scroll: true, // true = postęp z przewijania okna; false = tylko setProgress()
      startAt: 0.4, // start, gdy góra sekcji jest na tej części wysokości okna
      outline: 1, // grubość konturu w px
      bgTransition: 250, // ms przejścia koloru tła i liter (0 = natychmiastowa zmiana; na nagraniu oryginału trwa od ok. 150 do 350)
      onStage: null, // funkcja(index) przy zmianie etapu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "stf-";
  const section = o.section || el;
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("stf-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "stf-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.stf-w){position:relative;display:inline-block;white-space:nowrap}
:where(.stf-base){display:inline}
:where(.stf-fill){display:block;position:absolute;left:0;top:0;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,#000 50%,transparent 50%);mask-image:linear-gradient(90deg,#000 50%,transparent 50%);-webkit-mask-size:200% 100%;mask-size:200% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:100% 0;mask-position:100% 0}`;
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
  const T = `${o.bgTransition}ms linear`;
  pin(section, { transition: `background-color ${T}` });

  // ---------- podział na słowa (elementy wewnątrz, np. kropki kolorów, zostają bez zmian) ----------
  const swapped = []; // [tekst strony, węzły wstawione w jego miejsce]
  const words = [];
  (function split(node) {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement("stf-w"); w.className = P + "w"; w.style.transition = "none";
          const base = document.createElement("stf-base"); base.className = P + "base"; base.style.transition = `color ${T},text-shadow ${T}`; base.textContent = part;
          const fill = document.createElement("stf-fill"); fill.className = P + "fill"; fill.style.transition = `color ${T}`; fill.textContent = part; fill.setAttribute("aria-hidden", "true");
          w.append(base, fill); frag.appendChild(w);
          words.push({ base, fill, len: part.length });
        });
        if (!frag.firstChild) continue;
        swapped.push([child, Array.from(frag.childNodes)]);
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.childNodes.length && !child.matches("svg,img")) split(child);
    }
  })(el);

  const total = words.reduce((s, w) => s + w.len, 0) || 1;
  let acc = 0;
  words.forEach((w) => { w.start = acc / total; acc += w.len; w.end = acc / total; });
  const stages = o.stages.slice().sort((a, b) => a.from - b.from);
  let stageIndex = -1, progress = -1;

  function setStage(i) {
    if (i === stageIndex) return;
    stageIndex = i;
    const s = stages[i], t = o.outline, c = s.fg;
    section.style.backgroundColor = s.bg;
    const shadow = `${t}px ${t}px 0 ${c}, -${t}px -${t}px 0 ${c}, ${t}px -${t}px 0 ${c}, -${t}px ${t}px 0 ${c}`;
    words.forEach((w) => { w.base.style.color = s.bg; w.base.style.textShadow = shadow; w.fill.style.color = c; });
    if (o.onStage) o.onStage(i);
  }

  function setProgress(p) {
    p = Math.max(0, Math.min(1, p));
    if (p === progress) return;
    progress = p;
    // etap: ostatni, którego pierwsze słowo już zaczęło się wypełniać
    let si = 0;
    stages.forEach((s, i) => { const w = words[Math.min(s.from, words.length - 1)]; if (s.from === 0 || (w && p >= w.start)) si = i; });
    setStage(si);
    words.forEach((w) => {
      const r = Math.max(0, Math.min(1, (p - w.start) / (w.end - w.start)));
      const pos = 100 * (1 - r) + "% 0";
      w.fill.style.webkitMaskPosition = pos; w.fill.style.maskPosition = pos;
    });
  }

  // ---------- przewijanie strony ----------
  let raf = 0, visible = true, io = null, dead = false;
  function fromScroll() {
    raf = 0;
    const r = section.getBoundingClientRect();
    const offset = innerHeight * o.startAt;
    const end = Math.max(1, r.height - offset);
    setProgress(-(r.top - offset) / end);
  }
  const onScroll = () => { if (visible && !raf) raf = requestAnimationFrame(fromScroll); };
  if (reduce) setProgress(1);
  else if (o.scroll) {
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) onScroll(); });
    io.observe(section);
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
      swapped.forEach(([text, put]) => { put[0].replaceWith(text); put.forEach((n) => n.remove()); });
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { scrollFillText };
