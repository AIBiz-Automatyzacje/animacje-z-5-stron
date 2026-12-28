# Animacje do wdrożenia (katalog rozebrany ze strony landonorris.com)

Instrukcja dla asystenta AI, który wprowadza te animacje w projekcie użytkownika:

1. Każda animacja ma numer. Wdrażasz tylko te, które wskazał użytkownik.
2. Animacja z gotowym komponentem: zapisz podany plik w projekcie pod podaną nazwą, bez zmian w logice, podłącz go i wywołaj jak w sekcji „Użycie”. Opcje, wymagany układ HTML i ograniczenia są w komentarzu na górze kodu, przeczytaj go przed podłączeniem.
3. Projekt z bundlerem albo Reactem: dopisz `export` przed funkcją, wywołuj ją po zamontowaniu elementu, a przy odmontowaniu wywołaj `destroy()` na zwróconym obiekcie.
4. Kolory, kroje i teksty dopasuj do projektu przez opcje funkcji i CSS. Treści użytkownika nie zmieniaj i niczego nie pobieraj ze strony landonorris.com.
5. Animacja bez komponentu: zbuduj ją od zera według opisu i parametrów, na zasobach projektu.
6. Gdy po podłączeniu nic się nie dzieje, a konsola milczy, porównaj swój HTML z blokiem „Użycie”: komponent zwykle nie zgłasza braku wymaganego atrybutu.
7. Komponent wstrzykuje własny `<style>` na początek `<head>`, z regułami w `:where()`, czyli o zerowej wadze: każda reguła projektu z nim wygrywa. Jeśli coś wygląda inaczej niż w opisie, szukaj ogólnej reguły projektu (dla znacznika `a` albo `button`, albo zerującej odstępy dla `*`) i ustaw potrzebną wartość na klasie elementu w CSS projektu, zamiast zmieniać komponent.
8. Scena przypięta na czas przewijania (`position: sticky` w wysokiej sekcji): gotowy stan ma stać w miejscu przez co najmniej jedną wysokość okna przewijania, inaczej użytkownik nie zdąży go obejrzeć. Jeśli komponent nie ma opcji postoju, licz postęp sam i podawaj go przez `setProgress()`, a trasę wydłuż o długość postoju.
9. Komponenty na płótnie WebGL: przeglądarka utrzymuje naraz około 16 kontekstów, więc efekt powielany na wielu elementach (karty, kafle) twórz tylko dla elementów przy ekranie i niszcz przez `destroy()` po odjechaniu. Obrazki podawane do WebGL nie wczytają się ze strony otwartej z dysku (`file://`): testuj przez lokalny serwer albo podaj obraz jako data URI.
10. Wąski ekran (ok. 390 px): jeśli komponent nie ma wariantu na telefon, zostaw tam prosty układ bez efektu i dopilnuj, żeby nic nie rozszerzało strony w poziomie.
11. Po wdrożeniu sprawdź w przeglądarce: konsola bez błędów, strona przewija się kółkiem do końca, przy włączonym systemowym „ogranicz ruch” widać stan końcowy. Powiedz użytkownikowi, czego nie sprawdziłeś (płynność ruchu, inne przeglądarki, telefon).

## Spis

- 01 Drugi obraz odsłaniany cieczą pod kursorem (komponent `odslona-ciecza.js`)
- 02 Wejście i przejście przez rosnący znak (komponent `przejscie-przez-znak.js`)
- 03 Warstwice w tle zmieniające kolor (komponent `warstwice-w-tle.js`)
- 04 Pełny ekran maleje do kadru na tle biegnących napisów (komponent `portret-w-kadr.js`)
- 05 Odręczne pismo rysowane pociągnięciami (komponent `pismo-odreczne.js`)
- 06 Wiersze odsłaniane spod kolorowego paska (komponent `wiersze-spod-paska.js`)
- 07 Rozrzucony kolaż jadący w bok (komponent `kolaz-w-poziomie.js`)
- 08 Dwa obrazy zjeżdżające się z boków (komponent `dwa-profile.js`)
- 09 Siatka kafli z odsłoną łukiem (komponent `siatka-z-elipsa.js`)
- 10 Dolna krawędź sekcji wyginająca się w łuk (komponent `krawedz-luk.js`)
- 11 Nagłówek wyłaniający się spod łuku (komponent `naglowek-z-luku.js`)
- 12 Wachlarz kart z rozpychaniem (komponent `wachlarz-kart.js`)
- 13 Menu opadające łukiem (komponent `menu-z-elipsy.js`)
- 14 Przycisk z podmianą liter i rysowaną strzałką (sam opis)
- 15 Stopka z taśmą logotypów (sam opis)
- 16 Bryła 3D lecąca między miejscami na stronie (komponent `bryla-po-krzywej.js`)
- 17 Kadr ze zmieniającymi się zdjęciami lecący po łuku (komponent `kadr-po-krzywej.js`)
- 18 Świetlny tor 3D z biegnącym blaskiem (komponent `tor-ze-swiatla.js`)
- 19 Zdjęcie idące za kursorem (komponent `podglad-przy-kursorze.js`)
- 20 Przemiana w lustrzaną kulę (komponent `przemiana-lustrzana.js`)
- 21 Bryła w napisie do obracania (komponent `bryla-w-napisie.js`)
- 22 Obrys kręcący się na obrotnicy (komponent `obrys-na-obrotnicy.js`)

---

## Animacja 01: Drugi obraz odsłaniany cieczą pod kursorem

**Co znajduje się na animacji:** Ruch myszy po portrecie odsłania założony kask, tylko w miejscu, przez które przeszedł kursor. Plama ma ostre brzegi, rozciąga się i zawija jak płyn, a po zatrzymaniu myszy znika w około sekundę. Gdy nikt nie rusza myszą, strona sama prowadzi niewidzialny kursor po twarzy. Wokół głowy co chwilę przesuwa się z góry na dół ledwie widoczna siatka kasku.

**Jak to jest zrobione:** Karta graficzna liczy małą symulację cieczy, w którą kursor wpycha prędkość. Miejsca, gdzie ciecz płynie dość szybko, stają się maską bez półcieni i w nich zamiast portretu widać obraz drugiej sceny. Portret to płaskie zdjęcie lekko wypchnięte mapą głębi, a kask to osobny model 3D, i oba obracają się za myszą.

**Gdzie pasuje:** Hero, Tło i kursor

**Parametry odczytane z oryginału:** Symulacja w jednej dziesiątej rozdzielczości okna (144 na 90), 4 powtórzenia ciśnienia, tłumienie 0,96 na krok, krok 0,014, siła myszy 50, pędzel o promieniu ok. 118 px. Próg maski 0,1. Obrót głowy do 0,075 radiana, wygładzanie 0,025. Sam z siebie rusza po 2,5 s, przejazd trwa 2,5 s. Kolory w shaderze: tło #F8F8F3, linie #CBCBB9, plama na tle #E8E8DF i #CFD2C5. Na ekranie wychodzą jaśniejsze: tło #FCFDF8, plama #F5F6F0 i #E9EAE4.

**Gotowy komponent:** `odslona-ciecza.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="hero" style="position:relative;height:100vh;background:#faf8f4">
  <img data-base src="data:image/webp;base64,..." alt="Portret">
  <img data-over src="data:image/webp;base64,..." alt="">
</section>
<script src="odslona-ciecza.js"></script>
<script>fluidReveal(document.getElementById("hero"), { trigger: "#przycisk" });</script>
```

**Kod pliku `odslona-ciecza.js`:**

```js
/**
 * Odsłona cieczą
 * Dwa zdjęcia tej samej osoby lub rzeczy w tym samym kadrze: kursor rozlewa ciecz, a w jej plamie widać drugie zdjęcie.
 *
 * Użycie:
 *   <section id="hero" style="position:relative;height:100vh;background:#faf8f4">
 *     <img data-base src="data:image/webp;base64,..." alt="Portret">
 *     <img data-over src="data:image/webp;base64,..." alt="">
 *   </section>
 *   <script src="odslona-ciecza.js"></script>
 *   <script>fluidReveal(document.getElementById("hero"), { trigger: "#przycisk" });</script>
 *
 * Mechanizm: karta graficzna liczy małą symulację cieczy (jedna dziesiąta rozdzielczości), kursor wpycha w nią prędkość,
 * a miejsca, gdzie ciecz płynie dość szybko, stają się maską o ostrym brzegu. W masce widać drugie zdjęcie. Po zatrzymaniu
 * kursora ciecz zwalnia i plama znika po około sekundzie. Ruch w lewo daje pełną plamę, szybki ruch w prawo wycina w jej środku
 * dziurę: to celowa cecha wzoru maski. Bez ruchu gościa plamę prowadzi niewidzialny kursor.
 *
 * Obrazy:
 * - data-base (wymagany) i data-over (wymagany): TEN SAM rozmiar i kadr, przezroczyste tło (WebP albo PNG), postać dochodzi do dolnej
 *   krawędzi zdjęcia. Wysokość zdjęcia to wysokość sekcji, reszta szerokości zostaje tłem. Zdjęcia bez przezroczystości też działają
 *   (daj wtedy fit: "cover").
 * - data-wire (opcja): rysunek z cienkich linii w tym samym kadrze, po którym z góry na dół jeździ ledwie widoczny pas.
 * - data-depth i data-depth-over (opcja): mapy głębi w tym samym kadrze (jasne = bliżej). Z nimi postać obraca się za myszą jak bryła,
 *   bez nich jak płaska kartka.
 * - Obrazy z innej domeny potrzebują atrybutu crossorigin="anonymous" i zgody serwera (CORS). Strona otwarta z dysku (file://) musi mieć
 *   je jako data URI. Gdy przeglądarka nie pozwoli ich użyć, komponent pisze ostrzeżenie i zostawia zwykłe zdjęcie.
 *
 * Wymagania i zachowanie:
 * - Sekcja musi mieć wysokość. Tło sekcji bierze się z jej CSS, płótno jest przezroczyste i leży pod innymi elementami sekcji
 *   (daj im position:relative albo absolute). Zdjęcia muszą być bezpośrednimi dziećmi sekcji.
 * - Kursor łapany jest nad całą sekcją, także nad napisami i przyciskami. Na dotyku działa palec, przewijanie zostaje normalne.
 * - Plama gaśnie w 0,25 s, gdy sekcja zjedzie z ekranu prawie do połowy.
 * - W wąskim, pionowym oknie (poniżej 768 px szerokości) postać jest o jedną piątą mniejsza i stoi na dolnej krawędzi.
 * - Bez WebGL2 zostaje zwykłe zdjęcie, a najazd na sekcję (albo reveal()) odsłania drugie z góry na dół. Przy „ogranicz ruch” scena stoi,
 *   a reveal() podmienia zdjęcie od razu.
 *
 * Zwraca: { reveal(true|false), set(opcje), redraw(), destroy() }.
 * Zależności: brak. Jeden plik.
 */
function fluidReveal(el, options) {
  const o = Object.assign(
    {
      src: null, // zdjęcie spodnie: adres, <img>, płótno albo ImageBitmap (zamiast img[data-base])
      srcOver: null, // zdjęcie wierzchnie w tym samym kadrze (zamiast img[data-over])
      srcWire: null, // rysunek linii (zamiast img[data-wire])
      srcDepth: null, // mapa głębi zdjęcia spodniego (zamiast img[data-depth])
      srcDepthOver: null, // mapa głębi zdjęcia wierzchniego (zamiast img[data-depth-over])
      fit: "height", // "height": zdjęcie na wysokość sekcji, "cover": zdjęcie wypełnia całą sekcję
      scale: 1, // dodatkowa skala zdjęć (kotwica: środek dołu)

      threshold: 0.1, // od jakiej siły prądu widać drugie zdjęcie (mniej = większa plama)
      brush: 0.0818, // promień kursora jako ułamek szerokości sekcji (118 px przy 1440 px)
      brushMin: 62, // najmniejszy promień kursora w px (telefon)
      force: 50, // jak mocno kursor popycha ciecz
      dissipation: 0.96, // ile prędkości zostaje po 1/60 s; 0.98 = plama żyje dwa razy dłużej
      iterations: 4, // dokładność ciśnienia
      resolution: 0.1, // rozdzielczość symulacji względem sekcji
      symmetric: false, // true: plama taka sama w każdym kierunku, bez dziury przy szybkim ruchu w prawo

      shade: 0.45, // jak mocno ciemnieje zdjęcie spodnie pod drugim (cień od nakrycia)
      tilt: 0.075, // obrót za myszą w radianach
      tiltOver: 0.05, // obrót zdjęcia wierzchniego
      depth: 0.25, // głębokość bryły z mapy głębi (wysokość sekcji to ok. 0.8)
      ease: 0.025, // dochodzenie obrotu do myszy na 1/100 s

      contours: true, // warstwice w tle
      contourColor: "#e3dfd5", // kolor linii
      contourWidth: 1.7, // grubość linii w px
      contourSpeed: 0.1, // tempo płynięcia linii
      contourScale: 1, // gęstość linii
      stainColors: ["#f3f0e8", "#e7e3d9"], // dwa odcienie plamy na samym tle

      wireOpacity: 1, // krycie rysunku linii w najjaśniejszym miejscu pasa
      wirePeriod: 0.92, // wysokość pasa jako ułamek zdjęcia
      wireSpeed: 1, // ile pasów na sekundę

      auto: true, // niewidzialny kursor, gdy nikt nie rusza myszą
      autoStart: 2500, // ms od wczytania do pierwszego przejazdu
      autoIdle: 2000, // ms od ostatniego ruchu gościa do przejazdu
      autoDuration: 2500, // czas jednego przejazdu

      trigger: null, // element albo selektor: najazd, fokus i dotknięcie dają pełną odsłonę
      revealIn: 1500, // czas pełnej odsłony
      revealOut: 1000, // czas powrotu
      fadeOnScroll: true, // plama gaśnie, gdy sekcja zjeżdża z ekranu
    },
    options || {}
  );

  if (!el) { console.warn("fluidReveal: nie ma elementu, na którym ma działać odsłona."); return null; }
  const pick = (name) => el.querySelector(`:scope > img[data-${name}]`);
  const media = { base: o.src || pick("base"), over: o.srcOver || pick("over"), wire: o.srcWire || pick("wire"), depth: o.srcDepth || pick("depth"), depthOver: o.srcDepthOver || pick("depth-over") };
  if (!media.base || !media.over) {
    console.warn("fluidReveal: potrzebne są dwa zdjęcia, img[data-base] i img[data-over], jako bezpośrednie dzieci sekcji (albo opcje src i srcOver).");
    return null;
  }

  // ---------- styl (zawsze przegrywa ze stylami strony) ----------
  let style = document.getElementById("frv-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "frv-style";
    style.textContent = `:where(.frv-root){position:relative;overflow:hidden}
:where(.frv-root>img[data-base],.frv-root>img[data-over]){position:absolute;left:50%;bottom:0;height:100%;width:auto;max-width:none;transform:translateX(-50%);pointer-events:none}
:where(.frv-root>img[data-over]){clip-path:inset(0 0 100% 0);transition:clip-path .9s cubic-bezier(.87,0,.13,1)}
:where(.frv-root.frv-flat.frv-on>img[data-over],.frv-root.frv-flat:hover>img[data-over]){clip-path:inset(0)}
:where(.frv-root>img[data-wire],.frv-root>img[data-depth],.frv-root>img[data-depth-over]){display:none}
:where(.frv-root.frv-live>img){opacity:0}
:where(.frv-canvas){position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  el.classList.add("frv-root");

  const reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let reduce = reduceQuery.matches;
  let dead = false, flat = false, ready = false;

  const canvas = document.createElement("canvas");
  canvas.className = "frv-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });

  // ---------- shadery ----------
  const QUAD = `#version 300 es
  layout(location=0) in vec2 aP; out vec2 vUv;
  void main(){ vUv = aP; gl_Position = vec4(aP * 2. - 1., 0., 1.); }`;
  const HEAD = `#version 300 es
  precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 outColor;`;

  // 1. Prędkość płynie z prądem (z poprawką błędu tam i z powrotem) i dostaje pchnięcie kursora
  const FLOW = `${HEAD}
  uniform sampler2D uV; uniform vec2 uCell, uRatio, uCenter, uForce, uBrush; uniform float uKeep;
  void main(){
    vec2 edge = abs(vUv * 2. - 1.);
    if (edge.x > 1. - 2. * uCell.x || edge.y > 1. - 2. * uCell.y) { outColor = vec4(0.); return; }
    vec2 back = vUv - texture(uV, vUv).xy * uRatio;
    vec2 there = back + texture(uV, back).xy * uRatio;
    vec2 fixedUv = vUv - (there - vUv) * .5;
    vec2 v = texture(uV, fixedUv - texture(uV, fixedUv).xy * uRatio).xy * uKeep;
    float push = 1. - min(length((vUv * 2. - 1. - uCenter) / uBrush), 1.);
    outColor = vec4(v + uForce * push * push, 0., 1.);
  }`;
  // 2. Gdzie ciecz się zbiega, a gdzie rozbiega
  const DIVERGENCE = `${HEAD}
  uniform sampler2D uV; uniform vec2 uCell; uniform float uDt;
  void main(){
    vec2 x = vec2(uCell.x, 0.), y = vec2(0., uCell.y);
    outColor = vec4((texture(uV, vUv + x).x - texture(uV, vUv - x).x + texture(uV, vUv + y).y - texture(uV, vUv - y).y) * .5 / uDt);
  }`;
  // 3. Ciśnienie (kilka powtórzeń)
  const PRESSURE = `${HEAD}
  uniform sampler2D uP, uD; uniform vec2 uCell;
  void main(){
    vec2 x = vec2(uCell.x * 2., 0.), y = vec2(0., uCell.y * 2.);
    outColor = vec4((texture(uP, vUv + x).r + texture(uP, vUv - x).r + texture(uP, vUv + y).r + texture(uP, vUv - y).r) / 5. - texture(uD, vUv).r);
  }`;
  // 4. Prędkość bez ciśnienia: zostają wiry
  const PROJECT = `${HEAD}
  uniform sampler2D uP, uV; uniform vec2 uCell; uniform float uDt;
  void main(){
    vec2 x = vec2(uCell.x, 0.), y = vec2(0., uCell.y);
    vec2 g = vec2(texture(uP, vUv + x).r - texture(uP, vUv - x).r, texture(uP, vUv + y).r - texture(uP, vUv - y).r) * .5;
    outColor = vec4(texture(uV, vUv).xy - g * uDt, 0., 1.);
  }`;

  // Maska wspólna dla tła i obu zdjęć: ostry brzeg tam, gdzie prąd jest dość silny, plus granica pełnej odsłony
  const MASK = `
  uniform sampler2D uV; uniform float uThreshold, uGate, uReveal, uSym;
  float cover(vec2 uv){
    vec2 v = texture(uV, .025 + uv * .95).xy;
    float m = clamp(length(v) * mix(.5 - .5 * v.x, .5, uSym), 0., 1.);
    float a = clamp((m - uThreshold) / max(fwidth(m), 1e-5) + .5, 0., 1.) * uGate;
    if (uReveal > 0.) {
      float line = uv.y + sin(uv.x * 3.14159265) * sin(uReveal * 3.14159265) * .2;
      a = max(a, clamp((uReveal - 1. + line) / max(fwidth(line), 1e-5) + .5, 0., 1.));
    }
    return a;
  }`;
  const NOISE = `
  vec4 mix289(vec4 x){ return x - floor(x / 289.) * 289.; }
  vec4 hash4(vec4 x){ return mix289((x * 34. + 1.) * x); }
  float noise3(vec3 v){ // szum simplex 3D (Gustavson, McEwan)
    const vec2 C = vec2(1. / 6., 1. / 3.);
    vec3 i = floor(v + dot(v, C.yyy)), x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz), l = 1. - g, i1 = min(g.xyz, l.zxy), i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx, x2 = x0 - i2 + C.yyy, x3 = x0 - .5;
    i = i - floor(i / 289.) * 289.;
    vec4 p = hash4(hash4(hash4(i.z + vec4(0., i1.z, i2.z, 1.)) + i.y + vec4(0., i1.y, i2.y, 1.)) + i.x + vec4(0., i1.x, i2.x, 1.));
    vec4 j = p - 49. * floor(p / 49.), xs = floor(j / 7.), ys = j - 7. * xs;
    vec4 x = xs * 2. / 7. - 13. / 14., y = ys * 2. / 7. - 13. / 14., h = 1. - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy), b1 = vec4(x.zw, y.zw), sh = -step(h, vec4(0.));
    vec4 a0 = b0.xzyw + (floor(b0) * 2. + 1.).xzyw * sh.xxyy, a1 = b1.xzyw + (floor(b1) * 2. + 1.).xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x), p1 = vec3(a0.zw, h.y), p2 = vec3(a1.xy, h.z), p3 = vec3(a1.zw, h.w);
    vec4 n = inversesqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    vec4 m = max(.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.); m *= m;
    return 105. * dot(m * m, vec4(dot(p0 * n.x, x0), dot(p1 * n.y, x1), dot(p2 * n.z, x2), dot(p3 * n.w, x3)));
  }`;
  // 5. Tło: warstwice, a w plamie dwa odcienie zamiast linii
  const GROUND = `${HEAD}${MASK}${NOISE}
  uniform vec2 uMouse; uniform float uAspect, uTime, uPace, uScale, uLine, uLines; uniform vec3 uLineColor, uStainA, uStainB;
  void main(){
    vec2 p = vec2(vUv.x * uAspect, vUv.y);
    vec2 m = (uMouse * .5 + .5) * vec2(uAspect, 1.);
    float push = clamp((1. - distance(m, p) * 3.) * uPace, -.75, 1.) * .15;
    float bend = (.5 + .5 * noise3(vec3(p, uTime * .1))) * .5;
    float level = (.5 + .5 * noise3(vec3((p + push + bend) * uScale, uTime))) * 6.; // sześć pól, na granicach linie
    float away = abs(fract(level + .5) - .5) / max(fwidth(level), 1e-4);
    float line = (1. - smoothstep(uLine - .5, uLine + .5, away)) * uLines;
    float field = mod(floor(level), 2.) * uLines;
    float a = cover(vUv);
    vec3 stain = mix(mix(uStainA, uStainB, field), uStainA, line);
    outColor = mix(vec4(uLineColor, 1.) * line, vec4(stain, 1.), a);
  }`;

  // 6. Zdjęcia: siatka punktów wypchnięta mapą głębi, obrócona i oglądana kamerą 15 stopni
  const PLANE = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 aP; out vec2 vUv;
  uniform sampler2D uDepthMap; uniform vec2 uPlane, uTurn, uShift, uView; uniform float uDist, uDepth, uBleed;
  void main(){
    vec2 q = mix(vec2(-uBleed), vec2(1. + uBleed), aP);
    vUv = q;
    float z = uDepth * texture(uDepthMap, clamp(q, 0., 1.)).r;
    vec3 p = vec3((q - .5) * uPlane, z);
    p.xy = (p.xy + uShift) * (uDist - z) / uDist - uShift; // w spoczynku zdjęcie wygląda dokładnie jak oryginał
    float cx = cos(uTurn.x), sx = sin(uTurn.x), cy = cos(uTurn.y), sy = sin(uTurn.y);
    p = vec3(p.x * cx + p.z * sx, p.y, p.z * cx - p.x * sx);
    p = vec3(p.x, p.y * cy - p.z * sy, p.y * sy + p.z * cy);
    p.xy += uShift;
    gl_Position = vec4(p.xy * uView, 0., uDist - p.z);
  }`;
  const PICTURE = `${HEAD}${MASK}
  uniform sampler2D uPic; uniform vec2 uSize; uniform float uKind, uShade, uTime, uPeriod, uAlpha;
  void main(){
    vec4 c = texture(uPic, clamp(vUv, 0., 1.));
    float a = cover(gl_FragCoord.xy / uSize);
    if (uKind < .5) c.rgb *= 1. - uShade * a;             // zdjęcie spodnie, przyciemnione pod plamą
    else if (uKind < 1.5) c *= a;                         // zdjęcie wierzchnie, tylko w plamie
    else c *= pow(fract((1. - vUv.y) / uPeriod - uTime), 4.) * uAlpha; // rysunek linii, jasny pas jedzie w dół
    outColor = c;
  }`;

  // ---------- zasoby karty graficznej (budowane od nowa po utracie kontekstu) ----------
  let R = null, W = 0, H = 0, dpr = 1, gw = 0, gh = 0;
  const pictures = {}; // gotowe obrazy: { img, w, h }
  const GRID = 128;

  function build() {
    if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return false;
    const compile = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("fluidReveal: " + gl.getShaderInfoLog(s));
      return s;
    };
    const program = (vert, frag) => {
      const pr = gl.createProgram();
      gl.attachShader(pr, compile(gl.VERTEX_SHADER, vert)); gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(pr);
      const u = {}, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS) || 0;
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(pr, i).name; u[name] = gl.getUniformLocation(pr, name); }
      return { pr, u };
    };
    R = { flow: program(QUAD, FLOW), divergence: program(QUAD, DIVERGENCE), pressure: program(QUAD, PRESSURE), project: program(QUAD, PROJECT), ground: program(QUAD, GROUND), picture: program(PLANE, PICTURE), tex: {} };
    // jeden prostokąt na cały ekran i jedna gęsta siatka dla zdjęć
    R.quad = gl.createVertexArray(); gl.bindVertexArray(R.quad);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const pts = new Float32Array((GRID + 1) * (GRID + 1) * 2), idx = new Uint16Array(GRID * GRID * 6);
    for (let y = 0, k = 0; y <= GRID; y++) for (let x = 0; x <= GRID; x++) { pts[k++] = x / GRID; pts[k++] = y / GRID; }
    for (let y = 0, k = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) { const a = y * (GRID + 1) + x, b = a + GRID + 1; idx.set([a, a + 1, b, b, a + 1, b + 1], k); k += 6; }
    R.mesh = gl.createVertexArray(); gl.bindVertexArray(R.mesh);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    R.zero = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, R.zero);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    for (const name in pictures) upload(name);
    gw = 0;
    return true;
  }

  function upload(name) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pictures[name].img);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    if (aniso) gl.texParameteri(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    R.tex[name] = t;
  }

  function target(w, h) {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo };
  }
  const pair = (w, h) => ({ read: target(w, h), write: target(w, h), swap() { const t = this.read; this.read = this.write; this.write = t; } });
  const freeSim = () => { if (R && R.v) for (const t of [R.v.read, R.v.write, R.p.read, R.p.write, R.d]) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); } };

  function layout() {
    if (dead || !ready || flat) return;
    W = el.clientWidth; H = el.clientHeight;
    if (W < 2 || H < 2) return;
    dpr = Math.min(window.devicePixelRatio || 1, W < 768 ? 2 : 1.75);
    const cw = Math.round(W * dpr), ch = Math.round(H * dpr);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    const nw = Math.max(24, Math.round(W * o.resolution)), nh = Math.max(24, Math.round(H * o.resolution));
    if (nw !== gw || nh !== gh) { freeSim(); gw = nw; gh = nh; R.v = pair(gw, gh); R.p = pair(gw, gh); R.d = target(gw, gh); }
    if (reduce) draw(); else wake();
  }

  // ---------- kursor ----------
  // współrzędne jak w WebGL: środek 0, prawy górny róg (1, 1)
  const mouse = [0, 0], fluid = [0, 0], fluidOld = [0, 0], eased = [0, 0];
  let born = performance.now(), lastMove = -1e9, seen = false, pace = 0, paceRaw = 0, guest = false, energy = 0;
  const onMove = (e) => {
    if (e.isPrimary === false) return;
    const r = el.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) return;
    const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2;
    paceRaw += Math.hypot(x - mouse[0], y - mouse[1]);
    mouse[0] = x; mouse[1] = y;
    lastMove = performance.now();
    if (!guest) { guest = true; fluidOld[0] = x; fluidOld[1] = y; } // wejście w sekcję nie robi rozbryzgu przez pół ekranu
    seen = true;
    wake();
  };
  const onLeave = () => { guest = false; };

  // niewidzialny kursor: trzy łuki z góry na dół, przerwa, powrót
  const inOut1 = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  let autoFrom = 0;
  function ghost(now) {
    const d = o.autoDuration, loop = d * 2 + 1500 + 3000, t = (now - autoFrom) % loop;
    const q = t < d ? t / d : t < d + 1500 ? 1 : t < d * 2 + 1500 ? 1 - (t - d - 1500) / d : 0;
    return [-Math.cos(inOut1(q) * Math.PI * 4) * 0.75, Math.cos(q * Math.PI) * 0.5];
  }

  let wasAuto = false;
  function cursor(now) {
    const idle = o.auto && now - (seen ? lastMove + o.autoIdle : born + o.autoStart) > 0;
    if (idle) {
      if (!wasAuto) { autoFrom = now; const s = ghost(now); fluidOld[0] = s[0]; fluidOld[1] = s[1]; guest = false; }
      const g = ghost(now); fluid[0] = g[0]; fluid[1] = g[1];
    } else {
      if (wasAuto) { fluidOld[0] = mouse[0]; fluidOld[1] = mouse[1]; }
      fluid[0] = mouse[0]; fluid[1] = mouse[1];
    }
    wasAuto = idle;
  }

  // ---------- rysowanie ----------
  function use(prog, fbo, w, h) {
    gl.useProgram(prog.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, w, h);
    let unit = 0;
    return (name, t) => { if (!prog.u[name]) return; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(prog.u[name], unit++); };
  }
  const DT = 0.014;
  function simulate() {
    const cell = [1 / 110, W / H / 110];
    const brush = Math.max(o.brush, o.brushMin / W) * 2, br = [brush, (brush * W) / H];
    const f = [((fluid[0] - fluidOld[0]) / 2) * o.force, ((fluid[1] - fluidOld[1]) / 2) * o.force];
    fluidOld[0] = fluid[0]; fluidOld[1] = fluid[1];
    energy = Math.max(energy * o.dissipation, Math.hypot(f[0], f[1]) * 3);
    const fit = (c, i) => { const m = Math.max(0, 1 - br[i] - cell[i] * 2); return Math.min(m, Math.max(-m, c)); };
    const big = Math.max(gw, gh);
    gl.disable(gl.BLEND); gl.bindVertexArray(R.quad);
    const quad = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    let t = use(R.flow, R.v.write.fbo, gw, gh), u = R.flow.u;
    t("uV", R.v.read.tex); gl.uniform2fv(u.uCell, cell); gl.uniform2f(u.uRatio, (DT * big) / gw, (DT * big) / gh);
    gl.uniform2f(u.uCenter, fit(fluid[0], 0), fit(fluid[1], 1)); gl.uniform2fv(u.uForce, f); gl.uniform2fv(u.uBrush, br); gl.uniform1f(u.uKeep, o.dissipation);
    quad(); R.v.swap();
    t = use(R.divergence, R.d.fbo, gw, gh); u = R.divergence.u; t("uV", R.v.read.tex); gl.uniform2fv(u.uCell, cell); gl.uniform1f(u.uDt, DT); quad();
    for (let i = 0; i < o.iterations; i++) {
      t = use(R.pressure, R.p.write.fbo, gw, gh); u = R.pressure.u; t("uP", R.p.read.tex); t("uD", R.d.tex); gl.uniform2fv(u.uCell, cell); quad(); R.p.swap();
    }
    t = use(R.project, R.v.write.fbo, gw, gh); u = R.project.u; t("uP", R.p.read.tex); t("uV", R.v.read.tex); gl.uniform2fv(u.uCell, cell); gl.uniform1f(u.uDt, DT); quad(); R.v.swap();
  }

  const rgb = (h) => { let s = h.replace("#", ""); if (s.length === 3) s = s.replace(/./g, "$&$&"); const n = parseInt(s, 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  let time = 0, gate = 1, shown = 0; // shown: stan pełnej odsłony 0 do 1
  function draw() {
    const cw = canvas.width, ch = canvas.height;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const mask = (t, u) => { t("uV", R.v.read.tex); gl.uniform1f(u.uThreshold, o.threshold); gl.uniform1f(u.uGate, gate); gl.uniform1f(u.uReveal, shown); gl.uniform1f(u.uSym, o.symmetric ? 1 : 0); };
    let t = use(R.ground, null, cw, ch), u = R.ground.u;
    gl.bindVertexArray(R.quad); mask(t, u);
    gl.uniform2fv(u.uMouse, eased); gl.uniform1f(u.uAspect, W / H); gl.uniform1f(u.uTime, 0.4 + time * o.contourSpeed); gl.uniform1f(u.uPace, pace); gl.uniform1f(u.uScale, o.contourScale);
    gl.uniform1f(u.uLine, (o.contourWidth * dpr) / 2); gl.uniform1f(u.uLines, o.contours ? 1 : 0);
    gl.uniform3fv(u.uLineColor, rgb(o.contourColor)); gl.uniform3fv(u.uStainA, rgb(o.stainColors[0])); gl.uniform3fv(u.uStainB, rgb(o.stainColors[1]));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // kamera 15 stopni w odległości 3: cała wysokość sekcji to 0,79 jednostki w płaszczyźnie zdjęcia
    const dist = 3, tan = Math.tan((7.5 * Math.PI) / 180), full = 2 * dist * tan, asp = pictures.base.w / pictures.base.h;
    const k = (o.fit === "cover" ? Math.max(1, W / H / asp) : W < 768 && H > W ? 0.8 : 1) * o.scale;
    const plane = [full * k * asp, full * k], lift = o.fit === "cover" ? 0 : (-full * (1 - k)) / 2;
    const view = [H / W / tan, 1 / tan], still = reduce ? 0 : 1 - shown;
    t = use(R.picture, null, cw, ch); u = R.picture.u; gl.bindVertexArray(R.mesh);
    gl.uniform2f(u.uSize, cw, ch); gl.uniform2fv(u.uPlane, plane); gl.uniform2fv(u.uView, view); gl.uniform1f(u.uDist, dist); gl.uniform2f(u.uShift, 0, lift);
    gl.uniform1f(u.uBleed, 0.04); gl.uniform1f(u.uShade, o.shade); gl.uniform1f(u.uTime, time * o.wireSpeed); gl.uniform1f(u.uPeriod, o.wirePeriod); gl.uniform1f(u.uAlpha, o.wireOpacity);
    const layer = (name, kind, depth, turn) => {
      if (!R.tex[name]) return;
      const bind = use(R.picture, null, cw, ch); mask(bind, u);
      bind("uPic", R.tex[name]); bind("uDepthMap", depth ? R.tex[depth] : R.zero);
      gl.uniform1f(u.uKind, kind); gl.uniform1f(u.uDepth, depth ? o.depth : 0); gl.uniform2f(u.uTurn, eased[0] * turn * still, -eased[1] * turn * still);
      gl.drawElements(gl.TRIANGLES, GRID * GRID * 6, gl.UNSIGNED_SHORT, 0);
    };
    const depthOver = R.tex.depthOver ? "depthOver" : null;
    layer("base", 0, R.tex.depth ? "depth" : null, o.tilt);
    if (!reduce) layer("wire", 2, depthOver, o.tiltOver);
    layer("over", 1, depthOver, o.tiltOver);
    gl.bindVertexArray(null);
  }

  // ---------- pełna odsłona ----------
  const expo = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2);
  let tween = null, wanted = false;
  function reveal(on) {
    wanted = on !== false;
    el.classList.toggle("frv-on", wanted);
    if (flat || !ready) return;
    if (reduce) { shown = wanted ? 1 : 0; draw(); return; }
    tween = { from: shown, to: wanted ? 1 : 0, at: performance.now(), ms: wanted ? o.revealIn : o.revealOut };
    wake();
  }

  // ---------- pętla ----------
  let raf = 0, visible = true, last = 0, acc = 0;
  const STEP = 1000 / 60;
  function frame(now) {
    raf = 0;
    if (dead || !R || !gw) return;
    const real = last ? now - last : STEP, dt = Math.min(real, 100); last = now;
    time += dt / 1000;
    const follow = (k) => 1 - Math.exp((-k * dt) / 10);
    for (const i of [0, 1]) eased[i] += (mouse[i] - eased[i]) * follow(o.ease);
    pace += (Math.min(paceRaw * 4 * (STEP / dt), 4) - pace) * follow(0.01); paceRaw = 0;
    if (tween) { const q = (now - tween.at) / tween.ms; shown = tween.from + (tween.to - tween.from) * expo(q); if (q >= 1) tween = null; }
    let open = 1;
    if (o.fadeOnScroll) { const r = el.getBoundingClientRect(); open = r.top < -r.height / 2.25 ? 0 : 1; }
    gate += Math.max(-dt / 250, Math.min(dt / 250, open - gate));
    cursor(now);
    acc = Math.min(acc + real, STEP * 4);
    if (acc >= STEP * 0.9) {
      // kilka kroków naraz, gdy klatka się spóźni: droga kursora rozłożona równo, siła ta sama
      const n = Math.max(1, Math.round(acc / STEP)), to = [fluid[0], fluid[1]], from = [fluidOld[0], fluidOld[1]];
      for (let i = 1; i <= n; i++) { fluid[0] = from[0] + ((to[0] - from[0]) * i) / n; fluid[1] = from[1] + ((to[1] - from[1]) * i) / n; simulate(); }
      acc -= n * STEP;
    }
    draw();
    const moving = tween || energy > 0.02 || now - lastMove < 3000 || o.auto || (o.contours && o.contourSpeed) || (R.tex.wire && o.wireOpacity);
    if (visible && !document.hidden && moving) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible && ready && !flat && !reduce && !dead && !document.hidden) raf = requestAnimationFrame(frame); }

  // ---------- obrazy i start ----------
  const toImage = async (src) => {
    let img = src;
    if (typeof src === "string") { img = new Image(); if (/^https?:/.test(src)) img.crossOrigin = "anonymous"; img.src = src; }
    if (img instanceof HTMLImageElement) { if (img.loading === "lazy") img.loading = "eager"; await img.decode(); return { img, w: img.naturalWidth, h: img.naturalHeight }; }
    return { img, w: img.width, h: img.height };
  };
  function fallback(why) {
    flat = true; el.classList.add("frv-flat"); el.classList.remove("frv-live"); canvas.remove();
    if (why) console.warn("fluidReveal: " + why);
    for (const [name, attr] of [["base", "base"], ["over", "over"]]) { // obrazy podane w opcjach trafiają do zwykłych <img>
      if (pick(attr) || typeof media[name] !== "string") continue;
      const i = new Image(); i.src = media[name]; i.alt = ""; i.setAttribute("data-" + attr, ""); i.dataset.frvAdded = ""; el.insertBefore(i, el.firstChild);
    }
  }
  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; R = null; };
  const onRestored = () => { if (dead) return; last = 0; if (build()) layout(); };
  const onVisibility = () => { last = 0; wake(); };
  const onReduce = () => { reduce = reduceQuery.matches; if (!ready || flat) return; cancelAnimationFrame(raf); raf = 0; last = 0; if (reduce) { shown = wanted ? 1 : 0; tween = null; } layout(); };
  let ro = null, io = null;

  async function start() {
    if (!gl) { fallback(); return; }
    for (const name of ["base", "over", "wire", "depth", "depthOver"]) {
      if (!media[name]) continue;
      try { pictures[name] = await toImage(media[name]); } catch (e) {
        if (name === "base" || name === "over") { fallback(`nie udało się wczytać zdjęcia (${name}). Zostaje zwykły obraz.`); return; }
        console.warn(`fluidReveal: pomijam obraz dodatkowy (${name}), nie dał się wczytać.`);
      }
    }
    if (dead) return;
    if (pictures.base.w !== pictures.over.w || pictures.base.h !== pictures.over.h) console.warn("fluidReveal: oba zdjęcia powinny mieć ten sam rozmiar i kadr, inaczej druga wersja nie trafi w pierwszą.");
    try { if (!build()) { fallback("karta graficzna nie liczy cieczy (brak EXT_color_buffer_float)."); return; } } catch (e) {
      fallback(/insecure|tainted|cross-origin|SecurityError/i.test(e.name + e.message) ? "przeglądarka nie pozwala użyć tych zdjęć w WebGL. Wstaw je jako data URI albo włącz CORS." : String(e.message)); return;
    }
    el.insertBefore(canvas, el.firstChild);
    el.classList.add("frv-live");
    ready = true; born = performance.now();
    canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
    ro = new ResizeObserver(layout); ro.observe(el);
    io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; wake(); }); io.observe(el);
    layout();
    if (wanted) reveal(true);
  }

  window.addEventListener("pointermove", onMove, { passive: true });
  el.addEventListener("pointerleave", onLeave);
  document.addEventListener("visibilitychange", onVisibility);
  if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce);
  const trigger = typeof o.trigger === "string" ? document.querySelector(o.trigger) : o.trigger;
  if (typeof o.trigger === "string" && !trigger) console.warn(`fluidReveal: nie ma elementu ${o.trigger} (opcja trigger).`);
  const on = () => reveal(true), off = () => reveal(false), tap = (e) => { if (e.pointerType !== "mouse") reveal(!wanted); };
  const overIn = (e) => { if (e.pointerType === "mouse") on(); }, overOut = (e) => { if (e.pointerType === "mouse") off(); };
  const focusIn = () => { if (trigger.matches(":focus-visible")) on(); };
  if (trigger) { trigger.addEventListener("pointerenter", overIn); trigger.addEventListener("pointerleave", overOut); trigger.addEventListener("pointerup", tap); trigger.addEventListener("focus", focusIn); trigger.addEventListener("blur", off); }
  start();

  return {
    reveal, // reveal() albo reveal(true): całe drugie zdjęcie, reveal(false): z powrotem
    set(next) { Object.assign(o, next); if (reduce) layout(); else wake(); },
    redraw: layout,
    get ready() { return ready; },
    destroy() {
      if (dead) return;
      dead = true; cancelAnimationFrame(raf);
      if (ro) ro.disconnect(); if (io) io.disconnect();
      window.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      if (reduceQuery.removeEventListener) reduceQuery.removeEventListener("change", onReduce);
      if (trigger) { trigger.removeEventListener("pointerenter", overIn); trigger.removeEventListener("pointerleave", overOut); trigger.removeEventListener("pointerup", tap); trigger.removeEventListener("focus", focusIn); trigger.removeEventListener("blur", off); }
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      canvas.remove(); el.querySelectorAll("img[data-frv-added]").forEach((i) => i.remove());
      el.classList.remove("frv-root", "frv-live", "frv-flat", "frv-on");
      const st = document.getElementById("frv-style");
      if (st && (st.dataset.uses = String(Number(st.dataset.uses) - 1)) === "0") st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { fluidReveal };
```

---

## Animacja 02: Wejście i przejście przez rosnący znak

**Co znajduje się na animacji:** Na limonkowym ekranie mały znak rysuje się i ściera kreska po kresce. Potem staje się oknem, przez które widać stronę, i rośnie, aż limonka zniknie za krawędziami. Przy zmianie podstrony dzieje się to samo w obie strony: limonkowy znak wyrasta ze środka starej strony i zalewa ekran, a nowa pokazuje się przez wycięty znak.

**Jak to jest zrobione:** W oryginale to rysunek z programu Rive rozciągnięty na cały ekran, z trzema stanami: czekanie, zakrywanie i odkrywanie. Ten sam ruch da się zbudować z kształtu wektorowego: raz jest on pełną figurą, a raz dziurą w kolorowej zasłonie.

**Gdzie pasuje:** Wejście strony, Przejścia

**Parametry odczytane z oryginału:** Limonka #D2FF00, znak #282C20. Zakrywanie ok. 0,4 s, odkrywanie ok. 0,35 s, nowa strona wstawiana po 1 s. Jeden obieg rysowania i ścierania znaku ok. 0,93 s. Czasy zakrywania, odkrywania i rysowania odczytane z klatek, więc przybliżone.

**Gotowy komponent:** `przejscie-przez-znak.js` (jeden plik, bez zależności).

**Użycie:**

```html
<a href="/kontakt.html" data-przez-znak>Kontakt</a>
<script src="przejscie-przez-znak.js"></script>
<script>
  const przejscie = markTransition({
    mark: "M30 0H70V40H100V70H70V100H30V70H0V40H30Z", // pełny kształt znaku (atrybut d ścieżki SVG)
    idle: ["M12 4V60H50", "M88 96V40H50"],            // mały znak z kresek, rysowany w czasie czekania
    label: "Ładowanie", links: "a[data-przez-znak]"
  });
</script>
```

**Kod pliku `przejscie-przez-znak.js`:**

```js
/**
 * Przejście przez znak
 * Kolorowa zasłona na cały ekran: przy wejściu strona pokazuje się przez rosnące okno w kształcie znaku,
 * a przy zmianie podstrony znak wyrasta ze środka, zalewa ekran i nowa treść wychodzi przez taki sam otwór.
 *
 * Użycie:
 *   <a href="/kontakt.html" data-przez-znak>Kontakt</a>
 *   <script src="przejscie-przez-znak.js"></script>
 *   <script>
 *     const przejscie = markTransition({
 *       mark: "M30 0H70V40H100V70H70V100H30V70H0V40H30Z", // pełny kształt znaku (atrybut d ścieżki SVG)
 *       idle: ["M12 4V60H50", "M88 96V40H50"],            // mały znak z kresek, rysowany w czasie czekania
 *       label: "Ładowanie", links: "a[data-przez-znak]"
 *     });
 *   </script>
 *
 * Trzy sposoby użycia, można je łączyć:
 * 1. Wejście: skrypt wstaw na końcu <body>. Zasłona pojawia się od razu, mały znak rysuje się i ściera, a po
 *    wczytaniu strony (zdarzenie load) otwiera się okno. Własny warunek podasz w `ready` (obietnica, Promise).
 * 2. Zwykłe odnośniki między plikami: `links` to selektor. Kliknięcie najpierw zalewa ekran, potem przechodzi
 *    pod adres z href. Na drugiej stronie ten sam skrypt otwiera okno, więc oba pliki muszą go mieć.
 *    Odnośniki do innej domeny, z target="_blank", z klawiszem Ctrl lub Cmd i kotwice (#) działają zwyczajnie.
 * 3. Strona bez przeładowania: `await przejscie.go(() => { ...podmień treść... })`. Podmiana dzieje się pod zasłoną.
 *    Osobno są też `cover()` i `reveal()`, obie zwracają obietnicę. `go` w trakcie innego przejścia nic nie robi.
 *
 * Znak: jedna ścieżka, może mieć kilka części, ale części nie mogą na siebie zachodzić (nakładka zrobi się dziurą).
 * Musi mieć choć jedno pełne, grube miejsce: komponent sam je znajduje i przez nie powiększa kształt, aż zakryje okno.
 * Bardzo cienki znak trzeba by powiększyć tak bardzo, że ruch wygląda na skok. Skala nie ma znaczenia, liczy się kształt.
 * `idle` to linie bez wypełnienia, rysowane po kolei. Bez `idle` rysuje się sam obrys znaku.
 * Podpis przyjmuje krój strony (klasa .pzz-label). Zasłona leży na z-index 9999 i na czas przejścia blokuje kliknięcia.
 * „Ogranicz ruch” w systemie: zasłona tylko się pojawia i znika, bez rosnącego znaku i rysowania.
 *
 * Zależności: brak. Jeden plik.
 */
function markTransition(options) {
  const o = Object.assign(
    {
      mark: "", // atrybut d znaku, wymagany
      idle: null, // lista linii (atrybuty d) małego znaku; null = obrys `mark`
      idleWidth: 12, // grubość linii małego znaku, w jednostkach jego rysunku
      idleSize: 0.062, // wysokość małego znaku jako część wysokości okna
      idleCycle: 930, // ms: jedno starcie i narysowanie małego znaku
      color: "#D2FF00", // zasłona
      ink: "#282C20", // mały znak i podpis
      label: "", // podpis na dole zasłony
      cover: 430, // ms: znak zalewa ekran
      reveal: 400, // ms: otwarcie okna
      swapAt: 1000, // ms od kliknięcia do podmiany treści (go)
      revealDelay: 500, // ms od podmiany treści do otwarcia okna (go)
      tilt: 14, // o ile stopni obrócony jest znak, gdy jest jeszcze mały
      intro: true, // zacznij od zasłoniętej strony i otwórz ją sam
      introMin: 1350, // ms: najkrótsze czekanie przy wejściu
      ready: null, // obietnica, na którą wejście ma poczekać; null = zdarzenie load
      links: null, // selektor odnośników z przejściem
      zIndex: 9999,
      onCovered: null, // funkcja wołana, gdy ekran jest już cały zakryty
      onRevealed: null, // funkcja wołana, gdy zasłona znikła
    },
    options || {}
  );
  if (!o.mark) { console.warn("markTransition: podaj w opcji mark ścieżkę znaku (atrybut d z SVG)."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- style (zawsze słabsze od stylów strony) ----------
  let style = document.getElementById("pzz-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "pzz-style";
    style.textContent = `:where(.pzz-root){position:fixed;inset:0;overflow:hidden;contain:strict}
:where(.pzz-root svg){position:absolute;inset:0;width:100%;height:100%;display:block}
:where(.pzz-label){position:absolute;left:0;right:0;bottom:1.7vh;margin:0;text-align:center;font-weight:700;font-size:max(9px,.72vw);line-height:1;text-transform:uppercase}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  const root = document.createElement("div");
  root.className = "pzz-root";
  root.setAttribute("aria-hidden", "true");
  root.style.zIndex = String(o.zIndex);
  const svg = document.createElementNS(NS, "svg");
  const sheet = svg.appendChild(document.createElementNS(NS, "path"));
  sheet.setAttribute("fill", o.color);
  sheet.setAttribute("fill-rule", "evenodd");
  const idleG = svg.appendChild(document.createElementNS(NS, "g"));
  const strokes = (o.idle && o.idle.length ? o.idle : [o.mark]).map((d) => {
    const p = idleG.appendChild(document.createElementNS(NS, "path"));
    p.setAttribute("d", d);
    p.setAttribute("pathLength", "1");
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", o.ink);
    p.setAttribute("stroke-width", String(o.idle ? o.idleWidth : o.idleWidth / 3));
    p.setAttribute("stroke-linejoin", "round");
    return p;
  });
  const label = document.createElement("p");
  label.className = "pzz-label";
  label.textContent = o.label;
  label.style.color = o.ink;
  root.append(svg, label);
  document.body.appendChild(root);

  // ---------- kształt znaku: środek i najgrubsze miejsce ----------
  sheet.setAttribute("d", o.mark);
  const bb = sheet.getBBox();
  const boxes = strokes.map((p) => p.getBBox());
  const ix0 = Math.min(...boxes.map((b) => b.x)), iy0 = Math.min(...boxes.map((b) => b.y));
  const ix1 = Math.max(...boxes.map((b) => b.x + b.width)), iy1 = Math.max(...boxes.map((b) => b.y + b.height));
  const N = 140; // siatka, na której szukamy największego prostokąta w proporcjach okna
  const cell = Math.max(bb.width, bb.height) / N || 1;
  let sum = null;
  function scan() {
    const c = document.createElement("canvas"); c.width = c.height = N;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.scale(1 / cell, 1 / cell); g.translate(-bb.x, -bb.y);
    g.fill(new Path2D(o.mark), "evenodd");
    const px = g.getImageData(0, 0, N, N).data;
    sum = new Int32Array((N + 1) * (N + 1));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      sum[(y + 1) * (N + 1) + x + 1] = sum[y * (N + 1) + x + 1] + sum[(y + 1) * (N + 1) + x] - sum[y * (N + 1) + x] + (px[(y * N + x) * 4 + 3] > 200 ? 1 : 0);
    }
  }
  const full = (x0, y0, x1, y1) => x0 >= 0 && y0 >= 0 && x1 <= N && y1 <= N && sum[y1 * (N + 1) + x1] - sum[y0 * (N + 1) + x1] - sum[y1 * (N + 1) + x0] + sum[y0 * (N + 1) + x0] === (x1 - x0) * (y1 - y0);
  let W = 1, H = 1, deep = [0, 0], sMax = 1;
  function measure() {
    W = root.clientWidth || innerWidth; H = root.clientHeight || innerHeight;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    if (!sum) scan();
    const a = W / H; let best = 0, bx = N / 2, by = N / 2;
    for (let y = 1; y < N; y += 1) for (let x = 1; x < N; x += 1) {
      for (let h = best + 1; ; h++) { // h: połowa wysokości prostokąta w oczkach
        const w = Math.max(1, Math.round(h * a));
        if (full(x - w, y - h, x + w, y + h)) { best = h; bx = x; by = y; } else break;
      }
    }
    if (!best) best = 0.5;
    deep = [bb.x + bx * cell, bb.y + by * cell];
    sMax = ((H / 2) / (best * cell)) * 1.05;
  }

  // ---------- rysowanie ----------
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const FULL = "M-1e6 -1e6H1e6V1e6H-1e6Z";
  function place(p) { // p 0..1: znak od zera do rozmiaru, przy którym zakrywa całe okno
    const s = Math.max(1e-4, sMax * p * p * p); // przyspiesza do końca, bez hamowania
    const rel = (s * bb.height) / H; // wysokość znaku względem okna
    const q = smooth(0.35, 1.9, rel); // mały znak stoi środkiem na środku, wielki najgrubszym miejscem
    const px = bb.x + bb.width / 2 + (deep[0] - bb.x - bb.width / 2) * q;
    const py = bb.y + bb.height / 2 + (deep[1] - bb.y - bb.height / 2) * q;
    const r = o.tilt * (1 - smooth(0.02, 0.45, rel));
    sheet.setAttribute("transform", `translate(${W / 2} ${H / 2}) rotate(${r.toFixed(3)}) scale(${s}) translate(${-px} ${-py})`);
  }
  function placeIdle() {
    const pad = o.idle ? o.idleWidth : 0;
    const s = (H * o.idleSize) / (iy1 - iy0 + pad);
    idleG.setAttribute("transform", `translate(${W / 2} ${H / 2}) scale(${s}) translate(${-(ix0 + ix1) / 2} ${-(iy0 + iy1) / 2})`);
  }
  // mały znak: u rośnie, linie ścierają się od początku i zaraz rysują od nowa, jedna po drugiej
  const lens = strokes.map((p) => p.getTotalLength()), sumLen = lens.reduce((a, b) => a + b, 0) || 1;
  function drawIdle(u) {
    const f = Math.max(0, u) % 1; // przed startem (u < 0) znak stoi cały
    const er = Math.min(1, f / 0.3); // ścieranie
    const dr = f < 0.34 ? 0 : 1 - Math.pow(1 - Math.min(1, (f - 0.34) / 0.46), 1.7); // rysowanie: szybko, potem wolniej
    let from = 0;
    strokes.forEach((p, i) => {
      const a = from / sumLen, b = (from += lens[i]) / sumLen;
      const part = (t) => Math.min(1, Math.max(0, (t - a) / (b - a)));
      const x = f < 0.32 ? part(er) : 0, y = f < 0.32 ? 1 : part(dr);
      p.style.visibility = y - x > 0.001 ? "visible" : "hidden";
      p.setAttribute("stroke-dasharray", `0 ${x} ${Math.max(0, y - x)} 2`);
    });
  }

  // ---------- pętla ----------
  let state = "open", raf = 0, t0 = 0, idle0 = 0, done = null, dead = false;
  function frame() {
    raf = 0;
    if (dead) return;
    const now = performance.now();
    if (state === "covering") {
      const p = Math.min(1, (now - t0) / o.cover);
      place(p);
      idleG.style.opacity = String(smooth(0.45, 0.7, p));
      label.style.opacity = String(smooth(0.75, 1, p));
      if (p >= 1) { state = "covered"; idle0 = now; sheet.removeAttribute("transform"); sheet.setAttribute("d", `M0 0H${W}V${H}H0Z`); finish(o.onCovered); }
    } else if (state === "revealing") {
      const p = Math.min(1, (now - t0) / o.reveal);
      place(p);
      idleG.style.opacity = String(1 - smooth(0.08, 0.3, p));
      label.style.opacity = String(1 - smooth(0.2, 0.7, p));
      if (p >= 1) { hide(); finish(o.onRevealed); }
    }
    if (state === "covered") drawIdle((now - idle0) / o.idleCycle);
    if (state !== "open") raf = requestAnimationFrame(frame);
  }
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function finish(cb) { const d = done; done = null; if (cb) cb(); if (d) d(); }
  function hide() { state = "open"; root.style.display = "none"; }
  function show() { root.style.display = ""; root.style.opacity = "1"; measure(); placeIdle(); }
  function shut() { // od razu pełna zasłona
    show(); state = "covered"; idle0 = performance.now();
    sheet.removeAttribute("transform"); sheet.setAttribute("d", `M0 0H${W}V${H}H0Z`);
    idleG.style.opacity = label.style.opacity = "1";
    drawIdle(0); if (!reduce) run();
  }
  const fade = (a, b) => root.animate({ opacity: [a, b] }, { duration: 180, fill: "both" }).finished.catch(() => {});

  function cover() {
    if (dead || state !== "open") return Promise.resolve(false);
    if (reduce) { shut(); return fade(0, 1).then(() => { finish(o.onCovered); return true; }); }
    show(); drawIdle(0); state = "covering"; t0 = performance.now();
    sheet.setAttribute("d", o.mark); place(0);
    idleG.style.opacity = label.style.opacity = "0";
    return new Promise((r) => { done = () => r(true); run(); });
  }
  function reveal() {
    if (dead || state !== "covered") return Promise.resolve(false);
    if (reduce) { state = "revealing"; return fade(1, 0).then(() => { hide(); finish(o.onRevealed); return true; }); }
    state = "revealing"; t0 = performance.now();
    sheet.setAttribute("d", FULL + o.mark); place(0);
    return new Promise((r) => { done = () => r(true); run(); });
  }
  let busy = false;
  async function go(swap) {
    if (busy || dead || state !== "open") return false;
    busy = true;
    const start = performance.now();
    try {
      await cover();
      await wait(Math.max(0, o.swapAt - (performance.now() - start)));
      if (swap) await swap();
      await wait(o.revealDelay);
      await reveal();
    } finally { busy = false; }
    return true;
  }

  // ---------- odnośniki, okno, powrót przyciskiem wstecz ----------
  const onClick = (e) => {
    const a = o.links && e.target.closest && e.target.closest(o.links);
    if (!a || !a.href || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== "_self") || a.hasAttribute("download") || a.protocol !== location.protocol || a.host !== location.host) return;
    if (a.pathname === location.pathname && a.search === location.search && a.hash) return;
    e.preventDefault();
    cover().then((ok) => { if (ok) location.href = a.href; });
  };
  const onResize = () => { if (state !== "open") { measure(); placeIdle(); if (state === "covered") sheet.setAttribute("d", `M0 0H${W}V${H}H0Z`); } };
  const onShow = (e) => { if (e.persisted && state !== "open") { hide(); finish(); } }; // strona wyjęta z pamięci przeglądarki
  document.addEventListener("click", onClick);
  window.addEventListener("resize", onResize);
  window.addEventListener("pageshow", onShow);

  if (o.intro) {
    shut(); idle0 += 600; // przy wejściu cały znak stoi chwilę, zanim zacznie się ścierać
    const loaded = o.ready || (document.readyState === "complete" ? Promise.resolve() : new Promise((r) => window.addEventListener("load", r, { once: true })));
    Promise.all([Promise.resolve(loaded).catch(() => {}), wait(reduce ? 0 : o.introMin)]).then(() => reveal());
  } else hide();

  return {
    cover, reveal, go,
    get state() { return state; },
    destroy() {
      dead = true; cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pageshow", onShow);
      root.remove(); finish();
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { markTransition };
```

---

## Animacja 03: Warstwice w tle zmieniające kolor

**Co znajduje się na animacji:** Pod całą stroną leżą cienkie linie podobne do poziomic na mapie, które powoli płyną i zmieniają kształt. Przy przewijaniu tło przechodzi z ciemnej zieleni w złamaną biel, a linie razem z nim.

**Jak to jest zrobione:** Shader liczy łagodny szum, dzieli go na trzy powtarzające się poziomy i rysuje kreskę tam, gdzie dwa sąsiednie piksele należą do różnych poziomów. Kolory są mieszane według postępu przewijania. Na nagraniu treść strony została ukryta, żeby było widać samo tło.

**Gdzie pasuje:** Tło i kursor, Przewijanie

**Parametry odczytane z oryginału:** Skala szumu 1, prędkość 0,1, zniekształcenie 0,5, 3 poziomy, linia 1 px w shaderze, na ekranie ok. 2 px. Kolory: #282C20 z linią #363B25, dalej #F4F4ED z linią #D4D7CA, na końcu linie znikają w #F4F4ED. Szybki ruch myszy lekko rozpycha linie.

**Gotowy komponent:** `warstwice-w-tle.js` (jeden plik, bez zależności).

**Użycie:**

```html
<main id="strona">
  <section data-contour="#141414 #35322d" style="min-height:120vh"><h2 style="color:#fff">Ciemna sekcja</h2></section>
  <section data-contour="#faf8f4 #dcd7cb" style="min-height:120vh"><h2>Jasna sekcja</h2></section>
  <section data-contour="#faf8f4 #faf8f4" style="min-height:120vh"><h2>Tu linie znikają</h2></section>
</main>
<script src="warstwice-w-tle.js"></script>
<script>contourBackground(document.getElementById("strona"));</script>
```

**Kod pliku `warstwice-w-tle.js`:**

```js
/**
 * Warstwice w tle
 * Pod całą stroną płyną cienkie linie jak poziomice na mapie, a przy przewijaniu tło i linie razem zmieniają kolor.
 *
 * Użycie:
 *   <main id="strona">
 *     <section data-contour="#141414 #35322d" style="min-height:120vh"><h2 style="color:#fff">Ciemna sekcja</h2></section>
 *     <section data-contour="#faf8f4 #dcd7cb" style="min-height:120vh"><h2>Jasna sekcja</h2></section>
 *     <section data-contour="#faf8f4 #faf8f4" style="min-height:120vh"><h2>Tu linie znikają</h2></section>
 *   </main>
 *   <script src="warstwice-w-tle.js"></script>
 *   <script>contourBackground(document.getElementById("strona"));</script>
 *
 * Mechanizm: karta graficzna liczy łagodny, powoli płynący szum, dzieli go na powtarzające się poziomy i rysuje cienką kreskę na ich
 * granicach. Szybki ruch myszy lekko rozpycha linie. Kolory tła i linii mieszają się według położenia sekcji w oknie.
 *
 * Kolory: atrybut data-contour="kolorTła kolorLinii" na sekcjach, w kolejności na stronie (kolory szesnastkowe). Zmiana zaczyna się, gdy góra
 * następnej sekcji wjeżdża od dołu okna, a kończy, gdy dojdzie do góry (opcja range). Sekcje bez atrybutu nic nie zmieniają.
 * Bez żadnej sekcji z atrybutem tło ma stałe kolory z opcji background i line.
 *
 * Wymagania i zachowanie:
 * - Sekcje muszą mieć przezroczyste tło: kolor rysuje komponent pod nimi. Napisy, obrazy i przyciski zostają nad liniami.
 * - Kontener i jego rodzice nie mogą mieć overflow:hidden (wyłącza przyklejenie tła do okna), chyba że to właśnie jest przewijany kontener.
 * - Na kontenerze są zmienne CSS na bieżąco: --contour-bg, --contour-line i --contour-ink (czarny albo biały, czytelny na tle). Napis,
 *   który ma sam zmieniać kolor, dostaje color:var(--contour-ink).
 * - Bez WebGL zostaje samo tło zmieniające kolor. Przy „ogranicz ruch” linie stoją, a kolor nadal zależy od przewinięcia.
 *
 * Zwraca: { set(opcje), setProgress(0 do 1 albo null), destroy() }.
 * Zależności: brak. Jeden plik.
 */
function contourBackground(el, options) {
  const o = Object.assign(
    {
      background: "#faf8f4", // kolor tła, gdy żadna sekcja nie ma data-contour
      line: "#dcd7cb", // kolor linii, gdy żadna sekcja nie ma data-contour
      range: [1, 0], // na jakiej wysokości okna (1 = dół, 0 = góra) jest góra następnej sekcji na początku i na końcu zmiany koloru
      keepLines: true, // linie nie znikają w połowie zmiany z ciemnego na jasne (false = zwykłe mieszanie kolorów)
      scale: 1, // gęstość linii: 2 = dwa razy drobniejszy wzór
      speed: 0.1, // tempo płynięcia
      distort: 0.5, // powykręcanie linii
      levels: 3, // ile poziomów, czyli jak dużo linii
      width: 1.3, // grubość linii w px
      cursor: 0.15, // jak mocno szybki ruch myszy rozpycha linie (0 = wcale)
      pixelRatio: 2, // najwyższa gęstość rysowania
    },
    options || {}
  );
  if (!el) { console.warn("contourBackground: nie ma elementu na tło."); return null; }

  let style = document.getElementById("ctb-style");
  if (!style) {
    style = document.createElement("style"); style.id = "ctb-style";
    style.textContent = `:where(.ctb-root){position:relative;isolation:isolate}
:where(.ctb-hold){position:sticky;top:0;left:0;z-index:-1;height:100vh;margin-bottom:-100vh;overflow:hidden;pointer-events:none}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  el.classList.add("ctb-root");
  const hold = document.createElement("div"); hold.className = "ctb-hold"; hold.setAttribute("aria-hidden", "true");
  const canvas = document.createElement("canvas"); Object.assign(canvas.style, { display: "block", width: "100%", height: "100%", maxWidth: "none", border: "0" });
  hold.appendChild(canvas); el.insertBefore(hold, el.firstChild);
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });

  // ---------- kolory sekcji ----------
  const rgb = (h) => { let s = h.replace("#", ""); if (s.length === 3) s = s.replace(/./g, "$&$&"); const n = parseInt(s, 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  let stops = [], bad = false;
  function readStops() {
    stops = [...el.querySelectorAll("[data-contour]")].map((s) => {
      const c = s.dataset.contour.trim().split(/\s+/); if (!/^#([\da-f]{3}|[\da-f]{6})$/i.test(c[0] || "") || !/^#([\da-f]{3}|[\da-f]{6})$/i.test(c[1] || "")) { if (!bad) console.warn(`contourBackground: data-contour="${s.dataset.contour}" jest źle zapisane. Potrzebne dwa kolory, np. "#141414 #35322d".`); bad = true; return null; }
      return { s, bg: rgb(c[0]), line: rgb(c[1]) };
    }).filter(Boolean);
  }
  readStops();
  const light = (c) => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  let bg = rgb(o.background), line = rgb(o.line), forced = null, shownCss = "";
  function colors() {
    if (!stops.length) { bg = rgb(o.background); line = rgb(o.line); }
    else {
      const w = hold.getBoundingClientRect(), h = w.height || innerHeight; let a = stops[0], b = null, t = 0;
      if (forced != null) { const f = forced * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(f)); if (stops.length > 1) { a = stops[i]; b = stops[i + 1]; t = f - i; } }
      else for (let i = 1; i < stops.length; i++) { const y = (stops[i].s.getBoundingClientRect().top - w.top) / h, q = Math.max(0, Math.min(1, (o.range[0] - y) / (o.range[0] - o.range[1] || 1))); if (q <= 0) break; a = stops[i - 1]; b = stops[i]; t = q; }
      bg = b ? mix(a.bg, b.bg, t) : a.bg; line = b ? mix(a.line, b.line, t) : a.line;
      if (b && o.keepLines && t > 0 && t < 1) { // różnica jasności linii i tła płynnie zmienia znak dopiero w średnim tonie
        const da = light(a.line) - light(a.bg), db = light(b.line) - light(b.bg);
        if (da * db < 0) { const force = Math.abs(da) + (Math.abs(db) - Math.abs(da)) * t, side = Math.sign(da) * (1 - 2 * smooth((t - 0.44) / 0.12)), k = force * side * 255; line = bg.map((v) => Math.max(0, Math.min(255, v + k))); }
      }
    }
    const css = `rgb(${bg.map(Math.round)})`; if (css === shownCss) return; shownCss = css;
    hold.style.backgroundColor = css; el.style.setProperty("--contour-bg", css); el.style.setProperty("--contour-line", `rgb(${line.map(Math.round)})`); el.style.setProperty("--contour-ink", light(bg) > 0.52 ? "#141414" : "#faf8f4");
  }

  const NOISE = `
  vec4 mix289(vec4 x){ return x - floor(x / 289.) * 289.; }
  vec4 hash4(vec4 x){ return mix289((x * 34. + 1.) * x); }
  float noise3(vec3 v){ // szum simplex 3D (Gustavson, McEwan)
    const vec2 C = vec2(1. / 6., 1. / 3.);
    vec3 i = floor(v + dot(v, C.yyy)), x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz), l = 1. - g, i1 = min(g.xyz, l.zxy), i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx, x2 = x0 - i2 + C.yyy, x3 = x0 - .5;
    i = i - floor(i / 289.) * 289.;
    vec4 p = hash4(hash4(hash4(i.z + vec4(0., i1.z, i2.z, 1.)) + i.y + vec4(0., i1.y, i2.y, 1.)) + i.x + vec4(0., i1.x, i2.x, 1.));
    vec4 j = p - 49. * floor(p / 49.), xs = floor(j / 7.), ys = j - 7. * xs;
    vec4 x = xs * 2. / 7. - 13. / 14., y = ys * 2. / 7. - 13. / 14., h = 1. - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy), b1 = vec4(x.zw, y.zw), sh = -step(h, vec4(0.));
    vec4 a0 = b0.xzyw + (floor(b0) * 2. + 1.).xzyw * sh.xxyy, a1 = b1.xzyw + (floor(b1) * 2. + 1.).xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x), p1 = vec3(a0.zw, h.y), p2 = vec3(a1.xy, h.z), p3 = vec3(a1.zw, h.w);
    vec4 n = inversesqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    vec4 m = max(.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.); m *= m;
    return 105. * dot(m * m, vec4(dot(p0 * n.x, x0), dot(p1 * n.y, x1), dot(p2 * n.z, x2), dot(p3 * n.w, x3)));
  }`;
  const VERT = `#version 300 es
  layout(location=0) in vec2 aP; out vec2 vUv; void main(){ vUv = aP * .5 + .5; gl_Position = vec4(aP, 0., 1.); }`;
  const FRAG = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 outColor;${NOISE}
  uniform vec2 uMouse; uniform vec3 uBg, uLine; uniform float uAspect, uTime, uPush, uScale, uDistort, uLevels, uWidth;
  void main(){
    vec2 p = vec2(vUv.x * uAspect, vUv.y), m = (uMouse * .5 + .5) * vec2(uAspect, 1.);
    float push = clamp((1. - distance(m, p) * 3.) * uPush, -.75, 1.);
    float bend = (.5 + .5 * noise3(vec3(p, uTime * .1))) * uDistort;
    float level = (.5 + .5 * noise3(vec3((p + push + bend) * uScale, uTime))) * uLevels * 2.;
    float away = abs(fract(level + .5) - .5) / max(fwidth(level), 1e-4); // odległość od najbliższej granicy poziomów w pikselach
    outColor = vec4(mix(uBg, uLine, 1. - smoothstep(uWidth - .5, uWidth + .5, away)), 1.);
  }`;
  let R = null, dpr = 1, W = 0, H = 0;
  function build() {
    const pr = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("contourBackground: " + gl.getShaderInfoLog(s)); gl.attachShader(pr, s); }
    gl.linkProgram(pr); const u = {}, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(pr, i).name; u[name] = gl.getUniformLocation(pr, name); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(pr); R = { u };
  }
  if (gl) try { build(); } catch (e) { console.warn(e.message); R = null; }
  if (!R) canvas.style.display = "none";

  const reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let reduce = reduceQuery.matches, dead = false, raf = 0, last = 0, visible = true, time = 0, pace = 0, raw = 0; const mouse = [0, 0], eased = [0, 0];
  function draw() {
    colors(); if (!R || W < 2) return; const u = R.u;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2fv(u.uMouse, eased); gl.uniform3fv(u.uBg, bg.map((v) => v / 255)); gl.uniform3fv(u.uLine, line.map((v) => v / 255)); gl.uniform1f(u.uAspect, W / H); gl.uniform1f(u.uTime, 0.4 + time * o.speed);
    gl.uniform1f(u.uPush, pace * o.cursor); gl.uniform1f(u.uScale, o.scale); gl.uniform1f(u.uDistort, o.distort); gl.uniform1f(u.uLevels, o.levels); gl.uniform1f(u.uWidth, (o.width * dpr) / 2); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) {
    raf = 0; if (dead) return; const dt = Math.min(last ? now - last : 16.7, 100), k = (q) => 1 - Math.exp((-q * dt) / 10); last = now; time += dt / 1000;
    eased[0] += (mouse[0] - eased[0]) * k(0.025); eased[1] += (mouse[1] - eased[1]) * k(0.025); pace += (Math.min(raw * 6.67 * (16.67 / dt), 6.67) - pace) * k(0.01); raw = 0;
    draw();
    if (R && !reduce && visible && !document.hidden && (o.speed || pace > 0.001)) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && !dead && visible && !document.hidden) raf = requestAnimationFrame(frame); }
  function layout() {
    if (dead) return; W = hold.clientWidth; H = hold.clientHeight; if (W < 2 || H < 2) return; dpr = Math.min(window.devicePixelRatio || 1, o.pixelRatio);
    const w = Math.round(W * dpr), h = Math.round(H * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; draw(); } wake();
  }
  const onMove = (e) => { const r = hold.getBoundingClientRect(); if (!r.width || !visible || reduce) return; const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2; raw += Math.hypot(x - mouse[0], y - mouse[1]); mouse[0] = x; mouse[1] = y; wake(); };
  const onLost = (e) => { e.preventDefault(); R = null; }, onRestored = () => { if (dead) return; build(); draw(); wake(); }, onReduce = () => { reduce = reduceQuery.matches; wake(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
  window.addEventListener("pointermove", onMove, { passive: true }); window.addEventListener("scroll", wake, { passive: true, capture: true }); document.addEventListener("visibilitychange", wake);
  if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce);
  const ro = new ResizeObserver(layout); ro.observe(hold); const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; wake(); }); io.observe(hold);
  colors(); layout();

  return {
    set(next) { Object.assign(o, next); readStops(); wake(); if (reduce) draw(); }, // także po dodaniu sekcji
    setProgress(p) { forced = p == null ? null : Math.max(0, Math.min(1, p)); wake(); }, // własne sterowanie kolorem: 0 = pierwsza sekcja, 1 = ostatnia
    destroy() {
      if (dead) return; dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      window.removeEventListener("pointermove", onMove); window.removeEventListener("scroll", wake, { capture: true }); document.removeEventListener("visibilitychange", wake);
      if (reduceQuery.removeEventListener) reduceQuery.removeEventListener("change", onReduce);
      if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      hold.remove(); el.classList.remove("ctb-root"); for (const n of ["bg", "line", "ink"]) el.style.removeProperty("--contour-" + n);
      const st = document.getElementById("ctb-style"); if (st && (st.dataset.uses = String(Number(st.dataset.uses) - 1)) === "0") st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { contourBackground };
```

---

## Animacja 04: Pełny ekran maleje do kadru na tle biegnących napisów

**Co znajduje się na animacji:** Przy przewijaniu portret z pierwszego ekranu maleje do małego kadru na środku i traci kolory. Za nim odsłaniają się dwa wielkie wiersze tekstu, które biegną w przeciwne strony i przyspieszają razem z przewijaniem.

**Jak to jest zrobione:** Postęp przewijania na długości jednej wysokości okna zmienia rozmiar kadru od całego okna do pustej ramki w układzie strony. Obraz w środku lekko się przy tym przybliża, więc postać maleje wolniej niż kadr. W tym czasie obraz przechodzi w szarość zabarwioną zielenią. Napisy to dwie kopie każdego wiersza, przesuwane w każdej klatce i zawracane po przejściu jednej szerokości.

**Gdzie pasuje:** Hero, Przewijanie

**Parametry odczytane z oryginału:** Droga: 1 wysokość okna, krzywa power1.inOut, przybliżenie obrazu względem kadru do ok. 1,5 raza. Filtr: szarość, kontrast 0,8, jasność 0,75, barwa #50593F nałożona trybem ostrego światła. Prędkość napisów: stała plus prędkość przewijania razy 0,001. Kolory napisów #B2C73A i #DDE1D2.

**Gotowy komponent:** `portret-w-kadr.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section class="hero" style="height:300vh">
  <div data-pin style="position:sticky;top:0;height:100vh;overflow:hidden;background:#1f1e1b;color:#fff;display:grid;place-content:center;justify-items:center">
    <div data-row style="font:900 9vw/1 sans-serif">Pierwszy biegnący napis</div>
    <div data-row style="font:900 9vw/1 sans-serif">Drugi biegnący napis</div>
    <div data-target style="position:absolute;left:33vw;top:33vh;width:34vw;height:34vh"></div>
    <div data-frame style="position:absolute;inset:0"><img src="portret.jpg" alt="Opis" style="width:100%;height:100%;object-fit:cover"></div>
  </div>
</section>
<script src="portret-w-kadr.js"></script>
<script>heroToFrame(document.querySelector(".hero"));</script>
```

**Kod pliku `portret-w-kadr.js`:**

```js
/**
 * Portret w kadr
 * Obraz na cały ekran przy przewijaniu maleje do małego kadru i traci kolory, a za nim biegną w przeciwne strony wielkie napisy.
 *
 * Użycie:
 *   <section class="hero" style="height:300vh">
 *     <div data-pin style="position:sticky;top:0;height:100vh;overflow:hidden;background:#1f1e1b;color:#fff;display:grid;place-content:center;justify-items:center">
 *       <div data-row style="font:900 9vw/1 sans-serif">Pierwszy biegnący napis</div>
 *       <div data-row style="font:900 9vw/1 sans-serif">Drugi biegnący napis</div>
 *       <div data-target style="position:absolute;left:33vw;top:33vh;width:34vw;height:34vh"></div>
 *       <div data-frame style="position:absolute;inset:0"><img src="portret.jpg" alt="Opis" style="width:100%;height:100%;object-fit:cover"></div>
 *     </div>
 *   </section>
 *   <script src="portret-w-kadr.js"></script>
 *   <script>heroToFrame(document.querySelector(".hero"));</script>
 *
 * Jak to działa: `data-target` to pusta ramka, w której obraz ma wylądować (dowolne miejsce i rozmiar w CSS).
 * `data-frame` to warstwa z obrazem na całe okno, leży nad napisami. Na długości jednej wysokości okna kadr zwęża się
 * od pełnego okna do ramki, a treść w środku maleje wolniej, więc postać z czasem wypełnia kadr. Potem gotowy układ
 * stoi tak długo, jak wysoka jest sekcja: 200vh = bez postoju, 300vh = postój na jedną wysokość okna.
 * Żaden rodzic sekcji nie może mieć overflow: hidden, inaczej position: sticky nie zadziała.
 * Wiersze `data-row` (dowolnie wiele) powielają się same i zapętlają: pierwszy jedzie w lewo, drugi w prawo i tak dalej.
 * Czytnik ekranu dostaje tylko jedną kopię. Obraz z przezroczystym tłem: podaj backdrop, dwa kolory tła kadru, na start i na koniec.
 * Sekcja dostaje zmienną CSS --progress (0 do 1), możesz nią sterować własnymi elementami, np. opacity: calc(1 - var(--progress)).
 * „Ogranicz ruch” w systemie: od razu mały kadr, napisy stoją. Ruch napisów stoi, gdy sekcja jest poza ekranem.
 *
 * Zależności: brak. Jeden plik.
 */
function heroToFrame(section, options) {
  const o = Object.assign(
    {
      distance: 1, // droga zmniejszania, w wysokościach okna
      zoom: 1.5, // o ile większa jest na końcu treść względem kadru (1 = maleje razem z nim)
      grayscale: 1, // 0 do 1: ile koloru znika na końcu
      contrast: 0.8, // kontrast na końcu
      brightness: 0.75, // jasność na końcu
      tint: "#50593F", // barwa nakładana trybem ostrego światła; null = bez barwienia
      backdrop: null, // [kolor na starcie, kolor na końcu] tła kadru, dla obrazów z przezroczystością
      speed: 60, // px na sekundę: spokojny bieg napisów
      boost: 0.8, // ile z prędkości przewijania dochodzi do biegu napisów
      gap: "0.35em", // odstęp między powtórzeniami napisu (CSS)
    },
    options || {}
  );
  const pin = section && section.querySelector("[data-pin]"), frame = section && section.querySelector("[data-frame]"), target = section && section.querySelector("[data-target]");
  if (!pin || !frame || !target) { console.warn("heroToFrame: sekcja potrzebuje w środku elementów z atrybutami data-pin, data-target i data-frame."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!document.getElementById("pwk-style")) {
    const st = document.createElement("style");
    st.id = "pwk-style";
    st.textContent = `:where(.pwk-row){white-space:nowrap;width:max-content;will-change:transform}
:where(.pwk-copy){display:inline-block}
:where(.pwk-in){position:absolute;inset:0}
:where(.pwk-tint){position:absolute;inset:0;pointer-events:none;mix-blend-mode:hard-light;opacity:0}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("pwk-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  // ---------- kadr: treść w środku skaluje się osobno ----------
  const saved = { frame: frame.getAttribute("style"), rows: [] };
  if (getComputedStyle(frame).position === "static") frame.style.position = "relative";
  frame.style.overflow = "hidden"; frame.style.isolation = "isolate"; frame.style.willChange = "clip-path"; frame.style.zIndex = getComputedStyle(frame).zIndex === "auto" ? "1" : "";
  const inner = document.createElement("div"); inner.className = "pwk-in"; inner.style.willChange = "transform";
  const stage = document.createElement("div"); stage.className = "pwk-in"; stage.style.willChange = "filter"; // tu filtr i tło, barwa leży już nad nim
  if (o.backdrop) frame.style.background = "none";
  while (frame.firstChild) inner.appendChild(frame.firstChild);
  stage.appendChild(inner);
  const tint = document.createElement("div"); tint.className = "pwk-tint"; tint.style.background = o.tint || "transparent";
  frame.append(stage, tint);
  target.style.visibility = "hidden";

  // ---------- biegnące napisy ----------
  const rows = Array.from(section.querySelectorAll("[data-row]")).map((el, i) => {
    saved.rows.push([el, el.innerHTML, el.getAttribute("style"), el.getAttribute("class")]);
    el.classList.add("pwk-row");
    const first = document.createElement("span"); first.className = "pwk-copy"; first.style.paddingRight = o.gap;
    while (el.firstChild) first.appendChild(el.firstChild);
    el.appendChild(first);
    return { el, first, dir: i % 2 ? 1 : -1, x: 0, w: 0 };
  });
  let H = 1, W = 1, T = { x: 0, y: 0, w: 1, h: 1 };
  function measure() {
    W = pin.clientWidth; H = pin.clientHeight;
    const a = pin.getBoundingClientRect(), b = target.getBoundingClientRect();
    T = { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height };
    for (const r of rows) {
      r.w = r.first.getBoundingClientRect().width;
      const need = r.w ? Math.min(20, Math.ceil(W / r.w) + 2) : 1;
      while (r.el.children.length < need) { const c = r.first.cloneNode(true); c.setAttribute("aria-hidden", "true"); r.el.appendChild(c); }
      r.el.style.justifySelf = "start"; r.el.style.alignSelf = "start"; r.el.style.marginLeft = r.el.style.marginRight = "0";
      r.off = r.el.offsetLeft; // wiersz liczymy zawsze od lewej krawędzi okna
    }
    shown = -1; update(); slide(0);
  }

  // ---------- kolory tła kadru ----------
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); return pen.getImageData(0, 0, 1, 1).data; };
  const back = o.backdrop ? o.backdrop.map(rgb) : null;

  // ---------- rysowanie postępu ----------
  let shown = -1, manual = null;
  function draw(p) {
    if (Math.abs(p - shown) < 0.0001) return; shown = p;
    const e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); // power1.inOut
    const mix = (a, b) => a + (b - a) * e, x = mix(0, T.x), y = mix(0, T.y), w = mix(W, T.w), h = mix(H, T.h);
    frame.style.clipPath = e > 0 ? `inset(${y.toFixed(2)}px ${(W - x - w).toFixed(2)}px ${(H - y - h).toFixed(2)}px ${x.toFixed(2)}px)` : "none";
    const s = Math.max(w / W, h / H) / (1 - e * (1 - 1 / o.zoom)); // kamera podjeżdża, więc treść maleje wolniej niż kadr
    inner.style.transform = `translate(${(x + w / 2 - W / 2).toFixed(2)}px, ${(y + h / 2 - H / 2).toFixed(2)}px) scale(${s.toFixed(5)})`;
    stage.style.filter = e > 0 ? `grayscale(${(o.grayscale * e).toFixed(3)}) contrast(${mix(1, o.contrast).toFixed(3)}) brightness(${mix(1, o.brightness).toFixed(3)})` : "none";
    tint.style.opacity = o.tint ? (e * e).toFixed(3) : "0";
    if (back) stage.style.backgroundColor = `rgb(${[0, 1, 2].map((i) => Math.round(mix(back[0][i], back[1][i]))).join(",")})`;
    section.style.setProperty("--progress", e.toFixed(4));
  }
  function update() {
    if (reduce) { draw(1); return; }
    if (manual !== null) { draw(manual); return; }
    draw(Math.min(1, Math.max(0, -section.getBoundingClientRect().top / (H * o.distance))));
  }
  function slide(px) {
    for (const r of rows) if (r.w) { r.x = (((r.x + r.dir * px) % r.w) + r.w) % r.w; r.el.style.transform = `translate3d(${(r.x - r.w - (r.off || 0)).toFixed(2)}px,0,0)`; }
  }

  // ---------- pętla: tylko gdy sekcja jest na ekranie ----------
  let raf = 0, last = 0, top0 = null, v = 0;
  function frameLoop(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    const t = section.getBoundingClientRect().top;
    if (dt) { const raw = top0 === null ? 0 : Math.min(6000, Math.abs(t - top0) / dt); v += (raw - v) * Math.min(1, dt * 8); }
    top0 = t;
    update(); slide((o.speed + v * o.boost) * dt);
    raf = requestAnimationFrame(frameLoop);
  }
  const io = new IntersectionObserver((en) => {
    const on = en[en.length - 1].isIntersecting;
    if (on && !raf && !reduce) { last = 0; top0 = null; raf = requestAnimationFrame(frameLoop); }
    else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; update(); }
  });
  io.observe(section);
  const ro = new ResizeObserver(measure); ro.observe(pin); ro.observe(target);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (raf !== null) measure(); });
  measure();

  return {
    setProgress(p) { manual = p === null ? null : Math.min(1, Math.max(0, p)); update(); }, // null = znowu z przewijania
    destroy() {
      cancelAnimationFrame(raf); raf = null; io.disconnect(); ro.disconnect();
      while (inner.firstChild) frame.appendChild(inner.firstChild);
      stage.remove(); tint.remove();
      saved.frame === null ? frame.removeAttribute("style") : frame.setAttribute("style", saved.frame);
      saved.rows.forEach(([el, html, st, cl]) => { el.innerHTML = html; st === null ? el.removeAttribute("style") : el.setAttribute("style", st); cl === null ? el.removeAttribute("class") : el.setAttribute("class", cl); });
      target.style.visibility = ""; section.style.removeProperty("--progress");
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { heroToFrame };
```

---

## Animacja 05: Odręczne pismo rysowane pociągnięciami

**Co znajduje się na animacji:** Wielki limonkowy podpis rysuje się pociągnięcie po pociągnięciu w miarę przewijania i cofa się, gdy przewijasz w górę. W innych miejscach takie samo pismo pędzlem pisze się samo, gdy sekcja pojawi się na ekranie.

**Jak to jest zrobione:** W oryginale to rysunki z programu Rive, w których postęp od 0 do 1000 odsłania kolejne pociągnięcia. To samo daje zestaw ścieżek wektorowych odsłanianych jedna po drugiej szeroką maską, dzięki czemu kreska ma zmienną grubość jak od pędzla.

**Gdzie pasuje:** Napisy, Przewijanie

**Parametry odczytane z oryginału:** Kolor #D2FF00. Wersja z przewijaniem: od chwili, gdy sekcja dojdzie do środka okna, do 80% wysokości okna, z dogonieniem 0,5 s. Wersja samodzielna: start na środku okna, całość ok. 1,7 s (z klatek, w przybliżeniu).

**Gotowy komponent:** `pismo-odreczne.js` (jeden plik, bez zależności).

**Użycie:**

```html
<svg class="pismo" viewBox="0 0 270 170" role="img" aria-label="Hej" fill="none" stroke="#D2FF00" stroke-width="14" stroke-linecap="round">
  <path d="M50 20C40 60 30 100 22 140M30 92C60 84 90 80 112 78"/>
  <path d="M118 22C106 62 98 100 92 140"/>
  <path d="M140 110C180 100 178 70 158 78 130 90 136 140 176 132"/>
  <path d="M226 80C220 112 214 140 202 152 192 160 184 154 186 146M230 54L231 56"/>
</svg>
<script src="pismo-odreczne.js"></script>
<script>handwriting(document.querySelector(".pismo"));</script>
```

**Kod pliku `pismo-odreczne.js`:**

```js
/**
 * Pismo odręczne
 * Napis albo rysunek pisze się pociągnięcie po pociągnięciu, jak pędzlem: samo, gdy wejdzie na ekran, albo w miarę przewijania.
 *
 * Użycie:
 *   <svg class="pismo" viewBox="0 0 270 170" role="img" aria-label="Hej" fill="none" stroke="#D2FF00" stroke-width="14" stroke-linecap="round">
 *     <path d="M50 20C40 60 30 100 22 140M30 92C60 84 90 80 112 78"/>
 *     <path d="M118 22C106 62 98 100 92 140"/>
 *     <path d="M140 110C180 100 178 70 158 78 130 90 136 140 176 132"/>
 *     <path d="M226 80C220 112 214 140 202 152 192 160 184 154 186 146M230 54L231 56"/>
 *   </svg>
 *   <script src="pismo-odreczne.js"></script>
 *   <script>handwriting(document.querySelector(".pismo"));</script>
 *
 * Rysunek to zwykłe ścieżki SVG prowadzone ŚRODKIEM kreski, w kolejności pisania. Każda część zaczęta od wielkiego M to osobne
 * pociągnięcie. Komponent sam robi z nich kreskę o zmiennej grubości: grubszą i cieńszą zależnie od kierunku (jak
 * ścięty pędzel), z lekko nierównym brzegiem. Kolor i grubość bierze z atrybutów stroke i stroke-width ścieżki.
 * Linie zrobisz w Figmie albo Illustratorze ołówkiem lub piórem (eksport bez zamiany na kontur).
 * Masz gotowe kontury liter? Daj ścieżce kontur w `d`, wypełnienie `fill`, a środek kreski w atrybucie data-line:
 * kontur odsłoni się wtedy wzdłuż tej linii. data-line-width to szerokość odsłaniania (domyślnie z opcji width).
 * Tryby: mode: "play" pisze raz, gdy góra rysunku minie środek okna. mode: "scroll" wiąże pisanie z przewijaniem
 * i cofa się przy przewijaniu w górę: postęp 0 do 1 od „góra elementu `track` w połowie okna” do „jego dół na 80% okna”.
 * `track` to najlepiej wysoka sekcja (ponad 100vh) z przypiętym rysunkiem. Bez `track` pisanie trwa przez pół wysokości okna.
 * Bez skryptu i przy „ogranicz ruch” widać od razu cały rysunek. Transform na samych ścieżkach nie jest wspierany, na <g> tak.
 *
 * Zależności: brak. Jeden plik.
 */
function handwriting(svg, options) {
  const o = Object.assign(
    {
      mode: "play", // "play" = samo, raz; "scroll" = z przewijaniem; "manual" = tylko play() i setProgress()
      duration: 1.7, // s: cały napis w trybie play
      gap: 0.35, // przerwa na przeniesienie ręki, jako część średniej długości pociągnięcia
      scrub: 0.5, // s: dogonienie przewijania
      track: null, // element, którego przewinięcie steruje pisaniem
      from: 0.5, // tryb scroll: góra `track` na tej części wysokości okna = początek
      to: 0.8, // tryb scroll: dół `track` na tej części wysokości okna = koniec
      start: 0.5, // tryb play: góra rysunku na tej części wysokości okna uruchamia pisanie
      width: null, // grubość pędzla w jednostkach viewBox; null = ze stroke-width
      contrast: 0.56, // 0 = równa kreska, 1 = bardzo ścięty pędzel
      angle: -35, // ustawienie pędzla w stopniach: kreski biegnące w tym kierunku są najcieńsze
      rough: 0.08, // nierówność brzegu, część grubości
      onDone: null, // funkcja po napisaniu całości (tryb play)
    },
    options || {}
  );
  const NS = "http://www.w3.org/2000/svg";
  const src = svg && svg.querySelectorAll ? Array.from(svg.querySelectorAll("path")).filter((p) => p.getAttribute("d") && !p.closest("defs,mask,clipPath")) : [];
  if (!src.length) { console.warn("handwriting: w podanym elemencie svg nie ma ścieżek do pisania."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return { play() { return Promise.resolve(); }, setProgress() {}, reset() {}, destroy() {} };

  // ---------- pociągnięcia ----------
  const probe = document.createElementNS(NS, "path");
  probe.style.visibility = "hidden";
  const uid = "pod" + Math.random().toString(36).slice(2, 8);
  const strokes = [], restoreList = [];
  // rozdziel ścieżkę na części zaczynające się od M; małe m zależy od poprzedniej części, więc zostaje w całości
  const parts = (d) => (/m/.test(d.trim().replace(/^m/, "M")) ? [d] : d.match(/M[^M]*/g) || [d]);
  src.forEach((p, k) => {
    const cs = getComputedStyle(p), line = p.getAttribute("data-line");
    if (line) { // gotowy kontur odsłaniany grubą linią w masce
      const mask = document.createElementNS(NS, "mask"); mask.id = uid + k; mask.setAttribute("maskUnits", "userSpaceOnUse");
      const bb = p.getBBox(), pad = 20;
      for (const [a, v] of [["x", bb.x - pad], ["y", bb.y - pad], ["width", bb.width + pad * 2], ["height", bb.height + pad * 2]]) mask.setAttribute(a, v);
      p.parentNode.insertBefore(mask, p);
      const old = p.getAttribute("mask"); p.setAttribute("mask", `url(#${mask.id})`);
      restoreList.push(() => { mask.remove(); if (old) p.setAttribute("mask", old); else p.removeAttribute("mask"); });
      parts(line).forEach((d) => {
        const m = mask.appendChild(document.createElementNS(NS, "path"));
        m.setAttribute("d", d); m.setAttribute("fill", "none"); m.setAttribute("stroke", "#fff"); m.setAttribute("stroke-linecap", "round"); m.setAttribute("stroke-linejoin", "round");
        m.setAttribute("stroke-width", p.getAttribute("data-line-width") || o.width || 40);
        const len = m.getTotalLength(); m.setAttribute("stroke-dasharray", `${len} ${len + 99999}`);
        strokes.push({ len, draw(q) { m.style.visibility = q > 0 ? "visible" : "hidden"; m.setAttribute("stroke-dashoffset", len * (1 - q)); } });
      });
      return;
    }
    const w = o.width || parseFloat(cs.strokeWidth) || 10, color = cs.stroke && cs.stroke !== "none" ? cs.stroke : cs.fill;
    const vis = p.style.visibility; p.style.visibility = "hidden";
    restoreList.push(() => { p.style.visibility = vis; });
    let after = p;
    p.parentNode.insertBefore(probe, p);
    parts(p.getAttribute("d")).forEach((d, j) => {
      const el = document.createElementNS(NS, "path");
      el.setAttribute("fill", color); el.setAttribute("stroke", "none"); el.setAttribute("aria-hidden", "true");
      after.parentNode.insertBefore(el, after.nextSibling); after = el;
      restoreList.push(() => el.remove());
      strokes.push(brush(el, d, w, k * 7.3 + j * 3.1));
    });
    probe.remove();
  });

  // kreska pędzla: punkty co kawałek, w każdym szerokość z kierunku, nacisku i drobnej nierówności
  function brush(el, d, w, seed) {
    probe.setAttribute("d", d);
    const len = probe.getTotalLength(), n = Math.max(3, Math.min(260, Math.ceil(len / Math.max(1.2, w * 0.16)))), P = [];
    for (let i = 0; i <= n; i++) { const q = probe.getPointAtLength((len * i) / n); P.push({ x: q.x, y: q.y }); }
    const nib = (o.angle * Math.PI) / 180, wob = (t, s) => Math.sin(t * 1.7 + s) * 0.5 + Math.sin(t * 3.9 + s * 2.3) * 0.3 + Math.sin(t * 8.3 + s * 5.1) * 0.2;
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      p.tx = (b.x - a.x) / l; p.ty = (b.y - a.y) / l;
      p.w = 1 - o.contrast + o.contrast * Math.abs(Math.sin(Math.atan2(p.ty, p.tx) - nib));
    });
    for (let pass = 0; pass < 3; pass++) { const c = P.map((p) => p.w); P.forEach((p, i) => { p.w = (c[Math.max(0, i - 2)] + c[Math.max(0, i - 1)] + c[i] + c[Math.min(n, i + 1)] + c[Math.min(n, i + 2)]) / 5; }); }
    const f = (v) => Math.round(v * 100) / 100;
    P.forEach((p, i) => {
      const s = (len * i) / n, press = 0.86 + 0.14 * Math.min(1, s / (w * 1.5)), h = (p.w * press * w) / 2, t = s / (w * 1.1);
      const hl = h * (1 + o.rough * wob(t, seed)), hr = h * (1 + o.rough * wob(t, seed + 9));
      p.L = [p.x - p.ty * hl, p.y + p.tx * hl]; p.R = [p.x + p.ty * hr, p.y - p.tx * hr]; p.h = h;
    });
    const pt = (q) => f(q[0]) + " " + f(q[1]);
    // zakończenie: spłaszczony półokrąg o lekko krzywym brzegu, jak odbicie włosia
    const cap = (p, dir, s) => { let out = ""; for (let k = 1; k < 8; k++) { const a = (Math.PI * k) / 8, r = p.h * (1 + o.rough * 1.6 * wob(k * 1.9, s)); const c = Math.cos(a) * r, e = Math.pow(Math.sin(a), 0.7) * r * 0.8; out += "L" + pt([p.x + dir * (-p.ty * c + p.tx * e), p.y + dir * (p.tx * c + p.ty * e)]); } return out; };
    let last = -1;
    return {
      len,
      draw(q) {
        if (q === last) return; last = q;
        if (q <= 0) { el.setAttribute("d", ""); return; }
        const x = q * n, m = Math.min(n, Math.floor(x)), fr = x - m;
        const list = P.slice(0, m + 1);
        if (m < n && fr > 0.01) { const a = P[m], b = P[m + 1], mx = (u, v) => u + (v - u) * fr; list.push({ x: mx(a.x, b.x), y: mx(a.y, b.y), tx: b.tx, ty: b.ty, h: mx(a.h, b.h), L: [mx(a.L[0], b.L[0]), mx(a.L[1], b.L[1])], R: [mx(a.R[0], b.R[0]), mx(a.R[1], b.R[1])] }); }
        const e = list[list.length - 1];
        let s = "M" + pt(list[0].L);
        for (let i = 1; i < list.length; i++) s += "L" + pt(list[i].L);
        s += cap(e, 1, seed) + "L" + pt(e.R);
        for (let i = list.length - 2; i >= 0; i--) s += "L" + pt(list[i].R);
        el.setAttribute("d", s + cap(list[0], -1, seed + 4) + "Z");
      },
    };
  }

  // ---------- podział postępu 0..1 na pociągnięcia ----------
  const total = strokes.reduce((a, s) => a + s.len, 0), gap = (o.gap * total) / strokes.length;
  const span = total + gap * (strokes.length - 1);
  let acc = 0;
  strokes.forEach((s) => { s.a = acc / span; s.b = (acc + s.len) / span; acc += s.len + gap; });
  let shown = 0;
  function render(p, eased) {
    shown = p;
    for (const s of strokes) { let q = Math.min(1, Math.max(0, (p - s.a) / (s.b - s.a))); if (eased) q = q * q * (3 - 2 * q) * 0.6 + q * 0.4; s.draw(q); }
  }

  // ---------- tryb play ----------
  let raf = 0, dead = false, t0 = 0, resolve = null, state = "idle";
  const stop = () => { cancelAnimationFrame(raf); raf = 0; if (resolve) { const r = resolve; resolve = null; r(); } };
  function play() {
    if (dead) return Promise.resolve();
    stop(); state = "playing"; t0 = performance.now(); render(0);
    return new Promise((r) => {
      resolve = r;
      const step = () => {
        const p = Math.min(1, (performance.now() - t0) / (o.duration * 1000));
        render(p, true);
        if (p < 1) raf = requestAnimationFrame(step);
        else { raf = 0; state = "done"; if (o.onDone) o.onDone(); stop(); }
      };
      raf = requestAnimationFrame(step);
    });
  }
  const reset = () => { stop(); state = "idle"; target = current = 0; render(0); };

  // ---------- tryb scroll ----------
  let target = 0, current = 0, lastT = 0;
  const track = typeof o.track === "string" ? document.querySelector(o.track) : o.track;
  function measure() {
    const H = innerHeight, r = (track || svg).getBoundingClientRect();
    const dist = r.height + H * (o.from - o.to); // ile przewinięcia dzieli początek od końca
    if (track && dist > H * 0.1) return (H * o.from - r.top) / dist;
    return (H * 0.85 - r.top) / (H * 0.5 + r.height * 0.3); // bez wysokiej sekcji: przez pół okna, zanim rysunek dojdzie do środka
  }
  function chase() {
    const now = performance.now(), dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    current += (target - current) * (1 - Math.exp((-dt * 4.5) / Math.max(0.01, o.scrub)));
    if (Math.abs(target - current) < 0.0004) current = target;
    render(current);
    raf = current === target ? 0 : requestAnimationFrame(chase);
  }
  function aim(p) { target = Math.min(1, Math.max(0, p)); if (!raf && target !== current) { lastT = performance.now(); raf = requestAnimationFrame(chase); } }
  const onScroll = () => aim(measure());
  let io = null;
  render(0);
  if (o.mode === "scroll") {
    window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll);
    current = target = Math.min(1, Math.max(0, measure())); render(current);
  } else if (o.mode === "play") {
    io = new IntersectionObserver((en) => {
      if (!en.some((e) => e.isIntersecting || e.boundingClientRect.bottom < 0)) return;
      io.disconnect(); io = null; if (state === "idle") play();
    }, { rootMargin: `0px 0px ${-Math.round((1 - o.start) * 100)}% 0px` });
    io.observe(svg);
  }

  return {
    play, reset,
    setProgress(p, smooth) { if (state === "playing") stop(); state = "manual"; if (smooth) aim(p); else { cancelAnimationFrame(raf); raf = 0; target = current = Math.min(1, Math.max(0, p)); render(current); } },
    get progress() { return shown; },
    destroy() {
      dead = true; stop(); if (io) io.disconnect();
      window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll);
      restoreList.reverse().forEach((f) => f());
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { handwriting };
```

---

## Animacja 06: Wiersze odsłaniane spod kolorowego paska

**Co znajduje się na animacji:** Każdy wiersz tekstu najpierw zakrywa się pełnym kolorowym paskiem, który wyjeżdża od lewej, a potem pasek zjeżdża w prawo i zostawia gotowy napis. Kolejne wiersze ruszają z małym opóźnieniem, więc powstają schodki. Tak samo wchodzą całe rzędy tabel.

**Jak to jest zrobione:** Wiersz jest przycięty do zera i odsłaniany od lewej, a na nim leży pasek w kolorze akcentu. W połowie odsłaniania pasek zaczyna się zwężać do prawej krawędzi. Skrypt sam dzieli tekst na wiersze i uruchamia ruch raz, gdy blok wejdzie na ekran.

**Gdzie pasuje:** Napisy, Karty i listy

**Parametry odczytane z oryginału:** Maska 0,6 s power2.out, pasek 0,6 s power2.inOut z opóźnieniem 0,3 s, kolejny wiersz co 0,15 s (rząd tabeli co 0,05 s). Start, gdy góra bloku dojdzie do 90% wysokości okna. Kolory paska #D2FF00, #B2C73A i #3B3C38, kierunek w prawo albo w lewo.

**Gotowy komponent:** `wiersze-spod-paska.js` (jeden plik, bez zależności).

**Użycie:**

```html
<h2 class="spod-paska">Dwa kroje <em>w jednym</em> zdaniu, które samo dzieli się na wiersze</h2>
<ul class="tabela"><li>Pierwszy rząd</li><li>Drugi rząd</li><li>Trzeci rząd</li></ul>
<script src="wiersze-spod-paska.js"></script>
<script>
  document.querySelectorAll(".spod-paska").forEach((el) => barLines(el));       // tekst: wiersz po wierszu
  document.querySelectorAll(".tabela").forEach((el) => barLines(el, { rows: "li" })); // lista: całe rzędy
</script>
```

**Kod pliku `wiersze-spod-paska.js`:**

```js
/**
 * Wiersze spod paska
 * Każdy wiersz tekstu zakrywa się kolorowym paskiem, który wyjeżdża od lewej, a potem pasek zjeżdża w prawo i zostawia napis.
 *
 * Użycie:
 *   <h2 class="spod-paska">Dwa kroje <em>w jednym</em> zdaniu, które samo dzieli się na wiersze</h2>
 *   <ul class="tabela"><li>Pierwszy rząd</li><li>Drugi rząd</li><li>Trzeci rząd</li></ul>
 *   <script src="wiersze-spod-paska.js"></script>
 *   <script>
 *     document.querySelectorAll(".spod-paska").forEach((el) => barLines(el));       // tekst: wiersz po wierszu
 *     document.querySelectorAll(".tabela").forEach((el) => barLines(el, { rows: "li" })); // lista: całe rzędy
 *   </script>
 *
 * Tryb tekstu (domyślny): komponent sam sprawdza, gdzie łamią się wiersze, i na czas ruchu dzieli tekst. Po animacji
 * w elemencie wraca dokładnie Twój HTML, więc odnośniki, zaznaczanie i zmiana szerokości okna działają zwyczajnie.
 * W środku mogą być znaczniki wierszowe (em, strong, a, span, br). Blokowych (p, div, ul, img) nie dawaj: dla akapitów
 * zrób osobne wywołanie na każdy. Tekst justowany w czasie ruchu wygląda jak wyrównany do lewej.
 * Tryb rzędów: `rows` to selektor elementów w środku, które mają wchodzić spod paska w całości (li, div, tr). Rząd bez
 * position dostaje position: relative, a jego treść przycina się do prostokąta rzędu.
 * Ruch rusza raz, gdy góra elementu dojdzie do 90% wysokości okna. Pasek ma wysokość wiersza, czyli line-height:
 * przy ciasnej interlinii (0,85 do 1) paski stykają się w schodki, przy luźnej są między nimi przerwy.
 * Duże nagłówki ustaw po wczytaniu kroju: komponent sam czeka na document.fonts.ready.
 * „Ogranicz ruch” w systemie: tekst jest od razu widoczny, bez pasków.
 *
 * Zależności: brak. Jeden plik.
 */
function barLines(el, options) {
  const o = Object.assign(
    {
      rows: null, // selektor rzędów; null = dziel tekst na wiersze
      color: "#D2FF00", // kolor paska
      stagger: null, // s między kolejnymi wierszami; null = 0.15 dla tekstu, 0.05 dla rzędów
      duration: 0.6, // s: wyjazd paska
      exit: 0.6, // s: zjazd paska
      exitDelay: 0.3, // s od startu wiersza do początku zjazdu
      delay: 0, // s przed pierwszym wierszem
      direction: "right", // "right" = od lewej do prawej, "left" = lustrzane odbicie
      start: 0.9, // góra elementu na tej części wysokości okna uruchamia ruch
      auto: true, // false = rusza dopiero po play()
      onDone: null, // funkcja po zakończeniu
    },
    options || {}
  );
  if (!el) { console.warn("barLines: nie ma takiego elementu na stronie."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const OUT = "cubic-bezier(.333,1,.667,1)", INOUT = "cubic-bezier(.65,0,.35,1)"; // power2.out i power2.inOut
  const step = o.stagger == null ? (o.rows ? 0.05 : 0.15) : o.stagger;
  const left = o.direction === "left";
  const HID = left ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
  const rowsNow = () => Array.from(el.querySelectorAll(o.rows));

  if (!document.getElementById("wsp-style")) {
    const st = document.createElement("style");
    st.id = "wsp-style";
    st.textContent = `:where(.wsp-line){display:block;white-space:nowrap}
:where(.wsp-in){display:inline-block;position:relative}
:where(.wsp-txt){display:inline-block}
:where(.wsp-mask){position:absolute;inset:0;pointer-events:none;overflow:hidden}
:where(.wsp-bar){position:absolute;inset:0}
:where(.wsp-sr){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("wsp-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  let anims = [], bars = [], moved = [], kept = null, saved = "", run = 0, state = "idle", dead = false;
  const oldOpacity = el.style.opacity;

  const makeBar = () => {
    const mask = document.createElement("span"), bar = document.createElement("span");
    mask.className = "wsp-mask"; bar.className = "wsp-bar";
    mask.setAttribute("aria-hidden", "true");
    bar.style.background = o.color; bar.style.transformOrigin = left ? "0 50%" : "100% 50%";
    mask.appendChild(bar);
    return { mask, bar };
  };
  const play1 = (node, frames, ms, delay, easing) => { const a = node.animate(frames, { duration: ms * 1000, delay: delay * 1000, easing, fill: "both" }); anims.push(a); return a; };

  // ---------- podział na wiersze ----------
  function readLines() {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(), out = [];
    let cur = null, lastRight = null, lastY = 0, tail = "";
    const rtl = getComputedStyle(el).direction === "rtl";
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const re = /\S+/g;
      for (let m = re.exec(n.data); m; m = re.exec(n.data)) {
        // długie słowo może się złamać w środku: czytaj je po kawałku tylko wtedy
        r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const rects = r.getClientRects();
        if (!rects.length) continue;
        const pieces = rects.length === 1 ? [[m.index, m.index + m[0].length, rects[0]]] : breakWord(n, m.index, m.index + m[0].length, r);
        for (const [a, b, q] of pieces) {
          const back = lastRight !== null && (rtl ? q.right > lastRight + q.height * 0.3 : q.left < lastRight - q.height * 0.3) && Math.abs(q.top + q.height / 2 - lastY) > q.height * 0.3;
          if (!cur || back) { cur = { sn: n, so: a, en: n, eo: b, x: q.left, y: q.top }; out.push(cur); }
          else { cur.en = n; cur.eo = b; }
          lastRight = rtl ? q.left : q.right; lastY = q.top + q.height / 2;
        }
      }
    }
    return out;
  }
  function breakWord(n, from, to, r) {
    const out = []; let a = from, last = null;
    for (let i = from; i < to; i++) {
      r.setStart(n, i); r.setEnd(n, i + 1);
      const q = r.getClientRects()[0]; if (!q) continue;
      if (last && Math.abs(q.top - last.top) > q.height * 0.4) { out.push([a, i, first(n, a, i, r)]); a = i; }
      last = q;
    }
    out.push([a, to, first(n, a, to, r)]);
    return out;
  }
  const first = (n, a, b, r) => { r.setStart(n, a); r.setEnd(n, b); return r.getClientRects()[0]; };
  function cloneLine(L) { // kopia wiersza razem ze znacznikami, w których stoi
    const r = document.createRange(); r.setStart(L.sn, L.so); r.setEnd(L.en, L.eo);
    let node = r.cloneContents(), up = r.commonAncestorContainer;
    if (up.nodeType === 3) up = up.parentNode;
    for (; up && up !== el; up = up.parentNode) { const c = up.cloneNode(false); c.removeAttribute("id"); c.appendChild(node); node = c; }
    return node;
  }
  function split() {
    const list = readLines();
    if (!list.length) return [];
    const box = el.getBoundingClientRect(), cs = getComputedStyle(el);
    const lines = list.map((L) => ({ L, frag: cloneLine(L) }));
    kept = document.createDocumentFragment();
    saved = el.style.height;
    const h = cs.boxSizing === "border-box" ? box.height : box.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth);
    if (cs.display !== "inline") el.style.height = h + "px"; // strona nie drgnie w czasie ruchu
    const sr = document.createElement("span"); sr.className = "wsp-sr"; sr.textContent = el.textContent;
    while (el.firstChild) kept.appendChild(el.firstChild);
    el.appendChild(sr);
    return lines.map(({ L, frag }) => {
      const line = document.createElement("span"), box2 = document.createElement("span"), txt = document.createElement("span");
      line.className = "wsp-line"; box2.className = "wsp-in"; txt.className = "wsp-txt";
      line.setAttribute("aria-hidden", "true");
      txt.appendChild(frag);
      const b = makeBar();
      box2.append(txt, b.mask); line.appendChild(box2); el.appendChild(line);
      return { L, box: box2, txt, ...b };
    }).map((it) => { // dosuń co do piksela tam, gdzie wiersz stał w Twoim układzie
      const t = document.createTreeWalker(it.txt, NodeFilter.SHOW_TEXT); let n = t.nextNode();
      while (n && !/\S/.test(n.data)) n = t.nextNode();
      const r = document.createRange(), s = n.data.search(/\S/); r.setStart(n, s); r.setEnd(n, s + 1);
      const q = r.getClientRects()[0];
      if (q) { it.dx = it.L.x - q.left; it.dy = it.L.y - q.top; }
      return it;
    }).map((it) => { if (it.dx || it.dy) { it.box.style.left = it.dx + "px"; it.box.style.top = it.dy + "px"; } return it; });
  }
  function restore() {
    anims.forEach((a) => a.cancel()); anims = [];
    bars.forEach((b) => b.remove()); bars = [];
    moved.forEach((r) => { r.style.position = ""; }); moved = [];
    if (kept) { while (el.firstChild) el.firstChild.remove(); el.appendChild(kept); kept = null; el.style.height = saved; }
  }

  // ---------- ruch ----------
  function play() {
    if (dead) return Promise.resolve();
    restore(); state = "playing"; const id = ++run;
    if (reduce) { el.style.opacity = oldOpacity; state = "done"; if (o.onDone) o.onDone(); return Promise.resolve(); }
    let count = 0;
    if (o.rows) {
      const list = rowsNow(); count = list.length;
      if (!count) console.warn("barLines: w elemencie nie ma rzędów pasujących do „" + o.rows + "”.");
      list.forEach((row, i) => {
        if (getComputedStyle(row).position === "static") { row.style.position = "relative"; moved.push(row); }
        const { mask, bar } = makeBar(); mask.style.clipPath = "none"; mask.style.zIndex = "1";
        row.appendChild(mask); bars.push(mask);
        const t = o.delay + i * step;
        play1(row, { clipPath: [HID, "inset(0 0 0 0)"] }, o.duration, t, OUT);
        play1(bar, { transform: ["scaleX(1)", "scaleX(0)"] }, o.exit, t + o.exitDelay, INOUT);
      });
    } else {
      const list = split(); count = list.length;
      if (!count) console.warn("barLines: element nie ma tekstu do odsłonięcia.");
      list.forEach((it, i) => {
        const t = o.delay + i * step;
        play1(it.mask, { clipPath: [HID, "inset(0 0 0 0)"] }, o.duration, t, OUT);
        // ten sam rodzaj ruchu co tekst niżej, żeby brzeg paska i napisu szły co do piksela razem
        play1(it.bar, { clipPath: ["inset(0 0 0 0)", left ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)"] }, o.exit, t + o.exitDelay, INOUT);
        // tekst odsłania się razem z lewym brzegiem paska; zapas w pionie na ogonki i akcenty
        const a = left ? "inset(-.4em 0 -.4em 100%)" : "inset(-.4em 100% -.4em 0)", b = left ? "inset(-.4em 0 -.4em 0)" : "inset(-.4em 0 -.4em 0)";
        play1(it.txt, { clipPath: [a, b] }, o.exit, t + o.exitDelay, INOUT);
      });
    }
    el.style.opacity = oldOpacity;
    return Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {
      if (id !== run || dead) return;
      restore(); state = "done"; if (o.onDone) o.onDone();
    });
  }
  function reset() { // schowaj z powrotem i czekaj na play()
    run++; restore(); state = "idle";
    if (!reduce) el.style.opacity = "0";
  }
  const ready = (fn) => (document.fonts && document.fonts.status !== "loaded" ? document.fonts.ready.then(fn) : fn());

  let io = null, width = el.clientWidth;
  if (!reduce) el.style.opacity = "0"; // przezroczysty, ale nadal czytany przez czytniki
  if (o.auto && !reduce) {
    io = new IntersectionObserver((en) => {
      if (!en.some((e) => e.isIntersecting || e.boundingClientRect.top < 0)) return;
      io.disconnect(); io = null;
      ready(() => { if (state === "idle") play(); });
    }, { rootMargin: `0px 0px ${-Math.round((1 - o.start) * 100)}% 0px` });
    io.observe(el);
  }
  // zmiana szerokości w trakcie: pokaż od razu gotowy tekst, bo wiersze łamią się już gdzie indziej
  const onResize = () => { if (el.clientWidth === width) return; width = el.clientWidth; if (state === "playing") { run++; restore(); state = "done"; if (o.onDone) o.onDone(); } };
  window.addEventListener("resize", onResize);

  return {
    play, reset,
    destroy() {
      dead = true; run++; restore();
      if (io) io.disconnect();
      window.removeEventListener("resize", onResize);
      el.style.opacity = oldOpacity;
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { barLines };
```

---

## Animacja 07: Rozrzucony kolaż jadący w bok

**Co znajduje się na animacji:** Zwykłe przewijanie w dół przesuwa w bok kolaż zdjęć o różnych rozmiarach, rozrzuconych na różnych wysokościach. Zdjęcia w ramkach suną trochę wolniej niż ramki, podpisy odsłaniają się limonkowym paskiem, a tło w tym czasie jaśnieje.

**Jak to jest zrobione:** Sekcja jest przypięta do okna, a szeroki rząd przesuwa się o tyle, o ile jest szerszy od ekranu. Ruch zaczyna się, zanim sekcja się przypnie, więc kolaż wjeżdża po skosie. Każde zdjęcie jest dodatkowo przesuwane wewnątrz swojej ramki.

**Gdzie pasuje:** Przewijanie, Karty i listy

**Parametry odczytane z oryginału:** Wysokość sekcji równa szerokości toru minus szerokość okna, dogonienie 1 s, wolne miejsce na początku 75% szerokości okna, przesunięcie zdjęcia w ramce od 0 do 4 rem (53 px). Tło od #282C20 do #F4F4ED. Poniżej 992 px układ jest zwykły, pionowy.

**Gotowy komponent:** `kolaz-w-poziomie.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section class="kolaz">
  <div data-track>
    <figure style="width:17vw"><figcaption data-caption>Podpis, 2024</figcaption><div data-photo style="height:21vw"><img src="1.jpg" alt="Opis"></div></figure>
    <figure style="width:41vw;align-self:flex-end"><figcaption data-caption>Podpis</figcaption><div data-photo style="height:37vw"><img src="2.jpg" alt="Opis"></div></figure>
    <figure style="width:18vw;align-self:center"><div data-photo data-mute style="height:18vw"><img src="3.jpg" alt="Opis"></div></figure>
    <figure style="width:38vw"><div data-photo style="height:38vw"><img src="4.jpg" alt="Opis"></div><p data-caption>Dłuższy dopisek</p></figure>
  </div>
</section>
<script src="kolaz-w-poziomie.js"></script>
<script>horizontalCollage(document.querySelector(".kolaz"), { colors: ["#282C20", "#F4F4ED"], inks: ["#DDE1D2", "#282C20"] });</script>
```

**Kod pliku `kolaz-w-poziomie.js`:**

```js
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
```

---

## Animacja 08: Dwa obrazy zjeżdżające się z boków

**Co znajduje się na animacji:** Dwa duże wycięte obrazy wjeżdżają z lewej i z prawej krawędzi i zatrzymują się naprzeciw siebie. Między nimi zbliżają się do siebie dwie kolumny tekstu, każda z własnym przyciskiem. Potem sekcja stoi w miejscu, a następna najeżdża na nią od dołu.

**Jak to jest zrobione:** Postęp przewijania sekcji przesuwa obrazy od mocnego odsunięcia do zera, a teksty od mniejszego. Obrazy hamują pod koniec, teksty jadą równo i kończą wcześniej. Gotowa sekcja jest przypięta do okna, dopóki nie przykryje jej kolejna.

**Gdzie pasuje:** Przewijanie, Hero

**Parametry odczytane z oryginału:** Obrazy od 20 rem (267 px) do 0, krzywa power2.out, cały przejazd sekcji. Teksty od 5 rem (67 px) do 0, liniowo, koniec przy 60% wysokości okna.

**Gotowy komponent:** `dwa-profile.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section class="profile" style="position:relative;height:100vh;overflow:hidden;background:#F4F4ED;display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center">
  <img data-side="left" src="lewy.webp" alt="Opis" style="position:absolute;left:0;top:10vh;width:min(38vw,88vh)">
  <img data-side="right" src="prawy.webp" alt="Opis" style="position:absolute;right:0;top:10vh;width:min(38vw,88vh)">
  <div data-text="left" style="text-align:right"><h2>Pierwsza droga</h2><a href="/a">Wejdź</a></div>
  <div data-text="right"><h2>Druga droga</h2><a href="/b">Wejdź</a></div>
</section>
<section style="background:#222;height:100vh">Następna sekcja</section>
<script src="dwa-profile.js"></script>
<script>facingPair(document.querySelector(".profile"));</script>
```

**Kod pliku `dwa-profile.js`:**

```js
/**
 * Dwa profile
 * Dwa duże wycięte obrazy wjeżdżają przy przewijaniu z lewej i z prawej, a teksty między nimi zbliżają się do siebie.
 *
 * Użycie:
 *   <section class="profile" style="position:relative;height:100vh;overflow:hidden;background:#F4F4ED;display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center">
 *     <img data-side="left" src="lewy.webp" alt="Opis" style="position:absolute;left:0;top:10vh;width:min(38vw,88vh)">
 *     <img data-side="right" src="prawy.webp" alt="Opis" style="position:absolute;right:0;top:10vh;width:min(38vw,88vh)">
 *     <div data-text="left" style="text-align:right"><h2>Pierwsza droga</h2><a href="/a">Wejdź</a></div>
 *     <div data-text="right"><h2>Druga droga</h2><a href="/b">Wejdź</a></div>
 *   </section>
 *   <section style="background:#222;height:100vh">Następna sekcja</section>
 *   <script src="dwa-profile.js"></script>
 *   <script>facingPair(document.querySelector(".profile"));</script>
 *
 * Układ jest Twój, komponent tylko przesuwa w bok elementy z `data-side` (duże obrazy) i `data-text` (teksty). Obrazy
 * najlepiej wycięte, na przezroczystym tle, zwrócone do siebie, wyższe od sekcji i ucięte jej dolnym brzegiem.
 * Ruch trwa od chwili, gdy góra sekcji wejdzie na dół okna, do chwili, gdy dojdzie tam jej dół. Obrazy hamują pod koniec.
 * Potem sekcja przypina się do okna, a następna najeżdża na nią od dołu, jak w oryginale. Do tego następna sekcja musi mieć
 * własne tło i mieć co najmniej wysokość okna, a żaden rodzic nie może mieć overflow: hidden. Komponent wkłada wtedy obie
 * sekcje we wspólny <div class="dpr-wrap">, żeby przypięcie skończyło się razem z następną sekcją. Nie chcesz tego: pin: false.
 * Sekcja ma mieć overflow: hidden (albo clip), inaczej wysunięte obrazy poszerzą stronę.
 * Przesuwane elementy nie mogą mieć własnego transform (do wyśrodkowania użyj grid, flex albo top i bottom).
 * Na telefonie przesunięcie maleje razem z oknem, a układ zmieniasz sam przez @media: najlepiej obrazy u góry (po ok. 48vw),
 * teksty jeden pod drugim na dole sekcji. „Ogranicz ruch”: wszystko stoi od razu na miejscu.
 *
 * Zależności: brak. Jeden plik.
 */
function facingPair(section, options) {
  const o = Object.assign(
    {
      images: 20, // o ile odsunięte są na starcie obrazy, w jednostkach (szerokość okna / 108)
      texts: 5, // o ile odsunięte są teksty
      textsEnd: 0.6, // teksty kończą ruch przy tej części wysokości sekcji
      pin: true, // przypnij gotową sekcję, następna najedzie na nią
    },
    options || {}
  );
  const sides = section ? Array.from(section.querySelectorAll("[data-side]")) : [], texts = section ? Array.from(section.querySelectorAll("[data-text]")) : [];
  if (!sides.length) { console.warn("facingPair: sekcja potrzebuje obrazów z atrybutem data-side=\"left\" i data-side=\"right\"."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const next = section.nextElementSibling, saved = [section.style.position, section.style.top, next && next.style.position, next && next.style.zIndex];
  let wrap = null;
  if (o.pin) {
    if (next) { wrap = document.createElement("div"); wrap.className = "dpr-wrap"; section.before(wrap); wrap.append(section, next); } // sticky puszcza na końcu tego pudełka
    section.style.position = "sticky"; section.style.top = "0px";
    if (next) { if (getComputedStyle(next).position === "static") next.style.position = "relative"; if (getComputedStyle(next).zIndex === "auto") next.style.zIndex = "1"; }
  }
  const items = [...sides.map((el) => [el, el.dataset.side, o.images, false]), ...texts.map((el) => [el, el.dataset.text, o.texts, true])]
    .map(([el, dir, amount, text]) => { el.style.willChange = "transform"; return { el, sign: dir === "right" ? 1 : -1, amount, text }; });

  let shown = -1, manual = null, unit = 13.3;
  function place(p) {
    if (Math.abs(p - shown) < 0.0002) return; shown = p;
    const img = Math.pow(1 - p, 3), txt = 1 - Math.min(1, p / o.textsEnd); // obrazy: power2.out, teksty: równo
    for (const it of items) { const x = it.sign * it.amount * unit * (it.text ? txt : img); it.el.style.transform = Math.abs(x) > 0.01 ? `translate3d(${x.toFixed(2)}px,0,0)` : "none"; }
  }
  function update() {
    if (manual !== null) { place(manual); return; }
    if (reduce) { place(1); return; }
    const r = section.getBoundingClientRect();
    place(Math.min(1, Math.max(0, (window.innerHeight - r.top) / Math.max(1, r.height))));
  }
  const measure = () => { unit = Math.min(1920, window.innerWidth) / 108; shown = -1; update(); };

  let raf = 0, bound = false;
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
  const bind = (on) => { if (on !== bound) { bound = on; window[on ? "addEventListener" : "removeEventListener"]("scroll", onScroll, { passive: true, capture: true }); } };
  const io = new IntersectionObserver((en) => { bind(en[en.length - 1].isIntersecting && !reduce); update(); }, { rootMargin: "10% 0px" });
  io.observe(section);
  window.addEventListener("resize", measure);
  measure();

  return {
    update,
    setProgress(p) { manual = p === null ? null : Math.min(1, Math.max(0, p)); update(); }, // null = znowu z przewijania
    destroy() {
      cancelAnimationFrame(raf); bind(false); io.disconnect(); window.removeEventListener("resize", measure);
      items.forEach((it) => { it.el.style.transform = ""; it.el.style.willChange = ""; });
      section.style.position = saved[0]; section.style.top = saved[1];
      if (wrap) wrap.replaceWith(...wrap.childNodes);
      if (next && o.pin) { next.style.position = saved[2]; next.style.zIndex = saved[3]; }
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { facingPair };
```

---

## Animacja 09: Siatka kafli z odsłoną łukiem

**Co znajduje się na animacji:** Co druga kolumna siatki stoi wyraźnie niżej i przy przewijaniu powoli wyrównuje się z sąsiednimi. Po najechaniu na kafel z góry spływa po łuku duże zdjęcie, ramka zapala się na limonkowo, a przedmiot lekko rośnie.

**Jak to jest zrobione:** Druga i czwarta kolumna startują niżej niż pierwsza i trzecia, a różnica maleje do zera z postępem przewijania. Zdjęcie leży na kaflu przycięte elipsą o zerowej wysokości, a najechanie rozciąga ją poza kafel. Kształt kafla ze ściętym rogiem robi maska.

**Gdzie pasuje:** Karty i listy, Przewijanie

**Parametry odczytane z oryginału:** Różnica między sąsiednimi kolumnami od 20 rem (267 px) do zera, zmierzona na klatkach. Najazd 0,75 s, cubic-bezier(0,65, 0,05, 0, 1), elipsa od 100% na 0% do 100% na 120% zaczepiona u góry, zdjęcie od skali 1,05 do 1, przedmiot do 1,1. Tło #111112, ramka #D2FF00.

**Gotowy komponent:** `siatka-z-elipsa.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section style="background:#111112;color:#F4F4ED;padding:4vw 1.2vw 14vw"><div class="siatka">
  <a href="/1"><img src="przedmiot-1.webp" alt="Przedmiot 1"><img data-cover src="zdjecie-1.jpg" alt=""><span data-caption>Nazwa <b>2024</b></span></a>
  <a href="/2"><img src="przedmiot-2.webp" alt="Przedmiot 2"><img data-cover src="zdjecie-2.jpg" alt=""><span data-caption>Nazwa <b>2023</b></span></a>
  <a href="/3"><img src="przedmiot-3.webp" alt="Przedmiot 3"><img data-cover src="zdjecie-3.jpg" alt=""><span data-caption>Nazwa <b>2022</b></span></a>
  <a href="/4"><img src="przedmiot-4.webp" alt="Przedmiot 4"><img data-cover src="zdjecie-4.jpg" alt=""><span data-caption>Nazwa <b>2021</b></span></a>
</div></section>
<script src="siatka-z-elipsa.js"></script>
<script>arcGrid(document.querySelector(".siatka"));</script>
```

**Kod pliku `siatka-z-elipsa.js`:**

```js
/**
 * Siatka z elipsą
 * Siatka kafli, której co druga kolumna stoi niżej i przy przewijaniu dogania sąsiadki. Po najechaniu z góry spływa łukiem zdjęcie.
 *
 * Użycie:
 *   <section style="background:#111112;color:#F4F4ED;padding:4vw 1.2vw 14vw"><div class="siatka">
 *     <a href="/1"><img src="przedmiot-1.webp" alt="Przedmiot 1"><img data-cover src="zdjecie-1.jpg" alt=""><span data-caption>Nazwa <b>2024</b></span></a>
 *     <a href="/2"><img src="przedmiot-2.webp" alt="Przedmiot 2"><img data-cover src="zdjecie-2.jpg" alt=""><span data-caption>Nazwa <b>2023</b></span></a>
 *     <a href="/3"><img src="przedmiot-3.webp" alt="Przedmiot 3"><img data-cover src="zdjecie-3.jpg" alt=""><span data-caption>Nazwa <b>2022</b></span></a>
 *     <a href="/4"><img src="przedmiot-4.webp" alt="Przedmiot 4"><img data-cover src="zdjecie-4.jpg" alt=""><span data-caption>Nazwa <b>2021</b></span></a>
 *   </div></section>
 *   <script src="siatka-z-elipsa.js"></script>
 *   <script>arcGrid(document.querySelector(".siatka"));</script>
 *
 * Kafel to każde bezpośrednie dziecko siatki. W środku: obrazek przedmiotu z przezroczystym tłem (zwykły img), zdjęcie
 * na najazd (`data-cover`, img albo video) i podpis (`data-caption`), który staje w wycięciu w prawym dolnym rogu.
 * Wyróżnienie w podpisie (b) dostaje kolor akcentu. Zdjęcie i podpis można pominąć.
 * Ramkę ze ściętym rogiem komponent rysuje sam w proporcjach 407 na 411. Kolumny są 4, poniżej 700 px szerokości 2;
 * inny układ ustawisz zwykłym grid-template-columns w CSS strony, komponent sam policzy kolumny.
 * Przesunięcie kolumn znika dopiero, gdy siatka wyjedzie za górę okna, więc w sekcji pod siatką zostaw odstęp ok. 14vw.
 * Komponent ustawia kaflom transform, nie dawaj im własnego. Klawiatura (Tab) działa jak najazd. Na dotyku zdjęcie
 * odsłania pierwsze dotknięcie, drugie otwiera odnośnik.
 * „Ogranicz ruch” w systemie: kolumny równe, zdjęcie pojawia się od razu.
 *
 * Zależności: brak. Jeden plik.
 */
function arcGrid(grid, options) {
  const o = Object.assign(
    {
      offsets: [5, 25, 5, 25], // o ile niżej startują kolejne kolumny, w jednostkach (szerokość okna / 108); lista się powtarza
      offsetsNarrow: [0, 12], // to samo przy układzie wąskim
      accent: "#D2FF00", // ramka i wyróżnienie w podpisie
      line: "#3B3C38", // ramka w spoczynku
      duration: 750, // ms
      easing: "cubic-bezier(0.65, 0.05, 0, 1)",
      coverScale: 1.05, // skala zdjęcia przed odsłonięciem
      itemScale: 1.1, // skala przedmiotu po najechaniu
      itemSize: 62, // szerokość przedmiotu w % kafla
      radius: 0.02, // promień rogów jako część szerokości kafla
      notch: 0.095, // wysokość wycięcia na podpis jako część wysokości kafla
      notchFrom: 0.53, // gdzie zaczyna się wycięcie, część szerokości od lewej
      narrow: 700, // poniżej tej szerokości siatki układ wąski
    },
    options || {}
  );
  const tiles = grid ? Array.from(grid.children) : [];
  if (!tiles.length) { console.warn("arcGrid: siatka nie ma kafli (bezpośrednich dzieci)."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";

  if (!document.getElementById("sze-style")) {
    const st = document.createElement("style");
    st.id = "sze-style";
    st.textContent = `:where(.sze-root){display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(8px,1.11vw,20px)}
:where(.sze-root.sze-narrow){grid-template-columns:repeat(2,minmax(0,1fr))}
:where(.sze-tile){position:relative;display:block;aspect-ratio:406.89/411;color:inherit;text-decoration:none;-webkit-tap-highlight-color:transparent;outline-offset:4px}
:where(.sze-item,.sze-shape,.sze-cover){position:absolute;inset:0;display:block}
:where(.sze-item){transition:transform var(--sze-t)}
:where(.sze-item>*){position:absolute;left:50%;top:44%;width:var(--sze-w);height:auto;transform:translate(-50%,-50%)}
:where(.sze-cover){clip-path:ellipse(100% 0% at 50% 0%);transform:scale(var(--sze-s));transition:clip-path var(--sze-t),transform var(--sze-t)}
:where(.sze-cover>*){width:100%;height:100%;object-fit:cover;display:block}
:where(.sze-frame){position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
:where(.sze-frame path){fill:none;stroke-width:1.2}
:where(.sze-hot){opacity:0;transition:opacity var(--sze-t)}
:where(.sze-tile [data-caption]){position:absolute;right:0;bottom:0;height:var(--sze-n);display:flex;align-items:center;gap:.8em;font-size:clamp(9px,.86vw,14px);font-weight:600;line-height:1;white-space:nowrap}
:where(.sze-tile [data-caption] b){color:var(--sze-a);font-weight:inherit}
:where(.sze-on .sze-item){transform:scale(var(--sze-i))}
:where(.sze-on .sze-cover){clip-path:ellipse(100% 120% at 50% 0%);transform:scale(1)}
:where(.sze-on .sze-hot){opacity:1}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("sze-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  grid.classList.add("sze-root");
  const vars = { "--sze-t": reduce ? "0s" : `${o.duration}ms ${o.easing}`, "--sze-s": o.coverScale, "--sze-i": o.itemScale, "--sze-a": o.accent, "--sze-w": o.itemSize + "%", "--sze-n": `calc(${o.notch * 100}% - 1px)` };
  for (const k in vars) grid.style.setProperty(k, String(vars[k]));

  // ---------- budowa kafla ----------
  const T = tiles.map((tile) => {
    const html = tile.innerHTML, cls = tile.getAttribute("class");
    tile.classList.add("sze-tile");
    const span = (c) => { const e = document.createElement("span"); e.className = c; return e; };
    const cover = tile.querySelector("[data-cover]"), caption = tile.querySelector("[data-caption]");
    const item = span("sze-item"), shape = span("sze-shape"), wrap = span("sze-cover");
    Array.from(tile.children).forEach((c) => { if (c !== cover && c !== caption) item.appendChild(c); });
    if (cover) { wrap.appendChild(cover); shape.appendChild(wrap); }
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "sze-frame"); svg.setAttribute("aria-hidden", "true");
    const base = svg.appendChild(document.createElementNS(NS, "path")), hot = svg.appendChild(document.createElementNS(NS, "path"));
    base.style.stroke = o.line; hot.style.stroke = o.accent; hot.setAttribute("class", "sze-hot");
    tile.replaceChildren(item, shape, svg); if (caption) tile.appendChild(caption);
    return { tile, html, cls, shape, svg, base, hot, col: 0 };
  });
  // prostokąt z obniżonym prawym dolnym rogiem: dwa łagodne łuki zamiast ostrego schodka
  function outline(w, h) {
    const r = w * o.radius, n = h * o.notch, x = w * o.notchFrom, d = n * 1.05, f = (v) => v.toFixed(1), y = h - n;
    return `M${f(r)} 0H${f(w - r)}Q${f(w)} 0 ${f(w)} ${f(r)}V${f(y - r)}Q${f(w)} ${f(y)} ${f(w - r)} ${f(y)}H${f(x + d * 1.45)}C${f(x + d * 1.08)} ${f(y)} ${f(x + d * 0.98)} ${f(y + n * 0.12)} ${f(x + d * 0.8)} ${f(y + n * 0.36)}L${f(x + d * 0.42)} ${f(y + n * 0.8)}C${f(x + d * 0.28)} ${f(y + n * 0.96)} ${f(x + d * 0.12)} ${f(h)} ${f(x - d * 0.12)} ${f(h)}H${f(r)}Q0 ${f(h)} 0 ${f(h - r)}V${f(r)}Q0 0 ${f(r)} 0Z`;
  }

  // ---------- kolumny ----------
  let U = 13.3, narrow = false, cols = 1;
  function measure() {
    const w = grid.clientWidth; if (!w) return;
    narrow = w < o.narrow; grid.classList.toggle("sze-narrow", narrow);
    U = Math.min(17.8, Math.max(narrow ? 5 : 9.2, window.innerWidth / 108));
    const xs = [...new Set(T.map((t) => t.tile.offsetLeft))].sort((a, b) => a - b); cols = xs.length;
    for (const t of T) {
      t.col = xs.indexOf(t.tile.offsetLeft);
      const a = t.tile.offsetWidth, b = t.tile.offsetHeight, d = outline(a, b);
      t.svg.setAttribute("viewBox", `0 0 ${a} ${b}`); t.base.setAttribute("d", d); t.hot.setAttribute("d", d);
      t.shape.style.clipPath = `path("${d}")`;
    }
    shown = -1; update();
  }
  let shown = -1, manual = null;
  function place(p) {
    if (Math.abs(p - shown) < 0.0002) return; shown = p;
    const list = narrow ? o.offsetsNarrow : o.offsets;
    for (const t of T) { const y = cols > 1 && !reduce ? list[t.col % list.length] * U * (1 - p) : 0; t.tile.style.transform = y ? `translate3d(0,${y.toFixed(2)}px,0)` : "none"; }
  }
  function update() {
    if (manual !== null) { place(manual); return; }
    const r = grid.getBoundingClientRect(), H = window.innerHeight;
    place(Math.min(1, Math.max(0, (H - r.top) / (H + r.height)))); // od „góra siatki na dole okna” do „dół siatki u góry okna”
  }
  let raf = 0, bound = false;
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
  const bind = (on) => { if (on !== bound) { bound = on; window[on ? "addEventListener" : "removeEventListener"]("scroll", onScroll, { passive: true, capture: true }); } };
  const io = new IntersectionObserver((en) => { bind(en[en.length - 1].isIntersecting && !reduce); update(); }, { rootMargin: "20% 0px" });
  io.observe(grid);
  const ro = new ResizeObserver(measure); ro.observe(grid);
  measure();

  // ---------- najazd, klawiatura, dotyk ----------
  let active = -1;
  function hover(i) { if (i === active) return; active = i; T.forEach((t, k) => t.tile.classList.toggle("sze-on", k === i)); }
  const indexOf = (e) => T.findIndex((t) => t.tile.contains(e.target));
  const over = (e) => { if (e.pointerType !== "touch") hover(indexOf(e)); };
  const out = (e) => { if (e.pointerType !== "touch" && !grid.contains(e.relatedTarget)) hover(-1); };
  const focus = (e) => { if (e.target.matches(":focus-visible")) hover(indexOf(e)); };
  const blur = () => hover(-1);
  let touch = false;
  const down = (e) => { touch = e.pointerType === "touch"; if (touch && !grid.contains(e.target)) hover(-1); };
  const click = (e) => { const i = indexOf(e); if (touch && i >= 0 && i !== active && T[i].shape.firstChild) { e.preventDefault(); hover(i); } };
  grid.addEventListener("pointerover", over); grid.addEventListener("pointerout", out);
  grid.addEventListener("focusin", focus); grid.addEventListener("focusout", blur);
  document.addEventListener("pointerdown", down); grid.addEventListener("click", click);

  return {
    hover, update, // hover(numer kafla od 0 albo -1)
    setProgress(p) { manual = p === null ? null : Math.min(1, Math.max(0, p)); update(); },
    destroy() {
      cancelAnimationFrame(raf); bind(false); io.disconnect(); ro.disconnect();
      grid.removeEventListener("pointerover", over); grid.removeEventListener("pointerout", out);
      grid.removeEventListener("focusin", focus); grid.removeEventListener("focusout", blur);
      document.removeEventListener("pointerdown", down); grid.removeEventListener("click", click);
      T.forEach((t) => { t.tile.innerHTML = t.html; t.tile.style.transform = ""; t.cls === null ? t.tile.removeAttribute("class") : t.tile.setAttribute("class", t.cls); });
      grid.classList.remove("sze-root", "sze-narrow"); for (const k in vars) grid.style.removeProperty(k);
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { arcGrid };
```

---

## Animacja 10: Dolna krawędź sekcji wyginająca się w łuk

**Co znajduje się na animacji:** Ciemna sekcja kończy się krawędzią, która przy przewijaniu wybrzusza się coraz mocniej w dół, jak dolny brzeg osłony kasku, i zachodzi łukiem na jasną sekcję pod spodem.

**Jak to jest zrobione:** Na początku następnej sekcji leży pas w kolorze poprzedniej, przycięty elipsą zaczepioną u góry. Przewijanie zwiększa jej wysokość od zera do pełnej.

**Gdzie pasuje:** Przewijanie, Przejścia

**Parametry odczytane z oryginału:** Pas ma 8 rem (107 px) wysokości, elipsa 70% szerokości, wysokość od 0% do 100%, liniowo z przewijaniem, od wejścia pasa na dół okna do połowy okna. Kolor #111112.

**Gotowy komponent:** `krawedz-luk.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section style="background:#141414;min-height:100vh">Ciemna sekcja</section>
<section class="z-lukiem" style="background:#faf8f4;min-height:100vh">Jasna sekcja</section>
<script src="krawedz-luk.js"></script>
<script>
  document.querySelectorAll(".z-lukiem").forEach((el) => arcEdge(el));
</script>
```

**Kod pliku `krawedz-luk.js`:**

```js
/**
 * Krawędź w łuk
 * Prosta granica między dwiema sekcjami przy przewijaniu wybrzusza się w łuk i zachodzi na sekcję pod spodem.
 *
 * Użycie:
 *   <section style="background:#141414;min-height:100vh">Ciemna sekcja</section>
 *   <section class="z-lukiem" style="background:#faf8f4;min-height:100vh">Jasna sekcja</section>
 *   <script src="krawedz-luk.js"></script>
 *   <script>
 *     document.querySelectorAll(".z-lukiem").forEach((el) => arcEdge(el));
 *   </script>
 *
 * Wywołujesz to na DRUGIEJ sekcji, tej pod granicą. Komponent dokłada na jej początku pas w kolorze sekcji powyżej
 * i sam ten kolor odczytuje. Gdy sekcja wyżej ma w tle zdjęcie albo gradient, podaj color ręcznie: kolor dolnego brzegu.
 * direction: "up" odwraca łuk: jasna sekcja wybrzusza się w górę i zachodzi na ciemną.
 * Pas leży na treści sekcji, ale pod elementami z własnym position i z-index od 1 w górę. Zdjęcie, które ma wystawać
 * ponad łuk (jak w oryginale), dostaje więc position: relative; z-index: 1. Zostaw u góry sekcji odstęp na wysokość łuku.
 * Sekcja bez position dostaje position: relative. overflow: hidden w sekcji nie przeszkadza przy "down",
 * przy "up" ucina łuk. Komponent nie zmienia przewijania, tylko czyta położenie pasa w oknie.
 * „Ogranicz ruch” w systemie: łuk jest od razu pełny i stoi.
 *
 * Zależności: brak. Jeden plik.
 */
function arcEdge(section, options) {
  const o = Object.assign(
    {
      color: null, // kolor łuku; null = tło sekcji powyżej ("down") albo tej sekcji ("up")
      height: "clamp(44px, 7.4vw, 142px)", // głębokość łuku (CSS), w oryginale 8 rem = 107 px przy oknie 1440 px
      width: 70, // pół szerokości elipsy w % szerokości sekcji: mniej = mocniej zaokrąglone boki
      direction: "down", // "down" = górna sekcja opada łukiem, "up" = dolna wybrzusza się w górę
      from: 1, // góra pasa na tej części wysokości okna = prosta krawędź
      to: 0.5, // dół pasa na tej części wysokości okna = pełny łuk
      auto: true, // false = tylko setProgress()
    },
    options || {}
  );
  if (!section) { console.warn("arcEdge: nie ma takiej sekcji na stronie."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const up = o.direction === "up";

  if (!document.getElementById("krl-style")) {
    const st = document.createElement("style");
    st.id = "krl-style";
    st.textContent = ":where(.krl-band){position:absolute;left:0;right:0;pointer-events:none;z-index:0;will-change:clip-path}";
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("krl-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  // kolor: pierwszy nieprzezroczysty wśród elementu, jego ostatnich dzieci i rodziców
  const solid = (el) => { const c = getComputedStyle(el).backgroundColor; return c && c !== "transparent" && !/,\s*0\)$|\/\s*0\)$/.test(c) ? c : null; };
  function findColor() {
    if (up) { for (let e = section; e; e = e.parentElement) { const c = solid(e); if (c) return c; } return "#fff"; }
    const prev = section.previousElementSibling;
    for (let e = prev; e; e = e.lastElementChild) { const c = solid(e); if (c) return c; }
    for (let e = section.parentElement; e; e = e.parentElement) { const c = solid(e); if (c) return c; }
    console.warn("arcEdge: nie udało się odczytać koloru sekcji powyżej, podaj go w opcji color.");
    return "#141414";
  }

  const oldPos = section.style.position;
  if (getComputedStyle(section).position === "static") section.style.position = "relative";
  const band = document.createElement("div");
  band.className = "krl-band"; band.setAttribute("aria-hidden", "true");
  band.style.background = o.color || findColor();
  band.style.height = o.height;
  band.style[up ? "bottom" : "top"] = up ? "calc(100% - 1px)" : "-1px"; // 1 px zakładki, żeby nie było szczeliny
  section.insertBefore(band, section.firstChild);

  let p = -1, manual = false;
  function render(v) {
    v = Math.min(1, Math.max(0, v));
    if (Math.abs(v - p) < 0.0002) return; p = v;
    band.style.clipPath = `ellipse(${o.width}% ${(v * 100).toFixed(2)}% at 50% ${up ? 100 : 0}%)`;
  }
  function update() {
    if (manual) return;
    if (reduce) { render(1); return; }
    const r = band.getBoundingClientRect(), H = window.innerHeight;
    const a = H * o.from, b = H * o.to - r.height; // położenie góry pasa na początku i na końcu ruchu
    render((a - r.top) / (a - b));
  }

  let raf = 0;
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
  let bound = false;
  const bind = (on) => { if (on === bound) return; bound = on; window[on ? "addEventListener" : "removeEventListener"]("scroll", onScroll, { passive: true, capture: true }); };
  let io = null;
  if (o.auto && !reduce) {
    io = new IntersectionObserver((en) => { bind(en[en.length - 1].isIntersecting); update(); }, { rootMargin: "25% 0px" }); // poza ekranem nic nie liczy
    io.observe(band);
    window.addEventListener("resize", onScroll);
  }
  if (o.auto || reduce) update(); else render(0);

  return {
    update, // policz jeszcze raz, gdy przesuwasz stronę własnym transform
    setProgress(v) { manual = true; render(v); },
    destroy() {
      cancelAnimationFrame(raf); if (io) io.disconnect(); bind(false);
      window.removeEventListener("resize", onScroll);
      band.remove(); section.style.position = oldPos;
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { arcEdge };
```

---

## Animacja 11: Nagłówek wyłaniający się spod łuku

**Co znajduje się na animacji:** Duży nagłówek odsłania się od góry, a granica odsłaniania jest wygięta, więc środkowe litery widać wcześniej niż skrajne. Litery w tym czasie zjeżdżają na swoje miejsce, a kolejne wiersze ruszają po sobie.

**Jak to jest zrobione:** Każdy wiersz jest przycięty elipsą, która rośnie z małej i płaskiej do większej niż wiersz. Litery startują nieco wyżej i opadają falą od środka na boki.

**Gdzie pasuje:** Napisy

**Parametry odczytane z oryginału:** Elipsa od 20% na 0% do 100% na 120%, zaczepiona u góry na środku, 1,5 s, power2.inOut, wiersz co 0,15 s. Litery od minus 40% wysokości, rozłożenie 0,015 s razy liczba liter, od środka. Start przy 95% wysokości okna.

**Gotowy komponent:** `naglowek-z-luku.js` (jeden plik, bez zależności).

**Użycie:**

```html
<h1 class="z-luku">Wielki tytuł<br><em>w dwóch wierszach</em></h1>
<script src="naglowek-z-luku.js"></script>
<script>
  document.querySelectorAll(".z-luku").forEach((el) => arcHeading(el));
</script>
```

**Kod pliku `naglowek-z-luku.js`:**

```js
/**
 * Nagłówek z łuku
 * Wielki nagłówek odsłania się od góry wygiętą krawędzią, a litery opadają na miejsce falą od środka na boki.
 *
 * Użycie:
 *   <h1 class="z-luku">Wielki tytuł<br><em>w dwóch wierszach</em></h1>
 *   <script src="naglowek-z-luku.js"></script>
 *   <script>
 *     document.querySelectorAll(".z-luku").forEach((el) => arcHeading(el));
 *   </script>
 *
 * Komponent sam sprawdza, gdzie łamią się wiersze, i na czas ruchu dzieli je na litery. Po animacji w elemencie
 * wraca dokładnie Twój HTML, więc odnośniki, zaznaczanie i zmiana szerokości okna działają zwyczajnie.
 * W środku mogą być znaczniki wierszowe (em, strong, span, a, br), każdy we własnym kroju i kolorze.
 * Blokowych (p, div, img) nie dawaj. Efekt jest dla krótkich, dużych napisów: do ok. 8 wierszy i 200 liter.
 * Przy ciasnej interlinii (0,85 do 1) łuki kolejnych wierszy zachodzą na siebie tak jak w oryginale.
 * Ruch rusza raz, gdy góra elementu dojdzie do 95% wysokości okna. Pismo łączone (np. arabskie) i ligatury
 * rozpadają się na czas ruchu na osobne litery, dla nich ustaw letters: false.
 * „Ogranicz ruch” w systemie: napis jest od razu widoczny.
 *
 * Zależności: brak. Jeden plik.
 */
function arcHeading(el, options) {
  const o = Object.assign(
    {
      from: "top", // "top" = łuk schodzi z góry, "bottom" = rośnie od dołu
      duration: 1.5, // s: odsłona jednego wiersza
      stagger: 0.15, // s między wierszami
      lineDelay: 0.1, // s między wierszami dla samego opadania wiersza (startuje 0,15 s po odsłonie)
      shift: 40, // z jakiej wysokości opadają wiersze i litery, w % wysokości wiersza
      spread: 0.015, // s na każdą literę: razem tyle trwa fala od środka na boki
      letters: true, // false = opada cały wiersz, bez dzielenia na litery
      width: 20, // szerokość łuku na starcie, w % szerokości wiersza
      delay: 0, // s przed pierwszym wierszem
      start: 0.95, // góra elementu na tej części wysokości okna uruchamia ruch
      auto: true, // false = rusza dopiero po play()
      onDone: null, // funkcja po zakończeniu
    },
    options || {}
  );
  if (!el) { console.warn("arcHeading: nie ma takiego elementu na stronie."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(.65,0,.35,1)"; // power2.inOut
  const top = o.from !== "bottom";

  if (!document.getElementById("nzl-style")) {
    const st = document.createElement("style");
    st.id = "nzl-style";
    st.textContent = `:where(.nzl-line){display:block;white-space:nowrap}
:where(.nzl-mask){display:inline-block;position:relative;will-change:clip-path}
:where(.nzl-move,.nzl-ch){display:inline-block;will-change:transform}
:where(.nzl-sr){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("nzl-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  let anims = [], kept = null, saved = "", run = 0, state = "idle", dead = false;
  const oldOpacity = el.style.opacity;
  const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter() : null;
  const chars = (s) => (seg ? Array.from(seg.segment(s), (x) => x.segment) : Array.from(s));

  // ---------- podział na wiersze: litera po literze, z zapamiętanym miejscem ----------
  function readLines() {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(), out = [];
    const rtl = getComputedStyle(el).direction === "rtl";
    let cur = null, last = null;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      let i = 0;
      for (const c of chars(n.data)) {
        const a = i; i += c.length;
        if (!/\S/.test(c)) continue;
        r.setStart(n, a); r.setEnd(n, i);
        const q = r.getClientRects()[0]; if (!q) continue;
        const back = last && (rtl ? q.left > last.left + 1 : q.right < last.right - 1) && Math.abs(q.top + q.height / 2 - last.top - last.height / 2) > q.height * 0.3;
        if (!cur || back) { cur = { sn: n, so: a, xs: [], y: q.top }; out.push(cur); }
        cur.en = n; cur.eo = i; cur.xs.push(q.left); last = q;
      }
    }
    return out;
  }
  function cloneLine(L) { // kopia wiersza razem ze znacznikami, w których stoi
    const r = document.createRange(); r.setStart(L.sn, L.so); r.setEnd(L.en, L.eo);
    let node = r.cloneContents(), up = r.commonAncestorContainer;
    if (up.nodeType === 3) up = up.parentNode;
    for (; up && up !== el; up = up.parentNode) { const c = up.cloneNode(false); c.removeAttribute("id"); c.appendChild(node); node = c; }
    return node;
  }
  function wrapLetters(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [], out = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const f = document.createDocumentFragment();
      for (const c of chars(n.data)) {
        if (/\S/.test(c)) { const s = document.createElement("span"); s.className = "nzl-ch"; s.textContent = c; f.appendChild(s); out.push(s); }
        else f.appendChild(document.createTextNode(" "));
      }
      n.replaceWith(f);
    }
    return out;
  }
  function split() {
    const list = readLines();
    if (!list.length) return [];
    const box = el.getBoundingClientRect(), cs = getComputedStyle(el), k = el.offsetWidth ? box.width / el.offsetWidth : 1; // k: skala, gdy rodzic ma transform
    const frags = list.map(cloneLine);
    saved = el.style.height;
    const h = cs.boxSizing === "border-box" ? el.offsetHeight : el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (cs.display !== "inline") el.style.height = h + "px"; // strona nie drgnie w czasie ruchu
    kept = document.createDocumentFragment();
    const sr = document.createElement("span"); sr.className = "nzl-sr"; sr.textContent = el.textContent;
    while (el.firstChild) kept.appendChild(el.firstChild);
    el.appendChild(sr);
    const lines = list.map((L, i) => {
      const line = document.createElement("span"), mask = document.createElement("span"), move = document.createElement("span");
      line.className = "nzl-line"; mask.className = "nzl-mask"; move.className = "nzl-move";
      line.setAttribute("aria-hidden", "true");
      move.appendChild(frags[i]);
      const ch = o.letters ? wrapLetters(move) : [];
      mask.appendChild(move); line.appendChild(mask); el.appendChild(line);
      return { L, mask, move, ch };
    });
    const r = document.createRange();
    for (const it of lines) { // dosuń wiersz i litery dokładnie tam, gdzie stały w Twoim układzie
      const t = document.createTreeWalker(it.move, NodeFilter.SHOW_TEXT); let n = t.nextNode();
      while (n && !/\S/.test(n.data)) n = t.nextNode();
      const s = n.data.search(/\S/); r.setStart(n, s); r.setEnd(n, s + 1);
      const q = r.getClientRects()[0]; if (!q) continue;
      it.mask.style.left = (it.L.xs[0] - q.left) / k + "px"; it.mask.style.top = (it.L.y - q.top) / k + "px";
      const now = it.ch.map((c) => c.getBoundingClientRect().left), d0 = it.L.xs[0] - (now[0] || 0);
      const fix = it.ch.map((c, i) => (it.L.xs[i] - now[i] - d0) / k);
      it.ch.forEach((c, i) => { if (Math.abs(fix[i]) > 0.01) { c.style.position = "relative"; c.style.left = fix[i] + "px"; } });
    }
    return lines;
  }
  function restore() {
    anims.forEach((a) => a.cancel()); anims = [];
    if (kept) { while (el.firstChild) el.firstChild.remove(); el.appendChild(kept); kept = null; el.style.height = saved; }
  }

  // ---------- ruch ----------
  const move1 = (node, frames, delay) => anims.push(node.animate(frames, { duration: o.duration * 1000, delay: (o.delay + delay) * 1000, easing: EASE, fill: "both" }));
  function play() {
    if (dead) return Promise.resolve();
    restore(); state = "playing"; const id = ++run;
    if (reduce) { el.style.opacity = oldOpacity; state = "done"; if (o.onDone) o.onDone(); return Promise.resolve(); }
    const lines = split();
    if (!lines.length) console.warn("arcHeading: element nie ma tekstu do odsłonięcia.");
    const sign = top ? -1 : 1;
    lines.forEach((it, n) => {
      const h = it.mask.offsetHeight, em = parseFloat(getComputedStyle(it.mask).fontSize), up = em * 0.25; // środek łuku leży nieco nad wierszem, żeby nie ścinał rogów liter
      const ry = (h + up + em * 0.3) * 1.17, at = top ? `50% ${-up}px` : `50% ${h + up}px`; // zapas na ogonki i akcenty
      move1(it.mask, { clipPath: [`ellipse(${o.width}% 0px at ${at})`, `ellipse(100% ${ry.toFixed(1)}px at ${at})`] }, n * o.stagger);
      move1(it.move, { transform: [`translateY(${(sign * o.shift * h) / 100}px)`, "translateY(0)"] }, 0.15 + n * o.lineDelay);
      const mid = (it.ch.length - 1) / 2, all = o.spread * it.ch.length;
      it.ch.forEach((c, i) => move1(c, { transform: [`translateY(${(sign * o.shift * h) / 100}px)`, "translateY(0)"] }, n * o.stagger + (mid ? (Math.abs(i - mid) / mid) * all : 0)));
    });
    el.style.opacity = oldOpacity;
    return Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => {
      if (id !== run || dead) return;
      restore(); state = "done"; if (o.onDone) o.onDone();
    });
  }
  function reset() { run++; restore(); state = "idle"; if (!reduce) el.style.opacity = "0"; } // schowaj i czekaj na play()
  const ready = (fn) => (document.fonts && document.fonts.status !== "loaded" ? document.fonts.ready.then(fn) : fn());

  let io = null, width = el.clientWidth;
  if (!reduce) el.style.opacity = "0"; // przezroczysty, ale nadal czytany przez czytniki
  if (o.auto && !reduce) {
    io = new IntersectionObserver((en) => {
      if (!en.some((e) => e.isIntersecting || e.boundingClientRect.top < 0)) return;
      io.disconnect(); io = null;
      ready(() => { if (state === "idle" && !dead) play(); });
    }, { rootMargin: `0px 0px ${-Math.round((1 - o.start) * 100)}% 0px` });
    io.observe(el);
  }
  // zmiana szerokości w trakcie: pokaż od razu gotowy napis, bo wiersze łamią się już gdzie indziej
  const onResize = () => { if (el.clientWidth === width) return; width = el.clientWidth; if (state === "playing") { run++; restore(); state = "done"; if (o.onDone) o.onDone(); } };
  window.addEventListener("resize", onResize);

  return {
    play, reset,
    destroy() {
      dead = true; run++; restore();
      if (io) io.disconnect();
      window.removeEventListener("resize", onResize);
      el.style.opacity = oldOpacity;
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { arcHeading };
```

---

## Animacja 12: Wachlarz kart z rozpychaniem

**Co znajduje się na animacji:** Stos siedmiu kart wjeżdża od dołu i rozkłada się w wachlarz ze sprężystym odbiciem. Karta pod kursorem unosi się, a sąsiednie odsuwają się na boki, najmocniej te najbliższe.

**Jak to jest zrobione:** Każda karta ma zapisane miejsce w wachlarzu: przesunięcie, obrót i skalę. Najechanie wylicza nowe miejsca z odległości od wskazanej karty i wszystkie jadą tam na wspólnej sprężystej krzywej.

**Gdzie pasuje:** Karty i listy

**Parametry odczytane z oryginału:** Siedem kart, obrót od minus 21 do 21 stopni co 7, skala od 0,776 do 1, przesunięcia 11, 22 i 30 rem. Wjazd 0,8 s, rozłożenie 1,2 s, najazd 0,5 s, krzywa elastic.out(1, 0,75). Karta wskazana: 2,5 rem w górę i skala razy 1,08, sąsiedzi do 11,2 rem w bok i 1,5 stopnia obrotu. Karta 20 na 35 rem, róg 3,3 rem.

**Gotowy komponent:** `wachlarz-kart.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div class="wachlarz">
  <a href="#1"><img src="1.jpg" alt="Opis zdjęcia 1"></a><a href="#2"><img src="2.jpg" alt="Opis zdjęcia 2"></a>
  <a href="#3"><img src="3.jpg" alt="Opis zdjęcia 3"></a><a href="#4"><img src="4.jpg" alt="Opis zdjęcia 4"></a>
  <a href="#5"><img src="5.jpg" alt="Opis zdjęcia 5"></a><a href="#6"><img src="6.jpg" alt="Opis zdjęcia 6"></a>
  <a href="#7"><img src="7.jpg" alt="Opis zdjęcia 7"></a>
</div>
<script src="wachlarz-kart.js"></script>
<script>cardFan(document.querySelector(".wachlarz"));</script>
```

**Kod pliku `wachlarz-kart.js`:**

```js
/**
 * Wachlarz kart
 * Stos kart wjeżdża od dołu i rozkłada się w sprężysty wachlarz. Karta pod kursorem unosi się, a sąsiednie się rozsuwają.
 *
 * Użycie:
 *   <div class="wachlarz">
 *     <a href="#1"><img src="1.jpg" alt="Opis zdjęcia 1"></a><a href="#2"><img src="2.jpg" alt="Opis zdjęcia 2"></a>
 *     <a href="#3"><img src="3.jpg" alt="Opis zdjęcia 3"></a><a href="#4"><img src="4.jpg" alt="Opis zdjęcia 4"></a>
 *     <a href="#5"><img src="5.jpg" alt="Opis zdjęcia 5"></a><a href="#6"><img src="6.jpg" alt="Opis zdjęcia 6"></a>
 *     <a href="#7"><img src="7.jpg" alt="Opis zdjęcia 7"></a>
 *   </div>
 *   <script src="wachlarz-kart.js"></script>
 *   <script>cardFan(document.querySelector(".wachlarz"));</script>
 *
 * Karta to każde bezpośrednie dziecko elementu (a, div, button). Od 3 do 9 kart, najładniej 7. Najważniejszą daj w środku:
 * leży na wierzchu. Zdjęcie wypełnia kartę samo, może być w niej też podpis albo wideo.
 * Element ma mieć pełną szerokość strony. Wysokość ustawia się sama, zostaw nad nim ok. 40 px luzu na uniesioną kartę.
 * Rozmiary liczą się w jednostce --wkr-u (domyślnie szerokość elementu / 108, na telefonie / 36): karta ma 20 na 35 takich
 * jednostek i róg 3,3. Własny rozmiar karty: width, height i border-radius w CSS strony, wachlarz dalej się złoży.
 * Rozłożenie rusza raz, gdy góra elementu dojdzie do 90% wysokości okna. Kolejność warstw się nie zmienia, więc uniesiona
 * karta częściowo zostaje pod sąsiadem, tak jak w oryginale. Klawiatura (Tab) działa tak samo jak najazd, na dotyku
 * kartę unosi dotknięcie. Komponent sam ustawia transform kart, nie dawaj im własnego.
 * „Ogranicz ruch” w systemie: wachlarz jest od razu rozłożony, a karta unosi się bez animacji.
 *
 * Zależności: brak. Jeden plik.
 */
function cardFan(root, options) {
  const o = Object.assign(
    {
      scale: [1, 0.9346, 0.8498, 0.7756], // skala karty w odległości 0, 1, 2, 3 od środka
      rotate: [0, 7, 14, 21], // obrót w stopniach
      x: [0, 11, 22, 30], // przesunięcie w bok, w jednostkach
      xNarrow: [0, 6, 11, 15], // to samo na wąskim ekranie
      y: [0, 1.3, 4, 7.3], // opadanie bocznych kart, w jednostkach
      lift: 2.5, // o ile unosi się karta pod kursorem, w jednostkach
      grow: 1.08, // ile razy rośnie
      push: 8, // jak mocno odsuwają się pozostałe, w jednostkach
      hover: 0.5, // s: ruch po najechaniu
      rise: 0.8, // s: wjazd stosu
      riseFrom: 10, // z jakiej głębokości wjeżdża, w jednostkach
      spread: 1.2, // s: rozłożenie wachlarza
      unit: null, // własna jednostka: liczba px albo funkcja (szerokość elementu) => px; null = automatycznie
      narrow: 768, // poniżej tej szerokości elementu działa układ wąski
      start: 0.9, // góra elementu na tej części wysokości okna uruchamia wjazd
      auto: true, // false = rusza dopiero po play()
      onHover: null, // funkcja (numer karty od 0 albo -1)
    },
    options || {}
  );
  const cards = root ? Array.from(root.children) : [], n = cards.length;
  if (n < 3) { console.warn("cardFan: element potrzebuje co najmniej trzech kart jako bezpośrednich dzieci."); return null; }
  if (n > 9) console.warn("cardFan: wachlarz jest czytelny do 9 kart, masz " + n + ".");
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!document.getElementById("wkr-style")) {
    const st = document.createElement("style");
    st.id = "wkr-style";
    st.textContent = `:where(.wkr-root){position:relative;overflow-x:clip;overflow-y:visible;min-height:calc(var(--wkr-u)*38)}
:where(.wkr-card){position:absolute;left:0;right:0;top:0;margin:0 auto;display:block;width:calc(var(--wkr-u)*20);height:calc(var(--wkr-u)*35);border-radius:calc(var(--wkr-u)*3.3);overflow:hidden;will-change:transform;transform-origin:50% 50%}
:where(.wkr-card img,.wkr-card video){display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("wkr-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  root.classList.add("wkr-root");

  // ---------- miejsca w wachlarzu ----------
  const mid = (n - 1) / 2, D = cards.map((_, i) => i - mid), far = Math.max(3, mid);
  const pick = (t, a) => { const k = Math.min(Math.floor(a), t.length - 2), f = a - k; return t[k] + (t[k + 1] - t[k]) * f; }; // między wpisami i dalej poza tabelę
  let U = 10, narrow = false;
  const slot = (i) => { const a = Math.abs(D[i]), s = Math.sign(D[i]); return [Math.max(0.3, pick(o.scale, a)), s * pick(o.rotate, a), s * pick(narrow ? o.xNarrow : o.x, a), pick(o.y, a)]; };
  cards.forEach((c, i) => { c.classList.add("wkr-card"); c.style.zIndex = String(Math.round(100 - Math.abs(D[i]) * 10)); });

  // ---------- krzywe ----------
  const elastic = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : Math.pow(2, -10 * p) * Math.sin(((p - 0.1875) * Math.PI * 2) / 0.75) + 1); // elastic.out(1, 0.75)
  const out = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.pow(1 - p, 3)); // power2.out

  // ---------- ruch: każda karta ma jeden przepis na stan w czasie ----------
  const T = cards.map(() => null);
  const css = (v) => `translate3d(${(v[2] * U).toFixed(2)}px,${(v[3] * U).toFixed(2)}px,0) rotate(${v[1].toFixed(3)}deg) scale(${v[0].toFixed(4)})`;
  const now = () => performance.now() / 1000;
  const state = (i) => { const t = T[i]; return t.at(Math.min(t.len, now() - t.t0)); };
  function run(i, at, len) { // przepis zamieniony na klatki, więc transition z CSS strony go nie zepsuje
    const old = T[i], frames = [], m = Math.max(1, Math.ceil(len * 60));
    for (let k = 0; k <= m; k++) frames.push({ transform: css(at((k / m) * len)) });
    const anim = cards[i].animate(frames, { duration: Math.max(1, len * 1000), fill: "both", easing: "linear" });
    T[i] = { at, len, t0: now(), anim };
    if (old) old.anim.cancel();
  }
  const still = (i, v) => run(i, () => v, 0);
  const lerp = (a, b, q) => a.map((x, k) => x + (b[k] - x) * q);

  function goalFor(h, i) {
    const v = slot(i);
    if (h < 0) return v;
    if (i === h) return [v[0] * o.grow, v[1], v[2], v[3] - o.lift];
    const dir = Math.sign(i - h), dist = Math.abs(i - h);
    v[2] += dir * o.push * (narrow ? 0.55 : 1) * Math.max(0, 1 - Math.abs(D[i]) / far) * (1 + 0.2 * Math.max(0, 3 - dist));
    v[1] += (dir * 3) / (dist + 1);
    return v;
  }
  let hovered = -1, phase = "wait", busy = 0, timer = 0;
  function hover(h) {
    if (phase !== "ready" || h === hovered) return;
    const from = h >= 0 ? h : hovered; hovered = h;
    cards.forEach((_, i) => {
      const a = state(i), b = goalFor(h, i), wait = Math.abs(i - from) * 0.02;
      if (reduce) still(i, b); else run(i, (t) => lerp(a, b, elastic((t - wait) / o.hover)), o.hover + wait);
    });
    if (o.onHover) o.onHover(h);
  }

  // ---------- wjazd i rozłożenie ----------
  const packed = [1, 0, 0, 0];
  function rest() { cards.forEach((_, i) => still(i, reduce || phase === "ready" ? goalFor(hovered, i) : [1, 0, 0, o.riseFrom])); }
  function play() {
    clearTimeout(busy); hovered = -1;
    if (reduce) { phase = "ready"; rest(); return; }
    phase = "play";
    const open = o.rise + 0.5 - 0.4, len = open + 0.2 + o.spread;
    cards.forEach((_, i) => {
      const inAt = ((n - 1 - i) / (n - 1)) * 0.5, outAt = open + (Math.abs(D[i]) / mid) * 0.2;
      run(i, (t) => { const v = lerp(packed, slot(i), elastic((t - outAt) / o.spread)); v[3] += o.riseFrom * (1 - out((t - inAt) / o.rise)); return v; }, len);
    });
    // najazd działa już, gdy wachlarz jest prawie rozłożony
    busy = setTimeout(() => { phase = "ready"; if (inside >= 0) hover(inside); }, (open + o.spread * 0.55) * 1000);
  }
  function reset() { clearTimeout(busy); clearTimeout(timer); hovered = -1; phase = reduce ? "ready" : "wait"; rest(); }

  // ---------- kursor, dotyk, klawiatura ----------
  let inside = -1;
  const indexOf = (t) => cards.findIndex((c) => c.contains(t));
  const enter = (i) => { clearTimeout(timer); inside = i; hover(i); };
  const leave = () => { clearTimeout(timer); inside = -1; timer = setTimeout(() => hover(-1), 50); }; // chwila zwłoki, żeby przeskok między kartami nie migał
  const over = (e) => { const i = indexOf(e.target); if (i >= 0) enter(i); else if (inside >= 0) leave(); };
  const outE = (e) => { if (e.pointerType !== "touch" && !root.contains(e.relatedTarget)) leave(); };
  const focus = (e) => { const i = indexOf(e.target); if (i >= 0 && e.target.matches(":focus-visible")) enter(i); };
  const away = (e) => { if (inside >= 0 && !root.contains(e.target)) leave(); };
  root.addEventListener("pointerover", over); root.addEventListener("pointerout", outE);
  root.addEventListener("focusin", focus); root.addEventListener("focusout", leave);
  document.addEventListener("pointerdown", away);

  // ---------- rozmiar ----------
  let width = 0;
  function measure() {
    const w = root.clientWidth; if (!w || w === width) return; width = w;
    narrow = w < o.narrow;
    if (o.unit) U = typeof o.unit === "function" ? o.unit(w) : o.unit;
    else U = w < 480 ? w / 36 : w < 992 ? Math.max(8.9, w / 86.4) : Math.min(17.8, w / 108);
    root.style.setProperty("--wkr-u", U.toFixed(3) + "px");
    if (phase !== "play") rest(); else { phase = "ready"; clearTimeout(busy); rest(); } // zmiana okna w trakcie: od razu gotowy układ
  }
  if (reduce) phase = "ready";
  measure();
  const ro = new ResizeObserver(measure); ro.observe(root);
  let io = null;
  if (o.auto && !reduce) {
    io = new IntersectionObserver((en) => { if (en.some((e) => e.isIntersecting || e.boundingClientRect.top < 0)) { io.disconnect(); io = null; if (phase === "wait") play(); } }, { rootMargin: `0px 0px ${-Math.round((1 - o.start) * 100)}% 0px` });
    io.observe(root);
  }

  return {
    play, reset, hover, // hover(numer) albo hover(-1)
    destroy() {
      clearTimeout(busy); clearTimeout(timer); ro.disconnect(); if (io) io.disconnect();
      root.removeEventListener("pointerover", over); root.removeEventListener("pointerout", outE);
      root.removeEventListener("focusin", focus); root.removeEventListener("focusout", leave);
      document.removeEventListener("pointerdown", away);
      T.forEach((t) => t && t.anim.cancel());
      cards.forEach((c) => { c.classList.remove("wkr-card"); c.style.zIndex = ""; });
      root.classList.remove("wkr-root"); root.style.removeProperty("--wkr-u");
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { cardFan };
```

---

## Animacja 13: Menu opadające łukiem

**Co znajduje się na animacji:** Ciemne menu na cały ekran opada z góry wygiętą krawędzią. Zdjęcia, pozycje i drobne odnośniki wchodzą po kolei, każde na swój sposób. Najechanie na pozycję koloruje odpowiadające jej zdjęcie, a dwie kolumny zdjęć przesuwają się za myszą w przeciwne strony.

**Jak to jest zrobione:** Jedna oś czasu odsłania tło, zdjęcia i pozycje rosnącymi elipsami, a drobne odnośniki spod kolorowych pasków. Zamknięcie to ta sama oś puszczona wstecz, szybciej. Zdjęcia mają kolorową kopię nad wersją przygaszoną trybami mieszania.

**Gdzie pasuje:** Menu

**Parametry odczytane z oryginału:** Tło 0,8 s, zdjęcia 0,8 s co 0,06 s, pozycje 0,6 s co 0,08 s z lekkim odbiciem, zamykanie 1,5 raza szybciej. Elipsa od 120% na 0% do 120% na 100% z punktem 50% 20%. Kolumny do 6 rem w górę i w dół, 2 s, power2.out. Tło #282C20. W wąskim oknie zdjęć nie ma, zostają wyśrodkowane pozycje.

**Gotowy komponent:** `menu-z-elipsy.js` (jeden plik, bez zależności).

**Użycie:**

```html
<button class="przycisk-menu" aria-label="Menu" style="position:fixed;right:20px;top:20px;width:56px;height:56px"></button>
<nav class="menu" style="background:#282C20;color:#DDE1D2">
  <div data-photos><img src="1.jpg" alt=""><img src="2.jpg" alt=""><img src="3.jpg" alt=""><img src="4.jpg" alt=""></div>
  <div data-links><a href="/" aria-current="page">Start</a><a href="/a">Oferta</a><a href="/b">Zespół</a><a href="/c">Kontakt</a></div>
  <div data-small><a href="/x">Mapa</a><a href="/y">Radio</a></div>
</nav>
<script src="menu-z-elipsy.js"></script>
<script>arcMenu(document.querySelector(".menu"), { button: document.querySelector(".przycisk-menu") });</script>
```

**Kod pliku `menu-z-elipsy.js`:**

```js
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
```

---

## Animacja 14: Przycisk z podmianą liter i rysowaną strzałką

**Co znajduje się na animacji:** Po najechaniu litery napisu po kolei uciekają w górę, a od dołu wjeżdża ich kopia. Strzałka obok ściera się od ogona i rysuje na nowo. Po zjechaniu litery wracają tą samą drogą.

**Jak to jest zrobione:** Napis ma drugą kopię tuż pod spodem i jest pocięty na litery z rosnącym opóźnieniem. Strzałka to osobny mały rysunek Rive, a rysowanie kreską na najazd daje „szkic-po-najechaniu” z raportu Dropbox Brand.

**Gdzie pasuje:** Przyciski

**Parametry odczytane z oryginału:** Przesunięcie o 100% wysokości, 0,6 s, litera co 0,02 s, power3.out. Przycisk #D2FF00, napis #282C20, róg 0,54 rem, wysokość 3 rem. Tak samo działają odnośniki w stopce i pozycje menu.

**Gotowego komponentu nie ma.** Zbuduj tę animację od zera według opisu i parametrów powyżej.

---

## Animacja 15: Stopka z taśmą logotypów

**Co znajduje się na animacji:** Na końcu strony wjeżdża ciemna karta o wyciętym kształcie na tle limonkowej poświaty. Za postacią w środku przesuwa się w bok niekończący się rząd logotypów.

**Jak to jest zrobione:** Rząd logotypów jest powielony i przesuwany o długość jednej kopii. W oryginale kierunek zmienia się razem z kierunkiem przewijania. Kształt karty daje maska z pliku graficznego.

**Gdzie pasuje:** Karty i listy, Przewijanie

**Parametry odczytane z oryginału:** Prędkość z ustawień strony 30 i 40 (czas przejazdu rośnie z długością rzędu), dodatkowe przesunięcie z przewijania do 5% i 10% szerokości okna. Karta #282C20 w proporcjach 1688 na 896, poświata #D2FF00.

**Gotowego komponentu nie ma.** Zbuduj tę animację od zera według opisu i parametrów powyżej.

---

## Animacja 16: Bryła 3D lecąca między miejscami na stronie

**Co znajduje się na animacji:** Wielki kask z nagłówka przy przewijaniu maleje, obraca się i leci łagodnym łukiem przed tekstem, aż trafia w małe miejsce między gałązkami znaku niżej na stronie. Przewijanie w górę cofa cały lot.

**Jak to jest zrobione:** Na stronie stoją trzy puste ramki, które wyznaczają położenie i rozmiar bryły. Skrypt łączy je dwiema krzywymi, a postęp przewijania przesuwa po nich obraz sceny 3D i zmienia jego wielkość. Osobno prowadzony jest obrót.

**Gdzie pasuje:** Hero, Przewijanie

**Parametry odczytane z oryginału:** Trzy miejsca o boku 880, 368 i 67 px. Obrót wokół osi pionowej od 82 do 720 stopni, pochylenie od 15 do minus 18 i z powrotem do 9 stopni. Kamera 20 stopni z odległości 2. Brzegi obrazu wygaszone na ostatnich 10%. Materiał metaliczny z gładkością 0,05 i odbiciem otoczenia.

**Gotowy komponent:** `bryla-po-krzywej.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="lot" style="position:relative;background:#141414;color:#fff">
  <div style="height:100vh"><span data-spot style="position:absolute;left:-8vw;top:35vh;width:61vw;height:61vw"></span></div>
  <h2 style="text-align:center;font-size:7vw;padding:40vh 0">Tekst, przed którym<br>przelatuje bryła<span data-spot style="position:absolute;left:37vw;top:175vh;width:26vw;height:26vw"></span></h2>
  <div style="height:60vh;text-align:center"><span data-spot style="display:inline-block;width:5vw;height:5vw"></span></div>
</section>
<script src="bryla-po-krzywej.js"></script>
<script>flySolid(document.getElementById("lot"));</script>
```

**Kod pliku `bryla-po-krzywej.js`:**

```js
/**
 * Bryła po krzywej
 * Bryła 3D, która przy przewijaniu leci łukiem przed treścią strony, obraca się, maleje i osiada w małym miejscu niżej.
 *
 * Użycie:
 *   <section id="lot" style="position:relative;background:#141414;color:#fff">
 *     <div style="height:100vh"><span data-spot style="position:absolute;left:-8vw;top:35vh;width:61vw;height:61vw"></span></div>
 *     <h2 style="text-align:center;font-size:7vw;padding:40vh 0">Tekst, przed którym<br>przelatuje bryła<span data-spot style="position:absolute;left:37vw;top:175vh;width:26vw;height:26vw"></span></h2>
 *     <div style="height:60vh;text-align:center"><span data-spot style="display:inline-block;width:5vw;height:5vw"></span></div>
 *   </section>
 *   <script src="bryla-po-krzywej.js"></script>
 *   <script>flySolid(document.getElementById("lot"));</script>
 *
 * Mechanizm: trzy puste elementy z atrybutem data-spot wyznaczają, gdzie i jak duża ma być bryła na początku, w środku i na końcu.
 * Skrypt łączy ich środki dwiema krzywymi. Postęp przewijania przesuwa po nich płótno ze sceną 3D i zmienia jego wielkość,
 * a osobno prowadzi obrót (od 82 do 720 stopni) i pochylenie. Przewijanie w górę cofa cały lot.
 *
 * Ramki data-spot:
 * - Dokładnie trzy, w dowolnym miejscu sekcji, w kolejności lotu. Liczy się ich położenie i szerokość, bryła wypełnia ok. 90% ramki.
 * - Mogą być position:absolute albo zwykłym elementem w układzie (np. pusty kwadrat między ikonami). Zmiana okna przelicza trasę.
 *
 * Własna bryła (opcja mesh): { parts: [ { positions: [x,y,z,...], normals: [...], indices: [...], material: "copper" }, ... ] }.
 * - normals i indices można pominąć. material to "copper", "brass", "steel", "glass", "rubber" albo { color, dark, rough, grain, metal }.
 * - Oś y w górę, przód bryły w stronę +z. Rozmiar i środek dopasowują się same (środek obrotu można podać w opcji center).
 * - ao (opcja): 0 do 255 na wierzchołek, zacienienie zagłębień. Z pliku glTF/GLB wyjmiesz te tablice dowolnym konwerterem.
 * - Bez mesh rysowany jest prosty hełm z brył obrotowych.
 *
 * Wymagania i zachowanie:
 * - Sekcja powinna być dłuższa niż okno (zwykle 2 do 4 wysokości okna). Lot zaczyna się, gdy jej góra jest u góry okna, a kończy, gdy jej
 *   dół dochodzi do 25% wysokości okna. Sama nie zmienia przewijania strony, działa też w przewijanym kontenerze.
 * - Płótno leży nad treścią i nie łapie kliknięć. Na telefonie działa tak samo, z mniejszą rozdzielczością.
 * - Bez WebGL2 bryła jest namalowana raz na zwykłym płótnie i leci bez obrotu. Przy „ogranicz ruch” nie leci i się nie obraca:
 *   stoi w tej z trzech ramek, która jest akurat na ekranie, i przeskakuje do następnej, gdy ta się pojawi.
 *
 * Zwraca: { setProgress(0 do 1 albo null, null oddaje sterowanie przewijaniu), refresh(), destroy() }.
 * Zależności: brak. Jeden plik.
 */
function flySolid(el, options) {
  const o = Object.assign(
    {
      mesh: null, // własna bryła, opis wyżej
      center: null, // [x, y, z] środka obrotu w układzie siatki (domyślnie środek bryły)
      track: null, // element albo selektor, którego przewinięcie steruje lotem (domyślnie sama sekcja)
      end: 0.25, // lot kończy się, gdy dół sekcji jest na tej wysokości okna (0 = góra okna, 1 = dół)
      smooth: 0.12, // miękkość dogonienia przewijania na 1/60 s (1 = bez wygładzania)
      yaw: [81.8, 720], // obrót wokół pionu: początek i koniec, w stopniach
      pitch: [15, -18, 9], // pochylenie na początku, w środku i na końcu, w stopniach
      fill: 0.9, // jaką część ramki wypełnia bryła
      light: 1.15, // jasność odbić
      zIndex: 5, // warstwa płótna nad treścią
    },
    options || {}
  );
  if (!el) { console.warn("flySolid: nie ma sekcji, w której ma lecieć bryła."); return null; }
  const spots = [...el.querySelectorAll("[data-spot]")];
  if (spots.length !== 3) { console.warn(`flySolid: potrzebne są dokładnie trzy elementy z atrybutem data-spot (jest ${spots.length}).`); return null; }

  let style = document.getElementById("fls-style");
  if (!style) {
    style = document.createElement("style"); style.id = "fls-style";
    style.textContent = `:where(.fls-root){position:relative}
:where(.fls-root [data-spot]){pointer-events:none}
:where(.fls-canvas){position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0;will-change:transform}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  el.classList.add("fls-root");

  // ---------- bryła: dane siatki ----------
  const DEG = Math.PI / 180;
  const SKIN = { // gotowe materiały; w części siatki można podać własny obiekt z tymi samymi polami
    copper: { color: "#e8957c", dark: "#a05a42", rough: 0.1, grain: 1, metal: 1 },
    brass: { color: "#e6bf7c", dark: "#7d6236", rough: 0.12, grain: 0.95, metal: 1 },
    steel: { color: "#dfe3e6", dark: "#8a9094", rough: 0.12, grain: 0.2, metal: 1 },
    glass: { color: "#0e1719", dark: "#0b1214", rough: 0.01, grain: 0, metal: 0 },
    rubber: { color: "#2a2b2c", dark: "#1a1a1b", rough: 0.6, grain: 0, metal: 0, gloss: 0.12 },
  };
  function spareMesh() { // prosty hełm z brył obrotowych: działa od razu, zanim podasz własną siatkę
    const lathe = (profile, turn, move, material, n = 72) => { // profil [promień, wysokość] obrócony wokół osi
      const positions = [], indices = [], m = profile.length;
      for (let i = 0; i <= n; i++) for (const [r, h] of profile) { const a = (i / n) * Math.PI * 2, p = turn([Math.cos(a) * r, h, Math.sin(a) * r]); positions.push(p[0] + move[0], p[1] + move[1], p[2] + move[2]); }
      for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; indices.push(a, a + 1, b, b, a + 1, b + 1); }
      return { positions, indices, material };
    };
    const up = (p) => p, front = (p) => [p[0], -p[2], p[1]], side = (s) => (p) => [p[1] * s, p[0] * s, p[2]];
    const arc = (r, from, to, k, cy = 0, cr = 0) => Array.from({ length: k + 1 }, (_, i) => { const a = (from + ((to - from) * i) / k) * DEG; return [cr + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    const ring = (r, t, h) => arc(t, 180, -180, 18, h, r);
    return { parts: [
      lathe(arc(1, 90, -52, 40), up, [0, 0, 0], "copper"), lathe([[0.66, -0.82], [0.72, -0.98], [0.98, -1.2], [1.14, -1.42], [1.18, -1.5]], up, [0, 0, 0], "copper"),
      lathe(ring(0.7, 0.08, -0.82), up, [0, 0, 0], "brass"), lathe(ring(0.74, 0.07, -0.97), up, [0, 0, 0], "brass"), lathe(ring(1.18, 0.05, -1.5), up, [0, 0, 0], "brass"), lathe([[0, -1.47], [1.17, -1.5]], up, [0, 0, 0], "rubber"),
      lathe(ring(0.47, 0.08, 1.0), front, [0, 0, 0], "brass"), lathe([[0.5, 0.8], [0.5, 1.0]], front, [0, 0, 0], "copper"), lathe(arc(1.0, 90, 63, 14, 0.06), front, [0, 0, 0], "glass"),
      ...[1, -1].flatMap((s) => [lathe(ring(0.28, 0.06, 1.04), side(s), [0, 0, 0], "brass"), lathe(arc(1.06, 90, 74, 8), side(s), [0, 0, 0], "glass")]),
    ] };
  }
  const hexLinear = (h) => { let s = h.replace("#", ""); if (s.length === 3) s = s.replace(/./g, "$&$&"); const n = parseInt(s, 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.pow(v / 255, 2.2)); };
  function readMesh(mesh, center) { // jednolity zapis: środek w zerze, promień 1
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    const parts = mesh.parts.map((p) => {
      const pos = p.positions instanceof Float32Array ? p.positions : Float32Array.from(p.positions), n = pos.length / 3;
      const idx = p.indices ? Uint32Array.from(p.indices) : Uint32Array.from({ length: n }, (_, i) => i);
      let nor = p.normals ? Float32Array.from(p.normals) : null;
      if (!nor) { // normalne liczone z trójkątów, zawsze na zewnątrz bryły
        nor = new Float32Array(pos.length);
        for (let k = 0; k < idx.length; k += 3) {
          const [a, b, c] = [idx[k] * 3, idx[k + 1] * 3, idx[k + 2] * 3], u = [0, 1, 2].map((q) => pos[b + q] - pos[a + q]), v = [0, 1, 2].map((q) => pos[c + q] - pos[a + q]);
          const f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          for (const q of [a, b, c]) for (let j = 0; j < 3; j++) nor[q + j] += f[j];
        }
      }
      for (let i = 0; i < pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], pos[i]); hi[i % 3] = Math.max(hi[i % 3], pos[i]); }
      const skin = typeof p.material === "object" ? Object.assign({}, SKIN.copper, p.material) : SKIN[p.material] || SKIN.copper;
      return { pos, nor, idx, ao: p.ao || null, skin, tiles: p.tiles != null ? p.tiles : p.material === "copper" || p.material === "steel" };
    });
    const mid = center || lo.map((v, i) => (v + hi[i]) / 2);
    let r = 0;
    for (const p of parts) for (let i = 0; i < p.pos.length; i += 3) r = Math.max(r, Math.hypot(p.pos[i] - mid[0], p.pos[i + 1] - mid[1], p.pos[i + 2] - mid[2]));
    return { parts, mid, radius: r };
  }

  // ---------- bryła: shadery ----------
  // Metal odbija wymyślone studio: jasne prostokątne lampy na prawie czarnym tle, policzone wzorem zamiast zdjęcia otoczenia
  const SOLID_V = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in float aAo;
  uniform mat4 uModel, uProj; uniform vec3 uEye;
  out vec3 vN, vNo, vP, vV; out float vAo;
  void main(){ vec4 w = uModel * vec4(aPos, 1.); vP = aPos; vNo = aNor; vN = mat3(uModel) * aNor; vV = uEye - w.xyz; vAo = aAo; gl_Position = uProj * w; }`;
  const STUDIO = `
  float hash3(vec3 p){ p = fract(p * vec3(.1031, .103, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float cloud(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  // gładki szum gradientowy i jego suma w kilku skalach: miękki, drobny nalot bez kanciastych plam
  vec3 dir3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx) * 2. - 1.; }
  float silk(vec3 p){ vec3 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.); vec2 e = vec2(0., 1.);
    return mix(mix(mix(dot(dir3(i), f), dot(dir3(i + e.yxx), f - e.yxx), u.x), mix(dot(dir3(i + e.xyx), f - e.xyx), dot(dir3(i + e.yyx), f - e.yyx), u.x), u.y),
               mix(mix(dot(dir3(i + e.xxy), f - e.xxy), dot(dir3(i + e.yxy), f - e.yxy), u.x), mix(dot(dir3(i + e.xyy), f - e.xyy), dot(dir3(i + 1.), f - 1.), u.x), u.y), u.z); }
  float haze(vec3 p, float keep, float blur){ // blur gasi skale drobniejsze niż piksel, żeby mała bryła nie migotała
    float s = 0., a = 1., t = 0.; for (int k = 0; k < 5; k++) { s += silk(p) * a * (1. - smoothstep(.25, .7, blur)); t += a; a *= keep; p = p * 2.03 + 11.7; blur *= 2.03; } return .5 + s / t * .95; }
  float lamp(vec3 r, vec3 c, vec2 half_, float soft){ // prostokątna lampa widziana w kierunku c; szorstki metal rozmywa jej brzeg
    c = normalize(c); float d = dot(r, c); if (d <= .02) return 0.;
    vec3 u = normalize(cross(vec3(0., 1., .001), c)), v = cross(c, u);
    vec2 q = abs(vec2(dot(r, u), dot(r, v)) / d) - half_;
    vec2 s = 1. - smoothstep(vec2(-soft), vec2(soft), q); // szeroka, rozmyta plama jest odpowiednio słabsza
    return s.x * s.y * min(1., (half_.x + .03) / (soft * .75 + .03)) * min(1., (half_.y + .06) / (soft * .6 + .06));
  }
  vec3 studio(vec3 r, float rough){
    float s = .012 + rough * 1.35;
    vec3 c = mix(vec3(.05, .046, .044), vec3(.1, .1, .104), smoothstep(-.2, .9, r.y)) + vec3(.2, .1, .05) * smoothstep(.0, -.9, r.y);
    c += vec3(1., .93, .86) * 7. * lamp(r, vec3(-.84, .2, .5), vec2(.16, .6), s);
    c += vec3(.94, .97, 1.) * 6.2 * lamp(r, vec3(.88, .1, .46), vec2(.14, .66), s);
    c += vec3(1., .97, .94) * 2. * lamp(r, vec3(-.12, .82, .56), vec2(.34, .1), s);
    c += vec3(1.) * 6. * lamp(r, vec3(.05, .56, -.83), vec2(.62, .13), s * .8);
    c += vec3(1., .72, .5) * 1.7 * lamp(r, vec3(.05, -.74, .67), vec2(.62, .12), s);
    c += vec3(1.) * 3.2 * lamp(r, vec3(.3, .02, .95), vec2(.035, .2), s);
    return c;
  }
  vec3 film(vec3 x){ x = max(x, 0.); x = mix(x, vec3(dot(x, vec3(.3, .45, .25))), smoothstep(.7, 4.5, max(x.r, x.g)) * .42); return pow(clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }`;
  const solidF = (declare, inject) => `#version 300 es
  precision highp float;
  in vec3 vN, vNo, vP, vV; in float vAo; out vec4 outColor;
  uniform vec3 uColor, uDark; uniform float uRough, uGrain, uMetal, uLight, uGloss;
  ${STUDIO}
  ${declare}
  void main(){
    vec3 n = normalize(vN), v = normalize(vV); if (dot(n, v) < 0.) n = -n;
    vec3 p = vP; float spots = 0., rough = uRough;
    if (uGrain > 0.) { // nalot i ręcznie klepana blacha
      float blur = length(fwidth(p)), big = haze(p * 2.6 + 4., .62, blur * 2.6), fine = haze(p * 9. + 9., .7, blur * 9.), v = big * .55 + fine * .45;
      spots = (1. - smoothstep(.34, .6, v)) * .95 * uGrain;
      n = normalize(n + vec3(silk(p * 4.6), silk(p * 4.6 + 19.), silk(p * 4.6 + 37.)) * .035 * uGrain);
      rough += (big * big * .7 + (fine - .5) * .16) * uGrain;
    }
    vec3 base = mix(uColor, uDark, spots);
    vec3 r = reflect(-v, n); float grazing = pow(1. - max(dot(n, v), 0.), 5.);
    vec3 shine = studio(r, rough);
    vec3 c = mix(base * .5 + shine * mix(.045, .75, grazing) * uGloss, shine * mix(base, vec3(1.), grazing * .85), uMetal);
    float open = smoothstep(.12, .82, vAo); // w zagłębieniach ciemniej, a metal odbija tam sam siebie, więc cieplej
    c *= mix(mix(vec3(.14), vec3(.42, .2, .13), uMetal), vec3(1.), open) * uLight;
    vec3 look = film(c); float alpha = 1.;
    ${inject}
    outColor = vec4(look * alpha, alpha);
  }`;

  function makeProgram(gl, vert, frag) {
    const pr = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("flySolid: " + gl.getShaderInfoLog(s));
      gl.attachShader(pr, s);
    }
    gl.linkProgram(pr);
    const u = {}, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(pr, i).name; u[name] = gl.getUniformLocation(pr, name); }
    return { pr, u };
  }
  function uploadMesh(gl, data) {
    return data.parts.map((p) => {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const buf = (loc, size, type, norm, arr) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, norm, 0, 0); };
      buf(0, 3, gl.FLOAT, false, p.pos); buf(1, 3, gl.FLOAT, false, p.nor);
      if (p.ao) buf(2, 1, gl.UNSIGNED_BYTE, true, p.ao instanceof Uint8Array ? p.ao : Uint8Array.from(p.ao)); else { gl.disableVertexAttribArray(2); gl.vertexAttrib1f(2, 1); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, p.idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { vao, count: p.idx.length, skin: p.skin, color: hexLinear(p.skin.color), dark: hexLinear(p.skin.dark), tiles: p.tiles };
    });
  }
  function drawMesh(gl, prog, parts, light, covered) { // covered: kafelki zakryły już metal, więc nalotu nie trzeba liczyć
    for (const p of parts) {
      const u = prog.u;
      gl.uniform3fv(u.uColor, p.color); gl.uniform3fv(u.uDark, p.dark); gl.uniform1f(u.uRough, p.skin.rough); gl.uniform1f(u.uGrain, covered && p.tiles ? 0 : p.skin.grain); gl.uniform1f(u.uMetal, p.skin.metal); gl.uniform1f(u.uLight, light); gl.uniform1f(u.uGloss, p.skin.gloss == null ? 1 : p.skin.gloss);
      if (u.uTiled) gl.uniform1f(u.uTiled, p.tiles ? 1 : 0);
      gl.bindVertexArray(p.vao); gl.vertexAttrib1f(2, 1);
      gl.drawElements(gl.TRIANGLES, p.count, gl.UNSIGNED_INT, 0);
    }
    gl.bindVertexArray(null);
  }
  // obrót: najpierw pochylenie (x), potem obrót wokół pionu (y); order "view" odwraca kolejność (pochylenie względem widza)
  function modelMatrix(data, yaw, pitch, size, order) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), k = size / data.radius, m = data.mid;
    const r = order === "view" ? [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy] : [cy, 0, -sy, sy * sx, cx, cy * sx, sy * cx, -sx, cy * cx];
    const t = [0, 1, 2].map((i) => -k * (r[i] * m[0] + r[3 + i] * m[1] + r[6 + i] * m[2]));
    return new Float32Array([r[0] * k, r[1] * k, r[2] * k, 0, r[3] * k, r[4] * k, r[5] * k, 0, r[6] * k, r[7] * k, r[8] * k, 0, t[0], t[1], t[2], 1]);
  }
  // kamera na osi z w odległości dist, halfW i halfH to połowa kadru w płaszczyźnie środka bryły
  function cameraMatrix(dist, halfW, halfH) { const n = dist * 0.3, f = dist * 2.5; return new Float32Array([dist / halfW, 0, 0, 0, 0, dist / halfH, 0, 0, 0, 0, -(f + n) / (f - n), -1, 0, 0, (-(f + n) / (f - n)) * -dist + (-2 * f * n) / (f - n), dist]); }
  // bez WebGL: ta sama bryła namalowana raz, trójkąt po trójkącie, na zwykłym płótnie
  function paintFlat(canvas, data, model, half) {
    const c = canvas.getContext("2d"), w = canvas.width, h = canvas.height, list = [];
    if (!c) return;
    c.clearRect(0, 0, w, h);
    const at = (a, i, t) => [0, 1, 2].map((k) => model[k] * a[i] + model[4 + k] * a[i + 1] + model[8 + k] * a[i + 2] + (t ? model[12 + k] : 0));
    for (const p of data.parts) for (let k = 0; k < p.idx.length; k += 3) {
      const q = [0, 1, 2].map((j) => at(p.pos, p.idx[k + j] * 3, true)), n = at(p.nor, p.idx[k] * 3), l = Math.hypot(...n) || 1;
      list.push({ q, n: n.map((v) => v / l), z: q[0][2] + q[1][2] + q[2][2], skin: p.skin });
    }
    list.sort((a, b) => a.z - b.z);
    const rgb = (s) => { const v = parseInt(s.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
    for (const { q, n, skin } of list) {
      if (n[2] < -0.1) continue;
      const soft = Math.max(0, n[0] * -0.5 + n[1] * 0.6 + n[2] * 0.62), hard = Math.pow(Math.max(0, n[0] * -0.42 + n[1] * 0.4 + n[2] * 0.82), 24), col = rgb(skin.color).map((v) => Math.min(255, v * (0.14 + soft * 0.75) + hard * 190));
      c.fillStyle = c.strokeStyle = `rgb(${col.map(Math.round)})`; c.beginPath();
      q.forEach((v, i) => c[i ? "lineTo" : "moveTo"](w / 2 + (v[0] / half) * (w / 2), h / 2 - (v[1] / half) * (w / 2))); c.closePath(); c.fill(); c.stroke();
    }
  }
  let data;
  try { data = readMesh(o.mesh || spareMesh(), o.center); } catch (e) { console.warn("flySolid: nie rozumiem opcji mesh (potrzebne parts z tablicą positions). Rysuję prosty hełm."); data = readMesh(spareMesh()); }

  const canvas = document.createElement("canvas"); canvas.className = "fls-canvas"; canvas.setAttribute("aria-hidden", "true"); canvas.style.zIndex = o.zIndex;
  // płótno nie może rozpychać strony ani poddać się regułom w rodzaju canvas{max-width:100%}
  Object.assign(canvas.style, { maxWidth: "none", maxHeight: "none", border: "0", margin: "0", padding: "0" });
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" });
  el.appendChild(canvas);

  const reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let reduce = reduceQuery.matches, dead = false, R = null, flat = !gl;
  const DIST = 6.3, HALF = 1 / o.fill;
  // brzeg kadru łagodnie gaśnie, żeby wystający element nie był ucięty nożem
  const EDGE = `vec2 q = gl_FragCoord.xy / uSize; vec2 fade = smoothstep(vec2(0.), vec2(.03), q) * smoothstep(vec2(0.), vec2(.03), 1. - q); alpha *= fade.x * fade.y;`;
  function build() {
    R = { prog: makeProgram(gl, SOLID_V, solidF("uniform vec2 uSize;", EDGE)), parts: uploadMesh(gl, data) };
    gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
  }
  if (gl) try { build(); } catch (e) { console.warn(e.message); flat = true; }

  // ---------- trasa ----------
  let P = [], pageW = 0, pixels = 0;
  function measure() {
    const b = el.getBoundingClientRect(), bw = el.clientLeft, bh = el.clientTop;
    P = spots.map((s) => { const r = s.getBoundingClientRect(); return { x: r.left - b.left - bw + r.width / 2, y: r.top - b.top - bh + r.height / 2, s: r.width || r.height }; });
    pageW = b.width; pixels = 0;
  }
  const bez = (a, b, c, d, t) => { const m = 1 - t; return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d; };
  function curves() { // dwie krzywe: start w dół, potem łagodne wejście w cel z boku
    const [a, b, c] = P, d1 = b.y - a.y, d2 = c.y - b.y, dx = c.x - b.x;
    return [[a.x, a.y, a.x, a.y + 0.4 * d1, b.x, b.y - 0.3 * d1, b.x, b.y], [b.x, b.y, b.x, b.y + 0.3 * d2, b.x + 0.6 * dx, c.y - 0.2 * d2, c.x, c.y]];
  }
  let table = null;
  function lengths() { // równe tempo po długości trasy, jak przy ruchu po ścieżce
    const C = curves(), pts = [];
    C.forEach((k, i) => { for (let j = i ? 1 : 0; j <= 60; j++) { const t = j / 60; pts.push([bez(k[0], k[2], k[4], k[6], t), bez(k[1], k[3], k[5], k[7], t)]); } });
    const at = [0]; for (let i = 1; i < pts.length; i++) at[i] = at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    table = { pts, at, total: at[at.length - 1] || 1 };
  }
  function where(p) {
    const d = p * table.total, { pts, at } = table; let i = 1; while (i < at.length - 1 && at[i] < d) i++;
    const t = (d - at[i - 1]) / (at[i] - at[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
  }

  const track = (typeof o.track === "string" ? document.querySelector(o.track) : o.track) || el;
  const inOut = (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
  const target = () => { if (forced != null) return forced; const r = track.getBoundingClientRect(), way = r.height - innerHeight * o.end; return Math.max(0, Math.min(1, -r.top / Math.max(way, 1))); };
  let forced = null, now01 = null, raf = 0, last = 0, visible = true, dirty = true;

  function nearest() { // przy ograniczonym ruchu: ramka, której największa część jest na ekranie, a gdy żadnej nie ma, najbliższa środka okna
    const score = spots.map((e) => { const r = e.getBoundingClientRect(), seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); return seen > 0 ? seen / Math.min(r.height || 1, innerHeight) : -Math.abs((r.top + r.bottom - innerHeight) / 2); });
    return score.indexOf(Math.max(...score)) / 2;
  }
  function render(p) {
    if (!table) return;
    const [x, y] = reduce ? [P[p * 2].x, P[p * 2].y] : where(p), half = p < 0.5 ? p * 2 : (p - 0.5) * 2, size = p < 0.5 ? P[0].s + (P[1].s - P[0].s) * half : P[1].s + (P[2].s - P[1].s) * half;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), want = Math.min(size * dpr, 1800);
    // rozdzielczość płótna skacze stopniami, więc nie jest budowane od nowa w każdej klatce
    const step = Math.max(96, Math.pow(1.35, Math.ceil(Math.log(want) / Math.log(1.35)))) | 0;
    const fresh = step !== pixels; if (fresh) { pixels = step; canvas.width = canvas.height = step; canvas.style.width = canvas.style.height = step + "px"; }
    canvas.style.transform = `translate(${x - size / 2}px,${y - size / 2}px) scale(${size / step})`;
    const yaw = (reduce ? o.yaw[p ? 1 : 0] : o.yaw[0] + (o.yaw[1] - o.yaw[0]) * inOut(p)) * DEG;
    const pitch = (reduce ? o.pitch[p ? 2 : 0] : p < 0.5 ? o.pitch[0] + (o.pitch[1] - o.pitch[0]) * half * half : o.pitch[1] + (o.pitch[2] - o.pitch[1]) * (1 - (1 - half) * (1 - half))) * DEG;
    if (flat) { if (fresh || !painted) { painted = true; if (!gl) paintFlat(canvas, data, modelMatrix(data, 0.6, 0.1, 1), HALF); } return; }
    if (!R) return;
    gl.viewport(0, 0, step, step); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const u = R.prog.u; gl.useProgram(R.prog.pr);
    gl.uniformMatrix4fv(u.uModel, false, modelMatrix(data, yaw, pitch, 1)); gl.uniformMatrix4fv(u.uProj, false, cameraMatrix(DIST, HALF, HALF)); gl.uniform3f(u.uEye, 0, 0, DIST); gl.uniform2f(u.uSize, step, step);
    drawMesh(gl, R.prog, R.parts, o.light);
  }
  let painted = false;

  function frame(now) {
    raf = 0; if (dead || !table) return;
    const dt = Math.min(last ? now - last : 16.7, 100); last = now;
    const to = reduce ? nearest() : target(); if (now01 == null) now01 = to;
    const gap = to - now01, k = reduce || o.smooth >= 1 ? 1 : 1 - Math.pow(1 - o.smooth, dt / 16.67);
    now01 = Math.abs(gap) < 0.0002 ? to : now01 + gap * k;
    render(now01); dirty = false;
    if (now01 !== to && visible && !document.hidden) raf = requestAnimationFrame(frame); else last = 0; // stoi, gdy strona stoi
  }
  function wake() { if (!raf && !dead && visible && !document.hidden) raf = requestAnimationFrame(frame); }
  function refresh() { if (dead) return; measure(); if (pageW < 2) return; lengths(); dirty = true; wake(); }

  const onLost = (e) => { e.preventDefault(); R = null; }, onRestored = () => { if (dead) return; build(); pixels = 0; wake(); };
  const onReduce = () => { reduce = reduceQuery.matches; wake(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
  window.addEventListener("scroll", wake, { passive: true, capture: true }); // capture: łapie też przewijane kontenery
  document.addEventListener("visibilitychange", wake); window.addEventListener("load", refresh);
  if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce);
  const ro = new ResizeObserver(refresh); ro.observe(el); spots.forEach((s) => ro.observe(s));
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; wake(); }, { rootMargin: "10%" }); io.observe(el);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh); // napisy po wczytaniu kroju mają inną wysokość
  refresh();

  return {
    setProgress(p) { forced = p == null ? null : Math.max(0, Math.min(1, p)); wake(); },
    refresh, // wywołaj po zmianie treści, która przesuwa ramki
    get progress() { return now01; },
    destroy() {
      if (dead) return; dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("scroll", wake, { capture: true }); window.removeEventListener("load", refresh); document.removeEventListener("visibilitychange", wake);
      if (reduceQuery.removeEventListener) reduceQuery.removeEventListener("change", onReduce);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      canvas.remove(); el.classList.remove("fls-root");
      const st = document.getElementById("fls-style"); if (st && (st.dataset.uses = String(Number(st.dataset.uses) - 1)) === "0") st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { flySolid };
```

---

## Animacja 17: Kadr ze zmieniającymi się zdjęciami lecący po łuku

**Co znajduje się na animacji:** Duże zdjęcie z nagłówka przy przewijaniu maleje i leci po łuku przed tekstem do małego miejsca pod nim. Po drodze co chwilę przeskakuje na kolejne zdjęcie z zestawu.

**Jak to jest zrobione:** Działa tak samo jak lot bryły: trzy puste ramki i dwie krzywe między nimi. Zdjęcia leżą jedno na drugim, a widoczne jest to, którego numer wynika z postępu przewijania, bez przenikania.

**Gdzie pasuje:** Hero, Przewijanie

**Parametry odczytane z oryginału:** Trzy miejsca o wysokości 800, 333 i 104 px. Zmiana zdjęcia co równą część drogi. Rozmiar zmienia się liniowo w dwóch odcinkach, od góry sekcji do chwili, gdy jej dół dojdzie do środka okna.

**Gotowy komponent:** `kadr-po-krzywej.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section class="lot" style="position:relative;padding:4vw;height:220vh">
  <div data-stop style="position:absolute;right:4vw;top:16vw;width:44vw;height:52vw"></div>
  <h2 style="margin-top:80vw">Długi tekst, przed którym przelatuje zdjęcie</h2>
  <div data-stop style="position:absolute;left:40vw;top:98vw;width:20vw;height:23vw"></div>
  <div data-stop style="position:absolute;left:46vw;bottom:24vh;width:7vw;height:8vw"></div>
  <div data-fly><img src="1.jpg" alt="Opis"><img src="2.jpg" alt=""><img src="3.jpg" alt=""><img src="4.jpg" alt=""></div>
</section>
<script src="kadr-po-krzywej.js"></script>
<script>curveFlight(document.querySelector(".lot"));</script>
```

**Kod pliku `kadr-po-krzywej.js`:**

```js
/**
 * Kadr po krzywej
 * Duże zdjęcie przy przewijaniu maleje i leci łagodnym łukiem przed tekstem do małego miejsca niżej, po drodze przeskakując na kolejne zdjęcia.
 *
 * Użycie:
 *   <section class="lot" style="position:relative;padding:4vw;height:220vh">
 *     <div data-stop style="position:absolute;right:4vw;top:16vw;width:44vw;height:52vw"></div>
 *     <h2 style="margin-top:80vw">Długi tekst, przed którym przelatuje zdjęcie</h2>
 *     <div data-stop style="position:absolute;left:40vw;top:98vw;width:20vw;height:23vw"></div>
 *     <div data-stop style="position:absolute;left:46vw;bottom:24vh;width:7vw;height:8vw"></div>
 *     <div data-fly><img src="1.jpg" alt="Opis"><img src="2.jpg" alt=""><img src="3.jpg" alt=""><img src="4.jpg" alt=""></div>
 *   </section>
 *   <script src="kadr-po-krzywej.js"></script>
 *   <script>curveFlight(document.querySelector(".lot"));</script>
 *
 * Trzy puste ramki `data-stop` wyznaczają drogę: początek, środek i cel. Położenie i rozmiar każdej ustawiasz zwykłym CSS,
 * najlepiej w jednostkach vw, żeby układ trzymał proporcje. Najładniej wygląda, gdy wszystkie mają podobne proporcje boków.
 * Komponent sam je odczytuje, także po zmianie rozmiaru okna, i łączy dwiema łagodnymi krzywymi.
 * `data-fly` to kadr z obrazkami (2 do 12). Leży nad treścią sekcji i nie łapie kursora. Zdjęcia zmieniają się bez
 * przenikania, każde na równym odcinku drogi. Pierwszy obrazek daj największy, następne mogą być mniejsze.
 * Lot zaczyna się, gdy góra sekcji dojdzie do góry okna, a kończy, gdy jej dół dojdzie do środka okna. Sekcja ma więc
 * mieć ponad 1,5 wysokości okna, a cel leżeć blisko jej dołu, żeby było go widać po lądowaniu.
 * Przewijanie w górę cofa cały lot. Rodzice sekcji mogą mieć dowolny overflow, nic nie jest przypinane.
 * „Ogranicz ruch” w systemie: pierwsze zdjęcie stoi w pierwszej ramce, a ostatnie w ramce docelowej.
 *
 * Zależności: brak. Jeden plik.
 */
function curveFlight(section, options) {
  const o = Object.assign(
    {
      start: 0, // góra sekcji na tej części wysokości okna = początek lotu
      end: 0.5, // dół sekcji na tej części wysokości okna = koniec lotu
      startNarrow: -0.2, // to samo poniżej 992 px: lot rusza, gdy zjedzie 20% wysokości sekcji (wartość ujemna = część sekcji)
      endNarrow: 0.8,
      drop: 0.8, // jak długo kadr leci prosto w dół, zanim skręci (0 do 1)
      zIndex: 5, // warstwa kadru w sekcji
      onChange: null, // funkcja (numer zdjęcia) przy każdej zmianie
    },
    options || {}
  );
  const stops = section ? Array.from(section.querySelectorAll("[data-stop]")).slice(0, 3) : [], fly = section && section.querySelector("[data-fly]");
  if (stops.length < 3 || !fly) { console.warn("curveFlight: sekcja potrzebuje trzech ramek data-stop i jednego kadru data-fly z obrazkami."); return null; }
  const pics = Array.from(fly.querySelectorAll("img,video,picture")).filter((p) => !p.parentElement.closest("picture"));
  if (!pics.length) { console.warn("curveFlight: w kadrze data-fly nie ma zdjęć."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!document.getElementById("kpk-style")) {
    const st = document.createElement("style");
    st.id = "kpk-style";
    st.textContent = `:where(.kpk-fly){position:absolute;left:0;top:0;overflow:hidden;pointer-events:none;will-change:transform}
:where(.kpk-pic){position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}`;
    document.head.insertBefore(st, document.head.firstChild);
  }
  const style = document.getElementById("kpk-style");
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);

  const savedPos = section.style.position, savedFly = fly.getAttribute("style");
  if (getComputedStyle(section).position === "static") section.style.position = "relative";
  fly.classList.add("kpk-fly"); fly.style.zIndex = String(o.zIndex);
  pics.forEach((p) => p.classList.add("kpk-pic"));
  stops.forEach((s) => { s.style.pointerEvents = "none"; });

  // ---------- droga ----------
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  let P = [], table = [], len = 0;
  function measure() {
    const a = section.getBoundingClientRect();
    P = stops.map((s) => { const r = s.getBoundingClientRect(); return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, w: r.width, h: r.height }; });
    const [p0, p1, p2] = P, d1 = p1.y - p0.y, d2 = p2.y - p1.y;
    path.setAttribute("d", `M${p0.x} ${p0.y}C${p0.x} ${p0.y + d1 * o.drop} ${p1.x} ${p1.y - Math.min(800, d1 * 0.3)} ${p1.x} ${p1.y}C${p1.x} ${p1.y + Math.min(80, d2 * 0.3)} ${p1.x + (p2.x - p1.x) * 0.6} ${p2.y - d2 * 0.2} ${p2.x} ${p2.y}`);
    len = path.getTotalLength();
    table = Array.from({ length: 161 }, (_, i) => { const q = path.getPointAtLength((len * i) / 160); return [q.x, q.y]; }); // punkty co równy kawałek drogi
    shown = -1; update();
  }

  // ---------- rysowanie ----------
  let shown = -1, manual = null, pic = -1;
  function show(i) { if (i === pic) return; pic = i; pics.forEach((p, k) => { p.style.opacity = k === i ? "1" : "0"; }); if (o.onChange) o.onChange(i); }
  function place(p) {
    if (Math.abs(p - shown) < 0.00005) return; shown = p;
    const t = p * 160, i = Math.min(159, Math.floor(t)), f = t - i, x = table[i][0] + (table[i + 1][0] - table[i][0]) * f, y = table[i][1] + (table[i + 1][1] - table[i][1]) * f;
    const k = p < 0.5 ? p * 2 : p * 2 - 1, a = P[p < 0.5 ? 0 : 1], b = P[p < 0.5 ? 1 : 2]; // rozmiar: równo, w dwóch połowach
    const w = a.w + (b.w - a.w) * k, h = a.h + (b.h - a.h) * k;
    fly.style.width = w.toFixed(2) + "px"; fly.style.height = h.toFixed(2) + "px";
    fly.style.transform = `translate3d(${(x - w / 2).toFixed(2)}px,${(y - h / 2).toFixed(2)}px,0)`;
    show(Math.min(pics.length - 1, Math.floor(p * pics.length)));
  }
  function update() {
    if (manual !== null) { place(manual); return; }
    if (reduce) { place(0); return; }
    const r = section.getBoundingClientRect(), H = window.innerHeight, narrow = window.innerWidth < 992;
    const s = narrow ? o.startNarrow : o.start, e = narrow ? o.endNarrow : o.end;
    const from = s < 0 ? r.height * s : H * s, to = H * e - r.height; // położenie góry sekcji na początku i na końcu lotu
    place(from - to < 1 ? 0 : Math.min(1, Math.max(0, (from - r.top) / (from - to))));
  }

  // przy ograniczonym ruchu: druga, nieruchoma kopia ostatniego zdjęcia w celu
  let still = null;
  if (reduce && pics.length > 1) { still = pics[pics.length - 1].cloneNode(true); still.classList.remove("kpk-pic"); still.setAttribute("aria-hidden", "true"); still.style.cssText = "width:100%;height:100%;object-fit:cover;display:block"; stops[2].appendChild(still); }

  let raf = 0, bound = false;
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
  const bind = (on) => { if (on !== bound) { bound = on; window[on ? "addEventListener" : "removeEventListener"]("scroll", onScroll, { passive: true, capture: true }); } };
  const io = new IntersectionObserver((en) => { bind(en[en.length - 1].isIntersecting && !reduce); update(); }, { rootMargin: "10% 0px" });
  io.observe(section);
  const ro = new ResizeObserver(measure); ro.observe(section); stops.forEach((s) => ro.observe(s));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (fly.classList.contains("kpk-fly")) measure(); });
  measure();

  return {
    update, refresh: measure,
    setProgress(p) { manual = p === null ? null : Math.min(1, Math.max(0, p)); update(); }, // null = znowu z przewijania
    destroy() {
      cancelAnimationFrame(raf); bind(false); io.disconnect(); ro.disconnect(); if (still) still.remove();
      fly.classList.remove("kpk-fly"); savedFly === null ? fly.removeAttribute("style") : fly.setAttribute("style", savedFly);
      pics.forEach((p) => { p.classList.remove("kpk-pic"); p.style.opacity = ""; }); stops.forEach((s) => { s.style.pointerEvents = ""; });
      section.style.position = savedPos;
      style.dataset.uses = String(Number(style.dataset.uses) - 1);
      if (Number(style.dataset.uses) <= 0) style.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { curveFlight };
```

---

## Animacja 18: Świetlny tor 3D z biegnącym blaskiem

**Co znajduje się na animacji:** Na ciemnym tle powoli obraca się świecący tor zbudowany z niskiej ściany o jasnej górnej krawędzi, po której biegną jaśniejsze odcinki. Przyciski zmieniają tor: stary znika kawałkami z obrotem, nowy składa się z kawałków, a dane obok podmieniają się pod kolorowymi paskami. Tor można obracać myszą.

**Jak to jest zrobione:** Linia toru jest zamieniona na pionową wstęgę, której shader rozjaśnia górny brzeg i puszcza po nim powtarzający się blask. Potem cały obraz dostaje poświatę. Przy zmianie wstęga jest wygaszana w ośmiu odcinkach naraz.

**Gdzie pasuje:** Ilustracje i ikony, Karty i listy

**Parametry odczytane z oryginału:** Wysokość ściany 0,1, dwie ściany w odstępie 0,035, kolor #D2FF00, tło #121212. Blask: 5 odcinków, prędkość 1. Zmiana 1 s znikania (expo.in) i 1 s pojawiania (expo.out) z obrotem o 45 stopni. Poświata: siła 1,5, promień 0,5, próg 0,25. Samoczynny obrót 0,2, tylko w poziomie.

**Gotowy komponent:** `tor-ze-swiatla.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="tor" style="position:relative;height:80vh;background:#141414"></div>
<button id="dalej">Następna trasa</button>
<script src="tor-ze-swiatla.js"></script>
<script>
  const tor = lightTrack(document.getElementById("tor"), { routes: [
    { name: "Zatoka", points: [[-10,2],[-2,3],[0,-1],[9,-3],[10,0],[4,1],[2,4],[-9,5]], markers: [{ at: 0.1, label: "01" }, { at: 0.6, label: "02" }] },
    { name: "Skały", path: "M0 0 L200 -20 L240 40 L90 60 L60 110 L-20 90 Z" }
  ], onChange: (trasa, numer) => console.log(trasa.name) });
  document.getElementById("dalej").onclick = () => tor.next();
</script>
```

**Kod pliku `tor-ze-swiatla.js`:**

```js
/**
 * Tor ze światła
 * Świecąca trasa 3D: niska ściana z jasną krawędzią, po której biegną smugi blasku. Zmiana trasy rozkłada ją i składa w kawałkach.
 *
 * Użycie:
 *   <div id="tor" style="position:relative;height:80vh;background:#141414"></div>
 *   <button id="dalej">Następna trasa</button>
 *   <script src="tor-ze-swiatla.js"></script>
 *   <script>
 *     const tor = lightTrack(document.getElementById("tor"), { routes: [
 *       { name: "Zatoka", points: [[-10,2],[-2,3],[0,-1],[9,-3],[10,0],[4,1],[2,4],[-9,5]], markers: [{ at: 0.1, label: "01" }, { at: 0.6, label: "02" }] },
 *       { name: "Skały", path: "M0 0 L200 -20 L240 40 L90 60 L60 110 L-20 90 Z" }
 *     ], onChange: (trasa, numer) => console.log(trasa.name) });
 *     document.getElementById("dalej").onclick = () => tor.next();
 *   </script>
 *
 * Mechanizm: linia trasy zamieniona jest na dwie pionowe wstęgi obok siebie. Shader rozjaśnia ich górny brzeg i puszcza po nim pięć
 * powtarzających się smug, a potem cały obraz dostaje prawdziwą poświatę: jasne miejsca są rozmywane w pięciu rozmiarach i dodawane.
 * Przy zmianie trasy wstęga znika w ośmiu odcinkach naraz (1 s) z obrotem o 45 stopni, a nowa składa się tak samo (1 s).
 *
 * Trasa (routes), każda to obiekt:
 * - points: lista [x, z] albo [x, z, promień zakrętu] widziana z góry, w dowolnej skali (rozmiar dopasowuje się sam), ALBO
 * - path: ścieżka SVG w napisie (np. skopiowana z programu graficznego),
 * - open: true, gdy trasa nie ma się zamykać w pętlę, direction: -1, gdy blask ma biec w drugą stronę,
 * - markers: znaczniki { at: 0 do 1 (miejsce na długości), label, note }. To zwykły HTML: wygląd zmienisz klasami ltr-marker, ltr-label, ltr-note.
 * - inne pola (name i co chcesz) wracają do Ciebie w onChange. onChange odpala się w połowie zmiany, gdy ekran jest pusty.
 *
 * Wymagania i zachowanie:
 * - Element musi mieć wysokość i ciemne tło (płótno jest przezroczyste, światło dodaje się do tła). Najlepiej szeroki, 16:10 albo szerszy.
 * - Trasę obraca się myszą lub palcem w poziomie. Przewijanie strony i kółko myszy działają normalnie.
 * - Zmiana wywołana w trakcie poprzedniej jest pomijana (metody zwracają wtedy false).
 * - Bez WebGL2 trasa jest rysowana jako zwykła, nieruchoma linia SVG, a zmiana tras działa bez efektu. Przy „ogranicz ruch” obraz stoi,
 *   a trasy podmieniają się od razu.
 *
 * Zwraca: { next(), prev(), show(numer), current, destroy() }.
 * Zależności: brak. Jeden plik.
 */
function lightTrack(el, options) {
  const o = Object.assign(
    {
      routes: [], // trasy, opis wyżej
      start: 0, // numer pierwszej trasy
      onChange: null, // (trasa, numer) => {}: w połowie zmiany i raz na starcie
      onLeave: null, // (trasa, numer) => {}: na początku zmiany, np. żeby schować dane

      color: "#ff6410", // kolor światła
      wallColor: null, // kolor ściany (domyślnie bardzo ciemny odcień koloru światła)
      size: 0.78, // szerokość trasy jako ułamek szerokości elementu
      height: 0.1, // wysokość ściany (szerokość widoku to 3.63)
      gap: 0.035, // odstęp między dwiema ścianami
      corner: 0.05, // promień zakrętu dla punktów bez własnego promienia

      streaks: 5, // ile smug blasku na trasie
      speed: 1, // tempo smug
      duration: 2000, // cała zmiana trasy w ms (połowa znikanie, połowa składanie)
      pieces: 8, // na ile odcinków rozpada się trasa
      turn: 45, // obrót podczas zmiany w stopniach

      bloom: 2.3, // siła poświaty (dla jasnych kolorów, np. żółci albo błękitu, wystarczy 1.5)
      bloomRadius: 0.5, // 0 = ciasna, 1 = szeroka
      bloomThreshold: 0.2, // od jakiej jasności świeci

      angle: 26.6, // początkowy kąt patrzenia w stopniach
      tilt: 18, // wysokość kamery w stopniach nad poziomem
      autoRotate: 0.2, // samoczynny obrót (1 = pełny obrót na minutę)
      drag: true, // obracanie myszą i palcem
      ease: 0.05, // miękkość obrotu na 1/60 s
    },
    options || {}
  );

  if (!el) { console.warn("lightTrack: nie ma elementu na trasę."); return null; }
  if (!o.routes.length || !o.routes.every((r) => r.path || (r.points && r.points.length > 1))) {
    console.warn("lightTrack: w opcji routes musi być co najmniej jedna trasa, każda z listą points (min. 2 punkty) albo ze ścieżką path.");
    return null;
  }

  let style = document.getElementById("ltr-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "ltr-style";
    style.textContent = `:where(.ltr-root){position:relative;overflow:hidden}
:where(.ltr-root.ltr-drag){cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}
:where(.ltr-root.ltr-drag:active){cursor:grabbing}
:where(.ltr-canvas,.ltr-marks,.ltr-flat){position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
:where(.ltr-marker){position:absolute;left:0;top:0;width:0;height:0;color:var(--ltr-color);font:500 10px/1.1 system-ui,sans-serif;will-change:transform}
:where(.ltr-pin){position:absolute;left:0;bottom:0;width:1px;height:clamp(24px,3.6vw,52px);background:currentColor;opacity:.5}
:where(.ltr-pin)::after{content:"";position:absolute;left:-2px;bottom:-2px;width:5px;height:5px;border-radius:50%;background:currentColor}
:where(.ltr-text){position:absolute;left:10px;bottom:clamp(14px,2.7vw,40px);white-space:nowrap;opacity:.75}
:where(.ltr-note){display:block;color:#fff;margin-top:2px}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  el.classList.add("ltr-root"); if (o.drag) el.classList.add("ltr-drag");
  el.style.setProperty("--ltr-color", o.color);

  const reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let reduce = reduceQuery.matches, dead = false;
  const rgb = (h) => { let s = h.replace("#", ""); if (s.length === 3) s = s.replace(/./g, "$&$&"); const n = parseInt(s, 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  // ---------- trasa z punktów albo ze ścieżki SVG: równe próbki po długości ----------
  const HALF = 1.8135; // pół szerokości widoku: kamera 1 stopień z odległości 207,8
  function sample(route) {
    let raw = [];
    if (route.path) {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", route.path);
      const len = p.getTotalLength(), n = 900;
      for (let i = 0; i <= n; i++) { const q = p.getPointAtLength((len * i) / n); raw.push([q.x, q.y]); }
    } else {
      const P = route.points, n = P.length, xs = P.map((p) => p[0]), span = Math.max(...xs) - Math.min(...xs) || 1, unit = span / (HALF * 2 * o.size);
      for (let i = 0; i < n; i++) {
        const b = P[i];
        if (route.open && (i === 0 || i === n - 1)) { raw.push([b[0], b[1]]); continue; }
        const a = P[(i + n - 1) % n], c = P[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
        const r = Math.min(b[2] != null ? b[2] : o.corner * unit * 2, la * 0.49, lc * 0.49);
        const s = [b[0] + ((a[0] - b[0]) / la) * r, b[1] + ((a[1] - b[1]) / la) * r], e = [b[0] + ((c[0] - b[0]) / lc) * r, b[1] + ((c[1] - b[1]) / lc) * r];
        for (let k = 0; k <= 16; k++) { const t = k / 16, m = 1 - t; raw.push([m * m * s[0] + 2 * m * t * b[0] + t * t * e[0], m * m * s[1] + 2 * m * t * b[1] + t * t * e[1]]); }
      }
      if (!route.open) raw.push(raw[0].slice());
    }
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const p of raw) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
    const k = (HALF * 2 * o.size) / Math.max(x1 - x0, (z1 - z0) * 1.15, 1e-6);
    raw = raw.map((p) => [(p[0] - (x0 + x1) / 2) * k, (p[1] - (z0 + z1) / 2) * k]);
    const at = [0]; for (let i = 1; i < raw.length; i++) at[i] = at[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
    const total = at[at.length - 1] || 1, N = 1200, pts = [];
    for (let i = 0, j = 1; i <= N; i++) {
      const d = (total * i) / N; while (j < raw.length - 1 && at[j] < d) j++;
      const t = (d - at[j - 1]) / (at[j] - at[j - 1] || 1); pts.push([raw[j - 1][0] + (raw[j][0] - raw[j - 1][0]) * t, raw[j - 1][1] + (raw[j][1] - raw[j - 1][1]) * t]);
    }
    return { pts, closed: !route.open, where: (u) => pts[Math.round(((u % 1) + 1) % 1 * N)] };
  }
  const shapes = o.routes.map(sample);

  // ---------- znaczniki w HTML ----------
  const layer = document.createElement("div"); layer.className = "ltr-marks"; layer.setAttribute("aria-hidden", "true");
  let marks = [];
  function buildMarks(i) {
    layer.textContent = "";
    marks = (o.routes[i].markers || []).map((m) => {
      const d = document.createElement("div"), pin = document.createElement("span"), text = document.createElement("span");
      d.className = "ltr-marker"; pin.className = "ltr-pin"; text.className = "ltr-text ltr-label"; text.textContent = m.label || "";
      if (m.note) { const n = document.createElement("span"); n.className = "ltr-note"; n.textContent = m.note; text.appendChild(n); }
      const inner = document.createElement("div"); inner.append(pin, text); d.append(inner); layer.append(d);
      return { d, inner, p: shapes[i].where(m.at) };
    });
  }

  let current = Math.max(0, Math.min(o.routes.length - 1, o.start | 0));
  const canvas = document.createElement("canvas"); canvas.className = "ltr-canvas"; canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });

  // ---------- shadery ----------
  const HEAD = "#version 300 es\nprecision highp float; precision highp sampler2D;";
  const QUAD = `${HEAD} layout(location=0) in vec2 aP; out vec2 vUv; void main(){ vUv = aP; gl_Position = vec4(aP * 2. - 1., 0., 1.); }`;
  const WALL_V = `${HEAD}
  layout(location=0) in vec3 aPos; layout(location=1) in vec2 aNormal; layout(location=2) in vec2 aUv;
  uniform vec4 uView; uniform vec2 uScale; uniform float uOffset; out vec2 vUv; out vec3 vN;
  void main(){ // rzut równoległy: kamera stoi bardzo daleko
    vec3 p = aPos + vec3(aNormal.x, 0., aNormal.y) * uOffset;
    float c = uView.x, s = uView.y, ct = uView.z, st = uView.w;
    vec2 q = vec2(p.x * c - p.z * s, p.x * s + p.z * c);
    vec2 n = vec2(aNormal.x * c - aNormal.y * s, aNormal.x * s + aNormal.y * c);
    vN = vec3(n.x, -n.y * st, n.y * ct); vUv = aUv;
    gl_Position = vec4(q.x * uScale.x, (p.y * ct - q.y * st) * uScale.y, 0., 1.);
  }`;
  const WALL_F = `${HEAD}
  in vec2 vUv; in vec3 vN; out vec4 outColor;
  uniform vec3 uColor, uWall; uniform float uTime, uProgress, uReverse, uDirection, uStreaks, uPieces;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
  void main(){
    float run = pow(fract(vUv.x * uStreaks - uTime * uDirection), 2.) * 10. - 5.;  // smuga: długi ogon, ostry przód
    float top = clamp((.075 - vUv.y) / .05, 0., 1.); top = top * top * (3. - 2. * top);
    float edge = top * (1. - run * .3);
    float base = step(.975, vUv.y) * .25;
    float away = abs(uReverse - fract(vUv.x * uPieces));
    float gone = clamp((uProgress * 1.2 - away) / .2, 0., 1.); gone = gone * gone * (3. - 2. * gone);
    // odbicie światła na ścianie zależy od jej kierunku: ustawione bokiem świecą, reszta zostaje prawie czarna
    vec3 n = normalize(vN); float side = abs(n.x);
    float shine = smoothstep(.86, 1., side) * .42 + exp(-pow((n.x * sign(n.z) + .62) / .16, 2.)) * .5;
    shine += smoothstep(.62, .95, soft(vec2(vUv.x * 46., vUv.y * 2.2 + uTime * .06))) * .28 * smoothstep(0., .5, vUv.y);
    // ciemniejsze barwy (pomarańcz, czerwień) gasłyby na długich odcinkach, więc krawędź trzyma pełny blask aż do krótkiej przerwy
    float hot = max(edge, 0.), full = smoothstep(.02, .6, hot);
    vec3 color = uWall * (1. - vUv.y * .35) + uColor * (shine * (1. - vUv.y * .45) + full + base) + vec3(1., .8, .7) * (full * .2 + max(hot - 1., 0.) * .1);
    float a = clamp(.42 + full + base, 0., 1.) - gone;
    a = max(a, 0.);
    outColor = vec4(min(color, vec3(1.)) * a, a);
  }`;
  const BRIGHT = `${HEAD} in vec2 vUv; out vec4 outColor; uniform sampler2D uT; uniform float uLimit;
  void main(){ vec3 c = texture(uT, vUv).rgb; float v = dot(c, vec3(.2126, .7152, .0722)); outColor = vec4(c * smoothstep(uLimit, uLimit + .01, v), 1.); }`;
  const BLUR = `${HEAD} in vec2 vUv; out vec4 outColor; uniform sampler2D uT; uniform vec2 uStep; uniform int uRadius;
  void main(){
    float s = float(uRadius), sum = 1.; vec3 c = texture(uT, vUv).rgb;
    for (int i = 1; i < uRadius; i++) { float x = float(i), w = exp(-.5 * x * x / (s * s)); c += (texture(uT, vUv + uStep * x).rgb + texture(uT, vUv - uStep * x).rgb) * w; sum += 2. * w; }
    outColor = vec4(c / sum, 1.);
  }`;
  const MIX = `${HEAD} in vec2 vUv; out vec4 outColor; uniform sampler2D uT, uB0, uB1, uB2, uB3, uB4; uniform float uPower, uRadius;
  float k(float f){ return mix(f, 1.2 - f, uRadius); }
  float dither(vec2 p){ return fract(52.98 * fract(dot(p, vec2(.0671, .00584)))) - .5; }
  void main(){
    vec3 b = texture(uB0, vUv).rgb * k(1.) + texture(uB1, vUv).rgb * k(.8) + texture(uB2, vUv).rgb * k(.6) + texture(uB3, vUv).rgb * k(.4) + texture(uB4, vUv).rgb * k(.2);
    vec4 c = texture(uT, vUv);
    vec3 light = b * uPower; light *= smoothstep(0., .012, max(light.r, light.g) - .002); light += dither(gl_FragCoord.xy) / 255. * step(.003, light.r);
    vec3 sum = c.rgb + light; float m = max(max(sum.r, sum.g), sum.b);
    if (m > 1.) { vec3 pure = sum / m; sum = pure + (1. - pure) * min((m - 1.) * .26, .6); } // prześwietlenie jaśnieje, ale nie zmienia barwy
    outColor = vec4(sum, c.a);
  }`;

  let R = null, W = 0, H = 0, dpr = 1;
  function build() {
    const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("lightTrack: " + gl.getShaderInfoLog(s)); return s; };
    const program = (v, f) => {
      const pr = gl.createProgram(); gl.attachShader(pr, compile(gl.VERTEX_SHADER, v)); gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, f)); gl.linkProgram(pr);
      const u = {}, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(pr, i).name; u[name] = gl.getUniformLocation(pr, name); }
      return { pr, u };
    };
    R = { wall: program(WALL_V, WALL_F), bright: program(QUAD, BRIGHT), blur: program(QUAD, BLUR), mix: program(QUAD, MIX) };
    R.quad = gl.createVertexArray(); gl.bindVertexArray(R.quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // wstęga: dwa punkty (góra, dół) na każdą próbkę trasy
    R.ribbons = shapes.map(({ pts, closed }) => {
      const n = pts.length, d = new Float32Array(n * 14);
      for (let i = 0, k = 0; i < n; i++) {
        const a = pts[i > 0 ? i - 1 : closed ? n - 2 : 0], b = pts[i < n - 1 ? i + 1 : closed ? 1 : n - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l;
        for (const v of [0, 1]) { d.set([pts[i][0], v ? -o.height / 2 : o.height / 2, pts[i][1], nx, nz, i / (n - 1), v], k); k += 7; }
      }
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      for (const [loc, size, off] of [[0, 3, 0], [1, 2, 12], [2, 2, 20]]) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 28, off); }
      return { vao, count: n * 2 };
    });
    gl.bindVertexArray(null); W = H = 0;
  }
  const half = () => gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
  function target(w, h, deep) {
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    if (deep) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fbo, w, h };
  }
  function layout() {
    if (dead) return;
    const w = el.clientWidth, h = el.clientHeight; if (w < 2 || h < 2) return;
    if (!R) { W = w; H = h; place(); return; }
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (w !== W || h !== H || ratio !== dpr) {
      W = w; H = h; dpr = ratio; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      if (R.scene) { gl.deleteFramebuffer(R.msaa); gl.deleteRenderbuffer(R.rb); for (const t of [R.scene, R.light, ...R.mips.flat()]) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); } }
      const deep = !!half();
      R.scene = target(canvas.width, canvas.height, false);
      R.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, R.rb); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), gl.RGBA8, canvas.width, canvas.height);
      R.msaa = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, R.msaa); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, R.rb);
      R.light = target(Math.max(2, Math.round(W / 2)), Math.max(2, Math.round(H / 2)), deep); // poświata liczona w pikselach strony: ta sama szerokość na każdym ekranie
      R.mips = [0, 1, 2, 3, 4].map((i) => [0, 1].map(() => target(Math.max(2, Math.round(W / 2 ** (i + 1))), Math.max(2, Math.round(H / 2 ** (i + 1))), deep)));
    }
    if (reduce) draw(); else wake();
  }

  // ---------- ruch ----------
  let theta = (o.angle * Math.PI) / 180, push = 0, spin = 0, time = 0, progress = 0, reverse = 0, busy = null;
  const expoIn = (t) => (t <= 0 ? 0 : Math.pow(2, 10 * (t - 1))), expoOut = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  function place(shift) { // znaczniki: ten sam rzut co w shaderze
    const c = Math.cos(theta + spin), s = Math.sin(theta + spin), t = (o.tilt * Math.PI) / 180, ct = Math.cos(t), st = Math.sin(t), k = W / 2 / HALF;
    marks.forEach((m) => { const x = m.p[0] * c - m.p[1] * s, z = m.p[0] * s + m.p[1] * c; m.d.style.transform = `translate(${(W / 2 + x * k).toFixed(1)}px,${(H / 2 + z * st * k).toFixed(1)}px)`; });
    if (shift) marks.forEach((m, i) => { const q = shift(i); m.inner.style.opacity = q; m.inner.style.transform = `translateY(${(q - 1) * 12}px)`; });
  }
  function draw() {
    if (!R || !R.scene) return;
    const color = rgb(o.color), wall = o.wallColor ? rgb(o.wallColor) : color.map((c, i) => c * 0.27 + [0.03, 0.02, 0.012][i]);
    const t = (o.tilt * Math.PI) / 180, a = theta + spin;
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.msaa); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    let u = R.wall.u; gl.useProgram(R.wall.pr);
    gl.uniform4f(u.uView, Math.cos(a), Math.sin(a), Math.cos(t), Math.sin(t)); gl.uniform2f(u.uScale, 1 / HALF, W / H / HALF);
    gl.uniform3fv(u.uColor, color); gl.uniform3fv(u.uWall, wall); gl.uniform1f(u.uTime, time * o.speed); gl.uniform1f(u.uProgress, progress); gl.uniform1f(u.uReverse, reverse);
    gl.uniform1f(u.uDirection, o.routes[current].direction === -1 ? -1 : 1); gl.uniform1f(u.uStreaks, o.streaks); gl.uniform1f(u.uPieces, o.pieces);
    const rib = R.ribbons[current]; gl.bindVertexArray(rib.vao);
    for (const side of [-0.5, 0.5]) { gl.uniform1f(u.uOffset, o.gap * side); gl.drawArrays(gl.TRIANGLE_STRIP, 0, rib.count); }
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R.msaa); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.scene.fbo);
    gl.blitFramebuffer(0, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    // poświata
    gl.bindVertexArray(R.quad);
    const pass = (prog, out, texs) => {
      gl.useProgram(prog.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fbo : null); gl.viewport(0, 0, out ? out.w : canvas.width, out ? out.h : canvas.height);
      texs.forEach(([name, tx], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx.tex); gl.uniform1i(prog.u[name], i); });
      return prog.u;
    };
    const go = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    u = pass(R.bright, R.light, [["uT", R.scene]]); gl.uniform1f(u.uLimit, o.bloomThreshold); go();
    let from = R.light;
    R.mips.forEach(([x, y], i) => {
      u = pass(R.blur, x, [["uT", from]]); gl.uniform2f(u.uStep, 1 / x.w, 0); gl.uniform1i(u.uRadius, 3 + i * 2); go();
      u = pass(R.blur, y, [["uT", x]]); gl.uniform2f(u.uStep, 0, 1 / y.h); gl.uniform1i(u.uRadius, 3 + i * 2); go();
      from = y;
    });
    u = pass(R.mix, null, [["uT", R.scene], ...R.mips.map((m, i) => ["uB" + i, m[1]])]); gl.uniform1f(u.uPower, o.bloom); gl.uniform1f(u.uRadius, o.bloomRadius); go();
    gl.bindVertexArray(null);
  }

  let raf = 0, last = 0, visible = true;
  function frame(now) {
    raf = 0; if (dead || !R) return;
    const dt = Math.min(last ? now - last : 16.7, 100); last = now; time += dt / 1000;
    if (!grabbed) theta -= ((o.autoRotate * Math.PI * 2) / 60) * (dt / 1000);
    const part = 1 - Math.pow(1 - o.ease, dt / 16.67); theta += push * part; push -= push * part;
    let shift = null;
    if (busy) {
      const leg = o.duration / 2, turn = (o.turn * Math.PI) / 180, t = now - busy.at;
      if (busy.phase === 0) {
        const q = expoIn(Math.min(1, t / leg)); progress = q; spin = busy.dir * turn * q; shift = (i) => 1 - expoIn(Math.max(0, Math.min(1, (t - i * 15) / (leg / 2))));
        if (t >= leg) { busy.phase = 1; busy.at = now; swap(busy.to); reverse = 1; }
      }
      if (busy.phase === 1) {
        const t1 = now - busy.at, q = expoOut(Math.min(1, t1 / leg)); progress = 1 - q; spin = -busy.dir * turn * (1 - q); shift = (i) => expoOut(Math.max(0, Math.min(1, (t1 - i * 15) / (leg / 2))));
        if (t1 >= leg) { busy = null; progress = 0; spin = 0; reverse = 0; shift = () => 1; }
      }
    }
    place(shift); draw();
    if (visible && !document.hidden) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && R && visible && !reduce && !dead && !document.hidden) raf = requestAnimationFrame(frame); }

  function swap(i) { current = i; buildMarks(i); place(); if (!R) flat(); if (o.onChange) o.onChange(o.routes[i], i); }
  function show(i, dir) {
    const n = o.routes.length; i = ((i % n) + n) % n;
    if (dead || busy || i === current) return false;
    if (o.onLeave) o.onLeave(o.routes[current], current);
    if (!R || reduce || !visible) { swap(i); if (R) draw(); return true; }
    busy = { to: i, dir: dir || (i > current ? 1 : -1), phase: 0, at: performance.now() }; wake();
    return true;
  }

  // ---------- obracanie ----------
  let grabbed = null;
  const down = (e) => { if (!o.drag || (e.pointerType === "mouse" && e.button) || (e.target.closest && e.target.closest("a,button,input,select,textarea"))) return; grabbed = { id: e.pointerId, x: e.clientX }; };
  const move = (e) => { if (!grabbed || e.pointerId !== grabbed.id) return; const d = ((e.clientX - grabbed.x) * Math.PI * 2) / Math.max(H, 300); grabbed.x = e.clientX; if (reduce) { theta -= d; place(); draw(); } else { push -= d; wake(); } };
  const up = (e) => { if (grabbed && e.pointerId === grabbed.id) grabbed = null; };

  // ---------- zapas bez WebGL: zwykła linia ----------
  let svg = null;
  function flat() {
    if (!svg) { svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "ltr-flat"); svg.setAttribute("aria-hidden", "true"); el.insertBefore(svg, el.firstChild); }
    const c = Math.cos(theta), s = Math.sin(theta), st = Math.sin((o.tilt * Math.PI) / 180), k = W / 2 / HALF;
    const d = shapes[current].pts.map((p, i) => (i ? "L" : "M") + (W / 2 + (p[0] * c - p[1] * s) * k).toFixed(1) + " " + (H / 2 + (p[0] * s + p[1] * c) * st * k).toFixed(1)).join("");
    svg.innerHTML = `<path d="${d}" fill="none" stroke="${o.color}" stroke-width="3" stroke-linejoin="round"/>`;
  }

  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; R = null; };
  const onRestored = () => { if (dead) return; last = 0; build(); layout(); };
  const onVisibility = () => { last = 0; wake(); };
  const onReduce = () => { reduce = reduceQuery.matches; cancelAnimationFrame(raf); raf = 0; last = 0; if (busy) { const to = busy.to, half1 = busy.phase === 0; busy = null; progress = spin = reverse = 0; if (half1) swap(to); marks.forEach((m) => { m.inner.style.opacity = ""; m.inner.style.transform = ""; }); } layout(); };

  if (gl) {
    try { build(); el.insertBefore(canvas, el.firstChild); } catch (e) { console.warn(e.message); R = null; }
  }
  el.insertBefore(layer, R ? canvas.nextSibling : el.firstChild);
  buildMarks(current);
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
  const ro = new ResizeObserver(() => { layout(); place(); if (!R) flat(); }); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; wake(); }); io.observe(el);
  document.addEventListener("visibilitychange", onVisibility);
  el.addEventListener("pointerdown", down); window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce);
  layout(); place(); if (!R) flat();
  if (o.onChange) o.onChange(o.routes[current], current);

  return {
    next: () => show(current + 1, 1), prev: () => show(current - 1, -1), show: (i) => show(i),
    get current() { return current; },
    destroy() {
      if (dead) return; dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      el.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      if (reduceQuery.removeEventListener) reduceQuery.removeEventListener("change", onReduce);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      canvas.remove(); layer.remove(); if (svg) svg.remove();
      el.classList.remove("ltr-root", "ltr-drag"); el.style.removeProperty("--ltr-color");
      const st = document.getElementById("ltr-style"); if (st && (st.dataset.uses = String(Number(st.dataset.uses) - 1)) === "0") st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { lightTrack };
```

---

## Animacja 19: Zdjęcie idące za kursorem

**Co znajduje się na animacji:** Nad listą wyników przy kursorze pojawia się zdjęcie, które za nim podąża i zmienia się z każdym wierszem, a wiersz pod kursorem zapala się na limonkowo. Nad wielką liczbą zdjęcie zmienia się zależnie od tego, jak daleko w prawo jest kursor.

**Jak to jest zrobione:** Jedna ramka leży nad listą i dogania mysz z opóźnieniem. Przy wejściu odsłania się elipsą od góry, najpierw jako limonkowa plansza, a potem zdjęcie. Wyjście to ten sam ruch wstecz, dwa razy szybciej.

**Gdzie pasuje:** Karty i listy, Tło i kursor

**Parametry odczytane z oryginału:** Ramka 20,6 na 24,6 rem, 20 px w prawo i 20 px w górę od kursora, pogoń 0,5 s power2.out. Odsłona 0,8 s, plansza schodzi w 0,6 s z zakładką 0,4 s. Wiersz podświetlony #D2FF00 z napisem #111112.

**Gotowy komponent:** `podglad-przy-kursorze.js` (jeden plik, bez zależności).

**Użycie:**

```html
<ul class="wyniki">
  <li data-preview="zdjecie-1.jpg"><a href="/1">Pierwszy wiersz</a></li>
  <li data-preview="zdjecie-2.jpg"><a href="/2">Drugi wiersz</a></li>
  <li data-preview="zdjecie-3.jpg"><a href="/3">Trzeci wiersz</a></li>
</ul>
<div class="liczba">51</div>
<script src="podglad-przy-kursorze.js"></script>
<script>
  cursorPreview(document.querySelector(".wyniki"));                                                  // lista: zdjęcie z wiersza
  cursorPreview(document.querySelector(".liczba"), { images: ["1.jpg", "2.jpg", "3.jpg", "4.jpg"] }); // zdjęcie zależy od położenia w poziomie
</script>
```

**Kod pliku `podglad-przy-kursorze.js`:**

```js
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
```

---

## Animacja 20: Przemiana w lustrzaną kulę

**Co znajduje się na animacji:** Po wpisaniu na klawiaturze ukrytego słowa portret od góry zamienia się w postać w kasku, a sam kask pokrywa się lustrzanymi kafelkami z kolorowymi odblaskami. W miejscach zwróconych do widza zapalają się gwiazdki światła. Ponowne wpisanie cofa przemianę.

**Jak to jest zrobione:** Granica przemiany schodzi z góry na dół z lekkim wygięciem, a dla kafelków druga granica idzie w układzie samej bryły. Kafelki biorą kolor z małego obrazka odbić dobieranego według kierunku powierzchni. Błyski to kwadraty z obrazem rozbłysku, widoczne tylko wtedy, gdy kafelek patrzy prosto w kamerę.

**Gdzie pasuje:** Hero, Ilustracje i ikony

**Parametry odczytane z oryginału:** Słowo trzeba wpisać bez przerw dłuższych niż 5 s. Kask 1,5 s, kafelki i błyski 2 s, powrót 1 s i 2 s, krzywa expo.inOut. Metaliczność 0,9, szorstkość 0. Błysk zapala się przy zgodności kierunków od 0,9 do 0,95, a wielkość każdego jest losowa od 0,5 do 1.

**Gotowy komponent:** `przemiana-lustrzana.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="portret" style="position:relative;height:100vh;background:#faf8f4">
  <img data-base src="data:image/webp;base64,..." alt="Portret">
  <button id="zmien" style="position:absolute;right:20px;bottom:20px">Zmień</button>
</section>
<script src="przemiana-lustrzana.js"></script>
<script>mirrorShift(document.getElementById("portret"), { trigger: "#zmien", word: "lustro" });</script>
```

**Kod pliku `przemiana-lustrzana.js`:**

```js
/**
 * Przemiana lustrzana
 * Na hasło z klawiatury albo przycisk portret od góry zamienia się w postać w metalowym hełmie, a hełm obrasta lustrzanymi kafelkami.
 *
 * Użycie:
 *   <section id="portret" style="position:relative;height:100vh;background:#faf8f4">
 *     <img data-base src="data:image/webp;base64,..." alt="Portret">
 *     <button id="zmien" style="position:absolute;right:20px;bottom:20px">Zmień</button>
 *   </section>
 *   <script src="przemiana-lustrzana.js"></script>
 *   <script>mirrorShift(document.getElementById("portret"), { trigger: "#zmien", word: "lustro" });</script>
 *
 * Mechanizm: dwie granice. Pierwsza schodzi po ekranie z góry na dół, lekko wygięta, i odsłania bryłę 3D nad zdjęciem (1,5 s).
 * Druga schodzi po samej bryle i zamienia metal w kafelki (2 s). Każdy kafelek ma jeden kolor zależny od swojego kierunku, a w punktach
 * zwróconych do widza zapalają się gwiazdki światła. Przed przemianą wokół głowy jeździ z góry na dół ledwie widoczna siatka hełmu. Postać i hełm lekko obracają się za myszą. Ponowne wywołanie cofa przemianę.
 *
 * Zdjęcie (img[data-base] jako bezpośrednie dziecko sekcji albo opcja src):
 * - Przezroczyste tło, postać dochodzi do dolnej krawędzi zdjęcia, głowa na środku. Wysokość zdjęcia to wysokość sekcji.
 * - Mapa głębi w tym samym kadrze (img[data-depth], jasne = bliżej) jest opcją: z nią postać obraca się jak bryła, a nie jak kartka.
 * - Z innej domeny potrzebuje crossorigin="anonymous" i zgody serwera, a ze strony otwartej z dysku musi być jako data URI.
 *
 * Bryła (opcja mesh): { parts: [ { positions: [x,y,z,...], normals: [...], indices: [...], material: "copper" }, ... ] }.
 * - normals i indices można pominąć. material to "copper", "brass", "steel", "glass", "rubber" albo { color, dark, rough, grain, metal }.
 * - Oś y w górę, przód w stronę +z. tiles: true albo false przy części mówi, czy obrasta kafelkami (domyślnie copper i steel).
 * - Położenie na głowie ustawiasz opcjami size, x i y (ułamki wysokości zdjęcia). Bez mesh rysowany jest prosty hełm.
 *
 * Wymagania i zachowanie:
 * - Sekcja musi mieć wysokość. Tło bierze się z jej CSS, płótno jest przezroczyste i leży pod innymi elementami sekcji.
 * - Hasło (word) działa na całej stronie poza polami formularzy. Przerwa dłuższa niż 5 s zaczyna je od nowa.
 * - W wąskim, pionowym oknie postać jest o jedną piątą mniejsza i stoi na dolnej krawędzi.
 * - Bez WebGL2 zostaje zdjęcie, a toggle() pokazuje nad nim hełm namalowany na zwykłym płótnie. Przy „ogranicz ruch” zmiana jest od razu.
 *
 * Zwraca: { toggle(true albo false), active, destroy() }.
 * Zależności: brak. Jeden plik.
 */
function mirrorShift(el, options) {
  const o = Object.assign(
    {
      src: null, // zdjęcie: adres, <img> albo płótno (zamiast img[data-base])
      srcDepth: null, // mapa głębi (zamiast img[data-depth])
      mesh: null, // własna bryła, opis wyżej
      center: null, // środek obrotu w układzie siatki (domyślnie środek bryły)
      size: 1.137, // średnica bryły jako ułamek wysokości zdjęcia
      x: 0, // przesunięcie bryły w prawo, jako ułamek wysokości zdjęcia
      y: 0.033, // przesunięcie bryły w górę

      trigger: null, // element albo selektor: kliknięcie przełącza przemianę
      word: "", // hasło z klawiatury, np. "lustro"
      onChange: null, // (czyWłączona) => {}

      revealIn: 1500, // zejście hełmu
      revealOut: 1000, // powrót do portretu
      mirrorTime: 2000, // zejście kafelków

      tile: 0.1, // wielkość kafelka w radianach
      tileCenter: [0, 0, 0], // środek kopuły w układzie siatki: wokół niego układają się rzędy kafelków
      sparks: 26, // ile punktów może błysnąć
      glint: 0.8, // jak dokładnie punkt musi patrzeć na widza, żeby błysnąć (0 do 1)
      flare: 1, // zasięg promieni względem promienia bryły
      light: 1.25, // jasność odbić w metalu

      tilt: 0.075, // obrót zdjęcia za myszą w radianach
      tiltSolid: 0.16, // obrót bryły za myszą w radianach
      depth: 0.25, // głębokość z mapy głębi (wysokość sekcji to ok. 0.8)
      shade: 0.45, // jak ciemnieje zdjęcie pod hełmem

      wire: 0.16, // krycie siatki hełmu, po której w spoczynku jeździ jasny pas (0 = bez siatki)

      contours: true, // warstwice w tle
      contourColor: "#e3dfd5", // kolor linii
      contourWidth: 1.7, // grubość linii w px
      contourSpeed: 0.1, // tempo płynięcia
      stainColors: ["#f3f0e8", "#e7e3d9"], // dwa odcienie tła po przemianie
    },
    options || {}
  );
  if (!el) { console.warn("mirrorShift: nie ma sekcji."); return null; }
  const pick = (n) => el.querySelector(`:scope > img[data-${n}]`), media = { base: o.src || pick("base"), depth: o.srcDepth || pick("depth") };
  if (!media.base) console.warn("mirrorShift: brak zdjęcia img[data-base] (albo opcji src). Pokażę samą bryłę.");

  let style = document.getElementById("mrs-style");
  if (!style) {
    style = document.createElement("style"); style.id = "mrs-style";
    style.textContent = `:where(.mrs-root){position:relative;overflow:hidden}
:where(.mrs-root>img[data-base]){position:absolute;left:50%;bottom:0;height:100%;width:auto;max-width:none;transform:translateX(-50%);pointer-events:none}
:where(.mrs-root>img[data-depth]){display:none}
:where(.mrs-root.mrs-live>img){opacity:0}
:where(.mrs-canvas){position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  el.classList.add("mrs-root");

  // ---------- bryła: dane siatki ----------
  const DEG = Math.PI / 180;
  const SKIN = { // gotowe materiały; w części siatki można podać własny obiekt z tymi samymi polami
    copper: { color: "#e8957c", dark: "#a05a42", rough: 0.1, grain: 1, metal: 1 },
    brass: { color: "#e6bf7c", dark: "#7d6236", rough: 0.12, grain: 0.95, metal: 1 },
    steel: { color: "#dfe3e6", dark: "#8a9094", rough: 0.12, grain: 0.2, metal: 1 },
    glass: { color: "#0e1719", dark: "#0b1214", rough: 0.01, grain: 0, metal: 0 },
    rubber: { color: "#2a2b2c", dark: "#1a1a1b", rough: 0.6, grain: 0, metal: 0, gloss: 0.12 },
  };
  function spareMesh() { // prosty hełm z brył obrotowych: działa od razu, zanim podasz własną siatkę
    const lathe = (profile, turn, move, material, n = 72) => { // profil [promień, wysokość] obrócony wokół osi
      const positions = [], indices = [], m = profile.length;
      for (let i = 0; i <= n; i++) for (const [r, h] of profile) { const a = (i / n) * Math.PI * 2, p = turn([Math.cos(a) * r, h, Math.sin(a) * r]); positions.push(p[0] + move[0], p[1] + move[1], p[2] + move[2]); }
      for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; indices.push(a, a + 1, b, b, a + 1, b + 1); }
      return { positions, indices, material };
    };
    const up = (p) => p, front = (p) => [p[0], -p[2], p[1]], side = (s) => (p) => [p[1] * s, p[0] * s, p[2]];
    const arc = (r, from, to, k, cy = 0, cr = 0) => Array.from({ length: k + 1 }, (_, i) => { const a = (from + ((to - from) * i) / k) * DEG; return [cr + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    const ring = (r, t, h) => arc(t, 180, -180, 18, h, r);
    return { parts: [
      lathe(arc(1, 90, -52, 40), up, [0, 0, 0], "copper"), lathe([[0.66, -0.82], [0.72, -0.98], [0.98, -1.2], [1.14, -1.42], [1.18, -1.5]], up, [0, 0, 0], "copper"),
      lathe(ring(0.7, 0.08, -0.82), up, [0, 0, 0], "brass"), lathe(ring(0.74, 0.07, -0.97), up, [0, 0, 0], "brass"), lathe(ring(1.18, 0.05, -1.5), up, [0, 0, 0], "brass"), lathe([[0, -1.47], [1.17, -1.5]], up, [0, 0, 0], "rubber"),
      lathe(ring(0.47, 0.08, 1.0), front, [0, 0, 0], "brass"), lathe([[0.5, 0.8], [0.5, 1.0]], front, [0, 0, 0], "copper"), lathe(arc(1.0, 90, 63, 14, 0.06), front, [0, 0, 0], "glass"),
      ...[1, -1].flatMap((s) => [lathe(ring(0.28, 0.06, 1.04), side(s), [0, 0, 0], "brass"), lathe(arc(1.06, 90, 74, 8), side(s), [0, 0, 0], "glass")]),
    ] };
  }
  const hexLinear = (h) => { let s = h.replace("#", ""); if (s.length === 3) s = s.replace(/./g, "$&$&"); const n = parseInt(s, 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.pow(v / 255, 2.2)); };
  function readMesh(mesh, center) { // jednolity zapis: środek w zerze, promień 1
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    const parts = mesh.parts.map((p) => {
      const pos = p.positions instanceof Float32Array ? p.positions : Float32Array.from(p.positions), n = pos.length / 3;
      const idx = p.indices ? Uint32Array.from(p.indices) : Uint32Array.from({ length: n }, (_, i) => i);
      let nor = p.normals ? Float32Array.from(p.normals) : null;
      if (!nor) { // normalne liczone z trójkątów, zawsze na zewnątrz bryły
        nor = new Float32Array(pos.length);
        for (let k = 0; k < idx.length; k += 3) {
          const [a, b, c] = [idx[k] * 3, idx[k + 1] * 3, idx[k + 2] * 3], u = [0, 1, 2].map((q) => pos[b + q] - pos[a + q]), v = [0, 1, 2].map((q) => pos[c + q] - pos[a + q]);
          const f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          for (const q of [a, b, c]) for (let j = 0; j < 3; j++) nor[q + j] += f[j];
        }
      }
      for (let i = 0; i < pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], pos[i]); hi[i % 3] = Math.max(hi[i % 3], pos[i]); }
      const skin = typeof p.material === "object" ? Object.assign({}, SKIN.copper, p.material) : SKIN[p.material] || SKIN.copper;
      return { pos, nor, idx, ao: p.ao || null, skin, tiles: p.tiles != null ? p.tiles : p.material === "copper" || p.material === "steel" };
    });
    const mid = center || lo.map((v, i) => (v + hi[i]) / 2);
    let r = 0;
    for (const p of parts) for (let i = 0; i < p.pos.length; i += 3) r = Math.max(r, Math.hypot(p.pos[i] - mid[0], p.pos[i + 1] - mid[1], p.pos[i + 2] - mid[2]));
    return { parts, mid, radius: r };
  }

  // ---------- bryła: shadery ----------
  // Metal odbija wymyślone studio: jasne prostokątne lampy na prawie czarnym tle, policzone wzorem zamiast zdjęcia otoczenia
  const SOLID_V = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in float aAo;
  uniform mat4 uModel, uProj; uniform vec3 uEye;
  out vec3 vN, vNo, vP, vV; out float vAo;
  void main(){ vec4 w = uModel * vec4(aPos, 1.); vP = aPos; vNo = aNor; vN = mat3(uModel) * aNor; vV = uEye - w.xyz; vAo = aAo; gl_Position = uProj * w; }`;
  const STUDIO = `
  float hash3(vec3 p){ p = fract(p * vec3(.1031, .103, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float cloud(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  // gładki szum gradientowy i jego suma w kilku skalach: miękki, drobny nalot bez kanciastych plam
  vec3 dir3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx) * 2. - 1.; }
  float silk(vec3 p){ vec3 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.); vec2 e = vec2(0., 1.);
    return mix(mix(mix(dot(dir3(i), f), dot(dir3(i + e.yxx), f - e.yxx), u.x), mix(dot(dir3(i + e.xyx), f - e.xyx), dot(dir3(i + e.yyx), f - e.yyx), u.x), u.y),
               mix(mix(dot(dir3(i + e.xxy), f - e.xxy), dot(dir3(i + e.yxy), f - e.yxy), u.x), mix(dot(dir3(i + e.xyy), f - e.xyy), dot(dir3(i + 1.), f - 1.), u.x), u.y), u.z); }
  float haze(vec3 p, float keep, float blur){ // blur gasi skale drobniejsze niż piksel, żeby mała bryła nie migotała
    float s = 0., a = 1., t = 0.; for (int k = 0; k < 5; k++) { s += silk(p) * a * (1. - smoothstep(.25, .7, blur)); t += a; a *= keep; p = p * 2.03 + 11.7; blur *= 2.03; } return .5 + s / t * .95; }
  float lamp(vec3 r, vec3 c, vec2 half_, float soft){ // prostokątna lampa widziana w kierunku c; szorstki metal rozmywa jej brzeg
    c = normalize(c); float d = dot(r, c); if (d <= .02) return 0.;
    vec3 u = normalize(cross(vec3(0., 1., .001), c)), v = cross(c, u);
    vec2 q = abs(vec2(dot(r, u), dot(r, v)) / d) - half_;
    vec2 s = 1. - smoothstep(vec2(-soft), vec2(soft), q); // szeroka, rozmyta plama jest odpowiednio słabsza
    return s.x * s.y * min(1., (half_.x + .03) / (soft * .75 + .03)) * min(1., (half_.y + .06) / (soft * .6 + .06));
  }
  vec3 studio(vec3 r, float rough){
    float s = .012 + rough * 1.35;
    vec3 c = mix(vec3(.05, .046, .044), vec3(.1, .1, .104), smoothstep(-.2, .9, r.y)) + vec3(.2, .1, .05) * smoothstep(.0, -.9, r.y);
    c += vec3(1., .93, .86) * 7. * lamp(r, vec3(-.84, .2, .5), vec2(.16, .6), s);
    c += vec3(.94, .97, 1.) * 6.2 * lamp(r, vec3(.88, .1, .46), vec2(.14, .66), s);
    c += vec3(1., .97, .94) * 2. * lamp(r, vec3(-.12, .82, .56), vec2(.34, .1), s);
    c += vec3(1.) * 6. * lamp(r, vec3(.05, .56, -.83), vec2(.62, .13), s * .8);
    c += vec3(1., .72, .5) * 1.7 * lamp(r, vec3(.05, -.74, .67), vec2(.62, .12), s);
    c += vec3(1.) * 3.2 * lamp(r, vec3(.3, .02, .95), vec2(.035, .2), s);
    return c;
  }
  vec3 film(vec3 x){ x = max(x, 0.); x = mix(x, vec3(dot(x, vec3(.3, .45, .25))), smoothstep(.7, 4.5, max(x.r, x.g)) * .42); return pow(clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }`;
  const solidF = (declare, inject) => `#version 300 es
  precision highp float;
  in vec3 vN, vNo, vP, vV; in float vAo; out vec4 outColor;
  uniform vec3 uColor, uDark; uniform float uRough, uGrain, uMetal, uLight, uGloss;
  ${STUDIO}
  ${declare}
  void main(){
    vec3 n = normalize(vN), v = normalize(vV); if (dot(n, v) < 0.) n = -n;
    vec3 p = vP; float spots = 0., rough = uRough;
    if (uGrain > 0.) { // nalot i ręcznie klepana blacha
      float blur = length(fwidth(p)), big = haze(p * 2.6 + 4., .62, blur * 2.6), fine = haze(p * 9. + 9., .7, blur * 9.), v = big * .55 + fine * .45;
      spots = (1. - smoothstep(.34, .6, v)) * .95 * uGrain;
      n = normalize(n + vec3(silk(p * 4.6), silk(p * 4.6 + 19.), silk(p * 4.6 + 37.)) * .035 * uGrain);
      rough += (big * big * .7 + (fine - .5) * .16) * uGrain;
    }
    vec3 base = mix(uColor, uDark, spots);
    vec3 r = reflect(-v, n); float grazing = pow(1. - max(dot(n, v), 0.), 5.);
    vec3 shine = studio(r, rough);
    vec3 c = mix(base * .5 + shine * mix(.045, .75, grazing) * uGloss, shine * mix(base, vec3(1.), grazing * .85), uMetal);
    float open = smoothstep(.12, .82, vAo); // w zagłębieniach ciemniej, a metal odbija tam sam siebie, więc cieplej
    c *= mix(mix(vec3(.14), vec3(.42, .2, .13), uMetal), vec3(1.), open) * uLight;
    vec3 look = film(c); float alpha = 1.;
    ${inject}
    outColor = vec4(look * alpha, alpha);
  }`;

  function makeProgram(gl, vert, frag) {
    const pr = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("mirrorShift: " + gl.getShaderInfoLog(s));
      gl.attachShader(pr, s);
    }
    gl.linkProgram(pr);
    const u = {}, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(pr, i).name; u[name] = gl.getUniformLocation(pr, name); }
    return { pr, u };
  }
  function uploadMesh(gl, data) {
    return data.parts.map((p) => {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const buf = (loc, size, type, norm, arr) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, norm, 0, 0); };
      buf(0, 3, gl.FLOAT, false, p.pos); buf(1, 3, gl.FLOAT, false, p.nor);
      if (p.ao) buf(2, 1, gl.UNSIGNED_BYTE, true, p.ao instanceof Uint8Array ? p.ao : Uint8Array.from(p.ao)); else { gl.disableVertexAttribArray(2); gl.vertexAttrib1f(2, 1); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, p.idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { vao, count: p.idx.length, skin: p.skin, color: hexLinear(p.skin.color), dark: hexLinear(p.skin.dark), tiles: p.tiles };
    });
  }
  function drawMesh(gl, prog, parts, light, covered) { // covered: kafelki zakryły już metal, więc nalotu nie trzeba liczyć
    for (const p of parts) {
      const u = prog.u;
      gl.uniform3fv(u.uColor, p.color); gl.uniform3fv(u.uDark, p.dark); gl.uniform1f(u.uRough, p.skin.rough); gl.uniform1f(u.uGrain, covered && p.tiles ? 0 : p.skin.grain); gl.uniform1f(u.uMetal, p.skin.metal); gl.uniform1f(u.uLight, light); gl.uniform1f(u.uGloss, p.skin.gloss == null ? 1 : p.skin.gloss);
      if (u.uTiled) gl.uniform1f(u.uTiled, p.tiles ? 1 : 0);
      gl.bindVertexArray(p.vao); gl.vertexAttrib1f(2, 1);
      gl.drawElements(gl.TRIANGLES, p.count, gl.UNSIGNED_INT, 0);
    }
    gl.bindVertexArray(null);
  }
  // obrót: najpierw pochylenie (x), potem obrót wokół pionu (y); order "view" odwraca kolejność (pochylenie względem widza)
  function modelMatrix(data, yaw, pitch, size, order) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), k = size / data.radius, m = data.mid;
    const r = order === "view" ? [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy] : [cy, 0, -sy, sy * sx, cx, cy * sx, sy * cx, -sx, cy * cx];
    const t = [0, 1, 2].map((i) => -k * (r[i] * m[0] + r[3 + i] * m[1] + r[6 + i] * m[2]));
    return new Float32Array([r[0] * k, r[1] * k, r[2] * k, 0, r[3] * k, r[4] * k, r[5] * k, 0, r[6] * k, r[7] * k, r[8] * k, 0, t[0], t[1], t[2], 1]);
  }
  // kamera na osi z w odległości dist, halfW i halfH to połowa kadru w płaszczyźnie środka bryły
  function cameraMatrix(dist, halfW, halfH) { const n = dist * 0.3, f = dist * 2.5; return new Float32Array([dist / halfW, 0, 0, 0, 0, dist / halfH, 0, 0, 0, 0, -(f + n) / (f - n), -1, 0, 0, (-(f + n) / (f - n)) * -dist + (-2 * f * n) / (f - n), dist]); }
  // bez WebGL: ta sama bryła namalowana raz, trójkąt po trójkącie, na zwykłym płótnie
  function paintFlat(canvas, data, model, half) {
    const c = canvas.getContext("2d"), w = canvas.width, h = canvas.height, list = [];
    if (!c) return;
    c.clearRect(0, 0, w, h);
    const at = (a, i, t) => [0, 1, 2].map((k) => model[k] * a[i] + model[4 + k] * a[i + 1] + model[8 + k] * a[i + 2] + (t ? model[12 + k] : 0));
    for (const p of data.parts) for (let k = 0; k < p.idx.length; k += 3) {
      const q = [0, 1, 2].map((j) => at(p.pos, p.idx[k + j] * 3, true)), n = at(p.nor, p.idx[k] * 3), l = Math.hypot(...n) || 1;
      list.push({ q, n: n.map((v) => v / l), z: q[0][2] + q[1][2] + q[2][2], skin: p.skin });
    }
    list.sort((a, b) => a.z - b.z);
    const rgb = (s) => { const v = parseInt(s.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
    for (const { q, n, skin } of list) {
      if (n[2] < -0.1) continue;
      const soft = Math.max(0, n[0] * -0.5 + n[1] * 0.6 + n[2] * 0.62), hard = Math.pow(Math.max(0, n[0] * -0.42 + n[1] * 0.4 + n[2] * 0.82), 24), col = rgb(skin.color).map((v) => Math.min(255, v * (0.14 + soft * 0.75) + hard * 190));
      c.fillStyle = c.strokeStyle = `rgb(${col.map(Math.round)})`; c.beginPath();
      q.forEach((v, i) => c[i ? "lineTo" : "moveTo"](w / 2 + (v[0] / half) * (w / 2), h / 2 - (v[1] / half) * (w / 2))); c.closePath(); c.fill(); c.stroke();
    }
  }
  // ---------- lustrzane kafelki i błyski ----------
  // Kafelki układają się w rzędy po szerokości geograficznej bryły. Każdy ma jedną płaską normalną, więc odbija jeden kolor.
  const MIRROR = `
  uniform mat4 uModel; uniform float uTiled, uMirror, uTile; uniform vec2 uSpan; uniform vec3 uCenter; uniform float uNow;
  vec3 pearl(vec2 q){ // odbicie zależne od kierunku kafelka: grafitowy środek, perłowe brzegi z różem, turkusem i fioletem
    float r = length(q), a = atan(q.y, q.x);
    vec3 c = mix(vec3(.13, .18, .215), vec3(.44, .52, .57), smoothstep(.22, .78, r));
    c = mix(c, vec3(.80, .85, .90), smoothstep(.66, 1., r) * .8);
    c = mix(c, vec3(.42, .97, .98), smoothstep(.72, .95, sin(a * 2. + 5.6 + r * 5.)) * smoothstep(.55, .86, r) * .8);
    c = mix(c, vec3(1., .47, .88), smoothstep(.86, .98, sin(a * 3. + 1.2 - r * 7.)) * smoothstep(.56, .88, r) * .8);
    c = mix(c, vec3(.60, .52, .98), smoothstep(.88, .98, sin(a * 3. + 3.9 + r * 4.)) * smoothstep(.6, .9, r) * .7);
    return c;
  }
  vec4 tiles(vec3 smoothN){ // rgb kafelka, w = 1 na fudze
    vec3 q = vP - uCenter, dir = normalize(q), sn = normalize(smoothN);
    float lon = atan(q.x, q.z), rows, count, mid; bool ball = dot(dir, sn) > .86;
    float across = ball ? asin(clamp(dir.y, -1., 1.)) / uTile : q.y / (uTile * .8);
    rows = floor(across); mid = (rows + .5) * uTile;
    count = ball ? max(5., floor(6.2831853 * cos(mid) / uTile + .5)) : 44.;
    float shift = hash3(vec3(rows, 3.7, ball ? 1. : 2.)), col = lon / 6.2831853 * count + shift, id = floor(col);
    float wob = (hash3(vec3(rows, id, 9.1)) - .5) * .16; // kafelki kładzione ręką, nie co do milimetra
    vec2 f = vec2(col - id, across - rows); f.y += (f.x - .5) * wob;
    float lonC = (id + .5 - shift) / count * 6.2831853, cl = cos(mid);
    vec3 flatN = ball ? sn + vec3(sin(lonC) * cl, sin(mid), cos(lonC) * cl) - dir
                      : sn + (vec3(sin(lonC), 0., cos(lonC)) - vec3(sin(lon), 0., cos(lon))) * length(sn.xz);
    vec3 rnd = vec3(hash3(vec3(rows, id, 1.3)), hash3(vec3(rows, id, 5.1)), hash3(vec3(rows, id, 7.7))) - .5;
    vec3 n = normalize(mat3(uModel) * (flatN + rnd * .13));
    vec3 v = normalize(vV), r = reflect(-v, n);
    vec3 shine = studio(r, .05); float lum = dot(shine, vec3(.3, .55, .15));
    vec3 c = max(pearl(n.xy + rnd.xy * .16), vec3(0., .114, .144)) * (.74 + rnd.x * .34 + min(lum, 6.) * .26);
    c += smoothstep(1.6, 4.5, lum) * .7;
    vec2 size = vec2(ball ? cl * 6.2831853 / count : uTile, uTile), w = vec2(fwidth(lon) / 6.2831853 * count, fwidth(across));
    w.x = min(w.x, .5);
    vec2 edge = min(f, 1. - f), gap = vec2(.045 * uTile / size.x, .045);
    vec2 g = clamp((gap - edge) / max(w, 1e-4) + .5, 0., 1.);
    return vec4(min(c, 1.), max(g.x, g.y) * .92);
  }`;
  const MIRROR_ON = `
    if (uTiled > .5 && uMirror > 0.) { // granica schodzi z góry na dół w układzie samej bryły
      float h = (vP.y - uSpan.x) / (uSpan.y - uSpan.x) + sin((vP.x - uCenter.x) * 1.6) * sin(uMirror * 3.14159) * .04;
      float on = clamp((h - 1.03 + uMirror * 1.06) / max(fwidth(h), 1e-4) + .5, 0., 1.);
      vec4 t = tiles(vNo); look = mix(look, mix(t.rgb, vec3(.97, .98, 1.), t.w) * mix(.4, 1., smoothstep(.1, .7, vAo)), on);
    }`;
  const FLARE_V = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 aQuad; layout(location=1) in vec3 aAt; layout(location=2) in vec3 aDir; layout(location=3) in float aRnd;
  uniform mat4 uModel, uProj; uniform vec2 uSize; uniform float uPower, uMirror; uniform vec2 uSpan; uniform float uGlint; out vec2 vQ; out float vA;
  void main(){
    vec3 n = normalize(mat3(uModel) * aDir); vQ = aQuad; float h = (aAt.y - uSpan.x) / (uSpan.y - uSpan.x);
    vA = smoothstep(uGlint, uGlint + .05, n.z) * .95 * uPower * smoothstep(1. - h, 1.08 - h, uMirror);
    gl_Position = uProj * (uModel * vec4(aAt, 1.)); gl_Position.xy += aQuad * uSize * (.5 + aRnd * .5) * gl_Position.w; gl_Position.z = 0.;
    if (vA < .004) gl_Position = vec4(2., 2., 2., 1.);
  }`;
  const FLARE_F = `#version 300 es
  precision highp float; in vec2 vQ; in float vA; out vec4 outColor; uniform float uCover;
  vec4 ray(vec2 d){ // promień z rozszczepieniem barw: błękit, turkus, róż
    float side = dot(vQ, d), a = abs(side), w = abs(vQ.x * d.y - vQ.y * d.x);
    float k = exp(-w * w / (.00016 + a * .0002)) * (1. - smoothstep(.25, 1., a)) + exp(-w * w / .0022) * (1. - smoothstep(.1, .8, a)) * .22;
    vec3 warm = mix(vec3(.25, .85, .85), vec3(.96, .28, .72), smoothstep(.36, .5, a)), cool = mix(vec3(.16, .42, .95), vec3(.96, .34, .74), smoothstep(.5, .62, a));
    vec3 c = side > 0. ? cool : warm; c = mix(c, vec3(.35, .5, .9), smoothstep(.62, .8, a)); c = mix(vec3(1.), c, smoothstep(.06, .16, a));
    return vec4(c, 1.) * k;
  }
  void main(){
    float r = length(vQ); if (r > 1.) discard;
    vec4 c = ray(vec2(0., 1.)) + ray(vec2(.866, .5)) + ray(vec2(-.866, .5));
    float a = atan(vQ.y, vQ.x), fine = pow(abs(sin(a * 5.5 + .6)) * abs(cos(a * 3. - 1.)), 26.) * (1. - smoothstep(.05, .52, r)) * .55; // cienkie białe igły
    c += vec4(1.) * (fine + exp(-r * r * 210.) * 1.3 + exp(-r * 15.) * .75 + exp(-r * 6.) * .1);
    float k = min(max(max(c.r, c.g), max(c.b, c.a)), 1.);
    c.rgb = min(c.rgb, vec3(1.)); outColor = vec4(c.rgb, min(c.a, 1.) * uCover) * vA;
  }`;
  function sparkPoints(data, n) { // punkty możliwie daleko od siebie na częściach z kafelkami
    const all = [];
    for (const p of data.parts) if (p.tiles) for (let i = 0; i < p.pos.length; i += 9) all.push([p.pos[i], p.pos[i + 1], p.pos[i + 2], p.nor[i], p.nor[i + 1], p.nor[i + 2]]);
    if (!all.length) return new Float32Array(0);
    const far = all.map(() => 1e9), out = []; let at = Math.floor(all.length * 0.37);
    for (let k = 0; k < n; k++) {
      const s = all[at]; out.push(...s, (Math.sin(k * 91.7 + 2) * 43758.5) % 1 * 0.5 + 0.5); let best = -1;
      all.forEach((q, i) => { far[i] = Math.min(far[i], (q[0] - s[0]) ** 2 + (q[1] - s[1]) ** 2 + (q[2] - s[2]) ** 2); if (far[i] > best) { best = far[i]; at = i; } });
    }
    return new Float32Array(out);
  }
  function buildFlares(gl, data, n) {
    const pts = sparkPoints(data, n), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    for (const [loc, size, off] of [[1, 3, 0], [2, 3, 12], [3, 1, 24]]) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 28, off); gl.vertexAttribDivisor(loc, 1); }
    gl.bindVertexArray(null);
    return { prog: makeProgram(gl, FLARE_V, FLARE_F), vao, count: pts.length / 7 };
  }
  function spanY(data) { let a = 1e9, b = -1e9; for (const p of data.parts) if (p.tiles) for (let i = 1; i < p.pos.length; i += 3) { a = Math.min(a, p.pos[i]); b = Math.max(b, p.pos[i]); } return [a, b]; }
  let data;
  try { data = readMesh(o.mesh || spareMesh(), o.center); } catch (e) { console.warn("mirrorShift: nie rozumiem opcji mesh (potrzebne parts z tablicą positions). Rysuję prosty hełm."); data = readMesh(spareMesh()); }
  const canvas = document.createElement("canvas"); canvas.className = "mrs-canvas"; canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { maxWidth: "none", maxHeight: "none", border: "0", margin: "0", padding: "0" });
  let gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" });

  // ---------- tło i zdjęcie ----------
  const EDGE_LINE = ` uniform float uReveal; // granica przemiany: z góry na dół, wygięta w środku
  float cover(vec2 uv){ if (uReveal <= 0.) return 0.; float l = uv.y + sin(uv.x * 3.14159265) * sin(uReveal * 3.14159265) * .2; return clamp((uReveal - 1. + l) / max(fwidth(l), 1e-5) + .5, 0., 1.); }`;
  const NOISE = `
  vec4 mix289(vec4 x){ return x - floor(x / 289.) * 289.; }
  vec4 hash4(vec4 x){ return mix289((x * 34. + 1.) * x); }
  float noise3(vec3 v){ // szum simplex 3D (Gustavson, McEwan)
    const vec2 C = vec2(1. / 6., 1. / 3.);
    vec3 i = floor(v + dot(v, C.yyy)), x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz), l = 1. - g, i1 = min(g.xyz, l.zxy), i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx, x2 = x0 - i2 + C.yyy, x3 = x0 - .5;
    i = i - floor(i / 289.) * 289.;
    vec4 p = hash4(hash4(hash4(i.z + vec4(0., i1.z, i2.z, 1.)) + i.y + vec4(0., i1.y, i2.y, 1.)) + i.x + vec4(0., i1.x, i2.x, 1.));
    vec4 j = p - 49. * floor(p / 49.), xs = floor(j / 7.), ys = j - 7. * xs;
    vec4 x = xs * 2. / 7. - 13. / 14., y = ys * 2. / 7. - 13. / 14., h = 1. - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy), b1 = vec4(x.zw, y.zw), sh = -step(h, vec4(0.));
    vec4 a0 = b0.xzyw + (floor(b0) * 2. + 1.).xzyw * sh.xxyy, a1 = b1.xzyw + (floor(b1) * 2. + 1.).xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x), p1 = vec3(a0.zw, h.y), p2 = vec3(a1.xy, h.z), p3 = vec3(a1.zw, h.w);
    vec4 n = inversesqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    vec4 m = max(.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.); m *= m;
    return 105. * dot(m * m, vec4(dot(p0 * n.x, x0), dot(p1 * n.y, x1), dot(p2 * n.z, x2), dot(p3 * n.w, x3)));
  }`;
  const QUAD_V = `#version 300 es
  layout(location=0) in vec2 aP; out vec2 vUv; void main(){ vUv = aP; gl_Position = vec4(aP * 2. - 1., 0., 1.); }`;
  const GROUND = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 outColor;${EDGE_LINE}${NOISE}
  uniform float uAspect, uTime, uLine, uLines; uniform vec3 uLineColor, uStainA, uStainB;
  void main(){
    vec2 p = vec2(vUv.x * uAspect, vUv.y);
    float bend = (.5 + .5 * noise3(vec3(p, uTime * .1))) * .5, level = (.5 + .5 * noise3(vec3(p + bend, uTime))) * 6.;
    float line = (1. - smoothstep(uLine - .5, uLine + .5, abs(fract(level + .5) - .5) / max(fwidth(level), 1e-4))) * uLines;
    vec3 stain = mix(mix(uStainA, uStainB, mod(floor(level), 2.) * uLines), uStainA, line);
    outColor = mix(vec4(uLineColor, 1.) * line, vec4(stain, 1.), cover(vUv));
  }`;
  const PLANE_V = `#version 300 es
  precision highp float; layout(location=0) in vec2 aP; out vec2 vUv;
  uniform sampler2D uDepthMap; uniform vec2 uPlane, uTurn, uView; uniform float uDist, uDepth, uLift;
  void main(){
    vec2 q = mix(vec2(-.04), vec2(1.04), aP); vUv = q; float z = uDepth * texture(uDepthMap, clamp(q, 0., 1.)).r;
    vec3 p = vec3((q - .5) * uPlane, z); p.y += uLift; p.xy *= (uDist - z) / uDist; p.y -= uLift;
    float cx = cos(uTurn.x), sx = sin(uTurn.x), cy = cos(uTurn.y), sy = sin(uTurn.y);
    p = vec3(p.x * cx + p.z * sx, p.y, p.z * cx - p.x * sx); p = vec3(p.x, p.y * cy - p.z * sy, p.y * sy + p.z * cy); p.y += uLift;
    gl_Position = vec4(p.xy * uView, 0., uDist - p.z);
  }`;
  const PLANE_F = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 outColor; uniform sampler2D uPic; uniform vec2 uSize; uniform float uShade;${EDGE_LINE}
  void main(){ vec4 c = texture(uPic, clamp(vUv, 0., 1.)); c.rgb *= 1. - uShade * cover(gl_FragCoord.xy / uSize); outColor = c; }`;
  const CUT = MIRROR + EDGE_LINE.replace("uniform float uReveal;", "uniform float uReveal; uniform vec2 uSize;"), CUT_ON = `${MIRROR_ON}
    alpha *= cover(gl_FragCoord.xy / uSize); if (alpha < .004) discard;`;

  const WIRE_F = `#version 300 es
  precision highp float; in vec3 vP; out vec4 outColor; uniform vec2 uSize, uSpan; uniform float uNow, uPower;${EDGE_LINE}
  void main(){ // krawędzie trójkątów bryły, widoczne tylko w pasie, który co sekundę schodzi z góry na dół
    float a = pow(fract((uSpan.y - vP.y) / (uSpan.y - uSpan.x) * .92 - uNow), 4.) * uPower * (1. - cover(gl_FragCoord.xy / uSize)); outColor = vec4(0., 0., 0., a);
  }`;
  function buildWire() { // każda krawędź raz
    return data.parts.map((p) => {
      const seen = new Set(), n = p.pos.length / 3, idx = [];
      for (let k = 0; k < p.idx.length; k += 3) for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) { const s = Math.min(p.idx[k + i], p.idx[k + j]), t = Math.max(p.idx[k + i], p.idx[k + j]), id = s * n + t; if (!seen.has(id)) { seen.add(id); idx.push(s, t); } }
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, p.pos, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, Uint32Array.from(idx), gl.STATIC_DRAW); gl.bindVertexArray(null); return { vao, count: idx.length };
    });
  }

  let R = null, W = 0, H = 0, dpr = 1, dead = false, ready = false; const pictures = {}, GRID = 96;
  function build() {
    R = { solid: makeProgram(gl, SOLID_V, solidF(CUT, CUT_ON)), parts: uploadMesh(gl, data), flares: buildFlares(gl, data, o.sparks), ground: makeProgram(gl, QUAD_V, GROUND), plane: makeProgram(gl, PLANE_V, PLANE_F), wire: o.wire > 0 ? { prog: makeProgram(gl, SOLID_V, WIRE_F), parts: buildWire() } : null, tex: {} };
    const grid = (n) => {
      const pts = new Float32Array((n + 1) * (n + 1) * 2), idx = new Uint16Array(n * n * 6);
      for (let y = 0, k = 0; y <= n; y++) for (let x = 0; x <= n; x++) { pts[k++] = x / n; pts[k++] = y / n; }
      for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k += 6) { const a = y * (n + 1) + x, b = a + n + 1; idx.set([a, a + 1, b, b, a + 1, b + 1], k); }
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
      return { vao, count: idx.length };
    };
    R.quad = grid(1); R.grid = grid(GRID);
    R.tex.none = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, R.tex.none); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    for (const name in pictures) {
      const t = (R.tex[name] = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pictures[name].img); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    gl.clearColor(0, 0, 0, 0);
  }

  // ---------- ruch ----------
  const reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let reduce = reduceQuery.matches, on = false, shown = 0, mirror = 0, a = null, b = null, time = 0;
  const mouse = [0, 0], eased = [0, 0], rgb = (h) => hexLinear(h).map((v) => Math.pow(v, 1 / 2.2));
  const expo = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2);
  const small = () => (W < 768 && H > W ? 0.8 : 1);

  function draw() {
    if (!R || !W) return;
    const cw = canvas.width, ch = canvas.height, k = small(); let u;
    gl.viewport(0, 0, cw, ch); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (o.contours || shown > 0) {
      u = R.ground.u; gl.useProgram(R.ground.pr); gl.bindVertexArray(R.quad.vao);
      gl.uniform1f(u.uReveal, shown); gl.uniform1f(u.uAspect, W / H); gl.uniform1f(u.uTime, 0.4 + time * o.contourSpeed); gl.uniform1f(u.uLine, (o.contourWidth * dpr) / 2); gl.uniform1f(u.uLines, o.contours ? 1 : 0);
      gl.uniform3fv(u.uLineColor, rgb(o.contourColor)); gl.uniform3fv(u.uStainA, rgb(o.stainColors[0])); gl.uniform3fv(u.uStainB, rgb(o.stainColors[1])); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }
    if (R.tex.base) {
      const dist = 3, tan = Math.tan(7.5 * DEG), full = 2 * dist * tan; u = R.plane.u; gl.useProgram(R.plane.pr); gl.bindVertexArray(R.grid.vao);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.tex.base); gl.uniform1i(u.uPic, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.tex.depth || R.tex.none); gl.uniform1i(u.uDepthMap, 1); gl.activeTexture(gl.TEXTURE0);
      gl.uniform2f(u.uPlane, (full * k * pictures.base.w) / pictures.base.h, full * k); gl.uniform1f(u.uLift, (-full * (1 - k)) / 2); gl.uniform2f(u.uView, H / W / tan, 1 / tan); gl.uniform1f(u.uDist, dist); gl.uniform1f(u.uDepth, R.tex.depth ? o.depth : 0);
      gl.uniform2f(u.uTurn, eased[0] * o.tilt, -eased[1] * o.tilt); gl.uniform2f(u.uSize, cw, ch); gl.uniform1f(u.uShade, o.shade); gl.uniform1f(u.uReveal, shown); gl.drawElements(gl.TRIANGLES, R.grid.count, gl.UNSIGNED_SHORT, 0);
    }
    const half = 1 / (o.size * k), dist = 7.6, model = modelMatrix(data, eased[0] * o.tiltSolid, -eased[1] * o.tiltSolid, 1, "view"), proj = cameraMatrix(dist, (half * W) / H, half);
    model[12] += o.x * k * 2 * half; model[13] += (o.y * k - (1 - k) / 2) * 2 * half;
    if (R.wire && shown < 1 && !reduce) {
      u = R.wire.prog.u; gl.useProgram(R.wire.prog.pr); gl.uniformMatrix4fv(u.uModel, false, model); gl.uniformMatrix4fv(u.uProj, false, proj); gl.uniform2f(u.uSize, cw, ch); gl.uniform2fv(u.uSpan, span);
      gl.uniform1f(u.uNow, time); gl.uniform1f(u.uPower, o.wire); gl.uniform1f(u.uReveal, shown);
      for (const p of R.wire.parts) { gl.bindVertexArray(p.vao); gl.drawElements(gl.LINES, p.count, gl.UNSIGNED_INT, 0); }
    }
    if (shown <= 0) { gl.bindVertexArray(null); return; }
    gl.enable(gl.DEPTH_TEST); u = R.solid.u; gl.useProgram(R.solid.pr);
    gl.uniformMatrix4fv(u.uModel, false, model); gl.uniformMatrix4fv(u.uProj, false, proj); gl.uniform3f(u.uEye, 0, 0, dist); gl.uniform1f(u.uMirror, mirror); gl.uniform1f(u.uTile, o.tile); gl.uniform2fv(u.uSpan, span); gl.uniform3fv(u.uCenter, o.tileCenter);
    gl.uniform1f(u.uReveal, shown); gl.uniform2f(u.uSize, cw, ch); drawMesh(gl, R.solid, R.parts, o.light, mirror >= 1);
    if (mirror > 0.01) {
      gl.disable(gl.DEPTH_TEST); u = R.flares.prog.u; gl.useProgram(R.flares.prog.pr); gl.bindVertexArray(R.flares.vao);
      gl.uniformMatrix4fv(u.uModel, false, model); gl.uniformMatrix4fv(u.uProj, false, proj); gl.uniform2f(u.uSize, (o.flare / half) * (H / W), o.flare / half);
      gl.uniform1f(u.uPower, Math.max(0, Math.min(1, shown * 2 - 1))); gl.uniform1f(u.uMirror, mirror); gl.uniform2fv(u.uSpan, span); gl.uniform1f(u.uCover, 0.8); gl.uniform1f(u.uGlint, o.glint);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, R.flares.count);
    }
    gl.bindVertexArray(null);
  }
  const span = spanY(data);

  let raf = 0, last = 0, visible = true;
  function frame(now) {
    raf = 0; if (dead || !R) return;
    const dt = Math.min(last ? now - last : 16.7, 100), follow = 1 - Math.exp((-0.025 * dt) / 10); last = now; time += dt / 1000;
    eased[0] += (mouse[0] - eased[0]) * follow; eased[1] += (mouse[1] - eased[1]) * follow;
    if (a) { const t = (now - a.at) / a.ms; shown = a.from + (a.to - a.from) * expo(t); if (t >= 1) a = null; }
    if (b) { const t = (now - b.at) / b.ms; mirror = b.from + (b.to - b.from) * expo(t); if (t >= 1) b = null; }
    draw();
    const alive = a || b || (R.wire && shown < 1) || (o.contours && o.contourSpeed) || Math.abs(mouse[0] - eased[0]) + Math.abs(mouse[1] - eased[1]) > 0.001;
    if (visible && !document.hidden && alive) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && R && ready && visible && !reduce && !dead && !document.hidden) raf = requestAnimationFrame(frame); }
  function layout() {
    if (dead || !ready) return; W = el.clientWidth; H = el.clientHeight; if (W < 2 || H < 2) return;
    dpr = Math.min(window.devicePixelRatio || 1, W < 768 ? 2 : 1.75); const w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    if (!gl) { paint(); return; }
    if (reduce) draw(); else wake();
  }
  function paint() { // zapas bez WebGL: hełm namalowany na płótnie wielkości zdjęcia
    const k = small(), side = Math.round(H * o.size * k * dpr * 1.05), s = Object.assign(document.createElement("canvas"), { width: side, height: side }), c = canvas.getContext("2d");
    c.clearRect(0, 0, canvas.width, canvas.height); if (!on) return;
    paintFlat(s, data, modelMatrix(data, 0, 0, 1), 1.05); c.drawImage(s, canvas.width / 2 + o.x * k * H * dpr - side / 2, canvas.height - H * k * dpr * (0.5 + o.y) - side / 2);
  }

  function toggle(want) {
    want = want == null ? !on : !!want; if (dead || want === on) return on; on = want; const now = performance.now();
    if (!gl || reduce || !R) { shown = mirror = on ? 1 : 0; layout(); }
    else { a = { from: shown, to: on ? 1 : 0, at: now, ms: on ? o.revealIn : o.revealOut }; b = { from: mirror, to: on ? 1 : 0, at: now, ms: o.mirrorTime }; wake(); }
    if (o.onChange) o.onChange(on);
    return on;
  }
  let typed = "", typedAt = 0;
  const onKey = (e) => {
    if (!o.word || e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest("input,textarea,select,[contenteditable]"))) return;
    const now = performance.now(); typed = (now - typedAt > 5000 ? "" : typed) + e.key.toLowerCase(); typedAt = now; typed = typed.slice(-o.word.length);
    if (typed === o.word.toLowerCase()) { typed = ""; toggle(); }
  };
  const onMove = (e) => { const r = el.getBoundingClientRect(); if (!r.width) return; mouse[0] = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)); mouse[1] = Math.max(-1, Math.min(1, 1 - ((e.clientY - r.top) / r.height) * 2)); wake(); };
  const trigger = typeof o.trigger === "string" ? document.querySelector(o.trigger) : o.trigger, onClick = () => toggle();
  if (typeof o.trigger === "string" && !trigger) console.warn(`mirrorShift: nie ma elementu ${o.trigger} (opcja trigger).`);

  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; R = null; }, onRestored = () => { if (dead) return; last = 0; build(); layout(); }, onVisibility = () => { last = 0; wake(); };
  const onReduce = () => { reduce = reduceQuery.matches; cancelAnimationFrame(raf); raf = 0; last = 0; a = b = null; shown = mirror = on ? 1 : 0; layout(); };
  let ro = null, io = null;
  const toImage = async (src) => { let img = src; if (typeof src === "string") { img = new Image(); if (/^https?:/.test(src)) img.crossOrigin = "anonymous"; img.src = src; } if (img instanceof HTMLImageElement) { await img.decode(); return { img, w: img.naturalWidth, h: img.naturalHeight }; } return { img, w: img.width, h: img.height }; };
  async function start() {
    if (gl) {
      for (const name of ["base", "depth"]) if (media[name]) try { pictures[name] = await toImage(media[name]); } catch (e) { console.warn(`mirrorShift: nie udało się wczytać zdjęcia (${name}).`); }
      if (dead) return;
      try { build(); } catch (e) {
        const spare = canvas.cloneNode(); console.warn(/insecure|tainted|cross-origin|SecurityError/i.test(e.name + e.message) ? "mirrorShift: przeglądarka nie pozwala użyć tego zdjęcia w WebGL. Wstaw je jako data URI albo włącz CORS." : e.message);
        for (const n in pictures) delete pictures[n]; R = null; // zdjęcie zostaje w HTML, sama bryła dalej działa
        try { build(); } catch (e2) { gl = null; } if (!gl) { el.insertBefore(spare, el.firstChild); }
      }
    }
    if (dead) return;
    if (pictures.base) el.classList.add("mrs-live");
    const img = pick("base"); el.insertBefore(canvas, img ? img.nextSibling : el.firstChild);
    ready = true; canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
    ro = new ResizeObserver(layout); ro.observe(el); io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; wake(); }); io.observe(el);
    layout();
    if (on) { on = false; toggle(true); }
  }
  window.addEventListener("pointermove", onMove, { passive: true }); document.addEventListener("keydown", onKey); document.addEventListener("visibilitychange", onVisibility);
  if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce); if (trigger) trigger.addEventListener("click", onClick);
  start();

  return {
    toggle, get active() { return on; },
    destroy() {
      if (dead) return; dead = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (io) io.disconnect();
      window.removeEventListener("pointermove", onMove); document.removeEventListener("keydown", onKey); document.removeEventListener("visibilitychange", onVisibility);
      if (reduceQuery.removeEventListener) reduceQuery.removeEventListener("change", onReduce); if (trigger) trigger.removeEventListener("click", onClick);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      canvas.remove(); el.classList.remove("mrs-root", "mrs-live");
      const st = document.getElementById("mrs-style"); if (st && (st.dataset.uses = String(Number(st.dataset.uses) - 1)) === "0") st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { mirrorShift };
```

---

## Animacja 21: Bryła w napisie do obracania

**Co znajduje się na animacji:** Na stronie błędu 404 zero zastępuje kask 3D, który sam powoli się kręci między dwiema wielkimi cyframi. Można go złapać i obrócić myszą, a po puszczeniu jeszcze chwilę jedzie rozpędem.

**Jak to jest zrobione:** Bryła i dwa płaskie znaki są w jednej scenie. Przeciąganie obraca kamerę wokół środka, a znaki zawsze odwracają się przodem do niej, więc wygląda to, jakby kręciła się tylko bryła. Zmiana wzoru idzie granicą z góry na dół w trakcie pełnego obrotu.

**Gdzie pasuje:** Hero, Ilustracje i ikony

**Parametry odczytane z oryginału:** Własny obrót ok. 0,25 radiana na sekundę (pełny obrót w ok. 25 s), pochylenie za myszą do 21 stopni w pionie i 10,5 w poziomie. Obrót tylko w poziomie, wygładzanie 0,05. Zmiana wzoru 2 s, expo.inOut, z pełnym obrotem na krzywej back.inOut. Tło #282C20, znaki #D2FF00.

**Gotowy komponent:** `bryla-w-napisie.js` (jeden plik, bez zależności).

**Użycie:**

```html
<h1 id="ton" style="margin:0;text-align:center;font:900 30vw/1 'Arial Black',sans-serif;color:#e8590c;background:#141414">T<span data-solid>O</span>N</h1>
<button id="lustro">Lustro</button>
<script src="bryla-w-napisie.js"></script>
<script>
  const ton = solidWord(document.getElementById("ton"));
  document.getElementById("lustro").onclick = () => ton.toggle();
</script>
```

**Kod pliku `bryla-w-napisie.js`:**

```js
/**
 * Bryła w napisie
 * Litera O w wielkim napisie zamieniona na bryłę 3D: sama powoli się kręci, można ją złapać i obrócić, a na żądanie obrasta lustrem.
 *
 * Użycie:
 *   <h1 id="ton" style="margin:0;text-align:center;font:900 30vw/1 'Arial Black',sans-serif;color:#e8590c;background:#141414">T<span data-solid>O</span>N</h1>
 *   <button id="lustro">Lustro</button>
 *   <script src="bryla-w-napisie.js"></script>
 *   <script>
 *     const ton = solidWord(document.getElementById("ton"));
 *     document.getElementById("lustro").onclick = () => ton.toggle();
 *   </script>
 *
 * Mechanizm: litery zostają zwykłym tekstem, a w miejscu elementu data-solid leży przezroczyste płótno z bryłą, większą od liter,
 * która lekko na nie zachodzi. Przeciąganie w poziomie obraca bryłę, po puszczeniu jedzie jeszcze rozpędem. Odbicia stoją w miejscu,
 * jak lampy w studiu. toggle() prowadzi z góry na dół granicę, za którą powierzchnia zmienia się w lustrzane kafelki z błyskami,
 * a bryła robi w tym czasie jeden pełny obrót i wraca przodem do widza.
 *
 * Własna bryła (opcja mesh): { parts: [ { positions: [x,y,z,...], normals: [...], indices: [...], material: "copper" }, ... ] }.
 * - normals i indices można pominąć. material to "copper", "brass", "steel", "glass", "rubber" albo { color, dark, rough, grain, metal }.
 * - Oś y w górę, przód w stronę +z. Rozmiar i środek dopasowują się same (środek obrotu można podać w opcji center).
 * - tiles: true albo false przy części mówi, czy obrasta kafelkami (domyślnie copper i steel). ao (opcja): zacienienie 0 do 255 na wierzchołek.
 * - Bez mesh rysowany jest prosty hełm z brył obrotowych.
 *
 * Wymagania i zachowanie:
 * - Najlepiej wygląda słowo symetryczne, z jednakową liczbą liter po bokach (TON, SOS, DOM, KOT). Litera w data-solid zostaje w tekście,
 *   więc czytniki ekranu czytają całe słowo. Krój, wielkość i kolor liter ustawiasz w CSS nagłówka.
 * - Płótno jest ok. 2,4 raza większe od bryły, żeby zmieściły się promienie błysków. Nie łapie kliknięć i nie rozpycha strony.
 * - Przeciąganie działa na całym nagłówku (albo na elemencie z opcji area), także palcem. Przewijanie strony zostaje normalne.
 * - Klawiatura: gdy nagłówek ma tabindex="0", strzałki w lewo i w prawo obracają bryłę.
 * - Bez WebGL2 bryła jest namalowana raz na zwykłym płótnie. Przy „ogranicz ruch” stoi, a toggle() zmienia powierzchnię od razu.
 *
 * Zwraca: { toggle(true albo false), spin(stopnie), destroy() }.
 * Zależności: brak. Jeden plik.
 */
function solidWord(el, options) {
  const o = Object.assign(
    {
      mesh: null, // własna bryła, opis wyżej
      center: null, // [x, y, z] środka obrotu w układzie siatki (domyślnie środek bryły)
      size: 1.56, // średnica bryły w wielkościach pisma (em)
      slot: 0.56, // szerokość miejsca po literze O w em: mniejsza niż bryła, żeby zachodziła na sąsiednie litery
      area: null, // element albo selektor, na którym można przeciągać (domyślnie cały nagłówek)
      startYaw: 24, // obrót na starcie w stopniach
      spin: 0.25, // samoczynny obrót w radianach na sekundę
      tiltX: 21, // pochylenie za myszą w pionie, w stopniach
      tiltY: 10.5, // obrót za myszą w poziomie, w stopniach
      dragSpeed: 0.4, // stopnie obrotu na 1 px przeciągania
      dragEase: 0.05, // miękkość rozpędu na 1/60 s
      light: 1.25, // jasność odbić
      tile: 0.1, // wielkość kafelka w radianach
      sparks: 26, // ile punktów może błysnąć (naraz widać jeden lub dwa)
      glint: 0.9, // jak dokładnie punkt musi patrzeć na widza, żeby błysnąć (0 do 1)
      tileCenter: [0, 0, 0], // środek kopuły w układzie siatki: wokół niego układają się rzędy kafelków
      flare: 1.35, // zasięg promieni względem promienia bryły
      duration: 2000, // czas zmiany w lustro
    },
    options || {}
  );
  const slot = el && el.querySelector("[data-solid]");
  if (!slot) { console.warn("solidWord: w nagłówku musi być element z atrybutem data-solid w miejscu litery, np. T<span data-solid>O</span>N."); return null; }

  let style = document.getElementById("slw-style");
  if (!style) {
    style = document.createElement("style"); style.id = "slw-style";
    style.textContent = `:where(.slw-root){cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}
:where(.slw-root:active){cursor:grabbing}
:where(.slw-slot){position:relative;display:inline-block;text-align:center;color:transparent;-webkit-text-fill-color:transparent;letter-spacing:0}
:where(.slw-canvas){position:absolute;left:50%;top:50%;pointer-events:none}`;
    document.head.insertBefore(style, document.head.firstChild);
  }
  style.dataset.uses = String(Number(style.dataset.uses || 0) + 1);
  const area = (typeof o.area === "string" ? document.querySelector(o.area) : o.area) || el;
  area.classList.add("slw-root"); slot.classList.add("slw-slot"); slot.style.width = o.slot + "em";

  // ---------- bryła: dane siatki ----------
  const DEG = Math.PI / 180;
  const SKIN = { // gotowe materiały; w części siatki można podać własny obiekt z tymi samymi polami
    copper: { color: "#e8957c", dark: "#a05a42", rough: 0.1, grain: 1, metal: 1 },
    brass: { color: "#e6bf7c", dark: "#7d6236", rough: 0.12, grain: 0.95, metal: 1 },
    steel: { color: "#dfe3e6", dark: "#8a9094", rough: 0.12, grain: 0.2, metal: 1 },
    glass: { color: "#0e1719", dark: "#0b1214", rough: 0.01, grain: 0, metal: 0 },
    rubber: { color: "#2a2b2c", dark: "#1a1a1b", rough: 0.6, grain: 0, metal: 0, gloss: 0.12 },
  };
  function spareMesh() { // prosty hełm z brył obrotowych: działa od razu, zanim podasz własną siatkę
    const lathe = (profile, turn, move, material, n = 72) => { // profil [promień, wysokość] obrócony wokół osi
      const positions = [], indices = [], m = profile.length;
      for (let i = 0; i <= n; i++) for (const [r, h] of profile) { const a = (i / n) * Math.PI * 2, p = turn([Math.cos(a) * r, h, Math.sin(a) * r]); positions.push(p[0] + move[0], p[1] + move[1], p[2] + move[2]); }
      for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; indices.push(a, a + 1, b, b, a + 1, b + 1); }
      return { positions, indices, material };
    };
    const up = (p) => p, front = (p) => [p[0], -p[2], p[1]], side = (s) => (p) => [p[1] * s, p[0] * s, p[2]];
    const arc = (r, from, to, k, cy = 0, cr = 0) => Array.from({ length: k + 1 }, (_, i) => { const a = (from + ((to - from) * i) / k) * DEG; return [cr + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    const ring = (r, t, h) => arc(t, 180, -180, 18, h, r);
    return { parts: [
      lathe(arc(1, 90, -52, 40), up, [0, 0, 0], "copper"), lathe([[0.66, -0.82], [0.72, -0.98], [0.98, -1.2], [1.14, -1.42], [1.18, -1.5]], up, [0, 0, 0], "copper"),
      lathe(ring(0.7, 0.08, -0.82), up, [0, 0, 0], "brass"), lathe(ring(0.74, 0.07, -0.97), up, [0, 0, 0], "brass"), lathe(ring(1.18, 0.05, -1.5), up, [0, 0, 0], "brass"), lathe([[0, -1.47], [1.17, -1.5]], up, [0, 0, 0], "rubber"),
      lathe(ring(0.47, 0.08, 1.0), front, [0, 0, 0], "brass"), lathe([[0.5, 0.8], [0.5, 1.0]], front, [0, 0, 0], "copper"), lathe(arc(1.0, 90, 63, 14, 0.06), front, [0, 0, 0], "glass"),
      ...[1, -1].flatMap((s) => [lathe(ring(0.28, 0.06, 1.04), side(s), [0, 0, 0], "brass"), lathe(arc(1.06, 90, 74, 8), side(s), [0, 0, 0], "glass")]),
    ] };
  }
  const hexLinear = (h) => { let s = h.replace("#", ""); if (s.length === 3) s = s.replace(/./g, "$&$&"); const n = parseInt(s, 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.pow(v / 255, 2.2)); };
  function readMesh(mesh, center) { // jednolity zapis: środek w zerze, promień 1
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    const parts = mesh.parts.map((p) => {
      const pos = p.positions instanceof Float32Array ? p.positions : Float32Array.from(p.positions), n = pos.length / 3;
      const idx = p.indices ? Uint32Array.from(p.indices) : Uint32Array.from({ length: n }, (_, i) => i);
      let nor = p.normals ? Float32Array.from(p.normals) : null;
      if (!nor) { // normalne liczone z trójkątów, zawsze na zewnątrz bryły
        nor = new Float32Array(pos.length);
        for (let k = 0; k < idx.length; k += 3) {
          const [a, b, c] = [idx[k] * 3, idx[k + 1] * 3, idx[k + 2] * 3], u = [0, 1, 2].map((q) => pos[b + q] - pos[a + q]), v = [0, 1, 2].map((q) => pos[c + q] - pos[a + q]);
          const f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          for (const q of [a, b, c]) for (let j = 0; j < 3; j++) nor[q + j] += f[j];
        }
      }
      for (let i = 0; i < pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], pos[i]); hi[i % 3] = Math.max(hi[i % 3], pos[i]); }
      const skin = typeof p.material === "object" ? Object.assign({}, SKIN.copper, p.material) : SKIN[p.material] || SKIN.copper;
      return { pos, nor, idx, ao: p.ao || null, skin, tiles: p.tiles != null ? p.tiles : p.material === "copper" || p.material === "steel" };
    });
    const mid = center || lo.map((v, i) => (v + hi[i]) / 2);
    let r = 0;
    for (const p of parts) for (let i = 0; i < p.pos.length; i += 3) r = Math.max(r, Math.hypot(p.pos[i] - mid[0], p.pos[i + 1] - mid[1], p.pos[i + 2] - mid[2]));
    return { parts, mid, radius: r };
  }

  // ---------- bryła: shadery ----------
  // Metal odbija wymyślone studio: jasne prostokątne lampy na prawie czarnym tle, policzone wzorem zamiast zdjęcia otoczenia
  const SOLID_V = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in float aAo;
  uniform mat4 uModel, uProj; uniform vec3 uEye;
  out vec3 vN, vNo, vP, vV; out float vAo;
  void main(){ vec4 w = uModel * vec4(aPos, 1.); vP = aPos; vNo = aNor; vN = mat3(uModel) * aNor; vV = uEye - w.xyz; vAo = aAo; gl_Position = uProj * w; }`;
  const STUDIO = `
  float hash3(vec3 p){ p = fract(p * vec3(.1031, .103, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float cloud(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  // gładki szum gradientowy i jego suma w kilku skalach: miękki, drobny nalot bez kanciastych plam
  vec3 dir3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx) * 2. - 1.; }
  float silk(vec3 p){ vec3 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.); vec2 e = vec2(0., 1.);
    return mix(mix(mix(dot(dir3(i), f), dot(dir3(i + e.yxx), f - e.yxx), u.x), mix(dot(dir3(i + e.xyx), f - e.xyx), dot(dir3(i + e.yyx), f - e.yyx), u.x), u.y),
               mix(mix(dot(dir3(i + e.xxy), f - e.xxy), dot(dir3(i + e.yxy), f - e.yxy), u.x), mix(dot(dir3(i + e.xyy), f - e.xyy), dot(dir3(i + 1.), f - 1.), u.x), u.y), u.z); }
  float haze(vec3 p, float keep, float blur){ // blur gasi skale drobniejsze niż piksel, żeby mała bryła nie migotała
    float s = 0., a = 1., t = 0.; for (int k = 0; k < 5; k++) { s += silk(p) * a * (1. - smoothstep(.25, .7, blur)); t += a; a *= keep; p = p * 2.03 + 11.7; blur *= 2.03; } return .5 + s / t * .95; }
  float lamp(vec3 r, vec3 c, vec2 half_, float soft){ // prostokątna lampa widziana w kierunku c; szorstki metal rozmywa jej brzeg
    c = normalize(c); float d = dot(r, c); if (d <= .02) return 0.;
    vec3 u = normalize(cross(vec3(0., 1., .001), c)), v = cross(c, u);
    vec2 q = abs(vec2(dot(r, u), dot(r, v)) / d) - half_;
    vec2 s = 1. - smoothstep(vec2(-soft), vec2(soft), q); // szeroka, rozmyta plama jest odpowiednio słabsza
    return s.x * s.y * min(1., (half_.x + .03) / (soft * .75 + .03)) * min(1., (half_.y + .06) / (soft * .6 + .06));
  }
  vec3 studio(vec3 r, float rough){
    float s = .012 + rough * 1.35;
    vec3 c = mix(vec3(.05, .046, .044), vec3(.1, .1, .104), smoothstep(-.2, .9, r.y)) + vec3(.2, .1, .05) * smoothstep(.0, -.9, r.y);
    c += vec3(1., .93, .86) * 7. * lamp(r, vec3(-.84, .2, .5), vec2(.16, .6), s);
    c += vec3(.94, .97, 1.) * 6.2 * lamp(r, vec3(.88, .1, .46), vec2(.14, .66), s);
    c += vec3(1., .97, .94) * 2. * lamp(r, vec3(-.12, .82, .56), vec2(.34, .1), s);
    c += vec3(1.) * 6. * lamp(r, vec3(.05, .56, -.83), vec2(.62, .13), s * .8);
    c += vec3(1., .72, .5) * 1.7 * lamp(r, vec3(.05, -.74, .67), vec2(.62, .12), s);
    c += vec3(1.) * 3.2 * lamp(r, vec3(.3, .02, .95), vec2(.035, .2), s);
    return c;
  }
  vec3 film(vec3 x){ x = max(x, 0.); x = mix(x, vec3(dot(x, vec3(.3, .45, .25))), smoothstep(.7, 4.5, max(x.r, x.g)) * .42); return pow(clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }`;
  const solidF = (declare, inject) => `#version 300 es
  precision highp float;
  in vec3 vN, vNo, vP, vV; in float vAo; out vec4 outColor;
  uniform vec3 uColor, uDark; uniform float uRough, uGrain, uMetal, uLight, uGloss;
  ${STUDIO}
  ${declare}
  void main(){
    vec3 n = normalize(vN), v = normalize(vV); if (dot(n, v) < 0.) n = -n;
    vec3 p = vP; float spots = 0., rough = uRough;
    if (uGrain > 0.) { // nalot i ręcznie klepana blacha
      float blur = length(fwidth(p)), big = haze(p * 2.6 + 4., .62, blur * 2.6), fine = haze(p * 9. + 9., .7, blur * 9.), v = big * .55 + fine * .45;
      spots = (1. - smoothstep(.34, .6, v)) * .95 * uGrain;
      n = normalize(n + vec3(silk(p * 4.6), silk(p * 4.6 + 19.), silk(p * 4.6 + 37.)) * .035 * uGrain);
      rough += (big * big * .7 + (fine - .5) * .16) * uGrain;
    }
    vec3 base = mix(uColor, uDark, spots);
    vec3 r = reflect(-v, n); float grazing = pow(1. - max(dot(n, v), 0.), 5.);
    vec3 shine = studio(r, rough);
    vec3 c = mix(base * .5 + shine * mix(.045, .75, grazing) * uGloss, shine * mix(base, vec3(1.), grazing * .85), uMetal);
    float open = smoothstep(.12, .82, vAo); // w zagłębieniach ciemniej, a metal odbija tam sam siebie, więc cieplej
    c *= mix(mix(vec3(.14), vec3(.42, .2, .13), uMetal), vec3(1.), open) * uLight;
    vec3 look = film(c); float alpha = 1.;
    ${inject}
    outColor = vec4(look * alpha, alpha);
  }`;

  function makeProgram(gl, vert, frag) {
    const pr = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("solidWord: " + gl.getShaderInfoLog(s));
      gl.attachShader(pr, s);
    }
    gl.linkProgram(pr);
    const u = {}, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(pr, i).name; u[name] = gl.getUniformLocation(pr, name); }
    return { pr, u };
  }
  function uploadMesh(gl, data) {
    return data.parts.map((p) => {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const buf = (loc, size, type, norm, arr) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, norm, 0, 0); };
      buf(0, 3, gl.FLOAT, false, p.pos); buf(1, 3, gl.FLOAT, false, p.nor);
      if (p.ao) buf(2, 1, gl.UNSIGNED_BYTE, true, p.ao instanceof Uint8Array ? p.ao : Uint8Array.from(p.ao)); else { gl.disableVertexAttribArray(2); gl.vertexAttrib1f(2, 1); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, p.idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { vao, count: p.idx.length, skin: p.skin, color: hexLinear(p.skin.color), dark: hexLinear(p.skin.dark), tiles: p.tiles };
    });
  }
  function drawMesh(gl, prog, parts, light, covered) { // covered: kafelki zakryły już metal, więc nalotu nie trzeba liczyć
    for (const p of parts) {
      const u = prog.u;
      gl.uniform3fv(u.uColor, p.color); gl.uniform3fv(u.uDark, p.dark); gl.uniform1f(u.uRough, p.skin.rough); gl.uniform1f(u.uGrain, covered && p.tiles ? 0 : p.skin.grain); gl.uniform1f(u.uMetal, p.skin.metal); gl.uniform1f(u.uLight, light); gl.uniform1f(u.uGloss, p.skin.gloss == null ? 1 : p.skin.gloss);
      if (u.uTiled) gl.uniform1f(u.uTiled, p.tiles ? 1 : 0);
      gl.bindVertexArray(p.vao); gl.vertexAttrib1f(2, 1);
      gl.drawElements(gl.TRIANGLES, p.count, gl.UNSIGNED_INT, 0);
    }
    gl.bindVertexArray(null);
  }
  // obrót: najpierw pochylenie (x), potem obrót wokół pionu (y); order "view" odwraca kolejność (pochylenie względem widza)
  function modelMatrix(data, yaw, pitch, size, order) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), k = size / data.radius, m = data.mid;
    const r = order === "view" ? [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy] : [cy, 0, -sy, sy * sx, cx, cy * sx, sy * cx, -sx, cy * cx];
    const t = [0, 1, 2].map((i) => -k * (r[i] * m[0] + r[3 + i] * m[1] + r[6 + i] * m[2]));
    return new Float32Array([r[0] * k, r[1] * k, r[2] * k, 0, r[3] * k, r[4] * k, r[5] * k, 0, r[6] * k, r[7] * k, r[8] * k, 0, t[0], t[1], t[2], 1]);
  }
  // kamera na osi z w odległości dist, halfW i halfH to połowa kadru w płaszczyźnie środka bryły
  function cameraMatrix(dist, halfW, halfH) { const n = dist * 0.3, f = dist * 2.5; return new Float32Array([dist / halfW, 0, 0, 0, 0, dist / halfH, 0, 0, 0, 0, -(f + n) / (f - n), -1, 0, 0, (-(f + n) / (f - n)) * -dist + (-2 * f * n) / (f - n), dist]); }
  // bez WebGL: ta sama bryła namalowana raz, trójkąt po trójkącie, na zwykłym płótnie
  function paintFlat(canvas, data, model, half) {
    const c = canvas.getContext("2d"), w = canvas.width, h = canvas.height, list = [];
    if (!c) return;
    c.clearRect(0, 0, w, h);
    const at = (a, i, t) => [0, 1, 2].map((k) => model[k] * a[i] + model[4 + k] * a[i + 1] + model[8 + k] * a[i + 2] + (t ? model[12 + k] : 0));
    for (const p of data.parts) for (let k = 0; k < p.idx.length; k += 3) {
      const q = [0, 1, 2].map((j) => at(p.pos, p.idx[k + j] * 3, true)), n = at(p.nor, p.idx[k] * 3), l = Math.hypot(...n) || 1;
      list.push({ q, n: n.map((v) => v / l), z: q[0][2] + q[1][2] + q[2][2], skin: p.skin });
    }
    list.sort((a, b) => a.z - b.z);
    const rgb = (s) => { const v = parseInt(s.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
    for (const { q, n, skin } of list) {
      if (n[2] < -0.1) continue;
      const soft = Math.max(0, n[0] * -0.5 + n[1] * 0.6 + n[2] * 0.62), hard = Math.pow(Math.max(0, n[0] * -0.42 + n[1] * 0.4 + n[2] * 0.82), 24), col = rgb(skin.color).map((v) => Math.min(255, v * (0.14 + soft * 0.75) + hard * 190));
      c.fillStyle = c.strokeStyle = `rgb(${col.map(Math.round)})`; c.beginPath();
      q.forEach((v, i) => c[i ? "lineTo" : "moveTo"](w / 2 + (v[0] / half) * (w / 2), h / 2 - (v[1] / half) * (w / 2))); c.closePath(); c.fill(); c.stroke();
    }
  }
  // ---------- lustrzane kafelki i błyski ----------
  // Kafelki układają się w rzędy po szerokości geograficznej bryły. Każdy ma jedną płaską normalną, więc odbija jeden kolor.
  const MIRROR = `
  uniform mat4 uModel; uniform float uTiled, uMirror, uTile; uniform vec2 uSpan; uniform vec3 uCenter; uniform float uNow;
  vec3 pearl(vec2 q){ // odbicie zależne od kierunku kafelka: grafitowy środek, perłowe brzegi z różem, turkusem i fioletem
    float r = length(q), a = atan(q.y, q.x);
    vec3 c = mix(vec3(.13, .18, .215), vec3(.44, .52, .57), smoothstep(.22, .78, r));
    c = mix(c, vec3(.80, .85, .90), smoothstep(.66, 1., r) * .8);
    c = mix(c, vec3(.42, .97, .98), smoothstep(.72, .95, sin(a * 2. + 5.6 + r * 5.)) * smoothstep(.55, .86, r) * .8);
    c = mix(c, vec3(1., .47, .88), smoothstep(.86, .98, sin(a * 3. + 1.2 - r * 7.)) * smoothstep(.56, .88, r) * .8);
    c = mix(c, vec3(.60, .52, .98), smoothstep(.88, .98, sin(a * 3. + 3.9 + r * 4.)) * smoothstep(.6, .9, r) * .7);
    return c;
  }
  vec4 tiles(vec3 smoothN){ // rgb kafelka, w = 1 na fudze
    vec3 q = vP - uCenter, dir = normalize(q), sn = normalize(smoothN);
    float lon = atan(q.x, q.z), rows, count, mid; bool ball = dot(dir, sn) > .86;
    float across = ball ? asin(clamp(dir.y, -1., 1.)) / uTile : q.y / (uTile * .8);
    rows = floor(across); mid = (rows + .5) * uTile;
    count = ball ? max(5., floor(6.2831853 * cos(mid) / uTile + .5)) : 44.;
    float shift = hash3(vec3(rows, 3.7, ball ? 1. : 2.)), col = lon / 6.2831853 * count + shift, id = floor(col);
    float wob = (hash3(vec3(rows, id, 9.1)) - .5) * .16; // kafelki kładzione ręką, nie co do milimetra
    vec2 f = vec2(col - id, across - rows); f.y += (f.x - .5) * wob;
    float lonC = (id + .5 - shift) / count * 6.2831853, cl = cos(mid);
    vec3 flatN = ball ? sn + vec3(sin(lonC) * cl, sin(mid), cos(lonC) * cl) - dir
                      : sn + (vec3(sin(lonC), 0., cos(lonC)) - vec3(sin(lon), 0., cos(lon))) * length(sn.xz);
    vec3 rnd = vec3(hash3(vec3(rows, id, 1.3)), hash3(vec3(rows, id, 5.1)), hash3(vec3(rows, id, 7.7))) - .5;
    vec3 n = normalize(mat3(uModel) * (flatN + rnd * .13));
    vec3 v = normalize(vV), r = reflect(-v, n);
    vec3 shine = studio(r, .05); float lum = dot(shine, vec3(.3, .55, .15));
    vec3 c = max(pearl(n.xy + rnd.xy * .16), vec3(0., .114, .144)) * (.74 + rnd.x * .34 + min(lum, 6.) * .26);
    c += smoothstep(1.6, 4.5, lum) * .7;
    vec2 size = vec2(ball ? cl * 6.2831853 / count : uTile, uTile), w = vec2(fwidth(lon) / 6.2831853 * count, fwidth(across));
    w.x = min(w.x, .5);
    vec2 edge = min(f, 1. - f), gap = vec2(.045 * uTile / size.x, .045);
    vec2 g = clamp((gap - edge) / max(w, 1e-4) + .5, 0., 1.);
    return vec4(min(c, 1.), max(g.x, g.y) * .92);
  }`;
  const MIRROR_ON = `
    if (uTiled > .5 && uMirror > 0.) { // granica schodzi z góry na dół w układzie samej bryły
      float h = (vP.y - uSpan.x) / (uSpan.y - uSpan.x) + sin((vP.x - uCenter.x) * 1.6) * sin(uMirror * 3.14159) * .04;
      float on = clamp((h - 1.03 + uMirror * 1.06) / max(fwidth(h), 1e-4) + .5, 0., 1.);
      vec4 t = tiles(vNo); look = mix(look, mix(t.rgb, vec3(.97, .98, 1.), t.w) * mix(.4, 1., smoothstep(.1, .7, vAo)), on);
    }`;
  const FLARE_V = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 aQuad; layout(location=1) in vec3 aAt; layout(location=2) in vec3 aDir; layout(location=3) in float aRnd;
  uniform mat4 uModel, uProj; uniform vec2 uSize; uniform float uPower, uMirror; uniform vec2 uSpan; uniform float uGlint; out vec2 vQ; out float vA;
  void main(){
    vec3 n = normalize(mat3(uModel) * aDir); vQ = aQuad; float h = (aAt.y - uSpan.x) / (uSpan.y - uSpan.x);
    vA = smoothstep(uGlint, uGlint + .05, n.z) * .95 * uPower * smoothstep(1. - h, 1.08 - h, uMirror);
    gl_Position = uProj * (uModel * vec4(aAt, 1.)); gl_Position.xy += aQuad * uSize * (.5 + aRnd * .5) * gl_Position.w; gl_Position.z = 0.;
    if (vA < .004) gl_Position = vec4(2., 2., 2., 1.);
  }`;
  const FLARE_F = `#version 300 es
  precision highp float; in vec2 vQ; in float vA; out vec4 outColor; uniform float uCover;
  vec4 ray(vec2 d){ // promień z rozszczepieniem barw: błękit, turkus, róż
    float side = dot(vQ, d), a = abs(side), w = abs(vQ.x * d.y - vQ.y * d.x);
    float k = exp(-w * w / (.00016 + a * .0002)) * (1. - smoothstep(.25, 1., a)) + exp(-w * w / .0022) * (1. - smoothstep(.1, .8, a)) * .22;
    vec3 warm = mix(vec3(.25, .85, .85), vec3(.96, .28, .72), smoothstep(.36, .5, a)), cool = mix(vec3(.16, .42, .95), vec3(.96, .34, .74), smoothstep(.5, .62, a));
    vec3 c = side > 0. ? cool : warm; c = mix(c, vec3(.35, .5, .9), smoothstep(.62, .8, a)); c = mix(vec3(1.), c, smoothstep(.06, .16, a));
    return vec4(c, 1.) * k;
  }
  void main(){
    float r = length(vQ); if (r > 1.) discard;
    vec4 c = ray(vec2(0., 1.)) + ray(vec2(.866, .5)) + ray(vec2(-.866, .5));
    float a = atan(vQ.y, vQ.x), fine = pow(abs(sin(a * 5.5 + .6)) * abs(cos(a * 3. - 1.)), 26.) * (1. - smoothstep(.05, .52, r)) * .55; // cienkie białe igły
    c += vec4(1.) * (fine + exp(-r * r * 210.) * 1.3 + exp(-r * 15.) * .75 + exp(-r * 6.) * .1);
    float k = min(max(max(c.r, c.g), max(c.b, c.a)), 1.);
    c.rgb = min(c.rgb, vec3(1.)); outColor = vec4(c.rgb, min(c.a, 1.) * uCover) * vA;
  }`;
  function sparkPoints(data, n) { // punkty możliwie daleko od siebie na częściach z kafelkami
    const all = [];
    for (const p of data.parts) if (p.tiles) for (let i = 0; i < p.pos.length; i += 9) all.push([p.pos[i], p.pos[i + 1], p.pos[i + 2], p.nor[i], p.nor[i + 1], p.nor[i + 2]]);
    if (!all.length) return new Float32Array(0);
    const far = all.map(() => 1e9), out = []; let at = Math.floor(all.length * 0.37);
    for (let k = 0; k < n; k++) {
      const s = all[at]; out.push(...s, (Math.sin(k * 91.7 + 2) * 43758.5) % 1 * 0.5 + 0.5); let best = -1;
      all.forEach((q, i) => { far[i] = Math.min(far[i], (q[0] - s[0]) ** 2 + (q[1] - s[1]) ** 2 + (q[2] - s[2]) ** 2); if (far[i] > best) { best = far[i]; at = i; } });
    }
    return new Float32Array(out);
  }
  function buildFlares(gl, data, n) {
    const pts = sparkPoints(data, n), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    for (const [loc, size, off] of [[1, 3, 0], [2, 3, 12], [3, 1, 24]]) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 28, off); gl.vertexAttribDivisor(loc, 1); }
    gl.bindVertexArray(null);
    return { prog: makeProgram(gl, FLARE_V, FLARE_F), vao, count: pts.length / 7 };
  }
  function spanY(data) { let a = 1e9, b = -1e9; for (const p of data.parts) if (p.tiles) for (let i = 1; i < p.pos.length; i += 3) { a = Math.min(a, p.pos[i]); b = Math.max(b, p.pos[i]); } return [a, b]; }
  let data;
  try { data = readMesh(o.mesh || spareMesh(), o.center); } catch (e) { console.warn("solidWord: nie rozumiem opcji mesh (potrzebne parts z tablicą positions). Rysuję prosty hełm."); data = readMesh(spareMesh()); }

  const canvas = document.createElement("canvas"); canvas.className = "slw-canvas"; canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { maxWidth: "none", maxHeight: "none", border: "0", margin: "0", padding: "0" });
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" });
  slot.appendChild(canvas);
  const reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let reduce = reduceQuery.matches, dead = false, R = null, side = 0;
  const ROOM = 2.4, DIST = 6.3, span = spanY(data);

  function build() {
    R = { solid: makeProgram(gl, SOLID_V, solidF(MIRROR, MIRROR_ON)), parts: uploadMesh(gl, data), flares: buildFlares(gl, data, o.sparks) };
    gl.clearColor(0, 0, 0, 0);
  }
  if (gl) try { build(); } catch (e) { console.warn(e.message); R = null; }

  // ---------- ruch ----------
  let yaw = o.startYaw * DEG, push = 0, turn = 0, mirror = 0, tween = null, lit = false;
  const mouse = [0, 0], tilt = [0, 0];
  const expo = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2);
  const back = (t) => { const s = 1.70158 * 1.525; return t < 0.5 ? (Math.pow(2 * t, 2) * ((s + 1) * 2 * t - s)) / 2 : (Math.pow(2 * t - 2, 2) * ((s + 1) * (2 * t - 2) + s) + 2) / 2; };

  function layout() {
    if (dead) return;
    const cs = getComputedStyle(slot), em = parseFloat(cs.fontSize) || 16, css = em * o.size * ROOM;
    // środek bryły w środku wysokości liter, a nie w środku wiersza
    const pen = document.createElement("canvas").getContext("2d"); pen.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = pen.measureText("O"), drop = m.fontBoundingBoxAscent != null ? (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 : 0;
    canvas.style.width = canvas.style.height = css + "px"; canvas.style.transform = `translate(-50%,-50%) translateY(${drop}px)`;
    const px = Math.max(32, Math.min(2200, Math.round(css * Math.min(window.devicePixelRatio || 1, 2))));
    if (px !== side) { side = px; canvas.width = canvas.height = px; if (!gl) paintFlat(canvas, data, modelMatrix(data, yaw, 0.1, 1), ROOM); }
    if (!R && gl) paintedOut();
    if (reduce) draw(); else wake();
  }
  function paintedOut() { canvas.style.visibility = "hidden"; slot.style.color = "inherit"; slot.style.webkitTextFillColor = "currentColor"; } // WebGL jest, ale nie zbudował sceny: wraca litera

  function draw() {
    if (!R || !side) return;
    const model = modelMatrix(data, yaw + turn + tilt[0], tilt[1], 1, "view"), proj = cameraMatrix(DIST, ROOM, ROOM);
    gl.viewport(0, 0, side, side); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    let u = R.solid.u; gl.useProgram(R.solid.pr);
    gl.uniformMatrix4fv(u.uModel, false, model); gl.uniformMatrix4fv(u.uProj, false, proj); gl.uniform3f(u.uEye, 0, 0, DIST);
    gl.uniform1f(u.uMirror, mirror); gl.uniform1f(u.uTile, o.tile); gl.uniform2fv(u.uSpan, span); gl.uniform3fv(u.uCenter, o.tileCenter);
    drawMesh(gl, R.solid, R.parts, o.light, mirror >= 1);
    if (mirror > 0.01) {
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      u = R.flares.prog.u; gl.useProgram(R.flares.prog.pr); gl.bindVertexArray(R.flares.vao);
      gl.uniformMatrix4fv(u.uModel, false, model); gl.uniformMatrix4fv(u.uProj, false, proj); gl.uniform2f(u.uSize, o.flare / ROOM, o.flare / ROOM);
      gl.uniform1f(u.uPower, 1); gl.uniform1f(u.uMirror, mirror); gl.uniform2fv(u.uSpan, span); gl.uniform1f(u.uCover, 0.55); gl.uniform1f(u.uGlint, o.glint);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, R.flares.count); gl.bindVertexArray(null);
    }
  }
  let raf = 0, last = 0, visible = true;
  function frame(now) {
    raf = 0; if (dead || !R) return;
    const dt = Math.min(last ? now - last : 16.7, 100); last = now;
    const follow = 1 - Math.exp((-0.025 * dt) / 10), part = 1 - Math.pow(1 - o.dragEase, dt / 16.67);
    tilt[0] += (mouse[0] * o.tiltY * DEG - tilt[0]) * follow; tilt[1] += (mouse[1] * o.tiltX * DEG - tilt[1]) * follow;
    yaw += push * part; push -= push * part;
    if (!grab && !tween) yaw += o.spin * (dt / 1000);
    if (tween) {
      const t = (now - tween.at) / o.duration; mirror = tween.from + (tween.to - tween.from) * expo(t); yaw = tween.yaw + (o.startYaw * DEG - tween.yaw) * expo(t); push = 0; turn = Math.PI * 2 * back(Math.min(1, t));
      if (t >= 1) { tween = null; turn = 0; mirror = lit ? 1 : 0; }
    }
    draw();
    if (visible && !document.hidden) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && R && visible && !reduce && !dead && !document.hidden) raf = requestAnimationFrame(frame); }

  let grab = null;
  const down = (e) => { if ((e.pointerType === "mouse" && e.button) || (e.target.closest && e.target.closest("a,button,input,select,textarea"))) return; grab = { id: e.pointerId, x: e.clientX }; };
  const move = (e) => {
    if (e.isPrimary !== false) { mouse[0] = (e.clientX / innerWidth) * 2 - 1; mouse[1] = (e.clientY / innerHeight) * 2 - 1; }
    if (grab && e.pointerId === grab.id) { const d = (e.clientX - grab.x) * o.dragSpeed * DEG; grab.x = e.clientX; if (reduce) { yaw += d; draw(); } else push += d; }
  };
  const up = (e) => { if (grab && e.pointerId === grab.id) grab = null; };
  const key = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || e.target !== el) return; e.preventDefault(); spin(d * 30); };
  function spin(deg) { if (reduce) { yaw += deg * DEG; draw(); } else { push += deg * DEG; wake(); } }
  function toggle(on) {
    const want = on == null ? !lit : !!on; if (dead || want === lit) return lit; lit = want;
    if (!R) return lit;
    if (reduce) { mirror = lit ? 1 : 0; draw(); return lit; }
    yaw = ((((yaw + turn) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI; // najbliższa droga z powrotem do przodu
    tween = { from: mirror, to: lit ? 1 : 0, at: performance.now(), yaw }; wake(); return lit;
  }

  const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; R = null; }, onRestored = () => { if (dead) return; last = 0; build(); if (reduce) draw(); else wake(); };
  const onVisibility = () => { last = 0; wake(); };
  const onReduce = () => { reduce = reduceQuery.matches; cancelAnimationFrame(raf); raf = 0; last = 0; tween = null; turn = 0; mirror = lit ? 1 : 0; if (reduce) draw(); else wake(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
  area.addEventListener("pointerdown", down); window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); el.addEventListener("keydown", key);
  document.addEventListener("visibilitychange", onVisibility); if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce);
  const ro = new ResizeObserver(layout); ro.observe(el); ro.observe(slot);
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; last = 0; wake(); }); io.observe(canvas);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();

  return {
    toggle, spin,
    get mirrored() { return lit; },
    destroy() {
      if (dead) return; dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      area.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); el.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", onVisibility); if (reduceQuery.removeEventListener) reduceQuery.removeEventListener("change", onReduce);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      canvas.remove(); area.classList.remove("slw-root"); slot.classList.remove("slw-slot"); slot.style.width = slot.style.color = slot.style.webkitTextFillColor = "";
      const st = document.getElementById("slw-style"); if (st && (st.dataset.uses = String(Number(st.dataset.uses) - 1)) === "0") st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { solidWord };
```

---

## Animacja 22: Obrys kręcący się na obrotnicy

**Co znajduje się na animacji:** Mały obrys trasy obraca się w miejscu przeciwnie do ruchu wskazówek zegara, jakby leżał na talerzu oglądanym z ukosa. Po najechaniu limonkowy kolor obiega całą linię, a po zjechaniu schodzi z niej tą samą drogą.

**Jak to jest zrobione:** W oryginale to rysunek z programu Rive. Wystarczy obracać punkty obrysu na płasko, a potem spłaszczyć je w pionie, zostawiając stałą grubość kreski. Kolorowa linia to druga kopia obrysu odsłaniana po długości.

**Gdzie pasuje:** Ilustracje i ikony

**Parametry odczytane z oryginału:** Pełny obrót ok. 3,4 s, spłaszczenie ok. 0,45, kreska ok. 1 px przy szerokości 73 px, kolory ciemnoszary i #D2FF00, kolorowa linia ok. 1,6 raza grubsza, obiegnięcie koloru ok. 0,5 s. Wartości ruchu odczytane z klatek, w przybliżeniu.

**Gotowy komponent:** `obrys-na-obrotnicy.js` (jeden plik, bez zależności).

**Użycie:**

```html
<a class="karta" href="/wyspa">
  <svg class="obrys" viewBox="0 0 100 100" width="180" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 12 82 30 64 48 88 80 40 90 30 60 10 50Z"/></svg>
  Wyspa Północna
</a>
<script src="obrys-na-obrotnicy.js"></script>
<script>
  document.querySelectorAll(".obrys").forEach((svg) => turntable(svg, { trigger: svg.closest(".karta") }));
</script>
```

**Kod pliku `obrys-na-obrotnicy.js`:**

```js
/**
 * Obrys na obrotnicy
 * Płaski kształt z jednej linii kręci się w miejscu, jakby leżał na talerzu oglądanym z ukosa. Po najechaniu kolor obiega całą linię.
 *
 * Użycie:
 *   <a class="karta" href="/wyspa">
 *     <svg class="obrys" viewBox="0 0 100 100" width="180" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 12 82 30 64 48 88 80 40 90 30 60 10 50Z"/></svg>
 *     Wyspa Północna
 *   </a>
 *   <script src="obrys-na-obrotnicy.js"></script>
 *   <script>
 *     document.querySelectorAll(".obrys").forEach((svg) => turntable(svg, { trigger: svg.closest(".karta") }));
 *   </script>
 *
 * Kształt to jedna ścieżka (path) narysowana z góry, jak na mapie: komponent sam ją obraca, spłaszcza i dopasowuje
 * do szerokości svg. Grubość linii zostaje stała, bo przeliczane są punkty, a nie obrazek. Najlepiej wygląda
 * linia zamknięta (z literą Z na końcu), ale otwarta też działa. Bierze pierwszą ścieżkę w svg, pozostałe zostawia.
 * Wysokość elementu svg ustala viewBox: na obrót wystarczy pas o połowie szerokości, np. viewBox="0 0 100 50".
 * Kolor i grubość linii bierze ze stroke i stroke-width ścieżki (atrybut albo CSS). `trigger` to element, na którym
 * ma działać najazd i fokus z klawiatury, np. cała karta. Na dotyku kolor włącza dotknięcie i gaśnie po 1,6 s.
 * Ruch stoi, gdy svg jest poza ekranem albo karta przeglądarki w tle. „Ogranicz ruch”: kształt stoi, kolor zapala się od razu.
 *
 * Zależności: brak. Jeden plik.
 */
function turntable(svg, options) {
  const o = Object.assign(
    {
      duration: 3.4, // s na pełny obrót
      direction: -1, // -1 = przeciwnie do ruchu wskazówek zegara, 1 = zgodnie
      tilt: 0.45, // spłaszczenie: 1 = widok z góry, 0 = z boku
      angle: 0, // kąt startowy w stopniach
      size: 0.96, // szerokość talerza jako część szerokości viewBox
      color: "#D2FF00", // kolor po najechaniu
      colorWidth: 1.6, // ile razy grubsza jest kolorowa linia
      fill: 0.55, // s: kolor obiega linię, po zjechaniu wraca tą samą drogą
      origin: 0, // miejsce na linii (0 do 1), od którego kolor zaczyna bieg
      trigger: null, // element z najazdem; null = samo svg
      samples: 260, // liczba punktów linii
    },
    options || {}
  );
  const src = svg && svg.querySelector ? svg.querySelector("path") : null;
  if (!src || !src.getAttribute("d")) { console.warn("turntable: w podanym elemencie svg nie ma ścieżki (path) z kształtem."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg", TAU = Math.PI * 2;

  // ---------- punkty kształtu, wyśrodkowane, w skali koła o promieniu 1 ----------
  const len = src.getTotalLength(), closed = /z\s*$/i.test(src.getAttribute("d").trim());
  const n = Math.max(24, o.samples), P = [];
  for (let i = 0; i < (closed ? n : n + 1); i++) { const q = src.getPointAtLength((len * i) / n); P.push([q.x, q.y]); }
  // środek najmniejszego koła (przybliżenie: krok po kroku w stronę najdalszego punktu), żeby nic nie bujało się na boki
  let cx = 0, cy = 0; P.forEach((p) => { cx += p[0] / P.length; cy += p[1] / P.length; });
  let R = 0;
  for (let k = 0, step = 0.5; k < 400; k++, step *= 0.985) { let far = P[0], d = -1; for (const p of P) { const l = (p[0] - cx) ** 2 + (p[1] - cy) ** 2; if (l > d) { d = l; far = p; } } R = Math.sqrt(d); cx += (far[0] - cx) * step * 0.2; cy += (far[1] - cy) * step * 0.2; }
  P.forEach((p) => { p[0] = (p[0] - cx) / R; p[1] = (p[1] - cy) / R; });

  const vb = svg.viewBox.baseVal && svg.viewBox.baseVal.width ? svg.viewBox.baseVal : { x: 0, y: 0, width: svg.clientWidth || 100, height: svg.clientHeight || 100 };
  const rx = (vb.width * o.size) / 2, mx = vb.x + vb.width / 2, my = vb.y + vb.height / 2;
  const cs = getComputedStyle(src), base = document.createElementNS(NS, "path"), hot = document.createElementNS(NS, "path");
  const old = src.style.display;
  for (const [e, w] of [[base, 1], [hot, o.colorWidth]]) {
    e.setAttribute("fill", "none"); e.setAttribute("stroke-linejoin", "round"); e.setAttribute("stroke-linecap", w === 1 ? "round" : "butt");
    e.setAttribute("stroke-width", String(parseFloat(cs.strokeWidth) * w || 1));
    e.setAttribute("vector-effect", cs.vectorEffect || "none");
    src.parentNode.insertBefore(e, src);
  }
  const ownStroke = src.getAttribute("stroke") || src.style.stroke;
  if (ownStroke) base.setAttribute("stroke", ownStroke); // inaczej dziedziczy ze svg
  hot.setAttribute("stroke", o.color);
  src.style.display = "none";

  // ---------- rysowanie ----------
  let angle = (o.angle * Math.PI) / 180, glow = 0, on = false;
  const Q = P.map(() => ""), xy = P.map(() => [0, 0]);
  function draw() {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let i = 0; i < P.length; i++) {
      const x = mx + (P[i][0] * c - P[i][1] * s) * rx, y = my + (P[i][0] * s + P[i][1] * c) * rx * o.tilt;
      xy[i][0] = x; xy[i][1] = y; Q[i] = x.toFixed(2) + " " + y.toFixed(2);
    }
    base.setAttribute("d", "M" + Q.join("L") + (closed ? "Z" : ""));
    if (glow <= 0) { hot.setAttribute("d", ""); return; }
    if (glow >= 1) { hot.setAttribute("d", base.getAttribute("d")); return; }
    const g = glow * glow * (3 - 2 * glow); // łagodny start i koniec biegu
    const m = P.length, last = closed ? m : m - 1, at = (t) => { // punkt w miejscu t liczonym w próbkach
      const i = Math.floor(t), f = t - i, a = xy[((i % m) + m) % m], b = xy[(((i + 1) % m) + m) % m];
      return (a[0] + (b[0] - a[0]) * f).toFixed(2) + " " + (a[1] + (b[1] - a[1]) * f).toFixed(2);
    };
    let from, to;
    if (closed) { from = o.origin * last; to = (o.origin + g) * last; }
    else { from = 0; to = g * last - 1e-6; } // linia otwarta: zawsze od początku
    let d = "M" + at(from);
    for (let i = Math.floor(from) + 1; i <= to; i++) d += "L" + Q[((i % m) + m) % m];
    hot.setAttribute("d", d + "L" + at(to));
  }

  // ---------- pętla ----------
  let raf = 0, last = 0, seen = false, dead = false;
  function frame(now) {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
    if (!reduce) angle = (angle + (o.direction * TAU * dt) / o.duration) % TAU;
    const goal = on ? 1 : 0;
    if (glow !== goal) glow = reduce ? goal : on ? Math.min(1, glow + dt / o.fill) : Math.max(0, glow - dt / o.fill);
    draw();
    if (seen && !dead && (!reduce || glow !== goal)) raf = requestAnimationFrame(frame); else last = 0;
  }
  const wake = () => { if (!raf && !dead && seen) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver((en) => { seen = en[en.length - 1].isIntersecting; if (seen) wake(); });
  io.observe(svg);

  // ---------- najazd, fokus, dotyk ----------
  const area = o.trigger || svg; let timer = 0;
  const set = (v) => { on = v; wake(); };
  const enter = (e) => { if (e.pointerType !== "touch") set(true); };
  const leave = (e) => { if (e.pointerType !== "touch") set(false); };
  const down = (e) => { if (e.pointerType === "touch") { set(true); clearTimeout(timer); timer = setTimeout(() => set(false), 1600); } };
  const focus = () => { if (area.matches(":focus-visible, :has(:focus-visible)")) set(true); };
  const blur = () => set(false);
  const list = [["pointerenter", enter], ["pointerleave", leave], ["pointerdown", down], ["focusin", focus], ["focusout", blur]];
  list.forEach(([t, f]) => area.addEventListener(t, f));
  draw();

  return {
    highlight: set, // włącz albo wyłącz kolor z własnego kodu
    set(next) { Object.assign(o, next); hot.setAttribute("stroke", o.color); draw(); wake(); },
    destroy() {
      dead = true; cancelAnimationFrame(raf); clearTimeout(timer); io.disconnect();
      list.forEach(([t, f]) => area.removeEventListener(t, f));
      base.remove(); hot.remove(); src.style.display = old;
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { turntable };
```
