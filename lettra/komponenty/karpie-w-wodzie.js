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
