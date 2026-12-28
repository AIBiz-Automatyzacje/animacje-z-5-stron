# Animacje do wdrożenia (katalog rozebrany ze strony follow.art)

Instrukcja dla asystenta AI, który wprowadza te animacje w projekcie użytkownika:

1. Każda animacja ma numer. Wdrażasz tylko te, które wskazał użytkownik.
2. Animacja z gotowym komponentem: zapisz podany plik w projekcie pod podaną nazwą, bez zmian w logice, podłącz go i wywołaj jak w sekcji „Użycie”. Opcje, wymagany układ HTML i ograniczenia są w komentarzu na górze kodu, przeczytaj go przed podłączeniem.
3. Projekt z bundlerem albo Reactem: dopisz `export` przed funkcją, wywołuj ją po zamontowaniu elementu, a przy odmontowaniu wywołaj `destroy()` na zwróconym obiekcie.
4. Kolory, kroje i teksty dopasuj do projektu przez opcje funkcji i CSS. Treści użytkownika nie zmieniaj i niczego nie pobieraj ze strony follow.art.
5. Animacja bez komponentu: zbuduj ją od zera według opisu i parametrów, na zasobach projektu.
6. Gdy po podłączeniu nic się nie dzieje, a konsola milczy, porównaj swój HTML z blokiem „Użycie”: komponent zwykle nie zgłasza braku wymaganego atrybutu.
7. Komponent wstrzykuje własny `<style>` na początek `<head>`, z regułami w `:where()`, czyli o zerowej wadze: każda reguła projektu z nim wygrywa. Jeśli coś wygląda inaczej niż w opisie, szukaj ogólnej reguły projektu (dla znacznika `a` albo `button`, albo zerującej odstępy dla `*`) i ustaw potrzebną wartość na klasie elementu w CSS projektu, zamiast zmieniać komponent.
8. Scena przypięta na czas przewijania (`position: sticky` w wysokiej sekcji): gotowy stan ma stać w miejscu przez co najmniej jedną wysokość okna przewijania, inaczej użytkownik nie zdąży go obejrzeć. Jeśli komponent nie ma opcji postoju, licz postęp sam i podawaj go przez `setProgress()`, a trasę wydłuż o długość postoju.
9. Komponenty na płótnie WebGL: przeglądarka utrzymuje naraz około 16 kontekstów, więc efekt powielany na wielu elementach (karty, kafle) twórz tylko dla elementów przy ekranie i niszcz przez `destroy()` po odjechaniu. Obrazki podawane do WebGL nie wczytają się ze strony otwartej z dysku (`file://`): testuj przez lokalny serwer albo podaj obraz jako data URI.
10. Wąski ekran (ok. 390 px): jeśli komponent nie ma wariantu na telefon, zostaw tam prosty układ bez efektu i dopilnuj, żeby nic nie rozszerzało strony w poziomie.
11. Po wdrożeniu sprawdź w przeglądarce: konsola bez błędów, strona przewija się kółkiem do końca, przy włączonym systemowym „ogranicz ruch” widać stan końcowy. Powiedz użytkownikowi, czego nie sprawdziłeś (płynność ruchu, inne przeglądarki, telefon).

## Spis

- 01 Pierścień kart wokół napisu (komponent `pierscien-kart.js`)
- 02 Napis z literami na huśtawce (komponent `napis-hustawka.js`)
- 03 Sekcje wjeżdżające jak przechylone karty (komponent `sekcje-przechylone.js`)
- 04 Wejście strony (komponent `wejscie-z-rysunkow.js`)
- 05 Karuzela opinii na łuku (komponent `karuzela-wygietych-kart.js`)
- 06 Karta zwijana przy przewijaniu (komponent `karta-rolowana.js`)
- 07 Zdjęcie rozkłada się z rulonu i wypukla pod kursorem (komponent `zdjecie-odgina-sie.js`)
- 08 Nagłówek przejmuje kolor sekcji (komponent `naglowek-przejmuje-kolor.js`)
- 09 Pociągnięcie pędzla pod napisem i ikoną (komponent `pociagniecie-pedzla.js`)
- 10 Kafle wjeżdżają schodkami i odwracają się na drugą stronę (komponent `kafle-wstaja-z-obrotu.js`)
- 11 Rysunki podrygują jak w starej kreskówce (sam opis)
- 12 Taśma zdjęć, która zatrzymuje się na wybranej osobie (komponent `tasma-z-wygaszaniem.js`)
- 13 Ekran toczący się po wielkiej kuli (komponent `karta-na-kuli.js`)
- 14 Zdjęcia sypią się za kursorem (komponent `zdjecia-za-kursorem.js`)
- 15 Przypięty przycisk dokuje na końcu strony (komponent `przycisk-dokuje.js`)

---

## Animacja 01: Pierścień kart wokół napisu

**Co znajduje się na animacji:** Dziewięć czarnych kart z profilami twórców krąży powoli po pochylonym okręgu wokół wielkiego napisu FOLLOW.ART. Przednia połowa pierścienia przechodzi przed literami, tylna widać za nimi jako brązowe sylwetki kart. Ruch myszy w poziomie lekko przechyla cały pierścień.

**Jak to jest zrobione:** Scena three.js rysowana na dwóch płótnach: tylne leży pod napisem i pokazuje tylko dalszą połowę okręgu jako brązowe kopie kart, przednie leży nad napisem i pokazuje bliższą połowę z obrazkami. Każda karta to prostokąt podzielony na 10 pasków, wyginany w shaderze wzdłuż okręgu, a przesuwanie punktu startu na okręgu daje obrót.

**Gdzie pasuje:** Hero, Karty i listy

**Parametry odczytane z oryginału:** 9 kart 9 × 12,6 jednostki, okrąg o promieniu 15, karty rozstawione co 1/9 obwodu. Prędkość: przesunięcie o 0,00005 obwodu na milisekundę, pełne okrążenie w 20 s. Kamera: kąt widzenia 28°, pozycja (0, −14, −70), obrót X −192°, obrót Z −25° plus (mysz X − 0,5) × 0,2 rad. Granica płócien w odległości 69 od kamery. Kolor tylnych kopii #B05A2E.

**Gotowy komponent:** `pierscien-kart.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="hero" style="height:100vh;display:grid;place-items:center">
  <h1 style="font-size:12vw;margin:0">TWÓJ NAPIS</h1>
</section>
<script src="pierscien-kart.js"></script>
<script>
  cardRing(document.getElementById("hero"), { sharp: true, touch: true,
    cards: [{ name: "Anna", handle: "@anna", text: "Treść wpisu", stats: ["12", "48", "1,2 tys."] }] });
</script>
```

**Kod pliku `pierscien-kart.js`:**

```js
/**
 * Pierścień kart
 * Karty wygięte wzdłuż pochylonego okręgu krążą wokół wielkiego napisu: bliższa połowa przechodzi przed literami,
 * dalsza prześwituje za nimi jako jednolite sylwetki.
 *
 * Użycie:
 *   <section id="hero" style="height:100vh;display:grid;place-items:center">
 *     <h1 style="font-size:12vw;margin:0">TWÓJ NAPIS</h1>
 *   </section>
 *   <script src="pierscien-kart.js"></script>
 *   <script>
 *     cardRing(document.getElementById("hero"), { sharp: true, touch: true,
 *       cards: [{ name: "Anna", handle: "@anna", text: "Treść wpisu", stats: ["12", "48", "1,2 tys."] }] });
 *   </script>
 *
 * Mechanizm: każda karta to pasek siatki wygięty w shaderze po okręgu leżącym poziomo (promień 15 jednostek,
 * karta 9 × 12,6), kamera patrzy z dołu i jest przekręcona o −25°, więc okrąg wygląda na pochylony.
 * Obrót to przesuwanie punktu startu po okręgu (domyślnie pełne okrążenie w 20 s), mysz w poziomie
 * dokłada przechył kamery ±0,1 rad. Scenę rysuje jeden kontekst WebGL dwa razy na klatkę: dalsza połowa
 * (dalej niż `split` od kamery) w jednym kolorze trafia na płótno POD treścią elementu, bliższa połowa
 * z obrazkami kart zostaje na płótnie NAD treścią.
 *
 * Wymagania i ograniczenia:
 * - Element dostaje `position: relative` (jeśli był static) i `isolation: isolate`. Płótna leżą na całym
 *   elemencie (inset 0), tylne ma z-index −1, przednie 1. Napis ma być zwykłym, niepozycjonowanym dzieckiem
 *   elementu (bez własnego z-index), inaczej przykryje przednie karty albo schowa się pod tylnymi.
 * - Tło sekcji ustaw na samym elemencie (albo wyżej). Tylne sylwetki leżą nad tłem elementu, pod napisem.
 * - Trzy warstwy mają się różnić: kolor kart (`cardBg`), liter i sylwetek (`backColor`). Czarne karty na czarnych
 *   literach zlewają się w jedną plamę, a karty zasłaniają dół liter, więc wybierz słowo bez ogonków (ą, ę).
 * - `cards`: tablica obiektów { name, handle, text, stats: [3 liczby jako tekst], image } (komponent sam rysuje kartę
 *   w stylu wpisu: awatar z inicjałami, nazwa, treść, obrazek, liczniki; `image` jest nieobowiązkowe i skraca treść
 *   do 4 wierszy) albo gotowych obrazów: <img>, <canvas>,
 *   ImageBitmap lub data URI. Obraz z innej domeny bez CORS (albo z dysku przy file://) zablokuje WebGL,
 *   więc podawaj data URI albo pliki z tej samej domeny. Proporcje karty 1 : 1,4. Kart jest `count`
 *   (domyślnie 9), krótsza lista powtarza się po kolei. Bez `cards` rysuje puste karty-szkielety.
 * - `sharp: true` daje gładki brzeg kart i ostry tekst na gęstych ekranach (większe tekstury, mipmapy). Domyślnie
 *   wyłączone, żeby starsze wdrożenia wyglądały jak dotąd.
 * - `touch: true`: palec przesuwany w poziomie przechyla pierścień jak mysz, po puszczeniu pierścień wraca do środka.
 *   Element dostaje wtedy `touch-action: pan-y` (przewijanie strony w pionie działa dalej).
 * - Na wąskim ekranie (element węższy niż wysoki) kamera sama poszerza kąt widzenia, żeby pierścień się
 *   zmieścił; karty są wtedy mniejsze. Inne ustawienia dla tego układu podasz w `narrow`,
 *   np. { offsetY: -0.1, tiltZ: -38 }. Gęstość pikseli ograniczona do 2.
 * - Przy włączonym „ogranicz ruch” pierścień stoi (jedna klatka). Bez WebGL (i na czas utraty kontekstu) nad dolną
 *   krawędzią elementu pojawia się statyczny rząd trzech kart o szerokości `fallbackWidth`.
 * - Pętla stoi, gdy element jest poza ekranem albo karta przeglądarki w tle. Kółka myszy nie przechwytuje.
 *
 * Zależności: brak. Jeden plik.
 */
function cardRing(el, options) {
  const o = Object.assign(
    {
      cards: null, // tablica obiektów wpisów albo obrazów (patrz komentarz wyżej)
      count: 9, // ile kart na okręgu
      radius: 15, // promień okręgu w jednostkach sceny
      cardWidth: 9, // szerokość karty (łuk) w jednostkach
      cardHeight: 12.6, // wysokość karty w jednostkach
      period: 20, // sekundy na pełne okrążenie; ujemne odwraca kierunek
      fov: 28, // pionowy kąt widzenia kamery w stopniach
      camera: [0, -14, -70], // pozycja kamery
      tiltX: -192, // obrót kamery w osi X w stopniach
      tiltZ: -25, // obrót kamery w osi Z (pochylenie pierścienia) w stopniach
      mouseTilt: 0.2, // pełny zakres przechyłu od myszy w radianach (±połowa)
      mouseEase: 0.05, // wygładzanie myszy na klatkę 16 ms
      split: 69, // odległość od kamery, za którą karty idą na tylne płótno
      backColor: "#B05A2E", // kolor sylwetek tylnej połowy
      backFaceColor: "#141414", // kolor odwrotnej strony karty
      cardBg: "#141414", // tło rysowanej karty-wpisu
      cardInk: "#ffffff", // kolor tekstu karty
      cardMuted: "rgba(255,255,255,.55)", // kolor drugorzędnego tekstu i ikon
      cardAccent: "#E8590C", // kolor awatara
      font: null, // krój na kartach; domyślnie krój elementu
      segments: 24, // na ile pasków dzielić kartę (gładkość łuku)
      offsetX: 0, // przesunięcie środka pierścienia w poziomie, ułamek szerokości elementu
      offsetY: 0, // przesunięcie w pionie, ułamek wysokości (dodatnie w dół)
      sharp: false, // true: gładki brzeg i ostry tekst kart (zalecane w nowych wdrożeniach)
      touch: false, // true: palec w poziomie przechyla pierścień, po puszczeniu wraca (touch-action: pan-y)
      narrow: null, // nadpisane opcje sceny, gdy element jest węższy niż wysoki, np. { offsetY: -0.1 }
      statIcons: ["heart", "repeat", "views"], // ikony liczników; do wyboru też "reply" (dymek) i "save" (zakładka)
      fallbackWidth: "18%", // szerokość karty w układzie zapasowym bez WebGL
      fallbackBottom: "4%", // odstęp tego układu od dołu elementu
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const styleText = el.getAttribute("style"), styleWas = el.style.cssText;
  const prev = { position: el.style.position, isolation: el.style.isolation, touchAction: el.style.touchAction };
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.isolation = "isolate";
  if (o.touch) el.style.touchAction = "pan-y";
  const restoreStyle = () => {
    Object.assign(el.style, prev);
    if (el.style.cssText === styleWas) { if (styleText === null) el.removeAttribute("style"); else el.setAttribute("style", styleText); } // oddaj atrybut znak w znak, bez pustego style=""
  };

  const front = document.createElement("canvas");
  const back = document.createElement("canvas");
  for (const [c, z] of [[back, "-1"], [front, "1"]]) {
    Object.assign(c.style, { position: "absolute", inset: "0", width: "100%", height: "100%", maxWidth: "none", pointerEvents: "none", zIndex: z, transition: "none" });
    c.setAttribute("aria-hidden", "true");
  }
  const gl = front.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
  const bctx = back.getContext("2d");

  // ---------- karty jako obrazy ----------
  const TW = 420, TH = 588;
  const font = () => o.font || getComputedStyle(el).fontFamily || "sans-serif";
  let items = null, repaint = null;
  const loaded = new Map(); // data URI -> Image
  function readCards() {
    items = Array.isArray(o.cards) && o.cards.length ? o.cards : null;
    if (o.cards && !items) console.warn("cardRing: opcja cards ma być niepustą tablicą; rysuję puste karty");
    // data URI i niewczytane jeszcze <img> dochodzą w tle, potem przerysuj
    if (items) items.forEach((it) => [it, it && typeof it === "object" ? it.image : null].forEach((src) => {
      if (typeof src === "string" && !loaded.has(src)) { const im = new Image(); im.onload = () => { loaded.set(src, im); if (repaint) repaint(); }; im.src = src; }
      else if (src instanceof HTMLImageElement && !src.complete) src.addEventListener("load", () => { if (repaint) repaint(); }, { once: true });
    }));
  }
  readCards();
  const isImage = (it) => typeof it === "string" || it instanceof HTMLImageElement || it instanceof HTMLCanvasElement || (typeof ImageBitmap !== "undefined" && it instanceof ImageBitmap);
  const ready = (it) => { const im = typeof it === "string" ? loaded.get(it) : isImage(it) ? it : null; return im && (im.naturalWidth || im.width) ? im : null; };
  function cover(c, img, x, y, w, h) { // obraz wypełnia prostokąt, nadmiar jest obcięty
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.max(w / iw, h / ih);
    c.drawImage(img, x + (w - iw * s) / 2, y + (h - ih * s) / 2, iw * s, ih * s);
  }

  function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function wrap(c, text, maxW, maxLines) {
    const words = String(text || "").split(/\s+/), lines = [];
    let line = "";
    for (const w of words) { const t = line ? line + " " + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…"; }
    return lines;
  }
  const ICONS = {
    heart(c, x, y) { c.moveTo(x + 12, y + 8); c.bezierCurveTo(x - 6, y - 4, x + 2, y - 16, x + 12, y - 6); c.bezierCurveTo(x + 22, y - 16, x + 30, y - 4, x + 12, y + 8); },
    repeat(c, x, y) { c.moveTo(x, y - 4); c.lineTo(x, y - 10); c.lineTo(x + 20, y - 10); c.moveTo(x + 24, y + 2); c.lineTo(x + 24, y + 8); c.lineTo(x + 4, y + 8); },
    views(c, x, y) { c.moveTo(x + 2, y + 8); c.lineTo(x + 2, y); c.moveTo(x + 12, y + 8); c.lineTo(x + 12, y - 10); c.moveTo(x + 22, y + 8); c.lineTo(x + 22, y - 4); },
    reply(c, x, y) { c.moveTo(x + 6, y + 9); c.lineTo(x + 6, y + 3); c.lineTo(x + 1, y + 3); c.lineTo(x + 1, y - 11); c.lineTo(x + 24, y - 11); c.lineTo(x + 24, y + 3); c.lineTo(x + 12, y + 3); c.closePath(); },
    save(c, x, y) { c.moveTo(x + 4, y - 12); c.lineTo(x + 20, y - 12); c.lineTo(x + 20, y + 9); c.lineTo(x + 12, y + 2); c.lineTo(x + 4, y + 9); c.closePath(); },
  };
  // `texture`: karta do tekstury w trybie sharp (kwadrat 1024, bo mipmapy w WebGL 1 chcą potęgi dwójki; rogi zaokrągla shader)
  function paintCard(i, texture) {
    const cv = document.createElement("canvas"), big = o.sharp;
    cv.width = texture ? 1024 : big ? TW * 2 : TW; cv.height = texture ? 1024 : big ? TH * 2 : TH;
    const c = cv.getContext("2d");
    c.scale(cv.width / TW, cv.height / TH);
    const it = items ? items[i % items.length] : null;
    c.save();
    if (!texture) { roundRect(c, 2, 2, TW - 4, TH - 4, 26); c.clip(); }
    const isImg = isImage(it), img = ready(it);
    if (img) { cover(c, img, 0, 0, TW, TH); c.restore(); return cv; }
    c.fillStyle = o.cardBg; c.fillRect(0, 0, TW, TH);
    const f = font(), P = 34;
    if (!it || typeof it !== "object" || isImg) {
      // pusta karta-szkielet
      c.fillStyle = o.cardMuted; c.globalAlpha = 0.35;
      c.beginPath(); c.arc(P + 30, P + 30, 30, 0, 7); c.fill();
      roundRect(c, P + 78, P + 12, 170, 18, 9); c.fill(); roundRect(c, P + 78, P + 40, 110, 14, 7); c.fill();
      for (let k = 0; k < 5; k++) { roundRect(c, P, 140 + k * 40, k === 4 ? 200 : TW - P * 2, 16, 8); c.fill(); }
      c.globalAlpha = 1; c.restore(); return cv;
    }
    const name = String(it.name || "");
    c.fillStyle = o.cardAccent; c.beginPath(); c.arc(P + 30, P + 30, 30, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.font = `700 24px ${f}`; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase(), P + 30, P + 31);
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.fillStyle = o.cardInk; c.font = `700 28px ${f}`; c.fillText(wrap(c, name, TW - P * 2 - 78, 1)[0] || "", P + 76, P + 26);
    c.fillStyle = o.cardMuted; c.font = `500 22px ${f}`; c.fillText(String(it.handle || ""), P + 76, P + 56);
    c.fillStyle = o.cardInk; c.font = `500 27px ${f}`;
    wrap(c, it.text, TW - P * 2, it.image ? 4 : 9).forEach((l, k) => c.fillText(l, P, 140 + k * 36));
    const pic = ready(it.image);
    if (pic) { c.save(); roundRect(c, P, 276, TW - P * 2, 200, 14); c.clip(); cover(c, pic, P, 276, TW - P * 2, 200); c.restore(); }
    else { c.strokeStyle = o.cardMuted; c.globalAlpha = 0.5; c.beginPath(); c.moveTo(P, TH - 92); c.lineTo(TW - P, TH - 92); c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; }
    // liczniki pod treścią
    const stats = it.stats || [];
    c.font = `600 22px ${f}`;
    [0, 1, 2].forEach((k) => {
      const x = P + k * 120, y = TH - 48;
      c.strokeStyle = c.fillStyle = o.cardMuted; c.lineWidth = 2.5; c.beginPath();
      (ICONS[(o.statIcons || [])[k]] || (() => {}))(c, x, y);
      c.stroke();
      c.fillStyle = o.cardMuted; c.fillText(String(stats[k] == null ? "" : stats[k]), x + 34, y + 8);
    });
    c.restore();
    return cv;
  }
  function cardImages(texture) { const out = []; for (let i = 0; i < o.count; i++) out.push(paintCard(i, texture)); return out; }

  // ---------- bez WebGL albo po utracie kontekstu: statyczny rząd kart ----------
  let row = null;
  function showRow() {
    if (!row) {
      row = document.createElement("cring-row"); row.setAttribute("aria-hidden", "true");
      Object.assign(row.style, { position: "absolute", left: "0", right: "0", bottom: o.fallbackBottom, display: "flex", justifyContent: "center", gap: "2%", zIndex: "1", pointerEvents: "none", transition: "none" });
      el.appendChild(row);
    }
    row.textContent = "";
    [0, 1, 2].slice(0, o.count).forEach((i) => { const cv = paintCard(i); cv.style.width = o.fallbackWidth; cv.style.height = "auto"; row.appendChild(cv); });
  }
  const hideRow = () => { if (row) { row.remove(); row = null; } };
  if (!gl) {
    repaint = showRow; showRow();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (row) showRow(); });
    console.warn("cardRing: brak WebGL, pokazuję statyczne karty");
    return {
      destroy() { repaint = null; hideRow(); restoreStyle(); },
      setCards(next) { o.cards = next; readCards(); showRow(); }, redraw: showRow, set(next) { Object.assign(o, next); },
    };
  }
  el.insertBefore(back, el.firstChild);
  el.appendChild(front);

  // ---------- shadery ----------
  const VERT = `
  attribute vec2 aUv;
  uniform float uTheta, uR, uW, uH;
  uniform mat4 uView, uProj;
  uniform vec3 uCam;
  varying vec2 vUv; varying float vDepth; varying float vFacing;
  void main(){
    float th = uTheta + (aUv.x - .5) * uW / uR;
    vec3 p = vec3(uR * sin(th), (aUv.y - .5) * uH, uR * cos(th));
    vec4 vp = uView * vec4(p, 1.);
    vDepth = -vp.z;
    vFacing = dot(vec3(sin(th), 0., cos(th)), uCam - p);
    vUv = aUv;
    gl_Position = uProj * vp;
  }`;
  const FRAG = `
  precision mediump float;
  uniform sampler2D uTex; uniform float uBack, uSplit; uniform vec3 uBackCol, uFaceCol;
  varying vec2 vUv; varying float vDepth; varying float vFacing;
  void main(){
    if (uBack > .5 ? vDepth <= uSplit : vDepth > uSplit) discard;
    bool outside = vFacing > 0.;
    vec4 t = texture2D(uTex, vec2(outside ? 1. - vUv.x : vUv.x, vUv.y));
    if (t.a < .5) discard;
    vec3 c = uBack > .5 ? uBackCol : (outside ? t.rgb / max(t.a, .001) : uFaceCol);
    gl_FragColor = vec4(c, 1.);
  }`;
  // wariant sharp: rogi liczone w shaderze, brzeg wygładza wielopróbkowanie (alpha to coverage, bez sortowania kart)
  const FRAG_SHARP = `
  #extension GL_OES_standard_derivatives : enable
  precision highp float;
  uniform sampler2D uTex; uniform float uBack, uSplit, uW, uH, uCorner; uniform vec3 uBackCol, uFaceCol;
  varying vec2 vUv; varying float vDepth; varying float vFacing;
  void main(){
    vec4 t = texture2D(uTex, vec2(vFacing > 0. ? 1. - vUv.x : vUv.x, vUv.y));
    vec2 q = abs(vUv - .5) * vec2(uW, uH) - vec2(uW, uH) * .5 + uCorner;
    float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uCorner;
    float fw = max(fwidth(d), 1e-4), a = (q.x > 0. && q.y > 0. ? clamp(.5 - d / fw, 0., 1.) : 1.) * t.a; // proste krawędzie wygładza sama siatka
    if (uBack > .5 ? vDepth <= uSplit : vDepth > uSplit) discard;
    if (a < .02) discard;
    vec3 c = uBack > .5 ? uBackCol : (vFacing > 0. ? t.rgb : uFaceCol);
    gl_FragColor = vec4(c * a, a);
  }`;
  let pr, U, buf, nVerts, sharp, aniso, textures = null;
  function build() {
    sharp = !!o.sharp && !!gl.getExtension("OES_standard_derivatives");
    aniso = sharp && gl.getExtension("EXT_texture_filter_anisotropic");
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, sharp ? FRAG_SHARP.trim() : FRAG));
    gl.bindAttribLocation(pr, 0, "aUv"); gl.linkProgram(pr); gl.useProgram(pr);
    U = {}; ["uTheta", "uR", "uW", "uH", "uView", "uProj", "uCam", "uTex", "uBack", "uSplit", "uBackCol", "uFaceCol", "uCorner"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
    // siatka karty: pasek z `segments` kolumn, 2 wiersze wierzchołków
    const verts = [];
    for (let s = 0; s < o.segments; s++) {
      const a = s / o.segments, b = (s + 1) / o.segments;
      verts.push(a, 0, b, 0, a, 1, a, 1, b, 0, b, 1);
    }
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    nVerts = verts.length / 2;
    if (sharp) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    textures = null;
  }
  build();

  function upload() {
    if (gl.isContextLost()) return;
    (textures || []).forEach((t) => gl.deleteTexture(t));
    textures = cardImages(sharp).map((cv) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      if (sharp) {
        gl.generateMipmap(gl.TEXTURE_2D);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, sharp ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    });
    wake();
  }

  // ---------- macierze (kolumnami, jak w WebGL) ----------
  const mul = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; } return r; };
  const rx = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const rz = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const tr = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const transpose3 = (m) => new Float32Array([m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, 0, 0, 0, 1]);
  const persp = (fovy, asp, n, f) => { const t = 1 / Math.tan(fovy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
  const hex = (h) => { const n = parseInt(String(h).replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  // ---------- rozmiar ----------
  let W = 1, H = 1, dpr = 1;
  function layout() {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    for (const c of [front, back]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    wake();
  }

  // ---------- mysz i palec ----------
  let mx = 0.5, mxs = 0.5;
  const onMove = (e) => { mx = e.clientX / Math.max(1, window.innerWidth); wake(); };
  const onLift = (e) => { if (o.touch && e.pointerType === "touch") { mx = 0.5; wake(); } }; // palec puszczony: wróć do środka
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerup", onLift);
  window.addEventListener("pointercancel", onLift);

  // ---------- rysowanie ----------
  let offset = 0; // przesunięcie po obwodzie (ułamek)
  function render() {
    if (!textures || gl.isContextLost()) return;
    const asp = W / H, q = o.narrow && W < H ? Object.assign({}, o, o.narrow) : o;
    // na wąskim ekranie poszerz kąt, żeby pierścień zmieścił się w szerokości
    const fovy = 2 * Math.atan(Math.tan((q.fov * Math.PI) / 360) * Math.max(1, 1.2 / asp));
    const proj = persp(fovy, asp, 1, 400);
    // przesunięcie środka na ekranie: przesuwamy obraz w przestrzeni rzutu
    proj[8] -= q.offsetX * 2; proj[9] += q.offsetY * 2;
    const rot = mul(rx((q.tiltX * Math.PI) / 180), rz((q.tiltZ * Math.PI) / 180 + (mxs - 0.5) * q.mouseTilt));
    const view = mul(transpose3(rot), tr(-q.camera[0], -q.camera[1], -q.camera[2]));
    gl.viewport(0, 0, front.width, front.height);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(pr);
    gl.uniformMatrix4fv(U.uView, false, view); gl.uniformMatrix4fv(U.uProj, false, proj);
    gl.uniform3fv(U.uCam, q.camera); gl.uniform1f(U.uR, q.radius); gl.uniform1f(U.uW, q.cardWidth); gl.uniform1f(U.uH, q.cardHeight);
    gl.uniform1f(U.uSplit, q.split); gl.uniform3fv(U.uBackCol, hex(q.backColor)); gl.uniform3fv(U.uFaceCol, hex(q.backFaceColor));
    gl.uniform1f(U.uCorner, (26 / TW) * q.cardWidth);
    gl.uniform1i(U.uTex, 0); gl.activeTexture(gl.TEXTURE0);
    const pass = (isBack) => {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(U.uBack, isBack ? 1 : 0);
      for (let i = 0; i < textures.length; i++) {
        gl.uniform1f(U.uTheta, Math.PI * 2 * (i / textures.length + offset));
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        gl.drawArrays(gl.TRIANGLES, 0, nVerts);
      }
    };
    pass(true);
    bctx.clearRect(0, 0, back.width, back.height);
    bctx.drawImage(front, 0, 0); // ta sama klatka, zanim przeglądarka wyczyści bufor
    pass(false);
  }

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = 0;
    const dt = last ? Math.min(now - last, 64) : 16; last = now;
    if (!reduce) {
      offset += dt / (o.period * 1000); // karty z przodu jadą od prawej do lewej
      offset -= Math.floor(offset);
      mxs += (mx - mxs) * (1 - Math.pow(1 - o.mouseEase, dt / 16));
    }
    render();
    if (visible && !document.hidden && !reduce && !gl.isContextLost()) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
  const onVis = () => { if (!document.hidden) wake(); };
  document.addEventListener("visibilitychange", onVis);

  // przeglądarka bywa, że odbiera kontekst (uśpienie, dużo kart): na ten czas pokaż rząd kart, potem zbuduj scenę od nowa
  const onLost = (e) => { e.preventDefault(); textures = null; front.style.visibility = back.style.visibility = "hidden"; showRow(); };
  const onRestored = () => { hideRow(); front.style.visibility = back.style.visibility = ""; build(); upload(); };
  front.addEventListener("webglcontextlost", onLost);
  front.addEventListener("webglcontextrestored", onRestored);

  const ro = new ResizeObserver(layout); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) wake(); }); io.observe(el);
  let dead = false;
  repaint = upload;
  layout();
  upload();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) upload(); });

  return {
    setCards(next) { o.cards = next; readCards(); upload(); }, // podmienia treść kart
    redraw: () => upload(), // przerysuj karty, np. po wczytaniu kroju
    set(next) { Object.assign(o, next); wake(); }, // np. { period: 30 } albo { backColor: "#000" }
    destroy() {
      if (dead) return; dead = true; repaint = null;
      cancelAnimationFrame(raf); visible = false; ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onLift); window.removeEventListener("pointercancel", onLift);
      document.removeEventListener("visibilitychange", onVis);
      front.removeEventListener("webglcontextlost", onLost); front.removeEventListener("webglcontextrestored", onRestored);
      (textures || []).forEach((t) => gl.deleteTexture(t)); gl.deleteBuffer(buf); gl.deleteProgram(pr);
      const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext();
      hideRow(); front.remove(); back.remove(); restoreStyle();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { cardRing };
```

---

## Animacja 02: Napis z literami na huśtawce

**Co znajduje się na animacji:** Wielki napis, w którym każda litera ma trochę inną wysokość, jakby była rozciągnięta. Gdy kursor idzie w lewo, wydłużają się litery po lewej, a te po prawej skracają, i odwrotnie: napis jest zawsze dłuższy po stronie kursora. Ten sam efekt mają duże nagłówki sekcji THE CARD, TESTIMONIALS, CONNECTORY i JOIN.

**Jak to jest zrobione:** Napis to grafika SVG, w której każda litera jest osobnym kształtem z zapisaną bazową wysokością. Skrypt rozciąga litery w pionie od górnej krawędzi i dodaje do bazowej wysokości przechył zależny od położenia myszy oraz od miejsca litery w słowie. Mysz jest wygładzana, więc litery dociągają płynnie.

**Gdzie pasuje:** Hero, Napisy

**Parametry odczytane z oryginału:** Bazowe rozciągnięcie liter od 0,68 do 0,99, punkt zaczepienia 50% 0 (góra litery). Przechył: siła |mysz X − 0,5| × 2, przyrost po stronie kursora, zmiana najwyżej min(1,5 − baza; 0,2), wynik ograniczony do 0,1 do 1. Kierunek zmierzony na nagraniu: litery w pliku SVG stoją od ostatniej do pierwszej, więc sam wzór z kodu czytany od lewej daje odwrotny wynik. Wygładzanie myszy 0,05 na klatkę 16 ms. Przy wjeździe sekcji nagłówek rozciąga się od 0,6 (albo 0,7) do 1 z wygładzaniem 0,175 (albo 0,1).

**Gotowy komponent:** `napis-hustawka.js` (jeden plik, bez zależności).

**Użycie:**

```html
<h1 id="tytul" style="font:900 12vw/1 'Archivo', sans-serif; font-stretch:62%">DOBRY WPIS</h1>
<script src="napis-hustawka.js"></script>
<script>
  const napis = letterSwing(document.getElementById("tytul"), { stretch: 1.7, intro: true, toward: "cursor" });
  // na telefonie: letterSwing(el, { stretch: 2.4, toward: "cursor", settle: "touch", touchDrag: true, byX: true })
  // napis.playIntro() powtarza wjazd, napis.destroy() przywraca zwykły tekst
</script>
```

**Kod pliku `napis-hustawka.js`:**

```js
/**
 * Napis z literami na huśtawce
 * Wielki napis, w którym każda litera ma trochę inną wysokość, a ruch kursora w poziomie przechyla je jak huśtawkę.
 *
 * Użycie:
 *   <h1 id="tytul" style="font:900 12vw/1 'Archivo', sans-serif; font-stretch:62%">DOBRY WPIS</h1>
 *   <script src="napis-hustawka.js"></script>
 *   <script>
 *     const napis = letterSwing(document.getElementById("tytul"), { stretch: 1.7, intro: true, toward: "cursor" });
 *     // na telefonie: letterSwing(el, { stretch: 2.4, toward: "cursor", settle: "touch", touchDrag: true, byX: true })
 *     // napis.playIntro() powtarza wjazd, napis.destroy() przywraca zwykły tekst
 *   </script>
 *
 * Mechanizm: komponent dzieli tekst elementu na litery (spany) i każdą rozciąga w pionie od górnej krawędzi
 * (scaleY, punkt zaczepienia u góry litery). Każda litera ma bazową wysokość od 0,68 do 0,99 (opcja scales).
 * Położenie kursora w poziomie (0 = lewa krawędź okna, 1 = prawa) jest wygładzane i przechyla litery:
 * z opcją toward: "cursor" wydłużają się litery po stronie kursora, a po przeciwnej skracają. Tak działa strona,
 * z której pochodzi ten ruch, więc w nowych wdrożeniach ustawiaj "cursor". Wartość domyślna "away" robi odwrotnie
 * (rosną litery po stronie przeciwnej do kursora) i zostaje tylko po to, żeby starsze wdrożenia wyglądały jak dotąd.
 * Palec i samoczynne kołysanie używają tego samego kierunku. Na środku okna litery stoją na wysokościach bazowych. Wynik każdej litery jest ograniczony do 0,1 do 1 wysokości bazowej napisu.
 *
 * Wymagania i ograniczenia:
 * - Element ma zawierać sam tekst. Wewnętrzne znaczniki (np. <em>, <br>) zostaną spłaszczone do tekstu;
 *   destroy() przywraca oryginalny HTML. Słowa nie łamią się w środku, łamanie wierszy działa między słowami.
 * - Wysokość wiersza liczy się z opcji stretch: każda litera dostaje dolny margines, żeby wydłużone litery
 *   nie wjeżdżały na tekst pod spodem. Punkt zaczepienia to górna krawędź wersalików (mierzona z kroju),
 *   więc góry liter tworzą równą linię, a dół napisu jest poszarpany jak w oryginale. Element ma mieć line-height od 0.8 do 1:
 *   większa wartość odsuwa litery od góry elementu. Kolor i krój bierze z CSS elementu. Najlepiej wygląda krój wąski
 *   i gruby (condensed, black) pisany wersalikami.
 * - Na urządzeniach bez myszy (telefon) litery domyślnie stoją na wysokościach bazowych. Ożywiają je trzy opcje:
 *   settle: "touch" (litery zaczynają równe, w pełnej wysokości, i raz, gdy cały napis wejdzie w okno, przechodzą
 *   do wysokości bazowych, wygładzanie 0,05), touchDrag: true (palec przesuwany w bok po napisie przechyla litery,
 *   po puszczeniu wracają; przewijanie strony w pionie działa dalej, bo element dostaje touch-action: pan-y)
 *   i idleSway: true (powolne, samoczynne kołysanie).
 * - Napis w kilku wierszach: z byX: true miejsce litery liczy się z jej położenia w poziomie, więc każdy wiersz
 *   kołysze się osobno. Bez tej opcji liczy się kolejność liter w całym tekście (tak jak w napisie jednowierszowym).
 * - Opcja intro: napis zjeżdża z góry i rozciąga się od zera (1,5 s). Element nadrzędny z overflow:hidden
 *   przytnie go w trakcie wjazdu, co zwykle jest pożądane.
 * - Opcja scrollIn: przy wjeździe elementu w okno napis rozciąga się z np. 0,6 do pełnej wysokości.
 * - Przy „ogranicz ruch” w systemie litery stoją na wysokościach bazowych, bez wjazdu i przechyłu.
 *
 * Zależności: brak. Jeden plik.
 */
function letterSwing(el, options) {
  const o = Object.assign(
    {
      scales: null, // bazowe wysokości liter 0..1 po kolei (powtarzane); null = stałe losowanie z 0,68..0,99
      stretch: 1, // mnożnik wysokości całego napisu (1 = wysokość kroju, 1,7 = wydłużone litery)
      toward: "away", // "cursor" = rosną litery po stronie kursora (zgodnie z oryginałem); "away" = po przeciwnej (dawne zachowanie)
      tilt: 0.2, // największa zmiana wysokości litery przy kursorze na krawędzi okna
      min: 0.1, // najniższa dopuszczalna wysokość litery
      smoothing: 0.05, // wygładzanie kursora na klatkę 16 ms (mniej = wolniej dociąga)
      lineHeight: 0.8, // wysokość pola litery w em; góry wersalików są wyrównane niezależnie od tej wartości
      idleSway: false, // true = samoczynne kołysanie, gdy kursor się nie rusza (telefon, pokaz)
      idleAfter: 2500, // po ilu ms bez ruchu kursora zaczyna się kołysanie
      swayPeriod: 5000, // czas jednego wahnięcia w ms
      intro: false, // true = wjazd z góry z rozciąganiem od zera przy starcie
      introDuration: 1500, // czas wjazdu w ms
      introEase: "cubic-bezier(.55,0,.1,1)", // krzywa wjazdu
      introDelay: 0, // opóźnienie wjazdu w ms
      introFrom: "translateY(-80%) scaleY(0)", // stan początkowy wjazdu
      scrollIn: 0, // 0 = wyłączone; np. 0.6 = napis rozciąga się z 0,6 do 1, gdy wjeżdża w okno
      scrollLerp: 0.175, // wygładzanie rozciągania przy przewijaniu
      settle: false, // true = litery raz przechodzą z pełnej wysokości do bazowej, gdy cały napis wejdzie w okno; "touch" = tylko bez myszy
      settleLerp: 0.05, // wygładzanie tego przejścia na klatkę 16 ms
      touchDrag: false, // true = palec przesuwany w bok po napisie przechyla litery; element albo selektor = większe pole dotyku
      byX: false, // true = miejsce litery z jej położenia w poziomie, a nie z kolejności (napis w kilku wierszach)
    },
    options || {}
  );

  if (!el) { console.warn("letterSwing: nie podano elementu."); return null; }
  const text = (el.textContent || "").replace(/\s+/g, " ").trim();
  if (!text) { console.warn("letterSwing: element nie ma tekstu, nie ma czego animować."); return null; }

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let sheet = document.getElementById("lsw-style");
  if (!sheet) {
    const st = sheet = document.createElement("style");
    st.id = "lsw-style";
    st.textContent = `:where(.lsw-in),:where(.lsw-sc){display:block;transform-origin:50% 0}
:where(.lsw-word){display:inline-block;white-space:nowrap}
:where(.lsw-ch){display:inline-block;transform-origin:50% var(--lsw-oy,0);line-height:var(--lsw-lh,.8);margin-bottom:var(--lsw-mb,0);will-change:transform}`;
    document.head.insertBefore(st, document.head.firstChild); // na początku <head>, przed stylami strony
  }
  sheet.dataset.uses = String((Number(sheet.dataset.uses) || 0) + 1); // styl znika z ostatnim destroy()

  // zwraca atrybut style w pierwotnym zapisie, jeśli nic poza nami go nie zmieniło (przeglądarka przepisuje go po swojemu)
  const putStyle = (e, was) => {
    if (was === null) { if (!e.getAttribute("style")) e.removeAttribute("style"); return; }
    const t = document.createElement("i"); t.setAttribute("style", was);
    if (t.style.cssText === e.style.cssText) e.setAttribute("style", was);
  };

  // ---------- podział na litery ----------
  const originalHTML = el.innerHTML;
  const hadStyle = el.getAttribute("style"), hadClass = el.getAttribute("class");
  const hadLabel = el.hasAttribute("aria-label");
  const inner = document.createElement("span");
  inner.className = "lsw-in";
  const sc = document.createElement("span");
  sc.className = "lsw-sc";
  inner.appendChild(sc);
  const chars = [];
  text.split(" ").forEach((word, wi) => {
    if (wi) sc.appendChild(document.createTextNode(" "));
    const w = document.createElement("span");
    w.className = "lsw-word";
    for (const c of Array.from(word)) {
      const s = document.createElement("span");
      s.className = "lsw-ch";
      s.textContent = c;
      s.style.transition = "none"; // reguła strony *{transition:all} opóźniałaby każdą klatkę
      w.appendChild(s);
      chars.push(s);
    }
    sc.appendChild(w);
  });
  sc.style.transition = "none";
  el.textContent = "";
  el.appendChild(inner);
  inner.setAttribute("aria-hidden", "true");
  if (!hadLabel) el.setAttribute("aria-label", text);
  el.classList.add("lsw-root");
  el.style.setProperty("--lsw-stretch", o.stretch);
  el.style.setProperty("--lsw-lh", o.lineHeight);

  // punkt zaczepienia = górna krawędź wersalików, żeby góry liter tworzyły równą linię
  // (mierzone na płótnie krojem elementu; po wczytaniu fontów liczone ponownie)
  const measure = () => {
    const cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize) || 16;
    let asc = 0.8 * fs, desc = 0.2 * fs, cap = 0.7 * fs;
    try {
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      const m = ctx.measureText("H");
      if (m.fontBoundingBoxAscent) { asc = m.fontBoundingBoxAscent; desc = m.fontBoundingBoxDescent; }
      if (m.actualBoundingBoxAscent) cap = m.actualBoundingBoxAscent;
    } catch (e) { /* zostają przybliżenia */ }
    const L = o.lineHeight * fs;
    const baseline = (L - (asc + desc)) / 2 + asc;
    const oy = baseline - cap;
    const extra = Math.max(0, oy + (baseline - oy) * o.stretch - L);
    el.style.setProperty("--lsw-oy", (oy / fs).toFixed(4) + "em");
    el.style.setProperty("--lsw-mb", (extra / fs).toFixed(4) + "em");
  };
  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (el.classList.contains("lsw-root")) measure(); });

  // bazowe wysokości: z opcji albo stałe pseudolosowe z zakresu oryginału
  const n = chars.length;
  const base = chars.map((_, i) => {
    if (Array.isArray(o.scales) && o.scales.length) return Math.max(o.min, Math.min(1, Number(o.scales[i % o.scales.length]) || 1));
    const r = Math.sin((i + 1) * 12.9898) * 43758.5453;
    return 0.68 + (r - Math.floor(r)) * 0.31;
  });
  // miejsce litery w napisie od ok. -1 do 1 (wzór z oryginału)
  const pos = chars.map((_, i) => (n > 1 ? ((i + 0.5) / n) * 2 - 1 + 1 / n : 0));
  // wariant byX: miejsce z położenia środka litery w szerokości elementu (offsetLeft nie zależy od transformacji)
  const place = () => {
    if (!o.byX) return;
    const mids = chars.map((c) => c.offsetLeft + c.offsetWidth / 2);
    const a = Math.min(...mids), b = Math.max(...mids);
    if (b - a > 1) mids.forEach((m, i) => { pos[i] = ((m - a) / (b - a)) * 2 - 1; });
  };
  place();

  // wejście liter: 0 = wszystkie w pełnej wysokości, 1 = wysokości bazowe
  const noMouse = !!(window.matchMedia && window.matchMedia("(hover: none)").matches);
  const settling = !reduce && (o.settle === true || (o.settle === "touch" && noMouse));
  let mix = settling ? 0 : 1, mixGo = false;

  const side = o.toward === "cursor" ? 1 : -1;
  const apply = (x) => {
    const l = x > 0.5 ? 1 : -1;
    const u = Math.abs(x - 0.5) * 2;
    for (let i = 0; i < n; i++) {
      const d = base[i];
      let p = d;
      if (u > 0) p = Math.max(o.min, Math.min(1, d + pos[i] * l * u * side * Math.min(1.5 - d, o.tilt)));
      if (mix < 1) p = 1 + (p - 1) * mix;
      chars[i].style.transform = `scaleY(${(p * o.stretch).toFixed(4)})`;
    }
  };

  // ---------- stan ----------
  let target = 0.5, cur = 0.5, lastMove = -1e9, inView = true, raf = 0, last = 0, manual = false;
  let scrollCur = 1, scrollTarget = 1;
  const t0 = performance.now();

  const readScroll = () => {
    if (!o.scrollIn) return;
    const h = window.innerHeight / 1.5;
    const top = el.getBoundingClientRect().top;
    const p = 1 - Math.max(0, Math.min(h, top)) / h;
    scrollTarget = o.scrollIn + (1 - o.scrollIn) * p;
  };

  const frame = (now) => {
    raf = 0;
    const dt = Math.min(64, last ? now - last : 16.67);
    last = now;
    let tgt = target;
    const swaying = o.idleSway && !manual && mix > 0.98 && now - lastMove > o.idleAfter;
    if (swaying) tgt = 0.5 + 0.45 * Math.sin(((now - t0) / o.swayPeriod) * Math.PI * 2);
    const k = 1 - Math.pow(1 - o.smoothing, dt / 16.67);
    cur += (tgt - cur) * k;
    if (Math.abs(tgt - cur) < 1e-4) cur = tgt;
    if (mixGo && mix < 1) { mix += (1 - mix) * (1 - Math.pow(1 - o.settleLerp, dt / 16.67)); if (mix > 0.9996) mix = 1; }
    apply(cur);
    let moving = cur !== tgt || swaying || (mixGo && mix < 1);
    if (o.scrollIn) {
      const ks = 1 - Math.pow(1 - o.scrollLerp, dt / 16.67);
      scrollCur += (scrollTarget - scrollCur) * ks;
      if (Math.abs(scrollTarget - scrollCur) < 1e-4) scrollCur = scrollTarget;
      sc.style.transform = `scaleY(${scrollCur.toFixed(4)})`;
      if (scrollCur !== scrollTarget) moving = true;
    }
    if (moving || o.idleSway) wake(); else last = 0;
  };
  function wake() {
    if (raf || !inView || document.hidden || reduce) return;
    raf = requestAnimationFrame(frame);
  }

  const onMove = (e) => {
    if (e.pointerType === "touch") return;
    target = Math.max(0, Math.min(1, e.clientX / (window.innerWidth || 1)));
    lastMove = performance.now();
    manual = false;
    wake();
  };
  const onScroll = () => { readScroll(); wake(); };

  // ---------- palec ----------
  const pad = o.touchDrag && !reduce ? (o.touchDrag === true ? el : typeof o.touchDrag === "string" ? document.querySelector(o.touchDrag) : o.touchDrag) : null;
  const padAction = pad ? pad.style.touchAction : "", padStyle = pad ? pad.getAttribute("style") : null;
  let finger = null;
  const onTouch = (e) => {
    if (e.pointerType !== "touch") return;
    if (e.type === "pointerdown") finger = e.pointerId;
    if (e.pointerId !== finger) return;
    target = Math.max(0, Math.min(1, e.clientX / (window.innerWidth || 1)));
    lastMove = performance.now(); manual = false;
    wake();
  };
  const onLift = (e) => {
    if (e.pointerId !== finger) return;
    finger = null; target = 0.5; lastMove = performance.now(); // palec puszczony: litery wracają do wysokości bazowych
    wake();
  };
  if (pad) {
    pad.style.touchAction = "pan-y"; // ruch w bok zostaje dla napisu, przewijanie w pionie dla strony
    pad.addEventListener("pointerdown", onTouch, { passive: true });
    window.addEventListener("pointermove", onTouch, { passive: true });
    window.addEventListener("pointerup", onLift);
    window.addEventListener("pointercancel", onLift);
  }

  // ---------- jednorazowe przejście liter do wysokości bazowych ----------
  let settleTimer = 0, seen = false;
  const settle = (delay) => { clearTimeout(settleTimer); settleTimer = setTimeout(() => { mixGo = true; last = 0; wake(); }, delay); };
  const ioFull = settling && "IntersectionObserver" in window
    ? new IntersectionObserver((en) => {
        const e = en[en.length - 1], full = e.intersectionRatio > 0.98 || (e.rootBounds && e.intersectionRect.height > e.rootBounds.height * 0.9);
        if (!full || seen) return;
        seen = true; ioFull.disconnect();
        settle(o.intro ? Math.max(16, o.introDelay) + o.introDuration * 0.8 : 0); // z wjazdem: dopiero gdy napis prawie stoi
      }, { threshold: [0, 0.25, 0.5, 0.75, 0.9, 1] })
    : null;
  if (ioFull) ioFull.observe(el); else if (settling) settle(0);
  const ro = o.byX && "ResizeObserver" in window ? new ResizeObserver(() => { place(); wake(); }) : null;
  if (ro) ro.observe(el);
  const onVis = () => { if (!document.hidden) wake(); };

  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((en) => { inView = en[0].isIntersecting; if (inView) { last = 0; wake(); } })
    : null;
  if (io) io.observe(el);

  apply(0.5);
  if (reduce) {
    // stan końcowy bez ruchu
  } else {
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    if (o.scrollIn) {
      readScroll();
      scrollCur = scrollTarget;
      sc.style.transform = `scaleY(${scrollCur})`;
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    }
    wake();
  }

  // ---------- wjazd ----------
  let introTimer = 0;
  const playIntro = (from) => {
    if (reduce) return;
    clearTimeout(introTimer);
    if (settling && seen) { mix = 0; mixGo = false; apply(cur); settle(Math.max(16, o.introDelay) + o.introDuration * 0.8); }
    inner.style.transition = "none";
    inner.style.transform = typeof from === "string" ? from : o.introFrom; // playIntro("scaleY(.4)") = jednorazowo inny początek
    void inner.offsetHeight; // wymusza zapis stanu początkowego przed przejściem
    introTimer = setTimeout(() => {
      inner.style.transition = `transform ${o.introDuration}ms ${o.introEase}`;
      inner.style.transform = "translateY(0) scaleY(1)";
    }, Math.max(16, o.introDelay));
  };
  if (o.intro) playIntro();

  return {
    playIntro,
    // ręczne ustawienie kursora 0..1 (np. z żyroskopu albo suwaka); ruch myszy znów przejmuje sterowanie
    setPointer(x) { target = Math.max(0, Math.min(1, Number(x) || 0)); lastMove = performance.now(); manual = true; wake(); },
    destroy() {
      cancelAnimationFrame(raf); raf = 0;
      clearTimeout(introTimer);
      clearTimeout(settleTimer);
      if (ioFull) ioFull.disconnect();
      if (ro) ro.disconnect();
      const uses = Number(sheet.dataset.uses) - 1;
      if (uses > 0) sheet.dataset.uses = String(uses); else sheet.remove();
      if (pad) {
        pad.removeEventListener("pointerdown", onTouch);
        window.removeEventListener("pointermove", onTouch);
        window.removeEventListener("pointerup", onLift);
        window.removeEventListener("pointercancel", onLift);
        pad.style.touchAction = padAction;
        if (pad !== el) putStyle(pad, padStyle);
      }
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("visibilitychange", onVis);
      if (io) io.disconnect();
      el.innerHTML = originalHTML;
      el.classList.remove("lsw-root");
      el.style.removeProperty("--lsw-stretch");
      el.style.removeProperty("--lsw-lh");
      el.style.removeProperty("--lsw-oy");
      el.style.removeProperty("--lsw-mb");
      if (!hadLabel) el.removeAttribute("aria-label");
      putStyle(el, hadStyle);
      if (hadClass === null && !el.getAttribute("class")) el.removeAttribute("class");
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { letterSwing };
```

---

## Animacja 03: Sekcje wjeżdżające jak przechylone karty

**Co znajduje się na animacji:** Przy przewijaniu każda kolejna sekcja wjeżdża od dołu jak kolorowa kartka obrócona o kilkanaście stopni i przesunięta w prawo. Im wyżej dojeżdża, tym bardziej się prostuje, aż przykryje poprzednią sekcję, która w tym czasie stoi w miejscu.

**Jak to jest zrobione:** Poprzednia sekcja jest przyklejona do góry okna, a następna przewija się nad nią. Skrypt liczy, jak daleko górna krawędź nowej sekcji jest od góry okna, podnosi tę wartość do kwadratu i na tej podstawie obraca i przesuwa sekcję. Całość przewijania wygładza biblioteka Lenis.

**Gdzie pasuje:** Przewijanie, Przejścia

**Parametry odczytane z oryginału:** Postęp n = położenie górnej krawędzi sekcji / wysokość okna, od 0 do 1, krzywa n². Obrót od 15° do 0°, przesunięcie w prawo od 8,61% szerokości do 0, punkt obrotu w lewym górnym rogu. Na telefonie przesunięcie w lewo do 12,82% i ruch tylko w zakresie postępu od 0,25 do 1.

**Gotowy komponent:** `sekcje-przechylone.js` (jeden plik, bez zależności).

**Użycie:**

```html
<main id="sekcje">
  <section style="background:#E8590C">Pierwsza</section>
  <section style="background:#fff">Druga</section>
  <section style="background:#141414;color:#fff">Trzecia</section>
</main>
<script src="sekcje-przechylone.js"></script>
<script>tiltedSections(document.getElementById("sekcje"), { hold: 0.5 });</script>
```

**Kod pliku `sekcje-przechylone.js`:**

```js
/**
 * Sekcje wjeżdżające jak przechylone karty
 * Przy przewijaniu każda kolejna sekcja wjeżdża od dołu obrócona i przesunięta w prawo, prostuje się po drodze
 * i przykrywa poprzednią, która w tym czasie stoi przyklejona do góry okna.
 *
 * Użycie:
 *   <main id="sekcje">
 *     <section style="background:#E8590C">Pierwsza</section>
 *     <section style="background:#fff">Druga</section>
 *     <section style="background:#141414;color:#fff">Trzecia</section>
 *   </main>
 *   <script src="sekcje-przechylone.js"></script>
 *   <script>tiltedSections(document.getElementById("sekcje"), { hold: 0.5 });</script>
 *
 * Mechanizm: każda sekcja (bezpośrednie dziecko kontenera) dostaje position: sticky; top: 0 i wysokość okna,
 * więc następna przewija się nad poprzednią. Komponent liczy, jak daleko górna krawędź wjeżdżającej sekcji
 * jest od góry okna (n od 1 na dole okna do 0 u góry), podnosi to do kwadratu (r = n²) i ustawia
 * translateX(r · 8,61%) rotate(r · 15deg) z punktem obrotu w lewym górnym rogu. Pierwsza sekcja się nie rusza.
 *
 * Wymagania i ograniczenia:
 * - Sekcje to bezpośrednie dzieci kontenera i muszą mieć własne, nieprzezroczyste tło (inaczej widać
 *   przykrytą sekcję). Każda ma wysokość okna; co się nie zmieści, zostaje przycięte, więc dłuższą treść
 *   dziel na kilka sekcji.
 * - Żaden przodek kontenera nie może mieć overflow: hidden ani auto (wyłącza sticky), chyba że to on jest
 *   przewijanym oknem: wtedy podaj go w opcji scroller. Kontener sam ma overflow-x: clip, żeby obrócone
 *   rogi nie robiły poziomego paska przewijania.
 * - Opcja hold dokłada przerwę między sekcjami: ułożona sekcja stoi tyle wysokości okna, zanim wjedzie
 *   następna (ostatnia też stoi tyle, zanim całość odjedzie: komponent dokłada na końcu kontenera
 *   pusty element .tsec-tail o tej wysokości). Przy hold: 0 następna sekcja zaczyna
 *   wjeżdżać w chwili, gdy poprzednia się ułożyła.
 * - Na wąskim ekranie (poniżej mobileBreakpoint) sekcja przesuwa się w lewo o 12,82%, a prostuje się na pierwszych
 *   trzech czwartych drogi: ostatnią ćwiartkę jedzie już prosto. Z prawej widać wtedy klin poprzedniej sekcji, tak jak
 *   w oryginale. Domyślny próg to 768 px. Oryginał przełącza się dopiero przy 567 px szerokości, więc żeby mieć to samo
 *   co tamta strona, ustaw mobileBreakpoint: 568.
 * - Bliżej końca ruchu brzeg kartki odchodzi od brzegu okna o ułamek procenta (na oknie 1440 × 900 najwyżej 5 px, tak samo
 *   jest w oryginale), a w oknie wyższym niż szerszym więcej. Gdy ta szparka przeszkadza, opcja bleed: 8 dokłada wokół
 *   kartki 8 px w jej kolorze tła (box-shadow, tylko w ruchu; na tle z samego obrazu nic nie zmienia).
 * - Przy „ogranicz ruch” w systemie sekcje dalej przykrywają się przy przewijaniu, ale bez obrotu.
 * - Komponent nie przechwytuje kółka myszy i niczego sam nie przewija.
 *
 * Zależności: brak. Jeden plik.
 */
function tiltedSections(root, options) {
  const o = Object.assign(
    {
      scroller: null, // przewijany element; null = okno przeglądarki
      angle: 15, // obrót wjeżdżającej sekcji na starcie, w stopniach
      shift: 8.611, // przesunięcie w prawo na starcie, w % szerokości sekcji
      hold: 1, // postój ułożonej sekcji przed wjazdem następnej, w wysokościach okna
      mobileBreakpoint: 768, // poniżej tej szerokości okna (px) wariant telefonu
      mobileShift: -12.82, // przesunięcie na telefonie, w % (ujemne = w lewo)
      mobileStart: 0.25, // na telefonie ruch zaczyna się od tego miejsca drogi (0..1)
      smooth: 0, // 0 = sekcja idzie równo z przewijaniem; 0,1 = lekko dociąga
      bleed: 0, // o ile px poszerzyć kolor kartki poza jej brzeg w czasie ruchu; 0 = wcale
    },
    options || {}
  );

  if (!root) { console.warn("tiltedSections: nie podano kontenera."); return null; }
  const secs = Array.from(root.children).filter((c) => c.nodeType === 1 && !/^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName));
  if (secs.length < 2) { console.warn("tiltedSections: kontener potrzebuje co najmniej 2 sekcji jako bezpośrednich dzieci, ma " + secs.length + "."); return null; }

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let sheet = document.getElementById("tsec-style");
  if (!sheet) {
    const st = sheet = document.createElement("style");
    st.id = "tsec-style";
    st.textContent = `:where(.tsec-root){position:relative;overflow-x:clip}
:where(.tsec-sec){position:sticky;top:0;box-sizing:border-box;height:var(--tsec-vh,100vh);overflow:hidden;transform-origin:0 0}
:where(.tsec-sec + .tsec-sec){margin-top:var(--tsec-hold,0px)}
:where(.tsec-tail){height:var(--tsec-hold,0px);pointer-events:none}`;
    document.head.insertBefore(st, document.head.firstChild); // na początku <head>, przed stylami strony
  }
  sheet.dataset.uses = String((Number(sheet.dataset.uses) || 0) + 1); // styl znika z ostatnim destroy()

  // zwraca atrybut style w pierwotnym zapisie, jeśli nic poza nami go nie zmieniło (przeglądarka przepisuje go po swojemu)
  const putStyle = (e, was) => {
    if (was === null) { if (!e.getAttribute("style")) e.removeAttribute("style"); return; }
    const t = document.createElement("i"); t.setAttribute("style", was);
    if (t.style.cssText === e.style.cssText) e.setAttribute("style", was);
  };
  // stan sprzed startu, żeby destroy() oddało HTML bez śladu
  const before = [root, ...secs].map((e) => [e, e.getAttribute("class"), e.getAttribute("style")]);
  root.classList.add("tsec-root");
  const glow = [], ownTransition = [];
  secs.forEach((s, i) => {
    s.classList.add("tsec-sec");
    const cs = getComputedStyle(s);
    // reguła strony *{transition:all .3s} opóźniałaby kartkę względem przewijania; inne przejścia sekcji zostają
    if (/(^|[ ,])(all|transform)(,|$)/.test(cs.transitionProperty) && /[1-9]/.test(cs.transitionDuration)) { ownTransition[i] = s.style.transition; s.style.transition = "none"; }
    glow[i] = o.bleed > 0 && !/^(transparent|rgba\(.*, 0\))$/.test(cs.backgroundColor) ? `0 0 0 ${o.bleed}px ${cs.backgroundColor}` : "";
  });
  // pusty odstęp za ostatnią sekcją: dzięki niemu ona też stoi przez czas postoju
  const tail = document.createElement("div");
  tail.className = "tsec-tail";
  tail.setAttribute("aria-hidden", "true");
  root.appendChild(tail);

  const sc = o.scroller;
  const target = sc || window;
  let vh = 0, vw = 0;
  const size = () => {
    vh = sc ? sc.clientHeight : window.innerHeight;
    vw = window.innerWidth;
    root.style.setProperty("--tsec-vh", vh + "px");
    root.style.setProperty("--tsec-hold", Math.max(0, o.hold) * vh + "px");
  };
  size();

  const cur = secs.map(() => 1); // wygładzony postęp n każdej sekcji
  let manual = null, raf = 0, inView = true;

  const nFor = (i) => {
    if (manual !== null) {
      // podgląd bez przewijania: p 0..1 przechodzi przez wszystkie wjazdy po kolei
      const seg = manual * (secs.length - 1);
      return Math.max(0, Math.min(1, i - seg));
    }
    const top0 = sc ? sc.getBoundingClientRect().top + sc.clientTop : 0;
    const top = secs[i].getBoundingClientRect().top - top0; // obrót wokół lewego górnego rogu nie zmienia tej krawędzi
    return Math.max(0, Math.min(1, top / (vh || 1)));
  };

  const paint = (i, n) => {
    const s = secs[i];
    if (reduce) { s.style.transform = ""; return; }
    const mobile = vw < o.mobileBreakpoint;
    const m = mobile ? Math.max(0, Math.min(1, (n - o.mobileStart) / (1 - o.mobileStart))) : n;
    const r = m * m;
    if (glow[i]) s.style.boxShadow = r < 1e-5 ? "" : glow[i];
    if (r < 1e-5) { s.style.transform = ""; return; }
    s.style.transform = `translateX(${(r * (mobile ? o.mobileShift : o.shift)).toFixed(3)}%) rotate(${(r * o.angle).toFixed(3)}deg)`;
  };

  const frame = () => {
    raf = 0;
    let moving = false;
    for (let i = 1; i < secs.length; i++) {
      const n = nFor(i);
      if (o.smooth > 0 && manual === null) {
        cur[i] += (n - cur[i]) * o.smooth;
        if (Math.abs(n - cur[i]) < 1e-4) cur[i] = n; else moving = true;
      } else cur[i] = n;
      paint(i, cur[i]);
    }
    if (moving) wake();
  };
  function wake() {
    if (raf || !inView || document.hidden) return;
    raf = requestAnimationFrame(frame);
  }

  const onScroll = () => wake();
  const onResize = () => { size(); wake(); };
  const onVis = () => { if (!document.hidden) wake(); };
  target.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", onVis);
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((en) => { inView = en[0].isIntersecting; if (inView) wake(); }, { root: sc || null })
    : null;
  if (io) io.observe(root);
  frame();

  return {
    // p 0..1 ustawia scenę bez przewijania (np. suwak, podgląd); null wraca do przewijania
    setProgress(p) { manual = p === null || p === undefined ? null : Math.max(0, Math.min(1, Number(p) || 0)); frame(); },
    refresh() { size(); frame(); },
    destroy() {
      cancelAnimationFrame(raf); raf = 0;
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      if (io) io.disconnect();
      root.classList.remove("tsec-root");
      root.style.removeProperty("--tsec-vh");
      root.style.removeProperty("--tsec-hold");
      secs.forEach((s, i) => { s.classList.remove("tsec-sec"); s.style.transform = ""; if (glow[i]) s.style.boxShadow = ""; if (ownTransition[i] !== undefined) s.style.transition = ownTransition[i]; });
      before.forEach(([e, cls, sty]) => {
        putStyle(e, sty);
        if (cls === null && !e.getAttribute("class")) e.removeAttribute("class");
      });
      tail.remove();
      const uses = Number(sheet.dataset.uses) - 1;
      if (uses > 0) sheet.dataset.uses = String(uses); else sheet.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { tiltedSections };
```

---

## Animacja 04: Wejście strony

**Co znajduje się na animacji:** Na pomarańczowym tle migają małe rysowane ikonki (gwiazdka, zawijas, uśmiech, kwiatek). Potem wielki napis zjeżdża z góry i rozciąga się w pionie od zera do pełnej wysokości, a karty pierścienia dołączają do niego.

**Jak to jest zrobione:** Ikonki ładowania to rysunki strony. Napis i stopka mają przejście CSS włączane klasą po załadowaniu: napis startuje przesunięty w górę i spłaszczony do zera. Pierścień kart podjeżdża od dołu sekundę później i dopiero wtedy przechyla się do właściwego położenia.

**Gdzie pasuje:** Wejście strony

**Parametry odczytane z oryginału:** Napis: od translateY(−80%) scaleY(0) do translateY(0) scaleY(1), 1,5 s, cubic-bezier(.55, 0, .1, 1). Stopka hero od translateY(120%) w tym samym czasie. Ozdobnik z opóźnieniem 1 s. Pięć ikonek (gwiazdka, wir, uśmiech, kwiatek, strzałki w pętli) w pętli 1,5 s, każda wchodzi 0,3 s po poprzedniej, pojawia się i gaśnie w ciągu 0,3 s.

**Gotowy komponent:** `wejscie-z-rysunkow.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="start" style="position:relative;overflow:hidden;height:100vh;background:#E8590C">
  <h1 data-intro="title">Twój napis</h1>
  <div data-intro="main" style="position:absolute;inset:0"><img src="produkt.png" alt=""></div>
  <p data-intro="footer">Zdanie u dołu</p>
  <div data-intro="loader" hidden><img src="rysunek1.svg" alt=""><img src="rysunek2.svg" alt=""><img src="rysunek3.svg" alt=""></div>
</section>
<script src="wejscie-z-rysunkow.js"></script>
<script>const wejscie = sketchIntro(document.getElementById("start"));</script>
```

**Kod pliku `wejscie-z-rysunkow.js`:**

```js
/**
 * Wejście strony z migającymi rysunkami
 * W czasie ładowania na środku pokazują się po jednym małe rysunki, a potem wielki napis zjeżdża z góry i rozciąga się
 * od zera, stopka wjeżdża od dołu, a sekundę później główny element podjeżdża spod ekranu i w locie się prostuje.
 *
 * Użycie:
 *   <section id="start" style="position:relative;overflow:hidden;height:100vh;background:#E8590C">
 *     <h1 data-intro="title">Twój napis</h1>
 *     <div data-intro="main" style="position:absolute;inset:0"><img src="produkt.png" alt=""></div>
 *     <p data-intro="footer">Zdanie u dołu</p>
 *     <div data-intro="loader" hidden><img src="rysunek1.svg" alt=""><img src="rysunek2.svg" alt=""><img src="rysunek3.svg" alt=""></div>
 *   </section>
 *   <script src="wejscie-z-rysunkow.js"></script>
 *   <script>const wejscie = sketchIntro(document.getElementById("start"));</script>
 *
 * Kiedy kończy się ładowanie: domyślnie po zdarzeniu load strony (obrazki, style). Inny sygnał: { until: obietnica } albo
 * { until: "manual" } i własne wejscie.done(). Rysunki migają co najmniej minTime, żeby nie błysnęły na ułamek sekundy,
 * a po maxTime strona odsłania się sama, nawet gdy sygnał nie przyszedł albo obietnica się nie udała.
 * Powtórka: wejscie.play() (cały pokaz) albo wejscie.play({ loader: false }) (samo wejście).
 *
 * Mechanizm: każdy rysunek ma krycie od 0 do 1 i z powrotem w ciągu 0,3 s, następny zaczyna, gdy poprzedni zgaśnie (pięć rysunków =
 * pętla 1,5 s). Napis startuje z translateY(-80%) scaleY(0) wokół własnego środka, stopka z translateY(120%), element główny
 * z translateY(100%) rotate(35deg) i rusza sekundę później. Wszystko 1,5 s na krzywej cubic-bezier(.55, 0, .1, 1).
 * Na wąskim ekranie element główny nadlatuje z lewej: translate(-100%, 50%) rotate(35deg).
 *
 * Wymagania i ograniczenia:
 * - Elementy zaznaczasz atrybutem data-intro: title, main, footer, loader (rysunki to jego bezpośrednie dzieci: img albo svg) i accent
 *   (drobny ozdobnik, wjeżdża z main z trzykrotnej własnej wysokości). Kilka elementów z tą samą rolą jest w porządku, żadna nie jest
 *   obowiązkowa. Zamiast atrybutów możesz podać selektory w opcjach.
 * - Atrybut hidden na ładowaniu zostaw w HTML: gdy skrypt się nie wczyta, rysunki nie zasłonią strony. Komponent sam go zdejmuje i zakłada.
 * - Skrypt wstaw zaraz za sekcją. Wczytany dopiero na końcu długiej strony pozwoli napisowi mignąć, zanim się schowa.
 * - Element główny najprościej daj jako warstwę na całą sekcję (inset:0). Mniejszy też działa: komponent liczy, ile musi zjechać,
 *   żeby cały schował się pod dolną krawędzią (na telefonie: za lewą). Własny transform elementu (np. stałe przechylenie) zostaje.
 * - Sekcja bez własnego overflow dostaje na czas wejścia overflow: clip, żeby schowane elementy nie robiły pasków przewijania. Element główny, który
 *   ma wystawać poza sekcję, zostanie przycięty tylko w trakcie ruchu.
 * - Rysunki leżą na warstwie bez tła, bo pod spodem widać samo tło sekcji. Gdy w sekcji jest coś jeszcze, co ma być zakryte, daj elementowi
 *   data-intro="loader" własne background. Opcja cover: "window" rozciąga go na całe okno (z-index 9999), także nad nagłówkiem strony.
 * - Przy „ogranicz ruch” w systemie nie ma ani rysunków, ani ruchu: strona jest od razu gotowa.
 * - Komponent nie blokuje przewijania ani klikania. Rusza elementami przez element.animate(), więc własne transition strony mu nie przeszkadzają.
 *
 * Zależności: brak. Jeden plik.
 */
function sketchIntro(root, options) {
  const o = Object.assign(
    {
      title: "[data-intro=title]", // napis (selektor wewnątrz sekcji)
      main: "[data-intro=main]", // element główny, wjeżdża od dołu z obrotem
      footer: "[data-intro=footer]", // stopka, wjeżdża od dołu
      accent: "[data-intro=accent]", // drobny ozdobnik, wjeżdża razem z main
      loader: "[data-intro=loader]", // pojemnik z rysunkami
      until: "load", // koniec ładowania: "load" (zdarzenie strony), obietnica albo "manual" (sam wołasz done())
      minTime: 1500, // najkrótszy czas migania rysunków w ms
      maxTime: 8000, // po tylu ms strona odsłania się mimo braku sygnału
      sketchTime: 300, // jak długo widać jeden rysunek w ms
      fade: 200, // gaśnięcie ekranu ładowania w ms
      duration: 1500, // czas wjazdu w ms
      ease: "cubic-bezier(.55, 0, .1, 1)", // krzywa wjazdu
      mainDelay: 1000, // o ile później rusza element główny
      titleFrom: "translateY(-80%) scaleY(0)", // początek napisu
      footerFrom: null, // początek stopki; null = translateY(120%), a gdy to za mało, tyle, żeby cała zniknęła pod sekcją
      angle: 35, // obrót elementu głównego na starcie, w stopniach
      mobileBreakpoint: 568, // poniżej tej szerokości okna (px) element główny nadlatuje z lewej
      cover: "section", // "window" = rysunki na całym oknie, nad całą stroną
      autoplay: true, // false = czeka na play()
      onFinish: null, // funkcja wywoływana, gdy wszystko stanęło na miejscu
    },
    options || {}
  );

  if (!root) { console.warn("sketchIntro: nie podano sekcji."); return null; }
  const find = (s) => (!s ? [] : typeof s === "string" ? Array.from(root.querySelectorAll(s)) : s.nodeType ? [s] : Array.from(s));
  const titles = find(o.title), mains = find(o.main), footers = find(o.footer), accents = find(o.accent), loader = find(o.loader)[0] || null;
  const sketches = loader ? Array.from(loader.children) : [];
  if (!titles.length && !mains.length && !footers.length && !accents.length) { console.warn('sketchIntro: w sekcji nie ma elementów z atrybutem data-intro="title", "main" ani "footer", nie ma czego animować.'); return null; }
  if (loader && !sketches.length) console.warn('sketchIntro: element data-intro="loader" jest pusty, wstaw do niego rysunki (img albo svg) jako bezpośrednie dzieci.');

  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  // zwraca atrybut style w pierwotnym zapisie, jeśli nic poza nami go nie zmieniło (przeglądarka przepisuje go po swojemu)
  const putStyle = (e, was) => {
    if (was === null) { if (!e.getAttribute("style")) e.removeAttribute("style"); return; }
    const t = document.createElement("i"); t.setAttribute("style", was);
    if (t.style.cssText === e.style.cssText) e.setAttribute("style", was);
  };
  const wasStyle = [root, loader].map((e) => e && e.getAttribute("style"));
  const saved = [root, loader].map((e) => e && { position: e.style.position, zIndex: e.style.zIndex, display: e.style.display });
  const loaderHidden = loader ? loader.hidden : false, loaderAria = loader ? loader.getAttribute("aria-hidden") : null, rootBusy = root.getAttribute("aria-busy");

  let st = document.getElementById("skin-style");
  if (!st) {
    st = document.createElement("style");
    st.id = "skin-style";
    st.textContent = `:where(.skin-loader){inset:0;pointer-events:none}
:where(.skin-loader)>:where(*){position:absolute;left:50%;top:50%;width:max(7vw,min(18vw,100px));height:auto;max-width:none;transform:translate(-50%,-50%)}`;
    document.head.insertBefore(st, document.head.firstChild); // na początku <head>, przed stylami strony
  }
  st.dataset.uses = String((Number(st.dataset.uses) || 0) + 1);

  if (loader) {
    loader.classList.add("skin-loader");
    loader.style.position = o.cover === "window" ? "fixed" : "absolute";
    if (o.cover === "window") loader.style.zIndex = "9999";
    else {
      if (getComputedStyle(loader).zIndex === "auto") loader.style.zIndex = "5";
      if (getComputedStyle(root).position === "static") root.style.position = "relative";
    }
    loader.setAttribute("aria-hidden", "true");
  }

  let phase = "idle"; // idle, loading, entering, ready
  let moves = [], blinks = [], timers = [], run = 0, startedAt = 0, signalled = false, clipBefore = null, dead = false;
  const later = (fn, ms) => { timers.push(setTimeout(fn, Math.max(0, ms))); };
  const stopAll = (list) => { list.forEach((a) => { a.onfinish = null; a.cancel(); }); list.length = 0; };
  const setLoader = (on) => { if (!loader) return; loader.hidden = !on; loader.style.display = on ? "" : "none"; if (on && getComputedStyle(loader).display === "none") loader.style.display = "block"; };

  // własny transform elementu zostaje na końcu listy funkcji: rusza się tylko to, co dokłada komponent
  const own = (e) => { const t = getComputedStyle(e).transform; return t && t !== "none" ? " " + t : ""; };

  // skąd nadlatuje element główny: 100% własnej wysokości (k razy), a gdy to za mało, tyle, żeby po obrocie cała jego treść zniknęła za krawędzią
  function fromEdge(e, k) {
    const small = window.innerWidth < o.mobileBreakpoint, R = root.getBoundingClientRect(), b = e.getBoundingClientRect();
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2, a = (o.angle * Math.PI) / 180, sin = Math.sin(a), cos = Math.cos(a);
    // warstwa na całą sekcję bywa w większości pusta, więc liczą się prostokąty tego, co w niej leży
    const layer = b.width >= R.width * 0.95 && b.height >= R.height * 0.95 && e.children.length;
    const boxes = (layer ? Array.from(e.querySelectorAll("*")).slice(0, 80).map((c) => c.getBoundingClientRect()) : [b]).filter((r) => r.width > 0 && r.height > 0);
    let top = Infinity, right = -Infinity;
    boxes.forEach((r) => [r.left, r.right].forEach((x) => [r.top, r.bottom].forEach((y) => {
      top = Math.min(top, cy + (x - cx) * sin + (y - cy) * cos);
      right = Math.max(right, cx + (x - cx) * cos - (y - cy) * sin);
    })));
    const bottom = Math.min(R.bottom, Math.max(R.top + 1, window.innerHeight));
    const x = small ? -Math.ceil(Math.max(b.width, right - R.left)) : 0, y = Math.ceil(small ? b.height * 0.5 * k : Math.max(b.height * k, bottom - top));
    return `translate(${x}px, ${y}px) rotate(${o.angle}deg)`;
  }

  // ustawia wszystko w pozycji startowej: animacje stoją na zerze, a po go() ruszają
  function prepare() {
    stopAll(moves); // pomiar niżej ma widzieć układ bez naszych przesunięć
    const add = (e, from, to, delay) => {
      const t = own(e);
      const a = e.animate([{ transform: from + t }, { transform: to + t }], { duration: o.duration, delay, easing: o.ease, fill: "both" });
      a.pause(); a.currentTime = 0;
      moves.push(a);
    };
    titles.forEach((e) => add(e, o.titleFrom, "translateY(0%) scaleY(1)", 0));
    footers.forEach((e) => {
      const b = e.getBoundingClientRect(), need = Math.min(root.getBoundingClientRect().bottom, Math.max(b.bottom, window.innerHeight)) - b.top; // odstęp stopki od dołu
      const from = o.footerFrom || (need > b.height * 1.2 ? `translateY(${Math.ceil(need)}px)` : "translateY(120%)");
      add(e, from, "translateY(0px)", 0);
    });
    const end = "translate(0px, 0px) rotate(0deg)";
    mains.forEach((e) => add(e, fromEdge(e, 1), end, o.mainDelay));
    accents.forEach((e) => add(e, fromEdge(e, 3), end, o.mainDelay));
  }

  function blink() {
    stopAll(blinks);
    const n = sketches.length, loop = Math.max(1, n) * o.sketchTime, on = o.sketchTime / 2 / loop;
    sketches.forEach((s, i) => {
      const k = n === 1 ? [{ opacity: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1, offset: on }, { opacity: 0, offset: on * 2 }, { opacity: 0 }];
      blinks.push(s.animate(k, { duration: n === 1 ? loop * 2 : loop, delay: i * o.sketchTime, iterations: Infinity, fill: "backwards" }));
    });
  }

  // strona gotowa: znikają animacje, przycięcie i ekran ładowania, zostają zwykłe style wdrażającego
  function release(id) {
    if (id !== run || phase === "ready") return;
    phase = "ready";
    timers.forEach(clearTimeout); timers = [];
    stopAll(moves); stopAll(blinks); setLoader(false);
    if (clipBefore !== null) { root.style.overflow = clipBefore; clipBefore = null; }
    if (rootBusy === null) root.removeAttribute("aria-busy"); else root.setAttribute("aria-busy", rootBusy);
    if (typeof o.onFinish === "function" && !dead) o.onFinish();
  }

  function enter(id) {
    if (id !== run || phase !== "loading") return;
    phase = "entering";
    timers.forEach(clearTimeout); timers = [];
    try {
      prepare(); // jeszcze raz: w czasie ładowania układ mógł się zmienić (obrazki, kroje, obrót telefonu)
      moves.forEach((a) => a.play());
      if (loader && !loader.hidden) {
        const f = loader.animate([{ opacity: 1 }, { opacity: 0 }], { duration: o.fade, fill: "forwards" });
        blinks.push(f);
        later(() => { if (id === run) { setLoader(false); stopAll(blinks); } }, o.fade + 20);
      }
      // zabezpieczenie na zegarze: koniec animacji bywa zgłaszany z opóźnieniem albo wcale (karta w tle)
      const all = o.duration + (mains.length || accents.length ? o.mainDelay : 0);
      later(() => release(id), all + 60);
    } catch (err) { console.warn("sketchIntro: wejście przerwane, pokazuję stronę bez ruchu.", err); release(id); }
  }

  // koniec ładowania; działa też wywołane przed upływem minTime
  function done() {
    signalled = true;
    if (phase !== "loading") return;
    const id = run;
    later(() => enter(id), startedAt + (loader && sketches.length ? o.minTime : 0) - performance.now());
  }

  function play(opts) {
    if (dead) return;
    const id = ++run, withLoader = !(opts && opts.loader === false);
    timers.forEach(clearTimeout); timers = [];
    if (reduce) { phase = "entering"; release(id); return; }
    phase = "loading"; startedAt = performance.now();
    root.setAttribute("aria-busy", "true");
    if (clipBefore === null && getComputedStyle(root).overflow === "visible") { clipBefore = root.style.overflow; root.style.overflow = "clip"; } // clip nie zmienia układu, hidden by zmieniło
    try {
      if (!root.animate) throw new Error("brak element.animate");
      stopAll(blinks);
      prepare();
      setLoader(withLoader && sketches.length > 0);
      if (!withLoader) { enter(id); return; }
      blink();
    } catch (err) { console.warn("sketchIntro: nie mogę uruchomić wejścia, pokazuję stronę od razu.", err); release(id); return; }
    later(() => enter(id), Math.max(o.maxTime, o.minTime));
    if (signalled) done(); // powtórka: treść jest już wczytana, więc liczy się tylko minTime
  }

  // układ zmienił się w czasie ładowania (kroje, obrazki, obrót telefonu): schowane elementy dostają nowe miejsca startu
  const ro = !reduce && "ResizeObserver" in window ? new ResizeObserver(() => { if (phase === "loading") prepare(); }) : null;
  if (ro) [root, ...titles, ...footers, ...mains, ...accents].forEach((e) => ro.observe(e));

  // sygnał końca ładowania
  const onLoad = () => done();
  if (o.until === "load") { if (document.readyState === "complete") signalled = true; else window.addEventListener("load", onLoad, { once: true }); }
  else if (o.until && typeof o.until.then === "function") o.until.then(done, done);

  if (o.autoplay) play(); else setLoader(false);

  return {
    done, // koniec ładowania: rysunki gasną, wjeżdża napis, stopka i element główny
    play, // cały pokaz od nowa; play({ loader: false }) pomija rysunki
    get state() { return phase; }, // "idle", "loading", "entering" albo "ready"
    destroy() {
      if (dead) return;
      dead = true;
      release(run); run++;
      timers.forEach(clearTimeout); timers = [];
      stopAll(moves); stopAll(blinks);
      window.removeEventListener("load", onLoad);
      if (ro) ro.disconnect();
      if (loader) { loader.hidden = loaderHidden; if (loaderAria === null) loader.removeAttribute("aria-hidden"); else loader.setAttribute("aria-hidden", loaderAria); }
      // HTML wraca bez śladu: nasze style, klasa i puste atrybuty znikają
      if (loader) loader.classList.remove("skin-loader");
      [root, loader].forEach((e, i) => {
        if (!e) return;
        Object.assign(e.style, i ? saved[i] : { position: saved[i].position });
        putStyle(e, wasStyle[i]);
        if (e.getAttribute("class") === "") e.removeAttribute("class");
      });
      const uses = Number(st.dataset.uses) - 1;
      if (uses > 0) st.dataset.uses = String(uses); else st.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { sketchIntro };
```

---

## Animacja 05: Karuzela opinii na łuku

**Co znajduje się na animacji:** Karty z opiniami ustawione w łuk: środkowa leży płasko na wprost, boczne odsuwają się w głąb i zawijają jak kartki na bębnie. Po kliknięciu Next albo przeciągnięciu karty przesuwają się po łuku, a nowa środkowa prostuje się.

**Jak to jest zrobione:** Scena three.js. Każda karta to siatka wyginana w shaderze po kuli albo walcu, z płynnym przejściem między płaską a wygiętą wersją. Pozycje i pochylenia kart są zapisane dla siedmiu miejsc na łuku, a karta między miejscami jest liczona płynnie. Karta rusza od razu szybko i zwalnia przy celu, bez odbicia, a przeciąganie ma bezwładność.

**Gdzie pasuje:** Karty i listy

**Parametry odczytane z oryginału:** Miejsca na łuku (x, y, z) od −3 do 3: (−22, −4,1, −29), (−10,6, −2,3, −23), (−3,9, 2,5, −17), (0, 0, 0), (3,9, 2,5, −17), (9,2, −1,4, −23), (22, −4,1, −29). Pochylenie X: −0,8, 0,4, −0,6, 0, −0,6, 0,4, −0,8. Promień wygięcia: środkowa 4,24, boczne 2,07. Skala karty 3,2, kamera kąt 28°, pozycja (0, 0, 4), czyli 17,19 jednostki od środkowej karty. Dojazd do celu: po 1000 ms zostaje 0,2% drogi, w każdej klatce ubywa ta sama część pozostałej odległości. Przeciągnięcie krótsze niż 10 px liczy się jako kliknięcie.

**Gotowy komponent:** `karuzela-wygietych-kart.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="opinie" style="position:relative;height:80vh"></div>
<button id="wstecz">Poprzednia</button> <button id="dalej">Następna</button>
<script src="karuzela-wygietych-kart.js"></script>
<script>
  curvedCardCarousel(document.getElementById("opinie"), {
    cards: [{ name: "Anna", handle: "@anna", text: "Treść wpisu", stats: ["12", "48", "1,2 tys."] }],
    prev: document.getElementById("wstecz"), next: document.getElementById("dalej"),
    motion: "ease", mouseMode: "slide", distance: 17.19, fov: 41, turn: 0.87, sharp: true,
  });
</script>
```

**Kod pliku `karuzela-wygietych-kart.js`:**

```js
/**
 * Karuzela wygiętych kart
 * Karty ustawione w łuk: środkowa leży płasko na wprost, boczne odchodzą w głąb i zawijają się jak kartki
 * na kuli; przyciski albo przeciągnięcie przesuwają je po łuku, a nowa środkowa się prostuje.
 *
 * Użycie:
 *   <div id="opinie" style="position:relative;height:80vh"></div>
 *   <button id="wstecz">Poprzednia</button> <button id="dalej">Następna</button>
 *   <script src="karuzela-wygietych-kart.js"></script>
 *   <script>
 *     curvedCardCarousel(document.getElementById("opinie"), {
 *       cards: [{ name: "Anna", handle: "@anna", text: "Treść wpisu", stats: ["12", "48", "1,2 tys."] }],
 *       prev: document.getElementById("wstecz"), next: document.getElementById("dalej"),
 *       motion: "ease", mouseMode: "slide", distance: 17.19, fov: 41, turn: 0.87, sharp: true,
 *     });
 *   </script>
 *
 * Mechanizm: każda karta to siatka, którą shader kładzie na wycinku kuli. Opcja „effect” miesza płaską kartę
 * (0, środek) z wygiętą (1, boki), a promień kuli przechodzi z 4,24 na 2,07, więc boczne karty zawijają się
 * mocniej. Miejsca na łuku (7 pozycji z pochyleniem w osi X) są zapisane w tabeli, karta między miejscami
 * jest liczona płynnie krzywą sin(t·π/2). Numer bieżącej karty dochodzi do celu w ok. 1 s,
 * przeciąganie ma bezwładność, a ruch myszy w poziomie lekko przesuwa boczne karty.
 *
 * Zgodność z oryginałem: strona, z której pochodzi mechanizm, używa ustawień z bloku „Użycie”. `motion: "ease"`
 * rusza od razu pełnym tempem i wyhamowuje przy celu (po `settle` ms zostaje 0,2% drogi), `mouseMode: "slide"` przesuwa
 * boczne karty po łuku za myszą, a kamera stoi 17,19 jednostki od środkowej karty, więc boczne maleją mocniej.
 * Wartości domyślne ("spring", "turn", 28, 28°, 0,9) zostały takie jak w pierwszej wersji komponentu: sprężyna rusza
 * łagodnie, boczne karty są większe. Wielkość karty względem elementu ustawiasz przez `fov` (mniejszy kąt, większa karta).
 *
 * Wymagania i ograniczenia:
 * - Element musi mieć wysokość (np. 80vh). Komponent kładzie w nim płótno na całą powierzchnię (inset 0)
 *   i dostaje tabindex="0": strzałki w lewo i w prawo przewijają karty, gdy element ma fokus.
 * - `cards`: tablica obiektów { name, handle, text, stats: [3 liczby jako tekst] } (komponent sam rysuje kartę
 *   wpisu; nieobowiązkowe `image` zastępuje kółko z inicjałami małym obrazkiem) albo gotowych obrazów kwadratowych: <img>, <canvas>, ImageBitmap lub data URI. Obraz z innej domeny
 *   bez CORS albo z dysku przy file:// zablokuje WebGL. Lista ma koniec z obu stron (bez zapętlenia),
 *   widać naraz najwyżej 7 kart.
 * - Treść kart trafia też do ukrytego regionu aria-live, więc czytnik ekranu ogłasza bieżącą kartę.
 * - Białe karty potrzebują tła, od którego się odcinają: ustaw kolor na elemencie albo wyżej (płótno jest przezroczyste).
 *   Wielkie słowo za kartami połóż w HTML przed elementem karuzeli.
 * - `sharp: true` daje ostry tekst na gęstych ekranach (większe tekstury, mipmapy).
 * - Na wąskim ekranie kamera poszerza kąt widzenia, karty są mniejsze (inne ustawienia dla układu węższego niż wysoki
 *   podasz w `narrow`, np. { fov: 30 }), a przeciąganie palcem działa w poziomie
 *   (touch-action: pan-y, przewijanie strony w pionie zostaje). Kółka myszy komponent nie przechwytuje.
 * - Przy „ogranicz ruch” karty przeskakują bez animacji. Bez WebGL (i na czas utraty kontekstu) zostaje jedna płaska karta i przyciski.
 * - Jeden kontekst WebGL na karuzelę. Pętla stoi, gdy karty stoją, element jest poza ekranem albo karta
 *   przeglądarki jest w tle.
 *
 * Zależności: brak. Jeden plik.
 */
function curvedCardCarousel(el, options) {
  const o = Object.assign(
    {
      cards: null, // tablica obiektów wpisów albo obrazów (patrz komentarz wyżej)
      start: 0, // numer karty na środku na starcie
      prev: null, // element przycisku „poprzednia”
      next: null, // element przycisku „następna”
      onChange: null, // funkcja(i) po zmianie bieżącej karty
      slots: [[-22, -4.1, -29], [-10.6, -2.3, -23], [-3.9, 2.5, -17], [0, 0, 0], [3.9, 2.5, -17], [9.2, -1.4, -23], [22, -4.1, -29]], // miejsca na łuku od −3 do 3
      tilts: [-0.8, 0.4, -0.6, 0, -0.6, 0.4, -0.8], // pochylenie kart w osi X na tych miejscach (radiany)
      radiusCenter: 4.24, // promień kuli dla środkowej karty
      radiusSide: 2.07, // promień kuli dla bocznych kart (mniejszy = mocniej zawinięte)
      turn: 0.9, // jak mocno boczna karta obraca się po kuli na każde miejsce od środka
      scale: 3.2, // skala karty
      fov: 28, // pionowy kąt widzenia w stopniach
      distance: 28, // odległość kamery od środkowej karty
      motion: "spring", // "spring": łagodny start na sprężynie; "ease": rusza od razu i wyhamowuje (jak w oryginale)
      stiffness: 8.5, // sprężyna: większa = szybciej; 8,5 daje dojście w ok. 1 s
      settle: 1000, // przy motion "ease": po tylu ms zostaje 0,2% drogi
      dragDistance: 460, // ile px przeciągnięcia (przy oknie 1460 px) przesuwa o pół karty
      mouseShift: 0.2, // przesunięcie bocznych kart za myszą
      mouseMode: "turn", // "turn": mysz dokłada obrót bocznych kart; "slide": przesuwa je po łuku (jak w oryginale)
      cardBg: "#ffffff", // tło rysowanej karty
      cardInk: "#141414", // tekst karty
      cardMuted: "#6E6A61", // tekst drugorzędny
      cardLine: "#E5E1D8", // linia oddzielająca
      cardAccent: "#E8590C", // awatar
      backColor: "#E5E1D8", // odwrotna strona karty
      font: null, // krój na kartach; domyślnie krój elementu
      sharp: false, // true: ostry tekst na gęstych ekranach (zalecane w nowych wdrożeniach)
      fallbackWidth: "min(46%, 60vh)", // szerokość płaskiej karty w układzie zapasowym bez WebGL
      narrow: null, // nadpisane opcje sceny, gdy element jest węższy niż wysoki, np. { fov: 30 }
    },
    options || {}
  );

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const had = { style: el.getAttribute("style"), css: el.style.cssText, tab: el.hasAttribute("tabindex"), role: el.getAttribute("aria-roledescription"), position: el.style.position, touch: el.style.touchAction };
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  if (!had.tab) el.tabIndex = 0;
  el.setAttribute("aria-roledescription", "karuzela");
  el.style.touchAction = "pan-y";
  const restoreEl = () => {
    el.style.position = had.position; el.style.touchAction = had.touch;
    if (el.style.cssText === had.css) { if (had.style === null) el.removeAttribute("style"); else el.setAttribute("style", had.style); } // oddaj atrybut znak w znak, bez pustego style=""
    if (!had.tab) el.removeAttribute("tabindex");
    if (had.role === null) el.removeAttribute("aria-roledescription"); else el.setAttribute("aria-roledescription", had.role);
  };

  let items = Array.isArray(o.cards) && o.cards.length ? o.cards : null;
  if (!items) { console.warn("curvedCardCarousel: brak kart w opcji cards; pokazuję 5 pustych"); items = [0, 0, 0, 0, 0].map(() => null); }
  const N = () => items.length;

  const live = document.createElement("div");
  live.setAttribute("aria-live", "polite");
  Object.assign(live.style, { position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" });
  el.appendChild(live);

  // ---------- rysowanie karty ----------
  const TS = 560;
  const font = () => o.font || getComputedStyle(el).fontFamily || "sans-serif";
  const loaded = new Map();
  function wrap(c, text, maxW, maxLines) {
    const words = String(text || "").split(/\s+/), lines = [];
    let line = "";
    for (const w of words) { const t = line ? line + " " + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…"; }
    return lines;
  }
  const isImage = (it) => typeof it === "string" || it instanceof HTMLImageElement || it instanceof HTMLCanvasElement || (typeof ImageBitmap !== "undefined" && it instanceof ImageBitmap);
  const ready = (it) => { const im = typeof it === "string" ? loaded.get(it) : isImage(it) ? it : null; return im && (im.naturalWidth || im.width) ? im : null; };
  function cover(c, img, x, y, w, h) { // obraz wypełnia prostokąt, nadmiar jest obcięty
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.max(w / iw, h / ih);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(img, x + (w - iw * s) / 2, y + (h - ih * s) / 2, iw * s, ih * s); c.restore();
  }
  function paintCard(it) {
    const cv = document.createElement("canvas"); cv.width = cv.height = o.sharp ? 1024 : TS; // potęga dwójki, bo mipmapy w WebGL 1 jej wymagają
    const c = cv.getContext("2d");
    c.scale(cv.width / TS, cv.height / TS);
    const isImg = isImage(it), img = ready(it);
    if (img) { cover(c, img, 0, 0, TS, TS); return cv; }
    c.fillStyle = o.cardBg; c.fillRect(0, 0, TS, TS);
    const f = font(), P = 40;
    if (!it || typeof it !== "object" || isImg) {
      c.fillStyle = o.cardLine;
      for (let k = 0; k < 5; k++) c.fillRect(P, P + k * 44, k === 4 ? 220 : TS - P * 2, 18);
      c.beginPath(); c.arc(P + 28, TS - P - 28, 28, 0, 7); c.fill();
      return cv;
    }
    c.fillStyle = o.cardInk; c.font = `500 31px ${f}`; c.textBaseline = "alphabetic";
    wrap(c, it.text, TS - P * 2, 8).forEach((l, k) => c.fillText(l, P, P + 32 + k * 40));
    c.fillStyle = o.cardLine; c.fillRect(P, TS - 150, TS - P * 2, 2);
    const name = String(it.name || "");
    const pic = ready(it.image), tx = pic ? P + 106 : P + 82; // początek podpisu obok obrazka albo kółka
    if (pic) cover(c, pic, P, TS - 126, 86, 86);
    else {
      c.fillStyle = o.cardAccent; c.beginPath(); c.arc(P + 32, TS - 86, 32, 0, 7); c.fill();
      c.fillStyle = "#fff"; c.font = `700 25px ${f}`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(name.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase(), P + 32, TS - 85);
      c.textAlign = "left"; c.textBaseline = "alphabetic";
    }
    c.fillStyle = o.cardInk; c.font = `700 25px ${f}`; c.fillText(name, tx, TS - 92);
    c.fillStyle = o.cardMuted; c.font = `500 21px ${f}`; c.fillText(String(it.handle || ""), tx, TS - 62);
    const st = (it.stats || []).filter((x) => x != null && x !== "");
    if (st.length) { c.textAlign = "right"; c.fillStyle = o.cardMuted; c.font = `600 21px ${f}`; c.fillText(st.join("  ·  "), TS - P, TS - 76); c.textAlign = "left"; }
    return cv;
  }

  function announce() {
    const it = items[Math.round(target)];
    live.textContent = it && typeof it === "object" && !(it instanceof HTMLElement) ? [it.name, it.text].filter(Boolean).join(": ") : "Karta " + (Math.round(target) + 1) + " z " + N();
  }

  // ---------- stan ----------
  let target = Math.max(0, Math.min(N() - 1, o.start | 0)), pos = target, vel = 0;
  let mx = 0.5, mxs = 0.5;

  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", maxWidth: "none", display: "block", transition: "none" });
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });

  // ---------- bez WebGL: jedna płaska karta ----------
  let fallback = null;
  function showFallback() {
    if (!fallback) { fallback = document.createElement("div"); Object.assign(fallback.style, { position: "absolute", inset: "0", display: "grid", placeItems: "center" }); el.appendChild(fallback); }
    fallback.textContent = "";
    const cv = paintCard(items[Math.round(target)]); cv.style.width = o.fallbackWidth; cv.style.height = "auto"; cv.style.borderRadius = "6px"; cv.style.boxShadow = "0 10px 30px rgba(0,0,0,.12)";
    fallback.appendChild(cv);
  }

  // ---------- sterowanie ----------
  function goTo(i) {
    target = Math.max(0, Math.min(N() - 1, Math.round(i)));
    if (reduce) { pos = target; vel = 0; }
    announce(); if (o.onChange) o.onChange(target);
    if (fallback) showFallback();
    if (gl) wake();
  }
  const onPrev = () => goTo(target - 1), onNext = () => goTo(target + 1);
  if (o.prev) o.prev.addEventListener("click", onPrev);
  if (o.next) o.next.addEventListener("click", onNext);
  const onKey = (e) => { if (e.key === "ArrowLeft") { e.preventDefault(); onPrev(); } else if (e.key === "ArrowRight") { e.preventDefault(); onNext(); } };
  el.addEventListener("keydown", onKey);

  let dead = false, repaint = null;
  function loadImages() { // data URI i niewczytane jeszcze <img> dochodzą w tle
    items.forEach((it) => [it, it && typeof it === "object" ? it.image : null].forEach((src) => {
      if (typeof src === "string" && !loaded.has(src)) { const im = new Image(); im.onload = () => { loaded.set(src, im); if (repaint) repaint(); }; im.src = src; }
      else if (src instanceof HTMLImageElement && !src.complete) src.addEventListener("load", () => { if (repaint) repaint(); }, { once: true });
    }));
  }
  if (!gl) {
    console.warn("curvedCardCarousel: brak WebGL, pokazuję płaską kartę");
    repaint = showFallback; loadImages(); showFallback(); announce();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) showFallback(); });
    return {
      next: onNext, prev: onPrev, goTo, getIndex: () => target, redraw: showFallback, set(next) { Object.assign(o, next); },
      setCards(next) { items = Array.isArray(next) && next.length ? next : items; target = Math.min(target, N() - 1); loadImages(); showFallback(); announce(); },
      destroy() { dead = true; repaint = null; el.removeEventListener("keydown", onKey); if (o.prev) o.prev.removeEventListener("click", onPrev); if (o.next) o.next.removeEventListener("click", onNext); fallback && fallback.remove(); live.remove(); restoreEl(); },
    };
  }
  el.appendChild(canvas);

  // przeciąganie z bezwładnością
  let drag = null;
  const perIndex = () => (window.innerWidth / 1460) * o.dragDistance * 2; // px na jedną kartę
  const onDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    drag = { x: e.clientX, start: pos, moved: false, lastX: e.clientX, lastT: performance.now(), v: 0, id: e.pointerId };
  };
  const onDragMove = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 10) return; // krótszy ruch to kliknięcie
    if (!drag.moved) { drag.moved = true; try { el.setPointerCapture(e.pointerId); } catch (_) {} }
    const now = performance.now(), dt = Math.max(1, now - drag.lastT);
    drag.v = 0.8 * drag.v + 0.2 * ((e.clientX - drag.lastX) / dt); drag.lastX = e.clientX; drag.lastT = now;
    let p = drag.start - dx / perIndex();
    if (p < 0) p /= 5; else if (p > N() - 1) p = N() - 1 + (p - (N() - 1)) / 5; // opór za końcem listy
    pos = p; target = p; vel = 0; wake();
  };
  const onUp = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.moved) return;
    // szybkie puszczenie: następna karta w stronę ruchu, wolne: najbliższa
    const fling = Math.abs(d.v) > 0.3 ? (d.v < 0 ? Math.floor(pos) + 1 : Math.ceil(pos) - 1) : Math.round(pos);
    goTo(fling);
  };
  el.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onDragMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  const onMouse = (e) => { mx = e.clientX / Math.max(1, window.innerWidth); wake(); };
  window.addEventListener("pointermove", onMouse, { passive: true });

  // ---------- shader: karta na wycinku kuli ----------
  const VERT = `
  attribute vec2 aUv;
  uniform float uR, uEffect, uAngle;
  uniform mat4 uModel, uView, uProj;
  varying vec2 vUv;
  vec3 onSphere(float r, float ax, float ay){ return vec3(cos(ax) * r, sin(ay) * r, cos(ay) * sin(ax) * r); }
  vec3 rotY(vec3 p, float a){ return vec3(cos(a) * p.x - sin(a) * p.z, p.y, sin(a) * p.x + cos(a) * p.z); }
  void main(){
    vUv = aUv;
    float ax = (1. / uR) * (aUv.x - .5) * 2. + uAngle;
    float ay = (1. / uR) * (aUv.y - .5) * 2.;
    vec3 bent = onSphere(uR, ax, ay);
    // płaska karta tej samej wielkości i w tym samym miejscu co wygięta
    vec3 base = rotY(vec3(aUv - .5, 0.) * uR * sin(1. / uR) * 2., 1.5707963);
    base = rotY(base + vec3(uR * cos(1. / uR), 0., 0.), uAngle);
    gl_Position = uProj * uView * uModel * vec4(mix(base, bent, uEffect), 1.);
  }`;
  const FRAG = `
  precision mediump float;
  uniform sampler2D uTex; uniform vec3 uBackCol; uniform float uFade;
  varying vec2 vUv;
  void main(){
    vec4 t = gl_FrontFacing ? texture2D(uTex, vec2(vUv.x, 1. - vUv.y)) : vec4(uBackCol, 1.);
    gl_FragColor = vec4(t.rgb * uFade, uFade);
  }`;
  let pr, U, buf, nVerts, aniso, textures = [];
  function build() {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(pr, 0, "aUv"); gl.linkProgram(pr); gl.useProgram(pr);
    aniso = o.sharp && gl.getExtension("EXT_texture_filter_anisotropic");
    U = {}; ["uR", "uEffect", "uAngle", "uModel", "uView", "uProj", "uTex", "uBackCol", "uFade"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
  
    const G = 20, verts = [];
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const a = x / G, b = (x + 1) / G, c = y / G, d = (y + 1) / G;
      verts.push(a, c, b, c, a, d, a, d, b, c, b, d);
    }
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    nVerts = verts.length / 2;
    textures = [];
  }
  build();

  function upload() {
    if (gl.isContextLost()) return;
    textures.forEach((t) => gl.deleteTexture(t));
    textures = items.map((it) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintCard(it));
      if (o.sharp) gl.generateMipmap(gl.TEXTURE_2D);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.sharp ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    });
    wake();
  }
  repaint = upload; loadImages();

  // ---------- macierze ----------
  const persp = (fovy, asp, n, f) => { const t = 1 / Math.tan(fovy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
  const model = (p, tilt, s) => { const c = Math.cos(tilt), si = Math.sin(tilt); return new Float32Array([s, 0, 0, 0, 0, c * s, si * s, 0, 0, -si * s, c * s, 0, p[0], p[1], p[2], 1]); };
  const hex = (h) => { const n = parseInt(String(h).replace("#", ""), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const lerp = (a, b, t) => a + (b - a) * t;

  // miejsce i pochylenie dla ułamkowej pozycji k od środka (−3..3)
  let q = o; // opcje sceny na tę klatkę (z nadpisaniami `narrow` w układzie węższym niż wysoki)
  function slot(k) {
    const kk = Math.max(-3, Math.min(3, k)), lo = Math.min(5, Math.floor(kk + 3)), t = Math.sin((kk + 3 - lo) * Math.PI / 2);
    const a = q.slots[lo], b = q.slots[lo + 1];
    return { p: [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], tilt: lerp(q.tilts[lo], q.tilts[lo + 1], t) };
  }

  let W = 1, H = 1;
  function layout() {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wake();
  }

  function render() {
    if (gl.isContextLost() || !textures.length) return;
    const asp = W / H;
    q = o.narrow && W < H ? Object.assign({}, o, o.narrow) : o;
    const fovy = 2 * Math.atan(Math.tan((q.fov * Math.PI) / 360) * Math.max(1, 0.95 / asp));
    const camZ = q.distance - q.scale * q.radiusCenter * Math.cos(1 / q.radiusCenter);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(pr);
    gl.uniformMatrix4fv(U.uProj, false, persp(fovy, asp, 0.5, 200));
    gl.uniformMatrix4fv(U.uView, false, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -camZ, 1]));
    gl.uniform3fv(U.uBackCol, hex(o.backColor)); gl.uniform1i(U.uTex, 0); gl.activeTexture(gl.TEXTURE0);
    const order = items.map((_, i) => i).filter((i) => Math.abs(i - pos) < 3.2).sort((a, b) => Math.abs(b - pos) - Math.abs(a - pos));
    for (const i of order) {
      // "slide": mysz przesuwa miejsce karty na łuku (0 przy lewym brzegu okna, 0,2 miejsca w lewo przy prawym)
      const k = i - pos, e = Math.min(1, Math.abs(k)), slide = q.mouseMode === "slide", s = slot(slide ? k - mxs * q.mouseShift * e : k);
      gl.uniform1f(U.uR, lerp(q.radiusCenter, q.radiusSide, e));
      gl.uniform1f(U.uEffect, e);
      gl.uniform1f(U.uAngle, -Math.PI / 2 + k * q.turn + (slide ? 0 : (mxs - 0.5) * q.mouseShift * e));
      gl.uniform1f(U.uFade, Math.max(0, Math.min(1, (3.2 - Math.abs(k)) / 0.5)));
      gl.uniformMatrix4fv(U.uModel, false, model(s.p, s.tilt, q.scale));
      gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      gl.drawArrays(gl.TRIANGLES, 0, nVerts);
    }
  }

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    if (!drag && o.motion === "ease") {
      // wyhamowanie: w każdej chwili ubywa ta sama część pozostałej drogi, więc karta rusza od razu najszybciej
      pos += (target - pos) * (1 - Math.pow(0.002, dt / (o.settle / 1000))); vel = 0;
      if (Math.abs(pos - target) < 1 / 2500) pos = target;
    } else if (!drag) {
      // sprężyna krytycznie tłumiona
      const w = o.stiffness, acc = -w * w * (pos - target) - 2 * w * vel;
      vel += acc * dt; pos += vel * dt;
      if (Math.abs(pos - target) < 0.002 && Math.abs(vel) < 0.002) { pos = target; vel = 0; }
    }
    const before = mxs;
    mxs += (mx - mxs) * (1 - Math.pow(0.95, dt * 60));
    if (reduce) mxs = 0.5;
    render();
    const busy = drag || pos !== target || Math.abs(mxs - before) > 1e-4;
    if (busy && visible && !document.hidden && !gl.isContextLost()) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
  const onVis = () => { if (!document.hidden) wake(); };
  document.addEventListener("visibilitychange", onVis);
  // przeglądarka bywa, że odbiera kontekst: na ten czas pokaż płaską kartę, potem zbuduj scenę od nowa
  const onLost = (e) => { e.preventDefault(); textures = []; canvas.style.visibility = "hidden"; showFallback(); };
  const onRestored = () => { if (fallback) { fallback.remove(); fallback = null; } canvas.style.visibility = ""; build(); upload(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
  const ro = new ResizeObserver(layout); ro.observe(el);
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) wake(); }); io.observe(el);
  layout(); upload(); announce();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead) upload(); });

  return {
    next: onNext, prev: onPrev, goTo, getIndex: () => target,
    setCards(next) { items = Array.isArray(next) && next.length ? next : items; target = Math.min(target, N() - 1); pos = Math.min(pos, N() - 1); loadImages(); upload(); announce(); }, // podmienia treść kart
    redraw: () => upload(), // przerysuj karty, np. po zmianie kolorów przez set()
    set(next) { Object.assign(o, next); wake(); },
    destroy() {
      if (dead) return; dead = true; repaint = null; visible = false;
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      el.removeEventListener("keydown", onKey); el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onDragMove); window.removeEventListener("pointerup", onUp); window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("pointermove", onMouse); document.removeEventListener("visibilitychange", onVis);
      if (o.prev) o.prev.removeEventListener("click", onPrev); if (o.next) o.next.removeEventListener("click", onNext);
      textures.forEach((t) => gl.deleteTexture(t)); gl.deleteBuffer(buf); gl.deleteProgram(pr);
      const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext();
      if (fallback) fallback.remove();
      canvas.remove(); live.remove(); restoreEl();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { curvedCardCarousel };
```

---

## Animacja 06: Karta zwijana przy przewijaniu

**Co znajduje się na animacji:** Dwie karty w kształcie ekranu telefonu wjeżdżają od dołu przed napis THE CARD. Są wygięte jak kartki oparte o niewidoczny wałek i przy przewijaniu ślizgają się po nim, więc zagięcie wędruje wzdłuż karty. Potem odjeżdżają w górę razem z napisem, a ruch myszy lekko zmienia kąt, pod którym je widać.

**Jak to jest zrobione:** Scena three.js. Karta to siatka nawijana w shaderze na walec, a postęp przewijania przesuwa miejsce nawinięcia. Kamera porusza się po kuli wokół kart zależnie od położenia myszy.

**Gdzie pasuje:** Karty i listy, Przewijanie

**Parametry odczytane z oryginału:** Na nagraniu karta ani razu nie zwija się w rulon: widać tylko wędrujące zagięcie. Karta 1: promień walca 1,96, przesunięcie −0,48, skala 1,3. Karta 2: promień 0,87, przesunięcie −1,04, skala 1,8. Postęp z krzywą easeInOutSine przeskalowany na −0,25 do 1. Na ostatnich 20% obie karty jadą w górę o 1,1 jednostki. Proporcje karty 1 : 2. Kamera: kąt 30,65°, orbita o promieniu 8, wychylenie do ±0,2 rad za myszą.

**Gotowy komponent:** `karta-rolowana.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="raport" style="height:280vh">
  <div id="scena" style="position:sticky;top:0;height:100vh;overflow:hidden;display:grid;place-items:center">
    <h2 style="font-size:20vw;margin:0">RAPORT</h2>
  </div>
</section>
<script src="karta-rolowana.js"></script>
<script>
  rolledCards(document.getElementById("scena"), { track: document.getElementById("raport"), cards: ["data:image/png;base64,…", document.querySelector("#ekran2")] });
</script>
```

**Kod pliku `karta-rolowana.js`:**

```js
/**
 * Karta rolowana
 * Karty nawinięte na niewidoczne walce wiszą przed wielkim słowem: przewijanie przesuwa je po walcu, więc zwijają się
 * i odwijają jak kartka na wałku, na końcu odjeżdżają w górę, a kamera lekko krąży wokół nich za myszą albo palcem.
 *
 * Użycie:
 *   <section id="raport" style="height:280vh">
 *     <div id="scena" style="position:sticky;top:0;height:100vh;overflow:hidden;display:grid;place-items:center">
 *       <h2 style="font-size:20vw;margin:0">RAPORT</h2>
 *     </div>
 *   </section>
 *   <script src="karta-rolowana.js"></script>
 *   <script>
 *     rolledCards(document.getElementById("scena"), { track: document.getElementById("raport"), cards: ["data:image/png;base64,…", document.querySelector("#ekran2")] });
 *   </script>
 *
 * Mechanizm: karta to siatka o szerokości 1, której wiersze leżą na walcu o promieniu `radius`:
 * kąt = (v − 0,5) · długość / promień + offset + postęp, y = sin(kąt) · promień, z = cos(kąt) · promień.
 * Postęp przewijania (0 do 1) przechodzi przez easeInOutSine i jest przeskalowany na −0,25 do 1 radiana, więc karta
 * ślizga się po walcu i zmienia widoczne zagięcie. Na ostatnich 20% drogi wszystkie karty jadą w górę o `lift` jednostki.
 * Kamera stoi na kuli o promieniu 8 i patrzy w jej środek, mysz wychyla ją o ±0,2 radiana w obu osiach.
 *
 * Wymagania i ograniczenia:
 * - Pierwszy argument to scena: element z wielkim słowem, najlepiej przypięty (`position: sticky`) i wysoki na okno.
 *   Dostaje `position: relative`, gdy był static, oraz `isolation: isolate`. Płótno leży na całej scenie (inset 0)
 *   nad jej treścią i nie łapie kliknięć. Tekst, który ma zostać nad kartami, dostaje `position: relative; z-index: 2`.
 * - `track`: wysoka sekcja, której przewinięcie daje postęp (domyślnie sama scena). Wjazd sekcji od dołu okna do góry to
 *   postęp od 0 do `rest`, potem karty stoją przez `hold` wysokości okna, a reszta wysokości sekcji prowadzi do 1.
 *   Sekcja 280vh: wjazd 100vh, postój 100vh, wyjście 80vh. Sekcja wysoka na jedno okno nie ma postoju, a wyjście idzie
 *   razem z jej odjazdem. Gdy przewija się element, a nie okno, podaj go w `scroller`.
 * - `cards`: od 1 do kilku kart. Każda to obraz (<img>, <canvas>, ImageBitmap, data URI) albo obiekt { image, back, … }.
 *   Karta bierze proporcje z obrazu (w oryginale 1 : 2, pionowy ekran telefonu). Czytelna jest wewnętrzna strona zwoju,
 *   zewnętrzna pokazuje ten sam obraz w odbiciu; własny tył podasz w `back` (obraz albo kolor "#RRGGBB").
 *   Obraz z innej domeny bez CORS (albo plik z dysku przy file://) zablokuje WebGL: daj data URI albo tę samą domenę.
 * - Gotowe położenia są dla jednej, dwóch i trzech kart. Własne wpisujesz w obiekcie karty: { image, radius, offset,
 *   position: [x, y, z], rotation: [x, y, z], scale }. Mniejszy promień to mocniej zawinięta karta.
 * - Karta w kolorze liter zlewa się z nimi: czarna karta na czarnym słowie potrzebuje jasnego brzegu albo innego koloru.
 * - Na wąskim ekranie karty dopasowują się do szerokości sceny; inne ustawienia dla układu węższego niż wysoki podasz
 *   w `narrow`, np. { zoom: 1.2, offsetY: 0.05 }.
 * - Palec przesuwany w poziomie wychyla kamerę i po puszczeniu ona wraca (scena dostaje `touch-action: pan-y`,
 *   przewijanie w pionie działa). `touch: false` to wyłącza. Kółka myszy komponent nie przechwytuje.
 * - Przy „ogranicz ruch” karty stoją w pozycji `rest`. Bez WebGL (i na czas utraty kontekstu) te same obrazy leżą płasko,
 *   lekko obrócone, na środku sceny.
 * - Jeden kontekst WebGL na scenę. Rysuje tylko, gdy coś się zmienia, a poza ekranem stoi.
 *
 * Zależności: brak. Jeden plik.
 */
function rolledCards(el, options) {
  const o = Object.assign(
    {
      cards: null, // tablica kart (patrz komentarz wyżej)
      track: null, // element, którego przewinięcie daje postęp; domyślnie scena
      scroller: null, // przewijany element; domyślnie okno
      hold: 1, // ile wysokości okna karty stoją w pozycji spoczynku
      rest: 0.58, // postęp w chwili, gdy sekcja stoi na górze okna
      smooth: 0, // wygładzanie postępu na klatkę 16 ms (0 = wprost z przewijania, 0.1 = miękko)
      rollFrom: -0.25, // przesunięcie po walcu na początku (radiany)
      rollTo: 1, // przesunięcie po walcu na końcu (radiany)
      lift: 1.1, // o ile jednostek karty jadą w górę na końcu
      liftFrom: 0.8, // od którego postępu zaczynają jechać w górę
      orbit: 8, // promień kuli, po której krąży kamera
      center: [0, 0, -4], // punkt, na który patrzy kamera
      mouseOrbit: 0.4, // pełny zakres wychylenia kamery w radianach (±połowa)
      mouseEase: 0.05, // wygładzanie myszy na klatkę 16 ms
      touch: true, // palec w poziomie wychyla kamerę
      fov: 41.7, // pionowy kąt widzenia w stopniach przy scenie co najmniej tak szerokiej jak 0,81 wysokości
      zoom: 1, // powiększenie całej sceny
      offsetX: 0, // przesunięcie kart w poziomie, ułamek szerokości sceny
      offsetY: 0, // przesunięcie w pionie, ułamek wysokości (dodatnie w dół)
      corner: 0.05, // zaokrąglenie rogów karty, ułamek jej szerokości
      narrow: null, // nadpisane opcje, gdy scena jest węższa niż wysoka
      segments: 48, // na ile pasków dzielić kartę (gładkość zwoju)
      zIndex: 1, // warstwa płótna w scenie
    },
    options || {}
  );
  // położenia zmierzone na oryginale (dwie karty) i dwa własne układy: jedna karta, trzy karty
  const A = { radius: 1.96, offset: -0.48, position: [-0.59, 0.4, 0.5], rotation: [0, 2.6, 0.4], scale: 1.3 };
  const B = { radius: 0.87, offset: -1.04, position: [-0.3, 1.2, -3.5], rotation: [0, -2.4, -0.41], scale: 1.8 };
  const PLACES = {
    1: [{ radius: 1.5, offset: -0.6, position: [-0.55, 0.5, 0.2], rotation: [0, 2.75, 0.22], scale: 1.45 }],
    2: [A, B],
    3: [A, B, { radius: 1.3, offset: -0.7, position: [2.1, 1.1, -3.2], rotation: [0, 2.3, 0.16], scale: 1.35 }],
  };

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const track = o.track || el, scroller = o.scroller || null;
  const isImage = (it) => typeof it === "string" || it instanceof HTMLImageElement || it instanceof HTMLCanvasElement || (typeof ImageBitmap !== "undefined" && it instanceof ImageBitmap);
  const isColor = (it) => typeof it === "string" && /^#[0-9a-f]{3,8}$/i.test(it);

  // ---------- karty ----------
  let cards = [], dead = false, repaint = null;
  const loaded = new Map(); // data URI -> Image
  const ready = (it) => { const im = typeof it === "string" ? loaded.get(it) : it; return im && (im.naturalWidth || im.width) ? im : null; };
  function readCards(list) {
    if (!Array.isArray(list) || !list.length) { console.warn("rolledCards: opcja cards ma być tablicą z co najmniej jednym obrazem"); list = []; }
    const places = PLACES[Math.min(3, Math.max(1, list.length))];
    if (list.length > 3 && list.slice(3).some((it) => isImage(it) || !it.position)) console.warn("rolledCards: gotowe położenia są dla trzech kart, następnym podaj position, rotation, radius i offset");
    cards = list.map((it, i) => Object.assign({}, places[i % places.length], isImage(it) ? { image: it } : it)).filter((c) => {
      if (isImage(c.image)) return true;
      console.warn("rolledCards: karta bez obrazu (potrzebny <img>, <canvas>, ImageBitmap albo data URI), pomijam ją"); return false;
    });
    cards.forEach((c) => [c.image, c.back].forEach((src) => { // data URI i niewczytane jeszcze <img> dochodzą w tle
      if (typeof src === "string" && !isColor(src) && !loaded.has(src)) { const im = new Image(); im.onload = () => { loaded.set(src, im); if (repaint) repaint(); }; im.onerror = () => console.warn("rolledCards: nie udało się wczytać obrazu karty"); im.src = src; }
      else if (src instanceof HTMLImageElement && !src.complete) src.addEventListener("load", () => { if (repaint) repaint(); }, { once: true });
    }));
  }
  readCards(o.cards);

  // ---------- elementy ----------
  const styleText = el.getAttribute("style"), styleWas = el.style.cssText;
  const prev = { position: el.style.position, isolation: el.style.isolation, touchAction: el.style.touchAction };
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.isolation = "isolate";
  if (o.touch) el.style.touchAction = "pan-y";
  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", maxWidth: "none", maxHeight: "none", margin: "0", display: "block", pointerEvents: "none", zIndex: o.zIndex, transition: "none" });
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });

  // układ zapasowy: te same obrazy płasko, obok siebie, lekko obrócone
  let flat = null;
  function showFlat() {
    if (!flat) {
      flat = document.createElement("rcard-flat"); flat.setAttribute("aria-hidden", "true");
      Object.assign(flat.style, { position: "absolute", inset: "0", display: "flex", alignItems: "center", justifyContent: "center", gap: "2%", pointerEvents: "none", zIndex: o.zIndex, transition: "none" });
      el.appendChild(flat);
    }
    flat.textContent = "";
    cards.forEach((c, i) => {
      const im = ready(c.image); if (!im) return;
      const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, cv = document.createElement("canvas");
      cv.width = 720; cv.height = Math.round((720 * ih) / iw);
      const x = cv.getContext("2d"), r = o.corner * 720;
      x.beginPath(); x.moveTo(r, 0); x.arcTo(720, 0, 720, cv.height, r); x.arcTo(720, cv.height, 0, cv.height, r); x.arcTo(0, cv.height, 0, 0, r); x.arcTo(0, 0, 720, 0, r); x.closePath(); x.clip();
      x.drawImage(im, 0, 0, 720, cv.height);
      const h = Math.min(el.clientHeight * 0.66, (el.clientWidth * 0.8 * ih) / iw / cards.length);
      Object.assign(cv.style, { height: h + "px", width: (h * iw) / ih + "px", flex: "none", transform: `rotate(${[9, -11, 5][i % 3]}deg)`, transition: "none" });
      flat.insertBefore(cv, flat.firstChild); // druga karta stoi po lewej, jak w scenie
    });
  }
  const hideFlat = () => { if (flat) { flat.remove(); flat = null; } };

  // ---------- postęp z przewijania ----------
  let manual = null, goal = o.rest, shown = o.rest;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function fromScroll() {
    const r = track.getBoundingClientRect(), vh = (scroller ? scroller.clientHeight : window.innerHeight) || 1;
    const top = r.top - (scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0);
    const went = 1 - top / vh, all = r.height / vh; // ile okien przejechała góra sekcji od dolnej krawędzi okna
    const end = all > 1.05 ? all : 1.72; // przypięta scena kończy na dole sekcji, zwykła razem z odjazdem
    const hold = clamp(all > 1.05 ? o.hold : 0, 0, Math.max(0, end - 1.2)); // krótka sekcja skraca postój, nie wyjście
    if (went <= 1) return clamp(went, 0, 1) * o.rest;
    if (went <= 1 + hold) return o.rest;
    return clamp(o.rest + ((1 - o.rest) * (went - 1 - hold)) / (end - 1 - hold), 0, 1);
  }
  const readGoal = () => { goal = reduce && manual === null ? o.rest : manual === null ? fromScroll() : manual; };
  const onScroll = () => { if (manual === null && !reduce) { readGoal(); wake(); } };
  const cleanStyle = () => { Object.assign(el.style, prev); if (el.style.cssText === styleWas) { if (styleText === null) el.removeAttribute("style"); else el.setAttribute("style", styleText); } }; // oddaj atrybut znak w znak, bez pustego style=""

  if (!gl) {
    console.warn("rolledCards: brak WebGL, pokazuję płaskie karty");
    repaint = showFlat; showFlat();
    const rs = new ResizeObserver(() => showFlat()); rs.observe(el);
    return {
      setProgress(p) { manual = p == null ? null : clamp(p, 0, 1); }, getProgress: () => (manual === null ? fromScroll() : manual),
      setCards(next) { readCards(next); showFlat(); }, redraw: showFlat, set(next) { Object.assign(o, next); showFlat(); },
      destroy() { if (dead) return; dead = true; repaint = null; rs.disconnect(); hideFlat(); cleanStyle(); },
    };
  }
  el.appendChild(canvas);

  // ---------- shadery ----------
  const VERT = `
  precision highp float;
  attribute vec2 aUv;
  uniform float uRadius, uAngle, uHalf;
  uniform mat4 uModel, uCam;
  varying vec2 vUv;
  void main(){
    float a = uHalf / uRadius * (aUv.y - .5) * 2. + uAngle; // miejsce wiersza na walcu
    vUv = aUv;
    gl_Position = uCam * uModel * vec4(aUv.x - .5, sin(a) * uRadius, cos(a) * uRadius, 1.);
  }`;
  const FRAG = `#extension GL_OES_standard_derivatives : enable
  precision highp float;
  uniform sampler2D uTex; uniform float uHalf, uCorner, uMode; uniform vec3 uColor;
  varying vec2 vUv;
  void main(){
    // wewnętrzna strona zwoju czyta się normalnie, zewnętrzna w odbiciu albo pokazuje własny tył
    float u = uMode > .5 && gl_FrontFacing ? vUv.x : 1. - vUv.x;
    vec4 t = texture2D(uTex, vec2(u, 1. - vUv.y));
    vec2 q = abs(vUv - .5) * vec2(1., 2. * uHalf) - vec2(.5, uHalf) + uCorner;
    float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uCorner, w = max(fwidth(d), 1e-4);
    float a = (q.x > 0. && q.y > 0. ? clamp(.5 - d / w, 0., 1.) : 1.) * t.a;
    if (uMode > .5 != gl_FrontFacing && uMode > -.5) discard; // osobny przebieg dla przodu i tyłu
    if (a < .02) discard;
    gl_FragColor = vec4((uMode > 1.5 ? uColor : t.rgb) * a, a);
  }`;
  let pr, U, buf, count, aniso, textures = null;
  function build() {
    gl.getExtension("OES_standard_derivatives");
    aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(pr, 0, "aUv"); gl.linkProgram(pr); gl.useProgram(pr);
    U = {}; ["uRadius", "uAngle", "uHalf", "uModel", "uCam", "uTex", "uCorner", "uMode", "uColor"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
    const v = [];
    for (let i = 0; i < o.segments; i++) { const a = i / o.segments, b = (i + 1) / o.segments; v.push(0, a, 1, a, 0, b, 0, b, 1, a, 1, b); }
    count = v.length / 2;
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); // gładkie rogi bez sortowania kart
    textures = null;
  }
  const scratch = document.createElement("canvas");
  function texture(im) { // każdy obraz trafia na płótno 1024 × 2048: mipmapy w WebGL 1 wymagają potęgi dwójki
    scratch.width = 1024; scratch.height = 2048;
    scratch.getContext("2d").drawImage(im, 0, 0, 1024, 2048);
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scratch);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    scratch.width = scratch.height = 1;
    return t;
  }
  function upload() {
    if (dead || gl.isContextLost()) return;
    (textures || []).forEach((t) => { gl.deleteTexture(t.front); if (t.back) gl.deleteTexture(t.back); });
    textures = [];
    cards.forEach((c) => {
      const im = ready(c.image); if (!im) return;
      const bk = c.back && !isColor(c.back) ? ready(c.back) : null;
      textures.push({ card: c, front: texture(im), back: bk ? texture(bk) : null, half: ((im.naturalHeight || im.height) / (im.naturalWidth || im.width)) * 0.5 });
    });
    wake();
  }

  // ---------- macierze (kolumnami, jak w WebGL) ----------
  const mul = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; } return r; };
  const rx = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const ry = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const rz = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const place = (p, r, k, up) => { const m = mul(mul(rx(r[0]), ry(r[1])), rz(r[2])); for (let i = 0; i < 12; i++) m[i] *= k; m[12] = p[0]; m[13] = p[1] + up; m[14] = p[2]; return m; };
  const persp = (t, asp, n, f) => new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]);
  const hex = (h) => { let s = h.slice(1); if (s.length < 6) s = s.replace(/./g, "$&$&"); const n = parseInt(s.slice(0, 6), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  // ---------- rozmiar ----------
  let W = 0, H = 0;
  function layout() {
    const w = el.clientWidth, h = el.clientHeight; // bez wpływu transformacji nadrzędnych elementów
    if (w < 2 || h < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = w; H = h; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    readGoal(); wake();
  }

  // ---------- mysz i palec ----------
  let mx = 0.5, my = 0.5, sx = 0.5, sy = 0.5;
  const onMove = (e) => {
    if (reduce || (e.pointerType === "touch" && !o.touch)) return;
    mx = e.clientX / Math.max(1, window.innerWidth); my = e.clientY / Math.max(1, window.innerHeight); wake();
  };
  const onLift = (e) => { if (e.pointerType === "touch") { mx = my = 0.5; wake(); } };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerup", onLift); window.addEventListener("pointercancel", onLift);

  // ---------- rysowanie ----------
  function render() {
    if (!textures || !W || gl.isContextLost()) return;
    const q = o.narrow && W < H ? Object.assign({}, o, o.narrow) : o, asp = W / H;
    const roll = q.rollFrom + (q.rollTo - q.rollFrom) * (0.5 - 0.5 * Math.cos(Math.PI * shown));
    const up = q.lift * (1 - Math.cos((clamp((shown - q.liftFrom) / Math.max(0.001, 1 - q.liftFrom), 0, 1) * Math.PI) / 2));
    // kamera na kuli wokół środka; obrót widoku to odwrotność obrotu kamery
    const ax = (sx - 0.5) * q.mouseOrbit, ay = (sy - 0.5) * q.mouseOrbit, c = q.center;
    const view = mul(mul(rx(ay), ry(ax)), new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -c[0], -c[1], -c[2], 1]));
    view[14] -= q.orbit;
    const proj = persp(q.zoom / (Math.tan((q.fov * Math.PI) / 360) * Math.max(1, 0.81 / asp)), asp, 0.1, 69);
    proj[8] -= q.offsetX * 2; proj[9] += q.offsetY * 2; // przesunięcie gotowego obrazu, bez zmiany perspektywy
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(pr); gl.uniform1i(U.uTex, 0); gl.activeTexture(gl.TEXTURE0);
    gl.uniformMatrix4fv(U.uCam, false, mul(proj, view)); gl.uniform1f(U.uCorner, q.corner);
    for (const t of textures) {
      const k = t.card;
      gl.uniform1f(U.uRadius, k.radius); gl.uniform1f(U.uAngle, k.offset + roll); gl.uniform1f(U.uHalf, t.half);
      gl.uniformMatrix4fv(U.uModel, false, place(k.position, k.rotation, k.scale, up));
      const pass = (mode, tex) => { gl.uniform1f(U.uMode, mode); gl.bindTexture(gl.TEXTURE_2D, tex); gl.drawArrays(gl.TRIANGLES, 0, count); };
      const color = k.back && isColor(k.back);
      if (!t.back && !color) pass(-1, t.front); // obie strony z jednego obrazu
      else { pass(0, t.front); if (color) gl.uniform3fv(U.uColor, hex(k.back)); pass(color ? 2 : 1, color ? t.front : t.back); }
    }
  }

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = -1; // wake() w środku klatki nie uruchomi drugiej pętli
    const dt = last ? Math.min(now - last, 64) : 16; last = now;
    const lerp = (k) => 1 - Math.pow(1 - k, dt / 16);
    sx += (mx - sx) * lerp(o.mouseEase); sy += (my - sy) * lerp(o.mouseEase);
    if (Math.abs(mx - sx) + Math.abs(my - sy) < 0.0006) { sx = mx; sy = my; }
    if (o.smooth > 0 && !reduce) { shown += (goal - shown) * lerp(o.smooth); if (Math.abs(goal - shown) < 0.0004) shown = goal; } else shown = goal;
    render();
    raf = 0;
    if ((sx !== mx || sy !== my || shown !== goal) && visible && !document.hidden) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible && !document.hidden && !dead) raf = requestAnimationFrame(frame); }
  const onVis = () => { if (!document.hidden) { readGoal(); wake(); } };
  document.addEventListener("visibilitychange", onVis);
  (scroller || window).addEventListener("scroll", onScroll, { passive: true });

  // przeglądarka bywa, że odbiera kontekst (uśpienie, dużo kart): na ten czas płaskie karty, potem scena od nowa
  const onLost = (e) => { e.preventDefault(); textures = null; canvas.style.visibility = "hidden"; showFlat(); };
  const onRestored = () => { hideFlat(); canvas.style.visibility = ""; build(); upload(); };
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);

  const ro = new ResizeObserver(layout); ro.observe(el); if (track !== el) ro.observe(track);
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) { readGoal(); wake(); } }); io.observe(el);
  build(); repaint = upload; layout(); shown = goal; upload(); render();

  return {
    setProgress(p) { manual = p == null ? null : clamp(p, 0, 1); readGoal(); wake(); }, // 0..1 zamiast przewijania; null oddaje sterowanie przewijaniu
    getProgress: () => shown,
    setCards(next) { readCards(next); upload(); }, // podmienia karty
    redraw: () => upload(), // przerysuj, np. gdy zmieniłeś treść płótna albo wczytał się krój
    set(next) { Object.assign(o, next); readGoal(); wake(); }, // np. { zoom: 1.2 } albo { hold: 0.5 }
    destroy() {
      if (dead) return; dead = true; repaint = null;
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onLift); window.removeEventListener("pointercancel", onLift);
      document.removeEventListener("visibilitychange", onVis); (scroller || window).removeEventListener("scroll", onScroll);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); // zwalnia też tekstury
      hideFlat(); canvas.remove(); cleanStyle();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { rolledCards };
```

---

## Animacja 07: Zdjęcie rozkłada się z rulonu i wypukla pod kursorem

**Co znajduje się na animacji:** Zdjęcie w sekcji Hey Creatives wjeżdża zwinięte: najpierw widać wąski pasek z odwróconym obrazem, potem górna część przewija się na wierzch i zdjęcie prostuje się na płasko. Gdy stoi, miejsce pod kursorem wybrzusza się w stronę widza i wygina najbliższy brzeg. Przy dalszym przewijaniu zdjęcie znowu odchyla się górą do tyłu i znika pod następną sekcją.

**Jak to jest zrobione:** Zdjęcie to siatka w scenie three.js. Shader obraca jej punkty wokół poziomej osi, a każdy wiersz robi to z małym opóźnieniem względem niższego, stąd zagięcie zamiast sztywnego obrotu. Drugi etap przewijania odsyła zdjęcie w głąb, a mysz podnosi punkty leżące blisko niej. Cała ramka jest dodatkowo obracana stylem CSS.

**Gdzie pasuje:** Ilustracje i ikony, Przewijanie

**Parametry odczytane z oryginału:** Siatka 20 × 20, proporcje 1 : 1,174. Rozkładanie na drodze górnej krawędzi sekcji od 75% wysokości okna do 0, krzywa easeInOutSine przeskalowana na −0,25 do 1, opóźnienie między dołem a górą zdjęcia 0,25 postępu, kąt (1 − postęp) × 180°. Wypukłość 0,2 jednostki w promieniu 0,9 (połowa okna to 1), wygładzanie myszy 0,2 na klatkę 16 ms. Ramka: od rotate3d(0, 1, 1, −35°) rotateX(−20°) do zera, wygładzanie 0,1, po dojeździe do +10° na jednej wysokości okna. Kamera: kąt 28°, odległość 2,04.

**Gotowy komponent:** `zdjecie-odgina-sie.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="okladka" style="height:300vh">
  <div style="position:sticky;top:0;height:100vh;display:grid;place-items:center">
    <div id="zdjecie" style="width:32vw"><img src="data:image/jpeg;base64,…" alt="Okładka raportu" style="display:block;width:100%"></div>
  </div>
</section>
<script src="zdjecie-odgina-sie.js"></script>
<script>
  foldImage(document.getElementById("zdjecie"), { track: document.getElementById("okladka"), bulge: 0.4, shade: 0.5 });
</script>
```

**Kod pliku `zdjecie-odgina-sie.js`:**

```js
/**
 * Zdjęcie odgina się
 * Obraz wjeżdża zwinięty w wąski pasek, przy przewijaniu rozkłada się wiersz po wierszu na płasko, a gdy stoi,
 * miejsce pod kursorem albo palcem wybrzusza się w stronę widza. Dalsze przewijanie odchyla go z powrotem w głąb.
 *
 * Użycie:
 *   <section id="okladka" style="height:300vh">
 *     <div style="position:sticky;top:0;height:100vh;display:grid;place-items:center">
 *       <div id="zdjecie" style="width:32vw"><img src="data:image/jpeg;base64,…" alt="Okładka raportu" style="display:block;width:100%"></div>
 *     </div>
 *   </section>
 *   <script src="zdjecie-odgina-sie.js"></script>
 *   <script>
 *     foldImage(document.getElementById("zdjecie"), { track: document.getElementById("okladka"), bulge: 0.4, shade: 0.5 });
 *   </script>
 *
 * Mechanizm: obraz to gęsta siatka w scenie WebGL. Każdy wiersz obraca się wokół poziomej osi o kąt (1 − postęp) · 180°,
 * a niższe wiersze wyprzedzają wyższe o ćwierć postępu, stąd zagięcie zamiast sztywnego obrotu. Postęp idzie krzywą
 * easeInOutSine od −0,25 do 1, zwinięty obraz leży cztery jednostki w głębi i przyjeżdża do przodu. Całe płótno jest
 * dodatkowo obrócone w CSS (35° i 20° na początku) i prostuje się z lekkim opóźnieniem. Kursor podnosi punkty leżące
 * blisko niego: siła maleje do zera na promieniu `bulgeRadius` (1 = połowa płótna).
 *
 * Wymagania i ograniczenia:
 * - Pierwszy argument to pole obrazu: element, który ma szerokość i wysokość gotowego zdjęcia. Obraz jest wzięty z pierwszego
 *   <img> albo <canvas> w środku (zostaje w HTML dla czytników i jako układ zapasowy, na czas działania ma `opacity: 0`)
 *   albo z opcji `image` (<img>, <canvas>, ImageBitmap, data URI). Obraz jest rozciągany do pola, więc zachowaj proporcje.
 * - Obraz z innej domeny bez CORS (albo plik z dysku przy file://) nie wejdzie do WebGL: komponent pisze ostrzeżenie i zostawia
 *   zwykłe zdjęcie. Podaj data URI albo plik z tej samej domeny.
 * - Płótno jest większe od pola (`pad`, domyślnie o 40% z każdej strony), bo obraz przy odginaniu i wybrzuszaniu wychodzi poza nie.
 *   Rodzic z `overflow: hidden` go utnie. Płótno nie łapie kliknięć.
 * - `track`: sekcja, której przewinięcie daje postęp (domyślnie samo pole). Obraz rozkłada się, gdy góra sekcji jedzie od 75%
 *   wysokości okna do jego góry, stoi przez `hold` wysokości okna, a potem przez `exit` wysokości odchyla się w głąb.
 *   Sekcja 300vh z przypiętym środkiem mieści oba. W sekcji niższej postój skraca się pierwszy. Gdy przewija się element,
 *   a nie okno, podaj go w `scroller`.
 * - `setProgress(p)` zamiast przewijania: 0 zwinięty, 0,5 prosty, 1 odchylony.
 * - `caption`: element z podpisem na zdjęciu, który ma się poruszać razem z nim. Ma leżeć na całym polu (position: absolute;
 *   inset: 0). Pojawia się dopiero, gdy obraz jest prawie rozłożony, a przy odchodzeniu spłaszcza się i podnosi.
 * - Oryginał: `bulge` 0.2 i `shade` 0. Na płaskiej grafice widać to słabo, dlatego przykład ma 0.4 i cieniowanie.
 * - Telefon: palec na zdjęciu wybrzusza je, po puszczeniu obraz się prostuje (pole dostaje `touch-action: pan-y`,
 *   przewijanie w pionie działa). W oryginale na telefonie wybrzuszenia nie ma; wyłączysz je przez `touch: false`.
 * - Przy „ogranicz ruch” obraz jest od razu płaski i stoi. Bez WebGL i na czas utraty kontekstu widać zwykłe zdjęcie.
 * - Jeden kontekst WebGL na zdjęcie, rysuje tylko, gdy coś się zmienia. Kółka myszy nie przechwytuje.
 *
 * Zależności: brak. Jeden plik.
 */
function foldImage(el, options) {
  const o = Object.assign(
    {
      image: null, // obraz, gdy nie ma go w HTML pola
      track: null, // element, którego przewinięcie daje postęp; domyślnie samo pole
      scroller: null, // przewijany element; domyślnie okno
      enter: 0.75, // od jakiej wysokości okna góra sekcji zaczyna rozkładać obraz
      hold: 1, // ile wysokości okna obraz stoi prosto
      exit: 1, // na ilu wysokościach okna odchyla się na końcu
      exitAmount: 0.5, // jak daleko się odchyla: 0.5 = pochylony, 1 = znowu zwinięty i poza polem
      bulge: 0.2, // wysokość wybrzuszenia pod kursorem w szerokościach obrazu
      bulgeRadius: 0.9, // promień wybrzuszenia (1 = połowa płótna o 35% większego od pola)
      mouseEase: 0.2, // wygładzanie kursora na klatkę 16 ms
      touch: true, // palec też wybrzusza obraz
      shade: 0, // światło na zagięciu i wybrzuszeniu: 0 = brak (jak w oryginale), 1 = mocne
      tilt: [-35, -20, 10], // obrót całego płótna w stopniach: na starcie (dwie osie) i na końcu
      tiltEase: 0.1, // wygładzanie tego obrotu na klatkę 16 ms
      caption: null, // element z podpisem na zdjęciu
      pad: 0.8, // o ile większe jest płótno od pola (0.8 = po 40% z każdej strony)
      segments: 48, // gęstość siatki
    },
    options || {}
  );
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const track = o.track || el, scroller = o.scroller || null, cap = o.caption;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // ---------- elementy ----------
  const keep = (n) => (n ? { n, text: n.getAttribute("style"), was: n.style.cssText } : null);
  const giveBack = (k, props) => { // cofnij tylko własne właściwości, potem oddaj atrybut znak w znak
    if (!k) return;
    const w = document.createElement("i"); w.style.cssText = k.was;
    props.forEach((p) => { k.n.style[p] = w.style[p]; });
    if (k.n.style.cssText === k.was) { if (k.text === null) k.n.removeAttribute("style"); else k.n.setAttribute("style", k.text); }
  };
  const inner = el.querySelector("img, canvas");
  const innerOpacity = inner ? inner.style.opacity : "";
  const kEl = keep(el), kInner = keep(inner), kCap = keep(cap);
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  if (o.touch && !reduce) el.style.touchAction = "pan-y";
  let source = o.image || inner, dead = false, flat = null;
  if (!source) console.warn("foldImage: brak obrazu. Włóż <img> do elementu albo podaj opcję image");
  if (typeof source === "string") { const src = source; source = new Image(); source.src = src; }

  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "absolute", maxWidth: "none", maxHeight: "none", margin: "0", display: "block", pointerEvents: "none", transition: "none" });
  canvas.setAttribute("aria-hidden", "true");
  const gl = source && canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
  const ready = () => source && (source.naturalWidth || (!(source instanceof HTMLImageElement) && source.width));

  // zwykły obraz: przed wczytaniem, bez WebGL i po utracie kontekstu
  function plain(on) {
    if (inner) { inner.style.transition = "none"; inner.style.opacity = on ? innerOpacity : "0"; }
    else if (on && ready()) {
      if (!flat) { flat = document.createElement("canvas"); flat.setAttribute("aria-hidden", "true"); Object.assign(flat.style, { position: "absolute", inset: "0", width: "100%", height: "100%", transition: "none" }); el.appendChild(flat); }
      flat.width = source.naturalWidth || source.width; flat.height = source.naturalHeight || source.height;
      flat.getContext("2d").drawImage(source, 0, 0);
    } else if (flat) { flat.remove(); flat = null; }
    canvas.style.visibility = on ? "hidden" : "";
    if (on && cap) { cap.style.transform = ""; cap.style.opacity = ""; }
  }

  // ---------- postęp z przewijania ----------
  let manual = null, goal = 0.5, usable = !!gl;
  function fromScroll() {
    const r = track.getBoundingClientRect(), vh = (scroller ? scroller.clientHeight : window.innerHeight) || 1;
    const top = (r.top - (scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0)) / vh;
    if (top > 0) return 0.5 * clamp(1 - top / o.enter, 0, 1);
    const hold = Math.min(o.hold, Math.max(0, r.height / vh - 1 - o.exit));
    return 0.5 + 0.5 * clamp((-top - hold) / o.exit, 0, 1);
  }
  const readGoal = () => { goal = manual !== null ? manual : reduce ? 0.5 : fromScroll(); };
  const onScroll = () => { if (manual === null && !reduce) { readGoal(); wake(); } };

  const api = {
    setProgress(p) { manual = p == null ? null : clamp(p, 0, 1); readGoal(); wake(); }, // 0 zwinięty, 0.5 prosty, 1 odchylony; null oddaje sterowanie przewijaniu
    getProgress: () => goal,
    setImage(next) { source = next; if (typeof next === "string") { source = new Image(); source.src = next; } load(); }, // podmienia obraz
    redraw: () => load(), // wczytaj obraz jeszcze raz, np. po zmianie płótna
    set(next) { Object.assign(o, next); readGoal(); layout(); }, // np. { bulge: 0.5 }
    destroy,
  };
  function load() {
    if (dead || !source) return;
    if (ready()) upload();
    else source.addEventListener("load", () => { if (!dead) upload(); }, { once: true });
  }

  // ---------- shadery ----------
  const VERT = `
  precision highp float;
  attribute vec2 aUv;
  uniform float uRatio, uStart, uEnd, uZoomY, uAspect, uView, uBulge, uRadius;
  uniform vec2 uMouse;
  varying vec2 vUv, vScreen; varying float vTurn;
  void main(){
    float k = uRatio / 1.1739;            // skala wysokości względem proporcji oryginału
    float y = (aUv.y - .5) * 1.1739;
    float late = uStart + (1. - y) * .25; // wyższy wiersz jest spóźniony
    float t = clamp((uStart - .5) * 2., 0., 1.);
    late = mix(late, uStart, t);          // w drugiej połowie opóźnienie znika
    float turn = cos((1. - late) * 3.14159265);
    vec3 p = vec3(aUv.x - .5, (y * turn + (1. - uStart) * .25 + uEnd * 2.25 + .048) * k, -(2. - 2. * turn) * k - 2.04);
    vec2 s = p.xy * vec2(uZoomY / uAspect, uZoomY) / -p.z;
    vScreen = s * uView;                  // współrzędne niezależne od wielkości płótna
    p.z += (1. - smoothstep(0., uRadius, distance(uMouse, vScreen))) * uBulge;
    vUv = aUv; vTurn = turn;
    gl_Position = vec4(p.xy * vec2(uZoomY / uAspect, uZoomY), -p.z * 1.01005 - .20101, -p.z); // widać od 0,1 do 20 jednostek
  }`;
  const FRAG = `
  precision highp float;
  uniform sampler2D uTex; uniform float uShade, uRadius, uSwell; uniform vec2 uMouse;
  varying vec2 vUv, vScreen; varying float vTurn;
  void main(){
    vec4 c = texture2D(uTex, vec2(vUv.x, 1. - vUv.y));
    vec2 away = vScreen - uMouse; float d = length(away), t = clamp(d / uRadius, 0., 1.);
    float slope = 4. * t * (1. - t) * uSwell;                       // stok wybrzuszenia
    float light = dot(away / max(d, 1e-4), vec2(-.6, .8)) * slope;  // światło z lewej u góry
    float fold = (1. - abs(vTurn)) * .6;                            // zagięty wiersz jest ciemniejszy
    c.rgb = c.rgb * (1. + uShade * (min(light, 0.) * .75 - fold)) + uShade * max(light, 0.) * .22 * c.a;
    gl_FragColor = vec4(clamp(c.rgb, 0., c.a), c.a);
  }`;
  let pr, U, buf, count, tex = null, aniso;
  function build() {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(pr, 0, "aUv"); gl.linkProgram(pr); gl.useProgram(pr);
    U = {}; ["uRatio", "uStart", "uEnd", "uZoomY", "uAspect", "uView", "uBulge", "uRadius", "uMouse", "uTex", "uShade", "uSwell"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
    const G = o.segments, v = [];
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const a = x / G, b = (x + 1) / G, c = y / G, d = (y + 1) / G; v.push(a, c, b, c, a, d, a, d, b, c, b, d); }
    count = v.length / 2;
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    tex = null;
  }
  function upload() {
    if (!gl || dead || gl.isContextLost()) { if (!gl) plain(true); return; }
    const w = source.naturalWidth || source.width, h = source.naturalHeight || source.height;
    const pot = (n) => Math.min(2048, Math.pow(2, Math.ceil(Math.log2(Math.max(2, n) * 0.8)))); // mipmapy w WebGL 1 wymagają potęgi dwójki
    const c = document.createElement("canvas"); c.width = pot(w); c.height = pot(h);
    try {
      c.getContext("2d").drawImage(source, 0, 0, c.width, c.height);
      if (tex) gl.deleteTexture(tex);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    } catch (e) {
      console.warn("foldImage: przeglądarka nie wpuszcza tego obrazu do WebGL (inna domena albo plik z dysku), zostaje zwykłe zdjęcie");
      usable = false; tex = null; plain(true); return;
    }
    gl.generateMipmap(gl.TEXTURE_2D);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    usable = true; plain(false); layout(); render();
  }

  // ---------- rozmiar ----------
  const BASE = 1.3478, AXIS = 0.0409; // płótno oryginału jest o 34,78% większe od pola, a oś kamery leży 4,09% wysokości pod środkiem
  let W = 0, H = 0;
  function layout() {
    if (!usable) return;
    const w = el.clientWidth, h = el.clientHeight, S = 1 + Math.max(0.35, o.pad); // bez wpływu transformacji nadrzędnych
    if (w < 2 || h < 2) return;
    W = w; H = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), left = (w - S * w) / 2, top = h * (0.5 + AXIS - S / 2);
    canvas.width = Math.round(S * w * dpr); canvas.height = Math.round(S * h * dpr);
    Object.assign(canvas.style, { left: left + "px", top: top + "px", width: S * w + "px", height: S * h + "px", transformOrigin: `${w / 2 - left}px ${h / 2 - top}px` });
    readGoal(); wake();
  }

  // ---------- kursor i palec ----------
  let tx = 0, ty = 0, sx = 0, sy = 0, force = 0, forceTo = 0, seen = false;
  const onMove = (e) => {
    if (e.pointerType === "touch" && !(o.touch && holding)) return;
    const r = el.getBoundingClientRect(); if (!r.width) return;
    tx = (e.clientX - r.left - r.width / 2) / (r.width * BASE / 2);
    ty = -(e.clientY - r.top - r.height * (0.5 + AXIS)) / (r.height * BASE / 2);
    if (!seen || force < 0.02) { sx = tx; sy = ty; seen = true; } // pierwszy ruch: bez dojazdu ze środka
    forceTo = 1; wake();
  };
  let holding = false;
  const onDown = (e) => { if (e.pointerType === "touch" && o.touch) { holding = true; onMove(e); } };
  const onEnd = (e) => { if (e.pointerType === "touch") { holding = false; forceTo = 0; wake(); } };
  const onLeave = () => { forceTo = 0; wake(); };

  // ---------- rysowanie ----------
  let ta = null, tb = null; // obrót płótna z wygładzaniem
  const sine = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x, 0, 1));
  function render() {
    if (!tex || !W || gl.isContextLost()) return;
    const open = clamp(goal * 2, 0, 1), away = clamp(goal * 2 - 1, 0, 1) * o.exitAmount, S = 1 + Math.max(0.35, o.pad);
    const start = -0.25 + 1.25 * sine(open - away), end = 1 - Math.cos((away * Math.PI) / 2), ratio = H / W;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(pr); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.uTex, 0);
    gl.uniform1f(U.uRatio, ratio); gl.uniform1f(U.uStart, start); gl.uniform1f(U.uEnd, end);
    gl.uniform1f(U.uZoomY, (2 * 2.04) / (S * ratio)); gl.uniform1f(U.uAspect, 1 / ratio); gl.uniform1f(U.uView, S / BASE);
    gl.uniform1f(U.uBulge, o.bulge * force); gl.uniform1f(U.uSwell, force); gl.uniform1f(U.uRadius, o.bulgeRadius); gl.uniform2f(U.uMouse, sx, sy);
    gl.uniform1f(U.uShade, o.shade);
    gl.drawArrays(gl.TRIANGLES, 0, count);
    canvas.style.transform = `rotate3d(0,1,1,${ta.toFixed(3)}deg) rotateX(${tb.toFixed(3)}deg)`;
    if (cap) {
      const m = 1 - Math.cos(Math.min(0.75, away) * Math.PI); // podpis spłaszcza się dwa razy szybciej niż zdjęcie
      cap.style.transform = canvas.style.transform + ` translateY(${-40 * m}%) scale(${1 - 0.25 * m}, ${1 - 0.75 * m})`;
      cap.style.opacity = away > 0 ? "1" : String(clamp((start - 0.75) / 0.2, 0, 1));
    }
  }
  const tiltGoal = () => {
    const open = clamp(goal * 2, 0, 1), away = clamp(goal * 2 - 1, 0, 1) * o.exitAmount;
    const left = clamp(1.125 * (1 - open), 0, 1), out = clamp(away * 2, 0, 1) * o.tilt[2];
    return [o.tilt[0] * left + out, o.tilt[1] * left + out];
  };

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = -1; // wake() w środku klatki nie uruchomi drugiej pętli
    const dt = last ? Math.min(now - last, 64) : 16; last = now;
    const step = (k) => 1 - Math.pow(1 - k, dt / 16), [ga, gb] = tiltGoal();
    if (ta === null || reduce) { ta = ga; tb = gb; }
    ta += (ga - ta) * step(o.tiltEase); tb += (gb - tb) * step(o.tiltEase);
    sx += (tx - sx) * step(o.mouseEase); sy += (ty - sy) * step(o.mouseEase);
    force += (forceTo - force) * step(0.14);
    if (Math.abs(ga - ta) < 0.02) { ta = ga; tb = gb; }
    if (Math.abs(tx - sx) + Math.abs(ty - sy) < 0.0008) { sx = tx; sy = ty; }
    if (Math.abs(forceTo - force) < 0.002) force = forceTo;
    render();
    raf = 0;
    if ((ta !== ga || sx !== tx || sy !== ty || force !== forceTo) && visible && !document.hidden && usable) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible && !document.hidden && !dead && usable) raf = requestAnimationFrame(frame); }
  const onVis = () => { if (!document.hidden) { readGoal(); wake(); } };
  const onLost = (e) => { e.preventDefault(); tex = null; usable = false; plain(true); }; // zwykłe zdjęcie na czas utraty kontekstu
  const onRestored = () => { build(); load(); };

  let ro = null, io = null;
  function destroy() {
    if (dead) return; dead = true;
    if (raf > 0) cancelAnimationFrame(raf);
    if (ro) ro.disconnect(); if (io) io.disconnect();
    window.removeEventListener("pointermove", onMove); el.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onEnd); window.removeEventListener("pointercancel", onEnd);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    document.removeEventListener("visibilitychange", onVis); (scroller || window).removeEventListener("scroll", onScroll);
    canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
    if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
    canvas.remove(); if (flat) flat.remove();
    giveBack(kInner, ["opacity", "transition"]); giveBack(kCap, ["transform", "opacity", "transition"]); giveBack(kEl, ["position", "touchAction"]);
  }
  if (!gl) {
    if (source) { console.warn("foldImage: brak WebGL, zostaje zwykłe zdjęcie"); load(); }
    return api;
  }
  el.appendChild(canvas);
  if (cap) cap.style.transition = "none";
  if (cap && cap.parentElement === el) el.insertBefore(canvas, cap); // podpis nad obrazem
  canvas.style.visibility = "hidden";
  if (!reduce) {
    window.addEventListener("pointermove", onMove, { passive: true }); el.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onEnd); window.addEventListener("pointercancel", onEnd);
    document.documentElement.addEventListener("pointerleave", onLeave);
  }
  document.addEventListener("visibilitychange", onVis);
  (scroller || window).addEventListener("scroll", onScroll, { passive: true });
  canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
  ro = new ResizeObserver(layout); ro.observe(el);
  io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) { readGoal(); wake(); } }, { rootMargin: "50% 0px" }); io.observe(el);
  readGoal(); [ta, tb] = tiltGoal();
  build(); load();
  return api;
}

if (typeof module !== "undefined" && module.exports) module.exports = { foldImage };
```

---

## Animacja 08: Nagłówek przejmuje kolor sekcji

**Co znajduje się na animacji:** Pasek nagłówka ma zawsze kolor sekcji, która pod nim leży. Gdy od dołu dojeżdża następna sekcja, granica dwóch kolorów przechodzi przez pasek od dołu do góry dokładnie razem z jej krawędzią, a napisy i cienka linia stoją w miejscu. Przy przewijaniu w górę stary kolor zjeżdża z powrotem.

**Jak to jest zrobione:** Tło paska składa się z dwóch warstw. Pod spodem leży kolor nowej sekcji, a warstwa z kolorem poprzedniej jest przesuwana w górę o tyle, ile krawędź nowej sekcji weszła na pasek. Kolor każdej sekcji jest zapisany w jej atrybucie, a skrypt śledzi położenie wszystkich sekcji.

**Gdzie pasuje:** Menu, Przewijanie

**Parametry odczytane z oryginału:** Wysokość paska 60 px. Przesunięcie starej warstwy: położenie górnej krawędzi sekcji minus wysokość paska, od 0 do −60 px, bez czasu trwania i bez wygładzania. Kolory: pomarańczowy #F4793A, zielony #8E9487, różowy #C5939D, niebieski #8498AC. Napisy białe, linia pod paskiem 1 px.

**Gotowy komponent:** `naglowek-przejmuje-kolor.js` (jeden plik, bez zależności).

**Użycie:**

```html
<header class="pasek" style="position:fixed;top:0;left:0;right:0;height:60px;z-index:20;border-bottom:1px solid">Logo i menu</header>
<main>
  <section data-header-color="#E8590C" data-header-ink="#141414" style="background:#E8590C">…</section>
  <section data-header-color="#141414" data-header-ink="#FFFFFF" style="background:#141414">…</section>
</main>
<script src="naglowek-przejmuje-kolor.js"></script>
<script>headerTint(document.querySelector(".pasek"), { sections: "main > section", ink: true });</script>
```

**Kod pliku `naglowek-przejmuje-kolor.js`:**

```js
/**
 * Nagłówek, który przejmuje kolor sekcji
 * Pasek nagłówka ma zawsze kolor sekcji, która pod nim leży, a gdy dojeżdża następna, granica kolorów przechodzi przez pasek
 * dokładnie razem z jej krawędzią. Napisy stoją w miejscu i mogą zmieniać kolor na tej samej granicy.
 *
 * Użycie:
 *   <header class="pasek" style="position:fixed;top:0;left:0;right:0;height:60px;z-index:20;border-bottom:1px solid">Logo i menu</header>
 *   <main>
 *     <section data-header-color="#E8590C" data-header-ink="#141414" style="background:#E8590C">…</section>
 *     <section data-header-color="#141414" data-header-ink="#FFFFFF" style="background:#141414">…</section>
 *   </main>
 *   <script src="naglowek-przejmuje-kolor.js"></script>
 *   <script>headerTint(document.querySelector(".pasek"), { sections: "main > section", ink: true });</script>
 *
 * Mechanizm: komponent patrzy, która sekcja leży pod każdą wysokością paska, i maluje tło paska gradientem z ostrymi progami,
 * czyli pasami w kolorach sekcji. Próg leży tam, gdzie górna krawędź dojeżdżającej sekcji, bez czasu trwania i bez wygładzania.
 * Przy ink: true w chwili przejścia nad paskiem pojawia się jego kopia z napisami w nowym kolorze, przycięta tą samą krawędzią, więc litera
 * w połowie na starym, a w połowie na nowym tle ma dwa kolory. Gdy przejście się skończy, kopia znika.
 *
 * Wymagania i ograniczenia:
 * - Nagłówek ma mieć position: fixed albo sticky i leżeć nad treścią (z-index). Własne tło i color dostaje od komponentu,
 *   więc linki i ikony w środku niech biorą kolor z currentColor albo color: inherit.
 * - Kolor sekcji: atrybut data-header-color, a bez niego kolor tła sekcji z CSS. Sekcja z obrazem w tle musi mieć atrybut.
 * - Kolor napisów (tylko ink: true): atrybut data-header-ink, a bez niego jaśniejszy albo ciemniejszy z opcji inks, zależnie od tego,
 *   który jest czytelniejszy na kolorze sekcji. Bez ink: true napisy mają zawsze kolor z CSS (na stronie, z której pochodzi ruch, wszędzie białe),
 *   więc sprawdź kontrast na każdej sekcji.
 * - Kopia paska jest sąsiadem nagłówka, ma aria-hidden i inert, a z identyfikatorów (id) jest oczyszczona: wygląd nagłówka pisz na klasy albo znacznik, nie na id.
 *   Przez ułamek sekundy, gdy krawędź przechodzi przez pasek, kliknięcia trafiają w prawdziwy nagłówek pod kopią.
 * - Sekcje mogą być zwykłe (jedna pod drugą) albo przyklejone i nachodzące na siebie, także z obrotem z komponentu sekcje-przechylone
 *   (uruchom go wcześniej). Liczy się górna krawędź sekcji. Przy większym obrocie granica w pasku jest pozioma, a krawędź sekcji nie, dlatego
 *   pasek powinien być niski: na jego wysokości kartka jest już prawie prosta.
 * - Strona w przewijanej ramce: podaj ją w opcji scroller.
 * - Przy „ogranicz ruch” w systemie (prefers-reduced-motion) nic się nie zmienia: granica idzie tylko razem z przewijaniem.
 *
 * Zależności: brak. Jeden plik.
 */
function headerTint(header, options) {
  const o = Object.assign(
    {
      sections: "[data-header-color]", // sekcje: selektor albo lista elementów, w kolejności na stronie
      scroller: null, // przewijana ramka; null = okno przeglądarki
      ink: false, // true = napisy zmieniają kolor na granicy (druga warstwa przycięta tą samą krawędzią)
      inks: ["#FFFFFF", "#141414"], // kolory napisów do wyboru, gdy sekcja nie ma data-header-ink
      themeColor: false, // true = kolor paska trafia też do <meta name="theme-color"> (pasek przeglądarki na telefonie)
      onChange: null, // funkcja (sekcja, numer) wywoływana, gdy pasek w całości przejdzie na nową sekcję
    },
    options || {}
  );

  if (!header) { console.warn("headerTint: nie podano nagłówka."); return null; }
  const secs = typeof o.sections === "string" ? Array.from(document.querySelectorAll(o.sections)) : Array.from(o.sections || []);
  if (!secs.length) { console.warn(`headerTint: nie ma sekcji „${o.sections}”. Dodaj im atrybut data-header-color albo podaj selektor w opcji sections.`); return null; }

  const source = o.scroller || window;
  const was = header.getAttribute("style");
  const own = { backgroundColor: header.style.backgroundColor, backgroundImage: header.style.backgroundImage, color: header.style.color, transition: header.style.transition };
  // przejście z reguły strony *{transition:all} rozmyłoby zmianę koloru, a granica ma być ostra
  if (/(^|[ ,])(all|color|background-color|background)(,|$)/.test(getComputedStyle(header).transitionProperty)) header.style.transition = "none";

  // ---------- kolory ----------
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const lum = (c) => {
    pen.fillStyle = "#000"; pen.fillStyle = c; pen.clearRect(0, 0, 1, 1); pen.fillRect(0, 0, 1, 1);
    const [r, g, b] = Array.from(pen.getImageData(0, 0, 1, 1).data).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  let paints = [];
  const readColors = () => {
    let blank = 0;
    paints = secs.map((s) => {
      let bg = s.getAttribute("data-header-color");
      if (!bg) { bg = getComputedStyle(s).backgroundColor; if (/^(transparent|rgba\(.*, 0\))$/.test(bg)) { blank++; bg = "transparent"; } }
      const ink = !o.ink ? "" : s.getAttribute("data-header-ink") || (bg === "transparent" ? "" : o.inks.slice().sort((a, b) => contrast(b, bg) - contrast(a, bg))[0]);
      return { bg, ink };
    });
    if (blank) console.warn(`headerTint: ${blank} sekcji nie ma ani data-header-color, ani koloru tła, więc pasek będzie nad nimi przezroczysty.`);
  };
  readColors();

  // ---------- kopia paska z napisami w kolorze dojeżdżającej sekcji ----------
  let copy = null;
  const openCopy = () => {
    copy = header.cloneNode(true);
    copy.removeAttribute("id"); copy.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
    copy.querySelectorAll("video,audio,iframe,script").forEach((e) => e.remove());
    copy.setAttribute("aria-hidden", "true"); copy.inert = true; copy.setAttribute("data-header-copy", "");
    Object.assign(copy.style, { position: "fixed", right: "auto", bottom: "auto", margin: "0", transform: "none", boxSizing: "border-box", pointerEvents: "none", transition: "none", backgroundImage: "none" });
    header.parentNode.appendChild(copy);
  };
  const closeCopy = () => { if (copy) copy.remove(); copy = null; };

  // ---------- która sekcja leży pod paskiem ----------
  let last = -1, raf = 0;
  const meta = o.themeColor ? document.querySelector('meta[name="theme-color"]') || Object.assign(document.createElement("meta"), { name: "theme-color" }) : null;
  const metaWas = meta && meta.isConnected ? meta.content : null;
  if (meta && !meta.isConnected) document.head.appendChild(meta);

  function paint() {
    const h = header.getBoundingClientRect();
    if (h.height < 1) return;
    // pasy od góry: na danej wysokości widać ostatnią sekcję, której górna krawędź jest wyżej
    let base = 0;
    const cuts = [];
    secs.forEach((s, i) => {
      const y = s.getBoundingClientRect().top - h.top;
      if (y <= 0) { base = i; cuts.length = 0; }
      else if (y < h.height) { while (cuts.length && cuts[cuts.length - 1].y >= y) cuts.pop(); cuts.push({ y, i }); }
    });
    const A = paints[base];
    header.style.backgroundColor = A.bg;
    if (o.ink) header.style.color = A.ink;
    if (!cuts.length) {
      header.style.backgroundImage = "none";
      closeCopy();
      if (base !== last) { last = base; if (meta) meta.content = A.bg; if (typeof o.onChange === "function") o.onChange(secs[base], base); }
      return;
    }
    const bands = (list, first) => { // gradient z ostrymi progami; położenie liczone od wewnętrznej krawędzi paska
      const stops = [`${first} 0px`]; let c = first;
      list.forEach(({ y, i }) => { stops.push(`${c} ${y.toFixed(2)}px`, `${paints[i].bg} ${y.toFixed(2)}px`); c = paints[i].bg; });
      return `linear-gradient(180deg, ${stops.join(", ")}, ${c} 100%)`;
    };
    header.style.backgroundImage = bands(cuts, A.bg);
    const Z = paints[cuts[cuts.length - 1].i];
    if (!o.ink || Z.ink === A.ink) { closeCopy(); return; }
    if (!copy) openCopy();
    const cut = cuts.find(({ i }) => paints[i].ink === Z.ink); // od tej krawędzi w dół napisy mają nowy kolor
    Object.assign(copy.style, { left: h.left + "px", top: h.top + "px", width: h.width + "px", height: h.height + "px", color: Z.ink, backgroundColor: "transparent", clipPath: `inset(${cut.y.toFixed(2)}px 0 0 0)` });
    // kopia ma własne tło, żeby zakryć stare napisy pod spodem
    copy.style.backgroundImage = bands(cuts, A.bg);
    // ramka z position: fixed w środku przekształconego przodka liczy się od niego: wyrównaj do prawdziwego paska
    const c = copy.getBoundingClientRect();
    if (Math.abs(c.left - h.left) > 0.5 || Math.abs(c.top - h.top) > 0.5) { copy.style.left = 2 * h.left - c.left + "px"; copy.style.top = 2 * h.top - c.top + "px"; }
  }

  const frame = () => { raf = 0; paint(); };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const onResize = () => { closeCopy(); wake(); };
  source.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", onResize);
  const ro = "ResizeObserver" in window ? new ResizeObserver(wake) : null;
  if (ro) { ro.observe(header); secs.forEach((s) => ro.observe(s)); }
  paint();

  return {
    refresh: paint, // wołaj, gdy sam ustawiasz przewinięcie i chcesz zmiany w tej samej klatce
    recolor() { readColors(); closeCopy(); last = -1; paint(); }, // wołaj po zmianie kolorów sekcji (np. tryb ciemny)
    destroy() {
      cancelAnimationFrame(raf); raf = 0;
      source.removeEventListener("scroll", wake);
      window.removeEventListener("resize", onResize);
      if (ro) ro.disconnect();
      closeCopy();
      Object.assign(header.style, own);
      if (was === null) { if (!header.getAttribute("style")) header.removeAttribute("style"); }
      else { const t = document.createElement("i"); t.setAttribute("style", was); if (t.style.cssText === header.style.cssText) header.setAttribute("style", was); }
      if (meta) { if (metaWas === null) meta.remove(); else meta.content = metaWas; }
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { headerTint };
```

---

## Animacja 09: Pociągnięcie pędzla pod napisem i ikoną

**Co znajduje się na animacji:** Po najechaniu na link za napisem pojawia się poszarpana plama farby, która rośnie od lewej do prawej. Na linkach jest czarna, a na czarnych przyciskach i ikonach pomarańczowa. W tekstach sekcji tak samo rysuje się cienkie malowane podkreślenie dwóch słów, kiedy sekcja dojedzie na miejsce.

**Jak to jest zrobione:** Plama to jeden rysunek SVG rozciągnięty na szerokość napisu, leżący pod literami. Najechanie zmienia przejściem CSS jego skalę w poziomie i krycie, a punkt zaczepienia jest na lewym brzegu. Podkreślenie jest odsłaniane przycięciem od prawej strony i chowa się po cofnięciu sekcji.

**Gdzie pasuje:** Przyciski, Menu

**Parametry odczytane z oryginału:** Plama: krycie od 0 do 1 i scaleX od 0,23 (napisy) albo 0,5 (ikony) do 1, 0,3 s, cubic-bezier(.25, .74, .22, .99), tak samo przy zjeździe. Rysunek 173 × 22 px, wysokość 22 px, szerokość 100% napisu plus najwyżej 28 px, wysunięty w lewo o najwyżej 14 px. Podkreślenie: wysokość 4 px, clip-path od inset(0 100% 0 0) do inset(0), 0,4 s, cubic-bezier(.55, 0, .1, 1), 200 ms po dojechaniu sekcji do góry okna.

**Gotowy komponent:** `pociagniecie-pedzla.js` (jeden plik, bez zależności).

**Użycie:**

```html
<nav><a href="/kurs" data-brush>Kurs</a> <a href="/cennik" data-brush>Cennik</a></nav>
<a href="/zapis" class="przycisk"><span data-brush>Zapisz się</span></a>
<a href="/poczta" class="ikona" data-brush="icon" aria-label="Poczta"><svg viewBox="0 0 24 24">…</svg></a>
<p>Jedno zdanie <span data-brush-line>robi wrażenie</span>, reszta je niesie.</p>
<script src="pociagniecie-pedzla.js"></script>
<script>brushStroke(document.body, { color: "#E8590C" });</script>
```

**Kod pliku `pociagniecie-pedzla.js`:**

```js
/**
 * Pociągnięcie pędzla
 * Po najechaniu na link, przycisk albo ikonę pod napisem rośnie od lewej poszarpana plama farby, a wybrane słowa w tekście
 * dostają malowane podkreślenie, gdy wjadą w okno.
 *
 * Użycie:
 *   <nav><a href="/kurs" data-brush>Kurs</a> <a href="/cennik" data-brush>Cennik</a></nav>
 *   <a href="/zapis" class="przycisk"><span data-brush>Zapisz się</span></a>
 *   <a href="/poczta" class="ikona" data-brush="icon" aria-label="Poczta"><svg viewBox="0 0 24 24">…</svg></a>
 *   <p>Jedno zdanie <span data-brush-line>robi wrażenie</span>, reszta je niesie.</p>
 *   <script src="pociagniecie-pedzla.js"></script>
 *   <script>brushStroke(document.body, { color: "#E8590C" });</script>
 *
 * Mechanizm: pod literami leży rysunek pociągnięcia z kilkunastu smug włosia, narysowany przez komponent do rozmiaru elementu, więc każde
 * pociągnięcie jest trochę inne, a koniec zawsze tak samo postrzępiony. W spoczynku jest przezroczysty i ściśnięty do 0,23 szerokości
 * (przy ikonie do 0,5). Najazd rozciąga go w 0,3 s od lewego brzegu, zjazd cofa tym samym ruchem. Podkreślenie odsłania się od lewej w 0,4 s.
 *
 * Wymagania i ograniczenia:
 * - data-brush: napis albo ikona, pod którą ma być plama. W przycisku z własnym tłem daj atrybut na napis w środku; najazd liczy się
 *   dla całego przycisku albo linku (najbliższe a, button albo element z data-brush-area).
 * - data-brush="icon": plama nie wystaje poza kwadrat ikony.
 * - data-brush-line: krótka fraza (jedno do trzech słów). Nie łamie się między wierszami, więc na telefonie musi się zmieścić w jednym.
 * - Kolor plamy: opcja color albo zmienna CSS --brush na elemencie lub jego przodku (wygrywa z opcją). Napis ma być czytelny i bez plamy, i na niej.
 *   Gdy trzeba go zmienić, użyj atrybutu data-brushed, który element z plamą ma w czasie najazdu: a[data-brushed]{color:#fff}.
 * - Ekran dotykowy: plama pojawia się pod palcem i gaśnie po puszczeniu. Klawiatura: fokus (:focus-visible) robi to samo co najazd.
 *   Własnej obwódki fokusu nie usuwaj, plama jej nie zastępuje.
 * - Podkreślenie chowa się, gdy fraza wyjedzie z okna dołem, i maluje się od nowa. Opcja once: true zostawia je na stałe.
 * - Przy „ogranicz ruch” w systemie plama pojawia się i znika od razu, a podkreślenia są gotowe od początku.
 *
 * Zależności: brak. Jeden plik.
 */
function brushStroke(root, options) {
  const o = Object.assign(
    {
      color: "#141414", // kolor farby, gdy element nie ma zmiennej --brush
      duration: 300, // czas pociągnięcia w ms
      ease: "cubic-bezier(.25, .74, .22, .99)", // krzywa pociągnięcia
      from: 0.23, // szerokość plamy pod napisem na starcie, 0..1
      fromIcon: 0.5, // to samo pod ikoną
      height: 1.55, // wysokość plamy względem wielkości pisma
      reach: 0.8, // o ile plama wystaje z każdej strony napisu, względem wielkości pisma
      lineHeight: 0.24, // grubość podkreślenia względem wielkości pisma
      lineGap: 0.02, // odstęp podkreślenia od dolnej krawędzi wiersza, względem wielkości pisma
      lineDuration: 400, // czas malowania podkreślenia w ms
      lineEase: "cubic-bezier(.55, 0, .1, 1)", // krzywa podkreślenia
      lineDelay: 200, // ile ms po wjechaniu w okno zacząć malować
      lineEdge: 0.15, // jaka część okna u dołu jeszcze się nie liczy (0,15 = fraza musi wjechać na 15% wysokości)
      once: false, // true = podkreślenie raz namalowane zostaje
      seed: 1, // inny numer = inne kształty pociągnięć
    },
    options || {}
  );

  if (!root) { console.warn("brushStroke: nie podano elementu."); return null; }
  const all = (q) => [...(root.matches && root.matches(q) ? [root] : []), ...root.querySelectorAll(q)];
  const marks = all("[data-brush]"), lines = all("[data-brush-line]");
  if (!marks.length && !lines.length) { console.warn("brushStroke: nie ma elementów z atrybutem data-brush ani data-brush-line."); return null; }
  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  let sheet = document.getElementById("brs-style");
  if (!sheet) {
    const st = sheet = document.createElement("style");
    st.id = "brs-style";
    st.textContent = `:where([data-brush]){position:relative;isolation:isolate}
:where([data-brush=icon]){overflow:hidden}
:where([data-brush-line]){position:relative;display:inline-block;white-space:nowrap;isolation:isolate}
:where(brs-ink){position:absolute;z-index:-1;pointer-events:none;display:block}
:where(brs-ink)>:where(svg){position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;display:block}`;
    document.head.insertBefore(st, document.head.firstChild); // na początku <head>, przed stylami strony
  }
  sheet.dataset.uses = String((Number(sheet.dataset.uses) || 0) + 1);

  // ---------- pędzel ----------
  const dice = (n) => { let s = (n * 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // Smuga włosia od x0 do x1: środek y, połowa grubości h; chudnie na obu końcach, brzeg lekko drży.
  const bristle = (R, x0, x1, y, h, bend, thinTail) => {
    const n = Math.max(5, Math.round((x1 - x0) / (h * 3.2 + 2))), up = [], down = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t;
      const start = Math.min(1, 0.35 + t * n * 0.4), tail = t > 1 - thinTail ? Math.pow((1 - t) / thinTail, 0.7) : 1;
      const w = h * start * (0.12 + 0.88 * tail), c = y + bend(x);
      up.push([x, c - w * (0.82 + R() * 0.36)]); down.unshift([x + (R() - 0.5) * h * 0.8, c + w * (0.82 + R() * 0.36)]);
    }
    return "M" + up.concat(down).map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z";
  };
  // Pociągnięcie W × H px: gęsty środek z nachodzących smug, z prawej każda kończy się gdzie indziej, z lewej zaokrąglony początek.
  function strokePath(W, H, seed) {
    const R = dice(seed), n = 11, out = [], tail = Math.min(W * 0.3, H * 1.6), lift = H * (0.07 + R() * 0.05), wave = R() * 6;
    const bend = (x) => lift * (0.5 - x / W) * 1.6 + Math.sin(x / (H * 1.7) + wave) * H * 0.018;
    for (let i = 0; i < n; i++) {
      const v = (i + 0.5) / n, round = 1 - Math.sqrt(Math.max(0, 1 - Math.pow(v * 2 - 1, 2)));
      const x0 = round * H * 0.42 + R() * H * 0.12;
      const x1 = W - tail * (R() * R() * 0.95) - (i % 4 === 2 ? tail * 0.45 : 0) - round * H * 0.35;
      out.push(bristle(R, x0, Math.max(x0 + H * 0.3, x1), H * (0.1 + v * 0.8), (H / n) * (0.62 + R() * 0.3), bend, Math.min(0.55, (H * 1.3) / Math.max(1, x1 - x0))));
    }
    for (let i = 0; i < 4; i++) { // pojedyncze włoski, które uciekły poza plamę
      const x0 = W * (0.3 + R() * 0.35), len = H * (0.7 + R() * 1.6), y = i % 2 ? H * (0.95 + R() * 0.05) : H * (0.03 + R() * 0.04);
      out.push(bristle(R, x0, Math.min(W, x0 + len), y, H * 0.022, bend, 0.6));
    }
    return out.join("");
  }
  // Podkreślenie: dwie smugi, grubsza i cieńsza, schodzące się na końcu w kilka włosków.
  function linePath(W, H, seed) {
    const R = dice(seed), sag = H * (0.16 + R() * 0.1), bend = (x) => Math.sin((x / W) * Math.PI) * sag * (seed % 2 ? 1 : -1);
    return [
      bristle(R, R() * H * 0.3, W - R() * H * 0.8, H * 0.42, H * 0.2, bend, 0.35),
      bristle(R, H * (0.4 + R()), W * (0.8 + R() * 0.12), H * 0.62, H * 0.15, bend, 0.45),
      bristle(R, W * (0.45 + R() * 0.15), W, H * 0.3, H * 0.07, bend, 0.6),
      bristle(R, W * (0.12 + R() * 0.2), W * (0.6 + R() * 0.2), H * 0.86, H * 0.05, bend, 0.6),
    ].join("");
  }

  const NS = "http://www.w3.org/2000/svg";
  const color = (e) => getComputedStyle(e).getPropertyValue("--brush").trim() || o.color;
  const make = (host, kind, i) => {
    const ink = document.createElement("brs-ink"), svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path");
    ink.setAttribute("aria-hidden", "true"); svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("focusable", "false");
    svg.append(path); ink.append(svg); host.prepend(ink);
    return { host, kind, ink, svg, path, seed: o.seed * 97 + i * 31 + (kind === "line" ? 500 : 0), on: false, w: 0, h: 0 };
  };
  const was = [...marks, ...lines].map((e) => [e, e.getAttribute("style")]);
  const inks = marks.map((e, i) => make(e, e.getAttribute("data-brush") === "icon" ? "icon" : "text", i));
  const unders = lines.map((e, i) => make(e, "line", i));

  // ---------- rozmiar i stan ----------
  function fit(k) {
    const W = k.host.offsetWidth, H = k.host.offsetHeight, fs = parseFloat(getComputedStyle(k.host).fontSize) || 16;
    if (!W || !H) return;
    let w, h, x, y;
    if (k.kind === "icon") { w = W * 1.04; h = H * 0.72; x = -W * 0.02; y = (H - h) / 2; }
    else if (k.kind === "text") { const r = fs * o.reach; w = W + r * 2; h = fs * o.height; x = -r * 0.75; // z prawej więcej, bo tam wychodzą włoski
       y = (H - h) / 2; }
    else { w = W + fs * 0.16; h = fs * o.lineHeight; x = -fs * 0.08; y = H * 0.5 + fs * 0.42 + fs * o.lineGap; }
    Object.assign(k.ink.style, { left: x.toFixed(1) + "px", top: y.toFixed(1) + "px", width: w.toFixed(1) + "px", height: h.toFixed(1) + "px", margin: "0", maxWidth: "none" });
    if (Math.abs(w - k.w) > 0.5 || Math.abs(h - k.h) > 0.5) {
      k.w = w; k.h = h;
      k.svg.setAttribute("viewBox", `0 0 ${w.toFixed(1)} ${h.toFixed(1)}`);
      k.path.setAttribute("d", k.kind === "line" ? linePath(w, h, k.seed) : strokePath(w, h, k.seed));
    }
    k.path.style.fill = color(k.host); k.path.style.transition = "none";
  }
  function paint(k, now) {
    const s = k.ink.style;
    if (k.kind === "line") {
      s.transition = reduce || now ? "none" : `clip-path ${o.lineDuration}ms ${o.lineEase}`;
      s.clipPath = k.on ? "inset(-60% -2% -60% -2%)" : "inset(-60% 102% -60% -2%)";
    } else {
      s.transition = reduce || now ? "none" : `transform ${o.duration}ms ${o.ease}, opacity ${o.duration}ms ${o.ease}`;
      s.transformOrigin = "0 50%";
      s.transform = `scaleX(${k.on ? 1 : k.kind === "icon" ? o.fromIcon : o.from})`;
      s.opacity = k.on ? "1" : "0";
    }
  }
  const setOn = (k, on) => { if (k.on === on) return; k.on = on; k.host.toggleAttribute("data-brushed", on); paint(k); };
  [...inks, ...unders].forEach((k) => { fit(k); if (reduce && k.kind === "line") { k.on = true; } paint(k, true); });

  // ---------- najazd, palec, klawiatura ----------
  const off = [];
  const listen = (t, n, f, opt) => { t.addEventListener(n, f, opt); off.push(() => t.removeEventListener(n, f, opt)); };
  inks.forEach((k) => {
    const area = k.host.closest("a,button,summary,label,[data-brush-area]") || k.host;
    const st = { mouse: false, finger: null, focus: false, since: 0, timer: 0 };
    const update = () => {
      const on = st.mouse || st.finger !== null || st.focus;
      clearTimeout(st.timer);
      if (on) { if (!k.on) st.since = performance.now(); fitColor(k); setOn(k, true); return; }
      // krótkie stuknięcie palcem też ma pokazać całe pociągnięcie
      const left = st.touch ? o.duration + 60 - (performance.now() - st.since) : 0;
      if (left > 0) st.timer = setTimeout(() => setOn(k, false), left); else setOn(k, false);
    };
    listen(area, "pointerenter", (e) => { if (e.pointerType !== "touch") { st.touch = false; st.mouse = true; update(); } });
    listen(area, "pointerleave", (e) => { if (e.pointerType !== "touch") { st.mouse = false; update(); } });
    listen(area, "pointerdown", (e) => { if (e.pointerType === "touch") { st.touch = true; st.finger = e.pointerId; update(); } }, { passive: true });
    const lift = (e) => { if (st.finger === e.pointerId) { st.finger = null; update(); } };
    listen(window, "pointerup", lift); listen(window, "pointercancel", lift);
    listen(area, "focusin", (e) => { st.focus = e.target.matches(":focus-visible"); update(); });
    listen(area, "focusout", () => { st.focus = false; update(); });
    off.push(() => clearTimeout(st.timer));
  });
  const fitColor = (k) => { k.path.style.fill = color(k.host); };

  // ---------- podkreślenia przy wjeździe w okno ----------
  const io = !reduce && unders.length && "IntersectionObserver" in window
    ? new IntersectionObserver((en) => en.forEach((e) => {
        const k = unders.find((u) => u.host === e.target);
        clearTimeout(k.timer);
        if (e.isIntersecting && e.intersectionRatio > 0.95) k.timer = setTimeout(() => setOn(k, true), o.lineDelay);
        else if (!o.once && e.rootBounds && e.boundingClientRect.bottom > e.rootBounds.bottom) setOn(k, false); // fraza wróciła pod dolną krawędź
      }), { rootMargin: `0px 0px -${Math.round(o.lineEdge * 100)}% 0px`, threshold: [0, 0.96] })
    : null;
  if (io) unders.forEach((k) => io.observe(k.host)); else unders.forEach((k) => setOn(k, true));

  const refit = () => [...inks, ...unders].forEach(fit);
  const ro = "ResizeObserver" in window ? new ResizeObserver((en) => en.forEach((e) => { const k = [...inks, ...unders].find((x) => x.host === e.target); if (k) fit(k); })) : null;
  if (ro) [...marks, ...lines].forEach((e) => ro.observe(e));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (sheet.isConnected) refit(); });

  const pick = (e) => [...inks, ...unders].filter((k) => k.host === e || (e.contains && e.contains(k.host)));
  return {
    show(e) { pick(e).forEach((k) => setOn(k, true)); }, // plama albo podkreślenie z kodu (np. aktywna pozycja menu)
    hide(e) { pick(e).forEach((k) => { clearTimeout(k.timer); setOn(k, false); }); },
    refresh: refit, // wołaj po zmianie napisów, kroju albo zmiennej --brush
    destroy() {
      off.forEach((f) => f()); if (io) io.disconnect(); if (ro) ro.disconnect();
      [...inks, ...unders].forEach((k) => { clearTimeout(k.timer); k.ink.remove(); k.host.removeAttribute("data-brushed"); });
      was.forEach(([e, s]) => { if (s === null && !e.getAttribute("style")) e.removeAttribute("style"); });
      const uses = Number(sheet.dataset.uses) - 1;
      if (uses > 0) sheet.dataset.uses = String(uses); else sheet.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { brushStroke };
```

---

## Animacja 10: Kafle wjeżdżają schodkami i odwracają się na drugą stronę

**Co znajduje się na animacji:** Cztery czarne kafle w sekcji Centralize wjeżdżają razem z przewijaniem. Każdy startuje niżej i węższy, a po drodze rozszerza się i dogania swoje miejsce, więc na moment tworzą schodki. Gdy układ stoi, kafel pod kursorem obraca się jak karta i pokazuje opis na odwrocie.

**Jak to jest zrobione:** Skrypt liczy, jak daleko sekcja dojechała, i dla każdego kafla z osobna wyznacza przesunięcie w dół oraz obrót wokół pionowej osi. Kolejne kafle ruszają później i ruch jest wygładzany. Odwracanie to zwykłe przejście CSS: przód i tył leżą na sobie, a tył jest od początku obrócony o 180 stopni.

**Gdzie pasuje:** Karty i listy, Przewijanie

**Parametry odczytane z oryginału:** Start: translateY 100, 180, 180 i 200 px oraz rotateY 75°, koniec: 0. Postęp liczony na drodze 2/3 wysokości okna, opóźnienia kolejnych kafli 0,1, 0,3, 0,6 i 0,6 postępu, wygładzanie 0,1 na klatkę 16 ms. Przy wjeździe nie widać perspektywy: kafel tylko się zwęża (na nagraniu od ok. 65% szerokości), bo perspective: 1000px działa dopiero na jego wnętrze. Odwracanie: rotateY 180° w 0,8 s, cubic-bezier(.55, 0, .1, 1), ze skrótem perspektywicznym. Kafel 217 × 256 px, odstęp 20 px.

**Gotowy komponent:** `kafle-wstaja-z-obrotu.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section>
  <ul id="kafle" style="display:grid;grid-template-columns:1fr 1fr;gap:20px;list-style:none;margin:0;padding:0">
    <li style="height:256px"><div style="background:#141414;color:#fff;padding:20px">Przód</div><div style="background:#141414;color:#fff;padding:20px">Opis na odwrocie</div></li>
    <li style="height:256px"><div style="background:#141414;color:#fff;padding:20px">Przód</div><div style="background:#141414;color:#fff;padding:20px">Opis na odwrocie</div></li>
  </ul>
</section>
<script src="kafle-wstaja-z-obrotu.js"></script>
<script>risingTiles(document.getElementById("kafle"));</script>
```

**Kod pliku `kafle-wstaja-z-obrotu.js`:**

```js
/**
 * Kafle wjeżdżają schodkami i odwracają się na drugą stronę
 * Przy przewijaniu każdy kafel startuje niżej i węższy, a po drodze rozszerza się i dogania swoje miejsce.
 * Gdy układ stoi, kafel pod kursorem obraca się jak karta i pokazuje odwrót.
 *
 * Użycie:
 *   <section>
 *     <ul id="kafle" style="display:grid;grid-template-columns:1fr 1fr;gap:20px;list-style:none;margin:0;padding:0">
 *       <li style="height:256px"><div style="background:#141414;color:#fff;padding:20px">Przód</div><div style="background:#141414;color:#fff;padding:20px">Opis na odwrocie</div></li>
 *       <li style="height:256px"><div style="background:#141414;color:#fff;padding:20px">Przód</div><div style="background:#141414;color:#fff;padding:20px">Opis na odwrocie</div></li>
 *     </ul>
 *   </section>
 *   <script src="kafle-wstaja-z-obrotu.js"></script>
 *   <script>risingTiles(document.getElementById("kafle"));</script>
 *
 * Mechanizm: postęp p rośnie od 0 do 1, gdy górna krawędź sekcji jedzie od 2/3 wysokości okna do jego góry. Każdy kafel ma
 * własne opóźnienie: q = (p − opóźnienie) / (1 − opóźnienie), a z niego przesunięcie w dół i obrót 75° wokół pionowej osi, oba
 * do zera, dociągane po 0,1 na klatkę. Ten obrót NIE ma perspektywy: kafel tylko się zwęża. Perspektywa 1000 px stoi na kaflu
 * i działa wyłącznie na jego wnętrze, więc skrót widać dopiero przy odwracaniu (180° w 0,8 s).
 *
 * Wymagania i ograniczenia:
 * - Kafel to bezpośrednie dziecko listy i ma w środku dokładnie dwa elementy: przód i odwrót. Tło, kolor i odstępy dajesz im,
 *   nie kaflowi. Obie strony mają tę samą wielkość; bez podanej wysokości kafel jest tak wysoki jak dłuższa strona.
 * - Komponent wkłada obie strony we własny element <rtl-inner>, więc reguły w rodzaju „li > div” przestaną je łapać. Nadaj im klasy.
 *   destroy() oddaje pierwotny układ.
 * - Postęp liczy się od najbliższej <section> nad listą (albo od elementu z opcji track). Sekcja powinna mieć wysokość zbliżoną do
 *   okna, inaczej kafle ułożą się, zanim je widać.
 * - Pierwsze cztery kafle biorą kolejne wartości z shift i delay, następne powtarzają je od początku.
 * - Mysz odwraca kafel samym najazdem. Na dotyku stuknięcie odwraca, drugie stuknięcie (albo stuknięcie innego kafla) wraca.
 *   Z klawiatury Tab i Enter albo spacja; stan jest w aria-pressed. Linki i przyciski na odwrocie działają i nie odwracają kafla.
 * - Przy „ogranicz ruch” kafle stoją od razu na miejscach, a strona zmienia się bez obrotu.
 * - Komponent nie przechwytuje kółka myszy i niczego sam nie przewija.
 *
 * Zależności: brak. Jeden plik.
 */
function risingTiles(root, options) {
  const o = Object.assign(
    {
      scroller: null, // przewijany element; null = okno przeglądarki
      track: null, // element, którego góra steruje wjazdem; null = najbliższa <section> albo sama lista
      distance: 2 / 3, // długość drogi wjazdu w wysokościach okna
      shift: [100, 180, 180, 200], // o ile px niżej startują kolejne kafle
      angle: 75, // obrót na starcie w stopniach (75 = kafel ma 26% szerokości)
      delay: [0.1, 0.3, 0.6, 0.6], // od którego miejsca drogi rusza kolejny kafel (0..1)
      smooth: 0.1, // dociąganie na klatkę 16 ms; 1 = równo z przewijaniem
      perspective: 1000, // głębia odwracania w px
      flipTime: 800, // czas odwracania w ms
      flipEasing: "cubic-bezier(.55,0,.1,1)", // krzywa odwracania
      hover: true, // odwracanie najazdem myszy; false = tylko kliknięciem
      single: true, // stuknięcie w kafel zamyka poprzedni
      onFlip: null, // (numer kafla, czy widać odwrót)
    },
    options || {}
  );
  if (!root) { console.warn("risingTiles: nie podano listy kafli."); return null; }
  const all = Array.from(root.children).filter((c) => !/^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName));
  const tiles = all.filter((c) => c.children.length === 2);
  if (!tiles.length || tiles.length < all.length) console.warn("risingTiles: kafel potrzebuje dokładnie dwóch elementów w środku (przód i odwrót). Pominięto " + (all.length - tiles.length) + " z " + all.length + ".");
  if (!tiles.length) return null;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let sheet = document.getElementById("rtl-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "rtl-style";
    sheet.textContent = `:where(.rtl-tile){display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr)}
:where(rtl-inner){cursor:pointer;-webkit-tap-highlight-color:transparent}
:where(rtl-inner:focus-visible){outline:3px solid currentColor;outline-offset:4px}
:where(.rtl-face){box-sizing:border-box;margin:0}`;
    document.head.insertBefore(sheet, document.head.firstChild); // na początku <head>, przed stylami strony
  }
  sheet.dataset.uses = String((Number(sheet.dataset.uses) || 0) + 1); // styl znika z ostatnim destroy()

  const track = o.track || root.closest("section") || root;
  const before = [];
  const keep = (e) => before.push([e, ["class", "style", "aria-hidden", "inert"].map((n) => [n, e.getAttribute(n)])]);
  const set = tiles.map((tile, i) => {
    const [front, back] = tile.children;
    [tile, front, back].forEach(keep);
    const inner = document.createElement("rtl-inner"), next = [front.nextSibling, back.nextSibling]; // sąsiedzi do odtworzenia układu w destroy()
    tile.insertBefore(inner, front);
    inner.append(front, back);
    tile.classList.add("rtl-tile");
    // transition: none, bo reguła strony *{transition:all .3s} opóźniałaby kafel względem przewijania
    Object.assign(tile.style, { perspective: o.perspective + "px", transition: "none" });
    Object.assign(inner.style, { display: "grid", gridTemplate: "minmax(0,1fr) / minmax(0,1fr)", position: "relative", minWidth: "0", transformStyle: "preserve-3d", transition: "none" });
    [front, back].forEach((f, k) => {
      f.classList.add("rtl-face");
      Object.assign(f.style, { gridArea: "1 / 1", minWidth: "0", backfaceVisibility: "hidden", webkitBackfaceVisibility: "hidden", transition: "none", transform: k ? "rotateY(180deg)" : "rotateY(0deg)" });
    });
    inner.setAttribute("role", "button");
    inner.tabIndex = 0;
    return { tile, inner, front, back, next, i, pinned: false, over: false, shown: false, cur: 0 };
  });

  // ---------- odwracanie ----------
  function apply(t, now) {
    const on = t.pinned || t.over;
    t.inner.setAttribute("aria-pressed", String(t.pinned));
    if (on === t.shown && !now) return;
    const changed = on !== t.shown;
    t.shown = on;
    t.inner.style.transition = reduce || now ? "none" : `transform ${o.flipTime}ms ${o.flipEasing}`;
    t.inner.style.transform = on ? "rotateY(180deg)" : "rotateY(0deg)";
    // niewidoczna strona znika z czytnika ekranu i z kolejności Tab
    const hide = on ? t.front : t.back, seen = on ? t.back : t.front;
    hide.setAttribute("aria-hidden", "true"); hide.setAttribute("inert", "");
    seen.removeAttribute("aria-hidden"); seen.removeAttribute("inert");
    if (changed && o.onFlip) o.onFlip(t.i, on);
  }
  const flip = (t, on) => {
    if (on && o.single) set.forEach((x) => { if (x !== t && x.pinned) { x.pinned = false; apply(x); } });
    t.pinned = on; apply(t);
  };
  const own = (e, t) => { const a = e.target.closest && e.target.closest("a,button,input,select,textarea,label"); return a && t.inner.contains(a); };
  let mouse = false; // ostatnie wciśnięcie było myszą
  const offs = [];
  const on = (e, n, f, opt) => { e.addEventListener(n, f, opt); offs.push(() => e.removeEventListener(n, f, opt)); };
  set.forEach((t) => {
    on(t.tile, "pointerenter", (e) => { if (o.hover && e.pointerType === "mouse") { t.over = true; apply(t); } });
    on(t.tile, "pointerleave", (e) => { if (t.over) { t.over = false; apply(t); } });
    on(t.tile, "pointerdown", (e) => { mouse = e.pointerType === "mouse"; }, { passive: true });
    on(t.inner, "click", (e) => {
      if (own(e, t)) return;
      if (e.detail > 0 && mouse && o.hover) return; // pod myszą rządzi najazd
      flip(t, !t.pinned);
    });
    on(t.inner, "keydown", (e) => {
      if (e.target !== t.inner) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!e.repeat) flip(t, !t.pinned); }
      else if (e.key === "Escape" && t.pinned) flip(t, false);
    });
    apply(t, true);
  });

  // ---------- wjazd ----------
  let manual = null, raf = 0, last = 0, inView = true, first = true, dead = false;
  const progress = () => {
    if (manual !== null) return manual;
    const sc = o.scroller, vh = sc ? sc.clientHeight : window.innerHeight, H = vh * o.distance;
    if (!H) return 1;
    const top = track.getBoundingClientRect().top - (sc ? sc.getBoundingClientRect().top + sc.clientTop : 0);
    return 1 - Math.max(0, Math.min(H, top)) / H;
  };
  const paint = (t) => {
    const k = 1 - t.cur;
    t.tile.style.transform = k < 1e-4 ? "none" : `translateY(${(k * o.shift[t.i % o.shift.length]).toFixed(2)}px) rotateY(${(k * o.angle).toFixed(3)}deg)`;
  };
  function frame(now) {
    raf = -1;
    const p = progress(), dt = last ? Math.min(64, now - last) : 16;
    last = now;
    let moving = false;
    set.forEach((t) => {
      const d = o.delay[t.i % o.delay.length], q = p > d ? (p - d) / (1 - d) : 0;
      const g = first || manual !== null ? 1 : 1 - Math.pow(1 - Math.min(0.9999, o.smooth), dt / 16);
      t.cur += (q - t.cur) * g;
      if (Math.abs(q - t.cur) < 5e-4) t.cur = q; else moving = true;
      paint(t);
    });
    first = false; raf = 0;
    if (moving) wake(); else last = 0;
  }
  function wake() { if (!raf && !dead && !reduce && inView && !document.hidden) raf = requestAnimationFrame(frame); }

  let io = null;
  if (!reduce) {
    on(o.scroller || window, "scroll", wake, { passive: true });
    on(window, "resize", wake);
    on(document, "visibilitychange", wake);
    if ("IntersectionObserver" in window) { // obserwujemy sekcję, bo same kafle są przesunięte
      io = new IntersectionObserver((en) => { inView = en[en.length - 1].isIntersecting; wake(); }, { root: o.scroller || null, rootMargin: "25% 0px" });
      io.observe(track);
    }
    frame(performance.now());
  }

  return {
    flip(i, state) { const t = set[i]; if (t) flip(t, state === undefined ? !t.pinned : !!state); }, // odwraca kafel z kodu
    // p 0..1 ustawia wjazd bez przewijania; null wraca do przewijania
    setProgress(p) { manual = p === null || p === undefined ? null : Math.max(0, Math.min(1, Number(p) || 0)); if (!reduce) { cancelAnimationFrame(raf); frame(performance.now()); } },
    set(next) { Object.assign(o, next); if (!reduce) { set.forEach(paint); wake(); } }, // np. set({ shift: [60, 100, 100, 120] })
    destroy() {
      dead = true; cancelAnimationFrame(raf);
      offs.forEach((f) => f());
      if (io) io.disconnect();
      set.forEach((t) => { t.tile.insertBefore(t.back, t.next[1]); t.tile.insertBefore(t.front, t.next[0]); t.inner.remove(); });
      before.forEach(([e, list]) => list.forEach(([n, v]) => { if (v === null) { e.getAttribute(n); e.removeAttribute(n); } else e.setAttribute(n, v); }));
      const uses = Number(sheet.dataset.uses) - 1;
      if (uses > 0) sheet.dataset.uses = String(uses); else sheet.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { risingTiles };
```

---

## Animacja 11: Rysunki podrygują jak w starej kreskówce

**Co znajduje się na animacji:** Odręczna gwiazdka przy słowie Centralize, dwie iskry przy Hey Creatives i strzałka wskazująca przycisk nigdy nie stoją w miejscu. Co ułamek sekundy przeskakują między trzema pochyleniami, bez płynnego przejścia, jak rysunek z trzech klatek.

**Jak to jest zrobione:** Zwykła animacja CSS ze skokową krzywą: rysunek ma trzy kąty i trzyma każdy z nich przez jedną trzecią cyklu. Część rysunków odtwarza ten sam cykl od tyłu, więc dwie iskry obok siebie ruszają się inaczej. Osobnego komponentu nie ma: zrób trzy kopie rysunku obrócone o 0, −5 i −10 stopni i pokazuj je na zmianę ok. 6,7 raza na sekundę.

**Gdzie pasuje:** Ilustracje i ikony, Napisy

**Parametry odczytane z oryginału:** Kąty 0°, −5° i −10°, cykl 0,45 s, krzywa step-end, czyli zmiana co 0,15 s, bez końca. Druga wersja z animation-direction: reverse. Obrót wokół środka rysunku. Gwiazdka ma ok. 91 × 87 px, strzałka 89 × 35 px, iskry 64 × 94 px i 45 × 67 px razem z obrotem.

**Gotowego komponentu nie ma.** Zbuduj tę animację od zera według opisu i parametrów powyżej.

---

## Animacja 12: Taśma zdjęć, która zatrzymuje się na wybranej osobie

**Co znajduje się na animacji:** Na dole sekcji Audience Support kwadratowe zdjęcia suną powoli w prawo bez końca. Po najechaniu na jedno taśma staje, pozostałe zdjęcia bledną prawie do tła, a na wybranym pojawiają się dwie malowane plakietki: czarna z imieniem i pomarańczowa z rolą. Po zjechaniu wszystko wraca i taśma rusza dalej.

**Jak to jest zrobione:** Dwie takie same grupy zdjęć jadą obok siebie jedną animacją CSS, więc pętla nie ma szwu. Zatrzymanie i wygaszanie robi sam CSS: selektor :has sprawdza, czy któreś zdjęcie jest pod kursorem, wstrzymuje animację i zmienia krycie reszty. Plakietki leżą na zdjęciu przez cały czas i tylko zmieniają krycie.

**Gdzie pasuje:** Karty i listy

**Parametry odczytane z oryginału:** Grupa 10 zdjęć 160 × 160 px z odstępem 20 px, przesunięcie od −100% do 0 w 50 s, ruch liniowy, czyli 36 px na sekundę. Krycie pozostałych zdjęć 10%, krycie plakietek od 0 do 100%, oba 0,3 s, cubic-bezier(.25, .74, .22, .99). Plakietka z imieniem wystaje 10 px w lewo u góry, z rolą 8 px w prawo na dole.

**Gotowy komponent:** `tasma-z-wygaszaniem.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div id="tasma">
  <div class="osoba"><img src="1.jpg" alt="Imię Nazwisko"><b data-label="name">Imię Nazwisko</b><i data-label="role">Rola</i></div>
  <div class="osoba"><img src="2.jpg" alt="Imię Nazwisko"><b data-label="name">Imię Nazwisko</b><i data-label="role">Rola</i></div>
  <div class="osoba"><img src="3.jpg" alt="Imię Nazwisko"><b data-label="name">Imię Nazwisko</b><i data-label="role">Rola</i></div>
</div>
<script src="tasma-z-wygaszaniem.js"></script>
<script>focusMarquee(document.getElementById("tasma"));</script>
```

**Kod pliku `tasma-z-wygaszaniem.js`:**

```js
/**
 * Taśma zdjęć, która zatrzymuje się na wybranej osobie
 * Zdjęcia suną powoli w bok bez końca. Po najechaniu na jedno taśma staje, pozostałe bledną prawie do tła,
 * a na wybranym pojawiają się plakietki. Po zjechaniu wszystko wraca i taśma rusza dalej.
 *
 * Użycie:
 *   <div id="tasma">
 *     <div class="osoba"><img src="1.jpg" alt="Imię Nazwisko"><b data-label="name">Imię Nazwisko</b><i data-label="role">Rola</i></div>
 *     <div class="osoba"><img src="2.jpg" alt="Imię Nazwisko"><b data-label="name">Imię Nazwisko</b><i data-label="role">Rola</i></div>
 *     <div class="osoba"><img src="3.jpg" alt="Imię Nazwisko"><b data-label="name">Imię Nazwisko</b><i data-label="role">Rola</i></div>
 *   </div>
 *   <script src="tasma-z-wygaszaniem.js"></script>
 *   <script>focusMarquee(document.getElementById("tasma"));</script>
 *
 * Mechanizm: karty leżą w kilku takich samych grupach obok siebie, a całość jedzie ruchem liniowym o szerokość jednej grupy,
 * więc pętla nie ma szwu. Grup jest tyle, ile trzeba do zakrycia pojemnika (najmniej dwie), dlatego działa każda liczba kart.
 * Wybranie karty wstrzymuje ruch w miejscu, resztę wygasza do 10%, a elementy z atrybutem data-label pokazuje na wybranej, oba w 0,3 s.
 *
 * Wymagania i ograniczenia:
 * - Karta to bezpośrednie dziecko pojemnika. Domyślnie 160 × 160 px, zmienisz to regułą CSS na jej klasie (width, height).
 *   Zdjęcie w środku wypełnia kartę. Wszystkie karty mają tę samą szerokość.
 * - Plakietki dostają tylko położenie: data-label="name" 10 px za lewym brzegiem u góry, data-label="role" 8 px za prawym na dole.
 *   Tło, krój i kolor nadajesz sam. Zanim komponent ruszy, plakietki są widoczne (strona bez JavaScriptu pokazuje podpisy).
 * - Komponent przekłada karty do własnych elementów <tsw-track>, <tsw-group> i <tsw-item>, więc reguły w rodzaju „#tasma > div”
 *   przestaną działać. Używaj klasy karty. destroy() oddaje pierwotny układ.
 * - Kopie kart mają aria-hidden i nie łapią fokusu. Identyfikatory (id) w kopiach są usuwane. Zdarzenia dodane do kart w JavaScripcie
 *   nie działają na kopiach: słuchaj na pojemniku albo użyj opcji onSelect.
 * - Klawiatura: Tab przechodzi po kartach, fokus działa jak najazd (taśma sama dowozi kartę w pole widzenia), Escape puszcza.
 * - Dotyk: dotknięcie zdjęcia wybiera osobę, drugie dotknięcie albo dotknięcie tła puszcza taśmę. Gdy karta jest linkiem, pierwsze
 *   dotknięcie wybiera, a drugie otwiera link.
 * - Na wąskim ekranie (do mobileBreakpoint) taśma ma dwa rzędy, drugi przesunięty o 50 px.
 * - Przy „ogranicz ruch” taśma stoi, a karty przewija się palcem w bok. Wybieranie działa.
 *
 * Zależności: brak. Jeden plik.
 */
function focusMarquee(root, options) {
  const o = Object.assign(
    {
      speed: 36, // px na sekundę
      direction: 1, // 1 = w prawo, -1 = w lewo
      gap: 20, // odstęp między kartami w px
      dim: 0.1, // krycie pozostałych kart, gdy jedna jest wybrana
      fadeTime: 300, // czas wygaszania i plakietek w ms
      fadeEasing: "cubic-bezier(.25,.74,.22,.99)",
      rows: 1, // liczba rzędów
      mobileRows: 2, // liczba rzędów na wąskim ekranie
      mobileGap: 10, // odstęp na wąskim ekranie w px
      mobileBreakpoint: 767, // do tej szerokości okna (px) wariant telefonu
      rowShift: -50, // przesunięcie co drugiego rzędu w px (na szerokim ekranie z jednym rzędem nic nie zmienia)
      onSelect: null, // (numer karty albo -1)
    },
    options || {}
  );
  if (!root) { console.warn("focusMarquee: nie podano pojemnika."); return null; }
  const cards = Array.from(root.children).filter((c) => !/^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName));
  if (!cards.length) { console.warn("focusMarquee: pojemnik nie ma żadnej karty jako bezpośredniego dziecka."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let sheet = document.getElementById("tsw-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "tsw-style";
    sheet.textContent = `:where(.tsw-root){position:relative;overflow-x:clip}
:where(tsw-track){display:flex;will-change:transform}
:where(tsw-group){display:grid;flex:none}
:where(tsw-item){display:block;position:relative}
:where(.tsw-card){display:block;position:relative;box-sizing:border-box;width:160px;height:160px;cursor:pointer;-webkit-tap-highlight-color:transparent}
:where(.tsw-card:focus-visible){outline:3px solid currentColor;outline-offset:3px}
:where(.tsw-card img,.tsw-card canvas,.tsw-card picture){display:block;width:100%;height:100%;max-width:none;object-fit:cover}
:where(.tsw-card [data-label]){position:absolute;z-index:1;white-space:nowrap;pointer-events:none}
:where(.tsw-card [data-label=name]){left:-10px;top:10px}
:where(.tsw-card [data-label=role]){right:-8px;bottom:13px}`;
    document.head.insertBefore(sheet, document.head.firstChild); // na początku <head>, przed stylami strony
  }
  sheet.dataset.uses = String((Number(sheet.dataset.uses) || 0) + 1); // styl znika z ostatnim destroy()

  // ---------- budowa ----------
  const before = [root, ...cards, ...cards.flatMap((c) => Array.from(c.querySelectorAll("[data-label],img,canvas,video")))].map((e) => [e, ["class", "style", "tabindex"].map((n) => [n, e.getAttribute(n)])]);
  const nodes = Array.from(root.childNodes); // z odstępami, żeby destroy() oddało ten sam HTML
  const canFocus = (c) => c.matches("a[href],button,input,[tabindex]") || c.querySelector("a[href],button,input,[tabindex]");
  root.classList.add("tsw-root");
  cards.forEach((c) => { c.classList.add("tsw-card"); if (!canFocus(c)) c.tabIndex = 0;
    // inline, bo częsta reguła strony img{height:auto} zostawiałaby pod zdjęciem pusty pas
    c.querySelectorAll("img,canvas,video").forEach((m) => { if (!m.closest("[data-label]")) { m.style.width = "100%"; m.style.height = "100%"; } });
  });
  const track = document.createElement("tsw-track");
  // szerokość 0 z minimum 100%: zdjęcia nie rozpychają pojemnika, gdy ten leży w gridzie albo flexie
  Object.assign(track.style, { transition: "none", width: "0", minWidth: "100%", maxWidth: "none" });
  root.append(track);
  const copyCanvas = (from, to) => { const a = from.querySelectorAll("canvas"); to.querySelectorAll("canvas").forEach((c, i) => c.getContext("2d").drawImage(a[i], 0, 0)); }; // cloneNode oddaje puste płótno
  const labels = (item) => item.querySelectorAll("[data-label]");
  let items = [], picked = null, W = 0, G = 0, groups = 0, key = "", anim = null, inView = true, dead = false;

  const wrap = (card, i) => {
    const it = document.createElement("tsw-item");
    it.style.transition = "none"; it.style.opacity = "1";
    it._i = i; it.append(card);
    labels(it).forEach((l) => { l.style.transition = "none"; l.style.opacity = "0"; });
    return it;
  };
  const clone = (i) => {
    const c = cards[i].cloneNode(true);
    copyCanvas(cards[i], c);
    [c, ...c.querySelectorAll("*")].forEach((e) => { e.removeAttribute("id"); if (e.matches("a[href],button,input,select,textarea,[tabindex]")) e.tabIndex = -1; });
    return wrap(c, i);
  };

  function build() {
    if (dead) return;
    W = root.clientWidth;
    if (!W) return;
    const small = window.innerWidth <= o.mobileBreakpoint, rows = Math.max(1, reduce ? 1 : small ? o.mobileRows : o.rows), gap = small ? o.mobileGap : o.gap;
    const cw = cards[0].offsetWidth || 160;
    // przy kilku rzędach lista powtarza się, aż wypełni prostokąt: inaczej na styku grup zostałaby dziura
    let rep = 1; while ((cards.length * rep) % rows) rep++;
    const cols = (cards.length * rep) / rows;
    const newG = cols * (cw + gap), shift = rows > 1 ? Math.abs(o.rowShift) : 0;
    const need = reduce ? 1 : Math.max(2, Math.ceil((W + shift + 40) / newG) + 1);
    const phase = anim && G ? (Number(anim.currentTime) || 0) / ((G / o.speed) * 1000) : 0; // miejsce w pętli zostaje po zmianie rozmiaru
    const k = [rows, rep, need].join();
    if (k !== key) {
      key = k; select(null);
      cards.forEach((c) => c.remove());
      track.textContent = ""; items = [];
      for (let g = 0; g < need; g++) {
        const group = document.createElement("tsw-group");
        for (let r = 0; r < rep; r++) cards.forEach((c, i) => {
          const it = g || r ? clone(i) : wrap(c, i);
          if (r && !g) it.setAttribute("aria-hidden", "true");
          group.append(it); items.push(it);
        });
        if (g) group.setAttribute("aria-hidden", "true");
        track.append(group);
      }
    }
    G = newG; groups = need;
    track.querySelectorAll("tsw-group").forEach((g) => { g.style.gap = gap + "px"; g.style.paddingLeft = gap + "px"; g.style.gridTemplateColumns = `repeat(${cols},auto)`; });
    items.forEach((it, i) => { const row = Math.floor((i % (cards.length * rep)) / cols); it.style.left = rows > 1 && row % 2 ? o.rowShift + "px" : "0"; });
    if (reduce) { root.style.overflowX = "auto"; return; }
    if (anim) anim.cancel();
    const a = `translateX(${-G}px)`, b = "translateX(0px)";
    anim = track.animate({ transform: o.direction < 0 ? [b, a] : [a, b] }, { duration: (G / o.speed) * 1000, iterations: Infinity });
    anim.currentTime = (phase % 1) * (G / o.speed) * 1000;
    run();
  }
  const run = () => { if (anim) { if (picked || !inView || document.hidden) anim.pause(); else anim.play(); } };

  // ---------- wybieranie ----------
  const fade = (e, to) => {
    const from = Number(getComputedStyle(e).opacity);
    if (e._f) { e._f.cancel(); e._f = null; }
    e.style.opacity = String(to);
    if (reduce || !o.fadeTime || Math.abs(from - to) < 0.004) return;
    e._f = e.animate({ opacity: [from, to] }, { duration: o.fadeTime, easing: o.fadeEasing });
  };
  function select(item) {
    if (item === picked) return;
    const old = picked; picked = item;
    items.forEach((it) => { const to = !item || it === item ? 1 : o.dim; if (Number(it.style.opacity) !== to) fade(it, to); });
    if (old) labels(old).forEach((l) => fade(l, 0));
    if (item) labels(item).forEach((l) => fade(l, 1));
    // wybrana nad sąsiadami, bo plakietki wystają poza zdjęcie
    if (old) old.style.zIndex = "";
    if (item) item.style.zIndex = "2";
    cancelAnimationFrame(ride); ride = 0;
    run();
    if (o.onSelect) o.onSelect(item ? item._i : -1);
  }

  // karta spoza kadru dojeżdża na widok (fokus z klawiatury, select(i))
  let ride = 0;
  function bring(item) {
    if (!anim) { item.scrollIntoView({ block: "nearest", inline: "center" }); return; }
    const r = root.getBoundingClientRect(), c = item.getBoundingClientRect(), x = c.left - r.left, pad = Math.min(24, W * 0.04);
    let to = Math.max(pad, Math.min(W - c.width - pad, x));
    const T = (G / o.speed) * 1000, sign = o.direction < 0 ? -1 : 1, t0 = Number(anim.currentTime) || 0, base = ((t0 % T) + T) % T;
    // przesunięcie mieści się w jednej pętli, inaczej pod kursorem stanęłaby inna kopia
    let d = (sign * (to - x) * 1000) / o.speed;
    d = Math.max(-base, Math.min(T - base - 1, d));
    if (Math.abs(d) < 1) return;
    cancelAnimationFrame(ride);
    const s = performance.now(), ms = 420;
    const step = (now) => { const q = Math.min(1, Math.max(0, (now - s) / ms)), e = 1 - Math.pow(1 - q, 3); if (!anim) return; anim.currentTime = base + d * e; ride = q < 1 ? requestAnimationFrame(step) : 0; };
    ride = requestAnimationFrame(step);
  }

  const itemOf = (n) => { const it = n && n.closest ? n.closest("tsw-item") : null; return it && track.contains(it) ? it : null; };
  let touch = false, downAt = -1e9, downXY = [0, 0], hovered = false;
  const offs = [];
  const on = (e, n, f, opt) => { e.addEventListener(n, f, opt); offs.push(() => e.removeEventListener(n, f, opt)); };
  on(root, "pointerover", (e) => { if (e.pointerType !== "mouse") return; const it = itemOf(e.target); hovered = !!it; select(it); });
  on(root, "pointerleave", (e) => { if (e.pointerType === "mouse" && hovered) { hovered = false; select(null); } });
  on(document, "pointerdown", (e) => { touch = e.pointerType !== "mouse"; downAt = performance.now(); downXY = [e.clientX, e.clientY]; }, { passive: true, capture: true });
  // tło: Safari na telefonie nie wysyła click z elementów, które nie są klikalne
  on(document, "pointerup", (e) => { if (touch && picked && !itemOf(e.target) && Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]) < 10) select(null); }, { passive: true });
  on(document, "click", (e) => { // dotyk: wybierz, puść, tło puszcza
    if (!touch) return;
    const it = itemOf(e.target), link = it && e.target.closest("a[href]");
    if (it && it !== picked) { if (link) e.preventDefault(); select(it); }
    else if (picked && !link) select(null);
  });
  on(root, "focusin", (e) => {
    const it = itemOf(e.target);
    if (!it || performance.now() - downAt < 600) return; // fokus z kliknięcia albo dotknięcia nie wybiera
    select(it); bring(it);
  });
  on(root, "focusout", (e) => { if (!hovered && !itemOf(e.relatedTarget) && performance.now() - downAt > 600) select(null); });
  on(document, "keydown", (e) => { if (e.key === "Escape" && picked) select(null); });
  on(document, "visibilitychange", run);
  const io = "IntersectionObserver" in window ? new IntersectionObserver((en) => { inView = en[en.length - 1].isIntersecting; run(); }) : null;
  if (io) io.observe(root);
  const ro = "ResizeObserver" in window ? new ResizeObserver(() => { const w = root.clientWidth; if (w && w !== W) build(); }) : null;
  if (ro) ro.observe(root);
  build();
  if (!W) on(window, "load", build);

  return {
    // wybiera kartę o numerze i (dojeżdża, jeśli jest poza kadrem); null puszcza taśmę
    select(i) { const it = i === null || i === undefined ? null : items.find((x) => x._i === i); select(it || null); if (it) bring(it); },
    // wybiera kartę, która jest teraz najbliżej miejsca x (0 = lewy brzeg, 1 = prawy) w rzędzie y (0 = górny, 1 = dolny)
    selectAt(x, y) {
      const r = root.getBoundingClientRect(); let best = null, bd = Infinity;
      items.forEach((it) => { const c = it.getBoundingClientRect(); if (c.left < r.left + 12 || c.right > r.right - 12) return; const d = Math.abs(c.left + c.width / 2 - r.left - x * r.width) + (y === undefined ? 0 : 3 * Math.abs(c.top + c.height / 2 - r.top - y * r.height)); if (d < bd) { bd = d; best = it; } });
      select(best); return best ? best._i : -1;
    },
    release() { select(null); },
    set(next) { Object.assign(o, next); build(); }, // np. set({ speed: 60 })
    destroy() {
      select(null); dead = true; cancelAnimationFrame(ride);
      offs.forEach((f) => f());
      if (io) io.disconnect(); if (ro) ro.disconnect();
      if (anim) anim.cancel(); anim = null;
      items.forEach((it) => [it, ...labels(it)].forEach((e) => { if (e._f) e._f.cancel(); delete e._f; }));
      track.remove();
      nodes.forEach((n) => root.append(n));
      before.forEach(([e, list]) => list.forEach(([n, v]) => { if (v === null) { e.getAttribute(n); e.removeAttribute(n); } else e.setAttribute(n, v); }));
      const uses = Number(sheet.dataset.uses) - 1;
      if (uses > 0) sheet.dataset.uses = String(uses); else sheet.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { focusMarquee };
```

---

## Animacja 13: Ekran toczący się po wielkiej kuli

**Co znajduje się na animacji:** Duży podgląd strony wjeżdża od dołu przed napis Connectory, przechylony prawą stroną w dół. Przy przewijaniu jego pochylenie i skrót zmieniają się tak, jakby toczył się po bardzo dużej kuli, i na końcu prawa krawędź jest wyraźnie dłuższa niż lewa. Ruch myszy lekko zmienia kąt patrzenia.

**Jak to jest zrobione:** Scena three.js z jedną płaszczyzną ułożoną w shaderze na powierzchni kuli. Przewijanie przesuwa ją po tej powierzchni i jednocześnie podnosi. Kula jest tak duża, że na ekranie widać głównie zmianę pochylenia, a samo wygięcie jest ledwo zauważalne. Kamera krąży za myszą.

**Gdzie pasuje:** Ilustracje i ikony, Przewijanie

**Parametry odczytane z oryginału:** Karta o proporcjach 1 : 0,534, siatka 30 × 30, kula o promieniu 6,3, przesunięcie −5,4 rad. Na drodze od jednej wysokości okna pod górną krawędzią do jednej nad nią postęp idzie od −0,75 do 0,75 (razy 0,87 rad), a wysokość od 4,4 do −11,6 jednostki. Skala 4, obrót (0,24; 1,95; −0,04) rad. Kamera: kąt 28°, orbita o promieniu 18, wychylenie do ±0,2 rad za myszą.

**Gotowy komponent:** `karta-na-kuli.js` (jeden plik, bez zależności).

**Użycie:**

```html
<section id="panel" style="height:240vh">
  <div id="scena" style="position:sticky;top:0;height:100vh;overflow:hidden;display:grid;place-items:center">
    <h2 style="font-size:20vw;margin:0">PANEL</h2>
  </div>
</section>
<script src="karta-na-kuli.js"></script>
<script>
  sphereCard(document.getElementById("scena"), { track: document.getElementById("panel"), image: "data:image/png;base64,…", radius: 3, shade: 0.5, hold: 0.4 });
</script>
```

**Kod pliku `karta-na-kuli.js`:**

```js
/**
 * Karta na kuli
 * Szeroki ekran (zrzut panelu, strony, raportu) toczy się po powierzchni niewidocznej kuli przed wielkim słowem:
 * wjeżdża od dołu przechylony w jedną stronę, prostuje się i odjeżdża górą przechylony w drugą. Kamera krąży za myszą.
 *
 * Użycie:
 *   <section id="panel" style="height:240vh">
 *     <div id="scena" style="position:sticky;top:0;height:100vh;overflow:hidden;display:grid;place-items:center">
 *       <h2 style="font-size:20vw;margin:0">PANEL</h2>
 *     </div>
 *   </section>
 *   <script src="karta-na-kuli.js"></script>
 *   <script>
 *     sphereCard(document.getElementById("scena"), { track: document.getElementById("panel"), image: "data:image/png;base64,…", radius: 3, shade: 0.5, hold: 0.4 });
 *   </script>
 *
 * Mechanizm: obraz to siatka ułożona na kuli o promieniu `radius` (szerokość obrazu to 2 jednostki łuku). Przewijanie obraca
 * ją po kuli w pionie o 1,3 radiana, więc zmienia się pochylenie i skrót, a cała kula w tym czasie opada, dzięki czemu obraz
 * przechodzi przez okno od dołu do góry. Kamera stoi na kuli o promieniu 18 i patrzy w jej środek, mysz wychyla ją o ±0,2 rad.
 *
 * Wymagania i ograniczenia:
 * - Pierwszy argument to scena: element z wielkim słowem, najlepiej przypięty (`position: sticky`) i wysoki na okno. Dostaje
 *   `position: relative`, gdy był static, oraz `isolation: isolate`. Płótno leży na całej scenie nad jej treścią i nie łapie
 *   kliknięć. Tekst, który ma zostać nad ekranem, dostaje `position: relative; z-index: 2`.
 * - `image`: <img>, <canvas>, ImageBitmap albo data URI, w poziomie. Proporcje bierze z obrazu (w oryginale 1 : 0,534).
 *   Obraz z innej domeny bez CORS (albo plik z dysku przy file://) zablokuje WebGL: daj data URI albo tę samą domenę.
 *   Szeroki zrzut pełen drobnego tekstu jest na telefonie nieczytelny. Przygotuj drugi, wyższy i z większymi napisami,
 *   i podmień go przez `setImage()`.
 * - `radius`: oryginał ma 6,3 i wygięcia prawie nie widać, zmienia się samo pochylenie. Mniejszy promień (2,5 do 3,5) mocniej
 *   wygina ekran, a droga i pochylenie zostają te same. Poniżej 1 obraz zawija się za kulę.
 * - Droga jest liczona względem okna, a nie sceny, więc wygląda tak samo, gdy scena jest przypięta i gdy przewija się ze stroną.
 *   Sekcja (`track`) 200vh daje tempo oryginału, wyższa zwalnia ruch. `hold` zatrzymuje ekran na tyle wysokości okna w chwili,
 *   gdy stoi pośrodku (postęp `rest`). Gdy przewija się element, a nie okno, podaj go w `scroller`.
 * - Ekran na początku i na końcu jest poza oknem. `from` i `to` zawężają drogę, np. { to: 0.75 } zostawia go na końcu w kadrze.
 * - Jasny ekran odcina się od ciemnego tła i odwrotnie. W kolorze liter albo tła zniknie.
 * - Na wąskim ekranie obraz dopasowuje się do szerokości sceny; inne ustawienia dla układu węższego niż wysoki podasz
 *   w `narrow`, np. { zoom: 1.8 }.
 * - Palec przesuwany w poziomie wychyla kamerę i po puszczeniu ona wraca (scena dostaje `touch-action: pan-y`, przewijanie
 *   w pionie działa). W oryginale telefon nie reaguje na palec, wyłączysz to przez `touch: false`. Kółka nie przechwytuje.
 * - Przy „ogranicz ruch” ekran stoi w pozycji `rest`. Bez WebGL i na czas utraty kontekstu ten sam obraz leży płasko na środku.
 * - Jeden kontekst WebGL na scenę. Rysuje tylko, gdy coś się zmienia, a poza ekranem stoi.
 *
 * Zależności: brak. Jeden plik.
 */
function sphereCard(el, options) {
  const o = Object.assign(
    {
      image: null, // obraz ekranu
      track: null, // element, którego przewinięcie daje postęp; domyślnie scena
      scroller: null, // przewijany element; domyślnie okno
      hold: 0, // ile wysokości okna ekran stoi w pozycji `rest`
      rest: 0.47, // postęp, przy którym ekran jest pośrodku
      from: 0, // postęp na początku drogi
      to: 1, // postęp na końcu drogi
      radius: 6.3, // promień kuli; mniejszy = mocniejsze wygięcie
      shade: 0, // światło na wygięciu: 0 = brak (jak w oryginale), 1 = mocne
      roll: 1.305, // o ile radianów ekran obraca się po kuli na całej drodze
      travel: 2, // ile wysokości okna przejeżdża razem ze stroną na całej drodze
      drop: 16, // o ile jednostek kula w tym czasie opada
      position: [-12.4, -3.6, 8.8], // środek kuli w połowie drogi
      rotation: [0.24, 1.95, -0.04], // obrót kuli w radianach
      offset: -5.4, // miejsce obrazu na równiku kuli w radianach
      scale: 4, // skala obrazu
      orbit: 18, // promień kuli, po której krąży kamera
      center: [0, 0, -14], // punkt, na który patrzy kamera
      mouseOrbit: 0.4, // pełny zakres wychylenia kamery w radianach (±połowa)
      mouseEase: 0.05, // wygładzanie myszy na klatkę 16 ms
      touch: true, // palec w poziomie wychyla kamerę
      zoom: 1, // powiększenie
      offsetX: 0, // przesunięcie w poziomie, ułamek szerokości sceny
      offsetY: 0.1, // przesunięcie w pionie, ułamek wysokości okna (dodatnie w dół)
      corner: 0, // zaokrąglenie rogów, ułamek szerokości obrazu
      narrow: null, // nadpisane opcje, gdy scena jest węższa niż wysoka
      segments: 40, // gęstość siatki
      zIndex: 1, // warstwa płótna w scenie
      fallbackWidth: "52%", // szerokość płaskiego obrazu w układzie zapasowym
    },
    options || {}
  );
  const LATE = 0.198; // ekran rusza, gdy sekcja weszła już na tyle wysokości okna (w oryginale leży niżej w sekcji)
  const BASE_R = 6.3; // promień oryginału: droga ekranu jest z niego liczona przy każdym `radius`
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const track = o.track || el, scroller = o.scroller || null;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // ---------- elementy ----------
  const styleText = el.getAttribute("style"), styleWas = el.style.cssText;
  const prev = { position: el.style.position, isolation: el.style.isolation, touchAction: el.style.touchAction };
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.isolation = "isolate";
  if (o.touch && !reduce) el.style.touchAction = "pan-y";
  const cleanStyle = () => { Object.assign(el.style, prev); if (el.style.cssText === styleWas) { if (styleText === null) el.removeAttribute("style"); else el.setAttribute("style", styleText); } }; // oddaj atrybut znak w znak
  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", maxWidth: "none", maxHeight: "none", margin: "0", display: "block", pointerEvents: "none", zIndex: o.zIndex, transition: "none" });
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });

  let source = null, dead = false, flat = null, lost = !gl;
  const ready = () => source && (source.naturalWidth || (!(source instanceof HTMLImageElement) && source.width));
  function take(image) {
    if (!image) { console.warn("sphereCard: brak obrazu w opcji image"); source = null; return; }
    if (typeof image === "string") { source = new Image(); source.onerror = () => console.warn("sphereCard: nie udało się wczytać obrazu"); source.src = image; } else source = image;
    const show = () => { if (!dead) { if (lost) showFlat(); else upload(); } };
    if (ready()) show(); else source.addEventListener("load", show, { once: true });
  }
  function showFlat() { // ten sam obraz płasko, na środku
    if (!ready()) return;
    if (!flat) {
      flat = document.createElement("scard-flat"); flat.setAttribute("aria-hidden", "true");
      Object.assign(flat.style, { position: "absolute", inset: "0", display: "grid", placeItems: "center", pointerEvents: "none", zIndex: o.zIndex, transition: "none" });
      el.appendChild(flat);
    }
    const c = document.createElement("canvas"); c.width = source.naturalWidth || source.width; c.height = source.naturalHeight || source.height;
    c.getContext("2d").drawImage(source, 0, 0);
    Object.assign(c.style, { width: el.clientWidth < el.clientHeight && o.narrow ? "88%" : o.fallbackWidth, height: "auto", transform: "rotate(-3deg)", transition: "none" });
    flat.replaceChildren(c);
  }
  const hideFlat = () => { if (flat) { flat.remove(); flat = null; } };

  // ---------- postęp z przewijania ----------
  let manual = null, p = o.rest;
  const windowHeight = () => (scroller ? scroller.clientHeight : window.innerHeight) || 1;
  const topOf = (n) => n.getBoundingClientRect().top - (scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0);
  function fromScroll() {
    const vh = windowHeight(), went = 1 - topOf(track) / vh, all = Math.max(2, track.getBoundingClientRect().height / vh);
    const hold = clamp(o.hold, 0, all - 1), pace = 2 / (all - hold);
    const stop = (((o.rest - o.from) / Math.max(0.01, o.to - o.from)) * 2 + LATE) / pace; // droga do pozycji środkowej
    const w = went < stop ? went : went < stop + hold ? stop : went - hold;
    const raw = clamp((w * pace - LATE) / 2, 0, 1);
    return o.from + (o.to - o.from) * raw;
  }
  const readGoal = () => { p = manual !== null ? manual : reduce ? o.rest : fromScroll(); };
  const onScroll = () => { if (!reduce) { readGoal(); wake(); } };

  // ---------- shadery ----------
  const VERT = `
  precision highp float;
  attribute vec2 aUv;
  uniform float uR, uHalf, uTurn, uRoll;
  uniform vec3 uShift;
  uniform mat4 uModel, uView, uProj;
  varying vec2 vUv; varying vec3 vN, vP;
  void main(){
    float ax = (aUv.x - .5) * 2. / uR + uTurn, ay = (aUv.y - .5) * 2. * uHalf / uR + uRoll;
    vec3 n = vec3(cos(ax), sin(ay), cos(ay) * sin(ax));   // punkt na kuli jednostkowej
    vec4 q = uView * (uModel * vec4(n * uR, 1.) + vec4(uShift, 0.));
    vUv = aUv; vP = q.xyz; vN = mat3(uView[0].xyz, uView[1].xyz, uView[2].xyz) * (mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz) * n);
    gl_Position = uProj * q;
  }`;
  const FRAG = `#extension GL_OES_standard_derivatives : enable
  precision highp float;
  uniform sampler2D uTex; uniform float uHalf, uCorner, uShade; uniform vec3 uMid;
  varying vec2 vUv; varying vec3 vN, vP;
  void main(){
    vec4 t = texture2D(uTex, vec2(vUv.x, 1. - vUv.y));
    vec2 q = abs(vUv - .5) * vec2(1., uHalf) - vec2(.5, uHalf * .5) + uCorner;
    float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uCorner, w = max(fwidth(d), 1e-5);
    float a = (q.x > 0. && q.y > 0. ? clamp(.5 - d / w, 0., 1.) : 1.) * t.a;
    if (a < .02) discard;
    vec3 n = normalize(vN), m = normalize(uMid), sun = normalize(vec3(-.45, .8, .5));
    if (dot(n, vP) > 0.) n = -n;                          // normalna zawsze do widza
    if (dot(m, vP) > 0.) m = -m;
    float light = (dot(n, sun) - dot(m, sun)) * uShade;   // różnica światła względem środka ekranu
    gl_FragColor = vec4(clamp(t.rgb * (1. + min(light, 0.) * 1.6) + max(light, 0.) * .35, 0., 1.) * a, a);
  }`;
  let pr, U, buf, count, tex = null, half = 0.5342, aniso;
  function build() {
    gl.getExtension("OES_standard_derivatives"); aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(pr, 0, "aUv"); gl.linkProgram(pr); gl.useProgram(pr);
    U = {}; ["uR", "uHalf", "uTurn", "uRoll", "uShift", "uModel", "uView", "uProj", "uTex", "uCorner", "uShade", "uMid"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
    const G = o.segments, v = [];
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const a = x / G, b = (x + 1) / G, c = y / G, d = (y + 1) / G; v.push(a, c, b, c, a, d, a, d, b, c, b, d); }
    count = v.length / 2;
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    tex = null;
  }
  function upload() {
    if (dead || lost || gl.isContextLost() || !ready()) return;
    const w = source.naturalWidth || source.width, h = source.naturalHeight || source.height, c = document.createElement("canvas");
    c.width = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE)); c.height = c.width / (h / w > 0.75 ? 1 : 2); // mipmapy w WebGL 1 wymagają potęgi dwójki
    c.getContext("2d").drawImage(source, 0, 0, c.width, c.height);
    try {
      if (tex) gl.deleteTexture(tex);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    } catch (e) {
      console.warn("sphereCard: przeglądarka nie wpuszcza tego obrazu do WebGL (inna domena albo plik z dysku), pokazuję go płasko");
      tex = null; lost = true; canvas.style.visibility = "hidden"; showFlat(); return;
    }
    gl.generateMipmap(gl.TEXTURE_2D);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    half = h / w; layout(); render();
  }

  // ---------- macierze (kolumnami, jak w WebGL) ----------
  const mul = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; } return r; };
  const rx = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const ry = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const rz = (t) => { const c = Math.cos(t), s = Math.sin(t); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const turn = (m, v) => [0, 1, 2].map((i) => m[i] * v[0] + m[4 + i] * v[1] + m[8 + i] * v[2]);

  // ---------- rozmiar ----------
  let W = 0, H = 0;
  function layout() {
    const w = el.clientWidth, h = el.clientHeight; // bez wpływu transformacji nadrzędnych
    if (w < 2 || h < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w !== W || h !== H || canvas.width !== Math.round(w * dpr)) { W = w; H = h; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    readGoal(); wake();
  }

  // ---------- mysz i palec ----------
  let mx = 0.5, my = 0.5, sx = 0.5, sy = 0.5;
  const onMove = (e) => {
    if (reduce || (e.pointerType === "touch" && !o.touch)) return;
    mx = e.clientX / Math.max(1, window.innerWidth); my = e.clientY / Math.max(1, window.innerHeight); wake();
  };
  const onLift = (e) => { if (e.pointerType === "touch") { mx = my = 0.5; wake(); } };

  // ---------- rysowanie ----------
  function render() {
    if (!tex || !W || gl.isContextLost()) return;
    const q = o.narrow && W < H ? Object.assign({}, o, o.narrow) : o, e = 0.5 - p, asp = W / H, b = -q.roll * e, off = q.offset;
    const R = Math.max(0.4, q.radius), spot = [Math.cos(off), Math.sin(b), Math.cos(b) * Math.sin(off)]; // środek obrazu na kuli jednostkowej
    const m = mul(mul(rx(q.rotation[0]), ry(q.rotation[1])), rz(q.rotation[2]));
    for (let i = 0; i < 12; i++) m[i] *= q.scale;
    // środek obrazu jedzie zawsze drogą liczoną z promienia oryginału, zmienia się tylko wygięcie
    const back = turn(m, spot.map((v) => v * (BASE_R - R)));
    const at = [q.position[0] + back[0], q.position[1] + q.drop * e + back[1], q.position[2] + back[2]];
    const ax = (sx - 0.5) * q.mouseOrbit, ay = (sy - 0.5) * q.mouseOrbit, c = q.center;
    const view = mul(mul(rx(ay), ry(ax)), new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -c[0], -c[1], -c[2], 1])); view[14] -= q.orbit;
    const f = (2 * Math.min(1.872 * H, 1.17 * W) * q.zoom) / H, far = 80, near = 0.5; // wielkość jak w oryginale: 1,17 szerokości okna na jednostkę odległości
    const proj = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
    const vh = windowHeight(), pinned = reduce ? 0 : topOf(el) / vh, down = (q.travel * e + q.offsetY - pinned) * (vh / H); // droga względem okna, nie sceny
    proj[8] -= q.offsetX * 2; proj[9] += down * 2;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(pr); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.uTex, 0);
    gl.uniform1f(U.uR, R); gl.uniform1f(U.uHalf, half); gl.uniform1f(U.uTurn, off); gl.uniform1f(U.uRoll, b);
    gl.uniform3fv(U.uShift, at); gl.uniformMatrix4fv(U.uModel, false, m); gl.uniformMatrix4fv(U.uView, false, view); gl.uniformMatrix4fv(U.uProj, false, proj);
    gl.uniform1f(U.uCorner, q.corner); gl.uniform1f(U.uShade, q.shade); gl.uniform3fv(U.uMid, turn(view, turn(m, spot)));
    gl.drawArrays(gl.TRIANGLES, 0, count);
  }

  let raf = 0, visible = true, last = 0;
  function frame(now) {
    raf = -1; // wake() w środku klatki nie uruchomi drugiej pętli
    const dt = last ? Math.min(now - last, 64) : 16; last = now;
    const step = 1 - Math.pow(1 - o.mouseEase, dt / 16);
    sx += (mx - sx) * step; sy += (my - sy) * step;
    if (Math.abs(mx - sx) + Math.abs(my - sy) < 0.0006) { sx = mx; sy = my; }
    render(); raf = 0;
    if ((sx !== mx || sy !== my) && visible && !document.hidden && !lost) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && visible && !document.hidden && !dead && !lost) raf = requestAnimationFrame(frame); }
  const onVis = () => { if (!document.hidden) { readGoal(); wake(); } };
  const onLost = (e) => { e.preventDefault(); lost = true; tex = null; canvas.style.visibility = "hidden"; showFlat(); };
  const onRestored = () => { lost = false; hideFlat(); canvas.style.visibility = ""; build(); upload(); };
  const ro = new ResizeObserver(() => { if (lost) showFlat(); else layout(); }); ro.observe(el); if (track !== el) ro.observe(track);
  const io = new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) { readGoal(); wake(); } }); io.observe(el);
  if (gl) {
    el.appendChild(canvas);
    window.addEventListener("pointermove", onMove, { passive: true }); window.addEventListener("pointerup", onLift); window.addEventListener("pointercancel", onLift);
    document.addEventListener("visibilitychange", onVis);
    (scroller || window).addEventListener("scroll", onScroll, { passive: true });
    canvas.addEventListener("webglcontextlost", onLost); canvas.addEventListener("webglcontextrestored", onRestored);
    build(); layout();
  } else console.warn("sphereCard: brak WebGL, pokazuję płaski obraz");
  take(o.image);

  return {
    setProgress(v) { manual = v == null ? null : clamp(v, 0, 1); readGoal(); wake(); }, // 0..1 zamiast przewijania; null oddaje sterowanie przewijaniu
    getProgress: () => p,
    setImage: take, // podmienia obraz, np. na wersję dla telefonu
    redraw: () => { if (lost) showFlat(); else upload(); }, // wczytaj obraz jeszcze raz, np. po zmianie płótna
    set(next) { Object.assign(o, next); readGoal(); wake(); }, // np. { radius: 2.5 }
    destroy() {
      if (dead) return; dead = true;
      if (raf > 0) cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onLift); window.removeEventListener("pointercancel", onLift);
      document.removeEventListener("visibilitychange", onVis); (scroller || window).removeEventListener("scroll", onScroll);
      canvas.removeEventListener("webglcontextlost", onLost); canvas.removeEventListener("webglcontextrestored", onRestored);
      if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); }
      hideFlat(); canvas.remove(); cleanStyle();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { sphereCard };
```

---

## Animacja 14: Zdjęcia sypią się za kursorem

**Co znajduje się na animacji:** Na wielkim słowie JOIN leżą trzy zdjęcia twórców. Kursor prowadzony po słowie zostawia za sobą kolejne portrety: najnowszy jest największy, dwa poprzednie wyraźnie mniejsze, a starsze kurczą się i gasną. Pół sekundy po odejściu kursora trzy następne zdjęcia pojawiają się w stałych miejscach.

**Jak to jest zrobione:** Skrypt mierzy drogę kursora i co określony odcinek stawia w jego miejscu następne zdjęcie z zamkniętej listy. Zdjęcia się nie przesuwają: zmienia się tylko ich kolejność, a skala i krycie przechodzą płynnie w CSS. Po wyjściu kursora ta sama funkcja kładzie trzy zdjęcia na zapisanych pozycjach.

**Gdzie pasuje:** Tło i kursor, Hero

**Parametry odczytane z oryginału:** 18 zdjęć po ok. 158 px, nowe co 80 px drogi. Skale trzech ostatnich: 1, 0,636 i 0,545, pozostałe gasną do skali 0,4545 i krycia 0. Przejście 0,4 s, ease. Przy szybkim ruchu na ekranie widać naraz nawet 5 zdjęć, bo stare jeszcze gasną. Powrót: 500 ms po wyjściu kursora, trzy zdjęcia co 60 ms. Na ekranie dotykowym (według kodu) trzy zdjęcia leżą nieruchomo.

**Gotowy komponent:** `zdjecia-za-kursorem.js` (jeden plik, bez zależności).

**Użycie:**

```html
<div style="position:relative">
  <h2>Twoje wielkie słowo</h2>
  <div id="slad" style="position:absolute;inset:0">
    <img src="1.jpg" alt=""> <img src="2.jpg" alt=""> <img src="3.jpg" alt=""> <img src="4.jpg" alt="">
    <img src="5.jpg" alt=""> <img src="6.jpg" alt=""> <img src="7.jpg" alt=""> <img src="8.jpg" alt="">
  </div>
</div>
<script src="zdjecia-za-kursorem.js"></script>
<script>imageTrail(document.getElementById("slad"));</script>
```

**Kod pliku `zdjecia-za-kursorem.js`:**

```js
/**
 * Zdjęcia sypią się za kursorem
 * Kursor zostawia za sobą kolejne zdjęcia z listy: najnowsze jest największe, dwa poprzednie mniejsze, starsze gasną.
 * Pół sekundy po odejściu kursora trzy następne zdjęcia siadają w stałych miejscach.
 *
 * Użycie:
 *   <div style="position:relative">
 *     <h2>Twoje wielkie słowo</h2>
 *     <div id="slad" style="position:absolute;inset:0">
 *       <img src="1.jpg" alt=""> <img src="2.jpg" alt=""> <img src="3.jpg" alt=""> <img src="4.jpg" alt="">
 *       <img src="5.jpg" alt=""> <img src="6.jpg" alt=""> <img src="7.jpg" alt=""> <img src="8.jpg" alt="">
 *     </div>
 *   </div>
 *   <script src="zdjecia-za-kursorem.js"></script>
 *   <script>imageTrail(document.getElementById("slad"));</script>
 *
 * Mechanizm: gdy kursor odejdzie o 80 px od miejsca ostatniego zdjęcia, następne zdjęcie z zamkniętej listy dostaje jego
 * położenie i numer 0, a pozostałe numery rosną o jeden. Zdjęcia się nie przesuwają: numer 0 ma skalę 1, numer 1 skalę
 * 0,636, numer 2 skalę 0,545, a dalsze kurczą się do 0,4545 i gasną. Wszystko w 0,4 s, więc przy szybkim ruchu widać
 * naraz do pięciu zdjęć. Szybki skok myszy daje jedno zdjęcie na zdarzenie, a nie cały sznur.
 *
 * Wymagania i ograniczenia:
 * - Zdjęcia to bezpośrednie dzieci kontenera (img, canvas, picture albo div), co najmniej 3, najlepiej 8 do 18. Przy mniej niż 6
 *   zdjęcie wraca, zanim zgasło, i widać przeskok.
 * - Kontener musi mieć rozmiar (tu: position absolute i inset 0 nad słowem). To on jest obszarem, w którym działa efekt.
 *   Nie zabiera kliknięć: elementy pod nim działają normalnie.
 * - Wielkość zdjęcia: 10,96vw (na ekranie do 767 px 28,2vw), kwadrat. Zmienisz ją zwykłą regułą CSS, na przykład
 *   #slad > * { width: 200px }.
 * - Środek zdjęcia zostaje w obszarze zmniejszonym o margines (edge), dlatego przy brzegu odrobinę odstaje od kursora.
 * - Zdjęcia są ozdobą: dawaj im alt="".
 * - Dotyk: zdjęcia sypią się za palcem, a po puszczeniu trzy siadają na miejscach. Nasłuch jest pasywny i nie blokuje przewijania strony.
 *   Gdy obszar zajmuje cały ekran bez przewijania, daj mu touch-action: none. Opcja touch: false zostawia same trzy zdjęcia.
 * - Przy „ogranicz ruch” w systemie leżą trzy zdjęcia i nic się nie rusza.
 *
 * Zależności: brak. Jeden plik.
 */
function imageTrail(el, options) {
  const o = Object.assign(
    {
      step: 80, // co ile px drogi kursora pojawia się następne zdjęcie
      scales: [1, 0.6364, 0.5455], // skale kolejnych widocznych zdjęć, od najnowszego
      endScale: 0.4545, // do tej skali kurczy się gasnące zdjęcie
      duration: 400, // czas zmiany skali i krycia w ms
      easing: "ease", // krzywa tej zmiany
      rest: [[0.397, 0.619], [0.474, 0.503], [0.311, 0.369]], // miejsca spoczynku (środki, ułamki obszaru); ostatnie dostaje największe zdjęcie
      restDelay: 500, // ile ms po wyjściu kursora zdjęcia siadają na miejscach
      restStagger: 60, // odstęp między nimi w ms
      edge: 90 / 700, // margines środka zdjęcia od krawędzi, ułamek szerokości i wysokości obszaru
      touch: true, // sypanie za palcem
    },
    options || {}
  );
  if (!el) { console.warn("imageTrail: nie podano kontenera."); return null; }
  const items = Array.from(el.children).filter((c) => !/^(SCRIPT|STYLE|TEMPLATE)$/.test(c.tagName));
  const N = items.length;
  if (N < 3) { console.warn("imageTrail: kontener potrzebuje co najmniej 3 zdjęć jako bezpośrednich dzieci, ma " + N + "."); return null; }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let sheet = document.getElementById("itr-style");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "itr-style";
    sheet.textContent = `:where(.itr-root){isolation:isolate}
:where(.itr-item){display:block;width:10.96vw;aspect-ratio:1;height:auto;object-fit:cover}
@media (max-width:767px){:where(.itr-item){width:28.2vw}}`;
    document.head.insertBefore(sheet, document.head.firstChild); // na początku <head>, przed stylami strony
  }
  sheet.dataset.uses = String((Number(sheet.dataset.uses) || 0) + 1); // styl znika z ostatnim destroy()

  // stan sprzed startu, żeby destroy() oddało HTML bez śladu
  const before = [el, ...items].map((e) => [e, e.getAttribute("class"), e.getAttribute("style")]);
  el.classList.add("itr-root");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.pointerEvents = "none"; // położenie kursora liczymy z okna, więc nic pod spodem nie traci kliknięć
  items.forEach((e) => {
    e.classList.add("itr-item");
    Object.assign(e.style, { position: "absolute", left: "0", top: "0", margin: "0", maxWidth: "none", transition: "none", opacity: "0", transformOrigin: "50% 50%", willChange: "transform, opacity" });
  });

  const V = o.scales.length;
  const st = items.map(() => ({ x: 0, y: 0, u: 0, v: 0, order: N, on: false, scale: o.endScale, opacity: 0 }));
  const anims = items.map(() => null);
  const tf = (s, k) => `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) translate(-50%,-50%) scale(${k})`;
  let W = 0, H = 0, head = -1, timers = [], inside = false, last = null, dead = false;

  // przejście zdjęcia do nowego numeru; `placed` = dostało właśnie nowe miejsce
  function show(i, order, placed) {
    const s = st[i], e = items[i], on = order < V;
    const scale = on ? o.scales[order] : o.endScale, opacity = on ? 1 : 0;
    s.order = order; s.on = on;
    e.style.zIndex = String(Math.max(0, N - order));
    if (!placed && scale === s.scale && opacity === s.opacity) return;
    // skala i krycie z tej chwili, także w środku poprzedniego przejścia
    const cs = getComputedStyle(e), m = /matrix\(([^,]+)/.exec(cs.transform);
    const from = { k: anims[i] && m ? Number(m[1]) : s.scale, a: anims[i] ? Number(cs.opacity) : s.opacity };
    if (anims[i]) { anims[i].cancel(); anims[i] = null; }
    s.scale = scale; s.opacity = opacity;
    e.style.transform = tf(s, scale); e.style.opacity = String(opacity);
    if (reduce || !o.duration || !e.animate) return;
    const a = e.animate([{ transform: tf(s, from.k), opacity: from.a }, { transform: tf(s, scale), opacity }], { duration: o.duration, easing: o.easing });
    anims[i] = a;
    a.onfinish = () => { if (anims[i] === a) anims[i] = null; };
  }

  // następne zdjęcie z listy ląduje środkiem w (x, y), licząc w px od rogu kontenera
  function drop(x, y) {
    head = (head + 1) % N;
    const s = st[head];
    s.x = x; s.y = y; s.u = W ? x / W : 0; s.v = H ? y / H : 0;
    show(head, 0, true);
    for (let k = 1; k < N; k++) show((head - k + N) % N, k, false);
  }

  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const seat = () => o.rest.slice(0, V).forEach(([u, v], k) => timers.push(setTimeout(() => drop(u * W, v * H), k * o.restStagger)));

  // kursor w px od rogu kontenera
  function point(x, y) {
    if (dead || !W) return;
    if (!inside) { inside = true; last = null; stop(); }
    const cx = x * (1 - o.edge * 2) + W * o.edge, cy = y * (1 - o.edge * 2) + H * o.edge;
    if (last && Math.hypot(cx - last[0], cy - last[1]) <= o.step) return;
    last = [cx, cy];
    drop(cx, cy);
  }
  function leave() {
    if (!inside) return;
    inside = false; last = null; stop();
    timers.push(setTimeout(seat, o.restDelay));
  }

  const track = (x, y) => {
    const r = el.getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) point(x - r.left, y - r.top); else leave();
  };
  const onMove = (e) => { if (e.pointerType !== "touch") track(e.clientX, e.clientY); };
  const onOut = (e) => { if (!e.relatedTarget) leave(); }; // kursor wyszedł poza okno
  const onTouch = (e) => { const t = e.touches[0]; if (t) track(t.clientX, t.clientY); };
  const live = !reduce;
  if (live) {
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseout", onOut);
    if (o.touch) {
      window.addEventListener("touchstart", onTouch, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
      window.addEventListener("touchend", leave);
      window.addEventListener("touchcancel", leave);
    }
  }

  // zmiana rozmiaru: zdjęcia zostają w tym samym miejscu słowa
  function layout() {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h || (w === W && h === H)) return;
    const first = !W;
    W = w; H = h;
    if (first) { // trzy zdjęcia leżą od początku, bez wjazdu
      const d = o.duration; o.duration = 0;
      o.rest.slice(0, V).forEach(([u, v]) => drop(u * W, v * H));
      o.duration = d;
      return;
    }
    st.forEach((s, i) => { s.x = s.u * W; s.y = s.v * H; items[i].style.transform = tf(s, s.scale); });
  }
  const ro = "ResizeObserver" in window ? new ResizeObserver(layout) : null;
  if (ro) ro.observe(el);
  layout();

  return {
    point, // sterowanie z kodu: położenie „kursora” w px od lewego górnego rogu kontenera
    leave, // koniec ruchu: po restDelay trzy zdjęcia siadają na miejscach
    set(next) { Object.assign(o, next); }, // np. set({ step: 60 })
    destroy() {
      dead = true; stop();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseout", onOut);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", leave);
      window.removeEventListener("touchcancel", leave);
      if (ro) ro.disconnect();
      anims.forEach((a) => a && a.cancel());
      before.forEach(([e, cls, sty]) => {
        if (cls === null) e.removeAttribute("class"); else e.setAttribute("class", cls);
        if (sty === null) { e.getAttribute("style"); e.removeAttribute("style"); } else e.setAttribute("style", sty);
      });
      const uses = Number(sheet.dataset.uses) - 1;
      if (uses > 0) sheet.dataset.uses = String(uses); else sheet.remove();
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { imageTrail };
```

---

## Animacja 15: Przypięty przycisk dokuje na końcu strony

**Co znajduje się na animacji:** Czarny przycisk Join przez całą stronę stoi w prawym dolnym rogu, a sekcje przejeżdżają pod nim. W ostatniej sekcji czeka na niego miejsce obok rysunkowej strzałki. Gdy ono podjedzie na wysokość przycisku, przycisk rusza w górę razem z nim i zostaje nad stopką. Przy przewijaniu w górę wraca do rogu.

**Jak to jest zrobione:** Przycisk jest przypięty do okna, a w ostatniej sekcji leży jego niewidoczny odpowiednik tej samej wielkości. Skrypt porównuje wysokość obu miejsc: dopóki odpowiednik jest niżej, przycisk stoi, a potem dostaje przesunięcie równe różnicy. W chwili zetknięcia przycisk przypięty znika, a pokazuje się ten z sekcji, więc zamiany nie widać.

**Gdzie pasuje:** Przyciski, Przewijanie

**Parametry odczytane z oryginału:** Przycisk 217 × 80 px, 20 px od prawej i dolnej krawędzi. Przesunięcie w górę zmierzone na nagraniu: od 0 do 113 px, dokładnie tyle, ile przejechała strona, bez wygładzania własnego (płynność daje samo przewijanie Lenis). Przy wejściu strony, według kodu, wjeżdża od translateY(500%) w 1,5 s, cubic-bezier(.55, 0, .1, 1).

**Gotowy komponent:** `przycisk-dokuje.js` (jeden plik, bez zależności).

**Użycie:**

```html
<main>… cała treść strony …</main>
<a id="zapis" href="/zapis" style="position:fixed;right:20px;bottom:20px;z-index:10">Zapisz się</a>
<footer>
  <div id="miejsce" style="margin:80px 20px 40px auto"></div>
  <p>Regulamin, kontakt, faktury</p>
</footer>
<script src="przycisk-dokuje.js"></script>
<script>dockButton(document.getElementById("zapis"), { slot: "#miejsce" });</script>
```

**Kod pliku `przycisk-dokuje.js`:**

```js
/**
 * Przycisk, który dokuje na końcu strony
 * Przypięty przycisk stoi w rogu okna przez całą stronę, a gdy podjedzie przygotowane dla niego miejsce, wsiada w nie i jedzie dalej z treścią.
 *
 * Użycie:
 *   <main>… cała treść strony …</main>
 *   <a id="zapis" href="/zapis" style="position:fixed;right:20px;bottom:20px;z-index:10">Zapisz się</a>
 *   <footer>
 *     <div id="miejsce" style="margin:80px 20px 40px auto"></div>
 *     <p>Regulamin, kontakt, faktury</p>
 *   </footer>
 *   <script src="przycisk-dokuje.js"></script>
 *   <script>dockButton(document.getElementById("zapis"), { slot: "#miejsce" });</script>
 *
 * Mechanizm: puste miejsce w treści dostaje rozmiar przycisku. Dopóki jest niżej niż przycisk, przycisk stoi w rogu, a treść
 * przejeżdża pod nim. Gdy górna krawędź miejsca zrówna się z górną krawędzią przycisku, przycisk zostaje w miejscu i przewija się
 * razem ze stroną, bez żadnego wygładzania. Przy przewijaniu w górę odłącza się w tym samym punkcie i wraca do rogu.
 *
 * Wymagania i ograniczenia:
 * - To jest cały czas jeden i ten sam przycisk (na oryginalnej stronie są dwa, które się podmieniają). Klawiatura i czytnik ekranu widzą go raz,
 *   fokus nie ginie w chwili dokowania, a puste miejsce ma aria-hidden. W HTML wstaw przycisk tam, gdzie ma wypaść w kolejności klawisza Tab,
 *   najlepiej zaraz przed stopką.
 * - Przycisk ma mieć position: fixed i ustawione krawędzie (right i bottom albo left, right i bottom). Na telefonie zwykle: left:16px; right:16px;
 *   bottom:16px. Rozmiar miejsca zmienia się razem z rozmiarem przycisku.
 * - Miejsce ma leżeć w poziomie tam, gdzie przycisk (ten sam margines). Gdy leży gdzie indziej, przycisk przesunie się w bok płynnie
 *   na ostatnich glide pikselach przewijania przed zadokowaniem.
 * - Żaden przodek przycisku nie może mieć transform, filter ani contain: position: fixed liczy się wtedy od niego, a nie od okna.
 * - Strona w przewijanej ramce: podaj ją w opcji scroller, a przycisk połóż obok niej (position: absolute w rogu wspólnego opakowania), nie w środku.
 * - Zadokowany przycisk ma atrybut data-docked, więc możesz mu dać inny wygląd: #zapis[data-docked]{…}. Własny transform i transition zostają.
 * - Przypięty przycisk zasłania kawałek treści. Ostatnim wierszom, które mają być czytelne, zostaw miejsce z boku.
 * - Przy „ogranicz ruch” w systemie (prefers-reduced-motion) znika tylko wjazd na starcie (opcja enter). Dokowanie zostaje, bo to zwykłe przewijanie.
 *
 * Zależności: brak. Jeden plik.
 */
function dockButton(button, options) {
  const o = Object.assign(
    {
      slot: null, // miejsce dokowania: selektor albo element (wymagane)
      scroller: null, // przewijana ramka; null = okno przeglądarki
      glide: 140, // na ilu px przewijania przed dokowaniem wyrównać położenie w poziomie, gdy miejsce leży gdzie indziej
      enter: false, // true = na starcie przycisk wjeżdża spod dolnej krawędzi
      enterFrom: "500%", // skąd wjeżdża, w wysokościach przycisku
      enterDuration: 1500, // czas wjazdu w ms
      enterEase: "cubic-bezier(.55, 0, .1, 1)", // krzywa wjazdu
      enterDelay: 0, // opóźnienie wjazdu w ms
      onChange: null, // funkcja (docked) wywoływana przy zadokowaniu i odłączeniu
    },
    options || {}
  );

  const slot = typeof o.slot === "string" ? document.querySelector(o.slot) : o.slot;
  if (!button) { console.warn("dockButton: nie podano przycisku."); return null; }
  if (!slot) { console.warn("dockButton: nie ma miejsca dokowania. Podaj je w opcji slot, np. { slot: \"#miejsce\" }."); return null; }
  const reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const sc = o.scroller, source = sc || window;
  if (!/fixed|absolute/.test(getComputedStyle(button).position)) console.warn("dockButton: przycisk powinien mieć position: fixed (w przewijanej ramce: absolute obok niej).");

  // stan sprzed startu, żeby destroy() oddało HTML bez śladu
  const was = [button, slot].map((e) => e.getAttribute("style")), slotAria = slot.getAttribute("aria-hidden");
  const putStyle = (e, before) => {
    if (before === null) { if (!e.getAttribute("style")) e.removeAttribute("style"); return; }
    const t = document.createElement("i"); t.setAttribute("style", before);
    if (t.style.cssText === e.style.cssText) e.setAttribute("style", before);
  };
  const PIN = ["position", "top", "left", "right", "bottom", "width", "boxSizing", "margin"], own = {};
  PIN.forEach((k) => { own[k] = button.style[k]; });
  const ownSlot = { width: slot.style.width, height: slot.style.height, boxSizing: slot.style.boxSizing, transition: slot.style.transition };
  if (!slot.childElementCount) slot.setAttribute("aria-hidden", "true");
  Object.assign(slot.style, { boxSizing: "border-box", transition: "none" });

  // Przesunięcie idzie przez zatrzymaną animację właściwości translate: nie rusza własnego transform przycisku (np. skali po najechaniu),
  // a reguła strony *{transition:all .3s} nie może go opóźnić.
  let shift = null, sx = 0, sy = 0;
  const move = (x, y) => {
    if (Math.abs(x - sx) < 0.05 && Math.abs(y - sy) < 0.05) return;
    sx = x; sy = y;
    if (!x && !y) { if (shift) shift.cancel(); shift = null; return; }
    const k = [{ translate: `${x}px ${y}px` }, { translate: `${x}px ${y}px` }];
    if (shift) shift.effect.setKeyframes(k);
    else { shift = button.animate(k, { duration: 1, fill: "both" }); shift.pause(); }
  };

  let rest = null; // położenie przycisku w rogu
  let docked = false, anchored = false, raf = 0;

  // przypnij do treści: position: absolute przewija się razem ze stroną, więc przycisk nie drży klatkę za nią
  const anchor = (on) => {
    if (on === anchored || sc) return;
    anchored = on;
    const fade = button.style.transition;
    button.style.transition = "none"; // na czas zmiany: reguła *{transition:all} rozciągnęłaby ją na 0,3 s
    if (on) Object.assign(button.style, { position: "absolute", top: "0px", left: "0px", right: "auto", bottom: "auto", margin: "0", boxSizing: "border-box", width: rest.width + "px" });
    else PIN.forEach((k) => { button.style[k] = own[k]; });
    void button.offsetWidth;
    button.style.transition = fade;
  };

  // prostokąt bez naszego przesunięcia (i bez wjazdu z opcji enter)
  const bare = () => { const r = button.getBoundingClientRect(); return { left: r.left - sx, top: r.top - sy, width: r.width, height: r.height }; };

  const measure = () => {
    if (entering) return;
    anchor(false); move(0, 0);
    rest = bare();
    slot.style.width = button.offsetWidth + "px"; slot.style.height = button.offsetHeight + "px";
  };

  function place() {
    if (!rest) return;
    const s = slot.getBoundingClientRect(), gap = s.top - rest.top, on = gap <= 0;
    if (on) {
      anchor(true);
      const b = bare(); // w stronie: stały punkt dokumentu, w ramce: róg opakowania
      move(s.left - b.left, s.top - b.top);
    } else {
      anchor(false);
      const dx = s.left - rest.left;
      move(Math.abs(dx) < 0.5 || !o.glide ? 0 : dx * Math.max(0, 1 - gap / o.glide), 0);
    }
    if (on !== docked) {
      docked = on;
      button.toggleAttribute("data-docked", on);
      if (typeof o.onChange === "function") o.onChange(on);
    }
  }

  const frame = () => { raf = 0; if (!entering) place(); };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const layout = () => { measure(); place(); };

  // ---------- wjazd na starcie ----------
  let entering = false, timer = 0, ride = null;
  function enter() {
    if (reduce || !button.animate) return;
    layout();
    if (docked) return; // przycisk siedzi już w miejscu, np. po odświeżeniu na końcu strony
    if (ride) ride.cancel();
    clearTimeout(timer);
    entering = true;
    ride = button.animate([{ translate: `0px ${o.enterFrom}` }, { translate: "0px 0px" }], { duration: o.enterDuration, delay: o.enterDelay, easing: o.enterEase, fill: "backwards" });
    timer = setTimeout(() => { entering = false; if (ride) ride.cancel(); ride = null; layout(); }, o.enterDelay + o.enterDuration + 40);
  }

  source.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", layout);
  // rozmiar przycisku (kroje, inny napis) i wysokość treści nad miejscem też zmieniają punkt dokowania
  const ro = "ResizeObserver" in window ? new ResizeObserver(() => { if (!entering) { if (rest && !docked && Math.abs(button.offsetWidth - rest.width) + Math.abs(button.offsetHeight - rest.height) > 0.5) measure(); wake(); } }) : null;
  if (ro) { ro.observe(button); ro.observe(sc ? sc.firstElementChild || sc : document.body); }
  layout();
  if (o.enter) enter();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead && !entering) layout(); });

  let dead = false;
  return {
    refresh: () => { if (!entering) place(); }, // wołaj, gdy sam ustawiasz przewinięcie i chcesz ruchu w tej samej klatce
    relayout: layout, // wołaj po zmianie stylów przycisku albo jego krawędzi
    enter, // wjazd spod krawędzi jeszcze raz
    get docked() { return docked; },
    destroy() {
      if (dead) return;
      dead = true;
      cancelAnimationFrame(raf); clearTimeout(timer);
      source.removeEventListener("scroll", wake);
      window.removeEventListener("resize", layout);
      if (ro) ro.disconnect();
      if (ride) ride.cancel();
      if (shift) shift.cancel();
      anchor(false);
      Object.assign(slot.style, ownSlot);
      button.removeAttribute("data-docked");
      if (slotAria === null) slot.removeAttribute("aria-hidden"); else slot.setAttribute("aria-hidden", slotAria);
      putStyle(button, was[0]); putStyle(slot, was[1]);
    },
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = { dockButton };
```
