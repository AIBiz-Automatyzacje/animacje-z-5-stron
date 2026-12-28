# Animacje do wdrożenia (katalog rozebrany ze strony activetheory.net)

Instrukcja dla asystenta AI, który wprowadza te animacje w projekcie użytkownika:

1. Każda animacja ma numer. Wdrażasz tylko te, które wskazał użytkownik.
2. Animacja z gotowym komponentem: zapisz podany plik w projekcie pod podaną nazwą, bez zmian w logice, podłącz go i wywołaj jak w sekcji „Użycie”. Opcje, wymagany układ HTML i ograniczenia są w komentarzu na górze kodu, przeczytaj go przed podłączeniem.
3. Projekt z bundlerem albo Reactem: dopisz `export` przed funkcją, wywołuj ją po zamontowaniu elementu, a przy odmontowaniu wywołaj `destroy()` na zwróconym obiekcie.
4. Kolory, kroje i teksty dopasuj do projektu przez opcje funkcji i CSS. Treści użytkownika nie zmieniaj i niczego nie pobieraj ze strony activetheory.net.
5. Animacja bez komponentu: zbuduj ją od zera według opisu i parametrów, na zasobach projektu.
6. Gdy po podłączeniu nic się nie dzieje, a konsola milczy, porównaj swój HTML z blokiem „Użycie”: komponent zwykle nie zgłasza braku wymaganego atrybutu.
7. Komponent wstrzykuje własny `<style>` na początek `<head>`, z regułami w `:where()`, czyli o zerowej wadze: każda reguła projektu z nim wygrywa. Jeśli coś wygląda inaczej niż w opisie, szukaj ogólnej reguły projektu (dla znacznika `a` albo `button`, albo zerującej odstępy dla `*`) i ustaw potrzebną wartość na klasie elementu w CSS projektu, zamiast zmieniać komponent.
8. Scena przypięta na czas przewijania (`position: sticky` w wysokiej sekcji): gotowy stan ma stać w miejscu przez co najmniej jedną wysokość okna przewijania, inaczej użytkownik nie zdąży go obejrzeć. Jeśli komponent nie ma opcji postoju, licz postęp sam i podawaj go przez `setProgress()`, a trasę wydłuż o długość postoju.
9. Komponenty na płótnie WebGL: przeglądarka utrzymuje naraz około 16 kontekstów, więc efekt powielany na wielu elementach (karty, kafle) twórz tylko dla elementów przy ekranie i niszcz przez `destroy()` po odjechaniu. Obrazki podawane do WebGL nie wczytają się ze strony otwartej z dysku (`file://`): testuj przez lokalny serwer albo podaj obraz jako data URI.
10. Wąski ekran (ok. 390 px): jeśli komponent nie ma wariantu na telefon, zostaw tam prosty układ bez efektu i dopilnuj, żeby nic nie rozszerzało strony w poziomie.
11. Po wdrożeniu sprawdź w przeglądarce: konsola bez błędów, strona przewija się kółkiem do końca, przy włączonym systemowym „ogranicz ruch” widać stan końcowy. Powiedz użytkownikowi, czego nie sprawdziłeś (płynność ruchu, inne przeglądarki, telefon).

## Spis

- 01 Pierścień falujących pasków (komponent `loader-pierscien-paskow.js`)
- 02 Wejście szklanego pierścienia (komponent `wejscie-szklanego-pierscienia.js`)
- 03 Tęczowe szkło (komponent `teczowe-szklo.js`)
- 04 Smuga za kursorem (komponent `smuga-za-kursorem.js`)
- 05 Pigułka nawigacji (komponent `nawigacja-pigulka.js`)
- 06 Wstążka reagująca na przewijanie (komponent `wstazka-przewijania.js`)
- 07 Przyciski z poświatą (komponent `przycisk-poswiata.js`)
- 08 Wideo w plamie światła (sam opis)
- 09 Napis za szklanym logo (komponent `tekst-za-szklem.js`)
- 10 Karty wokół szklanego kręgosłupa (komponent `spirala-kart-przewijanie.js`)
- 11 Napis z pikselowym wejściem (komponent `napis-pikselowe-wejscie.js`)
- 12 Przelot przez sceny (sam opis)
- 13 Najazd na szklaną kartę (komponent `szklana-karta-najazd.js`)
- 14 Menu kategorii (komponent `menu-kategorii.js`)
- 15 Pasek z tytułem utworu (komponent `pasek-utworu.js`)
- 16 Zmiana kategorii (sam opis)
- 17 Karta otwiera się w ekran (komponent `karta-na-pelny-ekran.js`)
- 18 Zamknięcie przewijaniem (sam opis)
- 19 Mrożone szkło nad sceną (komponent `mrozone-szklo-nakladka.js`)
- 20 Losowanie liter (komponent `losowanie-liter.js`)

---

## Animacja 01: Pierścień falujących pasków

**Co znajduje się na animacji:** Na czarnym tle rośnie licznik procentów, a kreskowane kółko w środku wypełnia się od góry. Wokół wyrastają niebieskie łuki, które wyginają się jak linie pola magnetycznego, po czym całość gaśnie i zostaje znak „>>>”.

**Jak to jest zrobione:** Jeden shader rysuje 20 pionowych pasków i wygina je falą liczoną od środka ekranu, więc w pierścieniu układają się w łuki. Postęp ładowania przesuwa fazę fali i barwę, a na koniec obraz obraca się i wygasza.

**Gdzie pasuje:** Wejście strony

**Parametry odczytane z oryginału:** 20 pasków (uBars). Postęp uProgress w nagraniu od 0,12 do 0,73, wygaszanie uVisible od 1 do 0,1. Barwa bazowa RGB 0,5 0,8 1,0 przesuwana w odcieniu o 0,12. Pierścień rysowany między 0,08 a 0,4 promienia. Całość trwa ok. 2,5 s.

**Gotowy komponent:** `loader-pierscien-paskow.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="ladowanie" style="position:fixed;inset:0;background:#141414;color:#fff"></div>
<script src="loader-pierscien-paskow.js"></script>
<script>
  const l = ringLoader(document.getElementById("ladowanie"));
  l.setProgress(0.5); // albo { auto: true } w opcjach
</script>
```

**Kod pliku `loader-pierscien-paskow.js`:**

```js
/**
 * Loader z pierścieniem pasków
 * Ekran ładowania: licznik procentów w kreskowanym kółku, a wokół wyrastają łuki z falujących pasków, które na końcu obracają się i gasną.
 *
 * Użycie:
 *   <div id="ladowanie" style="position:fixed;inset:0;background:#141414;color:#fff"></div>
 *   <script src="loader-pierscien-paskow.js"></script>
 *   <script>
 *     const l = ringLoader(document.getElementById("ladowanie"));
 *     l.setProgress(0.5); // albo { auto: true } w opcjach
 *   </script>
 *
 * Mechanizm: jeden shader rysuje pionowe paski (20 na szerokość) i wygina je falą liczoną od środka,
 * więc w pierścieniu między 0,08 a 0,4 promienia układają się w łuki. Postęp przesuwa fazę fali
 * i barwę, a na koniec obraz obraca się, powiększa i wygasza. Licznik jest zwykłym tekstem HTML.
 * Przy „ogranicz ruch” zostaje sam licznik i kółko, bez fali.
 *
 * Zależności: brak. Jeden plik.
 */
function ringLoader(el, options) {
  const o = Object.assign(
    {
      bars: 20, // liczba pasków na szerokość pierścienia
      color: "#80ccff", // barwa bazowa pasków (oryginał: RGB 0,5 0,8 1,0)
      hueShift: 0.12, // rozrzut odcienia między paskami
      size: 1, // wielkość pierścienia względem krótszego boku elementu
      auto: false, // sam symuluje ładowanie przez `duration` ms
      duration: 2500, // czas symulowanego ładowania
      exit: 900, // czas obrotu i wygaszenia na końcu w ms
      format: (p) => "/" + String(Math.round(p * 100)).padStart(2, "0"), // tekst licznika
      doneText: ">>>", // tekst po załadowaniu
      onDone: null, // wywołane po wygaszeniu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const ID = "atload";
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById(`${ID}-style`);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = `${ID}-style`;
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.${ID}-c){position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
:where(.${ID}-n){position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:500 clamp(10px,1.4vmin,15px)/1 ui-monospace,"JetBrains Mono","Space Mono",monospace;letter-spacing:.06em;pointer-events:none}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);
  const canvas = document.createElement("canvas");
  canvas.className = ID + "-c";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;transition:none"; // reguła canvas{height:auto} strony nie zmieni rozmiaru płótna
  const label = document.createElement("atload-label"); // własny znacznik: reguły span{…} strony go nie dotyczą
  label.className = ID + "-n";
  label.setAttribute("role", "status");
  el.append(canvas, label);
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true });

  const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `precision highp float;
  varying vec2 vUv;
  uniform vec2 uSize; uniform float uTime, uProgress, uVisible, uBars, uHueShift, uScale, uCalm;
  uniform vec3 uColor;
  vec3 rgb2hsv(vec3 c){ vec4 K = vec4(0., -1. / 3., 2. / 3., -1.); vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
    vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r)); float d = q.x - min(q.w, q.y); float e = 1e-10;
    return vec3(abs(q.z + (q.w - q.x) / (6. * d + e)), d / (q.x + e), q.x); }
  vec3 hsv2rgb(vec3 c){ vec3 p = abs(fract(c.xxx + vec3(1., 2. / 3., 1. / 3.)) * 6. - 3.); return c.z * mix(vec3(1.), clamp(p - 1., 0., 1.), c.y); }
  vec2 rot(vec2 v, float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c) * v; }
  void main(){
    float t = uTime * .1 + uProgress * 4. + 1.6;
    float m = min(uSize.x, uSize.y) * 1.15 * uScale;
    vec2 p = (vUv - .5) * uSize / m;                       // środek = 0, pierścień do 0,4
    p /= 1. + (1. - uVisible) * .2;                         // na końcu lekkie powiększenie
    vec2 p0 = p;
    p = rot(p, uVisible * 3. - 3.);                         // obrót o 3 rad przy gaśnięciu
    float r = length(p);
    // paski: pionowe kreski, skalowane falą biegnącą od środka, więc wyginają się w łuki
    float wave = 1. + sin(t * .5 - r * 30.) * mix(.1, .4, smoothstep(.3, .1, r)) * uCalm;
    vec2 b = p / wave;
    float bars = fract((b.x + .5) * uBars);
    bars *= .5 + sin(t + bars * 10. - r * 30. + t) * .5 * uCalm + (1. - uCalm) * .5;
    vec3 h = rgb2hsv(uColor);
    h.x += (.5 - bars) * uHueShift + sin(t - bars * 2.) * .05 - r * .08 + .09;
    h.y *= .9;
    vec3 rb = hsv2rgb(h) * step(.85, bars) * smoothstep(.5, .3, r);
    rb = mix(rb, vec3(1.), step(.965, bars) * .7 * smoothstep(.5, .3, r)); // jasny rdzeń paska
    float ring = step(.02 * uProgress, r) * step(.08, r) * (1. - step(.4, r));
    vec3 col = rb * ring * .9 * uCalm;
    col += step(.2, bars) * .05 * smoothstep(.5, 0., r) * ring * hsv2rgb(h) * uCalm;
    // obwódka kółka
    vec3 g = hsv2rgb(vec3(fract(h.x + .1), .55, 1.));
    col += g * smoothstep(.0035, 0., abs(r - .08)) * (.55 + sin(t * 4.) * .3);
    col *= smoothstep(0., .4, uProgress);
    // kreskowane wnętrze, które wypełnia się od góry
    float hatch = step(.62, fract((p0.x - p0.y) * 95.));
    float fillTo = .072 - uProgress * .144;
    col += vec3(.55, .7, .75) * hatch * step(r, .072) * step(fillTo, p0.y) * .45 * smoothstep(0., .05, uProgress);
    col *= uVisible;
    col *= smoothstep(.62, .2, r);                          // winieta
    gl_FragColor = vec4(col, max(col.r, max(col.g, col.b)));
  }`;
  let U = null, dead = false;
  if (gl) {
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
    U = {};
    ["uSize", "uTime", "uProgress", "uVisible", "uBars", "uHueShift", "uScale", "uCalm", "uColor"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }

  let W = 1, H = 1, dpr = 1;
  function resize() {
    const r = el.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wake();
  }
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  // ---------- stan ----------
  let target = 0, shown = 0, visibleK = 1, exiting = 0, finished = false, autoStart = 0, clock = 0;
  function draw() {
    label.textContent = finished ? o.doneText : o.format(shown);
    if (!gl) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uSize, W, H);
    gl.uniform1f(U.uTime, clock);
    gl.uniform1f(U.uProgress, shown);
    gl.uniform1f(U.uVisible, visibleK);
    gl.uniform1f(U.uBars, o.bars);
    gl.uniform1f(U.uHueShift, o.hueShift);
    gl.uniform1f(U.uScale, o.size);
    gl.uniform1f(U.uCalm, reduce ? 0 : 1);
    gl.uniform3fv(U.uColor, hex(o.color));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    clock += dt;
    if (o.auto && !exiting && !finished) {
      if (!autoStart) autoStart = now;
      // nierówne tempo jak przy prawdziwym ładowaniu
      const k = Math.min(1, (now - autoStart) / o.duration);
      target = Math.min(1, k + Math.sin(k * 9) * 0.04 * (1 - k));
    }
    shown += (target - shown) * (reduce ? 1 : 1 - Math.pow(0.88, dt * 60));
    if (Math.abs(target - shown) < 0.002) shown = target;
    if (shown >= 1 && !exiting && !finished) exiting = now;
    if (exiting) {
      const k = Math.min(1, (now - exiting) / (reduce ? 1 : o.exit));
      visibleK = 1 - k * k;
      if (k >= 1) { exiting = 0; finished = true; visibleK = 0; if (o.onDone) o.onDone(); }
    }
    draw();
    const busy = !finished || exiting;
    if (visible && busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  resize();

  return {
    setProgress(p) { target = Math.max(target, Math.min(1, Math.max(0, p))); wake(); }, // postęp 0..1
    restart() { target = shown = 0; visibleK = 1; exiting = 0; finished = false; autoStart = 0; wake(); },
    set(next) { Object.assign(o, next); wake(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      if (dead) return;
      dead = true;
      canvas.remove(); label.remove();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { ringLoader };
```

---

## Animacja 02: Wejście szklanego pierścienia

**Co znajduje się na animacji:** Szklany pierścień z literą „a” wlatuje z bardzo bliska, obraca się bokiem do widza, aż staje się cienką kreską, i wraca przodem. Pod nim wyrastają dwie szklane wstęgi, które krzyżują się w ósemkę.

**Jak to jest zrobione:** Model 3D w scenie silnika WebGL. Kamera i obrót modelu są animowane skryptem, brzeg szkła łapie tęczowe odbicia zależne od kąta patrzenia.

**Gdzie pasuje:** Wejście strony, Hero

**Parametry odczytane z oryginału:** Od pierwszej klatki z pierścieniem do spoczynku ok. 3,5 s. Obrót wokół osi pionowej, w połowie pierścień jest widoczny tylko krawędzią. Programy 39 i 40 (szkło z matcapem i załamaniem).

**Gotowy komponent:** `wejscie-szklanego-pierscienia.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="logo" style="width:220px;height:220px"><b>A</b></div>
<script src="wejscie-szklanego-pierscienia.js"></script>
<script>glassRingIntro(document.getElementById("logo"));</script>
```

**Kod pliku `wejscie-szklanego-pierscienia.js`:**

```js
/**
 * Wejście szklanego pierścienia
 * Szklany pierścień z logo w środku wlatuje z bardzo bliska, obraca się wokół osi pionowej przez widok z boku (sama krawędź) i staje przodem, a jego brzeg mieni się tęczą zależnie od kąta.
 *
 * Użycie:
 *   <div id="logo" style="width:220px;height:220px"><b>A</b></div>
 *   <script src="wejscie-szklanego-pierscienia.js"></script>
 *   <script>glassRingIntro(document.getElementById("logo"));</script>
 *
 * Pierścień to kilka warstw HTML ułożonych w głąb w CSS 3D (bez WebGL), więc z boku ma prawdziwą grubość.
 * Treść elementu (np. logo w SVG albo literę) wstawia w środek pierścienia. Najlepiej wygląda na ciemnym tle.
 *
 * Zależności: brak. Jeden plik.
 */
function glassRingIntro(el, options) {
  const o = Object.assign(
    {
      duration: 3500, // od pierwszej klatki do spoczynku w ms (w oryginale ok. 3,5 s)
      delay: 200, // opóźnienie startu w ms
      fromScale: 5, // jak blisko widza startuje (wielokrotność rozmiaru)
      fromAngle: 180, // od jakiego obrotu wokół osi pionowej startuje (stopnie); kończy na 360, czyli przodem
      tilt: 22, // przechył do przodu na starcie (stopnie)
      thickness: 0.13, // grubość pierścienia w głąb jako część średnicy
      band: 0.12, // szerokość obręczy jako część średnicy
      layers: 12, // ile warstw buduje grubość (więcej = gładszy bok)
      color: "rgba(255,255,255,.55)", // kolor krawędzi szkła
      rainbow: ["#ff6b8b", "#ffd166", "#7cf5b4", "#5cc8ff", "#9d7bff", "#ff6b8b"], // tęcza na brzegu
      idle: 7, // kołysanie w spoczynku w stopniach, żeby tęcza się mieniła (0 wyłącza)
      autoplay: true, // od razu odegraj wejście
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "atring";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById(`${P}-style`);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = `${P}-style`;
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.${P}){position:relative}
:where(.${P}__stage){display:block;position:absolute;inset:0;perspective:900px;perspective-origin:50% 50%}
:where(.${P}__body){display:block;position:absolute;inset:0;transform-style:preserve-3d;will-change:transform}
:where(.${P}__layer){position:absolute;inset:0;border-radius:50%;box-sizing:border-box;border:1px solid var(--${P}-edge);pointer-events:none}
:where(.${P}__layer)::after{content:"";position:absolute;inset:var(--${P}-band);border-radius:50%;border:1px solid var(--${P}-edge)}
:where(.${P}__face){position:absolute;inset:0;border-radius:50%;pointer-events:none;
  background:radial-gradient(farthest-side,transparent calc(100% - var(--${P}-band) - 1px),rgba(255,255,255,.07) calc(100% - var(--${P}-band)),rgba(255,255,255,.02) calc(100% - 2px),transparent 100%)}
:where(.${P}__rim){position:absolute;inset:0;border-radius:50%;pointer-events:none;opacity:var(--${P}-k);
  background:conic-gradient(from var(--${P}-a),var(--${P}-rainbow));
  -webkit-mask:radial-gradient(farthest-side,transparent calc(100% - var(--${P}-band) - 1px),#000 calc(100% - var(--${P}-band)),transparent calc(100% - var(--${P}-band) + 3px),transparent calc(100% - 4px),#000 calc(100% - 2px),#000 100%,transparent 100%);
  mask:radial-gradient(farthest-side,transparent calc(100% - var(--${P}-band) - 1px),#000 calc(100% - var(--${P}-band)),transparent calc(100% - var(--${P}-band) + 3px),transparent calc(100% - 4px),#000 calc(100% - 2px),#000 100%,transparent 100%)}
:where(.${P}__spec){position:absolute;inset:0;border-radius:50%;pointer-events:none;opacity:calc(.35 + var(--${P}-k) * .65);
  background:conic-gradient(from calc(var(--${P}-a) * -1 + 200deg),transparent 0 20deg,rgba(255,255,255,.95) 34deg,transparent 52deg 200deg,rgba(255,255,255,.6) 214deg,transparent 230deg);
  -webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px))}
:where(.${P}__content){position:absolute;inset:var(--${P}-band);display:grid;place-items:center;border-radius:50%;transform:translateZ(0)}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);

  const elStyle = el.getAttribute("style");
  el.classList.add(P);
  if (getComputedStyle(el).position === "static") el.style.position = "relative"; // reguła strony position:static rozsypałaby warstwy
  // warstwy mają własne znaczniki, więc reguły div{…} strony ich nie dotyczą; ruch liczony co klatkę nie może dostać cudzego przejścia
  const make = (name) => { const n = document.createElement(`${P}-${name}`); n.className = `${P}__${name}`; n.style.transition = "none"; return n; };
  const kids = [...el.childNodes];
  // krycie i rozmycie idą na scenę, nie na bryłę: na bryle spłaszczyłyby głębię warstw
  const stage = make("stage");
  const body = make("body");
  stage.appendChild(body);
  const content = make("content");
  kids.forEach((n) => content.appendChild(n));

  // warstwy w głąb: każda to obrys zewnętrzny i wewnętrzny, z boku składają się w krawędź
  const layers = [];
  for (let i = 0; i < o.layers; i++) { const l = make("layer"); body.appendChild(l); layers.push(l); }
  const front = make("face"), back = make("face");
  for (const f of [front, back]) {
    f.append(make("rim"), make("spec")); body.appendChild(f);
  }
  body.appendChild(content);
  el.appendChild(stage);

  let D = 0;
  function layout() {
    D = Math.min(el.clientWidth, el.clientHeight) || 200;
    const T = D * o.thickness;
    el.style.setProperty(`--${P}-band`, D * o.band + "px");
    el.style.setProperty(`--${P}-edge`, o.color);
    el.style.setProperty(`--${P}-rainbow`, o.rainbow.join(","));
    layers.forEach((l, i) => { const z = -T / 2 + (T * i) / Math.max(1, o.layers - 1); l.style.transform = `translateZ(${z}px)`; l.style.opacity = 0.35 + 0.65 * (1 - Math.abs(z) / (T / 2 + 1e-6)) ; });
    front.style.transform = `translateZ(${T / 2}px)`;
    back.style.transform = `translateZ(${-T / 2}px) rotateY(180deg)`;
  }

  const outExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
  const outCubic = (x) => 1 - Math.pow(1 - x, 3);
  const clamp = (x) => Math.max(0, Math.min(1, x));

  // ustawia pierścień w chwili t (ms od startu wejścia)
  function pose(t) {
    const p = clamp(t / o.duration);
    const near = outExpo(clamp(t / (o.duration * 0.42)));
    const s = o.fromScale + (1 - o.fromScale) * near;
    let ry = o.fromAngle + (360 - o.fromAngle) * outCubic(p);
    const rx = o.tilt * (1 - outCubic(clamp(t / (o.duration * 0.6))));
    const settle = clamp((t - o.duration) / 1200);
    if (o.idle && t > o.duration * 0.7) ry += Math.sin((t - o.duration * 0.7) / 1400) * o.idle * clamp((t - o.duration * 0.7) / 1500);
    const op = clamp(t / 350);
    const blur = 8 * (1 - near);
    body.style.transform = `translateZ(0) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`;
    stage.style.opacity = op;
    stage.style.filter = blur > 0.2 ? `blur(${blur}px)` : "none";
    // tęcza jak fresnel: najmocniejsza, gdy pierścień stoi bokiem, i przesuwa się z kątem
    const k = Math.abs(Math.sin((ry * Math.PI) / 180));
    el.style.setProperty(`--${P}-k`, (0.45 + 0.55 * Math.pow(k, 0.6)).toFixed(3));
    el.style.setProperty(`--${P}-a`, (ry * 1.6 + rx * 2).toFixed(1) + "deg");
    return settle;
  }

  let raf = 0, t0 = 0, visible = true, running = false, dead = false;
  function frame(now) {
    raf = 0;
    if (!visible) return;
    const t = now - t0;
    pose(Math.max(0, t));
    // po wejściu pętla zostaje tylko dla kołysania; bez kołysania staje
    if (o.idle || t < o.duration + 50) raf = requestAnimationFrame(frame);
    else running = false;
  }
  function play() {
    layout();
    cancelAnimationFrame(raf);
    if (reduce) { pose(o.duration); return; }
    running = true;
    t0 = performance.now() + o.delay;
    pose(0);
    raf = requestAnimationFrame(frame);
  }

  const ro = new ResizeObserver(() => { layout(); if (!running) pose(o.duration); }); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible && running && !raf) raf = requestAnimationFrame(frame); }); io.observe(el);
  layout();
  if (o.autoplay) play(); else pose(o.duration);

  return {
    play, // odegraj wejście od nowa
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      [...content.childNodes].forEach((n) => el.appendChild(n));
      stage.remove(); el.classList.remove(P);
      if (!el.getAttribute("class")) el.removeAttribute("class");
      if (el.getAttribute("style") !== elStyle) { if (elStyle === null) el.removeAttribute("style"); else el.setAttribute("style", elStyle); } // odczyt przed usunięciem: bez niego Chrome zostawia puste style=""
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { glassRingIntro };
```

---

## Animacja 03: Tęczowe szkło

**Co znajduje się na animacji:** Logo w spoczynku powoli mieni się kolorami. Brzeg pierścienia przechodzi z niebieskiego w zielony, żółty i różowy, a środek litery błyska jasnym odbiciem.

**Jak to jest zrobione:** Kolor brzegu zależy od kąta, pod jakim widz patrzy na powierzchnię (efekt Fresnela), i jest zamieniany na barwę z tęczy. Za szkłem leży obraz sceny przesunięty przez mapę nierówności, co daje załamanie.

**Gdzie pasuje:** Hero

**Parametry odczytane z oryginału:** Fresnel z wykładnikiem 1 (uFresnelPow), barwa rainbowColor(f × 0,5). Siła zniekształcenia 5, skala nierówności 6 (program 129). Załamanie z rozmyciem promienistym 5 × 5 próbek.

**Gotowy komponent:** `teczowe-szklo.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="logo" style="width:320px;height:320px;font:400 160px 'Archivo Black';color:#fff">a</div>
<script src="teczowe-szklo.js"></script>
<script>rainbowGlass(document.getElementById("logo"));</script>
```

**Kod pliku `teczowe-szklo.js`:**

```js
/**
 * Tęczowe szkło
 * Znak ze szkła (pierścień i litera), którego brzeg powoli mieni się od niebieskiego przez zielony i żółty do różowego.
 *
 * Użycie:
 *   <div id="logo" style="width:320px;height:320px;font:400 160px 'Archivo Black';color:#fff">a</div>
 *   <script src="teczowe-szklo.js"></script>
 *   <script>rainbowGlass(document.getElementById("logo"));</script>
 *
 * Mechanizm: kształt (pierścień plus tekst elementu jego krojem) jest rysowany jako maska, a jej
 * rozmyte kopie dają wypukłość szkła. Z wypukłości liczona jest normalna: im bardziej powierzchnia
 * odwraca się od widza, tym mocniej świeci (Fresnel z wykładnikiem 1), a kolor tego świecenia
 * pochodzi z tęczy (rainbowColor(f × 0,5)) i powoli wędruje w czasie. Opcjonalne tło (source)
 * widać przez szkło przesunięte o normalną. Światło podąża za kursorem.
 * Przy „ogranicz ruch” znak stoi w jednym kolorze, bez wędrówki barw.
 *
 * Zależności: brak. Jeden plik.
 */
function rainbowGlass(el, options) {
  const o = Object.assign(
    {
      ring: true, // pierścień wokół tekstu
      size: 0.78, // średnica pierścienia względem krótszego boku elementu
      ringWidth: 0.075, // grubość pierścienia (ułamek średnicy)
      textScale: 0.62, // wysokość tekstu względem średnicy pierścienia
      fresnelPow: 1, // wykładnik Fresnela (oryginał: 1)
      rainbow: 0.5, // mnożnik f przy wyborze barwy z tęczy (oryginał: 0,5)
      drift: 0.06, // tempo wędrówki barw (obrót koła barw na sekundę)
      distortion: 5, // przesunięcie tła przez szkło w px
      bevel: 1, // wypukłość szkła
      saturation: 0.55, // nasycenie tęczy (1 = pełne barwy, 0 = srebro)
      glass: "#0f1418", // barwa wnętrza szkła, gdy nie ma tła
      source: null, // tło widziane przez szkło: <canvas>, <img>, <video>; null = bez
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true });
  if (!gl) return null;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none" });
  canvas.setAttribute("aria-hidden", "true");
  el.appendChild(canvas);
  el.style.webkitTextFillColor = "transparent";

  const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `precision highp float;
  varying vec2 vUv;
  uniform sampler2D uMask, uBlurA, uBlurB, uBg; uniform vec2 uSize, uLight; uniform float uTime, uFresPow, uRain, uDist, uBevel, uHasBg;
  uniform vec3 uGlass; uniform float uSoft;
  vec3 rainbowColor(float h){ return clamp(abs(mod(h * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); }
  float height(vec2 uv){ return texture2D(uBlurA, uv).a * .55 + texture2D(uBlurB, uv).a * .45; }
  void main(){
    float m = texture2D(uMask, vUv).a;
    if (m < .002) { gl_FragColor = vec4(0.); return; }
    vec2 e = 1.5 / uSize;
    float gx = height(vUv + vec2(e.x, 0.)) - height(vUv - vec2(e.x, 0.));
    float gy = height(vUv + vec2(0., e.y)) - height(vUv - vec2(0., e.y));
    vec3 n = normalize(vec3(-gx, -gy, .045 / uBevel));
    float f = pow(1. - n.z, uFresPow);
    // barwa z tęczy zależna od kąta i od położenia światła
    float hue = f * uRain + dot(n.xy, uLight) * .35 + uTime + vUv.y * .15;
    vec3 rb = rainbowColor(hue);
    // tło przez szkło: przesunięte o normalną, lekko rozmyte promieniście
    vec3 inside = uGlass;
    if (uHasBg > .5) {
      vec2 off = n.xy * uDist / uSize;
      vec3 acc = vec3(0.);
      for (int i = 0; i < 5; i++) acc += texture2D(uBg, vUv - off * (1. + float(i) * .25)).rgb;
      inside = acc / 5. * .85;
    }
    vec3 l = normalize(vec3(uLight, .8));
    float spec = pow(max(0., dot(reflect(-l, n), vec3(0., 0., 1.))), 40.);
    float rim = smoothstep(.05, .9, f);
    // tęcza przygaszona i zmieszana z bielą: szkło ma się mienić, nie świecić neonem
    vec3 iri = mix(rb, vec3(.85, .9, .95), uSoft);
    vec3 col = inside * (1. - rim * .55) + iri * rim * .75 + vec3(1.) * spec * .85 + iri * .05;
    gl_FragColor = vec4(col * m, m);
  }`;
  const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
  const U = {};
  ["uMask", "uBlurA", "uBlurB", "uBg", "uSize", "uLight", "uTime", "uFresPow", "uRain", "uDist", "uBevel", "uHasBg", "uGlass", "uSoft"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const mkTex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return t; };
  const tMask = mkTex(), tA = mkTex(), tB = mkTex(), tBg = mkTex();
  const put = (t, src) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };

  // ---------- maska kształtu i jej rozmyte kopie (wypukłość) ----------
  const mask = document.createElement("canvas").getContext("2d");
  // rozmycie: ctx.filter tam, gdzie działa, inaczej kilka zmniejszeń i powiększeń
  function blurred(src, radius) {
    const out = document.createElement("canvas"); out.width = src.width; out.height = src.height;
    const x = out.getContext("2d");
    if ("filter" in x) {
      x.filter = `blur(${radius}px)`;
      x.drawImage(src, 0, 0);
      x.filter = "none";
      if (x.getImageData(out.width >> 1, out.height >> 1, 1, 1)) return out;
    }
    let cur = src;
    for (let r = radius; r > 1; r /= 2) {
      const c = document.createElement("canvas");
      c.width = Math.max(2, Math.round(cur.width / 2)); c.height = Math.max(2, Math.round(cur.height / 2));
      c.getContext("2d").drawImage(cur, 0, 0, c.width, c.height);
      cur = c;
    }
    x.clearRect(0, 0, out.width, out.height);
    x.drawImage(cur, 0, 0, out.width, out.height);
    return out;
  }
  let W = 1, H = 1, dpr = 1;
  function layout() {
    const r = el.getBoundingClientRect();
    if (r.width < 2) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const mc = mask.canvas; mc.width = canvas.width; mc.height = canvas.height;
    mask.setTransform(dpr, 0, 0, dpr, 0, 0);
    mask.clearRect(0, 0, W, H);
    const D = Math.min(W, H) * o.size, cx = W / 2, cy = H / 2;
    mask.fillStyle = mask.strokeStyle = "#fff";
    if (o.ring) {
      mask.lineWidth = D * o.ringWidth;
      mask.beginPath(); mask.arc(cx, cy, D / 2 - mask.lineWidth / 2, 0, Math.PI * 2); mask.stroke();
    }
    const txt = (el.textContent || "").trim();
    if (txt) {
      const cs = getComputedStyle(el);
      mask.font = `${cs.fontStyle} ${cs.fontWeight} ${D * o.textScale}px ${cs.fontFamily}`;
      mask.textAlign = "center"; mask.textBaseline = "alphabetic";
      const mt = mask.measureText(txt);
      const h = mt.actualBoundingBoxAscent + mt.actualBoundingBoxDescent;
      mask.fillText(txt, cx, cy + h / 2 - mt.actualBoundingBoxDescent);
    }
    put(tMask, mc);
    const rad = D * dpr * o.ringWidth;
    put(tA, blurred(mc, rad * 0.22));
    put(tB, blurred(mc, rad * 0.5));
    wake();
  }

  // ---------- światło za kursorem ----------
  let light = [0.4, 0.5], lightT = null, time = 0;
  const onMove = (e) => {
    const r = el.getBoundingClientRect();
    lightT = [((e.clientX - r.left) / r.width - 0.5) * 2, -((e.clientY - r.top) / r.height - 0.5) * 2];
    wake();
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const src = o.source;
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    if (!reduce) time += dt * o.drift;
    // bez kursora światło krąży powoli wokół znaku
    const goal = lightT || [Math.cos(now / 2400) * 0.7, Math.sin(now / 3100) * 0.6];
    const k = 1 - Math.pow(0.93, dt * 60);
    light[0] += (goal[0] - light[0]) * k; light[1] += (goal[1] - light[1]) * k;
    if (src && (src.tagName === "CANVAS" || src.tagName === "VIDEO" || src.complete)) put(tBg, src);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    [[tMask, U.uMask], [tA, U.uBlurA], [tB, U.uBlurB], [tBg, U.uBg]].forEach(([t, u], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); });
    gl.uniform2f(U.uSize, canvas.width, canvas.height);
    gl.uniform2fv(U.uLight, light);
    gl.uniform1f(U.uTime, time);
    gl.uniform1f(U.uFresPow, o.fresnelPow); gl.uniform1f(U.uRain, o.rainbow);
    gl.uniform1f(U.uDist, o.distortion * dpr); gl.uniform1f(U.uBevel, o.bevel);
    gl.uniform1f(U.uHasBg, src ? 1 : 0);
    gl.uniform3fv(U.uGlass, hex(o.glass));
    gl.uniform1f(U.uSoft, 1 - o.saturation);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (visible && !reduce) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(layout); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();

  return {
    redraw: layout, // po zmianie tekstu albo kroju
    set(next) { Object.assign(o, next); layout(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove);
      canvas.remove(); el.style.webkitTextFillColor = "";
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { rainbowGlass };
```

---

## Animacja 04: Smuga za kursorem

**Co znajduje się na animacji:** Za kursorem ciągnie się warkocz krótkich, świecących kresek w kolorach od białego po różowy. Kreski układają się w łuk wzdłuż drogi myszy i po chwili gasną od ogona.

**Jak to jest zrobione:** Na karcie graficznej żyje zbiór łańcuchów po 12 punktów. Nowe łańcuchy rodzą się przy kursorze, głowa leci z prędkością myszy i szumem, a reszta punktów dogania poprzednika. Każdy łańcuch jest rysowany jako cienka szklana rurka, której barwa zmienia się wzdłuż długości.

**Gdzie pasuje:** Tło i kursor

**Parametry odczytane z oryginału:** Łańcuchy po 12 odcinków, doganianie uLerp 0,2, szum curl: skala 0,5, tempo 5. Do 16 384 punktów w teksturze 128 × 128. Barwa przesuwana o 0,2 odcienia na długość rurki, nasycenie × 0,7. Programy 31, 32 i 77.

**Gotowy komponent:** `smuga-za-kursorem.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="scena" style="height:400px;background:#141414"></div>
<script src="smuga-za-kursorem.js"></script>
<script>cursorTrail(document.getElementById("scena"));</script>
```

**Kod pliku `smuga-za-kursorem.js`:**

```js
/**
 * Smuga za kursorem
 * Za myszą ciągnie się warkocz krótkich świetlnych kresek, które układają się w łuk drogi kursora i gasną od ogona.
 *
 * Użycie:
 *   <div id="scena" style="height:400px;background:#141414"></div>
 *   <script src="smuga-za-kursorem.js"></script>
 *   <script>cursorTrail(document.getElementById("scena"));</script>
 *
 * Mechanizm: zbiór łańcuchów po 12 punktów. Nowy łańcuch rodzi się przy kursorze, jego głowa leci
 * z prędkością myszy i dryfuje w polu wirowym (szum curl), a każdy kolejny punkt dogania poprzedni
 * (lerp 0,2). Łańcuch rysowany jest jako cienka rurka, której barwa zmienia się wzdłuż długości.
 * Płótno 2D nałożone na element. Na jasnym tle ustaw blend: "source-over" i ciemniejsze kolory.
 * Przy włączonym „ogranicz ruch” w systemie nic się nie rysuje.
 *
 * Zależności: brak. Jeden plik.
 */
function cursorTrail(el, options) {
  const o = Object.assign(
    {
      colors: ["#ffffff", "#c9b6ff", "#ff7cc6"], // barwa wzdłuż łańcucha: od głowy do ogona
      segments: 12, // punktów w łańcuchu
      lerp: 0.2, // jak szybko punkt dogania poprzedni (na klatkę 60 Hz)
      maxChains: 320, // ile łańcuchów żyje naraz
      spawnPerPx: 0.22, // ile nowych łańcuchów na piksel drogi kursora
      spread: 18, // rozrzut miejsc narodzin wokół kursora w px
      velocity: 0.14, // ile prędkości myszy dostaje głowa
      maxSpeed: 4, // górna granica prędkości głowy w px na klatkę
      drag: 0.94, // hamowanie głowy na klatkę
      curlScale: 0.5, // skala pola wirowego (mniej = większe wiry)
      curlSpeed: 5, // tempo zmian pola wirowego
      curlForce: 1.1, // jak mocno pole wirowe znosi głowę (px na klatkę)
      life: 1.3, // czas życia łańcucha w sekundach (losowo od 60 do 100%)
      width: 2.2, // grubość rurki w px
      glow: 3.2, // mnożnik szerokości poświaty wokół rurki; 0 = bez poświaty
      blend: "lighter", // "lighter" na ciemne tło, "source-over" na jasne
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none" });
  el.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  let W = 1, H = 1, dpr = 1;
  function resize() {
    const r = el.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wake();
  }

  // ---------- paleta wzdłuż łańcucha ----------
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  let ramp = [];
  function buildRamp() {
    const c = o.colors.map(hex), n = o.segments;
    ramp = [];
    for (let i = 0; i < n; i++) {
      const t = (i / Math.max(1, n - 1)) * (c.length - 1), k = Math.min(c.length - 2, Math.floor(t)), f = t - k;
      const a = c[k], b = c[Math.min(c.length - 1, k + 1)];
      ramp.push([0, 1, 2].map((j) => Math.round(a[j] + (b[j] - a[j]) * f)));
    }
  }
  buildRamp();

  // ---------- pole wirowe: curl z gładkiego szumu ----------
  function psi(x, y, t) {
    return Math.sin(x * 1.7 + t) * Math.cos(y * 1.3 - t * 0.7) + 0.6 * Math.sin((x + y) * 0.9 + t * 1.3) + 0.35 * Math.cos(x * 2.9 - y * 2.3 - t * 0.5);
  }
  function curl(x, y, t) {
    const e = 0.01, s = (o.curlScale * 0.01);
    const X = x * s, Y = y * s;
    const dy = (psi(X, Y + e, t) - psi(X, Y - e, t)) / (2 * e);
    const dx = (psi(X + e, Y, t) - psi(X - e, Y, t)) / (2 * e);
    return [dy, -dx];
  }

  // ---------- łańcuchy ----------
  const chains = [];
  function spawn(x, y, vx, vy) {
    if (chains.length >= o.maxChains) chains.shift();
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * o.spread;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    const pts = new Float32Array(o.segments * 2);
    for (let i = 0; i < o.segments; i++) { pts[i * 2] = px; pts[i * 2 + 1] = py; }
    const k = o.velocity * (0.45 + Math.random() * 0.75);
    let hx = vx * k + (Math.random() - 0.5) * 0.8, hy = vy * k + (Math.random() - 0.5) * 0.8;
    const sp = Math.hypot(hx, hy);
    if (sp > o.maxSpeed) { hx *= o.maxSpeed / sp; hy *= o.maxSpeed / sp; }
    const life = o.life * (0.6 + Math.random() * 0.4);
    chains.push({ pts, vx: hx, vy: hy, life, max: life, w: 0.55 + Math.random() * 0.9 });
  }

  let mouse = null, prev = null, time = 0;
  function feed(x, y) {
    mouse = [x, y];
    wake();
  }
  const onMove = (e) => {
    const r = el.getBoundingClientRect();
    feed(e.clientX - r.left, e.clientY - r.top);
  };
  const onLeave = () => { mouse = prev = null; };
  el.addEventListener("pointermove", onMove, { passive: true });
  el.addEventListener("pointerleave", onLeave);

  function step(dt) {
    const f = dt * 60; // 1 = klatka 60 Hz
    time += dt;
    if (mouse) {
      if (prev) {
        const dx = mouse[0] - prev[0], dy = mouse[1] - prev[1], d = Math.hypot(dx, dy);
        let n = d * o.spawnPerPx, i = 0;
        // ułamek zamieniamy na szansę, żeby wolny ruch też coś rodził
        n = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
        n = Math.min(n, 24);
        for (; i < n; i++) { const t = Math.random(); spawn(prev[0] + dx * t, prev[1] + dy * t, dx / f, dy / f); }
      }
      prev = mouse.slice();
    }
    const lerp = 1 - Math.pow(1 - o.lerp, f), drag = Math.pow(o.drag, f), ts = time * o.curlSpeed * 0.1;
    for (let c = chains.length - 1; c >= 0; c--) {
      const ch = chains[c];
      ch.life -= dt;
      if (ch.life <= 0) { chains.splice(c, 1); continue; }
      const p = ch.pts;
      const cu = curl(p[0], p[1], ts);
      ch.vx *= drag; ch.vy *= drag;
      p[0] += (ch.vx + cu[0] * o.curlForce) * f;
      p[1] += (ch.vy + cu[1] * o.curlForce) * f;
      for (let i = 1; i < o.segments; i++) {
        p[i * 2] += (p[i * 2 - 2] - p[i * 2]) * lerp;
        p[i * 2 + 1] += (p[i * 2 - 1] - p[i * 2 + 1]) * lerp;
      }
    }
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = o.blend;
    ctx.lineCap = "round";
    const n = o.segments;
    for (const ch of chains) {
      const lf = ch.life / ch.max; // 1 przy narodzinach, 0 na końcu
      const born = Math.min(1, (1 - lf) * 8); // szybkie pojawienie
      // gaśnięcie od ogona: pod koniec życia znikają kolejne odcinki od tyłu
      const cut = Math.min(1, lf / 0.35);
      const shown = Math.max(1, Math.round((n - 1) * cut));
      const p = ch.pts;
      const alpha = born * (0.35 + 0.65 * cut);
      // poświata: jedna łamana na cały łańcuch, żeby łączenia nie dawały jasnych kropek
      if (o.glow > 0 && shown > 1) {
        const [r, g, b] = ramp[Math.floor(n / 2)];
        ctx.lineCap = "round";
        ctx.strokeStyle = `rgba(${r},${g},${b},${(alpha * 0.13).toFixed(3)})`;
        ctx.lineWidth = o.width * ch.w * o.glow;
        ctx.beginPath(); ctx.moveTo(p[0], p[1]);
        for (let i = 1; i <= shown; i++) ctx.lineTo(p[i * 2], p[i * 2 + 1]);
        ctx.stroke();
      }
      ctx.lineCap = "butt";
      for (let i = 0; i < shown; i++) {
        const x0 = p[i * 2], y0 = p[i * 2 + 1], x1 = p[i * 2 + 2], y1 = p[i * 2 + 3];
        if (Math.abs(x1 - x0) + Math.abs(y1 - y0) < 0.05) continue;
        const along = i / (n - 1);
        const taper = Math.sin(Math.PI * (0.15 + along * 0.85)) * 0.8 + 0.2; // grubsza w środku, cienka na końcach
        const a = alpha * (1 - along * 0.45) * 0.85;
        const [r, g, b] = ramp[i];
        ctx.strokeStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
        ctx.lineWidth = o.width * ch.w * taper;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = "source-over";
  }

  let raf = 0, visible = true, last = 0, idleSince = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    step(dt);
    draw();
    const moving = mouse && prev && (mouse[0] !== prev[0] || mouse[1] !== prev[1]);
    if (chains.length || moving) idleSince = now;
    // ruch myszy zgłasza feed(); bez łańcuchów i ruchu przez 0,3 s pętla staje
    if (visible && now - idleSince < 300) raf = requestAnimationFrame(frame);
    else { last = 0; prev = null; }
  }
  function wake() { if (!reduce && !raf && visible) { idleSince = performance.now(); raf = requestAnimationFrame(frame); } }

  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  resize();

  return {
    // ręczne sterowanie (np. animacja w pokazie): współrzędne w px względem elementu
    moveTo(x, y) { feed(x, y); },
    set(next) { Object.assign(o, next); buildRamp(); wake(); },
    clear() { chains.length = 0; draw(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      canvas.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { cursorTrail };
```

---

## Animacja 05: Pigułka nawigacji

**Co znajduje się na animacji:** Menu to ciemna pigułka z napisami WORK i CONTACT, pod którą świeci zielonkawa poświata z cienkimi, spływającymi kreskami. Po najechaniu na jedno słowo drugie przygasa.

**Jak to jest zrobione:** Pigułka jest rysowana w scenie WebGL, a prawdziwe linki HTML leżą niewidoczne w rogu ekranu dla czytników i wyszukiwarek. Shader rysuje zaokrąglony prostokąt i pod nim plamę barwy z szumu.

**Gdzie pasuje:** Menu

**Parametry odczytane z oryginału:** Wnętrze pigułki kolor #111111, krycie 0,7. Poświata z barwy RGB 0,65 1,0 0,9 przesuwanej szumem. Wysokość wnętrza 0,14 (uHeight). Najazd uHover od 0 do 0,26. Program 3.

**Gotowy komponent:** `nawigacja-pigulka.js` (jeden plik, bez zależności).

**Użycie:**

```html
<nav id="menu"><a href="/prace">Prace</a><a href="/kontakt">Kontakt</a></nav>
<script src="nawigacja-pigulka.js"></script>
<script>glowPill(document.getElementById("menu"));</script>
```

**Kod pliku `nawigacja-pigulka.js`:**

```js
/**
 * Pigułka nawigacji
 * Ciemna, półprzezroczysta pigułka z linkami, pod którą świeci mieniąca się poświata ze spływającymi kreskami; najechanie jednego linku przygasza pozostałe.
 *
 * Użycie:
 *   <nav id="menu"><a href="/prace">Prace</a><a href="/kontakt">Kontakt</a></nav>
 *   <script src="nawigacja-pigulka.js"></script>
 *   <script>glowPill(document.getElementById("menu"));</script>
 *
 * Linki zostają zwykłymi linkami HTML (klawiatura, czytniki ekranu, wyszukiwarki). Kolor biorą z pigułki
 * (ustaw color na elemencie menu), a krój, odstępy i wielkość z Twojego CSS. Poświata to płótno 2D
 * pod pigułką. Pigułka jest ciemna, więc najlepiej wygląda na ciemnym tle; kolory zmienisz w opcjach.
 *
 * Zależności: brak. Jeden plik.
 */
function glowPill(el, options) {
  const o = Object.assign(
    {
      fill: "rgba(17,17,17,.7)", // wnętrze pigułki (w oryginale #111111 z kryciem 0,7)
      border: "rgba(210,255,240,.22)", // cienka ramka pigułki
      glow: "#a6ffe6", // barwa poświaty (w oryginale RGB 0,65 1,0 0,9)
      hueShift: 0.12, // jak mocno barwa poświaty pływa po kole barw (0..0,5)
      intensity: 1, // ogólna siła poświaty
      streaks: 26, // ile spływających kresek pod pigułką (0 wyłącza)
      hoverBoost: 0.26, // o ile rośnie poświata przy najechaniu (w oryginale uHover do 0,26)
      dim: 0.4, // krycie linków, na które nie wskazuje kursor
      separator: true, // pozioma kreska między pierwszym a drugim linkiem
      speed: 1, // tempo falowania barwy
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "atpill";

  // ---------- style ----------
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById(`${P}-style`);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = `${P}-style`;
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.${P}){position:relative;isolation:isolate;display:inline-flex;align-items:center;gap:1.1em;padding:.85em 1.6em;border-radius:999px;--${P}-now:1}
:where(.${P})::after{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;background:var(--${P}-fill);box-shadow:inset 0 0 0 1px var(--${P}-border);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
:where(.${P}>a,.${P}>button){background:none;border:0;font:inherit;cursor:pointer;white-space:nowrap}
:where(.${P}.${P}--hover>a:not(.${P}--on),.${P}.${P}--hover>button:not(.${P}--on)){--${P}-now:var(--${P}-dim)}
:where(.${P}__sep){width:2.6em;height:1px;background:currentColor;opacity:.55;flex:none}
:where(.${P}__glow){position:absolute;z-index:-1;pointer-events:none}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);
  // to, bez czego efekt nie działa, idzie wprost na element: reguły strony (button{…}, *{transition:…}) tego nie ruszą
  const before = new Map();
  const pin = (node, css) => { if (!before.has(node)) before.set(node, node.getAttribute("style")); for (const k in css) node.style.setProperty(k, css[k]); };
  const unpin = () => before.forEach((v, node) => { if (node.getAttribute("style") !== v) { if (v === null) node.removeAttribute("style"); else node.setAttribute("style", v); } });

  const elStyle = el.getAttribute("style");
  el.classList.add(P);
  if (getComputedStyle(el).position === "static") el.style.position = "relative"; // poświata leży pod pigułką, więc nav{position:static} strony by ją zgubiło
  el.style.setProperty(`--${P}-fill`, o.fill);
  el.style.setProperty(`--${P}-border`, o.border);
  el.style.setProperty(`--${P}-dim`, o.dim);
  const links = [...el.children].filter((c) => c.matches("a,button"));
  links.forEach((l) => pin(l, { color: "inherit", "text-decoration": "none", opacity: `var(--${P}-now)`, transition: "opacity .35s ease-out" }));
  let sep = null;
  if (o.separator && links.length > 1) {
    sep = document.createElement("atpill-sep"); // własny znacznik: reguły span{…} strony go nie dotyczą
    sep.className = `${P}__sep`; sep.setAttribute("aria-hidden", "true");
    links[0].after(sep);
  }

  const canvas = document.createElement("canvas");
  canvas.className = `${P}__glow`; canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;z-index:-1;max-width:none;max-height:none;transition:none";
  el.prepend(canvas); // płótno przed wnętrzem pigułki (::after), więc wnętrze przykrywa środek poświaty
  const ctx = canvas.getContext("2d");

  // ---------- barwy ----------
  const toRgb = (c) => { const t = document.createElement("canvas").getContext("2d"); t.fillStyle = c; const h = t.fillStyle; if (h[0] === "#") { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; } return h.match(/[\d.]+/g).slice(0, 3).map(Number); };
  function rgb2hsv([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; if (h < 0) h += 1; } return [h, mx ? d / mx : 0, mx]; }
  function hsv2rgb(h, s, v) { h = ((h % 1) + 1) % 1; const f = (n) => { const k = (n + h * 6) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5) * 255, f(3) * 255, f(1) * 255].map(Math.round); }
  let base = rgb2hsv(toRgb(o.glow));
  // szum z sum sinusów, jak w shaderze oryginału (gładki i tani)
  const noise = (x, t) => (Math.sin(x * 1.8 + t * 3) + Math.sin(x * 4.8 + t * 4.5) + Math.sin(-x * 7 + t * 1.2) + Math.sin(-x * 5 + t * 2.1)) * 0.25;

  // ---------- kreski ----------
  let streaks = [];
  const seed = () => { streaks = Array.from({ length: o.streaks }, () => ({ x: Math.random(), y: Math.random(), len: 0.15 + Math.random() * 0.35, v: 0.08 + Math.random() * 0.14, a: 0.3 + Math.random() * 0.7 })); };
  seed();

  // ---------- układ ----------
  let W = 0, H = 0, pw = 0, ph = 0, dpr = 1;
  function layout() {
    pw = el.offsetWidth; ph = el.offsetHeight;
    if (!pw || !ph) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.round(pw * 1.5); H = Math.round(ph * 3.2);
    Object.assign(canvas.style, { width: W + "px", height: H + "px", left: (pw - W) / 2 + "px", top: -ph * 0.6 + "px" });
    canvas.width = W * dpr; canvas.height = H * dpr;
    draw(performance.now());
  }

  // ---------- najazd ----------
  let hover = 0, hoverTarget = 0, forced = null;
  function setOn(link) {
    links.forEach((l) => l.classList.toggle(`${P}--on`, l === link));
    el.classList.toggle(`${P}--hover`, !!link);
    hoverTarget = link ? 1 : 0;
    wake();
  }
  const enter = (e) => { if (forced === null) setOn(e.currentTarget); };
  const leave = () => { if (forced === null) setOn(null); };
  links.forEach((l) => { l.addEventListener("pointerenter", enter); l.addEventListener("pointerleave", leave); l.addEventListener("focus", enter); l.addEventListener("blur", leave); });

  // ---------- rysowanie ----------
  function draw(now) {
    if (!W) return;
    const t = (now / 1000) * o.speed;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const ox = (W - pw) / 2, oy = ph * 0.6; // lewy górny róg pigułki na płótnie
    const cx = W / 2, cy = oy + ph; // środek poświaty: dolna krawędź pigułki
    const k = o.intensity * (1 + hover * o.hoverBoost);
    ctx.globalCompositeOperation = "lighter";

    // plama światła: kilka nachodzących elips, każda z własną barwą z szumu
    const n = 7;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const x = ox + pw * (0.1 + u * 0.8);
      const hue = base[0] + noise(u * 2 - t * 0.05, t * 0.05) * o.hueShift;
      const [r, g, b] = hsv2rgb(hue, base[1], base[2]);
      const rx = pw * 0.32, ry = ph * 0.9;
      const edge = 1 - Math.abs(u - 0.5) * 1.1;
      ctx.save();
      ctx.translate(x, cy + ph * 0.05); ctx.scale(rx / ry, 1);
      const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, ry);
      gr.addColorStop(0, `rgba(${r},${g},${b},${0.32 * k * edge})`);
      gr.addColorStop(0.35, `rgba(${r},${g},${b},${0.14 * k * edge})`);
      gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, ry, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // jasna krawędź tuż pod pigułką
    const [r0, g0, b0] = hsv2rgb(base[0] + noise(-t * 0.05, t * 0.04) * o.hueShift, base[1] * 0.6, 1);
    const lg = ctx.createLinearGradient(ox, 0, ox + pw, 0);
    lg.addColorStop(0, `rgba(${r0},${g0},${b0},0)`);
    lg.addColorStop(0.5, `rgba(${r0},${g0},${b0},${0.75 * k})`);
    lg.addColorStop(1, `rgba(${r0},${g0},${b0},0)`);
    ctx.strokeStyle = lg; ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(ox + 0.5, oy + 0.5, pw - 1, ph - 1, ph / 2); else ctx.rect(ox, oy, pw, ph);
    ctx.stroke();

    // spływające kreski: cienkie pionowe linie, wygaszane z odległością od środka poświaty
    ctx.lineWidth = 1;
    for (const s of streaks) {
      s.y += s.v * 0.016 * o.speed;
      if (s.y > 1.2) { s.y = -0.1; s.x = Math.random(); }
      const x = ox + pw * (0.12 + s.x * 0.76);
      const y0 = cy + s.y * ph * 1.6, y1 = y0 + s.len * ph;
      const dx = (x - cx) / (pw * 0.45), dy = (y0 - cy) / (ph * 1.5);
      const m = Math.max(0, 1 - Math.hypot(dx, dy));
      if (m <= 0) continue;
      const [r, g, b] = hsv2rgb(base[0] + noise(s.x * 3, t * 0.05) * o.hueShift, base[1] * 0.5, 1);
      const sg = ctx.createLinearGradient(0, y0, 0, y1);
      sg.addColorStop(0, `rgba(${r},${g},${b},0)`);
      sg.addColorStop(0.5, `rgba(${r},${g},${b},${0.55 * s.a * m * k})`);
      sg.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.strokeStyle = sg; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  // ---------- pętla ----------
  let raf = 0, visible = true, last = 0, dead = false;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
    hover += (hoverTarget - hover) * Math.min(1, dt * 6);
    draw(now);
    if (visible && !reduce) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (reduce) { hover = hoverTarget; draw(performance.now()); return; } if (!raf && visible) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(layout); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout(); wake();

  return {
    // podświetl link o danym numerze z kodu (null wraca do sterowania kursorem)
    highlight(i) { forced = i == null ? null : i; setOn(i == null ? null : links[i]); },
    set(next) { Object.assign(o, next); base = rgb2hsv(toRgb(o.glow)); el.style.setProperty(`--${P}-fill`, o.fill); el.style.setProperty(`--${P}-border`, o.border); el.style.setProperty(`--${P}-dim`, o.dim); if (next && "streaks" in next) seed(); wake(); },
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      links.forEach((l) => { l.removeEventListener("pointerenter", enter); l.removeEventListener("pointerleave", leave); l.removeEventListener("focus", enter); l.removeEventListener("blur", leave); l.classList.remove(`${P}--on`); });
      canvas.remove(); if (sep) sep.remove(); unpin();
      el.classList.remove(P, `${P}--hover`);
      [el, ...links].forEach((n) => { if (!n.getAttribute("class")) n.removeAttribute("class"); });
      if (el.getAttribute("style") !== elStyle) { if (elStyle === null) el.removeAttribute("style"); else el.setAttribute("style", elStyle); } // odczyt przed usunięciem: bez niego Chrome zostawia puste style=""
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { glowPill };
```

---

## Animacja 06: Wstążka reagująca na przewijanie

**Co znajduje się na animacji:** Kreska między WORK i CONTACT w czasie przewijania zamienia się w świetlistą, falującą wstążkę. Po zatrzymaniu przewijania wraca do prostej linii.

**Jak to jest zrobione:** Shader dostaje położenie i prędkość przewijania. Prędkość podnosi amplitudę fali, a położenie przesuwa jej fazę, więc wstążka wije się tym mocniej, im szybciej kręci się kółkiem. Ta sama prędkość lekko wygina całą pigułkę.

**Gdzie pasuje:** Menu, Przewijanie

**Parametry odczytane z oryginału:** Przewijanie uScroll od 0 do 19,99 na całej stronie. Prędkość uScrollDelta od −2,99 do 3,0. Amplituda uAmplitude od 0 do 1. Wygięcie pigułki 0,03 × prędkość. Programy 2 i 3.

**Gotowy komponent:** `wstazka-przewijania.js` (jeden plik, bez zależności).

**Użycie:**

```html
<nav>Prace <span id="wstazka" style="display:inline-block;width:60px;height:18px"></span> Kontakt</nav>
<script src="wstazka-przewijania.js"></script>
<script>scrollRibbon(document.getElementById("wstazka"));</script>
```

**Kod pliku `wstazka-przewijania.js`:**

```js
/**
 * Wstążka przewijania
 * Kreska w menu, która w czasie przewijania zamienia się w falującą wstążkę z trzech nitek, a po zatrzymaniu wraca do prostej linii.
 *
 * Użycie:
 *   <nav>Prace <span id="wstazka" style="display:inline-block;width:60px;height:18px"></span> Kontakt</nav>
 *   <script src="wstazka-przewijania.js"></script>
 *   <script>scrollRibbon(document.getElementById("wstazka"));</script>
 *
 * Mechanizm: prędkość przewijania (wygładzona, od −3 do 3) podnosi amplitudę fali, a położenie
 * przewijania przesuwa jej fazę, więc wstążka wije się tym mocniej, im szybciej kręci się kółkiem.
 * Trzy nitki mają fazę przesuniętą o ±0,4 × sin, dlatego splatają się i rozchodzą.
 * Opcjonalnie wygina też pigułkę menu (0,03 × prędkość). Kolor z CSS (`color` elementu).
 * Przy „ogranicz ruch” zostaje prosta kreska.
 *
 * Zależności: brak. Jeden plik.
 */
function scrollRibbon(el, options) {
  const o = Object.assign(
    {
      scroller: window, // co przewijamy: window albo element z overflow:auto
      color: null, // kolor nitek; domyślnie `color` elementu
      shimmer: "#b3ccff", // druga barwa, w którą nitki przechodzą przy mocnym ruchu; null = bez
      strands: 3, // liczba nitek
      waves: 6, // ile radianów fali na szerokość (× x)
      maxAmplitude: 0.38, // największe wychylenie (ułamek wysokości elementu)
      sensitivity: 0.05, // ile px przewinięcia na klatkę daje prędkość 1
      maxVelocity: 3, // granica prędkości (jak uScrollDelta w oryginale)
      calm: 0.94, // wygaszanie prędkości na klatkę 60 Hz
      thickness: 1.6, // grubość nitki w środku w px
      pill: null, // element pigułki do lekkiego wygięcia; null = bez
      bend: 0.03, // siła wygięcia pigułki × prędkość
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { display: "block", width: "100%", height: "100%", pointerEvents: "none" });
  el.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  let W = 1, H = 1, dpr = 1;
  function resize() {
    const r = el.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    draw();
  }

  const target = o.scroller === window ? window : o.scroller;
  const pos = () => (target === window ? window.scrollY : target.scrollTop);
  let lastPos = pos(), velocity = 0, amp = 0, phase = 0, time = 0;
  const onScroll = () => wake();
  target.addEventListener("scroll", onScroll, { passive: true });

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const base = o.color || getComputedStyle(el).color;
    const n = 48, mid = H / 2;
    for (let s = 0; s < o.strands; s++) {
      // pierwsza nitka biegnie równo, kolejne z fazą przesuniętą o ±0,4 × sin / cos
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const shift = s === 0 ? 0 : (s % 2 ? Math.sin : Math.cos)(phase * 2 + u) * 0.4 * Math.ceil(s / 2);
        const taper = Math.sin(Math.PI * u); // końce przyklejone do osi
        const y = mid + Math.sin(u * o.waves + (phase + shift) * 4) * amp * H * taper - amp * H * 0.08;
        pts.push([u * W, y]);
      }
      const k = Math.min(1, amp / o.maxAmplitude);
      // nitka grubsza w środku, cienka na końcach: rysowana jako wypełniony kształt soczewki
      const th = o.thickness * (s === 0 ? 1 : 0.7) * (0.6 + 0.4 * (1 - k * 0.5));
      ctx.beginPath();
      pts.forEach(([x, y], i) => { const w = th * Math.sin(Math.PI * (i / n)) + 0.25; i ? ctx.lineTo(x, y - w) : ctx.moveTo(x, y - w); });
      for (let i = n; i >= 0; i--) { const [x, y] = pts[i]; const w = th * Math.sin(Math.PI * (i / n)) + 0.25; ctx.lineTo(x, y + w); }
      ctx.closePath();
      if (o.shimmer && k > 0.02) {
        const g = ctx.createLinearGradient(0, 0, W, 0);
        const off = (Math.sin(time * 3) + 1) / 2;
        g.addColorStop(0, base); g.addColorStop(Math.min(0.95, 0.25 + off * 0.5), o.shimmer); g.addColorStop(1, base);
        ctx.fillStyle = g;
      } else ctx.fillStyle = base;
      ctx.globalAlpha = s === 0 ? 1 : 0.35 + 0.5 * k;
      if (s > 0 && k < 0.02) continue; // w spoczynku jedna prosta kreska
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (o.pill) o.pill.style.transform = Math.abs(velocity) > 0.01 ? `skewY(${(velocity * o.bend * 20).toFixed(2)}deg)` : "";
  }

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    const f = dt * 60;
    const p = pos(), d = p - lastPos; lastPos = p;
    const v = Math.max(-o.maxVelocity, Math.min(o.maxVelocity, (d / f) * o.sensitivity * 3));
    velocity += (v - velocity) * Math.min(1, 0.25 * f);
    velocity *= Math.pow(o.calm, f);
    const ampT = reduce ? 0 : Math.sqrt(Math.min(1, Math.abs(velocity) / o.maxVelocity)) * o.maxAmplitude * 1.3;
    amp += (Math.min(o.maxAmplitude, ampT) - amp) * Math.min(1, 0.12 * f);
    time += dt;
    phase = time * 0.5 + p * 0.003; // położenie przewijania przesuwa fazę fali
    draw();
    const busy = Math.abs(velocity) > 0.002 || amp > 0.002;
    if (visible && busy) raf = requestAnimationFrame(frame);
    else { last = 0; amp = 0; velocity = 0; draw(); }
  }
  function wake() { if (!raf && visible && !reduce) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  resize();

  return {
    // ręczny impuls (np. od własnego przewijania w JS): prędkość od −3 do 3
    push(v) { velocity = Math.max(-o.maxVelocity, Math.min(o.maxVelocity, velocity + v)); wake(); },
    set(next) { Object.assign(o, next); draw(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      target.removeEventListener("scroll", onScroll);
      if (o.pill) o.pill.style.transform = "";
      canvas.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { scrollRibbon };
```

---

## Animacja 07: Przyciski z poświatą

**Co znajduje się na animacji:** W banerze cookies najechany przycisk dostaje jasną poświatę wokół ramki i pogrubiony napis. Po kliknięciu baner znika, a w prawym górnym rogu wysuwa się odtwarzacz muzyki.

**Jak to jest zrobione:** Zwykły CSS. Po najechaniu w krótkim przejściu zmieniają się tło, kolor ramki i cień wokół niej, a napis grubieje przez cień tekstu, więc przycisk nie zmienia szerokości. Baner gaśnie przejściem krycia, a odtwarzacz rusza z opóźnieniem i dojeżdża z wyhamowaniem. Nasz komponent robi to samo i wysuwa dowolny wskazany element.

**Gdzie pasuje:** Przyciski

**Parametry odczytane z oryginału:** Przyciski: background-color i box-shadow 200 ms, ease-out, ramka 2 px rgba(255,255,255,.5), promień 500 px. Znikanie banera 400 ms. Odtwarzacz: opacity i transform 2000 ms, cubic-bezier(.215,.61,.355,1), opóźnienie 1500 ms.

**Gotowy komponent:** `przycisk-poswiata.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="zgoda"><p>Używamy plików cookie.</p>
  <button data-primary>Akceptuję</button> <button>Odrzucam</button></div>
<div id="player" hidden>…</div>
<script src="przycisk-poswiata.js"></script>
<script>glowButtons(document.getElementById("zgoda"), { reveal: document.getElementById("player") });</script>
```

**Kod pliku `przycisk-poswiata.js`:**

```js
/**
 * Przyciski z poświatą
 * Zaokrąglone przyciski, które po najechaniu dostają jasną poświatę wokół ramki i pogrubiony napis; kliknięcie gasi panel i z opóźnieniem wysuwa kolejny element.
 *
 * Użycie:
 *   <div id="zgoda"><p>Używamy plików cookie.</p>
 *     <button data-primary>Akceptuję</button> <button>Odrzucam</button></div>
 *   <div id="player" hidden>…</div>
 *   <script src="przycisk-poswiata.js"></script>
 *   <script>glowButtons(document.getElementById("zgoda"), { reveal: document.getElementById("player") });</script>
 *
 * Wszystko to zwykły CSS (przejścia koloru tła i cienia), więc działa bez płótna i bez WebGL.
 * Ramkę, tło i poświatę bierze z opcji, a kolor napisu z panelu (wygrywają z regułą button{…} strony). Krój, odstępy
 * i zaokrąglenie przycisku możesz ustawić w swoim CSS.
 *
 * Zależności: brak. Jeden plik.
 */
function glowButtons(panel, options) {
  const o = Object.assign(
    {
      selector: "button", // które elementy w panelu są przyciskami
      border: "rgba(255,255,255,.5)", // ramka 2 px (w oryginale biel z kryciem 0,5)
      borderHover: "rgba(255,255,255,.95)", // ramka po najechaniu
      glow: "rgba(255,255,255,.45)", // kolor poświaty wokół ramki
      glowSize: 12, // rozmycie poświaty w px
      fill: "transparent", // tło zwykłego przycisku
      fillHover: "rgba(255,255,255,.08)", // tło zwykłego przycisku po najechaniu
      primaryFill: "rgba(150,150,230,.45)", // tło przycisku z atrybutem data-primary
      primaryFillHover: "rgba(170,170,245,.6)", // to samo po najechaniu
      duration: 200, // czas przejścia tła i cienia w ms (ease-out)
      fadeOut: 400, // czas gaszenia panelu po kliknięciu w ms
      enter: true, // panel wjeżdża przy starcie
      reveal: null, // element, który wysuwa się po kliknięciu (np. odtwarzacz)
      revealDuration: 2000, // czas wjazdu tego elementu w ms
      revealDelay: 1500, // opóźnienie wjazdu w ms
      revealFrom: "translate3d(0,-24px,0)", // skąd wjeżdża
      revealOpacity: 1, // krycie po wjeździe (w oryginale 0,8)
      ease: "cubic-bezier(.215,.61,.355,1)", // krzywa wjazdów (szybki start, długie hamowanie)
      onChoice: null, // funkcja(przycisk) wołana po kliknięciu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "atglow";
  const ms = (v) => (reduce ? 0 : v) + "ms";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById(`${P}-style`);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = `${P}-style`;
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.${P}__btn){cursor:pointer;font:inherit;text-transform:inherit;letter-spacing:inherit;padding:.45em 1.35em;border-radius:500px;--${P}-now-b:var(--${P}-border);--${P}-now-f:var(--${P}-fill);--${P}-now-s:0 0 0 0 transparent;--${P}-now-t:none}
:where(.${P}__btn[data-primary]){--${P}-now-f:var(--${P}-pfill)}
:where(.${P}__btn:hover,.${P}__btn:focus-visible,.${P}__btn.${P}--hot){--${P}-now-b:var(--${P}-border-h);--${P}-now-f:var(--${P}-fill-h);--${P}-now-s:0 0 var(--${P}-gs) 0 var(--${P}-glow),inset 0 0 calc(var(--${P}-gs) * .5) 0 var(--${P}-glow);--${P}-now-t:.35px 0 0 currentColor,-.35px 0 0 currentColor}
:where(.${P}__btn[data-primary]:hover,.${P}__btn[data-primary]:focus-visible,.${P}__btn[data-primary].${P}--hot){--${P}-now-f:var(--${P}-pfill-h)}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);
  // to, bez czego efekt nie działa, idzie wprost na element: reguły strony (button{…}, *{transition:…}) tego nie ruszą
  const before = new Map();
  const pin = (node, css) => { if (!before.has(node)) before.set(node, node.getAttribute("style")); for (const k in css) node.style.setProperty(k, css[k]); };
  const unpin = () => before.forEach((v, node) => { if (node.getAttribute("style") !== v) { if (v === null) node.removeAttribute("style"); else node.setAttribute("style", v); } });

  const panelStyle = panel.getAttribute("style");
  const vars = { border: o.border, "border-h": o.borderHover, glow: o.glow, gs: o.glowSize + "px", fill: o.fill, "fill-h": o.fillHover, pfill: o.primaryFill, "pfill-h": o.primaryFillHover, d: ms(o.duration) };
  for (const k in vars) panel.style.setProperty(`--${P}-${k}`, vars[k]);
  const buttons = [...panel.querySelectorAll(o.selector)];
  buttons.forEach((b) => {
    b.classList.add(`${P}__btn`);
    pin(b, { color: "inherit", border: `2px solid var(--${P}-now-b)`, "background-color": `var(--${P}-now-f)`, "box-shadow": `var(--${P}-now-s)`, "text-shadow": `var(--${P}-now-t)`, outline: "none",
      transition: ["background-color", "box-shadow", "border-color", "text-shadow"].map((k) => `${k} var(--${P}-d) ease-out`).join(",") });
  });

  // wjazd elementu: krycie i przesunięcie z krzywą wyhamowania
  function slideIn(el, duration, delay, opacity) {
    el.hidden = false;
    el.style.transition = "none";
    el.style.opacity = "0";
    el.style.transform = o.revealFrom;
    el.style.pointerEvents = "none";
    void el.offsetWidth; // wymuś przeliczenie, żeby przejście ruszyło od stanu startowego
    el.style.transition = `opacity ${ms(duration)} ${o.ease} ${ms(delay)},transform ${ms(duration)} ${o.ease} ${ms(delay)}`;
    el.style.opacity = String(opacity);
    el.style.transform = "translate3d(0,0,0)";
    el.style.pointerEvents = "";
  }

  let timer = 0, dead = false;
  const onClick = (e) => {
    const b = e.target.closest(`.${P}__btn`);
    if (!b || !panel.contains(b)) return;
    panel.style.transition = `opacity ${ms(o.fadeOut)} ease-out`;
    panel.style.opacity = "0";
    panel.style.pointerEvents = "none";
    clearTimeout(timer);
    timer = setTimeout(() => { panel.hidden = true; }, reduce ? 0 : o.fadeOut);
    if (o.reveal) slideIn(o.reveal, o.revealDuration, o.revealDelay, o.revealOpacity);
    if (o.onChoice) o.onChoice(b);
  };
  panel.addEventListener("click", onClick);

  const api = {
    // pokaż panel ponownie (z wjazdem) i schowaj element odsłaniany kliknięciem
    show() {
      clearTimeout(timer);
      panel.style.pointerEvents = "";
      if (o.reveal) { o.reveal.style.transition = `opacity ${ms(o.fadeOut)} ease-out`; o.reveal.style.opacity = "0"; o.reveal.style.pointerEvents = "none"; }
      slideIn(panel, o.revealDuration * 0.5, 0, 1);
    },
    // odsłoń dowolny element tym samym wjazdem (czas, opóźnienie, krycie)
    reveal(el, duration = o.revealDuration, delay = o.revealDelay, opacity = o.revealOpacity) { slideIn(el, duration, delay, opacity); },
    destroy() {
      if (dead) return;
      dead = true;
      clearTimeout(timer);
      panel.removeEventListener("click", onClick);
      buttons.forEach((b) => { b.classList.remove(`${P}__btn`, `${P}--hot`); if (!b.getAttribute("class")) b.removeAttribute("class"); });
      unpin();
      ["transition", "opacity", "transform", "pointerEvents"].forEach((k) => (panel.style[k] = ""));
      if (panel.getAttribute("style") !== panelStyle) { if (panelStyle === null) panel.removeAttribute("style"); else panel.setAttribute("style", panelStyle); } // odczyt przed usunięciem: bez niego Chrome zostawia puste style=""
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
  if (o.enter) slideIn(panel, o.revealDuration * 0.5, 150, 1);
  return api;
}

if (typeof module !== "undefined" && module.exports) module.exports = { glowButtons };
```

---

## Animacja 08: Wideo w plamie światła

**Co znajduje się na animacji:** Przy przewijaniu logo zjeżdża w dół, a za nim rozbłyska miękka, okrągła plama światła, w której widać fragmenty filmów z projektów. Obok unoszą się szklane meduzy.

**Jak to jest zrobione:** Scena 3D przesuwa kamerę zgodnie z przewijaniem. Wideo projektów jest teksturą w kilku programach (tVideo) i wygasa ku brzegom plamy, więc wygląda jak okno w mgle.

**Gdzie pasuje:** Przewijanie

**Parametry odczytane z oryginału:** Przewijanie to prawdziwy div z przewijaniem (FXScroll), 1 do 1 z kółkiem myszy, maks. 20 079 px. Plama korzysta z poświaty bloom o sile od 0,32 do 1,0 (program 54).

**Gotowego komponentu nie ma.** Zbuduj tę animację od zera według opisu i parametrów powyżej.

---

## Animacja 09: Napis za szklanym logo

**Co znajduje się na animacji:** Duży napis CREATIVE DIGITAL EXPERIENCES stoi w scenie, a przed nim obraca się szklany pierścień. Litery widziane przez szkło są wygięte i rozszczepione, obok wjeżdża krótki opis studia.

**Jak to jest zrobione:** Najpierw rysowana jest scena z napisem, potem szkło, które bierze ten obraz i przesuwa go według kształtu i nierówności powierzchni. Napisy wchodzą litera po literze, każda z własnym opóźnieniem.

**Gdzie pasuje:** Hero, Napisy

**Parametry odczytane z oryginału:** Wejście liter z krzywą cubicOut, zapas między literami 0,3 (uPadding), 11 liter i 2 słowa w pierwszym napisie (programy 73, 75, 76). Przesunięcie obrazu przez szkło 0,05 × normalna.

**Gotowy komponent:** `tekst-za-szklem.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="scena" style="height:420px;background:#141414;color:#fff">
  <h1>Twój<br>napis</h1>
</div>
<script src="tekst-za-szklem.js"></script>
<script>textBehindGlass(document.getElementById("scena"));</script>
```

**Kod pliku `tekst-za-szklem.js`:**

```js
/**
 * Tekst za szkłem
 * Wielki napis wchodzi litera po literze, a przed nim obraca się szklany pierścień, który wygina i rozszczepia litery widziane przez szkło.
 *
 * Użycie:
 *   <div id="scena" style="height:420px;background:#141414;color:#fff">
 *     <h1>Twój<br>napis</h1>
 *   </div>
 *   <script src="tekst-za-szklem.js"></script>
 *   <script>textBehindGlass(document.getElementById("scena"));</script>
 *
 * Mechanizm: najpierw rysowana jest scena z napisem (do tekstury), potem szkło, które bierze ten obraz
 * i przesuwa go według normalnej powierzchni pierścienia (0,05 × normalna), osobno dla czerwieni,
 * zieleni i błękitu. Brzeg świeci barwą z tęczy zależną od kąta patrzenia (Fresnel).
 * Litery wchodzą kolejno z krzywą cubicOut i zapasem 0,3. Krój i kolor napisu z CSS.
 * Tekst zostaje w HTML. Bez WebGL zostaje zwykły napis; przy „ogranicz ruch” litery stoją od razu
 * na miejscu, a pierścień się nie obraca.
 *
 * Zależności: brak. Jeden plik.
 */
function textBehindGlass(stage, options) {
  const o = Object.assign(
    {
      text: null, // element z napisem; domyślnie pierwszy nagłówek w scenie
      ringX: 0.62, // środek pierścienia w poziomie (ułamek szerokości sceny)
      ringY: 0.5, // środek w pionie
      radius: 0.3, // promień pierścienia (ułamek krótszego boku sceny)
      tube: 0.34, // grubość rurki względem promienia
      spin: 0.35, // obroty wokół osi pionowej na sekundę
      follow: 0.08, // jak szybko pierścień podąża za kursorem; 0 = stoi w miejscu
      followArea: null, // [x0, y0, x1, y1] w ułamkach sceny: pierścień idzie za kursorem tylko w tym polu, np. żeby nie stał na czytanym napisie
      refraction: 0.05, // przesunięcie obrazu przez szkło (× normalna, w ułamku sceny)
      dispersion: 0.16, // rozszczepienie barw: różnica przesunięcia między kanałami
      rainbow: 0.55, // siła tęczowego brzegu
      tint: "#ffffff", // barwa odblasku i tafli szkła
      duration: 1800, // czas wejścia liter w ms
      padding: 0.3, // zapas między literami (jak uPadding w oryginale)
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const textEl = o.text || stage.querySelector("h1,h2,h3,p") || stage;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: true });
  if (!gl) return null;

  if (getComputedStyle(stage).position === "static") stage.style.position = "relative";
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none" });
  canvas.setAttribute("aria-hidden", "true");
  stage.appendChild(canvas);
  textEl.style.webkitTextFillColor = "transparent";

  const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `precision highp float;
  varying vec2 vUv;
  uniform sampler2D uScene; uniform vec2 uSize, uCenter; uniform float uR, uTube, uAng, uRefr, uDisp, uRainbow, uTime;
  uniform vec3 uTint;
  vec3 hue(float h){ return clamp(abs(mod(h * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); }
  void main(){
    vec2 px = vUv * uSize;
    vec4 scene = texture2D(uScene, vUv);
    // pierścień obrócony wokół osi pionowej: oś x skrócona o |cos|
    float c = cos(uAng), s = sin(uAng);
    float sx = max(abs(c), .1);
    vec2 q = (px - uCenter); q.x /= sx;
    float d = length(q);
    float u = (d - uR) / (uR * uTube);          // -1..1 w poprzek rurki
    if (abs(u) >= 1.) { gl_FragColor = scene; return; }
    float nz = sqrt(1. - u * u);
    vec2 dir = d > 0. ? q / d : vec2(0.);
    vec2 n2 = dir * u; n2.x *= sign(c) * sx;     // normalna wraca do ekranu
    n2.x += s * .35 * nz;                         // skręt pierścienia przesuwa odbicie
    float fres = pow(1. - nz, 1.);
    // załamanie: przesunięcie obrazu o normalną, każdy kanał trochę inaczej
    vec2 off = n2 * uRefr * min(uSize.x, uSize.y) / uSize;
    vec4 acc = vec4(0.);
    for (int i = 0; i < 5; i++) {
      float k = 1. + (float(i) - 2.) * .06;      // lekkie rozmycie wzdłuż normalnej
      float r = texture2D(uScene, vUv - off * k * (1. - uDisp)).r;
      vec4 g = texture2D(uScene, vUv - off * k);
      float b = texture2D(uScene, vUv - off * k * (1. + uDisp)).b;
      acc += vec4(r, g.g, b, g.a);
    }
    acc /= 5.;
    // tafla, tęczowy brzeg i odblask
    vec3 rb = hue(fres * .5 + uAng * .08 + uTime * .05) * uRainbow * smoothstep(.25, .95, fres);
    float spec = pow(max(0., dot(normalize(vec3(n2, nz)), normalize(vec3(-.45, .55, .7)))), 28.);
    float edge = smoothstep(1., .9, abs(u));
    vec3 col = acc.rgb + rb * .9 + uTint * (spec * .9 + .05 + fres * .12);
    float a = max(acc.a, clamp(.1 + fres * .55 + spec * .9 + length(rb) * .35, 0., 1.));
    gl_FragColor = vec4(col, a) * edge + scene * (1. - edge);
  }`;
  const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
  const U = {};
  ["uScene", "uSize", "uCenter", "uR", "uTube", "uAng", "uRefr", "uDisp", "uRainbow", "uTime", "uTint"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  // ---------- scena z napisem: litery w miejscach z HTML ----------
  const pen = document.createElement("canvas").getContext("2d");
  let W = 1, H = 1, dpr = 1, letters = [];
  function measure() {
    const sb = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, sb.width); H = Math.max(1, sb.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    pen.canvas.width = canvas.width; pen.canvas.height = canvas.height;
    letters = [];
    const walker = document.createTreeWalker(textEl, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const cs = getComputedStyle(node.parentElement);
      const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const chars = Array.from(node.data);
      let idx = 0;
      for (const ch of chars) {
        const len = ch.length;
        if (ch.trim()) {
          range.setStart(node, idx); range.setEnd(node, idx + len);
          const r = range.getClientRects()[0];
          if (r) {
            let g = ch;
            if (cs.textTransform === "uppercase") g = g.toUpperCase();
            letters.push({ g, font, color: cs.color, x: r.left - sb.left, y: r.top - sb.top, w: r.width, h: r.height, size: parseFloat(cs.fontSize) });
          }
        }
        idx += len;
      }
    }
    wake();
  }

  const cubicOut = (x) => 1 - Math.pow(1 - x, 3);
  function paintScene(t) {
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height);
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.textBaseline = "alphabetic";
    const n = letters.length;
    letters.forEach((L, i) => {
      // każda litera ma własne okno czasu: start rośnie z numerem litery
      const st = (i / Math.max(1, n)) * (1 - o.padding);
      const p = cubicOut(Math.min(1, Math.max(0, (t - st) / o.padding)));
      if (p <= 0) return;
      pen.font = L.font;
      const mt = pen.measureText(L.g);
      const asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent;
      const base = L.y + (L.h - asc - desc) / 2 + asc;
      pen.save();
      pen.globalAlpha = p;
      pen.translate(L.x + L.w / 2, base - L.size * 0.35 + (1 - p) * L.size * 0.6);
      pen.rotate((1 - p) * -0.35);
      pen.scale(1, 0.25 + 0.75 * p); // obrót wokół osi poziomej widziany z przodu
      pen.fillStyle = L.color;
      pen.fillText(L.g, -L.w / 2, L.size * 0.35);
      pen.restore();
    });
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pen.canvas);
  }

  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  let pos = null, target = null, ang = 0.6, t0 = 0, textT = reduce ? 1 : 0, painted = -1;
  const onMove = (e) => {
    const r = stage.getBoundingClientRect();
    target = [e.clientX - r.left, e.clientY - r.top];
    if (o.followArea) {
      const [x0, y0, x1, y1] = o.followArea;
      target = [Math.min(W * x1, Math.max(W * x0, target[0])), Math.min(H * y1, Math.max(H * y0, target[1]))];
    }
    wake();
  };
  stage.addEventListener("pointermove", onMove, { passive: true });

  function draw(now) {
    if (!pos) pos = [W * o.ringX, H * o.ringY];
    const R = Math.min(W, H) * o.radius;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1i(U.uScene, 0);
    gl.uniform2f(U.uSize, W, H);
    gl.uniform2f(U.uCenter, pos[0], H - pos[1]);
    gl.uniform1f(U.uR, R);
    gl.uniform1f(U.uTube, o.tube);
    gl.uniform1f(U.uAng, ang);
    gl.uniform1f(U.uRefr, o.refraction * 2.4);
    gl.uniform1f(U.uDisp, o.dispersion);
    gl.uniform1f(U.uRainbow, o.rainbow);
    gl.uniform1f(U.uTime, now / 1000);
    gl.uniform3fv(U.uTint, hex(o.tint));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    if (!t0) t0 = now;
    if (!reduce) {
      textT = Math.min(1, (now - t0) / o.duration);
      ang += dt * o.spin * Math.PI * 2;
      if (target && o.follow > 0 && pos) {
        const k = 1 - Math.pow(1 - o.follow, dt * 60);
        pos[0] += (target[0] - pos[0]) * k; pos[1] += (target[1] - pos[1]) * k;
      }
    }
    if (painted !== textT) { paintScene(textT); painted = textT; }
    draw(now);
    if (visible && !reduce) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(() => { measure(); painted = -1; pos = null; }); ro.observe(stage);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(stage);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); painted = -1; });
  measure();

  return {
    replay() { t0 = 0; painted = -1; wake(); }, // litery wchodzą od nowa
    moveTo(x, y) { target = [x, y]; wake(); }, // pierścień jedzie do punktu (px względem sceny)
    redraw() { measure(); painted = -1; }, // po zmianie treści napisu
    set(next) { Object.assign(o, next); wake(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      stage.removeEventListener("pointermove", onMove);
      canvas.remove(); textEl.style.webkitTextFillColor = "";
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { textBehindGlass };
```

---

## Animacja 10: Karty wokół szklanego kręgosłupa

**Co znajduje się na animacji:** Szklane karty projektów wiszą wokół pionowej kolumny przypominającej kręgosłup, otoczonej chmurami kolorowych cząsteczek. Przewijanie zjeżdża kamerą w dół i kolejne karty wysuwają się na pierwszy plan.

**Jak to jest zrobione:** Karty i kolumna to modele w scenie 3D, a pozycja kamery wynika z przewijania. Kwiaty i pył to setki tysięcy punktów liczonych na karcie graficznej, które płyną po krzywych i uciekają przed kursorem.

**Gdzie pasuje:** Karty i listy, Przewijanie

**Parametry odczytane z oryginału:** Do 262 144 cząsteczek na warstwę (tekstura 512 × 512), 10 krzywych po 250 punktów, szum curl: skala 2, tempo 5. Odpychanie przez kursor 0,8 do 10 (uMouseStrength). Programy 21 do 28, 64, 101, 129.

**Gotowy komponent:** `spirala-kart-przewijanie.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="trasa" style="height:900vh">
  <div id="scena" style="position:sticky;top:0;height:100vh">
    <a data-card href="/kurs-1"><img src="okladka.jpg" alt=""><h3>Kurs n8n</h3><p>34 lekcje</p></a>
  </div>
</section>
<script src="spirala-kart-przewijanie.js"></script>
<script>spiralCards(document.getElementById("scena"), { track: document.getElementById("trasa") });</script>
```

**Kod pliku `spirala-kart-przewijanie.js`:**

```js
/**
 * Karty wokół szklanego kręgosłupa
 * Przewijanie zjeżdża kamerą wzdłuż szklanej, segmentowej kolumny, a karty HTML zawieszone wokół niej w spirali
 * kolejno wysuwają się na pierwszy plan, mijają widza i odchodzą w górę. Wokół kolumny płyną chmury cząsteczek.
 *
 * Użycie:
 *   <section id="trasa" style="height:900vh">
 *     <div id="scena" style="position:sticky;top:0;height:100vh">
 *       <a data-card href="/kurs-1"><img src="okladka.jpg" alt=""><h3>Kurs n8n</h3><p>34 lekcje</p></a>
 *     </div>
 *   </section>
 *   <script src="spirala-kart-przewijanie.js"></script>
 *   <script>spiralCards(document.getElementById("scena"), { track: document.getElementById("trasa") });</script>
 *
 * Mechanizm: jedno płótno WebGL rysuje kolumnę (stos szklanych kręgów z tęczowym połyskiem) i cząsteczki.
 * Karty zostają elementami DOM: każda dostaje matrix3d policzone z tej samej kamery co płótno, więc jest ostra,
 * klikalna i dostępna z klawiatury. Zasłanianie: płótno leży między dwiema grupami kart. Karty bliżej kamery
 * niż oś kolumny mają z-index nad płótnem, dalsze pod nim (kolumna przykrywa je i prześwituje przez szkło).
 * Kolumna i cząsteczki powtarzają się okresowo wokół kamery, więc długość sekcji nie zwiększa kosztu.
 * Ograniczony ruch, brak WebGL albo wąski ekran (poniżej minWidth): karty w zwykłej siatce, bez sceny.
 * Zdarzenia na elemencie: "spiral:active" i "spiral:select" (detail: { index, card }).
 *
 * Zależności: brak. Jeden plik.
 */
function spiralCards(el, options) {
  const o = Object.assign(
    {
      track: null, // element, którego przewinięcie daje postęp; null = steruj przez setProgress()
      cards: "[data-card]", // selektor kart wewnątrz el; brak trafień = wszystkie dzieci el
      aspect: 1.6, // proporcje karty (szerokość / wysokość)
      cardSize: 0.5, // szerokość karty na pierwszym planie jako część szerokości sceny
      maxCardHeight: 0.6, // ale nie wyżej niż ta część wysokości sceny
      resolution: 1.3, // zapas rozdzielczości: karta w CSS jest tyle razy większa niż na pierwszym planie, więc mijając widza nie rozmywa się
      spacing: 1.45, // kąt między kolejnymi kartami wokół kolumny (radiany)
      drop: 0.85, // spadek w dół między kolejnymi kartami (jednostki sceny; karta ma 4 szerokości)
      radius: 3.3, // odległość kart od osi kolumny
      cameraRadius: 9.5, // odległość kamery od osi
      shift: 2.5, // przesunięcie karty w bok od osi (w lewo patrząc od kamery), żeby kolumna była widoczna obok
      lead: 0, // o ile kamera wyprzedza aktywną kartę po okręgu (radiany)
      yaw: -0.15, // dodatkowy obrót karty wokół pionu (radiany)
      face: 0.55, // jak mocno karty mijane z boku obracają się w stronę kamery (0 = sztywno na spirali)
      aim: 0.7, // o ile kamera celuje w lewo od osi (kolumna wypada na prawo od środka ekranu)
      hold: 0, // postój: jaka część przewinięcia każdej karty stoi w miejscu na pierwszym planie (0 = karty mijają widza bez zatrzymania, 0.55 = czytelny postój)
      ease: 0.09, // bezwładność kamery względem przewijania (na klatkę 60 Hz)
      particles: 90000, // liczba cząsteczek (kwiaty i pył)
      mouseRadius: 0.22, // zasięg odpychania cząsteczek przez kursor (część wysokości ekranu)
      mouseStrength: 0.9, // siła odpychania
      sway: 0.25, // jak mocno kamera wychyla się za kursorem
      dim: 0.5, // przyciemnienie kart, które nie są aktywne (0 = bez)
      background: "radial-gradient(70% 60% at 85% 10%, rgba(40,150,140,.35), transparent 70%), radial-gradient(60% 70% at 10% 95%, rgba(110,60,170,.35), transparent 70%), #070912", // tło sceny (CSS)
      colors: ["#ff4fbf", "#e86bff", "#a865ff", "#7a7dff", "#ff7ad0", "#4fb8ff", "#3fd8c8"], // barwy chmur cząsteczek
      minWidth: 768, // poniżej tej szerokości okna: siatka kart zamiast sceny
      onActive: null, // funkcja (index, card) przy zmianie aktywnej karty
      onSelect: null, // funkcja (index, card, event) przy kliknięciu aktywnej karty
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cards = Array.from(el.querySelectorAll(o.cards));
  if (!cards.length) cards = Array.from(el.children);
  const N = cards.length;
  const home = cards.map((c) => [c.parentNode, c.nextSibling]);
  const savedTabindex = cards.map((c) => c.getAttribute("tabindex"));

  // ---------- style: :where() = zerowa waga, wstawione na początku <head>, więc style strony wygrywają ----------
  if (!document.getElementById("spk-style")) {
    const st = document.createElement("style");
    st.id = "spk-style";
    st.textContent = `
:where(.spk-stage){position:absolute;inset:0;overflow:hidden;contain:strict}
:where(.spk-stage>canvas){position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:50}
:where(.spk-card){backface-visibility:hidden;position:absolute;left:50%;top:50%;margin:0;box-sizing:border-box;overflow:hidden;border-radius:14px;transform-origin:50% 50%;background:#1b1e2b;box-shadow:0 24px 60px rgba(0,0,0,.45);color:#fff;cursor:pointer}
:where(.spk-card:focus-visible){outline:2px solid #fff;outline-offset:4px}
:where(.spk-shade){position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:9}
:where(.spk-dimmer){position:absolute;inset:0;background:#05060c;opacity:0;border-radius:inherit}
:where(.spk-rim){position:absolute;inset:0;border-radius:inherit;padding:1.5px;background:conic-gradient(from 210deg,rgba(255,255,255,.65),rgba(120,220,255,.5),rgba(255,120,220,.55),rgba(255,255,255,.15),rgba(160,140,255,.55),rgba(255,255,255,.65));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
:where(.spk-sheen){position:absolute;inset:0;border-radius:inherit;background:linear-gradient(115deg,rgba(255,255,255,.16),rgba(255,255,255,0) 38%,rgba(255,255,255,0) 70%,rgba(255,255,255,.07))}
:where(.spk-flat){display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:20px;align-content:start}
:where(.spk-flat-card){position:relative;aspect-ratio:var(--spk-aspect,1.6);overflow:hidden;border-radius:14px}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  spiralCards._n = (spiralCards._n || 0) + 1;

  const emit = (name, i, ev) => {
    el.dispatchEvent(new CustomEvent("spiral:" + name, { bubbles: true, detail: { index: i, card: cards[i] } }));
    const fn = name === "active" ? o.onActive : o.onSelect;
    if (typeof fn === "function") fn(i, cards[i], ev);
  };

  // ---------- tryb płaski (siatka) ----------
  let mode = "", flatSaved = null;
  function mountFlat() {
    mode = "flat";
    flatSaved = { elH: el.style.height, elPos: el.style.position, trH: o.track ? o.track.style.height : "" };
    el.classList.add("spk-flat");
    el.style.setProperty("--spk-aspect", o.aspect);
    el.style.height = "auto";
    el.style.position = "relative";
    if (o.track) o.track.style.height = "auto";
    cards.forEach((c) => c.classList.add("spk-flat-card"));
  }
  function unmountFlat() {
    el.classList.remove("spk-flat");
    el.style.removeProperty("--spk-aspect");
    if (flatSaved) { el.style.height = flatSaved.elH; el.style.position = flatSaved.elPos; if (o.track) o.track.style.height = flatSaved.trH; }
    cards.forEach((c) => c.classList.remove("spk-flat-card"));
  }

  // ---------- tryb sceny ----------
  let stage = null, canvas = null, gl = null, shades = [], G = null;
  let W = 1, H = 1, dpr = 1, P = 1000, fovY = 0.7, sUnit = 100;
  const CW = 4; // szerokość karty w jednostkach sceny
  let progress = 0, sCur = 0, sTarget = 0, tweenTo = null, activeIdx = -1, time = 0;
  let mouse = [0, 0], mouseT = [0, 0], mouseS = 0, mouseST = 0;
  const S0 = -0.3, S1 = Math.max(0, N - 1) + 0.3; // zakres pozycji kamery w „numerach kart”
  const sOf = (p) => {
    const s = S0 + (S1 - S0) * p, i = Math.round(s), d = Math.abs(s - i), h = Math.min(0.95, o.hold) / 2;
    if (!(h > 0)) return s;
    if (d <= h) return i; // postój karty i
    const t = ((d - h) / (0.5 - h)) * 0.5; // połowa przejścia do sąsiedniej karty, start i koniec miękkie
    return i + Math.sign(s - i) * t * t * (3 - 2 * t);
  };
  const pOf = (s) => (S1 > S0 ? (s - S0) / (S1 - S0) : 0);

  function canWebGL() {
    try { const c = document.createElement("canvas"); return !!(c.getContext("webgl") || c.getContext("experimental-webgl")); } catch (e) { return false; }
  }

  function mountScene() {
    mode = "scene";
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    stage = document.createElement("div");
    stage.className = "spk-stage";
    stage.style.background = o.background;
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    stage.appendChild(canvas);
    cards.forEach((c, i) => {
      c.classList.add("spk-card");
      const sh = document.createElement("span");
      sh.className = "spk-shade"; sh.setAttribute("aria-hidden", "true");
      sh.innerHTML = '<span class="spk-sheen"></span><span class="spk-rim"></span><span class="spk-dimmer"></span>';
      c.appendChild(sh); shades[i] = sh.lastChild;
      const focusable = c.matches("a[href],button,[tabindex]") || c.querySelector("a[href],button,input,select,textarea,[tabindex]");
      if (!focusable) c.setAttribute("tabindex", "0");
      stage.appendChild(c);
    });
    el.appendChild(stage);
    gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) { unmountScene(); mountFlat(); return; }
    G = buildGL(gl);
    stage.addEventListener("click", onClick, true);
    stage.addEventListener("keydown", onKey);
    stage.addEventListener("focusin", onFocus);
    stage.addEventListener("scroll", onStageScroll);
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    resize();
    if (o.track) readScroll();
    sCur = sTarget = sOf(progress);
    wake();
  }
  function unmountScene() {
    cancelAnimationFrame(raf); raf = 0;
    if (stage) {
      stage.removeEventListener("click", onClick, true);
      stage.removeEventListener("keydown", onKey);
      stage.removeEventListener("focusin", onFocus);
      stage.removeEventListener("scroll", onStageScroll);
    }
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerleave", onLeave);
    cards.forEach((c, i) => {
      c.classList.remove("spk-card");
      ["transform", "width", "height", "marginLeft", "marginTop", "zIndex", "opacity", "pointerEvents", "visibility"].forEach((k) => (c.style[k] = ""));
      if (shades[i]) shades[i].parentNode.remove();
      if (savedTabindex[i] === null) c.removeAttribute("tabindex"); else c.setAttribute("tabindex", savedTabindex[i]);
      const [par, next] = home[i];
      if (par) par.insertBefore(c, next && next.parentNode === par ? next : null);
    });
    shades = [];
    if (gl) { const ext = gl.getExtension("WEBGL_lose_context"); if (ext) ext.loseContext(); }
    gl = null; G = null;
    if (stage) stage.remove();
    stage = canvas = null;
  }

  // ---------- WebGL: kolumna i cząsteczki ----------
  const PITCH = 0.82, PERIOD = 18; // wysokość jednego kręgu i okres powtarzania sceny

  function buildGL(gl) {
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const prog = (v, f, attrs) => {
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
      attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a));
      gl.linkProgram(p);
      const U = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; U[name] = gl.getUniformLocation(p, name); }
      return { p, U };
    };

    // kolumna: kręg (ciało + wyrostki) i krążek między kręgami; wierzchołki liczone raz, skręt i kołysanie w shaderze
    const pos = [], nrm = [], idx = [], unit = [];
    function shape(k, yOff, rb, squash, lobes, nu, nv, wob) {
      const base = pos.length / 3;
      const P3 = (u, v) => {
        const d = [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)];
        let r = rb * (1 + wob * Math.sin(3 * u) * Math.sin(v) * 0.6 + wob * Math.sin(5 * u + 1.3) * 0.25);
        lobes.forEach(([ax, ay, az, amp, sharp]) => {
          const l = Math.hypot(ax, ay, az); const dd = (d[0] * ax + d[1] * ay + d[2] * az) / l;
          if (dd > 0) r += rb * amp * Math.pow(dd, sharp);
        });
        return [d[0] * r, d[1] * r * squash + yOff, d[2] * r];
      };
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const u = (i / nu) * Math.PI * 2, v = 0.001 + (j / nv) * (Math.PI - 0.002);
        const p0 = P3(u, v), pu = P3(u + 0.01, v), pv = P3(u, v + 0.01);
        const a = [pu[0] - p0[0], pu[1] - p0[1], pu[2] - p0[2]], b = [pv[0] - p0[0], pv[1] - p0[1], pv[2] - p0[2]];
        let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        let l = Math.hypot(n[0], n[1], n[2]);
        if (l < 1e-9) n = [p0[0], p0[1] - yOff, p0[2]], (l = Math.hypot(n[0], n[1], n[2]) || 1);
        // normalna na zewnątrz
        if (n[0] * p0[0] + n[1] * (p0[1] - yOff) + n[2] * p0[2] < 0) l = -l;
        pos.push(p0[0], p0[1], p0[2]); nrm.push(n[0] / l, n[1] / l, n[2] / l); unit.push(k);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const a = base + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const VERT_LOBES = [
      [1, -0.2, 0.25, 0.95, 9], [-1, -0.2, 0.25, 0.95, 9], // wyrostki poprzeczne
      [0, -0.55, -1, 1.25, 10], // wyrostek kolczysty (do tyłu i w dół)
      [0.55, 0.7, -0.45, 0.3, 8], [-0.55, 0.7, -0.45, 0.3, 8], // stawy u góry
      [0, 0.1, 1, 0.12, 4], // przód trzonu
    ];
    const UNITS = Math.ceil(PERIOD / PITCH) + 2;
    for (let k = 0; k < UNITS; k++) {
      shape(k, 0, 0.62, 0.72, VERT_LOBES, 40, 22, 0.08);
      shape(k, PITCH * 0.5, 0.5, 0.28, [], 20, 8, 0.03);
    }
    const colVB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, colVB);
    const vb = new Float32Array((pos.length / 3) * 7);
    for (let i = 0; i < pos.length / 3; i++) vb.set([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], nrm[i * 3], nrm[i * 3 + 1], nrm[i * 3 + 2], unit[i]], i * 7);
    gl.bufferData(gl.ARRAY_BUFFER, vb, gl.STATIC_DRAW);
    const colIB = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, colIB);
    const use32 = pos.length / 3 > 65535 && gl.getExtension("OES_element_index_uint");
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, use32 ? new Uint32Array(idx) : new Uint16Array(idx), gl.STATIC_DRAW);

    const COMMON = `
      uniform mat4 uPV; uniform vec3 uEye; uniform float uCamY, uTime, uPeriod;
      vec3 sway(float y){ return vec3(.16 * sin(y * .33), 0., .1 * cos(y * .27)); }`;
    const colV = `precision highp float;
      attribute vec3 aPos; attribute vec3 aNrm; attribute float aUnit;
      ${COMMON}
      uniform float uBase, uPitch;
      varying vec3 vN, vW; varying float vG;
      float h(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
      void main(){
        float g = uBase + aUnit;                       // numer kręgu w całej kolumnie
        float y = g * uPitch;
        float a = .5 * sin(g * .37) + .35 * (h(g) - .5) + uTime * .05; // skręt kręgów
        float sc = .92 + .16 * h(g + 7.);
        mat2 R = mat2(cos(a), -sin(a), sin(a), cos(a));
        vec3 p = aPos * sc; p.xz = R * p.xz;
        vec3 n = aNrm; n.xz = R * n.xz;
        vec3 w = p + vec3(0., y, 0.) + sway(y);
        vN = n; vW = w; vG = g;
        gl_Position = uPV * vec4(w, 1.);
      }`;
    const colF = `precision highp float;
      ${COMMON}
      varying vec3 vN, vW; varying float vG;
      vec3 hue(float h){ // tęcza bez zieleni: róż, błękit, fiolet
        h = fract(h) * 3.; vec3 a = vec3(1., .45, .85), b = vec3(.45, .9, 1.), c = vec3(.6, .5, 1.);
        return h < 1. ? mix(a, b, h) : h < 2. ? mix(b, c, h - 1.) : mix(c, a, h - 2.); }
      vec3 env(vec3 r){
        vec3 c = mix(vec3(.07, .06, .12), vec3(.78, .74, .92), smoothstep(-.5, .8, r.y));
        c += pow(.5 + .5 * sin(r.x * 4. + r.y * 7. + r.z * 3.), 14.) * vec3(1.2, 1.15, 1.3);    // pasy świateł studyjnych
        c += vec3(.35, .7, .75) * pow(max(0., r.x), 3.) * .35 + vec3(.85, .4, .85) * pow(max(0., -r.x), 3.) * .45;
        return c;
      }
      void main(){
        vec3 n = normalize(vN), v = normalize(uEye - vW);
        float nv = abs(dot(n, v));
        float fr = pow(1. - nv, 1.6);
        vec3 r = reflect(-v, n);
        vec3 col = env(r) * (.38 + .62 * fr);
        col += hue(fr * .55 + vW.y * .04 + uTime * .04) * fr * .75;        // tęczowy brzeg szkła
        col += vec3(.22, .2, .32) * pow(nv, 3.) * .5;                       // wnętrze
        float d = length(uEye - vW);
        col *= 1. - .65 * smoothstep(8., 15., d);
        float a = mix(.62, .97, fr);
        gl_FragColor = vec4(col * a, a);
      }`;
    const col = prog(colV, colF, ["aPos", "aNrm", "aUnit"]);

    // cząsteczki: kwiaty (gęste kępy) i rzadki pył
    const NP = Math.max(0, o.particles | 0);
    const pal = o.colors.map((h) => { const n = parseInt(h.replace("#", ""), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; });
    const rnd = (() => { let s = 1234567; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
    const gauss = () => { let u = 0; for (let i = 0; i < 4; i++) u += rnd(); return (u - 2) * 0.87; };
    const blobs = [];
    const NB = 14;
    for (let b = 0; b < NB; b++) {
      const ang = rnd() * Math.PI * 2, rad = 0.8 + rnd() * 1.5;
      const c = pal[(rnd() * pal.length) | 0];
      blobs.push({ x: Math.cos(ang) * rad, z: Math.sin(ang) * rad, y: rnd() * PERIOD, s: 0.9 + rnd() * 0.9, c, subs: Array.from({ length: 16 }, () => [gauss(), gauss() * 1.4, gauss()]), r2: 0.6 + rnd() * 0.8 });
    }
    const pb = new Float32Array(NP * 8);
    for (let i = 0; i < NP; i++) {
      let x, y, z, c, size;
      if (rnd() < 0.93) {
        const b = blobs[(rnd() * NB) | 0];
        const s = b.subs[(rnd() * 16) | 0];
        // kępa z kilku podkęp, punkty bliżej powierzchni (kalafior)
        const g = [gauss(), gauss(), gauss()]; const gl2 = Math.hypot(g[0], g[1], g[2]) || 1;
        const rr = b.s * 0.17 * b.r2 * (0.8 + 0.2 * Math.pow(rnd(), 0.5));
        x = b.x + s[0] * b.s * 0.45 + (g[0] / gl2) * rr;
        y = b.y + s[1] * b.s * 0.45 + (g[1] / gl2) * rr;
        z = b.z + s[2] * b.s * 0.45 + (g[2] / gl2) * rr;
        const k = 0.85 + rnd() * 0.45, m = rnd() < 0.15 ? pal[(rnd() * pal.length) | 0] : b.c;
        c = [m[0] * k, m[1] * k, m[2] * k]; size = 0.6 + rnd() * 0.8;
      } else {
        const ang = rnd() * Math.PI * 2, rad = 0.6 + Math.pow(rnd(), 0.7) * 5.5;
        x = Math.cos(ang) * rad; z = Math.sin(ang) * rad; y = rnd() * PERIOD;
        const m = pal[(rnd() * pal.length) | 0]; c = [0.5 + m[0] * 0.5, 0.5 + m[1] * 0.5, 0.5 + m[2] * 0.5]; size = 0.35 + rnd() * 0.5;
      }
      pb.set([x, y, z, c[0], c[1], c[2], rnd(), size], i * 8);
    }
    const ptVB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ptVB); gl.bufferData(gl.ARRAY_BUFFER, pb, gl.STATIC_DRAW);
    const ptV = `precision highp float;
      attribute vec3 aPos; attribute vec3 aCol; attribute float aRnd; attribute float aSize;
      ${COMMON}
      uniform float uPx, uDpr, uAspect; uniform vec2 uMouse; uniform float uMouseR, uMouseS;
      varying vec3 vC; varying float vA;
      void main(){
        vec3 p = aPos;
        p.y = uCamY + mod(p.y - uCamY + uPeriod * .5, uPeriod) - uPeriod * .5;   // okresowo wokół kamery
        float t = uTime;
        p += .07 * vec3(sin(t * .7 + p.y * 2.1 + aRnd * 6.3), sin(t * .5 + p.x * 3.1 + aRnd * 4.), cos(t * .6 + p.z * 2.4 + aRnd * 5.));
        p += sway(p.y);
        vec4 c = uPV * vec4(p, 1.);
        // odpychanie od kursora w przestrzeni ekranu
        vec2 ndc = c.xy / c.w;
        vec2 d = (ndc - uMouse) * vec2(uAspect, 1.);
        float f = uMouseS * exp(-dot(d, d) / (uMouseR * uMouseR));
        ndc += normalize(d + 1e-5) / vec2(uAspect, 1.) * f * uMouseR * .9;
        c.xy = ndc * c.w;
        gl_Position = c;
        float dist = c.w;
        float sp = .75 + .5 * sin(t * 2.6 + aRnd * 40.);                        // iskrzenie
        vC = aCol * sp;
        vA = smoothstep(1.2, 3.5, dist) * (1. - .7 * smoothstep(9., 15., dist));
        gl_PointSize = clamp(aSize * uPx * .03 * uDpr / dist, 1., 8. * uDpr);
      }`;
    const ptF = `precision highp float;
      varying vec3 vC; varying float vA;
      void main(){
        vec2 q = gl_PointCoord - .5; float r = dot(q, q) * 4.;
        float a = (1. - smoothstep(.35, 1., r)) * vA;
        gl_FragColor = vec4(vC * a, a);
      }`;
    const pt = prog(ptV, ptF, ["aPos", "aCol", "aRnd", "aSize"]);
    return { col, pt, colVB, colIB, nIdx: idx.length, idxType: use32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, ptVB, NP, UNITS };
  }

  // ---------- macierze ----------
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  function camera(s) {
    const ang = s * o.spacing + o.lead + mouse[0] * o.sway * 0.25;
    const y = -s * o.drop + 0.1;
    const eye = [Math.sin(ang) * o.cameraRadius, y + mouse[1] * o.sway * 0.6, Math.cos(ang) * o.cameraRadius];
    const side = mouse[0] * o.sway * 0.4 - o.aim; // przesunięcie celu kamery w bok (ujemne = w lewo)
    const target = [side * Math.cos(ang), y - 0.3, -side * Math.sin(ang)];
    const f = norm(sub(target, eye)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
    return { eye, f, r, u, y };
  }
  const toCam = (c, w) => [dot(w, c.r), dot(w, c.u), -dot(w, c.f)];
  function cardPose(i, at) {
    const th = i * o.spacing;
    const sn = Math.sin(th), cs = Math.cos(th);
    return { p: [sn * o.radius - cs * o.shift, -i * o.drop, cs * o.radius + sn * o.shift], a: th + o.yaw + ((at === undefined ? th : at * o.spacing) - th) * o.face };
  }

  function resize() {
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    // ogniskowa dobrana tak, żeby aktywna karta miała zadaną szerokość na ekranie; jej piksele CSS = resolution × ekran
    const c = camera(0); const pc = toCam(c, sub(cardPose(0).p, c.eye)); const dA = -pc[2];
    const wc = Math.min(W * o.cardSize, H * o.maxCardHeight * o.aspect);
    P = (wc * dA) / CW; fovY = 2 * Math.atan(H / 2 / P); sUnit = (P / dA) * o.resolution;
    stage.style.perspective = P + "px";
    const cw = Math.round(CW * sUnit), ch = Math.round((CW / o.aspect) * sUnit);
    cards.forEach((el) => { el.style.width = cw + "px"; el.style.height = ch + "px"; el.style.marginLeft = -cw / 2 + "px"; el.style.marginTop = -ch / 2 + "px"; });
    lastKey = "";
    wake();
  }

  // ---------- kadr ----------
  let raf = 0, visible = true, last = 0, lastKey = "", frameMs = 0, frames = 0;
  function frame(now) {
    raf = 0;
    if (!gl) return;
    const t0 = performance.now();
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    time += dt;
    const k = 1 - Math.pow(1 - o.ease, dt * 60);
    if (tweenTo !== null) { sTarget += (tweenTo - sTarget) * (1 - Math.pow(0.9, dt * 60)); if (Math.abs(tweenTo - sTarget) < 0.002) { sTarget = tweenTo; tweenTo = null; } progress = pOf(sTarget); }
    sCur += (sTarget - sCur) * k;
    mouse[0] += (mouseT[0] - mouse[0]) * k * 0.6; mouse[1] += (mouseT[1] - mouse[1]) * k * 0.6;
    mouseS += (mouseST - mouseS) * k * 0.8; mouseST *= Math.pow(0.97, dt * 60);

    const cam = camera(sCur);
    const key = sCur.toFixed(4) + mouse[0].toFixed(4) + mouse[1].toFixed(4) + W + H;
    if (key !== lastKey) { placeCards(cam); lastKey = key; }
    const ai = Math.max(0, Math.min(N - 1, Math.round(sCur)));
    if (ai !== activeIdx && N) { activeIdx = ai; emit("active", ai); }
    draw(cam);
    frameMs += performance.now() - t0; frames++;
    if (visible && !document.hidden) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible && gl && !document.hidden) raf = requestAnimationFrame(frame); }

  function placeCards(cam) {
    const axisDepth = dot(sub([0, cam.y, 0], cam.eye), cam.f);
    cards.forEach((c, i) => {
      const pose = cardPose(i, sCur);
      const t = toCam(cam, sub(pose.p, cam.eye));
      const d = -t[2];
      const w = Math.abs(sCur - i);
      let op = (1 - smoothstep(2.6, 3.6, w)) * smoothstep(1.2, 2.6, d);
      if (op <= 0.003 || d < 0.6) {
        c.style.opacity = "0"; c.style.pointerEvents = "none"; c.style.transform = "scale(0)"; return;
      }
      const ca = Math.cos(pose.a), sa = Math.sin(pose.a);
      const X = toCam(cam, [ca, 0, -sa]), Y = toCam(cam, [0, 1, 0]), Z = toCam(cam, [sa, 0, ca]);
      // CSS ma oś y w dół: F·R·F, F = diag(1,-1,1)
      const m = [X[0], -X[1], X[2], 0, -Y[0], Y[1], -Y[2], 0, Z[0], -Z[1], Z[2], 0, t[0] * sUnit, -t[1] * sUnit, t[2] * sUnit + P, 1];
      c.style.transform = "matrix3d(" + m.map((v) => +v.toFixed(5)).join(",") + ")";
      const facing = Math.abs(Z[2]);
      op *= smoothstep(0.25, 0.6, facing);
      const act = 1 - smoothstep(0.15, 0.75, w);
      const front = d < axisDepth;
      c.style.zIndex = front ? String(100 + Math.round(1000 - d * 10)) : String(Math.max(1, Math.round(49 - d)));
      c.style.opacity = op.toFixed(3);
      c.style.pointerEvents = op > 0.35 ? "auto" : "none";
      const fog = smoothstep(7, 14, d) * 0.5;
      shades[i].style.opacity = Math.min(0.9, o.dim * (1 - act) + fog).toFixed(3);
    });
  }
  function smoothstep(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  function perspective(fy, asp, n, f) {
    const q = 1 / Math.tan(fy / 2), nf = 1 / (n - f);
    return [q / asp, 0, 0, 0, 0, q, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0];
  }
  function mul(a, b) {
    const r = new Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; }
    return r;
  }
  function draw(cam) {
    const { r, u, f, eye } = cam;
    const view = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1];
    const PV = new Float32Array(mul(perspective(fovY, W / H, 0.1, 60), view));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);

    // kolumna
    const C = G.col; gl.useProgram(C.p);
    gl.enable(gl.CULL_FACE); gl.depthMask(true);
    gl.bindBuffer(gl.ARRAY_BUFFER, G.colVB); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.colIB);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);
    gl.disableVertexAttribArray(3);
    gl.uniformMatrix4fv(C.U.uPV, false, PV); gl.uniform3fv(C.U.uEye, eye);
    gl.uniform1f(C.U.uTime, time); gl.uniform1f(C.U.uCamY, cam.y); gl.uniform1f(C.U.uPeriod, PERIOD);
    gl.uniform1f(C.U.uBase, Math.floor((cam.y - PERIOD / 2) / PITCH)); gl.uniform1f(C.U.uPitch, PITCH);
    gl.drawElements(gl.TRIANGLES, G.nIdx, G.idxType, 0);

    // cząsteczki
    if (G.NP) {
      const T = G.pt; gl.useProgram(T.p);
      gl.disable(gl.CULL_FACE); gl.depthMask(false);
      gl.bindBuffer(gl.ARRAY_BUFFER, G.ptVB);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
      gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 32, 24);
      gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 32, 28);
      gl.uniformMatrix4fv(T.U.uPV, false, PV); gl.uniform3fv(T.U.uEye, eye);
      gl.uniform1f(T.U.uTime, time); gl.uniform1f(T.U.uCamY, cam.y); gl.uniform1f(T.U.uPeriod, PERIOD);
      gl.uniform1f(T.U.uPx, P); gl.uniform1f(T.U.uDpr, dpr); gl.uniform1f(T.U.uAspect, W / H);
      gl.uniform2f(T.U.uMouse, mouse[0], mouse[1]); gl.uniform1f(T.U.uMouseR, o.mouseRadius); gl.uniform1f(T.U.uMouseS, mouseS * o.mouseStrength);
      gl.drawArrays(gl.POINTS, 0, G.NP);
      gl.depthMask(true);
    }
  }

  // ---------- wejście: przewijanie, kursor, klik, klawiatura ----------
  function readScroll() {
    if (!o.track || mode !== "scene") return;
    const r = o.track.getBoundingClientRect();
    const run = r.height - innerHeight;
    progress = run > 0 ? Math.max(0, Math.min(1, -r.top / run)) : 0;
    tweenTo = null; sTarget = sOf(progress); wake();
  }
  let lastMove = null;
  function onMove(e) {
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2;
    if (lastMove) mouseST = Math.min(1, mouseST + Math.hypot(x - lastMove[0], y - lastMove[1]) * 4);
    lastMove = [x, y]; mouseT = [x, y]; wake();
  }
  function onLeave() { lastMove = null; mouseT = [0, 0]; }
  const indexOf = (node) => { const c = node && node.closest && node.closest(".spk-card"); return c ? cards.indexOf(c) : -1; };
  function onClick(e) {
    const i = indexOf(e.target);
    if (i < 0) return;
    if (i !== activeIdx) { e.preventDefault(); e.stopPropagation(); api.scrollToCard(i); return; }
    emit("select", i, e);
  }
  function onKey(e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("spk-card") && !e.target.matches("a,button")) {
      e.preventDefault(); e.target.click();
    }
  }
  function onFocus(e) { const i = indexOf(e.target); if (i >= 0 && i !== activeIdx) api.scrollToCard(i); }
  function onStageScroll() { if (stage) { stage.scrollTop = 0; stage.scrollLeft = 0; } }
  const onVis = () => { if (!document.hidden) wake(); };

  // ---------- wybór trybu ----------
  function pickMode() {
    const want = reduce || !canWebGL() || window.innerWidth < o.minWidth || !N ? "flat" : "scene";
    if (want === mode) { if (mode === "scene") resize(); return; }
    if (mode === "scene") unmountScene(); else if (mode === "flat") unmountFlat();
    if (want === "scene") mountScene(); else mountFlat();
  }
  const onResize = () => pickMode();
  const onScroll = () => readScroll();

  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); });
  io.observe(el);
  window.addEventListener("resize", onResize);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVis);
  pickMode();

  const api = {
    // postęp z zewnątrz (0..1), gdy nie podano track
    setProgress(p) { progress = Math.max(0, Math.min(1, p)); tweenTo = null; sTarget = sOf(progress); wake(); },
    get progress() { return progress; },
    get active() { return activeIdx; },
    get mode() { return mode; }, // "scene" albo "flat"
    // przewiń do karty: przy track przewija stronę, bez track płynnie zmienia postęp
    scrollToCard(i, smooth) {
      i = Math.max(0, Math.min(N - 1, i | 0));
      if (mode !== "scene") { if (cards[i]) cards[i].scrollIntoView({ behavior: reduce || smooth === false ? "auto" : "smooth", block: "center" }); return; }
      if (o.track) {
        const r = o.track.getBoundingClientRect(); const run = r.height - innerHeight;
        const top = window.scrollY + r.top + pOf(i) * run;
        window.scrollTo({ top, behavior: smooth === false ? "auto" : "smooth" });
      } else { tweenTo = i; if (smooth === false) { sTarget = tweenTo; tweenTo = null; progress = pOf(i); } wake(); }
    },
    // średni czas pracy JS na klatkę (ms) od ostatniego odczytu
    stats() { const r = { frames, msPerFrame: frames ? frameMs / frames : 0 }; frameMs = 0; frames = 0; return r; },
    destroy() {
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
      if (mode === "scene") unmountScene(); else if (mode === "flat") unmountFlat();
      mode = "";
      spiralCards._n--;
      if (!spiralCards._n) { const st = document.getElementById("spk-style"); if (st) st.remove(); }
    },
  };
  return api;
}

if (typeof module !== "undefined" && module.exports) module.exports = { spiralCards };
```

---

## Animacja 11: Napis z pikselowym wejściem

**Co znajduje się na animacji:** Tytuł na karcie najpierw pojawia się jako grube piksele z przesuniętymi kopiami liter, które wyglądają jak podwojony tekst. W ciągu ok. sekundy piksele drobnieją, kopie zlewają się i zostaje ostry napis.

**Jak to jest zrobione:** Litery rysuje shader z kroju zapisanego jako mapa odległości (MSDF). W czasie wejścia obraz jest próbkowany na rzadkiej siatce, która gęstnieje, a siatka jest przesunięta o ułamek kratki, co daje duchy liter. W połowie przejścia napis lekko migocze.

**Gdzie pasuje:** Napisy

**Parametry odczytane z oryginału:** Siatka od 50 do 500 kratek w poziomie (×3) przy kryciu od 0,3 do 0,8. Przesunięcie duchów 0,2 i 0,5 szerokości kratki. Migotanie sin(czas × 40) × 0,1. Program 13 i 85 jego kopii (osobna kopia na każdy napis).

**Gotowy komponent:** `napis-pikselowe-wejscie.js` (jeden plik, bez zależności).

**Użycie:**

```html
<h2 id="tytul">Nowy projekt</h2>
<script src="napis-pikselowe-wejscie.js"></script>
<script>pixelTextReveal(document.getElementById("tytul"));</script>
```

**Kod pliku `napis-pikselowe-wejscie.js`:**

```js
/**
 * Napis z pikselowym wejściem
 * Tytuł wchodzi jako grube piksele z przesuniętymi kopiami liter, a w ciągu sekundy piksele drobnieją i zostaje ostry napis.
 *
 * Użycie:
 *   <h2 id="tytul">Nowy projekt</h2>
 *   <script src="napis-pikselowe-wejscie.js"></script>
 *   <script>pixelTextReveal(document.getElementById("tytul"));</script>
 *
 * Mechanizm: napis z HTML jest przerysowywany do tekstury i próbkowany na siatce kratek, która gęstnieje
 * w czasie wejścia (od rzadkiej do pełnej rozdzielczości). Dwie kopie liter przesunięte o ułamek
 * odległości dają duchy, które zlewają się z napisem. W połowie przejścia napis migocze.
 * Tekst zostaje w HTML (czytniki ekranu, SEO, zaznaczanie). Krój i kolor bierze z CSS elementu.
 * Animacja rusza, gdy napis wjedzie na ekran; play() odpala ją ponownie.
 * Bez WebGL albo przy włączonym „ogranicz ruch” w systemie zostaje zwykły napis.
 *
 * Zależności: brak. Jeden plik.
 */
function pixelTextReveal(el, options) {
  const o = Object.assign(
    {
      duration: 1200, // czas wejścia w ms
      delay: 0, // opóźnienie startu w ms
      cellStart: 0.13, // wielkość kratki na starcie, w ułamku wysokości litery
      cellEnd: 0.012, // wielkość kratki przed wyostrzeniem, w ułamku wysokości litery
      cellAspect: 1.7, // kratka jest tyle razy wyższa niż szersza (poziome smugi jak w oryginale)
      ghostShift: 0.55, // przesunięcie duchów na starcie, w ułamku wysokości litery
      ghostColors: ["#ffd84a", "#58a6ff"], // barwy dwóch kopii liter
      flicker: 0.1, // siła migotania w połowie przejścia (sin(czas × 40))
      autoplay: true, // start po wjechaniu na ekran
      once: true, // przy autoplay: tylko pierwsze wejście
      padding: 60, // margines płótna wokół napisu w px (na duchy)
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = !reduce && canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;

  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  Object.assign(canvas.style, { position: "absolute", pointerEvents: "none" });
  canvas.setAttribute("aria-hidden", "true");
  el.appendChild(canvas);
  el.style.webkitTextFillColor = "transparent";

  // ---------- shader ----------
  const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `precision highp float;
  varying vec2 vUv;
  uniform sampler2D uText; uniform vec2 uSize; uniform float uT, uTime, uCell, uAspect, uShift, uFlicker, uEm;
  uniform vec3 uG1, uG2;
  // próbka napisu na siatce kratek; przy pełnej ostrości zwykła próbka
  float sampleGrid(vec2 uv, float tr){
    vec2 cell = vec2(uCell, uCell * uAspect) / uSize;
    vec2 q = (floor(uv / cell) + .5) * cell;
    q += (1. - tr) * cell * vec2(.2, .5);
    float a = texture2D(uText, mix(q, uv, smoothstep(.85, 1., tr))).a;
    return mix(smoothstep(.3, .6, a), a, tr);
  }
  void main(){
    float tr = smoothstep(.3, .8, uT);
    vec2 sh = uShift * (1. - tr) * vec2(1., .08) / uSize;
    float a0 = sampleGrid(vUv, tr);
    float a1 = sampleGrid(vUv - sh, tr) * (1. - tr);
    float a2 = sampleGrid(vUv + sh * .45 + vec2(0., uShift * .04 * (1. - tr)) / uSize, tr) * (1. - tr);
    // nakładanie: napis na wierzchu, pod nim dwie kopie
    vec3 c = uG2 * a2;
    float a = a2;
    c = uG1 * a1 + c * (1. - a1); a = a1 + a * (1. - a1);
    vec3 ink = uInk;
    c = ink * a0 + c * (1. - a0); a = a0 + a * (1. - a0);
    float vis = smoothstep(0., .3, uT);
    float fl = 1. - uFlicker * 2. * (.5 + .5 * sin(uTime * 40.)) * smoothstep(.2, .15, abs(uT - .5));
    a *= vis * fl; c *= vis * fl;
    gl_FragColor = vec4(c, a);
  }`;
  const FRAG2 = FRAG.replace("uniform vec3 uG1, uG2;", "uniform vec3 uG1, uG2, uInk;");

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG2));
  gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
  const U = {};
  ["uText", "uSize", "uT", "uTime", "uCell", "uAspect", "uShift", "uFlicker", "uEm", "uG1", "uG2", "uInk"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  // ---------- napis jako tekstura ----------
  const pen = document.createElement("canvas").getContext("2d");
  let W = 1, H = 1, dpr = 1, em = 40, ink = [0, 0, 0];
  const toRgb = (css) => { pen.fillStyle = "#000"; pen.fillStyle = css; const h = pen.fillStyle; if (h[0] === "#") { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; } const m = h.match(/[\d.]+/g) || [0, 0, 0]; return [m[0] / 255, m[1] / 255, m[2] / 255]; };

  function layout() {
    if (canvas.parentNode !== el) el.appendChild(canvas); // treść podmieniona przez innerHTML
    const box = el.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return;
    const pad = o.padding;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.ceil(box.width + pad * 2); H = Math.ceil(box.height + pad * 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    Object.assign(canvas.style, { width: W + "px", height: H + "px", left: -pad + "px", top: -pad + "px" });
    pen.canvas.width = canvas.width; pen.canvas.height = canvas.height;
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.clearRect(0, 0, W, H);
    pen.textBaseline = "alphabetic";
    const cs0 = getComputedStyle(el);
    em = parseFloat(cs0.fontSize) || 40;
    ink = toRgb(cs0.color);
    // każde słowo tam, gdzie stoi w HTML, jego krojem; kolor jako maska (barwę daje uInk)
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const cs = getComputedStyle(node.parentElement);
      pen.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      if ("letterSpacing" in pen) pen.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      pen.fillStyle = "#fff";
      const re = /\S+/g;
      for (let m = re.exec(node.data); m; m = re.exec(node.data)) {
        range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
        const r = range.getClientRects()[0];
        if (!r) continue;
        let word = m[0];
        if (cs.textTransform === "uppercase") word = word.toUpperCase();
        else if (cs.textTransform === "lowercase") word = word.toLowerCase();
        const mt = pen.measureText(word);
        const asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent;
        pen.fillText(word, r.left - box.left + pad, r.top - box.top + pad + (r.height - asc - desc) / 2 + asc);
      }
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pen.canvas);
    draw();
  }

  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  let t = reduce ? 1 : 0, start = 0, dir = 1, raf = 0, clock = 0;

  function draw() {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const tr = Math.min(1, Math.max(0, (t - 0.3) / 0.5));
    const cellFrac = o.cellStart * Math.pow(o.cellEnd / o.cellStart, tr); // gęstnienie w skali logarytmicznej
    gl.uniform1i(U.uText, 0);
    gl.uniform2f(U.uSize, W, H);
    gl.uniform1f(U.uT, t);
    gl.uniform1f(U.uTime, clock);
    gl.uniform1f(U.uCell, Math.max(1, cellFrac * em));
    gl.uniform1f(U.uAspect, o.cellAspect);
    gl.uniform1f(U.uShift, o.ghostShift * em);
    gl.uniform1f(U.uFlicker, o.flicker);
    gl.uniform1f(U.uEm, em);
    gl.uniform3fv(U.uG1, hex(o.ghostColors[0]));
    gl.uniform3fv(U.uG2, hex(o.ghostColors[1] || o.ghostColors[0]));
    gl.uniform3fv(U.uInk, ink);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function frame(now) {
    raf = 0;
    clock = now / 1000;
    const k = Math.min(1, Math.max(0, (now - start) / o.duration));
    t = dir > 0 ? k : 1 - k;
    draw();
    if (k < 1) raf = requestAnimationFrame(frame);
  }
  function run(d) {
    if (reduce) return;
    dir = d; cancelAnimationFrame(raf);
    start = performance.now() + (d > 0 ? o.delay : 0);
    raf = requestAnimationFrame(frame);
  }

  let played = false;
  const io = new IntersectionObserver((en) => {
    if (!o.autoplay) return;
    if (en[0].isIntersecting && !(o.once && played)) { played = true; run(1); }
    else if (!en[0].isIntersecting && !o.once) { cancelAnimationFrame(raf); t = 0; draw(); }
  }, { threshold: 0.3 });
  io.observe(el);
  const ro = new ResizeObserver(layout); ro.observe(el);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();

  return {
    play() { run(1); }, // wejście od początku
    hide() { run(-1); }, // wyjście tą samą drogą
    redraw: layout, // wywołaj po zmianie treści napisu
    set(next) { Object.assign(o, next); draw(); },
    destroy() {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      canvas.remove(); el.style.webkitTextFillColor = "";
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { pixelTextReveal };
```

---

## Animacja 12: Przelot przez sceny

**Co znajduje się na animacji:** Szybkie przewijanie przenosi przez kilka scen jedna po drugiej: zielone laboratorium ze szklanym pierścieniem w klatce, taflę wody, panel „The Lab” i powrót do kart. Sceny przechodzą jedna w drugą ukośnym cięciem.

**Jak to jest zrobione:** Każda scena to osobny zestaw modeli. Przejście między nimi to shader, który odsłania nowy obraz wzdłuż ukośnej linii i wygina jej brzeg mapą nierówności. Woda ma lustrzane odbicie i przesuwane fale.

**Gdzie pasuje:** Przewijanie, Przejścia

**Parametry odczytane z oryginału:** Cięcie pod kątem 0,7 (uAngle), proporcja 1,6, zniekształcenie brzegu 0,025 (program 50). Woda: skala fal 1000, tempo 0,04, siła −5, jasność 2 (program 68). Promienie światła: gęstość 0,22 do 0,29, zanik 0,8 do 0,865 (program 36).

**Gotowego komponentu nie ma.** Zbuduj tę animację od zera według opisu i parametrów powyżej.

---

## Animacja 13: Najazd na szklaną kartę

**Co znajduje się na animacji:** Karta pod kursorem rozjaśnia się, a obraz w niej zaczyna płynąć jak pod wodą. Zamiast zdjęcia rusza film z projektu, a tęczowy brzeg szkła mocniej świeci.

**Jak to jest zrobione:** Shader karty miesza zdjęcie z filmem i przesuwa obraz tła mapą nierówności, która powoli płynie w czasie. Najazd zwiększa to przesunięcie i lekko powiększa obraz za szkłem, a położenie kursora przesuwa go o kilka procent.

**Gdzie pasuje:** Karty i listy

**Parametry odczytane z oryginału:** Najazd uHover od 0 do 1: przesunięcie 0,02 + 0,03 × najazd, powiększenie 1,1 + 0,05 × najazd. Mieszanie zdjęcia z filmem uVideoBlend od 0 do 1. Kursor przesuwa obraz o 0,02. Program 29.

**Gotowy komponent:** `szklana-karta-najazd.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="karta" style="width:320px;height:220px;border-radius:14px"></div>
<script src="szklana-karta-najazd.js"></script>
<script>
  glassCardHover(document.getElementById("karta"), { image: "okladka.jpg", video: "film.mp4" });
</script>
```

**Kod pliku `szklana-karta-najazd.js`:**

```js
/**
 * Szklana karta z najazdem
 * Karta pod kursorem rozjaśnia się, obraz w niej płynie jak pod wodą, zdjęcie przechodzi w film, a tęczowy brzeg szkła mocniej świeci.
 *
 * Użycie:
 *   <div id="karta" style="width:320px;height:220px;border-radius:14px"></div>
 *   <script src="szklana-karta-najazd.js"></script>
 *   <script>
 *     glassCardHover(document.getElementById("karta"), { image: "okladka.jpg", video: "film.mp4" });
 *   </script>
 *
 * Mechanizm: shader karty przesuwa obraz mapą nierówności, która powoli płynie w czasie.
 * Najazd (0 → 1) zwiększa przesunięcie z 0,02 do 0,05 i powiększenie z 1,1 do 1,15, położenie kursora
 * przesuwa obraz o 0,02, a zdjęcie płynnie przechodzi w film. Brzeg świeci barwą z tęczy.
 * image i video przyjmują adres, <img>, <video> albo <canvas> (canvas odświeżany co klatkę).
 * Przy „ogranicz ruch” karta pokazuje obraz bez falowania, najazd tylko podmienia zdjęcie na film.
 *
 * Zależności: brak. Jeden plik.
 */
function glassCardHover(el, options) {
  const o = Object.assign(
    {
      image: null, // obraz w spoczynku: adres, <img>, <canvas>
      video: null, // obraz po najechaniu: adres filmu, <video> albo <canvas>; brak = to samo zdjęcie
      distort: 0.02, // przesunięcie mapą nierówności w spoczynku (ułamek karty)
      distortHover: 0.03, // dodatek przy najechaniu
      zoom: 1.1, // powiększenie obrazu za szkłem
      zoomHover: 0.05, // dodatek przy najechaniu
      parallax: 0.02, // ile kursor przesuwa obraz
      bumpScale: 3, // skala nierówności szkła
      flow: 0.12, // tempo płynięcia nierówności
      rim: 0.35, // siła tęczowego brzegu w spoczynku (przy najechaniu × 2)
      rimWidth: 14, // szerokość brzegu w px
      radius: 14, // zaokrąglenie rogów w px (do rysowania brzegu)
      brighten: 0.08, // rozjaśnienie przy najechaniu
      ease: 0.08, // płynność najazdu (na klatkę 60 Hz)
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true });
  if (!gl) return null;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none", borderRadius: "inherit" });
  canvas.setAttribute("aria-hidden", "true");
  el.prepend(canvas);

  const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `precision highp float;
  varying vec2 vUv;
  uniform sampler2D uImg, uVid; uniform vec2 uSize, uImgAR, uVidAR, uMouse;
  uniform float uHover, uBlend, uTime, uDist, uDistH, uZoom, uZoomH, uPar, uBump, uFlow, uRim, uRimW, uRad, uBright;
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + 1.), f.x), f.y); }
  float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
  vec3 hue(float h){ return clamp(abs(mod(h * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); }
  // dopasowanie obrazu jak object-fit: cover
  vec2 cover(vec2 uv, vec2 ar){ float ca = uSize.x / uSize.y; vec2 s = ca > ar.x / ar.y ? vec2(1., (ar.x / ar.y) / ca) : vec2(ca / (ar.x / ar.y), 1.); return (uv - .5) * s + .5; }
  float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  void main(){
    float t = uTime * uFlow;
    vec2 bp = vUv * uBump * vec2(uSize.x / uSize.y, 1.);
    float e = .02;
    float n0 = fbm(bp + t), nx = fbm(bp + vec2(e, 0.) + t), ny = fbm(bp + vec2(0., e) + t);
    vec2 nrm = vec2(nx - n0, ny - n0) / e;           // nachylenie powierzchni szkła
    float dist = uDist + uDistH * uHover;
    float zoom = uZoom + uZoomH * uHover;
    vec2 uv = (vUv - .5) / zoom + .5;
    uv += nrm * dist * .25 + (uMouse - .5) * uPar * (.5 + uHover);
    vec4 a = texture2D(uImg, clamp(cover(uv, uImgAR), 0., 1.));
    vec4 b = texture2D(uVid, clamp(cover(uv, uVidAR), 0., 1.));
    vec3 col = mix(a.rgb, b.rgb, uBlend);
    col += uBright * uHover;
    // tęczowy brzeg: im bliżej krawędzi, tym mocniej (jak Fresnel na płaskiej tafli)
    vec2 px = (vUv - .5) * uSize;
    float d = -rbox(px, uSize * .5, uRad);
    float edge = 1. - smoothstep(0., uRimW, d);
    float rimK = uRim * (1. + uHover);
    vec3 rb = hue(vUv.x * .35 + vUv.y * .25 + t * .8 + n0 * .3);
    col = mix(col, col + rb * .9 + .15, edge * edge * rimK);
    // odblask po przekątnej, który przesuwa się z kursorem
    float sheen = smoothstep(.12, 0., abs((vUv.x - vUv.y) * .7 + (uMouse.x - .5) * .6 - .1)) * .12 * uHover;
    col += sheen;
    gl_FragColor = vec4(col, 1.);
  }`;
  const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
  const U = {};
  ["uImg", "uVid", "uSize", "uImgAR", "uVidAR", "uMouse", "uHover", "uBlend", "uTime", "uDist", "uDistH", "uZoom", "uZoomH", "uPar", "uBump", "uFlow", "uRim", "uRimW", "uRad", "uBright"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // ---------- źródła obrazu ----------
  function makeTex() {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  function source(src, isVideo) {
    if (!src) return null;
    if (typeof src !== "string") return src;
    const m = isVideo && /\.(mp4|webm|mov)(\?|$)/i.test(src) ? document.createElement("video") : new Image();
    if (m.tagName === "VIDEO") Object.assign(m, { muted: true, loop: true, playsInline: true, crossOrigin: "anonymous" });
    else m.crossOrigin = "anonymous";
    m.src = src;
    m.addEventListener(m.tagName === "VIDEO" ? "loadeddata" : "load", () => { dirty = true; wake(); });
    return m;
  }
  const imgSrc = source(o.image, false);
  const vidSrc = source(o.video, true) || imgSrc;
  const tImg = makeTex(), tVid = makeTex();
  const dims = (m) => m ? [m.videoWidth || m.naturalWidth || m.width || 1, m.videoHeight || m.naturalHeight || m.height || 1] : [1, 1];
  const ready = (m) => m && (m.tagName === "CANVAS" || (m.tagName === "VIDEO" ? m.readyState >= 2 : m.complete && m.naturalWidth));
  function upload(t, m) {
    if (!ready(m)) return;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m);
  }

  let W = 1, H = 1, dpr = 1, dirty = true;
  function resize() {
    const r = el.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wake();
  }

  // ---------- najazd i kursor ----------
  let hover = 0, hoverTarget = 0, blend = 0, mouse = [0.5, 0.5], mouseT = [0.5, 0.5];
  const onEnter = () => { hoverTarget = 1; if (vidSrc && vidSrc.tagName === "VIDEO") vidSrc.play().catch(() => {}); wake(); };
  const onLeave = () => { hoverTarget = 0; mouseT = [0.5, 0.5]; wake(); };
  const onMove = (e) => { const r = el.getBoundingClientRect(); mouseT = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; wake(); };
  el.addEventListener("pointerenter", onEnter);
  el.addEventListener("pointerleave", onLeave);
  el.addEventListener("pointermove", onMove, { passive: true });

  let raf = 0, visible = true, last = 0, time = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    if (!reduce) time += dt;
    const k = reduce ? 1 : 1 - Math.pow(1 - o.ease, dt * 60);
    hover += (hoverTarget - hover) * k;
    blend += (hoverTarget - blend) * k * 0.7; // film wchodzi trochę wolniej niż najazd
    mouse[0] += (mouseT[0] - mouse[0]) * k; mouse[1] += (mouseT[1] - mouse[1]) * k;
    if (dirty) { upload(tImg, imgSrc); if (vidSrc !== imgSrc) upload(tVid, vidSrc); dirty = false; }
    // film i płótno odświeżamy tylko, gdy są widoczne
    if (blend > 0.01 && vidSrc && vidSrc !== imgSrc && vidSrc.tagName !== "IMG") upload(tVid, vidSrc);
    if (imgSrc && imgSrc.tagName === "CANVAS" && blend < 0.99) upload(tImg, imgSrc);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tImg); gl.uniform1i(U.uImg, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, vidSrc === imgSrc ? tImg : tVid); gl.uniform1i(U.uVid, 1);
    gl.uniform2f(U.uSize, W, H);
    gl.uniform2fv(U.uImgAR, dims(imgSrc)); gl.uniform2fv(U.uVidAR, dims(vidSrc));
    gl.uniform2fv(U.uMouse, mouse);
    gl.uniform1f(U.uHover, hover); gl.uniform1f(U.uBlend, blend); gl.uniform1f(U.uTime, time);
    gl.uniform1f(U.uDist, reduce ? 0 : o.distort); gl.uniform1f(U.uDistH, reduce ? 0 : o.distortHover);
    gl.uniform1f(U.uZoom, o.zoom); gl.uniform1f(U.uZoomH, reduce ? 0 : o.zoomHover);
    gl.uniform1f(U.uPar, reduce ? 0 : o.parallax); gl.uniform1f(U.uBump, o.bumpScale); gl.uniform1f(U.uFlow, o.flow);
    gl.uniform1f(U.uRim, o.rim); gl.uniform1f(U.uRimW, o.rimWidth); gl.uniform1f(U.uRad, o.radius); gl.uniform1f(U.uBright, o.brighten);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // w spoczynku szkło dalej powoli płynie; przy „ogranicz ruch” pętla staje po najeździe
    const busy = !reduce || Math.abs(hover - hoverTarget) > 0.002;
    if (visible && busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  resize();

  return {
    hover(on) { on ? onEnter() : onLeave(); }, // ręczne włączenie najazdu
    pointer(x, y) { mouseT = [x, 1 - y]; wake(); }, // kursor w ułamkach karty (0..1)
    set(next) { Object.assign(o, next); wake(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointermove", onMove);
      canvas.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { glassCardHover };
```

---

## Animacja 14: Menu kategorii

**Co znajduje się na animacji:** Lista „What are you looking for?” ze strzałkami przy kategoriach. Najechana pozycja zmienia kolor z liliowego na biały, a pole „Ask me anything” rozjaśnia ramkę.

**Jak to jest zrobione:** Zwykły CSS w nakładce nad sceną. Linki mają przejście koloru z krzywą, która szybko rusza i długo hamuje. Aktywna kategoria przesuwa się w bok i dostaje poświatę napisu.

**Gdzie pasuje:** Menu

**Parametry odczytane z oryginału:** color 400 ms, cubic-bezier(0,17, 0,4, 0,02, 0,99), w regule CSS kolor rgb(198,198,198), na ekranie liliowy. Aktywna pozycja: transform i text-shadow 400 ms. Ramka pola 2 px rgba(255,255,255,0,3), przejście 800 ms.

**Gotowy komponent:** `menu-kategorii.js` (jeden plik, bez zależności).

**Użycie:**

```html
<nav id="kategorie"><a href="#strony">Strony</a><a href="#gry">Gry</a></nav>
<input id="pytanie" placeholder="Zapytaj o cokolwiek…">
<script src="menu-kategorii.js"></script>
<script>categoryMenu(document.getElementById("kategorie"), { field: document.getElementById("pytanie") });</script>
```

**Kod pliku `menu-kategorii.js`:**

```js
/**
 * Menu kategorii
 * Lista kategorii ze strzałkami: najechana pozycja szybko rozjaśnia się i długo wyhamowuje, wybrana odsuwa się w bok z poświatą napisu, a pole pytania rozjaśnia ramkę.
 *
 * Użycie:
 *   <nav id="kategorie"><a href="#strony">Strony</a><a href="#gry">Gry</a></nav>
 *   <input id="pytanie" placeholder="Zapytaj o cokolwiek…">
 *   <script src="menu-kategorii.js"></script>
 *   <script>categoryMenu(document.getElementById("kategorie"), { field: document.getElementById("pytanie") });</script>
 *
 * Linki zostają zwykłymi linkami (klawiatura i czytniki ekranu działają). Wszystko to przejścia CSS,
 * bez płótna. Krój i wielkość bierze z Twojego CSS, kolory z opcji.
 *
 * Zależności: brak. Jeden plik.
 */
function categoryMenu(list, options) {
  const o = Object.assign(
    {
      selector: "a,button", // które elementy listy są pozycjami
      arrow: "->", // znak przed każdą pozycją (pusty napis wyłącza)
      color: "#b3a3ff", // kolor pozycji w spoczynku (w oryginale liliowy)
      hoverColor: "#ffffff", // kolor najechanej i wybranej pozycji
      glow: "rgba(255,255,255,.55)", // poświata napisu wybranej pozycji
      shift: 10, // o ile px wybrana pozycja odsuwa się w bok
      duration: 400, // czas przejść koloru i przesunięcia w ms
      ease: "cubic-bezier(.17,.4,.02,.99)", // krzywa: szybki start, bardzo długie hamowanie
      field: null, // pole tekstowe pod listą, któremu rozjaśnia się ramka
      fieldBorder: "rgba(255,255,255,.3)", // ramka pola w spoczynku (2 px)
      fieldBorderHover: "rgba(255,255,255,.75)", // ramka pola po najechaniu i przy pisaniu
      fieldDuration: 800, // czas przejścia ramki pola w ms
      active: -1, // która pozycja jest wybrana na starcie (-1 = żadna)
      onSelect: null, // funkcja(pozycja, numer) wołana po wybraniu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "atcat";
  const ms = (v) => (reduce ? 0 : v) + "ms";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById(`${P}-style`);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = `${P}-style`;
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.${P}){display:flex;flex-direction:column;align-items:flex-start;gap:.75em}
:where(.${P}__item){text-decoration:none;background:none;border:0;padding:0;font:inherit;text-transform:inherit;letter-spacing:inherit;cursor:pointer;width:fit-content;--${P}-now:var(--${P}-c);--${P}-now-x:0px;--${P}-now-g:0 0 0 transparent}
:where(.${P}__item:hover,.${P}__item:focus-visible,.${P}__item.${P}--hot){outline:none;--${P}-now:var(--${P}-h)}
:where(.${P}__item.${P}--on){--${P}-now:var(--${P}-h);--${P}-now-x:var(--${P}-s);--${P}-now-g:0 0 .55em var(--${P}-g)}
:where(.${P}__arrow){display:inline-block;letter-spacing:-.08em}
:where(.${P}__field){border-radius:50px;outline:none;--${P}-now-fb:var(--${P}-fb)}
:where(.${P}__field:hover,.${P}__field:focus,.${P}__field.${P}--hot){--${P}-now-fb:var(--${P}-fbh)}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);
  // to, bez czego efekt nie działa, idzie wprost na element: reguły strony (button{…}, *{transition:…}) tego nie ruszą
  const before = new Map();
  const pin = (node, css) => { if (!before.has(node)) before.set(node, node.getAttribute("style")); for (const k in css) node.style.setProperty(k, css[k]); };
  const unpin = () => before.forEach((v, node) => { if (node.getAttribute("style") !== v) { if (v === null) node.removeAttribute("style"); else node.setAttribute("style", v); } });

  const vars = { c: o.color, h: o.hoverColor, g: o.glow, s: o.shift + "px", d: ms(o.duration), e: o.ease, fb: o.fieldBorder, fbh: o.fieldBorderHover, fd: ms(o.fieldDuration) };
  const setVars = (node) => { for (const k in vars) node.style.setProperty(`--${P}-${k}`, vars[k]); };
  const listStyle = list.getAttribute("style"), fieldStyle = o.field ? o.field.getAttribute("style") : null;
  list.classList.add(P); setVars(list);
  const items = [...list.querySelectorAll(o.selector)];
  const arrows = [];
  items.forEach((it) => {
    it.classList.add(`${P}__item`);
    pin(it, { color: `var(--${P}-now)`, transform: `translateX(var(--${P}-now-x))`, "text-shadow": `var(--${P}-now-g)`, transition: ["color", "transform", "text-shadow"].map((k) => `${k} var(--${P}-d) var(--${P}-e)`).join(",") });
    if (o.arrow) { const s = document.createElement("atcat-arrow"); s.className = `${P}__arrow`; s.style.margin = "0 .6em 0 0"; s.textContent = o.arrow; s.setAttribute("aria-hidden", "true"); it.prepend(s); arrows.push(s); }
  });
  if (o.field) {
    o.field.classList.add(`${P}__field`); setVars(o.field);
    pin(o.field, { border: `2px solid var(--${P}-now-fb)`, transition: `border-color var(--${P}-fd) var(--${P}-e),color var(--${P}-fd) var(--${P}-e)` });
  }

  let active = -1, dead = false;
  function select(i, silent) {
    active = i;
    items.forEach((it, k) => { it.classList.toggle(`${P}--on`, k === i); if (k === i) it.setAttribute("aria-current", "true"); else it.removeAttribute("aria-current"); });
    if (!silent && o.onSelect && i >= 0) o.onSelect(items[i], i);
  }
  const onClick = (e) => {
    const it = e.target.closest(`.${P}__item`);
    if (!it || !list.contains(it)) return;
    select(items.indexOf(it));
  };
  list.addEventListener("click", onClick);
  if (o.active >= 0) select(o.active, true);

  return {
    select, // wybierz pozycję o numerze (-1 czyści wybór)
    // pokaż najazd na pozycji z kodu (np. w pokazie); null zdejmuje
    highlight(i) { items.forEach((it, k) => it.classList.toggle(`${P}--hot`, k === i)); },
    // pokaż najazd na polu z kodu
    highlightField(on) { if (o.field) o.field.classList.toggle(`${P}--hot`, !!on); },
    get active() { return active; },
    destroy() {
      if (dead) return;
      dead = true;
      list.removeEventListener("click", onClick);
      arrows.forEach((a) => a.remove());
      unpin();
      items.forEach((it) => { it.classList.remove(`${P}__item`, `${P}--on`, `${P}--hot`); it.removeAttribute("aria-current"); });
      list.classList.remove(P);
      if (o.field) o.field.classList.remove(`${P}__field`, `${P}--hot`);
      [list, ...items, o.field].forEach((n) => { if (n && !n.getAttribute("class")) n.removeAttribute("class"); });
      const back = (n, v) => { if (n.getAttribute("style") === v) return; if (v === null) n.removeAttribute("style"); else n.setAttribute("style", v); }; // odczyt przed usunięciem: bez niego Chrome zostawia puste style=""
      back(list, listStyle); if (o.field) back(o.field, fieldStyle);
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { categoryMenu };
```

---

## Animacja 15: Pasek z tytułem utworu

**Co znajduje się na animacji:** Mały odtwarzacz pod menu z przyciskami „<<” i „>>”. Tytuł utworu przesuwa się w poziomie bez końca, a po kliknięciu strzałki zmienia się na następny.

**Jak to jest zrobione:** Zwykły CSS. Dwie kopie tytułu stoją obok siebie i przesuwają się w lewo o całą swoją szerokość, więc pętla jest bez szwu. Przyciski są półprzezroczyste i rozjaśniają się po najechaniu.

**Gdzie pasuje:** Napisy

**Parametry odczytane z oryginału:** @keyframes ticker: translate3d od 0 do −100%, 9000 ms, linear, bez końca. Przyciski: krycie 0,3, mix-blend-mode color-dodge, przejście 400 ms ease-out. Ramka panelu rgba(255,255,255,0,1), mix-blend-mode plus-lighter.

**Gotowy komponent:** `pasek-utworu.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="player"></div>
<script src="pasek-utworu.js"></script>
<script>
  trackTicker(document.getElementById("player"), { tracks: ["Nocna zmiana", "Szum miasta"] });
</script>
```

**Kod pliku `pasek-utworu.js`:**

```js
/**
 * Pasek z tytułem utworu
 * Mini odtwarzacz z przyciskami „<<” i „>>”, w którym tytuł przesuwa się w poziomie bez końca i bez szwu, a po kliknięciu strzałki gaśnie i wraca jako następny.
 *
 * Użycie:
 *   <div id="player"></div>
 *   <script src="pasek-utworu.js"></script>
 *   <script>
 *     trackTicker(document.getElementById("player"), { tracks: ["Nocna zmiana", "Szum miasta"] });
 *   </script>
 *
 * Przewijanie to animacja CSS (dwie kopie tytułu jadą w lewo o swoją szerokość), więc nie obciąża procesora.
 * Krój i kolor tekstu bierze z elementu. Komponent nie odtwarza dźwięku: podłącz go w onChange.
 *
 * Zależności: brak. Jeden plik.
 */
function trackTicker(el, options) {
  const o = Object.assign(
    {
      tracks: ["Utwór 1", "Utwór 2"], // tytuły po kolei
      start: 0, // od którego tytułu zacząć
      duration: 9000, // czas jednego przejazdu tytułu w ms (w oryginale 9 s, liniowo)
      gap: "3em", // odstęp między kopiami tytułu
      tickerOpacity: 0.5, // krycie tytułu (w oryginale 0,5)
      buttonOpacity: 0.3, // krycie przycisków w spoczynku (po najechaniu 1)
      border: "rgba(255,255,255,.1)", // ramka panelu
      buttonBorder: "rgba(255,255,255,.6)", // ramka przycisków
      buttonFill: "rgba(255,255,255,.1)", // tło przycisków
      blend: true, // mieszanie barw jak w oryginale (rozjaśnia na ciemnym tle); na jasnym tle ustaw false
      prevLabel: "<<", // napis lewego przycisku
      nextLabel: ">>", // napis prawego przycisku
      onChange: null, // funkcja(numer, tytuł) po zmianie utworu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "attick";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById(`${P}-style`);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = `${P}-style`;
    sheet.dataset.uses = "0";
    sheet.textContent = `
@keyframes ${P}-run{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(-100%,0,0)}}
:where(.${P}){display:flex;align-items:center;justify-content:space-between;gap:.6em;padding:.45em .3em;border:1px solid var(--${P}-border);border-radius:7px;box-sizing:border-box}
:where(.${P}--blend){mix-blend-mode:plus-lighter}
:where(.${P}__btn){--${P}-now:var(--${P}-bop)}
:where(.${P}--blend .${P}__btn){mix-blend-mode:color-dodge}
:where(.${P}__btn:hover,.${P}__btn:focus-visible){--${P}-now:1}
:where(.${P}__view){display:block;flex:1;min-width:0;overflow:hidden;white-space:nowrap;-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
:where(.${P}__track){display:flex;width:max-content;--${P}-now:var(--${P}-top);--${P}-tr:opacity 1000ms cubic-bezier(.39,.575,.565,1) 200ms}
:where(.${P}__track.${P}--out){--${P}-now:0;--${P}-tr:opacity 400ms cubic-bezier(.39,.575,.565,1)}
:where(.${P}__copy){flex:none;animation:${P}-run var(--${P}-dur) linear infinite}
:where(.${P}--paused .${P}__copy){animation-play-state:paused}
:where(.${P}--still .${P}__copy){animation:none}
:where(.${P}--still .${P}__copy+.${P}__copy){display:none}
:where(.${P}--still .${P}__view){text-overflow:ellipsis}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);

  const elStyle = el.getAttribute("style");
  const vars = { border: o.border, bborder: o.buttonBorder, bfill: o.buttonFill, bop: o.buttonOpacity, top: o.tickerOpacity, gap: o.gap, dur: o.duration + "ms" };
  for (const k in vars) el.style.setProperty(`--${P}-${k}`, vars[k]);
  el.classList.add(P);
  if (o.blend) el.classList.add(`${P}--blend`);
  if (reduce) el.classList.add(`${P}--still`);

  // wygląd przycisków idzie wprost na element, bo reguła button{…} strony wygrałaby z arkuszem o zerowej wadze
  const BTN = `flex:none;display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:2.6em;height:2.3em;min-width:0;min-height:0;margin:0;padding:0;cursor:pointer;color:inherit;font:inherit;font-weight:700;text-transform:none;letter-spacing:normal;background:var(--${P}-bfill);border:1px solid var(--${P}-bborder);border-radius:5px;box-shadow:none;outline:none;opacity:var(--${P}-now);transition:opacity .4s ease-out`;
  const mkBtn = (label, aria) => { const b = document.createElement("button"); b.type = "button"; b.className = `${P}__btn`; b.textContent = label; b.setAttribute("aria-label", aria); b.style.cssText = BTN; return b; };
  const prev = mkBtn(o.prevLabel, "Poprzedni utwór");
  const next = mkBtn(o.nextLabel, "Następny utwór");
  const view = document.createElement("attick-view"); view.className = `${P}__view`;
  const track = document.createElement("attick-track"); track.className = `${P}__track`;
  track.style.cssText = `opacity:var(--${P}-now);transition:var(--${P}-tr)`;
  const live = document.createElement("attick-live"); live.setAttribute("aria-live", "polite");
  Object.assign(live.style, { position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" });
  view.appendChild(track);
  const saved = [...el.childNodes];
  saved.forEach((n) => n.remove());
  el.append(prev, view, next, live);

  let index = ((o.start % o.tracks.length) + o.tracks.length) % o.tracks.length, timer = 0, dead = false;
  // dwie identyczne kopie obok siebie: każda jedzie o swoją szerokość, więc pętla nie ma szwu
  function fill(title) {
    track.textContent = "";
    for (let i = 0; i < 2; i++) { const s = document.createElement("attick-copy"); s.className = `${P}__copy`; s.style.cssText = `transition:none;margin:0;padding:0 var(--${P}-gap) 0 0`; s.textContent = title; if (i) s.setAttribute("aria-hidden", "true"); track.appendChild(s); }
    live.textContent = title;
  }
  fill(o.tracks[index]);

  function go(step) {
    index = (index + step + o.tracks.length) % o.tracks.length;
    clearTimeout(timer);
    if (reduce) { fill(o.tracks[index]); }
    else {
      track.classList.add(`${P}--out`);
      timer = setTimeout(() => { fill(o.tracks[index]); track.classList.remove(`${P}--out`); }, 400);
    }
    if (o.onChange) o.onChange(index, o.tracks[index]);
  }
  const onPrev = () => go(-1), onNext = () => go(1);
  prev.addEventListener("click", onPrev);
  next.addEventListener("click", onNext);

  // poza ekranem animacja stoi
  const io = new IntersectionObserver((en) => el.classList.toggle(`${P}--paused`, !en[0].isIntersecting));
  io.observe(el);

  return {
    next: onNext,
    prev: onPrev,
    get index() { return index; },
    destroy() {
      if (dead) return;
      dead = true;
      clearTimeout(timer); io.disconnect();
      prev.remove(); next.remove(); view.remove(); live.remove();
      saved.forEach((n) => el.appendChild(n));
      el.classList.remove(P, `${P}--blend`, `${P}--still`, `${P}--paused`);
      if (!el.getAttribute("class")) el.removeAttribute("class");
      if (el.getAttribute("style") !== elStyle) { if (elStyle === null) el.removeAttribute("style"); else el.setAttribute("style", elStyle); } // odczyt przed usunięciem: bez niego Chrome zostawia puste style=""
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { trackTicker };
```

---

## Animacja 16: Zmiana kategorii

**Co znajduje się na animacji:** Po kliknięciu kategorii kamera szybko zjeżdża wzdłuż kręgosłupa, cząsteczki się rozsypują, a karty odlatują. Na ich miejsce wjeżdża nowy zestaw kart z wybranej kategorii.

**Jak to jest zrobione:** Adres zmienia się bez przeładowania (na /work), skrypt przewija scenę do nowej pozycji i podmienia karty. W kodzie kolor interfejsu trafia do kilku shaderów naraz (poświata, szkło, ramki) i jest wmieszywany płynnie.

**Gdzie pasuje:** Przejścia, Karty i listy

**Parametry odczytane z oryginału:** Kolor interfejsu #DC38C2 (uUIColor), mieszanie uUIBlend od 0 do 1. Przelot trwa ok. 2 s. Programy 3, 29, 30, 55.

**Gotowego komponentu nie ma.** Zbuduj tę animację od zera według opisu i parametrów powyżej.

---

## Animacja 17: Karta otwiera się w ekran

**Co znajduje się na animacji:** Kliknięta karta podjeżdża do kamery i zamienia się w duży ekran w grubej ramce, w którym leci film i galeria projektu. Z lewej pojawia się opis, a u góry napis „Scroll to close”.

**Jak to jest zrobione:** Adres zmienia się na podstronę projektu bez przeładowania. W oryginale kamera i karta przesuwają się w scenie 3D, a shader ekranu pokazuje wideo z lekkim załamaniem szkła. Nasz komponent robi ten sam ruch bez WebGL: ekran to element HTML, który startuje dokładnie na obrazie karty i przez przesunięcie, skalę i przechył w perspektywie dojeżdża do środka okna. Obrót kółka albo Esc zamyka go tą samą drogą, a kółko nad wstawioną listą przewija listę.

**Gdzie pasuje:** Karty i listy, Przejścia

**Parametry odczytane z oryginału:** Oryginał: podstrona /work/dark-escape, dojazd do ekranu ok. 2 s, ekran w programie 42 (wideo, nierówności, stopka), opisy w nakładce HTML. Komponent: otwarcie 2000 ms cubic-bezier(.7,0,.2,1), zamknięcie 1200 ms cubic-bezier(.6,0,.25,1), przechył 14 stopni w połowie lotu, ekran 62% szerokości okna w proporcji 16:10.

**Gotowy komponent:** `karta-na-pelny-ekran.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="projekty">
  <a class="karta" href="#projekt-1" data-desc="Krótki opis projektu"><img src="okladka.jpg" alt=""><h3>Projekt</h3></a>
</div>
<script src="karta-na-pelny-ekran.js"></script>
<script>cardToScreen(document.getElementById("projekty"), { selector: ".karta" });</script>
```

**Kod pliku `karta-na-pelny-ekran.js`:**

```js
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
```

---

## Animacja 18: Zamknięcie przewijaniem

**Co znajduje się na animacji:** Przewinięcie w dół na otwartym projekcie zamyka go. Ekran maleje z powrotem do karty, a kamera wraca do kolumny z kartami i rusza dalej w dół listy.

**Jak to jest zrobione:** To samo przewijanie, które steruje listą, w trybie projektu działa jak gest zamknięcia. Skrypt odwraca przelot kamery i przywraca adres listy.

**Gdzie pasuje:** Przejścia, Przewijanie

**Parametry odczytane z oryginału:** Powrót na adres /work. Zamknięcie trwa ok. 2 s, potem przewijanie dalej przesuwa listę kart.

**Gotowego komponentu nie ma.** Zbuduj tę animację od zera według opisu i parametrów powyżej.

---

## Animacja 19: Mrożone szkło nad sceną

**Co znajduje się na animacji:** Po kliknięciu CONTACT cała scena chowa się pod warstwą matowego, nierównego szkła. Na wierzchu pojawia się wielki napis LAX → NYC → AMS z adresem e-mail i kodem QR, a w menu CONTACT zamienia się na CLOSE.

**Jak to jest zrobione:** Ostatni shader, który składa cały obraz, przesuwa piksele sceny według tekstury nierówności i lekko powiększa obraz od środka. Jedna liczba od 0 do 1 płynnie przełącza ten tryb.

**Gdzie pasuje:** Przejścia, Tło i kursor

**Parametry odczytane z oryginału:** uContact od 0 do 1. Powiększenie 1 + uContact × 0,01 plus do 0,1 przy brzegach. Siła mrożenia 0,14, falowanie sin(czas − odległość × 30). Skala nierówności 3. W spoczynku mrożone są tylko rogi (promień 0,3). Program 55.

**Gotowy komponent:** `mrozone-szklo-nakladka.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="scena" style="height:420px">
  <div class="panel">Napisz do nas</div>
</div>
<script src="mrozone-szklo-nakladka.js"></script>
<script>const f = frostedOverlay(document.getElementById("scena"), { source: mojCanvas }); f.open();</script>
```

**Kod pliku `mrozone-szklo-nakladka.js`:**

```js
/**
 * Mrożone szkło nad sceną
 * Jedna wartość od 0 do 1 chowa scenę pod warstwą matowego, nierównego szkła, a na wierzch wchodzi treść (np. okno kontaktu).
 *
 * Użycie:
 *   <div id="scena" style="height:420px">
 *     <div class="panel">Napisz do nas</div>
 *   </div>
 *   <script src="mrozone-szklo-nakladka.js"></script>
 *   <script>const f = frostedOverlay(document.getElementById("scena"), { source: mojCanvas }); f.open();</script>
 *
 * Mechanizm: ostatni etap składania obrazu przesuwa piksele sceny według mapy nierówności
 * i lekko powiększa obraz od środka. W spoczynku mrożony jest tylko róg (promień 0,3), po otwarciu
 * całość (siła 0,14), a przez szkło biegnie fala sin(czas − odległość × 30). Scena jest przyciemniana
 * w stronę koloru `dim`, więc treść na wierzchu jest czytelna.
 * source to <canvas>, <img> albo <video> (canvas i wideo odświeżane co klatkę).
 * Komponent ustawia na elemencie atrybut data-frosted="true|false": po nim pokażesz własną treść w CSS.
 * Przy „ogranicz ruch” przejście jest natychmiastowe i bez fali.
 *
 * Zależności: brak. Jeden plik.
 */
function frostedOverlay(el, options) {
  const o = Object.assign(
    {
      source: null, // scena pod szkłem: <canvas>, <img> albo <video>
      frost: 0.14, // siła mrożenia po otwarciu
      cornerFrost: 0.08, // siła mrożenia rogu w spoczynku; 0 = czysta scena
      corner: [1, 1], // który róg jest mrożony w spoczynku (1,1 = prawy górny)
      cornerRadius: 0.3, // zasięg mrożenia rogu
      bumpScale: 3, // skala nierówności szkła
      ripple: 0.9, // siła fali biegnącej od środka
      zoom: 0.1, // powiększenie środka sceny po otwarciu
      rgbShift: 0.0015, // rozszczepienie barw po otwarciu
      blur: 0.035, // promień matowienia po otwarciu (ułamek wysokości sceny)
      dim: "#000000", // kolor, w stronę którego scena gaśnie po otwarciu
      dimAmount: 0.7, // jak mocno (0,7 = jasność 0,3 jak w oryginale)
      duration: 1200, // czas przejścia w ms
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true });
  if (!gl) return null;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", pointerEvents: "none" });
  canvas.setAttribute("aria-hidden", "true");
  el.prepend(canvas);
  el.setAttribute("data-frosted", "false");

  const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `precision highp float;
  varying vec2 vUv;
  uniform sampler2D uScene; uniform vec2 uSize, uSrcAR, uCorner; uniform float uBlur, uC, uTime, uFrost, uCornerF, uCornerR, uBump, uRipple, uZoom, uRgb, uDimK;
  uniform vec3 uDim;
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + 1.), f.x), f.y); }
  // mapa nierówności: drobne kryształki szronu na łagodnych falach
  float bump(vec2 p){ return vnoise(p) * .45 + vnoise(p * 2.7 + 3.1) * .3 + vnoise(p * 7.9 + 1.7) * .25; }
  vec2 cover(vec2 uv){ float ca = uSize.x / uSize.y, sa = uSrcAR.x / uSrcAR.y; vec2 s = ca > sa ? vec2(1., sa / ca) : vec2(ca / sa, 1.); return (uv - .5) * s + .5; }
  void main(){
    vec2 sq = (vUv - .5) * vec2(uSize.x / uSize.y, 1.) / 1.4 + .5;    // współrzędne bez rozciągania
    float d = length(sq - .5);
    vec2 uv = (vUv - .5) / (1. + uC * .01 + uC * uZoom * smoothstep(1., .1, d)) + .5;
    vec2 np = sq * uBump * 18.;
    float e = .35;
    float b0 = bump(np);
    vec2 nrm = vec2(bump(np + vec2(e, 0.)) - b0, bump(np + vec2(0., e)) - b0) / e;
    float corner = smoothstep(uCornerR, 0., length(vUv - uCorner));
    float frost = mix(corner * uCornerF, uFrost, pow(uC, 3.));
    frost *= 1. + sin(uTime - d * 30.) * uRipple;
    uv += nrm * frost * .5 * .25;
    // matowienie: 8 próbek rozrzuconych losowo wokół punktu (szron rozprasza światło),
    // każda z rozszczepieniem barw co 120 stopni
    float s = uRgb * uC;
    float blur = uBlur * (pow(uC, 2.) + corner * uCornerF * 3.);
    float rnd = h21(vUv * uSize) * 6.2832;
    vec3 col = vec3(0.);
    for (int i = 0; i < 8; i++) {
      float a = rnd + float(i) * 2.39996;
      vec2 o = vec2(cos(a), sin(a)) * blur * sqrt((float(i) + .5) / 8.) * vec2(uSize.y / uSize.x, 1.);
      col.r += texture2D(uScene, cover(uv + o + vec2(s, 0.))).r;
      col.g += texture2D(uScene, cover(uv + o + vec2(-.5, .866) * s)).g;
      col.b += texture2D(uScene, cover(uv + o + vec2(-.5, -.866) * s)).b;
    }
    col /= 8.;
    col = mix(col, uDim, pow(uC, 3.) * uDimK);
    // delikatny połysk szronu
    col += (b0 - .5) * .06 * (corner + uC);
    gl_FragColor = vec4(col, 1.);
  }`;
  const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr);
  const U = {};
  ["uBlur", "uScene", "uSize", "uSrcAR", "uCorner", "uC", "uTime", "uFrost", "uCornerF", "uCornerR", "uBump", "uRipple", "uZoom", "uRgb", "uDimK", "uDim"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  const src = o.source;
  const ready = () => src && (src.tagName === "CANVAS" || (src.tagName === "VIDEO" ? src.readyState >= 2 : src.complete && src.naturalWidth));
  const dims = () => [src.videoWidth || src.naturalWidth || src.width || 1, src.videoHeight || src.naturalHeight || src.height || 1];
  let uploaded = false;
  function upload() {
    if (!ready()) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    uploaded = true;
  }
  if (src && src.tagName === "IMG") src.addEventListener("load", () => { uploaded = false; wake(); });

  let W = 1, H = 1, dpr = 1;
  function resize() {
    const r = el.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wake();
  }
  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  let c = 0, from = 0, to = 0, start = 0, time = 0;
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    if (!reduce) time += dt;
    const k = reduce ? 1 : Math.min(1, (now - start) / o.duration);
    c = from + (to - from) * ease(k);
    const live = src && src.tagName !== "IMG";
    if (!uploaded || live) upload();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1i(U.uScene, 0);
    gl.uniform2f(U.uSize, W, H);
    gl.uniform2fv(U.uSrcAR, src ? dims() : [1, 1]);
    gl.uniform2fv(U.uCorner, o.corner);
    gl.uniform1f(U.uBlur, o.blur); gl.uniform1f(U.uC, c); gl.uniform1f(U.uTime, time);
    gl.uniform1f(U.uFrost, o.frost); gl.uniform1f(U.uCornerF, o.cornerFrost); gl.uniform1f(U.uCornerR, o.cornerRadius);
    gl.uniform1f(U.uBump, o.bumpScale); gl.uniform1f(U.uRipple, reduce ? 0 : o.ripple);
    gl.uniform1f(U.uZoom, o.zoom); gl.uniform1f(U.uRgb, o.rgbShift); gl.uniform1f(U.uDimK, o.dimAmount);
    gl.uniform3fv(U.uDim, hex(o.dim));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // scena na płótnie albo wideo i fala w szkle potrzebują ciągłej pętli
    const busy = k < 1 || live || (!reduce && (c > 0.001 || o.cornerFrost > 0));
    if (visible && busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }
  function go(v) {
    from = c; to = v; start = performance.now();
    el.setAttribute("data-frosted", v > 0.5 ? "true" : "false");
    wake();
  }

  const ro = new ResizeObserver(resize); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(el);
  resize();

  return {
    open() { go(1); }, // szkło na całą scenę
    close() { go(0); }, // powrót do sceny
    toggle() { go(to > 0.5 ? 0 : 1); return to > 0.5; },
    get value() { return c; }, // bieżąca wartość 0..1
    set(next) { Object.assign(o, next); wake(); },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      canvas.remove(); el.removeAttribute("data-frosted");
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { frostedOverlay };
```

---

## Animacja 20: Losowanie liter

**Co znajduje się na animacji:** Napis LAX → NYC → AMS przy wejściu i wyjściu przechodzi przez etap grubych pikseli, potem litery zamieniają się na losowe cyfry, aż ułożą się w docelowy tekst. Przy zamknięciu dzieje się to w odwrotnej kolejności i scena wraca ostra.

**Jak to jest zrobione:** Skrypt podmienia pojedyncze znaki na losowe i co kilka klatek zbliża je do właściwych, a shader napisu dokłada pikselowe wejście z duchami liter. Szkło znika tym samym przełącznikiem co przy wejściu.

**Gdzie pasuje:** Napisy

**Parametry odczytane z oryginału:** Losowanie ok. 1 s (odczyt z klatek co 0,1 s). Etapy widoczne w klatkach: piksele, cyfry na części pozycji (np. 2AX → NY7 → A4S), tekst docelowy. Pikselowe wejście jak w programie 13.

**Gotowy komponent:** `losowanie-liter.js` (jeden plik, bez zależności).

**Użycie:**

```html
<h1 id="miasta">WAW → KRK → GDA</h1>
<script src="losowanie-liter.js"></script>
<script>
  const s = scrambleText(document.getElementById("miasta"));
  s.play("POZ → WRO → SZZ"); // nowy napis z losowaniem
</script>
```

**Kod pliku `losowanie-liter.js`:**

```js
/**
 * Losowanie liter
 * Napis wchodzi z grubych pikseli, litery mieszają się z losowymi cyframi i po kolei układają w docelowy tekst; wyjście idzie tą samą drogą w odwrotną stronę.
 *
 * Użycie:
 *   <h1 id="miasta">WAW → KRK → GDA</h1>
 *   <script src="losowanie-liter.js"></script>
 *   <script>
 *     const s = scrambleText(document.getElementById("miasta"));
 *     s.play("POZ → WRO → SZZ"); // nowy napis z losowaniem
 *   </script>
 *
 * Tekst zostaje w HTML (czytniki ekranu i wyszukiwarki widzą docelowy napis). Na czas animacji komponent
 * rysuje litery na płótnie nałożonym na element, w kroju, rozmiarze i kolorze z CSS elementu.
 * Najlepiej wygląda z krojem o stałej szerokości znaków, ale działa z każdym.
 *
 * Zależności: brak. Jeden plik.
 */
function scrambleText(el, options) {
  const o = Object.assign(
    {
      duration: 1000, // czas całego wejścia albo wyjścia w ms
      chars: "0123456789", // z czego losowane są podmienione znaki
      scramble: /[\p{L}\p{N}]/u, // które znaki się losują (strzałki, spacje i kropki zostają)
      changeEvery: 3, // co ile klatek losowy znak zmienia się na inny
      pixelEnd: 0.55, // do jakiej części czasu trwa etap pikseli (0..1)
      lockFrom: 0.35, // od jakiej części czasu litery zaczynają trafiać na swoje miejsce
      pixelSize: 0.2, // wielkość kratki na starcie jako część wysokości liter (0.2 = litera ma ok. 5 kratek)
      ghost: 0.35, // krycie „ducha”, czyli przesuniętej kopii liter w etapie pikseli (0 wyłącza)
      flicker: 0.1, // migotanie krycia w połowie wejścia
      autoplay: true, // od razu odegraj wejście
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PAD = 24;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const small = document.createElement("canvas");
  const sctx = small.getContext("2d", { willReadFrequently: true });
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", left: -PAD + "px", top: -PAD + "px", pointerEvents: "none", display: "none" });
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.appendChild(canvas);

  let glyphs = [], W = 0, H = 0, dpr = 1, font = "", color = "#000", fontPx = 16;
  let raf = 0, t0 = 0, dir = 1, frameNo = 0, visible = true, onDone = null, pending = 0;

  // pozycje każdego znaku odczytane z prawdziwego układu tekstu
  function measure() {
    const cs = getComputedStyle(el);
    font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    color = cs.color;
    fontPx = parseFloat(cs.fontSize) || 16;
    const box = el.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.ceil(box.width + PAD * 2); H = Math.ceil(box.height + PAD * 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.font = font;
    glyphs = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.data;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (/\s/.test(ch)) continue;
        range.setStart(node, i); range.setEnd(node, i + 1);
        const r = range.getClientRects()[0];
        if (!r) continue;
        const up = cs.textTransform === "uppercase" ? ch.toUpperCase() : ch;
        const mt = ctx.measureText(up);
        glyphs.push({
          ch: up,
          x: r.left - box.left + PAD + r.width / 2,
          y: r.top - box.top + PAD + (r.height - mt.fontBoundingBoxAscent - mt.fontBoundingBoxDescent) / 2 + mt.fontBoundingBoxAscent,
          random: o.scramble.test(ch),
          lock: 0,
          cur: up,
        });
      }
    }
  }

  const pick = () => o.chars[(Math.random() * o.chars.length) | 0];
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function drawText(c, scale, dx, dy) {
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.font = font; c.textAlign = "center"; c.textBaseline = "alphabetic";
    for (const g of glyphs) c.fillText(g.cur, g.x + dx, g.y + dy);
  }

  // jeden kadr: p = postęp wejścia od 0 (nic) do 1 (gotowy napis)
  function render(p) {
    frameNo++;
    for (const g of glyphs) {
      if (!g.random) continue;
      if (p >= g.lock) g.cur = g.ch;
      else if (frameNo % o.changeEvery === 0 || g.cur === g.ch) g.cur = pick();
    }
    const tr = smooth(0.12, o.pixelEnd, p); // 0 = grube piksele, 1 = ostro
    let alpha = Math.min(1, 0.3 + p * 1.4);
    alpha *= 1 - o.flicker + Math.sin(performance.now() * 0.04) * o.flicker * (1 - smooth(0.15, 0.2, Math.abs(p - 0.5)));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    if (tr >= 0.999) {
      drawText(ctx, dpr, 0, 0);
      return;
    }
    // etap pikseli: napis w małej rozdzielczości, progowany do pełnych kratek i powiększony bez wygładzania
    // liczba kratek rośnie liniowo (jak w oryginale od 50 do 500), więc kratka maleje szybko pod koniec
    const big = Math.max(2, fontPx * o.pixelSize);
    const cell = Math.max(1, 1 / (1 / big + (1 - 1 / big) * tr));
    const sw = Math.max(1, Math.ceil(W / cell)), sh = Math.max(1, Math.ceil(H / cell));
    if (small.width !== sw || small.height !== sh) { small.width = sw; small.height = sh; }
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.clearRect(0, 0, sw, sh);
    sctx.fillStyle = "#000";
    const off = 1 - tr;
    if (o.ghost > 0) { sctx.globalAlpha = 1; drawText(sctx, 1 / cell, cell * 1 * off, cell * 2 * off); }
    const img = sctx.getImageData(0, 0, sw, sh);
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.clearRect(0, 0, sw, sh);
    drawText(sctx, 1 / cell, cell * 0.2 * off, cell * 0.5 * off);
    const main = sctx.getImageData(0, 0, sw, sh);
    const d = main.data, gd = img.data;
    for (let i = 3; i < d.length; i += 4) {
      const m = d[i] > 110 ? 255 : 0;
      const gh = gd[i] > 110 ? Math.round(255 * o.ghost * off) : 0;
      d[i] = Math.max(m, gh);
    }
    sctx.putImageData(main, 0, 0);
    // kolor napisu nakładany na maskę z kratek
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.globalCompositeOperation = "source-in";
    sctx.fillStyle = color; sctx.fillRect(0, 0, sw, sh);
    sctx.globalCompositeOperation = "source-over";
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, 0, 0, sw * cell * dpr, sh * cell * dpr);
  }

  function frame(now) {
    raf = 0;
    if (!visible) { pending = 1; return; }
    const k = Math.min(1, (now - t0) / o.duration);
    const p = dir > 0 ? k : 1 - k;
    render(p);
    if (k < 1) raf = requestAnimationFrame(frame);
    else finish();
  }

  function finish() {
    canvas.style.display = "none";
    if (dir > 0) { el.style.webkitTextFillColor = ""; el.style.visibility = ""; }
    else el.style.visibility = "hidden";
    const cb = onDone; onDone = null;
    if (cb) cb();
  }

  function start(direction) {
    cancelAnimationFrame(raf); raf = 0;
    dir = direction;
    el.style.visibility = "";
    measure();
    const span = 1 - o.lockFrom;
    for (const g of glyphs) { g.lock = o.lockFrom + Math.random() * span * 0.92; g.cur = g.random ? pick() : g.ch; }
    if (reduce) { dir > 0 ? (el.style.webkitTextFillColor = "") : (el.style.visibility = "hidden"); const cb = onDone; onDone = null; if (cb) cb(); return; }
    el.style.webkitTextFillColor = "transparent";
    canvas.style.display = "block";
    t0 = performance.now(); frameNo = 0;
    render(dir > 0 ? 0 : 1);
    raf = requestAnimationFrame(frame);
  }

  // nowy tekst: podmiana treści, a potem wejście z losowaniem
  function setText(text) {
    canvas.remove();
    el.textContent = text;
    el.appendChild(canvas);
  }

  const io = new IntersectionObserver((en) => {
    visible = en[0].isIntersecting;
    if (visible && pending) { pending = 0; t0 = performance.now() - 0; raf = requestAnimationFrame(frame); }
  });
  io.observe(el);

  const api = {
    // wejście; z argumentem najpierw podmienia napis
    play(text) {
      return new Promise((res) => {
        if (text != null && text !== el.textContent) setText(text);
        onDone = res; start(1);
      });
    },
    // wyjście: litery rozsypują się w cyfry i piksele, potem napis znika
    out() { return new Promise((res) => { onDone = res; start(-1); }); },
    // wyjście, podmiana napisu i wejście jednym wywołaniem
    async swap(text) { await api.out(); await api.play(text); },
    destroy() {
      cancelAnimationFrame(raf); io.disconnect(); canvas.remove();
      el.style.webkitTextFillColor = ""; el.style.visibility = "";
    },
  };
  if (o.autoplay) {
    if (document.fonts && document.fonts.ready) { el.style.visibility = "hidden"; document.fonts.ready.then(() => api.play()); }
    else api.play();
  }
  return api;
}

if (typeof module !== "undefined" && module.exports) module.exports = { scrambleText };
```
