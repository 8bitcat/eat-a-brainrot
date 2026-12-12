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
  tungtung() {   // Tung Tung Tung Sahur – trästock med basebollträ
    const b = new B(), wood = 0xd9a86c, woodD = 0x9a6634, woodL = 0xf3d8a4, ring = 0xb07a44, bat = 0xb87434, batL = 0xe0a85a;
    // stocken
    b.cyl(0.34, 0.36, 1.5, wood, [0, 1.2, 0], [0, 0, 0], 12);
    b.cyl(0.335, 0.335, 0.03, woodL, [0, 1.96, 0], [0, 0, 0], 12);
    for (const r of [0.24, 0.14]) b.tor(r, 0.016, ring, [0, 1.975, 0], [PI / 2, 0, 0]);
    b.sph(0.035, ring, [0, 1.975, 0], [1, 0.4, 1]);
    // bark: mörka ränder runt om, inte över ansiktet
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * PI * 2; if (Math.cos(a) > 0.45) continue;
      b.box(0.045, 1.0 + (i % 3) * 0.16, 0.035, woodD, [Math.sin(a) * 0.35, 1.2 + (i % 2 ? 0.08 : -0.1), Math.cos(a) * 0.35], [0, a, 0]);
    }
    for (const [x, y] of [[-0.28, 0.72], [0.27, 1.88], [-0.3, 1.86]]) b.sph(0.06, woodD, [x, y, Math.sqrt(0.36 * 0.36 - x * x) - 0.02], [1, 1.3, 0.6]);
    // ansiktet: stora ögon, arga bryn, näsa, brett flin
    b.eye(-0.14, 1.58, 0.29, 0.15).eye(0.14, 1.58, 0.29, 0.15);
    for (const s of [-1, 1]) b.box(0.2, 0.05, 0.05, woodD, [s * 0.15, 1.78, 0.34], [0, 0, s * 0.35]);
    b.sph(0.065, 0xc48a50, [0, 1.42, 0.36], [1, 1.2, 0.9]);
    smile(b, 0, 1.22, 0.345, 0.22, 0.08, 0.055);
    for (let i = -2; i <= 2; i++) { const t = i / 3; b.box(0.055, 0.04, 0.03, 0xffffff, [t * 0.22, 1.24 + 0.08 * t * t + 0.015, 0.365]); }
    // vänster arm hänger, höger arm håller trät högt
    chain(b, [[-0.33, 1.15, 0], [-0.5, 0.88, 0.06], [-0.47, 0.6, 0.12]], [0.045, 0.04, 0.04], wood);
    b.sph(0.07, wood, [-0.47, 0.57, 0.12]);
    chain(b, [[0.33, 1.2, 0], [0.6, 1.42, 0.06], [0.63, 1.78, 0.1]], [0.045, 0.04, 0.04], wood);
    link(b, [0.62, 1.62, 0.1], [0.76, 2.62, -0.04], 0.035, 0.1, bat, 8);
    b.sph(0.1, bat, [0.76, 2.62, -0.04]).sph(0.055, batL, [0.62, 1.6, 0.1]);
    link(b, [0.66, 1.95, 0.07], [0.74, 2.5, -0.02], 0.03, 0.05, batL, 5);
    b.sph(0.075, wood, [0.63, 1.8, 0.1]);
    // ben och fötter
    for (const s of [-1, 1]) {
      chain(b, [[s * 0.15, 0.5, 0], [s * 0.17, 0.27, 0.03], [s * 0.18, 0.07, 0.02]], [0.05, 0.045, 0.045], wood);
      b.sph(0.11, woodD, [s * 0.18, 0.05, 0.1], [0.9, 0.5, 1.5]);
    }
    return b.done();
  },
  tralalero() {  // Tralalero Tralala – blågrå haj på tre ben i blå sneakers
    const b = new B(), grey = 0x6f90b4, greyD = 0x4f6f92, wht = 0xf4f6fa, shoe = 0x2f6fe0, shoeD = 0x1f4fb0, gum = 0x8a2030, T = -0.25;
    // kroppen, nosen lite uppåt
    b.sph(0.5, grey, [0, 1.0, 0], [0.64, 0.64, 1.25], [T, 0, 0]);
    b.sph(0.5, wht, [0, 0.93, 0.05], [0.57, 0.57, 1.15], [T, 0, 0]);
    // ögon på sidan av huvudet
    for (const s of [-1, 1]) b.eye(s * 0.2, 1.22, 0.3, 0.13);
    // munnen med tänder, ett stort leende
    b.sph(0.2, D, [0, 0.99, 0.55], [1.2, 0.36, 0.55], [T, 0, 0]);
    b.sph(0.16, gum, [0, 0.96, 0.57], [1.1, 0.2, 0.55], [T, 0, 0]);
    for (let i = -3; i <= 3; i++) { const z = 0.66 - i * i * 0.012; b.cone(0.028, 0.07, wht, [i * 0.05, 1.03 - i * i * 0.004, z], [PI, 0, 0], 4); }
    for (let i = -2; i <= 2; i++) { const z = 0.63 - i * i * 0.014; b.cone(0.025, 0.055, wht, [i * 0.055, 0.93, z], [0, 0, 0], 4); }
    // gälar
    for (const s of [-1, 1]) for (const dz of [0.06, -0.03, -0.12]) b.box(0.02, 0.15, 0.025, greyD, [s * 0.3, 1.04, dz], [0.2, 0, 0]);
    // ryggfena, bröstfenor, stjärt
    b.cone(0.24, 0.48, grey, [0, 1.48, -0.16], [-0.45, 0, 0], 4, [0.35, 1, 1]);
    for (const s of [-1, 1]) b.sph(0.22, greyD, [s * 0.36, 0.88, 0.08], [1, 0.2, 0.6], [0, s * 0.5, -s * 0.45]);
    link(b, [0, 0.86, -0.42], [0, 0.82, -0.6], 0.15, 0.07, grey, 7);
    link(b, [0, 0.82, -0.58], [0, 1.16, -0.78], 0.13, 0.0, grey, 5, [0.3, 1, 1]);
    link(b, [0, 0.82, -0.58], [0, 0.6, -0.72], 0.1, 0.0, grey, 5, [0.3, 1, 1]);
    // tre ben i blå sneakers
    for (const [x, z] of [[-0.18, 0.16], [0.18, 0.16], [0, -0.3]]) {
      chain(b, [[x, 0.78, z], [x * 1.1, 0.45, z + 0.02], [x * 1.1, 0.16, z]], [0.085, 0.075, 0.065], grey);
      const X = x * 1.1;
      b.box(0.2, 0.06, 0.36, wht, [X, 0.03, z + 0.06]);
      b.sph(0.13, shoe, [X, 0.11, z + 0.04], [0.78, 0.55, 1.3]);
      b.sph(0.08, wht, [X, 0.08, z + 0.2], [1, 0.6, 0.7]);
      b.tor(0.065, 0.02, shoeD, [X, 0.17, z - 0.02], [PI / 2, 0, 0]);
      for (const dz of [0.06, 0.12]) b.box(0.1, 0.018, 0.025, wht, [X, 0.17 - dz * 0.25, z + dz]);
    }
    return b.done();
  },
  ballerina() {  // Ballerina Cappuccina – ballerina med cappuccinokopp som huvud
    const b = new B(), skin = 0xf3c9a5, pink = 0xff7fb6, pinkL = 0xffc2de, cup = 0xfbfbfb, cupD = 0xdedee6, coffee = 0x7a4a28, foam = 0xf1dcb8;
    // ben på tå
    for (const s of [-1, 1]) {
      link(b, [s * 0.075, 0.9, 0], [s * 0.06, 0.22, 0.01], 0.055, 0.04, skin, 6);
      link(b, [s * 0.06, 0.26, 0.01], [s * 0.055, 0.0, 0.03], 0.048, 0.022, pink, 6);
      for (const dy of [0.3, 0.36]) b.tor(0.045, 0.012, pink, [s * 0.062, dy, 0.01], [PI / 2, 0, 0]);
    }
    // höfter, tutu, kropp
    b.sph(0.18, pink, [0, 0.98, 0], [1, 0.8, 0.75]);
    b.cyl(0.2, 0.5, 0.12, pinkL, [0, 0.99, 0], [0, 0, 0], 12);
    b.cyl(0.46, 0.4, 0.06, pink, [0, 1.06, 0], [0, 0, 0], 12);
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; b.sph(0.075, i % 2 ? pinkL : pink, [Math.sin(a) * 0.5, 0.95, Math.cos(a) * 0.5], [1.2, 0.6, 1.2]); }
    b.cyl(0.17, 0.12, 0.42, pink, [0, 1.25, 0], [0, 0, 0], 8);
    b.sph(0.17, pink, [0, 1.44, 0], [1, 0.4, 0.7]);
    b.cyl(0.05, 0.05, 0.12, skin, [0, 1.5, 0]);
    // koppen som huvud, med fat
    b.cyl(0.34, 0.28, 0.04, cupD, [0, 1.54, 0], [0, 0, 0], 12);
    b.cyl(0.3, 0.22, 0.38, cup, [0, 1.75, 0], [0, 0, 0], 12);
    b.tor(0.3, 0.02, cupD, [0, 1.94, 0], [PI / 2, 0, 0]);
    b.cyl(0.285, 0.285, 0.03, coffee, [0, 1.93, 0], [0, 0, 0], 12);
    b.sph(0.25, foam, [0, 1.95, 0], [1, 0.28, 1]);
    for (const [x, z] of [[0.12, 0.08], [-0.1, -0.1], [0.06, -0.14], [-0.14, 0.06]]) b.sph(0.07, 0xfff4e0, [x, 1.99, z], [1, 0.5, 1]);
    b.sph(0.05, coffee, [-0.03, 2.01, 0.03], [1, 0.4, 1]).sph(0.05, coffee, [0.04, 2.01, 0.03], [1, 0.4, 1]);
    b.cone(0.05, 0.07, coffee, [0.005, 2.01, 0.08], [PI / 2, 0, 0], 4, [1, 1, 0.4]);
    b.tor(0.1, 0.032, cup, [0.33, 1.77, 0], [0, 0, 0]);
    // ansiktet på koppen
    b.eye(-0.1, 1.79, 0.24, 0.095).eye(0.1, 1.79, 0.24, 0.095);
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) b.box(0.012, 0.05, 0.012, D, [s * 0.1 + k * 0.035, 1.89, 0.28], [0, 0, -k * 0.4]);
    b.sph(0.04, 0xe8305a, [0, 1.65, 0.27], [1.4, 0.7, 0.5]);
    for (const s of [-1, 1]) b.sph(0.045, 0xffa0b8, [s * 0.18, 1.68, 0.23], [1, 0.6, 0.4]);
    // armarna i en båge över huvudet
    for (const s of [-1, 1]) {
      chain(b, [[s * 0.16, 1.4, 0], [s * 0.42, 1.78, 0.02], [s * 0.36, 2.1, 0.03], [s * 0.08, 2.24, 0.04]], [0.04, 0.034, 0.032, 0.03], skin);
      b.sph(0.045, skin, [s * 0.07, 2.24, 0.04]);
    }
    return b.done();
  },
  boneca() {     // Boneca Ambalabu – groda i ett bildäck på människoben
    const b = new B(), tire = 0x26262c, tread = 0x3e3e48, frog = 0x5cbf4a, frogD = 0x3a8f30, belly = 0xcdeb98, skin = 0xe0a47c, skinD = 0xc08060, Y = 1.18;
    // människobenen under däcket
    for (const s of [-1, 1]) {
      chain(b, [[s * 0.16, Y - 0.35, 0], [s * 0.19, 0.42, 0.06], [s * 0.18, 0.1, 0]], [0.1, 0.08, 0.065], skin);
      b.sph(0.11, skin, [s * 0.18, 0.05, 0.1], [0.9, 0.5, 1.6]);
      for (const t of [-1, 0, 1]) b.sph(0.03, skinD, [s * 0.18 + t * 0.04, 0.04, 0.26], [1, 0.8, 1]);
      for (const [dy, dx] of [[0.3, 0.02], [0.22, -0.03], [0.5, 0.0]]) b.box(0.012, 0.05, 0.012, 0x6a4030, [s * 0.18 + dx, dy, 0.1], [0.3, 0, dx * 10]);
    }
    // grodkroppen i hålet
    b.sph(0.3, frog, [0, Y, 0], [1, 1, 0.8]).sph(0.24, belly, [0, Y - 0.04, 0.1], [1, 1, 0.55]);
    // däcket
    b.add(new THREE.TorusGeometry(0.4, 0.19, 8, 16), tire, [0, Y, 0], [0, 0, 0], [1, 1, 1.35]);
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; b.box(0.05, 0.1, 0.48, tread, [Math.cos(a) * 0.58, Y + Math.sin(a) * 0.58, 0], [0, 0, a]); }
    b.tor(0.3, 0.025, 0x5a5a66, [0, Y, 0.22]);
    // grodhuvudet ovanpå däcket
    const H = Y + 0.6;
    b.sph(0.36, frog, [0, H, 0.04], [1.3, 0.78, 1.05]);
    b.sph(0.3, belly, [0, H - 0.1, 0.12], [1.2, 0.5, 1]);
    for (const s of [-1, 1]) { b.sph(0.17, frog, [s * 0.22, H + 0.22, 0.08]); b.eye(s * 0.22, H + 0.26, 0.18, 0.15); }
    b.sph(0.3, D, [0, H - 0.08, 0.31], [1.35, 0.07, 0.4]);
    for (const s of [-1, 1]) b.sph(0.025, D, [s * 0.32, H - 0.05, 0.27]);
    for (const s of [-1, 1]) b.sph(0.022, frogD, [s * 0.05, H + 0.06, 0.38]);
    for (const [x, z] of [[-0.3, -0.1], [0.32, 0.05], [0.1, -0.2], [-0.12, 0.22]]) b.sph(0.05, frogD, [x, H + 0.15, z], [1, 0.4, 1]);
    // grodarmar som håller i däcket
    for (const s of [-1, 1]) {
      chain(b, [[s * 0.22, Y + 0.12, 0.1], [s * 0.38, Y + 0.05, 0.24], [s * 0.46, Y - 0.12, 0.3]], [0.06, 0.05, 0.045], frog);
      for (const a of [-0.5, 0, 0.5]) link(b, [s * 0.46, Y - 0.12, 0.3], [s * (0.46 + Math.sin(a) * 0.1), Y - 0.12 - Math.cos(a) * 0.1, 0.33], 0.025, 0.02, frog, 4);
    }
    return b.done();
  },
  tim() {        // Tim Cheese – mus av en ostbit
    const b = new B(), yel = 0xffd23a, rind = 0xf0b020, hole = 0xc8901a, pink = 0xff9eb0;
    // kroppen: ett ostblock med hål
    b.cyl(0.4, 0.4, 0.56, yel, [0, 0.42, -0.02], [0, PI, 0], 3);
    b.cyl(0.41, 0.41, 0.04, rind, [0, 0.14, -0.02], [0, PI, 0], 3);
    for (const [x, y, r] of [[-0.15, 0.55, 0.06], [0.14, 0.34, 0.05], [0.05, 0.6, 0.035], [-0.05, 0.28, 0.03]]) b.sph(r, hole, [x, y, 0.18], [1, 1, 0.4]);
    for (const s of [-1, 1]) for (const [t, y, r] of [[0.3, 0.5, 0.05], [0.6, 0.3, 0.04]]) b.sph(r, hole, [s * (0.35 - t * 0.35), y, 0.18 - t * 0.6], [1, 1, 1]);
    // huvudet: en ostkil med spetsen framåt = nosen
    const H = 0.86;
    b.cyl(0.42, 0.42, 0.36, yel, [0, H, 0.05], [0, 0, 0], 3);
    for (const [x, z, r] of [[-0.12, -0.05, 0.06], [0.14, -0.08, 0.05], [0.0, 0.22, 0.035]]) b.sph(r, hole, [x, H + 0.18, z], [1, 0.35, 1]);
    for (const s of [-1, 1]) for (const [t, y, r] of [[0.25, 0.02, 0.06], [0.6, 0.1, 0.045], [0.45, -0.1, 0.035]]) b.sph(r, hole, [s * 0.36 * (1 - t), H + y, -0.16 + t * 0.63]);
    b.eye(-0.12, H + 0.22, 0.12, 0.13).eye(0.12, H + 0.22, 0.12, 0.13);
    b.sph(0.06, pink, [0, H + 0.02, 0.48]);
    b.sph(0.035, D, [0, H - 0.08, 0.38], [1.3, 0.6, 0.6]);
    for (const s of [-1, 1]) for (const dy of [0.03, -0.03]) b.box(0.24, 0.01, 0.01, D, [s * 0.12, H + dy, 0.42], [0, s * 0.35, s * dy * 4]);
    // musöron
    for (const s of [-1, 1]) {
      b.cyl(0.15, 0.15, 0.04, yel, [s * 0.22, H + 0.36, -0.06], [PI / 2, 0, s * 0.2], 10);
      b.cyl(0.1, 0.1, 0.045, pink, [s * 0.22, H + 0.36, -0.05], [PI / 2, 0, s * 0.2], 10);
    }
    // armar, fötter, svans
    for (const s of [-1, 1]) {
      link(b, [s * 0.2, 0.6, 0.12], [s * 0.18, 0.46, 0.3], 0.04, 0.035, pink, 5); b.sph(0.05, pink, [s * 0.18, 0.45, 0.31]);
      b.sph(0.09, pink, [s * 0.15, 0.06, 0.16], [0.9, 0.5, 1.5]);
      link(b, [s * 0.15, 0.16, 0.06], [s * 0.15, 0.06, 0.12], 0.04, 0.04, pink, 5);
    }
    chain(b, [[0, 0.25, -0.38], [0, 0.22, -0.55], [0, 0.4, -0.66], [0, 0.62, -0.6], [0, 0.72, -0.48]], [0.035, 0.03, 0.025, 0.02, 0.015], pink, 5);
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
