/**
 * Menu z elipsy
 * Menu na cały ekran opada z góry wygiętą krawędzią. Najechanie na pozycję koloruje jej zdjęcie, a dwie kolumny zdjęć jadą za myszą.
 *
 * Użycie:
 *   <button class="przycisk-menu" aria-label="Menu" style="position:fixed;right:20px;top:20px;width:56px;height:56px"></button>
 *   <nav class="menu" style="background:#282C20;color:#DDE1D2">
 *     <div data-photos><img src="1.jpg" alt=""><img src="2.jpg" alt=""><img src="3.jpg" alt=""><img src="4.jpg" alt=""></div>
 *     <div data-links><a href="/" aria-current="page">Start</a><a href="/a">Oferta</a><a href="/b">Zespół</a><a href="/c">Kontakt</a></div>
 *     <div data-small><a href="/x">Mapa</a><a href="/y">Radio</a></div>
 *   </nav>
 *   <script src="menu-z-elipsy.js"></script>
 *   <script>arcMenu(document.querySelector(".menu"), { button: document.querySelector(".przycisk-menu") });</script>
 *
 * Zdjęcie numer 1 należy do pozycji numer 1 i tak dalej. Najlepiej wygląda ich tyle samo, 4 albo 6: nieparzyste idą
 * do lewej kolumny, parzyste do prawej. Bieżąca strona ma aria-current="page": dostaje falującą kreskę i na wpół kolorowe zdjęcie.
 * `data-small` (niekonieczny, może być kilka) to drobne odnośniki albo dopisek. Jego dzieci wchodzą spod kolorowych pasków.
 * Przycisk ma być pusty, komponent rysuje w nim dwie kreski, które zmieniają się w krzyżyk. Nie wkładaj go do menu.
 * Krój i kolory bierze z Twojego CSS. Rozmiar napisów pozycji: font-size na [data-links]. Pozycje to sam tekst, bez ikon.
 * Kreska przy bieżącej stronie ma szerokość pozycji, więc dopisek obok nazwy (np. przez ::after) ustaw z position:absolute.
 * Komponent dba o klawiaturę (Esc zamyka, Tab krąży między przyciskiem a menu, fokus wraca na przycisk), blokuje
 * przewijanie strony pod otwartym menu i zamyka je po kliknięciu pozycji. Zamknięte menu jest niedostępne dla czytnika.
 * Poniżej 992 px szerokości zdjęcia znikają, a pozycje stają na środku. Bez skryptu menu jest zwykłym blokiem na stronie.
 * „Ogranicz ruch” w systemie: menu pojawia się i znika od razu.
 *
 * Zależności: brak. Jeden plik.
 */
function arcMenu(menu, options) {
  const o = Object.assign(
    {
      button: null, // przycisk otwierający, wymagany (albo sam wołasz open i close)
      accent: "#D2FF00", // paski, kreska przy bieżącej stronie, tło przycisku po najechaniu
      accentText: "#B2C73A", // kolor liter pozycji pod kursorem
      photoTint: "#282C20", // kolor, w który wpadają przygaszone zdjęcia
      drift: 6, // o ile jadą kolumny zdjęć za myszą, w % szerokości okna / 1,08 (6 rem oryginału)
      current: 0.5, // ile koloru ma zdjęcie bieżącej strony
      closeSpeed: 1.5, // ile razy szybciej się zamyka
      narrow: 992, // poniżej tej szerokości bez zdjęć
      closeOnClick: true, // kliknięcie pozycji zamyka menu
      lock: true, // blokuj przewijanie strony pod menu
      zIndex: 900, // przycisk dostaje o 1 więcej
      onToggle: null, // funkcja (otwarte: true albo false)
    },
    options || {}
  );
  const linksBox = menu && menu.querySelector("[data-links]"), links = linksBox ? Array.from(linksBox.querySelectorAll("a,button")) : [];
  if (!links.length) { console.warn("arcMenu: menu potrzebuje elementu z atrybutem data-links i odnośnikami w środku."); return null; }
  const button = typeof o.button === "string" ? document.querySelector(o.button) : o.button;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag, cls, parent) => { const e = document.createElement(tag); e.className = cls; if (parent) parent.appendChild(e); return e; };

  if (!document.getElementById("mze-style")) {
    const st = document.createElement("style");
    st.id = "mze-style";
    st.textContent = `:where(.mze-root){position:fixed;inset:0;overflow:hidden;--mze-u:calc(100vw / 108)}
:where(.mze-root [data-photos]){position:absolute;left:3.25vw;top:50%;width:46vw;display:flex;justify-content:space-between;transform:translateY(-50%)}
:where(.mze-col){width:46.2%;display:grid;gap:3.45vw;align-content:start;will-change:transform}
:where(.mze-pic){position:relative;aspect-ratio:306/333;overflow:hidden;isolation:isolate}
:where(.mze-pic img){position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
:where(.mze-veil){position:absolute;inset:0}
:where(.mze-root [data-links]){position:absolute;left:78.75vw;top:28.4%;transform:translateX(-50%);display:grid;justify-items:center;text-align:center;font-size:4.6vw;line-height:1;white-space:nowrap}
:where(.mze-item){display:block;position:relative}
:where(.mze-item a,.mze-item button){display:block;color:inherit;text-decoration:none;font:inherit;letter-spacing:inherit;text-transform:inherit;background:none;border:0;padding:0;cursor:pointer}
:where(.mze-word){display:block;clip-path:inset(-.12em -.12em -.24em)}
:where(.mze-ch){display:inline-block;position:relative;will-change:transform}
:where(.mze-dup){position:absolute;left:0;top:1.34em}
:where(.mze-wave){position:absolute;left:-2%;top:38%;width:104%;height:.26em;overflow:visible;pointer-events:none}
:where(.mze-root [data-small]){position:absolute;left:78.75vw;bottom:3.4%;transform:translateX(-50%);display:flex;gap:1.75vw;white-space:nowrap;font-size:max(8px,.85vw)}
:where(.mze-root [data-small] a){color:inherit;text-decoration:none}
:where(.mze-s){position:relative;display:inline-block}
:where(.mze-bar){position:absolute;inset:0;transform-origin:100% 50%;pointer-events:none}
:where(.mze-narrow [data-photos]){display:none}
:where(.mze-narrow [data-links]){left:50%;top:50%;transform:translate(-50%,-50%);font-size:clamp(30px,11vw,84px)}
:where(.mze-narrow [data-small]){left:50%;gap:20px;font-size:13px}
:where(.mze-btn){cursor:pointer;border:0;border-radius:10px;padding:0}
:where(.mze-ico){position:absolute;left:50%;top:50%;width:18px;height:2px;margin:-1px 0 0 -9px;background:currentColor;pointer-events:none}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("mze-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  // ---------- budowa ----------
  const savedHTML = menu.innerHTML, savedClass = menu.getAttribute("class"), savedStyle = menu.getAttribute("style");
  menu.classList.add("mze-root"); menu.style.zIndex = String(o.zIndex);
  const seg = typeof Intl !== "undefined" && Intl.Segmenter ? (s) => Array.from(new Intl.Segmenter().segment(s), (x) => x.segment) : (s) => Array.from(s);

  const photosBox = menu.querySelector("[data-photos]"), pics = [], cols = [];
  if (photosBox) {
    const kids = Array.from(photosBox.children);
    cols.push(el("div", "mze-col", photosBox), el("div", "mze-col", photosBox));
    kids.forEach((k, i) => {
      const img = k.matches("img") ? k : k.querySelector("img"); if (!img) return;
      const pic = el("div", "mze-pic", cols[i % 2]);
      pic.appendChild(k);
      const veil = (bg, mode, op) => { const v = el("div", "mze-veil", pic); v.style.cssText = `background:${bg};mix-blend-mode:${mode};opacity:${op}`; };
      veil("#000", "saturation", 1); veil(o.photoTint, CSS.supports("mix-blend-mode", "plus-lighter") ? "plus-lighter" : "screen", 1); veil(o.photoTint, "normal", 0.38); // odbarwienie, podniesiona czerń, mgła
      const color = img.cloneNode(); color.alt = ""; color.setAttribute("aria-hidden", "true"); color.style.opacity = "0"; pic.appendChild(color);
      pics.push({ pic, color, v: 0 });
    });
  }
  let currentPage = -1;
  const items = links.map((a, i) => {
    const li = el("span", "mze-item"); a.replaceWith(li); li.appendChild(a);
    const text = a.textContent.trim(), word = document.createElement("span"); word.className = "mze-word";
    word.setAttribute("aria-hidden", "true"); if (!a.hasAttribute("aria-label")) a.setAttribute("aria-label", text);
    const chars = [];
    for (const c of seg(text)) {
      if (!c.trim()) { word.appendChild(document.createTextNode("\u00a0")); continue; }
      const s = el("span", "mze-ch", word); s.textContent = c;
      const d = el("span", "mze-dup", s); d.textContent = c; d.style.color = o.accentText;
      chars.push(s);
    }
    a.textContent = ""; a.appendChild(word);
    let wave = null;
    if (a.getAttribute("aria-current") === "page") {
      currentPage = i; word.style.opacity = "0.62";
      li.insertAdjacentHTML("beforeend", `<svg class="mze-wave" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8H22C34 8 34 15 46 15H72C84 15 84 6 96 6H122C134 6 134 15 146 15H168C180 15 182 9 200 9" fill="none" stroke="${o.accent}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>`);
      wave = li.querySelector(".mze-wave path");
    }
    return { a, li, chars, wave, on: false };
  });
  const smalls = Array.from(menu.querySelectorAll("[data-small] > *")).map((s) => { s.classList.add("mze-s"); const bar = el("span", "mze-bar", s); bar.setAttribute("aria-hidden", "true"); bar.style.background = o.accent; return { s, bar }; });
  const ico = [];
  if (button) {
    button.classList.add("mze-btn"); if (getComputedStyle(button).position === "static") button.style.position = "relative";
    button.style.zIndex = String(o.zIndex + 1);
    button.setAttribute("aria-expanded", "false"); if (menu.id) button.setAttribute("aria-controls", menu.id);
    ico.push(el("span", "mze-ico", button), el("span", "mze-ico", button));
    ico[0].style.transform = "translate(0,-4px)"; ico[1].style.transform = "translate(0,4px)";
  }

  // ---------- oś czasu otwarcia: te same animacje grają też wstecz ----------
  const P2IO = "cubic-bezier(.65,0,.35,1)", P3O = "cubic-bezier(.165,.84,.44,1)", BACK = "cubic-bezier(.3,1.3,.5,1)";
  let tl = [], total = 0;
  function build() {
    const plan = []; // [element, klatki, start ms, czas ms, krzywa]
    plan.push([menu, { clipPath: ["ellipse(120% 0% at 50% 0%)", "ellipse(120% 100% at 50% 20%)"] }, 0, 800, P3O]);
    pics.forEach((p, i) => plan.push([p.pic, [{ clipPath: "ellipse(100% 0% at 50% 0%)", transform: "translateY(25px)" }, { clipPath: "ellipse(100% 130% at 50% 0%)", transform: "translateY(0)" }], 150 + i * 60, 800, P3O]));
    items.forEach((it, i) => {
      plan.push([it.li, [{ clipPath: "ellipse(100% 30% at 50% 0%)", transform: "translateY(20px)", opacity: 0 }, { opacity: 1, offset: 0.12 }, { clipPath: "ellipse(140% 190% at 50% 0%)", transform: "translateY(0)", opacity: 1 }], 350 + i * 80, 600, BACK]);
      if (it.wave) { const l = it.wave.getTotalLength() * 4; plan.push([it.wave, { strokeDasharray: [`0 ${l}`, `${l} ${l}`] }, 400 + i * 80, 900, P2IO]); }
    });
    smalls.forEach((x, i) => {
      plan.push([x.s, { clipPath: ["inset(-.1em 100% -.1em 0)", "inset(-.1em 0 -.1em 0)"] }, 500 + i * 40, 700, "cubic-bezier(.25,1.15,.5,1)"]);
      plan.push([x.bar, { transform: ["scaleX(1)", "scaleX(0)"] }, 700 + i * 50, 600, P2IO]);
    });
    ico.forEach((s, i) => plan.push([s, { transform: [`translate(0,${i ? 4 : -4}px) rotate(0deg)`, `translate(0,0) rotate(${i ? -45 : 45}deg)`], width: ["18px", "16px"] }, 60, 450, P2IO]));
    total = Math.max(...plan.map((p) => p[2] + p[3]));
    tl = plan.map(([node, frames, delay, dur, easing]) => { const a = node.animate(frames, { duration: dur, delay, endDelay: total - delay - dur, easing, fill: "both" }); a.pause(); a.currentTime = 0; return a; });
  }

  // ---------- otwieranie i zamykanie ----------
  let open = false, dead = false, turn = 0, oldOverflow = "";
  const hide = () => { menu.style.visibility = "hidden"; menu.setAttribute("inert", ""); };
  function setOpen(v) {
    if (dead || v === open) return Promise.resolve();
    open = v; const id = ++turn;
    if (button) button.setAttribute("aria-expanded", String(v));
    if (o.lock) { const h = document.documentElement; if (v) { oldOverflow = h.style.overflow; h.style.overflow = "hidden"; } else h.style.overflow = oldOverflow; }
    if (v) { menu.style.visibility = ""; menu.removeAttribute("inert"); highlight(-1); loop(); }
    if (o.onToggle) o.onToggle(v);
    const t = tl.length ? Number(tl[0].currentTime) || 0 : 0;
    tl.forEach((a) => {
      a.currentTime = reduce ? (v ? total : 0) : Math.min(total, Math.max(0, t));
      a.playbackRate = v ? 1 : -o.closeSpeed;
      if (reduce) a.pause(); else a.play();
    });
    const end = reduce ? Promise.resolve() : Promise.all(tl.map((a) => a.finished.catch(() => {})));
    return end.then(() => { if (id !== turn || dead) return; tl.forEach((a) => { a.pause(); a.currentTime = v ? total : 0; }); if (!v) { hide(); highlight(-1); } });
  }
  build(); hide();

  // ---------- pozycja pod kursorem: litery i zdjęcie ----------
  const fade = (p, to) => { if (p.v === to) return; const up = to > p.v; p.v = to; p.color.animate({ opacity: [getComputedStyle(p.color).opacity, to] }, { duration: reduce ? 1 : up ? 200 : 300, easing: P2IO, fill: "forwards" }); };
  function highlight(i) {
    pics.forEach((p, k) => fade(p, k === i ? 1 : i < 0 && k === currentPage ? o.current : 0));
    items.forEach((it, k) => {
      const on = k === i && k !== currentPage; if (on === it.on) return; it.on = on;
      it.chars.forEach((c, n) => c.animate({ transform: [getComputedStyle(c).transform === "none" ? "translateY(0)" : getComputedStyle(c).transform, on ? "translateY(-1.34em)" : "translateY(0)"] }, { duration: reduce ? 1 : 600, delay: reduce ? 0 : n * 20, easing: P3O, fill: "both" }));
    });
  }
  const over = (e) => { const i = items.findIndex((it) => it.li.contains(e.target)); if (i >= 0) highlight(i); };
  const outL = (e) => { if (!linksBox.contains(e.relatedTarget)) highlight(-1); };

  // ---------- kolumny zdjęć za myszą ----------
  let goal = 0, pos = 0, raf = 0, last = 0;
  function loop() { if (!raf && !dead) { last = 0; raf = requestAnimationFrame(step); } }
  function step(now) {
    raf = 0; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    pos += (goal - pos) * (1 - Math.exp(-dt * 2.6));
    const px = (pos * o.drift * window.innerWidth) / 108;
    cols.forEach((c, i) => { c.style.transform = `translate3d(0,${((i ? 1 : -1) * px).toFixed(2)}px,0)`; });
    if (open && Math.abs(goal - pos) > 0.0005) raf = requestAnimationFrame(step);
  }
  const setPointer = (y) => { if (reduce) return; goal = Math.min(1, Math.max(-1, (y - 0.5) * 2)); if (open) loop(); }; // y od 0 (góra okna) do 1 (dół)
  const move = (e) => { if (e.pointerType !== "touch") setPointer(e.clientY / window.innerHeight); };

  // ---------- przycisk, klawiatura, rozmiar ----------
  const toggle = () => { const kb = document.activeElement === button; setOpen(!open); if (open && kb && button.matches(":focus-visible")) links[0].focus(); };
  const key = (e) => {
    if (!open) return;
    if (e.key === "Escape") { e.preventDefault(); setOpen(false); if (button) button.focus(); return; }
    if (e.key !== "Tab") return;
    const list = [button, ...menu.querySelectorAll("a[href],button:not([disabled])")].filter((x) => x && x.getClientRects().length); // fokus krąży w menu
    const i = list.indexOf(document.activeElement), n = (i + (e.shiftKey ? -1 : 1) + list.length) % list.length;
    e.preventDefault(); list[i < 0 ? 0 : n].focus();
  };
  const focusIn = (e) => { const i = items.findIndex((it) => it.a === e.target); if (i >= 0 && e.target.matches(":focus-visible")) highlight(i); };
  const click = (e) => { if (o.closeOnClick && e.target.closest("a")) setOpen(false); };
  const btnOver = (e) => { if (e.pointerType !== "touch" && !reduce) button.animate({ backgroundColor: [getComputedStyle(button).backgroundColor, o.accent] }, { duration: 300, fill: "forwards", easing: "ease" }); };
  const btnOut = () => { button.getAnimations().forEach((a) => { if (a.effect && a.effect.target === button) a.cancel(); }); };
  const size = () => menu.classList.toggle("mze-narrow", window.innerWidth < o.narrow);
  size();
  if (button) { button.addEventListener("click", toggle); button.addEventListener("pointerenter", btnOver); button.addEventListener("pointerleave", btnOut); }
  linksBox.addEventListener("pointerover", over); linksBox.addEventListener("pointerout", outL);
  menu.addEventListener("focusin", focusIn); menu.addEventListener("click", click);
  window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("resize", size); document.addEventListener("keydown", key);

  return {
    open: () => setOpen(true), close: () => setOpen(false), toggle: () => setOpen(!open),
    highlight, setPointer, // numer pozycji od 0 (albo -1), wysokość kursora 0..1
    get isOpen() { return open; },
    destroy() {
      if (open && o.lock) document.documentElement.style.overflow = oldOverflow;
      dead = true; cancelAnimationFrame(raf); tl.forEach((a) => a.cancel());
      if (button) { button.removeEventListener("click", toggle); button.removeEventListener("pointerenter", btnOver); button.removeEventListener("pointerleave", btnOut); btnOut(); ico.forEach((s) => s.remove()); button.classList.remove("mze-btn"); button.removeAttribute("aria-expanded"); button.removeAttribute("aria-controls"); button.style.zIndex = ""; }
      window.removeEventListener("pointermove", move); window.removeEventListener("resize", size); document.removeEventListener("keydown", key);
      linksBox.removeEventListener("pointerover", over); linksBox.removeEventListener("pointerout", outL);
      menu.removeEventListener("focusin", focusIn); menu.removeEventListener("click", click);
      menu.innerHTML = savedHTML; menu.removeAttribute("inert");
      savedClass === null ? menu.removeAttribute("class") : menu.setAttribute("class", savedClass);
      savedStyle === null ? menu.removeAttribute("style") : menu.setAttribute("style", savedStyle);
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { arcMenu };
