/**
 * Menu z krzywych kart
 * Karty menu nadlatują z dołu i kładą się krzywo jak rzucone na stół, a przy zamykaniu tracą oparcie z jednej strony i spadają.
 *
 * Użycie:
 *   <button id="otworz" style="position:fixed;top:16px;right:16px;z-index:60"></button>
 *   <nav id="menu">
 *     <section data-toss="dark"><h3>Zbiory</h3><a href="#sad">Sad</a><a href="#ogrod">Ogród</a></section>
 *     <section data-toss="glass"><h3>Dla gości</h3><a href="#bilety">Bilety</a><a href="#dojazd">Dojazd</a></section>
 *     <h4 data-toss="plain">Więcej</h4><a data-toss="pill" href="#mapa">Mapa</a><a data-toss="pill" href="#kontakt">Kontakt</a>
 *     <div data-toss="paper">Arboretum, od 1912</div>
 *   </nav>
 *   <script src="menu-krzywe-karty.js"></script>
 *   <script>tossMenu(document.getElementById("menu"), { button: "#otworz" });</script>
 *
 * Do menu wchodzą tylko BEZPOŚREDNIE dzieci z atrybutem data-toss: dark (czarna karta), glass (szklana karta), plain (sam napis),
 * pill (mała pigułka) i paper (kartka wysunięta z lewego dolnego rogu, najwyżej jedna). Kolejność w HTML to kolejność wlatywania.
 * Pusty przycisk dostaje dwie kreski, które składają się w krzyżyk. Przycisk musi leżeć nad menu (z-index powyżej 55).
 * Kąt i opóźnienie każdej części nadpiszesz atrybutami data-tilt="-3" (stopnie) i data-delay="200" (ms).
 * Kolor zasłony: --toss-color na menu. Szerokość kolumny: --toss-width (domyślnie 390px, na komputerze kolumna stoi na środku).
 * Zamyka: przycisk, Escape, klik w tło albo w dowolny odnośnik. Zamknięte menu jest niedostępne z klawiatury (inert).
 * Gdy treść jest wyższa niż okno, menu samo się przewija. Na czas otwarcia strona pod spodem jest zablokowana.
 * Przy „ogranicz ruch” części tylko się pojawiają i gasną. Zależności: brak.
 */
function tossMenu(el, options) {
  const o = Object.assign(
    {
      button: null, // przycisk (selektor albo element), który otwiera i zamyka
      inside: false, // true: menu wypełnia swojego rodzica (position:relative) zamiast całego okna
      closeOnLink: true, // klik w odnośnik zamyka menu
      flight: 800, // lot części w ms, kartka z rogu dostaje o 200 więcej
      settle: 1000, // układanie kąta w ms, dłuższe od lotu
      fall: 290, // spadanie przy zamykaniu w ms
      stagger: 16, // co ile ms spada następna część, od ostatniej
      cards: [ // kolejne karty dark i glass: kąt, obrót startowy, skąd (px), opóźnienie, spadek: kąt, px, róg
        { tilt: 1.64, spin: 6, from: 120, delay: 30, fall: 7, drop: 14, pivot: "0% 0%" },
        { tilt: -1.41, spin: -7, from: 150, delay: 80, fall: -7, drop: 64, pivot: "100% 0%" },
      ],
      plain: { tilt: 0, spin: 0, from: 64, delay: 150, fall: 10, drop: 104, pivot: "0% 0%" },
      pills: [
        { tilt: 2.09, spin: 8, from: 72, delay: 180, fall: 12, drop: 112, pivot: "0% 0%" },
        { tilt: -4.43, spin: -10, from: 72, delay: 215, fall: -14, drop: 112, pivot: "100% 0%" },
        { tilt: -1.43, spin: -6, from: 72, delay: 250, fall: 10, drop: 130, pivot: "0% 0%" },
        { tilt: 7.37, spin: 14, from: 72, delay: 285, fall: -16, drop: 130, pivot: "100% 0%" },
      ],
      paper: { tilt: -15, spin: 16, from: 260, fromX: -40, delay: 430, fall: 6, drop: 20, pivot: "0% 100%" },
      onChange: null, // funkcja(czy otwarte)
    },
    options || {}
  );
  const pieces = Array.from(el.children).filter((c) => c.dataset.toss);
  const button = typeof o.button === "string" ? document.querySelector(o.button) : o.button;
  if (!pieces.length) { console.warn("tossMenu: menu nie ma bezpośrednich dzieci z atrybutem data-toss."); return { open() {}, close() {}, toggle() {}, destroy() {} }; }
  if (o.button && !button) console.warn("tossMenu: nie znaleziono przycisku podanego w opcji button.");

  // ---------- style: przegrywają ze stylami strony ----------
  const STYLE = "toss-style";
  let st = document.getElementById(STYLE);
  if (!st) {
    st = document.createElement("style"); st.id = STYLE; st.dataset.uses = 0;
    st.textContent = `:where(.toss-menu){position:fixed;inset:0;z-index:55;overflow:hidden;color:#fff;--toss-color:#006e7f;--toss-width:390px}
:where(.toss-menu[data-inside]){position:absolute}
:where(.toss-back){position:absolute;inset:0;transition:opacity .45s;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);background:radial-gradient(circle at 25% 25%,rgba(0,0,0,.11) .9px,transparent 1.2px) 0 0/5px 5px,radial-gradient(circle at 75% 75%,rgba(0,0,0,.11) .9px,transparent 1.2px) 0 0/5px 5px,color-mix(in srgb,var(--toss-color) 50%,transparent)}
:where(.toss-scroll){position:absolute;inset:0;overflow:hidden auto;overscroll-behavior:contain;scrollbar-width:none}
:where(.toss-column){position:relative;box-sizing:border-box;width:min(100%,var(--toss-width));min-height:100%;margin:0 auto;padding:68px 13px 0}
:where(.toss-column[data-paper]){padding-bottom:150px}
:where(.toss-item){display:block;transition:opacity .3s cubic-bezier(.23,1,.32,1),translate .3s cubic-bezier(.23,1,.32,1),rotate .3s cubic-bezier(.23,1,.32,1)}
:where(.toss-item[data-kind=pill]){display:inline-block;margin:0 14px 13px 0;vertical-align:top}
:where(.toss-item[data-kind=dark],.toss-item[data-kind=glass]){margin:0 0 20px}
:where(.toss-item[data-kind=plain]){margin:24px 12px 14px}
:where(.toss-item[data-kind=paper]){position:absolute;left:-26px;bottom:-44px;pointer-events:none}
:where(.toss-piece){box-sizing:border-box;margin:0;font:inherit;transition-property:opacity,translate,rotate;transition-timing-function:cubic-bezier(.23,1,.32,1),cubic-bezier(.16,1,.3,1),cubic-bezier(.3,1.2,.5,1)}
:where(.toss-piece[data-toss=dark],.toss-piece[data-toss=glass]){position:relative;overflow:hidden;border-radius:20px;padding:16px 26px 24px;background:#000;font-size:24px;font-weight:500;line-height:36px;min-height:178px}
:where(.toss-piece[data-toss=glass]){background:rgba(255,255,255,.2);box-shadow:inset 0 0 28px rgba(255,255,255,.12),inset 0 0 12px 2px rgba(255,255,255,.5),inset 0 0 3px rgba(255,255,255,.67)}
:where(.toss-shell){border-radius:22px;padding:4px;background:rgba(0,0,0,.2)}
:where(.toss-piece[data-toss=dark] a,.toss-piece[data-toss=glass] a){display:table;color:inherit;text-decoration:none;position:relative}
:where(.toss-piece[data-toss=dark] a:hover,.toss-piece[data-toss=glass] a:hover){text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:.18em}
:where(.toss-piece h3){margin:0 0 14px;font:inherit;font-size:14px;line-height:20px;font-weight:400;opacity:.6}
:where(.toss-piece[data-toss=plain]){font-size:14px;font-weight:500;line-height:20px}
:where(.toss-piece[data-toss=pill]){display:block;padding:6px 14px;border:4px solid rgba(0,0,0,.2);background:rgba(181,181,181,.6) padding-box;border-radius:99px;font-size:14px;line-height:17px;color:rgba(255,255,255,.88);text-decoration:none;white-space:nowrap}
:where(.toss-piece[data-toss=pill]:hover){background-color:rgba(210,210,210,.75);color:#fff}
:where(.toss-piece[data-toss=paper]){width:370px;min-height:190px;padding:26px 30px;background:#cfc8b8;color:#4b463c;font-size:26px;box-shadow:0 -2px 14px rgba(0,0,0,.25)}
:where(.toss-line){position:absolute;left:50%;top:50%;width:13px;height:1.6px;margin:-.8px 0 0 -6.5px;border-radius:2px;background:currentColor;transition:transform .3s cubic-bezier(.23,1,.32,1)}
:where(.toss-button){position:relative;min-width:44px;min-height:32px;border:0;border-radius:99px;background:#000;color:#fff;cursor:pointer}
:where(.toss-menu[data-state=closed]){visibility:hidden}
:where(.toss-menu[data-state=closed]) :where(.toss-back){opacity:0;transition:none}
:where(.toss-menu[data-state=closing]) :where(.toss-back){opacity:0;transition:opacity .28s .12s}
@media (prefers-reduced-motion:reduce){:where(.toss-line){transition:none}}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;

  // ---------- budowa: zewnętrzna ramka spada wokół rogu, wewnętrzna część wlatuje ----------
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduce && reduce.matches;
  const back = document.createElement("div"), scroll = document.createElement("div"), column = document.createElement("div");
  back.className = "toss-back"; scroll.className = "toss-scroll"; column.className = "toss-column"; scroll.appendChild(column); if (pieces.some((p) => p.dataset.toss === "paper")) column.dataset.paper = "";
  const original = Array.from(el.childNodes), saved = pieces.map((p) => p.getAttribute("style"));
  let card = 0, pill = 0;
  const parts = pieces.map((p) => {
    const kind = p.dataset.toss, base = kind === "pill" ? o.pills[pill++ % o.pills.length] : kind === "plain" ? o.plain : kind === "paper" ? o.paper : o.cards[card++ % o.cards.length];
    const v = Object.assign({}, base, { delay: kind === "pill" ? base.delay + Math.floor((pill - 1) / o.pills.length) * 140 : base.delay + (kind === "dark" || kind === "glass" ? Math.floor((card - 1) / o.cards.length) * 100 : 0) });
    if (p.dataset.tilt) v.tilt = parseFloat(p.dataset.tilt) || 0; if (p.dataset.delay) v.delay = parseFloat(p.dataset.delay) || 0;
    const item = document.createElement("div"); item.className = "toss-item"; item.dataset.kind = kind; item.style.transformOrigin = v.pivot;
    let move = p; // część z przejściem wlotu
    if (kind === "dark" || kind === "glass") { move = document.createElement("div"); move.className = "toss-shell"; move.appendChild(p); }
    move.classList.add("toss-move"); p.classList.add("toss-piece"); item.appendChild(move); column.appendChild(item);
    return { item, move, v, kind };
  });
  // to, co nie ma data-toss, zostaje na swoim miejscu na końcu kolumny
  original.forEach((n) => { if (n.nodeType === 1 && !n.dataset.toss) column.appendChild(n); });
  el.append(back, scroll); el.classList.add("toss-menu"); if (o.inside) el.dataset.inside = "";

  const FLY = "cubic-bezier(.16,1,.3,1)", SETTLE = "cubic-bezier(.3,1.2,.5,1)", SOFT = "cubic-bezier(.23,1,.32,1)", FALL = "cubic-bezier(.5,0,.9,.5)";
  const last = parts.length - 1;
  function pose(state) {
    parts.forEach(({ item, move, v, kind }, i) => {
      const m = move.style, s = item.style, calm = still();
      if (state === "closed") {
        m.transition = "none"; s.transition = "none"; m.opacity = 0;
        m.translate = calm ? "" : `${v.fromX || 0}px ${v.from}px`; m.rotate = (calm ? v.tilt : v.tilt + v.spin) + "deg";
        s.opacity = ""; s.translate = ""; s.rotate = "";
      } else if (state === "open") {
        m.transition = calm ? "opacity .2s" : `opacity 300ms ${SOFT} ${v.delay}ms,translate ${o.flight + (kind === "paper" ? 200 : 0)}ms ${FLY} ${v.delay}ms,rotate ${o.settle}ms ${SETTLE} ${v.delay}ms`;
        s.transition = ""; m.opacity = 1; m.translate = "0 0"; m.rotate = v.tilt + "deg"; s.opacity = 1; s.translate = "0 0"; s.rotate = "0deg";
      } else {
        const d = (last - i) * o.stagger;
        s.transition = calm ? "opacity .2s" : `opacity 190ms ${FALL} ${d + 96}ms,translate ${o.fall}ms ${FALL} ${d}ms,rotate ${o.fall}ms ${FALL} ${d}ms`;
        s.opacity = 0; if (!calm) { s.translate = `0 ${v.drop}px`; s.rotate = v.fall + "deg"; }
      }
    });
    el.dataset.state = state;
  }

  // ---------- przycisk ----------
  let lines = [], hadType = null;
  if (button) {
    if (!button.children.length && !button.textContent.trim()) {
      button.classList.add("toss-button");
      lines = [-2.5, 2.5].map((y) => { const l = document.createElement("i"); l.className = "toss-line"; l.style.transform = `translateY(${y}px)`; l.setAttribute("aria-hidden", "true"); button.appendChild(l); return l; });
      if (!button.hasAttribute("aria-label")) button.setAttribute("aria-label", "Menu");
    }
    hadType = button.getAttribute("type"); if (hadType === null) button.setAttribute("type", "button");
    if (!el.id) el.id = "toss-" + Math.random().toString(36).slice(2, 8);
    button.setAttribute("aria-expanded", "false"); button.setAttribute("aria-controls", el.id);
  }

  // ---------- stany ----------
  let isOpen = false, timer = 0;
  const html = document.documentElement; let overflow = "";
  function after(open) {
    lines.forEach((l, i) => { l.style.transform = open ? `rotate(${i ? -45 : 45}deg)` : `translateY(${i ? 2.5 : -2.5}px)`; });
    if (button) button.setAttribute("aria-expanded", String(open));
    el.inert = !open;
    if (!o.inside) { if (open) { overflow = html.style.overflow; html.style.overflow = "hidden"; } else html.style.overflow = overflow; }
    if (o.onChange) o.onChange(open);
  }
  function open() {
    if (isOpen) return; isOpen = true; clearTimeout(timer);
    if (el.dataset.state === "closed") { pose("closed"); scroll.scrollTop = 0; void el.offsetWidth; }
    pose("open"); after(true);
  }
  function close() {
    if (!isOpen) return; isOpen = false; pose("closing"); after(false);
    if (el.contains(document.activeElement) && button) button.focus({ preventScroll: true });
    clearTimeout(timer); timer = setTimeout(() => pose("closed"), Math.max(420, o.fall + last * o.stagger + 60));
  }
  const toggle = () => (isOpen ? close() : open());
  const onClick = (e) => { const link = e.target.closest("a"); if (link ? o.closeOnLink : !e.target.closest(".toss-piece")) close(); };
  const onKey = (e) => {
    if (!isOpen) return;
    if (e.key === "Escape") { close(); return; }
    if (e.key !== "Tab") return; // klawiatura krąży między przyciskiem a menu
    const list = [button, ...el.querySelectorAll("a[href],button,input,[tabindex='0']")].filter((n) => n && !n.disabled), i = list.indexOf(document.activeElement), next = i + (e.shiftKey ? -1 : 1);
    if (list.length) { e.preventDefault(); list[(next + list.length) % list.length].focus(); }
  };
  if (button) button.addEventListener("click", toggle);
  el.addEventListener("click", onClick); document.addEventListener("keydown", onKey);
  pose("closed"); el.inert = true;

  return {
    open, close, toggle,
    get isOpen() { return isOpen; },
    destroy() {
      clearTimeout(timer); if (button) { button.removeEventListener("click", toggle); lines.forEach((l) => l.remove()); button.classList.remove("toss-button"); button.removeAttribute("aria-expanded"); button.removeAttribute("aria-controls"); if (hadType === null) button.removeAttribute("type"); }
      el.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey);
      if (isOpen && !o.inside) html.style.overflow = overflow;
      original.forEach((n) => el.appendChild(n));
      pieces.forEach((p, i) => { p.classList.remove("toss-piece", "toss-move"); if (saved[i] === null) p.removeAttribute("style"); else p.setAttribute("style", saved[i]); });
      back.remove(); scroll.remove(); el.classList.remove("toss-menu"); delete el.dataset.state; delete el.dataset.inside; el.inert = false;
      st.dataset.uses = +st.dataset.uses - 1; if (st.dataset.uses < 1) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { tossMenu };
