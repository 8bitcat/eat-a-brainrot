// Brainrot-memen, del 1 (0.4). Samma byggare som js/models.js.
import * as THREE from 'three';
import { B, PI } from './builder.js';

const D = 0x2b1240;   // mörka detaljer
// cylinder (eller kon om r1 = 0) från punkt p (radie r0) till punkt q (radie r1)
function link(b, p, q, r0, r1, c, seg = 6, s) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
  const rx = Math.acos(Math.max(-1, Math.min(1, d[1] / L))), ry = Math.atan2(d[0], d[2]);
  return b.cyl(r1, r0, L, c, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [rx, ry, 0], seg, s, 'YXZ');
}
// kedja av länkar genom punkterna, med kulor i lederna
function chain(b, P, R, c, seg = 6) {
  for (let i = 0; i < P.length - 1; i++) { link(b, P[i], P[i + 1], R[i], R[i + 1], c, seg); if (i < P.length - 2) b.sph(R[i + 1], c, P[i + 1]); }
}
// leende som en båge av mörka kulor
function smile(b, cx, cy, z, w, curve, r, c = D) {
  for (let i = 0; i <= 6; i++) { const t = i / 3 - 1; b.sph(r, c, [cx + t * w, cy + curve * t * t, z], [1, 1, 0.5]); }
}

export const MEME1 = {
  trafficlight() {   // Semaforo Suricato – grönt trafikljus med tre lampor, en surikat står vakt på toppen
    const b = new B(), box = 0x2f9a5e, boxD = 0x1f6a40, pole = 0x9aa6b8, poleD = 0x5f6a7c, fur = 0xdca65e, furL = 0xf6dfb2, furD = 0x6a4424;
    // fot och stolpe
    b.cyl(0.5, 0.5, 0.07, poleD, [0, 0.035, 0], [0, 0, 0], 10);
    b.cyl(0.3, 0.38, 0.08, pole, [0, 0.11, 0], [0, 0, 0], 10);
    b.cyl(0.07, 0.08, 0.32, pole, [0, 0.3, 0], [0, 0, 0], 8);
    b.tor(0.085, 0.016, poleD, [0, 0.3, 0], [PI / 2, 0, 0]);
    // lådan med röd, gul och grön lampa under skärmar
    const Y0 = 0.42, T = Y0 + 0.865;
    b.box(0.56, 0.84, 0.4, box, [0, Y0 + 0.42, 0]);
    b.box(0.62, 0.05, 0.46, boxD, [0, Y0 + 0.84, 0]).box(0.62, 0.05, 0.46, boxD, [0, Y0, 0]);
    [0xff3a3a, 0xffb020, 0x3aef6a].forEach((c, i) => {
      const y = Y0 + 0.68 - i * 0.26;
      b.cyl(0.115, 0.115, 0.04, boxD, [0, y, 0.205], [PI / 2, 0, 0], 12);
      b.sph(0.1, c, [0, y, 0.215], [1, 1, 0.45]).sph(0.028, 0xffffff, [-0.04, y + 0.04, 0.26]);
      b.box(0.27, 0.025, 0.13, boxD, [0, y + 0.115, 0.27], [0.35, 0, 0]);
    });
    for (const s of [-1, 1]) b.box(0.03, 0.7, 0.03, boxD, [s * 0.28, Y0 + 0.42, 0.2]);
    // surikaten står på bakbenen och spanar
    b.sph(0.19, fur, [0, T + 0.36, -0.02], [0.9, 1.6, 0.85]);
    b.sph(0.14, furL, [0, T + 0.33, 0.06], [0.9, 1.6, 0.7]);
    for (const s of [-1, 1]) { b.sph(0.1, fur, [s * 0.11, T + 0.09, 0], [1, 0.9, 1.3]); b.sph(0.065, furD, [s * 0.11, T + 0.03, 0.1], [1, 0.5, 1.4]); }
    const H = T + 0.8;
    b.sph(0.16, fur, [0, H, 0.01]);
    link(b, [0, H - 0.03, 0.1], [0, H - 0.08, 0.33], 0.09, 0.03, fur, 6);
    b.sph(0.035, furD, [0, H - 0.08, 0.33]);
    for (const s of [-1, 1]) { b.sph(0.075, furD, [s * 0.075, H + 0.03, 0.11], [1, 1.15, 0.6]); b.sph(0.05, furD, [s * 0.15, H + 0.07, -0.01], [0.6, 1, 1]); }
    b.eye(-0.075, H + 0.035, 0.13, 0.075).eye(0.075, H + 0.035, 0.13, 0.075);
    smile(b, 0, H - 0.12, 0.2, 0.04, 0.02, 0.014);
    // tassarna hålls framför bröstet
    for (const s of [-1, 1]) {
      chain(b, [[s * 0.14, T + 0.55, 0.04], [s * 0.15, T + 0.42, 0.17], [s * 0.06, T + 0.47, 0.2]], [0.045, 0.04, 0.035], fur);
      b.sph(0.04, furD, [s * 0.06, T + 0.47, 0.21]);
    }
    // svansen hänger ner längs baksidan
    chain(b, [[0, T + 0.12, -0.15], [0.05, T - 0.02, -0.26], [0.09, T - 0.3, -0.27], [0.11, T - 0.55, -0.26]], [0.065, 0.05, 0.04, 0.025], fur);
    b.sph(0.03, furD, [0.11, T - 0.57, -0.26]);
    return b.done();
  },
  submarine() {      // Sottomarino Narvalo – gul ubåt som är en narval, med horn, periskop och stjärtfena
    const b = new B(), yel = 0xffc81e, yelD = 0xe09a10, yelL = 0xfff0b0, glass = 0x5ad0ff, rim = 0x8a96a8, spot = 0x6f86b8, iv = 0xfff3d6, ivD = 0xd8c49a, Y = 0.56;
    const X = 0.475, H = 0.45, Z = 0.725, k = (z) => Math.sqrt(1 - (z / Z) ** 2);
    // skrovet med ljus buk och ringar
    b.sph(0.5, yel, [0, Y, 0], [X * 2, H * 2, Z * 2]);
    b.sph(0.5, yelL, [0, Y - 0.09, 0.03], [X * 1.82, H * 1.78, Z * 1.9]);
    for (const z of [0.3, -0.3]) b.tor(X * k(z), 0.022, yelD, [0, Y, z], [0, 0, 0], [1, H / X, 1]);
    // fönster på sidorna
    for (const s of [-1, 1]) for (const z of [0.08, -0.2]) {
      const r = X * k(z) - 0.01;
      b.cyl(0.075, 0.075, 0.05, rim, [s * r, Y + 0.06, z], [0, 0, PI / 2], 10);
      b.sph(0.058, glass, [s * (r + 0.02), Y + 0.06, z], [0.5, 1, 1]);
    }
    // narvalsfläckar på ryggen
    for (const [a, z] of [[-0.7, -0.15], [0.5, -0.4], [0.9, 0.15], [-0.3, -0.5], [0.35, 0.05], [-1.1, 0.25]]) b.sph(0.055, spot, [Math.sin(a) * X * k(z), Y + Math.cos(a) * H * k(z), z], [1, 0.45, 1]);
    // ansiktet i fören
    b.eye(-0.15, Y + 0.12, 0.6, 0.14).eye(0.15, Y + 0.12, 0.6, 0.14);
    smile(b, 0, Y - 0.13, 0.685, 0.1, 0.04, 0.025);
    for (const s of [-1, 1]) b.sph(0.05, 0xff9a6a, [s * 0.28, Y - 0.06, 0.56], [1, 0.6, 0.4]);
    // spiralhornet i pannan, ränder i två toner
    const h0 = [0, Y + 0.28, 0.5], h1 = [0, Y + 0.86, 0.88];
    for (let i = 0; i < 5; i++) {
      const t0 = i / 5, t1 = (i + 1) / 5, P = (t) => [0, h0[1] + (h1[1] - h0[1]) * t, h0[2] + (h1[2] - h0[2]) * t];
      link(b, P(t0), P(t1), 0.075 * (1 - t0) + 0.001, 0.075 * (1 - t1) + 0.001, i % 2 ? ivD : iv, 6);
    }
    // tornet med periskop
    b.cyl(0.13, 0.17, 0.3, yel, [0, Y + 0.52, -0.08], [0, 0, 0], 8, [0.8, 1, 1.5]);
    b.cyl(0.14, 0.14, 0.04, yelD, [0, Y + 0.68, -0.08], [0, 0, 0], 8, [0.8, 1, 1.5]);
    for (const s of [-1, 1]) b.cyl(0.035, 0.035, 0.03, rim, [s * 0.11, Y + 0.54, -0.08], [0, 0, PI / 2], 8);
    link(b, [0, Y + 0.68, -0.16], [0, Y + 1.0, -0.16], 0.03, 0.03, rim, 6);
    link(b, [0, Y + 1.0, -0.19], [0, Y + 1.0, -0.01], 0.045, 0.045, rim, 6);
    b.sph(0.034, glass, [0, Y + 1.0, 0.0], [1, 1, 0.5]);
    // korta bröstfenor som fötter
    for (const s of [-1, 1]) {
      link(b, [s * 0.32, Y - 0.22, 0.22], [s * 0.42, 0.06, 0.3], 0.08, 0.06, yelD, 6);
      b.sph(0.13, yelD, [s * 0.43, 0.05, 0.34], [0.8, 0.3, 1.4], [0, -s * 0.25, 0]);
    }
    // stjärten böjer ner och vilar på flukorna
    chain(b, [[0, Y - 0.05, -0.6], [0, Y - 0.18, -0.8], [0, 0.12, -0.86]], [0.17, 0.1, 0.07], yel, 7);
    for (const s of [-1, 1]) b.sph(0.17, yelD, [s * 0.16, 0.05, -0.9], [1.2, 0.25, 0.55], [0, s * 0.45, 0]);
    return b.done();
  },
  candle() {         // Candela Cigno – stearinljus som är en vit svan, lågan på huvudet och vaxdroppar
    const b = new B(), wax = 0xfdfaf0, waxS = 0xece4d4, drip = 0xfff2cf, plate = 0x2fa6c8, gold = 0xf0c040, beak = 0xff8a1a;
    // ljusfat med handtag och en vaxpöl
    b.cyl(0.46, 0.4, 0.07, plate, [0, 0.035, 0], [0, 0, 0], 12);
    b.tor(0.44, 0.03, gold, [0, 0.075, 0], [PI / 2, 0, 0]);
    b.tor(0.09, 0.028, gold, [0.52, 0.06, 0], [PI / 2, 0, 0]);
    b.sph(0.34, drip, [0.04, 0.08, 0.06], [1, 0.12, 1]);
    // svankroppen
    b.sph(0.36, wax, [0, 0.36, -0.02], [1, 0.78, 1.25]);
    for (const s of [-1, 1]) {
      b.sph(0.3, waxS, [s * 0.27, 0.48, -0.1], [0.32, 0.72, 1.1], [0.35, 0, -s * 0.3]);
      b.sph(0.2, wax, [s * 0.3, 0.6, -0.26], [0.3, 0.6, 1.0], [0.7, 0, -s * 0.35]);
    }
    link(b, [0, 0.42, -0.42], [0, 0.66, -0.64], 0.13, 0.0, wax, 5, [1, 1, 0.4]);
    // halsen: en tjock vaxpelare i en båge
    chain(b, [[0, 0.48, 0.26], [0, 0.82, 0.35], [0, 1.14, 0.24], [0, 1.4, 0.22]], [0.13, 0.12, 0.11, 0.11], wax, 8);
    // huvudet med näbb och svart knöl
    const H = 1.48;
    b.sph(0.17, wax, [0, H, 0.24]);
    link(b, [0, H - 0.04, 0.36], [0, H - 0.08, 0.58], 0.07, 0.02, beak, 6);
    b.sph(0.04, D, [0, H - 0.03, 0.4], [1.3, 1, 0.8]);
    b.eye(-0.085, H + 0.05, 0.35, 0.085).eye(0.085, H + 0.05, 0.35, 0.085);
    for (const s of [-1, 1]) b.sph(0.035, 0xffa0b8, [s * 0.14, H - 0.05, 0.33], [1, 0.6, 0.4]);
    // veken och lågan
    b.cyl(0.014, 0.014, 0.1, D, [0, H + 0.2, 0.22]);
    b.sph(0.09, 0xff8a1a, [0, H + 0.33, 0.22], [1, 1.6, 1]);
    b.cone(0.065, 0.16, 0xff8a1a, [0, H + 0.48, 0.22]);
    b.sph(0.06, 0xffd23a, [0, H + 0.32, 0.27], [1, 1.5, 1]).sph(0.03, 0xffffff, [0, H + 0.28, 0.32], [1, 1.4, 1]);
    // vaxdroppar som runnit ner
    for (const [x, y, z, l] of [[-0.13, H - 0.02, 0.16, 1], [0.12, H - 0.04, 0.12, 0.8], [0.1, 1.1, 0.33, 1.2], [-0.1, 0.85, 0.42, 1], [0.25, 0.4, 0.3, 1.1], [-0.27, 0.36, 0.26, 0.9]]) {
      b.sph(0.032, drip, [x, y, z], [0.9, 1.6 * l, 0.8]).sph(0.036, drip, [x, y - 0.05 * l, z + 0.005]);
    }
    return b.done();
  },
  wateringcan() {    // Annaffiatoio Anatra – mintgrön vattenkanna som är en anka, pipen är näbben
    const b = new B(), can = 0x4fc39a, canD = 0x2f9a74, met = 0xc8d0dc, metD = 0x8a94a4, wht = 0xfdfdf8, whtS = 0xe2e6ee, org = 0xff9a1a, orgD = 0xe0701a, Y = 0.16;
    // ankfötter med simhud
    for (const s of [-1, 1]) {
      link(b, [s * 0.18, Y + 0.12, 0.08], [s * 0.2, 0.04, 0.12], 0.045, 0.04, org, 5);
      b.sph(0.14, org, [s * 0.2, 0.03, 0.24], [1, 0.22, 1.2]);
      for (const a of [-0.45, 0, 0.45]) b.sph(0.03, orgD, [s * 0.2 + Math.sin(a) * 0.12, 0.04, 0.24 + Math.cos(a) * 0.15], [1, 0.6, 1]);
    }
    // kannan: botten, kropp, metallband och kupigt lock
    b.cyl(0.42, 0.44, 0.06, metD, [0, Y + 0.03, 0], [0, 0, 0], 12, [1, 1, 1.15]);
    b.cyl(0.39, 0.43, 0.72, can, [0, Y + 0.42, 0], [0, 0, 0], 12, [1, 1, 1.15]);
    b.tor(0.43, 0.026, met, [0, Y + 0.13, 0], [PI / 2, 0, 0], [1, 1.15, 1]);
    b.tor(0.395, 0.026, met, [0, Y + 0.76, 0], [PI / 2, 0, 0], [1, 1.15, 1]);
    b.sph(0.39, canD, [0, Y + 0.78, 0], [1, 0.25, 1.15]);
    b.sph(0.12, 0x6ad0ff, [0, Y + 0.45, 0.47], [1, 1.3, 0.3]).sph(0.04, 0xffffff, [-0.03, Y + 0.5, 0.5]);
    // handtaget bak, med stjärtfjädrar på toppen
    chain(b, [[0, Y + 0.7, -0.4], [0, Y + 0.92, -0.62], [0, Y + 0.7, -0.8], [0, Y + 0.42, -0.74], [0, Y + 0.26, -0.48]], [0.045, 0.045, 0.045, 0.045, 0.045], met);
    for (const a of [-0.35, 0, 0.35]) link(b, [Math.sin(a) * 0.03, Y + 0.92, -0.64], [Math.sin(a) * 0.14, Y + 1.12, -0.74], 0.06, 0.0, wht, 5);
    // vingar på sidorna
    for (const s of [-1, 1]) {
      b.sph(0.3, wht, [s * 0.42, Y + 0.45, -0.06], [0.24, 0.68, 1.1], [0.2, 0, s * 0.1]);
      for (const dy of [-0.08, 0.06]) link(b, [s * 0.45, Y + 0.38 + dy, -0.22], [s * 0.47, Y + 0.32 + dy, -0.45], 0.07, 0.0, whtS, 4);
    }
    // ankhuvudet på toppen
    const H = Y + 1.08;
    b.cyl(0.13, 0.17, 0.3, wht, [0, Y + 0.86, 0.18]);
    b.sph(0.25, wht, [0, H, 0.2]);
    b.eye(-0.1, H + 0.06, 0.39, 0.1).eye(0.1, H + 0.06, 0.39, 0.1);
    for (const s of [-1, 1]) b.sph(0.045, 0xffa0b8, [s * 0.18, H - 0.07, 0.36], [1, 0.6, 0.4]);
    b.sph(0.06, wht, [0.02, H + 0.25, 0.18], [1, 1.4, 1]);
    // pipen = näbben, platt och orange, med stril i spetsen
    const p0 = [0, H - 0.06, 0.38], p1 = [0, H - 0.16, 0.72], p2 = [0, H - 0.19, 0.82];
    link(b, p0, p1, 0.09, 0.055, org, 8, [1, 1, 0.55]);
    link(b, p1, p2, 0.06, 0.11, orgD, 8, [1, 1, 0.6]);
    for (const x of [-0.05, 0, 0.05]) for (const t of [-0.03, 0.03]) b.sph(0.014, D, [x, p2[1] + t * 0.96, p2[2] + 0.012 - t * 0.28]);
    return b.done();
  },
  eraser() {         // Gomma Bruchina – rosa och blått radergummi som är en larv i segment
    const b = new B(), pink = 0xff7aa8, pinkL = 0xffb2cc, blue = 0x4a8ef0, blueL = 0x9cc4ff, paper = 0xfaf6ea;
    // segmenten bakifrån, kroppen svänger i en båge åt sidan
    const SEG = [[-0.53, 0.13, -0.33, 1.3, 0.28, 0.22, 0.24, blue], [-0.32, 0.15, -0.26, 1.0, 0.32, 0.26, 0.26, pink], [-0.1, 0.16, -0.12, 0.6, 0.34, 0.28, 0.26, blue]];
    for (const [x, y, z, a, w, h, d, c] of SEG) b.box(w, h, d, c, [x, y, z], [0, a, 0]);
    b.box(0.34, 0.27, 0.15, paper, [-0.32, 0.15, -0.26], [0, 1.0, 0]).box(0.345, 0.05, 0.155, blue, [-0.32, 0.2, -0.26], [0, 1.0, 0]);
    b.box(0.34, 0.3, 0.26, pink, [0, 0.38, 0.06], [-0.55, 0, 0]);
    // huvudet: ett rosa block med nött hörn
    const H = 0.7;
    b.box(0.42, 0.36, 0.32, pink, [0, H, 0.14]);
    b.sph(0.08, pinkL, [0.19, H + 0.16, 0.18], [1, 0.6, 1]);
    b.eye(-0.1, H + 0.04, 0.31, 0.11).eye(0.1, H + 0.04, 0.31, 0.11);
    smile(b, 0, H - 0.11, 0.305, 0.07, 0.025, 0.02);
    for (const s of [-1, 1]) b.sph(0.04, 0xff4a80, [s * 0.17, H - 0.07, 0.3], [1, 0.6, 0.4]);
    // antenner
    for (const s of [-1, 1]) { link(b, [s * 0.09, H + 0.17, 0.1], [s * 0.18, H + 0.4, 0.14], 0.02, 0.015, D, 4); b.sph(0.045, blueL, [s * 0.18, H + 0.42, 0.14]); }
    // små armar och fötter under varje segment
    for (const s of [-1, 1]) { link(b, [s * 0.16, 0.5, 0.12], [s * 0.21, 0.4, 0.26], 0.035, 0.03, pink, 5); b.sph(0.04, pink, [s * 0.21, 0.4, 0.27]); }
    for (const [x, , z, a] of SEG) for (const s of [-1, 1]) b.sph(0.04, D, [x + s * 0.11 * Math.cos(a), 0.035, z - s * 0.11 * Math.sin(a)], [1, 0.9, 1.1]);
    // radersmulor
    for (const [x, z, c] of [[0.32, 0.2, pinkL], [0.36, 0.08, pink], [-0.22, 0.24, blueL]]) b.sph(0.03, c, [x, 0.03, z]);
    return b.done();
  },
  blueberry() {  // Blueberrinni Octopussini – blåbär med bläckfiskarmar
    const b = new B(), blue = 0x2c3c9c, bloom = 0x7a8ad8, crown = 0x1a2050, arm = 0x4250c0, armL = 0x9aa4f0;
    b.sph(0.55, blue, [0, 0.95, 0], [1, 0.92, 1]);
    b.sph(0.13, bloom, [-0.3, 1.22, 0.32], [1, 0.7, 0.5]).sph(0.05, 0xffffff, [-0.33, 1.26, 0.38]);
    b.sph(0.1, bloom, [0.38, 0.8, 0.3], [0.6, 1, 0.5]);
    // kronan (foderbladen) på toppen
    const top = 0.95 + 0.55 * 0.92;
    b.cyl(0.15, 0.12, 0.08, crown, [0, top, 0], [0, 0, 0], 10).sph(0.08, 0x10142e, [0, top + 0.03, 0], [1, 0.4, 1]);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; link(b, [Math.sin(a) * 0.1, top + 0.03, Math.cos(a) * 0.1], [Math.sin(a) * 0.26, top + 0.12, Math.cos(a) * 0.26], 0.07, 0.0, crown, 4, [1, 1, 0.35]); }
    // ansikte
    b.eye(-0.18, 1.06, 0.45, 0.16).eye(0.18, 1.06, 0.45, 0.16);
    smile(b, 0, 0.8, 0.5, 0.12, 0.05, 0.035);
    for (const s of [-1, 1]) b.sph(0.06, 0x8a6ae0, [s * 0.32, 0.86, 0.42], [1, 0.6, 0.4]);
    // åtta armar som böjer upp i spetsen
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * PI * 2 + PI / 8, S = Math.sin(a), C = Math.cos(a);
      chain(b, [[S * 0.28, 0.55, C * 0.28], [S * 0.5, 0.22, C * 0.5], [S * 0.72, 0.09, C * 0.72], [S * 0.86, 0.2, C * 0.86]], [0.11, 0.08, 0.055, 0.02], arm);
      b.sph(0.03, armL, [S * 0.62, 0.17, C * 0.62]);
      b.sph(0.025, armL, [S * 0.76, 0.15, C * 0.76]);
    }
    return b.done();
  },
  bicus() {      // Brri Brri Bicus Dicus Bombicus – fågel i romersk soldatutrustning
    const b = new B(), feath = 0x9a6a3e, featL = 0xe0c098, beak = 0xffa020, steel = 0xc0c6d0, steelD = 0x8a909c, bronze = 0xd9a441, bronzeD = 0xa87828, red = 0xd8282e, redD = 0x9a1e24;
    // kropp + bröstharnesk + läderremmar
    b.sph(0.42, feath, [0, 0.75, 0], [1, 1.05, 0.95]);
    b.sph(0.38, bronze, [0, 0.8, 0.08], [1, 0.95, 0.75]);
    b.box(0.03, 0.3, 0.02, bronzeD, [0, 0.82, 0.37]);
    for (const s of [-1, 1]) b.sph(0.1, bronzeD, [s * 0.12, 0.92, 0.33], [1.2, 0.5, 0.3]);
    b.tor(0.37, 0.035, 0x6a4020, [0, 0.55, 0.04], [PI / 2, 0, 0]);
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.42; b.box(0.08, 0.16, 0.03, i % 2 ? redD : red, [Math.sin(a) * 0.36, 0.43, Math.cos(a) * 0.36 + 0.02], [0, a, 0]); }
    // huvud, ögon, näbb
    b.sph(0.3, feath, [0, 1.28, 0.05]).sph(0.2, featL, [0, 1.2, 0.18], [1, 0.8, 0.7]);
    b.eye(-0.12, 1.32, 0.27, 0.12).eye(0.12, 1.32, 0.27, 0.12);
    link(b, [0, 1.2, 0.3], [0, 1.16, 0.55], 0.09, 0.0, beak, 6);
    // hjälmen med röd kam
    b.sph(0.33, steel, [0, 1.38, 0], [1.02, 0.72, 1.05]);
    b.tor(0.31, 0.03, bronze, [0, 1.42, 0.02], [PI / 2, 0, 0], [1.02, 1.08, 1]);
    for (const s of [-1, 1]) b.box(0.05, 0.22, 0.18, steelD, [s * 0.3, 1.2, 0.08], [0, 0, s * 0.1]);
    for (let k = -4; k <= 4; k++) {
      const t = k * 0.27;
      b.box(0.07, 0.26, 0.1, k % 2 ? redD : red, [0, 1.38 + Math.cos(t) * 0.34, Math.sin(t) * 0.42 - 0.02], [t, 0, 0]);
    }
    b.box(0.05, 0.06, 0.62, steelD, [0, 1.62, -0.02]);
    // stjärtfjädrar
    for (const s of [-1, 0, 1]) link(b, [s * 0.06, 0.62, -0.32], [s * 0.14, 0.5, -0.62], 0.09, 0.0, feath, 4, [1, 1, 0.35]);
    // ben
    for (const s of [-1, 1]) {
      link(b, [s * 0.13, 0.4, 0], [s * 0.15, 0.04, 0.03], 0.035, 0.03, beak, 5);
      for (const a of [-0.5, 0, 0.5]) link(b, [s * 0.15, 0.03, 0.03], [s * 0.15 + Math.sin(a) * 0.14, 0.02, 0.03 + Math.cos(a) * 0.14], 0.03, 0.02, beak, 4);
    }
    // vänster vinge: rund sköld
    link(b, [-0.36, 0.9, 0], [-0.5, 0.72, 0.18], 0.1, 0.06, feath, 6);
    b.cyl(0.3, 0.3, 0.05, red, [-0.5, 0.74, 0.28], [PI / 2, -0.5, 0], 12, undefined, 'YXZ');
    b.tor(0.3, 0.03, bronze, [-0.5, 0.74, 0.28], [0, -0.5, 0]);
    b.sph(0.08, bronze, [-0.5 + Math.sin(-0.5) * 0.04, 0.74, 0.28 + Math.cos(0.5) * 0.04]);
    // höger vinge: kort svärd
    link(b, [0.36, 0.9, 0], [0.5, 0.74, 0.2], 0.1, 0.06, feath, 6);
    b.sph(0.065, feath, [0.5, 0.74, 0.22]);
    link(b, [0.48, 0.66, 0.2], [0.53, 0.82, 0.26], 0.03, 0.03, 0x6a4020, 5);
    b.box(0.2, 0.04, 0.06, bronze, [0.53, 0.83, 0.26], [0, 0, 0.3]);
    b.sph(0.04, bronze, [0.47, 0.64, 0.19]);
    link(b, [0.54, 0.84, 0.27], [0.66, 1.3, 0.42], 0.06, 0.005, steel, 4, [1, 1, 0.3]);
    return b.done();
  },
  cocofanto() {  // Cocofanto Elefanto – elefant vars kropp är en hårig kokosnöt
    const b = new B(), coco = 0x6b4226, hair = 0x9a6a3a, hairD = 0x4a2c18, meat = 0xfaf6ec, milk = 0xe6e0cc, grey = 0x9aa0ac, greyD = 0x7a808c, tusk = 0xfff8e8, pink = 0xf0a8b0, C = 1.05;
    b.sph(0.6, coco, [0, C, 0], [1, 0.95, 1]);
    // hårtussar över hela nöten
    for (let i = 0; i < 26; i++) {
      const y = 1 - (i + 0.5) / 26 * 1.6, r = Math.sqrt(1 - y * y), a = i * 2.4;
      const n = [Math.sin(a) * r, y, Math.cos(a) * r]; if (n[2] > 0.55 && Math.abs(n[1]) < 0.5) continue;
      const p = [n[0] * 0.6, C + n[1] * 0.57, n[2] * 0.6];
      link(b, p, [p[0] + n[0] * 0.09, p[1] + n[1] * 0.09 - 0.02, p[2] + n[2] * 0.09], 0.045, 0.0, i % 3 ? hair : hairD, 4);
    }
    // uppskuren topp med vitt kokoskött
    b.sph(0.36, meat, [0, C + 0.5, 0], [1, 0.2, 1]).sph(0.27, milk, [0, C + 0.53, 0], [1, 0.16, 1]);
    // ansikte
    b.eye(-0.22, C + 0.15, 0.48, 0.16).eye(0.22, C + 0.15, 0.48, 0.16);
    // snabel
    chain(b, [[0, C - 0.05, 0.5], [0, C - 0.3, 0.68], [0, C - 0.55, 0.74], [0, C - 0.68, 0.86], [0, C - 0.6, 0.96]], [0.15, 0.12, 0.09, 0.07, 0.065], grey, 7);
    for (const dy of [-0.18, -0.3, -0.42]) b.tor(0.11 - dy * 0.05, 0.012, greyD, [0, C + dy, 0.64 + dy * -0.1], [PI / 2 - 0.6, 0, 0]);
    // betar
    for (const s of [-1, 1]) chain(b, [[s * 0.17, C - 0.22, 0.5], [s * 0.22, C - 0.34, 0.66], [s * 0.24, C - 0.28, 0.8]], [0.055, 0.04, 0.0], tusk, 5);
    // stora öron
    for (const s of [-1, 1]) {
      b.sph(0.34, grey, [s * 0.6, C + 0.08, -0.04], [0.14, 1, 0.85], [0, -s * 0.35, s * 0.15]);
      b.sph(0.25, pink, [s * 0.6 + s * 0.035, C + 0.08, 0.0], [0.1, 0.9, 0.75], [0, -s * 0.35, s * 0.15]);
    }
    // fyra elefantben med naglar
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      b.cyl(0.13, 0.14, 0.6, grey, [sx * 0.3, 0.3, sz * 0.24], [0, 0, 0], 8);
      for (const t of [-1, 0, 1]) b.sph(0.035, tusk, [sx * 0.3 + t * 0.06, 0.04, sz * 0.24 + 0.13], [1, 1, 0.6]);
    }
    link(b, [0, C - 0.25, -0.55], [0, C - 0.55, -0.66], 0.03, 0.025, grey, 4); b.sph(0.05, hairD, [0, C - 0.58, -0.67]);
    return b.done();
  },
  svinino() {    // Svinino Bombondino – svart bomb med grisansikte och lunta
    const b = new B(), bomb = 0x24242c, shine = 0x60607a, pink = 0xff9ab4, pinkD = 0xe8708f, cap = 0x8a8e98, fuse = 0xc8a070, Y = 0.8;
    b.sph(0.55, bomb, [0, Y, 0]);
    b.sph(0.1, shine, [-0.3, Y + 0.32, 0.25], [1, 1.4, 0.5]).sph(0.04, 0xffffff, [-0.33, Y + 0.4, 0.29]);
    // grisansiktet
    b.sph(0.38, pink, [0, Y - 0.05, 0.42], [1, 0.85, 0.4]);
    b.cyl(0.15, 0.15, 0.12, pinkD, [0, Y - 0.12, 0.58], [PI / 2, 0, 0], 10);
    for (const s of [-1, 1]) b.sph(0.035, D, [s * 0.055, Y - 0.12, 0.645], [1, 1.3, 0.5]);
    b.eye(-0.15, Y + 0.1, 0.5, 0.12).eye(0.15, Y + 0.1, 0.5, 0.12);
    smile(b, 0, Y - 0.3, 0.535, 0.08, 0.03, 0.025);
    for (const s of [-1, 1]) b.sph(0.05, 0xff6a8a, [s * 0.27, Y - 0.12, 0.48], [1, 0.6, 0.4]);
    for (const s of [-1, 1]) {
      b.cone(0.14, 0.24, pink, [s * 0.32, Y + 0.48, 0.08], [0.2, 0, -s * 0.5], 4);
      b.cone(0.08, 0.16, pinkD, [s * 0.33, Y + 0.47, 0.13], [0.2, 0, -s * 0.5], 4);
    }
    // lock, lunta, gnista
    b.cyl(0.13, 0.15, 0.12, cap, [0, Y + 0.58, -0.05]).tor(0.13, 0.025, 0x6a6e78, [0, Y + 0.64, -0.05], [PI / 2, 0, 0]);
    chain(b, [[0, Y + 0.62, -0.05], [0.04, Y + 0.8, -0.1], [0.16, Y + 0.92, -0.06], [0.22, Y + 1.0, 0.02]], [0.035, 0.032, 0.03, 0.028], fuse, 5);
    const F = [0.24, Y + 1.04, 0.04];
    b.sph(0.08, 0xffe24a, F).sph(0.05, 0xffffff, F);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; link(b, F, [F[0] + Math.cos(a) * 0.17, F[1] + Math.sin(a) * 0.17, F[2]], 0.04, 0.0, i % 2 ? 0xff8a1a : 0xffd23a, 4); }
    // grisfötter och knorr
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      b.cyl(0.08, 0.09, 0.26, pink, [sx * 0.24, 0.17, sz * 0.2], [0, 0, 0], 8);
      b.cyl(0.095, 0.095, 0.06, D, [sx * 0.24, 0.03, sz * 0.2], [0, 0, 0], 8);
      b.box(0.02, 0.065, 0.2, pink, [sx * 0.24, 0.035, sz * 0.2]);
    }
    b.tor(0.07, 0.025, pink, [0, Y - 0.05, -0.58], [0, 0, 0]);
    b.tor(0.04, 0.022, pink, [0.05, Y + 0.04, -0.62], [0, 0, 0]);
    return b.done();
  },
};
