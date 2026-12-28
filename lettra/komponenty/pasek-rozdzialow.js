/**
 * Pasek rozdziałów
 * Pionowy rząd kropek przy krawędzi: kropka bieżącego rozdziału rozciąga się w kapsułkę, która napełnia się w miarę przewijania.
 *
 * Użycie:
 *   <nav id="rozdzialy" style="position:fixed;left:16px;top:50%;transform:translateY(-50%);color:#fff;font-size:16px"><a href="#start">Start</a><a href="#oferta">Oferta</a><a href="#kontakt">Kontakt</a></nav>
 *   <section id="start" style="height:140vh;background:#2f6f4f"></section>
 *   <section id="oferta" style="height:140vh;background:#a8380a"></section>
 *   <section id="kontakt" style="height:140vh;background:#1d2b4a"></section>
 *   <script src="pasek-rozdzialow.js"></script>
 *   <script>chapterRail(document.getElementById("rozdzialy"));</script>
 *
 * Każdy odnośnik prowadzi do sekcji o podanym id, w tej samej kolejności, w jakiej sekcje stoją na stronie (od 2 pozycji, wygodnie do 8).
 * Tekst odnośnika nie jest widoczny, ale czyta go czytnik ekranu i pokazuje dymek po najechaniu.
 * Kolor kropek to `color` elementu, wielkość rośnie z rozmiarem czcionki (przy 16 px kropka ma 9,4 px, a kapsułka 48,3 px).
 * Każdy znacznik ma od razu wysokość kapsułki i jest tylko przycięty do kropki, więc zmiana rozdziału nie przesuwa układu.
 * Klik przeskakuje do sekcji od razu; płynnie: behavior "smooth". Poza klikiem komponent nie rusza przewijania.
 * Gdy strona przewija się w elemencie, a nie w oknie, podaj go w opcji `scroller`. Wysokość sekcji mierzy sam po zmianie rozmiaru.
 * Przy „ogranicz ruch” kapsułka przeskakuje bez rozciągania. Zależności: brak.
 */
function chapterRail(el, options) {
  const o = Object.assign(
    {
      scroller: window, // okno albo element z własnym przewijaniem
      behavior: "auto", // "auto" albo "smooth": jak przewija klik
      duration: 400, // rozciąganie kapsułki w ms
      ease: "cubic-bezier(.77,0,.175,1)", // krzywa rozciągania
      offset: 0, // o ile px wcześniej liczyć początek sekcji (np. wysokość przyklejonego nagłówka)
      onChange: null, // funkcja(numer rozdziału od 0)
    },
    options || {}
  );
  const links = Array.from(el.querySelectorAll("a[href^='#']"));
  const sections = links.map((a) => document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1))));
  if (links.length < 2 || sections.some((s) => !s)) {
    console.warn("chapterRail: potrzeba co najmniej dwóch odnośników, a każdy musi prowadzić do istniejącej sekcji. Brak: " + links.filter((_, i) => !sections[i]).map((a) => a.getAttribute("href")).join(", "));
    return { setProgress() {}, refresh() {}, destroy() {} };
  }

  // ---------- style: przegrywają ze stylami strony ----------
  const STYLE = "crail-style";
  let st = document.getElementById(STYLE);
  if (!st) {
    st = document.createElement("style"); st.id = STYLE; st.dataset.uses = 0;
    st.textContent = `:where(.crail){--rail-u:calc(1em/16);--rail-w:calc(24*var(--rail-u));--rail-dot:calc(9.37198*var(--rail-u));--rail-cap:calc(48.3017*var(--rail-u));--rail-gap:calc(5.76737*var(--rail-u));--rail-pitch:calc(var(--rail-dot) + var(--rail-gap));--rail-extra:calc(var(--rail-cap) - var(--rail-dot));display:block;position:relative;z-index:20;width:var(--rail-w);height:calc(var(--rail-cap) + (var(--rail-n) - 1)*var(--rail-pitch));-webkit-backdrop-filter:blur(calc(1.442*var(--rail-u)));backdrop-filter:blur(calc(1.442*var(--rail-u)));border-radius:calc(12*var(--rail-u))}
:where(.crail-link){position:absolute;left:0;top:calc(var(--rail-gap)/-2);width:var(--rail-w);height:var(--rail-pitch);border-radius:calc(12*var(--rail-u));color:inherit;transform:translateY(calc(var(--i)*var(--rail-pitch) + var(--after)*var(--rail-extra)));touch-action:manipulation;-webkit-tap-highlight-color:transparent}
:where(.crail-link[aria-current=step]){height:calc(var(--rail-cap) + var(--rail-gap))}
:where(.crail-link:focus-visible){outline:2px solid currentColor;outline-offset:2px}
:where(.crail-name){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
:where(.crail-marker){position:absolute;top:calc(var(--rail-gap)/2 - var(--after)*var(--rail-extra));left:calc((var(--rail-w) - var(--rail-dot))/2);width:var(--rail-dot);height:var(--rail-cap);pointer-events:none;filter:drop-shadow(0 0 calc(1.874*var(--rail-u)) rgba(241,241,241,.3))}
:where(.crail-shape){position:absolute;inset:0;clip-path:inset(calc(var(--after)*var(--rail-extra)) 0 calc((1 - var(--after))*var(--rail-extra)) 0 round 9999px);transition:clip-path var(--rail-time) var(--rail-ease)}
:where(.crail-link[aria-current=step]) :where(.crail-shape){clip-path:inset(0 0 0 0 round 9999px)}
:where(.crail-track,.crail-fill){position:absolute;inset:0;background:currentColor}
:where(.crail-track){opacity:.5;transition:opacity .15s}
:where(.crail-link:hover,.crail-link:focus-visible) :where(.crail-track){opacity:.75}
:where(.crail-fill){opacity:0;border-radius:9999px;transform:translateY(-100%);transition:opacity var(--rail-time) var(--rail-ease)}
:where(.crail-link[aria-current=step]) :where(.crail-fill){opacity:.5}
@media (prefers-reduced-motion:reduce){:where(.crail-shape,.crail-fill,.crail-track){transition:none}}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;

  // ---------- znaczniki ----------
  const saved = el.getAttribute("style"), texts = links.map((a) => a.innerHTML);
  el.classList.add("crail"); el.style.setProperty("--rail-n", links.length); el.style.setProperty("--rail-time", o.duration + "ms"); el.style.setProperty("--rail-ease", o.ease);
  if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", "Rozdziały");
  const fills = links.map((a, i) => {
    const name = document.createElement("span"), marker = document.createElement("span");
    name.className = "crail-name"; name.append(...a.childNodes); marker.className = "crail-marker"; marker.setAttribute("aria-hidden", "true");
    marker.innerHTML = '<span class="crail-shape"><span class="crail-track"></span><span class="crail-fill"></span></span>';
    a.classList.add("crail-link"); a.style.setProperty("--i", i); a.append(name, marker); if (!a.title) a.title = name.textContent.trim();
    return marker.querySelector(".crail-fill");
  });

  // ---------- przewijanie zamienione na numer rozdziału i postęp ----------
  const root = o.scroller === window ? document.documentElement : o.scroller;
  const position = () => (o.scroller === window ? window.scrollY : o.scroller.scrollTop);
  let starts = [], end = 1, active = -1, raf = 0;
  function measure() {
    const base = o.scroller === window ? 0 : root.getBoundingClientRect().top, at = position();
    starts = sections.map((s) => s.getBoundingClientRect().top - base + at - o.offset);
    end = Math.max(1, root.scrollHeight - root.clientHeight);
    const last = starts[starts.length - 1]; // krótka ostatnia sekcja nigdy nie dojedzie do góry: ściśnij początki, żeby też dostała swój czas
    if (last > end * 0.96) starts = starts.map((s) => (s > 0 ? (s / last) * end * 0.9 : s));
    update();
  }
  function paint(index, progress) {
    if (index !== active) {
      active = index;
      links.forEach((a, i) => { a.style.setProperty("--after", i > index ? 1 : 0); if (i === index) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current"); });
      if (o.onChange) o.onChange(index);
    }
    fills[index].style.transform = `translateY(${((progress - 1) * 100).toFixed(2)}%)`;
  }
  function update() {
    raf = 0; const y = position() + 1; let i = 0;
    while (i < starts.length - 1 && y >= starts[i + 1]) i++;
    const to = i < starts.length - 1 ? starts[i + 1] : end + 1;
    paint(i, Math.max(0, Math.min(1, (y - Math.max(0, starts[i])) / Math.max(1, to - Math.max(0, starts[i])))));
  }
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  const onClick = (e) => {
    const a = e.target.closest(".crail-link"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
    const i = links.indexOf(a), smooth = o.behavior === "smooth" && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    o.scroller.scrollTo({ top: Math.max(0, starts[i]) + (i ? 1 : 0), behavior: smooth ? "smooth" : "instant" });
  };
  o.scroller.addEventListener("scroll", onScroll, { passive: true }); el.addEventListener("click", onClick);
  const ro = new ResizeObserver(measure); sections.forEach((s) => ro.observe(s)); if (root !== document.documentElement) ro.observe(root); window.addEventListener("resize", measure);
  measure();

  return {
    /** ustaw ręcznie: setProgress(2, 0.4) to trzeci rozdział w 40% */
    setProgress: paint,
    refresh: measure,
    get index() { return active; },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("resize", measure); o.scroller.removeEventListener("scroll", onScroll); el.removeEventListener("click", onClick);
      links.forEach((a, i) => { a.innerHTML = texts[i]; a.classList.remove("crail-link"); a.removeAttribute("aria-current"); a.removeAttribute("title"); ["--i", "--after"].forEach((n) => a.style.removeProperty(n)); });
      el.classList.remove("crail"); if (saved === null) el.removeAttribute("style"); else el.setAttribute("style", saved);
      st.dataset.uses = +st.dataset.uses - 1; if (st.dataset.uses < 1) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { chapterRail };
