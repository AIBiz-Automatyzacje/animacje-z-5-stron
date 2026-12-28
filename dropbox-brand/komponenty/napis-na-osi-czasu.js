/**
 * Napis na osi czasu
 * Sekcja udaje okno programu do animacji: nagłówek dopisuje się słowo po słowie, pod nim po osi
 * czasu jedzie znacznik, licznik czasu rośnie, a ramki wokół wybranych słów rosną razem z nimi.
 *
 * Użycie:
 *   <div id="os"><h2>Nasz ruch jest świeży, lekki i elastyczny</h2></div>
 *   <script src="napis-na-osi-czasu.js"></script>
 *   <script>
 *     timelineType(document.getElementById("os"), { boxes: [{ word: 3 }, { word: 4 }, { word: 6 }] });
 *   </script>
 *
 * Komponent bierze pierwszy nagłówek z `el`, dzieli go na słowa i buduje pod nim oś czasu.
 * Każde słowo dostaje część postępu proporcjonalną do liczby liter, więc tempo przypomina pisanie;
 * słowa jadą krzywą easeOutQuad, a znacznik i licznik liniowo. Paski na osi stoją dokładnie tam,
 * gdzie znacznik spotyka rosnącą ramkę. Postęp liczy się z przewijania strony albo z setProgress().
 * Nagłówek zostaje Twoim nagłówkiem (krój, wielkość i kolor z Twojego CSS). Pasek osi czasu ma własne tło
 * i kolor napisów, zmienisz go przez .tlt-tl, a wysokość ścieżek zmienną --tlt-row.
 * Przy włączonym „ogranicz ruch” napis jest od razu pełny, a znacznik na końcu osi.
 *
 * Zależności: brak. Jeden plik.
 */
function timelineType(el, options) {
  const o = Object.assign(
    {
      boxes: [], // ramki: [{ word: indeks słowa, color }]
      colors: ["#E8590C", "#141414", "#6E6A61"], // kolory ramek i pasków po kolei
      total: 600, // długość osi w sekundach (licznik od 00:00 do 10:00)
      scroll: true, // true = postęp z przewijania okna; false = tylko setProgress()
      startAt: 0.1, // start, gdy góra `el` jest na tej części wysokości okna
      zoomLabel: "Przybliżenie", // podpis suwaka przybliżenia (ozdobny)
      frameLabel: "Czas klatki", // podpis licznika czasu klatki
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "tlt-";
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("tlt-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "tlt-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.tlt-root){display:flex;flex-direction:column;height:100%;box-sizing:border-box;font-family:Inter,system-ui,sans-serif}
:where(.tlt-stage){flex:1;position:relative;display:flex;align-items:center;justify-content:center;min-height:0}
:where(.tlt-frame){display:block;position:absolute;inset:9% 6%;border:1px solid rgba(20,20,20,.16);pointer-events:none}
:where(.tlt-frame)::before,:where(.tlt-frame)::after{content:"";position:absolute;background:rgba(20,20,20,.2)}
:where(.tlt-frame)::before{left:50%;top:-14px;width:1px;height:8px}
:where(.tlt-frame)::after{left:50%;bottom:-14px;width:1px;height:8px}
:where(.tlt-head){position:relative;margin:0;width:100%}
:where(.tlt-w){position:relative;display:inline-block;white-space:nowrap}
:where(.tlt-txt){display:inline-block;-webkit-mask-image:linear-gradient(90deg,#000 50%,transparent 50%);mask-image:linear-gradient(90deg,#000 50%,transparent 50%);-webkit-mask-size:200% 100%;mask-size:200% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:100% 0;mask-position:100% 0}
:where(.tlt-box){display:block;position:absolute;left:-.1em;top:.02em;bottom:-.02em;width:0;border:1px solid var(--c);background:color-mix(in srgb,var(--c) 9%,transparent);box-sizing:border-box;pointer-events:none;z-index:-1}
:where(.tlt-dot){display:block;position:absolute;width:5px;height:5px;background:#fff;border:1px solid var(--c);box-sizing:border-box}
:where(.tlt-tl){display:block;flex:none;border-top:1px solid #E5E1D8;background:#fff;position:relative;font:500 10px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:#6E6A61}
:where(.tlt-tracks){display:block;position:relative}
:where(.tlt-track){display:block;position:relative;height:var(--tlt-row,18px);border-bottom:1px solid #F0EDE6}
:where(.tlt-bar){display:block;position:absolute;top:22%;bottom:22%;border-radius:2px;background:var(--c)}
:where(.tlt-key){display:block;position:absolute;bottom:-4px;width:7px;height:7px;transform:rotate(45deg);background:#fff;border:1px solid var(--c);box-sizing:border-box}
:where(.tlt-marker){display:block;position:absolute;top:-6px;bottom:0;width:0;border-left:1px solid #E8590C;z-index:2}
:where(.tlt-marker)::before{content:"";position:absolute;left:-6px;top:0;border:6px solid transparent;border-top:7px solid #E8590C;border-bottom:0}
:where(.tlt-bottom){display:flex;align-items:center;justify-content:space-between;gap:12px;white-space:nowrap}
:where(.tlt-time,.tlt-fps){display:block}
:where(.tlt-zoom){display:flex;align-items:center;gap:6px}
:where(.tlt-rail){display:block;width:clamp(40px,12vw,120px);height:2px;background:#E5E1D8;position:relative}
:where(.tlt-rail)::after{content:"";position:absolute;left:30%;top:-3px;width:8px;height:8px;border-radius:50%;background:#141414}
:where(.tlt-now){color:#141414;font-weight:600}`;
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

  const heading = el.querySelector("h1,h2,h3,h4,p") || el;
  const text = heading.textContent.trim();
  const headClone = heading.cloneNode(false);
  headClone.classList.add(P + "head");
  headClone.style.isolation = "isolate"; // ramki leżą pod literami, ale nad tłem sceny
  const parts = text.split(/\s+/);
  const words = parts.map((part, i) => {
    const w = document.createElement("tlt-w"); w.className = P + "w";
    const t = document.createElement("tlt-txt"); t.className = P + "txt"; t.style.transition = "none"; t.textContent = part;
    w.appendChild(t);
    headClone.appendChild(w);
    if (i < parts.length - 1) headClone.appendChild(document.createTextNode(" "));
    return { w, t, len: part.length };
  });
  const total = words.reduce((s, w) => s + w.len, 0) || 1;
  let acc = 0;
  words.forEach((w) => { w.start = acc / total; acc += w.len; w.end = acc / total; });

  const mk = (name) => { const n = document.createElement(P + name); n.className = P + name; return n; };
  const root = mk("root"), stage = mk("stage"), frame = mk("frame");
  stage.style.padding = "4% 6%"; // odstępy wprost: *{margin:0;padding:0} strony wygrałoby z arkuszem
  stage.append(frame, headClone);
  keep(heading);
  heading.style.display = "none";
  heading.setAttribute("data-tlt-source", "");

  // oś czasu: krzywa słów to easeOutQuad, więc czas paska = odwrotność krzywej
  const ease = (x) => 1 - (1 - x) * (1 - x);
  const inv = (p) => 1 - Math.sqrt(1 - p);
  const tl = mk("tl"), tracks = mk("tracks"), marker = mk("marker");
  marker.style.transition = "none";
  tracks.style.margin = "0 2%";
  const boxes = o.boxes.map((b, i) => {
    const c = b.color || o.colors[i % o.colors.length];
    const word = words[Math.min(b.word, words.length - 1)];
    const box = mk("box"); box.style.transition = "none"; box.style.setProperty("--c", c);
    box.innerHTML = [[0, 0], [50, 0], [100, 0], [0, 100], [50, 100], [100, 100], [0, 50], [100, 50]].map(([x, y]) => `<tlt-dot class="${P}dot" style="margin:-3px 0 0 -3px;left:${x}%;top:${y}%"></tlt-dot>`).join("");
    word.w.insertBefore(box, word.t);
    const track = mk("track"); track.style.boxSizing = "content-box";
    const t0 = inv(word.start), t1 = inv(word.end);
    const key = (x) => `<tlt-key class="${P}key" style="margin:0 0 0 -3.5px;--c:${c};left:${x * 100}%"></tlt-key>`;
    track.innerHTML = `<tlt-bar class="${P}bar" style="--c:${c};left:${t0 * 100}%;width:${(t1 - t0) * 100}%"></tlt-bar>${key(t0)}${key(t1)}`;
    tracks.appendChild(track);
    return { box, word };
  });
  tracks.appendChild(marker);
  const bottom = mk("bottom"); bottom.style.padding = "6px 2%";
  bottom.innerHTML = `<tlt-time class="${P}time"><tlt-now class="${P}now">00:00</tlt-now>/00:00</tlt-time><tlt-zoom class="${P}zoom">−<tlt-rail class="${P}rail"></tlt-rail>+</tlt-zoom><tlt-fps class="${P}fps"></tlt-fps>`;
  const timeB = bottom.querySelector("." + P + "now"), fps = bottom.querySelector("." + P + "fps");
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  bottom.querySelector("." + P + "time").lastChild.textContent = "/" + fmt(o.total);
  bottom.querySelector("." + P + "zoom").setAttribute("title", o.zoomLabel);
  tl.append(tracks, bottom);
  root.append(stage, tl);
  el.appendChild(root);

  let progress = -1, lastT = 0;
  function setProgress(p) {
    p = Math.max(0, Math.min(1, p));
    if (p === progress) return;
    progress = p;
    const e = ease(p);
    marker.style.left = p * 100 + "%";
    timeB.textContent = fmt(p * o.total);
    words.forEach((w) => {
      const r = Math.max(0, Math.min(1, (e - w.start) / (w.end - w.start)));
      const pos = 100 * (1 - r) + "% 0";
      w.t.style.webkitMaskPosition = pos; w.t.style.maskPosition = pos;
    });
    boxes.forEach((b) => {
      const r = Math.max(0, Math.min(1, (e - b.word.start) / (b.word.end - b.word.start)));
      b.box.style.width = `calc(${r} * (100% + .2em))`;
      b.box.style.opacity = r > 0 ? 1 : 0;
    });
    const now = performance.now();
    if (lastT && now - lastT < 100) fps.textContent = `${o.frameLabel} ${(now - lastT).toFixed(1)} ms`;
    lastT = now;
  }

  let raf = 0, visible = true, io = null, dead = false;
  function fromScroll() {
    raf = 0;
    const r = el.getBoundingClientRect();
    const offset = innerHeight * o.startAt;
    const end = Math.max(innerHeight * 0.5, r.height - offset * 8); // jak w oryginale, z dolną granicą dla niskich sekcji
    setProgress(-(r.top - offset) / end);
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
  fps.textContent = `${o.frameLabel} 16.7 ms`;

  return {
    setProgress: (p) => { if (!reduce) setProgress(p); },
    get progress() { return progress; },
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf);
      if (io) io.disconnect();
      removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll);
      root.remove(); heading.removeAttribute("data-tlt-source");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { timelineType };
