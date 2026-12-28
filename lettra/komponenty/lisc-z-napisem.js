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
