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
