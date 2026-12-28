# Animacje do wdrożenia (katalog rozebrany ze strony Lettra)

Instrukcja dla asystenta AI, który wprowadza te animacje w projekcie użytkownika:

1. Każda animacja ma numer. Wdrażasz tylko te, które wskazał użytkownik.
2. Animacja z gotowym komponentem: zapisz podany plik w projekcie pod podaną nazwą, bez zmian w logice, podłącz go i wywołaj jak w sekcji „Użycie”. Opcje, wymagany układ HTML i ograniczenia są w komentarzu na górze kodu, przeczytaj go przed podłączeniem.
3. Projekt z bundlerem albo Reactem: dopisz `export` przed funkcją, wywołuj ją po zamontowaniu elementu, a przy odmontowaniu wywołaj `destroy()` na zwróconym obiekcie.
4. Kolory, kroje i teksty dopasuj do projektu przez opcje funkcji i CSS. Treści użytkownika nie zmieniaj i niczego nie pobieraj ze strony Lettra.
5. Animacja bez komponentu: zbuduj ją od zera według opisu i parametrów, na zasobach projektu.
6. Gdy po podłączeniu nic się nie dzieje, a konsola milczy, porównaj swój HTML z blokiem „Użycie”: komponent zwykle nie zgłasza braku wymaganego atrybutu.
7. Komponent wstrzykuje własny `<style>` na początek `<head>`, z regułami w `:where()`, czyli o zerowej wadze: każda reguła projektu z nim wygrywa. Jeśli coś wygląda inaczej niż w opisie, szukaj ogólnej reguły projektu (dla znacznika `a` albo `button`, albo zerującej odstępy dla `*`) i ustaw potrzebną wartość na klasie elementu w CSS projektu, zamiast zmieniać komponent.
8. Scena przypięta na czas przewijania (`position: sticky` w wysokiej sekcji): gotowy stan ma stać w miejscu przez co najmniej jedną wysokość okna przewijania, inaczej użytkownik nie zdąży go obejrzeć. Jeśli komponent nie ma opcji postoju, licz postęp sam i podawaj go przez `setProgress()`, a trasę wydłuż o długość postoju.
9. Komponenty na płótnie WebGL: przeglądarka utrzymuje naraz około 16 kontekstów, więc efekt powielany na wielu elementach (karty, kafle) twórz tylko dla elementów przy ekranie i niszcz przez `destroy()` po odjechaniu. Obrazki podawane do WebGL nie wczytają się ze strony otwartej z dysku (`file://`): testuj przez lokalny serwer albo podaj obraz jako data URI.
10. Wąski ekran (ok. 390 px): jeśli komponent nie ma wariantu na telefon, zostaw tam prosty układ bez efektu i dopilnuj, żeby nic nie rozszerzało strony w poziomie.
11. Po wdrożeniu sprawdź w przeglądarce: konsola bez błędów, strona przewija się kółkiem do końca, przy włączonym systemowym „ogranicz ruch” widać stan końcowy. Powiedz użytkownikowi, czego nie sprawdziłeś (płynność ruchu, inne przeglądarki, telefon).

## Spis

- 01 Pieczątka, która staje się oknem (komponent `loader-stempel.js`)
- 02 Napis wyrastający z cienkich kresek (komponent `napis-z-erozji.js`)
- 03 Pigułki połączone szyjką (komponent `pigulki-z-szyjka.js`)
- 04 Pigułka zmieniająca się w inny przycisk (komponent `pigulka-przemiana.js`)
- 05 Kropki rozdziałów z wypełnianą kapsułką (komponent `pasek-rozdzialow.js`)
- 06 Napis zdmuchiwany w pył (komponent `napis-zdmuchiwany.js`)
- 07 Poryw liści przez ekran (komponent `poryw-lisci.js`)
- 08 Liść z napisem na blaszce (komponent `lisc-z-napisem.js`)
- 09 Panel zamieniający obraz w akwarelę (komponent `akwarela-panel.js`)
- 10 Rysunkowa woda z liśćmi (komponent `staw-rysunkowy.js`)
- 11 Napis jak atrament w wodzie (komponent `atrament-w-wodzie.js`)
- 12 Karpie uciekające przed kursorem (komponent `karpie-w-wodzie.js`)
- 13 Kartka spadająca na brzeg (komponent `kartka-spada.js`)
- 14 Kartka, na której można pisać (komponent `kartka-do-pisania.js`)
- 15 Cała scena okazuje się ekranem telewizora (komponent `oddalenie-do-telewizora.js`)
- 16 Napis wydarty z tapety (komponent `tapeta-zrywana.js`)
- 17 Etykieta przechylona jak monitor (komponent `etykieta-monitora.js`)
- 18 Kineskop, na którym można pisać (komponent `kineskop-z-komendami.js`)
- 19 Tytuł rozmazywany palcem (komponent `rozmazany-tytul.js`)
- 20 Liście spadające nad stroną (komponent `liscie-nad-strona.js`)
- 21 Menu z krzywych kart na telefonie (komponent `menu-krzywe-karty.js`)

---

## Animacja 01: Pieczątka, która staje się oknem

**Co znajduje się na animacji:** Na kremowym ekranie miga mała czarna pieczątka z kwiatkiem, a pod nią zmieniają się krótkie zdania o ładowaniu. Gdy strona jest gotowa, kwiatek znika, w kształcie pieczątki widać scenę, a okno z postrzępionym brzegiem rośnie, aż odsłoni cały ekran.

**Jak to jest zrobione:** Pieczątka to pasek sześciu rysunków przesuwany skokowo. Na końcu ten sam obrys klatki staje się maską z dziurą w papierze, a CSS powiększa maskę tak, żeby dziura objęła cały ekran.

**Gdzie pasuje:** Wejście strony, Przejścia

**Parametry odczytane z oryginału:** 6 klatek po 200 ms (pętla 1,2 s), pole 80 na 78 px, zdanie zmienia się co 700 ms, napis gaśnie w 200 ms, okno stoi 200 ms i rośnie 1200 ms z krzywą cubic-bezier(0.77, 0, 0.175, 1). Papier #f2eeea, tusz #1b1b1a, napis 21 px. Kamera w tym czasie dojeżdża o 2,6 jednostki, a kąt widzenia rośnie o 8 stopni i wraca do 42.

**Gotowy komponent:** `loader-stempel.js` (jeden plik, bez zależności).

**Użycie:**

```html
<body>
<script src="loader-stempel.js"></script>
<script>
  const loader = stampLoader({ messages: ["Podlewam rabaty…", "Otwieram bramę…", "Zapraszam…"], scene: "#scena" });
</script>
<section id="scena"><h1 data-stamp-enter>Twoja strona</h1></section>
```

**Kod pliku `loader-stempel.js`:**

```js
/**
 * Pieczątka, która staje się oknem
 * Ekran wejścia: migająca pieczątka i krótkie zdania, a na końcu obrys pieczątki robi dziurę w papierze i rośnie na cały ekran.
 *
 * Użycie:
 *   <body>
 *   <script src="loader-stempel.js"></script>
 *   <script>
 *     const loader = stampLoader({ messages: ["Podlewam rabaty…", "Otwieram bramę…", "Zapraszam…"], scene: "#scena" });
 *   </script>
 *   <section id="scena"><h1 data-stamp-enter>Twoja strona</h1></section>
 *
 * Skrypt i wywołanie wstaw zaraz za <body>, PRZED treścią strony, inaczej treść mignie, zanim pojawi się papier.
 * Domyślnie loader sam czeka na wczytanie strony (zdarzenie load i kroje pisma) i co najmniej `minTime` milisekund.
 * Gdy wiesz lepiej, kiedy strona jest gotowa (np. scena 3D), podaj auto: false, wołaj loader.progress(0..1) i na końcu loader.done().
 * done() zwraca Promise, która kończy się po odsłonięciu strony. Element papieru sam znika z dokumentu.
 *
 * `scene` (selektor albo element) to tło strony: startuje powiększone i cofa się razem z otwieraniem okna. Komponent zmienia
 * na nim tylko transform i po wszystkim zostawia taki, jaki był. Elementy z atrybutem data-stamp-enter wchodzą na końcu od dołu.
 * Domyślny znak to listek narysowany kodem. Własny: frames, czyli lista { outline, mark } z tekstami ścieżek SVG w polu 80 na 78;
 * outline musi być wielokątem z samych poleceń M, L i Z i zawierać środek pola, bo z niego powstaje dziura w papierze.
 * Kolory i krój: --stamp-paper, --stamp-ink oraz zwykły CSS dla .stamp-loader i .stamp-label.
 * Na czas ładowania strona jest zablokowana przed przewijaniem. Przy „ogranicz ruch” pieczątka stoi, a papier gaśnie w 0,3 s.
 * Zależności: brak.
 */
function stampLoader(options) {
  const o = Object.assign(
    {
      root: null, // element, w którym ma leżeć loader (np. ramka z podglądem); domyślnie całe okno
      messages: ["Chwila…"], // zdania pod pieczątką, wybierane według postępu
      messageTime: 700, // zdanie zmienia się nie częściej niż co tyle ms
      hint: "", // drobny dopisek u dołu
      frames: null, // własne klatki { outline, mark }
      frameTime: 200, // czas jednej klatki w ms
      size: 80, // szerokość pieczątki w px
      minTime: 1200, // najkrótszy czas pokazywania pieczątki
      auto: true, // sam wykryj wczytanie strony
      labelOut: 200, // gaśnięcie napisu
      windowTime: 200, // jak długo okno stoi, zanim ruszy
      openTime: 1200, // otwieranie okna
      openEase: [0.77, 0, 0.175, 1], // krzywa otwierania
      scene: null, // tło, które cofa się w czasie otwierania
      sceneScale: 1.34, // od jakiego powiększenia startuje
      enterDelay: 620, // kiedy po starcie otwierania wchodzą elementy data-stamp-enter
      enterShift: 14, // z jak daleka wchodzą, w px
      onOpen: null, // funkcja wołana na starcie otwierania
    },
    options || {}
  );
  const VW = 80, VH = 78, N = 6;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const host = o.root || document.body;
  if (!host) { console.warn("stampLoader: wywołaj po otwarciu <body>, inaczej nie ma gdzie wstawić loadera."); return { progress() {}, done: () => Promise.resolve(), destroy() {} }; }

  // ---------- domyślna pieczątka: ręcznie cięty czworokąt z listkiem, w każdej klatce inaczej obróconym ----------
  const random = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const d = (pts) => "M" + pts.map((p) => p[0].toFixed(2) + " " + p[1].toFixed(2)).join("L") + "Z";
  function makeFrame(i) {
    const r = random(977 * (i + 3)), pts = [];
    const c = [[5, 5], [75, 4], [74, 73], [6, 74]].map(([x, y]) => [x + (r() - 0.5) * 9, y + (r() - 0.5) * 8]);
    c.forEach((a, k) => { // każdy bok: lekki łuk, postrzępienie w trzech skalach
      const b = c[(k + 1) % 4], nx = (b[1] - a[1]) / 70, ny = -(b[0] - a[0]) / 70, bow = (r() - 0.5) * 2.4, S = 72;
      let slow = 0, mid = 0;
      for (let q = 0; q < S; q++) {
        const t = q / S; if (q % 9 === 0) slow = (r() - 0.5) * 1.5; if (q % 3 === 0) mid = (r() - 0.5) * 0.9;
        const n = q ? bow * Math.sin(Math.PI * t) + slow + mid + (r() - 0.5) * 0.5 : 0;
        pts.push([a[0] + (b[0] - a[0]) * t + nx * n, a[1] + (b[1] - a[1]) * t + ny * n]);
      }
    });
    // listek: obrys, żyłka i dwa nacięcia
    const ang = i * 1.047 + 0.35 + (r() - 0.5) * 0.3, L = 32.5 + r() * 2.5, W = 19 + r() * 3.5;
    const turn = ([x, y]) => [40 + x * Math.cos(ang) - y * Math.sin(ang), 39 + x * Math.sin(ang) + y * Math.cos(ang)];
    const half = (s) => { const out = []; for (let q = 0; q <= 22; q++) { const t = q / 22; out.push([s * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.85) * W * (q % 5 === 3 ? 0.84 : 1) + (r() - 0.5) * 0.7, -L + t * 2 * L]); } return out; };
    const leaf = [...half(1), ...half(-1).reverse()].map(turn);
    const vein = [[-0.4, -L * 0.62], [1, -L * 0.62], [1.7, L * 1.02], [-1.7, L * 1.02]].map(turn);
    const ribs = [-0.28, 0.05, 0.38].flatMap((k) => [1, -1].map((s) => d([[0, L * k + 4], [s * W * 0.68, L * k - 5], [s * W * 0.62, L * k - 2.6], [0, L * k + 6.6]].map(turn))));
    return { outline: d(pts), mark: d(leaf), cut: d(vein) + ribs.join("") };
  }
  const frames = o.frames && o.frames.length ? o.frames : Array.from({ length: N }, (_, i) => makeFrame(i));
  const count = frames.length;

  // ---------- style: przegrywają ze stylami strony ----------
  const STYLE = "stamp-loader-style";
  let st = document.getElementById(STYLE);
  if (!st) {
    st = document.createElement("style"); st.id = STYLE; st.dataset.uses = 0;
    st.textContent = `:where(.stamp-loader){position:fixed;inset:0;z-index:9999;color:var(--stamp-ink,#1b1b1a)}
:where(.stamp-loader[data-inside]){position:absolute}
:where(.stamp-paper){position:absolute;inset:0;background:var(--stamp-paper,#f2eeea)}
:where(.stamp-box){position:absolute;left:50%;top:50%;overflow:hidden}
:where(.stamp-strip){display:block;height:100%;animation:stamp-loader-frames var(--stamp-cycle) steps(var(--stamp-count),end) infinite}
:where(.stamp-label){position:absolute;left:0;right:0;margin:0;padding:0 16px;text-align:center;font-size:21px;font-weight:500;line-height:1.2;letter-spacing:-.01em;transition:opacity var(--stamp-out) cubic-bezier(.23,1,.32,1)}
:where(.stamp-hint){position:absolute;left:0;right:0;bottom:24px;margin:0;text-align:center;font-size:13px;opacity:.6;animation:stamp-loader-hint .4s cubic-bezier(.23,1,.32,1) .6s backwards;transition:opacity var(--stamp-out)}
:where(.stamp-loader[data-stage=hold]) :where(.stamp-strip){animation-play-state:paused}
@keyframes stamp-loader-frames{to{transform:translate(-100%)}}
@keyframes stamp-loader-hint{0%{opacity:0}}
@media (prefers-reduced-motion:reduce){:where(.stamp-strip,.stamp-hint){animation:none}}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;

  // ---------- budowa ----------
  const w = o.size, h = (o.size * VH) / VW;
  const box = document.createElement("div");
  box.className = "stamp-loader"; box.dataset.stage = "loading"; if (o.root) box.dataset.inside = "";
  box.style.cssText = `--stamp-cycle:${o.frameTime * count}ms;--stamp-count:${count};--stamp-out:${o.labelOut}ms`;
  box.innerHTML = `<div class="stamp-paper"></div><div class="stamp-box" style="width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px" aria-hidden="true"><svg class="stamp-strip" viewBox="0 0 ${VW * count} ${VH}" style="width:${w * count}px;max-width:none">${frames.map((f, i) => `<g transform="translate(${i * VW} 0)"><path d="${f.outline}" fill="currentColor"/><path d="${f.mark}" fill="var(--stamp-paper,#f2eeea)"/>${f.cut ? `<path d="${f.cut}" fill="currentColor"/>` : ""}</g>`).join("")}</svg></div><p class="stamp-label" role="status" style="top:calc(50% + ${h / 2 + 11}px)"></p>${o.hint ? '<p class="stamp-hint"></p>' : ""}`;
  const [paper, stampBox, label] = box.children, strip = stampBox.firstChild;
  // pasek przesuwa się o całą swoją szerokość, więc klatek mieści się dokładnie tyle, ile kroków
  label.textContent = o.messages[0] || "";
  if (o.hint) box.lastChild.textContent = o.hint;
  host.appendChild(box);
  const html = document.documentElement, overflow = html.style.overflow;
  const lock = !o.root; if (lock) html.style.overflow = "hidden";

  const find = (v) => (typeof v === "string" ? document.querySelector(v) : v);
  const entering = () => Array.from((o.root || document).querySelectorAll("[data-stamp-enter]"));
  const hide = document.createElement("style"); // treść czeka ukryta, także ta, która dopiero się wczyta
  hide.textContent = `[data-stamp-enter]{opacity:0}`;
  if (!reduce) document.head.appendChild(hide);

  // ---------- zdania ----------
  const born = performance.now();
  let shown = 0, wanted = 0, changed = born, ticker = 0, dead = false;
  const timers = new Set();
  const wait = (ms) => new Promise((r) => { const t = setTimeout(() => { timers.delete(t); r(); }, Math.max(0, ms)); timers.add(t); });
  function talk() {
    if (dead || box.dataset.stage !== "loading" || shown === wanted) return;
    const left = o.messageTime - (performance.now() - changed);
    if (left > 0) { clearTimeout(ticker); ticker = setTimeout(talk, left); return; }
    shown = wanted > shown ? shown + 1 : wanted; label.textContent = o.messages[shown]; changed = performance.now(); talk();
  }
  const progress = (v) => { wanted = Math.min(o.messages.length - 1, Math.floor(Math.max(0, Math.min(1, v)) * o.messages.length)); talk(); };

  // ---------- krzywa cubic-bezier ----------
  const bez = (a, b, t) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  const ease = (x) => { let lo = 0, hi = 1, t = x; for (let i = 0; i < 24; i++) { if (bez(o.openEase[0], o.openEase[2], t) < x) lo = t; else hi = t; t = (lo + hi) / 2; } return bez(o.openEase[1], o.openEase[3], t); };

  // ---------- otwarcie ----------
  let raf = 0, finished = null, scene = null, sceneCss = "";
  function hole(points, scale) { // papier z wyciętym obrysem klatki, powiększonym wokół środka
    const W = box.clientWidth, H = box.clientHeight, k = (w / VW) * scale;
    paper.style.clipPath = `path(evenodd,"M0 0H${W}V${H}H0Z${"M" + points.map(([x, y]) => (W / 2 + (x - VW / 2) * k).toFixed(1) + " " + (H / 2 + (y - VH / 2) * k).toFixed(1)).join("L")}Z")`;
  }
  async function run() {
    await wait(o.minTime - (performance.now() - born));
    if (dead) return;
    if (reduce) {
      if (o.onOpen) o.onOpen();
      await box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).finished.catch(() => {});
      return destroy();
    }
    // hold: stań na bieżącej klatce i poczekaj, aż dobiegnie końca
    const anim = strip.getAnimations ? strip.getAnimations()[0] : null, time = anim ? Number(anim.currentTime) || 0 : 0;
    const index = Math.floor(time / o.frameTime) % count;
    box.dataset.stage = "hold"; label.style.opacity = 0; if (o.hint) box.lastChild.style.opacity = 0;
    await wait(Math.max(o.frameTime - (time % o.frameTime), 60));
    if (dead) return;
    // window: w miejscu pieczątki widać stronę
    const points = (frames[index].outline.match(/-?[\d.]+[ ,]-?[\d.]+/g) || []).map((p) => p.split(/[ ,]/).map(Number));
    let safe = 1e9;
    points.forEach((a, i) => { const b = points[(i + 1) % points.length], vx = b[0] - a[0], vy = b[1] - a[1], q = Math.max(0, Math.min(1, ((VW / 2 - a[0]) * vx + (VH / 2 - a[1]) * vy) / (vx * vx + vy * vy || 1))); safe = Math.min(safe, Math.hypot(a[0] + vx * q - VW / 2, a[1] + vy * q - VH / 2)); });
    scene = find(o.scene); if (scene) { sceneCss = scene.style.transform; scene.style.transform = `${sceneCss} scale(${o.sceneScale})`; }
    box.dataset.stage = "window"; stampBox.style.visibility = "hidden"; hole(points, 1);
    await wait(o.windowTime);
    if (dead) return;
    // open: dziura rośnie, aż jej bezpieczny środek zakryje cały ekran
    box.dataset.stage = "open"; box.style.pointerEvents = "none"; if (lock) html.style.overflow = overflow; if (o.onOpen) o.onOpen();
    const list = entering();
    list.forEach((el, i) => el.animate([{ opacity: 0, translate: `0 ${o.enterShift}px`, filter: "blur(4px)" }, { opacity: 1, translate: "0 0", filter: "blur(0)" }], { duration: 600, delay: o.enterDelay + Math.min(i * 40, 160), easing: "cubic-bezier(.23,1,.32,1)", fill: "backwards" }));
    hide.remove();
    await new Promise((done) => {
      finished = done; let start = 0;
      const step = (now) => {
        start = start || now;
        const t = Math.min(1, (now - start) / o.openTime), e = ease(t), end = (Math.hypot(box.clientWidth, box.clientHeight) / 2 / (safe * (w / VW))) * 1.15;
        hole(points, 1 + (end - 1) * e);
        if (scene) scene.style.transform = `${sceneCss} scale(${o.sceneScale + (1 - o.sceneScale) * e})`;
        if (t < 1) raf = requestAnimationFrame(step); else done();
      };
      raf = requestAnimationFrame(step);
    });
    destroy();
  }
  let promise = null;
  const done = () => { progress(1); return (promise = promise || run()); };

  function destroy() {
    if (dead) return; dead = true;
    cancelAnimationFrame(raf); clearTimeout(ticker); timers.forEach(clearTimeout); if (finished) finished();
    if (scene) scene.style.transform = sceneCss;
    hide.remove(); box.remove(); if (lock) html.style.overflow = overflow;
    st.dataset.uses = +st.dataset.uses - 1; if (st.dataset.uses < 1) st.remove();
  }

  if (o.auto) {
    // zdania idą w rytmie czasu, a koniec wyznacza prawdziwe wczytanie strony
    const pace = () => { if (dead || promise) return; progress(Math.min(0.99, (performance.now() - born) / (o.messageTime * o.messages.length))); ticker = setTimeout(pace, o.messageTime); };
    ticker = setTimeout(pace, o.messageTime);
    const ready = () => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (!dead) done(); });
    if (document.readyState === "complete") ready(); else window.addEventListener("load", ready, { once: true });
  }
  return { progress, done, destroy, element: box };
}

if (typeof module !== "undefined" && module.exports) module.exports = { stampLoader };
```

---

## Animacja 02: Napis wyrastający z cienkich kresek

**Co znajduje się na animacji:** Litery tytułu pojawiają się od lewej do prawej. Na czele fali widać tylko cienkie pionowe kreski, które grubieją, aż powstanie pełna litera. Znikanie działa odwrotnie: litery chudną od lewej, aż nic nie zostanie.

**Jak to jest zrobione:** Litery są zapisane jako mapa odległości od krawędzi. Fala nie zasłania tekstu maską, tylko podnosi próg tej mapy, więc najpierw znikają cienkie fragmenty, a na końcu środki grubych kresek. Drugi wiersz rusza później.

**Gdzie pasuje:** Hero, Napisy

**Parametry odczytane z oryginału:** Tytuł 1,9 s na wiersz, drugi wiersz 0,35 s później, podpis po 1,6 s przez 1,15 s, wygładzenie smoothstep, pas przejścia 0,35 szerokości tekstu. Wiersz w tym czasie przysuwa się z głębi o 0,9 jednostki i podnosi o 0,35 wysokości liter. W dokumentacji 1,9 s z hamowaniem 1 - (1 - t)³. Litery #ffffff.

**Gotowy komponent:** `napis-z-erozji.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="hero" style="position:relative;min-height:100vh;background:#1a86f0;color:#fff">
  <h1 data-erode style="margin:0;padding:30vh 0 0 10vw;font:600 8vw/1 Georgia,serif">Tytuł,<br>drugi wiersz</h1>
  <p data-erode style="margin:2vw 0 0 14vw;font:1.5vw/1.3 Georgia,serif">Podpis pod tytułem,<br>jeden albo kilka wierszy.</p>
</section>
<script src="napis-z-erozji.js"></script>
<script>erodeText(document.getElementById("hero"));</script>
```

**Kod pliku `napis-z-erozji.js`:**

```js
/**
 * Napis z erozji
 * Litery wyrastają od lewej do prawej z cienkich kresek i grubieją do pełnego kroju. Znikanie działa odwrotnie: chudną, aż nic nie zostanie.
 *
 * Użycie:
 *   <section id="hero" style="position:relative;min-height:100vh;background:#1a86f0;color:#fff">
 *     <h1 data-erode style="margin:0;padding:30vh 0 0 10vw;font:600 8vw/1 Georgia,serif">Tytuł,<br>drugi wiersz</h1>
 *     <p data-erode style="margin:2vw 0 0 14vw;font:1.5vw/1.3 Georgia,serif">Podpis pod tytułem,<br>jeden albo kilka wierszy.</p>
 *   </section>
 *   <script src="napis-z-erozji.js"></script>
 *   <script>erodeText(document.getElementById("hero"));</script>
 *
 * Pierwszy element [data-erode] w sekcji to tytuł: każdy wiersz wyrasta osobno i dojeżdża z głębi. Następne to podpisy: ich wiersze
 * pojawiają się razem, na skos. Napis zostaje w HTML, układ, krój i kolor bierze się z Twojego CSS, a komponent rysuje go w tym samym
 * miejscu na przezroczystym płótnie. Najładniej wychodzą kroje szeryfowe o wyraźnej różnicy między grubą a cienką kreską.
 * Efekt rusza sam, gdy sekcja wjedzie na ekran (opcja `auto`), potem sterujesz przez show() i hide(). Po zmianie treści wywołaj redraw().
 * Do chwili startu napis jest niewidoczny. Płótno nie łapie kliknięć. Bez WebGL2 i przy „ogranicz ruch” widać od razu zwykły napis,
 * a show() i hide() po prostu go pokazują i chowają.
 *
 * Mechanizm: dla każdego punktu litery liczymy raz odległość od jej krawędzi. Fala nie zasłania tekstu maską, tylko podnosi próg tej
 * odległości: najpierw znikają szeryfy i cienkie łuki, a na końcu środki grubych pni. Stąd pionowe kreski na czele fali.
 *
 * Zależności: brak. Jeden plik, jeden kontekst WebGL. Kontekst rysuje tylko w czasie ruchu.
 */
function erodeText(root, options) {
  const o = Object.assign(
    {
      auto: true, // start po wjechaniu na ekran
      delay: 0, // opóźnienie całości w sekundach
      line: 1.9, // czas jednego wiersza tytułu
      stagger: 0.35, // o ile później rusza następny wiersz
      noteAt: 1.6, // kiedy zaczyna podpis
      note: 1.15, // czas podpisu
      hideTime: 1.9, // czas znikania
      band: 0.35, // szerokość fali (część szerokości tekstu)
      depth: 0.13, // o ile mniejszy jest wiersz na początku, 0 wyłącza dojazd z głębi
      rise: 0.35, // o ile niżej zaczyna, w wysokościach pisma
      onDone: null, // funkcja (pokazany) po zakończeniu ruchu
    },
    options || {}
  );
  const els = root ? [...root.querySelectorAll("[data-erode]")] : [];
  if (!els.length) { console.warn("napis-z-erozji: w sekcji nie ma elementu z atrybutem data-erode."); return null; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = !reduce && canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) { // zapas: zwykły napis
    const was = els.map((e) => e.style.visibility), vis = (v) => els.forEach((e, i) => { e.style.visibility = v ? was[i] : "hidden"; });
    return { show: () => vis(true), hide: () => vis(false), setProgress: (p) => vis(p > 0.5), redraw() {}, destroy: () => vis(true) };
  }

  let st = document.getElementById("erode-style");
  if (!st) { st = document.createElement("style"); st.id = "erode-style"; st.dataset.uses = "0";
    st.textContent = ":where(.erode-canvas){position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1}"; document.head.insertBefore(st, document.head.firstChild); }
  st.dataset.uses = +st.dataset.uses + 1;
  const hadPos = root.style.position; if (getComputedStyle(root).position === "static") root.style.position = "relative";
  canvas.className = "erode-canvas"; canvas.setAttribute("aria-hidden", "true"); root.appendChild(canvas);
  const fills = els.map((e) => e.style.webkitTextFillColor); els.forEach((e) => { e.style.webkitTextFillColor = "transparent"; });

  // ---------- shadery ----------
  const VERT = `#version 300 es
  precision highp float; uniform vec4 uBox; uniform vec2 uRes; uniform float uScale, uDrop; out vec2 vUv; out float vX; uniform vec2 uSpan;
  void main(){ vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1); vec2 p = uBox.xy + vUv * uBox.zw; vX = (p.x - uSpan.x) / uSpan.y;
    p.y += uDrop; p = (p - uRes * .5) * uScale + uRes * .5; gl_Position = vec4(p / uRes * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
  const FRAG = `#version 300 es
  precision highp float; in vec2 vUv; in float vX; out vec4 o; uniform sampler2D uSdf; uniform vec3 uInk; uniform float uIn, uOut, uBand, uReach; uniform vec2 uSlant;
  void main(){ float d = texture(uSdf, vUv).r;                                     // odległość w głąb litery, w wysokościach pisma
    float x = (clamp(vX, 0., 1.) + .35 * uSlant.x) / (1. + .35 * (uSlant.y - 1.));        // w podpisie niższe wiersze ruszają później
    float a = clamp((x + uBand - uIn * (1. + uBand)) / uBand, 0., 1.), b = clamp((uOut * (1. + uBand) - x) / uBand, 0., 1.);
    float e = min(a + b, 1.); if (e >= 1.) discard;
    float aa = max(fwidth(d) * .75, 1e-4), k = smoothstep(-aa, aa, d - e * uReach);
    o = vec4(uInk * k, k); }`;
  let P = null, lines = [], W = 1, H = 1, k = 1;
  const rgb = (c) => { const m = c.match(/[\d.]+/g); return m ? m.slice(0, 3).map((x) => x / 255) : [1, 1, 1]; };
  function initGL() {
    const comp = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } P = { p, u }; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  // Zbiera wiersze napisu tak, jak ułożyła je przeglądarka: położenie słów, krój i kolor z CSS elementów.
  function collectLines(els, box) {
    const pen = document.createElement("canvas").getContext("2d"), lines = [], range = document.createRange();
    els.forEach((el, ei) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let cur = null;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const cs = getComputedStyle(node.parentElement), font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, ls = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing, size = parseFloat(cs.fontSize);
        pen.font = font; if ("letterSpacing" in pen) pen.letterSpacing = ls;
        const re = /\S+/g;
        for (let m = re.exec(node.data); m; m = re.exec(node.data)) {
          range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length); const r = range.getClientRects()[0]; if (!r || !r.width) continue;
          const word = cs.textTransform === "uppercase" ? m[0].toUpperCase() : cs.textTransform === "lowercase" ? m[0].toLowerCase() : m[0];
          const mt = pen.measureText(word), asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent, base = r.top - box.top + (r.height - asc - desc) / 2 + asc, x = r.left - box.left;
          if (!cur || Math.abs(cur.base - base) > size * 0.45) { cur = { el, ei, words: [], base, left: x, right: x, asc: 0, desc: 0, size: 0, color: cs.color }; lines.push(cur); }
          cur.words.push({ word, x, font, ls, color: cs.color }); cur.left = Math.min(cur.left, x); cur.right = Math.max(cur.right, r.right - box.left); cur.asc = Math.max(cur.asc, asc); cur.desc = Math.max(cur.desc, desc); cur.size = Math.max(cur.size, size);
        }
      }
    });
    return lines;
  }
  // Rysuje jeden wiersz na osobnym płótnie w skali k, z marginesem pad (w pikselach strony).
  function paintLine(line, k, pad) {
    const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
    line.x = line.left - pad; line.y = line.base - line.asc - pad; line.w = line.right - line.left + pad * 2; line.h = line.asc + line.desc + pad * 2;
    c.width = Math.ceil(line.w * k); c.height = Math.ceil(line.h * k); g.setTransform(k, 0, 0, k, -line.x * k, -line.y * k); g.textBaseline = "alphabetic";
    for (const q of line.words) { g.font = q.font; if ("letterSpacing" in g) g.letterSpacing = q.ls; g.fillStyle = "#fff"; g.fillText(q.word, q.x, line.base); }
    return c;
  }
  // Pole odległości od krawędzi liter (dodatnie na zewnątrz, ujemne w środku, w pikselach płótna).
  // Dwa przebiegi dokładnej transformaty: najpierw kolumny, potem wiersze. Szare piksele brzegu dają dokładność poniżej piksela.
  function distanceField(alpha, w, h) {
    const BIG = 1e10, n = Math.max(w, h), f = new Float64Array(n), z = new Float64Array(n + 1), v = new Int32Array(n);
    const line = (g, off, step, len) => {
      v[0] = 0; z[0] = -BIG; z[1] = BIG; for (let i = 0; i < len; i++) f[i] = g[off + i * step];
      for (let q = 1, k = 0; q < len; q++) { let s; do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = BIG; }
      for (let q = 0, k = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k], d = q - r; g[off + q * step] = f[r] + d * d; } };
    const run = (inside) => { const g = new Float64Array(w * h);
      for (let i = 0; i < g.length; i++) { const a = inside ? 1 - alpha[i] : alpha[i]; g[i] = a >= 0.999 ? 0 : a <= 0.001 ? BIG : Math.pow(Math.max(0, 0.5 - a), 2); }
      for (let x = 0; x < w; x++) line(g, x, w, h); for (let y = 0; y < h; y++) line(g, y * w, 1, w); return g; };
    const out = run(false), inn = run(true), d = new Float32Array(w * h);
    for (let i = 0; i < d.length; i++) d[i] = alpha[i] > 0.001 && alpha[i] < 0.999 ? 0.5 - alpha[i] : Math.sqrt(out[i]) - Math.sqrt(inn[i]);
    return d;
  }

  function build() { // raz na układ: każdy wiersz do obrazu, z obrazu pole odległości
    if (gl.isContextLost()) return;
    const box = root.getBoundingClientRect(); if (box.width < 2 || box.height < 2) return;
    k = Math.min(devicePixelRatio || 1, 2); W = box.width; H = box.height; canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
    lines.forEach((l) => gl.deleteTexture(l.tex)); lines = collectLines(els, box);
    lines.forEach((l) => { const same = lines.filter((q) => q.ei === l.ei); l.n = same.length; l.i = same.indexOf(l); l.blockLeft = Math.min(...same.map((q) => q.left)); l.blockWide = Math.max(...same.map((q) => q.right)) - l.blockLeft; });
    for (const l of lines) {
      const s = Math.min(4, Math.max(k * (l.size < 40 ? 3 : 2), 1), 3800 / (l.right - l.left)), c = paintLine(l, s, Math.ceil(l.size * 0.08 + 2)), w = c.width, h = c.height; // gęściej niż ekran, żeby cienkie szeryfy nie znikły
      const px = c.getContext("2d").getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3] / 255;
      const d = distanceField(a, w, h), em = l.size * s; let max = 0; for (let i = 0; i < d.length; i++) { d[i] = -d[i] / em; if (d[i] > max) max = d[i]; }
      l.reach = Math.max(0.02, max * 1.03); l.ink = rgb(l.color); l.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, d);
      for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, v);
    }
    wake();
  }

  // ---------- ruch ----------
  const clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  let mode = "wait", t0 = 0, manual = -1, raf = 0, visible = false, near = false, dead = false, seen = false;
  const total = () => { const n = lines.filter((l) => !l.ei).length, notes = lines.some((l) => l.ei); return Math.max(o.line + o.stagger * Math.max(0, n - 1), notes ? o.noteAt + o.note : 0); };
  function draw(t) { // t: sekundy od startu bieżącego ruchu
    if (gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (mode === "wait" || mode === "off") return;
    const u = P.u; gl.useProgram(P.p); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uBand, o.band); gl.uniform1i(u.uSdf, 0);
    for (const l of lines) {
      const title = !l.ei; let on = 1, off = 0;
      if (mode === "in") on = title ? smooth((t - l.i * o.stagger) / o.line) : smooth((t - o.noteAt) / o.note);
      if (mode === "out") off = 1 - Math.pow(1 - clamp((t - (title ? l.i * 0.12 : 0.2)) / o.hideTime), 3);
      if (on <= 0 || off >= 1) continue;
      gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.uniform4f(u.uBox, l.x, l.y, l.w, l.h); gl.uniform3fv(u.uInk, l.ink); gl.uniform1f(u.uIn, on); gl.uniform1f(u.uOut, off); gl.uniform1f(u.uReach, l.reach);
      gl.uniform2f(u.uSpan, title ? l.left : l.blockLeft, Math.max(1, title ? l.right - l.left : l.blockWide)); gl.uniform2f(u.uSlant, title ? 0 : l.i, title ? 1 : l.n);
      gl.uniform1f(u.uScale, title ? 1 - o.depth * (1 - on) : 1); gl.uniform1f(u.uDrop, title ? o.rise * l.size * (1 - on) : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }
  function frame(now) {
    raf = 0; if (dead) return;
    if (manual >= 0) { mode = "in"; draw(manual * total()); return; }
    if (!t0) t0 = now; const t = (now - t0) / 1000 - (mode === "in" ? o.delay : 0); draw(t);
    if (mode === "in" && t >= total()) { mode = "on"; draw(0); if (o.onDone) o.onDone(true); } else if (mode === "out" && t >= o.hideTime + 0.6) { mode = "off"; draw(0); if (o.onDone) o.onDone(false); }
    if ((mode === "in" || mode === "out") && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && !dead && visible) raf = requestAnimationFrame(frame); }
  const start = (m) => { manual = -1; mode = m; t0 = 0; wake(); };

  let timer = 0, first = true; const ro = new ResizeObserver(() => { if (first) { first = false; return; } clearTimeout(timer); timer = setTimeout(() => { if (!dead) build(); }, 100); }); ro.observe(root);
  const onVis = () => wake(), onLost = (e) => e.preventDefault(), onBack = () => { lines = []; initGL(); build(); };
  document.addEventListener("visibilitychange", onVis); canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  const io = new IntersectionObserver((en) => { const e = en[en.length - 1]; visible = e.isIntersecting; near = e.intersectionRatio > 0.3 || e.intersectionRect.height > innerHeight * 0.4; if (!visible) return; if (o.auto && !seen && mode === "wait" && manual < 0) go(); else wake(); }, { threshold: [0, 0.1, 0.2, 0.31, 0.5] }); io.observe(root);
  let ready = false; const go = () => { if (!ready || !near) return; seen = true; start("in"); };
  initGL();
  const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(() => { if (dead) return; build(); ready = true; if (o.auto) go(); });

  return {
    show: () => { seen = true; start("in"); },
    hide: () => { seen = true; start("out"); },
    setProgress(p) { manual = clamp(p); seen = true; wake(); }, // ręczne sterowanie wejściem, np. przewijaniem
    redraw: build,
    destroy() {
      dead = true; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", onVis); canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); root.style.position = hadPos; els.forEach((e, i) => { e.style.webkitTextFillColor = fills[i]; });
      st.dataset.uses = +st.dataset.uses - 1; if (+st.dataset.uses <= 0) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { erodeText };
```

---

## Animacja 03: Pigułki połączone szyjką

**Co znajduje się na animacji:** Przyciski w kształcie pigułek leżą na wspólnym półprzezroczystym tle, które między nimi ma wąskie przewężenie, jak dwie krople, które się zlały. Po najechaniu na przycisk kopiowania przewężenie prostuje się w równy pasek. Kliknięcie zamienia ikonę kopiowania w ptaszka, a słupki dźwięku po wyłączeniu opadają do czterech kropek.

**Jak to jest zrobione:** Tło to jeden kształt wektorowy rysowany z krzywych. Głębokość przewężenia steruje sprężyna, która po najechaniu dąży do zera. Ikony przenikają się rozmyciem i skalą, a słupki dźwięku liczą dwie nałożone fale sinusoidalne.

**Gdzie pasuje:** Menu, Przyciski

**Parametry odczytane z oryginału:** Wysokość 34,6 px, przewężenie szerokie na 32,5 px i głębokie na 8,1 px z każdej strony, sprężyna o czasie odpowiedzi 0,3 s bez odbicia, kolor po najechaniu w 150 ms (z #000 na #1f1f1f). Ikona 300 ms, krzywa cubic-bezier(0.2, 0, 0, 1), rozmycie 4 px, skala 0,25, powrót po 2,5 s. Naciśnięcie: skala 0,98 całości i 0,96 przycisku w 150 ms. Słupki dogaszane ze stałą 0,16 s.

**Gotowy komponent:** `pigulki-z-szyjka.js` (jeden plik, bez zależności).

**Użycie:**

```html
<nav id="pasek" style="font:500 14px sans-serif"><a href="#sad">Sad</a><a href="#staw">Staw</a><button data-neck="sound" aria-label="Dźwięk"></button></nav>
<div id="kod" data-neck-flat style="font:500 14px monospace"><button data-neck="copy">JESIEN-26</button><button data-neck="copy" data-neck-icon aria-label="Kopiuj"></button></div>
<script src="pigulki-z-szyjka.js"></script>
<script>
  neckPills(document.getElementById("pasek"), { onSound: (gra) => console.log(gra) });
  neckPills(document.getElementById("kod"), { copy: "JESIEN-26" });
</script>
```

**Kod pliku `pigulki-z-szyjka.js`:**

```js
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
```

---

## Animacja 04: Pigułka zmieniająca się w inny przycisk

**Co znajduje się na animacji:** Mały przycisk przewijania na dole ekranu po zjechaniu w dół rozszerza się w czarną pigułkę z komendą do skopiowania. Gdy włącza się edycja kartki, ta sama pigułka dzieli się na trzy części z ustawieniami i przyciskiem zakończenia.

**Jak to jest zrobione:** Jeden kształt wektorowy jest przeliczany w każdej klatce z dwóch liczb: stopnia zadokowania i stopnia edycji, obie na sprężynach. Szerokość, miejsca podziału i odstęp są mieszane między stanami, a stara i nowa treść przenikają się rozmyciem.

**Gdzie pasuje:** Przyciski, Menu

**Parametry odczytane z oryginału:** Szerokości 162,6 px, ok. 377 px i ok. 312 px (dwie ostatnie zmierzone), wysokość 34,6 px, sprężyna 0,55 s bez odbicia. Stara treść znika między 10 a 35% ruchu, nowa pojawia się między 25 a 100%, rozmycie do 4 px, ikony skalują się od 0,25 do 1. Odstęp przed ostatnią częścią 8 px. Zmiana motywu z jasnego na ciemny 300 ms.

**Gotowy komponent:** `pigulka-przemiana.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="pigulka" style="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);font:500 14px sans-serif">
  <div data-pill-state="gora"><button>Przewiń w dół</button><button aria-label="W dół">↓</button></div>
  <div data-pill-state="kod"><button>KOD: JESIEN20</button><button aria-label="Kopiuj">⧉</button></div>
  <div data-pill-state="edycja"><button>Większe</button><button>Mniejsze</button><button data-pill-gap>Gotowe</button><button aria-label="Zamknij">✓</button></div>
</div>
<script src="pigulka-przemiana.js"></script>
<script>const pill = morphPill(document.getElementById("pigulka")); // pill.go("edycja"), pill.auto()</script>
```

**Kod pliku `pigulka-przemiana.js`:**

```js
/**
 * Pigułka przemiana
 * Jeden przycisk u dołu ekranu, który po przewinięciu rozrasta się w inną pigułkę, a na żądanie dzieli się na kilka.
 *
 * Użycie:
 *   <div id="pigulka" style="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);font:500 14px sans-serif">
 *     <div data-pill-state="gora"><button>Przewiń w dół</button><button aria-label="W dół">↓</button></div>
 *     <div data-pill-state="kod"><button>KOD: JESIEN20</button><button aria-label="Kopiuj">⧉</button></div>
 *     <div data-pill-state="edycja"><button>Większe</button><button>Mniejsze</button><button data-pill-gap>Gotowe</button><button aria-label="Zamknij">✓</button></div>
 *   </div>
 *   <script src="pigulka-przemiana.js"></script>
 *   <script>const pill = morphPill(document.getElementById("pigulka")); // pill.go("edycja"), pill.auto()</script>
 *
 * Każdy stan to jeden element z atrybutem data-pill-state (od 2 do 6 stanów). Jego dzieci to kolejne części pigułki,
 * a OSTATNIE dziecko zawsze jest kółkiem z ikoną, więc stan ma co najmniej dwoje dzieci. Dzieci zostają Twoimi
 * prawdziwymi przyciskami: komponent ich nie klonuje, tylko układa i przenika.
 * Atrybut data-pill-gap na dziecku robi przed nim prawdziwą przerwę: tło pęka tam na dwa kształty.
 * Atrybut data-pill-look="glass" na stanie włącza jasne szkło: tylko na kolorowe tło, na białym znika. Bez niego pigułka jest ciemna.
 *
 * Pierwszy i drugi stan przełączają się same: pierwszy na górze strony, drugi po przewinięciu o `dockAt` pikseli.
 * Do pozostałych przechodzisz metodą go("nazwa"), a auto() oddaje sterowanie przewijaniu. Przewijania komponent nie rusza.
 * Wszystkie wymiary rosną z rozmiarem czcionki elementu (przy 14 px pigułka ma 34,6 px wysokości).
 * Na wąskim ekranie stan szerszy niż okno zwęża najdłuższą część i ucina jej tekst wielokropkiem.
 * Przy „ogranicz ruch” stany zmieniają się od razu, bez animacji. Zależności: brak.
 */
function morphPill(el, options) {
  const o = Object.assign(
    {
      response: 0.55, // czas odpowiedzi sprężyny w sekundach, bez odbicia
      dockAt: 117, // po ilu pikselach przewinięcia pierwszy stan zmienia się w drugi
      scroller: window, // okno albo element z własnym przewijaniem
      hideNear: null, // element (np. stopka), przy którym pigułka gaśnie
      margin: 12, // najmniejszy odstęp od boków okna w px
      gap: 6.6, // odstęp między częściami, na którym siedzi szyjka (jednostki przy wysokości 34,6)
      split: 14.2, // odstęp przed częścią z data-pill-gap (z tego 8 to prawdziwa dziura)
      blur: 4, // największe rozmycie znikającej treści (te same jednostki)
      onChange: null, // funkcja(nazwa stanu) po rozpoczęciu przejścia
    },
    options || {}
  );
  const states = Array.from(el.querySelectorAll("[data-pill-state]")).map((node) => ({
    node, name: node.dataset.pillState, glass: node.dataset.pillLook === "glass", items: Array.from(node.children),
  }));
  if (states.length < 2 || states.some((s) => s.items.length < 2)) {
    console.warn("morphPill: potrzeba co najmniej dwóch elementów z data-pill-state, a w każdym co najmniej dwojga dzieci (ostatnie to kółko z ikoną).");
    return { go() {}, auto() {}, destroy() {} };
  }

  // ---------- style: przegrywają ze stylami strony ----------
  const STYLE = "mpill-style";
  let st = document.getElementById(STYLE);
  if (!st) {
    st = document.createElement("style");
    st.id = STYLE;
    st.dataset.uses = 0;
    st.textContent = `:where(.mpill){--mpill-u:calc(1em/14);--mpill-back:rgba(0,0,0,.2);height:calc(34.6133*var(--mpill-u));pointer-events:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
:where(.mpill-glass){--mpill-back:rgba(255,255,255,.2)}
:where(.mpill-piece){position:absolute;left:0;top:0;border-radius:9999px;background:#000;box-shadow:inset 0 0 0 0 rgba(255,255,255,0),inset 0 0 0 0 rgba(255,255,255,0),inset 0 calc(-2*var(--mpill-u)) calc(2*var(--mpill-u)) 0 rgba(0,0,0,.25);transition:background-color .3s,box-shadow .3s}
:where(.mpill-piece[data-hover]){background:#1f1f1f;transition-duration:.15s}
:where(.mpill-glass>.mpill-piece){background:rgba(255,255,255,.2);-webkit-backdrop-filter:blur(calc(2*var(--mpill-u)));backdrop-filter:blur(calc(2*var(--mpill-u)));box-shadow:inset 0 0 calc(12*var(--mpill-u)) 0 rgba(255,255,255,.12),inset 0 0 calc(6*var(--mpill-u)) calc(2*var(--mpill-u)) rgba(255,255,255,.55),inset 0 0 calc(2*var(--mpill-u)) 0 rgba(255,255,255,.67)}
:where(.mpill-glass>.mpill-piece[data-hover]){background:rgba(255,255,255,.35)}
:where(.mpill-glass>.mpill-cap){background:rgba(255,255,255,.8);box-shadow:inset 0 0 calc(2*var(--mpill-u)) calc(2*var(--mpill-u)) #fff,inset 0 0 0 0 rgba(255,255,255,0),inset 0 calc(-1*var(--mpill-u)) calc(2*var(--mpill-u)) 0 rgba(39,255,255,.32)}
:where(.mpill-glass>.mpill-cap[data-hover]){background:rgba(255,255,255,.95)}
:where(.mpill-item){-webkit-appearance:none;appearance:none;box-sizing:border-box;margin:0;border:0;background:none;color:#fff;font:inherit;line-height:1;white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:.5em;padding:0 calc(16.5*var(--mpill-u));text-decoration:none;border-radius:9999px;outline-offset:2px}
:where(.mpill-item:focus-visible){outline:2px solid currentColor}
:where(.mpill-item.mpill-round){padding:0}
:where([data-pill-look=glass]>.mpill-item){text-shadow:0 1px 1px rgba(0,0,0,.15)}
:where([data-pill-look=glass]>.mpill-round){color:#1a1a1a;text-shadow:none}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  const saved = [el, ...states.flatMap((s) => [s.node, ...s.items])].map((n) => [n, n.getAttribute("style")]);
  const count = Math.max(...states.map((s) => s.items.length)) - 1; // tyle podłużnych części rysujemy zawsze
  el.classList.add("mpill");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";

  // ---------- tło i ruchome części pod treścią ----------
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path");
  svg.setAttribute("class", "mpill-back"); svg.setAttribute("aria-hidden", "true"); svg.appendChild(path);
  svg.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible"; path.style.cssText = "fill:var(--mpill-back);stroke:none;transition:fill .3s"; // inline, żeby reguły strony dla ikon svg nie ruszyły tła
  const pieces = Array.from({ length: count + 1 }, (_, i) => { const p = document.createElement("i"); p.className = "mpill-piece" + (i === count ? " mpill-cap" : ""); p.setAttribute("aria-hidden", "true"); return p; });
  el.prepend(svg, ...pieces);
  states.forEach((s) => {
    Object.assign(s.node.style, { position: "absolute", left: "0", top: "0", width: "100%", height: "100%", display: "block" });
    s.items.forEach((it, i) => {
      it.classList.add("mpill-item"); if (i === s.items.length - 1) it.classList.add("mpill-round");
      Object.assign(it.style, { position: "absolute", left: "0", top: "0" });
    });
  });

  // ---------- pomiar: docelowy układ każdego stanu, rozpisany na tę samą liczbę części ----------
  let U = 1, H = 0, h = 0, layouts = [], full = 0;
  function measure() {
    U = parseFloat(getComputedStyle(el).fontSize) / 14; H = 34.6133 * U; h = 28 * U;
    const room = document.documentElement.clientWidth - o.margin * 2;
    full = 0;
    layouts = states.map((s) => {
      const n = s.items.length;
      const w = s.items.map((it, i) => { it.style.height = h + "px"; it.style.maxWidth = ""; it.style.width = i === n - 1 ? h + "px" : "max-content"; return i === n - 1 ? h : it.offsetWidth; });
      const gaps = s.items.map((it, i) => (i ? (it.hasAttribute("data-pill-gap") ? o.split : o.gap) * U : 0));
      let total = 6 * U + w.reduce((a, b) => a + b, 0) + gaps.reduce((a, b) => a + b, 0);
      if (total > room) { // za szeroko: zwęź najdłuższą część
        const i = w.indexOf(Math.max(...w)); const cut = Math.min(total - room, w[i] - h); w[i] -= cut; total -= cut;
        Object.assign(s.items[i].style, { width: w[i] + "px", overflow: "hidden", textOverflow: "ellipsis", display: "block" });
      }
      full = Math.max(full, total);
      let x = -total / 2 + 3 * U; // wszystko liczone od środka
      const own = w.map((v, i) => { x += gaps[i]; const r = [x, x + v]; x += v; return r; });
      return { total, own, gaps, n };
    });
    const max = Math.max(...layouts.map((l) => l.n - 1));
    // stan z mniejszą liczbą części: pierwsza część dzieli się na kilka zlanych (odstęp = minus wysokość)
    layouts.forEach((l) => {
      const extra = max - (l.n - 1), rich = layouts.find((q) => q.n - 1 === max);
      l.from = l.own.map((_, i) => (i ? i + extra : 0)); l.to = l.own.map((_, i) => i + extra); // które części należą do której treści
      l.pieces = []; l.links = [];
      const [a, b] = l.own[0], span = rich.own[extra][1] - rich.own[0][0];
      for (let i = 0; i <= extra; i++) {
        const cut = (k) => a + ((k < 0 ? 0 : k >= extra ? span : (rich.own[k][1] + rich.own[k + 1][0]) / 2 - rich.own[0][0]) / span) * (b - a);
        l.pieces.push([i ? cut(i - 1) - h / 2 : a, i < extra ? cut(i) + h / 2 : b]);
        if (i) l.links.push({ depth: 0, hole: 0, gap: -H, join: 1 });
      }
      for (let i = 1; i < l.n; i++) { l.pieces.push(l.own[i]); const hole = l.gaps[i] > o.gap * U + 0.01; l.links.push({ depth: hole ? 0 : 1, hole: hole ? 1 : 0, gap: hole ? l.gaps[i] - 6 * U : -H, join: 0 }); }
    });
    el.style.width = full + "px";
  }

  // ---------- obrys tła: prostokąt o pełnych rogach z przewężeniem na każdej granicy ----------
  const f = (v) => v.toFixed(2);
  function outline(x0, x1, necks) {
    const r = H / 2, s = U, top = [], bottom = [];
    const pts = [[5.5191, 0, 10.4344, 2.5835, 13.6033, 6.6071], [14.7599, 8.0757, 17.787, 8.0757, 18.9436, 6.6071], [22.1127, 2.5835, 27.0286, 0, 32.5475, 0]];
    necks.forEach(({ x, d }) => {
      if (d < 0.01) return;
      const l = x - 16.27375 * s;
      top.push(`L${f(l)} 0` + pts.map((p) => "C" + p.map((v, i) => f(i % 2 ? v * s * d : l + v * s)).join(" ")).join(""));
      bottom.unshift(`L${f(l + 32.5475 * s)} ${f(H)}` + pts.map((p) => "C" + p.map((v, i) => f(i % 2 ? H - v * s * d : l + (32.5475 - v) * s)).join(" ")).join(""));
    });
    return `M${f(x0 + r)} 0${top.join("")}L${f(x1 - r)} 0A${f(r)} ${f(r)} 0 0 1 ${f(x1 - r)} ${f(H)}${bottom.join("")}L${f(x0 + r)} ${f(H)}A${f(r)} ${f(r)} 0 0 1 ${f(x0 + r)} 0Z`;
  }

  // ---------- sprężyny: c[i] mówi, jak bardzo minęliśmy granicę między stanem i oraz i+1 ----------
  const spring = states.slice(1).map(() => ({ x: 0, v: 0, to: 0 }));
  const clamp = (v) => Math.max(0, Math.min(1, v));
  let current = -1, manual = -1, glass = null, spots = [];

  function render() {
    const c = [1, ...spring.map((s) => s.x), 0];
    const weight = states.map((_, i) => c[i] - c[i + 1]);
    const mix = (pick) => layouts.reduce((sum, l, i) => sum + weight[i] * pick(l), 0);
    const P = pieces.map((_, i) => [mix((l) => l.pieces[i][0]), mix((l) => l.pieces[i][1])]);
    const mid = full / 2, pad = 3 * U, y = (H - h) / 2;
    let head = 0; // części zlane w całości rysuje jedna (inaczej szkło miałoby widoczne zakładki)
    pieces.forEach((p, i) => {
      const joined = i > 0 && mix((l) => l.links[i - 1].join) > 0.998;
      p.style.visibility = joined ? "hidden" : "";
      if (joined) { pieces[head].style.width = f(P[i][1] - P[head][0]) + "px"; return; }
      head = i;
      p.style.transform = `translate(${f(mid + P[i][0])}px,${f(y)}px)`; p.style.width = f(P[i][1] - P[i][0]) + "px"; p.style.height = f(h) + "px";
    });
    // tło: kształt pęka tam, gdzie rośnie prawdziwa przerwa
    let d = "", start = mid + P[0][0] - pad, necks = [];
    for (let i = 1; i <= count; i++) {
      const link = { depth: mix((l) => l.links[i - 1].depth), hole: mix((l) => l.links[i - 1].hole), gap: mix((l) => l.links[i - 1].gap) };
      const x = mid + (P[i - 1][1] + P[i][0]) / 2;
      if (link.hole > 0.002) { d += outline(start, x - link.gap / 2, necks); start = x + link.gap / 2; necks = []; } else necks.push({ x, d: clamp(link.depth) });
    }
    path.setAttribute("d", d + outline(start, mid + P[count][1] + pad, necks));

    states.forEach((s, i) => {
      const inn = i ? 1 - Math.pow(1 - clamp((c[i] - 0.25) / 0.75), 3) : 1, out = i < states.length - 1 ? 1 - clamp((c[i + 1] - 0.1) / 0.25) : 1;
      const vis = inn * out, l = layouts[i];
      s.node.style.visibility = vis < 0.005 ? "hidden" : "";
      if (vis < 0.005) return;
      s.items.forEach((it, k) => {
        const last = k === l.n - 1, a = P[l.from[k]][0], b = P[l.to[k]][1], w = l.own[k][1] - l.own[k][0], cx = (a + b) / 2;
        const inset = Math.max(0, (w - (b - a)) / 2);
        it.style.transform = `translate(${f(mid + cx - w / 2)}px,${f(y)}px)` + (last && vis < 0.995 ? ` scale(${f(0.25 + 0.75 * vis)})` : "");
        it.style.opacity = vis.toFixed(3);
        it.style.filter = vis > 0.995 ? "" : `blur(${f((1 - vis) * o.blur * U)}px)`;
        it.style.clipPath = inset > 0.3 ? `inset(0 ${f(inset)}px round ${f(h / 2)}px)` : "";
      });
    });
  }

  // ---------- pętla działa tylko w czasie ruchu ----------
  let raf = 0, last = 0;
  function frame(now) {
    raf = 0;
    let dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60), moving = false;
    last = now;
    const w = (2 * Math.PI) / o.response;
    for (; dt > 0; dt -= 1 / 240) { const q = Math.min(dt, 1 / 240); spring.forEach((s) => { s.v += (w * w * (s.to - s.x) - 2 * w * s.v) * q; s.x += s.v * q; }); }
    spring.forEach((s) => { if (Math.abs(s.to - s.x) < 0.0004 && Math.abs(s.v) < 0.004) { s.x = s.to; s.v = 0; } else moving = true; });
    render();
    if (moving) raf = requestAnimationFrame(frame); else last = 0;
  }
  function target(i, instant) {
    if (i === current) return;
    current = i;
    spring.forEach((s, k) => { s.to = k < i ? 1 : 0; });
    states.forEach((s, k) => { s.node.inert = k !== i; s.node.style.pointerEvents = k === i ? "auto" : "none"; });
    if (glass !== states[i].glass) { glass = states[i].glass; el.classList.toggle("mpill-glass", glass); }
    spots.forEach((p) => p.removeAttribute("data-hover")); spots = [];
    if (instant || (reduce && reduce.matches)) { spring.forEach((s) => { s.x = s.to; s.v = 0; }); render(); } else if (!raf) raf = requestAnimationFrame(frame);
    if (o.onChange && !instant) o.onChange(states[i].name);
  }

  // ---------- przewijanie ----------
  const position = () => (o.scroller === window ? window.scrollY : o.scroller.scrollTop);
  function onScroll(instant) {
    if (manual < 0) target(position() > o.dockAt ? 1 : 0, instant === true);
    if (o.hideNear) { const v = 1 - clamp((window.innerHeight - 72 - o.hideNear.getBoundingClientRect().top) / 64); el.style.opacity = v; el.style.visibility = v ? "" : "hidden"; }
  }

  // ---------- najazd i naciśnięcie ----------
  const itemAt = (e) => { const it = e.target.closest && e.target.closest(".mpill-item"); if (!it) return null; const k = states[current].items.indexOf(it); return k < 0 ? null : { it, k }; };
  const own = (k) => { const l = layouts[current]; return pieces.slice(l.from[k], l.to[k] + 1); };
  const onOver = (e) => { const t = itemAt(e); spots.forEach((p) => p.removeAttribute("data-hover")); spots = t && e.pointerType !== "touch" ? own(t.k) : []; spots.forEach((p) => p.setAttribute("data-hover", "")); };
  const onLeave = () => { spots.forEach((p) => p.removeAttribute("data-hover")); spots = []; };
  const PRESS = { duration: 150, easing: "cubic-bezier(.23,1,.32,1)", fill: "forwards", composite: "add" };
  let pressed = [];
  const release = () => { pressed.forEach((a) => a.reverse()); pressed.forEach((a) => { a.onfinish = () => a.cancel(); }); pressed = []; };
  const onDown = (e) => {
    const t = itemAt(e); if (!t || (reduce && reduce.matches)) return;
    release();
    pressed = [...own(t.k), svg].map((p, i, all) => p.animate([{ transform: "scale(1)" }, { transform: `scale(${i === all.length - 1 ? 0.985 : 0.96})` }], PRESS));
  };
  el.addEventListener("pointerover", onOver); el.addEventListener("pointerleave", onLeave); el.addEventListener("pointerdown", onDown);
  window.addEventListener("pointerup", release); window.addEventListener("pointercancel", release);

  const relayout = () => { measure(); render(); };
  o.scroller.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", relayout);
  if (document.fonts) { document.fonts.ready.then(() => { if (current >= 0) relayout(); }); if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", relayout); }
  measure();
  onScroll(true);

  return {
    /** przejdź do stanu o podanej nazwie i zostań w nim */
    go(name) { const i = states.findIndex((s) => s.name === name); if (i < 0) { console.warn(`morphPill: nie ma stanu „${name}”.`); return; } manual = i; target(i); },
    /** oddaj sterowanie przewijaniu */
    auto() { manual = -1; onScroll(); },
    /** wywołaj po zmianie tekstu w pigułce */
    refresh: relayout,
    get state() { return states[current].name; },
    destroy() {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerover", onOver); el.removeEventListener("pointerleave", onLeave); el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", release); window.removeEventListener("pointercancel", release); window.removeEventListener("resize", relayout);
      o.scroller.removeEventListener("scroll", onScroll);
      if (document.fonts && document.fonts.removeEventListener) document.fonts.removeEventListener("loadingdone", relayout);
      svg.remove(); pieces.forEach((p) => p.remove());
      states.forEach((s) => { s.node.inert = false; s.items.forEach((it) => it.classList.remove("mpill-item", "mpill-round")); });
      el.classList.remove("mpill", "mpill-glass");
      saved.forEach(([n, css]) => (css === null ? n.removeAttribute("style") : n.setAttribute("style", css)));
      st.dataset.uses = +st.dataset.uses - 1; if (st.dataset.uses < 1) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { morphPill };
```

---

## Animacja 05: Kropki rozdziałów z wypełnianą kapsułką

**Co znajduje się na animacji:** Przy lewej krawędzi stoi pionowy rząd pięciu kropek. Kropka bieżącego rozdziału jest wydłużona w kapsułkę, która wypełnia się w miarę przewijania. Przy zmianie rozdziału kapsułka przeskakuje na następną kropkę płynnym rozciągnięciem.

**Jak to jest zrobione:** Każdy znacznik ma od razu wysokość kapsułki, ale jest przycięty do kropki. Zmiana rozdziału animuje tylko przycięcie, a wypełnienie w środku przesuwa się zgodnie z postępem przewijania sekcji.

**Gdzie pasuje:** Menu, Przewijanie

**Parametry odczytane z oryginału:** Kropka 9,4 px, kapsułka 48,3 px, odstęp 5,8 px, pasek 24 px szeroki, 16 px od krawędzi. Zmiana 400 ms, krzywa cubic-bezier(0.77, 0, 0.175, 1). Tor ma krycie 0,5 (0,75 po najechaniu), wypełnienie 0,5. Kliknięcie przewija od razu, a kamera dogania ze współczynnikiem 8 na sekundę.

**Gotowy komponent:** `pasek-rozdzialow.js` (jeden plik, bez zależności).

**Użycie:**

```html
<nav id="rozdzialy" style="position:fixed;left:16px;top:50%;transform:translateY(-50%);color:#fff;font-size:16px"><a href="#start">Start</a><a href="#oferta">Oferta</a><a href="#kontakt">Kontakt</a></nav>
<section id="start" style="height:140vh;background:#2f6f4f"></section>
<section id="oferta" style="height:140vh;background:#a8380a"></section>
<section id="kontakt" style="height:140vh;background:#1d2b4a"></section>
<script src="pasek-rozdzialow.js"></script>
<script>chapterRail(document.getElementById("rozdzialy"));</script>
```

**Kod pliku `pasek-rozdzialow.js`:**

```js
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
```

---

## Animacja 06: Napis zdmuchiwany w pył

**Co znajduje się na animacji:** Przy przewijaniu tytuł odjeżdża w lewo, a jego litery rozsypują się od lewej strony. Brzeg rozpadu jest poszarpany i jaśnieje, a z liter odrywają się drobinki, które wirują i odlatują. Gdy kursor przejedzie po napisie, z liter lecą pojedyncze jasne pyłki.

**Jak to jest zrobione:** Jedna liczba zależna od przewijania przesuwa przez tekst front rozpadu zmieszany z szumem. Litery za frontem są wycinane, a w tych samych miejscach startują cząstki, które wcześniej rozłożono na powierzchni liter.

**Gdzie pasuje:** Hero, Napisy

**Parametry odczytane z oryginału:** Rozpad między 0,005 a 0,26 pierwszej sekcji, czyli od 12 do 608 px. Front to 70% położenia i 30% szumu, poświata brzegu #efc7a2 i #fbf3e6. Do 3600 drobin na wiersz, 1,3 obrotu spirali, lot o 5 jednostek w prawo i 1,5 w górę. Pyłki pod kursorem: do 400, życie 2 s.

**Gotowy komponent:** `napis-zdmuchiwany.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="tor" style="height:300vh">
  <section id="scena" style="position:sticky;top:0;height:100vh;overflow:hidden;background:#1a86f0;color:#fff">
    <h1 data-blow style="margin:30vh 0 0 45vw;font:600 7vw/1 Georgia,serif">Twój napis,<br>dwa wiersze</h1>
    <p data-blow style="margin:2vw 0 0 50vw;font:1.4vw/1.3 Georgia,serif">Krótki podpis pod tytułem.</p>
  </section>
</div>
<script src="napis-zdmuchiwany.js"></script>
<script>blownText(document.getElementById("scena"), { track: document.getElementById("tor") });</script>
```

**Kod pliku `napis-zdmuchiwany.js`:**

```js
/**
 * Napis zdmuchiwany
 * Przy przewijaniu napis odjeżdża w lewo i od lewej strony rozsypuje się w pył, który wiruje i odlatuje z wiatrem.
 * Gdy napis jest cały, kursor strąca z liter pojedyncze jasne pyłki.
 *
 * Użycie:
 *   <div id="tor" style="height:300vh">
 *     <section id="scena" style="position:sticky;top:0;height:100vh;overflow:hidden;background:#1a86f0;color:#fff">
 *       <h1 data-blow style="margin:30vh 0 0 45vw;font:600 7vw/1 Georgia,serif">Twój napis,<br>dwa wiersze</h1>
 *       <p data-blow style="margin:2vw 0 0 50vw;font:1.4vw/1.3 Georgia,serif">Krótki podpis pod tytułem.</p>
 *     </section>
 *   </div>
 *   <script src="napis-zdmuchiwany.js"></script>
 *   <script>blownText(document.getElementById("scena"), { track: document.getElementById("tor") });</script>
 *
 * Napis zostaje w HTML: układ, krój, rozmiar i kolor bierze się z Twojego CSS, a komponent rysuje go w tym samym miejscu na
 * przezroczystym płótnie nad treścią sekcji. Oznacz atrybutem data-blow każdy element, który ma się rozsypać (razem do ok. 12 wierszy).
 * Kroje sieciowe są obsługiwane, po zmianie treści wywołaj redraw(). Płótno nie łapie kliknięć.
 * Postęp liczy się z przewinięcia elementu `track` (wysoka sekcja z przypiętym środkiem). Bez `track` sterujesz przez setProgress(0..1).
 * Przewinięcie w górę składa napis z powrotem. Elementów tła komponent nie przesuwa: do paralaksy użyj opcji `onProgress`.
 * Na wąskim ekranie drobin jest mniej, bo ich liczba zależy od powierzchni liter. Bez WebGL2 i przy „ogranicz ruch” zostaje zwykły napis.
 *
 * Mechanizm: jedna liczba przesuwa przez tekst front rozpadu, zmieszany z szumem (70% położenia, 30% szumu). Litery za frontem
 * są wycinane, a w tych samych miejscach startują drobiny, rozłożone wcześniej na powierzchni liter.
 *
 * Zależności: brak. Jeden plik, jeden kontekst WebGL.
 */
function blownText(root, options) {
  const o = Object.assign(
    {
      track: null, // wysoki element, z którego przewinięcia liczymy postęp
      hold: 0.2, // postój na końcu, w wysokościach okna
      travel: 0.95, // o ile szerokości sekcji napis odjeżdża w lewo (najszybciej na początku)
      grow: 0.12, // o ile napis się przy tym przybliża
      edge: ["#fbf3e6", "#efc7a2"], // kolor samego brzegu rozpadu i cieplejszej poświaty za nim
      density: 3200, // drobiny na kwadrat o boku wysokości pisma
      maxPerLine: 5200, // najwięcej drobin na wiersz
      wind: [5, 1.5], // lot drobin w prawo i w górę, w wysokościach pisma
      dust: true, // pyłki pod kursorem
      follow: 8, // jak szybko scena dogania przewijanie (na sekundę)
      onProgress: null, // funkcja (postep) przy każdej zmianie, 0..1
    },
    options || {}
  );
  const els = root ? [...root.querySelectorAll("[data-blow]")] : [];
  if (!els.length) { console.warn("napis-zdmuchiwany: w scenie nie ma elementu z atrybutem data-blow."); return null; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = !reduce && canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return { setProgress(p) { if (o.onProgress) o.onProgress(p); }, redraw() {}, destroy() {} };

  let st = document.getElementById("blow-style");
  if (!st) { st = document.createElement("style"); st.id = "blow-style"; st.dataset.uses = "0";
    st.textContent = ":where(.blow-canvas){position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1}"; document.head.insertBefore(st, document.head.firstChild); }
  st.dataset.uses = +st.dataset.uses + 1;
  const hadPos = root.style.position; if (getComputedStyle(root).position === "static") root.style.position = "relative";
  canvas.className = "blow-canvas"; canvas.setAttribute("aria-hidden", "true"); root.appendChild(canvas);
  const fills = els.map((e) => e.style.webkitTextFillColor); els.forEach((e) => { e.style.webkitTextFillColor = "transparent"; });

  // ---------- shadery ----------
  const NOISE = `
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y) * 2. - 1.; }
    float fbm(vec2 p, int n){ float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
  float field(vec2 q, float x, float seed){ return .7 * x + .3 * clamp(.5 + fbm(q * 5. + seed * 17., 3) * 1.15, 0., 1.); }  // pole rozpadu: x 0..1 w wierszu, q w wysokościach pisma
  `;
  const COMMON = `uniform vec2 uRes; uniform float uK, uShift, uGrow;
  vec4 place(vec2 p){ p = (p - vec2(uRes.x * .5, uRes.y * .42)) * uGrow + vec2(uRes.x * .5, uRes.y * .42); p.x -= uShift; return vec4(p / uRes * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
  const TV = `#version 300 es
  precision highp float; uniform vec4 uBox; ${COMMON} out vec2 vUv, vP;
  void main(){ vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1); vP = uBox.xy + vUv * uBox.zw; gl_Position = place(vP); }`;
  const TF = `#version 300 es
  precision highp float; in vec2 vUv, vP; out vec4 o; uniform sampler2D uTex; uniform vec4 uLine; uniform float uFront; uniform vec3 uInk, uE0, uE1;${NOISE}
  void main(){ float a = texture(uTex, vUv).a; if (a < .004) discard;
    vec2 q = vec2(vP.x - uLine.x, vP.y - uLine.y) / uLine.w; float x = clamp((vP.x - uLine.x) / uLine.z, 0., 1.);
    float d = field(q, x, uLine.y) - uFront; a *= uFront <= 0. ? 1. : smoothstep(-.004, .004, d);
    vec3 c = mix(mix(uE1, uInk, .2), uInk, smoothstep(.03, .18, d)); c = mix(uE0, c, smoothstep(.02, .035, d)); if (uFront <= 0.) c = uInk;
    o = vec4(c * a, a); }`;
  const PV = `#version 300 es
  precision highp float; in vec4 aHome, aRnd; ${COMMON} uniform vec4 uLine; uniform float uFront; uniform vec2 uWind; out float vA; out float vT;${NOISE}
  void main(){ vec2 q = vec2(aHome.x - uLine.x, aHome.y - uLine.y) / uLine.w; float x = clamp((aHome.x - uLine.x) / uLine.z, 0., 1.);
    float D = field(q, x, uLine.y), a = clamp((uFront - D) / (.55 * mix(.7, 1.3, aRnd.x)), 0., 1.);
    float k = 6.2832 * (1.3 * a + aRnd.y), r = .55 * a * mix(.3, 1.2, aRnd.z);
    vec2 m = vec2(uWind.x * pow(a, 1.4) * mix(.6, 1.4, aRnd.w) + (cos(k) - cos(6.2832 * aRnd.y)) * r, -(uWind.y * a * mix(.25, 1.2, aRnd.z) + (sin(k) - sin(6.2832 * aRnd.y)) * r));
    gl_Position = place(aHome.xy + m * uLine.w);
    float big = step(.5, fract(aRnd.w * 7.3)); float s = mix(.012, .040, aRnd.z * aRnd.x) * mix(1., mix(1., 2.4, a), big);
    vA = (a <= 0. || a >= 1.) ? 0. : smoothstep(0., .02, a) * smoothstep(1., .7, a) * mix(1., .55, big * a); vT = aRnd.y;
    gl_PointSize = vA > 0. ? max(1.5, s * uLine.w * uK * uGrow) : 0.; if (vA <= 0.) gl_Position = vec4(9., 9., 9., 1.); }`;
  const PF = `#version 300 es
  precision highp float; in float vA; in float vT; out vec4 o; uniform vec3 uE0, uE1;
  void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., .45, d) * vA; o = vec4(mix(uE0, uE1, step(.45, vT) * .75) * a, a); }`;
  const DV = `#version 300 es
  precision highp float; in vec4 aHome; in vec4 aRnd; ${COMMON} out float vA; out float vT;
  void main(){ gl_Position = place(aHome.xy); vA = aHome.w; vT = aRnd.x; gl_PointSize = max(1.5, aHome.z * uK); }`;

  let P, ink = {}, lines = [], homes = [], W = 1, H = 1, k = 1, dustBuf = null, box = null;
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const rgb = (c) => { const m = c.match(/[\d.]+/g); return m ? m.slice(0, 3).map((x) => x / 255) : [1, 1, 1]; };
  function initGL() {
    const comp = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, v)); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, "aHome"); gl.bindAttribLocation(p, 1, "aRnd"); gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
    P = { text: prog(TV, TF), dust: prog(PV, PF), mote: prog(DV, PF) }; dustBuf = gl.createBuffer();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  // Zbiera wiersze napisu tak, jak ułożyła je przeglądarka: położenie słów, krój i kolor z CSS elementów.
  function collectLines(els, box) {
    const pen = document.createElement("canvas").getContext("2d"), lines = [], range = document.createRange();
    els.forEach((el, ei) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let cur = null;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const cs = getComputedStyle(node.parentElement), font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, ls = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing, size = parseFloat(cs.fontSize);
        pen.font = font; if ("letterSpacing" in pen) pen.letterSpacing = ls;
        const re = /\S+/g;
        for (let m = re.exec(node.data); m; m = re.exec(node.data)) {
          range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length); const r = range.getClientRects()[0]; if (!r || !r.width) continue;
          const word = cs.textTransform === "uppercase" ? m[0].toUpperCase() : cs.textTransform === "lowercase" ? m[0].toLowerCase() : m[0];
          const mt = pen.measureText(word), asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent, base = r.top - box.top + (r.height - asc - desc) / 2 + asc, x = r.left - box.left;
          if (!cur || Math.abs(cur.base - base) > size * 0.45) { cur = { el, ei, words: [], base, left: x, right: x, asc: 0, desc: 0, size: 0, color: cs.color }; lines.push(cur); }
          cur.words.push({ word, x, font, ls, color: cs.color }); cur.left = Math.min(cur.left, x); cur.right = Math.max(cur.right, r.right - box.left); cur.asc = Math.max(cur.asc, asc); cur.desc = Math.max(cur.desc, desc); cur.size = Math.max(cur.size, size);
        }
      }
    });
    return lines;
  }
  // Rysuje jeden wiersz na osobnym płótnie w skali k, z marginesem pad (w pikselach strony).
  function paintLine(line, k, pad) {
    const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
    line.x = line.left - pad; line.y = line.base - line.asc - pad; line.w = line.right - line.left + pad * 2; line.h = line.asc + line.desc + pad * 2;
    c.width = Math.ceil(line.w * k); c.height = Math.ceil(line.h * k); g.setTransform(k, 0, 0, k, -line.x * k, -line.y * k); g.textBaseline = "alphabetic";
    for (const q of line.words) { g.font = q.font; if ("letterSpacing" in g) g.letterSpacing = q.ls; g.fillStyle = "#fff"; g.fillText(q.word, q.x, line.base); }
    return c;
  }

  function build() { // wiersze do obrazów i drobiny rozsypane po powierzchni liter
    if (gl.isContextLost()) return;
    box = root.getBoundingClientRect(); if (box.width < 2 || box.height < 2) return;
    k = Math.min(devicePixelRatio || 1, 2); W = box.width; H = box.height; canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
    lines.forEach((l) => { gl.deleteTexture(l.tex); gl.deleteBuffer(l.buf); });
    lines = collectLines(els, box); homes = [];
    for (const l of lines) {
      const c = paintLine(l, k, Math.ceil(l.size * 0.12)), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; l.ink = rgb(l.color);
      l.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      const solid = []; for (let i = 3; i < d.length; i += 4) if (d[i] > 140) solid.push((i - 3) >> 2);
      const area = solid.length / (l.size * k * l.size * k), n = Math.min(o.maxPerLine, Math.round(area * o.density)), v = new Float32Array(n * 8);
      for (let i = 0; i < n; i++) { const s = solid[(Math.random() * solid.length) | 0], x = l.x + ((s % c.width) + Math.random()) / k, y = l.y + (Math.floor(s / c.width) + Math.random()) / k;
        v.set([x, y, 0, 0, Math.random(), Math.random(), Math.random(), Math.random()], i * 8); if (i % 4 === 0) homes.push([x, y, l.size]); }
      l.count = n; l.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, l.buf); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    }
    wake();
  }

  // ---------- pyłki pod kursorem ----------
  const motes = []; let mouse = null, prev = null, debt = 0; const data = new Float32Array(400 * 8);
  function shed(dt) {
    for (let i = motes.length - 1; i >= 0; i--) { const m = motes[i]; m.t += dt; if (m.t > m.life) motes.splice(i, 1); }
    if (!o.dust || !mouse || cur > 0.02 || !homes.length) { prev = mouse; return; }
    const near = []; const size = lines[0].size;
    for (let i = 0; i < 260; i++) { const h = homes[(Math.random() * homes.length) | 0], d = Math.hypot(h[0] - mouse[0], h[1] - mouse[1]); if (d < size * 0.5) near.push(h); }
    const way = prev ? Math.hypot(mouse[0] - prev[0], mouse[1] - prev[1]) / size : 0; prev = mouse;
    if (!near.length) { debt = 0; return; }
    debt += dt * 2.5 + way * 11;
    while (debt >= 1 && motes.length < 400) { debt--; const h = near[(Math.random() * near.length) | 0], r = Math.random; motes.push({ x: h[0], y: h[1], s: size, t: 0, life: 2 * (0.7 + 0.6 * r()), a: r(), b: r(), c: r() }); }
  }

  // ---------- pętla ----------
  const clamp = (x) => Math.max(0, Math.min(1, x));
  let target = 0, cur = 0, told = -1, raf = 0, last = 0, visible = true, dead = false;
  function common(p) { gl.useProgram(p.p); gl.uniform2f(p.u.uRes, W, H); gl.uniform1f(p.u.uK, k); gl.uniform1f(p.u.uShift, (1 - Math.pow(1 - cur, 3)) * o.travel * W); gl.uniform1f(p.u.uGrow, 1 + o.grow * cur); return p.u; }
  const attrs = (buf) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); } };
  function draw() {
    if (gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const E0 = hex(o.edge[0]), E1 = hex(o.edge[1]);
    const front = (l) => Math.max(0, cur * 2.015 - (Math.max(0, l.left - lines[0].left) / W) * 0.3), geo = (u, l) => gl.uniform4f(u.uLine, l.left, l.base, Math.max(1, l.right - l.left), l.size);
    gl.disableVertexAttribArray(0); gl.disableVertexAttribArray(1); let u = common(P.text); gl.uniform3fv(u.uE0, E0); gl.uniform3fv(u.uE1, E1); gl.uniform1i(u.uTex, 0);
    for (const l of lines) { const f = front(l); if (f > 1.02) continue; gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.uniform4f(u.uBox, l.x, l.y, l.w, l.h); geo(u, l); gl.uniform1f(u.uFront, f); gl.uniform3fv(u.uInk, l.ink); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (cur > 0) { u = common(P.dust); gl.uniform3fv(u.uE0, E0); gl.uniform3fv(u.uE1, E1); gl.uniform2fv(u.uWind, o.wind);
      for (const l of lines) { const f = front(l); if (f <= 0 || !l.count) continue; attrs(l.buf); geo(u, l); gl.uniform1f(u.uFront, f); gl.drawArrays(gl.POINTS, 0, l.count); } }
    if (motes.length) { motes.forEach((m, i) => { const a = m.t / m.life, q = 6.28 * (1.1 * a + m.a), r = 0.16 * a * m.s;
        data.set([m.x + (Math.pow(a, 1.3) * (0.6 + 0.8 * m.b)) * m.s + Math.cos(q) * r, m.y - a * 0.55 * (0.5 + m.c) * m.s + Math.sin(q) * r, (0.022 + 0.035 * m.b) * m.s, Math.min(1, a * 12) * Math.min(1, (1 - a) / 0.35), m.c, 0, 0, 0], i * 8); });
      u = common(P.mote); gl.uniform3fv(u.uE0, E0); gl.uniform3fv(u.uE1, E1); attrs(dustBuf); gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, motes.length * 8), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, motes.length); }
    if (o.onProgress && told !== cur) { told = cur; o.onProgress(cur); }
  }
  function frame(now) {
    raf = 0; if (dead) return; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    cur += (target - cur) * (1 - Math.exp(-o.follow * dt)); if (Math.abs(target - cur) < 2e-5) cur = target;
    shed(dt); draw();
    if (visible && !document.hidden && (cur !== target || motes.length || (mouse && cur < 0.02))) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && !dead && visible) raf = requestAnimationFrame(frame); }
  function readScroll() { if (!o.track) return; const r = o.track.getBoundingClientRect(), way = r.height - innerHeight * (1 + o.hold); target = clamp(-r.top / Math.max(1, way)); wake(); }

  // ---------- zdarzenia ----------
  const onMove = (e) => { const r = root.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top]; wake(); }, onLeave = () => { mouse = prev = null; };
  let timer = 0; const later = () => { clearTimeout(timer); timer = setTimeout(() => { if (!dead) build(); }, 100); };
  const onVis = () => { last = 0; wake(); }, onLost = (e) => e.preventDefault(), onBack = () => { lines = []; initGL(); build(); };
  root.addEventListener("pointermove", onMove, { passive: true }); root.addEventListener("pointerleave", onLeave); addEventListener("scroll", readScroll, { passive: true }); document.addEventListener("visibilitychange", onVis);
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  let first = true; const ro = new ResizeObserver(() => { if (first) first = false; else later(); }); ro.observe(root);
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; if (visible) { readScroll(); wake(); } }); io.observe(root);
  initGL(); readScroll(); cur = target; build(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) build(); });

  return {
    setProgress(p, now) { target = clamp(p); if (now) cur = target; wake(); },
    redraw: build, // po zmianie treści albo stylu napisu
    destroy() {
      dead = true; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect(); root.removeEventListener("pointermove", onMove); root.removeEventListener("pointerleave", onLeave); removeEventListener("scroll", readScroll); document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); root.style.position = hadPos; els.forEach((e, i) => { e.style.webkitTextFillColor = fills[i]; });
      st.dataset.uses = +st.dataset.uses - 1; if (+st.dataset.uses <= 0) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { blownText };
```

---

## Animacja 07: Poryw liści przez ekran

**Co znajduje się na animacji:** Po ruszeniu ze startu przez niebo przelatuje chmara jesiennych liści. Te blisko kamery są wielkie i szybkie, dalekie małe i niebieskawe. Kręcą się, zwijają na boki i przelatują szybciej, gdy szybciej przewijasz.

**Jak to jest zrobione:** Wszystkie liście to jedna siatka powtórzona 320 razy. Położenie każdego wynika z postępu przewijania i jego własnych losowych liczb, więc przewinięcie w górę cofa cały poryw. Do tego dochodzi zegar, który ciągle kołysze i zwija blaszki.

**Gdzie pasuje:** Przewijanie, Tło i kursor

**Parametry odczytane z oryginału:** 320 liści na głębokości od 1,6 do 22 jednostek (losowa liczba do potęgi 1,3), poryw trwa od 0,08 do 1,3 sekcji (od 187 do 2961 px). Każdy przelatuje w czasie od 14 do 34% porywu, 38% liści robi od 2 do 5 obrotów. Rozmiar od 0,24 do 0,48. Barwa oddalenia #9cc3ee, do 35%.

**Gotowy komponent:** `poryw-lisci.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="tor" style="height:350vh">
  <section id="scena" style="position:sticky;top:0;height:100vh;overflow:hidden;background:#1a86f0">
    <h2 style="padding:20vh 10vw;color:#fff">Treść sekcji zostaje pod liśćmi</h2>
  </section>
</div>
<script src="poryw-lisci.js"></script>
<script>leafGust(document.getElementById("scena"), { track: document.getElementById("tor") });</script>
```

**Kod pliku `poryw-lisci.js`:**

```js
/**
 * Poryw liści
 * Przy przewijaniu przez scenę przelatuje chmara jesiennych liści: bliskie są wielkie i szybkie, dalekie małe i niebieskawe.
 * Przewinięcie w górę cofa poryw, a gdy strona stoi, liście wiszą w miejscu i dalej się kołyszą.
 *
 * Użycie:
 *   <div id="tor" style="height:350vh">
 *     <section id="scena" style="position:sticky;top:0;height:100vh;overflow:hidden;background:#1a86f0">
 *       <h2 style="padding:20vh 10vw;color:#fff">Treść sekcji zostaje pod liśćmi</h2>
 *     </section>
 *   </div>
 *   <script src="poryw-lisci.js"></script>
 *   <script>leafGust(document.getElementById("scena"), { track: document.getElementById("tor") });</script>
 *
 * Płótno jest przezroczyste, leży nad treścią sekcji i nie łapie kliknięć. Tło (niebo, zdjęcie, kolor) i treść należą do Ciebie.
 * Postęp liczy się z przewinięcia elementu `track` (wysoka sekcja z przypiętym środkiem), im szybciej przewijasz, tym szybciej lecą.
 * Bez `track` sterujesz sam przez setProgress(0..1). Na początku i na końcu trasy scena jest pusta.
 * W środku trasy czas zwalnia, więc poryw na chwilę zawisa. Równy przelot dostaniesz z opcją slowTo: 1.
 * Na ekranie węższym niż 700 px liści jest o połowę mniej. Bez WebGL2 liści nie ma, zostaje sama sekcja.
 * Przy „ogranicz ruch” widać nieruchomy układ liści, taki sam przez całą trasę (opcja `stillAt`).
 *
 * Mechanizm: wszystkie liście to jedna siatka powtórzona 320 razy. Położenie każdego wynika z postępu i jego stałych losowych liczb,
 * dlatego ruch da się dokładnie cofnąć. Osobny zegar kołysze i zwija blaszki. Dalekie listki mają kształt klonu. Liście są malowane kodem, bez plików graficznych.
 *
 * Zależności: brak. Jeden plik, jeden kontekst WebGL.
 */
function leafGust(root, options) {
  const o = Object.assign(
    {
      track: null, // wysoki element, z którego przewinięcia liczymy postęp
      hold: 0, // postój na końcu, w wysokościach okna
      count: 320, // liczba liści
      depth: [1.6, 22], // najbliższy i najdalszy liść
      size: [0.24, 0.48], // długość liścia w tej samej jednostce
      haze: "#9cc3ee", // barwa oddalenia
      hazeMax: 0.35, // ile jej dostaje najdalszy liść
      tint: "#f79a92", // różowe rozjaśnienie dalekich listków
      tintMax: 0.5, // jego siła
      curl: [0.12, 0.26], // zwinięcie blaszki w radianach: stałe i zmienne
      slowAt: 0.49, // środek zwolnienia, część trasy
      slowRange: 0.18, // promień zwolnienia
      slowTo: 0.06, // najmniejsze tempo, 1 wyłącza zwolnienie
      softNear: 1, // rozmycie liści tuż przy kamerze, 0 wyłącza
      seed: 7, // inny układ porywu
      follow: 8, // jak szybko scena dogania przewijanie (na sekundę)
      colors: [ // sześć liści i dwa listki klonu: jasny, średni i ciemny ton oraz nerwy
        ["#f2281e", "#dc1a1a", "#b0101a", "#640813"], ["#ffbe3a", "#f99a20", "#e87416", "#a4500f"], ["#f8a424", "#ec5a16", "#c41c14", "#6d100c"],
        ["#d01c2c", "#a81224", "#7d1020", "#44060f"], ["#f4b83a", "#e8641a", "#c8161c", "#7a1a0e"], ["#ff8a22", "#ee4d18", "#c21a16", "#6d120d"],
        ["#ff9a4a", "#f0452e", "#d62424", "#8f1418"], ["#ffb04a", "#f4603a", "#e0322a", "#96201a"]],
      stillAt: [0.3, 2], // przy „ogranicz ruch”: chwila porywu (część trasy) i zegara (sekundy), którą widać jako nieruchomy układ
      onProgress: null, // funkcja (postep) przy każdej zmianie, 0..1
    },
    options || {}
  );
  if (!root) { console.warn("poryw-lisci: nie znaleziono elementu sceny."); return null; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return { setProgress(p) { if (o.onProgress) o.onProgress(p); }, destroy() {} };
  let st = document.getElementById("gust-style");
  if (!st) { st = document.createElement("style"); st.id = "gust-style"; st.dataset.uses = "0";
    st.textContent = ":where(.gust-canvas){position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1}"; document.head.insertBefore(st, document.head.firstChild); }
  st.dataset.uses = +st.dataset.uses + 1;
  const hadPos = root.style.position; if (getComputedStyle(root).position === "static") root.style.position = "relative";
  canvas.className = "gust-canvas"; canvas.setAttribute("aria-hidden", "true"); root.appendChild(canvas);

  // Sześć malowanych liści i dwa listki klonu (4 na 2), liczonych raz na karcie graficznej do jednej tekstury z mipmapami.
  const BEND = `
    // wygięcie blaszki: kołyska, zwijanie boków kątem curl i falowanie wzdłuż (ph to faza)
    vec3 blade(vec2 p, float wide, float curl, float ph){ float x = p.x * wide, y = p.y;
      float wave = (y * y * 4. * sin(ph) + sin(y * 3.5 + ph * 1.3) * .35) * .10;
      return vec3(x * cos(curl), y, x * x * .25 + sqrt(x * x + .002) * sin(curl) + wave); }
    vec3 bladeN(vec2 p, float wide, float curl, float ph){ vec3 a = blade(p, wide, curl, ph); return normalize(cross(blade(p + vec2(.04, 0.), wide, curl, ph) - a, blade(p + vec2(0., .04), wide, curl, ph) - a)); }
    mat3 rx(float a){ float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
    mat3 ry(float a){ float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
    mat3 rz(float a){ float c = cos(a), s = sin(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }`;
  const SHADE = `
    vec3 shade(vec3 c, vec3 N, bool front){ vec3 L = normalize(vec3(-.42, .70, .60)); if (!front) N = -N;       // światło z dwóch stron, tył prześwituje
      c *= mix(.80, 1.20, smoothstep(-.3, .8, dot(N, L))) * (1. + .34 * smoothstep(0., 1., dot(-N, L)));
      if (!front) c = mix(vec3(dot(c, vec3(.299, .587, .114))), c, .88) * vec3(1.03, .93, .86); return c; }`;
  function paintAtlas(gl, prog, colors) {
    const PAINT = `#version 300 es
    precision highp float; out vec4 o; uniform vec2 uRes; uniform vec3 uK[32]; uniform vec4 uSh[6];
    float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
        return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y) * 2. - 1.; }
      float fbm(vec2 p, int n){ float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
    // Liść: uv.x w poprzek (0..1), uv.y od ogonka (0) do czubka (1). Zwraca kolor i krycie.
      // s: ziarno losowe, k0..k2: jasny, średni i ciemny ton, kv: nerwy, sh: (szerokość, ząbki, liczba ząbków, udział jasnego tonu)
      vec4 leaf(vec2 uv, float s, vec3 k0, vec3 k1, vec3 k2, vec3 kv, vec4 sh, float px){
        const float STEM = .14;
        float t = (uv.y - STEM) / (1. - STEM);                    // 0 u nasady blaszki, 1 na czubku
        float mid = .012 * sin(t * 5. + s) + .02 * (1. - t) * t;    // nerw główny jest lekko wygięty
        float x = uv.x - .5 - mid, side = x < 0. ? -1. : 1., a = abs(x) * 2.;
        float rnd = hash(vec2(s, side + 3.));
        // obrys: jajowaty, zwężony przy nasadzie, z wyciągniętym czubkiem
        float tt = clamp(t, 0., 1.);
        float w = pow(sin(3.14159 * pow(tt, .70)), .66) * mix(.35, 1., smoothstep(-.03, .13, tt)) * mix(1., mix(.26, 1., smoothstep(1., .80, tt)), .80);
        w *= sh.x * (1. + .06 * sin(tt * 9. + s * 3. + side));
        w += .012 * smoothstep(1., .97, tt);
        // ząbki: pochylone ku czubkowi, duże i drobne, każdy trochę inny
        float ts = tt - a * .10;
        float n1 = sh.z, p1 = ts * n1 + rnd * 7. + .35 * noise(vec2(tt * 9., s + side * 4.));
        float c1 = floor(p1), f1 = p1 - c1, h1 = hash(vec2(c1, s * 1.7 + side));
        float n2 = sh.z * 2.7, p2 = ts * n2 + rnd * 3., c2 = floor(p2), f2 = p2 - c2, h2 = hash(vec2(c2, s + side * 2.));
        float edge = smoothstep(.02, .2, tt) * smoothstep(1., .9, tt);
        float saw1 = pow(f1, 1.4) * smoothstep(1., .93, f1), saw2 = pow(f2, 1.3) * smoothstep(1., .9, f2);
        w += edge * sh.y * (saw1 * (.45 + .75 * h1) - .45 + saw2 * (.35 + .45 * h2)) * mix(.55, 1., smoothstep(.0, .35, tt));
        float tear = step(.9, h1) * smoothstep(.5, .0, abs(f1 - .1)) * edge; // co któryś ząbek głębiej naddarty
        w -= tear * sh.y * 1.1;
        float al = smoothstep(px, -px, a - w) * step(0., t) * step(t, 1.);

        // nerwy boczne: ruszają z nerwu głównego i uginają się ku czubkowi
        float rel = a / max(w, .02);
        float N = 7.5;
        float g = a * .30 + a * a * .20;                             // o ile nerw jest dalej niż miejsce, z którego wyszedł
        float org = t - g + .012 * noise(vec2(a * 9. + s, t * 6. + side * 9.));
        float vi = org * N + rnd * .7, vc = floor(vi), vf = vi - vc;
        float vd = abs(vf - .5) / N * .78;
        float alive = step(.03, org) * step(org, .86);
        float lat = smoothstep(.0052 * (1. - rel * .75) + px, .0008, vd) * alive * (1. - smoothstep(.62, .96, rel));
        // cienkie odnogi między nerwami
        float bi = (t - g * .4) * N * 3.1 + a * 7. * side, bd = abs(fract(bi + .3 * noise(vec2(t * 30., a * 24.))) - .5);
        float sub = smoothstep(.06, .0, bd) * smoothstep(.1, .3, rel) * (1. - smoothstep(.8, 1., rel)) * .35;
        float mw = mix(.017, .0035, tt), mainV = smoothstep(mw + px, mw * .35, a) * step(0., t);

        // plamy barw: szum rozciągnięty wzdłuż nerwów, z poszarpanym, pędzlowym brzegiem
        vec2 q = vec2(vi * .62, a * 1.9 + side * 5.);
        float jag = .15 * noise(uv * vec2(6., 10.) + s) + .060 * noise(uv * vec2(17., 31.)) + .022 * noise(uv * vec2(60., 110.));
        float cell = hash(vec2(vc, side * 7. + s)) * 2. - 1.;
        float f = .80 * noise(q * vec2(.72, .80) + s * 11.) + .24 * cell + .45 * noise(vec2(t * 2.4 + s * 5., side * 2. + rel * .7)) + jag; // kilka dużych plam zamiast wielu wysepek
        float rim = smoothstep(.35, 1.05, rel + jag * .8) * .75 + smoothstep(.34, .0, t) * .55 * smoothstep(.0, .5, rel);
        float light = f * .75 + (rim - .42) + (sh.w - .5) * 2.;
        vec3 c = mix(k2, k1, smoothstep(-.20, -.17, light));
        c = mix(c, k0, smoothstep(.30, .33, light));
        c = mix(c, mix(k1, k2, .55), smoothstep(-.46, -.38, light) * (1. - smoothstep(-.26, -.20, light)) * .45); // ton pośredni przy szwie
        // wewnątrz plam: przejście ku nerwom, prześwity między nerwami i drobne ziarno farby
        float glow = sin(clamp(vf, 0., 1.) * 3.1416);
        c *= .90 + .13 * glow * smoothstep(.02, .3, rel);
        c = mix(c, c * vec3(1.10, 1.16, 1.12) + vec3(.035, .02, 0.), smoothstep(.0, .8, noise(uv * vec2(5., 8.) + s * 3.)) * .5);
        c *= 1. + .05 * noise(uv * vec2(140., 260.)) + .035 * noise(vec2(vi * 40., rel * 5.));
        c *= mix(1., .80, smoothstep(.35, .0, rel) * smoothstep(1.1, .2, t) * .5);
        c = mix(c, kv, clamp(lat * .62 + sub * .30, 0., 1.));
        c = mix(c, kv * 1.5, smoothstep(.022, .008, abs(vd - .009)) * lat * .2);
        c = mix(c, kv, mainV * .92);
        c *= 1. - .16 * smoothstep(.90, 1.0, rel);

        // ogonek
        float sx = uv.x - .5 - .012 * sin(s) + .10 * pow(max(0., STEM - uv.y) / STEM, 1.7) * (hash(vec2(s, 2.)) > .5 ? 1. : -1.);
        float sw = mix(.0045, .0088, smoothstep(0., STEM, uv.y)) + .004 * smoothstep(.02, .0, uv.y);
        float st = smoothstep(px * .5 + .001, -px * .5, abs(sx) - sw) * step(.004, uv.y) * step(uv.y, STEM + .02);
        c = mix(c, kv * (1.05 + .8 * smoothstep(-sw, sw, -sx)), st * (1. - al));
        return vec4(clamp(c, 0., 1.), max(al, st));
      }
    // listek klonu: pięć klap z zębami, środek jaśniejszy
    vec4 maple(vec2 uv, float s, vec3 k0, vec3 k1, vec3 k2, vec3 kv, float px){ vec2 p = (uv - vec2(.5, .44)) * 2.; p.y = -p.y; float d = .20 - length(p), vein = 9.;
      for (int i = 0; i < 5; i++) { float j = hash(vec2(float(i), s)) - .5, a = (i == 0 ? 0. : i == 1 ? .95 : i == 2 ? -.95 : i == 3 ? 1.98 : -1.98) + j * .16, L = (i == 0 ? .92 : i < 3 ? .86 : .56) * (1. + j * .14);
        vec2 dir = vec2(sin(a), -cos(a)); dir.y = -dir.y; vec2 q = vec2(dot(p, dir), dot(p, vec2(-dir.y, dir.x))) / L; float t = clamp(q.x, 0., 1.), tooth = fract(t * 2.6 + .12);
        float w = pow(1. - t, .85) * (.17 + .30 * tooth * smoothstep(1., .82, tooth)) + .05 * (1. - t); float e = min(w - abs(q.y), min(q.x + .04, 1. - q.x)) * L; if (e > d) d = e; if (q.x > 0. && q.x < .9) vein = min(vein, abs(q.y) * L / (1.1 - q.x)); }
      float al = smoothstep(-px, px, d), r = length(p); vec3 c = mix(k0, k1, smoothstep(.08, .42, r + .10 * noise(p * 5. + s))); c = mix(c, k2, smoothstep(.45, .85, r + .14 * noise(p * 4. + s + 5.)));
      c *= .94 + .10 * noise(p * 9.); c = mix(c, kv, smoothstep(.022, .006, vein) * .55);
      float sx = p.x - .10 * p.y * p.y * (p.y < 0. ? 1. : 0.), st = smoothstep(px, -px, abs(sx) - .022) * step(p.y, -.05) * step(-1.05, p.y); c = mix(c, kv, st * (1. - al)); return vec4(c, max(al, st)); }
    void main(){ vec4 s = vec4(0.);
      for (int k = 0; k < 4; k++) { vec2 f = (gl_FragCoord.xy + (vec2(k & 1, k >> 1) - .5) * .5) / uRes * vec2(4., 2.); ivec2 c = ivec2(floor(f)); int i = clamp(c.x + c.y * 4, 0, 7); vec2 uv = (fract(f) - .5) * 1.04 + .5;
        vec4 q = i > 5 ? maple(uv, float(i), uK[i * 4], uK[i * 4 + 1], uK[i * 4 + 2], uK[i * 4 + 3], 6. / uRes.x) : leaf(uv, float(i) * 3.1 + 1.3, uK[i * 4], uK[i * 4 + 1], uK[i * 4 + 2], uK[i * 4 + 3], uSh[i], 4. / uRes.x); s += vec4(q.rgb * q.a, q.a); }
      o = s / 4.; }`;
    const FULL = "#version 300 es\nvoid main(){ vec2 a = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(a * 2. - 1., 0., 1.); }";
    const w = 4 * 400, h = 2 * 768, p = prog(FULL, PAINT), t = gl.createTexture(), fb = gl.createFramebuffer(), hex = (q) => { const n = parseInt(q.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.useProgram(p.p);
    gl.uniform2f(p.u.uRes, w, h); gl.uniform3fv(p.u.uK, colors.flat().flatMap(hex)); gl.uniform4fv(p.u.uSh, [[0.88, 0.022, 20, 0.42], [0.86, 0.02, 24, 0.56], [0.92, 0.04, 17, 0.60], [0.84, 0.018, 26, 0.42], [0.90, 0.03, 19, 0.54], [0.94, 0.045, 15, 0.50]].flat());
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteProgram(p.p); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); return t;
  }
  function leafMesh(gl, nx, ny) { // siatka jednego liścia, x i y od -0,5 do 0,5
    const v = [], ix = []; for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) v.push(x / nx - 0.5, y / ny - 0.5);
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x, b = a + 1, c = a + nx + 1; ix.push(a, b, c, b, c + 1, c); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); return ix.length;
  }
  function linker(gl) { // kompilacja shaderów i adresy uniformów
    const comp = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
    return (v, f) => { const p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, v)); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, "p"); gl.bindAttribLocation(p, 1, "aA"); gl.bindAttribLocation(p, 2, "aB"); gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace("[0]", "")] = gl.getUniformLocation(p, a); } return { p, u }; };
  }

  const VERT = `#version 300 es
  precision highp float; in vec2 p; in vec4 aA, aB; out vec2 vUv; out vec3 vN; flat out float vZ, vKind;
  uniform float uP, uTime, uFoc, uAr; uniform vec2 uSize, uCurl;${BEND}
  float face(float a){ return a - .40 * sin(2. * a); }                     // obrót zwalnia, gdy widać płaską blaszkę, a przyspiesza na kancie
  void main(){ float h1 = aA.x, h2 = aA.y, h3 = aA.z, h4 = aA.w, h5 = aB.x, z = aB.y;                    // stałe losowe liścia i jego głębokość
    float near = smoothstep(8., 1.6, z), T = mix(.34, .14, near), a = clamp((uP - .85 * pow(h2, 1.15)) / T, 0., 1.);
    float kind = h1 * h1 > .16 && aB.w < .62 ? 6. + floor(aB.z * 2.) : floor(aB.z * 6.), wide0 = kind > 5.5 ? .98 : .54; // w głębi co drugi listek to klon
    float curl = uCurl.x + uCurl.y * sin(uTime * mix(1.6, 3.2, h3) + h1 * 31.), ph = uTime * mix(.8, 1.8, h5) + h2 * 12.;
    vec3 q = blade(p, wide0, curl, ph), n = bladeN(p, wide0, curl, ph);
    float wide = max(uAr / 1.6, 1.), s = mix(uSize.x, uSize.y, h3 * h3) * mix(1., 1.5, near) * 1.12 * (kind > 5.5 ? .90 : 1.) * step(.0001, a) * step(a, .9999);
    mat3 R = rz(sin(uTime * mix(.6, 1.1, h5) + h1 * 6.28) * .18 + a * mix(-1.5, 1.5, h5)) * ry(face(6.28 * h3 + 2. * a + uTime * mix(.25, .75, h4) * (h1 < .5 ? -1. : 1.))) * rx(face(6.28 * h2 + a * mix(2., 5., h3) * 6.283 * step(.62, h4)));
    vec3 c = vec3(mix(-1.06, 1.06, a) * z * wide, (h3 - .5) * .84 * z + sin(3.14159 * a) * z * mix(.04, .14, h4) + a * z * (h5 - .45) * .25, -z);
    vec3 w = R * q * s + c; vN = R * n; vUv = p + .5; vZ = z; vKind = kind;
    gl_Position = vec4(w.x * uFoc / uAr, w.y * uFoc, 0., -w.z); }`;
  const FRAG = `#version 300 es
  precision highp float; in vec2 vUv; in vec3 vN; flat in float vZ, vKind; out vec4 o; uniform sampler2D uAtlas; uniform vec3 uHaze, uTint; uniform vec2 uFog; uniform float uSoft;${SHADE}
  void main(){ float soft = smoothstep(2.9, 1.6, vZ) * uSoft; vec4 t = texture(uAtlas, (vUv + vec2(mod(vKind, 4.), floor(vKind / 4.))) / vec2(4., 2.), soft * 1.7 - .5);
    if (t.a < .02) discard; float f = max(fwidth(t.a), .02), a = mix(clamp((t.a - .5) / f + .5, 0., 1.), t.a, step(.05, soft));
    vec3 c = shade(t.rgb / t.a, normalize(vN), gl_FrontFacing); float far = smoothstep(6., 20., vZ); c = mix(c, uTint, far * uFog.y); c = mix(c, uHaze, far * uFog.x); // w głębi najpierw różowo, potem niebiesko
    o = vec4(c * a, a); }`;

  let P, atlas, count = 0, inst = null, total = 0; const TAN = Math.tan((21 * Math.PI) / 180), hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  function initGL() {
    const prog = linker(gl); atlas = paintAtlas(gl, prog, o.colors); P = prog(VERT, FRAG); count = leafMesh(gl, 6, 16);
    let s = Math.max(1, o.seed * 7919); const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 9; i++) r();
    const L = Array.from({ length: o.count }, () => { const h1 = r(); return [h1, r(), r(), r(), r(), o.depth[0] + (o.depth[1] - o.depth[0]) * Math.pow(h1, 1.3), r(), r()]; });
    // połowa liści do wersji na telefon, w każdej części od dalekich do bliskich
    const cut = Math.ceil(L.length / 2), far = (a, b) => b[5] - a[5]; halves = [L.slice(0, cut).sort(far), L.slice().sort(far)]; inst = gl.createBuffer(); fill();
  }
  let halves = [], small = false;
  function fill() { const L = halves[small ? 0 : 1]; total = L.length; gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L.flat()), gl.STATIC_DRAW);
    for (const i of [1, 2]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16); gl.vertexAttribDivisor(i, 1); } }

  // ---------- postęp i pętla ----------
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const slow = (() => { const n = 500, t = [0]; for (let i = 1; i <= n; i++) { const d = Math.abs((i - 0.5) / n - o.slowAt) / o.slowRange; t.push(t[i - 1] + (d < 1 ? 1 - (1 - o.slowTo) * (0.5 + 0.5 * Math.cos(Math.PI * d)) : 1)); }
    return (p) => { const f = clamp(p) * n, i = Math.min(n - 1, Math.floor(f)); return (t[i] + (t[i + 1] - t[i]) * (f - i)) / t[n]; }; })();
  let target = 0, cur = 0, told = -1, clock = 0, last = 0, raf = 0, visible = true, dead = false, clear = false;
  const STILL = o.stillAt; // „ogranicz ruch”: jedna nieruchoma chwila porywu
  function draw() {
    if (gl.isContextLost()) return; if (o.onProgress && told !== cur) { told = cur; o.onProgress(cur); }
    const empty = cur <= 0 || cur >= 1; if (empty && clear) return; clear = empty;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (empty) return;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(P.p); const u = P.u;
    gl.uniform1f(u.uP, slow(cur) * 1.2); gl.uniform1f(u.uTime, clock); gl.uniform1f(u.uFoc, 1 / TAN); gl.uniform1f(u.uAr, canvas.width / canvas.height); gl.uniform2fv(u.uSize, o.size); gl.uniform3fv(u.uHaze, hex(o.haze)); gl.uniform3fv(u.uTint, hex(o.tint)); gl.uniform2f(u.uFog, o.hazeMax * 0.6, o.tintMax); gl.uniform2fv(u.uCurl, o.curl); gl.uniform1f(u.uSoft, o.softNear);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(u.uAtlas, 0); gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0, total);
  }
  function frame(now) {
    raf = 0; if (dead) return; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; clock += dt;
    cur += (target - cur) * (1 - Math.exp(-o.follow * dt)); if (Math.abs(target - cur) < 1e-5) cur = target; draw();
    if (visible && !document.hidden && (cur !== target || (cur > 0 && cur < 1))) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && !dead && visible) raf = requestAnimationFrame(reduce ? still : frame); }
  function still() { raf = 0; if (dead) return; cur = target = STILL[0]; clock = STILL[1]; clear = false; draw(); } // rysuje raz, bez pętli
  function readScroll() { if (!o.track) return; const r = o.track.getBoundingClientRect(); target = clamp(-r.top / Math.max(1, r.height - innerHeight * (1 + o.hold))); wake(); }
  function layout() { const r = root.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; const k = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(r.width * k); canvas.height = Math.round(r.height * k);
    if (small !== r.width < 700) { small = !small; if (!gl.isContextLost()) fill(); } clear = false; readScroll(); wake(); }

  const onVis = () => { last = 0; wake(); }, onLost = (e) => e.preventDefault(), onBack = () => { initGL(); clear = false; wake(); };
  addEventListener("scroll", readScroll, { passive: true }); document.addEventListener("visibilitychange", onVis); canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  initGL(); const ro = new ResizeObserver(layout); ro.observe(root); const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; if (visible) { readScroll(); wake(); } }); io.observe(root); layout(); cur = target;

  return {
    setProgress(p, now) { target = clamp(p); if (now) cur = target; wake(); },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener("scroll", readScroll); document.removeEventListener("visibilitychange", onVis); canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); root.style.position = hadPos; st.dataset.uses = +st.dataset.uses - 1; if (+st.dataset.uses <= 0) st.remove(); },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { leafGust };
```

---

## Animacja 08: Liść z napisem na blaszce

**Co znajduje się na animacji:** Duży pomarańczowoczerwony liść wlatuje z lewej, zwalnia na środku i pokazuje napis namalowany na blaszce. Litery wyginają się razem z liściem. Dalej liść odlatuje, obraca się, pokazuje tył bez napisu i spada, a kamera pochyla się z nieba nad wodę.

**Jak to jest zrobione:** Napis jest raz wydrukowany do obrazu, a materiał liścia czyta go we współrzędnych blaszki, tylko od przodu. Tor lotu zależy od przewijania, które w środkowym odcinku jest spowolnione, dlatego liść zawisa, choć strona dalej jedzie.

**Gdzie pasuje:** Przewijanie, Hero

**Parametry odczytane z oryginału:** Lot od 0,36 do 1 sekcji, zwolnienie do 6% tempa wokół 0,68 (na odcinku ± 0,22). Potem spadek z dwoma i pół obrotu i zejściem na wodę do 1,5 sekcji (3375 px). Blaszka 1,75 na 3,1 jednostki, 60 na 110 pól siatki. Napis #fffaf0 przepuszcza 10% koloru liścia i ma poszarpany brzeg. W zawisie kołysze się ok. 0,2 raza na sekundę.

**Gotowy komponent:** `lisc-z-napisem.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="tor" style="height:450vh">
  <section id="scena" style="position:sticky;top:0;height:100vh;overflow:hidden;background:#1a86f0">
    <h2 data-leaf-text style="font:700 60px Georgia,serif;color:#fffaf0">Dwa krótkie<br>wiersze</h2>
  </section>
</div>
<script src="lisc-z-napisem.js"></script>
<script>leafLetter(document.getElementById("scena"), { track: document.getElementById("tor") });</script>
```

**Kod pliku `lisc-z-napisem.js`:**

```js
/**
 * Liść z napisem
 * Przy przewijaniu wlatuje duży jesienny liść, zwalnia na środku i pokazuje napis namalowany na blaszce,
 * a potem odlatuje, obraca się i spada w głąb sceny. Litery wyginają się razem z liściem, a tył jest pusty.
 *
 * Użycie:
 *   <div id="tor" style="height:450vh">
 *     <section id="scena" style="position:sticky;top:0;height:100vh;overflow:hidden;background:#1a86f0">
 *       <h2 data-leaf-text style="font:700 60px Georgia,serif;color:#fffaf0">Dwa krótkie<br>wiersze</h2>
 *     </section>
 *   </div>
 *   <script src="lisc-z-napisem.js"></script>
 *   <script>leafLetter(document.getElementById("scena"), { track: document.getElementById("tor") });</script>
 *
 * Tło sceny (niebo, zdjęcie, gradient) należy do Ciebie: płótno komponentu jest przezroczyste i leży nad tłem sekcji.
 * Napis bierze się z elementu [data-leaf-text] wewnątrz sekcji: krój, grubość i kolor z jego CSS, podział na wiersze
 * z <br>. Najlepiej czytają się 2 wiersze do 11 znaków, 3 to górna granica. Rozmiar dobiera się sam do blaszki.
 * Element zostaje w HTML dla czytników ekranu, tylko znika z oczu. Krój sieciowy komponent wczytuje przed malowaniem.
 *
 * Postęp liczy się z przewinięcia elementu `track` (wysoka sekcja z przypiętym środkiem). Bez `track` sterujesz sam przez
 * setProgress(0..1). Zawis z napisem wypada ok. 0,25 postępu, spadek zaczyna się od ok. 0,35, a lądowanie na wodzie jest przy 0,88.
 * Opcja `onProgress` oddaje postęp spadku, żeby przesunąć tło (np. z nieba na wodę), i drogę wody w ostatnim odcinku.
 * Od ok. 0,7 postępu do końca obok dużego liścia lądują kolejne liście i kwiaty, każdy z kręgami, w różnych momentach trasy.
 * Ich liczbę, wielkość i kolory ustawiasz opcjami `companions`, `flowers`, `companionSize`, `companionColors`. Jeśli Twoje tło nie
 * kończy się wodą ani ziemią, daj companions: 0, flowers: 0. Na wąskim ekranie jest ich mniej.
 * Liść można złapać myszą i obrócić, po puszczeniu wraca (opcja `drag`). Dotyk zostaje przewijaniu strony.
 * Na wąskim ekranie liść maleje do szerokości sekcji. Bez WebGL2 zostaje zwykły napis na tle.
 * Przy „ogranicz ruch” liść stoi nieruchomo w pozycji zawisu.
 *
 * Mechanizm: liść jest namalowany raz do tekstury, napis do drugiej, a siatka 60 na 110 pól wygina się w shaderze.
 * Czas lotu zwalnia do 6% w środkowym odcinku, dlatego liść zawisa, choć strona dalej się przewija.
 *
 * Zależności: brak. Jeden plik, jeden kontekst WebGL.
 */
function leafLetter(root, options) {
  const o = Object.assign(
    {
      track: null, // wysoki element, z którego przewinięcia liczymy postęp
      hold: 0.6, // postój na końcu, w wysokościach okna
      text: null, // napis zamiast elementu [data-leaf-text], wiersze rozdziela \n
      colors: ["#f8930f", "#f54a10", "#cc0e0c", "#6b0d08"], // blaszka: jasny, średni i ciemny ton oraz nerwy
      seed: 1.3, // inna liczba to inny układ plam i ząbków
      teeth: 0.075, // głębokość ząbków
      textWidth: 0.82, // szerokość napisu w szerokościach blaszki
      textAngle: 8, // pochylenie napisu w zawisie, w stopniach
      show: 0.1, // ile koloru liścia prześwituje przez farbę
      center: [0.475, 0.535], // środek liścia w zawisie, w ułamkach sekcji
      size: 0.93, // długość blaszki w zawisie, w wysokościach sekcji
      slowAt: 0.68, // środek zwolnienia (skala lotu 0,36 do 1,66)
      slowRange: 0.22, // promień zwolnienia
      slowTo: 0.06, // najmniejsze tempo
      fall: true, // spadek w głąb po zawisie; false: liść odlatuje w prawo
      fallTo: [0.71, 0.71], // gdzie na ekranie kończy się spadek
      turns: 2.5, // obroty w czasie spadku
      companions: 18, // ile dodatkowych liści ląduje na wodzie do końca trasy, 0 wyłącza
      flowers: 7, // ile białych kwiatów
      companionSize: [0.12, 0.2], // długość tych liści w wysokościach sekcji
      companionColors: [ // odmiany liści: jasny, średni i ciemny ton oraz nerwy
        ["#f23a22", "#e31c17", "#b90f18", "#6d0a12"], ["#ffb52e", "#fb8a1c", "#e4540f", "#97380d"], ["#ffc23a", "#f1481c", "#c81a16", "#7a150e"], ["#c9203a", "#a51128", "#7c0d22", "#48060f"], ["#ff8a2a", "#ee4d1a", "#c42417", "#74160d"]],
      rings: "#8fdc6e", // kolor kręgów na wodzie, null wyłącza
      glide: 0.42, // o ile wysokości sekcji woda z liśćmi przesuwa się w górę po ustawieniu kamery
      follow: 8, // jak szybko scena dogania przewijanie (na sekundę)
      drag: true, // obracanie liścia myszą
      onProgress: null, // funkcja (postep, spadek, woda) przy zmianie: dwie liczby 0..1 i przesunięcie wody w wysokościach sekcji
    },
    options || {}
  );
  if (!root) { console.warn("lisc-z-napisem: nie znaleziono elementu sceny."); return null; }
  const label = root.querySelector("[data-leaf-text]");
  if (!label && !o.text) { console.warn("lisc-z-napisem: dodaj w scenie element z atrybutem data-leaf-text albo podaj opcję text."); return null; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  let gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return { setProgress() {}, destroy() {} }; // zostaje zwykły napis w HTML

  let st = document.getElementById("leaf-style");
  if (!st) {
    st = document.createElement("style"); st.id = "leaf-style"; st.dataset.uses = "0";
    st.textContent = `:where(.leaf-canvas){position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;z-index:1}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;
  const hadPos = root.style.position;
  if (getComputedStyle(root).position === "static") root.style.position = "relative";
  canvas.className = "leaf-canvas"; canvas.setAttribute("aria-hidden", "true"); root.appendChild(canvas);
  const labelStyle = label && label.getAttribute("style");
  const look = label ? getComputedStyle(label) : getComputedStyle(root);
  const font = { family: look.fontFamily, weight: look.fontWeight, style: look.fontStyle, color: label ? look.color : "#fffaf0", upper: look.textTransform === "uppercase" };
  if (label) Object.assign(label.style, { position: "absolute", width: "1px", height: "1px", overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap", margin: "0" });

  // ---------- shadery ----------
  const FULL = `#version 300 es
  void main(){ vec2 a = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(a * 2. - 1., 0., 1.); }`;
  const PAINT = `#version 300 es
  precision highp float; out vec4 o; uniform vec2 uRes; uniform vec3 uK[4]; uniform float uSeed, uTeeth;
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y) * 2. - 1.; }
    float fbm(vec2 p, int n){ float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
  // Liść: uv.x w poprzek (0..1), uv.y od ogonka (0) do czubka (1). Zwraca kolor i krycie.
    // s: ziarno losowe, k0..k2: jasny, średni i ciemny ton, kv: nerwy, sh: (szerokość, ząbki, liczba ząbków, udział jasnego tonu)
    vec4 leaf(vec2 uv, float s, vec3 k0, vec3 k1, vec3 k2, vec3 kv, vec4 sh, float px){
      const float STEM = .14;
      float t = (uv.y - STEM) / (1. - STEM);                    // 0 u nasady blaszki, 1 na czubku
      float mid = .012 * sin(t * 5. + s) + .02 * (1. - t) * t;    // nerw główny jest lekko wygięty
      float x = uv.x - .5 - mid, side = x < 0. ? -1. : 1., a = abs(x) * 2.;
      float rnd = hash(vec2(s, side + 3.));
      // obrys: jajowaty, zwężony przy nasadzie, z wyciągniętym czubkiem
      float tt = clamp(t, 0., 1.);
      float w = pow(sin(3.14159 * pow(tt, .70)), .66) * mix(.35, 1., smoothstep(-.03, .13, tt)) * mix(1., mix(.26, 1., smoothstep(1., .80, tt)), .80);
      w *= sh.x * (1. + .06 * sin(tt * 9. + s * 3. + side));
      w += .012 * smoothstep(1., .97, tt);
      // ząbki: pochylone ku czubkowi, duże i drobne, każdy trochę inny
      float ts = tt - a * .10;
      float n1 = sh.z, p1 = ts * n1 + rnd * 7. + .35 * noise(vec2(tt * 9., s + side * 4.));
      float c1 = floor(p1), f1 = p1 - c1, h1 = hash(vec2(c1, s * 1.7 + side));
      float n2 = sh.z * 2.7, p2 = ts * n2 + rnd * 3., c2 = floor(p2), f2 = p2 - c2, h2 = hash(vec2(c2, s + side * 2.));
      float edge = smoothstep(.02, .2, tt) * smoothstep(1., .9, tt);
      float saw1 = pow(f1, 1.4) * smoothstep(1., .93, f1), saw2 = pow(f2, 1.3) * smoothstep(1., .9, f2);
      w += edge * sh.y * (saw1 * (.45 + .75 * h1) - .45 + saw2 * (.35 + .45 * h2)) * mix(.55, 1., smoothstep(.0, .35, tt));
      float tear = step(.9, h1) * smoothstep(.5, .0, abs(f1 - .1)) * edge; // co któryś ząbek głębiej naddarty
      w -= tear * sh.y * 1.1;
      float al = smoothstep(px, -px, a - w) * step(0., t) * step(t, 1.);

      // nerwy boczne: ruszają z nerwu głównego i uginają się ku czubkowi
      float rel = a / max(w, .02);
      float N = 7.5;
      float g = a * .30 + a * a * .20;                             // o ile nerw jest dalej niż miejsce, z którego wyszedł
      float org = t - g + .012 * noise(vec2(a * 9. + s, t * 6. + side * 9.));
      float vi = org * N + rnd * .7, vc = floor(vi), vf = vi - vc;
      float vd = abs(vf - .5) / N * .78;
      float alive = step(.03, org) * step(org, .86);
      float lat = smoothstep(.0052 * (1. - rel * .75) + px, .0008, vd) * alive * (1. - smoothstep(.62, .96, rel));
      // cienkie odnogi między nerwami
      float bi = (t - g * .4) * N * 3.1 + a * 7. * side, bd = abs(fract(bi + .3 * noise(vec2(t * 30., a * 24.))) - .5);
      float sub = smoothstep(.06, .0, bd) * smoothstep(.1, .3, rel) * (1. - smoothstep(.8, 1., rel)) * .35;
      float mw = mix(.017, .0035, tt), mainV = smoothstep(mw + px, mw * .35, a) * step(0., t);

      // plamy barw: szum rozciągnięty wzdłuż nerwów, z poszarpanym, pędzlowym brzegiem
      vec2 q = vec2(vi * .62, a * 1.9 + side * 5.);
      float jag = .15 * noise(uv * vec2(6., 10.) + s) + .060 * noise(uv * vec2(17., 31.)) + .022 * noise(uv * vec2(60., 110.));
      float cell = hash(vec2(vc, side * 7. + s)) * 2. - 1.;
      float f = .80 * noise(q * vec2(.72, .80) + s * 11.) + .24 * cell + .45 * noise(vec2(t * 2.4 + s * 5., side * 2. + rel * .7)) + jag; // kilka dużych plam zamiast wielu wysepek
      float rim = smoothstep(.35, 1.05, rel + jag * .8) * .75 + smoothstep(.34, .0, t) * .55 * smoothstep(.0, .5, rel);
      float light = f * .75 + (rim - .42) + (sh.w - .5) * 2.;
      vec3 c = mix(k2, k1, smoothstep(-.20, -.17, light));
      c = mix(c, k0, smoothstep(.30, .33, light));
      c = mix(c, mix(k1, k2, .55), smoothstep(-.46, -.38, light) * (1. - smoothstep(-.26, -.20, light)) * .45); // ton pośredni przy szwie
      // wewnątrz plam: przejście ku nerwom, prześwity między nerwami i drobne ziarno farby
      float glow = sin(clamp(vf, 0., 1.) * 3.1416);
      c *= .90 + .13 * glow * smoothstep(.02, .3, rel);
      c = mix(c, c * vec3(1.10, 1.16, 1.12) + vec3(.035, .02, 0.), smoothstep(.0, .8, noise(uv * vec2(5., 8.) + s * 3.)) * .5);
      c *= 1. + .05 * noise(uv * vec2(140., 260.)) + .035 * noise(vec2(vi * 40., rel * 5.));
      c *= mix(1., .80, smoothstep(.35, .0, rel) * smoothstep(1.1, .2, t) * .5);
      c = mix(c, kv, clamp(lat * .62 + sub * .30, 0., 1.));
      c = mix(c, kv * 1.5, smoothstep(.022, .008, abs(vd - .009)) * lat * .2);
      c = mix(c, kv, mainV * .92);
      c *= 1. - .16 * smoothstep(.90, 1.0, rel);

      // ogonek
      float sx = uv.x - .5 - .012 * sin(s) + .10 * pow(max(0., STEM - uv.y) / STEM, 1.7) * (hash(vec2(s, 2.)) > .5 ? 1. : -1.);
      float sw = mix(.0045, .0088, smoothstep(0., STEM, uv.y)) + .004 * smoothstep(.02, .0, uv.y);
      float st = smoothstep(px * .5 + .001, -px * .5, abs(sx) - sw) * step(.004, uv.y) * step(uv.y, STEM + .02);
      c = mix(c, kv * (1.05 + .8 * smoothstep(-sw, sw, -sx)), st * (1. - al));
      return vec4(clamp(c, 0., 1.), max(al, st));
    }
  void main(){ vec4 s = vec4(0.);
    for (int k = 0; k < 4; k++) { vec2 f = (gl_FragCoord.xy + (vec2(k & 1, k >> 1) - .5) * .5) / uRes;
      vec4 q = leaf(f, uSeed, uK[0], uK[1], uK[2], uK[3], vec4(.90, uTeeth, 15., .57), 1. / uRes.x); s += vec4(q.rgb * q.a, q.a); }
    o = s / 4.; }`;
  const VERT = `#version 300 es
  precision highp float; in vec2 p; out vec2 vUv, vL; out vec3 vN, vP;
  uniform mat3 uRot; uniform vec3 uPos; uniform float uScale, uFoc, uAr, uTime, uGust, uFlut;
  float bend(vec2 q){ // wygięcie blaszki: kołyska, fala skośna, falowanie wzdłuż i zwijanie boków
    float ny = q.y / 3.1, nx = q.x / 1.75, t = uTime * 1.1;
    float z = q.x * q.x * (.08 + sin(uTime * 1.6) * .012 + uGust * .22);
    z += sin(q.y * 2.2 + q.x * 1.3) * (abs(q.x) * 1.2 + .3) * .238 * mix(.42, 1., uFlut);
    z += (ny * ny * 4. * sin(t) + sin(ny * 3.5 + t * 1.3) * .35) * .16 * 3.1 * uFlut;
    z += sqrt(nx * nx + .002) * 1.75 * sin((sin(uTime * 2.1 + 1.7) * .24 + .18) * uFlut);
    return z; }
  void main(){
    vUv = p; vec2 q = vec2((p.x - .5) * 1.75, (p.y - .57) * 3.6); vL = q;
    const float e = .02; float z = bend(q);
    vec3 n = normalize(vec3(z - bend(q + vec2(e, 0.)), z - bend(q + vec2(0., e)), e));
    vN = uRot * n; vec3 w = uRot * (vec3(q, z) * uScale) + uPos; vP = w;
    gl_Position = vec4(w.x * uFoc / uAr, w.y * uFoc, (-w.z - 1.) * 1.02 - .02, -w.z); }`;
  const DRAW = `#version 300 es
  precision highp float; in vec2 vUv, vL; in vec3 vN, vP; out vec4 o;
  uniform sampler2D uLeaf, uText; uniform vec3 uInk; uniform vec4 uBox; uniform vec2 uDir; uniform float uShow, uShade;
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y) * 2. - 1.; }
    float fbm(vec2 p, int n){ float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
  const vec3 LUM = vec3(.299, .587, .114);
  void main(){
    if (uShade > 0.) { o = vec4(.0, .05, .045, 1.) * texture(uLeaf, vUv, 4.).a * uShade; return; }     // miękki cień na wodzie
    vec4 t = texture(uLeaf, vUv); if (t.a < .04) discard;
    vec3 c = t.rgb / t.a; float g = dot(c, LUM); vec3 N = normalize(vN); vec3 L = normalize(vec3(-.42, .72, .62));
    if (gl_FrontFacing) {                                               // napis tylko z przodu
      vec2 q = vL - uBox.xy; q = vec2(dot(q, uDir), dot(q, vec2(-uDir.y, uDir.x))) / uBox.zw;
      float in1 = step(abs(q.x), .495) * step(abs(q.y), .495);
      vec2 k = q * vec2(1., uBox.w / uBox.z), w = vec2(noise(k * 38.), noise(k * 38. + 9.)) * .0035 * .9;
      float a = texture(uText, q + .5 + w).a + .10 * noise(k * 210.) + .05 * noise(vL * 90.);      // brzeg farby lekko postrzępiony
      float f = clamp(fwidth(a) * .75, .02, .3); a = smoothstep(.5 - f, .5 + f, a) * in1;
      c = mix(c, mix(uInk * mix(.82, 1., clamp(g * 1.6, 0., 1.)), c, uShow), a);
      c *= mix(.80, 1.08, smoothstep(-.15, .85, dot(N, L)));
      vec3 H = normalize(L + vec3(0., 0., 1.)); c += .07 * pow(max(dot(N, H), 0.), 18.);
    } else {                                                            // tył: przygaszony, matowy, prześwituje pod słońce
      N = -N; c = mix(vec3(g), c, .45) * vec3(1.02, .56, .37) * 1.22;
      c *= mix(.80, 1.14, smoothstep(-.2, .8, dot(N, L))) * (1. + .30 * smoothstep(0., 1., dot(-N, L)));
      c += vec3(.10, .03, .01) * (1. - smoothstep(.0, .3, g)); }
    o = vec4(clamp(c, 0., 1.) * t.a, t.a); }`;

  // dodatkowe liście i kwiaty: atlas 3 na 2 (pięć liści i kwiat)
  const ATLAS = `#version 300 es
  precision highp float; out vec4 o; uniform vec2 uRes; uniform vec3 uK[20];
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y) * 2. - 1.; }
    float fbm(vec2 p, int n){ float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
  // Liść: uv.x w poprzek (0..1), uv.y od ogonka (0) do czubka (1). Zwraca kolor i krycie.
    // s: ziarno losowe, k0..k2: jasny, średni i ciemny ton, kv: nerwy, sh: (szerokość, ząbki, liczba ząbków, udział jasnego tonu)
    vec4 leaf(vec2 uv, float s, vec3 k0, vec3 k1, vec3 k2, vec3 kv, vec4 sh, float px){
      const float STEM = .14;
      float t = (uv.y - STEM) / (1. - STEM);                    // 0 u nasady blaszki, 1 na czubku
      float mid = .012 * sin(t * 5. + s) + .02 * (1. - t) * t;    // nerw główny jest lekko wygięty
      float x = uv.x - .5 - mid, side = x < 0. ? -1. : 1., a = abs(x) * 2.;
      float rnd = hash(vec2(s, side + 3.));
      // obrys: jajowaty, zwężony przy nasadzie, z wyciągniętym czubkiem
      float tt = clamp(t, 0., 1.);
      float w = pow(sin(3.14159 * pow(tt, .70)), .66) * mix(.35, 1., smoothstep(-.03, .13, tt)) * mix(1., mix(.26, 1., smoothstep(1., .80, tt)), .80);
      w *= sh.x * (1. + .06 * sin(tt * 9. + s * 3. + side));
      w += .012 * smoothstep(1., .97, tt);
      // ząbki: pochylone ku czubkowi, duże i drobne, każdy trochę inny
      float ts = tt - a * .10;
      float n1 = sh.z, p1 = ts * n1 + rnd * 7. + .35 * noise(vec2(tt * 9., s + side * 4.));
      float c1 = floor(p1), f1 = p1 - c1, h1 = hash(vec2(c1, s * 1.7 + side));
      float n2 = sh.z * 2.7, p2 = ts * n2 + rnd * 3., c2 = floor(p2), f2 = p2 - c2, h2 = hash(vec2(c2, s + side * 2.));
      float edge = smoothstep(.02, .2, tt) * smoothstep(1., .9, tt);
      float saw1 = pow(f1, 1.4) * smoothstep(1., .93, f1), saw2 = pow(f2, 1.3) * smoothstep(1., .9, f2);
      w += edge * sh.y * (saw1 * (.45 + .75 * h1) - .45 + saw2 * (.35 + .45 * h2)) * mix(.55, 1., smoothstep(.0, .35, tt));
      float tear = step(.9, h1) * smoothstep(.5, .0, abs(f1 - .1)) * edge; // co któryś ząbek głębiej naddarty
      w -= tear * sh.y * 1.1;
      float al = smoothstep(px, -px, a - w) * step(0., t) * step(t, 1.);

      // nerwy boczne: ruszają z nerwu głównego i uginają się ku czubkowi
      float rel = a / max(w, .02);
      float N = 7.5;
      float g = a * .30 + a * a * .20;                             // o ile nerw jest dalej niż miejsce, z którego wyszedł
      float org = t - g + .012 * noise(vec2(a * 9. + s, t * 6. + side * 9.));
      float vi = org * N + rnd * .7, vc = floor(vi), vf = vi - vc;
      float vd = abs(vf - .5) / N * .78;
      float alive = step(.03, org) * step(org, .86);
      float lat = smoothstep(.0052 * (1. - rel * .75) + px, .0008, vd) * alive * (1. - smoothstep(.62, .96, rel));
      // cienkie odnogi między nerwami
      float bi = (t - g * .4) * N * 3.1 + a * 7. * side, bd = abs(fract(bi + .3 * noise(vec2(t * 30., a * 24.))) - .5);
      float sub = smoothstep(.06, .0, bd) * smoothstep(.1, .3, rel) * (1. - smoothstep(.8, 1., rel)) * .35;
      float mw = mix(.017, .0035, tt), mainV = smoothstep(mw + px, mw * .35, a) * step(0., t);

      // plamy barw: szum rozciągnięty wzdłuż nerwów, z poszarpanym, pędzlowym brzegiem
      vec2 q = vec2(vi * .62, a * 1.9 + side * 5.);
      float jag = .15 * noise(uv * vec2(6., 10.) + s) + .060 * noise(uv * vec2(17., 31.)) + .022 * noise(uv * vec2(60., 110.));
      float cell = hash(vec2(vc, side * 7. + s)) * 2. - 1.;
      float f = .80 * noise(q * vec2(.72, .80) + s * 11.) + .24 * cell + .45 * noise(vec2(t * 2.4 + s * 5., side * 2. + rel * .7)) + jag; // kilka dużych plam zamiast wielu wysepek
      float rim = smoothstep(.35, 1.05, rel + jag * .8) * .75 + smoothstep(.34, .0, t) * .55 * smoothstep(.0, .5, rel);
      float light = f * .75 + (rim - .42) + (sh.w - .5) * 2.;
      vec3 c = mix(k2, k1, smoothstep(-.20, -.17, light));
      c = mix(c, k0, smoothstep(.30, .33, light));
      c = mix(c, mix(k1, k2, .55), smoothstep(-.46, -.38, light) * (1. - smoothstep(-.26, -.20, light)) * .45); // ton pośredni przy szwie
      // wewnątrz plam: przejście ku nerwom, prześwity między nerwami i drobne ziarno farby
      float glow = sin(clamp(vf, 0., 1.) * 3.1416);
      c *= .90 + .13 * glow * smoothstep(.02, .3, rel);
      c = mix(c, c * vec3(1.10, 1.16, 1.12) + vec3(.035, .02, 0.), smoothstep(.0, .8, noise(uv * vec2(5., 8.) + s * 3.)) * .5);
      c *= 1. + .05 * noise(uv * vec2(140., 260.)) + .035 * noise(vec2(vi * 40., rel * 5.));
      c *= mix(1., .80, smoothstep(.35, .0, rel) * smoothstep(1.1, .2, t) * .5);
      c = mix(c, kv, clamp(lat * .62 + sub * .30, 0., 1.));
      c = mix(c, kv * 1.5, smoothstep(.022, .008, abs(vd - .009)) * lat * .2);
      c = mix(c, kv, mainV * .92);
      c *= 1. - .16 * smoothstep(.90, 1.0, rel);

      // ogonek
      float sx = uv.x - .5 - .012 * sin(s) + .10 * pow(max(0., STEM - uv.y) / STEM, 1.7) * (hash(vec2(s, 2.)) > .5 ? 1. : -1.);
      float sw = mix(.0045, .0088, smoothstep(0., STEM, uv.y)) + .004 * smoothstep(.02, .0, uv.y);
      float st = smoothstep(px * .5 + .001, -px * .5, abs(sx) - sw) * step(.004, uv.y) * step(uv.y, STEM + .02);
      c = mix(c, kv * (1.05 + .8 * smoothstep(-sw, sw, -sx)), st * (1. - al));
      return vec4(clamp(c, 0., 1.), max(al, st));
    }
  vec4 flower(vec2 p, float px){ float best = 0.; vec3 c = vec3(0.);                       // kwiat: siedem zaokrąglonych płatków w dwóch warstwach
    for (int l = 0; l < 2; l++) for (int i = 0; i < 7; i++) { float h = hash(vec2(float(i), float(l) + 3.)), a = (float(i) + .5 * float(l) + (h - .5) * .3) * .8976, L = l == 0 ? .92 + .06 * h : .66; vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * p; float t = q.x / L;
      float w = .25 * L * pow(max(sin(3.1416 * pow(clamp(t, 0., 1.), .80)), 0.), .55), m = smoothstep(px, -px, abs(q.y) - w) * step(0., t) * step(t, 1.); vec3 k = mix(vec3(.88, .76, .55), vec3(.985, .955, .885), smoothstep(.05, .65, t)); k *= 1. - .22 * smoothstep(w * .2, w, q.y) - .07 * smoothstep(.03, .0, abs(q.y)) * (1. - t); c = mix(c, k, m); best = max(best, m); }
    float r = length(p), m = smoothstep(px, -px, r - .17); c = mix(c, mix(vec3(.97, .70, .18), vec3(.80, .40, .08), step(.15, noise(p * 26.))), m); return vec4(c, max(best, m)); }
  void main(){ vec4 s = vec4(0.);
    for (int k = 0; k < 4; k++) { vec2 f = (gl_FragCoord.xy + (vec2(k & 1, k >> 1) - .5) * .5) / uRes * vec2(3., 2.); ivec2 c = ivec2(floor(f)); int i = clamp(c.x + c.y * 3, 0, 5); vec2 uv = (fract(f) - .5) * 1.05 + .5;
      vec4 q = i == 5 ? flower((uv - .5) * 2.05, .008) : leaf(uv, float(i) * 3.7 + 2.1, uK[i * 4], uK[i * 4 + 1], uK[i * 4 + 2], uK[i * 4 + 3], vec4(.84 + .04 * float(i % 3), .028, 20., .46 + .03 * float(i)), .004); s += vec4(q.rgb * q.a, q.a); }
    o = s / 4.; }`;
  const MATE_V = `#version 300 es
  precision highp float; in vec2 p; out vec2 vUv; out float vLit; uniform vec2 uAt, uSize; uniform vec3 uTurn; uniform float uAr, uKind, uCurl;
  void main(){ vec2 q = p - .5; float c = cos(uTurn.y), s = sin(uTurn.y), z = uCurl * (q.x * q.x * 3. - .25) * uSize.x + uCurl * .35 * sin(q.y * 4. + uTurn.z) * uSize.y; vec3 w = vec3(q * uSize, z);
    w = vec3(w.x * c + w.z * s, w.y, w.z * c - w.x * s); float c2 = cos(uTurn.z), s2 = sin(uTurn.z); w = vec3(w.x, w.y * c2 - w.z * s2, w.y * s2 + w.z * c2); vLit = .94 + .16 * c * c2 - uCurl * q.x * .9;
    float a = cos(uTurn.x), b = sin(uTurn.x); vec2 v = vec2(w.x * a - w.y * b, w.x * b + w.y * a) * (1. + w.z * .5) + uAt; vUv = (vec2(mod(uKind, 3.), floor(uKind / 3.)) + p * .985 + .0075) / vec2(3., 2.); gl_Position = vec4(v.x / uAr * 2. - 1., 1. - v.y * 2., 0., 1.); }`;
  const MATE_F = `#version 300 es
  precision highp float; in vec2 vUv; in float vLit; out vec4 o; uniform sampler2D uAtlas; uniform float uShade, uSoft, uAlpha;
  void main(){ if (uShade > 0.) { o = vec4(.0, .05, .045, 1.) * texture(uAtlas, vUv, 3.2 + uSoft).a * uShade; return; } vec4 t = texture(uAtlas, vUv, uSoft - .4); o = vec4(t.rgb * clamp(vLit, .6, 1.2), t.a) * uAlpha; }`;
  const RING_F = `#version 300 es
  precision highp float; in vec2 vUv; in float vLit; out vec4 o; uniform vec3 uTint; uniform float uAge, uAlpha, uSeedR;
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y) * 2. - 1.; }
    float fbm(vec2 p, int n){ float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
  void main(){ vec2 q = (vUv * vec2(3., 2.) - .5) * 2.; float a = atan(q.y, q.x), d = length(q) + .018 * noise(vec2(a * 1.9 + uSeedR, uAge * 3.)), s = 0.;       // trzy ręcznie rysowane kręgi, miejscami przerwane
    for (int i = 0; i < 3; i++) { float r = uAge - float(i) * .20; if (r > .02) s += smoothstep(.030, .012, abs(d - r)) * smoothstep(-.55, .1, noise(vec2(a * 2.3 + float(i) * 5. + uSeedR, r * 4.)) + .25) * (1. - float(i) * .22); }
    s *= smoothstep(1., .55, uAge) * uAlpha; o = vec4(uTint * s, s); }`;

  const NX = 60, NY = 110;
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  let P, Q = null, leafTex, textTex, count = 0, box = [0, -0.12, 1.5, 0.7];
  function initGL() {
    const comp = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, v)); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace("[0]", "")] = gl.getUniformLocation(p, a); } return { p, u }; };
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const texture = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };
    // blaszka malowana raz na karcie graficznej
    const w = 996, h = 2048, paint = prog(FULL, PAINT), fb = gl.createFramebuffer();
    leafTex = texture(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, leafTex, 0);
    gl.viewport(0, 0, w, h); gl.useProgram(paint.p); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.uniform2f(paint.u.uRes, w, h); gl.uniform3fv(paint.u.uK, o.colors.flatMap(hex)); gl.uniform1f(paint.u.uSeed, o.seed); gl.uniform1f(paint.u.uTeeth, o.teeth);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteProgram(paint.p);
    gl.bindTexture(gl.TEXTURE_2D, leafTex); gl.generateMipmap(gl.TEXTURE_2D);
    textTex = texture(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.generateMipmap(gl.TEXTURE_2D);
    // siatka
    P = prog(VERT, DRAW);
    const v = [], ix = [];
    for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) v.push(x / NX, y / NY);
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const a = y * (NX + 1) + x, b = a + 1, c = a + NX + 1; ix.push(a, b, c, b, c + 1, c); }
    count = ix.length;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    if (o.fall && (o.companions || o.flowers || o.rings)) { // osobny atlas i rzadsza siatka dla dodatkowych liści
      const aw = 1080, ah = 1280, ap = prog(FULL, ATLAS), af = gl.createFramebuffer(), at = texture(), pal = Array.from({ length: 5 }, (_, i) => o.companionColors[i % o.companionColors.length]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, aw, ah, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, af); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, at, 0); gl.viewport(0, 0, aw, ah);
      gl.useProgram(ap.p); gl.uniform2f(ap.u.uRes, aw, ah); gl.uniform3fv(ap.u.uK, pal.flat().flatMap(hex)); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(af); gl.deleteProgram(ap.p); gl.bindTexture(gl.TEXTURE_2D, at); gl.generateMipmap(gl.TEXTURE_2D);
      const vao = gl.createVertexArray(), v2 = [], i2 = [], mx = 8, my = 12; gl.bindVertexArray(vao); for (let y = 0; y <= my; y++) for (let x = 0; x <= mx; x++) v2.push(x / mx, y / my);
      for (let y = 0; y < my; y++) for (let x = 0; x < mx; x++) { const a = y * (mx + 1) + x, b = a + 1, c = a + mx + 1; i2.push(a, b, c, b, c + 1, c); }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v2), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(i2), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
      Q = { tex: at, vao, count: i2.length, mate: prog(MATE_V, MATE_F), ring: prog(MATE_V, RING_F) };
    }
  }

  // ---------- napis: raz do obrazu ----------
  let inkColor = [1, 0.98, 0.94];
  function printText() {
    if (gl.isContextLost()) return;
    let raw = o.text;
    if (raw == null) { const c = label.cloneNode(true); c.querySelectorAll("br").forEach((b) => b.replaceWith("\n")); raw = c.textContent; }
    const lines = raw.split("\n").map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean).map((s) => (font.upper ? s.toUpperCase() : s));
    const c = document.createElement("canvas"), g = c.getContext("2d"), base = 300;
    const set = (px) => { g.font = `${font.style} ${font.weight} ${px}px ${font.family}`; if ("letterSpacing" in g) g.letterSpacing = -px * 0.02 + "px"; };
    set(base); const wide = Math.max(1, ...lines.map((l) => g.measureText(l).width));
    const px = Math.min(620, (base * 1900) / wide), lead = px * 0.88;
    c.width = 2048; c.height = Math.ceil(lead * (lines.length - 1) + px * 1.36);
    set(px); g.textAlign = "center"; g.fillStyle = "#fff"; lines.forEach((l, i) => g.fillText(l, 1024, px * 0.98 + i * lead));
    const w = (o.textWidth * 1.75 * 2048) / 1900; box = [0.035 * Math.cos(ROLL) + 0.1 * Math.sin(ROLL), -0.035 * Math.sin(ROLL) + 0.1 * Math.cos(ROLL), w, (w * c.height) / c.width]; // środek lekko w prawo i w górę na ekranie
    const m = font.color.match(/[\d.]+/g); if (m) inkColor = m.slice(0, 3).map((x) => x / 255);
    gl.bindTexture(gl.TEXTURE_2D, textTex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    wake();
  }

  // ---------- tor lotu ----------
  const J0 = 0.36, J1 = o.fall ? 1.66 : 1.06, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const slow = (() => { // całka tempa: czas zwolniony wokół zawisu
    const n = 600, t = new Float32Array(n + 1); let s = 0;
    for (let i = 1; i <= n; i++) { const j = J0 + ((i - 0.5) / n) * (1 - J0), d = Math.abs(j - o.slowAt) / o.slowRange; s += d < 1 ? 1 - (1 - o.slowTo) * (0.5 + 0.5 * Math.cos(Math.PI * d)) : 1; t[i] = s; }
    return (j) => { const f = clamp((j - J0) / (1 - J0)) * n, i = Math.min(n - 1, Math.floor(f)); return (t[i] + (t[i + 1] - t[i]) * (f - i)) / t[n]; }; })();
  const mul = (a, b) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[j + 3] + a[i * 3 + 2] * b[j + 6]); return r; };
  const RX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, RY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, RZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const TAN = Math.tan((21 * Math.PI) / 180), ROLL = (-138 * Math.PI) / 180;
  const glide = (j) => (o.fall ? o.glide * clamp((j - 1.24) / (J1 - 1.24)) : 0), LAND = 1.5; // droga wody i chwila lądowania dużego liścia
  let W = 1, H = 1, spinX = 0, spinY = 0, vx = 0, vy = 0, grab = null;
  function pose(p, time) {
    const ar = W / H, j = J0 + p * (J1 - J0), h = slow(j), V = o.fall ? smooth((j - 0.82) / 0.68) : 0;
    const fit = Math.min(1, ar / 0.98), D = 3.1 / (o.size * fit * 2 * TAN); // odległość, przy której blaszka ma zadaną długość
    const u = 1 - Math.pow(1 - clamp(h * 2), 3), e = smooth(h * 2 - 1), k = 2.2 * time, still = 1 - e;
    const unit = 2 * TAN * D;
    let x = (o.center[0] - 0.5) * unit * ar - 9 * (1 - u) + 0.22 * Math.sin(0.61 * k) * (0.4 + 0.6 * still) + 1.1 * e;
    let y = (0.5 - o.center[1]) * unit - 1.5 * (1 - u) + 0.8 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0) + 0.12 * Math.sin(0.43 * k + 1.3) + 0.6 * e;
    if (!o.fall) x += 7 * Math.pow(e, 3);
    const roll = ROLL + 0.07 * Math.sin(0.29 * k + 0.7) + 1.6 * (1 - u) - 0.6 * e, rx = 2.6 * (1 - u) - 0.8 * e * (1 - 0.8 * V) - 0.10, ry = Math.PI * 2 * (1 - u) + 0.9 * e * (1 - 0.8 * V) + 0.12;
    // spadek: coraz dalej od kamery, do wybranego miejsca na ekranie, z obrotami wokół osi poprzecznej
    const dist = D + (23 - D) * V, tx = (o.fallTo[0] - 0.5 + 0.05 * Math.sin(3 * Math.PI * V)) * 2 * TAN * ar, ty = (0.5 - o.fallTo[1] + Math.max(0, glide(j) - glide(LAND))) * 2 * TAN;
    const go = Math.pow(V, 0.62); x = (x / D + (tx - x / D) * go) * dist; y = (y / D + (ty - y / D) * go) * dist;
    const S = smooth(V / 0.72); // obroty kończą się przed lądowaniem, więc ostatni odcinek liść opada tyłem do góry, bez napisu
    let R = mul(RZ(roll), RX(-o.turns * S * Math.PI * 2)); R = mul(mul(RX(rx), RY(ry)), R); R = mul(mul(RX(spinX), RY(spinY)), R);
    const flight = Math.max(1 - u, e);
    return { R, pos: [x, y, -dist], scale: 1 + 0.35 * V, gust: Math.max(Math.sin(Math.PI * clamp(e * 0.9)) * (1 - V * 0.5), (1 - u) * 0.7), flut: (0.3 + 0.7 * flight) * (1 - 0.72 * smooth((V - 0.75) / 0.25)), V, j };
  }

  // ---------- liście i kwiaty, które lądują po drodze ----------
  let mates = [], bigRing = -9, bigWas = false;
  function plant() { // miejsca z zachowaniem odstępów, liczone we współrzędnych wody; chwile lądowania rozłożone do końca trasy
    mates = []; if (!Q) return; const ar = W / H, few = clamp(ar / 1.45, 0.4, 1), nl = Math.round(o.companions * few), nf = Math.round(o.flowers * few), n = nl + nf; let sd = 4711; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const taken = [[o.fallTo[0] * ar, o.fallTo[1] + glide(LAND), 0.26]];
    for (let i = 0; i < n; i++) { const flower = nf > 0 && Math.floor(((i + 1) * nf) / n) > Math.floor((i * nf) / n), land = 1.28 + (J1 - 0.02 - 1.28) * Math.pow((i + 0.5) / n, 0.9), g = glide(land); let best = null, bd = -9;
      for (let t = 0; t < 60; t++) { const x = (0.03 + 0.94 * rnd()) * ar, y = 0.05 + 0.9 * rnd() + g; let d = 9; for (const q of taken) d = Math.min(d, Math.hypot(q[0] - x, q[1] - y) - q[2]); if (d > bd) { bd = d; best = [x, y]; } }
      if (bd < 0.03) continue; // na ciasnym ekranie lepiej mniej liści niż jeden na drugim
      const len = flower ? 0.085 + 0.03 * rnd() : o.companionSize[0] + (o.companionSize[1] - o.companionSize[0]) * rnd(); taken.push([best[0], best[1], len * 0.45]);
      mates.push({ x: best[0], y: best[1], len, wide: flower ? len : len * 0.52, kind: flower ? 5 : i % 5, land, roll: rnd() * 6.283, f: rnd() * 6.283, side: rnd() < 0.5 ? -1 : 1, spin: 1 + rnd(), was: false, ring: -9 }); }
  }
  function ringAt(x, y, r, age, alpha, seed) { if (!o.rings || age <= 0 || age >= 1) return; const u = Q.ring.u; gl.uniform2f(u.uAt, x, y); gl.uniform2f(u.uSize, r * 2, r * 2); gl.uniform1f(u.uAge, age); gl.uniform1f(u.uAlpha, alpha); gl.uniform1f(u.uSeedR, seed); gl.drawElements(gl.TRIANGLES, Q.count, gl.UNSIGNED_SHORT, 0); }
  function drawMates(j, time, over) { // over: tylko te, które jeszcze lecą, nad dużym liściem
    const ar = W / H, g = glide(j); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(Q.vao);
    const at = mates.map((m) => { const a = clamp((j - (m.land - 0.15)) / 0.15), e = 1 - Math.pow(1 - a, 1.7), up = 1 - e; return { m, a, up, x: m.x + m.side * up * 0.34 + Math.sin(time * 0.5 + m.f) * 0.004, y: m.y - g - up * (m.y - g + 0.45) + Math.cos(time * 0.43 + m.f) * 0.004, k: 1 + 2.1 * up * up }; }).filter((q) => q.a > 0 && (over ? q.a < 1 : q.a >= 1));
    if (!over && o.rings) { gl.useProgram(Q.ring.p); const u = Q.ring.u; gl.uniform1f(u.uAr, ar); gl.uniform1f(u.uKind, 0); gl.uniform1f(u.uCurl, 0); gl.uniform3f(u.uTurn, 0, 0, 0); gl.uniform3fv(u.uTint, hex(o.rings));
      for (const { m, x, y } of at) { ringAt(x, y, m.len * 1.15, (time - m.ring) / 1.9, 0.62, m.f); const c = (time + m.f * 3) % 9; ringAt(x, y, m.len * 0.85, c / 2.6, 0.2, m.f + 3); } // co kilka sekund słaby krąg od kołysania
      if (j >= LAND) ringAt(o.fallTo[0] * ar, o.fallTo[1] - (g - glide(LAND)), 0.28, (time - bigRing) / 2.6, 0.75, 1.7); }
    gl.useProgram(Q.mate.p); const u = Q.mate.u; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, Q.tex); gl.uniform1i(u.uAtlas, 0); gl.uniform1f(u.uAr, ar);
    for (const shade of [1, 0]) for (const { m, a, up, x, y, k } of at) { const t = up * up * 7 * m.spin * m.side; gl.uniform1f(u.uKind, m.kind); gl.uniform1f(u.uCurl, m.kind === 5 ? 0.02 : 0.10 + 0.05 * Math.sin(time * 0.8 + m.f) + up * 0.35);
      gl.uniform3f(u.uTurn, m.roll + up * 2.2 * m.side + 0.05 * Math.sin(time * 0.37 + m.f), t, up * up * 3.1 * m.spin); const off = shade ? 0.008 + up * 0.20 : 0; gl.uniform2f(u.uAt, x + off * 0.7, y + off); gl.uniform2f(u.uSize, m.wide * (shade ? 1 : k), m.len * (shade ? 1 : k)); gl.uniform1f(u.uShade, shade ? 0.42 * (1 - up * 0.8) : 0); gl.uniform1f(u.uSoft, up * up * (shade ? 2 : 2.6)); gl.uniform1f(u.uAlpha, 1); gl.drawElements(gl.TRIANGLES, Q.count, gl.UNSIGNED_SHORT, 0); }
    gl.bindVertexArray(null); gl.enable(gl.DEPTH_TEST);
  }

  function draw(time) {
    if (gl.isContextLost()) return;
    const s = pose(cur, time), R = s.R, a = (o.textAngle * Math.PI) / 180 - ROLL;
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const water = Q && s.j > 1.1; // chwile dotknięcia wody uruchamiają kręgi, przy cofaniu liście wzlatują z powrotem
    if (water) { for (const m of mates) { const on = s.j >= m.land; if (on && !m.was) m.ring = time; m.was = on; } const on = s.j >= LAND - 0.02; if (on && !bigWas) bigRing = time; bigWas = on; drawMates(s.j, time, false); }
    gl.useProgram(P.p);
    gl.uniformMatrix3fv(P.u.uRot, true, R); gl.uniform3fv(P.u.uPos, s.pos); gl.uniform1f(P.u.uScale, s.scale); gl.uniform1f(P.u.uFoc, 1 / TAN); gl.uniform1f(P.u.uAr, W / H);
    gl.uniform1f(P.u.uTime, time); gl.uniform1f(P.u.uGust, s.gust); gl.uniform1f(P.u.uFlut, s.flut);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, leafTex); gl.uniform1i(P.u.uLeaf, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, textTex); gl.uniform1i(P.u.uText, 1); gl.activeTexture(gl.TEXTURE0);
    gl.uniform3fv(P.u.uInk, inkColor); gl.uniform4fv(P.u.uBox, box); gl.uniform2f(P.u.uDir, Math.cos(a), Math.sin(a)); gl.uniform1f(P.u.uShow, o.show);
    if (Q && s.V > 0.55) { const h = 1 - s.V, q = s.pos, k = -q[2] * 2 * TAN; gl.disable(gl.DEPTH_TEST); gl.uniform1f(P.u.uShade, 0.45 * smooth((s.V - 0.55) / 0.4)); gl.uniform3f(P.u.uPos, q[0] + (0.010 + h * 0.3) * k, q[1] - (0.014 + h * 0.4) * k, q[2]); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0); gl.uniform3fv(P.u.uPos, q); gl.enable(gl.DEPTH_TEST); }
    gl.uniform1f(P.u.uShade, 0); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    if (water) drawMates(s.j, time, true);
    if (o.onProgress && told !== cur) { told = cur; o.onProgress(cur, s.V, glide(s.j)); }
  }

  // ---------- pętla i postęp ----------
  const HOVER = (o.slowAt - J0) / (J1 - J0);
  let target = reduce ? HOVER : 0, cur = target, told = -1, raf = 0, last = 0, clock = 0, visible = true, dead = false;
  function readScroll() {
    if (!o.track || reduce) return;
    const r = o.track.getBoundingClientRect(), way = r.height - innerHeight * (1 + o.hold);
    target = clamp(-r.top / Math.max(1, way)); wake();
  }
  function frame(now) {
    raf = 0; if (dead) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    cur += (target - cur) * (1 - Math.exp(-o.follow * dt)); if (Math.abs(target - cur) < 1e-5) cur = target;
    if (!reduce) clock += dt;
    if (!grab) { // powrót po puszczeniu: sprężyna, ok. sekundy
      vx += (-26 * spinX - 6.5 * vx) * dt; vy += (-26 * spinY - 6.5 * vy) * dt; spinX += vx * dt; spinY += vy * dt; }
    draw(clock);
    if (visible && !document.hidden && !reduce) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && !dead && visible) raf = requestAnimationFrame(frame); }
  function layout() {
    const r = root.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    const k = Math.min(devicePixelRatio || 1, 2); W = canvas.width = Math.round(r.width * k); H = canvas.height = Math.round(r.height * k);
    plant(); readScroll(); wake();
  }

  // ---------- zdarzenia ----------
  const onDown = (e) => { if (!o.drag || reduce || e.pointerType === "touch" || e.button) return; grab = [e.clientX, e.clientY, spinX, spinY]; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; e.preventDefault(); };
  const onMove = (e) => { if (!grab) return; spinY = grab[3] + (e.clientX - grab[0]) * 0.008; spinX = grab[2] + (e.clientY - grab[1]) * 0.008; vx = vy = 0; wake(); };
  const onUp = () => { grab = null; canvas.style.cursor = o.drag && !reduce ? "grab" : ""; const T = Math.PI * 2; spinX -= Math.round(spinX / T) * T; spinY -= Math.round(spinY / T) * T; };
  const onVis = () => { last = 0; wake(); }, onLost = (e) => e.preventDefault(), onBack = () => { initGL(); plant(); printText(); };
  canvas.addEventListener("pointerdown", onDown); canvas.addEventListener("pointermove", onMove); canvas.addEventListener("pointerup", onUp); canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  addEventListener("scroll", readScroll, { passive: true }); document.addEventListener("visibilitychange", onVis);
  const ro = new ResizeObserver(layout); ro.observe(root);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; last = 0; if (visible) { readScroll(); wake(); } }); io.observe(root);
  initGL(); layout(); cur = target; onUp(); printText();
  if (document.fonts && document.fonts.load) document.fonts.load(`${font.style} ${font.weight} 60px ${font.family}`, o.text || label.textContent).then(() => { if (!dead) printText(); }).catch(() => {});

  return {
    hover: HOVER, // postęp, przy którym liść zawisa
    setProgress(p, now) { target = clamp(p); if (now) cur = target; wake(); },
    setText(t) { o.text = t; if (label) label.textContent = t.replace(/\n/g, " "); printText(); },
    redraw: printText, // po zmianie treści elementu z napisem
    destroy() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener("scroll", readScroll); document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); root.style.position = hadPos;
      if (label) { if (labelStyle === null) label.removeAttribute("style"); else label.setAttribute("style", labelStyle); }
      st.dataset.uses = +st.dataset.uses - 1; if (+st.dataset.uses <= 0) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { leafLetter };
```

---

## Animacja 09: Panel zamieniający obraz w akwarelę

**Co znajduje się na animacji:** Po kliknięciu przycisku z plusem prawa strona ekranu zamienia się w czysty papier, a na nim pojawia się tekst. Sama scena po lewej zmienia się w akwarelę: kolory układają się w plamy z ciemniejszym brzegiem, a przy papierze farba się rozpływa i znika. Zamknięcie cofa farbę w prawo.

**Jak to jest zrobione:** Ostatni krok rysowania strony dzieli gotowy obraz na cztery warstwy farby. Każda ma własny, poszarpany szumem brzeg, który cofa się w innym momencie. Kolory są liczone jak farba na papierze, więc cieńsza warstwa przepuszcza więcej papieru.

**Gdzie pasuje:** Przejścia, Tło i kursor

**Parametry odczytane z oryginału:** Otwarcie 1 s z krzywą cubic-bezier(0.3, 0, 0.08, 1), zamknięcie 0,65 s. Tekst po 0,35 s przez 0,6 s, przesunięcie 14 px, znika w 0,2 s. Panel ma 547 px. Papier #f3ecdf w kodzie, na ekranie #f6f6f1, ziarno 0,11, brzegi plam w odległościach 0,55, 0,34, 0,15 i 0,02 wysokości ekranu. Ruch sceny zwalnia do 15%, a obraz przesuwa się o połowę szerokości panelu.

**Gotowy komponent:** `akwarela-panel.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="scena" style="position:relative;height:100vh;overflow:hidden">
  <button data-wc-open>Czytaj więcej</button>
  <aside data-wc-panel><button data-wc-close>Zamknij</button><h2>Tytuł</h2><p>Treść panelu.</p></aside>
</section>
<script src="akwarela-panel.js"></script>
<script>watercolorPanel(document.getElementById("scena"), { source: "zdjecie.jpg" });</script>
```

**Kod pliku `akwarela-panel.js`:**

```js
/**
 * Akwarela z panelem
 * Kliknięcie otwiera panel z tekstem, a scena obok zamienia się w akwarelę: farba układa się w plamy
 * z ciemniejszym brzegiem i rozpływa się w papier, na którym stoi tekst. Zamknięcie zsuwa papier w prawo.
 *
 * Użycie:
 *   <section id="scena" style="position:relative;height:100vh;overflow:hidden">
 *     <button data-wc-open>Czytaj więcej</button>
 *     <aside data-wc-panel><button data-wc-close>Zamknij</button><h2>Tytuł</h2><p>Treść panelu.</p></aside>
 *   </section>
 *   <script src="akwarela-panel.js"></script>
 *   <script>watercolorPanel(document.getElementById("scena"), { source: "zdjecie.jpg" });</script>
 *
 * Obraz sceny podajesz w opcji `source`. Może to być: adres zdjęcia, <img>, <canvas>, <video>, ImageBitmap
 * albo funkcja (ctx, w, h, czas) rysująca każdą klatkę na zwykłym płótnie 2D. Czas dla funkcji zwalnia przy otwartym
 * panelu do 15%. Zdjęcie jest kadrowane jak przy object-fit: cover. Gdy otwierasz stronę prosto z dysku (file://),
 * przeglądarka nie odda zdjęcia z pliku karcie graficznej: podaj wtedy płótno, ImageBitmap albo data URI.
 *
 * Wymagany układ: w sekcji musi być element [data-wc-panel]. [data-wc-open] otwiera, [data-wc-close] zamyka, można
 * mieć ich kilka. Klawisz Escape też zamyka. Elementy z atrybutem data-wc-fade gasną, gdy panel jest otwarty
 * (np. nawigacja albo sam przycisk). Płótno dokładane jest pod treść sekcji, tło sekcji będzie zasłonięte.
 * Panel domyślnie stoi po prawej, ma 547 px i przezroczyste tło (papier maluje płótno). Szerokość zmieniasz w swoim CSS:
 * farba sama kończy się tam, gdzie zaczyna się panel. Długa treść przewija się wewnątrz panelu.
 * Gdy sekcja jest węższa niż 720 px, a panel ma zwykłą szerokość, papier zakrywa ją prawie całą.
 * Bez WebGL2 scena zostaje zwykłym obrazem, a panel dostaje jednolite tło. Przy „ogranicz ruch” stany zmieniają się od razu.
 *
 * Mechanizm: obraz przeliczany jest na gęstość farby, C = -ln(kolor / papier). Farbę kładą cztery glazury, każda ma własny,
 * poszarpany szumem brzeg, który cofa się w innym momencie, a na brzegu zbiera się pigment. Cieńsza farba przepuszcza papier.
 *
 * Zależności: brak. Jeden plik, jeden kontekst WebGL.
 */
function watercolorPanel(root, options) {
  const o = Object.assign(
    {
      source: null, // obraz sceny: adres, <img>, <canvas>, <video>, ImageBitmap albo funkcja (ctx, w, h, czas)
      paper: "#f6f5f0", // kolor papieru (w kodzie oryginału #f3ecdf, na ekranie wychodzi jaśniejszy)
      openTime: 1, // sekundy otwierania
      closeTime: 0.65, // sekundy zamykania
      stops: [0.55, 0.34, 0.15, 0.02], // gdzie kończą się cztery glazury, w wysokościach sekcji od panelu
      delays: [0.09, 0.06, 0.03, 0], // opóźnienia glazur (część otwierania)
      tide: 0.43, // ciemny brzeg plamy
      blooms: 0.55, // jasne rozlewiska przy brzegach
      grain: 0.11, // ziarno papieru w farbie
      sharpen: 1, // rozwodnione obwódki na styku kolorów, 0 wyłącza
      pace: 0.15, // tempo czasu sceny przy otwartym panelu
      shift: 0.5, // o ile szerokości panelu przesuwa się scena w lewo
      maxWidth: 1800, // górna granica szerokości obrazu w pikselach
      onChange: null, // funkcja (otwarty) po każdej zmianie
    },
    options || {}
  );
  const panel = root && root.querySelector("[data-wc-panel]");
  if (!panel) { console.warn("akwarela-panel: w sekcji brakuje elementu z atrybutem data-wc-panel."); return null; }
  if (!o.source) console.warn("akwarela-panel: podaj obraz sceny w opcji source, inaczej zobaczysz sam papier.");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- style (zawsze słabsze od stylów strony) ----------
  let st = document.getElementById("wcp-style");
  if (!st) {
    st = document.createElement("style"); st.id = "wcp-style"; st.dataset.uses = "0";
    st.textContent = `:where(.wcp-root){position:relative;overflow:hidden;isolation:isolate}
:where(.wcp-canvas){position:absolute;inset:0;width:100%;height:100%;z-index:-1;display:block;pointer-events:none}
:where([data-wc-panel]){position:absolute;top:0;right:10px;bottom:0;width:min(547px,100% - 20px);box-sizing:border-box;padding:clamp(20px,3.9vw,55px);overflow-y:auto;overscroll-behavior:contain;color:#38322a;z-index:2}
:where([data-wc-panel][data-state="closed"]){pointer-events:none}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;
  root.classList.add("wcp-root");
  const canvas = document.createElement("canvas");
  canvas.className = "wcp-canvas"; canvas.setAttribute("aria-hidden", "true");
  root.insertBefore(canvas, root.firstChild);

  // ---------- obraz sceny na płótnie 2D ----------
  const scene = document.createElement("canvas"), sx = scene.getContext("2d");
  let src = o.source, W = 1, H = 1, dirty = true, dead = false;
  if (typeof src === "string") {
    const im = new Image(); im.decoding = "async"; if (!/^(data|blob):/.test(src)) im.crossOrigin = "anonymous";
    im.onload = () => { dirty = true; wake(); };
    im.onerror = () => console.warn("akwarela-panel: nie udało się wczytać obrazu " + String(o.source).slice(0, 80));
    im.src = src; src = im;
  }
  const isFn = typeof src === "function", isVideo = src instanceof HTMLVideoElement;
  const live = isFn || isVideo;
  if (src instanceof HTMLImageElement && !src.complete) src.addEventListener("load", () => { dirty = true; wake(); }, { once: true });
  function paintScene(time) {
    if (isFn) { sx.setTransform(1, 0, 0, 1, 0, 0); src(sx, scene.width, scene.height, time); return true; }
    if (!src) return false;
    const w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height;
    if (!w || !h) return false;
    const k = Math.max(scene.width / w, scene.height / h);
    sx.drawImage(src, (scene.width - w * k) / 2, (scene.height - h * k) / 2, w * k, h * k);
    return true;
  }

  // ---------- shadery ----------
  const VERT = `#version 300 es
  void main(){ vec2 a = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(a * 2. - 1., 0., 1.); }`;
  const NOISE = `
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y) * 2. - 1.; }
    float fbm(vec2 p, int n){ float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
  `;
  // 1. Brzegi czterech glazur, liczone raz. Współrzędne: odległość od papieru (x) i wysokość (y), w wysokościach sekcji.
  const EDGES = `#version 300 es
  precision highp float; out vec4 o; uniform vec2 uRes;${NOISE}
  float edge(vec2 q, float s, float amp, float seed){
    q += seed * 7.31;
    vec2 w = vec2(noise(q * s * 1.6), noise(q * s * 1.6 + 5.2)) * (1.6 / s) * .16;
    float wander = fbm((q + w) * s, 3) * 1.7;                                      // powolna wędrówka brzegu
    float runs = pow(abs(noise(vec2(q.x * s * 1.1, q.y * s * 2.6) + 3.)), 2.9) * 1.2 * 2.;   // zacieki
    float isl = noise((q + w * 2.) * 4. + seed) * .43;                                  // wyspy
    float patchy = .35 + .65 * smoothstep(-.3, .5, noise(q * 3. + 8.));
    float fray = 0., a = .5; vec2 f = q * 5.; for (int i = 0; i < 6; i++) { fray += a * noise(f); f = f * 1.9 + 3.1; a *= .62; }
    return amp * (wander + runs + isl) + .074 * fray * patchy; }
  void main(){ vec2 q = gl_FragCoord.xy / uRes * vec2(2.4, 1.);
    o = vec4(edge(q, .9, .20, 1.), edge(q, 1.7, .15, 2.), edge(q, 2.8, .11, 3.), edge(q, 3.9, .05, 4.)); }`;
  // 2. Papier i mokre plamy, też raz: ziarno, rozlewiska, dwa kanały płynięcia
  const PAPER = `#version 300 es
  precision highp float; out vec4 o; uniform vec2 uRes;${NOISE}
  void main(){ vec2 q = gl_FragCoord.xy / uRes * vec2(2.4, 1.);
    float tooth = fbm(q * 150., 3) + .55 * noise(q * 420.) + .3 * fbm(q * vec2(40., 52.), 2);
    vec2 w = vec2(fbm(q * 6., 4), fbm(q * 6. + 4., 4)) * .22;
    float bloom = noise((q + w) * 7.) * .62 + noise((q + w * .7) * 15. + 4.) * .3 + .1 * noise(q * 44.);
    o = vec4(tooth, bloom, fbm(q * 1.9 + 2., 6), fbm(q * 2.3 + 11., 6)); }`;
  // 3. Obraz
  const DRAW = `#version 300 es
  precision highp float; out vec4 o;
  uniform sampler2D uScene, uEdge, uPaper; uniform vec2 uRes; uniform vec3 uCol; uniform vec4 uStop, uDelay;
  uniform float uL, uP, uShift, uTime, uTide, uBloom, uGrain, uSharp, uPx;
  const vec3 LUM = vec3(.299, .587, .114);
  vec3 dens(vec2 uv){ return -log(clamp(texture(uScene, uv).rgb / uCol, .035, 1.13)); }                 // gęstość farby
  float steps(float d){ float q = d / .55, f = fract(q); return (floor(q) + smoothstep(.38, .62, f)) * .55; }
  void main(){
    vec2 uv = gl_FragCoord.xy / uRes; float ar = uRes.x / uRes.y;
    vec2 s = vec2(uv.x + uShift, uv.y);
    if (uP <= 0.) { o = vec4(texture(uScene, s).rgb, 1.); return; }
    float u = (uL - uv.x) * ar;                                        // odległość od papieru, w lewo dodatnia
    vec2 nq = vec2(u, uv.y) / vec2(2.4, 1.), pq = vec2(uv.x * ar, uv.y) / vec2(2.4, 1.);
    vec4 pa = texture(uPaper, pq), pn = texture(uPaper, nq * .8 + .07);
    vec2 creep = .010 * vec2(sin(uTime * 1.2 + pn.z * 9.), cos(uTime * .97 + pn.w * 9.));    // mokra farba lekko pełznie
    vec4 n = texture(uEdge, nq + creep);
    vec4 on = smoothstep(uDelay, vec4(.66), vec4(uP));
    float ap = smoothstep(0., .2, uP), near = pow(clamp(1. - u / .6, 0., 1.), 3.);

    // malarsko: im bliżej papieru, tym mocniej; daleko zostaje prawie zwykły obraz
    float far = 1. - smoothstep(.6, 1.05, u);
    float sty = ap * mix(.42, 1., far) * on.x;
    vec2 wob = pn.zw * vec2(1. / ar, 1.) * .012 * sty;                   // kształty lekko spływają z wodą
    vec2 px = uPx / uRes;
    vec3 C = dens(s + wob), M = C, B = C;
    if (sty > .01) { // farba zbiera się w gładkie plamy: z czterech sąsiednich pól bierzemy to najbardziej jednolite
      float r = mix(.75, 1.35, far), best = 1e9; B = vec3(0.);
      for (int q = 0; q < 4; q++) { vec2 sg = vec2(q < 2 ? -1. : 1., (q & 1) == 0 ? -1. : 1.) * px * r; vec3 m = vec3(0.), v = vec3(0.);
        for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { vec3 k = dens(s + wob + (vec2(x, y) + .2) * sg); m += k; v += k * k; }
        m /= 16.; B += m * .25; float w = dot(abs(v / 16. - m * m), vec3(1.)); if (w < best) { best = w; M = m; } } }
    vec3 S = mix(C, M, .74);
    // miejscami, na styku dwóch mokrych kolorów, zostaje rozwodniona obwódka w barwie samej farby
    float place = smoothstep(.02, .34, pn.y + .55 * pn.z), rimW = uSharp * place * smoothstep(.40, 1.30, length(M - B)) * step(dot(B, LUM), dot(M, LUM) + .02);
    S *= 1. - .55 * clamp(rimW, 0., 1.);
    float d = max(dot(S, LUM), 0.) + 1e-3, dn = d + pn.z * .34 + pn.w * .12;       // próg schodka faluje, stąd plamy zamiast pasów
    float q = fract(dn / .55), seam = exp(-pow((q - .5) / .075, 2.)) * smoothstep(.05, .3, d);
    float pd = max(0., d + (steps(dn) - dn) * smoothstep(.02, .35, d));
    S *= mix(1., pd / d, .55); S *= 1. + .16 * seam;
    C = mix(C, S * mix(1., .70, 1. - smoothstep(.35, 1.0, u)), sty);           // przy papierze farba jest rozwodniona: czerwień różowieje, pomarańcz żółknie

    // cztery glazury
    float amt = 0., bl = 0.;
    for (int i = 0; i < 4; i++) {
      float e = u - on[i] * (n[i] + uStop[i]);
      float w = mix(.0045, .30, near) + .10 * (1. - on[i]);
      float cov = smoothstep(-w, w, e);
      float t = exp(-max(e, 0.) / .018) * smoothstep(-w * .5, w * .5, e) * uTide * on[i] * (1. - near);
      t += exp(-max(e, 0.) / .004) * smoothstep(-.002, .001, e) * uTide * .55 * on[i] * (1. - near);  // cienka, ostra kreska pigmentu
      amt += .25 * (cov + t * 1.5);
      bl = max(bl, exp(-abs(e - .05) / .08) * on[i]);
    }
    float soft = pow(clamp(u / .85, 0., 1.), .92);
    amt = mix(amt, soft * (1. + (amt - 1.) * .5), .45 * on.w);
    // rozlewiska: jaśniejszy środek i ciemniejsza obwódka
    float b = smoothstep(.20, .36, pn.y), rim = b * (1. - smoothstep(.36, .46, pn.y));
    amt *= 1. - uBloom * (b - rim * .75) * bl * .75;
    // przy samym papierze farba rozchodzi się w włóknach i znika
    float fade = u - .26 * n.z - .30 * n.w + .05 * pn.y;
    amt *= mix(1., smoothstep(-.02, .30, fade) * smoothstep(-.005, .12, u), ap);
    amt *= 1. + pa.x * uGrain * 1.7 * ap * mix(.35, 1., smoothstep(1.4, .2, u)) + pn.w * .16 * sty;

    vec3 c = uCol * exp(-C * max(amt, 0.));
    c = mix(texture(uScene, s).rgb, c, ap);
    c *= 1. + pa.x * .007 * ap;                                               // faktura samego papieru
    o = vec4(c, 1.); }`;

  let gl = null, P = null, tex = null;
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  function initGL() {
    gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!gl) return false;
    const comp = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const prog = (f) => { const p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
    const float = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
    const texture = (wrap) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); return t; };
    const bake = (f, w, h) => { const t = texture(gl.MIRRORED_REPEAT), p = prog(f), fb = gl.createFramebuffer();
      if (float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.viewport(0, 0, w, h); gl.useProgram(p.p); gl.uniform2f(p.u.uRes, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteProgram(p.p); return t; };
    tex = { edge: bake(EDGES, 1920, 800), paper: bake(PAPER, 2160, 900), scene: texture(gl.MIRRORED_REPEAT) };
    P = prog(DRAW);
    return true;
  }
  let ok = initGL();
  if (!ok) { // zapas: zwykłe płótno 2D i panel z tłem
    canvas.remove(); scene.className = "wcp-canvas"; scene.setAttribute("aria-hidden", "true"); root.insertBefore(scene, root.firstChild);
  }

  // ---------- rozmiar ----------
  const show = ok ? canvas : scene;
  let left = 0.6, panelW = 547;
  function layout() {
    const r = root.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    const k = Math.min(window.devicePixelRatio || 1, 2, o.maxWidth / r.width) || 1;
    const w = Math.round(r.width * k), h = Math.round(r.height * k);
    if (w !== W || h !== H) { W = w; H = h; scene.width = w; scene.height = h; if (ok) { canvas.width = w; canvas.height = h; } }
    left = Math.max(0, panel.offsetLeft / r.width); panelW = panel.offsetWidth / r.width; // offsetLeft nie widzi przesunięcia z animacji
    dirty = true; wake();
  }

  // ---------- stan i ruch ----------
  const bezier = (x1, y1, x2, y2) => (x) => { // zwykła krzywa cubic-bezier, rozwiązana połowieniem
    if (x <= 0) return 0; if (x >= 1) return 1;
    let a = 0, b = 1, t = x; const f = (p1, p2, q) => 3 * (1 - q) * (1 - q) * q * p1 + 3 * (1 - q) * q * q * p2 + q * q * q;
    for (let i = 0; i < 22; i++) { t = (a + b) / 2; if (f(x1, x2, t) < x) a = t; else b = t; }
    return f(y1, y2, t); };
  const slide = bezier(0.3, 0, 0.08, 1), reveal = "cubic-bezier(.23,1,.32,1)";
  let opened = false, k = 0, leaving = 0, from = 0, t0 = 0, moving = false;
  let clock = 0, pace = 1, last = 0, raf = 0, visible = true;
  const fades = () => [...root.querySelectorAll("[data-wc-fade]")];
  const saved = new Map();
  const keep = (el) => { if (!saved.has(el)) saved.set(el, el.getAttribute("style")); };
  function dress(now) { // wygląd treści panelu i elementów, które gasną
    const quick = reduce || now;
    keep(panel); panel.dataset.state = opened ? "open" : "closed"; panel.inert = !opened;
    if (!ok) { panel.style.background = o.paper; }
    panel.style.transition = quick ? "none" : opened ? `opacity .6s ${reveal} .35s, transform .6s ${reveal} .35s` : "opacity .2s ease-out, transform .2s ease-out";
    panel.style.opacity = opened ? 1 : 0; panel.style.transform = opened ? "none" : "translateX(14px)";
    for (const el of fades()) { keep(el); el.inert = opened;
      el.style.transition = quick ? "none" : opened ? "opacity .4s ease-out" : "opacity .5s ease-out .35s"; el.style.opacity = opened ? 0 : ""; }
    root.querySelectorAll("[data-wc-open]").forEach((b) => b.setAttribute("aria-expanded", String(opened)));
  }
  let backTo = null;
  function set(next, byUser) {
    if (next === opened || dead) return;
    const L = edgeAt(); opened = next; // przerwany ruch rusza dalej z miejsca, w którym jest papier
    if (opened) from = k = Math.max(0, Math.min(1, (1 - L) / Math.max(0.01, 1 - left)));
    if (opened) { panel.scrollTop = 0; leaving = 0; backTo = document.activeElement; }
    t0 = performance.now(); moving = true;
    if (reduce) { k = opened ? 1 : 0; leaving = 0; moving = false; pace = opened ? o.pace : 1; }
    dress(); dirty = true; wake();
    const x = panel.querySelector("[data-wc-close]");
    if (opened && byUser && x) setTimeout(() => opened && x.focus({ preventScroll: true }), 40);
    else if (!opened && byUser && backTo && backTo.focus && root.contains(backTo)) setTimeout(() => backTo.focus({ preventScroll: true }), 40);
    if (o.onChange) o.onChange(opened);
  }

  const farEdge = () => 1 + (0.95 * H) / W; // przy zamykaniu papier wyjeżdża tak daleko, żeby zabrać wszystkie glazury
  function edgeAt() { const L = 1 + (left - 1) * k; return opened ? L : L + (farEdge() - L) * leaving; }
  function draw() {
    if (!ok || gl.isContextLost()) return;
    const L = edgeAt();
    const p = opened ? k : k * (1 - Math.max(0, leaving - 0.86) / 0.14);
    const sh = panelW * o.shift * (opened ? k : k * (1 - leaving));
    gl.viewport(0, 0, W, H); gl.useProgram(P.p);
    const bind = (i, name, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P.u[name], i); };
    bind(0, "uScene", tex.scene); bind(1, "uEdge", tex.edge); bind(2, "uPaper", tex.paper);
    gl.uniform2f(P.u.uRes, W, H); gl.uniform3fv(P.u.uCol, hex(o.paper)); gl.uniform4fv(P.u.uStop, o.stops); gl.uniform4fv(P.u.uDelay, o.delays);
    gl.uniform1f(P.u.uL, L); gl.uniform1f(P.u.uP, p); gl.uniform1f(P.u.uShift, sh); gl.uniform1f(P.u.uTime, reduce ? 0 : last / 1000);
    gl.uniform1f(P.u.uTide, o.tide); gl.uniform1f(P.u.uBloom, o.blooms); gl.uniform1f(P.u.uGrain, o.grain); gl.uniform1f(P.u.uSharp, o.sharpen);
    gl.uniform1f(P.u.uPx, H / 900);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function upload() {
    if (!ok || gl.isContextLost()) return;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.scene); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene); }
    catch (e) { console.warn("akwarela-panel: przeglądarka nie pozwala użyć tego obrazu w WebGL (inna domena albo plik z dysku). Podaj płótno, ImageBitmap albo data URI."); ok = false; canvas.replaceWith(scene); scene.className = "wcp-canvas"; dress(true); }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
  function frame(now) {
    raf = 0; if (dead) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    if (moving) {
      const t = (now - t0) / 1000 / (opened ? o.openTime : o.closeTime), e = slide(Math.min(1, t));
      if (opened) k = from + (1 - from) * e; else leaving = e;
      if (t >= 1) { moving = false; if (!opened) { k = 0; leaving = 0; } }
    }
    pace += ((opened ? o.pace : 1) - pace) * (1 - Math.exp(-6 * dt));
    if (!reduce) clock += dt * pace;
    if (live || dirty) { if (paintScene(clock)) { upload(); dirty = false; } }
    draw();
    if (visible && !document.hidden && !reduce && (live || moving || opened)) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && !dead && visible) raf = requestAnimationFrame(frame); }

  // ---------- zdarzenia ----------
  const onClick = (e) => { if (e.target.closest("[data-wc-close]")) set(false, true); else if (e.target.closest("[data-wc-open]")) set(!opened, true); };
  const onKey = (e) => { if (e.key === "Escape" && opened) set(false, true); };
  const onVis = () => { last = 0; wake(); };
  const onLost = (e) => { e.preventDefault(); };
  const onBack = () => { ok = initGL(); dirty = true; wake(); };
  root.addEventListener("click", onClick); document.addEventListener("keydown", onKey); document.addEventListener("visibilitychange", onVis);
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  const ro = new ResizeObserver(layout); ro.observe(root); ro.observe(panel);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; last = 0; if (visible) wake(); }); io.observe(root);
  dress(true); layout();

  return {
    open: () => set(true),
    close: () => set(false),
    toggle: () => set(!opened),
    get isOpen() { return opened; },
    setSource(next) { src = next; dirty = true; wake(); }, // inny obraz tego samego rodzaju (img, canvas, ImageBitmap)
    refresh() { dirty = true; wake(); }, // po zmianie treści płótna podanego jako source
    destroy() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      root.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      if (gl) { const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); }
      canvas.remove(); scene.remove(); root.classList.remove("wcp-root");
      for (const [el, s] of saved) { el.inert = false; if (s === null) el.removeAttribute("style"); else el.setAttribute("style", s); }
      delete panel.dataset.state;
      st.dataset.uses = +st.dataset.uses - 1; if (+st.dataset.uses <= 0) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { watercolorPanel };
```

---

## Animacja 10: Rysunkowa woda z liśćmi

**Co znajduje się na animacji:** Ciemnozielona woda namalowana płaskimi plamami, po której wędruje jasna siatka światła. Kursor zostawia na niej ślad, a kliknięcie rozchodzi się kręgami. Liście spadają z góry na powierzchnię, a potem odsuwają się od kursora i kołyszą na falach.

**Jak to jest zrobione:** Na karcie graficznej działa mała siatka fal, w której każdy punkt dąży do średniej sąsiadów. Jej nachylenie wygina rysunek wody złożony z komórek i kilku plam koloru o ostrych brzegach. Liście to osobne obrazki na sprężynach, popychane przez kursor i kręgi.

**Gdzie pasuje:** Tło i kursor, Hero

**Parametry odczytane z oryginału:** Siatka fal 512 na 512, 60 kroków na sekundę, tłumienie 0,956. Ślad kursora od prędkości 1, pełny przy 6 jednostkach na sekundę. Druga kropla po 0,3 s z połową siły. Liście: 24 sztuki i 9 kwiatów, lądowanie między 1,3 a 2,07 sekcji, promień kursora 2,25, sprężyna 2,6, tłumienie 0,5, fala 4,2 na sekundę. Kolory od #044d3e przez #459f4c do #f9f2bc.

**Gotowy komponent:** `staw-rysunkowy.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="staw" style="position:relative;height:100vh">
  <h1 data-pond-avoid style="margin:0;padding:8vh 8vw;color:#fff;width:max-content">Twoja treść</h1>
</section>
<script src="staw-rysunkowy.js"></script>
<script>pondWater(document.getElementById("staw"));</script>
```

**Kod pliku `staw-rysunkowy.js`:**

```js
/**
 * Staw rysunkowy
 * Ciemnozielona woda jak malowana farbą, z jasną siatką światła. Kursor zostawia na niej ślad, kliknięcie puszcza kręgi, a z góry spadają liście.
 *
 * Użycie:
 *   <section id="staw" style="position:relative;height:100vh">
 *     <h1 data-pond-avoid style="margin:0;padding:8vh 8vw;color:#fff;width:max-content">Twoja treść</h1>
 *   </section>
 *   <script src="staw-rysunkowy.js"></script>
 *   <script>pondWater(document.getElementById("staw"));</script>
 *
 * Sekcja musi mieć wysokość. Komponent wkłada do niej jedno płótno WebGL2 pod całą treść, więc tekst, przyciski i linki zostają
 * na wierzchu i działają. Woda jest nieprzezroczysta: tło sekcji nie prześwituje. Liście kładą się z dala od elementów
 * z atrybutem data-pond-avoid (nagłówek, przycisk).
 *
 * Liście spadają same, gdy sekcja pierwszy raz wejdzie na ekran. Chcesz sterować tym przewijaniem: daj autoplay: false i wołaj
 * setProgress(0..1), a przy cofaniu liście wzlatują z powrotem. drop() odtwarza spadanie od nowa, splash(x, y) puszcza krąg w punkcie w px.
 *
 * Mechanizm: mała siatka wysokości liczy fale, każdy punkt dąży do średniej sąsiadów. Nachylenie fal wygina rysunek wody złożony
 * z komórek i plam o ostrych brzegach. Każdy liść to obrazek na sprężynie: kursor i kręgi go odpychają, potem wraca na swoje miejsce.
 *
 * Bez WebGL2 zostaje ciemnozielone tło i Twoja treść. Przy „ogranicz ruch” widać nieruchomą wodę z liśćmi na miejscach.
 * Na telefonie działa przesuwanie palcem w poziomie, pionowe przesunięcie przewija stronę. Jedna sekcja = jeden kontekst WebGL.
 *
 * Zależności: brak. Jeden plik.
 */
function pondWater(root, options) {
  const o = Object.assign(
    {
      deep: ["#0a3e36", "#0d5243", "#13634b"], // woda: cień (lewa strona), środek, słońce (prawy górny róg)
      lace: ["#1f7e47", "#5fbb4c", "#a6cd60"], // siatka światła: cień, środek, słońce
      leaves: 24, // ile liści (na wąskim ekranie odpowiednio mniej)
      flowers: 9, // ile białych kwiatów
      autoplay: true, // liście spadają same po wejściu sekcji na ekran; false = sterujesz przez setProgress()
      landing: 4.2, // ile sekund trwa spadanie wszystkich liści
      drops: true, // liść przy dotknięciu wody robi mały krąg
      visibleUnits: 22.5, // skala rysunku: ile jednostek mieści wysokość sekcji (mniej = większe oczka siatki, liście i fale)
      speed: 1, // tempo wody
      maxDpr: 1.5, // górna granica gęstości obrazu; mniej = lżej dla karty
    },
    options || {}
  );
  if (!root) { console.warn("pondWater: nie ma elementu, do którego mam włożyć wodę."); return null; }
  // ---------- style, które zawsze przegrywają ze stylami strony ----------
  let style = document.getElementById("pond-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "pond-style";
    style.textContent = `:where(.pond-root){position:relative;overflow:hidden;isolation:isolate;touch-action:pan-y;background-color:#0a3f36}
:where(.pond-canvas){position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = Number(style.dataset.uses || 0) + 1;
  root.classList.add("pond-root");
  const dropStyle = () => { const n = Number(style.dataset.uses) - 1; style.dataset.uses = n; if (n < 1) style.remove(); };

  const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  canvas.className = "pond-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) {
    return { redraw() {}, set() {}, drop() {}, setProgress() {}, splash() {}, destroy() { root.classList.remove("pond-root"); dropStyle(); } };
  }
  root.appendChild(canvas);

  // ---------- shadery ----------
  const VERT = `#version 300 es
  in vec2 p; out vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const HEAD = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o;
  float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float grain(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec2 h2(vec2 p){ float n = h1(p); return vec2(n, h1(p + n + 17.17)); }
  float vnoise(vec2 p, float per){ // szum powtarzalny co "per" kratek
    vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(mix(h1(mod(i, per)), h1(mod(i + vec2(1, 0), per)), f.x), mix(h1(mod(i + vec2(0, 1), per)), h1(mod(i + 1., per)), f.x), f.y);
  }`;
  // Obraz pomocniczy 1: odległość do najbliższego punktu (x) i do granicy między punktami (y), kafel 13 x 13 jednostek
  const CELLS = `${HEAD}
  void main(){
    vec2 g = vUv * 10., i = floor(g); float d = 9., d2 = 9.;
    for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
      vec2 c = i + vec2(x, y); vec2 q = c + .5 + (h2(mod(c, 10.) + 3.7) - .5) * .92;
      float e = length(q - g); d2 = min(d2, max(d, e)); d = min(d, e);
    }
    o = vec4(d * 1.3, (d2 - d) * 1.3, 0., 1.);
  }`;
  // Obraz pomocniczy 2: trzy niezależne miękkie szumy
  const NOISE = `${HEAD}
  float f(vec2 s){ return (vnoise(vUv * 5. + s, 5.) * .5 + vnoise(vUv * 10. + s * 2., 10.) * .28 + vnoise(vUv * 20. + s * 3., 20.) * .14 + vnoise(vUv * 40. + s * 4., 40.) * .08); }
  void main(){ o = vec4(clamp((vec3(f(vec2(0)), f(vec2(31.)), f(vec2(77.))) - .5) * 1.45 + .5, 0., 1.), 1.); }`;
  // Obraz pomocniczy 3: kamienie i zatopione liście na dnie (kolor i krycie), kafel 18 x 18 jednostek
  const BED = `${HEAD}
  void main(){
    vec4 c = vec4(0.);
    for (int l = 0; l < 3; l++) {
      float n = l == 0 ? 11. : l == 1 ? 17. : 9.; vec2 g = vUv * n, i = floor(g);
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 k = i + vec2(x, y), r = h2(mod(k, n) + float(l) * 21.3), r2 = h2(mod(k, n) + 9.1 + float(l) * 5.7);
        if (r2.x > (l == 2 ? .32 : .62)) continue;
        vec2 q = g - (k + .5 + (r - .5) * .7); float a = r2.y * 6.28; q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
        float wob = 1. + .13 * sin(atan(q.y, q.x) * 3. + r.x * 6.) + .07 * sin(atan(q.y, q.x) * 5. + r.y * 9.);
        float d = length(q * vec2(1., l == 2 ? 2.1 : 1.35)) / ((l == 1 ? .2 : .42) * wob * (.7 + r.y * .5));
        float m = 1. - smoothstep(.6, 1.12, d);
        vec3 col = l == 2 ? mix(vec3(.55, .2, .14), vec3(.5, .36, .12), r.x) : r.x < .4 ? vec3(.3, .42, .12) : r.x < .8 ? vec3(.33, .43, .43) : vec3(.5, .74, .66);
        col *= .8 + .35 * (1. - d) + .25 * q.x;
        c = mix(c, vec4(col, 1.), m * (.55 + .45 * r2.x));
      }
    }
    o = c;
  }`;
  // Liście i kwiat: atlas 4 x 2, malowane raz przy starcie
  const LEAVES = `${HEAD}
  float n2(vec2 p){ return vnoise(p, 512.); }
  float fb(vec2 p){ return n2(p) * .55 + n2(p * 2.1 + 7.) * .28 + n2(p * 4.3 + 3.) * .17; }
  void main(){
    vec2 cell = floor(vUv * vec2(4, 2)), u = fract(vUv * vec2(4, 2)); float id = cell.x + cell.y * 4.;
    vec2 p = (u - .5) * vec2(1., 2.); // szer. -0,5..0,5, wys. -1..1
    if (id > 6.5) { // kwiat: dwa kręgi szpiczastych płatków
      vec2 q = p / .47; float best = 0.; vec3 col = vec3(0.);
      for (int ring = 0; ring < 2; ring++) {
        float k = ring == 0 ? 9. : 6., len = ring == 0 ? 1. : .64;
        for (int j = 0; j < 9; j++) {
          if (float(j) >= k) break;
          float a = float(j) * 6.2832 / k + float(ring) * .5 + (h1(vec2(j, ring)) - .5) * .16;
          vec2 r = mat2(cos(a), -sin(a), sin(a), cos(a)) * q; float t = r.x / (len * (.93 + .1 * h1(vec2(j, ring + 5))));
          float w = .27 * len * pow(max(sin(3.1416 * pow(clamp(t, 0., 1.), .72)), 0.), .75), m = smoothstep(.012, -.012, abs(r.y) - w) * step(0., t) * step(t, 1.);
          vec3 pc = mix(vec3(1., .95, .84), vec3(1., .99, .95), t) * (.86 + .16 * smoothstep(0., .8, t)) - .07 * smoothstep(.02, .0, abs(r.y)) * (1. - t) - .1 * smoothstep(w * .4, w, r.y);
          col = mix(col, pc, m); best = max(best, m);
        }
      }
      float c = length(q); float dots = step(.62, n2(q * 34. + 5.));
      col = mix(col, mix(vec3(.96, .66, .2), vec3(.8, .42, .1), dots), smoothstep(.17, .14, c)); best = max(best, smoothstep(.17, .14, c));
      o = vec4(col * best, best); return;
    }
    float s = id * 13.7; p.x += .05 * sin(p.y * 2.1 + s) * (1. - p.y * .3);
    float t = (p.y + .74) / 1.66; // 0 przy ogonku, 1 na czubku
    float side = sign(p.x), k = p.y - abs(p.x) * (.85 + .3 * h1(vec2(id, 4.)));
    float teeth = fract(k * 15. + (side > 0. ? .5 : 0.));
    float body = pow(max(sin(3.1416 * pow(clamp(t, 0., 1.), .86)), 0.), mix(.72, 1.9, t * t * t)) * (.43 + .05 * h1(vec2(id, 1.)));
    float w = body * (.955 + .045 * teeth) ;
    float d = abs(p.x) - w; float a = smoothstep(.006, -.006, d) * step(0., t) * step(t, 1.);
    float stem = smoothstep(.0155, .007, abs(p.x - .55 * pow(max(-.7 - p.y, 0.), 1.6))) * step(-.97, p.y) * step(p.y, .4);
    vec3 A, B, C; // tło, plamy, rozjaśnienie
    if (id < .5) { A = vec3(.84, .06, .05); B = vec3(.95, .13, .07); C = vec3(1., .46, .2); }
    else if (id < 1.5) { A = vec3(.98, .47, .1); B = vec3(1., .66, .17); C = vec3(.93, .28, .1); }
    else if (id < 2.5) { A = vec3(.86, .1, .09); B = vec3(.98, .77, .28); C = vec3(.98, .4, .12); }
    else if (id < 3.5) { A = vec3(.95, .6, .1); B = vec3(1., .78, .25); C = vec3(.88, .43, .07); }
    else if (id < 4.5) { A = vec3(.6, .03, .1); B = vec3(.74, .07, .13); C = vec3(.9, .42, .38); }
    else if (id < 5.5) { A = vec3(.9, .15, .07); B = vec3(.98, .27, .12); C = vec3(1., .6, .3); }
    else { A = vec3(.97, .41, .1); B = vec3(.9, .2, .08); C = vec3(1., .72, .25); }
    float vk = k * 6.2 + (side > 0. ? .45 : 0.), fv = fract(vk), edge = abs(p.x) / max(body, .01), v2 = abs(fv - .5) * 2.;
    float tone = vnoise(vec2(vk * .9 + s, side * 3. + 7.), 997.), soft = fb(vec2(p.x * 3.2 + s, k * 2.1 + s * 1.7)); // plamy układają się wzdłuż nerwów
    vec3 col = mix(A, B, smoothstep(.36, .74, soft * .72 + tone * .28 + .10 * edge));
    col = mix(col, A * vec3(.86, .74, .72), smoothstep(.52, .8, fb(vec2(p.x * 2.4 - s, k * 1.6 + 40.))) * .55);
    col = mix(col, C, smoothstep(.50, .66, fb(vec2(p.x * 4.5 + 11. + s, p.y * 3.4 - s))) * smoothstep(.45, 1., edge) * .75); // jaśniej przy brzegu
    vec2 dg = floor(p * 15. + s), dr = h2(dg + s); float dotd = length(fract(p * 15. + s) - .3 - dr * .4);
    col = mix(col, mix(C, vec3(1., .8, .6), .45), smoothstep(.2, .08, dotd / (.45 + dr.x)) * step(.9, dr.y) * smoothstep(.35, .7, edge) * .85);
    col *= 1. + .10 * (side < 0. ? 1. : -1.) + .16 * (n2(p * 26. + s) - .5) + .14 * (n2(p * 60. + s) - .5); // światło na jednej połowie
    col *= 1. - .11 * smoothstep(.86, 1., v2) * smoothstep(1.05, .5, edge); // delikatne nerwy boczne
    col = mix(col, A * .5, smoothstep(.011, .003, abs(p.x)) * .6); // nerw główny
    col *= 1. - .3 * smoothstep(-.05, .0, d); col *= .9 + .2 * grain(floor(vUv * 1400.)); // ciemniejszy brzeg i ziarno
    col = mix(A * .55, col, a); a = max(a, stem);
    o = vec4(clamp(col, 0., 1.) * a, a);
  }`;

  // Krok fali: każdy punkt dąży do średniej sąsiadów. Dwie niezależne fale: xy od kursora (tylko wyginają obraz), zw od kropli (widać ich kręgi)
  const RIPPLE = `${HEAD}
  uniform sampler2D uH; uniform vec2 uTexel, uDomain, uA, uB; uniform float uFinger, uCell; uniform vec4 uDrop; // x, y, promień, siła
  float seg(vec2 q, vec2 a, vec2 b){ vec2 pa = q - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0., 1.)); }
  void main(){
    vec4 c = texture(uH, vUv);
    #define S(i, j) texture(uH, vUv + vec2(i, j) * uTexel).xz
    vec2 lap = ((S(1, 0) + S(-1, 0) + S(0, 1) + S(0, -1)) * 4. + S(1, 1) + S(-1, 1) + S(1, -1) + S(-1, -1) - 20. * c.xz) / 6.;
    vec2 e = min(vUv, 1. - vUv);
    vec2 h = (2. * c.xz - c.yw + lap * .5) * mix(.8, 1., smoothstep(0., .06, min(e.x, e.y))) * .956;
    vec2 q = vUv * uDomain;
    float f = seg(q, uA, uB) / max(.244, 3. * uCell); f *= f;
    h.x -= uFinger * (.35 + 1.3 * vnoise(q * .9, 997.)) * (exp(-2. * f) - .25 * exp(-.5 * f));
    float a = length(q - uDrop.xy) / max(uDrop.z, 3. * uCell);
    h.y -= uDrop.w * cos(3.1416 * a) * exp(-a * a);
    o = vec4(h.x, c.x, h.y, c.z);
  }`;
  // Z wysokości: nachylenie obu fal (xy), wypukłość samych kropli (z), największa krzywizna (w)
  const SLOPE = `${HEAD}
  uniform sampler2D uH; uniform vec2 uTexel;
  void main(){
    #define S(i, j) texture(uH, vUv + vec2(i, j) * uTexel).xz
    vec2 c0 = S(0, 0), r0 = S(2, 0), l0 = S(-2, 0), t0 = S(0, 2), b0 = S(0, -2), rt = S(2, 2), lt = S(-2, 2), rb = S(2, -2), lb = S(-2, -2), one = vec2(1.);
    float c = dot(c0, one), r = dot(r0, one), l = dot(l0, one), t = dot(t0, one), b = dot(b0, one);
    float xx = (dot(S(4, 0) + S(-4, 0), one) - 2. * c) / 4., yy = (dot(S(0, 4) + S(0, -4), one) - 2. * c) / 4., xy = dot(rt - lt - rb + lb, one) / 4., df = (xx - yy) / 2.;
    o = vec4(r - l, t - b, c0.y - ((l0.y + r0.y + t0.y + b0.y) * 4. + rt.y + lt.y + rb.y + lb.y) / 20., abs((xx + yy) / 2.) + sqrt(df * df + xy * xy));
  }`;
  // Ślad kursora: x = świeżość (szybko gaśnie), yz = kierunek ruchu. Z tego rysunek końcowy robi osobne, rwące się smugi
  const TRAIL = `${HEAD}
  uniform sampler2D uT; uniform vec2 uDomain, uA, uB, uDir; uniform float uPower, uKeep, uSeed;
  void main(){
    vec4 t = texture(uT, vUv); t.x *= uKeep; vec2 q = vUv * uDomain, pa = q - uA, ba = uB - uA;
    float d = length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0., 1.)), ahead = dot(q - uB, uDir);
    d = d * (1. + 2.2 * smoothstep(-.2, .5, ahead)) + (vnoise(q * .8 + uSeed, 997.) - .5) * 2.4 + (vnoise(q * 2.6, 997.) - .5) * .5; // postrzępiony brzeg, nic przed kursorem
    float b = uPower * smoothstep(2.5, 1.2, d); if (b > t.x) t = vec4(b, uDir, 1.); o = t;
  }`;
  // Wspólne: gładki odczyt fal i wygięcie wody. Jednostki "s" to jednostki rysunku siatki
  const WATER = `
  uniform sampler2D uRip, uNoise; uniform vec2 uRipSize, uRipDomain, uRipPad; uniform float uTime, uCell;
  vec4 ripple(vec2 p){
    vec2 q = (p + uRipPad) / uRipDomain * uRipSize - .5, i = floor(q), f = q - i, f2 = f * f, f3 = f2 * f;
    vec2 w1 = (3. * f3 - 6. * f2 + 4.) / 6., g0 = pow(1. - f, vec2(3.)) / 6. + w1, w3 = f3 / 6., g1 = 1. - g0;
    vec2 a = (i - .5 + w1 / g0) / uRipSize, b = (i + 1.5 + w3 / g1) / uRipSize;
    return (texture(uRip, a) * g0.x + texture(uRip, vec2(b.x, a.y)) * g1.x) * g0.y + (texture(uRip, vec2(a.x, b.y)) * g0.x + texture(uRip, b) * g1.x) * g1.y;
  }
  vec3 drift(vec2 s){ // dwa szumy płynące w różne strony
    vec2 w = s * 2.95; float t = uTime * 2.15;
    vec3 a = texture(uNoise, w * .11 + t * vec2(.013, .008)).xyz, b = texture(uNoise, w * vec2(-.083, .091) + t * vec2(-.006, .012)).xyz;
    return vec3((a.xy + b.yx - 1.) * .185, a.z + b.z - 1.);
  }
  vec2 bendOf(vec4 r){ return r.xy * 4.13 * (4. / max(r.w * 4.13 / (uCell * .385), 4.)); } // hamulec, żeby rysunek się nie zawijał
  `;
  // Obraz końcowy: dno, na nim siatka światła i grzbiety fal
  const DRAW = `${HEAD}${WATER}
  uniform sampler2D uCells, uBed, uTrail; uniform vec2 uView; uniform vec3 uDeep[3], uLace[3];
  float cell(vec2 s){ return texture(uCells, s / 13.).x; }
  vec3 tri(vec3 c[3], float u){ return u < .3 ? mix(c[0], c[1], u / .3) : mix(c[1], c[2], (u - .3) / .7); }
  void main(){
    vec2 uv = vec2(vUv.x, 1. - vUv.y), p = uv * uView, s = (p - uView * .5) * .385;
    vec4 rip = ripple(p); vec3 dr = drift(s); vec2 rb = bendOf(rip), bend = dr.xy + rb;
    // światło: przybywa w prawo, a najmocniejsze jest w prawym górnym rogu
    vec2 lp = vec2((uv.x - 1.03) * 1.35, uv.y * .8 + .05);
    float U = clamp(.02 + pow(uv.x, 1.5) * .36 + .55 * exp(-dot(lp, lp) * 5.5), 0., 1.);

    // siatka światła: granice komórek po dodaniu drobniejszych komórek
    vec2 s1 = s + bend, s2 = s + bend * 1.7;
    vec2 s3 = s2 * 1.34 + (textureLod(uNoise, s2 * .62, 1.5).xy - .5) * .5 + (textureLod(uNoise, s2.yx * 1.05 + .3, 2.).xy - .5) * .16;
    vec2 ce = texture(uCells, s3 / 13.).xy; float bump = cell(s2 * 4.4 + vec2(3.7, 1.3));
    float N = ce.y * .5 - .075 * smoothstep(.8, 1.2, ce.x) + (.5 - bump) * .016; // odległość od żyłki, węzły są grubsze
    float slow = texture(uNoise, s * .043 + vec2(.2, .6) + uTime * .004).z;
    float thr = -.022 + dr.z * .055 + (slow - .5) * .12 + min(U, .42) * .16;
    float aa = max(fwidth(N), 1e-4) * .75, lace = 1. - smoothstep(thr - aa, thr + aa, N);
    // plamy i miękka poświata wokół siatki
    float glow = smoothstep(.2, -.02, N - thr), blotA = 1. - smoothstep(.36, .74, cell(s1 * 1.95 + vec2(8.1, 4.4))), blotB = texture(uNoise, s1 * .1).y;
    vec3 water = tri(uDeep, U * .85 + (blotB - .5) * .22);
    water *= 1. - .1 * blotA;

    // dno: kamienie i zatopione liście, zgaszone kolorem wody
    vec4 bed = texture(uBed, (p + bend * vec2(1.5)) / 18.);
    vec3 col = mix(water, bed.rgb * .5 + water * .55, bed.a * .42);
    // głębsza, rozmyta siatka (światło na dnie)
    float cd = textureLod(uCells, (s * 1.2 + bend * 2.1 + vec2(4.2, 2.6)) / 13., 1.5).x - textureLod(uCells, (s * 1.2 + bend * 2.1 + vec2(4.2, 2.6)) / 13., 4.6).x;
    float deepLace = smoothstep(.05, .3, cd) * (.35 + .65 * smoothstep(.42, .66, slow));
    vec3 laceC = tri(uLace, U);
    col = mix(col, mix(water, laceC, .5) * vec3(.35, .84, 1.25), deepLace * .5);

    // powierzchnia: poświata, siatka, grzbiety i doliny fal
    col = mix(col, mix(water, laceC * vec3(.35, .8, .8), .55), glow * glow * .6);
    col = mix(col, laceC, lace);
    float ring = rip.z * 4., ra = max(fwidth(ring), 1e-4) * .75; // kręgi od kliknięcia i kropli
    col = mix(col, laceC * vec3(.92, 1., 1.), smoothstep(.034 - ra, .034 + ra, ring) * .62);
    col = mix(col, uDeep[0], smoothstep(.036 - ra, .036 + ra, -ring) * .31);
    vec4 tr = texture(uTrail, (p + uRipPad) / uRipDomain);
    if (tr.x > .02) { // smugi po kursorze: osobne pociągnięcia w torach wzdłuż drogi, każde innej długości i gaśnie w swoim czasie
      float an = floor(atan(tr.z, tr.y) / .3927 + .5) * .3927; vec2 dir = vec2(cos(an), sin(an)), nor = vec2(-dir.y, dir.x);
      vec2 w = p + (textureLod(uNoise, p * .05, 1.).xy - .5) * 1.5 + (textureLod(uNoise, p * .3, 1.).yx - .5) * .16 + rb * .5; float al = dot(w, dir), ac = dot(w, nor) / .6, lane = floor(ac), ly = (fract(ac) - .5) * .6;
      float len = 1.1 + 3.6 * h1(vec2(lane, 3.1)) , x = al / len + h1(vec2(lane, 7.7)) * 31., id = floor(x); vec2 rnd = h2(vec2(id, lane) * .371 + .13);
      float life = clamp((tr.x - .08 - rnd.y * .5) * 3.6, 0., 1.), half_ = mix(.10, .46, h1(vec2(id * .7, lane + 5.3))) * mix(.45, 1., life) * len;
      float dx = max(abs((fract(x) - .5) * len) - half_ + .12, 0.), thick = mix(.09, .2, rnd.x) * sqrt(life) * (.6 + .8 * textureLod(uNoise, w * .16, 1.).z);
      float e = length(vec2(dx * .55, ly + (rnd.x - .5) * .14)) - thick, ea = max(fwidth(p.x), 1e-3) * .9, on = step(.36, h1(vec2(lane * 1.7, id + 9.))) * step(.01, life);
      col = mix(col, uDeep[0], smoothstep(.11, 0., e) * on * .3); col = mix(col, laceC * vec3(.78, .92, .95), smoothstep(ea, -ea, e) * on * .72);
    }
    // ciemniejsze rogi i drobne ziarno
    float vg = smoothstep(.32, .95, length((uv - .5) * vec2(1.25, 1.)) * 1.15);
    col *= 1. - .22 * vg * (1. - U); col += (grain(gl_FragCoord.xy + floor(uTime * 24.) * 7.13) - .5) * .034;
    o = vec4(col, 1.);
  }`;
  // Pojedynczy pływający liść albo jego cień
  const SPRITE_V = `#version 300 es
  in vec2 p; out vec2 vUv; uniform vec2 uView, uPos, uSize; uniform float uAngle, uIndex;
  void main(){
    vec2 q = p * uSize * .5; float c = cos(uAngle), s = sin(uAngle); q = vec2(q.x * c - q.y * s, q.x * s + q.y * c) + uPos;
    vec2 cell = vec2(mod(uIndex, 4.), floor(uIndex / 4.)); vUv = (cell + .5 + p * .492) / vec2(4., 2.);
    gl_Position = vec4(q.x / uView.x * 2. - 1., 1. - q.y / uView.y * 2., 0., 1.);
  }`;
  const SPRITE = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uAtlas; uniform float uShadow, uLight;
  void main(){
    if (uShadow > 0.) { float a = textureLod(uAtlas, vUv, 4.4).a * .5 + textureLod(uAtlas, vUv, 5.6).a * .5; o = vec4(vec3(.002, .06, .05) * a * uShadow, a * uShadow); }
    else { vec4 c = texture(uAtlas, vUv); o = vec4(c.rgb * uLight, c.a); }
  }`;

  // ---------- pomocnicze ----------
  const hex = (h) => { h = h.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); const n = parseInt(h, 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const program = (vert, frag) => {
    const pr = gl.createProgram();
    gl.attachShader(pr, compile(gl.VERTEX_SHADER, vert)); gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr);
    return { pr, u: null };
  };
  const ready = (P) => { // sprawdzenie dopiero po zleceniu wszystkich: karta kompiluje je równolegle
    if (P.u) return P;
    if (!gl.getProgramParameter(P.pr, gl.LINK_STATUS) && !gl.isContextLost()) {
      const bad = gl.getAttachedShaders(P.pr).map((s) => gl.getShaderInfoLog(s)).join("\n");
      throw new Error("pondWater: shader się nie skompilował. " + bad);
    }
    P.u = {};
    const n = gl.getProgramParameter(P.pr, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(P.pr, i).name.replace("[0]", ""); P.u[name] = gl.getUniformLocation(P.pr, name); }
    return P;
  };
  const target = (w, h, half, wrap, mip) => {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    if (half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h };
  };
  const drop = (t) => { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); } };
  const pair = (w, h) => ({ read: target(w, h, true, gl.CLAMP_TO_EDGE), write: target(w, h, true, gl.CLAMP_TO_EDGE), swap() { const t = this.read; this.read = this.write; this.write = t; } });
  const dropPair = (p) => { if (p) { drop(p.read); drop(p.write); } };
  const pass = (P, to, set) => {
    ready(P); gl.useProgram(P.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fbo : null);
    gl.viewport(0, 0, to ? to.w : canvas.width, to ? to.h : canvas.height);
    let unit = 0;
    const tex = (name, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P.u[name], unit++); };
    if (set) set(P.u, tex);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  let P, cells, noise, bed, atlas;
  function setup() { // wszystko, co ginie razem z kontekstem (rozszerzenia też trzeba włączyć od nowa)
    gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_color_buffer_half_float");
    P = { cells: program(VERT, CELLS), noise: program(VERT, NOISE), bed: program(VERT, BED), leaves: program(VERT, LEAVES), ripple: program(VERT, RIPPLE), trail: program(VERT, TRAIL), slope: program(VERT, SLOPE), draw: program(VERT, DRAW), sprite: program(SPRITE_V, SPRITE) };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const bake = (prog, w, h, half, wrap) => { const t = target(w, h, half, wrap, true); pass(prog, t); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.generateMipmap(gl.TEXTURE_2D); return t; };
    cells = bake(P.cells, 1024, 1024, true, gl.REPEAT);
    noise = bake(P.noise, 256, 256, true, gl.REPEAT);
    bed = bake(P.bed, 1024, 1024, false, gl.REPEAT);
    atlas = bake(P.leaves, 2048, 2048, false, gl.CLAMP_TO_EDGE);
    height = slope = trail = null; gridKey = "";
  }

  // ---------- układ ----------
  let W = 1, H = 1, unit = 40, view = [36, 22.5], cell = 0.0987, pad = 1.2, domain = [1, 1], grid = [1, 1], gridKey = "";
  let height = null, slope = null, trail = null, floats = [];

  function scatter() { // rozrzuca liście bez nakładania, z ominięciem treści
    let seed = 11;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 8; i++) rnd();
    floats = [];
    const base = root.getBoundingClientRect(), keep = [...root.querySelectorAll("[data-pond-avoid]")].map((e) => { const q = e.getBoundingClientRect(); return [(q.left - base.left) / unit, (q.top - base.top) / unit, (q.right - base.left) / unit, (q.bottom - base.top) / unit]; });
    const share = Math.min(1, (view[0] * view[1]) / 810), nl = Math.round(o.leaves * share), n = Math.min(90, nl + Math.round(o.flowers * share));
    for (let tries = 0; floats.length < n && tries < 4000; tries++) {
      const flower = n > nl && floats.length % Math.max(2, Math.round(n / Math.max(1, n - nl))) === 1, size = flower ? 1.3 + rnd() * 0.6 : 2.2 + rnd() * 1.4;
      const x = rnd() * view[0], y = rnd() * view[1], r = size * 0.5, gap = tries < 1500 ? 1 : 0.35;
      if (keep.some((q) => x > q[0] - r && x < q[2] + r && y > q[1] - r && y < q[3] + r)) continue;
      if (floats.some((f) => Math.hypot(f.rx - x, f.ry - y) < (f.r + r) * 0.9 + gap)) continue;
      floats.push({ rx: x, ry: y, x, y, vx: 0, vy: 0, a: rnd() * 6.28, va: 0, r, size, kind: flower ? 7 : Math.floor(rnd() * 7), ph: rnd() * 6.28, bob: 0, turn: rnd() < 0.5 ? -1 : 1, z: 0, s: 1, wet: false });
    }
    const order = floats.map((f, i) => [rnd(), i]).sort((a, b) => a[0] - b[0]); order.forEach(([, i], k) => { floats[i].start = floats[i].kind === 7 ? (k / floats.length) * 0.25 : (k / floats.length) * 0.62; }); // kwiaty lądują pierwsze
  }

  function layout() {
    const w = root.clientWidth, h = root.clientHeight;
    if (w < 2 || h < 2 || gl.isContextLost()) return;
    W = w; H = h; unit = h / o.visibleUnits;
    if (unit > w / 13) unit = Math.max(h / 34, w / 13); // wąski ekran: mniejsza skala, żeby siatka miała więcej niż jedno oczko
    view = [w / unit, h / unit];
    const dpr = Math.min(window.devicePixelRatio || 1, o.maxDpr);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    domain = [view[0] + pad * 2, view[1] + pad * 2]; cell = Math.max(0.0987, Math.max(domain[0], domain[1]) / 640);
    grid = [Math.round(domain[0] / cell), Math.round(domain[1] / cell)];
    if (grid.join() !== gridKey) { gridKey = grid.join(); dropPair(height); dropPair(trail); drop(slope); height = pair(grid[0], grid[1]); trail = pair(grid[0] >> 1, grid[1] >> 1); slope = target(grid[0], grid[1], true, gl.CLAMP_TO_EDGE); }
    scatter(); for (const f of floats) { place(f); f.wet = f.z <= 0; }
    if (still) { prepareStill(); }
  }

  // ---------- kursor ----------
  let mouse = null, prev = null, vel = [0, 0], drops = [], rings = [], clock = 0;
  const local = (e) => { const r = root.getBoundingClientRect(); return [(e.clientX - r.left - root.clientLeft) / unit, (e.clientY - r.top - root.clientTop) / unit]; };
  const onMove = (e) => {
    const m = local(e);
    if (m[0] < -3 || m[1] < -3 || m[0] > view[0] + 3 || m[1] > view[1] + 3) { mouse = prev = null; return; }
    mouse = m; if (!prev) prev = m;
  };
  const onDown = (e) => { splash(...local(e)); };
  function splash(x, y) { // krąg: duża kropla i po 0,3 s druga, o połowę słabsza
    drops.push({ at: clock, x, y, s: 0.71 }, { at: clock + 0.3, x, y, s: 0.355 });
    rings.push({ t: clock, x, y }); if (rings.length > 8) rings.shift();
  }
  if (!still) { window.addEventListener("pointermove", onMove, { passive: true }); root.addEventListener("pointerdown", onDown); }

  // ---------- pętla ----------
  const water = (u, tex) => {
    tex("uRip", slope.tex); tex("uNoise", noise.tex);
    gl.uniform2fv(u.uRipSize, grid); gl.uniform2fv(u.uRipDomain, domain); gl.uniform2f(u.uRipPad, pad, pad);
    gl.uniform1f(u.uTime, clock * o.speed); gl.uniform1f(u.uCell, cell);
  };
  const FAR = [-99, -99];
  let acc = 0;
  function stepWaves(dt) {
    acc = Math.min(acc + dt, 0.05);
    while (acc >= 1 / 60) {
      acc -= 1 / 60;
      let a = FAR, b = FAR, f = 0, way = [1, 0];
      if (mouse && prev) {
        const v = Math.hypot(vel[0], vel[1]) * 0.475, k = Math.max(0, Math.min(1, (v - 1) / 5));
        f = Math.hypot(mouse[0] - prev[0], mouse[1] - prev[1]) > 0.002 ? 0.1 * k * k * (3 - 2 * k) : 0; const vv = Math.hypot(vel[0], vel[1]) || 1; way = [vel[0] / vv, vel[1] / vv];
        a = [prev[0] + pad, prev[1] + pad]; b = [mouse[0] + pad, mouse[1] + pad]; prev = mouse;
      }
      const i = drops.findIndex((q) => q.at <= clock), d = i >= 0 ? drops.splice(i, 1)[0] : null;
      pass(P.ripple, height.write, (u, tex) => {
        tex("uH", height.read.tex); gl.uniform2f(u.uTexel, 1 / grid[0], 1 / grid[1]); gl.uniform2fv(u.uDomain, domain);
        gl.uniform2fv(u.uA, a); gl.uniform2fv(u.uB, b); gl.uniform1f(u.uFinger, f * 0.5); gl.uniform1f(u.uCell, cell);
        gl.uniform4f(u.uDrop, d ? d.x + pad : -99, d ? d.y + pad : -99, 0.316, d ? d.s : 0);
      });
      height.swap();
      pass(P.trail, trail.write, (u, tex) => { tex("uT", trail.read.tex); gl.uniform2fv(u.uDomain, domain); gl.uniform2fv(u.uA, a); gl.uniform2fv(u.uB, b); gl.uniform2fv(u.uDir, way); gl.uniform1f(u.uPower, f * 10); gl.uniform1f(u.uKeep, Math.exp(-2.3 / 60)); gl.uniform1f(u.uSeed, Math.floor(clock * 5) * 3.7); });
      trail.swap();
    }
    pass(P.slope, slope, (u, tex) => { tex("uH", height.read.tex); gl.uniform2f(u.uTexel, 1 / grid[0], 1 / grid[1]); });
  }
  let land = still || !o.autoplay ? (still ? 1 : 0) : 0, landGoal = null, playing = false; // postęp lądowania 0..1
  function place(f) { // wysokość nad wodą: spada coraz wolniej i kołysze się na boki
    const a = Math.max(0, Math.min(1, (land - f.start) / 0.38)), z = 34 * (1 - a) ** 2; f.fall = a; f.z = z;
    f.s = 40 / Math.max(5, 40 - z); f.side = Math.sin(a * Math.PI * 3) * 2.4 * (1 - a) * f.turn; f.flip = a < 1 ? Math.cos((1 - a) * 7 * f.turn) : 1; f.spin = (1 - a) * 3.2 * f.turn;
  }
  function stepFloats(dt) { // liście: sprężyna do swojego miejsca, kursor i kręgi je odpychają
    if (playing) { land = Math.min(1, land + dt / o.landing); if (land >= 1) playing = false; }
    if (landGoal != null) { land += (landGoal - land) * (1 - Math.exp(-8 * dt)); if (Math.abs(landGoal - land) < 0.0005) { land = landGoal; landGoal = null; } }
    const v = Math.hypot(vel[0], vel[1]);
    for (const f of floats) {
      place(f);
      if (f.z > 0.02) { f.wet = false; continue; }
      if (!f.wet) { f.wet = true; f.bob = 0.05; if (o.drops) { drops.push({ at: clock, x: f.rx, y: f.ry, s: 0.08 * (f.kind === 7 ? 1.4 : 2.2) }); rings.push({ t: clock, x: f.rx, y: f.ry, k: 0.25 }); if (rings.length > 8) rings.shift(); } }
      let ax = (f.rx + Math.sin(clock * 0.31 + f.ph) * 0.22 - f.x) * 2.6, ay = (f.ry + Math.cos(clock * 0.27 + f.ph * 2) * 0.2 - f.y) * 2.6, spin = Math.sin(clock * 0.2 + f.ph) * 0.01;
      if (mouse) {
        const dx = f.x - mouse[0], dy = f.y - mouse[1], d = Math.hypot(dx, dy) + 1e-4, R = 2.25 + f.r * 0.4;
        if (d < R) { const k = 1.4 * 6.76 * (1 - d / R) ** 2 * Math.min(1, 0.25 + v / 10); ax += (dx / d) * k; ay += (dy / d) * k; spin += ((dx * vel[1] - dy * vel[0]) / d) * 0.02 * (1 - d / R); }
      }
      f.bob *= Math.exp(-dt * 5);
      for (const r of rings) {
        const t = clock - r.t, dx = f.x - r.x, dy = f.y - r.y, d = Math.hypot(dx, dy) + 1e-4, k = Math.exp(-(((d - 4.2 * t) / 0.8) ** 2)) * Math.exp(-t / 0.9) * (r.k || 1) * Math.min(1, d / 0.8);
        ax += (dx / d) * k * 12; ay += (dy / d) * k * 12; spin += k * 0.35 * Math.sin(f.ph * 7) * 3; f.bob = Math.max(f.bob, k * 0.06);
      }
      const damp = Math.exp(-dt * 1.9);
      f.vx = (f.vx + ax * dt) * damp; f.vy = (f.vy + ay * dt) * damp; f.va = (f.va + spin * dt * 6) * Math.exp(-dt * 1.4);
      f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt;
    }
  }
  function draw() {
    pass(P.draw, null, (u, tex) => {
      water(u, tex); tex("uCells", cells.tex); tex("uBed", bed.tex); tex("uTrail", trail.read.tex);
      gl.uniform2fv(u.uView, view);
      gl.uniform3fv(u.uDeep, o.deep.flatMap(hex)); gl.uniform3fv(u.uLace, o.lace.flatMap(hex));
    });
    if (!floats.length) return;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const S = ready(P.sprite); gl.useProgram(S.pr);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas.tex); gl.uniform1i(S.u.uAtlas, 0); gl.uniform2fv(S.u.uView, view);
    const cx = view[0] / 2, cy = view[1] / 2, sorted = floats.slice().sort((a, b) => a.z - b.z); // wyżej lecące rysują się na wierzchu
    for (const shade of [1, 0]) for (const f of sorted) {
      if (f.fall <= 0) continue;
      const up = f.z > 0.02, z = f.s * (1 + f.bob), len = f.size * z * (f.kind === 7 ? 1.9 : 1.1), x = cx + (f.x + f.side - cx) * f.s, y = cy + (f.y - cy) * f.s, low = Math.max(0, 1 - f.z / 9);
      if (shade && low <= 0) continue;
      gl.uniform1f(S.u.uShadow, shade ? (f.kind === 7 ? 0.3 : 0.55) * low : 0); gl.uniform1f(S.u.uLight, 0.93 + 0.12 * Math.min(1, f.x / view[0]));
      gl.uniform2f(S.u.uPos, shade ? f.x + f.side - 0.12 - f.z * 0.16 : x, shade ? f.y + (f.kind === 7 ? 0.17 : 0.28) + f.z * 0.4 : y);
      gl.uniform2f(S.u.uSize, len * 0.5 * (up ? 0.25 + 0.75 * Math.abs(f.flip) : 1), len); gl.uniform1f(S.u.uAngle, f.a + f.spin); gl.uniform1f(S.u.uIndex, f.kind);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND);
  }

  let started = false, raf = 0, last = 0, onScreen = true, dead = false, posMouse = null;
  function frame(now) {
    raf = 0;
    if (dead || gl.isContextLost()) return;
    const dt = Math.max(0.001, Math.min(0.05, last ? (now - last) / 1000 : 1 / 60)); last = now;
    clock += dt;
    // wygładzona prędkość kursora (stała 0,08 s)
    const k = 1 - Math.exp(-dt / 0.08), m = mouse, q = posMouse || m;
    vel[0] += ((m && q ? (m[0] - q[0]) / dt : 0) - vel[0]) * k; vel[1] += ((m && q ? (m[1] - q[1]) / dt : 0) - vel[1]) * k; posMouse = m;
    rings = rings.filter((r) => clock - r.t < 5);
    stepWaves(dt); stepFloats(dt); draw();
    wake();
  }
  function wake() { if (!raf && onScreen && !dead && !still) raf = requestAnimationFrame(frame); }
  function prepareStill() { clock = 4; stepWaves(0); floats.forEach(place); draw(); } // jeden nieruchomy obraz

  const ro = new ResizeObserver(layout); ro.observe(root);
  const io = new IntersectionObserver((en) => { onScreen = en[en.length - 1].isIntersecting; if (onScreen && o.autoplay && !started) { started = true; playing = true; } if (onScreen) wake(); else { cancelAnimationFrame(raf); raf = 0; last = 0; } });
  io.observe(root);
  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; };
  const onBack = () => { setup(); layout(); last = 0; wake(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);

  setup(); layout(); wake();

  return {
    redraw: layout, // rozkłada liście od nowa, np. po zmianie treści sekcji
    drop() { if (still) return; landGoal = null; land = 0; playing = true; wake(); }, // liście spadają jeszcze raz
    setProgress(v) { if (still) return; playing = false; started = true; landGoal = Math.max(0, Math.min(1, v)); wake(); }, // 0 = pusta woda, 1 = wszystkie na miejscach
    splash(x, y) { splash(x / unit, y / unit); }, // krąg w punkcie sekcji podanym w px
    set(next) { Object.assign(o, next); if (still) prepareStill(); }, // zmiana opcji w locie (leaves, flowers i visibleUnits wymagają potem redraw())
    destroy() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove); root.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const ext = gl.getExtension("WEBGL_lose_context"); if (ext) ext.loseContext();
      canvas.remove(); root.classList.remove("pond-root"); dropStyle();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { pondWater };
```

---

## Animacja 11: Napis jak atrament w wodzie

**Co znajduje się na animacji:** Turkusowy napis leży pod powierzchnią stawu. Gdy kursor przejedzie po nim szybko, litery rozmazują się i rozpływają jak atrament. Po chwili woda się uspokaja, a atrament sam wraca na miejsce i napis znowu da się przeczytać.

**Jak to jest zrobione:** Litery są raz wydrukowane do ukrytego obrazu, który służy jako wzór. Na ekranie widać drugi obraz z atramentem: ruch kursora, spadek fal i wiry przesuwają go w każdej klatce, a im spokojniejsza woda, tym mocniej wraca on do wzoru.

**Gdzie pasuje:** Napisy, Hero

**Parametry odczytane z oryginału:** Powrót 2,06 na sekundę, uspokajanie wody 1,26 na sekundę, promień kursora 1,12 jednostki, największa siła ciągnięcia 14, wpływ fal 1,54, wiry 2,5, rozlewanie 3,76. Najdłuższy krok 0,05 s. Kolor atramentu #e0e7d5 pochłaniany przez wodę do turkusu. Obraz do 2048 px, 110 punktów na jednostkę.

**Gotowy komponent:** `atrament-w-wodzie.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="staw" style="position:relative;height:100vh">
  <h1 data-ink style="position:absolute;left:12%;top:36%;margin:0;font:600 15vh/.9 Georgia,serif">Twój<br>napis</h1>
</section>
<script src="atrament-w-wodzie.js"></script>
<script>inkWater(document.getElementById("staw"));</script>
```

**Kod pliku `atrament-w-wodzie.js`:**

```js
/**
 * Atrament w wodzie
 * Napis leży pod powierzchnią stawu. Szybki ruch kursora rozciąga litery jak atrament, a gdy woda się uspokoi, napis sam wraca.
 *
 * Użycie:
 *   <section id="staw" style="position:relative;height:100vh">
 *     <h1 data-ink style="position:absolute;left:12%;top:36%;margin:0;font:600 15vh/.9 Georgia,serif">Twój<br>napis</h1>
 *   </section>
 *   <script src="atrament-w-wodzie.js"></script>
 *   <script>inkWater(document.getElementById("staw"));</script>
 *
 * Sekcja musi mieć wysokość. Komponent wkłada do niej jedno płótno WebGL2 (woda, liście, napis) pod całą treść,
 * więc przyciski i linki w sekcji zostają na wierzchu i działają. Woda jest nieprzezroczysta: tło sekcji nie prześwituje.
 * Napis to JEDEN element z atrybutem data-ink (może mieć kilka wierszy). Zostaje w HTML, więc czytniki ekranu, SEO
 * i zaznaczanie działają, tylko jego litery są przezroczyste. Krój, rozmiar, odstępy i miejsce bierze z CSS, kolor z opcji ink.
 * Najlepiej wygląda gruby krój powyżej 60 px: cienkie litery giną pod falami.
 * Liście omijają napis i każdy element z atrybutem data-ink-avoid (przycisk, podpis).
 * Zmiana treści napisu (textContent) wystarczy: atrament sam przepływa w nowe litery. Po zmianie samego CSS wywołaj redraw().
 *
 * Mechanizm: litery są raz wydrukowane do ukrytego obrazu (wzór). Na ekranie widać drugi obraz, z atramentem, który
 * kursor, fale i wiry przesuwają w każdej klatce. Im spokojniejsza woda, tym szybciej atrament wraca do wzoru.
 * Fale liczy mała siatka wysokości, a jej nachylenie wygina rysunek wody i litery. Kliknięcie puszcza krąg.
 *
 * Bez WebGL2 zostaje zwykły napis w kolorze ink na ciemnozielonym tle. Przy „ogranicz ruch” woda i napis stoją nieruchomo.
 * Na telefonie działa przesuwanie palcem w poziomie, pionowe przesunięcie przewija stronę. Jedna sekcja = jeden kontekst WebGL.
 *
 * Zależności: brak. Jeden plik.
 */
function inkWater(root, options) {
  const o = Object.assign(
    {
      ink: "#1bb495", // kolor liter widzianych przez wodę
      deep: ["#0a3e36", "#0d5243", "#13634b"], // woda: cień (lewa strona), środek, słońce (prawy górny róg)
      lace: ["#1f7e47", "#5fbb4c", "#a6cd60"], // siatka światła: cień, środek, słońce
      leaves: 26, // ile liści i kwiatów pływa po wodzie (0 = sama woda), omijają napis
      visibleUnits: 22.5, // skala rysunku: ile jednostek mieści wysokość sekcji (mniej = większe oczka siatki, liście i fale)
      restore: 2.06, // jak szybko atrament wraca do liter (na sekundę)
      settle: 1.26, // jak szybko uspokaja się woda (na sekundę)
      dragRadius: 1.12, // zasięg kursora w jednostkach
      maxDrag: 24, // największa prędkość ciągnięcia, w jednostkach na sekundę (mniej = krótsze smugi)
      slosh: 1.54, // jak mocno fale niosą atrament
      swirl: 2.5, // siła wirów
      spread: 3.76, // rozlewanie się atramentu
      surface: 0.555, // jak mocno siatka światła przykrywa litery (0 do 1)
      speed: 1, // tempo wody
      maxDpr: 1.5, // górna granica gęstości obrazu; mniej = lżej dla karty
    },
    options || {}
  );
  if (!root) { console.warn("inkWater: nie ma elementu, do którego mam włożyć wodę."); return null; }
  const title = root.querySelector("[data-ink]");
  if (!title) console.warn("inkWater: w sekcji brakuje elementu z atrybutem data-ink, rysuję samą wodę.");

  // ---------- style, które zawsze przegrywają ze stylami strony ----------
  let style = document.getElementById("inkw-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "inkw-style";
    style.textContent = `:where(.inkw-root){position:relative;overflow:hidden;isolation:isolate;touch-action:pan-y;background-color:#0a3f36}
:where(.inkw-canvas){position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = Number(style.dataset.uses || 0) + 1;
  root.classList.add("inkw-root");
  const dropStyle = () => { const n = Number(style.dataset.uses) - 1; style.dataset.uses = n; if (n < 1) style.remove(); };

  const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  canvas.className = "inkw-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const oldColor = title ? title.style.color : "", oldFill = title ? title.style.webkitTextFillColor : "";
  const showHtml = (on) => { if (title) title.style.webkitTextFillColor = on ? oldFill : "transparent"; };
  if (title) title.style.color = o.ink; // widać go tylko wtedy, gdy WebGL nie działa

  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) {
    return { redraw() {}, set() {}, destroy() { if (title) title.style.color = oldColor; root.classList.remove("inkw-root"); dropStyle(); } };
  }
  root.appendChild(canvas);

  // ---------- shadery ----------
  const VERT = `#version 300 es
  in vec2 p; out vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const HEAD = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o;
  float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float grain(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec2 h2(vec2 p){ float n = h1(p); return vec2(n, h1(p + n + 17.17)); }
  float vnoise(vec2 p, float per){ // szum powtarzalny co "per" kratek
    vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(mix(h1(mod(i, per)), h1(mod(i + vec2(1, 0), per)), f.x), mix(h1(mod(i + vec2(0, 1), per)), h1(mod(i + 1., per)), f.x), f.y);
  }`;
  // Obraz pomocniczy 1: odległość do najbliższego punktu (x) i do granicy między punktami (y), kafel 13 x 13 jednostek
  const CELLS = `${HEAD}
  void main(){
    vec2 g = vUv * 10., i = floor(g); float d = 9., d2 = 9.;
    for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
      vec2 c = i + vec2(x, y); vec2 q = c + .5 + (h2(mod(c, 10.) + 3.7) - .5) * .92;
      float e = length(q - g); d2 = min(d2, max(d, e)); d = min(d, e);
    }
    o = vec4(d * 1.3, (d2 - d) * 1.3, 0., 1.);
  }`;
  // Obraz pomocniczy 2: trzy niezależne miękkie szumy
  const NOISE = `${HEAD}
  float f(vec2 s){ return (vnoise(vUv * 5. + s, 5.) * .5 + vnoise(vUv * 10. + s * 2., 10.) * .28 + vnoise(vUv * 20. + s * 3., 20.) * .14 + vnoise(vUv * 40. + s * 4., 40.) * .08); }
  void main(){ o = vec4(clamp((vec3(f(vec2(0)), f(vec2(31.)), f(vec2(77.))) - .5) * 1.45 + .5, 0., 1.), 1.); }`;
  // Obraz pomocniczy 3: kamienie i zatopione liście na dnie (kolor i krycie), kafel 18 x 18 jednostek
  const BED = `${HEAD}
  void main(){
    vec4 c = vec4(0.);
    for (int l = 0; l < 3; l++) {
      float n = l == 0 ? 11. : l == 1 ? 17. : 9.; vec2 g = vUv * n, i = floor(g);
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 k = i + vec2(x, y), r = h2(mod(k, n) + float(l) * 21.3), r2 = h2(mod(k, n) + 9.1 + float(l) * 5.7);
        if (r2.x > (l == 2 ? .32 : .62)) continue;
        vec2 q = g - (k + .5 + (r - .5) * .7); float a = r2.y * 6.28; q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
        float wob = 1. + .13 * sin(atan(q.y, q.x) * 3. + r.x * 6.) + .07 * sin(atan(q.y, q.x) * 5. + r.y * 9.);
        float d = length(q * vec2(1., l == 2 ? 2.1 : 1.35)) / ((l == 1 ? .2 : .42) * wob * (.7 + r.y * .5));
        float m = 1. - smoothstep(.6, 1.12, d);
        vec3 col = l == 2 ? mix(vec3(.55, .2, .14), vec3(.5, .36, .12), r.x) : r.x < .4 ? vec3(.3, .42, .12) : r.x < .8 ? vec3(.33, .43, .43) : vec3(.5, .74, .66);
        col *= .8 + .35 * (1. - d) + .25 * q.x;
        c = mix(c, vec4(col, 1.), m * (.55 + .45 * r2.x));
      }
    }
    o = c;
  }`;
  // Liście i kwiat: atlas 4 x 2, malowane raz przy starcie
  const LEAVES = `${HEAD}
  float n2(vec2 p){ return vnoise(p, 512.); }
  float fb(vec2 p){ return n2(p) * .55 + n2(p * 2.1 + 7.) * .28 + n2(p * 4.3 + 3.) * .17; }
  void main(){
    vec2 cell = floor(vUv * vec2(4, 2)), u = fract(vUv * vec2(4, 2)); float id = cell.x + cell.y * 4.;
    vec2 p = (u - .5) * vec2(1., 2.); // szer. -0,5..0,5, wys. -1..1
    if (id > 6.5) { // kwiat: dwa kręgi szpiczastych płatków
      vec2 q = p / .47; float best = 0.; vec3 col = vec3(0.);
      for (int ring = 0; ring < 2; ring++) {
        float k = ring == 0 ? 9. : 6., len = ring == 0 ? 1. : .64;
        for (int j = 0; j < 9; j++) {
          if (float(j) >= k) break;
          float a = float(j) * 6.2832 / k + float(ring) * .5 + (h1(vec2(j, ring)) - .5) * .16;
          vec2 r = mat2(cos(a), -sin(a), sin(a), cos(a)) * q; float t = r.x / (len * (.93 + .1 * h1(vec2(j, ring + 5))));
          float w = .27 * len * pow(max(sin(3.1416 * pow(clamp(t, 0., 1.), .72)), 0.), .75), m = smoothstep(.012, -.012, abs(r.y) - w) * step(0., t) * step(t, 1.);
          vec3 pc = mix(vec3(1., .95, .84), vec3(1., .99, .95), t) * (.86 + .16 * smoothstep(0., .8, t)) - .07 * smoothstep(.02, .0, abs(r.y)) * (1. - t) - .1 * smoothstep(w * .4, w, r.y);
          col = mix(col, pc, m); best = max(best, m);
        }
      }
      float c = length(q); float dots = step(.62, n2(q * 34. + 5.));
      col = mix(col, mix(vec3(.96, .66, .2), vec3(.8, .42, .1), dots), smoothstep(.17, .14, c)); best = max(best, smoothstep(.17, .14, c));
      o = vec4(col * best, best); return;
    }
    float s = id * 13.7; p.x += .05 * sin(p.y * 2.1 + s) * (1. - p.y * .3);
    float t = (p.y + .74) / 1.66; // 0 przy ogonku, 1 na czubku
    float side = sign(p.x), k = p.y - abs(p.x) * (.85 + .3 * h1(vec2(id, 4.)));
    float teeth = fract(k * 15. + (side > 0. ? .5 : 0.));
    float body = pow(max(sin(3.1416 * pow(clamp(t, 0., 1.), .86)), 0.), mix(.72, 1.9, t * t * t)) * (.43 + .05 * h1(vec2(id, 1.)));
    float w = body * (.955 + .045 * teeth) ;
    float d = abs(p.x) - w; float a = smoothstep(.006, -.006, d) * step(0., t) * step(t, 1.);
    float stem = smoothstep(.0155, .007, abs(p.x - .55 * pow(max(-.7 - p.y, 0.), 1.6))) * step(-.97, p.y) * step(p.y, .4);
    vec3 A, B, C; // tło, plamy, rozjaśnienie
    if (id < .5) { A = vec3(.84, .06, .05); B = vec3(.95, .13, .07); C = vec3(1., .46, .2); }
    else if (id < 1.5) { A = vec3(.98, .47, .1); B = vec3(1., .66, .17); C = vec3(.93, .28, .1); }
    else if (id < 2.5) { A = vec3(.86, .1, .09); B = vec3(.98, .77, .28); C = vec3(.98, .4, .12); }
    else if (id < 3.5) { A = vec3(.95, .6, .1); B = vec3(1., .78, .25); C = vec3(.88, .43, .07); }
    else if (id < 4.5) { A = vec3(.6, .03, .1); B = vec3(.74, .07, .13); C = vec3(.9, .42, .38); }
    else if (id < 5.5) { A = vec3(.9, .15, .07); B = vec3(.98, .27, .12); C = vec3(1., .6, .3); }
    else { A = vec3(.97, .41, .1); B = vec3(.9, .2, .08); C = vec3(1., .72, .25); }
    float vk = k * 6.2 + (side > 0. ? .45 : 0.), fv = fract(vk), edge = abs(p.x) / max(body, .01), v2 = abs(fv - .5) * 2.;
    float tone = vnoise(vec2(vk * .9 + s, side * 3. + 7.), 997.), soft = fb(vec2(p.x * 3.2 + s, k * 2.1 + s * 1.7)); // plamy układają się wzdłuż nerwów
    vec3 col = mix(A, B, smoothstep(.36, .74, soft * .72 + tone * .28 + .10 * edge));
    col = mix(col, A * vec3(.86, .74, .72), smoothstep(.52, .8, fb(vec2(p.x * 2.4 - s, k * 1.6 + 40.))) * .55);
    col = mix(col, C, smoothstep(.50, .66, fb(vec2(p.x * 4.5 + 11. + s, p.y * 3.4 - s))) * smoothstep(.45, 1., edge) * .75); // jaśniej przy brzegu
    vec2 dg = floor(p * 15. + s), dr = h2(dg + s); float dotd = length(fract(p * 15. + s) - .3 - dr * .4);
    col = mix(col, mix(C, vec3(1., .8, .6), .45), smoothstep(.2, .08, dotd / (.45 + dr.x)) * step(.9, dr.y) * smoothstep(.35, .7, edge) * .85);
    col *= 1. + .10 * (side < 0. ? 1. : -1.) + .16 * (n2(p * 26. + s) - .5) + .14 * (n2(p * 60. + s) - .5); // światło na jednej połowie
    col *= 1. - .11 * smoothstep(.86, 1., v2) * smoothstep(1.05, .5, edge); // delikatne nerwy boczne
    col = mix(col, A * .5, smoothstep(.011, .003, abs(p.x)) * .6); // nerw główny
    col *= 1. - .3 * smoothstep(-.05, .0, d); col *= .9 + .2 * grain(floor(vUv * 1400.)); // ciemniejszy brzeg i ziarno
    col = mix(A * .55, col, a); a = max(a, stem);
    o = vec4(clamp(col, 0., 1.) * a, a);
  }`;

  // Krok fali: każdy punkt dąży do średniej sąsiadów. Dwie niezależne fale: xy od kursora (tylko wyginają obraz), zw od kropli (widać ich kręgi)
  const RIPPLE = `${HEAD}
  uniform sampler2D uH; uniform vec2 uTexel, uDomain, uA, uB; uniform float uFinger, uCell; uniform vec4 uDrop; // x, y, promień, siła
  float seg(vec2 q, vec2 a, vec2 b){ vec2 pa = q - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0., 1.)); }
  void main(){
    vec4 c = texture(uH, vUv);
    #define S(i, j) texture(uH, vUv + vec2(i, j) * uTexel).xz
    vec2 lap = ((S(1, 0) + S(-1, 0) + S(0, 1) + S(0, -1)) * 4. + S(1, 1) + S(-1, 1) + S(1, -1) + S(-1, -1) - 20. * c.xz) / 6.;
    vec2 e = min(vUv, 1. - vUv);
    vec2 h = (2. * c.xz - c.yw + lap * .5) * mix(.8, 1., smoothstep(0., .06, min(e.x, e.y))) * .956;
    vec2 q = vUv * uDomain;
    float f = seg(q, uA, uB) / max(.244, 3. * uCell); f *= f;
    h.x -= uFinger * (.35 + 1.3 * vnoise(q * .9, 997.)) * (exp(-2. * f) - .25 * exp(-.5 * f));
    float a = length(q - uDrop.xy) / max(uDrop.z, 3. * uCell);
    h.y -= uDrop.w * cos(3.1416 * a) * exp(-a * a);
    o = vec4(h.x, c.x, h.y, c.z);
  }`;
  // Z wysokości: nachylenie obu fal (xy), wypukłość samych kropli (z), największa krzywizna (w)
  const SLOPE = `${HEAD}
  uniform sampler2D uH; uniform vec2 uTexel;
  void main(){
    #define S(i, j) texture(uH, vUv + vec2(i, j) * uTexel).xz
    vec2 c0 = S(0, 0), r0 = S(2, 0), l0 = S(-2, 0), t0 = S(0, 2), b0 = S(0, -2), rt = S(2, 2), lt = S(-2, 2), rb = S(2, -2), lb = S(-2, -2), one = vec2(1.);
    float c = dot(c0, one), r = dot(r0, one), l = dot(l0, one), t = dot(t0, one), b = dot(b0, one);
    float xx = (dot(S(4, 0) + S(-4, 0), one) - 2. * c) / 4., yy = (dot(S(0, 4) + S(0, -4), one) - 2. * c) / 4., xy = dot(rt - lt - rb + lb, one) / 4., df = (xx - yy) / 2.;
    o = vec4(r - l, t - b, c0.y - ((l0.y + r0.y + t0.y + b0.y) * 4. + rt.y + lt.y + rb.y + lb.y) / 20., abs((xx + yy) / 2.) + sqrt(df * df + xy * xy));
  }`;
  // Ślad kursora: x = świeżość (szybko gaśnie), yz = kierunek ruchu. Z tego rysunek końcowy robi osobne, rwące się smugi
  const TRAIL = `${HEAD}
  uniform sampler2D uT; uniform vec2 uDomain, uA, uB, uDir; uniform float uPower, uKeep, uSeed;
  void main(){
    vec4 t = texture(uT, vUv); t.x *= uKeep; vec2 q = vUv * uDomain, pa = q - uA, ba = uB - uA;
    float d = length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0., 1.)), ahead = dot(q - uB, uDir);
    d = d * (1. + 2.2 * smoothstep(-.2, .5, ahead)) + (vnoise(q * .8 + uSeed, 997.) - .5) * 2.4 + (vnoise(q * 2.6, 997.) - .5) * .5; // postrzępiony brzeg, nic przed kursorem
    float b = uPower * smoothstep(2.5, 1.2, d); if (b > t.x) t = vec4(b, uDir, 1.); o = t;
  }`;
  // Wspólne: gładki odczyt fal i wygięcie wody. Jednostki "s" to jednostki rysunku siatki
  const WATER = `
  uniform sampler2D uRip, uNoise; uniform vec2 uRipSize, uRipDomain, uRipPad; uniform float uTime, uCell;
  vec4 ripple(vec2 p){
    vec2 q = (p + uRipPad) / uRipDomain * uRipSize - .5, i = floor(q), f = q - i, f2 = f * f, f3 = f2 * f;
    vec2 w1 = (3. * f3 - 6. * f2 + 4.) / 6., g0 = pow(1. - f, vec2(3.)) / 6. + w1, w3 = f3 / 6., g1 = 1. - g0;
    vec2 a = (i - .5 + w1 / g0) / uRipSize, b = (i + 1.5 + w3 / g1) / uRipSize;
    return (texture(uRip, a) * g0.x + texture(uRip, vec2(b.x, a.y)) * g1.x) * g0.y + (texture(uRip, vec2(a.x, b.y)) * g0.x + texture(uRip, b) * g1.x) * g1.y;
  }
  vec3 drift(vec2 s){ // dwa szumy płynące w różne strony
    vec2 w = s * 2.95; float t = uTime * 2.15;
    vec3 a = texture(uNoise, w * .11 + t * vec2(.013, .008)).xyz, b = texture(uNoise, w * vec2(-.083, .091) + t * vec2(-.006, .012)).xyz;
    return vec3((a.xy + b.yx - 1.) * .185, a.z + b.z - 1.);
  }
  vec2 bendOf(vec4 r){ return r.xy * 4.13 * (4. / max(r.w * 4.13 / (uCell * .385), 4.)); } // hamulec, żeby rysunek się nie zawijał
  `;
  // Krok atramentu. r = ilość, g = wzburzenie wody
  const INK = `${HEAD}${WATER}
  uniform sampler2D uInk, uWord; uniform vec2 uBox, uBoxAt, uInkTexel, uA, uB, uPush; uniform float uDt, uFill;
  uniform float uRadius, uSlosh, uSwirl, uSpread, uSettle, uRestore;
  void main(){
    vec2 p = uBoxAt + vUv * uBox, pa = p - uA, ba = uB - uA;
    float d = length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0., 1.)) / uRadius, rag = texture(uNoise, p * .11 + uTime * .02).z, brush = exp(-1.5 * d * d * d * d) * (.45 + 1.1 * rag); // tępy, nierówny pędzel: atrament nie zbiega się w ostrze
    vec2 slope = ripple(p).xy; float g = texture(uInk, vUv).g;
    vec2 v = uPush * brush - slope * uSlosh + (texture(uNoise, p * .12 + uTime * vec2(.03, .02)).xy - .5) * g * 2. * uSwirl;
    vec2 x = vUv - v * uDt / uBox;
    vec2 e = uInkTexel * (1. + uSpread * g);
    vec2 c = texture(uInk, x).xy, n = (texture(uInk, x + vec2(e.x, 0.)).xy + texture(uInk, x - vec2(e.x, 0.)).xy + texture(uInk, x + vec2(0., e.y)).xy + texture(uInk, x - vec2(0., e.y)).xy) * .25;
    c = mix(c, n, .35 * g);
    float g2 = clamp(max(c.y * exp(-uSettle * uDt), brush * min(length(uPush) * .4, 1.) + length(slope) * 2.055), 0., 1.);
    float word = texture(uWord, vUv).a, k = max(1. - exp(-uRestore * uDt * (1. - g2) * (1. - g2)), uFill);
    vec2 m = min(vUv, 1. - vUv) * uBox;
    o = vec4(clamp(mix(c.x, word, k), 0., 1.) * smoothstep(0., .05, min(m.x, m.y)), uFill > .5 ? 0. : g2, 0., 1.);
  }`;
  // Obraz końcowy: dno, atrament, na nim siatka światła i grzbiety fal
  const DRAW = `${HEAD}${WATER}
  uniform sampler2D uCells, uBed, uInk, uTrail; uniform vec2 uView, uBox, uBoxAt; uniform vec3 uDeep[3], uLace[3], uInkC; uniform float uSurface, uHasInk;
  float cell(vec2 s){ return texture(uCells, s / 13.).x; }
  vec3 tri(vec3 c[3], float u){ return u < .3 ? mix(c[0], c[1], u / .3) : mix(c[1], c[2], (u - .3) / .7); }
  void main(){
    vec2 uv = vec2(vUv.x, 1. - vUv.y), p = uv * uView, s = (p - uView * .5) * .385;
    vec4 rip = ripple(p); vec3 dr = drift(s); vec2 rb = bendOf(rip), bend = dr.xy + rb;
    // światło: przybywa w prawo, a najmocniejsze jest w prawym górnym rogu
    vec2 lp = vec2((uv.x - 1.03) * 1.35, uv.y * .8 + .05);
    float U = clamp(.02 + pow(uv.x, 1.5) * .36 + .55 * exp(-dot(lp, lp) * 5.5), 0., 1.);

    // siatka światła: granice komórek po dodaniu drobniejszych komórek
    vec2 s1 = s + bend, s2 = s + bend * 1.7;
    vec2 s3 = s2 * 1.34 + (textureLod(uNoise, s2 * .62, 1.5).xy - .5) * .5 + (textureLod(uNoise, s2.yx * 1.05 + .3, 2.).xy - .5) * .16;
    vec2 ce = texture(uCells, s3 / 13.).xy; float bump = cell(s2 * 4.4 + vec2(3.7, 1.3));
    float N = ce.y * .5 - .075 * smoothstep(.8, 1.2, ce.x) + (.5 - bump) * .016; // odległość od żyłki, węzły są grubsze
    float slow = texture(uNoise, s * .043 + vec2(.2, .6) + uTime * .004).z;
    float thr = -.022 + dr.z * .055 + (slow - .5) * .12 + min(U, .42) * .16;
    float aa = max(fwidth(N), 1e-4) * .75, lace = 1. - smoothstep(thr - aa, thr + aa, N);
    // plamy i miękka poświata wokół siatki
    float glow = smoothstep(.2, -.02, N - thr), blotA = 1. - smoothstep(.36, .74, cell(s1 * 1.95 + vec2(8.1, 4.4))), blotB = texture(uNoise, s1 * .1).y;
    vec3 water = tri(uDeep, U * .85 + (blotB - .5) * .22);
    water *= 1. - .1 * blotA;

    // dno: kamienie i zatopione liście, zgaszone kolorem wody
    vec4 bed = texture(uBed, (p + bend * vec2(1.5)) / 18.);
    vec3 col = mix(water, bed.rgb * .5 + water * .55, bed.a * .42);
    // głębsza, rozmyta siatka (światło na dnie)
    float cd = textureLod(uCells, (s * 1.2 + bend * 2.1 + vec2(4.2, 2.6)) / 13., 1.5).x - textureLod(uCells, (s * 1.2 + bend * 2.1 + vec2(4.2, 2.6)) / 13., 4.6).x;
    float deepLace = smoothstep(.05, .3, cd) * (.35 + .65 * smoothstep(.42, .66, slow));
    vec3 laceC = tri(uLace, U);
    col = mix(col, mix(water, laceC, .5) * vec3(.35, .84, 1.25), deepLace * .5);

    // atrament pod powierzchnią
    if (uHasInk > .5) {
      vec2 ib = (dr.xy * .318 + rb * .493) * 1.7 / .385 + (texture(uNoise, s * .34 + uTime * vec2(.006, -.004)).xy - .5) * .3 + (texture(uNoise, s.yx * .95 - uTime * .005).yx - .5) * .09; ib /= length(ib) / .446 + 1.;
      vec2 iu = (p + ib - uBoxAt) / uBox; vec2 A = texture(uInk, iu).xy;
      float w = max(fwidth(A.x), .02) * .8;
      float gap = .5 + .42 * smoothstep(.60, .78, texture(uNoise, s * .8 + bend * .6 + vec2(.4, .1)).z); // miejscami woda podmywa cienkie kreski
      float ink = mix(smoothstep(gap - w, gap + w, A.x), smoothstep(.02, .58, A.x) * .95, smoothstep(0., .35, A.y));
      ink *= step(0., min(min(iu.x, iu.y), min(1. - iu.x, 1. - iu.y)));
      vec2 gs = s * 1.35 + bend * 2.6 + .05 * (texture(uNoise, s * 1.1).yx - .5); vec2 gc = texture(uCells, gs / 13.).xy;
      float glint = (1. - smoothstep(.05, .13, gc.y)) * .9 + (1. - smoothstep(.24, .26, gc.y)) * .4 * smoothstep(.5, .6, slow + .1 * blotB);
      vec3 ic = uInkC * (1. + .1 * blotB) + vec3(.04, .09, .085) * glint;
      col = mix(col, ic, ink * .96);
      lace *= mix(1., uSurface, ink); glow *= 1. - ink * .8;
    }
    // powierzchnia: poświata, siatka, grzbiety i doliny fal
    col = mix(col, mix(water, laceC * vec3(.35, .8, .8), .55), glow * glow * .6);
    col = mix(col, laceC, lace);
    float ring = rip.z * 4., ra = max(fwidth(ring), 1e-4) * .75; // kręgi od kliknięcia i kropli
    col = mix(col, laceC * vec3(.92, 1., 1.), smoothstep(.034 - ra, .034 + ra, ring) * .62);
    col = mix(col, uDeep[0], smoothstep(.036 - ra, .036 + ra, -ring) * .31);
    vec4 tr = texture(uTrail, (p + uRipPad) / uRipDomain);
    if (tr.x > .02) { // smugi po kursorze: osobne pociągnięcia w torach wzdłuż drogi, każde innej długości i gaśnie w swoim czasie
      float an = floor(atan(tr.z, tr.y) / .3927 + .5) * .3927; vec2 dir = vec2(cos(an), sin(an)), nor = vec2(-dir.y, dir.x);
      vec2 w = p + (textureLod(uNoise, p * .05, 1.).xy - .5) * 1.5 + (textureLod(uNoise, p * .3, 1.).yx - .5) * .16 + rb * .5; float al = dot(w, dir), ac = dot(w, nor) / .6, lane = floor(ac), ly = (fract(ac) - .5) * .6;
      float len = 1.1 + 3.6 * h1(vec2(lane, 3.1)) , x = al / len + h1(vec2(lane, 7.7)) * 31., id = floor(x); vec2 rnd = h2(vec2(id, lane) * .371 + .13);
      float life = clamp((tr.x - .08 - rnd.y * .5) * 3.6, 0., 1.), half_ = mix(.10, .46, h1(vec2(id * .7, lane + 5.3))) * mix(.45, 1., life) * len;
      float dx = max(abs((fract(x) - .5) * len) - half_ + .12, 0.), thick = mix(.09, .2, rnd.x) * sqrt(life) * (.6 + .8 * textureLod(uNoise, w * .16, 1.).z);
      float e = length(vec2(dx * .55, ly + (rnd.x - .5) * .14)) - thick, ea = max(fwidth(p.x), 1e-3) * .9, on = step(.36, h1(vec2(lane * 1.7, id + 9.))) * step(.01, life);
      col = mix(col, uDeep[0], smoothstep(.11, 0., e) * on * .3); col = mix(col, laceC * vec3(.78, .92, .95), smoothstep(ea, -ea, e) * on * .72);
    }
    // ciemniejsze rogi i drobne ziarno
    float vg = smoothstep(.32, .95, length((uv - .5) * vec2(1.25, 1.)) * 1.15);
    col *= 1. - .22 * vg * (1. - U); col += (grain(gl_FragCoord.xy + floor(uTime * 24.) * 7.13) - .5) * .034;
    o = vec4(col, 1.);
  }`;
  // Pojedynczy pływający liść albo jego cień
  const SPRITE_V = `#version 300 es
  in vec2 p; out vec2 vUv; uniform vec2 uView, uPos, uSize; uniform float uAngle, uIndex;
  void main(){
    vec2 q = p * uSize * .5; float c = cos(uAngle), s = sin(uAngle); q = vec2(q.x * c - q.y * s, q.x * s + q.y * c) + uPos;
    vec2 cell = vec2(mod(uIndex, 4.), floor(uIndex / 4.)); vUv = (cell + .5 + p * .492) / vec2(4., 2.);
    gl_Position = vec4(q.x / uView.x * 2. - 1., 1. - q.y / uView.y * 2., 0., 1.);
  }`;
  const SPRITE = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uAtlas; uniform float uShadow, uLight;
  void main(){
    if (uShadow > 0.) { float a = textureLod(uAtlas, vUv, 4.4).a * .5 + textureLod(uAtlas, vUv, 5.6).a * .5; o = vec4(vec3(.002, .06, .05) * a * uShadow, a * uShadow); }
    else { vec4 c = texture(uAtlas, vUv); o = vec4(c.rgb * uLight, c.a); }
  }`;

  // ---------- pomocnicze ----------
  const hex = (h) => { h = h.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); const n = parseInt(h, 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const program = (vert, frag) => {
    const pr = gl.createProgram();
    gl.attachShader(pr, compile(gl.VERTEX_SHADER, vert)); gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr);
    return { pr, u: null };
  };
  const ready = (P) => { // sprawdzenie dopiero po zleceniu wszystkich: karta kompiluje je równolegle
    if (P.u) return P;
    if (!gl.getProgramParameter(P.pr, gl.LINK_STATUS) && !gl.isContextLost()) {
      const bad = gl.getAttachedShaders(P.pr).map((s) => gl.getShaderInfoLog(s)).join("\n");
      throw new Error("inkWater: shader się nie skompilował. " + bad);
    }
    P.u = {};
    const n = gl.getProgramParameter(P.pr, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(P.pr, i).name.replace("[0]", ""); P.u[name] = gl.getUniformLocation(P.pr, name); }
    return P;
  };
  const target = (w, h, half, wrap, mip) => {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    if (half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h };
  };
  const drop = (t) => { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); } };
  const pair = (w, h) => ({ read: target(w, h, true, gl.CLAMP_TO_EDGE), write: target(w, h, true, gl.CLAMP_TO_EDGE), swap() { const t = this.read; this.read = this.write; this.write = t; } });
  const dropPair = (p) => { if (p) { drop(p.read); drop(p.write); } };
  const pass = (P, to, set) => {
    ready(P); gl.useProgram(P.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fbo : null);
    gl.viewport(0, 0, to ? to.w : canvas.width, to ? to.h : canvas.height);
    let unit = 0;
    const tex = (name, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P.u[name], unit++); };
    if (set) set(P.u, tex);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  let P, cells, noise, bed, atlas, wordTex;
  function setup() { // wszystko, co ginie razem z kontekstem (rozszerzenia też trzeba włączyć od nowa)
    gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_color_buffer_half_float");
    P = { cells: program(VERT, CELLS), noise: program(VERT, NOISE), bed: program(VERT, BED), leaves: program(VERT, LEAVES), ripple: program(VERT, RIPPLE), trail: program(VERT, TRAIL), slope: program(VERT, SLOPE), ink: program(VERT, INK), draw: program(VERT, DRAW), sprite: program(SPRITE_V, SPRITE) };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const bake = (prog, w, h, half, wrap) => { const t = target(w, h, half, wrap, true); pass(prog, t); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.generateMipmap(gl.TEXTURE_2D); return t; };
    cells = bake(P.cells, 1024, 1024, true, gl.REPEAT);
    noise = bake(P.noise, 256, 256, true, gl.REPEAT);
    bed = bake(P.bed, 1024, 1024, false, gl.REPEAT);
    atlas = bake(P.leaves, 2048, 2048, false, gl.CLAMP_TO_EDGE);
    wordTex = gl.createTexture();
    height = slope = trail = ink = null; gridKey = "";
  }

  // ---------- układ ----------
  let W = 1, H = 1, unit = 40, view = [36, 22.5], cell = 0.0987, pad = 1.2, domain = [1, 1], grid = [1, 1], gridKey = "";
  let height = null, slope = null, trail = null, ink = null, box = null, fill = 1, floats = [];
  const pen = document.createElement("canvas").getContext("2d");

  function printWord(refill) { // drukuje napis z HTML do wzoru
    if (!title) return;
    const base = root.getBoundingClientRect(), r = title.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) { box = null; return; }
    const m = 1.1 * unit, x = r.left - base.left - root.clientLeft - m, y = r.top - base.top - root.clientTop - m, w = r.width + 2 * m, h = r.height + 2 * m;
    const k = Math.min(2.2, 1600 / w, 1600 / h), tw = Math.max(8, Math.round(w * k)), th = Math.max(8, Math.round(h * k));
    if (!ink || ink.read.w !== tw || ink.read.h !== th) { dropPair(ink); ink = pair(tw, th); refill = true; }
    box = { at: [x / unit, y / unit], size: [w / unit, h / unit] };
    pen.canvas.width = tw; pen.canvas.height = th; pen.setTransform(k, 0, 0, k, 0, 0); pen.textBaseline = "alphabetic"; pen.fillStyle = "#fff";
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT), range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const cs = getComputedStyle(node.parentElement);
      pen.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      if ("letterSpacing" in pen) pen.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      for (const q of node.data.matchAll(/\S+/g)) {
        range.setStart(node, q.index); range.setEnd(node, q.index + q[0].length);
        const c = range.getClientRects()[0];
        if (!c) continue;
        const word = cs.textTransform === "uppercase" ? q[0].toUpperCase() : cs.textTransform === "lowercase" ? q[0].toLowerCase() : q[0];
        const mt = pen.measureText(word), asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent;
        pen.fillText(word, c.left - r.left + m, c.top - r.top + m + (c.height - asc - desc) / 2 + asc);
      }
    }
    gl.bindTexture(gl.TEXTURE_2D, wordTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pen.canvas);
    for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v);
    if (refill) fill = 1;
  }

  function scatter() { // rozrzuca liście bez nakładania, z ominięciem napisu
    let seed = 11;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 8; i++) rnd();
    floats = [];
    const base = root.getBoundingClientRect(), keep = [...root.querySelectorAll("[data-ink-avoid]")].map((e) => { const q = e.getBoundingClientRect(); return [(q.left - base.left) / unit, (q.top - base.top) / unit, (q.right - base.left) / unit, (q.bottom - base.top) / unit]; });
    const n = Math.min(80, Math.round(o.leaves * Math.min(1, (view[0] * view[1]) / 420)));
    for (let tries = 0; floats.length < n && tries < 1500; tries++) {
      const flower = floats.length % 6 === 1, size = flower ? 1.6 + rnd() * 0.6 : 2.3 + rnd() * 1.4;
      const x = rnd() * view[0], y = rnd() * view[1], r = size * 0.5;
      if (box && x > box.at[0] + 0.4 - r && x < box.at[0] + box.size[0] - 0.4 + r && y > box.at[1] + 0.5 - r && y < box.at[1] + box.size[1] - 0.5 + r) continue;
      if (keep.some((q) => x > q[0] - r && x < q[2] + r && y > q[1] - r && y < q[3] + r)) continue;
      if (floats.some((f) => Math.hypot(f.rx - x, f.ry - y) < f.r + r + 1.1)) continue;
      floats.push({ rx: x, ry: y, x, y, vx: 0, vy: 0, a: rnd() * 6.28, va: 0, r, size, kind: flower ? 7 : Math.floor(rnd() * 7), ph: rnd() * 6.28, bob: 0 });
    }
  }

  function layout() {
    const w = root.clientWidth, h = root.clientHeight;
    if (w < 2 || h < 2 || gl.isContextLost()) return;
    W = w; H = h; unit = h / o.visibleUnits;
    if (unit > w / 13) unit = Math.max(h / 34, w / 13); // wąski ekran: mniejsza skala, żeby siatka miała więcej niż jedno oczko
    view = [w / unit, h / unit];
    const dpr = Math.min(window.devicePixelRatio || 1, o.maxDpr);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    domain = [view[0] + pad * 2, view[1] + pad * 2]; cell = Math.max(0.0987, Math.max(domain[0], domain[1]) / 640);
    grid = [Math.round(domain[0] / cell), Math.round(domain[1] / cell)];
    if (grid.join() !== gridKey) { gridKey = grid.join(); dropPair(height); dropPair(trail); drop(slope); height = pair(grid[0], grid[1]); trail = pair(grid[0] >> 1, grid[1] >> 1); slope = target(grid[0], grid[1], true, gl.CLAMP_TO_EDGE); }
    printWord(true); scatter();
    if (still) { prepareStill(); }
  }

  // ---------- kursor ----------
  let mouse = null, prev = null, inkPrev = null, vel = [0, 0], drops = [], rings = [], clock = 0;
  const local = (e) => { const r = root.getBoundingClientRect(); return [(e.clientX - r.left - root.clientLeft) / unit, (e.clientY - r.top - root.clientTop) / unit]; };
  const onMove = (e) => {
    const m = local(e);
    if (m[0] < -3 || m[1] < -3 || m[0] > view[0] + 3 || m[1] > view[1] + 3) { mouse = prev = inkPrev = null; return; }
    mouse = m; if (!prev) { prev = m; inkPrev = m; }
  };
  const onDown = (e) => { splash(...local(e)); };
  function splash(x, y) { // krąg: duża kropla i po 0,3 s druga, o połowę słabsza
    drops.push({ at: clock, x, y, s: 0.71 }, { at: clock + 0.3, x, y, s: 0.355 });
    rings.push({ t: clock, x, y }); if (rings.length > 8) rings.shift();
  }
  if (!still) { window.addEventListener("pointermove", onMove, { passive: true }); root.addEventListener("pointerdown", onDown); }

  // ---------- pętla ----------
  const water = (u, tex) => {
    tex("uRip", slope.tex); tex("uNoise", noise.tex);
    gl.uniform2fv(u.uRipSize, grid); gl.uniform2fv(u.uRipDomain, domain); gl.uniform2f(u.uRipPad, pad, pad);
    gl.uniform1f(u.uTime, clock * o.speed); gl.uniform1f(u.uCell, cell);
  };
  const FAR = [-99, -99];
  let acc = 0;
  function stepWaves(dt) {
    acc = Math.min(acc + dt, 0.05);
    while (acc >= 1 / 60) {
      acc -= 1 / 60;
      let a = FAR, b = FAR, f = 0, way = [1, 0];
      if (mouse && prev) {
        const v = Math.hypot(vel[0], vel[1]) * 0.475, k = Math.max(0, Math.min(1, (v - 1) / 5));
        f = Math.hypot(mouse[0] - prev[0], mouse[1] - prev[1]) > 0.002 ? 0.1 * k * k * (3 - 2 * k) : 0; const vv = Math.hypot(vel[0], vel[1]) || 1; way = [vel[0] / vv, vel[1] / vv];
        a = [prev[0] + pad, prev[1] + pad]; b = [mouse[0] + pad, mouse[1] + pad]; prev = mouse;
      }
      const i = drops.findIndex((q) => q.at <= clock), d = i >= 0 ? drops.splice(i, 1)[0] : null;
      pass(P.ripple, height.write, (u, tex) => {
        tex("uH", height.read.tex); gl.uniform2f(u.uTexel, 1 / grid[0], 1 / grid[1]); gl.uniform2fv(u.uDomain, domain);
        gl.uniform2fv(u.uA, a); gl.uniform2fv(u.uB, b); gl.uniform1f(u.uFinger, f * 0.5); gl.uniform1f(u.uCell, cell);
        gl.uniform4f(u.uDrop, d ? d.x + pad : -99, d ? d.y + pad : -99, 0.316, d ? d.s : 0);
      });
      height.swap();
      pass(P.trail, trail.write, (u, tex) => { tex("uT", trail.read.tex); gl.uniform2fv(u.uDomain, domain); gl.uniform2fv(u.uA, a); gl.uniform2fv(u.uB, b); gl.uniform2fv(u.uDir, way); gl.uniform1f(u.uPower, f * 10); gl.uniform1f(u.uKeep, Math.exp(-2.3 / 60)); gl.uniform1f(u.uSeed, Math.floor(clock * 5) * 3.7); });
      trail.swap();
    }
    pass(P.slope, slope, (u, tex) => { tex("uH", height.read.tex); gl.uniform2f(u.uTexel, 1 / grid[0], 1 / grid[1]); });
  }
  function stepInk(dt) {
    if (!box || !ink) return;
    let a = FAR, b = FAR, push = [0, 0];
    if (mouse && inkPrev) {
      const dx = (mouse[0] - inkPrev[0]) / dt, dy = (mouse[1] - inkPrev[1]) / dt, v = Math.hypot(dx, dy), k = v > o.maxDrag ? o.maxDrag / v : 1;
      push = [dx * k, dy * k]; a = inkPrev; b = mouse; inkPrev = mouse;
    }
    pass(P.ink, ink.write, (u, tex) => {
      water(u, tex); tex("uInk", ink.read.tex); tex("uWord", wordTex);
      gl.uniform2fv(u.uBox, box.size); gl.uniform2fv(u.uBoxAt, box.at); gl.uniform2f(u.uInkTexel, 1 / ink.read.w, 1 / ink.read.h);
      gl.uniform2fv(u.uA, a); gl.uniform2fv(u.uB, b); gl.uniform2fv(u.uPush, push); gl.uniform1f(u.uDt, dt); gl.uniform1f(u.uFill, fill);
      gl.uniform1f(u.uRadius, o.dragRadius); gl.uniform1f(u.uSlosh, o.slosh); gl.uniform1f(u.uSwirl, o.swirl);
      gl.uniform1f(u.uSpread, o.spread); gl.uniform1f(u.uSettle, o.settle); gl.uniform1f(u.uRestore, o.restore);
    });
    ink.swap(); fill = 0;
  }
  function stepFloats(dt) { // liście: sprężyna do swojego miejsca, kursor i kręgi je odpychają
    const v = Math.hypot(vel[0], vel[1]);
    for (const f of floats) {
      let ax = (f.rx + Math.sin(clock * 0.31 + f.ph) * 0.22 - f.x) * 2.6, ay = (f.ry + Math.cos(clock * 0.27 + f.ph * 2) * 0.2 - f.y) * 2.6, spin = Math.sin(clock * 0.2 + f.ph) * 0.01;
      if (mouse) {
        const dx = f.x - mouse[0], dy = f.y - mouse[1], d = Math.hypot(dx, dy) + 1e-4, R = 2.25 + f.r * 0.4;
        if (d < R) { const k = 1.4 * 6.76 * (1 - d / R) ** 2 * Math.min(1, 0.25 + v / 10); ax += (dx / d) * k; ay += (dy / d) * k; spin += ((dx * vel[1] - dy * vel[0]) / d) * 0.02 * (1 - d / R); }
      }
      f.bob *= Math.exp(-dt * 5);
      for (const r of rings) {
        const t = clock - r.t, dx = f.x - r.x, dy = f.y - r.y, d = Math.hypot(dx, dy) + 1e-4, k = Math.exp(-(((d - 4.2 * t) / 0.8) ** 2)) * Math.exp(-t / 0.9);
        ax += (dx / d) * k * 12; ay += (dy / d) * k * 12; spin += k * 0.35 * Math.sin(f.ph * 7) * 3; f.bob = Math.max(f.bob, k * 0.06);
      }
      const damp = Math.exp(-dt * 1.9);
      f.vx = (f.vx + ax * dt) * damp; f.vy = (f.vy + ay * dt) * damp; f.va = (f.va + spin * dt * 6) * Math.exp(-dt * 1.4);
      f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt;
    }
  }
  function draw() {
    pass(P.draw, null, (u, tex) => {
      water(u, tex); tex("uCells", cells.tex); tex("uBed", bed.tex); tex("uInk", ink ? ink.read.tex : noise.tex); tex("uTrail", trail.read.tex);
      gl.uniform2fv(u.uView, view); gl.uniform1f(u.uHasInk, box && ink ? 1 : 0);
      if (box) { gl.uniform2fv(u.uBox, box.size); gl.uniform2fv(u.uBoxAt, box.at); }
      gl.uniform3fv(u.uDeep, o.deep.flatMap(hex)); gl.uniform3fv(u.uLace, o.lace.flatMap(hex)); gl.uniform3fv(u.uInkC, hex(o.ink)); gl.uniform1f(u.uSurface, o.surface);
    });
    if (!floats.length) return;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const S = ready(P.sprite); gl.useProgram(S.pr);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlas.tex); gl.uniform1i(S.u.uAtlas, 0); gl.uniform2fv(S.u.uView, view);
    for (const shade of [1, 0]) for (const f of floats) {
      const z = 1 + f.bob, len = f.size * z * (f.kind === 7 ? 1.9 : 1.1);
      gl.uniform1f(S.u.uShadow, shade ? (f.kind === 7 ? 0.3 : 0.55) : 0); gl.uniform1f(S.u.uLight, 0.93 + 0.12 * Math.min(1, f.x / view[0]));
      gl.uniform2f(S.u.uPos, f.x - (shade ? 0.12 + f.bob * 2 : 0), f.y + (shade ? (f.kind === 7 ? 0.17 : 0.28) + f.bob * 4 : 0));
      gl.uniform2f(S.u.uSize, len * 0.5, len); gl.uniform1f(S.u.uAngle, f.a); gl.uniform1f(S.u.uIndex, f.kind);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND);
  }

  let raf = 0, last = 0, onScreen = true, dead = false, posMouse = null;
  function frame(now) {
    raf = 0;
    if (dead || gl.isContextLost()) return;
    const dt = Math.max(0.001, Math.min(0.05, last ? (now - last) / 1000 : 1 / 60)); last = now;
    clock += dt;
    // wygładzona prędkość kursora (stała 0,08 s)
    const k = 1 - Math.exp(-dt / 0.08), m = mouse, q = posMouse || m;
    vel[0] += ((m && q ? (m[0] - q[0]) / dt : 0) - vel[0]) * k; vel[1] += ((m && q ? (m[1] - q[1]) / dt : 0) - vel[1]) * k; posMouse = m;
    rings = rings.filter((r) => clock - r.t < 5);
    stepWaves(dt); stepInk(dt); stepFloats(dt); draw();
    showHtml(false);
    wake();
  }
  function wake() { if (!raf && onScreen && !dead && !still) raf = requestAnimationFrame(frame); }
  function prepareStill() { clock = 4; stepWaves(0); stepInk(0.016); draw(); showHtml(false); } // jeden nieruchomy obraz

  const ro = new ResizeObserver(layout); ro.observe(root);
  const io = new IntersectionObserver((en) => { onScreen = en[en.length - 1].isIntersecting; if (onScreen) wake(); else { cancelAnimationFrame(raf); raf = 0; last = 0; } });
  io.observe(root);
  const mo = title ? new MutationObserver(() => { if (!gl.isContextLost()) { printWord(false); if (still) { fill = 1; prepareStill(); } } }) : null;
  if (mo) mo.observe(title, { childList: true, characterData: true, subtree: true });
  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; showHtml(true); };
  const onBack = () => { setup(); layout(); last = 0; wake(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);

  setup(); layout(); wake();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead && !gl.isContextLost()) layout(); });

  return {
    redraw: layout, // po zmianie CSS napisu
    splash(x, y) { splash(x / unit, y / unit); }, // krąg w punkcie sekcji podanym w px
    set(next) { Object.assign(o, next); if (still) prepareStill(); }, // zmiana opcji w locie (leaves i visibleUnits wymagają potem redraw())
    destroy() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); if (mo) mo.disconnect();
      window.removeEventListener("pointermove", onMove); root.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const ext = gl.getExtension("WEBGL_lose_context"); if (ext) ext.loseContext();
      canvas.remove(); root.classList.remove("inkw-root"); showHtml(true); if (title) title.style.color = oldColor; dropStyle();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { inkWater };
```

---

## Animacja 12: Karpie uciekające przed kursorem

**Co znajduje się na animacji:** Pod powierzchnią pływają cztery karpie, białe w czerwone łaty, złote i ciemne. Wolno zmieniają kierunek i omijają się nawzajem. Szybki ruch kursora albo kliknięcie je płoszy: przyspieszają i odpływają. W stopce dokumentacji pływają za linkami, w wodzie w kolorze strony.

**Jak to jest zrobione:** Każda ryba sama wybiera cel i skręca do niego z ograniczoną zwrotnością, odpychając się od sąsiadów i brzegów. Ruch ogona zależy od prędkości, a skręt wygina kręgosłup. Kursor podsuwa rybom cel po przeciwnej stronie.

**Gdzie pasuje:** Tło i kursor, Ilustracje i ikony

**Parametry odczytane z oryginału:** 4 ryby, długość 3 ± 30%, prędkość 2,4 ± 25%, skręt 0,8 rad na sekundę, odstęp 4. Ucieczka: promień od 3 do 6, przyspieszenie do 3,2 raza, gaśnie o 0,9 na sekundę. Kliknięcie płoszy w promieniu 6. Ogon 4 + 1,2 razy prędkość. Barwy #f3eee4, #e2461b, #bb8a32 i #1a1a1a.

**Gotowy komponent:** `karpie-w-wodzie.js` (jeden plik, bez zależności).

**Użycie:**

```html
<footer id="stopka" style="position:relative;padding:220px 8vw 80px;background:#f6f2ee">
  <a href="#kontakt">Kontakt</a>
</footer>
<script src="karpie-w-wodzie.js"></script>
<script>koiPond(document.getElementById("stopka"));</script>
```

**Kod pliku `karpie-w-wodzie.js`:**

```js
/**
 * Karpie w wodzie
 * Pod treścią sekcji (np. stopki) pływają karpie. Wolno zawracają i omijają się nawzajem, a szybki ruch kursora albo kliknięcie je płoszy.
 *
 * Użycie:
 *   <footer id="stopka" style="position:relative;padding:220px 8vw 80px;background:#f6f2ee">
 *     <a href="#kontakt">Kontakt</a>
 *   </footer>
 *   <script src="karpie-w-wodzie.js"></script>
 *   <script>koiPond(document.getElementById("stopka"));</script>
 *
 * Sekcja musi mieć tło w kolorze strony i co najmniej ok. 300 px wysokości (stąd duży górny padding w przykładzie). Komponent wkłada
 * do niej jedno płótno WebGL2 pod całą treść, więc linki zostają na wierzchu i działają. U góry woda pojawia się z tła na odcinku fade px.
 *
 * Kolory: theme "light" albo "dark" ustawia wodę do jasnej lub ciemnej strony, a opcje water i lace pozwalają podać własne.
 * Zmiana w locie: set({ theme: "dark" }). Ryby opisujesz w opcji fish: base to kolor ciała, patch to łaty, spot to kropki (opcjonalne),
 * patches to ilość łat od 0 do 1. Najwyżej 8 ryb.
 *
 * Mechanizm: każda ryba płynie do własnego celu i skręca z ograniczoną zwrotnością, odpychając się od sąsiadów i brzegów. Skręt wygina
 * jej kręgosłup, a tempo ogona zależy od prędkości. Kursor płoszy ryby i przenosi im cel na drugą stronę. Fale liczy mała siatka
 * wysokości: jej nachylenie wygina obraz ryb i jasną siatkę światła na wodzie. Każda ryba
 * płynie na innej głębokości: im głębiej, tym bardziej rozmyta i zmieszana z kolorem wody (opcja haze).
 *
 * Bez WebGL2 zostaje zwykła sekcja bez wody. Przy „ogranicz ruch” ryby i woda stoją nieruchomo.
 * Na wąskim ekranie skala maleje, a ryb jest tyle samo. Jedna sekcja = jeden kontekst WebGL.
 *
 * Zależności: brak. Jeden plik.
 */
function koiPond(root, options) {
  const o = Object.assign(
    {
      theme: "light", // "light" jasna woda, "dark" ciemna
      water: null, // własna woda: [lewa strona, środek, prawy górny róg]
      lace: null, // własna siatka światła: [lewa strona, środek, prawy górny róg]
      fish: [
        { base: "#f3eee4", patch: "#e2461b", patches: 0.55 },
        { base: "#1a1a1a", patch: "#e4521f", spot: "#f2ece2", patches: 0.8 },
        { base: "#f3eee4", patch: "#df4a1c", spot: "#141414", patches: 0.6 },
        { base: "#bb8a32", patch: "#dea97b", patches: 0.35 },
      ],
      length: 3, // długość ryby bez ogona, w jednostkach (jednostka to ok. 40 px), każda inna o ±30%
      swim: 2.4, // prędkość w jednostkach na sekundę, ±25%
      turn: 0.8, // zwrotność w radianach na sekundę
      spacing: 4, // odstęp, od którego ryby się odpychają
      flee: 3, // zasięg płoszenia kursorem (szybki ruch podwaja)
      scatter: 6, // zasięg płoszenia kliknięciem
      haze: 1, // jak mocno woda zamgla ryby: 1 = jak w oryginale (rozmyte, przygaszone, najdalsze ledwo widać), 0 = ostre, tuż pod powierzchnią
      fade: 240, // na ilu px od góry woda wyłania się z tła
      unit: 40, // ile px ma jednostka (mniej = drobniejsza siatka i mniejsze ryby)
      speed: 1, // tempo wody
      maxDpr: 1.5, // górna granica gęstości obrazu; mniej = lżej dla karty
    },
    options || {}
  );
  if (!root) { console.warn("koiPond: nie ma elementu, do którego mam włożyć wodę."); return null; }
  // ---------- style, które zawsze przegrywają ze stylami strony ----------
  let style = document.getElementById("koip-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "koip-style";
    style.textContent = `:where(.koip-root){position:relative;overflow:hidden;isolation:isolate;touch-action:pan-y}
:where(.koip-canvas){position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = Number(style.dataset.uses || 0) + 1;
  root.classList.add("koip-root");
  const dropStyle = () => { const n = Number(style.dataset.uses) - 1; style.dataset.uses = n; if (n < 1) style.remove(); };

  const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const THEMES = { light: { water: ["#ebe6df", "#ece7e0", "#f1ede7"], lace: ["#f7f4ef", "#fcfaf7", "#ffffff"] }, dark: { water: ["#060403", "#070504", "#0b0807"], lace: ["#1d1a17", "#24201d", "#332e29"] } };
  const look = () => { const t = THEMES[o.theme] || THEMES.light; return { water: o.water || t.water, lace: o.lace || t.lace }; };
  const canvas = document.createElement("canvas");
  canvas.className = "koip-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) {
    return { redraw() {}, set() {}, splash() {}, destroy() { root.classList.remove("koip-root"); dropStyle(); } };
  }
  root.appendChild(canvas);

  // ---------- shadery ----------
  const VERT = `#version 300 es
  in vec2 p; out vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const HEAD = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o;
  float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float grain(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec2 h2(vec2 p){ float n = h1(p); return vec2(n, h1(p + n + 17.17)); }
  float vnoise(vec2 p, float per){ // szum powtarzalny co "per" kratek
    vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(mix(h1(mod(i, per)), h1(mod(i + vec2(1, 0), per)), f.x), mix(h1(mod(i + vec2(0, 1), per)), h1(mod(i + 1., per)), f.x), f.y);
  }`;
  // Obraz pomocniczy 1: odległość do najbliższego punktu (x) i do granicy między punktami (y), kafel 13 x 13 jednostek
  const CELLS = `${HEAD}
  void main(){
    vec2 g = vUv * 10., i = floor(g); float d = 9., d2 = 9.;
    for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
      vec2 c = i + vec2(x, y); vec2 q = c + .5 + (h2(mod(c, 10.) + 3.7) - .5) * .92;
      float e = length(q - g); d2 = min(d2, max(d, e)); d = min(d, e);
    }
    o = vec4(d * 1.3, (d2 - d) * 1.3, 0., 1.);
  }`;
  // Obraz pomocniczy 2: trzy niezależne miękkie szumy
  const NOISE = `${HEAD}
  float f(vec2 s){ return (vnoise(vUv * 5. + s, 5.) * .5 + vnoise(vUv * 10. + s * 2., 10.) * .28 + vnoise(vUv * 20. + s * 3., 20.) * .14 + vnoise(vUv * 40. + s * 4., 40.) * .08); }
  void main(){ o = vec4(clamp((vec3(f(vec2(0)), f(vec2(31.)), f(vec2(77.))) - .5) * 1.45 + .5, 0., 1.), 1.); }`;
  // Krok fali: każdy punkt dąży do średniej sąsiadów. Dwie niezależne fale: xy od kursora (tylko wyginają obraz), zw od kropli (widać ich kręgi)
  const RIPPLE = `${HEAD}
  uniform sampler2D uH; uniform vec2 uTexel, uDomain, uA, uB; uniform float uFinger, uCell; uniform vec4 uDrop, uTrail[8]; // kropla: x, y, promień, siła; ślad ryby: skąd, dokąd
  uniform float uTrailF[8];
  float seg(vec2 q, vec2 a, vec2 b){ vec2 pa = q - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0., 1.)); }
  void main(){
    vec4 c = texture(uH, vUv);
    #define S(i, j) texture(uH, vUv + vec2(i, j) * uTexel).xz
    vec2 lap = ((S(1, 0) + S(-1, 0) + S(0, 1) + S(0, -1)) * 4. + S(1, 1) + S(-1, 1) + S(1, -1) + S(-1, -1) - 20. * c.xz) / 6.;
    vec2 e = min(vUv, 1. - vUv);
    vec2 h = (2. * c.xz - c.yw + lap * .5) * mix(.8, 1., smoothstep(0., .06, min(e.x, e.y))) * .956;
    vec2 q = vUv * uDomain;
    float f = seg(q, uA, uB) / max(.244, 3. * uCell); f *= f;
    h.x -= uFinger * (.35 + 1.3 * vnoise(q * .9, 997.)) * (exp(-2. * f) - .25 * exp(-.5 * f));
    float a = length(q - uDrop.xy) / max(uDrop.z, 3. * uCell);
    h.y -= uDrop.w * cos(3.1416 * a) * exp(-a * a);
    for (int i = 0; i < 8; i++) { if (uTrailF[i] <= 0.) continue; float t = seg(q, uTrail[i].xy, uTrail[i].zw) / max(.42, 3. * uCell); h.x -= uTrailF[i] * (exp(-2. * t * t) - .25 * exp(-.5 * t * t)); }
    o = vec4(h.x, c.x, h.y, c.z);
  }`;
  // Z wysokości: nachylenie obu fal (xy), wypukłość samych kropli (z), największa krzywizna (w)
  const SLOPE = `${HEAD}
  uniform sampler2D uH; uniform vec2 uTexel;
  void main(){
    #define S(i, j) texture(uH, vUv + vec2(i, j) * uTexel).xz
    vec2 c0 = S(0, 0), r0 = S(2, 0), l0 = S(-2, 0), t0 = S(0, 2), b0 = S(0, -2), rt = S(2, 2), lt = S(-2, 2), rb = S(2, -2), lb = S(-2, -2), one = vec2(1.);
    float c = dot(c0, one), r = dot(r0, one), l = dot(l0, one), t = dot(t0, one), b = dot(b0, one);
    float xx = (dot(S(4, 0) + S(-4, 0), one) - 2. * c) / 4., yy = (dot(S(0, 4) + S(0, -4), one) - 2. * c) / 4., xy = dot(rt - lt - rb + lb, one) / 4., df = (xx - yy) / 2.;
    o = vec4(r - l, t - b, c0.y - ((l0.y + r0.y + t0.y + b0.y) * 4. + rt.y + lt.y + rb.y + lb.y) / 20., abs((xx + yy) / 2.) + sqrt(df * df + xy * xy));
  }`;
  // Wspólne: gładki odczyt fal i wygięcie wody. Jednostki "s" to jednostki rysunku siatki
  const WATER = `
  uniform sampler2D uRip, uNoise; uniform vec2 uRipSize, uRipDomain, uRipPad; uniform float uTime, uCell;
  vec4 ripple(vec2 p){
    vec2 q = (p + uRipPad) / uRipDomain * uRipSize - .5, i = floor(q), f = q - i, f2 = f * f, f3 = f2 * f;
    vec2 w1 = (3. * f3 - 6. * f2 + 4.) / 6., g0 = pow(1. - f, vec2(3.)) / 6. + w1, w3 = f3 / 6., g1 = 1. - g0;
    vec2 a = (i - .5 + w1 / g0) / uRipSize, b = (i + 1.5 + w3 / g1) / uRipSize;
    return (texture(uRip, a) * g0.x + texture(uRip, vec2(b.x, a.y)) * g1.x) * g0.y + (texture(uRip, vec2(a.x, b.y)) * g0.x + texture(uRip, b) * g1.x) * g1.y;
  }
  vec3 drift(vec2 s){ // dwa szumy płynące w różne strony
    vec2 w = s * 2.95; float t = uTime * 2.15;
    vec3 a = texture(uNoise, w * .11 + t * vec2(.013, .008)).xyz, b = texture(uNoise, w * vec2(-.083, .091) + t * vec2(-.006, .012)).xyz;
    return vec3((a.xy + b.yx - 1.) * .185, a.z + b.z - 1.);
  }
  vec2 bendOf(vec4 r){ return r.xy * 3.2 * (4. / max(r.w * 3.2 / (uCell * .385), 4.)); } // hamulec, żeby rysunek się nie zawijał
  `;
  // Obraz końcowy: woda, ryby wygięte przez fale, na nich siatka światła i kręgi
  const DRAW = `${HEAD}${WATER}
  uniform sampler2D uCells, uFish; uniform vec2 uView; uniform vec3 uDeep[3], uLace[3]; uniform float uFade, uDark;
  vec3 tri(vec3 c[3], float u){ return u < .3 ? mix(c[0], c[1], u / .3) : mix(c[1], c[2], (u - .3) / .7); }
  void main(){
    vec2 uv = vec2(vUv.x, 1. - vUv.y), p = uv * uView, s = (p - uView * .5) * .385;
    vec4 rip = ripple(p); vec3 dr = drift(s); vec2 rb = bendOf(rip), bend = dr.xy + rb;
    float U = clamp(.05 + uv.x * .34 + .25 * uv.x * (1. - uv.y), 0., 1.);
    vec2 s2 = s + bend * 1.7, s3 = s2 * 1.2 + (textureLod(uNoise, s2 * .62, 1.5).xy - .5) * .45 + (textureLod(uNoise, s2.yx * 1.05 + .3, 2.).xy - .5) * .14;
    vec2 ce = texture(uCells, s3 / 13.).xy; float bump = texture(uCells, (s2 * 4.4 + vec2(3.7, 1.3)) / 13.).x;
    float N = ce.y * .5 - .085 * smoothstep(.8, 1.2, ce.x) + (.5 - bump) * .02, slow = texture(uNoise, s * .043 + vec2(.2, .6) + uTime * .004).z;
    float thr = -.018 + dr.z * .06 + (slow - .5) * .12 + U * .09, aa = max(fwidth(N), 1e-4) * .75, soft = .012, lace = 1. - smoothstep(thr - aa - soft, thr + aa + soft, N), glow = smoothstep(.2, -.02, N - thr);
    vec3 water = tri(uDeep, U), light = tri(uLace, U), col = water * (1. + (texture(uNoise, s * .16 + 1.7).y - .5) * mix(.05, .25, uDark));
    float deep = smoothstep(.05, .3, textureLod(uCells, (s * .92 + bend * 2.1 + 4.2) / 13., 1.5).x - textureLod(uCells, (s * .92 + bend * 2.1 + 4.2) / 13., 4.6).x); col = mix(col, light, deep * .22);
    vec2 fb = (dr.xy * .4 + rb * 1.17) * .58 / .385; fb /= length(fb) / .94 + 1.; vec2 fu = (p + fb) / uView; // ryby widziane przez fale
    vec4 f = texture(uFish, vec2(fu.x, 1. - fu.y)); col = col * (1. - f.a) + f.rgb;
    col = mix(col, light, glow * glow * .42); col = mix(col, light, lace * mix(.92, .85, uDark));
    float ring = rip.z * 4. + dot(rip.xy, vec2(-.1, .08)), ra = max(fwidth(ring), 1e-4) * .75 + .003;
    col = mix(col, light, smoothstep(.03 - ra, .03 + ra, ring) * .6); col = mix(col, water * mix(.955, .6, uDark), smoothstep(.03 - ra, .03 + ra, -ring) * .5);
    col += (grain(gl_FragCoord.xy + floor(uTime * 24.) * 7.13) - .5) * .012; float a = smoothstep(0., 1., uv.y * uView.y / uFade);
    o = vec4(clamp(col, 0., 1.) * a, a);
  }`;
  // Ryba: wstążka wzdłuż kręgosłupa. s = 0 pysk, 1 koniec ogona, t = odległość od osi w długościach ryby
  const FISH_V = `#version 300 es
  in vec4 p; uniform vec2 uView, uShift; out vec2 vS; void main(){ vS = p.zw; vec2 q = (p.xy + uShift) / uView; gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.); }`;
  const FISH = `${HEAD.replace("in vec2 vUv;", "in vec2 vS;")}
  uniform vec3 uBase, uPatch, uSpot, uMurkC; uniform float uSoft, uSeed, uPatches, uSpots, uMurk, uShadow, uFlap, uBlur;
  float n2(vec2 p){ return vnoise(p + uSeed * 31.7, 997.); }
  float body(float s){ return .110 * pow(max(sin(3.1416 * pow(clamp(s / .87, 0., 1.), .6)), 0.), .85) + .010 * smoothstep(.6, .8, s) * step(s, .87); }
  float fin(vec2 q, vec2 c, float a, vec2 r){ q -= c; q = vec2(q.x * cos(a) + q.y * sin(a), -q.x * sin(a) + q.y * cos(a)); q.y += q.x * q.x * 3.; return length(q / r) - 1.; }
  void main(){
    float s = vS.x, t = vS.y, at = abs(t), w = body(s), px = max(fwidth(t), fwidth(s)) + uBlur + uSoft; // uSoft: rozmycie głębokości
    float inBody = smoothstep(px, -px, at - w) * step(0., s) * step(s, .88);
    float half_ = .012 + max(s - .785, 0.) * 1.08, cut = 1. - .10 * pow(max(1. - at / .19, 0.), 1.2) - .06 * smoothstep(.13, .22, at); // rozdwojony ogon
    float inTail = smoothstep(px, -px, at - half_) * smoothstep(.79, .81, s) * smoothstep(cut + px, cut - px, s);
    float flap = uFlap * .25, f1 = fin(vec2(s, at), vec2(.345, .136), .95 + flap, vec2(.09, .038)), f2 = fin(vec2(s, at), vec2(.585, .088), .75 + flap * .5, vec2(.05, .02));
    float inFin = max(smoothstep(px * 14., -px * 14., f1), smoothstep(px * 20., -px * 20., f2)) * (1. - inBody);
    if (uShadow > 0.) { float a = max(inBody, max(inTail, inFin) * .5) * uShadow; o = vec4(uMurkC * .55 * a, a); return; }
    float a = max(inBody, max(inTail * .62, inFin * .55)); if (a < .004) discard;
    // umaszczenie: łaty w dwóch skalach szumu, potem kropki
    float n = n2(vec2(s * 4.6, t * 7.5)) * .7 + n2(vec2(s * 11., t * 16.) + 5.) * .3, m = n2(vec2(s * 7.5, t * 12.) + 40.);
    float cut2 = mix(.78, .24, uPatches), ed = .03 + uSoft * 5.; vec3 col = mix(uBase, uPatch, smoothstep(cut2 - ed, cut2 + ed, n) * smoothstep(.93, .82, s)); col = mix(col, uSpot, uSpots * smoothstep(.66 - uSoft * 3., .70 + uSoft * 3., m) * smoothstep(.86, .7, s));
    float k = min(at / max(w, .004), 1.15); vec3 skin = col * (1.07 - .36 * k * k * k) + .09 * exp(-t * t * 1600.) * smoothstep(.12, .3, s); skin *= .97 + .06 * n2(vec2(s * 60., t * 60.)); // światło na grzbiecie, ciemniejsze boki
    skin = mix(skin, skin * .82, smoothstep(.012, .0, abs(at - .062 * smoothstep(.0, .2, s))) * step(s, .19) * step(.1, s)); // skrzela
    skin = mix(skin, vec3(.05), smoothstep(.0105, .006, length(vec2(s - .066, at - .05))) * (1. - smoothstep(.004, .012, uSoft))); // oczy
    float ray = .82 + .18 * sin(atan(t, s - .70) * 90.), ray2 = .86 + .14 * sin((at * 1.4 + s) * 170.); vec3 fins = mix(uBase, vec3(.9, .9, .9), .75);
    float dim = smoothstep(0., .02, uSoft); skin = mix(skin, vec3(dot(skin, vec3(.3, .59, .11))) * .5 + skin * .5 + .06, dim * .35); ray = mix(ray, .85, dim); ray2 = mix(ray2, .88, dim);
    vec3 c = mix(fins * mix(ray2, ray, step(.7, s)), skin, inBody); a = max(inBody, max(inTail * .62 * ray, inFin * .55 * ray2) * mix(1., .75, step(.95, s)));
    c = mix(c, uMurkC, uMurk); o = vec4(c * a, a);
  }`;

  // ---------- pomocnicze ----------
  const hex = (h) => { h = h.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); const n = parseInt(h, 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const program = (vert, frag) => {
    const pr = gl.createProgram();
    gl.attachShader(pr, compile(gl.VERTEX_SHADER, vert)); gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr);
    return { pr, u: null };
  };
  const ready = (P) => { // sprawdzenie dopiero po zleceniu wszystkich: karta kompiluje je równolegle
    if (P.u) return P;
    if (!gl.getProgramParameter(P.pr, gl.LINK_STATUS) && !gl.isContextLost()) {
      const bad = gl.getAttachedShaders(P.pr).map((s) => gl.getShaderInfoLog(s)).join("\n");
      throw new Error("koiPond: shader się nie skompilował. " + bad);
    }
    P.u = {};
    const n = gl.getProgramParameter(P.pr, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(P.pr, i).name.replace("[0]", ""); P.u[name] = gl.getUniformLocation(P.pr, name); }
    return P;
  };
  const target = (w, h, half, wrap, mip) => {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    if (half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h };
  };
  const drop = (t) => { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); } };
  const pair = (w, h) => ({ read: target(w, h, true, gl.CLAMP_TO_EDGE), write: target(w, h, true, gl.CLAMP_TO_EDGE), swap() { const t = this.read; this.read = this.write; this.write = t; } });
  const dropPair = (p) => { if (p) { drop(p.read); drop(p.write); } };
  const pass = (P, to, set) => {
    ready(P); gl.useProgram(P.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fbo : null);
    gl.viewport(0, 0, to ? to.w : canvas.width, to ? to.h : canvas.height);
    let unit = 0;
    const tex = (name, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P.u[name], unit++); };
    if (set) set(P.u, tex);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  let P, cells, noise, quad, ribbon, ribbonBuf, fishTex = null;
  function setup() { // wszystko, co ginie razem z kontekstem (rozszerzenia też trzeba włączyć od nowa)
    gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_color_buffer_half_float");
    P = { cells: program(VERT, CELLS), noise: program(VERT, NOISE), ripple: program(VERT, RIPPLE), slope: program(VERT, SLOPE), draw: program(VERT, DRAW), fish: program(FISH_V, FISH) };
    ribbon = gl.createVertexArray(); gl.bindVertexArray(ribbon); ribbonBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ribbonBuf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const bake = (prog, w, h, half, wrap) => { const t = target(w, h, half, wrap, true); pass(prog, t); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.generateMipmap(gl.TEXTURE_2D); return t; };
    cells = bake(P.cells, 1024, 1024, true, gl.REPEAT);
    noise = bake(P.noise, 256, 256, true, gl.REPEAT);
    height = slope = fishTex = null; gridKey = "";
  }

  // ---------- układ ----------
  let W = 1, H = 1, unit = 40, view = [36, 22.5], cell = 0.0987, pad = 1.2, domain = [1, 1], grid = [1, 1], gridKey = "";
  let height = null, slope = null;

  let school = [];
  const rnd = Math.random;
  const goalFor = (f) => { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 0.86; f.gx = view[0] / 2 + Math.cos(a) * r * view[0] / 2; f.gy = view[1] * 0.54 + Math.sin(a) * r * view[1] * 0.44; };
  function populate() {
    const list = o.fish.slice(0, 8); if (o.fish.length > 8) console.warn("koiPond: pokazuję 8 pierwszych ryb, więcej nie obsługuję.");
    school = list.map((look, i) => {
      const old = school[i], f = old || { q: 1 + (((i * 0.618 + 0.35) % 1) * 2 - 1) * 0.3, v: 1 + (((i * 0.382 + 0.2) % 1) * 2 - 1) * 0.25, a: rnd() * 6.283, bend: 0, phase: rnd() * 6, scare: 0, dp: i * 1.7 + rnd(), seed: i * 3.1 + 1.3, level: 0.28 + 0.62 * ((i * 0.618 + 0.42) % 1), deep: 0.5 };
      f.look = look; if (!old || f.x > view[0] * 1.2) { f.x = ((i + 0.5) / list.length) * view[0]; f.y = view[1] * (0.4 + 0.4 * ((i * 0.618) % 1)); goalFor(f); } return f;
    });
  }

  function layout() {
    const w = root.clientWidth, h = root.clientHeight;
    if (w < 2 || h < 2 || gl.isContextLost()) return;
    W = w; H = h; unit = Math.min(o.unit, Math.max(14, w / 13)); // wąski ekran: mniejsza skala
    view = [w / unit, h / unit];
    const dpr = Math.min(window.devicePixelRatio || 1, o.maxDpr);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    domain = [view[0] + pad * 2, view[1] + pad * 2]; cell = Math.max(0.0987, Math.max(domain[0], domain[1]) / 640);
    grid = [Math.round(domain[0] / cell), Math.round(domain[1] / cell)];
    if (grid.join() !== gridKey) { gridKey = grid.join(); dropPair(height); drop(slope); height = pair(grid[0], grid[1]); slope = target(grid[0], grid[1], true, gl.CLAMP_TO_EDGE); }
    drop(fishTex); fishTex = target(canvas.width, canvas.height, false, gl.CLAMP_TO_EDGE); populate();
    if (still) { prepareStill(); }
  }

  // ---------- kursor ----------
  let mouse = null, prev = null, vel = [0, 0], drops = [], clock = 0;
  const local = (e) => { const r = root.getBoundingClientRect(); return [(e.clientX - r.left - root.clientLeft) / unit, (e.clientY - r.top - root.clientTop) / unit]; };
  const onMove = (e) => {
    const m = local(e);
    if (m[0] < -3 || m[1] < -3 || m[0] > view[0] + 3 || m[1] > view[1] + 3) { mouse = prev = null; return; }
    mouse = m; if (!prev) prev = m;
  };
  const onDown = (e) => { splash(...local(e)); };
  function splash(x, y) { // krąg: duża kropla i po 0,3 s druga, o połowę słabsza
    drops.push({ at: clock, x, y, s: 0.71 }, { at: clock + 0.3, x, y, s: 0.355 });
    for (const f of school) scare(f, x, y, o.scatter, 1); // kliknięcie płoszy wszystkie w pobliżu
  }
  if (!still) { window.addEventListener("pointermove", onMove, { passive: true }); root.addEventListener("pointerdown", onDown); }

  // ---------- pętla ----------
  const water = (u, tex) => {
    tex("uRip", slope.tex); tex("uNoise", noise.tex);
    gl.uniform2fv(u.uRipSize, grid); gl.uniform2fv(u.uRipDomain, domain); gl.uniform2f(u.uRipPad, pad, pad);
    gl.uniform1f(u.uTime, clock * o.speed); gl.uniform1f(u.uCell, cell);
  };
  const FAR = [-99, -99];
  let acc = 0;
  function stepWaves(dt) {
    acc = Math.min(acc + dt, 0.05);
    while (acc >= 1 / 60) {
      acc -= 1 / 60;
      let a = FAR, b = FAR, f = 0;
      if (mouse && prev) {
        const v = Math.hypot(vel[0], vel[1]) * 0.475, k = Math.max(0, Math.min(1, (v - 1) / 5));
        f = Math.hypot(mouse[0] - prev[0], mouse[1] - prev[1]) > 0.002 ? 0.06 * k * k * (3 - 2 * k) : 0;
        a = [prev[0] + pad, prev[1] + pad]; b = [mouse[0] + pad, mouse[1] + pad]; prev = mouse;
      }
      const i = drops.findIndex((q) => q.at <= clock), d = i >= 0 ? drops.splice(i, 1)[0] : null;
      pass(P.ripple, height.write, (u, tex) => {
        tex("uH", height.read.tex); gl.uniform2f(u.uTexel, 1 / grid[0], 1 / grid[1]); gl.uniform2fv(u.uDomain, domain);
        gl.uniform2fv(u.uA, a); gl.uniform2fv(u.uB, b); gl.uniform1f(u.uFinger, f); gl.uniform1f(u.uCell, cell);
        gl.uniform4f(u.uDrop, d ? d.x + pad : -99, d ? d.y + pad : -99, 0.316, d ? d.s * 0.8 : 0);
        const tr = new Float32Array(32), tf = new Float32Array(8); school.forEach((f, j) => { tr.set([(f.ox == null ? f.x : f.ox) + pad, (f.oy == null ? f.y : f.oy) + pad, f.x + pad, f.y + pad], j * 4); tf[j] = f.deep < 0.62 && Math.hypot(f.x - (f.ox || 0), f.y - (f.oy || 0)) < 2 ? (0.0082 + 0.02 * f.scare) * (1 - f.deep) : 0; }); gl.uniform4fv(u.uTrail, tr); gl.uniform1fv(u.uTrailF, tf);
      });
      height.swap(); school.forEach((f) => { f.ox = f.x; f.oy = f.y; });
    }
    pass(P.slope, slope, (u, tex) => { tex("uH", height.read.tex); gl.uniform2f(u.uTexel, 1 / grid[0], 1 / grid[1]); });
  }
  function scare(f, x, y, radius, force) { // ucieczka: przyspieszenie i nowy cel po drugiej stronie
    const dx = f.x - x, dy = f.y - y, d = Math.hypot(dx, dy) + 1e-4; if (d > radius) return; const k = 1 - d / radius; f.scare = Math.min(2.2, Math.max(f.scare, 2.2 * force * (0.35 + 0.65 * k)));
    f.gx = Math.max(1, Math.min(view[0] - 1, f.x + (dx / d) * 9)); f.gy = Math.max(view[1] * 0.16, Math.min(view[1] - 1, f.y + (dy / d) * 7)); f.away = [dx / d, dy / d, k * force];
  }
  function stepFish(dt) {
    const v = Math.hypot(vel[0], vel[1]), hurry = Math.max(0, Math.min(1, (v - 2) / 23)), h2 = hurry * hurry * (3 - 2 * hurry), cx = view[0] / 2, cy = view[1] * 0.54, rx = view[0] / 2, ry = view[1] * 0.46;
    for (const f of school) {
      if (mouse && h2 > 0.02) scare(f, mouse[0], mouse[1], o.flee * (1 + h2), h2);
      let dx = f.gx - f.x, dy = f.gy - f.y; const d = Math.hypot(dx, dy); if (d < 1.6 || rnd() < dt * 0.02) goalFor(f); dx /= d + 1e-4; dy /= d + 1e-4;
      for (const g of school) if (g !== f) { const ex = f.x - g.x, ey = f.y - g.y, e = Math.hypot(ex, ey) + 1e-4; if (e < o.spacing) { const k = (1 - e / o.spacing) * 1.5; dx += (ex / e) * k; dy += (ey / e) * k; } }
      const nx = (f.x - cx) / rx, ny = (f.y - cy) / ry, e = Math.hypot(nx, ny); if (e > 0.7) { const k = (e - 0.7) * 8; dx -= (nx / e) * k * 0.6; dy -= (ny / e) * k; }
      if (f.away) { dx += f.away[0] * f.away[2] * 4; dy += f.away[1] * f.away[2] * 4; f.away[2] *= Math.exp(-dt * 2.5); if (f.away[2] < 0.02) f.away = null; }
      let turn = Math.atan2(dy, dx) - f.a; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); const most = o.turn * (1 + 1.2 * f.scare), rate = Math.max(-most, Math.min(most, turn * 1.6));
      f.rate = (f.rate || 0) + (rate - (f.rate || 0)) * (1 - Math.exp(-4 * dt)); f.a += f.rate * dt; f.scare *= Math.exp(-0.9 * dt);
      f.speed = o.swim * f.v * (1 + f.scare); f.x += Math.cos(f.a) * f.speed * dt; f.y += Math.sin(f.a) * f.speed * dt; f.phase += (4 + 1.2 * f.speed) * dt;
      f.bend += (Math.max(-0.6, Math.min(0.6, f.rate * 0.75)) - f.bend) * (1 - Math.exp(-3 * dt)); f.deep = f.level + 0.1 * Math.sin(clock * 0.2 + f.dp * 2.1);
    }
  }
  const SEG = 28, WIDE = 0.27;
  function ribbonOf(f) { // punkty kręgosłupa od pyska do ogona, wygięte skrętem i falą płynącą ku ogonowi
    const L = o.length * f.q * 1.35, v = new Float32Array((SEG + 1) * 8), ds = L / SEG, amp = 0.16 + 0.05 * f.scare; let a = f.a + Math.PI + Math.sin(f.phase) * 0.05, x = f.x + Math.cos(f.a) * L * 0.36, y = f.y + Math.sin(f.a) * L * 0.36;
    for (let i = 0; i <= SEG; i++) { const s = i / SEG, wave = Math.sin(f.phase - s * 4.4) * amp * (0.15 + s * s * 3.1), dir = a - f.bend * 1.5 * s + wave, nx = -Math.sin(dir), ny = Math.cos(dir), w = WIDE * L; v.set([x + nx * w, y + ny * w, s * 1.02 - 0.01, WIDE, x - nx * w, y - ny * w, s * 1.02 - 0.01, -WIDE], i * 8); x += Math.cos(dir) * ds; y += Math.sin(dir) * ds; }
    return v;
  }
  function drawFish() {
    const F = ready(P.fish), u = F.u; gl.bindFramebuffer(gl.FRAMEBUFFER, fishTex.fbo); gl.viewport(0, 0, fishTex.w, fishTex.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(F.pr); gl.bindVertexArray(ribbon); gl.bindBuffer(gl.ARRAY_BUFFER, ribbonBuf); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const w = hex(look().water[1]), dark = w[0] + w[1] + w[2] < 1; gl.uniform2fv(u.uView, view); gl.uniform3fv(u.uMurkC, w);
    for (const f of school.slice().sort((a, b) => b.deep - a.deep)) {
      gl.bufferData(gl.ARRAY_BUFFER, ribbonOf(f), gl.DYNAMIC_DRAW); const L = f.look; gl.uniform3fv(u.uBase, hex(L.base)); gl.uniform3fv(u.uPatch, hex(L.patch || L.base)); gl.uniform3fv(u.uSpot, hex(L.spot || L.base)); gl.uniform1f(u.uSpots, L.spot ? 1 : 0); gl.uniform1f(u.uPatches, L.patches == null ? 0.5 : L.patches); gl.uniform1f(u.uSeed, f.seed); gl.uniform1f(u.uFlap, Math.sin(f.phase * 0.5)); const dp = Math.max(0, Math.min(1, f.deep)); gl.uniform1f(u.uMurk, Math.min(0.92, o.haze * ((dark ? 0.12 : 0.46) + (dark ? 0.62 : 0.44) * dp))); gl.uniform1f(u.uSoft, o.haze * (0.006 + 0.024 * dp));
      gl.uniform1f(u.uShadow, (dark ? 0.5 : 0.2) * (1 - 0.5 * o.haze * dp)); gl.uniform1f(u.uBlur, 0.03); gl.uniform2f(u.uShift, -0.22 - 0.5 * (1 - f.deep), 0.3 + 0.7 * (1 - f.deep)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2);
      gl.uniform1f(u.uShadow, 0); gl.uniform1f(u.uBlur, 0); gl.uniform2f(u.uShift, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2);
    }
    gl.disable(gl.BLEND); gl.bindVertexArray(quad);
  }
  function draw() {
    drawFish(); const c = look(), w = hex(c.water[1]);
    pass(P.draw, null, (u, tex) => { water(u, tex); tex("uCells", cells.tex); tex("uFish", fishTex.tex); gl.uniform2fv(u.uView, view); gl.uniform3fv(u.uDeep, c.water.flatMap(hex)); gl.uniform3fv(u.uLace, c.lace.flatMap(hex)); gl.uniform1f(u.uFade, Math.max(0.1, Math.min(o.fade, H * 0.45) / unit)); gl.uniform1f(u.uDark, w[0] + w[1] + w[2] < 1 ? 1 : 0); });
  }

  let raf = 0, last = 0, onScreen = true, dead = false, posMouse = null;
  function frame(now) {
    raf = 0;
    if (dead || gl.isContextLost()) return;
    const dt = Math.max(0.001, Math.min(0.05, last ? (now - last) / 1000 : 1 / 60)); last = now;
    clock += dt;
    // wygładzona prędkość kursora (stała 0,08 s)
    const k = 1 - Math.exp(-dt / 0.08), m = mouse, q = posMouse || m;
    vel[0] += ((m && q ? (m[0] - q[0]) / dt : 0) - vel[0]) * k; vel[1] += ((m && q ? (m[1] - q[1]) / dt : 0) - vel[1]) * k; posMouse = m;
    stepWaves(dt); stepFish(dt); draw();
    wake();
  }
  function wake() { if (!raf && onScreen && !dead && !still) raf = requestAnimationFrame(frame); }
  function prepareStill() { clock = 4; stepWaves(0); stepFish(0.016); draw(); } // jeden nieruchomy obraz

  const ro = new ResizeObserver(layout); ro.observe(root);
  const io = new IntersectionObserver((en) => { onScreen = en[en.length - 1].isIntersecting; if (onScreen) wake(); else { cancelAnimationFrame(raf); raf = 0; last = 0; } });
  io.observe(root);
  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; };
  const onBack = () => { setup(); layout(); last = 0; wake(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);

  setup(); layout(); wake();

  return {
    redraw: layout, // po zmianie wielkości, której nie widać z zewnątrz
    splash(x, y) { splash(x / unit, y / unit); }, // krąg w punkcie sekcji podanym w px
    set(next) { Object.assign(o, next); if (next.fish) populate(); if (next.unit) layout(); if (still) prepareStill(); }, // zmiana opcji w locie, np. { theme: "dark" }
    destroy() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove); root.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const ext = gl.getExtension("WEBGL_lose_context"); if (ext) ext.loseContext();
      canvas.remove(); root.classList.remove("koip-root"); dropStyle();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { koiPond };
```

---

## Animacja 13: Kartka spadająca na brzeg

**Co znajduje się na animacji:** Kamera przesuwa się nad brzeg stawu, a z góry spada stara, naddarta kartka z tekstem. Kołysze się na boki, obraca i dopiero tuż nad ziemią kładzie się płasko, a jej cień robi się coraz mocniejszy. Potem lekko podskakuje, a mokry róg ciemnieje.

**Jak to jest zrobione:** Przewijanie prowadzi kartkę po łagodnym łuku w dół. Kołysanie, pochylenie i skręt maleją wraz z wysokością, więc przy ziemi wszystko się prostuje. Wygięcie papieru liczy siatka punktów, a po lądowaniu przejmuje je sprężyna.

**Gdzie pasuje:** Przewijanie, Karty i listy

**Parametry odczytane z oryginału:** Spadanie od 2,5 do 2,8 sekcji (od 5603 do 6317 px), pokazanie od 2,35. Start 29 jednostek z boku i 16,4 nad ziemią, 5 wahnięć po 2,2 jednostki, przechył 0,5, pochylenie 0,22 rad, skręt 1,6 rad do końcowego przechylenia, hamowanie z wykładnikiem 1,6. Sprężyna po lądowaniu: prędkość 1,4, sztywność 81, tłumienie 6,3.

**Gotowy komponent:** `kartka-spada.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="brzeg" style="position:relative;height:100vh;background:#c9742f"></section>
<script src="kartka-spada.js"></script>
<script>
  const tresc = (c, w, h) => { c.fillStyle = "#3a2618"; c.font = h * 0.05 + "px Georgia, serif"; c.fillText("Twój tytuł", w * 0.12, h * 0.14); };
  fallingSheet(document.getElementById("brzeg"), { content: tresc });
</script>
```

**Kod pliku `kartka-spada.js`:**

```js
/**
 * Kartka spada
 * Stara, naddarta kartka z Twoją treścią spada z góry, kołysze się, obraca i kładzie płasko, a jej cień mocnieje przy lądowaniu.
 *
 * Użycie:
 *   <section id="brzeg" style="position:relative;height:100vh;background:#c9742f"></section>
 *   <script src="kartka-spada.js"></script>
 *   <script>
 *     const tresc = (c, w, h) => { c.fillStyle = "#3a2618"; c.font = h * 0.05 + "px Georgia, serif"; c.fillText("Twój tytuł", w * 0.12, h * 0.14); };
 *     fallingSheet(document.getElementById("brzeg"), { content: tresc });
 *   </script>
 *
 * Sekcja musi mieć wysokość. Komponent wkłada do niej jedno przezroczyste płótno WebGL2: tło (zdjęcie, kolor, film) zostaje
 * Twoje i jest pod kartką. Płótno nie łapie kliknięć, a elementy z z-index 2 lub więcej leżą nad kartką.
 *
 * Treść kartki (content): funkcja rysująca (ctx, szer, wys), płótno, obrazek albo ImageBitmap w proporcji 1 : 1,414 (jak A4). Rysujesz sam
 * tekst i ilustracje, bo papier z plamami, brzeg i światło dokłada komponent. Prawe 8% szerokości zostaw puste: tam brzeg jest wydarty.
 * To obraz, więc ten sam tekst dodaj też w HTML dla czytników ekranu (albo podaj opcję label). Obrazek z innej domeny wymaga CORS,
 * a ze strony otwartej z dysku (file://) przeglądarka go nie wpuści.
 *
 * Domyślnie kartka spada raz (2,2 s), gdy sekcja wejdzie na ekran. Sterowanie przewijaniem: podaj track, czyli wysoką sekcję, w której
 * przypięty jest element ze sceną (position: sticky), najlepiej ok. 250vh. Można też wołać setProgress(0..1). Cofanie odtwarza lot wstecz.
 * Od 0 do 0,72 spada kartka, potem na jej rogi spadają liście (opcja leaves). Przez ostatni ekran przewijania wszystko leży (hold).
 *
 * Mechanizm: siatka 48 na 68 punktów wyginana w shaderze. Kołysanie, pochylenie i skręt maleją z wysokością, a przy ziemi wszystko,
 * co byłoby niżej niż grunt, jest spłaszczane. Po dotknięciu przejmuje ją sprężyna, potem jeden róg faluje od wiatru, a przeciwny moknie.
 *
 * Bez WebGL2 kartka leży od razu na miejscu jako zwykłe obrócone płótno. Przy „ogranicz ruch” też leży od razu, bez lotu.
 * Na wąskim ekranie kartka maleje tak, żeby zmieścić się w szerokości.
 *
 * Zależności: brak. Jeden plik.
 */
function fallingSheet(root, options) {
  const o = Object.assign(
    {
      content: null, // treść kartki, opis wyżej
      label: "", // opis kartki dla czytników ekranu
      track: null, // wysoka sekcja, której przewinięcie steruje lotem
      hold: 1, // postój na końcu przewijania, w wysokościach okna
      autoplay: true, // bez track: spadnij sama po wejściu na ekran
      duration: 2.2, // czas spadania w sekundach (razem z liśćmi ok. 1,4 raza dłużej)
      size: 0.8, // wysokość leżącej kartki jako część wysokości sekcji
      x: 0.5, y: 0.5, // gdzie leży środek kartki (część szerokości i wysokości)
      angle: 12, // końcowy obrót w stopniach, w lewo
      swings: 5, // liczba wahnięć
      sway: 2.2, // wychylenie na boki (szerokość kartki to 3)
      roll: 0.5, // przechył na boki w radianach
      pitch: 0.22, // kiwanie w przód i w tył
      spin: 1.6, // o ile radianów kartka obraca się w czasie lotu
      wind: 0.049, // falowanie rogu po lądowaniu (0 = leży nieruchomo)
      wet: 1, // siła moknięcia lewego dolnego rogu (0 = sucho)
      dapple: 0.5, // plamy cienia od koron drzew na kartce (0 = brak)
      paper: "#f7edd6", // kolor papieru
      edge: "#c98f3e", // kolor postarzałych brzegów
      shadow: "#3a1704", // kolor cienia
      leaves: ["#f0b41e", "#64100b", "#e2451a"], // liście spadające na rogi; [] = bez liści
      follow: 8, // jak szybko scena dogania przewijanie (na sekundę)
      maxDpr: 2, // górna granica gęstości obrazu
      onLand: null, // wywołane, gdy kartka dotknie ziemi
    },
    options || {}
  );
  if (!root) { console.warn("fallingSheet: nie ma elementu, na który ma spaść kartka."); return null; }
  if (!o.content) console.warn("fallingSheet: brakuje opcji content (funkcja rysująca, płótno albo obrazek), kartka będzie pusta.");
  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ---------- style, które zawsze przegrywają ze stylami strony ----------
  let style = document.getElementById("fsht-style");
  if (!style) {
    style = document.createElement("style"); style.id = "fsht-style";
    style.textContent = `:where(.fsht-root){position:relative;overflow:hidden}
:where(.fsht-canvas){position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}
:where(.fsht-plain){position:absolute;pointer-events:none;box-shadow:0 1.2vmin 3vmin rgba(50,20,0,.45);z-index:1}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = Number(style.dataset.uses || 0) + 1; root.classList.add("fsht-root");
  const dropStyle = () => { const n = Number(style.dataset.uses) - 1; style.dataset.uses = n; if (n < 1) style.remove(); };

  // ---------- treść kartki na płótnie ----------
  const TW = 1400, TH = 1980, ink = document.createElement("canvas").getContext("2d"); ink.canvas.width = TW; ink.canvas.height = TH;
  function drawContent() {
    const s = o.content; ink.setTransform(1, 0, 0, 1, 0, 0); ink.clearRect(0, 0, TW, TH); if (!s) return;
    if (typeof s === "function") { ink.save(); s(ink, TW, TH); ink.restore(); return; }
    try { ink.drawImage(s, 0, 0, TW, TH); } catch (e) { /* obrazek jeszcze się wczytuje */ }
  }
  function leafPicture(color) { // liść klonu: ząbkowany obrys, nerwy, dwa tony i światło
    const S = 384, c = document.createElement("canvas").getContext("2d"); c.canvas.width = c.canvas.height = S; c.translate(S / 2, S * 0.56); c.scale(S * 0.46, S * 0.46);
    const half = [[0, -1], [0.05, -0.86], [0.12, -0.84], [0.1, -0.7], [0.2, -0.72], [0.17, -0.48], [0.34, -0.62], [0.42, -0.76], [0.47, -0.64], [0.6, -0.7], [0.58, -0.56], [0.76, -0.58], [0.7, -0.44], [0.86, -0.38], [0.66, -0.26], [0.5, -0.2], [0.64, -0.12], [0.76, 0.0], [0.62, 0.02], [0.6, 0.14], [0.42, 0.08], [0.24, 0.1], [0.12, 0.2], [0.03, 0.12]];
    const outline = () => { c.beginPath(); half.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); half.slice().reverse().forEach(([x, y]) => c.lineTo(-x * 0.96, y * 1.02)); c.closePath(); };
    c.strokeStyle = color; c.lineCap = "round"; c.lineWidth = 0.045; c.beginPath(); c.moveTo(0, 0.1); c.quadraticCurveTo(0.03, 0.4, 0.1, 0.62); c.stroke(); outline(); c.fillStyle = color; c.fill(); c.save(); outline(); c.clip();
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; for (let i = 0; i < 7; i++) rnd();
    const g = c.createLinearGradient(-0.8, -0.6, 0.8, 0.4); g.addColorStop(0, "rgba(255,230,150,.42)"); g.addColorStop(0.5, "rgba(255,200,110,.06)"); g.addColorStop(1, "rgba(60,0,0,.34)"); c.fillStyle = g; c.fillRect(-1, -1.1, 2, 2);
    for (let i = 0; i < 26; i++) { c.fillStyle = rnd() < 0.5 ? "rgba(255,215,120,.16)" : "rgba(90,10,0,.15)"; c.beginPath(); c.ellipse(rnd() * 1.8 - 0.9, rnd() * 1.4 - 1, 0.05 + rnd() * 0.2, 0.04 + rnd() * 0.12, rnd() * 3, 0, 7); c.fill(); }
    c.strokeStyle = "rgba(70,10,0,.5)"; for (const [x, y] of [[0, -0.95], [0.5, -0.66], [-0.48, -0.68], [0.68, -0.02], [-0.66, -0.02], [0.78, -0.42], [-0.75, -0.43]]) { c.lineWidth = 0.02; c.beginPath(); c.moveTo(0, 0.12); c.quadraticCurveTo(x * 0.35, y * 0.55, x, y); c.stroke(); c.lineWidth = 0.008; for (let k = 0.35; k < 0.95; k += 0.16) for (const s of [-1, 1]) { const px = x * k * 0.93, py = 0.12 + (y - 0.12) * k, a = Math.atan2(y, x) + s * 0.7; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * 0.16, py + Math.sin(a) * 0.16); c.stroke(); } }
    c.fillStyle = "#000"; c.globalAlpha = 0.05; for (let i = 0; i < 900; i++) c.fillRect(rnd() * 2 - 1, rnd() * 1.8 - 1.1, 0.014, 0.014); c.restore(); return c.canvas;
  }

  const canvas = document.createElement("canvas"); canvas.className = "fsht-canvas"; if (o.label) { canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", o.label); } else canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) { // bez WebGL2: kartka od razu leży
    const box = document.createElement("canvas"), c = box.getContext("2d"); box.className = "fsht-plain"; box.width = TW; box.height = TH; drawContent();
    const put = () => { const h = Math.min(root.clientHeight * o.size, root.clientWidth * 1.15), w = h / 1.414; c.fillStyle = o.paper; c.fillRect(0, 0, TW, TH); const g = c.createRadialGradient(TW / 2, TH / 2, TW * 0.5, TW / 2, TH / 2, TW * 1.25); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, o.edge); c.globalAlpha = 0.5; c.fillStyle = g; c.fillRect(0, 0, TW, TH); c.globalAlpha = 1; c.drawImage(ink.canvas, 0, 0); Object.assign(box.style, { width: w + "px", height: h + "px", left: root.clientWidth * o.x - w / 2 + "px", top: root.clientHeight * o.y - h / 2 + "px", transform: `rotate(${-o.angle}deg)` }); };
    root.appendChild(box); put(); const ro = new ResizeObserver(put); ro.observe(root);
    return { play() {}, setProgress() {}, refresh() { drawContent(); put(); }, destroy() { ro.disconnect(); box.remove(); root.classList.remove("fsht-root"); dropStyle(); } };
  }
  root.appendChild(canvas);

  // ---------- shadery ----------
  const NOISE = `
  float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
  float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 17.; a *= .5; } return s; }`;
  // Siatka: wygięcie w locie, zawinięte rogi, sprężyna po lądowaniu, wiatr. Potem obrót i przyciśnięcie do ziemi
  const SHEET_V = `#version 300 es
  in vec2 p; uniform mat4 uVP; uniform mat3 uRot; uniform vec3 uPos; uniform float uAir, uPhi, uTime, uBounce, uWind, uFloor;
  out vec2 vP; out vec3 vN, vW; out float vRoll;
  vec3 rollCorner(vec3 q, vec2 corner, float reach, float R, inout float r){ // róg nawinięty na mały walec
    vec2 u = normalize(corner); float s = dot(q.xy - corner, u) + reach; if (s <= 0.) return q;
    float a = min(s / R, 2.6); r = max(r, a); q.xy += u * (R * sin(a) - s); q.z += R * (1. - cos(a)); return q;
  }
  vec3 bend(vec2 a, inout float r){
    vec3 q = vec3(a, 0.); float nx = a.x / 1.5, ny = a.y / 2.12;
    q.z += uAir * (.13 * sin(a.y * 1.7 + uPhi * 1.4 + uTime * 1.3) + .06 * sin(a.y * 3.1 - uPhi + a.x) + .3596 * nx * nx * .9 - .27 * nx * nx * sin(uPhi) * sin(uPhi) + .1 * nx * ny);
    q.z += uBounce * nx * nx * .3 + abs(uBounce) * ny * ny * .12;
    float far = smoothstep(.25, 1.6, nx + ny); q.z += uWind * far * (1.1 + sin(uTime * 2.589 - (a.x + a.y) * 3.205 * .5) + .4 * sin(uTime * 4.1 + a.y * 2.));
    float k = mix(1., 1.35, uAir);
    q = rollCorner(q, vec2(-1.5, 2.1213), .3452 * k, .1722, r); q = rollCorner(q, vec2(1.5, -2.1213), .3452 * .8 * k, .1722, r);
    q.z += .0164 * (smoothstep(.93, 1., abs(nx)) + smoothstep(.95, 1., abs(ny)));
    return q;
  }
  vec3 place(vec2 a, inout float r){ vec3 w = uRot * bend(a, r) + uPos; float k = .5 * uAir + .02 * step(.001, uAir), f = uAir > .001 ? .5 * (w.z + .012 + sqrt((w.z - .012) * (w.z - .012) + k * k)) - k * .25 : max(w.z, .012); // miękkie dociśnięcie do gruntu
    return vec3(w.xy, mix(w.z, f, uFloor)); }
  void main(){
    float r = 0., t = 0.; vec3 c = place(p, r), dx = place(p + vec2(.03, 0.), t) - c, dy = place(p + vec2(0., .03), t) - c;
    vN = normalize(cross(dx, dy)); vP = p; vW = c; vRoll = r; gl_Position = uVP * vec4(c, 1.);
  }`;
  const SHEET = `#version 300 es
  precision highp float; in vec2 vP; in vec3 vN, vW; in float vRoll; out vec4 o; ${NOISE}
  uniform sampler2D uInk; uniform vec3 uPaper, uEdge, uSun; uniform float uWet, uDapple, uTime;
  void main(){
    vec2 q = vP, u = vec2(q.x / 3. + .5, .5 - q.y / 4.2426); bool front = gl_FrontFacing;
    // wydarty prawy brzeg: duże wyrwy, drobne zęby i jasne włókna; pozostałe brzegi tylko lekko nierówne
    float big = fbm(vec2(q.y * 1.15 + 3., 1.7)), small = fbm(vec2(q.y * 7., 9.3)), hair = fbm(vec2(q.y * 38., q.x * 9.));
    float bite = .30 * smoothstep(-.4, .1, q.y) * smoothstep(.75, .2, q.y) * .55, tear = 1.5 - .0267 - .30 * smoothstep(.32, .72, big) - .075 * small - .02 * hair - bite;
    float dR = tear - q.x, dO = min(min(q.x + 1.5, 2.1213 - abs(q.y)), 9.) - .012 * fbm(q * 6.) - .004;
    float d = min(dR, dO), aa = fwidth(d) * .75 + 1e-4, alpha = smoothstep(-aa, aa, d); if (alpha <= .003) discard;
    // papier: chmurki, plamy z ciemniejszą obwódką, kropki, brąz przy brzegach
    float cloud = fbm(q * 1.3 + 4.), stain = fbm(q * 1.05 + vec2(11., 2.)) + .22 * smoothstep(1.1, 2.2, length(q * vec2(1.15, .8))), line = smoothstep(.03, .0, abs(stain - .56)) + .7 * smoothstep(.022, .0, abs(stain - .7));
    vec3 col = uPaper * (.95 + .08 * cloud); col = mix(col, mix(uPaper, uEdge, .32), smoothstep(.54, .8, stain) * .6); col = mix(col, uEdge * .95, line * .26);
    float rim = exp(-max(dO, 0.) / .17) * (.55 + .7 * cloud) + exp(-max(dR, 0.) / .1) * .3; col = mix(col, uEdge, clamp(rim * .62, 0., .75)); col = mix(col, uEdge * .5, smoothstep(.02, .0, dO) * .45);
    vec2 g = floor(q * 5.), r = vec2(h1(g + 3.), h1(g + 8.)); col = mix(col, uEdge * .75, smoothstep(.05, .035, length(fract(q * 5.) - .2 - r * .6) / (.3 + r.x)) * step(.84, h1(g + 5.)) * .75);
    float fibre = smoothstep(.055, .0, dR - .03 * hair); col = mix(col, vec3(.98, .94, .86), fibre * .85); col *= 1. - .16 * smoothstep(.03, .07, dR) * smoothstep(.19, .07, dR); // podwinięcie przy wydarciu
    if (front) { vec4 t = texture(uInk, u); float worn = .84 + .26 * vn(q * 26.); col = mix(col, t.rgb / max(t.a, .001), clamp(t.a * worn, 0., 1.)); }
    else col = mix(col, uEdge, .22) * .93;
    // mokry róg: ciemniejszy, z linią na granicy
    float wetD = length((q - vec2(-1.62, -2.3)) * vec2(1., .82)) - (.35 + .82 * uWet) - .42 * (fbm(q * 2.6) - .5), wm = smoothstep(.06, -.12, wetD) * min(uWet * 3., 1.); col *= mix(vec3(1.), vec3(.659, .573, .431) * 1.12, wm * .8); col *= 1. - .2 * smoothstep(.05, .0, abs(wetD)) * min(uWet * 3., 1.);
    // światło: słońce z góry z lewej, cień na zawiniętych rogach, plamy od liści nad głową
    vec3 n = normalize(normalize(vN) + vec3(0., 0., .35)); if (!front) n = -n; float l = dot(n, normalize(uSun)); l = clamp(l, 0., 1.); col *= mix(vec3(.66, .57, .49), vec3(1.07, 1.06, 1.04), l * l * (3. - 2. * l)); col *= 1. - .5 * smoothstep(.5, 1.9, vRoll) * (front ? 1. : .35);
    float fold = fbm(vec2(dot(q, vec2(.8, .6)) * 1.4, dot(q, vec2(-.6, .8)) * .5) + 21.); col *= 1. + .16 * (fold - .5);
    float tree = fbm(vW.xy * .62 + vec2(uTime * .035, sin(uTime * .4) * .05) + 2.), sp = fbm(vW.xy * 1.9 + 7. - uTime * .03); float sh = smoothstep(.44, .62, tree * .72 + sp * .28); col *= mix(vec3(1.), vec3(.76, .70, .67), sh * uDapple); col += vec3(.06, .05, .02) * (1. - sh) * uDapple;
    col *= .985 + .03 * h1(gl_FragCoord.xy); o = vec4(min(col, 1.) * alpha, alpha);
  }`;
  // Cień na ziemi: miękki prostokąt, tym ostrzejszy i mocniejszy, im kartka bliżej
  const SHADOW_V = `#version 300 es
  in vec2 p; uniform mat4 uVP; uniform vec4 uAt; uniform vec2 uGrow; out vec2 vP; void main(){ vP = p * uGrow; float c = cos(uAt.w), s = sin(uAt.w); gl_Position = uVP * vec4(vP.x * c - vP.y * s + uAt.x, vP.x * s + vP.y * c + uAt.y, uAt.z, 1.); }`;
  const SHADOW = `#version 300 es
  precision highp float; in vec2 vP; out vec4 o; uniform vec4 uCol; uniform float uSoft; void main(){ vec2 d = abs(vP) - vec2(1.36, 2.02); float s = length(max(d, 0.)) + min(max(d.x, d.y), 0.), a = uCol.a * smoothstep(uSoft, -uSoft * .75, s); o = vec4(uCol.rgb * a, a); }`;
  const LEAF_V = `#version 300 es
  in vec2 p; uniform mat4 uVP; uniform mat3 uRot; uniform vec3 uPos; uniform float uSize, uCurl; out vec2 vUv; out float vL; void main(){ vUv = p * .5 + .5; vUv.y = 1. - vUv.y; vec3 q = vec3(p, uCurl * dot(p, p) * .28) * uSize; q = uRot * q; vL = .86 + .3 * uRot[2].z + uCurl * .12 * (p.x - p.y); vec3 w = q + uPos; w.z = max(w.z, .03); gl_Position = uVP * vec4(w, 1.); }`;
  const LEAF = `#version 300 es
  precision highp float; in vec2 vUv; in float vL; out vec4 o; uniform sampler2D uPic; uniform float uShade; uniform vec3 uTint; void main(){ vec4 c = texture(uPic, vUv, -.4); if (uShade > 0.) { float a = (textureLod(uPic, vUv, 3.).a * .6 + textureLod(uPic, vUv, 4.4).a * .4) * uShade; o = vec4(uTint * a, a); } else o = vec4(c.rgb * min(vL, 1.12), c.a); }`;

  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const program = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); return { p, u: null }; };
  const use = (P) => { if (!P.u) { if (!gl.getProgramParameter(P.p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error("fallingSheet: shader się nie skompilował. " + gl.getAttachedShaders(P.p).map((s) => gl.getShaderInfoLog(s)).join("\n")); P.u = {}; const n = gl.getProgramParameter(P.p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(P.p, i).name; P.u[a] = gl.getUniformLocation(P.p, a); } } gl.useProgram(P.p); return P.u; };
  const picture = (src) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); fillPicture(t, src); return t; };
  function fillPicture(t, src) {
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); } catch (e) { console.warn("fallingSheet: przeglądarka nie pozwala użyć tego obrazka (inna domena bez CORS albo plik z dysku). Podaj płótno albo funkcję rysującą."); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  let P, grid, quad, inkTex, leafTex;
  function setup() {
    P = { sheet: program(SHEET_V, SHEET), shadow: program(SHADOW_V, SHADOW), leaf: program(LEAF_V, LEAF) };
    const make = (data) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return { a, n: data.length / 2 }; };
    const v = [], X = 48, Y = 68; for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) v.push(((i + a) / X - 0.5) * 3, ((j + b) / Y - 0.5) * 4.2426);
    grid = make(v); quad = make([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]); drawContent(); inkTex = picture(ink.canvas); leafTex = o.leaves.map((c) => picture(leafPicture(c)));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);
  }

  // ---------- ruch ----------
  const LAND = o.leaves.length ? 0.72 : 1, steps = 200, slow = new Float32Array(steps + 1); // zwolnienie: do 0,55 równo, potem hamuje do 10% tempa
  for (let i = 1; i <= steps; i++) { const h = (i - 0.5) / steps; slow[i] = slow[i - 1] + (h < 0.55 ? 1 : 0.1 + 0.9 * (0.5 + 0.5 * Math.cos((Math.PI * (h - 0.55)) / 0.45))); }
  const eased = (h) => { const x = clamp(h, 0, 1) * steps, i = Math.min(steps - 1, Math.floor(x)); return mix(slow[i], slow[i + 1], x - i) / slow[steps]; };
  const bezier = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  let goal = 0, prog = 0, playing = false, clock = 0, landedAt = null, bounce = 0, bounceV = 0, wet = 0, last = 0, raf = 0, seen = false, dead = false, started = false;
  const rotation = (rx, ry, rz) => { const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)]; return new Float32Array([e * c, f * c, -d, e * d * b - f * a, f * d * b + e * a, c * b, e * d * a + f * b, f * d * a - e * b, c * a]); };
  function pose(h) { // położenie, obrót i kształt kartki w chwili h (0 start, 1 leży)
    const m = eased(h), swing = o.swings * Math.PI * m; let g = 1 - (1 - m) ** 1.6; g = clamp(g + ((1 - g) * 0.55 * Math.sin(2 * swing)) / (2 * o.swings * Math.PI), 0, 1);
    const z = bezier(16.44, 14.38, 1, 0, g), low = ss(0, 0.6, z), k = 1 - m;
    const x = bezier(-29.18, -13.98, 0, 0, g) + Math.sin(swing + clock * 0.9 * Math.min(1, k * 4)) * o.sway * k, y = bezier(-0.82, 21.78, 0, 0, g), turn = (o.angle * Math.PI) / 180 + o.spin * (1 - ss(0, 1, m));
    return { x, y, z, turn, rot: rotation((o.pitch * Math.sin(2 * swing) + 0.55) * low, o.roll * Math.cos(swing) * low, turn), air: ss(0, 0.9, z), phi: swing };
  }
  const look = () => { // kamera odchylona o 37 stopni od pionu
    const W = canvas.width, H = canvas.height, asp = W / H, t = (37 * Math.PI) / 180, fov = (42 * Math.PI) / 180, size = Math.min(o.size, asp * 1.02), vh = (4.2426 * 0.97) / size, d = vh / (2 * Math.tan(fov / 2));
    const f = 1 / Math.tan(fov / 2), n = 0.1, r = 90, S = Math.sin(t), C = Math.cos(t), cx = (o.x - 0.5) * vh * asp, cy = (0.55 - o.y) * vh; // oś y ekranu to C·y + S·z, oko leży po stronie południowej
    const V = [1, 0, 0, 0, 0, C, -S, 0, 0, S, C, 0, cx, cy, -d, 1], Q = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, (2 * r * n) / (n - r), 0], out = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) out[c * 4 + i] = Q[i] * V[c * 4] + Q[4 + i] * V[c * 4 + 1] + Q[8 + i] * V[c * 4 + 2] + Q[12 + i] * V[c * 4 + 3]; return out;
  };
  const SPOTS = [[-1.12, 1.98, 0.62, 0.5], [1.38, -0.62, 0.66, -2.2], [0.3, -2.2, 0.74, 0.2]]; // miejsca, wielkości i obrót liści na kartce

  function render() {
    const w = root.clientWidth, h = root.clientHeight; if (w < 2 || h < 2 || gl.isContextLost()) return;
    const k = Math.min(window.devicePixelRatio || 1, o.maxDpr), W = Math.round(w * k), H = Math.round(h * k); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (prog <= 0) return;
    const VP = look(), s = pose(prog / LAND), tint = hex(o.shadow);
    // cień: mocny dopiero tuż nad ziemią
    const near = clamp(1 - s.z / 1.6, 0, 1) ** 3 * 0.62, wide = clamp(1 - s.z / 7, 0, 1) ** 2 * 0.24; let u = use(P.shadow); gl.uniformMatrix4fv(u.uVP, false, VP); gl.bindVertexArray(quad.a); gl.disable(gl.DEPTH_TEST);
    for (const [a, soft, off] of [[wide, 0.35 + s.z * 0.22, 0.3], [near, 0.1 + s.z * 0.3, 0.09]]) { if (a <= 0.003) continue; gl.uniform4f(u.uAt, s.x - 0.13 * (off + s.z) * 1.2, s.y - 0.36 * (off + s.z) * 0.9, 0.001, s.turn); gl.uniform2f(u.uGrow, 1.36 + soft + 0.05, 2.02 + soft + 0.05); gl.uniform1f(u.uSoft, soft); gl.uniform4f(u.uCol, tint[0], tint[1], tint[2], a); gl.drawArrays(gl.TRIANGLES, 0, 6); }
    // kartka
    gl.enable(gl.DEPTH_TEST); u = use(P.sheet); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix3fv(u.uRot, false, s.rot); gl.uniform3f(u.uPos, s.x, s.y, s.z + 0.012); gl.uniform1f(u.uAir, s.air); gl.uniform1f(u.uPhi, s.phi); gl.uniform1f(u.uTime, clock); gl.uniform1f(u.uBounce, bounce); gl.uniform1f(u.uWind, landedAt == null ? 0 : o.wind * ss(0, 1.5, clock - landedAt)); gl.uniform1f(u.uFloor, 1);
    gl.uniform1f(u.uWet, wet * o.wet); gl.uniform1f(u.uDapple, o.dapple); gl.uniform3fv(u.uPaper, hex(o.paper)); gl.uniform3fv(u.uEdge, hex(o.edge)); gl.uniform3f(u.uSun, -0.42, 0.34, 0.86); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, inkTex); gl.uniform1i(u.uInk, 0);
    gl.bindVertexArray(grid.a); gl.drawArrays(gl.TRIANGLES, 0, grid.n);
    // liście na rogach: spadają po kolei
    gl.disable(gl.DEPTH_TEST); u = use(P.leaf); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1i(u.uPic, 0); gl.uniform3fv(u.uTint, tint); gl.bindVertexArray(quad.a);
    const c = Math.cos(s.turn), q = Math.sin(s.turn);
    leafTex.forEach((t, i) => {
      const a = clamp((prog - LAND - 0.02 - i * 0.07) / 0.13, 0, 1); if (a <= 0) return; const [sx, sy, size, turn] = SPOTS[i % 3], up = (1 - a) ** 2 * 9, sway = Math.sin(a * Math.PI * 2.5 + i) * (1 - a) * 0.9, x = sx * c - sy * q + sway, y = sx * q + sy * c, spin = turn + s.turn + (1 - a) * 3; gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1f(u.uSize, size); gl.uniform1f(u.uCurl, 0.55);
      const dark = clamp(1 - up / 3, 0, 1); if (dark > 0) { gl.uniform1f(u.uShade, 0.62 * dark); gl.uniformMatrix3fv(u.uRot, false, rotation(0, 0, spin)); gl.uniform3f(u.uPos, x - 0.05 - up * 0.16, y - 0.1 - up * 0.3, 0.03); gl.drawArrays(gl.TRIANGLES, 0, 6); }
      gl.uniform1f(u.uShade, 0); gl.uniformMatrix3fv(u.uRot, false, rotation(Math.sin(a * 7 + i) * 1.1 * (1 - a), Math.cos(a * 6) * 1.2 * (1 - a) + 0.06, spin)); gl.uniform3f(u.uPos, x, y, up + 0.05); gl.drawArrays(gl.TRIANGLES, 0, 6);
    });
  }

  function frame(now) {
    raf = 0; if (dead || gl.isContextLost()) return; const dt = clamp(last ? (now - last) / 1000 : 1 / 60, 0.001, 0.05); last = now; clock += dt;
    if (playing) { prog = Math.min(1, prog + (dt * LAND) / o.duration); goal = prog; if (prog >= 1) playing = false; } else { prog += (goal - prog) * (1 - Math.exp(-o.follow * dt)); if (Math.abs(goal - prog) < 0.0002) prog = goal; }
    if (prog >= LAND * 0.985 && landedAt == null) { landedAt = clock; bounceV = 1.4; if (o.onLand) o.onLand(); } else if (prog < LAND * 0.95 && landedAt != null) { landedAt = null; bounce = bounceV = 0; }
    for (let i = 0; i < 2; i++) { bounceV += ((-81 * bounce - 6.3 * bounceV) * dt) / 2; bounce += (bounceV * dt) / 2; }
    const t = landedAt == null ? -1 : clock - landedAt, target = t < 0 ? 0 : 0.7 * (1 - Math.exp(-t / 0.3)) * 0.45 + 0.55 * ss(0, 8, t); wet += (target - wet) * (1 - Math.exp(-dt * (t < 0 ? 6 : 12)));
    render(); const calm = prog === goal && !playing && (prog <= 0 || (landedAt != null && !o.wind && !o.dapple && clock - landedAt > 9)); if (seen && !calm) raf = requestAnimationFrame(frame); else if (calm) last = 0;
  }
  function wake() { if (!raf && seen && !dead && !reduce) raf = requestAnimationFrame(frame); }
  function rest() { prog = goal = 1; landedAt = 0; clock = 12; wet = 1; render(); } // „ogranicz ruch”: gotowy obraz
  function readScroll() { if (!o.track || reduce) return; const r = o.track.getBoundingClientRect(), vh = window.innerHeight; if (r.height <= vh * 1.05) { if (!readScroll.w) { readScroll.w = true; console.warn("fallingSheet: element track musi być wyższy niż okno, np. 250vh."); } return; } goal = clamp(-r.top / Math.max(r.height - vh - o.hold * vh, vh * 0.4), 0, 1); wake(); }
  if (o.track) window.addEventListener("scroll", readScroll, { passive: true });

  const ro = new ResizeObserver(() => { if (reduce) rest(); else if (!raf) render(); }); ro.observe(root);
  const io = new IntersectionObserver((en) => { const e = en[en.length - 1]; seen = e.isIntersecting; if (!seen) { cancelAnimationFrame(raf); raf = 0; last = 0; return; } if (!o.track && o.autoplay && !started && !reduce && e.intersectionRatio > 0.35) { started = true; playing = true; } wake(); }, { threshold: [0, 0.4] }); io.observe(root);
  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; }, onBack = () => { setup(); last = 0; if (reduce) rest(); else { render(); wake(); } }; canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  const pic = o.content && o.content.tagName === "IMG" ? o.content : null; const onPic = () => api.refresh(); if (pic && !pic.complete) pic.addEventListener("load", onPic);
  setup(); readScroll(); if (reduce) rest();
  const api = {
    play() { if (reduce) return; started = playing = true; prog = goal = 0; landedAt = null; bounce = bounceV = wet = 0; wake(); }, // spadnij od nowa
    setProgress(v) { if (reduce) return; started = true; playing = false; goal = clamp(v, 0, 1); wake(); }, // 0 = nie ma kartki, 1 = wszystko leży
    refresh() { drawContent(); if (!gl.isContextLost()) fillPicture(inkTex, ink.canvas); if (reduce) rest(); else render(); }, // po zmianie treści kartki
    destroy() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener("scroll", readScroll); if (pic) pic.removeEventListener("load", onPic); canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); root.classList.remove("fsht-root"); dropStyle();
    },
  };
  return api;
}

if (typeof module !== "undefined" && module.exports) module.exports = { fallingSheet };
```

---

## Animacja 14: Kartka, na której można pisać

**Co znajduje się na animacji:** Leżąca krzywo kartka po kliknięciu przycisku edycji prostuje się przed widzem i przybliża. Można na niej pisać, zaznaczać słowa, pogrubiać je i pochylać, a przeciągając ikonę w pasku na dole zmieniać na żywo odstęp wierszy i liter. Zakończenie odkłada kartkę z powrotem.

**Jak to jest zrobione:** Prostuje się kamera, a nie kartka: przejeżdża nad środek i obraca się do pionu. Tekst przyjmuje niewidoczne pole edycji, a skrypt rysuje litery, kursor i zaznaczenie na papierze. Przeciągnięcie ikony zamienia drogę myszy na kroki wartości.

**Gdzie pasuje:** Karty i listy, Napisy

**Parametry odczytane z oryginału:** Prostowanie 0,9 s z wygładzeniem smoothstep w obie strony, zbliżenie do 0,82 odległości, pochylenie 6 stopni zostaje. Kursor miga co 0,53 s, start po 0,5 s. Odstęp wierszy od 0,8 do 3 co 0,05, liter od -10 do 50% co 1. Jeden krok na 4 px, z Shift dziesięć razy szybciej. Pasek B i I pojawia się w 150 ms.

**Gotowy komponent:** `kartka-do-pisania.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="biurko" style="height:100vh;background:#8a4a1c">
  <div data-sheet style="width:600px;height:860px;background:#f6ecd4;box-sizing:border-box;padding:80px">
    <div data-sheet-text style="color:#4a3624;font:20px/1.45 Georgia,serif"><h2>Tytuł</h2><p>Pierwszy akapit.</p><p>Drugi akapit.</p></div>
  </div>
</div>
<script src="kartka-do-pisania.js"></script>
<script>writingSheet(document.getElementById("biurko"), { onChange: (html) => console.log(html) });</script>
```

**Kod pliku `kartka-do-pisania.js`:**

```js
/**
 * Kartka do pisania
 * Krzywo leżąca kartka po kliknięciu prostuje się i przybliża, a wtedy można na niej pisać i zmieniać odstępy na żywo.
 *
 * Użycie:
 *   <div id="biurko" style="height:100vh;background:#8a4a1c">
 *     <div data-sheet style="width:600px;height:860px;background:#f6ecd4;box-sizing:border-box;padding:80px">
 *       <div data-sheet-text style="color:#4a3624;font:20px/1.45 Georgia,serif"><h2>Tytuł</h2><p>Pierwszy akapit.</p><p>Drugi akapit.</p></div>
 *     </div>
 *   </div>
 *   <script src="kartka-do-pisania.js"></script>
 *   <script>writingSheet(document.getElementById("biurko"), { onChange: (html) => console.log(html) });</script>
 *
 * Wymagany układ: element z ustaloną wysokością, w nim data-sheet (kartka o stałej szerokości i wysokości w px), w niej data-sheet-text.
 * Tło, które ma się obracać i przybliżać razem z kartką (blat, liście), daj jako dzieci elementu z data-sheet-world i włóż do niego też kartkę.
 * Punkt (0, 0) tego elementu to środek kartki, więc obrazek 2000 na 1400 px ustawiasz na left:-1000px; top:-700px.
 *
 * Tekst to zwykłe contenteditable: działa pisanie, cofanie, schowek (wkleja się sam tekst) i czytnik ekranu. Bezpośrednie dzieci
 * data-sheet-text to akapity, odstępy zmieniają się w akapicie z kursorem. Podwójny klik zaznacza słowo, potrójny zdanie, poczwórny akapit.
 * Po zaznaczeniu pojawia się pigułka B I. Ikony na dolnym pasku przeciąga się w bok: co 4 px jeden krok, z Shift 10 razy szybciej, z Alt 10 razy
 * wolniej; działają też strzałki. Kółko myszy nad paskiem jest domyślnie wyłączone (wheel: true), bo blokuje przewijanie strony.
 * Kończy: przycisk, Escape albo klik poza kartką. Nic nie zapisuje się samo: treść dostajesz w onChange i onClose jako HTML,
 * przed pokazaniem jej innym oczyść ją po swojej stronie. Kopiuje style akapitów inline (line-height, letter-spacing).
 * Kartka skaluje się do wysokości i szerokości elementu, więc na telefonie litery są małe: daj tam węższą kartkę.
 * Przy „ogranicz ruch” kartka prostuje się od razu i nie rusza się za myszą. Zależności: brak.
 */
function writingSheet(el, options) {
  const o = Object.assign(
    {
      duration: 0.9, // czas prostowania w sekundach (w obie strony)
      angle: -11, // obrót leżącej kartki w stopniach
      restScale: 0.7, // wielkość leżącej kartki względem otwartej
      restOffset: [-0.02, 0.065], // przesunięcie leżącej kartki, w ułamkach szerokości i wysokości elementu
      fit: 0.98, // jaką część wysokości elementu zajmuje otwarta kartka
      lean: 6, // pochylenie do tyłu po otwarciu w stopniach
      sway: [3, 2], // przechył za myszą: poziomo i pionowo, w stopniach
      swaySpeed: 3.5, // jak szybko przechył dogania mysz (na sekundę)
      perspective: 1600, // odległość patrzenia w px
      lineHeight: { min: 0.8, max: 3, step: 0.05, start: 1.45 },
      letterSpacing: { min: -10, max: 50, step: 1, start: 0 }, // w procentach wielkości litery
      dragStep: 4, // ile px przeciągania na jeden krok
      wheel: false, // zmiana wartości kółkiem nad ikoną (co 40 px krok); zatrzymuje wtedy przewijanie strony
      openOnSheet: true, // klik w leżącą kartkę też otwiera
      labels: { edit: "Edytuj", done: "Gotowe", line: "Odstęp wierszy", letter: "Odstęp liter", bold: "Pogrubienie", italic: "Pochylenie" },
      onOpen: null, onClose: null, onChange: null, // funkcje; onClose i onChange dostają HTML tekstu
    },
    options || {}
  );
  const sheet = el.querySelector("[data-sheet]"), text = el.querySelector("[data-sheet-text]");
  if (!sheet || !text) { console.warn("writingSheet: w elemencie musi być kartka z data-sheet, a w niej tekst z data-sheet-text."); return { open() {}, close() {}, destroy() {} }; }

  // ---------- style: przegrywają ze stylami strony ----------
  const STYLE = "wsheet-style";
  let st = document.getElementById(STYLE);
  if (!st) {
    st = document.createElement("style"); st.id = STYLE; st.dataset.uses = 0;
    st.textContent = `:where(.wsheet){overflow:hidden;isolation:isolate}
:where(.wsheet-world){position:absolute;left:50%;top:50%;width:0;height:0;transform-origin:0 0}
:where(.wsheet-text){outline:none;caret-color:#1c120a;overflow-wrap:break-word;-webkit-tap-highlight-color:transparent}
:where(.wsheet-text)::selection,:where(.wsheet-text) ::selection{background:rgba(92,150,140,.32)}
:where(.wsheet[data-state=closed]) :where([data-sheet]){cursor:pointer}
:where(.wsheet[data-state=closed]) :where(.wsheet-text){-webkit-user-select:none;user-select:none}
:where(.wsheet-ui){position:absolute;left:0;top:0;z-index:2;display:flex;align-items:center;font:500 14px/1 sans-serif;height:2.472em;padding:0 .2143em;gap:.471em;color:#fff;-webkit-user-select:none;user-select:none;transition:opacity .2s ease-out,filter .2s ease-out,scale .2s ease-out;--wsheet-back:rgba(0,0,0,.2)}
:where(.wsheet-ui[data-off]){opacity:0;filter:blur(4px);pointer-events:none;visibility:hidden;transition:opacity .15s ease-out,filter .15s ease-out,scale .15s ease-out,visibility 0s .15s}
:where(.wsheet-bar[data-off]){scale:.9}
:where(.wsheet-ui button,.wsheet-ui .wsheet-knob){position:relative;display:inline-flex;align-items:center;justify-content:center;gap:.55em;box-sizing:border-box;height:2em;padding:0 1.15em;margin:0;border:0;border-radius:99px;background:#000;color:inherit;font:inherit;white-space:nowrap;cursor:pointer;box-shadow:inset 0 -2px 2px rgba(0,0,0,.25);transition:background-color .15s,color .15s,scale .15s cubic-bezier(.23,1,.32,1)}
:where(.wsheet-ui .wsheet-round){width:2em;padding:0;flex:none}
:where(.wsheet-ui button:hover,.wsheet-ui .wsheet-knob:hover){background:#1f1f1f}
:where(.wsheet-ui button:active){scale:.96}
:where(.wsheet-ui button:focus-visible,.wsheet-ui .wsheet-knob:focus-visible){outline:2px solid #fff;outline-offset:1px}
:where(.wsheet-ui .wsheet-knob){cursor:ew-resize;touch-action:none;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums}
:where(.wsheet-ui .wsheet-knob small){font-size:1em;opacity:.45}
:where(.wsheet-ui button[aria-pressed=true]){background:#fff;color:#1a1a1a;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}
:where(.wsheet-ui button[aria-pressed=true]:hover){background:#d9d9d9}
:where(.wsheet-split){margin-left:.543em}
@media (prefers-reduced-motion:reduce){:where(.wsheet-ui){transition:none}}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;

  // ---------- układ ----------
  const saved = [el, sheet, text].map((n) => [n, n.getAttribute("style")]);
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  let world = el.querySelector("[data-sheet-world]"), made = false;
  if (!world) { world = document.createElement("div"); sheet.replaceWith(world); world.appendChild(sheet); made = true; }
  const worldCss = world.getAttribute("style");
  el.classList.add("wsheet"); world.classList.add("wsheet-world"); text.classList.add("wsheet-text");
  el.dataset.state = "closed";
  Object.assign(sheet.style, { position: "absolute", left: -sheet.offsetWidth / 2 + "px", top: -sheet.offsetHeight / 2 + "px" });
  text.setAttribute("role", "textbox"); text.setAttribute("aria-multiline", "true");
  const pin = document.createElement("i"); // znacznik na górnej krawędzi: tu wisi przycisk „Edytuj”
  pin.style.cssText = "position:absolute;left:58%;top:0;width:0;height:0"; pin.setAttribute("aria-hidden", "true"); sheet.appendChild(pin);

  const ICON = (p) => `<svg viewBox="0 0 16 16" width="1.15em" height="1.15em" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none">${p}</svg>`;
  const L = o.labels, ui = (cls, html) => { const n = document.createElement("div"); n.className = "wsheet-ui " + cls; n.dataset.off = ""; n.innerHTML = html; el.appendChild(n); return n; };
  const edit = ui("wsheet-edit", `<button type="button" class="wsheet-round" tabindex="-1" aria-hidden="true">${ICON('<path d="M9.7 3.6 12.4 6.3 6 12.7l-3.1.4.4-3.1zM8.3 5l2.7 2.7"/>')}</button><button type="button" data-do="open"></button>`);
  const marks = ui("wsheet-marks", `<button type="button" class="wsheet-round" data-do="bold" aria-pressed="false" style="font-family:serif"><b>B</b></button><button type="button" class="wsheet-round" data-do="italic" aria-pressed="false" style="font-family:serif"><i>I</i></button>`);
  const bar = ui("wsheet-bar", `<div class="wsheet-knob" data-knob="line" role="slider" tabindex="0">${ICON('<path d="M2.5 2.8h11M2.5 13.2h11M6.4 6.4 8 4.9l1.6 1.5M6.4 9.6 8 11.1l1.6-1.5"/>')}<span></span></div><div class="wsheet-knob" data-knob="letter" role="slider" tabindex="0">${ICON('<path d="M2.8 2.5v11M13.2 2.5v11M6.4 6.4 4.9 8l1.5 1.6M9.6 6.4 11.1 8 9.6 9.6"/>')}<span></span></div><button type="button" class="wsheet-split" data-do="done"></button><button type="button" class="wsheet-round" data-do="done" tabindex="-1" aria-hidden="true">${ICON('<path d="m3.4 8.6 3 3 6.2-7"/>')}</button>`);
  edit.querySelector("[data-do=open]").textContent = L.edit; bar.querySelector("[data-do=done]").textContent = L.done;
  marks.querySelector("[data-do=bold]").setAttribute("aria-label", L.bold); marks.querySelector("[data-do=italic]").setAttribute("aria-label", L.italic);
  const knobs = { line: bar.querySelector("[data-knob=line]"), letter: bar.querySelector("[data-knob=letter]") };
  knobs.line.setAttribute("aria-label", L.line); knobs.letter.setAttribute("aria-label", L.letter);

  // ---------- wspólne tło pigułek z szyjką między częściami ----------
  function backing(node) {
    const parts = Array.from(node.children).filter((c) => c.tagName !== "svg"), H = node.offsetHeight, s = H / 34.6133, r = H / 2, f = (v) => v.toFixed(2);
    if (!H) return;
    const seg = (x0, x1, necks) => {
      const P = [[5.5191, 0, 10.4344, 2.5835, 13.6033, 6.6071], [14.7599, 8.0757, 17.787, 8.0757, 18.9436, 6.6071], [22.1127, 2.5835, 27.0286, 0, 32.5475, 0]];
      const top = necks.map((x) => { const l = x - 16.27375 * s; return `L${f(l)} 0` + P.map((p) => "C" + p.map((v, i) => f(i % 2 ? v * s : l + v * s)).join(" ")).join(""); });
      const low = necks.map((x) => { const l = x - 16.27375 * s; return `L${f(l + 32.5475 * s)} ${f(H)}` + P.map((p) => "C" + p.map((v, i) => f(i % 2 ? H - v * s : l + (32.5475 - v) * s)).join(" ")).join(""); }).reverse();
      return `M${f(x0 + r)} 0${top.join("")}L${f(x1 - r)} 0A${f(r)} ${f(r)} 0 0 1 ${f(x1 - r)} ${f(H)}${low.join("")}L${f(x0 + r)} ${f(H)}A${f(r)} ${f(r)} 0 0 1 ${f(x0 + r)} 0Z`;
    };
    let d = "", start = 0, necks = [];
    parts.forEach((p, i) => { if (!i) return; const a = parts[i - 1].offsetLeft + parts[i - 1].offsetWidth, b = p.offsetLeft; if (p.classList.contains("wsheet-split")) { d += seg(start, a + 3 * s, necks); start = b - 3 * s; necks = []; } else necks.push((a + b) / 2); });
    d += seg(start, node.offsetWidth, necks);
    let svg = node.querySelector(":scope>svg");
    if (!svg) { svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path")); svg.setAttribute("aria-hidden", "true"); svg.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;z-index:-1"; svg.firstChild.style.cssText = "fill:var(--wsheet-back);stroke:none"; node.prepend(svg); }
    svg.firstChild.setAttribute("d", d);
  }

  // ---------- kamera ----------
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduce && reduce.matches;
  let isOpen = false, k = 0, yaw = 0, pitch = 0, aim = [0, 0], raf = 0, last = 0, W = 1, H = 1, scale = 1;
  const smooth = (t) => t * t * (3 - 2 * t);
  function draw() {
    const e = smooth(k), mix = (a, b) => a + (b - a) * e;
    const s = scale * mix(o.restScale, 1), x = mix(o.restOffset[0] * W, 0), y = mix(o.restOffset[1] * H, 0);
    world.style.transform = `perspective(${o.perspective}px) translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotateX(${(o.lean * e + pitch).toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg) rotateZ(${mix(o.angle, 0).toFixed(3)}deg) scale(${s.toFixed(5)})`;
  }
  function layout() {
    W = el.clientWidth; H = el.clientHeight; if (!W || !H) return;
    scale = Math.min((H * o.fit) / sheet.offsetHeight, (W * 0.96) / sheet.offsetWidth);
    draw();
    [edit, marks, bar].forEach(backing);
    bar.style.transform = `translate(${(W - bar.offsetWidth) / 2}px,${H - bar.offsetHeight - 24}px)`;
    placeEdit(); placeMarks();
  }
  function placeEdit() { const b = el.getBoundingClientRect(), p = pin.getBoundingClientRect(); edit.style.transform = `translate(${Math.max(4, Math.min(W - edit.offsetWidth - 4, p.left - b.left - edit.offsetWidth / 2)).toFixed(1)}px,${Math.max(4, p.top - b.top - edit.offsetHeight - 14).toFixed(1)}px)`; }
  function frame(now) {
    raf = 0; const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    const to = isOpen ? 1 : 0, dir = Math.sign(to - k);
    k = still() ? to : dir > 0 ? Math.min(1, k + dt / o.duration) : dir < 0 ? Math.max(0, k - dt / o.duration) : k;
    const q = 1 - Math.exp(-o.swaySpeed * dt), ax = isOpen && !still() ? aim[0] : 0, ay = isOpen && !still() ? aim[1] : 0;
    yaw += (ax - yaw) * q; pitch += (ay - pitch) * q;
    draw(); placeMarks();
    if (k === 0) { if ("off" in edit.dataset) { placeEdit(); delete edit.dataset.off; } }
    const moving = k !== to || Math.abs(ax - yaw) > 0.004 || Math.abs(ay - pitch) > 0.004;
    if (moving && visible) raf = requestAnimationFrame(frame); else last = 0;
  }
  let visible = true;
  const wake = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

  // ---------- akapity i odstępy ----------
  const block = (node) => { while (node && node.parentNode !== text) node = node.parentNode; return node && node.nodeType === 1 ? node : null; };
  let caret = null; // ostatnie zaznaczenie w tekście, żeby pasek działał także po kliknięciu w niego
  function chosen() {
    if (caret && text.contains(caret.commonAncestorContainer)) { const list = Array.from(text.children).filter((b) => caret.intersectsNode(b)); if (list.length) return list; }
    return text.lastElementChild ? [text.lastElementChild] : [];
  }
  const value = { line: o.lineHeight.start, letter: o.letterSpacing.start }, LIMIT = { line: o.lineHeight, letter: o.letterSpacing };
  function read() {
    const b = chosen()[0]; if (!b) return; const cs = getComputedStyle(b), size = parseFloat(cs.fontSize);
    value.line = b.style.lineHeight ? parseFloat(b.style.lineHeight) : cs.lineHeight === "normal" ? 1.2 : parseFloat(cs.lineHeight) / size;
    value.letter = cs.letterSpacing === "normal" ? 0 : (parseFloat(cs.letterSpacing) / size) * 100;
    show();
  }
  function show() {
    const l = (Math.round(value.line * 100) / 100).toFixed(2).replace(".", ","), c = Math.round(value.letter * 10) / 10;
    knobs.line.querySelector("span").textContent = l;
    knobs.letter.querySelector("span").innerHTML = `${(c < 0 ? "-" : "") + String(Math.abs(c)).replace(".", ",").padStart(2, "0")} <small>%</small>`;
    Object.keys(knobs).forEach((n) => { knobs[n].setAttribute("aria-valuemin", LIMIT[n].min); knobs[n].setAttribute("aria-valuemax", LIMIT[n].max); knobs[n].setAttribute("aria-valuenow", Math.round(value[n] * 100) / 100); });
  }
  function change(name, steps) {
    const lim = LIMIT[name], v = Math.max(lim.min, Math.min(lim.max, Math.round((value[name] + steps * lim.step) * 1000) / 1000));
    if (v === value[name]) return; value[name] = v;
    chosen().forEach((b) => { if (name === "line") b.style.lineHeight = String(v); else b.style.letterSpacing = v / 100 + "em"; });
    show(); placeMarks(); changed();
  }
  const changed = () => { if (o.onChange) o.onChange(text.innerHTML); };

  // przeciąganie ikony: droga myszy zamienia się na kroki
  let pull = null;
  const factor = (e) => (e.shiftKey ? 10 : e.altKey ? 0.1 : 1);
  const onKnobDown = (e) => { const n = e.target.closest("[data-knob]"); if (!n || !isOpen) return; e.preventDefault(); pull = { name: n.dataset.knob, x: e.clientX, rest: 0 }; n.setPointerCapture(e.pointerId); };
  const onKnobMove = (e) => { if (!pull) return; pull.rest += (e.clientX - pull.x) / o.dragStep; pull.x = e.clientX; const n = Math.trunc(pull.rest); if (n) { pull.rest -= n; change(pull.name, n * factor(e)); } };
  const onKnobUp = () => { pull = null; };
  const onKnobKey = (e) => { const n = e.target.closest && e.target.closest("[data-knob]"), s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (n && s) { e.preventDefault(); change(n.dataset.knob, s * factor(e)); } };
  let roll = 0;
  const onKnobWheel = (e) => { const n = e.target.closest("[data-knob]"); if (!n || !isOpen) return; e.preventDefault(); roll -= e.deltaY; const s = Math.trunc(roll / 40); if (s) { roll -= s * 40; change(n.dataset.knob, s * factor(e)); } };

  // ---------- zaznaczenie i pigułka B I ----------
  let down = false;
  const live = () => { const s = window.getSelection(); return s.rangeCount && text.contains(s.anchorNode) && text.contains(s.focusNode) ? s : null; };
  function placeMarks() {
    const s = isOpen && !down ? live() : null, on = s && !s.isCollapsed && String(s).trim();
    if (!on) { marks.dataset.off = ""; return; }
    const r = document.createRange(); r.setStart(s.focusNode, s.focusOffset); r.collapse(true);
    let q = r.getClientRects()[0]; const all = s.getRangeAt(0).getClientRects(); q = q || all[all.length - 1]; if (!q) return;
    const topY = all.length ? Math.min(q.top, all[0].top) : q.top; // nad pierwszym wierszem, żeby nie zasłaniać zaznaczenia
    const b = el.getBoundingClientRect(), fresh = "off" in marks.dataset;
    if (fresh) { marks.style.transition = "none"; }
    marks.style.transform = `translate(${Math.max(4, Math.min(W - marks.offsetWidth - 4, q.left - b.left - marks.offsetWidth / 2)).toFixed(1)}px,${Math.max(4, topY - b.top - marks.offsetHeight - 6).toFixed(1)}px)`;
    if (fresh) { void marks.offsetWidth; marks.style.transition = ""; delete marks.dataset.off; }
    ["bold", "italic"].forEach((c) => { let v = false; try { v = document.queryCommandState(c); } catch (_) {} if (!v) { let n = s.getRangeAt(0).startContainer; if (n.nodeType === 1 && n.childNodes[s.getRangeAt(0).startOffset]) n = n.childNodes[s.getRangeAt(0).startOffset]; const p = n.nodeType === 1 ? n : n.parentElement, cs = getComputedStyle(p); v = c === "bold" ? +cs.fontWeight >= 600 : cs.fontStyle === "italic"; } marks.querySelector(`[data-do=${c}]`).setAttribute("aria-pressed", String(v)); });
  }
  const onSelection = () => { if (!isOpen) return; const s = live(); if (s) { caret = s.getRangeAt(0).cloneRange(); read(); } placeMarks(); };
  function format(cmd) {
    if (!isOpen) return; text.focus({ preventScroll: true });
    if (caret) { const s = window.getSelection(); if (!live()) { s.removeAllRanges(); s.addRange(caret); } }
    document.execCommand(cmd); placeMarks(); changed();
  }
  // potrójny klik: zdanie, poczwórny: akapit
  function grab(e) {
    if (!isOpen || e.detail < 3 || e.button) return;
    const s = live(), b = s && block(s.focusNode); if (!b) return; e.preventDefault();
    const all = b.textContent, pre = document.createRange(); pre.selectNodeContents(b); pre.setEnd(s.focusNode, s.focusOffset);
    let from = 0, to = all.length; const at = pre.toString().length;
    if (e.detail === 3) { const re = /[^.!?…]+[.!?…]*\s*/g; for (let m = re.exec(all); m; m = re.exec(all)) if (at >= m.index && at <= m.index + m[0].length) { from = m.index; to = m.index + m[0].trimEnd().length; if (at < m.index + m[0].length) break; } }
    const point = (n) => { const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let t = w.nextNode(), left = n; while (t && left > t.length) { left -= t.length; const next = w.nextNode(); if (!next) break; t = next; } return t ? [t, Math.min(left, t.length)] : [b, 0]; };
    s.setBaseAndExtent(...point(from), ...point(to));
  }

  // ---------- otwieranie i zamykanie ----------
  function open(how) {
    if (isOpen) return; isOpen = true; el.dataset.state = "open"; edit.dataset.off = ""; delete bar.dataset.off;
    text.contentEditable = "true"; try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (_) {}
    read(); wake();
    if (!how || how.focus !== false) {
      text.focus({ preventScroll: true });
      const r = document.createRange(), end = text.lastElementChild || text; r.selectNodeContents(end); r.collapse(false); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    }
    if (o.onOpen) o.onOpen();
  }
  function close() {
    if (!isOpen) return; isOpen = false; el.dataset.state = "closed"; bar.dataset.off = ""; marks.dataset.off = ""; aim = [0, 0];
    text.contentEditable = "false"; if (live()) window.getSelection().removeAllRanges(); if (text.contains(document.activeElement) || text === document.activeElement) text.blur();
    wake(); if (o.onClose) o.onClose(text.innerHTML);
  }

  // ---------- zdarzenia ----------
  const onClick = (e) => {
    const b = e.target.closest("[data-do]"), what = b && b.dataset.do;
    if (what === "open" || e.target.closest(".wsheet-edit")) open(); else if (what === "done") close(); else if (what) format(what);
    else if (!isOpen && o.openOnSheet && sheet.contains(e.target)) open();
  };
  const onDown = (e) => {
    if (e.target.closest(".wsheet-ui")) { if (e.target.closest("button")) e.preventDefault(); return; } // nie gub zaznaczenia
    if (isOpen && !sheet.contains(e.target)) { close(); return; }
    down = text.contains(e.target); if (down) placeMarks();
  };
  const onOutside = (e) => { if (isOpen && !el.contains(e.target)) close(); };
  const onUp = () => { if (down) { down = false; placeMarks(); } };
  const onMove = (e) => { if (!isOpen || e.pointerType === "touch") return; const b = el.getBoundingClientRect(); aim = [((e.clientX - b.left) / b.width - 0.5) * 2 * o.sway[0], -((e.clientY - b.top) / b.height - 0.5) * 2 * o.sway[1]]; wake(); };
  const onKey = (e) => { if (e.key === "Escape" && isOpen) { e.preventDefault(); close(); const b = edit.querySelector("[data-do=open]"); if (b) b.focus({ preventScroll: true }); } };
  const onPaste = (e) => { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain")); };
  const onInput = () => { if (!text.firstElementChild) { const p = document.createElement("p"); p.innerHTML = text.textContent ? "" : "<br>"; while (text.firstChild) p.appendChild(text.firstChild); text.appendChild(p); const r = document.createRange(); r.selectNodeContents(p); r.collapse(false); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } changed(); };
  const links = [[el, "click", onClick], [el, "pointerdown", onDown], [el, "mousedown", grab], [document, "pointerdown", onOutside], [window, "pointerup", onUp], [el, "pointermove", onMove], [document, "keydown", onKey], [text, "paste", onPaste], [text, "input", onInput], [document, "selectionchange", onSelection],
    [bar, "pointerdown", onKnobDown], [bar, "pointermove", onKnobMove], [bar, "pointerup", onKnobUp], [bar, "pointercancel", onKnobUp], [bar, "keydown", onKnobKey]];
  links.forEach(([n, t, f]) => n.addEventListener(t, f));
  if (o.wheel) bar.addEventListener("wheel", onKnobWheel, { passive: false });
  const ro = new ResizeObserver(layout); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  text.contentEditable = "false"; read(); layout(); delete edit.dataset.off;
  if (document.fonts) document.fonts.ready.then(() => { if (el.classList.contains("wsheet")) { read(); layout(); } });

  return {
    /** otwórz kartkę; open({ focus: false }) nie przenosi kursora do tekstu */
    open, close, format,
    /** zmień odstęp o tyle kroków: nudge("line", 3), nudge("letter", -2) */
    nudge: change,
    get isOpen() { return isOpen; },
    get html() { return text.innerHTML; },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      links.forEach(([n, t, f]) => n.removeEventListener(t, f)); bar.removeEventListener("wheel", onKnobWheel);
      [edit, marks, bar, pin].forEach((n) => n.remove());
      text.removeAttribute("contenteditable"); text.removeAttribute("role"); text.removeAttribute("aria-multiline"); text.classList.remove("wsheet-text");
      world.classList.remove("wsheet-world"); if (made) { world.replaceWith(sheet); } else if (worldCss === null) world.removeAttribute("style"); else world.setAttribute("style", worldCss);
      saved.forEach(([n, css]) => (css === null ? n.removeAttribute("style") : n.setAttribute("style", css)));
      el.classList.remove("wsheet"); delete el.dataset.state;
      st.dataset.uses = +st.dataset.uses - 1; if (st.dataset.uses < 1) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { writingSheet };
```

---

## Animacja 15: Cała scena okazuje się ekranem telewizora

**Co znajduje się na animacji:** Przy przewijaniu obraz na całym ekranie dostaje poziome linie i ziarno, a z boków wyłania się rama. Kamera cofa się i widać, że to był ekran starego telewizora. Dookoła zlatują się na biurko kolejne telewizory, lampki i klawiatura. Kliknięcie małego telewizora robi odwrotny ruch i wpada do jego sceny.

**Jak to jest zrobione:** Poprzednia scena jest rysowana do obrazu i nakładana na szybę modelu. Na początku kamera stoi tak blisko, że szyba wypełnia okno. Przewijanie cofa ją po zapisanym torze, a w tym samym czasie rosną zakłócenia, beczkowate wygięcie i przyciemnienie rogów.

**Gdzie pasuje:** Przewijanie, Przejścia

**Parametry odczytane z oryginału:** Od 3 do 4 sekcji, czyli od 6795 do 9405 px. Do 3,55 kamera tylko się odrywa (1,31 odległości), potem rzeczy zlatują się do 4. Linie rosną między 3 a 3,3, ziarno między 3,04 a 3,4, wygięcie między 3,15 a 3,7. Zmiana obrazu na głównym ekranie przy 3,79, błysk szumu 0,22 s. Wejście w telewizor 1,2 s, podmiana obrazu w 45%, krzywa cubic-bezier(0.45, 0, 0.75, 0.55).

**Gotowy komponent:** `oddalenie-do-telewizora.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="finale" style="height:450vh">
  <div id="biurko" style="position:sticky;top:0;height:100vh"></div>
</section>
<script src="oddalenie-do-telewizora.js"></script>
<script>
  const scena = (c, w, h) => { c.fillStyle = "#e8590c"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = h / 5 + "px serif"; c.fillText("Moja scena", w * 0.1, h * 0.55); };
  tvPullback(document.getElementById("biurko"), { track: document.getElementById("finale"), screens: [{ source: scena }] });
</script>
```

**Kod pliku `oddalenie-do-telewizora.js`:**

```js
/**
 * Oddalenie do telewizora
 * Obraz na całe okno okazuje się ekranem starego telewizora: przewijanie cofa kamerę, a dookoła zlatują się na biurko kolejne telewizory.
 *
 * Użycie:
 *   <section id="finale" style="height:450vh">
 *     <div id="biurko" style="position:sticky;top:0;height:100vh"></div>
 *   </section>
 *   <script src="oddalenie-do-telewizora.js"></script>
 *   <script>
 *     const scena = (c, w, h) => { c.fillStyle = "#e8590c"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = h / 5 + "px serif"; c.fillText("Moja scena", w * 0.1, h * 0.55); };
 *     tvPullback(document.getElementById("biurko"), { track: document.getElementById("finale"), screens: [{ source: scena }] });
 *   </script>
 *
 * Element ze sceną musi mieć wysokość. Postęp liczy się z przewinięcia elementu track (wysoka sekcja z przypiętym środkiem),
 * a bez track sterujesz sam: setProgress(0..1). Przez ostatni fragment sekcji (opcja hold) gotowe biurko stoi w miejscu.
 *
 * screens[0] to główny telewizor, jego obraz wypełnia okno na początku. screens[1] do screens[4] to małe telewizory
 * (lewy górny, prawy górny, lewy dolny, prawy dolny). Każdy wpis: { source, after, label }.
 *   source: płótno, obrazek, wideo, ImageBitmap albo funkcja rysująca (ctx, szer, wys, czas_w_sekundach).
 *   after: obraz, na który główny ekran przełącza się pod koniec oddalania (opcjonalnie, tylko screens[0]).
 *   label: nazwa dla czytników ekranu, np. „Otwórz galerię”.
 * Własny obrazek podajesz tak: { source: document.getElementById("obraz") }.
 * Funkcja rysująca jest najlepsza: dostaje rozmiar okna, więc pierwsza klatka jest ostra. Obrazek jest
 * kadrowany jak przy object-fit: cover. Szyba jest węższa niż okno komputera, więc w czasie oddalania znika po ok. 13% obrazu
 * z lewej i z prawej: ważne rzeczy trzymaj bliżej środka. Obrazek z innej domeny musi mieć zgodę CORS, a ze strony otwartej z dysku (file://)
 * przeglądarka go nie wpuści: podaj wtedy płótno, data URI albo funkcję. Telewizor bez wpisu pokazuje kontrolny obraz.
 *
 * Kliknięcie małego telewizora (przycisk, działa też z klawiatury) wpada do jego sceny: 1,2 s, na końcu wypełnia ona okno
 * i wywołuje się onOpen(numer). Wracasz przez leave(), przewinięcie strony wraca samo.
 *
 * Bryły, tapeta i biurko są narysowane kodem (WebGL2), jeden kontekst na scenę. Bez WebGL2 pojawia się układ zapasowy:
 * duży obraz i rząd małych, też klikalnych. Przy „ogranicz ruch” widać od razu gotowe biurko, a kliknięcie przełącza obraz bez lotu.
 * Na wąskim ekranie kamera odsuwa się tak, żeby zmieścić główny telewizor i kawałek sąsiednich.
 *
 * Zależności: brak. Jeden plik.
 */
function tvPullback(root, options) {
  const o = Object.assign(
    {
      screens: [], // treść ekranów, opis wyżej
      track: null, // element, którego przewinięcie steruje sceną
      hold: 1, // postój gotowego biurka na końcu, w wysokościach okna
      swapAt: 0.79, // w tym miejscu główny ekran błyska szumem i pokazuje "after"
      scanlines: 92, // linie na wysokość ekranu
      scanlineStrength: 0.3,
      distortion: 0.088, // beczkowate wygięcie obrazu
      vignette: 1.09, // przyciemnienie rogów ekranu
      band: 0.25, // siła wędrującego ciemnego pasa
      grain: 0.1, // ziarno całego kadru (na ekranach dwa razy mocniejsze)
      tilt: 7, // o ile stopni sterta pochyla się za myszą (0 = wcale)
      dive: 1.2, // czas wpadania do telewizora, w sekundach
      follow: 8, // jak szybko scena dogania przewijanie (na sekundę)
      props: true, // lampa, książki, kubek, doniczka, klawiatura
      main: "#683a1c", // kolor obudowy głównego telewizora
      maxDpr: 1.75, // górna granica gęstości obrazu
      onOpen: null, // (numer telewizora) po wpadnięciu do sceny
      onLeave: null, // (numer telewizora) po powrocie na biurko
    },
    options || {}
  );
  if (!root) { console.warn("tvPullback: nie ma elementu, w którym mam zbudować scenę."); return null; }
  if (!o.screens.length || !o.screens[0].source) console.warn("tvPullback: podaj screens[0].source (płótno, obrazek albo funkcję rysującą), bo główny ekran pokaże obraz kontrolny.");
  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;

  // ---------- style, które zawsze przegrywają ze stylami strony ----------
  let style = document.getElementById("tvpb-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "tvpb-style";
    style.textContent = `:where(.tvpb-root){position:relative;overflow:hidden;background-color:#090b0b}
:where(.tvpb-canvas){position:absolute;inset:0;width:100%;height:100%;display:block}
:where(.tvpb-hit){position:absolute;left:0;top:0;margin:0;padding:0;border:0;background:transparent;cursor:pointer;border-radius:8px;touch-action:manipulation}
:where(.tvpb-hit:focus-visible){outline:3px solid #ffd9a0;outline-offset:4px}
:where(.tvpb-plain){position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vmin;background:#14110d}
:where(.tvpb-plain canvas){display:block;width:100%;height:100%;border-radius:6%;background:#000}
:where(.tvpb-plain > div){width:min(56vmin,70%);height:46vmin;padding:2.4vmin;border-radius:3vmin;background:#a5481a}
:where(.tvpb-plain > p){display:flex;gap:2vmin;margin:0}
:where(.tvpb-plain button){width:18vmin;height:14vmin;padding:1vmin;border:0;border-radius:1.4vmin;background:#5b4a34;cursor:pointer}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = Number(style.dataset.uses || 0) + 1;
  root.classList.add("tvpb-root");
  const dropStyle = () => { const n = Number(style.dataset.uses) - 1; style.dataset.uses = n; if (n < 1) style.remove(); };

  // ---------- treść ekranów ----------
  const testCard = (n) => (c, w, h) => { // obraz kontrolny, gdy użytkownik nic nie podał
    ["#d8d2c4", "#d9a441", "#3f8f8a", "#4f8f4a", "#a5528a", "#b9452f", "#2f4a8a"].forEach((k, i) => { c.fillStyle = k; c.fillRect((i * w) / 7, 0, w / 7 + 1, h * 0.72); });
    c.fillStyle = "#1a1a1a"; c.fillRect(0, h * 0.72, w, h * 0.28); c.fillStyle = "#f3ecdc"; c.font = `700 ${h * 0.18}px sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(n), w / 2, h * 0.86);
  };
  const isFn = (s) => typeof s === "function";
  const sizeOf = (s) => [s.videoWidth || s.naturalWidth || s.width || 1, s.videoHeight || s.naturalHeight || s.height || 1];
  const pics = Array.from({ length: 5 }, (_, i) => ({ src: (o.screens[i] && o.screens[i].source) || testCard(i + 1), after: i === 0 && o.screens[0] && o.screens[0].after, label: (o.screens[i] && o.screens[i].label) || "Telewizor " + (i + 1), dirty: true, last: -1, key: "" }));
  const pens = pics.map(() => null);
  function paint(i, src, w, h, time) { // rysuje źródło na płótnie w rozmiarze ekranu (kadrowanie jak cover)
    const c = pens[i] || (pens[i] = document.createElement("canvas").getContext("2d"));
    if (c.canvas.width !== w || c.canvas.height !== h) { c.canvas.width = w; c.canvas.height = h; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.filter = "none"; c.shadowBlur = 0; c.textAlign = "left";
    if (isFn(src)) { c.save(); src(c, w, h, time); c.restore(); return c.canvas; }
    const [sw, sh] = sizeOf(src), k = Math.max(w / sw, h / sh);
    c.fillStyle = "#000"; c.fillRect(0, 0, w, h);
    try { if (sw > 1) c.drawImage(src, (w - sw * k) / 2, (h - sh * k) / 2, sw * k, sh * k); } catch (e) { /* obrazek jeszcze się wczytuje */ }
    return c.canvas;
  }

  const canvas = document.createElement("canvas");
  canvas.className = "tvpb-canvas"; canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
  if (!gl) return plainFallback();
  root.appendChild(canvas);

  // ---------- macierze (kolumnami, jak w WebGL) ----------
  const mul = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) r[c * 4 + i] = a[i] * b[c * 4] + a[4 + i] * b[c * 4 + 1] + a[8 + i] * b[c * 4 + 2] + a[12 + i] * b[c * 4 + 3]; return r; };
  const pose = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { // przesunięcie · obrót Y · X · Z · skala
    const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
    return new Float32Array([(c * e + d * b * f) * s, a * f * s, (-d * e + c * b * f) * s, 0, (-c * f + d * b * e) * s, a * e * s, (d * f + c * b * e) * s, 0, d * a * s, -b * s, c * a * s, 0, x, y, z, 1]);
  };
  const point = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
  const dir = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const look = (eye, at, up = [0, 1, 0]) => { const z = norm(sub(eye, at)), x = norm(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * eye[0] + x[1] * eye[1] + x[2] * eye[2]), -(y[0] * eye[0] + y[1] * eye[1] + y[2] * eye[2]), -(z[0] * eye[0] + z[1] * eye[1] + z[2] * eye[2]), 1]); };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
  const ortho = (w, h, n, f) => new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [((n >> 16) / 255) ** 2.2, (((n >> 8) & 255) / 255) ** 2.2, ((n & 255) / 255) ** 2.2]; }; // od razu w świetle liniowym

  // ---------- budowanie brył ----------
  // Rodzaje powierzchni: 0 plastik, 1 drewno, 2 wnętrze ramy (łapie blask ekranu), 3 papier, 4 żarówka, 5 matowa ceramika, 6 liść
  function mesh() {
    const v = [], M = { m: pose(0, 0, 0), col: [1, 1, 1], mat: 0 };
    const put = (p, n, e) => { const q = point(M.m, p), k = norm(dir(M.m, n)); v.push(q[0], q[1], q[2], k[0], k[1], k[2], M.col[0], M.col[1], M.col[2], M.mat, e || 0); };
    M.use = (c, mat) => { M.col = typeof c === "string" ? hex(c) : c; M.mat = mat || 0; return M; };
    M.at = (x, y, z, rx, ry, rz) => { M.m = pose(x, y, z, rx, ry, rz); return M; };
    M.quad = (a, b, c, d, n, ea, eb) => { put(a, n[0], ea); put(b, n[1], ea); put(c, n[2], eb); put(a, n[0], ea); put(c, n[2], eb); put(d, n[3], eb); };
    // pierścienie punktów połączone w powłokę. rings: [{pts, sharp, col, mat, e}], normalne wygładzane, chyba że sharp
    M.shell = (rings, capA, capB) => {
      const N = rings[0].pts.length, bands = [];
      for (let i = 0; i + 1 < rings.length; i++) bands.push(rings[i].pts.map((p, j) => { const q = rings[i].pts, r = rings[i + 1].pts, big = Math.hypot(...sub(q[(j + 1) % N], q[(j + N - 1) % N])) > 1e-6 ? q : r; return norm(cross(sub(big[(j + 1) % N], big[(j + N - 1) % N]), sub(r[j], p))); }));
      const nAt = (i, j, b) => { const other = b === i ? i - 1 : i; return rings[i].sharp || other < 0 || other >= bands.length ? bands[b][j] : norm(add(bands[b][j], bands[other][j])); };
      for (let i = 0; i + 1 < rings.length; i++) {
        const R = rings[i], S = rings[i + 1]; if (R.col) M.col = typeof R.col === "string" ? hex(R.col) : R.col; if (R.mat != null) M.mat = R.mat;
        for (let j = 0; j < N; j++) { const k = (j + 1) % N; M.quad(R.pts[j], R.pts[k], S.pts[k], S.pts[j], [nAt(i, j, i), nAt(i, k, i), nAt(i + 1, k, i), nAt(i + 1, j, i)], R.e, S.e); }
      }
      for (const [on, R, s] of [[capA, rings[0], -1], [capB, rings[rings.length - 1], 1]]) if (on) {
        const c = R.pts.reduce((a, p) => add(a, p, 1 / N), [0, 0, 0]); let n = norm(cross(sub(R.pts[1], R.pts[0]), sub(c, R.pts[0]))); if (s < 0) n = n.map((x) => -x);
        for (let j = 0; j < N; j++) { const a = R.pts[j], b = R.pts[(j + 1) % N]; put(s > 0 ? a : b, n, R.e); put(s > 0 ? b : a, n, R.e); put(c, n, 0); }
      }
      return M;
    };
    const rr = (x, y, w, h, r, z, seg = 5) => { // zaokrąglony prostokąt w płaszczyźnie z
      const pts = []; r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4);
      [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]].forEach(([sx, sy, a]) => { for (let i = 0; i <= seg; i++) { const t = ((a + (90 * i) / seg) * Math.PI) / 180; pts.push([x + sx * (w / 2 - r) + Math.cos(t) * r, y + sy * (h / 2 - r) + Math.sin(t) * r, z]); } });
      return pts;
    };
    M.rr = rr;
    M.box = (x, y, z, w, h, d, r = 0.02, corner = r) => { // pudełko z fazą r i zaokrągleniem narożników
      const R = [], s = 3; for (let i = 0; i <= s; i++) { const a = (i / s) * Math.PI * 0.5, k = r * (1 - Math.sin(a)); R.push({ pts: rr(x, y, w - 2 * k, h - 2 * k, Math.max(corner - k, 0.002), z - d / 2 + r * (1 - Math.cos(a)), 3), e: i === 1 || i === 2 ? 1 : 0.25 }); }
      for (let i = s; i >= 0; i--) { const a = (i / s) * Math.PI * 0.5, k = r * (1 - Math.sin(a)); R.push({ pts: rr(x, y, w - 2 * k, h - 2 * k, Math.max(corner - k, 0.002), z + d / 2 - r * (1 - Math.cos(a)), 3), e: i === 1 || i === 2 ? 1 : 0.25 }); }
      R[0].sharp = R[R.length - 1].sharp = true; return M.shell(R, true, true);
    };
    M.lathe = (prof, seg = 20, wob = 0) => M.shell(prof.map(([r, y, sharp, e]) => ({ pts: Array.from({ length: seg }, (_, i) => { const a = (-i / seg) * Math.PI * 2, k = r * (1 + wob * Math.sin(a * 3 + y * 5)); return [Math.cos(a) * k, y, Math.sin(a) * k]; }), sharp, e: e || 0 })), false, false);
    M.tube = (pts, r, seg = 8) => M.shell(pts.map((p, i) => { const t = norm(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)])), a = norm(cross(Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], t)), b = cross(t, a); return { pts: Array.from({ length: seg }, (_, j) => { const q = (j / seg) * Math.PI * 2; return add(add(p, a, Math.cos(q) * r), b, Math.sin(q) * r); }), e: 0.3 }; }), true, true);
    M.data = () => new Float32Array(v);
    return M;
  }

  // Telewizor: tył, obły przód, lej ramy schodzący do szyby. Szyba (g) jest osobną, wypukłą siatką
  function tv(s) {
    const M = mesh(), g = s.glass, b = s.bevel || 0.05, F = s.lip || 0.1, z = 0;
    const L = (x, y, w, h, r, zz, extra) => Object.assign({ pts: M.rr(x, y, w, h, r, zz, 6) }, extra);
    const fw = s.window ? s.window.w : g.w + (s.gap || 0.08), fh = s.window ? s.window.h : g.h + (s.gap || 0.08), fx = s.window ? s.window.x : g.x, fy = s.window ? s.window.y : g.y;
    M.use(s.color, s.mat);
    M.shell([
      L(0, s.h * 0.02, s.w * 0.62, s.h * 0.6, 0.1, z - s.d, { sharp: true }), L(0, s.h * 0.02, s.w * 0.66, s.h * 0.64, 0.12, z - s.d + 0.03, { e: 0.6 }),
      L(0, 0, s.w * 0.93, s.h * 0.92, s.r, z - s.d * 0.52, { sharp: true, e: 0.4 }), L(0, 0, s.w, s.h, s.r, z - s.d * 0.5, { sharp: true, e: 0.6 }),
      L(0, 0, s.w, s.h, s.r, z - b, { e: 0.15 }), L(0, 0, s.w - b * 0.6, s.h - b * 0.6, s.r - b * 0.3, z - b * 0.3, { e: 0.9 }), L(0, 0, s.w - 2 * b, s.h - 2 * b, s.r - b * 0.7, z, { e: 1 }),
      L(fx, fy, fw + F, fh + F, 0.12, z, { e: 0.35 }), L(fx, fy, fw + F * 0.5, fh + F * 0.5, 0.115, z - 0.025, { e: 1, sharp: true }), // brzeg otworu
      L(fx, fy, fw + F * 0.2, fh + F * 0.2, 0.11, z - 0.1, { sharp: true, e: 0.1, col: s.inner, mat: 2 }), // ciemny lej
      ...(s.window ? [L(fx, fy, fw - 0.02, fh - 0.02, 0.1, z - 0.12, { sharp: true, e: 0.05 })] : []),
      L(g.x, g.y, g.w + 0.05, g.h + 0.05, 0.13, z - 0.15, { e: 0.55 }), L(g.x, g.y, g.w - 0.005, g.h - 0.005, 0.11, z - 0.185, { e: 1 }), L(g.x, g.y, g.w - 0.01, g.h - 0.01, 0.11, z - 0.27, { e: 1 }),
    ], true, false);
    return M;
  }
  const grille = (M, x, y, z, w, n, h = 0.045) => { M.use("#0b0c0a"); M.box(x, y, z, w, h, 0.03, 0.006); M.use("#2a2a22"); for (let i = 0; i < n; i++) M.box(x - w / 2 + ((i + 0.5) * w) / n, y, z + 0.012, (w / n) * 0.62, h * 0.8, 0.03, 0.006); };

  function buildItems() {
    const I = [], S = Math.PI / 180;
    // --- główny telewizor ---
    let g = { w: 1.26, h: 1.05, x: 0, y: 0.12 }, M = tv({ w: 1.68, h: 1.64, d: 1.15, r: 0.11, gap: 0.13, glass: g, color: o.main, mat: 1, inner: "#0c2a1e", bevel: 0.045, lip: 0.09 });
    grille(M, 0.02, -0.475, -0.01, 1.04, 22);
    M.use("#5e2409", 1); M.box(0, -0.68, 0.005, 1.54, 0.2, 0.04, 0.012); M.use("#160a05").box(-0.14, -0.665, 0.02, 0.2, 0.17, 0.03, 0.008);
    M.use("#7a3210", 1).box(-0.49, -0.6, 0.03, 0.44, 0.035, 0.03, 0.008); M.use("#8b3a13", 1).box(0.42, -0.6, 0.03, 0.62, 0.05, 0.03, 0.008);
    M.use("#c8bda4"); for (const x of [0.52, 0.6]) M.box(x, -0.6, 0.05, 0.055, 0.045, 0.03, 0.008);
    M.use("#e07a22").box(0.34, -0.7, 0.03, 0.05, 0.05, 0.03, 0.008); M.at(0.62, -0.7, 0.03, Math.PI / 2).use("#cdbf9f").lathe([[0.001, 0.06, true], [0.034, 0.06, false, 1], [0.04, 0.05], [0.042, 0]], 18); M.at(0, 0, 0);
    M.use("#2b1006", 1); for (const x of [-0.62, 0.62]) M.box(x, -0.835, -0.25, 0.2, 0.06, 0.5, 0.01);
    I.push({ M, glass: g, pos: [0, 0.865, 0], rot: [-1.5 * S, 2.2 * S, 0], tv: 0, foot: [0.85, 0.62, -0.5] });

    // --- lewy górny: kremowy monitor na podstawie ---
    g = { w: 0.6, h: 0.44, x: 0, y: 0.02 }; M = tv({ w: 0.86, h: 0.68, d: 0.62, r: 0.06, glass: g, color: "#a3946f", inner: "#14301f", bevel: 0.035, lip: 0.05 });
    M.use("#a39168").box(0, -0.5, -0.3, 0.84, 0.3, 0.6, 0.025); M.use("#1a1710").box(-0.24, -0.45, 0.0, 0.2, 0.025, 0.02, 0.005); M.use("#d8cba8"); for (const x of [-0.29, -0.2]) M.box(x, -0.56, 0.01, 0.07, 0.05, 0.03, 0.008); M.use("#29251a").box(0.12, -0.52, 0.0, 0.4, 0.1, 0.012, 0.004);
    M.use("#7a6c49").box(0, -0.357, -0.3, 0.6, 0.05, 0.45, 0.01);
    I.push({ M, glass: g, pos: [-0.66, 1.66, -0.62], rot: [2 * S, 6 * S, 2.4 * S], tv: 1, from: [-0.65, 0.15, 0.5, 8, 14, -16], t: [0.5, 0.92] });

    // --- prawy górny: czerwony przenośny z uchwytem ---
    g = { w: 0.6, h: 0.42, x: 0, y: 0.05 }; M = tv({ w: 0.9, h: 0.74, d: 0.66, r: 0.07, glass: g, color: "#7d2a1c", inner: "#0d2018", bevel: 0.04, lip: 0.06 });
    grille(M, 0, -0.215, -0.01, 0.56, 16, 0.03); M.use("#54120a").box(0, -0.295, 0.005, 0.8, 0.09, 0.03, 0.008); M.use("#c9b48a"); M.box(0.3, -0.295, 0.025, 0.05, 0.04, 0.03, 0.006); M.box(0.22, -0.295, 0.025, 0.05, 0.04, 0.03, 0.006); M.use("#1a0806").box(-0.18, -0.295, 0.016, 0.36, 0.045, 0.02, 0.005);
    M.use("#c4bda9").tube([[-0.12, 0.36, -0.3], [-0.24, 0.62, -0.32], [-0.36, 0.86, -0.34]], 0.008, 6); M.tube([[0.12, 0.36, -0.3], [0.21, 0.6, -0.32], [0.3, 0.8, -0.34]], 0.008, 6); M.use("#3a0d07").box(0, 0.37, -0.3, 0.36, 0.05, 0.16, 0.02);
    I.push({ M, glass: g, pos: [0.99, 1.62, -0.66], rot: [0, -5 * S, -1.6 * S], tv: 2, from: [0.55, 0.32, 0.45, -8, -12, 13], t: [0.5, 0.93] });

    // --- lewy dolny: oliwkowy ---
    g = { w: 0.66, h: 0.56, x: 0, y: 0.06 }; M = tv({ w: 0.98, h: 0.92, d: 0.7, r: 0.07, glass: g, color: "#6d6741", inner: "#102a1c", bevel: 0.04, lip: 0.06 });
    grille(M, 0, -0.285, -0.01, 0.6, 14, 0.035); M.use("#3b3822").box(0, -0.375, 0.005, 0.86, 0.09, 0.03, 0.008); M.use("#d2c49b"); for (const x of [-0.34, -0.26, -0.18]) M.box(x, -0.375, 0.025, 0.05, 0.04, 0.03, 0.006);
    I.push({ M, glass: g, pos: [-1.27, 0.47, -0.42], rot: [-3 * S, 15 * S, 1 * S], tv: 3, from: [-0.9, -0.35, 0.9, 10, 16, -12], t: [0.55, 0.96] });

    // --- prawy dolny: szeroki, orzechowy, z głośnikiem ---
    g = { w: 0.76, h: 0.6, x: 0.24, y: 0.07 }; M = tv({ w: 1.6, h: 1, d: 0.72, r: 0.08, glass: g, window: { w: 1.3, h: 0.72, x: 0, y: 0.06 }, color: "#4a2f1c", mat: 1, inner: "#0a1a12", bevel: 0.04, lip: 0.07 });
    M.use("#8a6b46").box(-0.42, 0.07, -0.1, 0.26, 0.36, 0.03, 0.01); M.use("#1c140c"); for (let i = 0; i < 7; i++) M.box(-0.42, 0.19 - i * 0.042, -0.08, 0.19, 0.011, 0.012, 0.003);
    grille(M, 0.24, -0.335, -0.01, 0.7, 14, 0.035); M.use("#241509", 1).box(0, -0.415, 0.005, 1.4, 0.09, 0.03, 0.008); M.use("#d7c9aa"); for (const x of [0.02, 0.1, 0.18]) M.box(x, -0.415, 0.025, 0.055, 0.045, 0.03, 0.006); M.use("#d8691c"); for (const x of [-0.56, -0.48]) M.box(x, -0.415, 0.025, 0.055, 0.04, 0.03, 0.006);
    I.push({ M, glass: g, pos: [1.72, 0.53, -0.38], rot: [-4 * S, -12 * S, 1.2 * S], tv: 4, from: [0.75, -0.35, 0.8, 9, -14, 11], t: [0.55, 0.96] });

    if (!o.props) return I;
    const item = (M, pos, rot, from, t, foot) => I.push({ M, pos, rot: rot.map((a) => a * S), from, t, foot });
    const book = (w, h, d, c) => { const B = mesh(); B.use(c).box(0, h - 0.012, 0, w, 0.024, d, 0.008); B.box(0, 0.012, 0, w, 0.024, d, 0.008); B.box(-w / 2 + 0.012, h / 2, 0, 0.024, h - 0.01, d, 0.008); B.use("#cdb98e", 3).box(0.01, h / 2, 0, w - 0.05, h - 0.045, d - 0.05, 0.004); return B; };
    item(book(0.98, 0.12, 0.7, "#c07a1e"), [1.04, 1.13, -0.62], [0, -9, 0], [0.7, 0.05, 0.9, 20, -30, -24], [0.55, 0.93]);
    item(book(0.96, 0.13, 0.66, "#4b1518"), [-0.72, 0.945, -0.62], [0, 5, 0], [-0.75, -0.05, -0.1, 6, 14, 9], [0.54, 0.92]);
    item(book(0.7, 0.085, 0.52, "#6a7a1f"), [0.98, 0, 0.62], [0, 14, 0], [1.4, -0.4, 1.6, 40, -50, 30], [0.66, 0.985], [0.36, 0.27]);
    { const B = mesh(); for (const [x, h, c] of [[0, 0.66, "#a8621a"], [0.115, 0.6, "#7a4a18"], [0.225, 0.63, "#b98426"]]) { B.use(c).box(x, h / 2, 0.0, 0.1, h, 0.42, 0.01); B.use("#cdb98e", 3).box(x, h - 0.004, -0.01, 0.075, 0.02, 0.39, 0.003); } item(B, [0.9, 0, -0.36], [0, -4, -2], [0.5, -0.2, 1.4, 10, 10, 30], [0.6, 0.97], [0.18, 0.25]); }

    // --- klawiatura ---
    { const K = mesh(); K.at(0, 0.06, 0, 7 * S).use("#a39168").box(0, 0, 0, 1.36, 0.075, 0.5, 0.02); K.use("#2a251a").box(-0.02, -0.004, 0.246, 0.6, 0.02, 0.02, 0.004);
      const rows = [15, 14, 13, 12]; rows.forEach((n, r) => { for (let i = 0; i < n; i++) { const w = 1.24 / n; K.use(i === 0 || i === n - 1 ? "#8f7a52" : "#ae9f78").box(-0.62 + (i + 0.5) * w, 0.062, -0.175 + r * 0.088, w * 0.84, 0.045, 0.072, 0.012); } });
      for (const [x, w] of [[-0.54, 0.14], [-0.38, 0.12], [0, 0.6], [0.4, 0.13], [0.55, 0.13]]) K.use("#ae9f78").box(x, 0.062, 0.178, w, 0.045, 0.072, 0.012); K.at(0, 0, 0);
      item(K, [0.72, 0.075, 0.62], [0, -6, 0], [0.9, -0.5, 2.0, 34, 30, -26], [0.62, 0.985], [0.7, 0.28]); }

    // --- lampa z przegubem ---
    { const P = mesh(); P.use("#8e1712").lathe([[0.001, 0.05, true], [0.2, 0.05, false, 1], [0.225, 0.035, false, 0.8], [0.23, 0, true]], 26); P.use("#5a100c");
      for (const d of [-0.022, 0.022]) { P.tube([[d, 0.05, 0], [-0.12 + d, 0.52, 0]], 0.012, 7); P.tube([[-0.12 + d, 0.52, 0], [0.12 + d, 0.98, 0]], 0.012, 7); } P.use("#a5281a").box(-0.12, 0.52, 0, 0.1, 0.07, 0.07, 0.02); P.box(0.12, 0.98, 0, 0.09, 0.06, 0.07, 0.02);
      P.at(0.2, 1.0, 0.06, -0.75, 0, 0.6).use("#a01c14").lathe([[0.05, 0.13, true, 0.6], [0.075, 0.11, false, 0.6], [0.1, 0.04], [0.19, -0.08], [0.215, -0.15, true, 1], [0.2, -0.15, false, 1], [0.17, -0.07], [0.06, 0.03]], 26); P.use("#fff4d8", 4).lathe([[0.001, 0.0], [0.05, -0.03], [0.066, -0.08], [0.05, -0.135], [0.001, -0.15]], 28); P.at(0, 0, 0);
      item(P, [-2.05, 0, -0.3], [0, 14, 0], [-1.3, 0.2, 0.7, 20, 40, -30], [0.6, 0.97], [0.26, 0.26]); }

    // --- kubek ---
    { const K = mesh(); K.use("#2f5d62", 5).lathe([[0.001, 0.012, true], [0.1, 0.01], [0.125, 0.03, false, 0.8], [0.13, 0.26], [0.133, 0.285, false, 1], [0.12, 0.285, false, 1], [0.115, 0.25, true], [0.001, 0.25]], 24); K.tube(Array.from({ length: 9 }, (_, i) => { const a = -1.45 + (i / 8) * 2.9; return [0.12 + Math.cos(a) * 0.085, 0.15 + Math.sin(a) * 0.085, 0]; }), 0.018, 7);
      item(K, [-1.02, 0, 0.42], [0, -35, 0], [-0.6, 0.35, 1.7, 50, 20, 55], [0.63, 0.98], [0.15, 0.15]); }

    // --- roślina w doniczce ---
    { const D = mesh(); D.use("#b0603a", 5).lathe([[0.001, 0.005, true], [0.13, 0, true, 0.6], [0.185, 0.25, false, 0.4], [0.205, 0.255, true, 1], [0.21, 0.32, false, 1], [0.19, 0.32, false, 1], [0.18, 0.28, true], [0.001, 0.28]], 24, 0.02);
      for (let i = 0; i < 17; i++) { const a = i * 2.4, up = 0.25 + ((i * 37) % 17) / 26, len = 0.34 + ((i * 53) % 11) / 40, c = [Math.cos(a), Math.sin(a)], pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6, out = len * t * (1.15 - 0.3 * up), y = 0.28 + len * (up * 2.1 * t - 1.05 * t * t * (1.25 - up)); pts.push([c[0] * out, y, c[1] * out]); }
        D.use(i % 4 === 0 ? "#8a9a30" : i % 3 ? "#3f7a34" : "#2c5f2f", 6); for (let k = 0; k < 6; k++) { const w = (t) => 0.055 * Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.07)) + 0.004, p = pts[k], q = pts[k + 1], s = [-c[1], 0, c[0]], n = norm(cross(s, sub(q, p))), nn = n[1] < 0 ? n.map((x) => -x) : n; const f = (P2, t, d2) => add(add(P2, s, d2 * w(t)), nn, Math.abs(d2) * w(t) * 0.35); for (const e of [1, -1]) D.quad(p, f(p, k / 6, e), f(q, (k + 1) / 6, e), q, [nn, norm(add(nn, s, -e * 0.4)), norm(add(nn, s, -e * 0.4)), nn], 0.2, 0.2); } }
      item(D, [2.42, 0, 0.28], [0, 20, 0], [1.3, 0.1, 1.1, 24, -40, 30], [0.62, 0.98], [0.24, 0.24]); }
    // --- kilka suchych liści na blacie ---
    [[-0.45, 0.95, 20, "#d2621c"], [-1.55, 0.85, 80, "#b8361a"], [1.75, 0.98, -30, "#d98322"], [2.5, 1.02, 40, "#c4501a"], [0.12, 0.78, 150, "#a83a1c"]].forEach(([x, z, a, c], i) => { const L = mesh(); L.use(c, 6); const n = 8; for (let k = 0; k < n; k++) { const P = (t, s) => { const w = 0.055 * Math.sin(Math.PI * Math.pow(t, 0.8)); return [(t - 0.5) * 0.3, 0.012 + 0.05 * (t - 0.5) ** 2 * 4 * 0.6 + s * s * w * 0.5, s * w]; }; for (const s of [-1, 1]) { const A = P(k / n, 0), B2 = P(k / n, s), C = P((k + 1) / n, s), D2 = P((k + 1) / n, 0); let q = norm(cross(sub(B2, A), sub(D2, A))); if (q[1] < 0) q = q.map((v2) => -v2); L.quad(A, B2, C, D2, [q, q, q, q], 0, 0.5); } } item(L, [x, 0, z], [0, a, 0], [(i % 2 ? -1 : 1) * 1.6, 1.4, 1.2, 160, 200, 90], [0.6, 0.99], [0.12, 0.06]); });
    return I;
  }

  // ---------- shadery ----------
  const NOISE_FN = `
  float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vn(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(mod(i, per)), h1(mod(i + vec2(1, 0), per)), f.x), mix(h1(mod(i + vec2(0, 1), per)), h1(mod(i + 1., per)), f.x), f.y); }`;
  const FULL_V = `#version 300 es
  in vec3 p; out vec2 vUv; void main(){ vUv = p.xy * .5 + .5; gl_Position = vec4(p.xy, 0., 1.); }`;
  // Obrazy pomocnicze liczone raz: szum (xyz) i wzór tapety
  const BAKE = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform float uKind; ${NOISE_FN}
  void main(){
    if (uKind < .5) { vec3 c = vec3(0.); for (int k = 0; k < 3; k++) { float a = .5, f = 4.; for (int i = 0; i < 6; i++) { c[k] += a * vn(vUv * f + float(k * 19 + i * 7), f); a *= .5; f *= 2.; } } o = vec4(clamp((c - .5) * 1.5 + .5, 0., 1.), 1.); return; }
    // tapeta: zachodzące na siebie rzędy liści i pączków, od góry do dołu
    float light = .1, hue = .5; const float N = 9.;
    for (int r = 0; r <= 14; r++) for (int j = -2; j <= 2; j++) {
      float row = 11. - float(r), off = h1(vec2(mod(row, N), 3.)); float cx = floor(vUv.x * N) + float(j); vec2 id = vec2(mod(cx, N), mod(row, N));
      float a = h1(id + 1.3), b = h1(id + 7.7), c = h1(id + 4.1);
      vec2 q = vUv * N - vec2(cx + .5 + (a - .5) * .7 + off * .5, row + (b - .5) * .5); q.x += (c - .5) * .3 * q.y;
      float tall = 1.15 + .8 * b, wide = .42 + .24 * a; float y = q.y / tall; // stoi na dole (0), czubek w górze (1)
      float shape = c < .55 ? sqrt(max(1. - pow(abs(y * 2. - 1.), 2.2), 0.)) * (1. - .45 * y) : c < .75 ? .1 + 1.15 * pow(clamp((y - .3) / .5, 0., 1.), .8) * sqrt(max(1. - pow(max(y - .72, 0.) / .28, 2.), 0.)) : sqrt(max(1. - pow(abs(y * 2. - 1.), 3.), 0.));
      float d = abs(q.x) - wide * shape * (1. + .022 * sin(q.y * 34. + a * 20.)); if (y < 0. || y > 1.) d = 1.;
      float m = smoothstep(.012, -.012, d), rim = smoothstep(-.12, -.01, d), fuzz = vn(vUv * 256. + a * 40., 512.);
      float vein = c < .55 ? smoothstep(.025, .0, abs(q.x)) * .35 : smoothstep(.6, 1., sin(q.x * 38.)) * .14;
      float l = (.2 + .5 * smoothstep(-.1, 1., y) + .28 * rim * (.6 + .6 * fuzz)) * (.62 + .55 * c) - vein * (1. - rim);
      light = mix(light, max(l, .05), m); hue = mix(hue, a, m); light *= 1. - .35 * smoothstep(.1, .0, d) * (1. - m);
    }
    o = vec4(light, hue, 0., 1.);
  }`;
  const BODY_V = `#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in vec2 e;
  uniform mat4 uM, uVP, uLVP; out vec3 vW, vL, vN, vNL, vC; out vec4 vS; flat out float vMat; out float vE;
  void main(){ vec4 w = uM * vec4(p, 1.); vW = w.xyz; vL = p; vN = mat3(uM) * n; vNL = n; vC = c; vMat = e.x; vE = e.y; vS = uLVP * w; gl_Position = uVP * w; }`;
  const LIGHT = `
  uniform sampler2D uNoise; uniform highp sampler2DShadow uShadow; uniform vec3 uL, uEye; uniform float uGrain, uTime, uLit; uniform vec2 uRes;
  float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float shade(vec4 s, float nl){ vec3 q = s.xyz / s.w * .5 + .5; q.z -= .0012 + .003 * (1. - nl); if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 1.;
    float a = 0.; vec2 t = vec2(1.6 / 2048.); float r = h1(gl_FragCoord.xy) * 6.28; vec2 d = vec2(cos(r), sin(r));
    for (int i = 0; i < 6; i++) { a += texture(uShadow, vec3(q.xy + d * t * (.5 + float(i) * .42), q.z)); d = mat2(-.737, .676, -.676, -.737) * d; } return a / 6.; }
  // światło wpada ukośnie jak przez okno: rzut na ścianę daje jasny pas z miękkimi brzegami
  float beam(vec3 w){ vec2 q = (w - uL * ((w.z + 2.) / uL.z)).xy; float n = (texture(uNoise, q * .07).x - .5) * .5;
    float top = smoothstep(.75, -.55, q.y - (2.2 + .34 * q.x) + n), low = mix(1., smoothstep(-.35, .45, q.y - (1.05 + .22 * (q.x - 3.)) + n), smoothstep(2.4, 3.8, q.x)); return top * mix(.25, 1., low); }
  vec3 finish(vec3 c){ // z powrotem na ekran: lekki kontrast, ziarno w trybie overlay
    c = pow(max(c, 0.), vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .35);
    float g = h1(gl_FragCoord.xy + floor(uTime * 24.) * 7.13); vec3 ov = mix(2. * c * g, 1. - 2. * (1. - c) * (1. - g), step(.5, c)); return mix(c, ov, uGrain) + (g - .5) * .03 * step(.001, uGrain); }`;
  const BODY = `#version 300 es
  precision highp float; in vec3 vW, vL, vN, vNL, vC; in vec4 vS; flat in float vMat; in float vE; out vec4 o; ${LIGHT}
  uniform sampler2D uPic; uniform float uGlow, uSeed; uniform vec4 uGlass;
  void main(){
    vec3 n = normalize(vN), V = normalize(uEye - vW), a = abs(vNL); if (!gl_FrontFacing && vMat > 5.5) n = -n;
    vec2 q = a.z > a.x && a.z > a.y ? vL.xy : a.x > a.y ? vL.zy : vL.xz; q += uSeed;
    vec3 base = vC; vec3 big = texture(uNoise, q * .42).xyz, fine = texture(uNoise, q * 2.3).xyz;
    if (vMat > .5 && vMat < 1.5) { // drewno: słoje wzdłuż dłuższego boku
      vec2 w = a.x > .7 ? vec2(vL.y * .22, vL.z * 2.6) : abs(vL.y) > .62 && a.z > .5 ? vec2(vL.x * .22, vL.y * 2.6) : vec2(vL.y * .22, vL.x * 2.6);
      float g = texture(uNoise, w + uSeed + big.x * .05).y; base *= .72 + .62 * g; base = mix(base, base * vec3(.6, .45, .35), smoothstep(.62, .75, texture(uNoise, w * vec2(1., 2.4) + .4).z) * .6);
    } else base *= .78 + .44 * big.x;
    base = mix(base, base * vec3(.72, .78, .8), smoothstep(.5, .62, big.y) * .4); // plamy jak z pędzla
    base = mix(base, min(base * 1.9 + .05, 1.), smoothstep(.45, 1., vE) * smoothstep(.3, .62, fine.y + .12) * (vMat < 1.5 ? .5 : .12)); // przetarte krawędzie
    float nl = max(dot(n, uL), 0.), sh = nl > 0. ? shade(vS, nl) : 0.; float key = nl * sh * beam(vW) * mix(.62, 1.18, smoothstep(.38, .6, texture(uNoise, q * .5 + .37).z)); // plamy światła, jak przez liście

    key = mix(key, smoothstep(.02, .1, key) * .16 + smoothstep(.22, .34, key) * .26 + smoothstep(.5, .64, key) * .36 + smoothstep(.8, .9, key) * .2, .45); // światło w kilku tonach, jak malowane
    float ao = mix(.35, 1., smoothstep(0., .4, vW.y + n.y * .25));
    vec3 amb = mix(vec3(.028, .02, .016), vec3(.075, .07, .062), n.y * .5 + .5) * ao + vec3(.085, .07, .052) * max(dot(n, normalize(vec3(-.3, .25, .9))), 0.) * ao;
    vec3 col = base * (vec3(1.82, 1.4, .98) * key + amb * .95);
    float spec = pow(max(dot(n, normalize(uL + V)), 0.), vMat > 4.5 ? 18. : 34.) * sh * beam(vW); col += vec3(1., .82, .55) * spec * (vMat < .5 ? .15 : vMat < 1.5 ? .12 : .05);
    if (vMat > 1.5 && vMat < 2.5) { // wnętrze ramy odbija obraz z szyby
      vec2 u = clamp((vL.xy - uGlass.xy) / uGlass.zw + .5, 0.02, .98); vec3 pic = pow(textureLod(uPic, vec2(u.x, 1. - u.y), 7.).rgb, vec3(2.2));
      vec2 far = max(abs(vL.xy - uGlass.xy) - uGlass.zw * .5, 0.); float near = exp(-length(far) * 24.);
      col += (base * 2.4 + .02) * pic * near * 1.1 + pic * pow(vE, 2.) * .07; col *= mix(.12, 1., smoothstep(.3, 1., vE)); col += vec3(.002, .045, .023) * smoothstep(.55, 1., vE);
    } else if (uGlow > 0.) { vec2 far = max(abs(vL.xy - uGlass.xy) - uGlass.zw * .5, 0.); vec3 pic = pow(textureLod(uPic, vec2(.5), 9.).rgb, vec3(2.2)); col += base * pic * exp(-length(far) / .154) * step(-.3, vL.z) * (.31 + uGlow) * 1.6 * max(vNL.z, .15); }
    if (vMat > 3.5 && vMat < 4.5) col = vec3(2.2, 1.9, 1.35);
    if (vMat > 5.5) col += base * vec3(1.6, 1.1, .6) * max(-dot(n, uL), 0.) * .5 * beam(vW);
    o = vec4(finish(col * uLit), 1.);
  }`;
  // Pokój: ściana z tapetą i blat. uKind 0 = ściana, 1 = blat
  const ROOM = `#version 300 es
  precision highp float; in vec3 vW, vL, vN, vNL, vC; in vec4 vS; flat in float vMat; in float vE; out vec4 o; ${LIGHT}
  uniform sampler2D uPaper; uniform vec4 uFoot[16]; uniform float uKind;
  void main(){
    vec3 n = normalize(vN); float sh = shade(vS, max(dot(n, uL), 0.)), b = beam(vW); vec3 col;
    if (uKind < .5) {
      vec2 q = vW.xy; vec2 t = texture(uPaper, q / 3.1 + vec2(.13, .31)).xy; float l = t.x;
      vec3 base = mix(vec3(.012, .014, .006), vec3(.33, .3, .165), l * l * 1.25) * mix(vec3(.85, 1., .8), vec3(1.15, 1., .9), t.y);
      base *= .75 + .5 * texture(uNoise, q * .21).x; col = base * (vec3(.78, .65, .46) * b * mix(.12, 1., sh) + .008);
      col *= mix(.4, 1., smoothstep(-.1, .7, vW.y)) * step(-.01, vW.y);
      col *= 1. - .75 * smoothstep(3.6, 5.6, abs(vW.x - .3)) * .6;
    } else {
      vec2 q = vW.xz; float plank = floor(q.y / .62 + 40.); vec2 g = vec2(q.x * .09 + plank * .37, q.y * 1.1 + plank * .21); float w1 = texture(uNoise, g + texture(uNoise, q * vec2(.05, .2)).x * .06).y, w2 = texture(uNoise, g * vec2(1.6, 4.5)).x;
      vec3 base = mix(vec3(.13, .05, .018), vec3(.5, .245, .095), smoothstep(.3, .72, w1 * .65 + w2 * .4)); base *= .85 + .3 * h1(vec2(plank, 2.)); base = mix(base, base * .3, smoothstep(.6, .72, w2) * .55); base *= 1. - .6 * smoothstep(.02, .0, abs(fract(q.y / .62) - .5) * -1. + .5);
      float occ = 1.; for (int i = 0; i < 16; i++) { if (uFoot[i].w <= 0.) continue; vec2 d = max(abs(vW.xz - uFoot[i].xy) - vec2(uFoot[i].z, fract(uFoot[i].w) * 2.) , 0.); float k = floor(uFoot[i].w) / 100.; occ *= 1. - .72 * k * exp(-dot(d, d) * 90.); }
      float nl = max(dot(n, uL), 0.); vec3 V = normalize(uEye - vW); float sp = pow(max(dot(normalize(uL + V), n), 0.), 22.);
      if (n.y > .5) col = base * (vec3(1.7, 1.3, .86) * nl * sh * b + .03) * occ + vec3(1., .75, .42) * sp * sh * b * .06 * w1; else col = base * (vec3(.95, .7, .46) * b * .5 + .02) * (.5 + w1 * .6);
      col *= 1. - .65 * smoothstep(3., 5.2, abs(vW.x - .5));
    }
    o = vec4(finish((col + vec3(.0018, .0026, .0026)) * uLit), 1.);
  }`;
  // Szyba: obraz użytkownika plus wszystko, co robi kineskop
  const GLASS_V = `#version 300 es
  layout(location=0) in vec3 p; uniform mat4 uM, uVP; uniform vec3 uSize; out vec2 vUv; out vec3 vW, vN;
  void main(){ vec2 q = p.xy; vUv = q + .5; float r = (1. - 4. * q.x * q.x) * (1. - 4. * q.y * q.y); vec3 l = vec3(q * uSize.xy, uSize.z * r); vN = mat3(uM) * normalize(vec3(8. * q.x * uSize.z / uSize.x, 8. * q.y * uSize.z / uSize.y, 1.)); vec4 w = uM * vec4(l, 1.); vW = w.xyz; gl_Position = uVP * w; }`;
  const GLASS = `#version 300 es
  precision highp float; in vec2 vUv; in vec3 vW, vN; out vec4 o; uniform sampler2D uPic; uniform vec2 uRes, uCover; uniform vec3 uEye, uL;
  uniform float uTime, uMap, uLines, uCount, uGrit, uBand, uBend, uVig, uNoiseMix, uBright, uGloss, uGrain, uLit;
  float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  void main(){
    vec2 c = vUv - .5; float r2 = dot(c, c); vec2 u = c * (1. + r2 * uBend) + .5; vec2 glass = (u - .5) * uCover + .5; glass.y = 1. - glass.y;
    vec2 win = gl_FragCoord.xy / uRes; win.y = 1. - win.y; vec2 q = mix(win, glass, uMap); // na początku obraz leży równo z oknem
    vec3 col = texture(uPic, q).rgb; if (uMap > .001) col *= smoothstep(-.004, .004, min(min(q.x, q.y), min(1. - q.x, 1. - q.y)));
    float gr = h1(floor(vUv * vec2(166. * 1.13, 166.)) + floor(uTime * 5.) * 7.7), fast = h1(floor(vUv * vec2(166. * 1.2, 166.)) + floor(uTime * 30.) * 3.1);
    col = mix(col, vec3(fast) * vec3(.93, .97, 1.02), uNoiseMix * .92); col *= uBright;
    col *= 1. - r2 * uVig; float ph = vUv.y * uCount * 6.28318; // linie gasną, gdy są gęstsze niż piksele
    float band = (1. - smoothstep(0., .32, abs(fract(vUv.y + uTime * .28) - .5))) * uBand;
    col *= 1. + sin(ph) * uLines * (1. - smoothstep(1., 3.1416, fwidth(ph))) + sin(uTime * 57.) * .021 * uGrit - band;
    col += (gr - .5) * .07 * uGrit;
    vec3 n = normalize(vN), V = normalize(uEye - vW); float fres = pow(1. - max(dot(n, V), 0.), 3.), sp = pow(max(dot(reflect(-V, n), normalize(uL + vec3(0., .25, .3))), 0.), 40.);
    col += (vec3(.5, .42, .32) * fres * .35 + vec3(1., .86, .62) * sp * .1) * uGloss;
    float g = h1(gl_FragCoord.xy + floor(uTime * 24.) * 7.13); col = mix(col, mix(2. * col * g, 1. - 2. * (1. - col) * (1. - g), step(.5, col)), uGrain * .55);
    o = vec4(clamp(col, 0., 1.) * uLit, 1.);
  }`;
  const DEPTH = `#version 300 es
  precision highp float; void main(){}`;

  const program = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); return { p, u: null }; };
  const use = (P) => {
    if (!P.u) {
      if (!gl.getProgramParameter(P.p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error("tvPullback: shader się nie skompilował. " + gl.getAttachedShaders(P.p).map((s) => gl.getShaderInfoLog(s)).join("\n"));
      P.u = {}; const n = gl.getProgramParameter(P.p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(P.p, i).name; P.u[a.replace("[0]", "")] = gl.getUniformLocation(P.p, a); }
    }
    gl.useProgram(P.p); return P.u;
  };
  const texture = (unit, t, loc) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); };

  // ---------- zasoby karty ----------
  let P, items, room, quad, glassMesh, noiseTex, paperTex, shadowTex, shadowFbo, picTex;
  const L = norm([0.98, 0.82, 0.5]), lightVP = mul(ortho(4.2, 3, 0.5, 16), look(add([0.2, 0.7, -0.4], L, 8), [0.2, 0.7, -0.4]));
  function vao(data, layout) { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); const st = layout.reduce((x, y) => x + y, 0) * 4; let off = 0; layout.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, off); off += n * 4; }); return { a, n: (data.length * 4) / st }; }
  function setup() {
    P = { bake: program(FULL_V, BAKE), body: program(BODY_V, BODY), room: program(BODY_V, ROOM), glass: program(GLASS_V, GLASS), depth: program(BODY_V, DEPTH) };
    items = buildItems(); for (const it of items) { it.vao = vao(it.M.data(), [3, 3, 3, 2]); it.M = null; }
    const R = mesh(); R.use([1, 1, 1]); const n = [[0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1]], y = [0, 1, 0].concat(), yy = [y, y, y, y];
    R.quad([-9, -2, -2], [9, -2, -2], [9, 8, -2], [-9, 8, -2], n); const wall = 6;
    R.quad([-9, 0, 1.55], [9, 0, 1.55], [9, 0, -2], [-9, 0, -2], yy); R.quad([-9, -0.2, 1.55], [9, -0.2, 1.55], [9, 0, 1.55], [-9, 0, 1.55], n);
    room = vao(R.data(), [3, 3, 3, 2]); room.wall = wall;
    quad = vao(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1, 1, 0]), [3]);
    const g = [], N = 20; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) g.push((i + a) / N - 0.5, (j + b) / N - 0.5, 0);
    glassMesh = vao(new Float32Array(g), [3]);
    const bake = (kind, s) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, Math.log2(s) + 1, gl.RGBA8, s, s); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, s, s); gl.disable(gl.DEPTH_TEST); const u = use(P.bake); gl.uniform1f(u.uKind, kind); gl.bindVertexArray(quad.a); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.deleteFramebuffer(f); return t; };
    noiseTex = bake(0, 512); paperTex = bake(1, 1024);
    shadowTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
    for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    shadowFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0); gl.drawBuffers([gl.NONE]);
    picTex = pics.map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 12, 12, 255])); return t; });
    pics.forEach((p) => { p.dirty = true; p.key = ""; });
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  }
  function upload(i, src, w, h, time) {
    const pic = paint(i, src, w, h, time); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, picTex[i]);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); } catch (e) { if (!pics[i].warned) { pics[i].warned = true; console.warn("tvPullback: przeglądarka nie pozwala użyć obrazu " + (i + 1) + " (inna domena bez CORS albo plik z dysku). Podaj płótno, data URI albo funkcję rysującą."); } pens[i] = null; pics[i].src = testCard(i + 1); return; }
    gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }

  // ---------- stan ----------
  const FOV = (35 * Math.PI) / 180;
  let W = 1, H = 1, goal = reduce ? 1 : 0, prog = goal, clock = 0, mouse = [0, 0], sway = [0, 0], swayV = [0, 0], hover = -1, lift = pics.map(() => 0), flash = -9, swapped = false;
  let dive = null, inside = -1; // dive: { i, t, dir }
  const bez = (x1, y1, x2, y2) => (x) => { let t = x; for (let k = 0; k < 8; k++) { const u = 1 - t, X = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t, D = 3 * u * u * x1 + 6 * u * t * (x2 - x1) + 3 * t * t * (1 - x2); t = clamp(t - (X - x) / Math.max(D, 0.05), 0, 1); } const u = 1 - t; return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t; };
  const diveEase = bez(0.45, 0, 0.75, 0.55), flyEase = bez(0.3, 0, 0.25, 1);

  function place(it, p, still) { // gdzie jest przedmiot przy postępie p
    let [x, y, z] = it.pos, [rx, ry, rz] = it.rot, h = 0;
    if (it.from) {
      const k = 1 - flyEase(clamp((p - it.t[0]) / (it.t[1] - it.t[0]), 0, 1)), f = it.from, S = Math.PI / 180, s = it.seed;
      x += f[0] * k * 1.35; y += f[1] * k + Math.sin(k * Math.PI) * 0.16; z += f[2] * k; const fl = Math.min(1, k * 4);
      if (!still) { y += Math.sin(clock * 1.1 + s) * 0.04 * fl; rz += Math.sin(clock * 0.8 + s * 2) * 2.5 * S * fl; ry += Math.cos(clock * 0.7 + s) * 2.5 * S * fl; }
      rx += f[3] * S * k; ry += f[4] * S * k; rz += f[5] * S * k; h = Math.max(0, y - it.pos[1]) + Math.abs(f[2] * k) * 0.5 + (it.pos[1] - it.pos[1]);
    }
    it.h = h; it.m = pose(x, y, z, rx, ry, rz); it.at = [x, y, z];
    if (it.glass) { it.gm = mul(it.m, pose(it.glass.x, it.glass.y, -0.27)); it.gz = 0.075 * it.glass.h; }
    return it.m;
  }
  const tvItem = (i) => items.find((it) => it.tv === i);
  const fitOf = (g) => 1 / (2 * Math.tan(FOV / 2)) * Math.min(g.h, g.w / (W / H)) ; // odległość, z której szyba dokładnie wypełnia okno
  const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

  function camera(p) { // tor cofania: oko, cel, kąt widzenia
    const it = tvItem(0), g = it.glass, c = point(it.gm, [0, 0, it.gz]), n = norm(dir(it.gm, [0, 0, 1])), near = 0.78 * fitOf(g), full = (g.h / (2 * Math.tan(FOV / 2))) * Math.max(1, (g.w / g.h) / (W / H));
    const a = clamp(p / 0.55, 0, 1), d = mix(near, 1.31 * full, a * a * (3 - 2 * a) * 0.6 + a * 0.4), e1 = add(add(c, n, d), [-0.16 * ss(0.12, 0.55, p), -0.1 * ss(0.12, 0.55, p), 0]);
    const wide = Math.max(1, 1.42 / (W / H)), end = [0.12, 1.52, 7.05 * (W / H < 1.2 ? 1 + (wide - 1) * 0.62 : wide)], q = clamp((p - 0.53) / 0.47, 0, 1), k = q * q * q * (q * (q * 6 - 15) + 10);
    const eye = lerp3(e1, end, k), at = lerp3(c, [0.12, 1.42 + Math.max(0, 1.2 - W / H) * 1.7, 0], k), up = (19 * Math.PI) / 180 * 0.4 * ss(0.3, 0.8, p) * (1 - ss(0.84, 1, p));
    const dd = Math.hypot(...sub(at, eye)); return { eye, at: add(at, [0, Math.tan(up) * dd, 0]), fov: FOV };
  }

  function sync() { // rozmiar płótna
    const w = root.clientWidth, h = root.clientHeight; if (w < 2 || h < 2) return false;
    const k = Math.min(window.devicePixelRatio || 1, o.maxDpr), cw = Math.round(w * k), ch = Math.round(h * k); W = w; H = h;
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; pics.forEach((q) => (q.dirty = true)); } return true;
  }

  // ---------- jedna klatka ----------
  const buttons = pics.slice(1).map((q, k) => { const b = document.createElement("button"); b.type = "button"; b.className = "tvpb-hit"; b.setAttribute("aria-label", q.label); b.style.display = "none"; b.addEventListener("click", () => open(k + 1)); b.addEventListener("pointerenter", () => { hover = k + 1; wake(); }); b.addEventListener("pointerleave", () => { hover = -1; wake(); }); root.appendChild(b); return b; });
  let onDesk = false;
  function render() {
    if (!sync() || gl.isContextLost()) return;
    const p = prog, D = dive, dt01 = D ? (D.dir > 0 ? D.t : 1 - D.t) : inside >= 0 ? 1 : 0, di = D ? D.i : inside; // dt01: 0 biurko, 1 w środku małego telewizora
    items.forEach((it, i) => { it.seed = i * 1.37 + 0.4; place(it, p, reduce); });
    const amount = ss(0.72, 0.95, p) * (1 - dt01);
    if (amount > 0) { const s = (sway[0] * o.tilt * Math.PI) / 180, t = (sway[1] * o.tilt * 0.35 * Math.PI) / 180, R = mul(pose(0, 0, -0.4, t * amount, s * amount), pose(0, 0, 0.4)); for (const it of items) if (it.pos[2] < 0.35 || it.tv != null) { it.m = mul(R, it.m); if (it.gm) it.gm = mul(R, it.gm); } }

    let cam = camera(p); cam.eye = add(cam.eye, [sway[0] * 0.1 * amount, -sway[1] * 0.06 * amount, 0]);
    if (di > 0) { const it = tvItem(di), g = it.glass, c = point(it.gm, [0, 0, it.gz]), n = norm(dir(it.gm, [0, 0, 1])), e = add(c, n, 0.78 * fitOf(g)), k = diveEase(dt01), l = 1 - (1 - dt01) ** 3; cam = { eye: lerp3(cam.eye, e, k), at: lerp3(cam.at, c, l), fov: FOV + ((8 * Math.PI) / 180) * Math.sin(Math.PI * dt01), roll: Math.atan2(it.gm[1], it.gm[0]) * k }; }
    const vdir = norm(sub(cam.at, cam.eye)), r = cam.roll || 0, side = norm(cross(vdir, [0, 1, 0])), up = add([0, Math.cos(r), 0], side, -Math.sin(r));
    const VP = mul(persp(cam.fov, W / H, 0.05, 40), look(cam.eye, cam.at, up));

    // obrazy na szybach: główny w rozmiarze okna, małe w swoim, a przy wpadaniu też w rozmiarze okna
    const swapNow = p >= o.swapAt && !!pics[0].after; if (swapNow !== swapped) { swapped = swapNow; flash = clock; pics[0].dirty = true; if (reduce) flash = -9; }
    const bw = Math.min(1920, canvas.width), bh = Math.round((bw * H) / W);
    pics.forEach((q, i) => {
      if (i > 0 && p < 0.35 && di !== i) return; if (i === 0 && inside > 0 && !D) return;
      const g = tvItem(i).glass, big = i === 0 ? !swapped || p < 0.9 : di === i && dt01 > 0.45, src = i === 0 && swapped ? q.after : q.src;
      const th = i === 0 && swapped ? 640 : 300, w = big && !(i === 0 && swapped) ? bw : Math.round((th * g.w) / g.h), h = big && !(i === 0 && swapped) ? bh : th, key = w + "x" + h + swapped;
      const live = isFn(src) || src.tagName === "VIDEO" || src.tagName === "CANVAS" || (src.tagName === "IMG" && !q.done), every = big ? 0 : i ? 1 / 24 : 1 / 20;
      if (src.tagName === "IMG" && src.complete && !src.naturalWidth) { console.warn("tvPullback: obrazek " + (i + 1) + " się nie wczytał, pokazuję obraz kontrolny."); q.src = testCard(i + 1); q.after = null; q.dirty = true; return; }
      if (q.dirty || key !== q.key || (live && !reduce && clock - q.last >= every)) { if (src.tagName === "IMG" && src.complete && src.naturalWidth) q.done = true; upload(i, src, w, h, clock); q.dirty = false; q.key = key; q.last = clock; q.asp = w / h; }
    });

    const flat = p < 0.0005 && di < 0; // sam początek: czysty obraz użytkownika, bez reszty sceny
    const fullScreen = inside > 0 && !D;
    if (!flat && !fullScreen) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); let u = use(P.depth); gl.uniformMatrix4fv(u.uVP, false, lightVP); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
      for (const it of items) { gl.uniformMatrix4fv(u.uM, false, it.m); gl.bindVertexArray(it.vao.a); gl.drawArrays(gl.TRIANGLES, 0, it.vao.n); } gl.disable(gl.POLYGON_OFFSET_FILL);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0.035, 0.043, 0.043, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const grain = o.grain * clamp(canvas.height / 900, 0.45, 1) * ss(0.04, 0.4, p) * (1 - ss(0.8, 1, dt01));
    const light = (u) => { texture(4, noiseTex, u.uNoise); texture(5, shadowTex, u.uShadow); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uLVP, false, lightVP); gl.uniform3fv(u.uL, L); gl.uniform3fv(u.uEye, cam.eye); gl.uniform1f(u.uGrain, grain); gl.uniform1f(u.uTime, clock); gl.uniform1f(u.uLit, 1); gl.uniform2f(u.uRes, canvas.width, canvas.height); };
    if (!flat && !fullScreen) {
      let u = use(P.body); light(u);
      for (const it of items) { const s = it.tv != null; texture(6, s ? picTex[it.tv] : noiseTex, u.uPic); gl.uniform1f(u.uGlow, s ? 0.05 + lift[it.tv] * 0.35 : 0); gl.uniform1f(u.uSeed, it.seed); if (s) gl.uniform4f(u.uGlass, it.glass.x, it.glass.y, it.glass.w, it.glass.h); gl.uniformMatrix4fv(u.uM, false, it.m); gl.bindVertexArray(it.vao.a); gl.drawArrays(gl.TRIANGLES, 0, it.vao.n); }
      u = use(P.room); light(u); texture(6, paperTex, u.uPaper); gl.uniformMatrix4fv(u.uM, false, pose(0, 0, 0)); gl.bindVertexArray(room.a);
      const foot = new Float32Array(64); items.filter((it) => it.foot).slice(0, 16).forEach((it, i) => { const k = ss(0.8, 0, it.h); foot.set([it.at[0], it.at[2] + (it.foot[2] || 0), it.foot[0] * (0.4 + 0.6 * k) - 0.04, Math.floor(k * 99) + Math.min(0.49, (it.foot[1] * (0.4 + 0.6 * k)) / 2)], i * 4); }); gl.uniform4fv(u.uFoot, foot);
      gl.uniform1f(u.uKind, 0); gl.drawArrays(gl.TRIANGLES, 0, room.wall); gl.uniform1f(u.uKind, 1); gl.drawArrays(gl.TRIANGLES, room.wall, room.n - room.wall);
    }
    const u = use(P.glass); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uEye, cam.eye); gl.uniform3fv(u.uL, L); gl.uniform1f(u.uTime, clock); gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform1f(u.uCount, o.scanlines); gl.uniform1f(u.uLit, 1); gl.bindVertexArray(glassMesh.a);
    for (const it of items) {
      if (it.tv == null || (flat && it.tv) || (fullScreen && it.tv !== inside)) continue;
      const i = it.tv, g = it.glass, far = i === 0 ? p : di === i ? 1 - dt01 : 1, asp = pics[i].asp || 1.6, ga = g.w / g.h; // far: 0 = przy samej szybie, 1 = daleko
      texture(0, picTex[i], u.uPic); gl.uniformMatrix4fv(u.uM, false, it.gm); gl.uniform3f(u.uSize, g.w + 0.03, g.h + 0.03, it.gz);
      gl.uniform2f(u.uCover, asp > ga ? ga / asp : 1, asp > ga ? 1 : asp / ga); gl.uniform1f(u.uMap, i === 0 ? ss(0, 0.34, p) : ss(0, 0.45, far));
      gl.uniform1f(u.uLines, o.scanlineStrength * ss(0, 0.3, far) * (i ? 0.8 : 1)); gl.uniform1f(u.uGrit, ss(0.04, 0.4, far)); gl.uniform1f(u.uBand, o.band * ss(0.1, 0.5, far)); gl.uniform1f(u.uBend, o.distortion * ss(0.15, 0.7, far)); gl.uniform1f(u.uVig, o.vignette * ss(0.15, 0.7, far));
      let nz = 0; if (i === 0) nz = Math.max(0, 1 - Math.max(0, clock - flash - 0.12) / 0.1) * (clock - flash < 0.22 ? 1 : 0); if (D && D.i === i) nz = Math.max(nz, ss(0.07, 0.02, Math.abs(dt01 - 0.45)));
      gl.uniform1f(u.uNoiseMix, nz); gl.uniform1f(u.uBright, 1 + 0.29 * lift[i]); gl.uniform1f(u.uGloss, ss(0.2, 0.8, far)); gl.uniform1f(u.uGrain, Math.min(1, grain * 2));
      gl.drawArrays(gl.TRIANGLES, 0, glassMesh.n);
    }

    // przyciski leżą dokładnie na małych telewizorach
    onDesk = p > 0.93 && di < 0; buttons.forEach((b, k) => {
      if (!onDesk) { if (b.style.display !== "none") { b.style.display = "none"; if (hover === k + 1) hover = -1; } return; }
      const it = tvItem(k + 1), g = it.glass; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = point(it.gm, [sx * g.w * 0.58, sy * g.h * 0.6, 0.2]), w = VP[3] * q[0] + VP[7] * q[1] + VP[11] * q[2] + VP[15], X = ((VP[0] * q[0] + VP[4] * q[1] + VP[8] * q[2] + VP[12]) / w * 0.5 + 0.5) * W, Y = (0.5 - ((VP[1] * q[0] + VP[5] * q[1] + VP[9] * q[2] + VP[13]) / w) * 0.5) * H; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      b.style.display = "block"; b.style.width = (x1 - x0).toFixed(1) + "px"; b.style.height = (y1 - y0).toFixed(1) + "px"; b.style.transform = `translate(${x0.toFixed(1)}px,${y0.toFixed(1)}px)`;
    });
  }

  // ---------- przewijanie, mysz, pętla ----------
  function readScroll() {
    if (!o.track) return; const r = o.track.getBoundingClientRect(), vh = window.innerHeight, len = r.height - vh - o.hold * vh;
    if (r.height <= vh * 1.05) { if (!readScroll.w) { readScroll.w = true; console.warn("tvPullback: element track musi być wyższy niż okno, np. 450vh."); } return; }
    const g = clamp(-r.top / Math.max(len, vh * 0.5), 0, 1); if (inside > 0 && Math.abs(g - goal) > 0.004 && !dive) leave(); if (!reduce) goal = g; wake();
  }
  const onMouse = (e) => { const r = root.getBoundingClientRect(); mouse = [clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1), clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1)]; wake(); };
  window.addEventListener("scroll", readScroll, { passive: true });
  if (!reduce && o.tilt) window.addEventListener("pointermove", onMouse, { passive: true });

  function open(i) {
    if (i < 1 || i > 4 || dive || inside > 0 || prog < 0.9) return;
    hover = -1; if (reduce) { inside = i; pics[i].dirty = true; render(); if (o.onOpen) o.onOpen(i); return; }
    dive = { i, t: 0, dir: 1 }; wake();
  }
  function leave() { if (inside < 1 || dive) return; const i = inside; if (reduce) { inside = -1; render(); if (o.onLeave) o.onLeave(i); return; } dive = { i, t: 0, dir: -1 }; inside = -1; wake(); }

  let raf = 0, last = 0, seen = true, dead = false;
  function frame(now) {
    raf = 0; if (dead || gl.isContextLost()) return;
    const dt = clamp(last ? (now - last) / 1000 : 1 / 60, 0.001, 0.05); last = now; clock += dt;
    prog += (goal - prog) * (1 - Math.exp(-o.follow * dt)); if (Math.abs(goal - prog) < 0.0002) prog = goal;
    for (const k of [0, 1]) { const t = Math.tanh(1.4 * mouse[k]); swayV[k] += (9 * (t - sway[k]) - 2.7 * swayV[k]) * dt; sway[k] += swayV[k] * dt; }
    lift = lift.map((v, i) => v + ((i === hover ? 1 : 0) - v) * (1 - Math.exp(-12 * dt)));
    let ended = null; if (dive) { dive.t += dt / o.dive; if (dive.t >= 1) { ended = dive; if (dive.dir > 0) inside = dive.i; dive = null; } }
    render();
    if (ended) { const f = ended.dir > 0 ? o.onOpen : o.onLeave; if (f) f(ended.i); }
    if (seen) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && seen && !dead && !reduce) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(() => { readScroll(); if (reduce) render(); else wake(); }); ro.observe(root);
  const io = new IntersectionObserver((en) => { seen = en[en.length - 1].isIntersecting; if (seen) wake(); else { cancelAnimationFrame(raf); raf = 0; last = 0; } }); io.observe(root);
  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; }, onBack = () => { setup(); last = 0; if (reduce) render(); else wake(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  const onImg = () => { pics.forEach((q) => { q.dirty = true; }); if (reduce) render(); };
  const imgs = pics.flatMap((q) => [q.src, q.after]).filter((s) => s && s.tagName === "IMG" && !s.complete); imgs.forEach((s) => s.addEventListener("load", onImg));
  setup(); readScroll(); prog = goal; if (reduce) render(); else wake();

  return {
    setProgress(v, now) { goal = clamp(v, 0, 1); if (now || reduce) prog = goal; if (reduce) render(); else wake(); }, // 0 = pełny ekran, 1 = całe biurko; drugi argument true = bez dogonienia
    open, // wpadnij do telewizora 1..4
    leave, // wróć na biurko
    refresh() { pics.forEach((q) => { q.dirty = true; }); if (reduce) render(); }, // po zmianie obrazka
    destroy() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener("scroll", readScroll); window.removeEventListener("pointermove", onMouse); imgs.forEach((s) => s.removeEventListener("load", onImg));
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack); const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext();
      buttons.forEach((b) => b.remove()); canvas.remove(); root.classList.remove("tvpb-root"); dropStyle();
    },
  };

  // ---------- bez WebGL2: duży ekran i rząd małych ----------
  function plainFallback() {
    const box = document.createElement("div"); box.className = "tvpb-plain"; const big = document.createElement("div"), row = document.createElement("p"); let cur = 0; box.append(big, row); root.appendChild(box);
    const holder = (el, i, w, h) => { el.replaceChildren(paint(i, pics[i].src, w, h, 0)); };
    const show = () => { pens[cur] = null; holder(big, cur, 800, 640); }; show();
    const small = pics.slice(1).map((q, k) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", q.label); const c = document.createElement("canvas"), i = k + 1; pens[i] = c.getContext("2d"); holder(b, i, 320, 240); b.addEventListener("click", () => { pens[i] = null; cur = i; show(); if (o.onOpen) o.onOpen(i); }); row.appendChild(b); return b; });
    return { setProgress() {}, open(i) { if (small[i - 1]) small[i - 1].click(); }, leave() { cur = 0; show(); }, refresh: show, destroy() { box.remove(); root.classList.remove("tvpb-root"); dropStyle(); } };
  }
}

if (typeof module !== "undefined" && module.exports) module.exports = { tvPullback };
```

---

## Animacja 16: Napis wydarty z tapety

**Co znajduje się na animacji:** Napis na ścianie pojawia się tak, jakby ktoś wydarł go z tapety. Od środka każdej litery rozchodzi się dziura z poszarpanym, podwiniętym jasnym brzegiem, a pod spodem widać ciemne deski. W dokumentacji można też samemu zedrzeć tapetę, pocierając ją kursorem, i ułożyć ją z powrotem przyciskiem.

**Jak to jest zrobione:** Odległość od krawędzi litery zmieszana z szumem wyznacza linię rozdarcia. Tuż za nią jest pas podwiniętego papieru ze światłem i cieniem, a głębiej deska. Pocieranie maluje drugie takie pole, które rwie się tym samym brzegiem.

**Gdzie pasuje:** Napisy, Tło i kursor

**Parametry odczytane z oryginału:** Czas wydarcia 1,2 s, start przy 3,86 sekcji (9040 px), krzywa cubic-bezier(0.81, 1.43, 0.45, 0.57), cofnięcie tą samą drogą. Papier #e9e1cf, deska #6f5035, pas brzegu 0,062, szorstkość 0,059, deski co 0,5. Pędzel 7,5% wysokości, od 0,4 do 0,95 tej wartości zależnie od prędkości ręki.

**Gotowy komponent:** `tapeta-zrywana.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="sciana" style="position:relative;height:100vh;display:grid;place-items:center;background:#4b4a26">
  <h1 data-tear-text style="font:900 12vw/1 Georgia,serif;text-align:center;color:#fff">DWA<br>WIERSZE</h1>
</section>
<script src="tapeta-zrywana.js"></script>
<script>tornWallpaper(document.getElementById("sciana"));</script>
```

**Kod pliku `tapeta-zrywana.js`:**

```js
/**
 * Tapeta zrywana
 * Napis wydziera się z tapety: od środka każdej litery rozchodzi się dziura z podwiniętym, jasnym brzegiem papieru,
 * a pod spodem widać deski. Tapetę można też zedrzeć samemu, pocierając ją kursorem, i ułożyć z powrotem.
 *
 * Użycie:
 *   <section id="sciana" style="position:relative;height:100vh;display:grid;place-items:center;background:#4b4a26">
 *     <h1 data-tear-text style="font:900 12vw/1 Georgia,serif;text-align:center;color:#fff">DWA<br>WIERSZE</h1>
 *   </section>
 *   <script src="tapeta-zrywana.js"></script>
 *   <script>tornWallpaper(document.getElementById("sciana"));</script>
 *
 * Napis zostaje w HTML: położenie, krój, rozmiar i podział na wiersze bierze się z Twojego CSS, a komponent tylko chowa litery
 * i wydziera je w tym samym miejscu. Najlepiej wygląda gruby krój od ok. 60 px. Można oznaczyć kilka elementów [data-tear-text].
 * Bez napisu zostaje sama tapeta do zdzierania. Pozostała treść sekcji leży nad ścianą i działa normalnie.
 * Napis wydziera się, gdy sekcja wjedzie na ekran, i składa z powrotem, gdy z niego zjedzie (opcja `auto`).
 * Własną tapetę podajesz w opcji `wallpaper`: adres, <img>, <canvas>, ImageBitmap (kadrowane jak object-fit: cover).
 * Przy stronie otwartej z dysku (file://) zdjęcie z pliku nie zadziała, podaj wtedy płótno albo data URI.
 * Na telefonie tapetę zdziera się palcem w poziomie, ruch w pionie przewija stronę.
 * Bez WebGL2 widać zwykły napis w Twoim kolorze na tle sekcji. Przy „ogranicz ruch” napis jest wydarty od razu.
 *
 * Mechanizm: pole odległości od krawędzi liter (liczone raz) zmieszane z szumem wyznacza linię rozdarcia. Tuż za nią jest pas
 * podwiniętego papieru ze światłem i cieniem, dalej cała tapeta. Pocieranie maluje drugie takie pole, które rwie się tym samym
 * brzegiem. Płótno rysuje się tylko wtedy, gdy coś się zmienia.
 *
 * Zależności: brak. Jeden plik, jeden kontekst WebGL.
 */
function tornWallpaper(root, options) {
  const o = Object.assign(
    {
      wallpaper: null, // własna tapeta: adres, <img>, <canvas>, ImageBitmap; null rysuje wzór z liści
      colors: ["#3f4021", "#7d7a44"], // ciemny i jasny ton wbudowanego wzoru
      wood: "#6f4430", // deski pod spodem
      paper: "#e9e1cf", // papier od spodu
      light: 1, // półmrok ze smugą światła z prawej, 0 to równe, pełne światło
      auto: true, // wydzieranie przy wejściu na ekran, składanie po zejściu
      seconds: 1.2, // czas wydzierania
      curl: 0.062, // szerokość podwiniętego papieru (część wysokości pisma)
      roughness: 0.059, // poszarpanie linii rozdarcia
      weight: 0.012, // pogrubienie dziury względem litery
      rub: true, // zdzieranie kursorem
      brush: 0.075, // promień zdzierania w wysokościach sekcji
      maxWidth: 1800, // górna granica szerokości obrazu w pikselach
    },
    options || {}
  );
  if (!root) { console.warn("tapeta-zrywana: nie znaleziono elementu ściany."); return null; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  const nothing = { play() {}, close() {}, clear() {}, setProgress() {}, redraw() {}, destroy() {} };
  if (!gl) return nothing; // zostaje zwykły napis

  let st = document.getElementById("tear-style");
  if (!st) {
    st = document.createElement("style"); st.id = "tear-style"; st.dataset.uses = "0";
    st.textContent = `:where(.tear-root){position:relative;isolation:isolate;touch-action:pan-y}
:where(.tear-canvas){position:absolute;inset:0;width:100%;height:100%;z-index:-1;display:block;pointer-events:none}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;
  root.classList.add("tear-root"); canvas.className = "tear-canvas"; canvas.setAttribute("aria-hidden", "true"); root.insertBefore(canvas, root.firstChild);
  const texts = [...root.querySelectorAll("[data-tear-text]")];
  const fills = texts.map((t) => t.style.webkitTextFillColor);
  texts.forEach((t) => { t.style.webkitTextFillColor = "transparent"; });

  // ---------- shadery ----------
  const VERT = `#version 300 es
  void main(){ vec2 a = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(a * 2. - 1., 0., 1.); }`;
  const HEAD = `#version 300 es
  precision highp float; out vec4 o; uniform vec2 uRes; uniform float uEm;
  float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
      return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y) * 2. - 1.; }
    float fbm(vec2 p, int n){ float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
  `;
  // 1. Szum rozdarcia: wartość, szerokość podwinięcia, włókna papieru
  const NOISE = `${HEAD}
  float rough(vec2 p, int n, float k){ float a = 1., s = 0., t = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); t += a; p = mat2(1.6, 1.2, -1.2, 1.6) * p + 5.1; a *= k; } return s / t * 1.9; }
  void main(){ vec2 p = gl_FragCoord.xy / uEm;
    float n = rough(p * 3.1, 6, .68) * 1.12 + .15 * rough(p * 44., 2, .6) + .06 * noise(p * 100.);
    float c = mix(.07, 1., smoothstep(-.35, .55, rough(p * 3.1 + 40., 4, .55)));
    float fib = fbm(p * vec2(26., 30.), 4) + .5 * noise(p * vec2(120., 30.)) + .4 * noise(p * vec2(34., 130.));
    float fine = rough(p * 11. + 60., 5, .72);                                       // drobne zadziory dla rozdarcia z ręki
    o = vec4(n, c, fib, fine); }`;
  // 2. Tapeta: rzędy liści zachodzących na siebie, druk miękki jak na starym papierze
  const WALL = `${HEAD}
  uniform vec3 uA, uB; uniform sampler2D uImg; uniform vec2 uCover; uniform float uHas;
  void main(){ vec2 p = gl_FragCoord.xy / uRes.y; vec3 c;
    if (uHas > .5) { c = texture(uImg, (gl_FragCoord.xy / uRes - .5) * uCover + .5).rgb; }
    else {
      vec2 q = p * vec2(18., 14.); q += .05 * vec2(noise(q * 1.3), noise(q * 1.3 + 4.)); c = uA * .55; float hit = 0.;
      float r0 = floor(q.y);
      for (int k = 0; k <= 3 && hit < .5; k++) { float r = r0 - 3. + float(k);                       // od przedniego (niższego) rzędu w głąb
        for (int s = -1; s <= 1 && hit < .5; s++) {
          float cx = floor(q.x + .5 * mod(r, 2.)) + float(s); vec2 id = vec2(cx, r); vec2 h = hash2(id + 11.); float kind = hash(id + 3.);
          vec2 u = vec2(q.x + .5 * mod(r, 2.) - cx - .5 - (h.x - .5) * .5, q.y - r + (h.y - .5) * .5); float H = 2.35 + 1.0 * h.x, y = u.y / H; if (y < 0. || y > 1.) continue;
          float w = kind < .72 ? .56 * pow(sin(3.1416 * pow(y, .78)), .75) * (1. - .35 * y) : (y < .42 ? .085 : .60 * sqrt(max(0., 1. - pow((y - .68) / .31, 2.))));
          w += .018 * noise(vec2(u.y * 9., cx)); float d = w - abs(u.x); if (d < 0.) continue;
          hit = 1.; float rim = smoothstep(.30, .02, d) * smoothstep(-.01, .05, d), base = smoothstep(.0, .75, y);
          float mid = smoothstep(.030, .012, abs(u.x)) * step(kind, .72) * smoothstep(.95, .7, y);
          float v = abs(fract((u.y - abs(u.x) * .9) * 3.2) - .5), vein = smoothstep(.10, .03, v) * step(kind, .72) * smoothstep(.0, .12, d);
          float t = .20 + .20 * base + .40 * rim * (.35 + .65 * base) + .10 * mid + .05 * vein + .18 * (h.y - .5);
          t += .05 * noise(q * 13.); c = mix(uA * .62, uB * 1.12, clamp(t, 0., 1.)); c *= mix(.55, 1., smoothstep(.0, .30, y));
          c *= mix(.72, 1., smoothstep(.0, .035, d)); } } }
    float g = fbm(p * 7., 4); c *= 1. + .16 * g + .06 * noise(p * vec2(420., 380.)) + .05 * noise(p * vec2(60., 500.));     // przebarwienia i włókna
    c = mix(c, c * vec3(1.16, 1.04, .80), smoothstep(.1, .6, fbm(p * 2.3 + 9., 4)) * .5);
    o = vec4(c, 1.); }`;
  // 3. Deski
  const WOOD = `${HEAD}
  uniform vec3 uA;
  void main(){ vec2 p = gl_FragCoord.xy / uEm; float H = .56, r = floor(p.y / H), y = fract(p.y / H), id = hash(vec2(r, 3.)); vec2 q = vec2(p.x + id * 31., p.y);
    float knot = 0.; vec2 kp = vec2(fract(q.x / 5.) * 5. - 2.5 - (id - .5) * 2., (y - .5) * H - (hash(vec2(r, 9.)) - .5) * .2); knot = exp(-dot(kp * vec2(1.7, 5.), kp * vec2(1.7, 5.)));
    float w = q.y * 1. + .06 * fbm(vec2(q.x * .8, q.y * 3.), 3) + knot * .10;
    float rings = .5 + .5 * sin((w * 46. + 6. * fbm(vec2(q.x * .5, q.y * 5.), 3)) );
    float grain = noise(vec2(q.x * 2.2, w * 53.)) * .6 + noise(vec2(q.x * 5., w * 130.)) * .45 + noise(vec2(q.x * 14., w * 290.)) * .25;
    vec3 c = uA * (1. + (id - .5) * .30); c *= .78 + .20 * rings + .77 * .30 * grain; c = mix(c, c * vec3(1.12, .92, .78), smoothstep(.2, .7, fbm(q * vec2(.7, 2.), 3) + .3));
    c = mix(c, uA * .28, smoothstep(.45, 1., knot) * .7);
    float gap = min(y, 1. - y) * H; c *= mix(.16, 1., smoothstep(.006, .020, gap)); c *= 1. + .22 * smoothstep(.045, .018, (1. - y) * H) * smoothstep(.012, .022, (1. - y) * H);
    c *= 1. - .35 * smoothstep(.2, .55, noise(vec2(q.x * 9., w * 60.)) * noise(q * vec2(2., 9.)));
    o = vec4(c, 1.); }`;
  // 4. Pędzel zdzierania: dodaje do pola wzdłuż odcinka ruchu
  const RUB = `${HEAD}
  uniform vec2 uP0, uP1; uniform float uR, uF;
  void main(){ vec2 p = gl_FragCoord.xy; vec2 a = p - uP0, b = uP1 - uP0; float t = clamp(dot(a, b) / max(dot(b, b), 1e-4), 0., 1.);
    float r = uR * (1. + .55 * noise(p / uR * 1.3)); o = vec4(smoothstep(r, 0., length(a - b * t)) * uF); }`;
  // 5. Złożenie warstw
  const DRAW = `#version 300 es
  precision highp float; out vec4 o; uniform vec2 uRes; uniform float uEm, uRip, uCurl, uRough, uWeight, uLight; uniform vec3 uPaper;
  uniform sampler2D uSdf, uNoise, uWall, uWood, uRub;
  float hand(vec2 uv){ return smoothstep(.10, .34, texture(uRub, uv).r); }                      // 1 tam, gdzie tapetę zdarła ręka
  float tear(vec2 p){                                             // < 0: dziura, 0..c: podwinięty papier, dalej: tapeta
    vec2 uv = p / uRes; vec4 s = texture(uSdf, uv), q = texture(uNoise, uv); float n = q.r;
    float L = (s.r - uWeight) / 1.2, K = (s.g - s.b * uRip) / 1.2 + .30 * (1. - smoothstep(0., .10, uRip));
    float f = texture(uRub, uv).r, B = (.5 - f) * .40 + .2 * smoothstep(.06, .0, f);
    return min(max(L, K) + uRough * n * .74, B + uRough * (n * 1.5 + q.a * 1.35)); } // litery rwą się delikatniej, żeby dało się je przeczytać
  void main(){
    vec2 p = gl_FragCoord.xy, uv = p / uRes; vec4 nz = texture(uNoise, uv);
    float e = max(1., uEm * .012), T = tear(p);
    vec2 g = vec2(tear(p + vec2(e, 0.)) - tear(p - vec2(e, 0.)), tear(p + vec2(0., e)) - tear(p - vec2(0., e))); vec2 dir = g / max(length(g), 1e-5);
    float slope = max(length(g) / (2. * e) * uEm * 1.2, .25), px = slope / (uEm * 1.2);   // o ile T rośnie na piksel
    float c = uCurl * nz.g; c = mix(c, uCurl * (.42 + 5.2 * nz.g * smoothstep(-.6, .7, nz.a + nz.r * .6)), hand(uv)); vec3 LG   // przy zdzieraniu ręką pas jest nieregularny i miejscami szeroki
      = normalize(vec3(-.36, .48, .8));
    // światło na ścianie: miękka smuga z prawej, narożniki ciemniejsze
    float ar = uRes.x / uRes.y, beam = smoothstep(-.25, .75, (uv.x - .30) + (uv.y - .5) * .55) * smoothstep(1.55, .75, uv.x + (uv.y - .5) * -.35);
    float lit = mix(1., .20 + .56 * beam, uLight) * (1. - .55 * uLight * smoothstep(.30, .85, length((uv - vec2(.56, .5)) * vec2(min(ar, 1.5) * .7, 1.))));

    vec3 wood = texture(uWood, uv).rgb;                                                  // deski: cień rzuca papier od strony światła
    float h1 = uEm * .040, h2 = uEm * .095; vec2 toL = normalize(vec2(-.60, .80));
    float s1 = smoothstep(-.012, .010, tear(p + toL * h1)), s2 = smoothstep(-.03, .02, tear(p + toL * h2));
    wood *= (1. - .60 * s1) * (1. - .34 * s2); wood *= 1. - .30 * exp(T / .020);

    vec3 wall = texture(uWall, uv).rgb;                                                  // tapeta: cień i uniesienie tuż przy podwinięciu
    float over = T - c; float side = dot(dir, normalize(LG.xy));
    wall *= 1. - .42 * exp(-max(over, 0.) / .016) * (.55 - .45 * side); wall *= 1. + .20 * exp(-pow((over - .016) / .008, 2.)) * max(side, 0.);

    // podwinięty papier: normalna z wysokości, faktura włókien i gruba krawędź
    float x = clamp(T / max(c, 1e-4), 0., 1.), dh = 1.5 * .38 * sqrt(max(1. - x, 0.)) * min(1., .05 / max(c, .012));
    vec3 N = normalize(vec3(dir * dh + .10 * vec2(nz.b, -nz.b), 1.)); float lum = mix(.56, .97, clamp((dot(N, LG) - .45) / .55, 0., 1.));
    vec3 pap = uPaper * lum * (1. + .10 * nz.b); pap *= mix(1., .80, smoothstep(.72, 1., x)); pap = mix(pap, pap * vec3(1., .95, .86), smoothstep(.2, .9, nz.b + .3));
    float rim = smoothstep(.0085, .002, T); pap = mix(pap, uPaper * mix(.58, 1.06, .5 - .5 * side), rim * .85);  // przekrój papieru

    float aP = smoothstep(-px * .7, px * .7, T), aW = smoothstep(-px * .7, px * .7, over);
    vec3 litP = mix(vec3(lit), sqrt(lit) * 1.06 * vec3(1., .935, .82), .85 * uLight);                                     // jasny papier łapie więcej światła niż ściana
    vec3 col = mix(wood * lit * 1.05, mix(pap * litP, wall * lit, aW), aP);
    o = vec4(clamp(col, 0., 1.), 1.); }`;

  // Pole odległości od krawędzi liter (dodatnie na zewnątrz, ujemne w środku, w pikselach płótna).
  // Dwa przebiegi dokładnej transformaty: najpierw kolumny, potem wiersze. Szare piksele brzegu dają dokładność poniżej piksela.
  function distanceField(alpha, w, h) {
    const BIG = 1e10, n = Math.max(w, h), f = new Float64Array(n), z = new Float64Array(n + 1), v = new Int32Array(n);
    const line = (g, off, step, len) => {
      v[0] = 0; z[0] = -BIG; z[1] = BIG; for (let i = 0; i < len; i++) f[i] = g[off + i * step];
      for (let q = 1, k = 0; q < len; q++) { let s; do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = BIG; }
      for (let q = 0, k = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k], d = q - r; g[off + q * step] = f[r] + d * d; } };
    const run = (inside) => { const g = new Float64Array(w * h);
      for (let i = 0; i < g.length; i++) { const a = inside ? 1 - alpha[i] : alpha[i]; g[i] = a >= 0.999 ? 0 : a <= 0.001 ? BIG : Math.pow(Math.max(0, 0.5 - a), 2); }
      for (let x = 0; x < w; x++) line(g, x, w, h); for (let y = 0; y < h; y++) line(g, y * w, 1, w); return g; };
    const out = run(false), inn = run(true), d = new Float32Array(w * h);
    for (let i = 0; i < d.length; i++) d[i] = alpha[i] > 0.001 && alpha[i] < 0.999 ? 0.5 - alpha[i] : Math.sqrt(out[i]) - Math.sqrt(inn[i]);
    return d;
  }

  // ---------- karta graficzna ----------
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  let W = 1, H = 1, k = 1, em = 100, P = null, T = null, fbo = null, floatOK = false, img = null, RW = 1, RH = 1;
  function initGL() {
    const comp = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const prog = (f) => { const p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
    floatOK = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
    const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; };
    P = { noise: prog(NOISE), wall: prog(WALL), wood: prog(WOOD), rub: prog(RUB), draw: prog(DRAW) };
    T = { sdf: tex(), noise: tex(), wall: tex(), wood: tex(), rub: tex(), img: tex() }; fbo = gl.createFramebuffer();
  }
  const into = (t, w, h, float) => { gl.bindTexture(gl.TEXTURE_2D, t);
    if (float && floatOK) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); };
  const use = (p) => { gl.useProgram(p.p); return p.u; };

  // ---------- ściana i litery ----------
  function letters() { // rysuje napis tam, gdzie stoi w HTML, i liczy z niego pole odległości
    const box = root.getBoundingClientRect(), c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }); c.width = W; c.height = H;
    const cells = []; let size = 0, x0 = W, y0 = H, x1 = 0, y1 = 0; g.setTransform(k, 0, 0, k, 0, 0); g.textBaseline = "alphabetic"; g.fillStyle = "#fff";
    for (const el of texts) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const cs = getComputedStyle(node.parentElement), fs = parseFloat(cs.fontSize); size = Math.max(size, fs);
        g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; if ("letterSpacing" in g) g.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
        const re = /\S+/g;
        for (let m = re.exec(node.data); m; m = re.exec(node.data)) {
          range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length); const r = range.getClientRects()[0]; if (!r) continue;
          const word = cs.textTransform === "uppercase" ? m[0].toUpperCase() : cs.textTransform === "lowercase" ? m[0].toLowerCase() : m[0];
          const mt = g.measureText(word), asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent, base = r.top - box.top + (r.height - asc - desc) / 2 + asc;
          g.fillText(word, r.left - box.left, base);
          for (let i = 0; i < m[0].length; i++) { range.setStart(node, m.index + i); range.setEnd(node, m.index + i + 1); const q = range.getClientRects()[0]; if (!q) continue;
            const gm = g.measureText(word[i] || "x"), up = gm.actualBoundingBoxAscent, dn = gm.actualBoundingBoxDescent;
            cells.push({ x: (q.left + q.width / 2 - box.left) * k, y: (base - (up - dn) / 2) * k, r: Math.hypot(q.width, up + dn) * 0.5 * k, l: (q.left - box.left) * k, t: (base - asc) * k, b: (base + desc) * k, rr: (q.right - box.left) * k }); }
          x0 = Math.min(x0, (r.left - box.left) * k); x1 = Math.max(x1, (r.right - box.left) * k); y0 = Math.min(y0, (base - asc) * k); y1 = Math.max(y1, (base + desc) * k);
        }
      }
    }
    em = (size || 0.14 * (H / k)) * k; const data = new Float32Array(W * H * 4); for (let i = 0; i < data.length; i += 4) { data[i] = 9; data[i + 1] = 9; data[i + 2] = 0.5; }
    if (cells.length) {
      const pad = Math.ceil(em * 0.5); x0 = Math.max(0, Math.floor(x0 - pad)); y0 = Math.max(0, Math.floor(y0 - pad)); x1 = Math.min(W, Math.ceil(x1 + pad)); y1 = Math.min(H, Math.ceil(y1 + pad));
      const w = x1 - x0, h = y1 - y0;
      if (w > 2 && h > 2) {
        const src = g.getImageData(x0, y0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = src[i * 4 + 3] / 255;
        const d = distanceField(a, w, h);
        // każdy punkt należy do najbliższej litery, od jej środka rośnie dziura
        for (let y = 0; y < h; y++) { const Y = y + y0; const row = cells.filter((q) => Y > q.t - pad * 2 && Y < q.b + pad * 2);
          for (let x = 0; x < w; x++) { const X = x + x0; let best = null, bd = 1e9;
            for (const q of row) { const dx = X < q.l ? q.l - X : X > q.rr ? X - q.rr : 0, dy = Y < q.t ? q.t - Y : Y > q.b ? Y - q.b : Math.abs(Y - q.y) * 0.01, s = dx * dx + dy * dy; if (s < bd) { bd = s; best = q; } }
            const i = ((H - 1 - Y) * W + X) * 4; data[i] = d[y * w + x] / em; if (best) { data[i + 1] = Math.hypot(X - best.x, Y - best.y) / em; data[i + 2] = best.r / em + 0.16; } } }
      }
    }
    gl.bindTexture(gl.TEXTURE_2D, T.sdf); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.FLOAT, data);
  }
  function bake() {
    if (gl.isContextLost()) return;
    letters(); let u;
    into(T.noise, W, H, true); u = use(P.noise); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uEm, em * 1.2); gl.drawArrays(gl.TRIANGLES, 0, 3);
    into(T.wood, W, H); u = use(P.wood); gl.uniform1f(u.uEm, em * 1.2); gl.uniform3fv(u.uA, hex(o.wood)); gl.drawArrays(gl.TRIANGLES, 0, 3);
    let has = 0, cover = [1, 1];
    if (img) { const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      if (w && h) { gl.bindTexture(gl.TEXTURE_2D, T.img); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); has = 1; const q = Math.max(W / w, H / h); cover = [W / (w * q), H / (h * q)]; } catch (e) { console.warn("tapeta-zrywana: przeglądarka nie pozwala użyć tego obrazu w WebGL (inna domena albo plik z dysku)."); }
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); } }
    into(T.wall, W, H); u = use(P.wall); gl.uniform2f(u.uRes, W, H); gl.uniform3fv(u.uA, hex(o.colors[0])); gl.uniform3fv(u.uB, hex(o.colors[1])); gl.uniform1f(u.uHas, has); gl.uniform2fv(u.uCover, cover);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.img); gl.uniform1i(u.uImg, 1); gl.activeTexture(gl.TEXTURE0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    clearRub(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); wake();
  }
  function clearRub() { RW = Math.round(W * 0.75); RH = Math.round(H * 0.75); into(T.rub, RW, RH, true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }

  function draw() {
    if (gl.isContextLost()) return;
    if (strokes.length) { // dołóż pociągnięcia pędzla
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.rub, 0); gl.viewport(0, 0, RW, RH);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const u = use(P.rub);
      for (const s of strokes) { gl.uniform2f(u.uP0, s[0] * RW, s[1] * RH); gl.uniform2f(u.uP1, s[2] * RW, s[3] * RH); gl.uniform1f(u.uR, s[4] * RH); gl.uniform1f(u.uF, s[5]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.disable(gl.BLEND); strokes.length = 0;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); const u = use(P.draw);
    ["sdf", "noise", "wall", "wood", "rub"].forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[n]); gl.uniform1i(u["u" + n[0].toUpperCase() + n.slice(1)], i); }); gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uEm, em); gl.uniform1f(u.uRip, rip); gl.uniform1f(u.uCurl, o.curl); gl.uniform1f(u.uRough, o.roughness); gl.uniform1f(u.uWeight, o.weight); gl.uniform1f(u.uLight, o.light); gl.uniform3fv(u.uPaper, hex(o.paper));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---------- ruch ----------
  const ease = (x) => { // cubic-bezier(.81, 1.43, .45, .57): szybki początek, przyhamowanie, dokończenie
    if (x <= 0) return 0; if (x >= 1) return 1; let a = 0, b = 1, t = x; const f = (p, q, s) => 3 * (1 - s) * (1 - s) * s * p + 3 * (1 - s) * s * s * q + s * s * s;
    for (let i = 0; i < 20; i++) { t = (a + b) / 2; if (f(0.81, 0.45, t) < x) a = t; else b = t; } return f(1.43, 0.57, t); };
  let time = 0, goal = 0, rip = 0, raf = 0, last = 0, visible = false, dead = false, dirty = true; const strokes = [];
  function frame(now) {
    raf = 0; if (dead) return; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    if (time !== goal) { time = goal > time ? Math.min(goal, time + dt / o.seconds) : Math.max(goal, time - dt / o.seconds); if (reduce) time = goal; rip = ease(time); }
    draw(); dirty = false; if (visible && !document.hidden && (time !== goal || strokes.length)) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { dirty = true; if (!raf && !dead && visible) raf = requestAnimationFrame(frame); }
  const to = (g) => { goal = g; if (reduce) { time = g; rip = g; } wake(); };

  // ---------- pocieranie ----------
  let prev = null, speed = 0, tPrev = 0;
  const onMove = (e) => {
    if (!o.rub) return; const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const q of list.length ? list : [e]) {
      const r = root.getBoundingClientRect(), x = (q.clientX - r.left) / r.width, y = 1 - (q.clientY - r.top) / r.height, now = q.timeStamp || performance.now();
      if (x < -0.05 || x > 1.05 || y < -0.05 || y > 1.05) { prev = null; continue; }
      if (prev && now - tPrev < 250) { const dx = (x - prev[0]) * (r.width / r.height), dy = y - prev[1], len = Math.hypot(dx, dy), dt = Math.max(0.004, (now - tPrev) / 1000);
        speed += (Math.min(1, len / dt / 4) - speed) * (1 - Math.exp(-dt / 0.12)); if (len < 0.0015) continue;
        strokes.push([prev[0], prev[1], x, y, o.brush * (0.4 + 0.55 * speed) * 1.12, 0.75 + 0.25 * speed]); } else speed = 0;
      prev = [x, y]; tPrev = now; }
    if (strokes.length) wake(); };
  const onLeave = () => { prev = null; };

  // ---------- rozmiar i zdarzenia ----------
  function layout() { const r = root.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; k = Math.min(devicePixelRatio || 1, 2, o.maxWidth / r.width); const w = Math.round(r.width * k), h = Math.round(r.height * k);
    if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; } bake(); }
  let timer = 0; const later = () => { if (W < 2) layout(); else { clearTimeout(timer); timer = setTimeout(layout, 120); } };
  const onVis = () => { last = 0; wake(); }, onLost = (e) => e.preventDefault(), onBack = () => { initGL(); bake(); };
  root.addEventListener("pointermove", onMove, { passive: true }); root.addEventListener("pointerleave", onLeave); document.addEventListener("visibilitychange", onVis);
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  initGL();
  if (typeof o.wallpaper === "string") { img = new Image(); if (!/^(data|blob):/.test(o.wallpaper)) img.crossOrigin = "anonymous"; img.onload = () => { if (!dead) bake(); }; img.onerror = () => console.warn("tapeta-zrywana: nie udało się wczytać tapety."); img.src = o.wallpaper; }
  else if (o.wallpaper) { img = o.wallpaper; if (img instanceof HTMLImageElement && !img.complete) img.addEventListener("load", () => { if (!dead) bake(); }, { once: true }); }
  const ro = new ResizeObserver(later); ro.observe(root);
  const io = new IntersectionObserver((en) => { const e = en[en.length - 1]; visible = e.isIntersecting; last = 0; if (o.auto) { if (e.intersectionRatio > 0.45) goal = 1; else if (!visible) goal = 0; } if (visible) wake(); }, { threshold: [0, 0.45, 0.6] }); io.observe(root);
  layout(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) bake(); });

  return {
    play() { time = 0; rip = 0; to(1); }, // wydrzyj od nowa
    close: () => to(0), // złóż litery z powrotem
    clear() { strokes.length = 0; clearRub(); wake(); }, // ułóż tapetę po pocieraniu, litery zostają
    setProgress(p) { goal = time = Math.max(0, Math.min(1, p)); rip = ease(time); wake(); }, // gdy sterujesz przewijaniem, ustaw auto: false
    redraw: layout, // po zmianie treści albo kroju napisu
    destroy() {
      dead = true; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect(); root.removeEventListener("pointermove", onMove); root.removeEventListener("pointerleave", onLeave); document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); root.classList.remove("tear-root"); texts.forEach((t, i) => { t.style.webkitTextFillColor = fills[i]; });
      st.dataset.uses = +st.dataset.uses - 1; if (+st.dataset.uses <= 0) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { tornWallpaper };
```

---

## Animacja 17: Etykieta przechylona jak monitor

**Co znajduje się na animacji:** Najechanie na mały telewizor rozjaśnia jego ekran i kładzie barwną łunę na obudowie. Przy kursorze wyskakuje szara etykieta z napisem, dokąd prowadzi, i z rozpędem przechyla się dokładnie tak jak ten telewizor. Etykieta jedzie za kursorem, a cała sterta lekko pochyla się za myszą.

**Jak to jest zrobione:** Pole najechania ma kształt ekranu widzianego w perspektywie, a jego kąt jest co klatkę wpisywany do stylu etykiety. Animacja CSS obraca ją od zera do tego kąta krzywą, która wychodzi poza cel i wraca.

**Gdzie pasuje:** Karty i listy, Tło i kursor

**Parametry odczytane z oryginału:** Pojawienie 150 ms ease-out, skala od 0,92 do 1. Przechylenie 0,4 s, krzywa cubic-bezier(0.48, 0.3, 0.46, 2.06). Etykieta 32 px, tło rgba(181, 181, 181, 0.6), rozmycie 2 px, obwódka 4 px, rogi 20 px, 6 px nad kursorem. Rozjaśnienie ekranu o 29%, łuna 0,31, dochodzenie 12 na sekundę. Przechył sterty do 7 stopni.

**Gotowy komponent:** `etykieta-monitora.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="sterta" style="position:relative;height:420px;background:#241a14">
  <div data-tv style="position:absolute;left:12%;top:80px;padding:22px;background:#7a4a26;border-radius:18px;transform:rotate(6deg)"><a data-tv-screen data-tv-label="Do sadu" href="#sad" style="display:block;width:200px;height:150px;border-radius:14px;background:#c2410c"></a></div>
  <div data-tv style="position:absolute;left:55%;top:110px;padding:22px;background:#3a2c24;border-radius:18px;transform:rotate(-5deg)"><a data-tv-screen data-tv-label="Nad staw" href="#staw" style="display:block;width:220px;height:140px;border-radius:14px;background:#0f7a55"></a></div>
</div>
<script src="etykieta-monitora.js"></script>
<script>monitorTips(document.getElementById("sterta"));</script>
```

**Kod pliku `etykieta-monitora.js`:**

```js
/**
 * Etykieta monitora
 * Najechanie na mały ekran rozjaśnia go, kładzie łunę na obudowie i pokazuje przy kursorze etykietę, która z rozpędem przechyla się tak jak ten ekran.
 *
 * Użycie:
 *   <div id="sterta" style="position:relative;height:420px;background:#241a14">
 *     <div data-tv style="position:absolute;left:12%;top:80px;padding:22px;background:#7a4a26;border-radius:18px;transform:rotate(6deg)"><a data-tv-screen data-tv-label="Do sadu" href="#sad" style="display:block;width:200px;height:150px;border-radius:14px;background:#c2410c"></a></div>
 *     <div data-tv style="position:absolute;left:55%;top:110px;padding:22px;background:#3a2c24;border-radius:18px;transform:rotate(-5deg)"><a data-tv-screen data-tv-label="Nad staw" href="#staw" style="display:block;width:220px;height:140px;border-radius:14px;background:#0f7a55"></a></div>
 *   </div>
 *   <script src="etykieta-monitora.js"></script>
 *   <script>monitorTips(document.getElementById("sterta"));</script>
 *
 * data-tv to obudowa, w niej jeden element data-tv-screen (odnośnik albo przycisk) z napisem etykiety w data-tv-label.
 * Obudowę możesz obrócić dowolnym transform, także 3D: komponent co klatkę mierzy, pod jakim kątem ekran widać, i taki kąt dostaje etykieta.
 * Etykieta stoi po lewej od kursora dla ekranów z lewej połowy i po prawej dla prawych; data-tv-side="left" albo "right" to zmienia.
 * Kolor łuny to średni kolor obrazka albo płótna w ekranie, tła ekranu lub atrybut data-tv-glow="#rrggbb" (obrazki z obcej domeny wymagają atrybutu).
 * Cała sterta pochyla się za myszą. Domyślnie obraca się sam element główny, a gdy ma dziecko z data-tv-stack, to tylko ono (tło zostaje).
 * Dla głębi daj częściom translateZ() w transform. Ujemne wartości (w głąb) wymagają osobnego data-tv-stack, inaczej kursor nie trafi w ekran,
 * a części wychodzące poza okno trzymaj właśnie z ujemnym translateZ(), bo wysunięte do przodu przeglądarka potrafi przyciąć. Etykieta wychodzi poza element, więc nie dawaj mu overflow:hidden, jeśli ekrany stoją przy brzegu.
 * Na dotyku etykiety nie ma, odnośniki działają zwyczajnie; z klawiatury etykieta staje na środku ekranu. Kolory i krój etykiety: CSS dla .mtip-label.
 * Przy „ogranicz ruch” nic się nie pochyla, a etykieta pojawia się od razu pod kątem. Zależności: brak.
 */
function monitorTips(el, options) {
  const o = Object.assign(
    {
      brighten: 1.29, // jasność ekranu pod kursorem
      glow: 0.31, // siła łuny na obudowie, od 0 do 1
      glowReach: 0.15, // zasięg łuny w wysokościach ekranu
      follow: 12, // jak szybko jasność i łuna dochodzą do celu (na sekundę)
      sway: 7, // największe pochylenie sterty w stopniach
      swayPitch: 0.35, // jaka część pochylenia idzie w górę i w dół
      stiffness: 9, damping: 2.7, // sprężyna pochylenia: mniejsze tłumienie to dłuższe bujanie
      perspective: 1600, // odległość patrzenia w px
      gap: 6, // odstęp etykiety nad kursorem w px
      arrow: "↑", // znak za napisem, "" wyłącza
      onHover: null, // funkcja(element ekranu albo null)
    },
    options || {}
  );
  const screens = Array.from(el.querySelectorAll("[data-tv-screen]")).map((node) => ({ node, body: node.closest("[data-tv]") }));
  if (!screens.length || screens.some((s) => !s.body)) { console.warn("monitorTips: potrzebny co najmniej jeden element data-tv z elementem data-tv-screen w środku."); return { hover() {}, destroy() {} }; }

  // ---------- style: przegrywają ze stylami strony ----------
  const STYLE = "mtip-style";
  let st = document.getElementById(STYLE);
  if (!st) {
    st = document.createElement("style"); st.id = STYLE; st.dataset.uses = 0;
    st.textContent = `:where(.mtip-layer){position:fixed;left:0;top:0;width:0;height:0;z-index:70;pointer-events:none}
:where(.mtip-label){position:absolute;left:0;top:0;display:flex;align-items:center;gap:6px;box-sizing:border-box;height:32px;padding:0 12px;border:4px solid transparent;border-radius:20px;background:linear-gradient(rgba(181,181,181,.6),rgba(181,181,181,.6)) padding-box,rgba(0,0,0,.2) border-box;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);color:rgba(255,255,255,.8);font:600 14px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;text-shadow:0 .7px .7px rgba(0,0,0,.15);white-space:nowrap;opacity:0;scale:.92;transform-origin:0 0;transition:opacity .15s ease-out,scale .15s ease-out}
:where(.mtip-label[data-on]){opacity:1;scale:1;animation:mtip-tilt .4s cubic-bezier(.48,.3,.46,2.06)}
:where(.mtip-glow){position:absolute;pointer-events:none;mix-blend-mode:screen;opacity:0}
:where([data-tv-screen]){-webkit-tap-highlight-color:transparent}
@keyframes mtip-tilt{0%{rotate:0deg}}
@media (prefers-reduced-motion:reduce){:where(.mtip-label){scale:1;transition:opacity .15s ease-out}:where(.mtip-label[data-on]){animation:none}}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  st.dataset.uses = +st.dataset.uses + 1;

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduce && reduce.matches;
  const stack = el.querySelector("[data-tv-stack]") || el, saved = [stack, ...screens.map((s) => s.node), ...screens.map((s) => s.body)].map((n) => [n, n.getAttribute("style")]);
  const own = getComputedStyle(stack).transform, base = own === "none" ? "" : own;
  stack.style.transformStyle = "preserve-3d";
  if (stack !== el) { stack.style.pointerEvents = "none"; screens.forEach((s) => { s.node.style.pointerEvents = "auto"; }); } // części cofnięte w głąb leżą za płaszczyzną sterty i kursor by do nich nie trafił

  // ---------- etykieta, łuna i dwa punkty pomiarowe w każdym ekranie ----------
  const layer = document.createElement("div"); layer.className = "mtip-layer"; layer.setAttribute("aria-hidden", "true"); document.body.appendChild(layer);
  screens.forEach((s) => {
    s.k = 0; s.label = document.createElement("div"); s.label.className = "mtip-label"; s.label.append(document.createTextNode(s.node.dataset.tvLabel || s.node.textContent.trim()));
    if (o.arrow) { const a = document.createElement("span"); a.textContent = o.arrow; s.label.appendChild(a); }
    if (s.node.dataset.tvLabel && !s.node.textContent.trim() && !s.node.hasAttribute("aria-label")) { s.node.setAttribute("aria-label", s.node.dataset.tvLabel); s.named = true; }
    layer.appendChild(s.label);
    if (getComputedStyle(s.body).position === "static") s.body.style.position = "relative";
    if (getComputedStyle(s.node).position === "static") s.node.style.position = "relative";
    s.marks = [0, 100].map((x) => { const m = document.createElement("i"); m.style.cssText = `position:absolute;left:${x}%;top:50%;width:0;height:0;pointer-events:none`; m.setAttribute("aria-hidden", "true"); s.node.appendChild(m); return m; });
    s.glow = document.createElement("i"); s.glow.className = "mtip-glow"; s.glow.setAttribute("aria-hidden", "true"); s.body.appendChild(s.glow);
  });
  const probe = document.createElement("canvas"); probe.width = probe.height = 6;
  function meanColor(s) {
    if (s.node.dataset.tvGlow) return s.node.dataset.tvGlow;
    const src = s.node.querySelector("canvas,img,video");
    if (src) try { const x = probe.getContext("2d", { willReadFrequently: true }); x.clearRect(0, 0, 6, 6); x.drawImage(src, 0, 0, 6, 6); const d = x.getImageData(0, 0, 6, 6).data, c = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { c[0] += d[i]; c[1] += d[i + 1]; c[2] += d[i + 2]; n++; } if (n) return `rgb(${c.map((v) => Math.round(v / n)).join(",")})`; } catch (_) {}
    const bg = getComputedStyle(s.node).backgroundColor; return bg && bg !== "rgba(0, 0, 0, 0)" ? bg : "rgb(150,190,255)";
  }
  function placeGlow(s) { // świetlista ramka dokładnie wokół ekranu, środek zostaje pusty
    let x = 0, y = 0, n = s.node; while (n && n !== s.body) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    const h = s.node.offsetHeight, r = h * o.glowReach, c = meanColor(s);
    Object.assign(s.glow.style, { left: x + "px", top: y + "px", width: s.node.offsetWidth + "px", height: h + "px", borderRadius: getComputedStyle(s.node).borderRadius, boxShadow: `0 0 ${r * 0.5}px ${r * 0.16}px ${c},0 0 ${r * 1.7}px ${r * 0.75}px ${c}` });
  }

  // ---------- ruch ----------
  let hot = null, mouse = [0, 0], byKey = false, aim = [0, 0], pos = [0, 0], vel = [0, 0], raf = 0, last = 0, visible = true;
  const angle = (s) => { const [a, b] = s.marks.map((m) => m.getBoundingClientRect()); return (Math.atan2(b.top - a.top, b.left - a.left) * 180) / Math.PI; };
  function placeLabel(s) {
    s.label.style.rotate = angle(s).toFixed(2) + "deg";
    if (byKey) { const [a, b] = s.marks.map((m) => m.getBoundingClientRect()); s.label.style.translate = `${(a.left + b.left) / 2}px ${(a.top + b.top) / 2}px`; s.label.style.transformOrigin = "0 0"; s.label.style.transform = "translate(-50%,-50%)"; return; }
    s.label.style.translate = `${mouse[0]}px ${mouse[1]}px`;
    s.label.style.transform = s.right ? `translate(14px,calc(-100% - ${o.gap}px))` : `translate(calc(4px - 100%),calc(-100% - ${o.gap}px))`;
  }
  function frame(now) {
    raf = 0; const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now; let busy = false;
    const calm = still();
    if (o.sway && !calm) {
      for (let left = dt; left > 0; left -= 1 / 240) { const q = Math.min(left, 1 / 240); for (let i = 0; i < 2; i++) { vel[i] += (o.stiffness * (aim[i] - pos[i]) - o.damping * vel[i]) * q; pos[i] += vel[i] * q; } }
      if ([0, 1].some((i) => Math.abs(aim[i] - pos[i]) > 0.01 || Math.abs(vel[i]) > 0.02)) busy = true;
      stack.style.transform = `perspective(${o.perspective}px) rotateY(${pos[0].toFixed(3)}deg) rotateX(${pos[1].toFixed(3)}deg) ${base}`;
    }
    screens.forEach((s) => {
      const to = s === hot ? 1 : 0; if (s.k === to) return;
      s.k += (to - s.k) * (1 - Math.exp(-o.follow * dt)); if (Math.abs(to - s.k) < 0.004) s.k = to; else busy = true;
      s.node.style.filter = s.k ? `brightness(${(1 + (o.brighten - 1) * s.k).toFixed(3)})` : ""; s.glow.style.opacity = (Math.min(1, o.glow * 2.2) * s.k).toFixed(3);
    });
    if (hot) placeLabel(hot);
    if (busy && visible) raf = requestAnimationFrame(frame); else last = 0;
  }
  const wake = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
  function enter(s, keyboard) {
    if (hot === s) return; if (hot) hot.label.removeAttribute("data-on");
    hot = s; byKey = !!keyboard;
    if (s) { const a = s.node.getBoundingClientRect(), b = el.getBoundingClientRect(); s.right = s.node.dataset.tvSide ? s.node.dataset.tvSide === "right" : a.left + a.width / 2 > b.left + b.width / 2; placeGlow(s); placeLabel(s); s.label.setAttribute("data-on", ""); }
    if (o.onHover) o.onHover(s ? s.node : null); wake();
  }

  // ---------- zdarzenia ----------
  const owner = (t) => screens.find((s) => t instanceof Node && s.node.contains(t)) || null;
  const onMove = (e) => {
    if (e.pointerType === "touch") return; mouse = [e.clientX, e.clientY];
    const b = el.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * 2 - 1, y = ((e.clientY - b.top) / b.height) * 2 - 1;
    aim = [Math.tanh(1.4 * x) * o.sway, -Math.tanh(1.4 * y) * o.sway * o.swayPitch];
    enter(owner(e.target)); if (hot) placeLabel(hot); wake();
  };
  const onLeave = () => { aim = [0, 0]; if (!byKey) enter(null); wake(); };
  const onFocus = (e) => { const s = owner(e.target); if (s && e.target.matches(":focus-visible")) enter(s, true); };
  const onBlur = () => { if (byKey) enter(null); };
  const links = [[el, "pointermove", onMove], [el, "pointerleave", onLeave], [el, "focusin", onFocus], [el, "focusout", onBlur]];
  links.forEach(([n, t, f]) => n.addEventListener(t, f)); const onScroll = () => { if (hot) wake(); }; window.addEventListener("scroll", onScroll, { passive: true });
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);

  return {
    /** pokaż etykietę z kodu: hover(numer ekranu, [x, y] w oknie), hover(null) chowa */
    hover(i, at) { if (at) { mouse = at; const b = el.getBoundingClientRect(); aim = [Math.tanh(1.4 * (((at[0] - b.left) / b.width) * 2 - 1)) * o.sway, -Math.tanh(1.4 * (((at[1] - b.top) / b.height) * 2 - 1)) * o.sway * o.swayPitch]; } enter(i === null || i === undefined ? null : screens[i]); if (hot) placeLabel(hot); wake(); },
    destroy() {
      cancelAnimationFrame(raf); io.disconnect(); links.forEach(([n, t, f]) => n.removeEventListener(t, f)); window.removeEventListener("scroll", onScroll);
      layer.remove(); screens.forEach((s) => { s.marks.forEach((m) => m.remove()); s.glow.remove(); if (s.named) s.node.removeAttribute("aria-label"); });
      saved.forEach(([n, css]) => (css === null ? n.removeAttribute("style") : n.setAttribute("style", css)));
      st.dataset.uses = +st.dataset.uses - 1; if (st.dataset.uses < 1) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { monitorTips };
```

---

## Animacja 18: Kineskop, na którym można pisać

**Co znajduje się na animacji:** Na głównym telewizorze miga kursor i można pisać, a na modelu klawiatury wciskają się te same klawisze. Niektóre słowa wpisane z Enterem uruchamiają efekty: tęczowe pasy na wszystkich ekranach, drżenie obrazu, śnieg albo wyłączenie, przy którym obraz zwija się w białą kreskę i gaśnie.

**Jak to jest zrobione:** Tekst jest rysowany na zwykłym płótnie i nakładany na wypukły ekran. Shader dodaje ziarno, linie, wędrujący jasny pas, wygięcie i ciemne rogi. Każda komenda to krótka krzywa w czasie, która chwilowo zmienia jedną z tych wartości.

**Gdzie pasuje:** Hero, Ilustracje i ikony

**Parametry odczytane z oryginału:** 92 linie o sile 0,3, ziarno 166 komórek 5 razy na sekundę, pas szeroki na 0,32 z prędkością 0,28, wygięcie 0,088, winieta 1,09. Drżenie 1,2 s, tęcza 2 s, śnieg 0,8 s, wyłączenie 2 s (0,25 s do kreski, 0,2 s do punktu, przerwa, powrót od 1,05 s). Kursor co 0,5 s. Litery #ffedd2 z poświatą, klawisz wciśnięty 130 ms.

**Gotowy komponent:** `kineskop-z-komendami.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="ekran" style="height:100vh"></div>
<script src="kineskop-z-komendami.js"></script>
<script>crtTerminal(document.getElementById("ekran"), { heading: ["Napisz coś", "i wciśnij Enter."] });</script>
```

**Kod pliku `kineskop-z-komendami.js`:**

```js
/**
 * Kineskop z komendami
 * Stary telewizor, na którym naprawdę można pisać: klawisze na modelu klawiatury się wciskają, a niektóre słowa uruchamiają efekty ekranu.
 *
 * Użycie:
 *   <div id="ekran" style="height:100vh"></div>
 *   <script src="kineskop-z-komendami.js"></script>
 *   <script>crtTerminal(document.getElementById("ekran"), { heading: ["Napisz coś", "i wciśnij Enter."] });</script>
 *
 * Element musi mieć wysokość. Kliknięcie sceny (albo Tab) ustawia kursor w ukrytym polu tekstowym i dopiero wtedy klawiatura
 * pisze na ekranie, więc strona nie traci swoich skrótów ani przewijania. Na telefonie wysuwa się zwykła klawiatura.
 *
 * Wbudowane komendy (bez rozróżniania wielkości liter i polskich znaków): tęcza, drgaj, śnieg, zgaś, hop, cześć, pomoc, czyść.
 * Własne dodajesz opcją commands: { "kawa": { effect: "rainbow", reply: "Już się parzy." }, "tęcza": null } (null usuwa wbudowaną).
 *   effect: "rainbow" pasy tęczy 2 s, "wobble" drżenie 1,2 s, "static" śnieg 0,8 s, "off" wyłączenie w kreskę i powrót 2 s,
 *           "hop" podskok znaku, "type" odpowiedź pisana klawisz po klawiszu, "clear" czyszczenie, "help" lista komend.
 *   reply:  odpowiedź pod spodem (tekst) albo funkcja (wpisany_tekst) => tekst.
 * Każdy zatwierdzony wiersz trafia do onEnter(tekst). Tęcza i śnieg przechodzą też po małych telewizorach.
 *
 * Obraz znaku w tle ekranu (opcja mark) to funkcja (ctx, szer, wys, nr_klatki), rysowana 4 razy na sekundę.
 * Ekrany boczne (opcja side, najwyżej 4): płótno, obrazek, wideo albo funkcja (ctx, szer, wys, czas). Obrazek z innej domeny wymaga
 * CORS, a ze strony otwartej z dysku (file://) przeglądarka go nie wpuści. Bez wpisu ekran boczny pokazuje obraz kontrolny.
 *
 * Telewizor, klawiatura i biurko są narysowane kodem (WebGL2), jeden kontekst na scenę. Bez WebGL2 zostaje działający
 * terminal na zwykłym płótnie w prostej ramce, bez efektów. Przy „ogranicz ruch” można pisać i dostawać odpowiedzi, a efekty są wyłączone.
 * Na wąskim ekranie kamera cofa się tak, żeby główny telewizor zmieścił się w całości.
 *
 * Zależności: brak. Jeden plik.
 */
function crtTerminal(root, options) {
  const o = Object.assign(
    {
      heading: ["Napisz coś", "i wciśnij Enter."], // wiersze nagłówka na ekranie
      headingFont: "Georgia, serif", // krój nagłówka
      font: "ui-monospace, Menlo, Consolas, monospace", // krój o stałej szerokości
      color: "#ffedd2", // litery i ich poświata
      screen: "#1b2a33", // tło ekranu
      commands: {}, // własne komendy, opis wyżej
      mark: null, // znak w tle ekranu
      side: [], // treść bocznych telewizorów
      label: "Terminal: napisz komendę i wciśnij Enter", // opis pola dla czytników ekranu
      maxLength: 60, // najdłuższy wiersz
      scanlines: 92, // linie na wysokość ekranu
      scanlineStrength: 0.3,
      noiseCells: 166, // drobność ziarna ekranu, zmienia się 5 razy na sekundę
      noiseStrength: 0.035,
      band: 0.25, // siła wędrującego pasa
      distortion: 0.088, // beczkowate wygięcie
      vignette: 1.09, // przyciemnienie rogów
      flicker: 0.021,
      grain: 0.1, // ziarno całego kadru (na ekranach dwa razy mocniejsze)
      tilt: 7, // o ile stopni sterta pochyla się za myszą (0 = wcale)
      props: true, // boczne telewizory, lampa, książki, kubek, doniczka
      main: "#683a1c", // kolor obudowy
      zoom: 1, // przybliżenie kadru
      maxDpr: 1.75, // górna granica gęstości obrazu
      onEnter: null, // (tekst) po wciśnięciu Enter
    },
    options || {}
  );
  if (!root) { console.warn("crtTerminal: nie ma elementu, w którym mam ustawić telewizor."); return null; }
  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const plain = (s) => s.toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim(); // bez polskich znaków

  // ---------- style, które zawsze przegrywają ze stylami strony ----------
  let style = document.getElementById("crtt-style");
  if (!style) {
    style = document.createElement("style"); style.id = "crtt-style";
    style.textContent = `:where(.crtt-root){position:relative;overflow:hidden;background-color:#0b0a08;cursor:text}
:where(.crtt-canvas){position:absolute;inset:0;width:100%;height:100%;display:block}
:where(.crtt-input){position:absolute;left:30%;top:45%;width:40%;height:2em;margin:0;padding:0;border:0;opacity:0;font-size:16px;pointer-events:none}
:where(.crtt-log){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
:where(.crtt-plain){position:absolute;inset:0;margin:auto;width:min(86%,92vmin);aspect-ratio:1.2;padding:3vmin;box-sizing:border-box;border-radius:3vmin;background:#8a3c17}
:where(.crtt-plain canvas){display:block;width:100%;height:100%;border-radius:4%}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = Number(style.dataset.uses || 0) + 1; root.classList.add("crtt-root");
  const dropStyle = () => { const n = Number(style.dataset.uses) - 1; style.dataset.uses = n; if (n < 1) style.remove(); };

  // ---------- terminal: tekst, komendy, ukryte pole ----------
  const builtIn = {
    "tęcza": { effect: "rainbow", reply: "wszystkie kolory naraz." }, "drgaj": { effect: "wobble", reply: "*łup*" }, "śnieg": { effect: "static", reply: "kszszsz…" }, "zgaś": { effect: "off", reply: "dobranoc." },
    "hop": { effect: "hop", reply: "hop!" }, "cześć": { effect: "type", reply: "cześć, miło cię widzieć" }, "pomoc": { effect: "help" }, "czyść": { effect: "clear" },
  };
  const commands = new Map(); for (const [k, v] of Object.entries(Object.assign({}, builtIn, o.commands))) if (v) commands.set(plain(k), Object.assign({ name: k }, v));
  const lines = []; let current = "", clock = 0, lastKey = -9, hopAt = -9, screenDirty = true;
  const fx = {}; // działające efekty: nazwa → chwila startu
  const LEN = { rainbow: 2, wobble: 1.2, static: 0.8, off: 2 };
  const input = document.createElement("input"); input.className = "crtt-input"; input.type = "text"; input.maxLength = o.maxLength; input.setAttribute("aria-label", o.label);
  for (const [k, v] of [["autocomplete", "off"], ["autocapitalize", "off"], ["autocorrect", "off"], ["spellcheck", "false"], ["enterkeyhint", "enter"]]) input.setAttribute(k, v);
  const log = document.createElement("div"); log.className = "crtt-log"; log.setAttribute("role", "log"); log.setAttribute("aria-live", "polite");
  const say = (text) => { lines.push({ t: text, out: true }); const p = document.createElement("p"); p.textContent = text; log.appendChild(p); while (log.childNodes.length > 12) log.firstChild.remove(); };
  const changed = () => { screenDirty = true; lastKey = clock; wake(); };

  function enter() {
    const text = current; lines.push({ t: text }); current = ""; input.value = ""; const c = commands.get(plain(text));
    if (c) {
      const reply = typeof c.reply === "function" ? c.reply(text) : c.reply;
      if (c.effect === "clear") lines.length = 0;
      else if (c.effect === "help") say([...commands.values()].map((x) => x.name).join(", "));
      else if (c.effect === "type" && reply && !reduce) typeOut(reply, 140);
      else if (reply) say(reply);
      if (LEN[c.effect] && !reduce) fx[c.effect] = clock;
      if (c.effect === "hop" && !reduce) hopAt = clock;
    }
    while (lines.length > 60) lines.shift();
    if (o.onEnter) o.onEnter(text); changed();
  }

  // klawisze modelu klawiatury: 5 rzędów po układzie QWERTY
  const KEYS = [], byCode = {};
  [["Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace", { Backspace: 1.7 }], ["Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash", { Tab: 1.4, Backslash: 1.3 }], ["CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter", { CapsLock: 1.7, Enter: 2 }], ["ShiftLeft KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight", { ShiftLeft: 2.2, ShiftRight: 2.5 }], ["ControlLeft AltLeft Space AltRight ControlRight", { ControlLeft: 1.6, AltLeft: 1.6, Space: 7.5, AltRight: 1.6, ControlRight: 2.4 }]].forEach(([row, wide], r) => {
    const codes = row.split(" "), total = codes.reduce((a, c) => a + (wide[c] || 1), 0); let x = -0.62;
    codes.forEach((c) => { const w = ((wide[c] || 1) / total) * 1.24; byCode[c] = KEYS.length; KEYS.push({ x: x + w / 2, w, row: r, dark: (wide[c] || 0) > 1 && c !== "Space" }); x += w; });
  });
  const keyDown = new Float32Array(64), keyGoal = new Float32Array(64), keyUntil = new Float32Array(64);
  const press = (code, ms) => { const i = byCode[code]; if (i == null) return; keyGoal[i] = 1; keyUntil[i] = ms ? clock + ms / 1000 : 1e9; wake(); };
  const codeOf = (ch) => { const c = plain(ch); return /[a-z]/.test(c) ? "Key" + c.toUpperCase() : /\d/.test(c) ? "Digit" + c : { "": "Space", ",": "Comma", ".": "Period", "!": "Digit1", "?": "Slash", "-": "Minus" }[c] || "Space"; };
  const onDown = (e) => { press(e.code); if (e.key === "Enter") { e.preventDefault(); enter(); } }, onUp = (e) => { const i = byCode[e.code]; if (i != null) keyGoal[i] = 0; };
  const onInput = () => { const v = input.value.slice(0, o.maxLength); if (v.length > current.length) press(codeOf(v[v.length - 1]), 130); current = v; changed(); };
  const onBlur = () => { keyGoal.fill(0); screenDirty = true; wake(); }, onFocus = () => { screenDirty = true; lastKey = clock; wake(); };
  const onTap = (e) => { if (e.target.closest && e.target.closest("a,button,input,textarea,select") && e.target !== input) return; if (e.type === "pointerdown") { e.preventDefault(); input.focus({ preventScroll: true }); } };
  root.append(input, log); input.addEventListener("keydown", onDown); input.addEventListener("keyup", onUp); input.addEventListener("input", onInput); input.addEventListener("blur", onBlur); input.addEventListener("focus", onFocus); root.addEventListener("pointerdown", onTap);

  // pisanie bez udziału użytkownika (pokaz albo komenda "type")
  const timers = new Set(); const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); };
  let typing = 0, busy = false;
  function typeText(text, ms) { const id = ++typing; busy = true; return new Promise((done) => { let i = 0; const step = () => { if (id !== typing || dead) return done(false); if (i >= text.length) { busy = false; return done(true); } const ch = text[i++]; if (ch === "\n") { press("Enter", 130); enter(); } else { press(codeOf(ch), 130); current = (current + ch).slice(0, o.maxLength); input.value = current; changed(); } later(step, ms); }; step(); }); }
  function typeOut(text, ms) { const line = { t: "", out: true }; lines.push(line); let i = 0; const step = () => { if (dead) return; if (i >= text.length) { const p = document.createElement("p"); p.textContent = text; log.appendChild(p); return; } press(codeOf(text[i]), 130); line.t += text[i++]; changed(); later(step, ms); }; step(); }

  let dead = false, hoverGlow = 0, hovering = false, lastBlink = -1, lastMark = -1, markPen = null;
  const term = document.createElement("canvas").getContext("2d"), TW = 1000, TH = 833; term.canvas.width = TW; term.canvas.height = TH;
  function drawTerminal() { // zwykłe płótno 1000 x 833, potem trafia na wypukłą szybę
    const c = term, M = 90, S = 42, LH = 46; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.shadowBlur = 0; c.fillStyle = o.screen; c.fillRect(0, 0, TW, TH);
    const hop = clock - hopAt < 0.45 ? Math.sin(((clock - hopAt) / 0.45) * Math.PI) * 60 : 0;
    if (o.mark) { if (!markPen) { markPen = document.createElement("canvas").getContext("2d"); markPen.canvas.width = TW; markPen.canvas.height = TH; } markPen.clearRect(0, 0, TW, TH); markPen.save(); o.mark(markPen, TW, TH, reduce ? 0 : Math.floor(clock / 0.25)); markPen.restore(); c.globalAlpha = 0.27; c.drawImage(markPen.canvas, 0, -hop); c.globalAlpha = 1; }
    c.fillStyle = o.color; c.shadowColor = o.color; c.textBaseline = "alphabetic"; c.textAlign = "left";
    let hs = 104; for (const h of o.heading) { c.font = `${hs}px ${o.headingFont}`; hs = Math.min(hs, (hs * (TW - 2 * M)) / Math.max(1, c.measureText(h).width)); } c.font = `${hs}px ${o.headingFont}`; c.shadowBlur = 18; o.heading.forEach((h, i) => c.fillText(h, M, 105 + hs * 0.72 + i * hs * 1.02));
    const top = 105 + hs * 1.02 * o.heading.length + 62, rows = []; c.font = `600 ${S}px ${o.font}`; const cw = c.measureText("m").width, per = Math.max(4, Math.floor((TW - 2 * M) / cw));
    const wrap = (text, out) => { while (text.length > per) { let at = text.lastIndexOf(" ", per); if (at < per * 0.4) at = per; rows.push({ t: text.slice(0, at), out }); text = (out ? "  " : "") + text.slice(at).trimStart(); } rows.push({ t: text, out }); };
    lines.forEach((l) => wrap((l.out ? "  " : "> ") + l.t, l.out)); wrap("> " + current); const caret = rows[rows.length - 1]; if (caret.t.length >= per) rows.push({ t: "" });
    const fit = Math.max(1, Math.floor((TH - top - 40) / LH)), shown = rows.slice(-fit), last = shown.length - 1;
    shown.forEach((r, i) => { c.globalAlpha = r.out ? 0.6 : 1; c.shadowBlur = r.out ? 8 : 18; c.fillText(r.t, M, top + i * LH); });
    if (reduce || clock - lastKey < 0.5 || Math.floor((clock - lastKey) / 0.5) % 2 === 0) { c.globalAlpha = 1; c.shadowBlur = 10 + 20 * hoverGlow; c.fillRect(M + shown[last].t.length * cw + 3, top + last * LH - S * 0.78, cw * 0.95, S * 0.98); }
    c.globalAlpha = 1; c.shadowBlur = 0; return c.canvas;
  }

  // ---------- treść bocznych ekranów ----------
  const testCard = (n) => (c, w, h) => { ["#d8d2c4", "#d9a441", "#3f8f8a", "#4f8f4a", "#a5528a", "#b9452f", "#2f4a8a"].forEach((k, i) => { c.fillStyle = k; c.fillRect((i * w) / 7, 0, w / 7 + 1, h * 0.72); }); c.fillStyle = "#1a1a1a"; c.fillRect(0, h * 0.72, w, h * 0.28); c.fillStyle = "#f3ecdc"; c.font = `700 ${h * 0.18}px sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(n), w / 2, h * 0.86); };
  const isFn = (s) => typeof s === "function", sizeOf = (s) => [s.videoWidth || s.naturalWidth || s.width || 1, s.videoHeight || s.naturalHeight || s.height || 1];
  const pics = Array.from({ length: 5 }, (_, i) => ({ src: i ? o.side[i - 1] || testCard(i) : null, dirty: true, last: -1 })), pens = [];
  function paint(i, src, w, h, time) {
    if (i === 0) return drawTerminal(); const c = pens[i] || (pens[i] = document.createElement("canvas").getContext("2d"));
    if (c.canvas.width !== w || c.canvas.height !== h) { c.canvas.width = w; c.canvas.height = h; }
    if (isFn(src)) { c.save(); src(c, w, h, time); c.restore(); return c.canvas; }
    const [sw, sh] = sizeOf(src), k = Math.max(w / sw, h / sh); c.fillStyle = "#000"; c.fillRect(0, 0, w, h); try { if (sw > 1) c.drawImage(src, (w - sw * k) / 2, (h - sh * k) / 2, sw * k, sh * k); } catch (e) { /* obrazek jeszcze się wczytuje */ } return c.canvas;
  }

  const canvas = document.createElement("canvas"); canvas.className = "crtt-canvas"; canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
  const cleanInput = () => { dead = true; timers.forEach(clearTimeout); root.removeEventListener("pointerdown", onTap); input.remove(); log.remove(); root.classList.remove("crtt-root"); dropStyle(); };
  let raf = 0, seen = true, frame = null, still = null; // still: narysuj raz, bez pętli
  function wake() { if (dead) return; if (still) { still(); return; } if (frame && !raf && seen) raf = requestAnimationFrame(frame); }
  const api = { type: (text, ms = 110) => typeText(text, ms), stop() { if (!busy) return; busy = false; typing++; current = input.value = ""; changed(); }, // przerywa pisanie i czyści niedokończony wiersz
    run(word) { current = word; enter(); }, focus: () => input.focus({ preventScroll: true }), clear() { lines.length = 0; changed(); } };
  if (!gl) { // bez WebGL2: ten sam terminal na zwykłym płótnie
    const box = document.createElement("div"); box.className = "crtt-plain"; box.appendChild(term.canvas); root.appendChild(box); let id = 0;
    const loop = () => { clock = performance.now() / 1000; drawTerminal(); }; if (reduce) still = loop; else id = setInterval(loop, 250); loop(); const seenLine = changed; void seenLine;
    return Object.assign(api, { destroy() { clearInterval(id); box.remove(); cleanInput(); } });
  }
  root.insertBefore(canvas, root.firstChild);

  // ---------- macierze (kolumnami, jak w WebGL) ----------
  const mul = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) r[c * 4 + i] = a[i] * b[c * 4] + a[4 + i] * b[c * 4 + 1] + a[8 + i] * b[c * 4 + 2] + a[12 + i] * b[c * 4 + 3]; return r; };
  const pose = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { // przesunięcie · obrót Y · X · Z · skala
    const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
    return new Float32Array([(c * e + d * b * f) * s, a * f * s, (-d * e + c * b * f) * s, 0, (-c * f + d * b * e) * s, a * e * s, (d * f + c * b * e) * s, 0, d * a * s, -b * s, c * a * s, 0, x, y, z, 1]);
  };
  const point = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
  const dir = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const look = (eye, at, up = [0, 1, 0]) => { const z = norm(sub(eye, at)), x = norm(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * eye[0] + x[1] * eye[1] + x[2] * eye[2]), -(y[0] * eye[0] + y[1] * eye[1] + y[2] * eye[2]), -(z[0] * eye[0] + z[1] * eye[1] + z[2] * eye[2]), 1]); };
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
  const ortho = (w, h, n, f) => new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [((n >> 16) / 255) ** 2.2, (((n >> 8) & 255) / 255) ** 2.2, ((n & 255) / 255) ** 2.2]; }; // od razu w świetle liniowym

  // ---------- budowanie brył ----------
  // Rodzaje powierzchni: 0 plastik, 1 drewno, 2 wnętrze ramy (łapie blask ekranu), 3 papier, 4 żarówka, 5 matowa ceramika, 6 liść
  function mesh() {
    const v = [], M = { m: pose(0, 0, 0), col: [1, 1, 1], mat: 0 };
    const put = (p, n, e) => { const q = point(M.m, p), k = norm(dir(M.m, n)); v.push(q[0], q[1], q[2], k[0], k[1], k[2], M.col[0], M.col[1], M.col[2], M.mat, e || 0); };
    M.use = (c, mat) => { M.col = typeof c === "string" ? hex(c) : c; M.mat = mat || 0; return M; };
    M.at = (x, y, z, rx, ry, rz) => { M.m = pose(x, y, z, rx, ry, rz); return M; };
    M.quad = (a, b, c, d, n, ea, eb) => { put(a, n[0], ea); put(b, n[1], ea); put(c, n[2], eb); put(a, n[0], ea); put(c, n[2], eb); put(d, n[3], eb); };
    // pierścienie punktów połączone w powłokę. rings: [{pts, sharp, col, mat, e}], normalne wygładzane, chyba że sharp
    M.shell = (rings, capA, capB) => {
      const N = rings[0].pts.length, bands = [];
      for (let i = 0; i + 1 < rings.length; i++) bands.push(rings[i].pts.map((p, j) => { const q = rings[i].pts, r = rings[i + 1].pts, big = Math.hypot(...sub(q[(j + 1) % N], q[(j + N - 1) % N])) > 1e-6 ? q : r; return norm(cross(sub(big[(j + 1) % N], big[(j + N - 1) % N]), sub(r[j], p))); }));
      const nAt = (i, j, b) => { const other = b === i ? i - 1 : i; return rings[i].sharp || other < 0 || other >= bands.length ? bands[b][j] : norm(add(bands[b][j], bands[other][j])); };
      for (let i = 0; i + 1 < rings.length; i++) {
        const R = rings[i], S = rings[i + 1]; if (R.col) M.col = typeof R.col === "string" ? hex(R.col) : R.col; if (R.mat != null) M.mat = R.mat;
        for (let j = 0; j < N; j++) { const k = (j + 1) % N; M.quad(R.pts[j], R.pts[k], S.pts[k], S.pts[j], [nAt(i, j, i), nAt(i, k, i), nAt(i + 1, k, i), nAt(i + 1, j, i)], R.e, S.e); }
      }
      for (const [on, R, s] of [[capA, rings[0], -1], [capB, rings[rings.length - 1], 1]]) if (on) {
        const c = R.pts.reduce((a, p) => add(a, p, 1 / N), [0, 0, 0]); let n = norm(cross(sub(R.pts[1], R.pts[0]), sub(c, R.pts[0]))); if (s < 0) n = n.map((x) => -x);
        for (let j = 0; j < N; j++) { const a = R.pts[j], b = R.pts[(j + 1) % N]; put(s > 0 ? a : b, n, R.e); put(s > 0 ? b : a, n, R.e); put(c, n, 0); }
      }
      return M;
    };
    const rr = (x, y, w, h, r, z, seg = 5) => { // zaokrąglony prostokąt w płaszczyźnie z
      const pts = []; r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4);
      [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]].forEach(([sx, sy, a]) => { for (let i = 0; i <= seg; i++) { const t = ((a + (90 * i) / seg) * Math.PI) / 180; pts.push([x + sx * (w / 2 - r) + Math.cos(t) * r, y + sy * (h / 2 - r) + Math.sin(t) * r, z]); } });
      return pts;
    };
    M.rr = rr;
    M.box = (x, y, z, w, h, d, r = 0.02, corner = r) => { // pudełko z fazą r i zaokrągleniem narożników
      const R = [], s = 3; for (let i = 0; i <= s; i++) { const a = (i / s) * Math.PI * 0.5, k = r * (1 - Math.sin(a)); R.push({ pts: rr(x, y, w - 2 * k, h - 2 * k, Math.max(corner - k, 0.002), z - d / 2 + r * (1 - Math.cos(a)), 3), e: i === 1 || i === 2 ? 1 : 0.25 }); }
      for (let i = s; i >= 0; i--) { const a = (i / s) * Math.PI * 0.5, k = r * (1 - Math.sin(a)); R.push({ pts: rr(x, y, w - 2 * k, h - 2 * k, Math.max(corner - k, 0.002), z + d / 2 - r * (1 - Math.cos(a)), 3), e: i === 1 || i === 2 ? 1 : 0.25 }); }
      R[0].sharp = R[R.length - 1].sharp = true; return M.shell(R, true, true);
    };
    M.lathe = (prof, seg = 20, wob = 0) => M.shell(prof.map(([r, y, sharp, e]) => ({ pts: Array.from({ length: seg }, (_, i) => { const a = (-i / seg) * Math.PI * 2, k = r * (1 + wob * Math.sin(a * 3 + y * 5)); return [Math.cos(a) * k, y, Math.sin(a) * k]; }), sharp, e: e || 0 })), false, false);
    M.tube = (pts, r, seg = 8) => M.shell(pts.map((p, i) => { const t = norm(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)])), a = norm(cross(Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], t)), b = cross(t, a); return { pts: Array.from({ length: seg }, (_, j) => { const q = (j / seg) * Math.PI * 2; return add(add(p, a, Math.cos(q) * r), b, Math.sin(q) * r); }), e: 0.3 }; }), true, true);
    M.data = () => new Float32Array(v);
    return M;
  }

  // Telewizor: tył, obły przód, lej ramy schodzący do szyby. Szyba (g) jest osobną, wypukłą siatką
  function tv(s) {
    const M = mesh(), g = s.glass, b = s.bevel || 0.05, F = s.lip || 0.1, z = 0;
    const L = (x, y, w, h, r, zz, extra) => Object.assign({ pts: M.rr(x, y, w, h, r, zz, 6) }, extra);
    const fw = s.window ? s.window.w : g.w + (s.gap || 0.08), fh = s.window ? s.window.h : g.h + (s.gap || 0.08), fx = s.window ? s.window.x : g.x, fy = s.window ? s.window.y : g.y;
    M.use(s.color, s.mat);
    M.shell([
      L(0, s.h * 0.02, s.w * 0.62, s.h * 0.6, 0.1, z - s.d, { sharp: true }), L(0, s.h * 0.02, s.w * 0.66, s.h * 0.64, 0.12, z - s.d + 0.03, { e: 0.6 }),
      L(0, 0, s.w * 0.93, s.h * 0.92, s.r, z - s.d * 0.52, { sharp: true, e: 0.4 }), L(0, 0, s.w, s.h, s.r, z - s.d * 0.5, { sharp: true, e: 0.6 }),
      L(0, 0, s.w, s.h, s.r, z - b, { e: 0.15 }), L(0, 0, s.w - b * 0.6, s.h - b * 0.6, s.r - b * 0.3, z - b * 0.3, { e: 0.9 }), L(0, 0, s.w - 2 * b, s.h - 2 * b, s.r - b * 0.7, z, { e: 1 }),
      L(fx, fy, fw + F, fh + F, 0.12, z, { e: 0.35 }), L(fx, fy, fw + F * 0.5, fh + F * 0.5, 0.115, z - 0.025, { e: 1, sharp: true }), // brzeg otworu
      L(fx, fy, fw + F * 0.2, fh + F * 0.2, 0.11, z - 0.1, { sharp: true, e: 0.1, col: s.inner, mat: 2 }), // ciemny lej
      ...(s.window ? [L(fx, fy, fw - 0.02, fh - 0.02, 0.1, z - 0.12, { sharp: true, e: 0.05 })] : []),
      L(g.x, g.y, g.w + 0.05, g.h + 0.05, 0.13, z - 0.15, { e: 0.55 }), L(g.x, g.y, g.w - 0.005, g.h - 0.005, 0.11, z - 0.185, { e: 1 }), L(g.x, g.y, g.w - 0.01, g.h - 0.01, 0.11, z - 0.27, { e: 1 }),
    ], true, false);
    return M;
  }
  const grille = (M, x, y, z, w, n, h = 0.045) => { M.use("#0b0c0a"); M.box(x, y, z, w, h, 0.03, 0.006); M.use("#2a2a22"); for (let i = 0; i < n; i++) M.box(x - w / 2 + ((i + 0.5) * w) / n, y, z + 0.012, (w / n) * 0.62, h * 0.8, 0.03, 0.006); };

  function buildItems() {
    const I = [], S = Math.PI / 180;
    // --- główny telewizor ---
    let g = { w: 1.26, h: 1.05, x: 0, y: 0.12 }, M = tv({ w: 1.68, h: 1.64, d: 1.15, r: 0.11, gap: 0.13, glass: g, color: o.main, mat: 1, inner: "#0c2a1e", bevel: 0.045, lip: 0.09 });
    grille(M, 0.02, -0.475, -0.01, 1.04, 22);
    M.use("#5e2409", 1); M.box(0, -0.68, 0.005, 1.54, 0.2, 0.04, 0.012); M.use("#160a05").box(-0.14, -0.665, 0.02, 0.2, 0.17, 0.03, 0.008);
    M.use("#7a3210", 1).box(-0.49, -0.6, 0.03, 0.44, 0.035, 0.03, 0.008); M.use("#8b3a13", 1).box(0.42, -0.6, 0.03, 0.62, 0.05, 0.03, 0.008);
    M.use("#c8bda4"); for (const x of [0.52, 0.6]) M.box(x, -0.6, 0.05, 0.055, 0.045, 0.03, 0.008);
    M.use("#e07a22").box(0.34, -0.7, 0.03, 0.05, 0.05, 0.03, 0.008); M.at(0.62, -0.7, 0.03, Math.PI / 2).use("#cdbf9f").lathe([[0.001, 0.06, true], [0.034, 0.06, false, 1], [0.04, 0.05], [0.042, 0]], 18); M.at(0, 0, 0);
    M.use("#2b1006", 1); for (const x of [-0.62, 0.62]) M.box(x, -0.835, -0.25, 0.2, 0.06, 0.5, 0.01);
    I.push({ M, glass: g, pos: [0, 0.865, 0], rot: [-1.5 * S, 2.2 * S, 0], tv: 0, foot: [0.85, 0.62, -0.5] });

    // --- lewy górny: kremowy monitor na podstawie ---
    g = { w: 0.6, h: 0.44, x: 0, y: 0.02 }; M = tv({ w: 0.86, h: 0.68, d: 0.62, r: 0.06, glass: g, color: "#a3946f", inner: "#14301f", bevel: 0.035, lip: 0.05 });
    M.use("#a39168").box(0, -0.5, -0.3, 0.84, 0.3, 0.6, 0.025); M.use("#1a1710").box(-0.24, -0.45, 0.0, 0.2, 0.025, 0.02, 0.005); M.use("#d8cba8"); for (const x of [-0.29, -0.2]) M.box(x, -0.56, 0.01, 0.07, 0.05, 0.03, 0.008); M.use("#29251a").box(0.12, -0.52, 0.0, 0.4, 0.1, 0.012, 0.004);
    M.use("#7a6c49").box(0, -0.357, -0.3, 0.6, 0.05, 0.45, 0.01);
    I.push({ M, glass: g, pos: [-0.66, 1.66, -0.62], rot: [2 * S, 6 * S, 2.4 * S], tv: 1 });

    // --- prawy górny: czerwony przenośny z uchwytem ---
    g = { w: 0.6, h: 0.42, x: 0, y: 0.05 }; M = tv({ w: 0.9, h: 0.74, d: 0.66, r: 0.07, glass: g, color: "#7d2a1c", inner: "#0d2018", bevel: 0.04, lip: 0.06 });
    grille(M, 0, -0.215, -0.01, 0.56, 16, 0.03); M.use("#54120a").box(0, -0.295, 0.005, 0.8, 0.09, 0.03, 0.008); M.use("#c9b48a"); M.box(0.3, -0.295, 0.025, 0.05, 0.04, 0.03, 0.006); M.box(0.22, -0.295, 0.025, 0.05, 0.04, 0.03, 0.006); M.use("#1a0806").box(-0.18, -0.295, 0.016, 0.36, 0.045, 0.02, 0.005);
    M.use("#c4bda9").tube([[-0.12, 0.36, -0.3], [-0.24, 0.62, -0.32], [-0.36, 0.86, -0.34]], 0.008, 6); M.tube([[0.12, 0.36, -0.3], [0.21, 0.6, -0.32], [0.3, 0.8, -0.34]], 0.008, 6); M.use("#3a0d07").box(0, 0.37, -0.3, 0.36, 0.05, 0.16, 0.02);
    I.push({ M, glass: g, pos: [0.99, 1.62, -0.66], rot: [0, -5 * S, -1.6 * S], tv: 2 });

    // --- lewy dolny: oliwkowy ---
    g = { w: 0.66, h: 0.56, x: 0, y: 0.06 }; M = tv({ w: 0.98, h: 0.92, d: 0.7, r: 0.07, glass: g, color: "#6d6741", inner: "#102a1c", bevel: 0.04, lip: 0.06 });
    grille(M, 0, -0.285, -0.01, 0.6, 14, 0.035); M.use("#3b3822").box(0, -0.375, 0.005, 0.86, 0.09, 0.03, 0.008); M.use("#d2c49b"); for (const x of [-0.34, -0.26, -0.18]) M.box(x, -0.375, 0.025, 0.05, 0.04, 0.03, 0.006);
    I.push({ M, glass: g, pos: [-1.27, 0.47, -0.42], rot: [-3 * S, 15 * S, 1 * S], tv: 3 });

    // --- prawy dolny: szeroki, orzechowy, z głośnikiem ---
    g = { w: 0.76, h: 0.6, x: 0.24, y: 0.07 }; M = tv({ w: 1.6, h: 1, d: 0.72, r: 0.08, glass: g, window: { w: 1.3, h: 0.72, x: 0, y: 0.06 }, color: "#4a2f1c", mat: 1, inner: "#0a1a12", bevel: 0.04, lip: 0.07 });
    M.use("#8a6b46").box(-0.42, 0.07, -0.1, 0.26, 0.36, 0.03, 0.01); M.use("#1c140c"); for (let i = 0; i < 7; i++) M.box(-0.42, 0.19 - i * 0.042, -0.08, 0.19, 0.011, 0.012, 0.003);
    grille(M, 0.24, -0.335, -0.01, 0.7, 14, 0.035); M.use("#241509", 1).box(0, -0.415, 0.005, 1.4, 0.09, 0.03, 0.008); M.use("#d7c9aa"); for (const x of [0.02, 0.1, 0.18]) M.box(x, -0.415, 0.025, 0.055, 0.045, 0.03, 0.006); M.use("#d8691c"); for (const x of [-0.56, -0.48]) M.box(x, -0.415, 0.025, 0.055, 0.04, 0.03, 0.006);
    I.push({ M, glass: g, pos: [1.72, 0.53, -0.38], rot: [-4 * S, -12 * S, 1.2 * S], tv: 4 });

    if (!o.props) return I;
    const item = (M, pos, rot, foot) => I.push({ M, pos, rot: rot.map((a) => a * S), foot });
    const book = (w, h, d, c) => { const B = mesh(); B.use(c).box(0, h - 0.012, 0, w, 0.024, d, 0.008); B.box(0, 0.012, 0, w, 0.024, d, 0.008); B.box(-w / 2 + 0.012, h / 2, 0, 0.024, h - 0.01, d, 0.008); B.use("#cdb98e", 3).box(0.01, h / 2, 0, w - 0.05, h - 0.045, d - 0.05, 0.004); return B; };
    item(book(0.98, 0.12, 0.7, "#c07a1e"), [1.04, 1.13, -0.62], [0, -9, 0]);
    item(book(0.96, 0.13, 0.66, "#4b1518"), [-0.72, 0.945, -0.62], [0, 5, 0]);
    item(book(0.7, 0.085, 0.52, "#6a7a1f"), [0.98, 0, 0.62], [0, 14, 0], [0.36, 0.27]);
    { const B = mesh(); for (const [x, h, c] of [[0, 0.66, "#a8621a"], [0.115, 0.6, "#7a4a18"], [0.225, 0.63, "#b98426"]]) { B.use(c).box(x, h / 2, 0.0, 0.1, h, 0.42, 0.01); B.use("#cdb98e", 3).box(x, h - 0.004, -0.01, 0.075, 0.02, 0.39, 0.003); } item(B, [0.9, 0, -0.36], [0, -4, -2], [0.18, 0.25]); }

    // --- klawiatura: każdy klawisz ma numer (20 + nr w polu materiału), dzięki temu shader może go wcisnąć ---
    { const C = mesh(); C.at(0, 0.06, 0, 7 * S).use("#a39168").box(0, 0, 0, 1.36, 0.075, 0.5, 0.02); C.use("#2a251a").box(-0.02, -0.004, 0.246, 0.6, 0.02, 0.02, 0.004); C.use("#4a4230").box(0, 0.034, -0.0, 1.27, 0.012, 0.44, 0.004);
      KEYS.forEach((k, i) => C.use(k.dark ? "#8f7a52" : "#ae9f78", 20 + i).box(k.x, 0.064, -0.175 + k.row * 0.088, k.w * 0.86, 0.045, 0.074, 0.012));
      item(C, [0.74, o.props ? 0.075 : 0, 0.62], [0, -6, 0], [0.7, 0.28]); }

    // --- lampa z przegubem ---
    { const P = mesh(); P.use("#8e1712").lathe([[0.001, 0.05, true], [0.2, 0.05, false, 1], [0.225, 0.035, false, 0.8], [0.23, 0, true]], 26); P.use("#5a100c");
      for (const d of [-0.022, 0.022]) { P.tube([[d, 0.05, 0], [-0.12 + d, 0.52, 0]], 0.012, 7); P.tube([[-0.12 + d, 0.52, 0], [0.12 + d, 0.98, 0]], 0.012, 7); } P.use("#a5281a").box(-0.12, 0.52, 0, 0.1, 0.07, 0.07, 0.02); P.box(0.12, 0.98, 0, 0.09, 0.06, 0.07, 0.02);
      P.at(0.2, 1.0, 0.06, -0.75, 0, 0.6).use("#a01c14").lathe([[0.05, 0.13, true, 0.6], [0.075, 0.11, false, 0.6], [0.1, 0.04], [0.19, -0.08], [0.215, -0.15, true, 1], [0.2, -0.15, false, 1], [0.17, -0.07], [0.06, 0.03]], 26); P.use("#fff4d8", 4).lathe([[0.001, 0.0], [0.05, -0.03], [0.066, -0.08], [0.05, -0.135], [0.001, -0.15]], 28); P.at(0, 0, 0);
      item(P, [-2.05, 0, -0.3], [0, 14, 0], [0.26, 0.26]); }

    // --- kubek ---
    { const K = mesh(); K.use("#2f5d62", 5).lathe([[0.001, 0.012, true], [0.1, 0.01], [0.125, 0.03, false, 0.8], [0.13, 0.26], [0.133, 0.285, false, 1], [0.12, 0.285, false, 1], [0.115, 0.25, true], [0.001, 0.25]], 24); K.tube(Array.from({ length: 9 }, (_, i) => { const a = -1.45 + (i / 8) * 2.9; return [0.12 + Math.cos(a) * 0.085, 0.15 + Math.sin(a) * 0.085, 0]; }), 0.018, 7);
      item(K, [-1.02, 0, 0.42], [0, -35, 0], [0.15, 0.15]); }

    // --- roślina w doniczce ---
    { const D = mesh(); D.use("#b0603a", 5).lathe([[0.001, 0.005, true], [0.13, 0, true, 0.6], [0.185, 0.25, false, 0.4], [0.205, 0.255, true, 1], [0.21, 0.32, false, 1], [0.19, 0.32, false, 1], [0.18, 0.28, true], [0.001, 0.28]], 24, 0.02);
      for (let i = 0; i < 17; i++) { const a = i * 2.4, up = 0.25 + ((i * 37) % 17) / 26, len = 0.34 + ((i * 53) % 11) / 40, c = [Math.cos(a), Math.sin(a)], pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6, out = len * t * (1.15 - 0.3 * up), y = 0.28 + len * (up * 2.1 * t - 1.05 * t * t * (1.25 - up)); pts.push([c[0] * out, y, c[1] * out]); }
        D.use(i % 4 === 0 ? "#8a9a30" : i % 3 ? "#3f7a34" : "#2c5f2f", 6); for (let k = 0; k < 6; k++) { const w = (t) => 0.055 * Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.07)) + 0.004, p = pts[k], q = pts[k + 1], s = [-c[1], 0, c[0]], n = norm(cross(s, sub(q, p))), nn = n[1] < 0 ? n.map((x) => -x) : n; const f = (P2, t, d2) => add(add(P2, s, d2 * w(t)), nn, Math.abs(d2) * w(t) * 0.35); for (const e of [1, -1]) D.quad(p, f(p, k / 6, e), f(q, (k + 1) / 6, e), q, [nn, norm(add(nn, s, -e * 0.4)), norm(add(nn, s, -e * 0.4)), nn], 0.2, 0.2); } }
      item(D, [2.42, 0, 0.28], [0, 20, 0], [0.24, 0.24]); }
    // --- kilka suchych liści na blacie ---
    [[-0.45, 0.95, 20, "#d2621c"], [-1.55, 0.85, 80, "#b8361a"], [1.75, 0.98, -30, "#d98322"], [2.5, 1.02, 40, "#c4501a"], [0.12, 0.78, 150, "#a83a1c"]].forEach(([x, z, a, c], i) => { const L = mesh(); L.use(c, 6); const n = 8; for (let k = 0; k < n; k++) { const P = (t, s) => { const w = 0.055 * Math.sin(Math.PI * Math.pow(t, 0.8)); return [(t - 0.5) * 0.3, 0.012 + 0.05 * (t - 0.5) ** 2 * 4 * 0.6 + s * s * w * 0.5, s * w]; }; for (const s of [-1, 1]) { const A = P(k / n, 0), B2 = P(k / n, s), C = P((k + 1) / n, s), D2 = P((k + 1) / n, 0); let q = norm(cross(sub(B2, A), sub(D2, A))); if (q[1] < 0) q = q.map((v2) => -v2); L.quad(A, B2, C, D2, [q, q, q, q], 0, 0.5); } } item(L, [x, 0, z], [0, a, 0], [0.12, 0.06]); });
    return I;
  }

  // ---------- shadery ----------
  const NOISE_FN = `
  float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vn(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(mod(i, per)), h1(mod(i + vec2(1, 0), per)), f.x), mix(h1(mod(i + vec2(0, 1), per)), h1(mod(i + 1., per)), f.x), f.y); }`;
  const FULL_V = `#version 300 es
  in vec3 p; out vec2 vUv; void main(){ vUv = p.xy * .5 + .5; gl_Position = vec4(p.xy, 0., 1.); }`;
  // Obrazy pomocnicze liczone raz: szum (xyz) i wzór tapety
  const BAKE = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform float uKind; ${NOISE_FN}
  void main(){
    if (uKind < .5) { vec3 c = vec3(0.); for (int k = 0; k < 3; k++) { float a = .5, f = 4.; for (int i = 0; i < 6; i++) { c[k] += a * vn(vUv * f + float(k * 19 + i * 7), f); a *= .5; f *= 2.; } } o = vec4(clamp((c - .5) * 1.5 + .5, 0., 1.), 1.); return; }
    // tapeta: zachodzące na siebie rzędy liści i pączków, od góry do dołu
    float light = .1, hue = .5; const float N = 9.;
    for (int r = 0; r <= 14; r++) for (int j = -2; j <= 2; j++) {
      float row = 11. - float(r), off = h1(vec2(mod(row, N), 3.)); float cx = floor(vUv.x * N) + float(j); vec2 id = vec2(mod(cx, N), mod(row, N));
      float a = h1(id + 1.3), b = h1(id + 7.7), c = h1(id + 4.1);
      vec2 q = vUv * N - vec2(cx + .5 + (a - .5) * .7 + off * .5, row + (b - .5) * .5); q.x += (c - .5) * .3 * q.y;
      float tall = 1.15 + .8 * b, wide = .42 + .24 * a; float y = q.y / tall; // stoi na dole (0), czubek w górze (1)
      float shape = c < .55 ? sqrt(max(1. - pow(abs(y * 2. - 1.), 2.2), 0.)) * (1. - .45 * y) : c < .75 ? .1 + 1.15 * pow(clamp((y - .3) / .5, 0., 1.), .8) * sqrt(max(1. - pow(max(y - .72, 0.) / .28, 2.), 0.)) : sqrt(max(1. - pow(abs(y * 2. - 1.), 3.), 0.));
      float d = abs(q.x) - wide * shape * (1. + .022 * sin(q.y * 34. + a * 20.)); if (y < 0. || y > 1.) d = 1.;
      float m = smoothstep(.012, -.012, d), rim = smoothstep(-.12, -.01, d), fuzz = vn(vUv * 256. + a * 40., 512.);
      float vein = c < .55 ? smoothstep(.025, .0, abs(q.x)) * .35 : smoothstep(.6, 1., sin(q.x * 38.)) * .14;
      float l = (.2 + .5 * smoothstep(-.1, 1., y) + .28 * rim * (.6 + .6 * fuzz)) * (.62 + .55 * c) - vein * (1. - rim);
      light = mix(light, max(l, .05), m); hue = mix(hue, a, m); light *= 1. - .35 * smoothstep(.1, .0, d) * (1. - m);
    }
    o = vec4(light, hue, 0., 1.);
  }`;
  const BODY_V = `#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in vec2 e;
  uniform mat4 uM, uVP, uLVP; uniform float uKeys[64]; out vec3 vW, vL, vN, vNL, vC; out vec4 vS; flat out float vMat; out float vE;
  void main(){ float down = 0., mat = e.x; if (mat > 19.5) { down = uKeys[int(mat - 19.5)]; mat = 0.; } vec4 w = uM * vec4(p - vec3(0., down * .03, 0.), 1.); vW = w.xyz; vL = p; vN = mat3(uM) * n; vNL = n; vC = c; vMat = mat; vE = e.y; vS = uLVP * w; gl_Position = uVP * w; }`;
  const LIGHT = `
  uniform sampler2D uNoise; uniform highp sampler2DShadow uShadow; uniform vec3 uL, uEye; uniform float uGrain, uTime, uLit; uniform vec2 uRes;
  float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float shade(vec4 s, float nl){ vec3 q = s.xyz / s.w * .5 + .5; q.z -= .0012 + .003 * (1. - nl); if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 1.;
    float a = 0.; vec2 t = vec2(1.6 / 2048.); float r = h1(gl_FragCoord.xy) * 6.28; vec2 d = vec2(cos(r), sin(r));
    for (int i = 0; i < 6; i++) { a += texture(uShadow, vec3(q.xy + d * t * (.5 + float(i) * .42), q.z)); d = mat2(-.737, .676, -.676, -.737) * d; } return a / 6.; }
  // światło wpada ukośnie jak przez okno: rzut na ścianę daje jasny pas z miękkimi brzegami
  float beam(vec3 w){ vec2 q = (w - uL * ((w.z + 2.) / uL.z)).xy; float n = (texture(uNoise, q * .07).x - .5) * .5;
    float top = smoothstep(.75, -.55, q.y - (2.2 + .34 * q.x) + n), low = mix(1., smoothstep(-.35, .45, q.y - (1.05 + .22 * (q.x - 3.)) + n), smoothstep(2.4, 3.8, q.x)); return top * mix(.25, 1., low); }
  vec3 finish(vec3 c){ // z powrotem na ekran: lekki kontrast, ziarno w trybie overlay
    c = pow(max(c, 0.), vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .35);
    float g = h1(gl_FragCoord.xy + floor(uTime * 24.) * 7.13); vec3 ov = mix(2. * c * g, 1. - 2. * (1. - c) * (1. - g), step(.5, c)); return mix(c, ov, uGrain) + (g - .5) * .03 * step(.001, uGrain); }`;
  const BODY = `#version 300 es
  precision highp float; in vec3 vW, vL, vN, vNL, vC; in vec4 vS; flat in float vMat; in float vE; out vec4 o; ${LIGHT}
  uniform sampler2D uPic; uniform float uGlow, uSeed; uniform vec4 uGlass;
  void main(){
    vec3 n = normalize(vN), V = normalize(uEye - vW), a = abs(vNL); if (!gl_FrontFacing && vMat > 5.5) n = -n;
    vec2 q = a.z > a.x && a.z > a.y ? vL.xy : a.x > a.y ? vL.zy : vL.xz; q += uSeed;
    vec3 base = vC; vec3 big = texture(uNoise, q * .42).xyz, fine = texture(uNoise, q * 2.3).xyz;
    if (vMat > .5 && vMat < 1.5) { // drewno: słoje wzdłuż dłuższego boku
      vec2 w = a.x > .7 ? vec2(vL.y * .22, vL.z * 2.6) : abs(vL.y) > .62 && a.z > .5 ? vec2(vL.x * .22, vL.y * 2.6) : vec2(vL.y * .22, vL.x * 2.6);
      float g = texture(uNoise, w + uSeed + big.x * .05).y; base *= .72 + .62 * g; base = mix(base, base * vec3(.6, .45, .35), smoothstep(.62, .75, texture(uNoise, w * vec2(1., 2.4) + .4).z) * .6);
    } else base *= .78 + .44 * big.x;
    base = mix(base, base * vec3(.72, .78, .8), smoothstep(.5, .62, big.y) * .4); // plamy jak z pędzla
    base = mix(base, min(base * 1.9 + .05, 1.), smoothstep(.45, 1., vE) * smoothstep(.3, .62, fine.y + .12) * (vMat < 1.5 ? .5 : .12)); // przetarte krawędzie
    float nl = max(dot(n, uL), 0.), sh = nl > 0. ? shade(vS, nl) : 0.; float key = nl * sh * beam(vW) * mix(.62, 1.18, smoothstep(.38, .6, texture(uNoise, q * .5 + .37).z)); // plamy światła, jak przez liście

    key = mix(key, smoothstep(.02, .1, key) * .16 + smoothstep(.22, .34, key) * .26 + smoothstep(.5, .64, key) * .36 + smoothstep(.8, .9, key) * .2, .45); // światło w kilku tonach, jak malowane
    float ao = mix(.35, 1., smoothstep(0., .4, vW.y + n.y * .25));
    vec3 amb = mix(vec3(.028, .02, .016), vec3(.075, .07, .062), n.y * .5 + .5) * ao + vec3(.085, .07, .052) * max(dot(n, normalize(vec3(-.3, .25, .9))), 0.) * ao;
    vec3 col = base * (vec3(1.82, 1.4, .98) * key + amb * .95);
    float spec = pow(max(dot(n, normalize(uL + V)), 0.), vMat > 4.5 ? 18. : 34.) * sh * beam(vW); col += vec3(1., .82, .55) * spec * (vMat < .5 ? .15 : vMat < 1.5 ? .12 : .05);
    if (vMat > 1.5 && vMat < 2.5) { // wnętrze ramy odbija obraz z szyby
      vec2 u = clamp((vL.xy - uGlass.xy) / uGlass.zw + .5, 0.02, .98); vec3 pic = pow(textureLod(uPic, vec2(u.x, 1. - u.y), 7.).rgb, vec3(2.2));
      vec2 far = max(abs(vL.xy - uGlass.xy) - uGlass.zw * .5, 0.); float near = exp(-length(far) * 24.);
      col += (base * 2.4 + .02) * pic * near * 1.1 + pic * pow(vE, 2.) * .07; col *= mix(.12, 1., smoothstep(.3, 1., vE)); col += vec3(.002, .045, .023) * smoothstep(.55, 1., vE);
    } else if (uGlow > 0.) { vec2 far = max(abs(vL.xy - uGlass.xy) - uGlass.zw * .5, 0.); vec3 pic = pow(textureLod(uPic, vec2(.5), 9.).rgb, vec3(2.2)); col += base * pic * exp(-length(far) / .154) * step(-.3, vL.z) * (.31 + uGlow) * 1.6 * max(vNL.z, .15); }
    if (vMat > 3.5 && vMat < 4.5) col = vec3(2.2, 1.9, 1.35);
    if (vMat > 5.5) col += base * vec3(1.6, 1.1, .6) * max(-dot(n, uL), 0.) * .5 * beam(vW);
    o = vec4(finish(col * uLit), 1.);
  }`;
  // Pokój: ściana z tapetą i blat. uKind 0 = ściana, 1 = blat
  const ROOM = `#version 300 es
  precision highp float; in vec3 vW, vL, vN, vNL, vC; in vec4 vS; flat in float vMat; in float vE; out vec4 o; ${LIGHT}
  uniform sampler2D uPaper; uniform vec4 uFoot[16]; uniform float uKind;
  void main(){
    vec3 n = normalize(vN); float sh = shade(vS, max(dot(n, uL), 0.)), b = beam(vW); vec3 col;
    if (uKind < .5) {
      vec2 q = vW.xy; vec2 t = texture(uPaper, q / 3.1 + vec2(.13, .31)).xy; float l = t.x;
      vec3 base = mix(vec3(.012, .014, .006), vec3(.33, .3, .165), l * l * 1.25) * mix(vec3(.85, 1., .8), vec3(1.15, 1., .9), t.y);
      base *= .75 + .5 * texture(uNoise, q * .21).x; col = base * (vec3(.78, .65, .46) * b * mix(.12, 1., sh) + .008);
      col *= mix(.4, 1., smoothstep(-.1, .7, vW.y)) * step(-.01, vW.y);
      col *= 1. - .75 * smoothstep(3.6, 5.6, abs(vW.x - .3)) * .6;
    } else {
      vec2 q = vW.xz; float plank = floor(q.y / .62 + 40.); vec2 g = vec2(q.x * .09 + plank * .37, q.y * 1.1 + plank * .21); float w1 = texture(uNoise, g + texture(uNoise, q * vec2(.05, .2)).x * .06).y, w2 = texture(uNoise, g * vec2(1.6, 4.5)).x;
      vec3 base = mix(vec3(.13, .05, .018), vec3(.5, .245, .095), smoothstep(.3, .72, w1 * .65 + w2 * .4)); base *= .85 + .3 * h1(vec2(plank, 2.)); base = mix(base, base * .3, smoothstep(.6, .72, w2) * .55); base *= 1. - .6 * smoothstep(.02, .0, abs(fract(q.y / .62) - .5) * -1. + .5);
      float occ = 1.; for (int i = 0; i < 16; i++) { if (uFoot[i].w <= 0.) continue; vec2 d = max(abs(vW.xz - uFoot[i].xy) - vec2(uFoot[i].z, fract(uFoot[i].w) * 2.) , 0.); float k = floor(uFoot[i].w) / 100.; occ *= 1. - .72 * k * exp(-dot(d, d) * 90.); }
      float nl = max(dot(n, uL), 0.); vec3 V = normalize(uEye - vW); float sp = pow(max(dot(normalize(uL + V), n), 0.), 22.);
      if (n.y > .5) col = base * (vec3(1.7, 1.3, .86) * nl * sh * b + .03) * occ + vec3(1., .75, .42) * sp * sh * b * .06 * w1; else col = base * (vec3(.95, .7, .46) * b * .5 + .02) * (.5 + w1 * .6);
      col *= 1. - .65 * smoothstep(3., 5.2, abs(vW.x - .5));
    }
    o = vec4(finish((col + vec3(.0018, .0026, .0026)) * uLit), 1.);
  }`;
  // Szyba: obraz użytkownika plus wszystko, co robi kineskop
  const GLASS_V = `#version 300 es
  layout(location=0) in vec3 p; uniform mat4 uM, uVP; uniform vec3 uSize; out vec2 vUv; out vec3 vW, vN;
  void main(){ vec2 q = p.xy; vUv = q + .5; float r = (1. - 4. * q.x * q.x) * (1. - 4. * q.y * q.y); vec3 l = vec3(q * uSize.xy, uSize.z * r); vN = mat3(uM) * normalize(vec3(8. * q.x * uSize.z / uSize.x, 8. * q.y * uSize.z / uSize.y, 1.)); vec4 w = uM * vec4(l, 1.); vW = w.xyz; gl_Position = uVP * w; }`;
  const GLASS = `#version 300 es
  precision highp float; in vec2 vUv; in vec3 vW, vN; out vec4 o; uniform sampler2D uPic; uniform vec2 uCover, uPower; uniform vec3 uEye, uL, uBack;
  uniform float uTime, uLines, uCount, uNoise, uCells, uBand, uBend, uVig, uFlick, uSnow, uRain, uWob, uWhite, uBright, uGrain, uStripe;
  float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  void main(){
    vec2 c = vUv - .5; float r2 = dot(c, c); vec2 u = c * (1. + r2 * uBend); u.x += sin(vUv.y * 36. + uTime * 48.) * .05 * uWob; // drżenie
    u = u / max(uPower, vec2(.001)); float inside = step(abs(u.x), .5) * step(abs(u.y), .5); // wyłączanie: obraz ściśnięty do kreski
    vec2 q = u * uCover + .5; q.y = 1. - q.y; vec3 col = mix(uBack, mix(texture(uPic, q, -.8).rgb, vec3(1., .99, .95), uWhite), inside);
    float lum = dot(col, vec3(.2126, .7152, .0722)); vec3 rb = cos(6.28318 * (vec3((vW.x + vW.y * .5) * uStripe - uTime * .8) + vec3(0., .3333, .6667))) * .5 + .5; col = mix(col, rb * (lum * 1.4 + .12), uRain);
    float cell = h1(floor(vUv * vec2(uCells * 1.13, uCells)) + floor(uTime * 5.) * 7.7), fast = h1(floor(vUv * vec2(uCells * 1.15, uCells * .92)) + floor(uTime * 30.) * 3.1);
    col = mix(col, vec3(smoothstep(.15, .62, fast)) * vec3(1., 1.05, 1.1), uSnow); col *= uBright * (1. - r2 * uVig);
    float ph = vUv.y * uCount * 6.28318, band = (1. - smoothstep(0., .32, abs(fract(vUv.y + uTime * .28) - .5))) * uBand;
    col *= 1. + sin(ph) * uLines * (1. - smoothstep(1., 3.1416, fwidth(ph))) + sin(uTime * 57.) * uFlick - band; // gęste linie gasną, żeby nie było mory
    col += (cell - .5) * uNoise * 2. + .012;
    vec3 n = normalize(vN), V = normalize(uEye - vW); float fres = pow(1. - max(dot(n, V), 0.), 3.), sp = pow(max(dot(reflect(-V, n), normalize(uL + vec3(0., .25, .3))), 0.), 40.); col += vec3(.5, .42, .32) * fres * .35 + vec3(1., .86, .62) * sp * .1;
    float g = h1(gl_FragCoord.xy + floor(uTime * 24.) * 7.13); col = mix(col, mix(2. * col * g, 1. - 2. * (1. - col) * (1. - g), step(.5, col)), uGrain * .55);
    o = vec4(clamp(col, 0., 1.), 1.);
  }`;
  const DEPTH = `#version 300 es
  precision highp float; void main(){}`;

  const program = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); return { p, u: null }; };
  const use = (P) => {
    if (!P.u) {
      if (!gl.getProgramParameter(P.p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error("crtTerminal: shader się nie skompilował. " + gl.getAttachedShaders(P.p).map((s) => gl.getShaderInfoLog(s)).join("\n"));
      P.u = {}; const n = gl.getProgramParameter(P.p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(P.p, i).name; P.u[a.replace("[0]", "")] = gl.getUniformLocation(P.p, a); }
    }
    gl.useProgram(P.p); return P.u;
  };
  const texture = (unit, t, loc) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); };

  // ---------- zasoby karty ----------
  let P, items, room, quad, glassMesh, noiseTex, paperTex, shadowTex, shadowFbo, picTex;
  const L = norm([0.98, 0.82, 0.5]), lightVP = mul(ortho(4.2, 3, 0.5, 16), look(add([0.2, 0.7, -0.4], L, 8), [0.2, 0.7, -0.4]));
  function vao(data, layout) { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); const st = layout.reduce((x, y) => x + y, 0) * 4; let off = 0; layout.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, off); off += n * 4; }); return { a, n: (data.length * 4) / st }; }
  function setup() {
    P = { bake: program(FULL_V, BAKE), body: program(BODY_V, BODY), room: program(BODY_V, ROOM), glass: program(GLASS_V, GLASS), depth: program(BODY_V, DEPTH) };
    items = buildItems(); for (const it of items) { it.vao = vao(it.M.data(), [3, 3, 3, 2]); it.M = null; }
    const R = mesh(); R.use([1, 1, 1]); const n = [[0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1]], y = [0, 1, 0].concat(), yy = [y, y, y, y];
    R.quad([-9, -2, -2], [9, -2, -2], [9, 8, -2], [-9, 8, -2], n); const wall = 6;
    R.quad([-9, 0, 1.55], [9, 0, 1.55], [9, 0, -2], [-9, 0, -2], yy); R.quad([-9, -0.2, 1.55], [9, -0.2, 1.55], [9, 0, 1.55], [-9, 0, 1.55], n);
    room = vao(R.data(), [3, 3, 3, 2]); room.wall = wall;
    quad = vao(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1, 1, 0]), [3]);
    const g = [], N = 20; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) g.push((i + a) / N - 0.5, (j + b) / N - 0.5, 0);
    glassMesh = vao(new Float32Array(g), [3]);
    const bake = (kind, s) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, Math.log2(s) + 1, gl.RGBA8, s, s); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, s, s); gl.disable(gl.DEPTH_TEST); const u = use(P.bake); gl.uniform1f(u.uKind, kind); gl.bindVertexArray(quad.a); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.deleteFramebuffer(f); return t; };
    noiseTex = bake(0, 512); paperTex = bake(1, 1024);
    shadowTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
    for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    shadowFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0); gl.drawBuffers([gl.NONE]);
    picTex = pics.map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 12, 12, 255])); return t; });
    pics.forEach((p) => { p.dirty = true; p.key = ""; });
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  }
  function upload(i, src, w, h, time) {
    const pic = paint(i, src, w, h, time); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, picTex[i]);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); } catch (e) { if (!pics[i].warned) { pics[i].warned = true; console.warn("crtTerminal: przeglądarka nie pozwala użyć obrazu " + (i + 1) + " (inna domena bez CORS albo plik z dysku). Podaj płótno, data URI albo funkcję rysującą."); } pens[i] = null; pics[i].src = testCard(i + 1); return; }
    gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }

  // ---------- jedna klatka ----------
  const FOV = (35 * Math.PI) / 180; let W = 1, H = 1, last = 0, mouse = [0, 0]; const sway = [0, 0], swayV = [0, 0];
  const age = (n) => (fx[n] == null ? 1 : (clock - fx[n]) / LEN[n]); // 0..1 w trakcie efektu, od 1 koniec
  function power() { // [szerokość, wysokość, biel] w czasie wyłączenia
    const t = fx.off == null ? 9 : clock - fx.off; if (t >= 2) return [1, 1, 0];
    if (t < 0.25) { const k = t / 0.25; return [1, mix(1, 0.006, k * k * (3 - 2 * k)), ss(0, 0.6, k)]; }
    if (t < 0.45) return [mix(1, 0.02, ss(0.25, 0.45, t)), 0.006, 1];
    if (t < 1.05) return [0.02, t < 0.55 ? 0.006 : 0.0001, 1]; // ciemno
    if (t < 1.4) return [mix(0.02, 1, ss(1.05, 1.4, t)), 0.006, 1];
    const k = ss(1.4, 1.95, t); return [1, mix(0.006, 1, k), 1 - ss(0.35, 1, k)];
  }
  function render() {
    const w = root.clientWidth, h = root.clientHeight; if (w < 2 || h < 2 || gl.isContextLost()) return;
    const k = Math.min(window.devicePixelRatio || 1, o.maxDpr), cw = Math.round(w * k), ch = Math.round(h * k); W = w; H = h; if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    const grain = o.grain * clamp(canvas.height / 900, 0.45, 1); // na małym płótnie ziarno byłoby za grube
    const asp = W / H, S = Math.PI / 180, R = mul(pose(0, 0, -0.4, sway[1] * o.tilt * 0.35 * S, sway[0] * o.tilt * S), pose(0, 0, 0.4));
    items.forEach((it, i) => { it.seed = i * 1.37 + 0.4; it.at = it.pos; it.h = 0; it.m = pose(...it.pos, ...it.rot); if (it.tv != null || it.pos[2] < 0.35) it.m = mul(R, it.m); if (it.glass) { it.gm = mul(it.m, pose(it.glass.x, it.glass.y, -0.27)); it.gz = 0.075 * it.glass.h; } });
    const far = (Math.max(1, 0.97 / asp) * 3.35) / o.zoom, eye = [0.1 + sway[0] * 0.06, 1.06 - sway[1] * 0.04, 0.35 + far], at = [0.06, 0.83 + Math.max(0, 1 - asp) * 0.25, 0], VP = mul(persp(FOV, asp, 0.05, 40), look(eye, at));

    // treść: terminal przy zmianie, mruganiu kursora i nowej klatce znaku, boczne ekrany 20 razy na sekundę
    const blink = Math.floor((clock - lastKey) / 0.5), mk = o.mark ? Math.floor(clock / 0.25) : 0;
    if (screenDirty || blink !== lastBlink || mk !== lastMark || clock - hopAt < 0.5 || (hoverGlow > 0.02 && hoverGlow < 0.98)) { upload(0, null, TW, TH, clock); screenDirty = false; lastBlink = blink; lastMark = mk; }
    for (let i = 1; i < 5; i++) { const q = pics[i], it = items.find((x) => x.tv === i); if (!it) continue; const s = q.src, live = isFn(s) || s.tagName === "VIDEO" || s.tagName === "CANVAS" || (s.tagName === "IMG" && !q.done); if (s.tagName === "IMG" && s.complete) q.done = true; if (q.dirty || (live && !reduce && clock - q.last > 0.05)) { upload(i, s, Math.round((240 * it.glass.w) / it.glass.h), 240, clock); q.dirty = false; q.last = clock; } }

    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); let u = use(P.depth); gl.uniformMatrix4fv(u.uVP, false, lightVP); gl.uniform1fv(u.uKeys, keyDown); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
    for (const it of items) { gl.uniformMatrix4fv(u.uM, false, it.m); gl.bindVertexArray(it.vao.a); gl.drawArrays(gl.TRIANGLES, 0, it.vao.n); } gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0.035, 0.043, 0.043, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const light = (v) => { texture(4, noiseTex, v.uNoise); texture(5, shadowTex, v.uShadow); gl.uniformMatrix4fv(v.uVP, false, VP); gl.uniformMatrix4fv(v.uLVP, false, lightVP); gl.uniform3fv(v.uL, L); gl.uniform3fv(v.uEye, eye); gl.uniform1f(v.uGrain, grain); gl.uniform1f(v.uTime, clock); gl.uniform1f(v.uLit, 1); if (v.uKeys) gl.uniform1fv(v.uKeys, keyDown); };
    u = use(P.body); light(u);
    for (const it of items) { const s = it.tv != null; texture(6, s ? picTex[it.tv] : noiseTex, u.uPic); gl.uniform1f(u.uGlow, s ? 0.05 + (it.tv === 0 ? hoverGlow * 0.1 : 0) : 0); gl.uniform1f(u.uSeed, it.seed); if (s) gl.uniform4f(u.uGlass, it.glass.x, it.glass.y, it.glass.w, it.glass.h); gl.uniformMatrix4fv(u.uM, false, it.m); gl.bindVertexArray(it.vao.a); gl.drawArrays(gl.TRIANGLES, 0, it.vao.n); }
    u = use(P.room); light(u); texture(6, paperTex, u.uPaper); gl.uniformMatrix4fv(u.uM, false, pose(0, 0, 0)); gl.bindVertexArray(room.a);
    const foot = new Float32Array(64); items.filter((it) => it.foot).slice(0, 16).forEach((it, i) => foot.set([it.at[0], it.at[2] + (it.foot[2] || 0), it.foot[0] - 0.04, 99 + Math.min(0.49, it.foot[1] / 2)], i * 4)); gl.uniform4fv(u.uFoot, foot);
    gl.uniform1f(u.uKind, 0); gl.drawArrays(gl.TRIANGLES, 0, room.wall); gl.uniform1f(u.uKind, 1); gl.drawArrays(gl.TRIANGLES, room.wall, room.n - room.wall);

    u = use(P.glass); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uL, L); gl.uniform1f(u.uTime, reduce ? 0.3 : clock); gl.bindVertexArray(glassMesh.a);
    const a = age("rainbow") * 2, rain = a < 2 ? ss(0, 0.2, a) * (1 - ss(1.6, 2, a)) : 0, b = age("static"), snow = b < 1 ? 0.92 * (1 - ss(0.5, 1, b)) : 0, d = age("wobble"), wob = d < 1 ? Math.exp(-3.2 * d) * (1 - d) : 0, pw = power(), back = hex(o.screen).map((x) => x ** (1 / 2.2) * (pw[1] < 0.99 ? 0.72 : 1));
    for (const it of items) if (it.tv != null) {
      const g = it.glass, main = it.tv === 0; texture(0, picTex[it.tv], u.uPic); gl.uniformMatrix4fv(u.uM, false, it.gm); gl.uniform3f(u.uSize, g.w + 0.03, g.h + 0.03, it.gz); gl.uniform2f(u.uCover, 1, 1); gl.uniform2f(u.uPower, main ? pw[0] : 1, main ? pw[1] : 1); gl.uniform1f(u.uWhite, main ? pw[2] : 0); gl.uniform3fv(u.uBack, back);
      gl.uniform1f(u.uLines, o.scanlineStrength); gl.uniform1f(u.uCount, o.scanlines); gl.uniform1f(u.uNoise, o.noiseStrength); gl.uniform1f(u.uCells, o.noiseCells); gl.uniform1f(u.uBand, o.band); gl.uniform1f(u.uBend, o.distortion); gl.uniform1f(u.uVig, o.vignette); gl.uniform1f(u.uFlick, o.flicker); gl.uniform1f(u.uGrain, Math.min(1, grain * 2));
      gl.uniform1f(u.uRain, rain * (main ? 1 : 0.85)); gl.uniform1f(u.uStripe, main ? 4.4 : 7); gl.uniform1f(u.uSnow, snow); gl.uniform1f(u.uWob, main ? wob : 0); gl.uniform1f(u.uBright, main ? 1 + 0.12 * hoverGlow : 1); gl.drawArrays(gl.TRIANGLES, 0, glassMesh.n);
    }
  }

  // ---------- pętla i sprzątanie ----------
  const onMouse = (e) => { const r = root.getBoundingClientRect(); mouse = [clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1), clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1)]; const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; hovering = Math.abs(x) < r.height * 0.33 && Math.abs(y) < r.height * 0.33; };
  const step = (now) => {
    raf = 0; if (dead || gl.isContextLost()) return; const dt = clamp(last ? (now - last) / 1000 : 1 / 60, 0.001, 0.05); last = now; clock += dt;
    for (const k of [0, 1]) { swayV[k] += (9 * (Math.tanh(1.4 * mouse[k]) - sway[k]) - 2.7 * swayV[k]) * dt; sway[k] += swayV[k] * dt; }
    hoverGlow += ((hovering ? 1 : 0) - hoverGlow) * (1 - Math.exp(-16 * dt));
    for (let i = 0; i < KEYS.length; i++) { if (clock > keyUntil[i]) keyGoal[i] = 0; keyDown[i] += (keyGoal[i] - keyDown[i]) * (1 - Math.exp(-45 * dt)); }
    for (const n in fx) if (clock - fx[n] > LEN[n]) delete fx[n];
    render(); if (seen) raf = requestAnimationFrame(frame);
  };
  let queued = false; const once = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; if (!dead) { keyDown.fill(0); screenDirty = true; render(); } }); };
  if (reduce) still = once; else { frame = step; window.addEventListener("pointermove", onMouse, { passive: true }); }
  const ro = new ResizeObserver(wake); ro.observe(root);
  const io = new IntersectionObserver((en) => { seen = en[en.length - 1].isIntersecting; if (seen) wake(); else { cancelAnimationFrame(raf); raf = 0; last = 0; } }); io.observe(root);
  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; }, onBack = () => { setup(); screenDirty = true; last = 0; wake(); }; canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  setup(); wake(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { screenDirty = true; wake(); });
  return Object.assign(api, {
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener("pointermove", onMouse); canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); cleanInput();
    },
  });
}

if (typeof module !== "undefined" && module.exports) module.exports = { crtTerminal };
```

---

## Animacja 19: Tytuł rozmazywany palcem

**Co znajduje się na animacji:** Wielki biały napis w stopce zachowuje się jak mokra farba. Każde przejechanie kursorem lekko rozciera brzegi liter w stronę ruchu i zostawia ziarnisty, papierowy ślad. Rozmazanie zostaje na stałe i nakłada się przy każdym kolejnym ruchu.

**Jak to jest zrobione:** Napis jest trzymany w obrazie, który w każdym kroku sam z siebie pobiera kolor przesunięty w stronę ruchu kursora, ale tylko w miękkim kole wokół niego. Szum papieru sprawia, że ślad jest nierówny. Pod spodem zostaje 30% czystego napisu.

**Gdzie pasuje:** Napisy, Tło i kursor

**Parametry odczytane z oryginału:** Koło o promieniu 0,25 wysokości napisu, przesunięcie 0,02 na ruch, do 4 kroków na klatkę, pełna siła po 100 px drogi. Najmniej 0,3 czystego napisu zostaje zawsze, zanikanie rozmazania poza literami do 0,4 na klatkę. Ziarno papieru 25 px. Napis 514 na 146 px przy oknie 1440 na 900.

**Gotowy komponent:** `rozmazany-tytul.js` (jeden plik, bez zależności).

**Użycie:**

```html
<h2 id="tytul" style="font:italic 160px Georgia,serif;color:#fff;background:#090b0b;padding:90px;margin:0">Dobranoc</h2>
<script src="rozmazany-tytul.js"></script>
<script>smearTitle(document.getElementById("tytul"));</script>
```

**Kod pliku `rozmazany-tytul.js`:**

```js
/**
 * Rozmazany tytuł
 * Wielki napis zachowuje się jak mokra farba: każde przejechanie kursorem lekko rozciera brzegi liter i zostawia ziarnisty ślad.
 *
 * Użycie:
 *   <h2 id="tytul" style="font:italic 160px Georgia,serif;color:#fff;background:#090b0b;padding:90px;margin:0">Dobranoc</h2>
 *   <script src="rozmazany-tytul.js"></script>
 *   <script>smearTitle(document.getElementById("tytul"));</script>
 *
 * Napis zostaje w HTML (czytniki ekranu, SEO i zaznaczanie działają), tylko jego litery są przezroczyste, a na wierzchu leży
 * płótno WebGL2 z tym samym tekstem. Krój, rozmiar i kolor bierze z CSS. Płótno wystaje poza napis (opcje bleedX i bleedY),
 * więc wokół potrzebne jest wolne miejsce, a rodzic nie może mieć overflow: hidden tuż przy literach. Płótno nie łapie kliknięć.
 *
 * Efekt jest celowo delikatny: brzegi robią się miękkie i ziarniste, bez płynięcia. Najlepiej widać go na grubym lub dużym kroju
 * (powyżej 80 px) w dużym kontraście z tłem. Mocniej: strength: 0.05. Tak jak na stronie, z której pochodzi pomysł: strength: 0.02.
 *
 * Mechanizm: napis jest trzymany w obrazie, który przy każdym ruchu pobiera kolor przesunięty w stronę kursora, ale tylko w miękkim kole
 * wokół niego. Szum papieru sprawia, że ślad jest nierówny. Nic nie wraca samo: rozmazania się nakładają, a część czystego napisu (keep)
 * zostaje zawsze pod spodem. Pełne wyczyszczenie to clear(). Zmiana rozmiaru okna albo treści drukuje napis od nowa, bez śladów.
 *
 * Bez WebGL2 albo przy „ogranicz ruch” zostaje zwykły napis (funkcja zwraca wtedy null). Na telefonie działa przesuwanie palcem w poziomie.
 *
 * Zależności: brak. Jeden plik.
 */
function smearTitle(el, options) {
  const o = Object.assign(
    {
      strength: 0.03, // przesunięcie farby na jeden ruch, w wysokościach pisma
      radius: 0.25, // promień palca, w wysokościach pisma
      steps: 4, // najwięcej kroków na klatkę (gładkość przy szybkim ruchu)
      grain: 25, // wielkość ziarna papieru w px
      keep: 0.3, // ile czystego napisu zostaje zawsze (0 do 1)
      fade: 0.4, // największe zanikanie rozmazania poza literami na jedną klatkę
      fullStroke: 100, // po ilu px drogi zanikanie jest pełne
      bleedX: 0.5, // margines płótna na boki, w wysokościach napisu
      bleedY: 0.6, // margines płótna w górę i w dół
      clearTime: 0.9, // czas czyszczenia w sekundach
      maxDpr: 2, // górna granica gęstości obrazu
    },
    options || {}
  );
  if (!el) { console.warn("smearTitle: nie ma elementu z napisem."); return null; }
  if (!el.textContent.trim()) console.warn("smearTitle: element jest pusty, nie ma czego rozmazywać.");
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = !reduce && canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;

  // ---------- płótno nad napisem ----------
  const old = { position: el.style.position, fill: el.style.webkitTextFillColor };
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  Object.assign(canvas.style, { position: "absolute", pointerEvents: "none", maxWidth: "none" });
  canvas.setAttribute("aria-hidden", "true"); el.appendChild(canvas);

  // ---------- shadery ----------
  const VERT = `#version 300 es
  in vec2 p; out vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  // Jeden krok palca: farba przesunięta wzdłuż ruchu, zanikanie poza literami, pod spodem czysty napis
  const STEP = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uPaint, uWord; uniform vec2 uDir, uAt, uSize; uniform float uRadius, uPush, uGrain, uKeep, uFade, uLost, uClear;
  float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
  void main(){
    vec2 asp = vec2(uSize.x / uSize.y, 1.), q = vUv * asp; float d = length(q - uAt * asp), hand = smoothstep(uRadius, 0., d), speck = h1(floor(gl_FragCoord.xy) + 3.);
    vec2 g = q * uSize.y / uGrain; float paper = 0., a = .5; for (int i = 0; i < 4; i++) { float n = vn(g); paper += n * n * a; g = mat2(.8776, .4794, -.4794, .8776) * g * 2. + 100.; a *= .5; }
    vec4 word = texture(uWord, vUv), was = texture(uPaint, vUv), moved = texture(uPaint, vUv - uDir / asp * hand * uPush * (speck + .5) * paper);
    vec4 c = mix(was, moved, clamp(moved.a, 0., 1.)); // farba tylko się rozciąga, puste miejsce jej nie zdejmuje
    c = max(c, was * word.a * .9965); // środek liter ściera się znacznie wolniej niż brzegi
    float lost = clamp(smoothstep(uRadius, uRadius * .75, d), 0., 1.) * (1. - word.a) * min(uLost * (speck + 1.), uFade);
    o = mix(max(c * (1. - min(lost, 1.)), word * uKeep), word, uClear);
  }`;
  const SHOW = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uPaint; void main(){ vec2 e = min(vUv, 1. - vUv); o = texture(uPaint, vUv) * smoothstep(0., .08, e.x) * smoothstep(0., .1, e.y); }`;
  const program = (fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("smearTitle: " + gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; };

  let step, show, word, paint, rel = 1, W = 1, H = 1, left = 0, top = 0;
  const blank = (w, h, src) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (src) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const target = (w, h) => { const tex = blank(w, h), fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); return { tex, fbo }; };
  function setup() {
    step = program(STEP); show = program(SHOW); word = null; paint = null;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }

  // ---------- napis przepisany z HTML na płótno, słowo po słowie ----------
  const pen = document.createElement("canvas").getContext("2d");
  function print() {
    if (gl.isContextLost()) return;
    const box = el.getBoundingClientRect(), words = [], range = document.createRange(), walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) for (const m of node.data.matchAll(/\S+/g)) { range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length); const r = range.getClientRects()[0]; if (r) words.push({ t: m[0], r, cs: getComputedStyle(node.parentElement) }); }
    if (!words.length || box.width < 2) return;
    const x0 = Math.min(...words.map((w) => w.r.left)), x1 = Math.max(...words.map((w) => w.r.right)), y0 = Math.min(...words.map((w) => w.r.top)), y1 = Math.max(...words.map((w) => w.r.bottom)), size = parseFloat(words[0].cs.fontSize);
    const px = o.bleedX * size, py = o.bleedY * size * 0.6, dpr = Math.min(window.devicePixelRatio || 1, o.maxDpr, 4096 / (x1 - x0 + 2 * px)); left = x0 - box.left - px; top = y0 - box.top - py; W = x1 - x0 + 2 * px; H = y1 - y0 + 2 * py; rel = size / H;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); Object.assign(canvas.style, { width: W + "px", height: H + "px", left: left - el.clientLeft + "px", top: top - el.clientTop + "px" });
    el.style.webkitTextFillColor = old.fill; pen.canvas.width = canvas.width; pen.canvas.height = canvas.height; pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.textBaseline = "alphabetic";
    for (const { t, r, cs } of words) {
      pen.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; if ("letterSpacing" in pen) pen.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing; pen.fillStyle = cs.color;
      const s = cs.textTransform === "uppercase" ? t.toUpperCase() : cs.textTransform === "lowercase" ? t.toLowerCase() : t, m = pen.measureText(s), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent; pen.fillText(s, r.left - box.left - left, r.top - box.top - top + (r.height - up - down) / 2 + up);
    }
    if (word) { gl.deleteTexture(word); paint.forEach((q) => { gl.deleteTexture(q.tex); gl.deleteFramebuffer(q.fbo); }); }
    word = blank(0, 0, pen.canvas); paint = [target(canvas.width, canvas.height), target(canvas.width, canvas.height)]; brush([0, 0], [-9, -9], 0, 0, 1); draw(); el.style.webkitTextFillColor = "transparent";
  }
  function brush(dir, at, push, lost, clear) {
    gl.useProgram(step.p); const u = step.u; gl.bindFramebuffer(gl.FRAMEBUFFER, paint[1].fbo); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, paint[0].tex); gl.uniform1i(u.uPaint, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, word); gl.uniform1i(u.uWord, 1);
    gl.uniform2f(u.uDir, dir[0], dir[1]); gl.uniform2f(u.uAt, at[0], at[1]); gl.uniform2f(u.uSize, W, H); gl.uniform1f(u.uRadius, o.radius * rel); gl.uniform1f(u.uPush, push * rel); gl.uniform1f(u.uGrain, o.grain); gl.uniform1f(u.uKeep, o.keep); gl.uniform1f(u.uFade, o.fade); gl.uniform1f(u.uLost, lost); gl.uniform1f(u.uClear, clear);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); paint.reverse();
  }
  function draw() { gl.useProgram(show.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, paint[0].tex); gl.uniform1i(show.u.uPaint, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

  // ---------- kursor i pętla: liczy się tylko wtedy, gdy coś się rusza ----------
  let raf = 0, seen = true, mouse = null, prev = null, clearing = 0, last = 0, dead = false;
  function frame(now) {
    raf = 0; if (dead || !paint || gl.isContextLost()) return; const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
    if (mouse && prev) {
      const dx = mouse[0] - prev[0], dy = mouse[1] - prev[1], way = Math.hypot(dx, dy);
      if (way > 0.2) { const n = Math.max(1, Math.min(o.steps, Math.ceil(way / (o.radius * rel * H * 0.5)))); for (let i = 1; i <= n; i++) brush([dx / way, -dy / way], [(prev[0] + (dx * i) / n) / W, 1 - (prev[1] + (dy * i) / n) / H], (o.strength / n) * Math.min(1, 0.25 + way / 24), way / n / o.fullStroke, 0); }
      prev = mouse; mouse = null;
    }
    if (clearing > 0) { clearing -= dt; brush([0, 0], [-9, -9], 0, 0, clearing <= 0 ? 1 : 1 - Math.exp((-dt * 5) / o.clearTime)); }
    draw(); if (clearing > 0 || mouse) wake(); else last = 0;
  }
  function wake() { if (!raf && seen && !dead) raf = requestAnimationFrame(frame); }
  const onMove = (e) => { const r = canvas.getBoundingClientRect(), p = [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height], R = o.radius * rel * H; if (p[0] < -R || p[1] < -R || p[0] > W + R || p[1] > H + R) { prev = mouse = null; return; } if (!prev) prev = p; mouse = p; wake(); };
  window.addEventListener("pointermove", onMove, { passive: true });
  let width = 0; const ro = new ResizeObserver(() => { const r = el.getBoundingClientRect(), key = r.width + r.height * 7919; if (key !== width) { width = key; print(); } }); ro.observe(el);
  const io = new IntersectionObserver((en) => { seen = en[en.length - 1].isIntersecting; if (seen) wake(); }); io.observe(el);
  const mo = new MutationObserver((list) => { if (list.some((m) => m.target !== canvas && ![...m.addedNodes, ...m.removedNodes].includes(canvas))) { if (!canvas.isConnected) el.appendChild(canvas); print(); } }); mo.observe(el, { childList: true, characterData: true, subtree: true });
  const onLost = (e) => { e.preventDefault(); el.style.webkitTextFillColor = old.fill; }, onBack = () => { setup(); print(); }; canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  setup(); print(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) print(); });

  return {
    clear() { clearing = o.clearTime; wake(); }, // zetrzyj wszystkie ślady
    redraw: print, // po zmianie CSS napisu
    set(next) { Object.assign(o, next); }, // np. { strength: 0.05 }
    destroy() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect(); window.removeEventListener("pointermove", onMove); canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack);
      const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove(); el.style.position = old.position; el.style.webkitTextFillColor = old.fill;
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { smearTitle };
```

---

## Animacja 20: Liście spadające nad stroną

**Co znajduje się na animacji:** Nad treścią strony co kilka sekund przelatuje jeden albo dwa liście. Kołyszą się, zwijają, a na stronie błędu rzucają miękki cień na tekst. Kursor je odpycha, a szybki ruch potrafi je podkręcić.

**Jak to jest zrobione:** Przezroczyste płótno leży nad całą stroną i nie łapie kliknięć. Każdy liść ma własną prędkość, wahanie i losowy wiatr, a kursor w pobliżu dodaje mu pęd, który powoli gaśnie. Cień to ten sam liść odbity w bok, narysowany do osobnego obrazu.

**Gdzie pasuje:** Tło i kursor, Ilustracje i ikony

**Parametry odczytane z oryginału:** Pierwszy liść po 2,5 s, następne co 7 do 13 s, co czwarty raz w parze po 0,6 do 1,6 s, najwyżej 3 naraz. Długość od 110 do 170 px, spadanie od 110 do 160 px na sekundę, wahanie od 30 do 80 px, wiatr od 70 do 160 px na sekundę. Kursor działa w promieniu połowy liścia i 75 px, do 1100 px na sekundę. Cień #5a3a1e, krycie 0,22.

**Gotowy komponent:** `liscie-nad-strona.js` (jeden plik, bez zależności).

**Użycie:**

```html
<main>Zwykła treść strony, nic w niej nie zmieniasz.</main>
<script src="liscie-nad-strona.js"></script>
<script>fallingLeaves();</script>
```

**Kod pliku `liscie-nad-strona.js`:**

```js
/**
 * Liście nad stroną
 * Co kilka sekund nad treścią strony przelatuje jeden albo dwa liście. Kołyszą się, zwijają i rzucają miękki cień,
 * a kursor je odpycha i podkręca.
 *
 * Użycie:
 *   <main>Zwykła treść strony, nic w niej nie zmieniasz.</main>
 *   <script src="liscie-nad-strona.js"></script>
 *   <script>fallingLeaves();</script>
 *
 * Płótno leży na stałe nad całym oknem (position: fixed), jest przezroczyste i nie łapie kliknięć, więc linki i pola działają normalnie.
 * Jeden raz na stronę wystarczy. Opcja `beside` z selektorem kolumny tekstu (np. beside: "main") wpuszcza liście tylko na marginesy obok niej,
 * a gdy na marginesach nie ma miejsca (telefon), liście nie startują. Domyślnie lecą wszędzie.
 * Na ciemnej stronie ustaw dim: 0.4. `density` większe od 1 zamienia pojedyncze liście w stały opad (np. 20 liści naraz).
 * Opcja `ground` pozwala liściom osiąść przy dolnej krawędzi okna na 2 do 5 sekund.
 * Bez WebGL2 i przy „ogranicz ruch” nic się nie pokazuje. Gdy karta jest ukryta albo nie leci żaden liść, komponent nic nie rysuje.
 *
 * Mechanizm: 1 jednostka sceny to 1 px strony. Każdy liść ma własną prędkość, wahanie i losowy wiatr, a kursor w pobliżu dodaje mu pęd,
 * który powoli gaśnie. Cień to ten sam liść rzucony w bok i narysowany do osobnego obrazu, żeby cienie nie ciemniały na sobie.
 *
 * Zależności: brak. Jeden plik, jeden kontekst WebGL. Liście są malowane kodem, bez plików graficznych.
 */
function fallingLeaves(options) {
  const o = Object.assign(
    {
      first: 2.5, // pierwszy liść po tylu sekundach
      every: [7, 13], // odstęp między startami w sekundach
      pair: 0.25, // jak często leci drugi zaraz za pierwszym
      pairGap: [0.6, 1.6], // o ile później
      max: 3, // najwięcej liści naraz
      density: 1, // mnożnik liczby liści i częstości startów
      length: [110, 170], // długość liścia w px
      fall: [110, 160], // spadanie w px na sekundę
      sway: [30, 80], // wahanie na boki w px
      wind: [70, 160], // wiatr w px na sekundę, w losową stronę przy każdym starcie
      beside: null, // selektor kolumny tekstu: liście tylko obok niej
      cursor: true, // odpychanie kursorem
      reach: 75, // zapas zasięgu kursora w px (do połowy liścia)
      push: 2500, // siła odpychania
      shadow: true, // cień na stronie
      shadowColor: "#5a3a1e",
      shadowOpacity: 0.22,
      dim: 1, // jasność liści, 0.4 dla ciemnej strony
      ground: false, // osiadanie przy dolnej krawędzi okna
      zIndex: 50, // warstwa płótna
      colors: [ // sześć liści: jasny, średni i ciemny ton oraz nerwy
        ["#fa3322", "#ee1c1c", "#c80f1c", "#7d0a16"], ["#ffc23a", "#ffa11e", "#f07a14", "#a8560f"], ["#fb7420", "#ee4416", "#cf2414", "#7a180d"],
        ["#dc2032", "#c01226", "#970f22", "#580812"], ["#ffb52e", "#fb8c1a", "#e2520f", "#97380d"], ["#ff8a22", "#ec4d18", "#c21a16", "#6d120d"]],
    },
    options || {}
  );
  const nothing = { spawn() {}, destroy() {} };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return nothing;
  const canvas = document.createElement("canvas"), gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return nothing;
  if (o.beside && !document.querySelector(o.beside)) console.warn("liscie-nad-strona: nie ma elementu " + o.beside + " z opcji beside, liście polecą wszędzie.");
  let st = document.getElementById("fleaf-style");
  if (!st) { st = document.createElement("style"); st.id = "fleaf-style"; st.dataset.uses = "0"; st.textContent = ":where(.fleaf-canvas){position:fixed;inset:0;width:100%;height:100%;display:block;pointer-events:none}"; document.head.insertBefore(st, document.head.firstChild); }
  st.dataset.uses = +st.dataset.uses + 1; canvas.className = "fleaf-canvas"; canvas.style.zIndex = o.zIndex; canvas.setAttribute("aria-hidden", "true"); document.body.appendChild(canvas);

  // Sześć malowanych liści (3 na 2), liczonych raz na karcie graficznej do jednej tekstury z mipmapami.
  const BEND = `
    // wygięcie blaszki: kołyska, zwijanie boków kątem curl i falowanie wzdłuż (ph to faza)
    vec3 blade(vec2 p, float curl, float ph){ float x = p.x * .50, y = p.y;
      float wave = (y * y * 4. * sin(ph) + sin(y * 3.5 + ph * 1.3) * .35) * .16;
      return vec3(x * cos(curl), y, x * x * .25 * 4. + sqrt(x * x + .002) * sin(curl) + wave); }
    vec3 bladeN(vec2 p, float curl, float ph){ vec3 a = blade(p, curl, ph); return normalize(cross(blade(p + vec2(.04, 0.), curl, ph) - a, blade(p + vec2(0., .04), curl, ph) - a)); }
    mat3 rx(float a){ float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
    mat3 ry(float a){ float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
    mat3 rz(float a){ float c = cos(a), s = sin(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }`;
  const SHADE = `
    vec3 shade(vec3 c, vec3 N, bool front){ vec3 L = normalize(vec3(-.42, .70, .60)); if (!front) N = -N;       // światło z dwóch stron, tył prześwituje
      c *= mix(.80, 1.20, smoothstep(-.3, .8, dot(N, L))) * (1. + .34 * smoothstep(0., 1., dot(-N, L)));
      if (!front) c = mix(vec3(dot(c, vec3(.299, .587, .114))), c, .88) * vec3(1.03, .93, .86); return c; }`;
  function paintAtlas(gl, prog, colors) {
    const PAINT = `#version 300 es
    precision highp float; out vec4 o; uniform vec2 uRes; uniform vec3 uK[24]; uniform vec4 uSh[6];
    float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
        return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y) * 2. - 1.; }
      float fbm(vec2 p, int n){ float a = .5, s = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s; }
    // Liść: uv.x w poprzek (0..1), uv.y od ogonka (0) do czubka (1). Zwraca kolor i krycie.
      // s: ziarno losowe, k0..k2: jasny, średni i ciemny ton, kv: nerwy, sh: (szerokość, ząbki, liczba ząbków, udział jasnego tonu)
      vec4 leaf(vec2 uv, float s, vec3 k0, vec3 k1, vec3 k2, vec3 kv, vec4 sh, float px){
        const float STEM = .14;
        float t = (uv.y - STEM) / (1. - STEM);                    // 0 u nasady blaszki, 1 na czubku
        float mid = .012 * sin(t * 5. + s) + .02 * (1. - t) * t;    // nerw główny jest lekko wygięty
        float x = uv.x - .5 - mid, side = x < 0. ? -1. : 1., a = abs(x) * 2.;
        float rnd = hash(vec2(s, side + 3.));
        // obrys: jajowaty, zwężony przy nasadzie, z wyciągniętym czubkiem
        float tt = clamp(t, 0., 1.);
        float w = pow(sin(3.14159 * pow(tt, .70)), .66) * mix(.35, 1., smoothstep(-.03, .13, tt)) * mix(1., mix(.26, 1., smoothstep(1., .80, tt)), .80);
        w *= sh.x * (1. + .06 * sin(tt * 9. + s * 3. + side));
        w += .012 * smoothstep(1., .97, tt);
        // ząbki: pochylone ku czubkowi, duże i drobne, każdy trochę inny
        float ts = tt - a * .10;
        float n1 = sh.z, p1 = ts * n1 + rnd * 7. + .35 * noise(vec2(tt * 9., s + side * 4.));
        float c1 = floor(p1), f1 = p1 - c1, h1 = hash(vec2(c1, s * 1.7 + side));
        float n2 = sh.z * 2.7, p2 = ts * n2 + rnd * 3., c2 = floor(p2), f2 = p2 - c2, h2 = hash(vec2(c2, s + side * 2.));
        float edge = smoothstep(.02, .2, tt) * smoothstep(1., .9, tt);
        float saw1 = pow(f1, 1.4) * smoothstep(1., .93, f1), saw2 = pow(f2, 1.3) * smoothstep(1., .9, f2);
        w += edge * sh.y * (saw1 * (.45 + .75 * h1) - .45 + saw2 * (.35 + .45 * h2)) * mix(.55, 1., smoothstep(.0, .35, tt));
        float tear = step(.9, h1) * smoothstep(.5, .0, abs(f1 - .1)) * edge; // co któryś ząbek głębiej naddarty
        w -= tear * sh.y * 1.1;
        float al = smoothstep(px, -px, a - w) * step(0., t) * step(t, 1.);

        // nerwy boczne: ruszają z nerwu głównego i uginają się ku czubkowi
        float rel = a / max(w, .02);
        float N = 7.5;
        float g = a * .30 + a * a * .20;                             // o ile nerw jest dalej niż miejsce, z którego wyszedł
        float org = t - g + .012 * noise(vec2(a * 9. + s, t * 6. + side * 9.));
        float vi = org * N + rnd * .7, vc = floor(vi), vf = vi - vc;
        float vd = abs(vf - .5) / N * .78;
        float alive = step(.03, org) * step(org, .86);
        float lat = smoothstep(.0052 * (1. - rel * .75) + px, .0008, vd) * alive * (1. - smoothstep(.62, .96, rel));
        // cienkie odnogi między nerwami
        float bi = (t - g * .4) * N * 3.1 + a * 7. * side, bd = abs(fract(bi + .3 * noise(vec2(t * 30., a * 24.))) - .5);
        float sub = smoothstep(.06, .0, bd) * smoothstep(.1, .3, rel) * (1. - smoothstep(.8, 1., rel)) * .35;
        float mw = mix(.017, .0035, tt), mainV = smoothstep(mw + px, mw * .35, a) * step(0., t);

        // plamy barw: szum rozciągnięty wzdłuż nerwów, z poszarpanym, pędzlowym brzegiem
        vec2 q = vec2(vi * .62, a * 1.9 + side * 5.);
        float jag = .17 * noise(uv * vec2(11., 19.) + s) + .085 * noise(uv * vec2(29., 54.)) + .05 * noise(uv * vec2(70., 130.));
        float cell = hash(vec2(vc, side * 7. + s)) * 2. - 1.;
        float f = .95 * noise(q * vec2(1., 1.1) + s * 11.) + .30 * cell + .4 * noise(vec2(t * 3. + s * 5., side * 2. + rel)) + jag;
        float rim = smoothstep(.35, 1.05, rel + jag * .8) * .75 + smoothstep(.34, .0, t) * .55 * smoothstep(.0, .5, rel);
        float light = f * .75 + (rim - .42) + (sh.w - .5) * 2.;
        vec3 c = mix(k2, k1, smoothstep(-.20, -.17, light));
        c = mix(c, k0, smoothstep(.30, .33, light));
        c = mix(c, mix(k1, k2, .45), smoothstep(-.42, -.40, light) * (1. - smoothstep(-.24, -.21, light)) * .55); // ton pośredni przy szwie
        // wewnątrz plam: przejście ku nerwom, prześwity między nerwami i drobne ziarno farby
        float glow = sin(clamp(vf, 0., 1.) * 3.1416);
        c *= .90 + .13 * glow * smoothstep(.02, .3, rel);
        c = mix(c, c * vec3(1.10, 1.16, 1.12) + vec3(.035, .02, 0.), smoothstep(.15, .7, noise(uv * vec2(17., 26.) + s * 3.)) * .55);
        c *= 1. + .05 * noise(uv * vec2(140., 260.)) + .035 * noise(vec2(vi * 40., rel * 5.));
        c *= mix(1., .80, smoothstep(.35, .0, rel) * smoothstep(1.1, .2, t) * .5);
        c = mix(c, kv, clamp(lat * .62 + sub * .30, 0., 1.));
        c = mix(c, kv * 1.5, smoothstep(.022, .008, abs(vd - .009)) * lat * .2);
        c = mix(c, kv, mainV * .92);
        c *= 1. - .16 * smoothstep(.90, 1.0, rel);

        // ogonek
        float sx = uv.x - .5 - .012 * sin(s) + .10 * pow(max(0., STEM - uv.y) / STEM, 1.7) * (hash(vec2(s, 2.)) > .5 ? 1. : -1.);
        float sw = mix(.0045, .0088, smoothstep(0., STEM, uv.y)) + .004 * smoothstep(.02, .0, uv.y);
        float st = smoothstep(px * .5 + .001, -px * .5, abs(sx) - sw) * step(.004, uv.y) * step(uv.y, STEM + .02);
        c = mix(c, kv * (1.05 + .8 * smoothstep(-sw, sw, -sx)), st * (1. - al));
        return vec4(clamp(c, 0., 1.), max(al, st));
      }
    void main(){ vec4 s = vec4(0.);
      for (int k = 0; k < 4; k++) { vec2 f = (gl_FragCoord.xy + (vec2(k & 1, k >> 1) - .5) * .5) / uRes * vec2(3., 2.); ivec2 c = ivec2(floor(f)); int i = clamp(c.x + c.y * 3, 0, 5); vec2 uv = (fract(f) - .5) * 1.04 + .5;
        vec4 q = leaf(uv, float(i) * 3.1 + 1.3, uK[i * 4], uK[i * 4 + 1], uK[i * 4 + 2], uK[i * 4 + 3], uSh[i], 3. / uRes.x); s += vec4(q.rgb * q.a, q.a); }
      o = s / 4.; }`;
    const FULL = "#version 300 es\nvoid main(){ vec2 a = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(a * 2. - 1., 0., 1.); }";
    const w = 3 * 400, h = 2 * 768, p = prog(FULL, PAINT), t = gl.createTexture(), fb = gl.createFramebuffer(), hex = (q) => { const n = parseInt(q.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.useProgram(p.p);
    gl.uniform2f(p.u.uRes, w, h); gl.uniform3fv(p.u.uK, colors.flat().flatMap(hex)); gl.uniform4fv(p.u.uSh, [[0.84, 0.03, 20, 0.45], [0.72, 0.022, 26, 0.52], [0.88, 0.05, 17, 0.55], [0.66, 0.02, 28, 0.42], [0.80, 0.04, 19, 0.5], [0.92, 0.06, 15, 0.48]].flat());
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteProgram(p.p); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); return t;
  }
  function leafMesh(gl, nx, ny) { // siatka jednego liścia, x i y od -0,5 do 0,5
    const v = [], ix = []; for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) v.push(x / nx - 0.5, y / ny - 0.5);
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x, b = a + 1, c = a + nx + 1; ix.push(a, b, c, b, c + 1, c); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); return ix.length;
  }
  function linker(gl) { // kompilacja shaderów i adresy uniformów
    const comp = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
    return (v, f) => { const p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, v)); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, "p"); gl.bindAttribLocation(p, 1, "aA"); gl.bindAttribLocation(p, 2, "aB"); gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace("[0]", "")] = gl.getUniformLocation(p, a); } return { p, u }; };
  }

  const VERT = `#version 300 es
  precision highp float; in vec2 p; out vec2 vUv; out vec3 vN; uniform vec2 uView; uniform vec4 uPos; uniform vec3 uRotA; uniform vec4 uForm; uniform float uCast;${BEND}
  void main(){ vec3 q = blade(p, uForm.x, uForm.y), n = bladeN(p, uForm.x, uForm.y); q.x *= uForm.z / .50; vUv = p + .5;
    mat3 R = rz(uRotA.z) * ry(uRotA.y) * rx(uRotA.x); vec3 w = R * q * uPos.w; vN = R * n;
    if (uCast > 0.) { float h = w.z + uCast; w = vec3(w.x + .30 * h, w.y - .45 * h, 0.); }                      // cień: rzut na stronę z góry po lewej
    w.xy += uPos.xy; float D = uView.y * 1.6;                                                             // kamera tak daleko, żeby 1 jednostka była 1 px
    gl_Position = vec4((w.xy / uView * 2. + vec2(-1., 1.)) * 1., 0., 1.); float k = D / (D - w.z); vec2 c = uPos.xy / uView * 2. + vec2(-1., 1.); gl_Position.xy = c + (gl_Position.xy - c) * k; }`;
  const LEAF = `#version 300 es
  precision highp float; in vec2 vUv; in vec3 vN; out vec4 o; uniform sampler2D uAtlas; uniform float uKind, uCast, uDim, uAlpha;${SHADE}
  void main(){ vec4 t = texture(uAtlas, (vUv + vec2(mod(uKind, 3.), floor(uKind / 3.))) / vec2(3., 2.), uCast > 0. ? 1.5 + uCast * .012 : -.6);
    if (uCast > 0.) { o = vec4(t.a * uAlpha); return; } if (t.a < .02) discard;
    float a = clamp((t.a - .5) / max(fwidth(t.a), .02) + .5, 0., 1.) * uAlpha; vec3 c = shade(t.rgb / t.a, normalize(vN), gl_FrontFacing) * uDim; o = vec4(c * a, a); }`;
  const FULL = `#version 300 es
  out vec2 vUv; void main(){ vec2 a = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vUv = a; gl_Position = vec4(a * 2. - 1., 0., 1.); }`;
  const SHADOW = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uMask; uniform vec4 uTint; uniform vec2 uTexel;
  void main(){ float a = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) a += texture(uMask, vUv + vec2(x, y) * uTexel * 1.6).r * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.); a = a / 16. * uTint.a; o = vec4(uTint.rgb * a, a); }`;

  let P, atlas, count = 0, mask = null, fbo = null, W = 1, H = 1, k = 1, MW = 1, MH = 1; const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  function initGL() { const prog = linker(gl); atlas = paintAtlas(gl, prog, o.colors); P = { leaf: prog(VERT, LEAF), shadow: prog(FULL, SHADOW) }; count = leafMesh(gl, 8, 20); mask = gl.createTexture(); fbo = gl.createFramebuffer(); size(); }
  function size() {
    W = innerWidth; H = innerHeight; k = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); if (gl.isContextLost()) return;
    MW = Math.max(1, canvas.width >> 1); MH = Math.max(1, canvas.height >> 1); gl.bindTexture(gl.TEXTURE_2D, mask); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, MW, MH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); wake();
  }

  // ---------- liście: narodziny i ruch ----------
  const rnd = (a, b) => a + (b - a) * Math.random(), leaves = []; let kind = (Math.random() * 6) | 0, gust = 0, nextAt = o.first, later = [], clock = 0, timer = 0;
  const limit = () => Math.max(1, Math.round(o.max * o.density));
  function lane() { // gdzie wolno zacząć: cała szerokość albo margines obok kolumny
    const el = o.beside && document.querySelector(o.beside); if (!el) return [0, W];
    const r = el.getBoundingClientRect(), L = [0, r.left], R = [r.right, W], ok = [L, R].filter((q) => q[1] - q[0] > 120); return ok.length ? ok[(Math.random() * ok.length) | 0] : null;
  }
  function spawn(x, y) {
    if (leaves.length >= limit()) return; const q = lane(); if (!q) return; const len = rnd(...o.length), t = Math.random() < 0.5 ? -1 : 1, w = o.beside ? 0.25 : 1;
    kind = (kind + 1 + ((Math.random() * 5) | 0)) % 6; const drift = (gust * w || 0) + rnd(-20, 20), fall = rnd(...o.fall), over = (H / fall) * drift; // start tak, żeby liść przeciął środek ekranu, a nie uciekł bokiem
    leaves.push({ x: x != null ? x : o.beside ? rnd(q[0] + 30, q[1] - 30) : rnd(q[0] - Math.max(0, over) * 0.7, q[1] - Math.min(0, over) * 0.7), y: y != null ? -y : len * 0.8, len, wide: rnd(0.43, 0.54), fall, drift, sway: rnd(...o.sway), rate: rnd(1, 1.8), f: Math.random() * 6.283, t: 0, vx: 0, vy: 0, spin: 0, turn: Math.random() * 6.283 * t, h: rnd(30, 80), kind, a: 1, rest: 0 });
    wake();
  }
  function plan() { // wywoływane przez zegar, także gdy nic nie leci
    clearTimeout(timer); if (dead || document.hidden) return; const now = performance.now() / 1000; if (!clock) clock = now; const el = now - clock;
    later = later.filter((t) => { if (el < t) return true; spawn(); return false; });
    if (el >= nextAt) { gust = rnd(...o.wind) * (Math.random() < 0.5 ? -1 : 1); spawn(); if (Math.random() < o.pair) later.push(el + rnd(...o.pairGap)); nextAt = el + rnd(...o.every) / Math.max(0.1, o.density); }
    timer = setTimeout(plan, Math.max(60, (Math.min(nextAt, ...later) - el) * 1000));
  }

  // ---------- kursor ----------
  let mx = -9999, my = 0, mvx = 0, mvy = 0, px = null, py = 0, touched = 0;
  const onMove = (e) => { mx = e.clientX; my = e.clientY; if (px === null) { px = mx; py = my; } touched = performance.now(); }, onOut = (e) => { if (!e.relatedTarget) { mx = -9999; px = null; mvx = mvy = 0; } };
  function step(dt) {
    if (px !== null) { const s = 1 - Math.exp(-18 * dt), lim = (v) => Math.max(-2400, Math.min(2400, v)); mvx += (lim((mx - px) / dt) - mvx) * s; mvy += (lim((my - py) / dt) - mvy) * s; px = mx; py = my; }
    for (let i = leaves.length - 1; i >= 0; i--) {
      const l = leaves[i]; l.t += dt; const sx = Math.sin(l.f + l.t * l.rate) * l.sway, cx = l.x + sx, cy = -l.y;
      if (o.cursor && mx > -9000) { const r = l.len / 2 + o.reach, dx = cx - mx, dy = cy - my, d = Math.hypot(dx, dy);
        if (d < r) { let w = 1 - d / r; w = w * w * (3 - 2 * w); const n = Math.max(d, 1); l.vx += ((dx / n) * o.push + 7 * mvx) * w * dt; l.vy += ((dy / n) * o.push + 7 * mvy) * w * dt; const v = Math.hypot(l.vx, l.vy); if (v > 1100) { l.vx *= 1100 / v; l.vy *= 1100 / v; }
          l.spin += (0.015 * w * dt * 60 * (dx * mvy - dy * mvx)) / r / 60; l.spin = Math.max(-9, Math.min(9, l.spin)); if (l.rest) l.rest = 0; } }
      const g = Math.exp(-0.9 * dt); l.vx *= g; l.vy *= g; l.spin *= g; l.turn -= l.spin * dt;
      const floor = o.ground && -l.y > H - l.len * 0.16 && Math.abs(l.vy) < 60;
      if (floor) { if (!l.rest) l.rest = l.t + rnd(2, 5); l.f -= l.rate * dt; if (l.t > l.rest) l.a -= dt * 1.5; } else { l.x += (l.drift + l.vx) * dt; l.y -= (l.fall + l.vy) * dt; }
      if (-l.y > H + l.len * 1.3 || l.y > l.len * 6 || l.x < -W * 1.2 || l.x > W * 2.2 || l.a <= 0) leaves.splice(i, 1);
    }
  }

  // ---------- rysowanie ----------
  function one(l, cast) {
    const u = P.leaf.u; gl.uniform4f(u.uPos, l.x + Math.sin(l.f + l.t * l.rate) * l.sway, l.y, 0, l.len * 1.12); gl.uniform3f(u.uRotA, -0.35 + (l.rest ? 0.2 : 0.35 * Math.sin(l.t * 0.9 + l.f)), 0.55 * Math.sin(l.t * l.rate * 0.8 + l.f * 2), 0.6 * Math.cos(l.f + l.t * l.rate) + l.turn);
    gl.uniform4f(u.uForm, 0.3 + 0.4 * Math.sin(l.t * 2.2 + l.f), l.t * 1.3 + l.f, l.wide, 0); gl.uniform1f(u.uKind, l.kind); gl.uniform1f(u.uCast, cast ? l.h * (l.rest ? 0.12 : 1) : 0); gl.uniform1f(u.uAlpha, Math.max(0, l.a)); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  }
  function draw() {
    if (gl.isContextLost()) return; gl.enable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.activeTexture(gl.TEXTURE0);
    const u = P.leaf.u, set = () => { gl.useProgram(P.leaf.p); gl.bindTexture(gl.TEXTURE_2D, atlas); gl.uniform1i(u.uAtlas, 0); gl.uniform2f(u.uView, W, H); gl.uniform1f(u.uDim, o.dim); };
    if (o.shadow && leaves.length) { gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mask, 0); gl.viewport(0, 0, MW, MH); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); set(); for (const l of leaves) one(l, true); gl.blendEquation(gl.FUNC_ADD); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (!leaves.length) return;
    if (o.shadow) { gl.useProgram(P.shadow.p); gl.bindTexture(gl.TEXTURE_2D, mask); gl.uniform1i(P.shadow.u.uMask, 0); gl.uniform2f(P.shadow.u.uTexel, 1 / MW, 1 / MH); gl.uniform4f(P.shadow.u.uTint, ...hex(o.shadowColor), o.shadowOpacity); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    set(); for (const l of leaves) one(l, false);
  }
  let raf = 0, last = 0, dead = false;
  function frame(now) { raf = 0; if (dead) return; const dt = last ? Math.min(0.05, Math.max(0.001, (now - last) / 1000)) : 0.016; last = now; step(dt); draw(); if (leaves.length && !document.hidden) raf = requestAnimationFrame(frame); else last = 0; }
  function wake() { if (!raf && !dead && !document.hidden) raf = requestAnimationFrame(frame); }

  let away = 0; const onVis = () => { last = 0; if (document.hidden) { away = performance.now() / 1000; clearTimeout(timer); } else { if (clock && away) clock += performance.now() / 1000 - away; away = 0; plan(); if (leaves.length) wake(); } };
  const onLost = (e) => e.preventDefault(), onBack = () => { initGL(); };
  addEventListener("pointermove", onMove, { passive: true }); addEventListener("pointerout", onOut, { passive: true }); addEventListener("resize", size); document.addEventListener("visibilitychange", onVis);
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onBack);
  initGL(); if (!document.hidden) plan();

  return {
    spawn: (x, y) => { if (!gust) gust = rnd(...o.wind) * (Math.random() < 0.5 ? -1 : 1); spawn(x, y); }, // wypuść liść teraz, opcjonalnie z miejsca (x, y) w px okna
    destroy() {
      dead = true; cancelAnimationFrame(raf); clearTimeout(timer); leaves.length = 0; removeEventListener("pointermove", onMove); removeEventListener("pointerout", onOut); removeEventListener("resize", size); document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onBack); const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); canvas.remove();
      st.dataset.uses = +st.dataset.uses - 1; if (+st.dataset.uses <= 0) st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { fallingLeaves };
```

---

## Animacja 21: Menu z krzywych kart na telefonie

**Co znajduje się na animacji:** Na telefonie menu składa się z kart, które nadlatują z dołu, każda obrócona, i kładą się lekko krzywo jak rzucone na stół. Na końcu z rogu wsuwa się papierowa kartka ze znaczkiem. Przy zamykaniu karty tracą oparcie z jednej strony i spadają kolejno od ostatniej.

**Jak to jest zrobione:** Każda karta ma w stylach własny kąt, start i opóźnienie. Położenie i obrót idą osobnymi krzywymi, przy czym obrót kończy później z lekkim przekroczeniem. Zamykanie używa zewnętrznej ramki obracanej wokół lewego albo prawego rogu.

**Gdzie pasuje:** Menu, Karty i listy

**Parametry odczytane z oryginału:** Lot 800 ms, krzywa cubic-bezier(0.16, 1, 0.3, 1), obrót 1000 ms cubic-bezier(0.3, 1.2, 0.5, 1), krycie 300 ms. Opóźnienia 30, 80, 150, 180, 215, 250, 285 i 430 ms. Kąty końcowe od -15 do 7,37 stopnia. Zamykanie 290 ms, krzywa cubic-bezier(0.5, 0, 0.9, 0.5), co 16 ms od końca. Tło z rozmyciem 6 px, 450 ms.

**Gotowy komponent:** `menu-krzywe-karty.js` (jeden plik, bez zależności).

**Użycie:**

```html
<button id="otworz" style="position:fixed;top:16px;right:16px;z-index:60"></button>
<nav id="menu">
  <section data-toss="dark"><h3>Zbiory</h3><a href="#sad">Sad</a><a href="#ogrod">Ogród</a></section>
  <section data-toss="glass"><h3>Dla gości</h3><a href="#bilety">Bilety</a><a href="#dojazd">Dojazd</a></section>
  <h4 data-toss="plain">Więcej</h4><a data-toss="pill" href="#mapa">Mapa</a><a data-toss="pill" href="#kontakt">Kontakt</a>
  <div data-toss="paper">Arboretum, od 1912</div>
</nav>
<script src="menu-krzywe-karty.js"></script>
<script>tossMenu(document.getElementById("menu"), { button: "#otworz" });</script>
```

**Kod pliku `menu-krzywe-karty.js`:**

```js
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
```
