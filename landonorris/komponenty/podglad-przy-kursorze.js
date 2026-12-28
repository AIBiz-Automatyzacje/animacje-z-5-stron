/**
 * Podgląd przy kursorze
 * Nad listą przy kursorze pojawia się zdjęcie, które za nim płynie i zmienia się z każdym wierszem, a wiersz pod kursorem się zapala.
 *
 * Użycie:
 *   <ul class="wyniki">
 *     <li data-preview="zdjecie-1.jpg"><a href="/1">Pierwszy wiersz</a></li>
 *     <li data-preview="zdjecie-2.jpg"><a href="/2">Drugi wiersz</a></li>
 *     <li data-preview="zdjecie-3.jpg"><a href="/3">Trzeci wiersz</a></li>
 *   </ul>
 *   <div class="liczba">51</div>
 *   <script src="podglad-przy-kursorze.js"></script>
 *   <script>
 *     cursorPreview(document.querySelector(".wyniki"));                                                  // lista: zdjęcie z wiersza
 *     cursorPreview(document.querySelector(".liczba"), { images: ["1.jpg", "2.jpg", "3.jpg", "4.jpg"] }); // zdjęcie zależy od położenia w poziomie
 *   </script>
 *
 * Tryb listy: `data-preview` z adresem zdjęcia przy każdym wierszu (li, tr, a, div). Wiersz pod kursorem dostaje tło akcentu
 * i ciemny tekst oraz klasę is-preview do własnych stylów. Elementy w środku z własnym kolorem zmień sam, np. .is-preview b { color: #000 }.
 * Tryb obszaru: podaj `images`, a szerokość elementu zostanie podzielona na tyle części, ile jest zdjęć (od 3 do 20).
 * Ramka zdjęcia jest dopinana do <body>, ma stały rozmiar i nie łapie kursora, więc odnośniki pod nią działają.
 * Zdjęcia wczytują się dopiero przy pierwszym wejściu kursora w okolice listy. Wystarczy szerokość ok. 600 px.
 * Gdy strona przewija się pod nieruchomą myszą, wiersz i zdjęcie też się zmieniają.
 * Na dotyku i poniżej 992 px szerokości podglądu nie ma, lista zostaje zwykłą listą.
 * „Ogranicz ruch” w systemie: zdjęcie pojawia się od razu i trzyma się kursora bez opóźnienia.
 *
 * Zależności: brak. Jeden plik.
 */
function cursorPreview(area, options) {
  const o = Object.assign(
    {
      images: null, // lista zdjęć: tryb obszaru; null = tryb listy
      accent: "#D2FF00", // tło wiersza i plansza, spod której wychodzi zdjęcie
      ink: "#111112", // tekst podświetlonego wiersza
      highlight: true, // podświetlaj wiersz
      width: 20.6, // rozmiar ramki w jednostkach (szerokość okna / 108)
      height: 24.6,
      offset: [20, -20], // odsunięcie lewego górnego rogu od kursora w px
      follow: 0.5, // s: dogonienie kursora
      reveal: 0.8, // s: odsłona ramki
      plate: 0.6, // s: zejście planszy
      plateDelay: 0.4, // s od startu do zejścia planszy
      hideSpeed: 2, // ile razy szybciej się chowa
      narrow: 992,
      zIndex: 60,
    },
    options || {}
  );
  const rows = area ? Array.from(area.querySelectorAll("[data-preview]")) : [], list = o.images || rows.map((r) => r.dataset.preview);
  if (!area || !list.length) { console.warn("cursorPreview: dodaj wierszom data-preview z adresem zdjęcia albo podaj opcję images."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!document.getElementById("ppk-style")) {
    const st = document.createElement("style");
    st.id = "ppk-style";
    st.textContent = `:where(.ppk-box){position:fixed;left:0;top:0;overflow:hidden;pointer-events:none;will-change:transform,clip-path;visibility:hidden}
:where(.ppk-box img){position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;visibility:hidden}
:where(.ppk-plate){position:absolute;inset:0;will-change:clip-path}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("ppk-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  const box = document.createElement("div"); box.className = "ppk-box"; box.setAttribute("aria-hidden", "true"); box.style.zIndex = String(o.zIndex);
  const plate = document.createElement("div"); plate.className = "ppk-plate"; plate.style.background = o.accent; box.appendChild(plate);
  document.body.appendChild(box);
  const imgs = list.map(() => null);
  let loaded = false;
  function load() { if (loaded) return; loaded = true; list.forEach((src, i) => { const m = new Image(); m.alt = ""; m.decoding = "async"; m.src = src; imgs[i] = m; box.insertBefore(m, plate); }); if (active >= 0) imgs[active].style.visibility = "visible"; }

  // ---------- odsłona: dwie animacje, które grają też wstecz ----------
  const total = Math.max(o.reveal, o.plateDelay + o.plate) * 1000, EASE = "cubic-bezier(.333,1,.667,1)"; // power2.out
  const anims = [
    box.animate({ clipPath: ["ellipse(120% 0% at 50% 0%)", "ellipse(120% 120% at 50% 0%)"] }, { duration: o.reveal * 1000, endDelay: total - o.reveal * 1000, easing: EASE, fill: "both" }),
    plate.animate({ clipPath: ["ellipse(120% 120% at 50% 100%)", "ellipse(120% 0% at 50% 100%)"] }, { duration: o.plate * 1000, delay: o.plateDelay * 1000, endDelay: total - (o.plateDelay + o.plate) * 1000, easing: EASE, fill: "both" }),
  ];
  anims.forEach((a) => { a.pause(); a.currentTime = 0; });
  let shown = false, dead = false, turn = 0;
  function show(v) {
    if (v === shown || dead) return; shown = v; const id = ++turn;
    if (v) { box.style.visibility = "visible"; if (Number(anims[0].currentTime) <= 0) snap = true; }
    if (reduce) { anims.forEach((a) => { a.currentTime = v ? total : 0; }); if (!v) box.style.visibility = "hidden"; wake(); return; }
    const t = Math.min(total, Math.max(0, Number(anims[0].currentTime) || 0));
    anims.forEach((a) => { a.currentTime = t; a.playbackRate = v ? 1 : -o.hideSpeed; a.play(); });
    if (!v) anims[0].finished.then(() => { if (id === turn && !dead) { box.style.visibility = "hidden"; pick(-1, true); } }).catch(() => {});
    wake();
  }

  // ---------- wybór zdjęcia i podświetlenie ----------
  let active = -1, lit = -1;
  function pick(i, keep) {
    if (i === active) return;
    if (imgs[active]) imgs[active].style.visibility = "hidden";
    active = i; if (imgs[i]) imgs[i].style.visibility = "visible";
    if (keep) return;
  }
  const store = new Map();
  function light(i) {
    if (!o.highlight || o.images || i === lit) return;
    const set = (k, on) => { // tło i kolor inline, bo mają wygrać z CSS wiersza; po zejściu wraca dokładnie to, co było
      const r = rows[k]; if (!r) return;
      if (on) { store.set(r, r.getAttribute("style")); r.style.transition = "none"; r.style.background = o.accent; r.style.color = o.ink; r.style.borderColor = "transparent"; }
      else { const s = store.get(r); s ? r.setAttribute("style", s) : r.removeAttribute("style"); }
      r.classList.toggle("is-preview", on);
    };
    set(lit, false); set(i, true); lit = i;
  }

  // ---------- pogoń za kursorem ----------
  let mx = -9999, my = -9999, x = 0, y = 0, raf = 0, last = 0, snap = true, W = 0, H = 0;
  const small = () => window.innerWidth < o.narrow;
  function size() { const u = Math.min(1920, window.innerWidth) / 108; W = o.width * u; H = o.height * u; box.style.width = W + "px"; box.style.height = H + "px"; if (small()) out(); }
  function frame(now) {
    raf = 0; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    const gx = mx + o.offset[0], gy = my + o.offset[1], k = snap || reduce ? 1 : 1 - Math.exp((-dt * 3.6) / o.follow);
    snap = false; x += (gx - x) * k; y += (gy - y) * k;
    box.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
    if ((shown || box.style.visibility === "visible") && Math.abs(gx - x) + Math.abs(gy - y) > 0.1) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && !dead) raf = requestAnimationFrame(frame); }

  // ---------- kursor ----------
  function at(px, py, target) { // co jest pod kursorem
    mx = px; my = py;
    if (small()) return;
    let i = -1;
    if (o.images) { const r = area.getBoundingClientRect(); if (px >= r.left && px < r.right && py >= r.top && py < r.bottom) i = Math.min(list.length - 1, Math.floor(((px - r.left) / r.width) * list.length)); }
    else { const t = target || document.elementFromPoint(px, py); i = t ? rows.findIndex((r) => r.contains(t)) : -1; }
    if (i < 0) { out(); return; }
    load(); pick(i); light(i); show(true); wake();
  }
  function out() { light(-1); show(false); }
  let live = false;
  const move = (e) => { if (e.pointerType === "touch") return; live = true; at(e.clientX, e.clientY, o.images ? null : e.target); };
  const leave = (e) => { if (e.pointerType !== "touch" && !area.contains(e.relatedTarget)) { live = false; out(); } };
  const scroll = () => { if (live && !pend) { pend = true; requestAnimationFrame(() => { pend = false; if (live && !dead) at(mx, my, null); }); } };
  const gone = () => { live = false; out(); };
  let pend = false;
  area.addEventListener("pointermove", move); area.addEventListener("pointerover", move); area.addEventListener("pointerout", leave);
  // po przewinięciu mysz może znaleźć się nad listą bez żadnego ruchu
  const track = (e) => { if (e.pointerType !== "touch") { mx = e.clientX; my = e.clientY; live = true; } };
  window.addEventListener("pointermove", track, { passive: true, capture: true });
  window.addEventListener("scroll", scroll, { passive: true, capture: true });
  window.addEventListener("resize", size); document.documentElement.addEventListener("pointerleave", gone);
  size();

  return {
    point: (px, py) => at(px, py, null), // ustaw kursor z kodu (współrzędne okna)
    hide: out,
    destroy() {
      out(); dead = true; cancelAnimationFrame(raf); anims.forEach((a) => a.cancel()); box.remove();
      area.removeEventListener("pointermove", move); area.removeEventListener("pointerover", move); area.removeEventListener("pointerout", leave);
      window.removeEventListener("pointermove", track, { capture: true }); window.removeEventListener("scroll", scroll, { capture: true });
      window.removeEventListener("resize", size); document.documentElement.removeEventListener("pointerleave", gone);
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { cursorPreview };
