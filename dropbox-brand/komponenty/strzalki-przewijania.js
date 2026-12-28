/**
 * Pulsujące strzałki w dół
 * Dwie strzałki w rogu co kilka sekund zjeżdżają w dół i nabierają koloru, jedna tuż po drugiej,
 * a potem wolno wracają i blakną. Zachęta do przewinięcia strony.
 *
 * Użycie:
 *   <header id="hero" style="position:relative;height:100vh">…</header>
 *   <script src="strzalki-przewijania.js"></script>
 *   <script>scrollChevrons(document.getElementById("hero"));</script>
 *
 * Strzałki dokłada sam (prawy dolny róg elementu). Kliknięcie przewija o jeden ekran w dół.
 * Kolory, wielkość i położenie bierze z opcji, reguły button{…} i svg{…} strony ich nie ruszą.
 * Zależności: brak. Jeden plik.
 */
function scrollChevrons(el, options) {
  const o = Object.assign(
    {
      size: 52, // szerokość strzałki, px
      right: 14, // odległość od prawej krawędzi, px
      bottom: 30, // odległość dolnej strzałki od dołu, px
      spacing: 12, // odstęp między strzałkami w pionie, px
      drop: 18, // jak daleko zjeżdża strzałka, px
      restColor: "#CFC8BB", // kolor w spoczynku
      activeColor: "#E8590C", // kolor w dole ruchu
      showDelay: 2500, // po ilu ms strzałki się pojawiają
      interval: 2500, // co ile ms puls
      stagger: 75, // opóźnienie drugiej strzałki, ms
      hideOnScroll: true, // znikają, gdy strona jest przewinięta
      scrollOnClick: true, // kliknięcie przewija o wysokość okna
      label: "Przewiń w dół", // opis dla czytników ekranu
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dsc-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dsc-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dsc-host){position:relative}
:where(.dsc-wrap){--dsc-op:0}
:where(.dsc-wrap.dsc-visible){--dsc-op:1}
:where(.dsc-wrap.dsc-gone){--dsc-op:0;pointer-events:none}
:where(.dsc-chev){display:block;position:absolute;left:0;color:var(--dsc-rest);--dsc-tr:transform 1.6s cubic-bezier(.2,0,.3,1),color 1.5s cubic-bezier(.2,0,.3,1)}
:where(.dsc-chev.dsc-on){transform:translateY(var(--dsc-drop));color:var(--dsc-active);--dsc-tr:transform .65s cubic-bezier(.6,0,.6,1),color .65s cubic-bezier(.6,0,.6,1)}`;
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
  el.classList.add("dsc-host");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";

  const wrap = document.createElement("button");
  wrap.type = "button";
  wrap.className = "dsc-wrap";
  wrap.setAttribute("aria-label", o.label);
  wrap.style.cssText = "position:absolute;z-index:10;box-sizing:border-box;min-width:0;min-height:0;max-width:none;margin:0;padding:0;border:0;border-radius:0;background:none;color:#000;box-shadow:none;cursor:pointer;font:400 13.3333px Arial;line-height:0;letter-spacing:normal;text-transform:none;opacity:var(--dsc-op);transition:opacity 1.5s";
  el.appendChild(wrap);
  const chevs = [0, 1].map((i) => {
    const c = document.createElement("dsc-chev");
    c.className = "dsc-chev";
    c.style.transition = "var(--dsc-tr)";
    c.innerHTML = '<svg viewBox="0 0 52 22" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="display:block;width:100%;height:auto;max-width:none;overflow:visible;fill:none;stroke:currentColor;transition:none"><path d="M3 3 L26 19 L49 3" style="transition:none"/></svg>';
    wrap.appendChild(c);
    return c;
  });

  function layout() {
    const s = o.size;
    Object.assign(wrap.style, { right: o.right + "px", bottom: o.bottom + "px", width: s + "px", height: s * 0.42 + o.spacing + o.drop + "px" });
    wrap.style.setProperty("--dsc-rest", o.restColor);
    wrap.style.setProperty("--dsc-active", o.activeColor);
    wrap.style.setProperty("--dsc-drop", o.drop + "px");
    chevs.forEach((c, i) => { c.style.width = s + "px"; c.style.top = (i === 0 ? 0 : o.spacing) + "px"; });
  }

  // puls: klasa dodana na chwilę; po końcu przejścia zdejmowana, więc strzałka wraca wolniej
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  function pulse() {
    if (reduce) return;
    chevs.forEach((c, i) => later(() => {
      c.classList.add("dsc-on");
      const off = (e) => { if (e && e.propertyName !== "transform") return; c.removeEventListener("transitionend", off); c.classList.remove("dsc-on"); };
      c.addEventListener("transitionend", off);
      later(() => off(), 900); // zapas, gdy przejście się nie odpali (karta w tle)
    }, i * o.stagger));
  }

  let iv = 0, visible = true, dead = false;
  const start = () => { if (!iv && !reduce && visible) { pulse(); iv = setInterval(pulse, o.interval); } };
  const stop = () => { clearInterval(iv); iv = 0; };
  layout();
  later(() => wrap.classList.add("dsc-visible"), reduce ? 0 : o.showDelay);
  later(start, reduce ? 0 : o.showDelay + 500);

  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (!visible) stop(); else if (wrap.classList.contains("dsc-visible")) start(); });
  io.observe(el);
  const onScroll = () => wrap.classList.toggle("dsc-gone", window.scrollY > 40);
  if (o.hideOnScroll) window.addEventListener("scroll", onScroll, { passive: true });
  const onClick = () => { if (o.scrollOnClick) window.scrollBy({ top: innerHeight, behavior: reduce ? "auto" : "smooth" }); };
  wrap.addEventListener("click", onClick);

  return {
    pulse, // jeden puls od razu
    set(next) { Object.assign(o, next); layout(); },
    destroy() {
      if (dead) return;
      dead = true;
      stop(); timers.forEach(clearTimeout); io.disconnect();
      window.removeEventListener("scroll", onScroll);
      wrap.remove();
      el.classList.remove("dsc-host");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { scrollChevrons };
