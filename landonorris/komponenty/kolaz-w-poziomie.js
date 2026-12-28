/**
 * Kolaż w poziomie
 * Zwykłe przewijanie w dół przesuwa w bok kolaż rozrzuconych zdjęć, a tło sekcji w tym czasie jaśnieje.
 *
 * Użycie:
 *   <section class="kolaz">
 *     <div data-track>
 *       <figure style="width:17vw"><figcaption data-caption>Podpis, 2024</figcaption><div data-photo style="height:21vw"><img src="1.jpg" alt="Opis"></div></figure>
 *       <figure style="width:41vw;align-self:flex-end"><figcaption data-caption>Podpis</figcaption><div data-photo style="height:37vw"><img src="2.jpg" alt="Opis"></div></figure>
 *       <figure style="width:18vw;align-self:center"><div data-photo data-mute style="height:18vw"><img src="3.jpg" alt="Opis"></div></figure>
 *       <figure style="width:38vw"><div data-photo style="height:38vw"><img src="4.jpg" alt="Opis"></div><p data-caption>Dłuższy dopisek</p></figure>
 *     </div>
 *   </section>
 *   <script src="kolaz-w-poziomie.js"></script>
 *   <script>horizontalCollage(document.querySelector(".kolaz"), { colors: ["#282C20", "#F4F4ED"], inks: ["#DDE1D2", "#282C20"] });</script>
 *
 * `data-track` to rząd elementów o dowolnych szerokościach. align-self (flex-start, center, flex-end) i margin-left
 * rozrzucają je w pionie i w poziomie. Możesz też dać trackowi stałą szerokość, a elementom position: absolute.
 * Suma ma być wyraźnie szersza od okna, najlepiej 2,5 do 4 szerokości. Puste miejsce na początku (75% okna) robi komponent.
 * `data-photo` to ramka zdjęcia z podaną wysokością: zdjęcie w środku jest trochę szersze i sunie wolniej niż ramka.
 * `data-mute` przy ramce gasi kolory zdjęcia. `data-caption` wjeżdża spod kolorowego paska: jeden element to jeden pasek,
 * więc dłuższy cytat podziel na osobne elementy po jednym wierszu.
 * Komponent sam ustawia wysokość sekcji i przypina jej środek (position: sticky), dlatego żaden rodzic sekcji nie może
 * mieć overflow: hidden ani auto. Ruch zaczyna się, zanim sekcja się przypnie, więc kolaż wjeżdża po skosie.
 * Sekcja dostaje zmienną CSS --progress (0 do 1) do własnych efektów. Kolor strony przed sekcją ustaw taki jak colors[0], za nią jak colors[1].
 * Poniżej 992 px szerokości elementy układają się zwyczajnie, jeden pod drugim, na końcowym kolorze tła. Małe zdjęcia rosną
 * wtedy do 78% szerokości ekranu i zachowują proporcje. Układ z position: absolute przestaw na telefonie sam, przez @media.
 * „Ogranicz ruch” w systemie: kolaż jedzie bez dogonienia, a zdjęcia w ramkach i podpisy stoją.
 *
 * Zależności: brak. Jeden plik.
 */
function horizontalCollage(section, options) {
  const o = Object.assign(
    {
      colors: null, // [tło na początku, tło na końcu]; null = nie zmieniaj tła
      inks: null, // [kolor tekstu na początku, na końcu]
      accent: "#D2FF00", // pasek podpisów
      mute: "#5E6652", // kolor przygaszonych zdjęć (data-mute)
      lead: "75vw", // wolne miejsce przed pierwszym elementem (CSS)
      tail: "2.8vw", // wolne miejsce za ostatnim
      drift: 4, // o ile zdjęcie sunie w ramce, w jednostkach (szerokość okna / 108)
      scrub: 1, // s: dogonienie przewijania
      captionAt: 0.95, // podpis rusza, gdy jego lewy brzeg dojdzie do tej części szerokości okna
      hold: 0, // postój gotowego układu na końcu, w wysokościach okna
      narrow: 992, // poniżej tej szerokości układ pionowy
    },
    options || {}
  );
  const track = section && section.querySelector("[data-track]");
  if (!track) { console.warn("horizontalCollage: sekcja potrzebuje w środku elementu z atrybutem data-track."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!document.getElementById("kwp-style")) {
    const st = document.createElement("style");
    st.id = "kwp-style";
    st.textContent = `:where(.kwp-pin){position:sticky;top:0;height:100vh;overflow:hidden}
:where(.kwp-root [data-track]){position:relative;box-sizing:border-box;display:flex;align-items:flex-start;gap:7vw;width:max-content;height:100%;padding:7vh var(--kwp-tail) 4vh var(--kwp-lead);will-change:transform}
:where(.kwp-root [data-track]>*){flex:none;margin:0}
:where(.kwp-root [data-photo]){position:relative;overflow:hidden}
:where(.kwp-root [data-photo]>img,.kwp-root [data-photo]>video){position:absolute;top:0;left:calc(var(--kwp-d)*-1);width:calc(100% + var(--kwp-d));max-width:none;height:100%;object-fit:cover;display:block;will-change:transform}
:where(.kwp-root [data-photo][data-mute]>img,.kwp-root [data-photo][data-mute]>video){filter:grayscale(1) contrast(.78)}
:where(.kwp-veil){position:absolute;inset:0;opacity:.5;pointer-events:none}
:where(.kwp-root [data-caption]){position:relative;display:block;width:max-content;max-width:100%}
:where(.kwp-bar){position:absolute;inset:0;transform-origin:100% 50%;pointer-events:none}
:where(.kwp-narrow .kwp-pin){position:static;height:auto;overflow:visible}
:where(.kwp-narrow [data-track]){flex-direction:column;width:auto;height:auto;gap:56px;padding:48px 20px}
:where(.kwp-narrow [data-track]>*){max-width:100%}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("kwp-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  // ---------- budowa ----------
  const pin = document.createElement("div"); pin.className = "kwp-pin";
  track.replaceWith(pin); pin.appendChild(track);
  section.classList.add("kwp-root");
  const oldPos = section.style.position; if (getComputedStyle(section).position === "static") section.style.position = "relative";
  section.style.setProperty("--kwp-lead", o.lead); section.style.setProperty("--kwp-tail", o.tail);
  const extra = [];
  const photos = Array.from(section.querySelectorAll("[data-photo]")).map((box) => {
    if (box.hasAttribute("data-mute")) { const v = document.createElement("span"); v.className = "kwp-veil"; v.style.background = o.mute; box.appendChild(v); extra.push(v); }
    return { box, img: box.querySelector("img,video"), x: 0, w: 0 };
  }).filter((p) => p.img);
  const captions = Array.from(section.querySelectorAll("[data-caption]")).map((el) => ({ el, x: 0, done: reduce, anims: [] }));
  if (!reduce) captions.forEach((c) => { c.el.style.clipPath = "inset(0 100% 0 0)"; });

  // układ wąski: elementy ze zdjęciem dostają wygodną szerokość, a ramka rośnie w tej samej proporcji
  const cells = Array.from(track.children).map((el) => ({ el, w: el.style.width, boxes: Array.from(el.querySelectorAll("[data-photo]")).map((b) => [b, b.style.height]) }));
  function fitNarrow() {
    cells.forEach((c) => { c.el.style.width = c.w; c.boxes.forEach(([b, h]) => { b.style.height = h; }); });
    if (!narrow) return;
    cells.forEach((c) => {
      const w = c.el.offsetWidth; if (!c.boxes.length || !w || w > W * 0.6) return;
      const f = (W * 0.78) / w, hs = c.boxes.map(([b]) => b.offsetHeight);
      c.el.style.width = W * 0.78 + "px"; c.boxes.forEach(([b], i) => { b.style.height = hs[i] * f + "px"; });
    });
  }

  // ---------- pomiar ----------
  let W = 1, H = 1, shift = 0, D = 0, narrow = false;
  function measure() {
    H = window.innerHeight; W = section.clientWidth || window.innerWidth;
    narrow = W < o.narrow; section.classList.toggle("kwp-narrow", narrow);
    D = narrow || reduce ? 0 : (o.drift * Math.min(1920, Math.max(992, window.innerWidth))) / 108;
    if (window.innerWidth < 992) D = narrow ? 0 : (o.drift * window.innerWidth) / 108;
    section.style.setProperty("--kwp-d", D.toFixed(2) + "px");
    track.style.transform = "none";
    fitNarrow();
    shift = narrow ? 0 : Math.max(0, track.scrollWidth - W);
    section.style.height = narrow ? "" : Math.max(H * 1.02, shift + H * o.hold) + "px"; // tyle przewijania, ile kolaż ma do przejechania
    const a = track.getBoundingClientRect().left;
    photos.forEach((p) => { const r = p.box.getBoundingClientRect(); p.x = r.left - a; p.w = r.width; });
    captions.forEach((c) => { c.x = c.el.getBoundingClientRect().left - a; });
    if (!narrow && shift < W * 0.3) console.warn("horizontalCollage: kolaż jest za wąski, żeby jechać w bok. Dodaj elementów albo je poszerz.");
    shown = null; update(true);
  }

  // ---------- kolory ----------
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return pen.getImageData(0, 0, 1, 1).data; };
  const bg = o.colors && o.colors.map(rgb), ink = o.inks && o.inks.map(rgb);
  const mix = (t, k) => `rgb(${[0, 1, 2].map((i) => Math.round(t[0][i] + (t[1][i] - t[0][i]) * k)).join(",")})`;

  // ---------- ruch ----------
  let current = 0, target = 0, tone = 0, shown = null, manual = null;
  function read() {
    if (manual !== null) { target = manual; tone = Math.min(1, Math.max(0, (manual * shift - H) / Math.max(1, shift - H))); return; }
    const top = section.getBoundingClientRect().top;
    target = shift ? Math.min(1, Math.max(0, (H - top) / shift)) : 0; // od „góra sekcji na dole okna” do „dół sekcji na dole okna”
    tone = narrow ? 1 : Math.min(1, Math.max(0, -top / Math.max(1, section.offsetHeight - H)));
  }
  function reveal(c, wait) { // podpis spod paska
    c.done = true;
    const bar = document.createElement("span"); bar.className = "kwp-bar"; bar.style.background = o.accent; bar.setAttribute("aria-hidden", "true"); c.el.appendChild(bar);
    const a = c.el.animate({ clipPath: ["inset(0 100% 0 0)", "inset(0 0 0 0)"] }, { duration: 600, delay: wait, easing: "cubic-bezier(.333,1,.667,1)", fill: "both" });
    const b = bar.animate({ transform: ["scaleX(1)", "scaleX(0)"] }, { duration: 600, delay: wait + 300, easing: "cubic-bezier(.65,0,.35,1)", fill: "both" });
    c.anims = [a, b]; c.bar = bar;
    b.finished.then(() => { c.el.style.clipPath = ""; a.cancel(); bar.remove(); }).catch(() => {});
  }
  function render() {
    const x = -shift * current;
    if (x !== shown) {
      shown = x;
      if (!narrow) track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      if (D) for (const p of photos) { // zdjęcie w ramce: 0 przy wejściu z prawej, pełne przesunięcie przy wyjściu w lewo
        const l = p.x + x; if (l > W + 50 || l + p.w < -50) continue;
        p.img.style.transform = `translate3d(${(Math.min(1, Math.max(0, (W - l) / (W + p.w))) * D).toFixed(2)}px,0,0)`;
      } else if (narrow) photos.forEach((p) => { p.img.style.transform = ""; });
    }
    let q = 0;
    for (const c of captions) if (!c.done) {
      const r = narrow ? c.el.getBoundingClientRect() : null;
      if (narrow ? r.top < H * 0.9 : c.x + x < W * o.captionAt && section.getBoundingClientRect().top < H * 0.9) reveal(c, q++ * 150);
    }
    if (bg) section.style.backgroundColor = mix(bg, tone);
    if (ink) section.style.color = mix(ink, tone);
    section.style.setProperty("--progress", tone.toFixed(4));
  }
  let raf = 0, last = 0;
  function loop(now) {
    raf = 0; const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now;
    read();
    current += (target - current) * (reduce || o.scrub <= 0 ? 1 : 1 - Math.exp((-dt * 4.2) / o.scrub));
    if (Math.abs(target - current) * shift < 0.15) current = target;
    render();
    if (current !== target) raf = requestAnimationFrame(loop); else last = 0;
  }
  function update(jump) { read(); if (jump) { current = target; render(); } else if (!raf) raf = requestAnimationFrame(loop); }
  const onScroll = () => update(false);
  let bound = false;
  const bind = (on) => { if (on !== bound) { bound = on; window[on ? "addEventListener" : "removeEventListener"]("scroll", onScroll, { passive: true, capture: true }); } };
  const io = new IntersectionObserver((en) => { const on = en[en.length - 1].isIntersecting; bind(on); update(!on); }, { rootMargin: "10% 0px" });
  io.observe(section);
  // klawiatura: fokus na elemencie poza ekranem przewija stronę tam, gdzie go widać
  const focus = (e) => { if (narrow || !e.target.matches(":focus-visible")) return; pin.scrollLeft = 0; const r = e.target.getBoundingClientRect(); if (r.left < 0 || r.right > W) window.scrollBy(0, r.left + r.width / 2 - W / 2); };
  section.addEventListener("focusin", focus);
  let lastW = 0, lastH = 0;
  const ro = new ResizeObserver(() => { if (window.innerWidth === lastW && window.innerHeight === lastH && track.scrollWidth - W === shift) return; lastW = window.innerWidth; lastH = window.innerHeight; measure(); });
  ro.observe(pin); ro.observe(track);
  measure();

  return {
    update: () => update(false), refresh: measure, // refresh po dodaniu elementów
    setProgress(p) { manual = p === null ? null : Math.min(1, Math.max(0, p)); update(false); },
    replayCaptions() { captions.forEach((c) => { c.anims.forEach((a) => a.cancel()); if (c.bar) c.bar.remove(); c.done = reduce; if (!reduce) c.el.style.clipPath = "inset(0 100% 0 0)"; }); },
    destroy() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); bind(false); section.removeEventListener("focusin", focus);
      captions.forEach((c) => { c.anims.forEach((a) => a.cancel()); if (c.bar) c.bar.remove(); c.el.style.clipPath = ""; });
      extra.forEach((v) => v.remove()); photos.forEach((p) => { p.img.style.transform = ""; });
      narrow = false; fitNarrow(); track.style.transform = ""; pin.replaceWith(track);
      section.classList.remove("kwp-root", "kwp-narrow"); section.style.height = ""; section.style.position = oldPos; if (bg) section.style.backgroundColor = ""; if (ink) section.style.color = "";
      ["--kwp-lead", "--kwp-tail", "--kwp-d", "--progress"].forEach((v) => section.style.removeProperty(v));
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { horizontalCollage };
