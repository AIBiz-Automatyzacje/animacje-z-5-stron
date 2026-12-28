/**
 * Karta otwiera się w ekran
 * Kliknięta karta podjeżdża do widza z lekkim przechyłem i zamienia się w duży ekran w grubej ramce, z opisem z boku i zmianą adresu; przewinięcie albo Esc zamyka ją tą samą drogą.
 *
 * Użycie:
 *   <div id="projekty">
 *     <a class="karta" href="#projekt-1" data-desc="Krótki opis projektu"><img src="okladka.jpg" alt=""><h3>Projekt</h3></a>
 *   </div>
 *   <script src="karta-na-pelny-ekran.js"></script>
 *   <script>cardToScreen(document.getElementById("projekty"), { selector: ".karta" });</script>
 *
 * Bez WebGL: ekran to element HTML animowany przez Web Animations API (przesunięcie, skala i obrót w 3D).
 * W ekranie ląduje kopia pierwszego obrazu, płótna albo filmu z karty; własną treść (galerię, film)
 * wstawisz w onOpen (element z overflow:auto przewija się kółkiem i nie zamyka ekranu). Opis stylizujesz przez
 * .atscreen__title i .atscreen__text. Adres zmienia się na href karty bez przeładowania i wraca po zamknięciu.
 *
 * Zależności: brak. Jeden plik.
 */
function cardToScreen(root, options) {
  const o = Object.assign(
    {
      selector: "[data-screen], a", // które elementy są kartami
      media: "img,canvas,video,picture", // co z karty trafia na ekran
      duration: 2000, // dojazd karty do ekranu w ms (w oryginale ok. 2 s)
      closeDuration: 1200, // powrót w ms
      ease: "cubic-bezier(.7,0,.2,1)", // płynny start i długie hamowanie
      tilt: 14, // przechył w połowie lotu w stopniach
      aspect: 16 / 10, // proporcje ekranu
      size: 0.62, // szerokość ekranu jako część okna
      frame: "#141414", // kolor ramki ekranu
      frameWidth: 0.035, // grubość ramki jako część szerokości ekranu
      radius: 0.045, // zaokrąglenie ramki jako część szerokości ekranu
      backdrop: "rgba(250,248,244,.72)", // zasłona na resztę strony (pusty napis wyłącza)
      textColor: "#141414", // kolor opisu obok ekranu
      closeHint: "Przewiń, żeby zamknąć", // napis nad ekranem (pusty wyłącza)
      changeUrl: true, // podmień adres na href karty (history.pushState)
      onOpen: null, // funkcja(wnętrzeEkranu, karta) po dojeździe: wstaw galerię albo film
      onClose: null, // funkcja(karta) po zamknięciu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "atscreen";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById(`${P}-style`);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = `${P}-style`;
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.${P}){position:fixed;inset:0;z-index:2147480000;pointer-events:none}
:where(.${P}--open){pointer-events:auto}
:where(.${P}__veil){position:absolute;inset:0;background:var(--${P}-veil);opacity:0;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
:where(.${P}__screen){position:absolute;box-sizing:border-box;background:var(--${P}-frame);overflow:hidden;transform-origin:50% 50%;will-change:transform;box-shadow:0 30px 60px -20px rgba(20,20,20,.45)}
:where(.${P}__screen:focus){outline:none}
:where(.${P}__inner){position:absolute;overflow:hidden;background:#000}
:where(.${P}__inner>*){position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
:where(.${P}__inner)::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.14),rgba(255,255,255,0) 38%);pointer-events:none}
:where(.${P}__desc){position:absolute;box-sizing:content-box;color:var(--${P}-text);opacity:0;transform:translateX(-18px)}
:where(.${P}__title){display:block;font:inherit;font-weight:700}
:where(.${P}__text){display:block;opacity:.75;max-width:22em}
:where(.${P}__hint){position:absolute;left:0;right:0;text-align:center;color:var(--${P}-text);opacity:0;font-size:.8em;letter-spacing:.14em;text-transform:uppercase}
:where(.${P}--shown .${P}__desc){opacity:1;transform:none}
:where(.${P}--shown .${P}__hint){opacity:.6}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);

  const layer = document.createElement("div");
  layer.className = P;
  layer.setAttribute("role", "dialog");
  layer.setAttribute("aria-modal", "true");
  layer.hidden = true;
  const vars = { veil: o.backdrop || "transparent", frame: o.frame, text: o.textColor };
  for (const k in vars) layer.style.setProperty(`--${P}-${k}`, vars[k]);
  // własne znaczniki zamiast div, h3 i p: reguły strony dla nagłówków i akapitów nie zmienią opisu
  layer.innerHTML = `<${P}-veil class="${P}__veil"></${P}-veil><${P}-hint class="${P}__hint"></${P}-hint><${P}-frame class="${P}__screen"><${P}-inner class="${P}__inner"></${P}-inner></${P}-frame><${P}-desc class="${P}__desc"><${P}-title class="${P}__title" role="heading" aria-level="3"></${P}-title><${P}-text class="${P}__text"></${P}-text></${P}-desc>`;
  document.body.appendChild(layer);
  const veil = layer.querySelector(`.${P}__veil`), screen = layer.querySelector(`.${P}__screen`), inner = layer.querySelector(`.${P}__inner`);
  const desc = layer.querySelector(`.${P}__desc`), hint = layer.querySelector(`.${P}__hint`);
  hint.textContent = o.closeHint;
  layer.querySelector(`.${P}__title`).style.margin = "0 0 .45em"; // reguła *{margin:0} strony nie skleja tytułu z opisem
  // ruch prowadzi komponent, więc cudze *{transition:…} nie może go opóźniać
  [layer, veil, screen, inner].forEach((n) => { n.style.transition = "none"; });
  desc.style.transition = "opacity .6s ease-out,transform .8s cubic-bezier(.215,.61,.355,1)";
  hint.style.transition = "opacity .6s ease-out";

  let current = null, anim = null, state = "closed", prevUrl = null, lastFocus = null, dead = false;

  // gdzie ma stanąć ekran: środek okna, lekko w prawo, żeby z lewej zmieścił się opis
  function target() {
    const vw = innerWidth, vh = innerHeight;
    let w = vw * o.size, h = w / o.aspect;
    if (h > vh * 0.74) { h = vh * 0.74; w = h * o.aspect; }
    const x = Math.min(vw - w - vw * 0.04, (vw - w) / 2 + vw * 0.08), y = (vh - h) / 2 + vh * 0.03;
    return { x, y, w, h };
  }

  function place(t) {
    const fw = Math.max(4, t.w * o.frameWidth);
    Object.assign(screen.style, { left: t.x + "px", top: t.y + "px", width: t.w + "px", height: t.h + "px", borderRadius: t.w * o.radius + "px" });
    Object.assign(inner.style, { left: fw + "px", top: fw + "px", right: fw + "px", bottom: fw + "px", borderRadius: Math.max(2, t.w * o.radius - fw * 0.6) + "px" });
    const fs = Math.max(11, Math.min(16, innerWidth * 0.013));
    Object.assign(desc.style, { left: innerWidth * 0.04 + "px", bottom: (innerHeight - t.y - t.h) + "px", width: Math.max(90, t.x - innerWidth * 0.07) + "px", fontSize: fs + "px" });
    Object.assign(hint.style, { top: Math.max(6, t.y - fs * 2.6) + "px", fontSize: fs * 0.85 + "px" });
  }

  // przekształcenie, które ustawia ekran dokładnie na miejscu obrazu z karty
  const source = (card) => card.querySelector(o.media) || card;
  const show = (card) => { const m = source(card); m.style.visibility = ""; if (m.getAttribute("style") === "") m.removeAttribute("style"); };
  function fromCard(card, t) {
    const r = source(card).getBoundingClientRect();
    const dx = r.left + r.width / 2 - (t.x + t.w / 2), dy = r.top + r.height / 2 - (t.y + t.h / 2);
    return { dx, dy, sx: r.width / t.w, sy: r.height / t.h };
  }

  function copyMedia(card) {
    inner.textContent = "";
    const m = card.querySelector(o.media);
    if (!m) return;
    let c;
    if (m.tagName === "CANVAS") { c = document.createElement("canvas"); c.width = m.width; c.height = m.height; c.getContext("2d").drawImage(m, 0, 0); }
    else { c = m.cloneNode(true); if (c.tagName === "VIDEO") { c.muted = true; c.play && c.play().catch(() => {}); } }
    c.removeAttribute("id");
    Object.assign(c.style, { position: "absolute", inset: "0", width: "100%", height: "100%", maxWidth: "none", maxHeight: "none", objectFit: "cover", display: "block" }); // img{height:auto} strony nie zmieni kadru
    inner.appendChild(c);
  }

  function open(card) {
    if (state !== "closed") return;
    state = "opening"; current = card; lastFocus = document.activeElement;
    copyMedia(card);
    desc.querySelector(`.${P}__title`).textContent = card.dataset.title || (card.querySelector("h1,h2,h3,h4") || {}).textContent || "";
    desc.querySelector(`.${P}__text`).textContent = card.dataset.desc || "";
    layer.hidden = false; layer.classList.add(`${P}--open`);
    const t = target(); place(t);
    const f = fromCard(card, t);
    source(card).style.visibility = "hidden";
    if (o.changeUrl && card.getAttribute("href")) { try { prevUrl = location.href; history.pushState({ [P]: 1 }, "", card.getAttribute("href")); } catch (e) { prevUrl = null; } }
    const d = reduce ? 1 : o.duration;
    const start = `translate(${f.dx}px,${f.dy}px) perspective(1400px) rotateX(0deg) rotateY(0deg) scale(${f.sx},${f.sy})`;
    const mid = `translate(${f.dx * 0.35}px,${f.dy * 0.35 - innerHeight * 0.04}px) perspective(1400px) rotateX(${o.tilt * 0.4}deg) rotateY(${-o.tilt}deg) scale(${0.55 + f.sx * 0.3},${0.55 + f.sy * 0.3})`;
    const end = "translate(0px,0px) perspective(1400px) rotateX(0deg) rotateY(0deg) scale(1,1)";
    // ramka rośnie razem z ekranem: na starcie jest przezroczysta, więc ekran wygląda jak sama okładka karty
    anim = screen.animate([
      { transform: start, backgroundColor: "rgba(0,0,0,0)", boxShadow: "0 0 0 0 rgba(20,20,20,0)", offset: 0 },
      { transform: mid, offset: 0.55 },
      { transform: end, backgroundColor: o.frame, boxShadow: "0 30px 60px -20px rgba(20,20,20,.45)", offset: 1 },
    ], { duration: d, easing: o.ease, fill: "both" });
    veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: d * 0.6, easing: "ease-out", fill: "both" });
    setTimeout(() => { if (state === "opening") layer.classList.add(`${P}--shown`); }, d * 0.6);
    anim.onfinish = () => {
      if (state !== "opening") return;
      state = "open";
      screen.setAttribute("tabindex", "-1"); screen.focus({ preventScroll: true });
      if (o.onOpen) o.onOpen(inner, card);
    };
  }

  function close() {
    if (state !== "open" && state !== "opening") return;
    state = "closing";
    layer.classList.remove(`${P}--shown`);
    const t = target();
    const f = fromCard(current, t);
    const now = getComputedStyle(screen).transform;
    if (anim) anim.cancel();
    const d = reduce ? 1 : o.closeDuration;
    const mid = `translate(${f.dx * 0.5}px,${f.dy * 0.5 - innerHeight * 0.03}px) perspective(1400px) rotateX(${o.tilt * 0.3}deg) rotateY(${o.tilt * 0.7}deg) scale(${0.5 + f.sx * 0.4},${0.5 + f.sy * 0.4})`;
    const end = `translate(${f.dx}px,${f.dy}px) perspective(1400px) rotateX(0deg) rotateY(0deg) scale(${f.sx},${f.sy})`;
    anim = screen.animate([
      { transform: now === "none" ? "none" : now, backgroundColor: o.frame, boxShadow: "0 30px 60px -20px rgba(20,20,20,.45)" },
      { transform: mid, offset: 0.5 },
      { transform: end, backgroundColor: "rgba(0,0,0,0)", boxShadow: "0 0 0 0 rgba(20,20,20,0)" },
    ], { duration: d, easing: "cubic-bezier(.6,0,.25,1)", fill: "both" });
    veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: d * 0.8, easing: "ease-in", fill: "both" });
    if (o.changeUrl && prevUrl) { try { history.pushState(null, "", prevUrl); } catch (e) {} prevUrl = null; }
    anim.onfinish = () => {
      if (state !== "closing") return;
      const card = current;
      show(card);
      layer.hidden = true; layer.classList.remove(`${P}--open`);
      inner.textContent = ""; current = null; state = "closed";
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      if (o.onClose) o.onClose(card);
    };
  }

  const onClick = (e) => {
    const card = e.target.closest(o.selector);
    if (!card || !root.contains(card)) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // nowa karta przeglądarki działa normalnie
    e.preventDefault();
    open(card);
  };
  // kółko nad przewijalną treścią ekranu (np. listą wstawioną w onOpen) przewija ją, a dopiero poza nią zamyka ekran
  const scrollsInside = (e) => {
    for (let n = e.target; n && n !== layer; n = n.parentElement) {
      if (n.scrollHeight > n.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowY)) return true;
    }
    return false;
  };
  const onWheel = (e) => { if (state === "open" && !scrollsInside(e)) close(); };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  const onVeil = () => { if (state === "open") close(); };
  const onPop = () => { if (state === "open" || state === "opening") { prevUrl = null; close(); } };
  const onResize = () => { if (state === "open") place(target()); };
  root.addEventListener("click", onClick);
  layer.addEventListener("wheel", onWheel, { passive: true });
  veil.addEventListener("click", onVeil);
  addEventListener("keydown", onKey);
  addEventListener("popstate", onPop);
  addEventListener("resize", onResize);

  return {
    open(i) { const cards = [...root.querySelectorAll(o.selector)]; const c = typeof i === "number" ? cards[i] : i; if (c) open(c); },
    close,
    get isOpen() { return state === "open" || state === "opening"; },
    destroy() {
      if (dead) return;
      dead = true;
      if (anim) anim.cancel();
      if (current) show(current);
      root.removeEventListener("click", onClick);
      removeEventListener("keydown", onKey); removeEventListener("popstate", onPop); removeEventListener("resize", onResize);
      layer.remove();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { cardToScreen };
