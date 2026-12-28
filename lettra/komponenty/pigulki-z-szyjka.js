/**
 * Pigułki z szyjką
 * Przyciski-pigułki na wspólnym półprzezroczystym tle, które między nimi zwęża się jak dwie zlane krople i prostuje się po najechaniu.
 *
 * Użycie:
 *   <nav id="pasek" style="font:500 14px sans-serif"><a href="#sad">Sad</a><a href="#staw">Staw</a><button data-neck="sound" aria-label="Dźwięk"></button></nav>
 *   <div id="kod" data-neck-flat style="font:500 14px monospace"><button data-neck="copy">JESIEN-26</button><button data-neck="copy" data-neck-icon aria-label="Kopiuj"></button></div>
 *   <script src="pigulki-z-szyjka.js"></script>
 *   <script>
 *     neckPills(document.getElementById("pasek"), { onSound: (gra) => console.log(gra) });
 *     neckPills(document.getElementById("kod"), { copy: "JESIEN-26" });
 *   </script>
 *
 * Każde bezpośrednie dziecko (a albo button) staje się pigułką, tło z przewężeniami rysuje komponent.
 * data-neck-flat na grupie: po najechaniu przewężenie prostuje się w równy pasek (dobre dla pary przycisk i ikona).
 * data-neck-look="glass" na grupie: jasne szkło na kolorowe tło, bez tego pigułki są czarne. Atrybut można zmieniać w trakcie.
 * data-neck="copy": klik kopiuje tekst z opcji `copy`. Z data-neck-icon przycisk jest kółkiem z ikoną, która zmienia się w ptaszka.
 * data-neck="sound": kółko z czterema słupkami; klik je wycisza. Komponent sam NIE gra: włącz albo wycisz dźwięk w onSound.
 * data-neck-round: zwykłe kółko z Twoją ikoną. Kopiowanie działa na stronie z https albo z localhost.
 * Wszystko rośnie z rozmiarem czcionki grupy (przy 14 px pigułka ma 28, a całość 34,6 px wysokości). Grupa się nie zawija:
 * na wąskim ekranie daj mniej pozycji albo mniejszą czcionkę. Przy „ogranicz ruch” nic się nie prostuje, a słupki stoją.
 * Zależności: brak.
 */
function neckPills(el, options) {
  const o = Object.assign(
    {
      copy: "", // tekst do schowka dla przycisków data-neck="copy"
      copiedTime: 2500, // po ilu ms ptaszek wraca do ikony kopiowania
      playing: true, // stan słupków na starcie
      response: 0.3, // czas odpowiedzi sprężyny prostującej szyjkę, w sekundach, bez odbicia
      neckDepth: 8.0757, // głębokość przewężenia z każdej strony (jednostki przy wysokości 34,6)
      pressGroup: 0.98, // skala całości przy naciśnięciu
      pressItem: 0.96, // skala naciśniętej pigułki
      barFade: 0.16, // w ile sekund słupki opadają albo wstają (stała czasowa)
      onSound: null, // funkcja(czy gra)
      onCopy: null, // funkcja(czy się udało)
    },
    options || {}
  );
  const items = Array.from(el.children).filter((c) => /^(A|BUTTON)$/.test(c.tagName));
  if (!items.length) { console.warn("neckPills: grupa nie ma bezpośrednich dzieci a albo button."); return { setPlaying() {}, refresh() {}, destroy() {} }; }

  // ---------- style: przegrywają ze stylami strony ----------
  const STYLE = "neck-style";
  let st = document.getElementById(STYLE);
  if (!st) {
    st = document.createElement("style"); st.id = STYLE; st.dataset.uses = 0;
    st.textContent = `:where(.neck){--neck-u:calc(1em/14);--neck-back:rgba(0,0,0,.2);position:relative;display:inline-flex;align-items:center;box-sizing:border-box;width:max-content;height:calc(34.6133*var(--neck-u));gap:calc(5.4*var(--neck-u));padding:0 calc(3*var(--neck-u));color:#fff;isolation:isolate;transition:scale .15s cubic-bezier(.23,1,.32,1);-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
:where(.neck[data-neck-flat]){gap:calc(6.6*var(--neck-u))}
:where(.neck[data-neck-look=glass]){--neck-back:rgba(255,255,255,.2)}
:where(.neck-item){-webkit-appearance:none;appearance:none;position:relative;display:inline-flex;align-items:center;justify-content:center;gap:.5em;box-sizing:border-box;height:calc(28*var(--neck-u));margin:0;padding:0 calc(16.5*var(--neck-u));border:0;border-radius:9999px;background:#000;color:inherit;font:inherit;line-height:1;text-decoration:none;white-space:nowrap;cursor:pointer;outline-offset:2px;box-shadow:inset 0 0 0 0 rgba(255,255,255,0),inset 0 0 0 0 rgba(255,255,255,0),inset 0 calc(-2*var(--neck-u)) calc(2*var(--neck-u)) 0 rgba(0,0,0,.25);transition:background-color .15s,box-shadow .3s,color .15s,scale .15s cubic-bezier(.23,1,.32,1)}
:where(.neck-item:hover){background:#1f1f1f}
:where(.neck-item:focus-visible){outline:2px solid currentColor}
:where(.neck-item.neck-round){width:calc(28*var(--neck-u));padding:0;flex:none}
:where(.neck[data-neck-look=glass]) :where(.neck-item){background:rgba(255,255,255,.2);text-shadow:0 1px 1px rgba(0,0,0,.15);box-shadow:inset 0 0 calc(12*var(--neck-u)) 0 rgba(255,255,255,.12),inset 0 0 calc(6*var(--neck-u)) calc(2*var(--neck-u)) rgba(255,255,255,.55),inset 0 0 calc(2*var(--neck-u)) 0 rgba(255,255,255,.67)}
:where(.neck[data-neck-look=glass]) :where(.neck-item:hover){background:rgba(255,255,255,.35)}
:where(.neck-item[aria-pressed=false][data-neck=sound]){background:#fff;color:#1a1a1a}
:where(.neck-item[aria-pressed=false][data-neck=sound]:hover){background:#d9d9d9}
:where(.neck-swap){position:relative;display:block;width:calc(16*var(--neck-u));height:calc(16*var(--neck-u))}
:where(.neck-swap svg){position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;transition:opacity .3s cubic-bezier(.2,0,0,1),filter .3s cubic-bezier(.2,0,0,1),scale .3s cubic-bezier(.2,0,0,1)}
:where(.neck-swap svg[data-hide]){opacity:0;filter:blur(calc(4*var(--neck-u)));scale:.25}
@media (prefers-reduced-motion:reduce){:where(.neck,.neck-item,.neck-swap svg){transition:none}}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduce && reduce.matches;
  el.classList.add("neck"); items.forEach((it) => it.classList.add("neck-item"));

  // ---------- tło: jeden kształt z krzywych ----------
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path");
  svg.setAttribute("aria-hidden", "true"); svg.appendChild(path);
  svg.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;z-index:-1;pointer-events:none"; path.style.cssText = "fill:var(--neck-back);stroke:none;transition:fill .3s";
  el.prepend(svg);
  let W = 0, H = 0, necks = [], depth = 1, speed = 0, goal = 1;
  const D = o.neckDepth, N = [[5.5191, 0, 10.4344, 0.32 * D, 13.6033, 0.818 * D], [14.7599, D, 17.787, D, 18.9436, 0.818 * D], [22.1127, 0.32 * D, 27.0286, 0, 32.5475, 0]];
  const f = (v) => v.toFixed(2);
  function outline() {
    const s = H / 34.6133, r = H / 2, k = s * depth; let top = "", low = "";
    necks.forEach((x) => { const l = x - 16.27375 * s;
      top += `L${f(l)} 0` + N.map((p) => "C" + p.map((v, i) => f(i % 2 ? v * k : l + v * s)).join(" ")).join("");
      low = `L${f(l + 32.5475 * s)} ${f(H)}` + N.map((p) => "C" + p.map((v, i) => f(i % 2 ? H - v * k : l + (32.5475 - v) * s)).join(" ")).join("") + low; });
    path.setAttribute("d", `M${f(r)} 0${top}L${f(W - r)} 0A${f(r)} ${f(r)} 0 0 1 ${f(W - r)} ${f(H)}${low}L${f(r)} ${f(H)}A${f(r)} ${f(r)} 0 0 1 ${f(r)} 0Z`);
  }
  function measure() {
    W = el.offsetWidth; H = el.offsetHeight; if (!W) return;
    necks = items.slice(1).map((it, i) => (items[i].offsetLeft + items[i].offsetWidth + it.offsetLeft) / 2);
    outline();
  }

  // ---------- ikona kopiowania i ptaszek leżą na sobie ----------
  const swaps = [], made = [];
  items.forEach((it) => {
    if (it.dataset.neck === "copy" && "neckIcon" in it.dataset) {
      it.classList.add("neck-round"); const s = document.createElement("span"); s.className = "neck-swap"; s.setAttribute("aria-hidden", "true");
      s.innerHTML = '<svg viewBox="0 0 16 16"><rect x="5.6" y="5.6" width="7.8" height="7.8" rx="2.1"/><path d="M3.5 10.4a1.8 1.8 0 0 1-.9-1.5V4.4c0-1 .8-1.8 1.8-1.8h4.5c.7 0 1.2.3 1.5.9"/></svg><svg viewBox="0 0 16 16" data-hide><path d="m3.6 8.5 2.9 2.9 5.9-6.6"/></svg>';
      it.appendChild(s); swaps.push(s); made.push(s);
    }
    if ("neckRound" in it.dataset) it.classList.add("neck-round");
  });
  let copied = 0;
  const swap = (done) => swaps.forEach((s) => { s.children[0].toggleAttribute("data-hide", done); s.children[1].toggleAttribute("data-hide", !done); });
  async function copy() {
    let ok = false; try { await navigator.clipboard.writeText(o.copy); ok = true; } catch (_) { // starszy sposób, działa też bez https
      const t = document.createElement("textarea"); t.value = o.copy; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select(); try { ok = document.execCommand("copy"); } catch (e) {} t.remove(); }
    if (ok) { swap(true); clearTimeout(copied); copied = setTimeout(() => swap(false), o.copiedTime); }
    if (o.onCopy) o.onCopy(ok);
  }

  // ---------- słupki dźwięku: dwie nałożone fale na słupek ----------
  const WAVE = [[5.1, 2.3, 0, 1.7], [3.7, 6.2, 2.1, 0.4], [6.6, 2.9, 4.2, 2.6], [4.4, 3.4, 1.1, 5.3]];
  const sound = items.find((it) => it.dataset.neck === "sound"); let bars = null, playing = o.playing, level = playing ? 1 : 0;
  if (sound) {
    sound.classList.add("neck-round"); sound.setAttribute("aria-pressed", String(playing));
    bars = document.createElementNS(NS, "svg"); bars.setAttribute("viewBox", "0 0 16 16"); bars.setAttribute("aria-hidden", "true"); bars.style.cssText = "width:calc(16*var(--neck-u));height:calc(16*var(--neck-u));fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;transition:none";
    bars.appendChild(document.createElementNS(NS, "path")); sound.appendChild(bars); made.push(bars); drawBars(1.4);
  }
  function drawBars(t) {
    bars.firstChild.setAttribute("d", WAVE.map(([a, b, p, q], i) => { const h = Math.max(0.01, 5 * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * a + p)) * (0.65 + 0.35 * Math.sin(t * b + q))) * level); return `M${3.5 + 3 * i} ${(8 - h).toFixed(2)}V${(8 + h).toFixed(2)}`; }).join(""));
  }
  function setPlaying(on) { if (playing === on || !sound) return; playing = on; sound.setAttribute("aria-pressed", String(on)); wake(); if (o.onSound) o.onSound(on); }

  // ---------- pętla: tylko gdy szyjka się rusza albo grają słupki ----------
  let raf = 0, last = 0, visible = true;
  function frame(now) {
    raf = 0; const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now; let busy = false;
    if (depth !== goal) {
      const w = (2 * Math.PI) / o.response; for (let left = dt; left > 0; left -= 1 / 240) { const q = Math.min(left, 1 / 240); speed += (w * w * (goal - depth) - 2 * w * speed) * q; depth += speed * q; }
      if (Math.abs(goal - depth) < 0.001 && Math.abs(speed) < 0.01) { depth = goal; speed = 0; } else busy = true;
      outline();
    }
    if (sound) { const to = playing ? 1 : 0; level += (to - level) * (1 - Math.exp(-dt / o.barFade)); if (Math.abs(to - level) < 0.004) level = to; drawBars(still() ? 1.4 : now / 1000); if ((playing && !still()) || level !== to) busy = true; }
    if (busy && visible) raf = requestAnimationFrame(frame); else last = 0;
  }
  const wake = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

  // ---------- zdarzenia ----------
  const flat = (on) => { if ("neckFlat" in el.dataset && !still()) { goal = on ? 0 : 1; wake(); } };
  const onEnter = (e) => { if (e.pointerType !== "touch") flat(true); }, onLeave = () => { flat(false); release(); };
  const onFocus = (e) => { if (e.target.matches(":focus-visible")) flat(true); }, onBlur = () => flat(el.matches(":hover"));
  let held = null;
  const press = (e) => { const it = e.target.closest(".neck-item"); if (!it || still()) return; held = it; it.style.scale = o.pressItem; el.style.scale = o.pressGroup; };
  const release = () => { if (held) { held.style.scale = ""; el.style.scale = ""; held = null; } };
  const onClick = (e) => { const it = e.target.closest(".neck-item"); if (!it) return; if (it.dataset.neck === "copy") copy(); if (it === sound) setPlaying(!playing); };
  const links = [[el, "pointerenter", onEnter], [el, "pointerleave", onLeave], [el, "focusin", onFocus], [el, "focusout", onBlur], [el, "pointerdown", press], [window, "pointerup", release], [window, "pointercancel", release], [el, "click", onClick]];
  links.forEach(([n, t, h]) => n.addEventListener(t, h));
  const ro = new ResizeObserver(measure); ro.observe(el); items.forEach((it) => ro.observe(it));
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  measure();

  return {
    /** włącz albo wycisz słupki z kodu */
    setPlaying,
    /** pokaż na chwilę ptaszka bez kopiowania */
    confirm() { swap(true); clearTimeout(copied); copied = setTimeout(() => swap(false), o.copiedTime); },
    /** wyprostuj szyjkę z kodu: flatten(true), flatten(false) */
    flatten: flat,
    refresh: measure,
    destroy() {
      cancelAnimationFrame(raf); clearTimeout(copied); ro.disconnect(); io.disconnect(); links.forEach(([n, t, h]) => n.removeEventListener(t, h));
      release(); svg.remove(); made.forEach((n) => n.remove()); el.classList.remove("neck"); items.forEach((it) => it.classList.remove("neck-item", "neck-round")); if (sound) sound.removeAttribute("aria-pressed");
      st.dataset.uses = +st.dataset.uses - 1; if (st.dataset.uses < 1) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { neckPills };
