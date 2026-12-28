# Animacje do wdrożenia (katalog rozebrany ze strony Dropbox Brand)

Instrukcja dla asystenta AI, który wprowadza te animacje w projekcie użytkownika:

1. Każda animacja ma numer. Wdrażasz tylko te, które wskazał użytkownik.
2. Animacja z gotowym komponentem: zapisz podany plik w projekcie pod podaną nazwą, bez zmian w logice, podłącz go i wywołaj jak w sekcji „Użycie”. Opcje, wymagany układ HTML i ograniczenia są w komentarzu na górze kodu, przeczytaj go przed podłączeniem.
3. Projekt z bundlerem albo Reactem: dopisz `export` przed funkcją, wywołuj ją po zamontowaniu elementu, a przy odmontowaniu wywołaj `destroy()` na zwróconym obiekcie.
4. Kolory, kroje i teksty dopasuj do projektu przez opcje funkcji i CSS. Treści użytkownika nie zmieniaj i niczego nie pobieraj ze strony Dropbox Brand.
5. Animacja bez komponentu: zbuduj ją od zera według opisu i parametrów, na zasobach projektu.
6. Gdy po podłączeniu nic się nie dzieje, a konsola milczy, porównaj swój HTML z blokiem „Użycie”: komponent zwykle nie zgłasza braku wymaganego atrybutu.
7. Komponent wstrzykuje własny `<style>` na początek `<head>`, z regułami w `:where()`, czyli o zerowej wadze: każda reguła projektu z nim wygrywa. Jeśli coś wygląda inaczej niż w opisie, szukaj ogólnej reguły projektu (dla znacznika `a` albo `button`, albo zerującej odstępy dla `*`) i ustaw potrzebną wartość na klasie elementu w CSS projektu, zamiast zmieniać komponent.
8. Scena przypięta na czas przewijania (`position: sticky` w wysokiej sekcji): gotowy stan ma stać w miejscu przez co najmniej jedną wysokość okna przewijania, inaczej użytkownik nie zdąży go obejrzeć. Jeśli komponent nie ma opcji postoju, licz postęp sam i podawaj go przez `setProgress()`, a trasę wydłuż o długość postoju.
9. Komponenty na płótnie WebGL: przeglądarka utrzymuje naraz około 16 kontekstów, więc efekt powielany na wielu elementach (karty, kafle) twórz tylko dla elementów przy ekranie i niszcz przez `destroy()` po odjechaniu. Obrazki podawane do WebGL nie wczytają się ze strony otwartej z dysku (`file://`): testuj przez lokalny serwer albo podaj obraz jako data URI.
10. Wąski ekran (ok. 390 px): jeśli komponent nie ma wariantu na telefon, zostaw tam prosty układ bez efektu i dopilnuj, żeby nic nie rozszerzało strony w poziomie.
11. Po wdrożeniu sprawdź w przeglądarce: konsola bez błędów, strona przewija się kółkiem do końca, przy włączonym systemowym „ogranicz ruch” widać stan końcowy. Powiedz użytkownikowi, czego nie sprawdziłeś (płynność ruchu, inne przeglądarki, telefon).

## Spis

- 01 Logo rysowane kreską (komponent `logo-rysowane-kreska.js`)
- 02 Pulsujące strzałki w dół (komponent `strzalki-przewijania.js`)
- 03 Kafle składane przewijaniem (komponent `kafle-z-przewijania.js`)
- 04 Szkic rysowany po najechaniu (komponent `szkic-po-najechaniu.js`)
- 05 Rozsuwane cudzysłowy (komponent `cudzyslowy-rozsuwane.js`)
- 06 Ikona z wypełnienia w kontur (komponent `wypelnienie-w-kontur.js`)
- 07 Kwadraty zamieniają się miejscami (komponent `kwadraty-zamiana.js`)
- 08 Słońce zachodzi, wschodzi księżyc (komponent `dzien-i-noc.js`)
- 09 Uchwyty krzywej się wydłużają (komponent `uchwyty-krzywej.js`)
- 10 Kafel rozrasta się w podstronę (komponent `kafel-w-podstrone.js`)
- 11 Wejście sekcji otwierającej (komponent `wejscie-siatki.js`)
- 12 Edytor krzywej z samolotem (komponent `edytor-krzywej.js`)
- 13 Menu z przyciskiem na sprężynie (komponent `menu-sprezyste.js`)
- 14 Kursory zespołu zlatują się (komponent `kursory-zlatuja-sie.js`)
- 15 Menu otwierane przewinięciem za koniec (komponent `menu-z-przewiniecia.js`)
- 16 Stos dokładanych kart (komponent `stos-kart.js`)
- 17 Taśmy ikon do przeciągania (komponent `tasma-z-bezwladnoscia.js`)
- 18 Wachlarz próbek kolorów (komponent `wachlarz-probek.js`)
- 19 Tekst wypełniany kolorem z tłem (komponent `tekst-i-tlo-z-przewijania.js`)
- 20 Napis na osi czasu (komponent `napis-na-osi-czasu.js`)
- 21 Zdania przyciemniane z kursorami (komponent `zdania-z-kursorami.js`)
- 22 Font zmienny na suwakach (komponent `font-zmienny-suwaki.js`)

---

## Animacja 01: Logo rysowane kreską

**Co znajduje się na animacji:** Na białym ekranie wyrastają cienkie niebieskie linie siatki, a na środku kreśli się kontur logo, wszystkie jego części naraz. Kontur wypełnia się kolorem, a logo w tym samym czasie maleje i zjeżdża do lewego dolnego rogu środkowego pola, u góry którego pojawia się nagłówek.

**Jak to jest zrobione:** Kontur to ścieżka wektorowa z przerywaną linią, której przesunięcie spada do zera, więc kreska rysuje się od początku do końca. Klasa na kontenerze uruchamia od razu wszystkie przejścia CSS (rozmiar, położenie, wypełnienie, nagłówek), a każde czeka z własnym opóźnieniem; liniom siatki takie same przejścia wpisuje skrypt. Nasz komponent odstawia logo w lewy dolny róg całej sekcji (64 px, 28 px od krawędzi), rysuje dowolny plik SVG kreską 1,5 px i nie blokuje przewijania.

**Gdzie pasuje:** Wejście strony, Ilustracje i ikony

**Parametry odczytane z oryginału:** Kreślenie: @keyframes drawIn 1250 ms, cubic-bezier(.4,0,.3,1), opóźnienie 500 ms, kreska 1 px o długości 480/800 boku środkowego pola (najwyżej 800 px). Wypełnienie: fill-opacity 750 ms od 1250 ms, kontur znika 500 ms od 1500 ms. Zmniejszenie do 91 × 91 px (66 × 66 px na ekranach do 991 px): width i height 1500 ms cubic-bezier(.5,0,.05,1) od 1000 ms, left i bottom 1250 ms cubic-bezier(.5,0,.3,1) od 1250 ms. Nagłówek: opacity 1250 ms ease-in-out od 1250 ms. Linie siatki: transform 3000 ms cubic-bezier(.5,0,0,1), kolor 1500 ms od 750 ms, dodatkowe linie opacity 1500 ms od 1250 ms. Przewijanie zablokowane przez pierwsze 1800 ms.

**Gotowy komponent:** `logo-rysowane-kreska.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="intro" style="position:relative;height:100vh">
  <svg viewBox="0 0 100 100"><path d="M10 90 L50 10 L90 90 Z"/></svg>
  <h1 data-intro-title>Twój nagłówek</h1>
</div>
<script src="logo-rysowane-kreska.js"></script>
<script>const intro = drawnLogoIntro(document.getElementById("intro"));</script>
```

**Kod pliku `logo-rysowane-kreska.js`:**

```js
/**
 * Logo rysowane kreską
 * Intro strony: rozciągają się linie siatki, logo kreśli się konturem, wypełnia kolorem,
 * maleje i odjeżdża do lewego dolnego rogu, a na koniec pojawia się nagłówek.
 *
 * Użycie:
 *   <div id="intro" style="position:relative;height:100vh">
 *     <svg viewBox="0 0 100 100"><path d="M10 90 L50 10 L90 90 Z"/></svg>
 *     <h1 data-intro-title>Twój nagłówek</h1>
 *   </div>
 *   <script src="logo-rysowane-kreska.js"></script>
 *   <script>const intro = drawnLogoIntro(document.getElementById("intro"));</script>
 *
 * Logo to dowolny <svg> z kształtami (path, polygon, rect, circle). Kreska rysuje się po każdym kształcie.
 * Komponent ustawia na elemencie zmienne --dli-sq-left, --dli-sq-top i --dli-sq-size (środkowy kwadrat
 * wyznaczony liniami), żeby dało się w nim ustawić nagłówek. Krój, kolor i miejsce nagłówka ustawiasz w swoim CSS,
 * kolory kreski i linii oraz wielkość logo w opcjach.
 * Zależności: brak. Jeden plik.
 */
function drawnLogoIntro(el, options) {
  const o = Object.assign(
    {
      logo: null, // <svg> z logo; domyślnie pierwszy <svg> w elemencie
      title: null, // element pokazywany na końcu; domyślnie [data-intro-title]
      fillColor: null, // wypełnienie logo; domyślnie kolor tekstu elementu
      drawColor: "#E8590C", // kolor kreski i świeżo wyrastających linii
      lineColor: "#E5E1D8", // kolor linii po wejściu
      strokeWidth: 1.5, // grubość kreski konturu w px
      startSize: 0.34, // logo na starcie jako część krótszego boku elementu
      endSize: 64, // logo po zmniejszeniu, px
      endLeft: 28, // odległość logo od lewej krawędzi po zmniejszeniu, px
      endBottom: 28, // odległość logo od dołu po zmniejszeniu, px
      maxSquare: 800, // największy bok środkowego kwadratu, px
      lines: true, // linie siatki wokół środkowego kwadratu i komórki logo
      autoplay: true, // start od razu po utworzeniu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const svg = o.logo || el.querySelector("svg");
  const title = o.title || el.querySelector("[data-intro-title]");
  if (!svg) return null;

  // ---------- style (jeden blok na stronę) ----------
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dli-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dli-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dli-root){position:relative;overflow:hidden}
:where(.dli-logo){display:block;position:absolute;z-index:2;left:var(--dli-sl);bottom:var(--dli-sb);width:var(--dli-ss);height:var(--dli-ss);line-height:0;--dli-tr:none}
:where(.dli-logo svg *){--dli-fo:0;--dli-so:1;--dli-tr:none}
:where(.dli-play .dli-logo svg *){animation:dli-draw 1.25s cubic-bezier(.4,0,.3,1) .5s forwards}
@keyframes dli-draw{to{stroke-dashoffset:0}}
:where(.dli-final .dli-logo){left:var(--dli-el);bottom:var(--dli-eb);width:var(--dli-es);height:var(--dli-es)}
:where(.dli-final .dli-logo svg *){--dli-fo:1;--dli-so:0}
:where(.dli-anim .dli-logo){--dli-tr:width 1.5s cubic-bezier(.5,0,.05,1) 1s,height 1.5s cubic-bezier(.5,0,.05,1) 1s,left 1.25s cubic-bezier(.5,0,.3,1) 1.25s,bottom 1.25s cubic-bezier(.5,0,.3,1) 1.25s}
:where(.dli-anim .dli-logo svg *){--dli-tr:fill-opacity .75s ease-in-out 1.25s,stroke-opacity .5s ease-in-out 1.5s}
:where(.dli-title){--dli-op:0;--dli-tr:none}
:where(.dli-final .dli-title){--dli-op:1}
:where(.dli-anim .dli-title){--dli-tr:opacity 1.25s ease-in-out 1.25s}
:where(.dli-line){display:block;position:absolute;z-index:1;background:var(--dli-draw);pointer-events:none;--dli-tr:none}
:where(.dli-v){width:1px;top:0;height:100%;transform:scaleY(0)}
:where(.dli-h){height:1px;left:0;width:100%;transform:scaleX(0)}
:where(.dli-final .dli-line){transform:none;background:var(--dli-line)}
:where(.dli-anim .dli-line){--dli-tr:transform 3s cubic-bezier(.5,0,0,1),background-color 1.5s ease-in-out .75s}
:where(.dli-x){opacity:0;transform:none;background:var(--dli-line)}
:where(.dli-final .dli-x){opacity:1}
:where(.dli-anim .dli-x){--dli-tr:opacity 1.5s ease-in-out 1.25s}
:where(.dli-root.dli-still *){--dli-tr:none;animation:none}`;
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

  keep(el);
  el.classList.add("dli-root");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.setProperty("--dli-draw", o.drawColor);
  el.style.setProperty("--dli-line", o.lineColor);

  // logo w pozycjonowanej ramce
  const box = document.createElement("dli-logo");
  box.className = "dli-logo";
  box.style.transition = "var(--dli-tr)";
  const prevParent = svg.parentNode, prevNext = svg.nextSibling;
  el.appendChild(box);
  box.appendChild(svg);
  const shapes = svg.querySelectorAll("path,polygon,polyline,rect,circle,ellipse,line");
  pin(svg, { width: "100%", height: "100%", "max-width": "none", overflow: "visible", transition: "none" });
  // styl inline, który kształt miał już wcześniej, zostaje
  const LOOK = { stroke: "var(--dli-draw)", "stroke-dasharray": "1 1", "stroke-dashoffset": "1", "fill-opacity": "var(--dli-fo)", "stroke-opacity": "var(--dli-so)", "stroke-linejoin": "round", transition: "var(--dli-tr)" };
  svg.querySelectorAll("*").forEach((n) => { for (const k in LOOK) if (!n.style.getPropertyValue(k)) pin(n, { [k]: LOOK[k] }); });
  const lengths = Array.from(shapes, (s) => s.getAttribute("pathLength"));
  shapes.forEach((s) => {
    keep(s);
    s.setAttribute("pathLength", "1"); // kreska zawsze od 0 do 1, niezależnie od długości kształtu
    s.style.fill = o.fillColor || "currentColor";
  });
  if (title) { title.classList.add("dli-title"); pin(title, { opacity: "var(--dli-op)", transition: "var(--dli-tr)" }); }

  // linie: dwie pionowe i dwie poziome po bokach środkowego kwadratu, plus dwie wokół komórki logo
  const lines = [];
  if (o.lines) {
    const mk = (cls, origin) => { const d = document.createElement("dli-line"); d.className = "dli-line " + cls; d.style.transition = "var(--dli-tr)"; d.style.transformOrigin = origin; el.appendChild(d); lines.push(d); return d; };
    var vL = mk("dli-v", "center top"), vR = mk("dli-v", "center bottom"), hT = mk("dli-h", "right center"), hB = mk("dli-h", "left center");
    var xV = mk("dli-v dli-x", "center"), xH = mk("dli-h dli-x", "center");
  }

  function layout() {
    const W = el.clientWidth, H = el.clientHeight;
    if (!W || !H) return;
    const S = Math.min(o.maxSquare, Math.min(W, H) - 64);
    const ss = Math.min(W, H) * o.startSize;
    const set = (k, v) => el.style.setProperty(k, v + "px");
    set("--dli-sl", (W - ss) / 2); set("--dli-sb", (H - ss) / 2); set("--dli-ss", ss);
    set("--dli-el", o.endLeft); set("--dli-eb", o.endBottom); set("--dli-es", o.endSize);
    set("--dli-sq-left", (W - S) / 2); set("--dli-sq-top", (H - S) / 2); set("--dli-sq-size", S);
    // grubość kreski w jednostkach rysunku, żeby na ekranie wyszła strokeWidth px
    const vb = svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width ? svg.viewBox.baseVal.width : 100;
    shapes.forEach((s) => (s.style.strokeWidth = (o.strokeWidth * vb) / ss));
    if (o.lines) {
      vL.style.left = (W - S) / 2 + "px"; vR.style.left = (W + S) / 2 + "px";
      hT.style.top = (H - S) / 2 + "px"; hB.style.top = (H + S) / 2 + "px";
      xV.style.left = o.endLeft * 2 + o.endSize + "px";
      xH.style.top = H - (o.endBottom * 2 + o.endSize) + "px";
    }
  }

  let t1 = 0, dead = false;
  function play() {
    clearTimeout(t1);
    el.classList.add("dli-still");
    el.classList.remove("dli-final", "dli-anim", "dli-play");
    void el.offsetWidth; // utrwal stan startowy bez przejść
    el.classList.remove("dli-still");
    if (reduce) { el.classList.add("dli-final"); return; }
    void el.offsetWidth;
    el.classList.add("dli-anim", "dli-play", "dli-final");
    t1 = setTimeout(() => el.classList.remove("dli-anim"), 3000);
  }

  const ro = new ResizeObserver(layout);
  ro.observe(el);
  layout();
  if (o.autoplay || reduce) play();

  return {
    play, // odtwórz intro od początku
    finish() { clearTimeout(t1); el.classList.add("dli-still"); el.classList.add("dli-final"); el.classList.remove("dli-anim"); void el.offsetWidth; el.classList.remove("dli-still"); },
    destroy() {
      if (dead) return;
      dead = true;
      clearTimeout(t1); ro.disconnect();
      lines.forEach((l) => l.remove());
      shapes.forEach((s, i) => { if (lengths[i] === null) s.removeAttribute("pathLength"); else s.setAttribute("pathLength", lengths[i]); });
      if (prevParent) prevParent.insertBefore(svg, prevNext && prevNext.parentNode === prevParent ? prevNext : null);
      box.remove();
      if (title) title.classList.remove("dli-title");
      el.classList.remove("dli-root", "dli-final", "dli-anim", "dli-play", "dli-still");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { drawnLogoIntro };
```

---

## Animacja 02: Pulsujące strzałki w dół

**Co znajduje się na animacji:** W prawym dolnym rogu dwie strzałki co dwie i pół sekundy zjeżdżają w dół i ciemnieją, jedna tuż po drugiej, a potem wolno wracają i blakną.

**Jak to jest zrobione:** Skrypt w stałym odstępie dodaje strzałce klasę, która przesuwa ją i zmienia kolor szybkim przejściem. Gdy przejście się skończy, klasa znika i strzałka wraca wolniejszym przejściem z inną krzywą.

**Gdzie pasuje:** Hero, Przewijanie

**Parametry odczytane z oryginału:** Pojawienie po 2500 ms, opacity 1500 ms. Puls co 2500 ms od 3000 ms, druga strzałka 75 ms później. W dół: translateY(18px) i kolor akcentu, 650 ms cubic-bezier(.6,0,.6,1). Powrót: 1600 ms cubic-bezier(.2,0,.3,1), kolor 1500 ms. Strzałka 52 px szerokości.

**Gotowy komponent:** `strzalki-przewijania.js` (jeden plik, bez zależności).

**Użycie:**

```html
<header id="hero" style="position:relative;height:100vh">…</header>
<script src="strzalki-przewijania.js"></script>
<script>scrollChevrons(document.getElementById("hero"));</script>
```

**Kod pliku `strzalki-przewijania.js`:**

```js
/**
 * Pulsujące strzałki w dół
 * Dwie strzałki w rogu co kilka sekund zjeżdżają w dół i nabierają koloru, jedna tuż po drugiej,
 * a potem wolno wracają i blakną. Zachęta do przewinięcia strony.
 *
 * Użycie:
 *   <header id="hero" style="position:relative;height:100vh">…</header>
 *   <script src="strzalki-przewijania.js"></script>
 *   <script>scrollChevrons(document.getElementById("hero"));</script>
 *
 * Strzałki dokłada sam (prawy dolny róg elementu). Kliknięcie przewija o jeden ekran w dół.
 * Kolory, wielkość i położenie bierze z opcji, reguły button{…} i svg{…} strony ich nie ruszą.
 * Zależności: brak. Jeden plik.
 */
function scrollChevrons(el, options) {
  const o = Object.assign(
    {
      size: 52, // szerokość strzałki, px
      right: 14, // odległość od prawej krawędzi, px
      bottom: 30, // odległość dolnej strzałki od dołu, px
      spacing: 12, // odstęp między strzałkami w pionie, px
      drop: 18, // jak daleko zjeżdża strzałka, px
      restColor: "#CFC8BB", // kolor w spoczynku
      activeColor: "#E8590C", // kolor w dole ruchu
      showDelay: 2500, // po ilu ms strzałki się pojawiają
      interval: 2500, // co ile ms puls
      stagger: 75, // opóźnienie drugiej strzałki, ms
      hideOnScroll: true, // znikają, gdy strona jest przewinięta
      scrollOnClick: true, // kliknięcie przewija o wysokość okna
      label: "Przewiń w dół", // opis dla czytników ekranu
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dsc-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dsc-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dsc-host){position:relative}
:where(.dsc-wrap){--dsc-op:0}
:where(.dsc-wrap.dsc-visible){--dsc-op:1}
:where(.dsc-wrap.dsc-gone){--dsc-op:0;pointer-events:none}
:where(.dsc-chev){display:block;position:absolute;left:0;color:var(--dsc-rest);--dsc-tr:transform 1.6s cubic-bezier(.2,0,.3,1),color 1.5s cubic-bezier(.2,0,.3,1)}
:where(.dsc-chev.dsc-on){transform:translateY(var(--dsc-drop));color:var(--dsc-active);--dsc-tr:transform .65s cubic-bezier(.6,0,.6,1),color .65s cubic-bezier(.6,0,.6,1)}`;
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
  keep(el);
  el.classList.add("dsc-host");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";

  const wrap = document.createElement("button");
  wrap.type = "button";
  wrap.className = "dsc-wrap";
  wrap.setAttribute("aria-label", o.label);
  wrap.style.cssText = "position:absolute;z-index:10;box-sizing:border-box;min-width:0;min-height:0;max-width:none;margin:0;padding:0;border:0;border-radius:0;background:none;color:#000;box-shadow:none;cursor:pointer;font:400 13.3333px Arial;line-height:0;letter-spacing:normal;text-transform:none;opacity:var(--dsc-op);transition:opacity 1.5s";
  el.appendChild(wrap);
  const chevs = [0, 1].map((i) => {
    const c = document.createElement("dsc-chev");
    c.className = "dsc-chev";
    c.style.transition = "var(--dsc-tr)";
    c.innerHTML = '<svg viewBox="0 0 52 22" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="display:block;width:100%;height:auto;max-width:none;overflow:visible;fill:none;stroke:currentColor;transition:none"><path d="M3 3 L26 19 L49 3" style="transition:none"/></svg>';
    wrap.appendChild(c);
    return c;
  });

  function layout() {
    const s = o.size;
    Object.assign(wrap.style, { right: o.right + "px", bottom: o.bottom + "px", width: s + "px", height: s * 0.42 + o.spacing + o.drop + "px" });
    wrap.style.setProperty("--dsc-rest", o.restColor);
    wrap.style.setProperty("--dsc-active", o.activeColor);
    wrap.style.setProperty("--dsc-drop", o.drop + "px");
    chevs.forEach((c, i) => { c.style.width = s + "px"; c.style.top = (i === 0 ? 0 : o.spacing) + "px"; });
  }

  // puls: klasa dodana na chwilę; po końcu przejścia zdejmowana, więc strzałka wraca wolniej
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  function pulse() {
    if (reduce) return;
    chevs.forEach((c, i) => later(() => {
      c.classList.add("dsc-on");
      const off = (e) => { if (e && e.propertyName !== "transform") return; c.removeEventListener("transitionend", off); c.classList.remove("dsc-on"); };
      c.addEventListener("transitionend", off);
      later(() => off(), 900); // zapas, gdy przejście się nie odpali (karta w tle)
    }, i * o.stagger));
  }

  let iv = 0, visible = true, dead = false;
  const start = () => { if (!iv && !reduce && visible) { pulse(); iv = setInterval(pulse, o.interval); } };
  const stop = () => { clearInterval(iv); iv = 0; };
  layout();
  later(() => wrap.classList.add("dsc-visible"), reduce ? 0 : o.showDelay);
  later(start, reduce ? 0 : o.showDelay + 500);

  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (!visible) stop(); else if (wrap.classList.contains("dsc-visible")) start(); });
  io.observe(el);
  const onScroll = () => wrap.classList.toggle("dsc-gone", window.scrollY > 40);
  if (o.hideOnScroll) window.addEventListener("scroll", onScroll, { passive: true });
  const onClick = () => { if (o.scrollOnClick) window.scrollBy({ top: innerHeight, behavior: reduce ? "auto" : "smooth" }); };
  wrap.addEventListener("click", onClick);

  return {
    pulse, // jeden puls od razu
    set(next) { Object.assign(o, next); layout(); },
    destroy() {
      if (dead) return;
      dead = true;
      stop(); timers.forEach(clearTimeout); io.disconnect();
      window.removeEventListener("scroll", onScroll);
      wrap.remove();
      el.classList.remove("dsc-host");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { scrollChevrons };
```

---

## Animacja 03: Kafle składane przewijaniem

**Co znajduje się na animacji:** Przy przewijaniu białe pole z nagłówkiem zamienia się w niebieski kwadrat, a z czterech stron wlatuje osiem kolorowych kafli, które składają się w zwartą mozaikę z małym przyciskiem pośrodku. Przewinięcie w górę rozrzuca kafle z powrotem poza ekran.

**Jak to jest zrobione:** Strona ma wysokość trzech okien, a skrypt przy każdym przewinięciu liczy postęp od 0 do 1, wygina go krzywą i z niego wylicza skalę oraz przesunięcie każdego kafla. Środkowy przycisk ma trzy stany zależne od progu postępu: duży biały, średni niebieski i kurczący się do 90 px (64 px na ekranach do 991 px). Nasz komponent bierze na przycisk 10% krótszego boku (od 44 do 90 px), na wąskim ekranie nie zmienia kierunków kafli, a opcją hold potrafi zatrzymać ułożoną mozaikę na końcu drogi.

**Gdzie pasuje:** Karty i listy, Przewijanie

**Parametry odczytane z oryginału:** Wysokość dokumentu 2700 px przy oknie 900 px, czyli droga przewijania to dwa okna. Krzywa postępu cubic-bezier(1,0.25,0.85,1). Skala kafli od 2 do 1, przesunięcie = wektor kafla × (dłuższy bok okna − 90) / 4 × (1 − postęp), wektory np. [4,2], [-0.1,1], [-1,-0.1], a na ekranach do 991 px np. [2,3], [0.25,1.5]. Zmiana stanu przycisku 600 ms cubic-bezier(.5,0,.2,1), wejście w trzeci stan 300 ms cubic-bezier(0,.8,.4,1), drugi próg 0.05 + dłuższy bok okna / 5000. Napisy w przycisku opacity 200 ms z opóźnieniem 100 ms. Linie siatki opacity od 0.4 do 0 w ostatnich 5% postępu. Dosunięcie do końca 250 ms po zatrzymaniu, gdy brakuje mniej niż 200 px.

**Gotowy komponent:** `kafle-z-przewijania.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="trasa" style="height:400vh"><div id="mozaika" style="position:sticky;top:0;height:100vh">
  <a data-tile href="#">…</a> (8 razy)
  <div data-center><div data-center-start>Duża karta</div><div data-center-mid>Kwadrat</div></div>
</div></section>
<script src="kafle-z-przewijania.js"></script>
<script>
  // droga przewijania to 400vh minus jedno okno, czyli 300vh; jej ostatnia 1/3 (100vh) to postój z ułożoną mozaiką
  scrollTiles(document.getElementById("mozaika"), { track: document.getElementById("trasa"), hold: 1 / 3 });
</script>
```

**Kod pliku `kafle-z-przewijania.js`:**

```js
/**
 * Kafle składane przewijaniem
 * Przewijanie zamienia dużą kartę z nagłówkiem w kolorowy kwadrat, a osiem kafli wlatuje z czterech stron
 * i składa się w mozaikę z małym przyciskiem pośrodku. Przewinięcie w górę rozrzuca je z powrotem.
 *
 * Użycie:
 *   <section id="trasa" style="height:400vh"><div id="mozaika" style="position:sticky;top:0;height:100vh">
 *     <a data-tile href="#">…</a> (8 razy)
 *     <div data-center><div data-center-start>Duża karta</div><div data-center-mid>Kwadrat</div></div>
 *   </div></section>
 *   <script src="kafle-z-przewijania.js"></script>
 *   <script>
 *     // droga przewijania to 400vh minus jedno okno, czyli 300vh; jej ostatnia 1/3 (100vh) to postój z ułożoną mozaiką
 *     scrollTiles(document.getElementById("mozaika"), { track: document.getElementById("trasa"), hold: 1 / 3 });
 *   </script>
 *
 * Postęp liczy sam z przewijania strony (opcja track) albo przyjmuje go z zewnątrz: setProgress(0..1).
 * Kafle rozkłada w wiatraczek wokół środka: kolejność kafli od lewego górnego do prawego dolnego.
 * Wygląd kafli, krój i odstępy w środku ustawiasz w swoim CSS. Miejsce i rozmiar kafli oraz kolory środkowego pola
 * (tło razem z kolorem napisu) ustawia komponent, kolory bierze z opcji.
 * Zależności: brak. Jeden plik.
 */
function scrollTiles(el, options) {
  const o = Object.assign(
    {
      track: null, // element, którego przewinięcie daje postęp; null = steruj przez setProgress()
      gap: 10, // odstęp między kaflami, px
      button: null, // bok środkowego przycisku w px; null = 10% krótszego boku (od 44 do 90)
      edgeColumn: 0.186, // szerokość skrajnych kolumn jako część szerokości
      startScale: 2, // skala kafli na początku
      vectors: [[4, 2], [-0.1, 1], [-1, -0.1], [-4, 2], [4, -2], [1, 0.1], [0.1, -1], [-4, -2]], // kierunki odlotu kafli
      curve: [1, 0.25, 0.85, 1], // krzywa postępu (cubic-bezier): wolno na początku, szybko na końcu
      startBg: "#FFFFFF", startColor: "#141414", // duża karta na starcie
      midBg: "#E8590C", midColor: "#FFFFFF", // kwadrat i przycisk
      lineColor: "#141414", // linie wokół środka (gasną pod koniec)
      maxStart: 800, maxMid: 500, // największy bok karty i kwadratu, px
      snap: true, // przy przewijaniu strony dosuń do ułożonej mozaiki, gdy brakuje do niej mniej niż 200 px
      hold: 0, // postój: jaka część drogi przewijania na końcu stoi z ułożoną mozaiką (0 = układa się do samego końca trasy, 0.33 przy trasie 400vh = jedna wysokość okna postoju); działa z opcją track
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tiles = Array.from(el.querySelectorAll("[data-tile]")).slice(0, 8);
  const center = el.querySelector("[data-center]");
  const cStart = center && center.querySelector("[data-center-start]");
  const cMid = center && center.querySelector("[data-center-mid]");
  const cEnd = center && center.querySelector("[data-center-end]");

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dst-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dst-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dst-root){position:relative;overflow:hidden}
:where(.dst-center>[data-center-end]){position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
:where(.dst-line){display:block;position:absolute;pointer-events:none;z-index:4;opacity:.4}
:where(.dst-lh){left:0;width:100%;height:1px}
:where(.dst-lv){top:0;height:100%;width:1px}`;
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

  keep(el);
  el.classList.add("dst-root");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  tiles.forEach((t) => { t.classList.add("dst-tile"); pin(t, { position: "absolute", "box-sizing": "border-box", margin: "0", "max-width": "none", "will-change": "transform", "transform-origin": "50% 50%", transition: "opacity .45s ease" }); });
  if (center) { center.classList.add("dst-center"); pin(center, { position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", "box-sizing": "border-box", margin: "0", "max-width": "none", overflow: "hidden", "z-index": "5" }); }
  [cStart, cMid].forEach((c) => { if (c) pin(c, { transition: "opacity .2s cubic-bezier(.2,.5,.5,1) .1s", "transform-origin": "0 0" }); });
  if (cEnd) pin(cEnd, { opacity: "0", transition: "none" });

  const lines = ["dst-lh", "dst-lh", "dst-lv", "dst-lv"].map((c) => {
    const d = document.createElement("dst-line");
    d.className = "dst-line " + c; d.style.background = o.lineColor; d.style.transition = "none"; el.appendChild(d); return d;
  });

  // krzywa cubic-bezier: x -> y przez wyszukiwanie połówkowe
  const bez = (t, a, b) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  const ease = (x) => {
    if (x <= 0 || x >= 1) return Math.max(0, Math.min(1, x));
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 20; i++) { t = (lo + hi) / 2; if (bez(t, o.curve[0], o.curve[2]) > x) hi = t; else lo = t; }
    return bez(t, o.curve[1], o.curve[3]);
  };

  let W = 0, H = 0, B = 60, progress = 0, state = 0, fromState1 = false, smooth3 = false, smoothTimer = 0, dead = false;

  function layout() {
    W = el.clientWidth; H = el.clientHeight;
    if (!W || !H) return;
    const g = o.gap;
    B = o.button || Math.round(Math.max(44, Math.min(90, Math.min(W, H) * 0.1)));
    const cx = W / 2, cy = H / 2, a = W * o.edgeColumn;
    const x1 = g, x2 = g + a, x5 = W - g - a, x6 = W - g; // skrajne kolumny
    const top = g, bot = H - g;
    // wiatraczek wokół przycisku (B × B) na środku
    const R = [
      [x1, top, x2, cy + B / 2], // 1 lewy górny, wysoki
      [x2 + g, top, cx + B / 2, cy - B / 2 - g], // 2 górny środkowy, szeroki
      [cx + B / 2 + g, top, x5 - g, cy + B / 2], // 3 górny środkowy, wysoki
      [x5, top, x6, cy - B / 2 - g], // 4 prawy górny, niski
      [x1, cy + B / 2 + g, x2, bot], // 5 lewy dolny, niski
      [x2 + g, cy - B / 2, cx - B / 2 - g, bot], // 6 dolny środkowy, wysoki
      [cx - B / 2, cy + B / 2 + g, x5 - g, bot], // 7 dolny środkowy, szeroki
      [x5, cy - B / 2, x6, bot], // 8 prawy dolny, wysoki
    ];
    tiles.forEach((t, i) => {
      const [l, tp, r, b] = R[i];
      Object.assign(t.style, { left: l + "px", top: tp + "px", width: r - l + "px", height: b - tp + "px" });
    });
    lines[0].style.top = cy - B / 2 + "px"; lines[1].style.top = cy + B / 2 + "px";
    lines[2].style.left = cx - B / 2 + "px"; lines[3].style.left = cx + B / 2 + "px";
    state = 0; // wymuś ponowne ustawienie przycisku
    render(false);
  }

  function setSize(px, trans) {
    if (!center) return;
    center.style.transition = trans || "none";
    center.style.width = px + "px"; center.style.height = px + "px";
  }

  function render(animated) {
    if (!W) return;
    const e = ease(progress);
    const s = o.startScale - (o.startScale - 1) * e;
    const fwd = e - 1, bwd = 1 - e;
    const yeet = (Math.max(W, H) - B) / 2 / o.startScale;
    tiles.forEach((t, i) => {
      const [x, y] = o.vectors[i] || [0, 0];
      const tx = (x > 0 ? fwd : bwd) * Math.abs(x * yeet), ty = (y > 0 ? fwd : bwd) * Math.abs(y * yeet);
      t.style.transform = `scale(${s}) translate(${tx}px, ${ty}px)`;
      t.style.pointerEvents = e > 0.95 ? "auto" : "none";
      t.style.opacity = e <= 0 && center ? 0 : 1; // przy dużej karcie kafle czekają ukryte
    });
    if (!center) return;
    const short = Math.min(W, H) - 64;
    const S1 = Math.min(o.maxStart, short), S2 = Math.min(o.maxMid, short);
    const bp2 = 0.05 + Math.max(W, H) / 5000;
    const T = animated ? "width .6s cubic-bezier(.5,0,.2,1), height .6s cubic-bezier(.5,0,.2,1), background-color .6s cubic-bezier(.5,0,.2,1), color .6s cubic-bezier(.5,0,.2,1)" : "none";
    let lineOp = 0.4, k = 0;
    if (e <= 0) {
      if (state !== 1) { state = 1; fromState1 = true; center.style.background = o.startBg; center.style.color = o.startColor; }
      setSize(S1 - 2, T);
      if (cStart) cStart.style.opacity = 1; if (cMid) cMid.style.opacity = 0;
    } else if (e < bp2) {
      if (state !== 2) {
        state = 2; smooth3 = true; clearTimeout(smoothTimer); smoothTimer = setTimeout(() => (smooth3 = false), 650);
        center.style.background = o.midBg; center.style.color = o.midColor;
      }
      setSize(S2, animated && fromState1 ? T : "none");
      if (cStart) cStart.style.opacity = 0; if (cMid) cMid.style.opacity = 1;
    } else {
      k = (e - bp2) / (1 - bp2);
      if (state !== 3) { state = 3; fromState1 = false; center.style.background = o.midBg; center.style.color = o.midColor; }
      const smooth = animated && smooth3 && e < bp2 + 0.1;
      setSize(S2 - k * (S2 - B), smooth ? "width .3s cubic-bezier(0,.8,.4,1), height .3s cubic-bezier(0,.8,.4,1)" : "none");
      if (cStart) cStart.style.opacity = 0; if (cMid) cMid.style.opacity = 0;
      if (e > 0.95) lineOp = 0.4 - ((e - 0.95) / 0.05) * 0.4;
    }
    const sc = `scale(${1 - k * 0.9})`;
    if (cStart) cStart.style.transform = sc; if (cMid) cMid.style.transform = sc;
    if (cEnd) cEnd.style.opacity = Math.max(0, Math.min(1, (k - 0.75) / 0.25));
    lines.forEach((l) => (l.style.opacity = lineOp));
  }

  // ---------- postęp z przewijania strony ----------
  let snapTimer = 0;
  const moving = 1 - Math.max(0, Math.min(0.95, o.hold)); // część drogi, na której mozaika się układa; reszta to postój
  function fromScroll() {
    const r = o.track.getBoundingClientRect();
    const run = (r.height - innerHeight) * moving;
    progress = run > 0 ? Math.max(0, Math.min(1, -r.top / run)) : 0;
    render(true);
    if (!o.snap) return;
    clearTimeout(snapTimer);
    snapTimer = setTimeout(() => {
      const now = o.track.getBoundingClientRect();
      const rest = (now.height - innerHeight) * moving + now.top; // ile zostało do ułożonej mozaiki
      if (now.top < 0 && rest > 0 && rest < 200) window.scrollBy({ top: rest, behavior: "smooth" });
    }, 250);
  }

  const ro = new ResizeObserver(layout);
  ro.observe(el);
  if (o.track && !reduce) { window.addEventListener("scroll", fromScroll, { passive: true }); }
  if (reduce) progress = 1;
  layout();
  if (o.track && !reduce) fromScroll();

  return {
    setProgress(p, animated) { progress = reduce ? 1 : Math.max(0, Math.min(1, p)); render(animated !== false); },
    get progress() { return progress; },
    destroy() {
      if (dead) return;
      dead = true;
      ro.disconnect(); clearTimeout(snapTimer); clearTimeout(smoothTimer);
      window.removeEventListener("scroll", fromScroll);
      lines.forEach((l) => l.remove());
      tiles.forEach((t) => t.classList.remove("dst-tile"));
      if (center) center.classList.remove("dst-center");
      el.classList.remove("dst-root");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { scrollTiles };
```

---

## Animacja 04: Szkic rysowany po najechaniu

**Co znajduje się na animacji:** Po najechaniu na kafel Framework jego tło robi się czarne, prosty schemat z punktami gaśnie, a w jego miejscu ręcznie rysują się dwie białe zakręcone strzałki, druga z lekkim opóźnieniem.

**Jak to jest zrobione:** Strzałki to ścieżki wektorowe z przerywaną linią o długości całej ścieżki. Najechanie zeruje przesunięcie przerwy, więc linia się dorysowuje, a zjechanie cofa ją szybszym przejściem.

**Gdzie pasuje:** Ilustracje i ikony

**Parametry odczytane z oryginału:** Długości kresek 433 i 321. Rysowanie 750 ms cubic-bezier(.5,0,.3,1) oraz 700 ms cubic-bezier(.2,.1,0,1) z opóźnieniem 300 ms, cofanie 200 ms i 300 ms. Tło kafla i znikanie schematu 350 ms cubic-bezier(.4,0,.2,1). Grubość linii clamp(1,5px, 4,5px − 0,2vmin, 5px).

**Gotowy komponent:** `szkic-po-najechaniu.js` (jeden plik, bez zależności).

**Użycie:**

```html
<a class="kafel" href="#" style="position:relative;display:block;width:260px;height:420px">Strategia</a>
<script src="szkic-po-najechaniu.js"></script>
<script>sketchOnHover(document.querySelector(".kafel"));</script>
```

**Kod pliku `szkic-po-najechaniu.js`:**

```js
/**
 * Szkic rysowany po najechaniu
 * Kafel z prostym schematem (trzy punkty i dwie linie): po najechaniu tło ciemnieje, schemat gaśnie,
 * a w jego miejscu ręcznie dorysowują się dwie zakręcone strzałki, druga z lekkim opóźnieniem.
 *
 * Użycie:
 *   <a class="kafel" href="#" style="position:relative;display:block;width:260px;height:420px">Strategia</a>
 *   <script src="szkic-po-najechaniu.js"></script>
 *   <script>sketchOnHover(document.querySelector(".kafel"));</script>
 *
 * Rysunek wstawia sam do kafla. Własne strzałki podasz jako ścieżki SVG w układzie 200 × 300 (opcja arrows).
 * Wygląd kafla w spoczynku (tło, kolor, krój) ustawiasz w swoim CSS. Kolory po najechaniu bierze z opcji, a przejście
 * (transition) kafla ustawia komponent.
 * Zależności: brak. Jeden plik.
 */
function sketchOnHover(tile, options) {
  const o = Object.assign(
    {
      color: "#141414", // kolor schematu w spoczynku
      hoverBg: "#141414", // tło kafla po najechaniu
      hoverFg: "#FFFFFF", // kolor tekstu i szkicu po najechaniu
      stroke: 3, // grubość szkicu (jednostki rysunku 200 × 300)
      points: [[22, 62], [178, 150], [22, 238]], // punkty schematu
      arrows: [
        // 1: z pierwszego punktu, pętla, grot przy drugim punkcie
        "M38 58 C86 34 138 44 128 86 C120 118 86 110 98 84 C112 56 164 84 170 132 M156 124 L170 136 L176 118",
        // 2: z drugiego punktu łukiem w dół do trzeciego
        "M164 160 C110 152 52 168 34 224 M24 210 L32 228 L48 218",
      ],
      inset: "22% 10% 10% 10%", // gdzie w kaflu leży rysunek (góra prawo dół lewo)
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const E = "cubic-bezier(.4,0,.2,1)";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dsk-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dsk-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dsk-tile){position:relative}
:where(.dsk-art){display:block;position:absolute;pointer-events:none}
:where(.dsk-pt){--dsk-f:var(--dsk-c);--dsk-s:var(--dsk-c)}
:where(.dsk-sk){stroke-linecap:round;stroke-linejoin:round;opacity:0;--dsk-off:var(--dsk-len);--dsk-tr:none}
:where(.dsk-sk1){--dsk-tr:stroke-dashoffset .2s cubic-bezier(.2,.1,0,1),opacity .4s}
:where(.dsk-sk2){--dsk-tr:stroke-dashoffset .3s cubic-bezier(.2,.1,0,1),opacity .4s}
:where(.dsk-on .dsk-line){opacity:0}
:where(.dsk-on .dsk-pt){--dsk-f:var(--dsk-hbg);--dsk-s:var(--dsk-hfg)}
:where(.dsk-on .dsk-sk){--dsk-off:0;opacity:1}
:where(.dsk-on .dsk-sk1){--dsk-tr:stroke-dashoffset .75s cubic-bezier(.5,0,.3,1),opacity .4s}
:where(.dsk-on .dsk-sk2){--dsk-tr:stroke-dashoffset .7s cubic-bezier(.2,.1,0,1) .3s,opacity .4s}`;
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

  keep(tile);
  tile.classList.add("dsk-tile");
  if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
  if (reduce) tile.classList.add("dsk-still");
  pin(tile, { "--dsk-c": o.color, "--dsk-hbg": o.hoverBg, "--dsk-hfg": o.hoverFg, transition: reduce ? "none" : `background-color .35s ${E},color .35s ${E}` });

  const art = document.createElement("dsk-art");
  art.style.transition = "none";
  art.className = "dsk-art";
  art.setAttribute("aria-hidden", "true");
  const [t, r, b, l] = o.inset.split(/\s+/);
  Object.assign(art.style, { top: t, right: r, bottom: b, left: l });
  const P = o.points, s = 13;
  const tr = (v) => (reduce ? "none" : v);
  art.innerHTML =
    `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;max-width:none;overflow:visible;transition:none">` +
    `<path class="dsk-line" d="M${P[0]} L${P[1]} L${P[2]}" style="fill:none;stroke:var(--dsk-c);stroke-width:1.6;transition:${tr(`opacity .35s ${E}`)}"/>` +
    o.arrows.map((d, i) => `<path class="dsk-sk dsk-sk${i + 1}" d="${d}" stroke-width="${o.stroke}" style="fill:none;stroke:var(--dsk-hfg);transition:${tr("var(--dsk-tr)")}"/>`).join("") +
    P.map((p) => `<rect class="dsk-pt" x="${p[0] - s / 2}" y="${p[1] - s / 2}" width="${s}" height="${s}" rx="3" style="fill:var(--dsk-f);stroke:var(--dsk-s);stroke-width:2;transition:${tr(`fill .35s ${E},stroke .35s ${E}`)}"/>`).join("") +
    `</svg>`;
  tile.appendChild(art);

  // przerwa w kresce ma długość całej ścieżki: przesunięcie od pełnej długości do zera rysuje linię
  art.querySelectorAll(".dsk-sk").forEach((p) => {
    const L = Math.ceil(p.getTotalLength()) + 2;
    p.style.strokeDasharray = L;
    p.style.setProperty("--dsk-len", L);
    p.style.strokeDashoffset = "var(--dsk-off)";
  });

  // stan najechania: tło i kolor napisu idą parą wprost na kafel, po zjechaniu wraca to, co ustawiła strona
  const own = { all: tile.style.background, bg: tile.style.backgroundColor, ink: tile.style.color };
  const paint = (on) => {
    tile.classList.toggle("dsk-on", on);
    tile.style.backgroundColor = on ? "var(--dsk-hbg)" : own.bg;
    if (!on && own.all && !own.bg) tile.style.background = own.all;
    tile.style.color = on ? "var(--dsk-hfg)" : own.ink;
  };
  let forced = false, over = false, dead = false;
  const enter = () => { over = true; paint(true); }, leave = () => { over = false; paint(forced); };
  const canHover = !window.matchMedia || window.matchMedia("(any-hover: hover)").matches;
  if (canHover) { tile.addEventListener("mouseenter", enter); tile.addEventListener("mouseleave", leave); if (tile.matches(":hover")) enter(); }

  return {
    hover(on) { forced = !!on; paint(forced || over); }, // włącz albo wyłącz stan najechania z kodu
    destroy() {
      if (dead) return;
      dead = true;
      tile.removeEventListener("mouseenter", enter); tile.removeEventListener("mouseleave", leave);
      art.remove();
      tile.classList.remove("dsk-tile", "dsk-on", "dsk-still");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { sketchOnHover };
```

---

## Animacja 05: Rozsuwane cudzysłowy

**Co znajduje się na animacji:** Dwa duże cudzysłowy w rogach żółtego kafla po najechaniu zamieniają się w białe kontury na czarnym tle i przesuwają się do środka.

**Jak to jest zrobione:** Oba znaki to ten sam rysunek, drugi obrócony o 180 stopni. Najechanie zmienia wypełnienie na kolor tła, dodaje biały kontur i przesuwa każdy znak o 40% jego szerokości.

**Gdzie pasuje:** Ilustracje i ikony

**Parametry odczytane z oryginału:** translateX(40%), prawy znak rotateZ(180deg) translateX(40%). Kontur 4 px z vector-effect: non-scaling-stroke. Wszystko 350 ms cubic-bezier(.4,0,.2,1). Szerokość znaku calc(min(6vw, 8vh) + 32px).

**Gotowy komponent:** `cudzyslowy-rozsuwane.js` (jeden plik, bez zależności).

**Użycie:**

```html
<a class="kafel" href="#" style="position:relative;display:block;width:420px;height:320px">Ton głosu</a>
<script src="cudzyslowy-rozsuwane.js"></script>
<script>quotesOnHover(document.querySelector(".kafel"));</script>
```

**Kod pliku `cudzyslowy-rozsuwane.js`:**

```js
/**
 * Rozsuwane cudzysłowy
 * Dwa duże cudzysłowy w przeciwległych rogach kafla. Po najechaniu tło ciemnieje, znaki zmieniają się
 * w białe kontury i przesuwają ku środkowi o 40% swojej szerokości.
 *
 * Użycie:
 *   <a class="kafel" href="#" style="position:relative;display:block;width:420px;height:320px">Ton głosu</a>
 *   <script src="cudzyslowy-rozsuwane.js"></script>
 *   <script>quotesOnHover(document.querySelector(".kafel"));</script>
 *
 * Oba znaki to ten sam rysunek, drugi obrócony o 180 stopni. Własny kształt podasz jako ścieżkę SVG (opcja path).
 * Wygląd kafla w spoczynku (tło, kolor, krój) ustawiasz w swoim CSS. Kolory po najechaniu bierze z opcji, a przejście
 * (transition) kafla ustawia komponent.
 * Zależności: brak. Jeden plik.
 */
function quotesOnHover(tile, options) {
  const o = Object.assign(
    {
      color: "#141414", // kolor znaków w spoczynku
      hoverBg: "#141414", // tło kafla po najechaniu
      hoverFg: "#FFFFFF", // kolor tekstu i konturów po najechaniu
      size: "calc(min(6vw, 8vh) + 32px)", // szerokość jednego znaku (dowolna wartość CSS)
      shift: "40%", // o ile znaki jadą do środka (część ich szerokości)
      strokeWidth: 4, // grubość konturu po najechaniu, px
      inset: "24% 8% 9% 8%", // pole na znaki w kaflu (góra prawo dół lewo)
      viewBox: "0 0 58 46", // układ rysunku znaku
      path: "M2 30 C2 14 10 4 24 0 L26 5 C18 9 14 14 13 19 C20 19 26 24 26 31 C26 38 20 44 13 44 C6 44 2 38 2 30 Z M32 30 C32 14 40 4 54 0 L56 5 C48 9 44 14 43 19 C50 19 56 24 56 31 C56 38 50 44 43 44 C36 44 32 38 32 30 Z", // kształt znaku
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = ".35s cubic-bezier(.4,0,.2,1)";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dqt-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dqt-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dqt-tile){position:relative}
:where(.dqt-box){display:block;position:absolute;pointer-events:none}
:where(.dqt-q){--dqt-f:var(--dqt-c);--dqt-s:transparent;--dqt-t:none}
:where(.dqt-q path){vector-effect:non-scaling-stroke;stroke-linejoin:round}
:where(.dqt-l){left:0;top:0}
:where(.dqt-r){right:0;bottom:0;--dqt-t:rotate(180deg)}
:where(.dqt-on .dqt-q){--dqt-f:var(--dqt-hbg);--dqt-s:var(--dqt-hfg)}
:where(.dqt-on .dqt-l){--dqt-t:translateX(var(--dqt-shift))}
:where(.dqt-on .dqt-r){--dqt-t:rotate(180deg) translateX(var(--dqt-shift))}`;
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

  keep(tile);
  tile.classList.add("dqt-tile");
  if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
  if (reduce) tile.classList.add("dqt-still");
  const vars = { "--dqt-c": o.color, "--dqt-hbg": o.hoverBg, "--dqt-hfg": o.hoverFg, "--dqt-size": o.size, "--dqt-shift": o.shift, "--dqt-sw": o.strokeWidth + "px" };
  pin(tile, vars);
  pin(tile, { transition: reduce ? "none" : `background-color ${T},color ${T}` });

  const box = document.createElement("dqt-box");
  box.className = "dqt-box";
  box.setAttribute("aria-hidden", "true");
  const [t, r, b, l] = o.inset.split(/\s+/);
  Object.assign(box.style, { top: t, right: r, bottom: b, left: l });
  const Q = `position:absolute;width:var(--dqt-size);height:auto;max-width:none;overflow:visible;fill:var(--dqt-f);stroke:var(--dqt-s);stroke-width:var(--dqt-sw);transform:var(--dqt-t);transition:${reduce ? "none" : `fill ${T},stroke ${T},transform ${T}`}`;
  const svg = (cls) => `<svg class="dqt-q ${cls}" viewBox="${o.viewBox}" style="${Q}"><path d="${o.path}" style="transition:none"/></svg>`;
  box.innerHTML = svg("dqt-l") + svg("dqt-r");
  box.style.transition = "none"; // sam kafel zmienia kolor napisu, cudze *{transition:…} nie dokłada tu drugiego przejścia
  tile.appendChild(box);

  // stan najechania: tło i kolor napisu idą parą wprost na kafel, po zjechaniu wraca to, co ustawiła strona
  const own = { all: tile.style.background, bg: tile.style.backgroundColor, ink: tile.style.color };
  const paint = (on) => {
    tile.classList.toggle("dqt-on", on);
    tile.style.backgroundColor = on ? "var(--dqt-hbg)" : own.bg;
    if (!on && own.all && !own.bg) tile.style.background = own.all;
    tile.style.color = on ? "var(--dqt-hfg)" : own.ink;
  };
  let forced = false, over = false, dead = false;
  const enter = () => { over = true; paint(true); }, leave = () => { over = false; paint(forced); };
  const canHover = !window.matchMedia || window.matchMedia("(any-hover: hover)").matches;
  if (canHover) { tile.addEventListener("mouseenter", enter); tile.addEventListener("mouseleave", leave); if (tile.matches(":hover")) enter(); }

  return {
    hover(on) { forced = !!on; paint(forced || over); }, // stan najechania z kodu
    destroy() {
      if (dead) return;
      dead = true;
      tile.removeEventListener("mouseenter", enter); tile.removeEventListener("mouseleave", leave);
      box.remove();
      tile.classList.remove("dqt-tile", "dqt-on", "dqt-still");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { quotesOnHover };
```

---

## Animacja 06: Ikona z wypełnienia w kontur

**Co znajduje się na animacji:** Kafle Logo, Typography i Iconography po najechaniu robią się czarne, a ich znak traci kolor i zostaje sam biały kontur. Litery Aa dodatkowo przechodzą w kursywę i lekko przesuwają się w prawo.

**Jak to jest zrobione:** Logo ma dwie warstwy animacji Lottie, pełną i konturową, które zamieniają się przezroczystością. Litery i kłódka to wektory, którym przejście CSS zmienia wypełnienie na przezroczyste i włącza biały kontur, a litery dostają oś kursywy fontu zmiennego.

**Gdzie pasuje:** Ilustracje i ikony

**Parametry odczytane z oryginału:** 350 ms cubic-bezier(.4,0,.2,1) dla tła, wypełnienia i konturu. Kontur 2 px (logo 5 px). Aa: font-variation-settings 'ital' od 0 do 1, translateX(2%). Lottie 5.12.2 wbudowane w Webflow.

**Gotowy komponent:** `wypelnienie-w-kontur.js` (jeden plik, bez zależności).

**Użycie:**

```html
<a class="kafel" href="#" style="position:relative;display:block;width:260px;height:380px">Ikony</a>
<script src="wypelnienie-w-kontur.js"></script>
<script>
  fillToOutline(document.querySelector(".kafel"), { mark: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40"/></svg>' });
  // albo napis: fillToOutline(kafel, { text: "Aa" });
</script>
```

**Kod pliku `wypelnienie-w-kontur.js`:**

```js
/**
 * Ikona z wypełnienia w kontur
 * Po najechaniu kafel ciemnieje, a jego znak traci kolor i zostaje sam biały kontur.
 * Napis (np. „Aa”) dodatkowo pochyla się jak kursywa i lekko przesuwa w prawo.
 *
 * Użycie:
 *   <a class="kafel" href="#" style="position:relative;display:block;width:260px;height:380px">Ikony</a>
 *   <script src="wypelnienie-w-kontur.js"></script>
 *   <script>
 *     fillToOutline(document.querySelector(".kafel"), { mark: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40"/></svg>' });
 *     // albo napis: fillToOutline(kafel, { text: "Aa" });
 *   </script>
 *
 * Znak: dowolny SVG (kształty dostają wypełnienie i kontur) albo tekst w kroju strony.
 * Wygląd kafla w spoczynku (tło, kolor, krój) ustawiasz w swoim CSS. Kolory po najechaniu bierze z opcji, a przejście
 * (transition) kafla ustawia komponent.
 * Zależności: brak. Jeden plik.
 */
function fillToOutline(tile, options) {
  const o = Object.assign(
    {
      mark: null, // SVG jako tekst albo element; null = element [data-mark] w kaflu
      text: null, // zamiast SVG: napis, np. "Aa"
      color: "#141414", // kolor wypełnienia w spoczynku
      hoverBg: "#141414", // tło kafla po najechaniu
      hoverFg: "#FFFFFF", // kolor tekstu i konturu po najechaniu
      strokeWidth: 2, // grubość konturu, px
      size: "46%", // szerokość znaku (SVG) względem kafla
      font: "inherit", // krój napisu
      fontSize: "min(12vw, 20vh)", // wielkość napisu
      slant: -9, // pochylenie napisu po najechaniu, stopnie (0 = bez)
      nudge: "2%", // przesunięcie napisu w prawo po najechaniu
      pad: "9%", // odstęp znaku od prawego dolnego rogu
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = ".35s cubic-bezier(.4,0,.2,1)";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dfo-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dfo-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dfo-tile){position:relative}
:where(.dfo-mark){display:block;position:absolute;right:var(--dfo-pad);bottom:var(--dfo-pad);pointer-events:none;line-height:0;--dfo-f:var(--dfo-c);--dfo-s:transparent}
:where(.dfo-text){display:block;position:absolute;right:var(--dfo-pad);bottom:calc(var(--dfo-pad) - .12em);pointer-events:none;line-height:1;color:var(--dfo-c);-webkit-text-stroke:var(--dfo-sw) transparent;transform-origin:50% 100%;white-space:nowrap}
:where(.dfo-on .dfo-mark){--dfo-f:transparent;--dfo-s:var(--dfo-hfg)}
:where(.dfo-on .dfo-text){color:transparent;-webkit-text-stroke-color:var(--dfo-hfg);transform:translateX(var(--dfo-nudge)) skewX(var(--dfo-slant))}`;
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

  keep(tile);
  tile.classList.add("dfo-tile");
  if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
  if (reduce) tile.classList.add("dfo-still");
  const vars = { "--dfo-c": o.color, "--dfo-hbg": o.hoverBg, "--dfo-hfg": o.hoverFg, "--dfo-sw": o.strokeWidth + "px", "--dfo-pad": o.pad, "--dfo-nudge": o.nudge, "--dfo-slant": o.slant + "deg" };
  pin(tile, vars);
  pin(tile, { transition: reduce ? "none" : `background-color ${T},color ${T}` });

  let node, made = true;
  if (o.text != null) {
    node = document.createElement("dfo-text");
    node.className = "dfo-text";
    node.textContent = o.text;
    node.style.fontFamily = o.font;
    node.style.fontSize = o.fontSize;
    node.style.transition = reduce ? "none" : `color ${T},-webkit-text-stroke-color ${T},transform ${T}`;
  } else {
    node = document.createElement("dfo-mark");
    node.style.transition = "none";
    node.className = "dfo-mark";
    node.style.width = o.size;
    const src = o.mark || tile.querySelector("[data-mark]");
    if (typeof src === "string") node.innerHTML = src;
    else if (src) { made = false; src.parentNode.insertBefore(node, src); node.appendChild(src); }
    // styl inline, który znak miał już wcześniej, zostaje (np. kształt z fill:none)
    const soft = (n, css) => { for (const k in css) if (!n.style.getPropertyValue(k)) pin(n, { [k]: css[k] }); };
    node.querySelectorAll("svg").forEach((s) => pin(s, { width: "100%", height: "auto", "max-width": "none", overflow: "visible", transition: "none" }));
    node.querySelectorAll("svg *").forEach((n) => soft(n, { fill: "var(--dfo-f)", stroke: "var(--dfo-s)", "stroke-width": "var(--dfo-sw)", "vector-effect": "non-scaling-stroke", "stroke-linejoin": "round", transition: reduce ? "none" : `fill ${T},stroke ${T}` }));
  }
  node.setAttribute("aria-hidden", "true");
  if (!node.parentNode) tile.appendChild(node);

  // stan najechania: tło i kolor napisu idą parą wprost na kafel, po zjechaniu wraca to, co ustawiła strona
  const own = { all: tile.style.background, bg: tile.style.backgroundColor, ink: tile.style.color };
  const paint = (on) => {
    tile.classList.toggle("dfo-on", on);
    tile.style.backgroundColor = on ? "var(--dfo-hbg)" : own.bg;
    if (!on && own.all && !own.bg) tile.style.background = own.all;
    tile.style.color = on ? "var(--dfo-hfg)" : own.ink;
  };
  let forced = false, over = false, dead = false;
  const enter = () => { over = true; paint(true); }, leave = () => { over = false; paint(forced); };
  const canHover = !window.matchMedia || window.matchMedia("(any-hover: hover)").matches;
  if (canHover) { tile.addEventListener("mouseenter", enter); tile.addEventListener("mouseleave", leave); if (tile.matches(":hover")) enter(); }

  return {
    hover(on) { forced = !!on; paint(forced || over); }, // stan najechania z kodu
    destroy() {
      if (dead) return;
      dead = true;
      tile.removeEventListener("mouseenter", enter); tile.removeEventListener("mouseleave", leave);
      if (!made && node.firstChild) node.parentNode.insertBefore(node.firstChild, node);
      node.remove();
      tile.classList.remove("dfo-tile", "dfo-on", "dfo-still");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { fillToOutline };
```

---

## Animacja 07: Kwadraty zamieniają się miejscami

**Co znajduje się na animacji:** Na kaflu Color dwa kwadraty z kółkami ułożone po przekątnej po najechaniu stają się konturami i jednocześnie przeskakują na swoje przeciwne miejsca.

**Jak to jest zrobione:** Każdy kwadrat przesuwa się o pełną swoją szerokość w przeciwną stronę, więc oba lądują w miejscu drugiego. Wypełnienie znika, a zostaje biała ramka.

**Gdzie pasuje:** Ilustracje i ikony

**Parametry odczytane z oryginału:** Kwadrat 1 translate(calc(100% − 1px), 1px), kwadrat 2 translate(calc(−100% + 1px), −1px). Ramka 2 px biała. 350 ms cubic-bezier(.4,0,.2,1).

**Gotowy komponent:** `kwadraty-zamiana.js` (jeden plik, bez zależności).

**Użycie:**

```html
<a class="kafel" href="#" style="position:relative;display:block;width:320px;height:400px">Kolor</a>
<script src="kwadraty-zamiana.js"></script>
<script>swapSquares(document.querySelector(".kafel"));</script>
```

**Kod pliku `kwadraty-zamiana.js`:**

```js
/**
 * Kwadraty zamieniają się miejscami
 * Dwa kwadraty z kółkami ułożone po przekątnej. Po najechaniu kafel ciemnieje, kwadraty stają się
 * białymi ramkami i jednocześnie przeskakują na przeciwną przekątną.
 *
 * Użycie:
 *   <a class="kafel" href="#" style="position:relative;display:block;width:320px;height:400px">Kolor</a>
 *   <script src="kwadraty-zamiana.js"></script>
 *   <script>swapSquares(document.querySelector(".kafel"));</script>
 *
 * Każdy kwadrat jedzie o pełną swoją szerokość w bok, więc oba lądują w wolnych rogach.
 * Wygląd kafla w spoczynku (tło, kolor, krój) ustawiasz w swoim CSS. Kolory po najechaniu bierze z opcji, a przejście
 * (transition) kafla ustawia komponent.
 * Zależności: brak. Jeden plik.
 */
function swapSquares(tile, options) {
  const o = Object.assign(
    {
      size: "min(7vw, 10vh)", // bok jednego kwadratu (dowolna wartość CSS)
      blocks: ["#E8590C", "#141414"], // kolory kwadratów: lewy górny, prawy dolny
      dots: ["#141414", "#E8590C"], // kolory kółek w kwadratach
      hoverBg: "#141414", // tło kafla po najechaniu
      hoverFg: "#FFFFFF", // kolor tekstu i ramek po najechaniu
      border: 2, // grubość ramek, px
      pad: "9%", // odstęp pary od prawego dolnego rogu kafla
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = ".35s cubic-bezier(.4,0,.2,1)";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dsw-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dsw-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dsw-tile){position:relative}
:where(.dsw-pair){display:block;position:absolute;right:var(--dsw-pad);bottom:var(--dsw-pad);width:calc(var(--dsw-size) * 2);height:calc(var(--dsw-size) * 2);pointer-events:none}
:where(.dsw-b){display:block;position:absolute;width:var(--dsw-size);height:var(--dsw-size);box-sizing:border-box;border:var(--dsw-bw) solid transparent}
:where(.dsw-b1){left:0;top:0;background:var(--dsw-b1)}
:where(.dsw-b2){right:0;bottom:0;background:var(--dsw-b2)}
:where(.dsw-d){display:block;position:absolute;inset:20%;border-radius:42%;box-sizing:border-box;border:var(--dsw-bw) solid transparent}
:where(.dsw-b1 .dsw-d){background:var(--dsw-d1)}
:where(.dsw-b2 .dsw-d){background:var(--dsw-d2)}
:where(.dsw-on .dsw-b,.dsw-on .dsw-d){background-color:transparent;border-color:var(--dsw-hfg)}
:where(.dsw-on .dsw-b1){transform:translate(calc(100% - 1px),1px)}
:where(.dsw-on .dsw-b2){transform:translate(calc(-100% + 1px),-1px)}`;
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

  keep(tile);
  tile.classList.add("dsw-tile");
  if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
  if (reduce) tile.classList.add("dsw-still");
  const vars = {
    "--dsw-size": o.size, "--dsw-pad": o.pad, "--dsw-bw": o.border + "px", "--dsw-hbg": o.hoverBg, "--dsw-hfg": o.hoverFg,
    "--dsw-b1": o.blocks[0], "--dsw-b2": o.blocks[1], "--dsw-d1": o.dots[0], "--dsw-d2": o.dots[1],
  };
  pin(tile, vars);
  pin(tile, { transition: reduce ? "none" : `background-color ${T},color ${T}` });

  const pair = document.createElement("dsw-pair");
  pair.className = "dsw-pair";
  pair.setAttribute("aria-hidden", "true");
  const move = `style="transition:${reduce ? "none" : `background-color ${T},border-color ${T},transform ${T}`}"`;
  const dot = `<dsw-d class="dsw-d" style="transition:${reduce ? "none" : `background-color ${T},border-color ${T}`}"></dsw-d>`;
  pair.innerHTML = `<dsw-b class="dsw-b dsw-b1" ${move}>${dot}</dsw-b><dsw-b class="dsw-b dsw-b2" ${move}>${dot}</dsw-b>`;
  pair.style.transition = "none"; // sam kafel zmienia kolor napisu, cudze *{transition:…} nie dokłada tu drugiego przejścia
  tile.appendChild(pair);

  // stan najechania: tło i kolor napisu idą parą wprost na kafel, po zjechaniu wraca to, co ustawiła strona
  const own = { all: tile.style.background, bg: tile.style.backgroundColor, ink: tile.style.color };
  const paint = (on) => {
    tile.classList.toggle("dsw-on", on);
    tile.style.backgroundColor = on ? "var(--dsw-hbg)" : own.bg;
    if (!on && own.all && !own.bg) tile.style.background = own.all;
    tile.style.color = on ? "var(--dsw-hfg)" : own.ink;
  };
  let forced = false, over = false, dead = false;
  const enter = () => { over = true; paint(true); }, leave = () => { over = false; paint(forced); };
  const canHover = !window.matchMedia || window.matchMedia("(any-hover: hover)").matches;
  if (canHover) { tile.addEventListener("mouseenter", enter); tile.addEventListener("mouseleave", leave); if (tile.matches(":hover")) enter(); }

  return {
    hover(on) { forced = !!on; paint(forced || over); }, // stan najechania z kodu
    destroy() {
      if (dead) return;
      dead = true;
      tile.removeEventListener("mouseenter", enter); tile.removeEventListener("mouseleave", leave);
      pair.remove();
      tile.classList.remove("dsw-tile", "dsw-on", "dsw-still");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { swapSquares };
```

---

## Animacja 08: Słońce zachodzi, wschodzi księżyc

**Co znajduje się na animacji:** Na kaflu Imagery z pagórkami i słońcem najechanie gasi kolory do konturów, a słońce znika za wzgórzem obracając się po łuku, podczas gdy z drugiej strony wschodzi księżyc. Po zjechaniu wraca dzień.

**Jak to jest zrobione:** Słońce i księżyc siedzą na przeciwnych końcach jednego obracanego koła. Skrypt po 100 ms najechania obraca koło o pół obrotu, a księżyc obraca w przeciwną stronę, żeby nie stał do góry nogami. Licznik obrotów sprawia, że koło zawsze kręci się do przodu.

**Gdzie pasuje:** Ilustracje i ikony

**Parametry odczytane z oryginału:** Kąt koła 360 × n − 25 + 180 stopni w nocy, 360 × n − 25 w dzień. transform 700 ms cubic-bezier(.4,.2,.2,1). Wzgórza i tło obrazka 350 ms cubic-bezier(.4,0,.2,1).

**Gotowy komponent:** `dzien-i-noc.js` (jeden plik, bez zależności).

**Użycie:**

```html
<a class="kafel" href="#" style="position:relative;display:block;width:420px;height:320px">Obrazy</a>
<script src="dzien-i-noc.js"></script>
<script>dayNightOnHover(document.querySelector(".kafel"));</script>
```

**Kod pliku `dzien-i-noc.js`:**

```js
/**
 * Słońce zachodzi, wschodzi księżyc
 * Kafel z obrazkiem (wzgórza i słońce). Po najechaniu kolory gasną do białych konturów, słońce zachodzi
 * po łuku za wzgórze, a z drugiej strony wschodzi księżyc. Po zjechaniu wraca dzień.
 *
 * Użycie:
 *   <a class="kafel" href="#" style="position:relative;display:block;width:420px;height:320px">Obrazy</a>
 *   <script src="dzien-i-noc.js"></script>
 *   <script>dayNightOnHover(document.querySelector(".kafel"));</script>
 *
 * Słońce i księżyc siedzą na przeciwnych końcach jednego koła, które obraca się zawsze do przodu
 * (licznik obrotów), a księżyc kręci się w przeciwną stronę, żeby nie stanął do góry nogami.
 * Wygląd kafla w spoczynku (tło, kolor, krój) ustawiasz w swoim CSS. Kolory po najechaniu bierze z opcji, a przejście
 * (transition) kafla ustawia komponent.
 * Zależności: brak. Jeden plik.
 */
function dayNightOnHover(tile, options) {
  const o = Object.assign(
    {
      width: "46%", // szerokość obrazka względem kafla
      ratio: 1.25, // proporcje obrazka (szerokość / wysokość)
      pad: "9%", // odstęp obrazka od prawego dolnego rogu
      sky: "#FFFFFF", // tło obrazka
      hills: "#E8590C", // kolor wzgórz
      sun: "#141414", // kolor słońca i księżyca
      hoverBg: "#141414", // tło kafla po najechaniu
      hoverFg: "#FFFFFF", // kolor tekstu i konturów po najechaniu
      tilt: -25, // kąt koła w dzień, stopnie
      delay: 100, // po ilu ms od najechania zaczyna się noc
      hillsPath: "M0 36 C18 14 34 54 58 38 S88 8 100 14 V75 H0 Z", // kształt wzgórz w układzie 100 × 75
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = ".35s cubic-bezier(.4,0,.2,1)", R = ".7s cubic-bezier(.4,.2,.2,1)";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("ddn-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "ddn-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.ddn-tile){position:relative}
:where(.ddn-pic){display:block;position:absolute;right:var(--ddn-pad);bottom:var(--ddn-pad);overflow:hidden;pointer-events:none;background:var(--ddn-sky);--ddn-hf:var(--ddn-hills);--ddn-bf:var(--ddn-sun);--ddn-s:transparent}
:where(.ddn-frame){display:block;position:absolute;inset:0;border:2px solid var(--ddn-hfg);opacity:0;z-index:4}
:where(.ddn-wheel){display:block;position:absolute;top:25%;left:17%;height:70%;aspect-ratio:1}
:where(.ddn-body *,.ddn-hills path){vector-effect:non-scaling-stroke}
:where(.ddn-sunb){top:0}
:where(.ddn-moonb){bottom:0}
:where(.ddn-on .ddn-pic){background-color:transparent;--ddn-hf:var(--ddn-hbg);--ddn-bf:transparent;--ddn-s:var(--ddn-hfg)}
:where(.ddn-on .ddn-frame){opacity:1}`;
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

  keep(tile);
  tile.classList.add("ddn-tile");
  if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
  if (reduce) tile.classList.add("ddn-still");
  const vars = { "--ddn-pad": o.pad, "--ddn-sky": o.sky, "--ddn-hills": o.hills, "--ddn-sun": o.sun, "--ddn-hbg": o.hoverBg, "--ddn-hfg": o.hoverFg };
  pin(tile, vars);
  pin(tile, { transition: reduce ? "none" : `background-color ${T},color ${T}` });

  const pic = document.createElement("ddn-pic");
  pic.className = "ddn-pic";
  pic.setAttribute("aria-hidden", "true");
  pic.style.width = o.width;
  pic.style.aspectRatio = String(o.ratio);
  const tr = (v) => (reduce ? "none" : v);
  pic.style.transition = tr(`background-color ${T}`);
  const BODY = `position:absolute;left:35%;width:auto;height:30%;max-width:none;aspect-ratio:1;overflow:visible;fill:var(--ddn-bf);stroke:var(--ddn-s);stroke-width:2px;transition:${tr(`fill ${T},stroke ${T},transform ${R}`)}`;
  const HILLS = `position:absolute;left:-4px;bottom:-4px;width:calc(100% + 8px);height:calc(75% + 4px);max-width:none;z-index:2;fill:var(--ddn-hf);stroke:var(--ddn-s);stroke-width:2px;transition:${tr(`fill ${T},stroke ${T}`)}`;
  pic.innerHTML =
    `<ddn-wheel class="ddn-wheel" style="transition:${tr(`transform ${R}`)}">` +
    `<svg class="ddn-body ddn-sunb" viewBox="0 0 100 100" style="${BODY}"><circle cx="50" cy="50" r="46" style="transition:none"/></svg>` +
    `<svg class="ddn-body ddn-moonb" viewBox="0 0 100 100" style="${BODY}"><path d="M58 6 A46 46 0 1 0 94 62 A36 36 0 1 1 58 6 Z" style="transition:none"/></svg>` +
    "</ddn-wheel>" +
    `<svg class="ddn-hills" viewBox="0 0 100 75" preserveAspectRatio="none" style="${HILLS}"><path d="${o.hillsPath}" style="transition:none"/></svg>` +
    `<ddn-frame class="ddn-frame" style="transition:${tr(`opacity ${T}`)}"></ddn-frame>`;
  tile.appendChild(pic);
  const wheel = pic.querySelector(".ddn-wheel"), moon = pic.querySelector(".ddn-moonb");

  // licznik dni: koło zawsze obraca się do przodu, w nocy o pół obrotu dalej niż w dzień
  let days = 0, timer = 0, night = false;
  const turn = (deg) => { wheel.style.transform = `rotate(${deg}deg)`; moon.style.transform = `rotate(${-deg}deg)`; };
  const setNight = () => { turn(360 * days + o.tilt + 180); days += 1; night = true; };
  const setDay = () => { turn(360 * days + o.tilt); night = false; };
  setDay();

  // stan najechania: tło i kolor napisu idą parą wprost na kafel, po zjechaniu wraca to, co ustawiła strona
  const own = { all: tile.style.background, bg: tile.style.backgroundColor, ink: tile.style.color };
  const paint = (on) => {
    tile.classList.toggle("ddn-on", on);
    tile.style.backgroundColor = on ? "var(--ddn-hbg)" : own.bg;
    if (!on && own.all && !own.bg) tile.style.background = own.all;
    tile.style.color = on ? "var(--ddn-hfg)" : own.ink;
  };
  let dead = false;
  const enter = () => { clearTimeout(timer); paint(true); timer = setTimeout(setNight, reduce ? 0 : o.delay); };
  const leave = () => { clearTimeout(timer); paint(false); if (night) setDay(); };
  const canHover = !window.matchMedia || window.matchMedia("(any-hover: hover)").matches;
  if (canHover) { tile.addEventListener("mouseenter", enter); tile.addEventListener("mouseleave", leave); }

  return {
    hover(on) { on ? enter() : leave(); }, // stan najechania z kodu
    destroy() {
      if (dead) return;
      dead = true;
      clearTimeout(timer);
      tile.removeEventListener("mouseenter", enter); tile.removeEventListener("mouseleave", leave);
      pic.remove();
      tile.classList.remove("ddn-tile", "ddn-on", "ddn-still");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { dayNightOnHover };
```

---

## Animacja 09: Uchwyty krzywej się wydłużają

**Co znajduje się na animacji:** Na kaflu Motion narysowana jest krzywa animacji z dwoma uchwytami. Po najechaniu uchwyty wysuwają się do połowy kafla, krzywa staje się bardziej stroma, a całość zmienia kolor na biały.

**Jak to jest zrobione:** Punkty i odcinki uchwytów to zwykłe elementy HTML ustawione absolutnie. Najechanie zmienia ich położenie i szerokość przejściem CSS.

**Gdzie pasuje:** Ilustracje i ikony

**Parametry odczytane z oryginału:** Punkt 2 left od 25% do 50%, punkt 3 right od 30% do 50%, uchwyty width od 25% i 30% do 50%. Grubość 2 px. 350 ms cubic-bezier(.4,0,.2,1).

**Gotowy komponent:** `uchwyty-krzywej.js` (jeden plik, bez zależności).

**Użycie:**

```html
<a class="kafel" href="#" style="position:relative;display:block;width:260px;height:420px">Ruch</a>
<script src="uchwyty-krzywej.js"></script>
<script>curveHandles(document.querySelector(".kafel"));</script>
```

**Kod pliku `uchwyty-krzywej.js`:**

```js
/**
 * Uchwyty krzywej się wydłużają
 * Na kaflu narysowana krzywa animacji z dwoma uchwytami. Po najechaniu uchwyty wysuwają się do połowy
 * kafla, krzywa robi się bardziej stroma, a całość zmienia kolor na biały.
 *
 * Użycie:
 *   <a class="kafel" href="#" style="position:relative;display:block;width:260px;height:420px">Ruch</a>
 *   <script src="uchwyty-krzywej.js"></script>
 *   <script>curveHandles(document.querySelector(".kafel"));</script>
 *
 * Kształt liczy skrypt w każdej klatce przejścia (350 ms), więc punkty, uchwyty i krzywa jadą razem.
 * Wygląd kafla w spoczynku (tło, kolor, krój) ustawiasz w swoim CSS. Kolory po najechaniu bierze z opcji, a przejście
 * (transition) kafla ustawia komponent.
 * Zależności: brak. Jeden plik.
 */
function curveHandles(tile, options) {
  const o = Object.assign(
    {
      color: "#141414", // kolor krzywej i punktów w spoczynku
      hoverBg: "#141414", // tło kafla po najechaniu
      hoverFg: "#FFFFFF", // kolor tekstu i rysunku po najechaniu
      from: [0.25, 0.3], // długość uchwytów w spoczynku (dolny, górny) jako część szerokości
      to: [0.5, 0.5], // długość uchwytów po najechaniu
      duration: 350, // czas przejścia, ms
      point: 12, // bok punktu, px
      line: 2, // grubość linii, px
      inset: "22% 11% 9% 11%", // pole na rysunek w kaflu (góra prawo dół lewo)
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = ".35s cubic-bezier(.4,0,.2,1)";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dch-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dch-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dch-tile){position:relative}
:where(.dch-box){display:block;position:absolute;pointer-events:none;--dch-f:var(--dch-c);--dch-s:var(--dch-c)}
:where(.dch-on .dch-box){--dch-f:var(--dch-hbg);--dch-s:var(--dch-hfg)}`;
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

  keep(tile);
  tile.classList.add("dch-tile");
  if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
  if (reduce) tile.classList.add("dch-still");
  const vars = { "--dch-c": o.color, "--dch-hbg": o.hoverBg, "--dch-hfg": o.hoverFg };
  pin(tile, vars);
  pin(tile, { transition: reduce ? "none" : `background-color ${T},color ${T}` });

  const box = document.createElement("dch-box");
  box.style.transition = "none";
  box.className = "dch-box";
  box.setAttribute("aria-hidden", "true");
  const [t, r, b, l] = o.inset.split(/\s+/);
  Object.assign(box.style, { top: t, right: r, bottom: b, left: l });
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;max-width:none;overflow:visible;transition:none";
  // przejście tylko na kolorach: położenie punktów i krzywej liczy skrypt, więc cudze *{transition:…} nie może go opóźniać
  const LOOK = { "dch-ln": `fill:none;stroke:var(--dch-s);transition:${reduce ? "none" : `stroke ${T}`}`, "dch-pt": `fill:var(--dch-f);stroke:var(--dch-s);transition:${reduce ? "none" : `fill ${T},stroke ${T}`}` };
  const mk = (tag, cls) => { const e = document.createElementNS(NS, tag); e.setAttribute("class", cls); e.style.cssText = LOOK[cls]; svg.appendChild(e); return e; };
  const curve = mk("path", "dch-ln"), tan1 = mk("path", "dch-ln"), tan2 = mk("path", "dch-ln");
  const pts = [0, 1, 2, 3].map(() => mk("rect", "dch-pt"));
  [curve, tan1, tan2].forEach((p) => p.setAttribute("stroke-width", o.line));
  pts.forEach((p) => { p.setAttribute("width", o.point); p.setAttribute("height", o.point); p.setAttribute("rx", o.point / 4); p.setAttribute("stroke-width", o.line); });
  box.appendChild(svg);
  tile.appendChild(box);

  // krzywa przejścia cubic-bezier(.4,0,.2,1) do wygładzenia ruchu uchwytów
  const bz = (t, a, b) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  const ease = (x) => { let lo = 0, hi = 1, t = x; for (let i = 0; i < 18; i++) { t = (lo + hi) / 2; if (bz(t, 0.4, 0.2) > x) hi = t; else lo = t; } return bz(t, 0, 1); };

  let W = 0, H = 0, k = 0, from = 0, target = 0, t0 = 0, raf = 0;
  function draw() {
    if (!W) return;
    const m = o.point / 2 + 1, w = W - 2 * m, h = H - 2 * m;
    const a = o.from[0] + (o.to[0] - o.from[0]) * k, c = o.from[1] + (o.to[1] - o.from[1]) * k;
    const P = [[m, m + h], [m + a * w, m + h], [m + (1 - c) * w, m], [m + w, m]];
    curve.setAttribute("d", `M${P[0]} C${P[1]} ${P[2]} ${P[3]}`);
    tan1.setAttribute("d", `M${P[0]} L${P[1]}`);
    tan2.setAttribute("d", `M${P[3]} L${P[2]}`);
    pts.forEach((p, i) => { p.setAttribute("x", P[i][0] - o.point / 2); p.setAttribute("y", P[i][1] - o.point / 2); });
  }
  function frame(now) {
    const u = Math.min(1, (now - t0) / o.duration);
    k = from + (target - from) * ease(u);
    draw();
    raf = u < 1 ? requestAnimationFrame(frame) : 0;
  }
  function go(on) {
    target = on ? 1 : 0;
    if (reduce) { k = target; draw(); return; }
    from = k; t0 = performance.now();
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function layout() { W = box.clientWidth; H = box.clientHeight; svg.setAttribute("viewBox", `0 0 ${W} ${H}`); draw(); }

  const ro = new ResizeObserver(layout);
  ro.observe(box);
  layout();

  // stan najechania: tło i kolor napisu idą parą wprost na kafel, po zjechaniu wraca to, co ustawiła strona
  const own = { all: tile.style.background, bg: tile.style.backgroundColor, ink: tile.style.color };
  const paint = (on) => {
    tile.classList.toggle("dch-on", on);
    tile.style.backgroundColor = on ? "var(--dch-hbg)" : own.bg;
    if (!on && own.all && !own.bg) tile.style.background = own.all;
    tile.style.color = on ? "var(--dch-hfg)" : own.ink;
  };
  let dead = false;
  const enter = () => { paint(true); go(true); };
  const leave = () => { paint(false); go(false); };
  const canHover = !window.matchMedia || window.matchMedia("(any-hover: hover)").matches;
  if (canHover) { tile.addEventListener("mouseenter", enter); tile.addEventListener("mouseleave", leave); }

  return {
    hover(on) { on ? enter() : leave(); }, // stan najechania z kodu
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf); ro.disconnect();
      tile.removeEventListener("mouseenter", enter); tile.removeEventListener("mouseleave", leave);
      box.remove();
      tile.classList.remove("dch-tile", "dch-on", "dch-still");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { curveHandles };
```

---

## Animacja 10: Kafel rozrasta się w podstronę

**Co znajduje się na animacji:** Po kliknięciu kafla pozostałe kafle gasną, a kliknięty rośnie do całego ekranu i robi się ciemny. Jego rysunek znika, mały tytuł powiększa się do dużego nagłówka, a przycisk menu maleje i odjeżdża do lewej krawędzi. Po chwili otwiera się podstrona z tym samym nagłówkiem w tym samym miejscu.

**Jak to jest zrobione:** Skrypt wstrzymuje przejście pod link, dodaje klasę zamykania menu i klasę powiększenia klikniętego kafla, a po 600 ms zmienia adres. Kafel ustawia się na 100% szerokości i wysokości okna od tej krawędzi, przy której leżał. Na ekranach węższych niż 992 px i przy ograniczonym ruchu działa zwykły link. Nasz komponent powiększa kopię kafla do rozmiaru swojego kontenera, nie ma przycisku menu, a zamiast zmiany adresu może wywołać Twoją funkcję i potem wrócić do siatki.

**Gdzie pasuje:** Karty i listy, Przejścia

**Parametry odczytane z oryginału:** Kafel 600 ms cubic-bezier(.65,0,.15,1). Tytuł top 50%, translateY(-50%) scale(4), 600 ms cubic-bezier(.4,0,.2,1). Rysunek w kaflu opacity 0 w 300 ms. Inne kafle opacity 0 w 200 ms. Przycisk menu @keyframes scaleToClose 300 ms do skali 2/3, przejazd do krawędzi 500 ms cubic-bezier(.6,0,0,1) od 50 ms. Zmiana adresu po 600 ms.

**Gotowy komponent:** `kafel-w-podstrone.js` (jeden plik, bez zależności).

**Użycie:**

```html
<nav id="menu" style="display:grid;grid-template-columns:1fr 1fr;height:100vh">
  <a data-tile href="/lekcja-1"><span data-tile-title>Lekcja 1</span></a>
  <a data-tile href="/lekcja-2"><span data-tile-title>Lekcja 2</span></a>
</nav>
<script src="kafel-w-podstrone.js"></script>
<script>tileToPage(document.getElementById("menu"));</script>
```

**Kod pliku `kafel-w-podstrone.js`:**

```js
/**
 * Kafel rozrasta się w podstronę
 * Po kliknięciu kafla pozostałe gasną, a kliknięty rośnie do rozmiaru całego pola, ciemnieje,
 * a jego mały tytuł powiększa się do nagłówka. Po 600 ms przejście oddaje stery: zmienia adres albo woła funkcję.
 *
 * Użycie:
 *   <nav id="menu" style="display:grid;grid-template-columns:1fr 1fr;height:100vh">
 *     <a data-tile href="/lekcja-1"><span data-tile-title>Lekcja 1</span></a>
 *     <a data-tile href="/lekcja-2"><span data-tile-title>Lekcja 2</span></a>
 *   </nav>
 *   <script src="kafel-w-podstrone.js"></script>
 *   <script>tileToPage(document.getElementById("menu"));</script>
 *
 * Kafel rośnie do rozmiaru kontenera (na pełnym ekranie: do całego okna). Na wąskich ekranach
 * i przy ograniczonym ruchu działa zwykły link. Wygląd kafli ustawiasz w swoim CSS, kolory podstrony (tło razem
 * z kolorem tytułu) w opcjach. Przejście (transition) kafli ustawia komponent.
 * Zależności: brak. Jeden plik.
 */
function tileToPage(container, options) {
  const o = Object.assign(
    {
      tiles: "[data-tile]", // selektor kafli
      title: "[data-tile-title]", // selektor tytułu w kaflu
      pageBg: "#141414", // kolor, w który przechodzi kafel
      pageFg: "#FFFFFF", // kolor tytułu na podstronie
      titleScale: 4, // ile razy rośnie tytuł
      duration: 600, // czas przejścia, ms
      minWidth: 992, // poniżej tej szerokości okna: zwykły link
      onNavigate: null, // (href, page, tile) => {} zamiast zmiany adresu; page to powiększony kafel
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dtp-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dtp-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dtp-root){position:relative}
:where(.dtp-page>*:not(.dtp-title)){transition:opacity .3s ease}
:where(.dtp-page.dtp-big>*:not(.dtp-title)){opacity:0}`;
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

  keep(container);
  container.classList.add("dtp-root");
  if (getComputedStyle(container).position === "static") container.style.position = "relative";
  const tiles = Array.from(container.querySelectorAll(o.tiles));
  tiles.forEach((t) => { t.classList.add("dtp-fade"); pin(t, { transition: "opacity .2s ease" }); });
  // gaszenie siatki: wprost na kaflach, a przy powrocie wraca to, co miały wcześniej
  const own = new Map(tiles.map((t) => [t, [t.style.opacity, t.style.pointerEvents]]));
  const closing = (on) => {
    container.classList.toggle("dtp-closing", on);
    own.forEach(([op, ev], t) => { t.style.opacity = on ? "0" : op; t.style.pointerEvents = on ? "none" : ev; });
  };

  let page = null, source = null, timer = 0, busy = false, dead = false, kids = [], seen = "";

  function open(tile) {
    if (busy) return;
    busy = true;
    const cr = container.getBoundingClientRect(), r = tile.getBoundingClientRect();
    const titleEl = tile.querySelector(o.title);
    const tr = titleEl ? titleEl.getBoundingClientRect() : null;
    const cs = getComputedStyle(tile);

    // kopia kafla nad siatką: to ona rośnie, oryginał chowa się razem z resztą
    page = tile.cloneNode(true);
    page.classList.remove("dtp-fade");
    page.classList.add("dtp-page");
    page.removeAttribute("href");
    page.setAttribute("aria-hidden", "true");
    // to jest kopia, więc wszystko, co ją ustawia i porusza, siedzi na niej wprost
    Object.assign(page.style, {
      position: "absolute", margin: "0", zIndex: "99", boxSizing: "border-box", overflow: "hidden", maxWidth: "none", maxHeight: "none", minWidth: "0", minHeight: "0",
      transitionProperty: "left,top,width,height,border-radius,background-color", transitionTimingFunction: "cubic-bezier(.65,0,.15,1)",
    });
    const x = r.left - cr.left + container.scrollLeft, y = r.top - cr.top + container.scrollTop;
    Object.assign(page.style, {
      left: x + "px", top: y + "px", width: r.width + "px", height: r.height + "px",
      transitionDuration: "0s", backgroundColor: cs.backgroundColor, borderRadius: cs.borderRadius, transform: "none",
    });
    const pTitle = titleEl && page.querySelector(o.title);
    if (pTitle) {
      pTitle.classList.add("dtp-title");
      Object.assign(pTitle.style, { position: "absolute", margin: "0", transformOrigin: "0 50%", whiteSpace: "nowrap", transitionProperty: "top,transform,color", transitionTimingFunction: "cubic-bezier(.4,0,.2,1)", transitionDelay: "0s" });
      Object.assign(pTitle.style, { left: tr.left - r.left + "px", top: tr.top - r.top + "px", transitionDuration: "0s", transform: "translateY(0) scale(1)" });
      pTitle.dataset.y0 = tr.top - r.top;
    }
    kids = Array.from(page.children).filter((c) => c !== pTitle).map((c) => [c, c.style.opacity]);
    kids.forEach(([c]) => { c.style.transition = "opacity .3s ease"; });
    container.appendChild(page);
    source = tile;
    keep(tile);
    seen = tile.style.visibility;
    tile.style.visibility = "hidden";
    closing(true);
    void page.offsetWidth;

    const d = o.duration / 1000 + "s";
    Object.assign(page.style, {
      transitionDuration: d, left: 0, top: 0, width: container.clientWidth + "px", height: container.clientHeight + "px",
      borderRadius: "0px", backgroundColor: o.pageBg, color: o.pageFg,
    });
    page.classList.add("dtp-big");
    kids.forEach(([c]) => { c.style.opacity = "0"; });
    if (pTitle) Object.assign(pTitle.style, { transitionDuration: d, top: "50%", transform: `translateY(-50%) scale(${o.titleScale})`, color: o.pageFg });

    timer = setTimeout(() => {
      busy = false;
      const href = tile.getAttribute("href");
      if (o.onNavigate) o.onNavigate(href, page, tile);
      else if (href) window.location.href = href;
    }, o.duration);
  }

  // powrót do siatki (przydaje się, gdy podstrona otwiera się w tym samym dokumencie)
  function back() {
    if (!page || busy) return;
    busy = true;
    const cr = container.getBoundingClientRect(), r = source.getBoundingClientRect();
    const cs = getComputedStyle(source);
    const pTitle = page.querySelector(".dtp-title");
    Object.assign(page.style, {
      left: r.left - cr.left + "px", top: r.top - cr.top + "px", width: r.width + "px", height: r.height + "px",
      borderRadius: cs.borderRadius, backgroundColor: cs.backgroundColor, color: cs.color,
    });
    page.classList.remove("dtp-big");
    kids.forEach(([c, op]) => { c.style.opacity = op; });
    if (pTitle) Object.assign(pTitle.style, { top: pTitle.dataset.y0 + "px", transform: "translateY(0) scale(1)", color: "" });
    closing(false);
    timer = setTimeout(() => { page.remove(); page = null; source.style.visibility = seen; busy = false; }, o.duration);
  }

  const onClick = (e) => {
    const tile = e.target.closest(o.tiles);
    if (!tile || !container.contains(tile) || tile.classList.contains("dtp-page")) return;
    if (reduce || window.innerWidth < o.minWidth) return; // zwykły link
    e.preventDefault();
    open(tile);
  };
  container.addEventListener("click", onClick);

  return {
    open(i) { const t = typeof i === "number" ? tiles[i] : i; if (t && !reduce) open(t); }, // otwórz kafel z kodu
    back, // wróć do siatki
    get page() { return page; },
    destroy() {
      if (dead) return;
      dead = true;
      clearTimeout(timer);
      container.removeEventListener("click", onClick);
      if (page) page.remove();
      tiles.forEach((t) => t.classList.remove("dtp-fade"));
      container.classList.remove("dtp-root", "dtp-closing");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { tileToPage };
```

---

## Animacja 11: Wejście sekcji otwierającej

**Co znajduje się na animacji:** Na ciemnej podstronie cienkie jasne linie siatki rozciągają się ze środka na obie strony, jedna po drugiej, i po chwili przygasają. Prawie równocześnie z nimi kolejno wyłaniają się rozrzucone dookoła tytułu elementy, lekko powiększając się do pełnego rozmiaru.

**Jak to jest zrobione:** Na starcie skrypt ściska linie do zera, a elementy zmniejsza do 90% i robi całkiem przezroczyste, po czym zdejmuje te style każdemu z rosnącym opóźnieniem. Kolory zmienione klasą startową, na nagraniu widać to na liniach, wracają chwilę później osobnym przejściem. Nasz komponent rozciąga linie od lewej i górnej krawędzi, a każdy element pokazuje najpierw jako szkic z samej kreski i dopiero potem oddaje mu kolor.

**Gdzie pasuje:** Wejście strony, Hero

**Parametry odczytane z oryginału:** Linie poziome opóźnienie i × 200 ms, pionowe i × 200 + 100 ms, elementy i × 80 + 160 ms. transform i opacity 700 ms cubic-bezier(.6,0,.6,1), linie od scaleX(0) i scaleY(0), elementy od scale(0.9). Kolory, ramki, obrysy i wypełnienia 300 ms ease-in-out z opóźnieniem większym o 400 ms.

**Gotowy komponent:** `wejscie-siatki.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="otwarcie" style="position:relative;height:100vh">
  <h1>Kolor</h1>
  <div data-enter class="karta">…</div>
  <div data-enter class="kwadrat"><i data-wire class="kropka"></i></div>
</section>
<script src="wejscie-siatki.js"></script>
<script>gridEntrance(document.getElementById("otwarcie"), { rows: [0.2, 0.8], cols: [0.5] });</script>
```

**Kod pliku `wejscie-siatki.js`:**

```js
/**
 * Wejście sekcji otwierającej
 * Najpierw rozciągają się cienkie linie siatki, jedna po drugiej, potem kolejno wyskakują elementy
 * rozrzucone wokół tytułu: z 90% do pełnego rozmiaru, najpierw jako szkic z kreski, a kolor dochodzi chwilę później.
 *
 * Użycie:
 *   <section id="otwarcie" style="position:relative;height:100vh">
 *     <h1>Kolor</h1>
 *     <div data-enter class="karta">…</div>
 *     <div data-enter class="kwadrat"><i data-wire class="kropka"></i></div>
 *   </section>
 *   <script src="wejscie-siatki.js"></script>
 *   <script>gridEntrance(document.getElementById("otwarcie"), { rows: [0.2, 0.8], cols: [0.5] });</script>
 *
 * Elementy [data-enter] wchodzą w kolejności z HTML. Na czas szkicu tracą tło i dostają kreskę;
 * to samo dzieje się z elementami [data-wire] w ich środku. Wygląd elementów ustawiasz w swoim CSS: po wejściu
 * komponent oddaje im własne kolory i przejścia, zostają po nim tylko linie.
 * Zależności: brak. Jeden plik.
 */
function gridEntrance(el, options) {
  const o = Object.assign(
    {
      rows: [0.2, 0.8], // linie poziome: położenie jako część wysokości
      cols: [0.08, 0.92], // linie pionowe: położenie jako część szerokości
      lineColor: "#E5E1D8", // kolor linii po wejściu
      wireColor: "#141414", // kolor kreski szkicu (linie i elementy na starcie)
      lineStep: 200, // odstęp między kolejnymi liniami, ms
      itemStep: 80, // odstęp między kolejnymi elementami, ms
      itemStart: 160, // opóźnienie pierwszego elementu, ms
      duration: 700, // czas wejścia jednego elementu, ms
      colorDelay: 400, // o ile później od ruchu dochodzi kolor, ms
      fromScale: 0.9, // skala elementu na starcie
      autoplay: true, // start od razu
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(.6,0,.6,1)";

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("dge-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "dge-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.dge-host){position:relative}
:where(.dge-line){display:block;position:absolute;pointer-events:none;background:var(--dge-line)}
:where(.dge-h){left:0;width:100%;height:1px;transform-origin:0 50%}
:where(.dge-v){top:0;height:100%;width:1px;transform-origin:50% 0}
:where(.dge-line.dge-wire){background-color:var(--dge-wire)}`;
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
  keep(el);
  el.classList.add("dge-host");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.setProperty("--dge-line", o.lineColor);
  el.style.setProperty("--dge-wire", o.wireColor);

  const line = (cls, side, at) => { const d = document.createElement("dge-line"); d.className = "dge-line " + cls; d.style[side] = at * 100 + "%"; el.insertBefore(d, el.firstChild); return d; };
  const hs = o.rows.map((y) => line("dge-h", "top", y));
  const vs = o.cols.map((x) => line("dge-v", "left", x));
  const items = Array.from(el.querySelectorAll("[data-enter]"));
  items.forEach((it) => { keep(it); it.classList.add("dge-item"); });

  // szkic idzie wprost na elementy użytkownika, bo ma przykryć ich własne tło i kolory; potem wraca styl sprzed szkicu
  const WIRE = { "background-color": "transparent", color: "var(--dge-wire)", "border-color": "var(--dge-wire)", "box-shadow": "inset 0 0 0 1px var(--dge-wire)", fill: "transparent", stroke: "var(--dge-wire)" };
  const rest = new Map();
  const wire = (n) => { keep(n); if (!rest.has(n)) rest.set(n, n.getAttribute("style")); n.style.transition = "none"; for (const k in WIRE) n.style.setProperty(k, WIRE[k]); };
  const unwire = (n, transition) => { n.style.cssText = rest.get(n) || ""; n.style.transition = transition; };
  const settle = () => { rest.forEach((v, n) => { if (v === null) { if (n.getAttribute("style") !== null) n.removeAttribute("style"); } else n.setAttribute("style", v); }); rest.clear(); };
  const wires = (it) => Array.from(it.querySelectorAll("[data-wire]")).filter((w) => !items.includes(w));

  function setUp() {
    settle(); // powtórka w trakcie wejścia: najpierw styl sprzed poprzedniego szkicu
    [...hs, ...vs].forEach((l) => (l.style.transition = "none"));
    items.forEach((it) => [it, ...wires(it)].forEach(wire));
    [...hs, ...vs, ...items].forEach((e) => e.classList.add("dge-wire"));
    hs.forEach((l) => (l.style.transform = "scaleX(0)"));
    vs.forEach((l) => (l.style.transform = "scaleY(0)"));
    items.forEach((it) => { it.style.transform = `scale(${o.fromScale})`; it.style.opacity = "0"; });
  }

  // ruch i przezroczystość od razu z opóźnieniem, kolory później osobnym, krótkim przejściem
  function enter(e, delay) {
    const cd = delay + o.colorDelay, D = o.duration / 1000 + "s";
    const colors = `color .3s ${cd}ms ease-in-out, background-color .3s ${cd}ms ease-in-out, border-color .3s ${cd}ms ease-in-out, box-shadow .3s ${cd}ms ease-in-out, fill .3s ${cd}ms ease-in-out, stroke .3s ${cd}ms ease-in-out`;
    const move = `opacity ${D} ${delay}ms ${EASE}, transform ${D} ${delay}ms ${EASE}, ${colors}`;
    if (rest.has(e)) { wires(e).forEach((w) => unwire(w, colors)); unwire(e, move); }
    else { e.style.transition = move; e.style.transform = ""; e.style.opacity = ""; }
    e.classList.remove("dge-wire");
  }

  let timer = 0, dead = false;
  function play() {
    clearTimeout(timer);
    if (reduce) return; // bez ruchu: linie i elementy od razu w stanie końcowym
    setUp();
    void el.offsetHeight;
    hs.forEach((l, i) => enter(l, i * o.lineStep));
    vs.forEach((l, i) => enter(l, i * o.lineStep + o.lineStep / 2));
    items.forEach((it, i) => enter(it, i * o.itemStep + o.itemStart));
    // po wejściu elementy odzyskują własne przejścia (inaczej ich :hover na stronie zostałby spowolniony)
    timer = setTimeout(settle, Math.max(0, items.length - 1) * o.itemStep + o.itemStart + Math.max(o.duration, o.colorDelay + 300) + 100);
  }

  if (o.autoplay || reduce) play();

  return {
    play, // odtwórz wejście od początku
    destroy() {
      if (dead) return;
      dead = true;
      clearTimeout(timer);
      [...hs, ...vs].forEach((l) => l.remove());
      items.forEach((it) => it.classList.remove("dge-item", "dge-wire"));
      el.classList.remove("dge-host");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { gridEntrance };
```

---

## Animacja 12: Edytor krzywej z samolotem

**Co znajduje się na animacji:** Obok tytułu Motion leży krzywa animacji z dwoma uchwytami do przeciągania. Po puszczeniu uchwytu przez ekran przelatuje papierowy samolot, przyspieszając i zwalniając dokładnie tak, jak wygląda ustawiona krzywa, a pod krzywą widać jej zapis.

**Jak to jest zrobione:** Przeciąganie uchwytu przelicza jego położenie na wartości krzywej i od nowa rysuje ścieżkę wektorową. Po puszczeniu skrypt cofa kolejny z pięciu samolotów na start bez animacji, wpisuje mu tę krzywą jako krzywą przejścia CSS i po 100 ms zleca lot.

**Gdzie pasuje:** Hero, Ilustracje i ikony

**Parametry odczytane z oryginału:** Start p1 (65, 100), p2 (45, 0), czyli cubic-bezier(0.65, 0, 0.45, 1). Pole 384 × 768 px, dwa razy wyższe niż szerokie, uchwyty ograniczone do zakresu od 0 do 100 w obu osiach. Lot translate(1600px, −600px) w 3000 ms. 5 samolotów na zmianę.

**Gotowy komponent:** `edytor-krzywej.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="krzywa" style="width:240px;height:240px"></div>
<script src="edytor-krzywej.js"></script>
<script>
  const ed = curveEditor(document.getElementById("krzywa"), { onChange: (css) => console.log(css) });
</script>
```

**Kod pliku `edytor-krzywej.js`:**

```js
/**
 * Edytor krzywej
 * Pole z krzywą animacji i dwoma uchwytami do przeciągania; po puszczeniu uchwytu przez scenę
 * przelatuje papierowy samolot, przyspieszając i zwalniając dokładnie według ustawionej krzywej.
 *
 * Użycie:
 *   <div id="krzywa" style="width:240px;height:240px"></div>
 *   <script src="edytor-krzywej.js"></script>
 *   <script>
 *     const ed = curveEditor(document.getElementById("krzywa"), { onChange: (css) => console.log(css) });
 *   </script>
 *
 * Element jest polem krzywej (kwadrat od 0 do 1 w obu osiach). Pod nim komponent dopisuje zapis
 * cubic-bezier(...). Samoloty lecą w warstwie nałożonej na `stage` (domyślnie całe okno).
 * Lot to zwykłe przejście CSS z ustawioną krzywą, więc samolot jest wiernym podglądem easingu.
 * Rozmiar pola ustawiasz w swoim CSS, kolory krzywej, linii i samolotu w opcjach.
 * Przy włączonym „ogranicz ruch” w systemie samolot nie leci, krzywa i zapis działają.
 *
 * Zależności: brak. Jeden plik.
 */
function curveEditor(el, options) {
  const o = Object.assign(
    {
      p1: [0.65, 0], // pierwszy uchwyt (x, y) w układzie cubic-bezier
      p2: [0.45, 1], // drugi uchwyt
      overshoot: 0, // ile uchwyt może wyjść poza pole w pionie (0.5 = krzywa z odbiciem); oryginał 0
      duration: 3000, // czas lotu samolotu w ms
      planes: 5, // ile samolotów krąży na zmianę
      stage: null, // element, nad którym latają samoloty; null = całe okno
      start: [0.08, 0.9], // punkt startu samolotu w ułamkach szerokości i wysokości sceny
      flight: null, // wektor lotu [dx, dy] w px; null = liczony z rozmiaru sceny (w prawo i w górę)
      planeSize: 64, // szerokość samolotu w px
      color: "#141414", // kolor krzywej i uchwytów
      guide: "rgba(20,20,20,.14)", // kolor linii pomocniczych
      planeColor: "#E8590C", // kolor samolotu
      label: true, // pokazuj zapis cubic-bezier pod polem
      onChange: null, // funkcja(cssString) wołana przy każdej zmianie krzywej
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";
  const P = "cke-";

  // ---------- style ----------
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("cke-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "cke-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.cke-field){position:relative;touch-action:none;user-select:none}
:where(.cke-stage){position:relative}
:where(.cke-handle){position:absolute;width:16px;height:16px;border-radius:50%;cursor:grab;display:grid;place-items:center}
:where(.cke-handle)::after{content:"";width:10px;height:10px;border-radius:50%;background:var(--cke-c);box-shadow:0 0 0 3px #fff;transition:transform .2s cubic-bezier(.4,0,.2,1)}
:where(.cke-handle:hover)::after,:where(.cke-handle.cke-on)::after{transform:scale(1.35)}
:where(.cke-handle.cke-on){cursor:grabbing}
:where(.cke-end){display:block;position:absolute;width:8px;height:8px;border-radius:50%;background:var(--cke-c)}
:where(.cke-label){display:block;position:absolute;left:50%;transform:translateX(-50%);top:calc(100% + 12px);white-space:nowrap;font:500 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--cke-c);opacity:.8}
:where(.cke-layer){display:block;inset:0;pointer-events:none;overflow:hidden;z-index:5}
:where(.cke-plane){display:block;position:absolute;left:0;top:0;will-change:transform}`;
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

  // ---------- pole krzywej ----------
  keep(el);
  el.classList.add("cke-field");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.setProperty("--cke-c", o.color);

  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", P + "svg");
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;max-width:none;overflow:visible;transition:none";
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  el.appendChild(svg);
  const mk = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); n.setAttribute("vector-effect", "non-scaling-stroke"); n.style.transition = "none"; svg.appendChild(n); return n; };
  // linie pomocnicze: krawędzie pola przedłużone poza nie, jak siatka strony
  mk("line", { x1: -30, y1: 0, x2: 130, y2: 0, stroke: o.guide, "stroke-width": 1 });
  mk("line", { x1: -30, y1: 100, x2: 130, y2: 100, stroke: o.guide, "stroke-width": 1 });
  mk("line", { x1: 0, y1: -30, x2: 0, y2: 130, stroke: o.guide, "stroke-width": 1 });
  mk("line", { x1: 100, y1: -30, x2: 100, y2: 130, stroke: o.guide, "stroke-width": 1 });
  const line1 = mk("line", { x1: 0, y1: 100, stroke: o.color, "stroke-width": 1, opacity: 0.55 });
  const line2 = mk("line", { x1: 100, y1: 0, stroke: o.color, "stroke-width": 1, opacity: 0.55 });
  const curve = mk("path", { fill: "none", stroke: o.color, "stroke-width": 2, "stroke-linecap": "round" });

  const dot = (x, y) => { const d = document.createElement("cke-end"); d.className = P + "end"; d.style.cssText = "margin:-4px 0 0 -4px;transition:none"; d.style.left = x + "%"; d.style.top = y + "%"; el.appendChild(d); return d; };
  const ends = [dot(0, 100), dot(100, 0)];
  const handle = () => { const h = document.createElement("cke-handle"); h.className = P + "handle"; h.style.cssText = "margin:-8px 0 0 -8px;transition:none"; h.setAttribute("role", "slider"); h.setAttribute("aria-label", "Uchwyt krzywej"); el.appendChild(h); return h; };
  const h1 = handle(), h2 = handle();
  let label = null;
  if (o.label) { label = document.createElement("cke-label"); label.className = P + "label"; label.style.transition = "none"; el.appendChild(label); }

  // punkty w układzie cubic-bezier: x od 0 do 1, y od 0 (dół) do 1 (góra)
  const p1 = { x: o.p1[0], y: o.p1[1] }, p2 = { x: o.p2[0], y: o.p2[1] };
  let css = "";
  const r2 = (v) => (Math.round(v * 100) / 100).toFixed(2);

  function render() {
    const sx = (p) => p.x * 100, sy = (p) => (1 - p.y) * 100;
    curve.setAttribute("d", `M0,100 C${sx(p1)},${sy(p1)} ${sx(p2)},${sy(p2)} 100,0`);
    line1.setAttribute("x2", sx(p1)); line1.setAttribute("y2", sy(p1));
    line2.setAttribute("x1", sx(p2)); line2.setAttribute("y1", sy(p2));
    h1.style.left = sx(p1) + "%"; h1.style.top = sy(p1) + "%";
    h2.style.left = sx(p2) + "%"; h2.style.top = sy(p2) + "%";
    css = `cubic-bezier(${r2(p1.x)}, ${r2(p1.y)}, ${r2(p2.x)}, ${r2(p2.y)})`;
    if (label) label.textContent = css;
    if (o.onChange) o.onChange(css);
  }

  // ---------- przeciąganie ----------
  let dragging = null;
  function moveTo(point, e) {
    const r = el.getBoundingClientRect();
    point.x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    point.y = Math.max(-o.overshoot, Math.min(1 + o.overshoot, 1 - (e.clientY - r.top) / r.height));
    render();
  }
  function down(e) {
    const h = e.currentTarget;
    e.preventDefault();
    dragging = { h, point: h === h1 ? p1 : p2, id: e.pointerId };
    h.classList.add(P + "on");
    try { h.setPointerCapture(e.pointerId); } catch (_) {}
  }
  function move(e) { if (dragging && e.pointerId === dragging.id) moveTo(dragging.point, e); }
  function up(e) {
    if (!dragging || e.pointerId !== dragging.id) return;
    dragging.h.classList.remove(P + "on");
    dragging = null;
    fly();
  }
  for (const h of [h1, h2]) { h.addEventListener("pointerdown", down); h.addEventListener("pointermove", move); h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up); }

  // ---------- samoloty ----------
  const stage = o.stage || document.body;
  const layer = document.createElement("cke-layer");
  layer.className = P + "layer";
  layer.style.position = stage === document.body ? "fixed" : "absolute";
  if (stage !== document.body) {
    keep(stage);
  stage.classList.add("cke-stage");
  if (getComputedStyle(stage).position === "static") stage.style.position = "relative";
  }
  stage.appendChild(layer);

  const planeSvg = (c) =>
    `<svg viewBox="0 0 48 30" width="100%" style="display:block;width:100%;height:auto;max-width:none;overflow:visible;transition:none" aria-hidden="true">
      <path d="M1 3 L47 15 L15 16 Z" fill="${c}"/>
      <path d="M15 16 L47 15 L9 28 Z" fill="${c}" opacity=".7"/>
      <path d="M15 16 L20 22 L47 15 Z" fill="${c}" opacity=".45"/>
    </svg>`;
  const planes = [];
  for (let i = 0; i < o.planes; i++) {
    const p = document.createElement("cke-plane");
    p.className = P + "plane";
    p.style.transition = "transform 0s";
    p.style.width = o.planeSize + "px";
    p.innerHTML = planeSvg(o.planeColor);
    p.style.opacity = "0";
    layer.appendChild(p);
    planes.push(p);
  }
  let planeIndex = 0;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  // Cofnij samolot na start bez animacji, wpisz mu krzywą i po chwili zleć lot.
  function fly() {
    if (reduce || !planes.length) return;
    const W = layer.clientWidth, H = layer.clientHeight;
    const [dx, dy] = o.flight || [W * 1.15, -H * 0.95];
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    const x0 = W * o.start[0] - o.planeSize / 2, y0 = H * o.start[1];
    const p = planes[planeIndex];
    planeIndex = (planeIndex + 1) % planes.length;
    p.style.transitionDuration = "0s";
    p.style.transitionTimingFunction = css;
    p.style.transform = `translate(${x0}px,${y0}px) rotate(${angle}deg)`;
    p.style.opacity = "1";
    later(() => {
      p.style.transitionDuration = o.duration + "ms";
      p.style.transform = `translate(${x0 + dx}px,${y0 + dy}px) rotate(${angle}deg)`;
    }, 100);
  }

  render();
  let dead = false;

  return {
    fly,
    // ustaw uchwyty z kodu: setPoints([x1, y1], [x2, y2])
    setPoints(a, b) { if (a) { p1.x = a[0]; p1.y = a[1]; } if (b) { p2.x = b[0]; p2.y = b[1]; } render(); },
    get value() { return css; },
    get points() { return [[p1.x, p1.y], [p2.x, p2.y]]; },
    destroy() {
      if (dead) return;
      dead = true;
      for (const t of timers) clearTimeout(t);
      for (const h of [h1, h2]) { h.removeEventListener("pointerdown", down); h.removeEventListener("pointermove", move); h.removeEventListener("pointerup", up); h.removeEventListener("pointercancel", up); h.remove(); }
      svg.remove(); ends.forEach((d) => d.remove()); if (label) label.remove();
      layer.remove();
      el.classList.remove(P + "field"); stage.classList.remove("cke-stage");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { curveEditor };
```

---

## Animacja 13: Menu z przyciskiem na sprężynie

**Co znajduje się na animacji:** Mały niebieski przycisk przy lewej krawędzi po kliknięciu jedzie na środek ekranu, po drodze rozpłaszcza się i odbija jak guma, a dookoła niego z dużej odległości wjeżdża osiem kolorowych kafli i składa się w mozaikę. Zamknięcie odtwarza to w drugą stronę.

**Jak to jest zrobione:** Klasa otwarcia przesuwa menu krzywą z mocnym rozpędem, a przycisk dostaje osobną animację klatkową, która kolejno rozciąga go w poziomie i ściska w pionie. Kafle w stanie zamkniętym są dwukrotnie powiększone i odsunięte daleko od środka, a otwarcie zdejmuje te przesunięcia.

**Gdzie pasuje:** Menu

**Parametry odczytane z oryginału:** Menu 500 ms cubic-bezier(.6,0,0,1). Otwarcie @keyframes nav-button-open 400 ms od 100 ms, skala (2; 0,7) w 20%, (1,2; 0,82) w 40%, (1; 0,93) w 60%, (0,98; 0,97) w 75%. Zamknięcie nav-button-close 300 ms, (1,9; 0,7) w 60%. Kafle z scale(2) translate(wektor × (max(100vw,100vh) − 90px) / −4), 500 ms od 100 ms. Tło menu białe 300 ms od 200 ms. Ikona przycisku opacity i scale(0.8) 300 ms cubic-bezier(.25,0,.25,1).

**Gotowy komponent:** `menu-sprezyste.js` (jeden plik, bez zależności).

**Użycie:**

```html
<script src="menu-sprezyste.js"></script>
<script>
  const menu = springMenu({ tiles: [
    { label: "Kursy", color: "#141414", ink: "#FAF8F4", art: "01" }, // ... razem 8 kafli
  ], onSelect: (i) => console.log("kafel", i) });
</script>
```

**Kod pliku `menu-sprezyste.js`:**

```js
/**
 * Menu sprężyste
 * Mały przycisk przy lewej krawędzi po kliknięciu jedzie na środek ekranu, po drodze rozpłaszcza się
 * i odbija jak guma, a dookoła niego z daleka wjeżdża osiem kafli i składa się w mozaikę.
 *
 * Użycie:
 *   <script src="menu-sprezyste.js"></script>
 *   <script>
 *     const menu = springMenu({ tiles: [
 *       { label: "Kursy", color: "#141414", ink: "#FAF8F4", art: "01" }, // ... razem 8 kafli
 *     ], onSelect: (i) => console.log("kafel", i) });
 *   </script>
 *
 * Mozaika to wiatraczek: 8 kafli dookoła kwadratowej dziury, w którą wpada przycisk. W stanie
 * zamkniętym kafle są dwa razy większe i odsunięte daleko poza ekran, a otwarcie zdejmuje te
 * przesunięcia jednym przejściem CSS. Przycisk dostaje osobną animację klatkową (rozpłaszczenie).
 * Menu siedzi w `container` (domyślnie całe okno). Escape zamyka.
 * Telefon (wąski, pionowy ekran): kafle układają się w dwóch kolumnach i czterech rzędach wokół tego samego przycisku,
 * napisy są większe, a wciśnięty kafel lekko się ugina. Na ekranie dotykowym zamknięty przycisk ma co najmniej 44 px
 * i mieści się w całości przy krawędzi, więc zostaw mu z lewej ok. 60 px miejsca.
 * Kolory, zaokrąglenie i odstępy bierze z opcji, reguły button{…} strony ich nie ruszą.
 * Przy włączonym „ogranicz ruch” menu pojawia się i znika bez ruchu.
 *
 * Zależności: brak. Jeden plik.
 */
function springMenu(options) {
  const o = Object.assign(
    {
      container: null, // element, w którym otwiera się menu; null = całe okno (position: fixed)
      tiles: [], // 8 kafli: { label, color, ink, art (HTML w prawym dolnym rogu) }
      buttonColor: "#E8590C", // kolor przycisku
      iconColor: "#FFFFFF", // kolor ikon na przycisku
      backdrop: "#FFFFFF", // tło pod otwartym menu
      buttonSize: null, // bok przycisku w px po otwarciu; null = 10% krótszego boku, od 48 do 90
      gap: null, // odstęp kafli w px; null = 10 (6 na małym ekranie)
      edgeX: null, // środek zamkniętego przycisku od lewej krawędzi w px; null = 1/3 boku przycisku
      radius: 10, // zaokrąglenie kafli w px
      closeOnSelect: true, // zamknij po kliknięciu kafla
      onSelect: null, // funkcja(index, tile, event) po kliknięciu kafla
      onToggle: null, // funkcja(isOpen) po otwarciu albo zamknięciu
      label: "Menu", // etykieta przycisku dla czytników ekranu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "smn-";
  const host = o.container || document.body;

  // kierunki, z których wlatują kafle (w jednostkach „rzutu”), w kolejności: górny rząd od lewej, dolny od lewej
  const YEET = [[4, 2], [-0.1, 1], [-1, -0.1], [-4, 2], [4, -2], [1, 0.1], [0.1, -1], [-4, -2]];
  // to samo na telefonie (cztery rzędy po dwa kafle), wartości z wąskiej wersji oryginału
  const YEET_PHONE = [[2, 3], [-2, 3], [0.25, 1.5], [-1.5, 0.25], [1.5, -0.25], [-0.25, -1.5], [2, -3], [-2, -3]];

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("smn-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "smn-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.smn-host){position:relative}
:where(.smn-root){display:block;inset:0;pointer-events:none;z-index:60;overflow:hidden;--smn-swoop:cubic-bezier(.6,0,0,1);--smn-ease:cubic-bezier(.4,0,.2,1);--smn-fs:clamp(10px,1.25vw,15px);--smn-ta:auto}
:where(.smn-phone){--smn-fs:15px;-webkit-tap-highlight-color:transparent}
:where(.smn-phone.smn-open){--smn-ta:none}
:where(.smn-bg){display:block;position:absolute;inset:0;opacity:0;--smn-tr:opacity .3s var(--smn-ease)}
:where(.smn-open .smn-bg){opacity:1;pointer-events:auto;--smn-tr:opacity .3s var(--smn-ease) .2s}
:where(.smn-menu){display:block;position:absolute;left:0;top:0;transform:translate(var(--smn-mx),var(--smn-my));--smn-tr:transform .5s var(--smn-swoop) .05s}
:where(.smn-open .smn-menu){transform:none;--smn-tr:transform .5s var(--smn-swoop)}
:where(.smn-tile){--smn-tf:scale(2) translate(var(--smn-tx),var(--smn-ty));--smn-op:0;--smn-ol:none;--smn-oo:0px;--smn-tr:transform .5s var(--smn-swoop),opacity .15s linear .4s}
:where(.smn-open .smn-tile){--smn-tf:none;--smn-op:1;pointer-events:auto;--smn-tr:transform .5s var(--smn-swoop) .1s,opacity 0s}
:where(.smn-phone.smn-open .smn-tile:active){--smn-tf:scale(.96);--smn-tr:transform .12s ease-out}
:where(.smn-tile:focus-visible){--smn-ol:3px solid currentColor;--smn-oo:-6px}
:where(.smn-label){display:inline}
:where(.smn-phone .smn-label){position:absolute;left:.9em;top:.8em}
:where(.smn-art){display:block;position:absolute;right:.5em;bottom:.35em;line-height:.85;font-family:"Archivo Black",Inter,sans-serif;font-weight:400}
:where(.smn-btn){pointer-events:auto;--smn-tf:scale(var(--smn-s,.666667))}
:where(.smn-btn svg){grid-area:1/1;--smn-op:1;--smn-tf:none;--smn-tr:opacity .3s cubic-bezier(.25,0,.25,1),transform .3s cubic-bezier(.25,0,.25,1)}
:where(.smn-btn .smn-x){--smn-op:0;--smn-tf:scale(.8)}
:where(.smn-open .smn-btn .smn-x){--smn-op:1;--smn-tf:none}
:where(.smn-open .smn-btn .smn-bars){--smn-op:0;--smn-tf:scale(.8)}
:where(.smn-open .smn-btn){--smn-tf:none}
:where(.smn-warp.smn-open .smn-btn){animation:smn-btn-open .4s linear .1s both}
:where(.smn-warp:not(.smn-open) .smn-btn){animation:smn-btn-close .3s linear .05s both}
:where(.smn-still *){--smn-tr:none;animation:none}
@keyframes smn-btn-open{0%{transform:scale(var(--smn-s,.666667))}20%{transform:scale(2,.7)}40%{transform:scale(1.2,.82)}60%{transform:scale(1,.93)}75%{transform:scale(.98,.97)}90%{transform:scale(.99,.99)}100%{transform:scale(1)}}
@keyframes smn-btn-close{0%{transform:scale(1)}30%{transform:scale(1.2,.85)}60%{transform:scale(1.9,.7)}80%{transform:scale(1.2,var(--smn-s,.666667))}90%{transform:scale(var(--smn-s2,.7),var(--smn-s2,.7))}100%{transform:scale(var(--smn-s,.666667))}}
@media (prefers-reduced-motion: reduce){:where(.smn-root *){--smn-tr:none;animation:none}}`;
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
  // wygląd i ruch przycisków idą wprost na nie, bo reguła button{…} strony wygrałaby z arkuszem o zerowej wadze
  const BTN = "box-sizing:border-box;min-width:0;min-height:0;max-width:none;margin:0;border:0;box-shadow:none;cursor:pointer;letter-spacing:normal;text-transform:none;touch-action:var(--smn-ta);transform:var(--smn-tf);";
  const TILE = BTN + "display:block;position:absolute;overflow:hidden;padding:.8em .9em;text-align:left;font:600 var(--smn-fs)/1.1 Inter,system-ui,sans-serif;outline:var(--smn-ol);outline-offset:var(--smn-oo);opacity:var(--smn-op);transition:var(--smn-tr)";
  const ICON = "width:42%;height:42%;max-width:none;fill:none;stroke:currentColor;opacity:var(--smn-op);transform:var(--smn-tf);transition:var(--smn-tr)";

  const root = document.createElement("smn-root");
  root.className = P + "root";
  root.style.cssText = `position:${host === document.body ? "fixed" : "absolute"};transition:none`;
  if (host !== document.body) {
    keep(host);
  host.classList.add("smn-host");
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  }
  const bg = document.createElement("smn-bg");
  bg.className = P + "bg";
  bg.style.cssText = "touch-action:var(--smn-ta);transition:var(--smn-tr)";
  bg.style.background = o.backdrop;
  const menu = document.createElement("smn-menu");
  menu.className = P + "menu";
  menu.style.transition = "var(--smn-tr)";
  root.append(bg, menu);

  const tiles = o.tiles.slice(0, 8).map((t, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = P + "tile";
    b.tabIndex = -1;
    b.style.cssText = TILE;
    b.style.background = t.color || "#141414";
    b.style.color = t.ink || "#FAF8F4";
    b.style.borderRadius = o.radius + "px";
    b.innerHTML = `<smn-label class="${P}label"></smn-label><smn-art class="${P}art" aria-hidden="true">${t.art || ""}</smn-art>`;
    b.firstChild.textContent = t.label || "";
    b.addEventListener("click", (e) => { if (o.onSelect) o.onSelect(i, t, e); if (o.closeOnSelect) close(); });
    menu.appendChild(b);
    return b;
  });

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = P + "btn";
  btn.style.cssText = BTN + "position:absolute;display:grid;place-items:center;padding:0;border-radius:18%;font:400 13.3333px Arial;transition:none";
  btn.style.background = o.buttonColor;
  btn.style.color = o.iconColor;
  btn.setAttribute("aria-label", o.label);
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML =
    `<svg class="${P}bars" viewBox="0 0 24 24" style="${ICON}" stroke-width="2.4" stroke-linecap="round"><path d="M4 6.5h16M4 12h16M4 17.5h16"/></svg>` +
    `<svg class="${P}x" viewBox="0 0 24 24" style="${ICON}" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
  menu.appendChild(btn);
  host.appendChild(root);

  // ---------- układ wiatraczka ----------
  const coarse = !!window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  function layout() {
    const W = root.clientWidth, H = root.clientHeight;
    if (!W || !H) return;
    const phone = W < 600 && H > W * 1.2, touch = phone || coarse;
    root.classList.toggle(P + "phone", phone);
    const b = Math.max(touch ? 44 : 0, o.buttonSize || Math.round(Math.max(phone ? 56 : 48, Math.min(90, Math.min(W, H) * 0.1))));
    const g = o.gap != null ? o.gap : Math.min(W, H) < 500 ? 6 : 10;
    const n = (W - b - 6 * g) / (2 * 2.4067); // wąska kolumna; średnia jest 1,4 raza szersza
    const B = n * 1.4067, A = B + b + g; // średnia i szeroka kolumna
    const s = (H - b - 4 * g) / 2, T = s + b + g; // niski i wysoki rząd
    let hx = 3 * g + n + B, hy = 2 * g + s; // lewy górny róg dziury na przycisk
    const x1 = g, x2 = 2 * g + n;
    let rows = [
      [x1, g, n, T], [x2, g, A, s], [3 * g + n + A, g, B, T], [4 * g + n + A + B, g, n, s],
      [x1, 2 * g + T, n, s], [x2, 2 * g + s, B, T], [3 * g + n + B, 2 * g + T, A, s], [4 * g + n + A + B, 2 * g + s, n, T],
    ];
    if (phone) {
      // dwie kolumny: rząd na górze, wiatraczek czterech kafli wokół przycisku, rząd na dole
      hx = (W - b) / 2; hy = (H - b) / 2;
      const r = Math.round((H - 5 * g) * 0.24), y1 = 2 * g + r, y2 = H - y1, wide = hx + b - g, slim = hx - 2 * g, x3 = hx + b + g;
      rows = [
        [g, g, slim, r], [hx, g, wide, r],
        [g, y1, wide, hy - g - y1], [x3, y1, slim, hy + b - y1],
        [g, hy, slim, y2 - hy], [hx, hy + b + g, wide, y2 - hy - b - g],
        [g, y2 + g, wide, r], [x3, y2 + g, slim, r],
      ];
    }
    const from = phone ? YEET_PHONE : YEET;
    const yeet = (Math.max(W, H) - b) / -4;
    tiles.forEach((t, i) => {
      const [x, y, w, h] = rows[i];
      Object.assign(t.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
      t.style.setProperty("--" + P + "tx", from[i][0] * yeet + "px");
      t.style.setProperty("--" + P + "ty", from[i][1] * yeet + "px");
      t.querySelector("." + P + "art").style.fontSize = Math.min(w, h) * 0.42 + "px";
    });
    btn.style.left = hx + "px"; btn.style.top = hy + "px";
    btn.style.width = b + "px"; btn.style.height = b + "px";
    menu.style.width = W + "px"; menu.style.height = H + "px";
    // zamknięty przycisk ma 2/3 rozmiaru, ale pod palec nigdy mniej niż 44 px
    const shut = Math.min(1, Math.max(2 / 3, 44 / b));
    if (touch) { root.style.setProperty("--smn-s", shut); root.style.setProperty("--smn-s2", Math.min(1, shut * 1.05)); }
    const edge = o.edgeX != null ? o.edgeX : touch ? Math.max(b / 3, (b * shut) / 2 + (phone ? g : 0)) : b / 3;
    menu.style.setProperty("--" + P + "mx", edge - (hx + b / 2) + "px");
    menu.style.setProperty("--" + P + "my", H / 2 - (hy + b / 2) + "px");
  }

  // zmiana rozmiaru bez animacji, żeby kafle nie przelatywały przez ekran
  let stillTimer = 0;
  const ro = new ResizeObserver(() => {
    root.classList.add(P + "still");
    layout();
    clearTimeout(stillTimer);
    stillTimer = setTimeout(() => root.classList.remove(P + "still"), 60);
  });
  ro.observe(root);
  layout();

  let isOpen = false, dead = false;
  function set(open) {
    if (open === isOpen) return;
    isOpen = open;
    root.classList.add(P + "warp");
    root.classList.toggle(P + "open", open);
    btn.setAttribute("aria-expanded", String(open));
    tiles.forEach((t) => (t.tabIndex = open ? 0 : -1));
    if (o.onToggle) o.onToggle(open);
  }
  const open = () => set(true), close = () => set(false), toggle = () => set(!isOpen);
  btn.addEventListener("click", toggle);
  const onKey = (e) => { if (e.key === "Escape" && isOpen) close(); };
  document.addEventListener("keydown", onKey);

  return {
    open, close, toggle,
    get isOpen() { return isOpen; },
    button: btn, // przycisk (np. do podpięcia wypełnienia z komponentu menu-z-przewiniecia)
    destroy() {
      if (dead) return;
      dead = true;
      ro.disconnect(); clearTimeout(stillTimer);
      document.removeEventListener("keydown", onKey);
      root.remove();
      host.classList.remove("smn-host");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { springMenu };
```

---

## Animacja 14: Kursory zespołu zlatują się

**Co znajduje się na animacji:** Kliknięcie małego przycisku przy krawędzi wysuwa z boku białą stronę zamykającą. Po najechaniu na podpis autorów ze wszystkich stron zlatuje się dziesięć kolorowych kursorów z imionami, jak przy wspólnej pracy w dokumencie.

**Jak to jest zrobione:** Kursory są rozłożone w siatce 5 na 2 z losowym miejscem w każdym polu i losowym odsunięciem na zewnątrz. Najechanie zdejmuje klasę, która trzymała je odsunięte i przezroczyste, więc wszystkie wracają na miejsca z losowym opóźnieniem.

**Gdzie pasuje:** Ilustracje i ikony, Tło i kursor

**Parametry odczytane z oryginału:** Strona zamykająca: transform i opacity 700 ms cubic-bezier(.4,0,.1,1). Siatka z marginesem 10%, odsunięcie losowe do 200 px, opóźnienie losowe do 250 ms. Powrót transform i opacity 400 ms cubic-bezier(.15,.5,.05,1).

**Gotowy komponent:** `kursory-zlatuja-sie.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="outro" style="position:relative;height:400px">
  <p id="podpis">Zrobił to zespół</p>
</div>
<script src="kursory-zlatuja-sie.js"></script>
<script>cursorsGather(document.getElementById("outro"), { trigger: document.getElementById("podpis") });</script>
```

**Kod pliku `kursory-zlatuja-sie.js`:**

```js
/**
 * Kursory zlatują się
 * Po najechaniu na wybrany element ze wszystkich stron zlatują się kolorowe kursory z podpisami,
 * jak przy wspólnej pracy w dokumencie; po zjechaniu rozlatują się i gasną.
 *
 * Użycie:
 *   <div id="outro" style="position:relative;height:400px">
 *     <p id="podpis">Zrobił to zespół</p>
 *   </div>
 *   <script src="kursory-zlatuja-sie.js"></script>
 *   <script>cursorsGather(document.getElementById("outro"), { trigger: document.getElementById("podpis") });</script>
 *
 * Kursory leżą w siatce 5 na 2 (margines 10%) w losowym miejscu swojego pola. W spoczynku są
 * przezroczyste i odsunięte na zewnątrz o losowe do 200 px; najechanie zdejmuje odsunięcie
 * i każdy wraca z własnym losowym opóźnieniem do 250 ms. Podpisy i kolory etykiet podajesz w opcjach.
 * Przy włączonym „ogranicz ruch” kursory pojawiają się i znikają bez przelotu.
 *
 * Zależności: brak. Jeden plik.
 */
function cursorsGather(el, options) {
  const o = Object.assign(
    {
      trigger: null, // element, którego najechanie zwołuje kursory; null = sam `el`
      cursors: [ // podpisy i kolory etykiet (bg, tekst)
        { label: "Projektant", bg: "#E8590C", ink: "#FFFFFF" }, { label: "Redaktor", bg: "#141414", ink: "#FAF8F4" },
        { label: "Montażysta", bg: "#FFE3D1", ink: "#C2410C" }, { label: "Lektor", bg: "#E5E1D8", ink: "#141414" },
        { label: "Programista", bg: "#6E6A61", ink: "#FAF8F4" }, { label: "Grafik", bg: "#F9BC93", ink: "#141414" },
        { label: "Mentor", bg: "#FFFFFF", ink: "#141414" }, { label: "Copywriter", bg: "#2A2723", ink: "#F9BC93" },
        { label: "Moderator", bg: "#F07A3A", ink: "#FFFFFF" }, { label: "Kursant", bg: "#F1ECE3", ink: "#E8590C" },
      ],
      columns: 5, // siatka: kolumny
      rows: 2, // siatka: rzędy
      margin: 10, // margines siatki w % obszaru
      maxOffset: 200, // największe odsunięcie w spoczynku w px
      maxDelay: 250, // największe losowe opóźnienie powrotu w ms
      duration: 400, // czas przelotu w ms
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "cgt-";
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("cgt-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "cgt-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.cgt-host){position:relative}
:where(.cgt-layer){display:block;position:absolute;inset:0;pointer-events:none;overflow:visible}
:where(.cgt-anchor){display:block;position:absolute;opacity:0;--cgt-now:var(--cgt-off)}
:where(.cgt-on .cgt-anchor){opacity:1;--cgt-now:translate(0,0)}
:where(.cgt-tag){position:relative;display:flex;align-items:center;gap:.4em;border-radius:99px;white-space:nowrap;font:600 clamp(9px,1.3vw,15px)/1 Inter,system-ui,sans-serif;box-shadow:0 2px 8px rgba(20,20,20,.12),inset 0 0 0 1px rgba(20,20,20,.06)}
:where(.cgt-mono){width:1.55em;height:1.55em;border-radius:50%;display:grid;place-items:center;font-size:.78em;background:rgba(20,20,20,.82);color:#fff}
:where(.cgt-label){display:block}
:where(.cgt-arrow){position:absolute;top:-.55em;right:-.45em}
:where(.cgt-left .cgt-arrow){right:auto;left:-.45em;transform:scaleX(-1)}`;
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

  keep(el);
  el.classList.add("cgt-host");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const layer = document.createElement("cgt-layer");
  layer.className = P + "layer";
  layer.setAttribute("aria-hidden", "true");
  el.appendChild(layer);

  const list = o.cursors.slice().sort(() => Math.random() - 0.5);
  const cw = (100 - o.margin * 2) / o.columns, chh = (100 - o.margin * 2) / o.rows;
  const anchors = list.slice(0, o.columns * o.rows).map((c, i) => {
    const col = i % o.columns, row = Math.floor(i / o.columns);
    const x = o.margin + col * cw + 3 + Math.random() * (cw - 6);
    const y = o.margin + row * chh + 5 + Math.random() * (chh - 10);
    const a = document.createElement("cgt-anchor");
    a.className = P + "anchor";
    a.style.left = x + "%"; a.style.top = y + "%";
    let dx = Math.random() * o.maxOffset, dy = Math.random() * o.maxOffset;
    const left = x < 50;
    if (left) { dx *= -1; a.classList.add(P + "left"); }
    if (row === 0) dy *= -1;
    const wait = Math.random() * o.maxDelay;
    const E = `${o.duration}ms cubic-bezier(.15,.5,.05,1)`;
    a.style.setProperty("--cgt-off", reduce ? "none" : `translate(${dx}px,${dy}px)`);
    a.style.transform = reduce ? "none" : "var(--cgt-now)";
    a.style.transition = reduce ? "opacity .2s linear" : `transform ${E},opacity ${E}`;
    if (!reduce) a.style.transitionDelay = wait + "ms";
    a.innerHTML = `<cgt-tag class="${P}tag" style="padding:.28em .7em .28em .3em;background:${c.bg};color:${c.ink}">
      <cgt-mono class="${P}mono"></cgt-mono><cgt-label class="${P}label"></cgt-label>
      <svg class="${P}arrow" viewBox="0 0 16 16" style="width:1.05em;height:1.05em;max-width:none"><path d="M15 1L1 6.5l5.6 2 2 5.6z" style="fill:${c.bg === "#FFFFFF" ? "#141414" : c.bg};stroke:#fff;stroke-width:1.2;stroke-linejoin:round"/></svg></cgt-tag>`;
    a.querySelector("." + P + "mono").textContent = c.label.slice(0, 1).toUpperCase();
    a.querySelector("." + P + "label").textContent = c.label;
    layer.appendChild(a);
    return a;
  });

  const gather = () => layer.classList.add(P + "on");
  const scatter = () => layer.classList.remove(P + "on");
  const trigger = o.trigger || el;
  trigger.addEventListener("pointerenter", gather);
  trigger.addEventListener("pointerleave", scatter);
  trigger.addEventListener("focus", gather);
  trigger.addEventListener("blur", scatter);
  let dead = false;

  return {
    gather, scatter,
    get anchors() { return anchors; },
    destroy() {
      if (dead) return;
      dead = true;
      trigger.removeEventListener("pointerenter", gather); trigger.removeEventListener("pointerleave", scatter);
      trigger.removeEventListener("focus", gather); trigger.removeEventListener("blur", scatter);
      layer.remove();
      el.classList.remove("cgt-host");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { cursorsGather };
```

---

## Animacja 15: Menu otwierane przewinięciem za koniec

**Co znajduje się na animacji:** Na samym dole podstrony dalsze kręcenie kółkiem powoli wygasza i lekko zmniejsza ostatnią sekcję, a przycisk menu wypełnia się ciemniejszym kolorem jak wskazówka zegara. Gdy koło się domknie, otwiera się menu z kaflami.

**Jak to jest zrobione:** Skrypt sumuje ruch kółka tylko wtedy, gdy strona jest już na dole, i ciągle tę sumę zmniejsza, więc trzeba kręcić odpowiednio szybko. Postęp trafia do zmiennej CSS, z której liczą się przezroczystość treści i kąt wypełnienia przycisku.

**Gdzie pasuje:** Menu, Przewijanie

**Parametry odczytane z oryginału:** Próg 1500 jednostek kółka, spadek 15 co 2 ms. Wygładzenie średnią z 3 ostatnich wartości i krokiem 0,2 na klatkę. Przycisk conic-gradient z kolorem akcentu zmieszanym w 60% z czernią do kąta postęp × 360 stopni. Treść opacity 1 − postęp, scale(1 − 0,05 × postęp), stopka translateY(−2vh × postęp). Postęp 1 otwiera menu, po 1 s licznik się zeruje.

**Gotowy komponent:** `menu-z-przewiniecia.js` (jeden plik, bez zależności).

**Użycie:**

```html
<main id="tresc">…długa strona…</main>
<button id="menu">☰</button>
<script src="menu-z-przewiniecia.js"></script>
<script>
  overscrollMenu({ content: document.getElementById("tresc"), button: document.getElementById("menu"),
                   onOpen: () => mojeMenu.open() });
</script>
```

**Kod pliku `menu-z-przewiniecia.js`:**

```js
/**
 * Menu z przewinięcia
 * Na samym dole strony dalsze kręcenie kółkiem wygasza i lekko zmniejsza treść, a przycisk menu
 * wypełnia się ciemniejszym kolorem jak wskazówka zegara. Gdy koło się domknie, woła onOpen.
 *
 * Użycie:
 *   <main id="tresc">…długa strona…</main>
 *   <button id="menu">☰</button>
 *   <script src="menu-z-przewiniecia.js"></script>
 *   <script>
 *     overscrollMenu({ content: document.getElementById("tresc"), button: document.getElementById("menu"),
 *                      onOpen: () => mojeMenu.open() });
 *   </script>
 *
 * Skrypt sumuje ruch kółka tylko wtedy, gdy strona jest już na dole, i cały czas tę sumę zmniejsza,
 * więc trzeba kręcić odpowiednio szybko (przypadkowe dociągnięcie do końca nic nie otwiera).
 * Postęp jest wygładzany średnią z 3 ostatnich wartości i krokiem 0,2 na klatkę; trafia też do
 * zmiennej CSS --overscroll-progress na `content`. Pasuje do komponentu menu-sprezyste.js (jego `button`).
 * Przycisk stylizujesz w swoim CSS, wypełnienie samo bierze jego tło i zaokrąglenie. Na `content` i `footer`
 * komponent wyłącza przejścia (transition), bo rusza nimi w każdej klatce.
 * Przy włączonym „ogranicz ruch” treść nie gaśnie, a przycisk wypełnia się bez wygładzania.
 *
 * Zależności: brak. Jeden plik.
 */
function overscrollMenu(options) {
  const o = Object.assign(
    {
      scroller: window, // co jest przewijane: window albo element z overflow: auto
      content: null, // element, który gaśnie i maleje (opacity 1 − p, scale 1 − 0,05·p)
      footer: null, // opcjonalny element podjeżdżający do góry o 2vh · p
      button: null, // przycisk, który wypełnia się jak wskazówka zegara
      fill: null, // kolor wypełnienia; null = kolor przycisku zmieszany w 60% z czernią
      threshold: 1500, // ile jednostek kółka trzeba nazbierać
      decayPerSecond: 3750, // ile ubywa na sekundę (oryginał: 15 co 2 ms, w praktyce ok. 3750/s)
      resetDelay: 1000, // ms po otwarciu, po których licznik się zeruje
      when: null, // funkcja() => boolean; gdy zwróci false, kółko jest ignorowane (np. menu już otwarte)
      onOpen: null, // funkcja() wołana, gdy postęp dojdzie do 1
      onProgress: null, // funkcja(p) przy każdej zmianie postępu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "osm-";
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("osm-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "osm-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.osm-btn){position:relative}
:where(.osm-fill){display:block;position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1}`;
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
  if (o.content) pin(o.content, { transition: "none" });
  if (o.footer) pin(o.footer, { transition: "none" });

  let fillEl = null;
  // z przycisku oddajemy tylko te dwie własności: resztę stylu może w tym czasie zmieniać jego właściciel (np. menu-sprezyste.js)
  const mine = o.button && [o.button.style.position, o.button.style.isolation];
  if (o.button) {
    o.button.classList.add("osm-btn");
    if (getComputedStyle(o.button).position === "static") o.button.style.position = "relative";
    o.button.style.isolation = "isolate"; // bez tego wypełnienie schowałoby się pod tłem przycisku
    fillEl = document.createElement("osm-fill");
    fillEl.style.transition = "none";
    fillEl.className = P + "fill";
    fillEl.setAttribute("aria-hidden", "true");
    o.button.insertBefore(fillEl, o.button.firstChild);
  }
  const fillColor = () => o.fill || `color-mix(in srgb, ${getComputedStyle(o.button).backgroundColor} 60%, #000)`;

  let overscroll = 0, current = 0, frozen = false, dead = false, raf = 0, last = 0, resetTimer = 0;
  const history = [0, 0, 0];

  function atBottom() {
    const s = o.scroller;
    if (s === window) return Math.ceil(window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 2;
    return Math.ceil(s.scrollTop + s.clientHeight) >= s.scrollHeight - 2;
  }

  function apply(p) {
    const v = Math.max(0, Math.min(1, p));
    if (o.content) {
      o.content.style.setProperty("--overscroll-progress", v);
      if (!reduce) { o.content.style.opacity = 1 - v; o.content.style.transform = v ? `scale(${1 - 0.05 * v})` : ""; }
    }
    if (o.footer && !reduce) o.footer.style.transform = v ? `translateY(${-2 * v}vh)` : "";
    if (fillEl) fillEl.style.background = v ? `conic-gradient(${fillColor()} ${v * 360}deg, transparent 0deg)` : "";
    if (o.onProgress) o.onProgress(v);
  }

  function frame(now) {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    if (!frozen) overscroll = Math.max(0, overscroll - o.decayPerSecond * dt);
    // wygładzenie: średnia z 3 ostatnich wartości i krok 0,2 na klatkę
    const raw = Math.min(overscroll / o.threshold, 1.1);
    history.shift(); history.push(raw);
    const avg = (history[0] + history[1] + history[2]) / 3;
    current = reduce ? raw : current + (avg - current) * 0.2;
    if (current <= 0.01 && overscroll === 0) current = 0;
    apply(current);
    if (current >= 1 && !frozen) {
      frozen = true;
      if (o.onOpen) o.onOpen();
      resetTimer = setTimeout(() => { overscroll = 0; frozen = false; wake(); }, o.resetDelay);
    }
    if (overscroll > 0 || current > 0) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }

  // dodaj ruch kółka (z kodu albo z prawdziwego zdarzenia)
  function feed(deltaY) {
    if (frozen || deltaY <= 0) return;
    if (o.when && !o.when()) return;
    overscroll = Math.min(overscroll + deltaY, o.threshold * 1.1);
    wake();
  }
  const onWheel = (e) => { if (atBottom()) feed(e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY); };
  o.scroller.addEventListener("wheel", onWheel, { passive: true });

  return {
    feed,
    get progress() { return current; },
    reset() { overscroll = 0; frozen = false; clearTimeout(resetTimer); wake(); },
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf); clearTimeout(resetTimer);
      o.scroller.removeEventListener("wheel", onWheel);
      apply(0);
      if (fillEl) fillEl.remove();
      if (o.button) {
        o.button.classList.remove(P + "btn");
        [o.button.style.position, o.button.style.isolation] = mine;
        for (const k of ["style", "class"]) if (!o.button.getAttribute(k)) o.button.removeAttribute(k);
      }
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { overscrollMenu };
```

---

## Animacja 16: Stos dokładanych kart

**Co znajduje się na animacji:** Obok tytułu leży stos kart folderów ułożonych jedna za drugą. Kliknięcie pomarańczowego przycisku dokłada na wierzch nową kartę z inną nazwą i ikoną, a starsze karty przesuwają się do tyłu, maleją i ciemnieją.

**Jak to jest zrobione:** Nowa karta jest kopią wzorca z losowym tytułem, ikoną i liczbą elementów. Startuje powiększona i przezroczysta, a potem każda karta dostaje skalę i jasność zależną od tego, jak daleko jest od wierzchu stosu.

**Gdzie pasuje:** Karty i listy

**Parametry odczytane z oryginału:** Odstęp 40 px, najwyżej 15 widocznych, potem stos się przesuwa. Skala exp(−0,05 × odległość od wierzchu), jasność od 0,13 do 1. Nowa karta od scale(1.2) i opacity 0. transform 300 ms ease-out, opacity 200 ms, filter 300 ms. Przycisk przesuwa się 100 px za ostatnią kartę.

**Gotowy komponent:** `stos-kart.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="stos"></div>
<script src="stos-kart.js"></script>
<script>
  const stack = cardStack(document.getElementById("stos"), { titles: ["Raporty", "Umowy", "Grafiki"] });
  // stack.add() dokłada kartę z kodu
</script>
```

**Kod pliku `stos-kart.js`:**

```js
/**
 * Stos kart
 * Stos kart folderów ułożonych jedna za drugą; przycisk dokłada na wierzch nową kartę, a starsze
 * przesuwają się do tyłu, maleją i ciemnieją.
 *
 * Użycie:
 *   <div id="stos"></div>
 *   <script src="stos-kart.js"></script>
 *   <script>
 *     const stack = cardStack(document.getElementById("stos"), { titles: ["Raporty", "Umowy", "Grafiki"] });
 *     // stack.add() dokłada kartę z kodu
 *   </script>
 *
 * Każda karta dostaje skalę exp(−0,05 · odległość od wierzchu) i jasność od 0,13 do 1, więc stos
 * wygląda na głęboki. Nowa karta startuje powiększona i przezroczysta. Po 15 kartach stos przesuwa
 * się w lewo, a najstarsze znikają. Wielkość kart i przycisku zmieniasz zmienną CSS --cst-w na .cst-root (szerokość
 * karty), kolor przycisku i napisy w opcjach.
 * Najlepiej wygląda na ciemnym tle (ciemnienie kart czyta się wtedy jak głębia).
 * Przy włączonym „ogranicz ruch” karty zmieniają się bez animacji.
 *
 * Zależności: brak. Jeden plik.
 */
function cardStack(el, options) {
  const o = Object.assign(
    {
      titles: ["Nowy folder"], // losowane tytuły kart
      icons: null, // tablica znaczników SVG ikon; null = zestaw wbudowanych kształtów
      initial: 5, // ile kart na starcie
      max: 15, // ile kart widać, zanim stos zacznie się przesuwać
      spacing: 40, // odstęp kart w px
      buttonLabel: "Nowy stos", // napis na przycisku
      privateLabel: "Prywatny", // podpis pod tytułem
      accent: "#E8590C", // kolor przycisku
      itemsLabel: (n) => `${n} ${n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "elementy" : "elementów"}`, // etykieta liczby
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "cst-";
  const ICONS = o.icons || [
    '<circle cx="12" cy="12" r="7"/>',
    '<rect x="5" y="5" width="14" height="14" rx="2"/>',
    '<path d="M12 4l8 15H4z"/>',
    '<path d="M12 4v16M4 12h16"/>',
    '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/>',
    '<path d="M4 9c3-3 5 3 8 0s5 3 8 0M4 15c3-3 5 3 8 0s5 3 8 0"/>',
    '<path d="M12 3l9 9-9 9-9-9z"/>',
    '<path d="M5 19L19 5M9 5h10v10"/>',
  ].map((p) => `<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${p}</svg>`);

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("cst-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "cst-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.cst-root){--cst-w:220px;display:block;position:relative;height:calc(var(--cst-w) * .86)}
:where(.cst-card){position:absolute;left:0;top:0;width:var(--cst-w);height:calc(var(--cst-w) * .86);box-sizing:border-box;background:#fff;border-radius:calc(var(--cst-w) * .07);color:#141414;font:600 calc(var(--cst-w) * .07)/1.15 Inter,system-ui,sans-serif;box-shadow:0 1px 0 rgba(20,20,20,.06);display:flex;flex-direction:column;justify-content:space-between;will-change:transform,filter}
:where(.cst-tag){display:block;align-self:flex-start;border:1px solid #E5E1D8;border-radius:99px;font-size:.72em;font-weight:600}
:where(.cst-thumbs){display:block;position:absolute;left:9%;top:24%;width:46%;height:36%}
:where(.cst-thumb){position:absolute;top:0;width:52%;height:100%;border-radius:8%;background:#fff;border:1px solid #E5E1D8;display:grid;place-items:center;box-shadow:0 2px 6px rgba(20,20,20,.08)}
:where(.cst-foot){display:flex;flex-direction:column;gap:.35em}
:where(.cst-title){display:flex;align-items:center;gap:.45em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
:where(.cst-title svg){flex:none}
:where(.cst-priv){font-weight:500;font-size:.78em;color:#6E6A61;display:flex;align-items:center;gap:.35em}
:where(.cst-text){display:block}
:where(.cst-btn:active){filter:brightness(.92)}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);
  // rozmiar ikon wprost na nich: reguła svg{height:auto} strony by go zmieniła
  const size = (box, sel, v) => box.querySelectorAll(sel).forEach((s) => Object.assign(s.style, { width: v, height: v, maxWidth: "none" }));
  const MOVE = reduce ? "none" : "transform .3s ease-out,opacity .2s ease-out,filter .3s ease-out";

  const root = document.createElement("cst-root");
  root.className = P + "root";
  el.appendChild(root);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = P + "btn";
  btn.style.cssText = `position:absolute;left:0;top:50%;box-sizing:border-box;width:calc(var(--cst-w) * .4);height:calc(var(--cst-w) * .4);min-width:0;min-height:0;max-width:none;margin:0;padding:1px 6px;border:0;border-radius:calc(var(--cst-w) * .06);color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.4em;font:600 calc(var(--cst-w) * .052)/1 Inter,system-ui,sans-serif;letter-spacing:normal;text-transform:none;z-index:999;box-shadow:0 6px 18px rgba(0,0,0,.18);transition:${reduce ? "none" : "transform .3s ease-out"}`;
  btn.style.background = o.accent;
  btn.innerHTML = `<svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" style="width:28%;height:28%;max-width:none;fill:none;stroke:currentColor"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg><cst-text class="${P}text"></cst-text>`;
  btn.lastChild.textContent = o.buttonLabel;
  root.appendChild(btn);

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const lock = '<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  let cards = [], lastNumber = 0, lastTitle = "";
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  function makeCard() {
    const c = document.createElement("cst-card");
    c.className = P + "card";
    c.style.transition = MOVE;
    c.style.padding = "calc(var(--cst-w) * .06)"; // odstępy wprost: *{margin:0;padding:0} strony wygrałoby z arkuszem
    let n; do { n = Math.round(Math.random() * 8 + 2); } while (n === lastNumber);
    lastNumber = n;
    let title; do { title = pick(o.titles); } while (o.titles.length > 1 && title === lastTitle);
    lastTitle = title;
    const icon = pick(ICONS);
    const thumbs = [0, 1, 2].map((k) => `<cst-thumb class="${P}thumb" style="box-sizing:content-box;left:${k * 24}%;transform:rotate(${(k - 1) * 6}deg);z-index:${k};color:${k === 2 ? o.accent : "#141414"}">${pick(ICONS)}</cst-thumb>`).join("");
    c.innerHTML = `<cst-tag class="${P}tag" style="padding:.25em .65em"></cst-tag><cst-thumbs class="${P}thumbs">${thumbs}</cst-thumbs>
      <cst-foot class="${P}foot"><cst-title class="${P}title">${icon}<cst-text class="${P}text"></cst-text></cst-title><cst-priv class="${P}priv">${lock}<cst-text class="${P}text"></cst-text></cst-priv></cst-foot>`;
    size(c, `.${P}thumb svg`, "46%"); size(c, `.${P}title svg`, "1.2em"); size(c, `.${P}priv svg`, "1em");
    c.querySelector("." + P + "tag").textContent = o.itemsLabel(n);
    c.querySelector(`.${P}title .${P}text`).textContent = title;
    c.querySelector(`.${P}priv .${P}text`).textContent = o.privateLabel;
    return c;
  }

  // Położenie każdej karty liczone od wierzchu stosu: skala, jasność, przesunięcie.
  function update() {
    const n = cards.length, sp = o.spacing, base = sp * 5.75;
    const lastX = base + sp * (Math.min(n, o.max) - 5);
    btn.style.transform = `translate(${lastX + sp * 4}px,-50%)`; // przycisk zachodzi na prawy brzeg wierzchniej karty
    cards.forEach((c, i) => {
      const d = n - i - 1;
      const scale = Math.exp(-0.05 * d);
      const bright = 0.13 + (0.87 * (i + (o.max - Math.min(n, o.max)))) / (o.max - 1);
      c.style.transform = `scale(${scale}) translateX(${lastX - sp * d}px)`;
      c.style.filter = `brightness(${Math.max(0, bright)})`;
      c.style.zIndex = i;
      if (d >= o.max) { c.style.opacity = "0"; if (!c._gone) { c._gone = true; later(() => { c.remove(); cards = cards.filter((x) => x !== c); }, 320); } }
    });
  }

  function add(animate) {
    const c = makeCard();
    const n = cards.length + 1, sp = o.spacing;
    const lastX = sp * 5.75 + sp * (Math.min(n, o.max) - 5);
    if (animate && !reduce) {
      c.style.transition = "none";
      c.style.opacity = "0";
      c.style.transform = `scale(1.2) translateX(${lastX}px)`;
      root.insertBefore(c, btn);
      void c.offsetWidth;
      c.style.transition = MOVE;
      c.style.opacity = "1";
    } else root.insertBefore(c, btn);
    cards.push(c);
    update();
  }

  for (let i = 0; i < o.initial; i++) add(false);
  const onClick = () => add(true);
  btn.addEventListener("click", onClick);
  let dead = false;

  return {
    add: () => add(true), // dołóż kartę z kodu
    get count() { return cards.length; },
    button: btn,
    destroy() {
      if (dead) return;
      dead = true;
      for (const t of timers) clearTimeout(t);
      btn.removeEventListener("click", onClick);
      root.remove();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { cardStack };
```

---

## Animacja 17: Taśmy ikon do przeciągania

**Co znajduje się na animacji:** Trzy rzędy ikon przesuwają się bez końca w poziomie, każdy w innym tempie. Rząd można złapać myszą i rzucić w bok, a on jedzie dalej siłą rozpędu i wraca do swojego tempa.

**Jak to jest zrobione:** Treść rzędu jest skopiowana z lewej i z prawej strony, a gdy jedna kopia wyjedzie, przenosi się na drugi koniec. Ruch liczy skrypt w każdej klatce, dodając do stałego przesuwu przesunięcie z przeciągania i gasnący rozpęd.

**Gdzie pasuje:** Karty i listy

**Parametry odczytane z oryginału:** Prędkości 125, 110 i 95 px/s. Na wejściu 15 razy szybciej, zwalnia do normy przez 4000 ms krzywą 1 − (1 − x)^5. Rozpęd = prędkość przeciągania × 50, mnożony przez 0,9 w każdej klatce, zerowany poniżej 0,1. Przy ograniczonym ruchu prędkość 0.

**Gotowy komponent:** `tasma-z-bezwladnoscia.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="tasma">
  <div><span>ikona</span><span>ikona</span>…</div>   <!-- rząd 1 -->
  <div><span>Wyślij</span><span>Edytuj</span>…</div> <!-- rząd 2 -->
</div>
<script src="tasma-z-bezwladnoscia.js"></script>
<script>inertiaMarquee(document.getElementById("tasma"));</script>
```

**Kod pliku `tasma-z-bezwladnoscia.js`:**

```js
/**
 * Taśma z bezwładnością
 * Kilka rzędów treści przesuwa się bez końca w poziomie, każdy w swoim tempie; rząd można złapać
 * myszą i rzucić, a on jedzie dalej siłą rozpędu i wraca do swojego tempa.
 *
 * Użycie:
 *   <div id="tasma">
 *     <div><span>ikona</span><span>ikona</span>…</div>   <!-- rząd 1 -->
 *     <div><span>Wyślij</span><span>Edytuj</span>…</div> <!-- rząd 2 -->
 *   </div>
 *   <script src="tasma-z-bezwladnoscia.js"></script>
 *   <script>inertiaMarquee(document.getElementById("tasma"));</script>
 *
 * Każde dziecko `el` to jeden rząd. Treść rzędu jest powielana tyle razy, żeby zawsze wypełniała
 * szerokość, a przesunięcie zawija się co długość jednej kopii, więc nie widać szwu.
 * Na wejściu taśmy jadą 15 razy szybciej i zwalniają do normy przez 4 s.
 * Tło, odstępy (gap, padding) i wygląd elementów rzędu ustawiasz w swoim CSS. Kopie treści siedzą w zwykłym <div>,
 * żeby reguły strony dla elementów w rzędzie dalej na nie działały.
 * Przy włączonym „ogranicz ruch” rzędy stoją, ale da się je przeciągać.
 *
 * Zależności: brak. Jeden plik.
 */
function inertiaMarquee(el, options) {
  const o = Object.assign(
    {
      speeds: [125, 110, 95], // px/s dla kolejnych rzędów (ostatnia wartość dla dalszych)
      directions: [-1], // -1 = w lewo, 1 = w prawo (ostatnia wartość dla dalszych rzędów)
      introMultiplier: 15, // ile razy szybciej na starcie
      introDuration: 4000, // ms zwalniania do normalnego tempa
      momentum: 50, // rozpęd po puszczeniu = prędkość przeciągania (px/ms) × ta liczba (px na klatkę)
      friction: 0.9, // mnożnik rozpędu w każdej klatce
      gap: null, // odstęp między kopiami w px; null = odstęp z CSS rzędu (gap)
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "imq-";
  const pick = (arr, i) => arr[Math.min(i, arr.length - 1)];
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("imq-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "imq-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.imq-row){cursor:grab}
:where(.imq-row.imq-drag){cursor:grabbing}
:where(.imq-track){display:flex;width:max-content;will-change:transform}
:where(.imq-row img,.imq-row svg){pointer-events:none;-webkit-user-drag:none}`;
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

  const rows = Array.from(el.children).map((rowEl, i) => {
    const cs = getComputedStyle(rowEl);
    const gap = o.gap != null ? o.gap : parseFloat(cs.columnGap) || 0;
    const copy = document.createElement("div");
    copy.className = P + "copy";
    copy.style.cssText = "display:flex;flex:none;margin:0;transition:none";
    copy.style.gap = cs.columnGap;
    copy.style.alignItems = cs.alignItems;
    copy.style.paddingRight = gap + "px";
    while (rowEl.firstChild) copy.appendChild(rowEl.firstChild);
    const track = document.createElement("imq-track");
    track.className = P + "track";
    track.style.transition = "none";
    track.appendChild(copy);
    rowEl.appendChild(track);
    rowEl.classList.add(P + "row");
    pin(rowEl, { overflow: "hidden", "touch-action": "pan-y", "user-select": "none", "-webkit-user-select": "none" });
    const r = { el: rowEl, track, copy, width: 1, base: 0, offset: 0, momentum: 0, dragging: false, lastX: 0, lastT: 0,
      speed: reduce ? 0 : pick(o.speeds, i), dir: pick(o.directions, i) };

    r.down = (e) => {
      r.dragging = true; r.lastX = e.clientX; r.lastT = performance.now(); r.momentum = 0;
      rowEl.classList.add(P + "drag");
      try { rowEl.setPointerCapture(e.pointerId); } catch (_) {}
      wake();
    };
    r.move = (e) => {
      if (!r.dragging) return;
      const now = performance.now(), dt = Math.max(1, now - r.lastT), dx = e.clientX - r.lastX;
      r.offset += dx;
      r.momentum = (dx / dt) * o.momentum;
      r.lastX = e.clientX; r.lastT = now;
    };
    r.up = () => { if (!r.dragging) return; r.dragging = false; rowEl.classList.remove(P + "drag"); if (performance.now() - r.lastT > 80) r.momentum = 0; };
    rowEl.addEventListener("pointerdown", r.down);
    rowEl.addEventListener("pointermove", r.move);
    rowEl.addEventListener("pointerup", r.up);
    rowEl.addEventListener("pointercancel", r.up);
    return r;
  });

  // kopie: tyle, żeby taśma zawsze zakrywała rząd mimo przesunięcia o jedną długość
  function layout() {
    rows.forEach((r) => {
      r.width = r.copy.getBoundingClientRect().width || 1;
      const need = Math.ceil(r.el.clientWidth / r.width) + 2;
      while (r.track.children.length < need) { const c = r.copy.cloneNode(true); c.setAttribute("aria-hidden", "true"); r.track.appendChild(c); }
      while (r.track.children.length > need) r.track.lastChild.remove();
    });
  }

  const start = performance.now();
  const intro = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 5);
  let raf = 0, last = 0, visible = true, dead = false;
  function frame(now) {
    raf = 0;
    const dt = last ? Math.min(50, now - last) : 16.7;
    last = now;
    const mult = Math.max(1, intro((now - start) / o.introDuration) * (1 - o.introMultiplier) + o.introMultiplier);
    rows.forEach((r) => {
      r.base += (r.dir * r.speed * mult * dt) / 1000;
      if (!r.dragging && r.momentum !== 0) {
        r.offset += r.momentum;
        r.momentum *= o.friction;
        if (Math.abs(r.momentum) < 0.1) r.momentum = 0;
      }
      const total = r.base + r.offset;
      const x = (((total % r.width) + r.width) % r.width) - r.width; // zawsze od −długość do 0
      r.track.style.transform = `translate3d(${x}px,0,0)`;
    });
    const busy = rows.some((r) => r.speed || r.dragging || r.momentum);
    if (visible && busy) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  const ro = new ResizeObserver(() => { layout(); wake(); });
  ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); });
  io.observe(el);
  layout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  wake();

  return {
    // rzuć rząd z kodu: prędkość w px na klatkę (ujemna w lewo)
    fling(rowIndex, velocity) { const r = rows[rowIndex]; if (r) { r.momentum = velocity; wake(); } },
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      rows.forEach((r) => {
        r.el.removeEventListener("pointerdown", r.down); r.el.removeEventListener("pointermove", r.move);
        r.el.removeEventListener("pointerup", r.up); r.el.removeEventListener("pointercancel", r.up);
        r.track.remove();
        while (r.copy.firstChild) r.el.appendChild(r.copy.firstChild); // te same elementy wracają na miejsce, razem ze swoimi zdarzeniami
        r.el.classList.remove(P + "row", P + "drag");
      });
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { inertiaMarquee };
```

---

## Animacja 18: Wachlarz próbek kolorów

**Co znajduje się na animacji:** Trzy rzędy zachodzących na siebie próbek kolorów wyskakują od dołu z lekkim przestrzeleniem, każda chwilę po poprzedniej. Gdy mysz jedzie wzdłuż rzędu, próbki pod nią unoszą się falą i lekko przechylają, a przy najbliższej pokazuje się nazwa i kod koloru.

**Jak to jest zrobione:** Wejście to przejście CSS z krzywą wychodzącą ponad 1, stąd sprężyste odbicie. Przy ruchu myszy skrypt liczy odległość każdej próbki od kursora i przez krzywą kosinusową zamienia ją na uniesienie i obrót, więc powstaje gładka fala.

**Gdzie pasuje:** Karty i listy

**Parametry odczytane z oryginału:** Wejście z translateY(70%), 1100 ms cubic-bezier(.29,1.59,.1,1), opóźnienie 150 + 35 × nr próbki + 150 × nr rzędu ms. Fala uniesienie do −50%, obrót −0,75 stopnia (rząd główny) albo −1,5 stopnia, zasięg 0,5, 0,2 i 0,2 szerokości rzędu. Potem transition 400 ms cubic-bezier(.15,.5,.05,1). Kliknięcie kopiuje kod koloru.

**Gotowy komponent:** `wachlarz-probek.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="paleta"></div>
<script src="wachlarz-probek.js"></script>
<script>
  swatchFan(document.getElementById("paleta"), { rows: [
    { label: "Główne", colors: [{ name: "Tusz", hex: "#141414" }, { name: "Papier", hex: "#FAF8F4" },
      { name: "Żar", hex: "#E8590C" }, { name: "Len", hex: "#E5E1D8" }] }, // co najmniej 3 kolory w rzędzie, przy dwóch ostatni zasłania pierwszy
  ] });
</script>
```

**Kod pliku `wachlarz-probek.js`:**

```js
/**
 * Wachlarz próbek
 * Rzędy zachodzących na siebie próbek kolorów: wyskakują od dołu z odbiciem, a pod kursorem
 * unoszą się falą i lekko przechylają; najbliższa pokazuje nazwę i kod, kliknięcie kopiuje kod.
 *
 * Użycie:
 *   <div id="paleta"></div>
 *   <script src="wachlarz-probek.js"></script>
 *   <script>
 *     swatchFan(document.getElementById("paleta"), { rows: [
 *       { label: "Główne", colors: [{ name: "Tusz", hex: "#141414" }, { name: "Papier", hex: "#FAF8F4" },
 *         { name: "Żar", hex: "#E8590C" }, { name: "Len", hex: "#E5E1D8" }] }, // co najmniej 3 kolory w rzędzie, przy dwóch ostatni zasłania pierwszy
 *     ] });
 *   </script>
 *
 * Każda próbka jest kilka razy szersza od swojej kolumny i przesunięta w lewo, więc kolejne
 * zachodzą na poprzednie, a ostatnia jest widoczna w całości. Fala to krzywa kosinusowa
 * liczona od odległości próbki do kursora. Wysokość rzędu ustawiasz zmienną CSS --swf-h na .swf-root, wygląd
 * podpisów przez .swf-label i .swf-info, a ich odstępy zmiennymi --swf-label-margin i --swf-info-padding na .swf-root.
 * Same próbki (przyciski) wygląd biorą z opcji.
 * Przy włączonym „ogranicz ruch” próbki stoją od razu na miejscu i nie falują (kopiowanie działa).
 *
 * Zależności: brak. Jeden plik.
 */
function swatchFan(el, options) {
  const o = Object.assign(
    {
      rows: [], // [{ label, colors: [{ name, hex }], width?, shift?, reach?, tilt? }]
      widths: [2, 4, 5], // szerokość próbki w kolumnach dla kolejnych rzędów (ostatnia wartość dla dalszych)
      shifts: [1, 3, 4], // o ile kolumn przesuwa się ostatnia próbka w lewo (reszta proporcjonalnie)
      reach: [0.5, 0.2, 0.2], // zasięg fali jako ułamek szerokości rzędu
      tilt: [-0.75, -1.5, -1.5], // przechył uniesionej próbki w stopniach
      lift: 50, // uniesienie w % wysokości próbki
      chipHeight: 2.4, // wysokość próbki jako wielokrotność widocznej wysokości rzędu
      enterDelay: 150, // ms przed wejściem pierwszej próbki
      stagger: 35, // ms między próbkami w rzędzie
      rowStagger: 150, // ms między rzędami
      copiedText: "Skopiowano!", // napis po kliknięciu
      autoplay: true, // wejście samo, gdy paleta pojawi się na ekranie
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "swf-";
  const pick = (arr, i) => arr[Math.min(i, arr.length - 1)];

  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("swf-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "swf-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.swf-root){--swf-h:40px;display:flex;flex-direction:column;gap:calc(var(--swf-h) * .9)}
:where(.swf-row){display:block}
:where(.swf-label){display:block;font:500 12px/1.2 Inter,system-ui,sans-serif;color:#6E6A61}
:where(.swf-track){position:relative;display:flex;height:var(--swf-h);clip-path:inset(-600% -40px 0 -40px)}
:where(.swf-cell){display:block;position:relative;flex:1 1 0;min-width:0}
:where(.swf-info){display:flex;justify-content:space-between;gap:8px;opacity:0;font:600 11px/1.1 Inter,system-ui,sans-serif;white-space:nowrap;overflow:hidden}
:where(.swf-name){display:block;font-weight:600}
:where(.swf-hex){display:block;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:500;opacity:.85}`;
    document.head.insertBefore(sheet, document.head.firstChild);
  }
  sheet.dataset.uses = String(Number(sheet.dataset.uses) + 1);
  // wygląd próbki idzie wprost na przycisk, bo reguła button{…} strony wygrałaby z arkuszem o zerowej wadze
  const CHIP = "display:block;position:absolute;top:0;box-sizing:border-box;height:calc(var(--swf-h) * var(--swf-k));min-width:0;min-height:0;max-width:none;margin:0;padding:0;border:0;border-radius:10px 10px 0 0;box-shadow:inset 0 0 0 1px rgba(20,20,20,.07);cursor:pointer;font:400 13.3333px Arial;letter-spacing:normal;text-transform:none;text-align:left;transform-origin:0% 100%;will-change:transform;transition:none";

  const root = document.createElement("swf-root");
  root.className = P + "root";
  el.appendChild(root);

  const lum = (hex) => { const n = parseInt(hex.replace("#", ""), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const cosEase = (x, p) => (1 - Math.cos(Math.pow(x, p) * Math.PI)) / 2;
  const cosDouble = (x, p1, p2) => (1 - Math.cos(Math.pow(cosEase(x, p1), p2) * Math.PI)) / 2;

  const rows = o.rows.map((row, ri) => {
    const wrap = document.createElement("swf-row"); wrap.className = P + "row";
    if (row.label) { const l = document.createElement("swf-label"); l.className = P + "label"; l.style.margin = "var(--swf-label-margin,0 0 8px)"; l.textContent = row.label; wrap.appendChild(l); }
    const track = document.createElement("swf-track");
    track.className = P + "track";
    track.style.setProperty("--swf-k", o.chipHeight);
    const N = row.colors.length;
    const width = row.width || pick(o.widths, ri), shift = row.shift != null ? row.shift : pick(o.shifts, ri);
    const chips = row.colors.map((c, n) => {
      const cell = document.createElement("swf-cell"); cell.className = P + "cell";
      const chip = document.createElement("button");
      chip.type = "button"; chip.className = P + "chip"; chip.style.cssText = CHIP;
      chip.style.background = c.hex;
      chip.style.color = lum(c.hex) > 0.4 ? "#141414" : "#FAF8F4";
      chip.style.width = width * 100 + "%";
      chip.style.left = -(N > 1 ? n / (N - 1) : 0) * shift * 100 + "%";
      chip.style.zIndex = n;
      chip.setAttribute("aria-label", `${c.name} ${c.hex}`);
      chip.innerHTML = `<swf-info class="${P}info" style="padding:var(--swf-info-padding,9px 11px);transition:opacity .2s"><swf-name class="${P}name"></swf-name><swf-hex class="${P}hex"></swf-hex></swf-info>`;
      chip.querySelector(`.${P}name`).textContent = c.name;
      chip.querySelector(`.${P}hex`).textContent = c.hex.toUpperCase();
      chip.style.transform = reduce ? "translateY(0)" : "translateY(70%)";
      cell.appendChild(chip); track.appendChild(cell);
      chip.addEventListener("click", () => copy(chip, c.hex.toUpperCase(), c.name));
      return chip;
    });
    wrap.appendChild(track); root.appendChild(wrap);
    const r = { track, chips, N, width, shift, reach: row.reach || pick(o.reach, ri), tilt: row.tilt != null ? row.tilt : pick(o.tilt, ri), entered: false };
    track.addEventListener("pointermove", (e) => wave(r, e.clientX));
    track.addEventListener("pointerleave", () => rest(r));
    return r;
  });

  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  function copy(chip, hex, name) {
    const b = chip.querySelector(`.${P}name`);
    const done = () => { b.textContent = o.copiedText; later(() => (b.textContent = name), 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(hex).then(done, done); else done();
  }

  // Wejście: każda próbka z dołu z przestrzeleniem, kolejne z opóźnieniem.
  function play() {
    if (reduce) return;
    rows.forEach((r, ri) => {
      r.entered = false;
      r.chips.forEach((chip) => { chip.style.transition = "none"; chip.style.transform = "translateY(70%)"; });
      void r.track.offsetWidth;
      r.chips.forEach((chip, n) => {
        const delay = o.enterDelay + n * o.stagger + ri * o.rowStagger;
        chip.style.transition = `transform 1.1s cubic-bezier(.29,1.59,.1,1) ${delay}ms`;
        chip.style.transform = "translateY(0)";
      });
      const total = o.enterDelay + (r.N - 1) * o.stagger + ri * o.rowStagger + 1100;
      later(() => { r.entered = true; r.chips.forEach((c) => (c.style.transition = "transform .4s cubic-bezier(.15,.5,.05,1)")); }, total);
    });
  }

  // Fala: odległość próbki od kursora przez krzywą kosinusową daje uniesienie i przechył.
  function wave(r, x) {
    if (reduce || !r.entered) return;
    const tr = r.track.getBoundingClientRect();
    const cell = tr.width / r.N;
    const leftOf = (n) => n * cell - (r.N > 1 ? n / (r.N - 1) : 0) * r.shift * cell;
    const offset = leftOf(1) - leftOf(0);
    rows.forEach((other) => { if (other !== r) rest(other); });
    r.chips.forEach((chip, n) => {
      const chipLeft = tr.left + leftOf(n) + offset / 2;
      const delta = n === r.N - 1 ? Math.min(x - chipLeft, 0) : x - chipLeft;
      const norm = 1 - Math.max(0, Math.min(Math.abs(delta) / ((tr.width * r.reach) / 2), 1));
      const eased = delta > 0 ? cosEase(norm, 2) : cosDouble(norm, 3, 2);
      const closest = n === r.N - 1 ? delta === 0 || Math.abs(delta) <= offset / 2 : delta > 0 ? Math.abs(delta) < offset / 2 : Math.abs(delta) <= offset / 2;
      chip.style.transform = `translateY(${eased * -o.lift}%) rotate(${eased * r.tilt}deg)`;
      chip.firstChild.style.opacity = closest ? 1 : 0;
    });
  }
  function rest(r) { if (!r.entered) return; r.chips.forEach((c) => { c.style.transform = "translateY(0)"; c.firstChild.style.opacity = 0; }); }

  let io = null, dead = false;
  if (reduce) rows.forEach((r) => (r.entered = true));
  else if (o.autoplay) {
    io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); io = null; play(); } }, { threshold: 0.3 });
    io.observe(root);
  }

  return {
    play, // odtwórz wejście jeszcze raz
    // pokaż falę tak, jakby kursor stał w punkcie x (px w oknie) nad rzędem rowIndex; null = spokój
    pointAt(x, rowIndex) { if (rowIndex == null) rows.forEach(rest); else wave(rows[rowIndex], x); },
    get rows() { return rows.map((r) => r.track); },
    destroy() {
      if (dead) return;
      dead = true;
      for (const t of timers) clearTimeout(t);
      if (io) io.disconnect();
      root.remove();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { swatchFan };
```

---

## Animacja 19: Tekst wypełniany kolorem z tłem

**Co znajduje się na animacji:** Duży akapit stoi na ekranie jako ledwo widoczne kontury liter. Przy przewijaniu słowa po kolei wypełniają się kolorem od lewej do prawej, a tło całej sekcji szybko, ale płynnie przechodzi z jasnego w ciemnozielone, brązowe i fioletowe, razem z kolorem liter.

**Jak to jest zrobione:** Każde słowo ma dwie warstwy, pod spodem kontur zrobiony cieniem tekstu, a na wierzchu pełny kolor odsłaniany maską. Skrypt dzieli postęp przewijania między słowa według liczby liter i przesuwa maskę każdego słowa. Gdy przychodzi kolej na wybrane słowa, zmienia tło sekcji i paska bocznego. Nasz komponent zmienia tło samej sekcji, kolory i słowa graniczne bierze z opcji, a kontur liter zostawia także na telefonie.

**Gdzie pasuje:** Napisy, Przewijanie

**Parametry odczytane z oryginału:** Start, gdy góra sekcji jest 40% wysokości okna od góry, koniec po przewinięciu wysokości sekcji pomniejszonej o te 40%. Maska mask-position od 100% do 0%. Tła #061E16, #2D1202, #2B0E28 od 3., 7. i 12. słowa, na nagraniu zmiana trwa od ok. 150 do 350 ms. Kontur text-shadow 1px w czterech kierunkach po skosie. Na ekranach do 991 px zamiast konturu opacity 0.3.

**Gotowy komponent:** `tekst-i-tlo-z-przewijania.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="sekcja"><h2 id="manifest">Paleta to głos marki</h2></section>
<script src="tekst-i-tlo-z-przewijania.js"></script>
<script>
  scrollFillText(document.getElementById("manifest"), { section: document.getElementById("sekcja"),
    stages: [{ from: 0, bg: "#fff", fg: "#141414" }, { from: 2, bg: "#141414", fg: "#E8590C" }] });
</script>
```

**Kod pliku `tekst-i-tlo-z-przewijania.js`:**

```js
/**
 * Tekst i tło z przewijania
 * Duży akapit stoi jako kontury liter; przy przewijaniu słowa po kolei wypełniają się kolorem od lewej,
 * a tło sekcji przeskakuje na kolejne kolory razem z kolorem liter.
 *
 * Użycie:
 *   <section id="sekcja"><h2 id="manifest">Paleta to głos marki</h2></section>
 *   <script src="tekst-i-tlo-z-przewijania.js"></script>
 *   <script>
 *     scrollFillText(document.getElementById("manifest"), { section: document.getElementById("sekcja"),
 *       stages: [{ from: 0, bg: "#fff", fg: "#141414" }, { from: 2, bg: "#141414", fg: "#E8590C" }] });
 *   </script>
 *
 * Każde słowo ma dwie warstwy: pod spodem kontur (litery w kolorze tła z obwódką z cienia tekstu),
 * na wierzchu pełny kolor odsłaniany maską. Postęp dzieli się między słowa według liczby liter.
 * Krój i wielkość tekstu ustawiasz w swoim CSS. Tło sekcji i kolor słów idą parą z opcji `stages`; inny tekst
 * w tej samej sekcji zostaje w swoim kolorze (przemalujesz go w onStage).
 * Postęp liczy się sam z przewijania strony (start, gdy sekcja jest 40% wysokości okna od góry)
 * albo podajesz go ręcznie: scroll: false i setProgress(0..1).
 * Przy włączonym „ogranicz ruch” tekst jest od razu wypełniony, a tło ma kolor ostatniego etapu.
 *
 * Zależności: brak. Jeden plik.
 */
function scrollFillText(el, options) {
  const o = Object.assign(
    {
      section: null, // element, któremu zmienia się tło; null = sam `el`
      stages: [{ from: 0, bg: "#FFFFFF", fg: "#141414" }], // od którego słowa (indeks) jaki kolor tła i liter
      scroll: true, // true = postęp z przewijania okna; false = tylko setProgress()
      startAt: 0.4, // start, gdy góra sekcji jest na tej części wysokości okna
      outline: 1, // grubość konturu w px
      bgTransition: 250, // ms przejścia koloru tła i liter (0 = natychmiastowa zmiana; na nagraniu oryginału trwa od ok. 150 do 350)
      onStage: null, // funkcja(index) przy zmianie etapu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "stf-";
  const section = o.section || el;
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("stf-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "stf-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.stf-w){position:relative;display:inline-block;white-space:nowrap}
:where(.stf-base){display:inline}
:where(.stf-fill){display:block;position:absolute;left:0;top:0;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,#000 50%,transparent 50%);mask-image:linear-gradient(90deg,#000 50%,transparent 50%);-webkit-mask-size:200% 100%;mask-size:200% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:100% 0;mask-position:100% 0}`;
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
  const T = `${o.bgTransition}ms linear`;
  pin(section, { transition: `background-color ${T}` });

  // ---------- podział na słowa (elementy wewnątrz, np. kropki kolorów, zostają bez zmian) ----------
  const swapped = []; // [tekst strony, węzły wstawione w jego miejsce]
  const words = [];
  (function split(node) {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement("stf-w"); w.className = P + "w"; w.style.transition = "none";
          const base = document.createElement("stf-base"); base.className = P + "base"; base.style.transition = `color ${T},text-shadow ${T}`; base.textContent = part;
          const fill = document.createElement("stf-fill"); fill.className = P + "fill"; fill.style.transition = `color ${T}`; fill.textContent = part; fill.setAttribute("aria-hidden", "true");
          w.append(base, fill); frag.appendChild(w);
          words.push({ base, fill, len: part.length });
        });
        if (!frag.firstChild) continue;
        swapped.push([child, Array.from(frag.childNodes)]);
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.childNodes.length && !child.matches("svg,img")) split(child);
    }
  })(el);

  const total = words.reduce((s, w) => s + w.len, 0) || 1;
  let acc = 0;
  words.forEach((w) => { w.start = acc / total; acc += w.len; w.end = acc / total; });
  const stages = o.stages.slice().sort((a, b) => a.from - b.from);
  let stageIndex = -1, progress = -1;

  function setStage(i) {
    if (i === stageIndex) return;
    stageIndex = i;
    const s = stages[i], t = o.outline, c = s.fg;
    section.style.backgroundColor = s.bg;
    const shadow = `${t}px ${t}px 0 ${c}, -${t}px -${t}px 0 ${c}, ${t}px -${t}px 0 ${c}, -${t}px ${t}px 0 ${c}`;
    words.forEach((w) => { w.base.style.color = s.bg; w.base.style.textShadow = shadow; w.fill.style.color = c; });
    if (o.onStage) o.onStage(i);
  }

  function setProgress(p) {
    p = Math.max(0, Math.min(1, p));
    if (p === progress) return;
    progress = p;
    // etap: ostatni, którego pierwsze słowo już zaczęło się wypełniać
    let si = 0;
    stages.forEach((s, i) => { const w = words[Math.min(s.from, words.length - 1)]; if (s.from === 0 || (w && p >= w.start)) si = i; });
    setStage(si);
    words.forEach((w) => {
      const r = Math.max(0, Math.min(1, (p - w.start) / (w.end - w.start)));
      const pos = 100 * (1 - r) + "% 0";
      w.fill.style.webkitMaskPosition = pos; w.fill.style.maskPosition = pos;
    });
  }

  // ---------- przewijanie strony ----------
  let raf = 0, visible = true, io = null, dead = false;
  function fromScroll() {
    raf = 0;
    const r = section.getBoundingClientRect();
    const offset = innerHeight * o.startAt;
    const end = Math.max(1, r.height - offset);
    setProgress(-(r.top - offset) / end);
  }
  const onScroll = () => { if (visible && !raf) raf = requestAnimationFrame(fromScroll); };
  if (reduce) setProgress(1);
  else if (o.scroll) {
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) onScroll(); });
    io.observe(section);
    fromScroll();
  } else setProgress(0);

  return {
    setProgress: (p) => { if (!reduce) setProgress(p); },
    get progress() { return progress; },
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf);
      if (io) io.disconnect();
      removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll);
      swapped.forEach(([text, put]) => { put[0].replaceWith(text); put.forEach((n) => n.remove()); });
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { scrollFillText };
```

---

## Animacja 20: Napis na osi czasu

**Co znajduje się na animacji:** Sekcja wygląda jak okno programu do animacji. Przy przewijaniu nagłówek dopisuje się słowo po słowie, pod nim przesuwa się znacznik osi czasu, licznik czasu rośnie, a kolorowe paski na osi czasu wydłużają się.

**Jak to jest zrobione:** Postęp przewijania sekcji steruje jednocześnie położeniem znacznika, tekstem licznika, maskami słów i szerokością ramek wokół słów. Słowa dostają część postępu proporcjonalną do liczby liter, więc tempo przypomina pisanie.

**Gdzie pasuje:** Napisy, Przewijanie

**Parametry odczytane z oryginału:** Start przy 10% wysokości okna, krzywa easeOutQuad. Licznik od 00:00 do 10:00. Ramki słów width od 0% do 100%. W kodzie jest też suwak przybliżenia osi (przy wartości powyżej 50 oś przewija się za znacznikiem), nie został nagrany.

**Gotowy komponent:** `napis-na-osi-czasu.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="os"><h2>Nasz ruch jest świeży, lekki i elastyczny</h2></div>
<script src="napis-na-osi-czasu.js"></script>
<script>
  timelineType(document.getElementById("os"), { boxes: [{ word: 3 }, { word: 4 }, { word: 6 }] });
</script>
```

**Kod pliku `napis-na-osi-czasu.js`:**

```js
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
```

---

## Animacja 21: Zdania przyciemniane z kursorami

**Co znajduje się na animacji:** Szare zdania na białym tle przy przewijaniu ciemnieją słowo po słowie, a obok tekstu krążą trzy kolorowe kursory współpracowników z podpisem roli, które pod koniec przewijania stają w stałych miejscach przy tekście. Z boku pionowa linia i licznik procentów pokazują postęp.

**Jak to jest zrobione:** Każde słowo ma kolor liczony z postępu w krótkim oknie przesuniętym dla kolejnych słów. Kursory poruszają się po torach z sinusa i kosinusa z losową amplitudą, które się wygaszają, gdy postęp dochodzi do końca, więc kursory zatrzymują się w stałym miejscu.

**Gdzie pasuje:** Napisy, Przewijanie

**Parametry odczytane z oryginału:** Kolor słowa rgb od 255 do 0, okno 10% zakresu, rozłożone na 70% zakresu, krzywa easeOutQuad. Zakres 80% wysokości sekcji. Kontur text-shadow 1 px w kolorze rgba(115,108,100) gaśnie razem z kolorem. Licznik „N% complete” i linia przesuwana translateY.

**Gotowy komponent:** `zdania-z-kursorami.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="zdania"><p>Każda lekcja przeszła przez kilka par oczu.</p></div>
<script src="zdania-z-kursorami.js"></script>
<script>
  cursorSentences(document.getElementById("zdania"), {
    cursors: [{ label: "Redaktor", x: 0.7, y: 0.2 }, { label: "Korektor", x: 0.2, y: 0.9 }] });
</script>
```

**Kod pliku `zdania-z-kursorami.js`:**

```js
/**
 * Zdania z kursorami
 * Jasne zdania przy przewijaniu ciemnieją słowo po słowie, a obok tekstu krążą kursory
 * współpracowników z podpisem roli, które pod koniec stają w stałych miejscach; z boku linia
 * i licznik procentów pokazują postęp.
 *
 * Użycie:
 *   <div id="zdania"><p>Każda lekcja przeszła przez kilka par oczu.</p></div>
 *   <script src="zdania-z-kursorami.js"></script>
 *   <script>
 *     cursorSentences(document.getElementById("zdania"), {
 *       cursors: [{ label: "Redaktor", x: 0.7, y: 0.2 }, { label: "Korektor", x: 0.2, y: 0.9 }] });
 *   </script>
 *
 * Kolor słowa liczy się z postępu w krótkim oknie (10% zakresu), przesuniętym dla kolejnych słów
 * na 70% zakresu, z krzywą easeOutQuad; kontur z cienia tekstu gaśnie razem z kolorem.
 * Kursory jadą po torach z sinusa i kosinusa o losowej amplitudzie, które przy postępie 1 schodzą
 * do punktu docelowego. Postęp liczy się z przewijania strony albo z setProgress().
 * Krój i wielkość tekstu ustawiasz w swoim CSS, kolor słów bierze się z opcji `from` i `to`.
 * Przy włączonym „ogranicz ruch” tekst jest od razu ciemny, a kursory stoją na miejscu.
 *
 * Zależności: brak. Jeden plik.
 */
function cursorSentences(el, options) {
  const o = Object.assign(
    {
      from: "#FFFFFF", // kolor słowa przed odsłonięciem
      to: "#141414", // kolor słowa po odsłonięciu
      outline: "115,108,100", // kolor konturu (r,g,b), gaśnie razem ze słowem
      window: 0.1, // ile zakresu trwa ciemnienie jednego słowa
      spread: 0.7, // na jaką część zakresu rozkładają się starty słów
      cursors: [], // [{ label, x, y (0..1 w obrębie el, punkt docelowy), bg, ink }]
      amplitude: [0.06, 0.14], // zakres losowej amplitudy torów jako ułamek szerokości/wysokości el
      side: true, // linia postępu i licznik z boku
      sideLabel: (n) => `${n}% ukończono`, // tekst licznika
      scroll: true, // true = postęp z przewijania okna; false = tylko setProgress()
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "czk-";
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("czk-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "czk-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
:where(.czk-host){position:relative}
:where(.czk-w){display:inline}
:where(.czk-side){display:block;position:absolute;left:-2.2em;top:0;bottom:0;width:1px;background:#E5E1D8;font:500 clamp(9px,1vw,12px)/1 Inter,system-ui,sans-serif;color:#6E6A61;pointer-events:none}
:where(.czk-mark){display:block;position:absolute;left:-3px;top:0;width:7px;height:7px;border-radius:50%;background:#E8590C}
:where(.czk-pct){display:block;position:absolute;right:12px;top:-.35em;white-space:nowrap}
:where(.czk-cur){display:block;position:absolute;left:0;top:0;pointer-events:none;will-change:transform;z-index:2}
:where(.czk-tag){position:relative;display:flex;align-items:center;gap:.4em;border-radius:99px;white-space:nowrap;font:600 clamp(9px,1.25vw,14px)/1 Inter,system-ui,sans-serif;box-shadow:0 2px 8px rgba(20,20,20,.12)}
:where(.czk-mono){width:1.55em;height:1.55em;border-radius:50%;display:grid;place-items:center;font-size:.78em;background:rgba(20,20,20,.82);color:#fff}
:where(.czk-label){display:block}
:where(.czk-arrow){position:absolute;top:-.6em;left:-.5em}`;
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
  keep(el);
  el.classList.add("czk-host");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";

  const hex = (h) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const A = hex(o.from), B = hex(o.to);

  // ---------- słowa ----------
  const swapped = []; // [tekst strony, węzły wstawione w jego miejsce]
  const words = [];
  (function split(node) {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const s = document.createElement("czk-w"); s.className = P + "w"; s.style.transition = "none"; s.textContent = part;
          frag.appendChild(s); words.push(s);
        });
        if (!frag.firstChild) continue;
        swapped.push([child, Array.from(frag.childNodes)]);
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && !child.classList.contains(P + "cur")) split(child);
    }
  })(el);

  // ---------- pasek boczny ----------
  let side = null, mark = null, pct = null;
  if (o.side) {
    side = document.createElement("czk-side"); side.className = P + "side";
    mark = document.createElement("czk-mark"); mark.className = P + "mark"; mark.style.transition = "none";
    pct = document.createElement("czk-pct"); pct.className = P + "pct";
    mark.appendChild(pct); side.appendChild(mark); el.appendChild(side);
  }

  // ---------- kursory ----------
  const rnd = (a, b) => a + Math.random() * (b - a);
  const COLORS = [["#E8590C", "#FFFFFF"], ["#141414", "#FAF8F4"], ["#F9BC93", "#141414"], ["#6E6A61", "#FAF8F4"]];
  const cursors = o.cursors.map((c, i) => {
    const [bg, ink] = [c.bg || COLORS[i % COLORS.length][0], c.ink || COLORS[i % COLORS.length][1]];
    const d = document.createElement("czk-cur"); d.className = P + "cur"; d.style.transition = "none"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = `<czk-tag class="${P}tag" style="padding:.28em .7em .28em .3em;background:${bg};color:${ink}"><czk-mono class="${P}mono"></czk-mono><czk-label class="${P}label"></czk-label>
      <svg class="${P}arrow" viewBox="0 0 16 16" style="width:1.1em;height:1.1em;max-width:none"><path d="M1 1l14 5.5-5.6 2-2 5.6z" style="fill:${bg};stroke:#fff;stroke-width:1.2;stroke-linejoin:round"/></svg></czk-tag>`;
    d.querySelector("." + P + "mono").textContent = (c.label || "?").slice(0, 1).toUpperCase();
    d.querySelector("." + P + "label").textContent = c.label || "";
    el.appendChild(d);
    // losowe tory: częstotliwości i amplitudy jak w oryginale (te same liczby w obu rolach)
    const a = rnd(3, 8), b = rnd(4, 9), ax = rnd(o.amplitude[0], o.amplitude[1]), ay = rnd(o.amplitude[0], o.amplitude[1]) * 1.6;
    return { d, x: c.x, y: c.y, a, b, ax, ay, kind: i % 3 };
  });

  const easeOutQuad = (x) => 1 - (1 - x) * (1 - x);
  let progress = -1;
  function setProgress(p) {
    p = Math.max(0, Math.min(1, p));
    if (p === progress) return;
    progress = p;
    const N = words.length || 1;
    words.forEach((s, i) => {
      const r = easeOutQuad(Math.max(0, Math.min(1, (p - (o.spread * i) / N) / o.window)));
      const c = A.map((v, k) => Math.round(v + (B[k] - v) * r));
      s.style.color = `rgb(${c.join(",")})`;
      const sh = `rgba(${o.outline},${1 - r})`;
      s.style.textShadow = r >= 1 ? "none" : `1px 1px 0 ${sh}, -1px -1px 0 ${sh}, 1px -1px 0 ${sh}, -1px 1px 0 ${sh}`;
    });
    if (side) { mark.style.top = p * 100 + "%"; pct.textContent = o.sideLabel(Math.round(p * 100)); }
    const e = easeOutQuad(p), W = el.clientWidth, H = el.clientHeight, k = 1 - e;
    cursors.forEach((c) => {
      // tor: kosinus/sinus od (1 − postęp); przy postępie 1 przesunięcie jest stałe, więc odejmujemy je
      let dx, dy;
      if (c.kind === 1) { dx = Math.sin(k * c.a) * c.ax; dy = Math.cos(k * c.b) * c.ay - c.ay; }
      else { dx = Math.cos(k * c.a) * c.ax - c.ax; dy = Math.sin(k * c.b) * c.ay; }
      c.d.style.transform = `translate(${(c.x + dx) * W}px,${(c.y + dy) * H}px)`;
    });
  }

  let raf = 0, visible = true, io = null, dead = false;
  function fromScroll() {
    raf = 0;
    const r = el.getBoundingClientRect();
    const path = r.top - r.height * 0.5, limit = r.height * 0.8;
    setProgress(-path / limit);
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

  return {
    setProgress: (p) => { if (!reduce) setProgress(p); },
    get progress() { return progress; },
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf);
      if (io) io.disconnect();
      removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll);
      if (side) side.remove();
      cursors.forEach((c) => c.d.remove());
      swapped.forEach(([text, put]) => { put[0].replaceWith(text); put.forEach((n) => n.remove()); });
      el.classList.remove(P + "host");
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { cursorSentences };
```

---

## Animacja 22: Font zmienny na suwakach

**Co znajduje się na animacji:** Mozaika próbek tekstu, w której część napisów sama w pętli grubieje i chudnie albo rozciąga się i zwęża. Przesunięcie pionowego suwaka zmienia grubość wszystkich napisów naraz, a mimo to każdy blok tekstu zostaje tej samej szerokości. Przyciski B, I i strzałki w nagłówku przełączają pogrubienie, kursywę i szerokość.

**Jak to jest zrobione:** Font ma osie grubości, szerokości i kursywy, ustawiane przez font-variation-settings. Pętle to zwykłe animacje CSS na tych osiach. Przy zmianie suwaka skrypt mierzy tekst na niewidocznym elemencie i wyszukiwaniem połówkowym dobiera szerokość liter tak, żeby blok pasował do stałej szerokości.

**Gdzie pasuje:** Napisy

**Parametry odczytane z oryginału:** @keyframes width wdth od 20 do 120 przy wght 250 oraz @keyframes weight wght od 250 do 850, obie 5000 ms cubic-bezier(.45,0,.55,1) bez końca. Suwak: wght = 250 + 6,5 × procent, wdth = 20 + 1,1 × procent, ital = procent / 100. Dopasowanie do 12 kroków z tolerancją 2 px. Wymaga fontu zmiennego z osią szerokości.

**Gotowy komponent:** `font-zmienny-suwaki.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="typo" style="font-family:'Archivo'">
  <div data-vf-fit><span>Na wszystko,</span><span>co warto</span></div>  <!-- stała szerokość -->
  <div data-vf-loop="weight">!@#$%</div>  <!-- pętla grubości -->
  <h2 data-vf-target>Typografia</h2>      <!-- cel przycisków B, I, ↔ -->
</div>
<script src="font-zmienny-suwaki.js"></script>
<script>variableFontSliders(document.getElementById("typo"));</script>
```

**Kod pliku `font-zmienny-suwaki.js`:**

```js
/**
 * Font zmienny na suwakach
 * Mozaika napisów w foncie zmiennym: część sama grubieje i chudnie albo rozciąga się i zwęża,
 * pionowy suwak zmienia grubość wszystkich bloków naraz, a każdy blok zostaje tej samej szerokości,
 * bo skrypt dobiera mu szerokość liter. Przyciski B, I i ↔ przełączają grubość, kursywę i szerokość nagłówka.
 *
 * Użycie:
 *   <div id="typo" style="font-family:'Archivo'">
 *     <div data-vf-fit><span>Na wszystko,</span><span>co warto</span></div>  <!-- stała szerokość -->
 *     <div data-vf-loop="weight">!@#$%</div>  <!-- pętla grubości -->
 *     <h2 data-vf-target>Typografia</h2>      <!-- cel przycisków B, I, ↔ -->
 *   </div>
 *   <script src="font-zmienny-suwaki.js"></script>
 *   <script>variableFontSliders(document.getElementById("typo"));</script>
 *
 * Działa z dowolnym fontem zmiennym, który ma osie grubości (wght) i szerokości (wdth); podaj
 * ich zakresy w opcjach. Dopasowanie: dla każdej linii bloku `data-vf-fit` wyszukiwanie połówkowe
 * (do 12 kroków, tolerancja 2 px) szuka takiej szerokości liter, przy której linia ma szerokość bloku.
 * Linie to dzieci bloku (np. <span>) albo cały blok, gdy dzieci nie ma.
 * Krój, wielkość i kolory napisów ustawiasz w swoim CSS, kolor suwaka i przycisków w opcji `accent`. Miejsce suwaka
 * w układzie ustawisz przez .vfs-slider.
 * Przy włączonym „ogranicz ruch” pętle stoją, a suwak i przyciski działają bez przejść.
 *
 * Zależności: brak. Jeden plik.
 */
function variableFontSliders(el, options) {
  const o = Object.assign(
    {
      wght: [100, 900], // zakres osi grubości fontu
      wdth: [62, 125], // zakres osi szerokości fontu
      loopWeight: [250, 850], // pętla grubości (od, do)
      loopWidth: [62, 125], // pętla szerokości (od, do), przy grubości loopWidthWeight
      loopWidthWeight: 250, // grubość w pętli szerokości
      loopDuration: 5000, // ms jednego przejścia pętli
      weight: 50, // startowa pozycja suwaka w % (grubość = min + zakres · %)
      slider: true, // pokaż pionowy suwak
      sliderMount: null, // gdzie wstawić suwak; null = na początku `el`
      toolbar: true, // pokaż przyciski B, I, ↔ nad elementem [data-vf-target]
      accent: "#E8590C", // kolor suwaka i aktywnych przycisków
      italic: "style", // jak robić kursywę: "style" (font-style: italic) albo "axis" (oś ital)
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const P = "vfs-";
  const fvs = (w, d, i) => `"wght" ${w.toFixed(1)}, "wdth" ${d.toFixed(2)}` + (o.italic === "axis" ? `, "ital" ${i || 0}` : "");
  // jeden arkusz na stronę, na początku <head> i z zerową wagą: style strony zawsze z nim wygrywają
  let sheet = document.getElementById("vfs-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "vfs-style";
    sheet.dataset.uses = "0";
    sheet.textContent = `
@keyframes vfs-weight{from{font-variation-settings:var(--vfs-w0)}to{font-variation-settings:var(--vfs-w1)}}
@keyframes vfs-width{from{font-variation-settings:var(--vfs-d0)}to{font-variation-settings:var(--vfs-d1)}}
:where([data-vf-loop="weight"]){animation:vfs-weight var(--vfs-dur) cubic-bezier(.45,0,.55,1) infinite alternate}
:where([data-vf-loop="width"]){animation:vfs-width var(--vfs-dur) cubic-bezier(.45,0,.55,1) infinite alternate}
:where([data-vf-fit]){overflow:hidden}
:where(.vfs-slider){position:relative;width:26px;height:100%;min-height:80px;touch-action:none;cursor:grab;display:flex;justify-content:center}
:where(.vfs-slider)::before{content:"";width:2px;height:100%;background:#E5E1D8;border-radius:2px}
:where(.vfs-fill){display:block;position:absolute;bottom:0;left:12px;width:2px;border-radius:2px}
:where(.vfs-knob){display:block;position:absolute;left:50%;width:18px;height:18px;border-radius:50%;background:#fff;border:2px solid;box-sizing:border-box}
:where(.vfs-slider:focus-visible){outline:2px solid #141414;outline-offset:4px;border-radius:4px}
:where(.vfs-tools){display:inline-flex;gap:2px;border-radius:8px;background:#fff;border:1px solid #E5E1D8}
:where(.vfs-tools button){--vfs-ink:#141414}
:where(.vfs-tools button[aria-pressed="true"]){--vfs-ink:#fff}
@media (prefers-reduced-motion: reduce){:where([data-vf-loop]){animation:none}}`;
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
  const mid = (o.wdth[0] + o.wdth[1]) / 2;
  pin(el, { "--vfs-w0": fvs(o.loopWeight[0], mid), "--vfs-w1": fvs(o.loopWeight[1], mid), "--vfs-d0": fvs(o.loopWidthWeight, o.loopWidth[0]), "--vfs-d1": fvs(o.loopWidthWeight, o.loopWidth[1]), "--vfs-dur": o.loopDuration + "ms" });

  // ---------- bloki o stałej szerokości ----------
  const blocks = Array.from(el.querySelectorAll("[data-vf-fit]")).map((b) => {
    let lines = Array.from(b.children), own = null;
    if (!lines.length) { own = document.createElement("vfs-line"); own.append(...b.childNodes); b.appendChild(own); lines = [own]; }
    // bez przejścia: linia jest mierzona zaraz po zmianie szerokości liter
    lines.forEach((l) => { l.classList.add(P + "line"); pin(l, { display: "block", width: "max-content", "max-width": "none", "white-space": "nowrap", transition: "none" }); });
    return { b, lines, own };
  });

  let pct = o.weight;
  const weightOf = (p) => o.wght[0] + ((o.wght[1] - o.wght[0]) * p) / 100;

  // wyszukiwanie połówkowe: szerokość liter, przy której linia ma szerokość bloku
  function fit() {
    const w = weightOf(pct);
    blocks.forEach(({ b, lines }) => {
      const target = b.clientWidth;
      if (!target) return;
      lines.forEach((line) => {
        let lo = o.wdth[0], hi = o.wdth[1], d = (lo + hi) / 2;
        for (let i = 0; i < 12; i++) {
          d = (lo + hi) / 2;
          line.style.fontVariationSettings = fvs(w, d);
          const lw = line.getBoundingClientRect().width;
          if (Math.abs(lw - target) < 2) break;
          if (lw > target) hi = d; else lo = d;
        }
      });
    });
  }

  // ---------- suwak ----------
  let slider = null, knob = null, fill = null;
  function paintSlider() {
    if (!slider) return;
    knob.style.top = 100 - pct + "%";
    fill.style.height = pct + "%";
    slider.setAttribute("aria-valuenow", Math.round(pct));
  }
  function setWeight(p) { pct = Math.max(0, Math.min(100, p)); paintSlider(); fit(); }
  let dragId = null;
  const fromPointer = (e) => { const r = slider.getBoundingClientRect(); setWeight(100 - ((e.clientY - r.top) / r.height) * 100); };
  const sDown = (e) => { dragId = e.pointerId; try { slider.setPointerCapture(e.pointerId); } catch (_) {} fromPointer(e); };
  const sMove = (e) => { if (e.pointerId === dragId) fromPointer(e); };
  const sUp = (e) => { if (e.pointerId === dragId) dragId = null; };
  const sKey = (e) => { if (e.key === "ArrowUp" || e.key === "ArrowRight") { setWeight(pct + 5); e.preventDefault(); } if (e.key === "ArrowDown" || e.key === "ArrowLeft") { setWeight(pct - 5); e.preventDefault(); } };
  if (o.slider) {
    slider = document.createElement("vfs-slider");
    slider.className = P + "slider";
    slider.tabIndex = 0;
    slider.setAttribute("role", "slider");
    slider.setAttribute("aria-label", "Grubość");
    slider.setAttribute("aria-orientation", "vertical");
    slider.setAttribute("aria-valuemin", "0"); slider.setAttribute("aria-valuemax", "100");
    fill = document.createElement("vfs-fill"); fill.className = P + "fill"; fill.style.transition = "none"; fill.style.background = o.accent;
    knob = document.createElement("vfs-knob"); knob.className = P + "knob"; knob.style.cssText = "margin:-9px 0 0 -9px;transition:none"; knob.style.borderColor = o.accent;
    slider.append(fill, knob);
    (o.sliderMount || el).insertBefore(slider, (o.sliderMount || el).firstChild);
    slider.addEventListener("pointerdown", sDown); slider.addEventListener("pointermove", sMove);
    slider.addEventListener("pointerup", sUp); slider.addEventListener("pointercancel", sUp);
    slider.addEventListener("keydown", sKey);
  }

  // ---------- przyciski B, I, ↔ ----------
  const targets = Array.from(el.querySelectorAll("[data-vf-target]"));
  targets.forEach((t) => pin(t, { transition: reduce ? "none" : "font-variation-settings .45s cubic-bezier(.45,0,.55,1)" }));
  // wygląd przycisków idzie wprost na nie, bo reguła button{…} strony wygrałaby z arkuszem o zerowej wadze
  const BTN = "box-sizing:border-box;min-width:26px;height:24px;min-height:auto;margin:0;padding:1px 6px;border:0;border-radius:5px;background:transparent;box-shadow:none;cursor:pointer;font:700 13px/1 Inter,system-ui,sans-serif;letter-spacing:normal;text-transform:none;color:var(--vfs-ink);transition:none";
  const state = { bold: false, italic: false, wide: false };
  const paintTargets = () => targets.forEach((t) => {
    t.style.fontVariationSettings = fvs(state.bold ? o.wght[1] : weightOf(40), state.wide ? o.wdth[1] : o.wdth[0], state.italic ? 1 : 0);
    if (o.italic === "style") t.style.fontStyle = state.italic ? "italic" : "normal";
  });
  const toolbars = [];
  if (o.toolbar) targets.forEach((t) => {
    const bar = document.createElement("vfs-tools");
    bar.className = P + "tools";
    bar.style.cssText = "padding:3px;margin:0 0 .5em"; // odstępy wprost: *{margin:0;padding:0} strony wygrałoby z arkuszem
    [["bold", "B", "Pogrubienie"], ["italic", "I", "Kursywa"], ["wide", "↔", "Szerokość"]].forEach(([key, txt, label]) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.style.cssText = BTN; btn.textContent = txt; btn.setAttribute("aria-label", label); btn.setAttribute("aria-pressed", "false");
      if (key === "italic") btn.style.fontStyle = "italic";
      btn.addEventListener("click", () => { state[key] = !state[key]; btn.setAttribute("aria-pressed", String(state[key])); btn.style.background = state[key] ? o.accent : "transparent"; paintTargets(); });
      bar.appendChild(btn);
    });
    t.parentNode.insertBefore(bar, t);
    toolbars.push(bar);
  });
  paintTargets();

  const ro = new ResizeObserver(() => fit());
  ro.observe(el);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fit());
  paintSlider();
  fit();
  let dead = false;

  return {
    setWeight, // ustaw suwak z kodu (0–100)
    get weight() { return pct; },
    toggle(key) { const btn = toolbars[0] && toolbars[0].children[["bold", "italic", "wide"].indexOf(key)]; if (btn) btn.click(); },
    fit, // dopasuj szerokości jeszcze raz (np. po zmianie treści)
    destroy() {
      if (dead) return;
      dead = true;
      ro.disconnect();
      if (slider) slider.remove();
      toolbars.forEach((b) => b.remove());
      blocks.forEach(({ lines, own }) => { lines.forEach((l) => l.classList.remove(P + "line")); if (own) own.replaceWith(...own.childNodes); });
      giveBack();
      if (Number(sheet.dataset.uses) <= 1) sheet.remove(); else sheet.dataset.uses = String(Number(sheet.dataset.uses) - 1);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { variableFontSliders };
```
