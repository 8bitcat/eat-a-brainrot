// Nya brainrots, del 2 (0.3). Samma byggare som js/models.js.
import { B, PI } from './builder.js';

const DARK = 0x2b1240;

export const MORE2 = {
  teapot() {   // Teiera Riccetta – tekanna som är en igelkott
    const b = new B(), body = 0xf7e3c4, blue = 0x3f8fe0, sp = [0x6b3f22, 0x8a5530], cy = 0.58;
    b.sph(0.5, body, [0, cy, 0], [1.1, 0.9, 1.1]);
    b.cyl(0.57, 0.57, 0.07, blue, [0, 0.42, 0], [0, 0, 0], 12);                       // blått band
    b.cyl(0.3, 0.37, 0.1, blue, [0, 1.02, 0], [0, 0, 0], 10).cyl(0.06, 0.08, 0.08, blue, [0, 1.1, 0]).sph(0.09, 0xffcf3a, [0, 1.19, 0]);
    // taggar över ryggen
    for (let i = 0; i < 5; i++) for (let j = 0; j < 11; j++) {
      const th = 0.8 + i * 0.25, ph = PI * 0.38 + (j / 10) * PI * 1.24 + (i % 2) * 0.1;
      if (Math.abs(ph - PI) < 0.4 && th > 1.2) continue;                               // plats för handtaget
      const dx = Math.sin(th) * Math.sin(ph), dy = Math.cos(th), dz = Math.sin(th) * Math.cos(ph);
      b.cyl(0, 0.085, 0.28, sp[(i + j) % 2], [dx * 0.6, cy + dy * 0.5, dz * 0.6], [th, ph, 0], 5, undefined, 'YXZ');
    }
    b.tor(0.2, 0.06, blue, [0, 0.62, -0.68], [0, PI / 2, 0]);                         // handtag
    // pip = nos
    b.cyl(0.07, 0.15, 0.55, body, [0, 0.62, 0.72], [1.05, 0, 0]).sph(0.09, DARK, [0, 0.76, 0.96]);
    b.eye(-0.2, 0.78, 0.44, 0.13).eye(0.2, 0.78, 0.44, 0.13);
    for (const s of [-1, 1]) {
      b.sph(0.08, 0xff9ab0, [s * 0.34, 0.6, 0.42], [1, 0.6, 0.5]);                    // kinder
      b.sph(0.09, 0xd8a878, [s * 0.36, 0.95, 0.22], [1, 1, 0.5]);                     // öron
      for (const z of [0.22, -0.22]) b.sph(0.11, 0xe0a070, [s * 0.22, 0.14, z], [1, 0.7, 1.3]);
    }
    return b.done();
  },
  donut() {    // Ciambella Castoro – munk med rosa glasyr som är en bäver
    const b = new B(), dough = 0xd9974f, pink = 0xff7ab8, fur = 0x7a4a26, R = 0.5, cy = 0.8;
    b.tor(R, 0.24, dough, [0, cy, 0]).tor(R, 0.22, pink, [0, cy, 0.08]);
    for (const a of [1.2, 2.0, 3.3, 4.3, 5.1]) b.sph(0.06, pink, [Math.sin(a) * (R + 0.2), cy + Math.cos(a) * (R + 0.2) - 0.03, 0.12], [1, 1.5, 0.8]);   // droppar
    const sprC = [0xffffff, 0x4fc3ff, 0xffe14d, 0x9be24f, 0x7a5aff];
    for (let i = 0; i < 16; i++) {
      const a = 0.75 + (i / 16) * (PI * 2 - 1.5), d = ((i * 7) % 3 - 1) * 0.1;
      const z = 0.08 + (0.22 - Math.abs(d)) + 0.01;
      b.box(0.1, 0.03, 0.03, sprC[i % 5], [Math.sin(a) * (R + d), cy + Math.cos(a) * (R + d), z], [0, 0, i * 1.3]);
    }
    // ansiktet på övre bågen, hålet blir munnen
    b.eye(-0.18, cy + 0.48, 0.25, 0.13).eye(0.18, cy + 0.48, 0.25, 0.13);
    b.sph(0.065, DARK, [0, cy + 0.36, 0.24], [1.3, 0.9, 1]);
    for (const s of [-1, 1]) {
      b.box(0.08, 0.15, 0.04, 0xffffff, [s * 0.045, cy + 0.22, 0.14]);
      b.sph(0.1, fur, [s * 0.42, cy + 0.62, 0], [1, 1, 0.7]).sph(0.05, 0xffa0b0, [s * 0.42, cy + 0.62, 0.06], [1, 1, 0.5]);
      b.cyl(0.07, 0.07, 0.3, fur, [s * 0.86, cy - 0.05, 0.05], [0, 0, s * 1.2]).sph(0.09, fur, [s * 1.0, cy - 0.12, 0.08]);
      b.sph(0.12, fur, [s * 0.2, 0.06, 0.1], [1, 0.6, 1.5]);
    }
    // platt paddelsvans bakom
    b.box(0.46, 0.07, 0.62, 0x5a3a22, [0, 0.12, -0.55], [-0.25, 0, 0]);
    for (let i = 0; i < 3; i++) b.box(0.48, 0.02, 0.03, 0x3e2614, [0, 0.16 + i * 0.045, -0.36 - i * 0.18], [-0.25, 0, 0]);
    b.box(0.03, 0.02, 0.6, 0x3e2614, [0, 0.16, -0.55], [-0.25, 0, 0]);
    return b.done();
  },
  backpack() { // Zainetto Koala – skolryggsäck som är en koala
    const b = new B(), grey = 0x8f97a6, light = 0xd3d7e0, strap = 0x3a5fc0, yel = 0xffcf3a;
    b.box(0.9, 0.95, 0.5, grey, [0, 0.6, 0]).cyl(0.45, 0.45, 0.5, grey, [0, 1.07, 0], [PI / 2, 0, 0], 12);
    b.box(0.92, 0.04, 0.52, 0x6f7786, [0, 0.14, 0]);
    // framficka med blixtlås
    b.box(0.64, 0.42, 0.14, light, [0, 0.42, 0.3]).box(0.6, 0.03, 0.02, 0x6f7786, [0, 0.6, 0.375]).box(0.05, 0.1, 0.03, yel, [0.2, 0.55, 0.385]);
    b.box(0.03, 0.4, 0.02, 0x6f7786, [0, 0.42, 0.375]);
    // ansikte: ögon + stor svart näsa
    b.eye(-0.22, 1.13, 0.26, 0.13).eye(0.22, 1.13, 0.26, 0.13);
    b.sph(0.13, DARK, [0, 0.93, 0.28], [0.85, 1.2, 0.6]).sph(0.03, 0xffffff, [0.04, 1.0, 0.35]);
    b.box(0.12, 0.03, 0.02, DARK, [0, 0.76, 0.26]);
    for (const s of [-1, 1]) {
      // stora runda öron
      b.sph(0.28, grey, [s * 0.5, 1.42, 0], [1, 1, 0.55]).sph(0.18, 0xf2d6e0, [s * 0.5, 1.42, 0.08], [1, 1, 0.45]);
      for (const [dx, dy] of [[0.24, 0.12], [0.2, -0.18], [0.05, 0.27]]) b.sph(0.08, 0xeef0f4, [s * (0.5 + dx), 1.42 + dy, 0.03]);
      // armar som kramar fickan
      for (let k = 0; k < 4; k++) { const t = k / 3; b.sph(0.12, grey, [s * (0.5 - t * 0.2), 0.78 - t * 0.28, 0.08 + t * 0.32]); }
      b.sph(0.11, grey, [s * 0.3, 0.48, 0.42]);
      for (const dx of [-0.04, 0.04]) b.cone(0.02, 0.06, DARK, [s * 0.3 + dx, 0.4, 0.48], [PI + 0.4, 0, 0], 4);
      // fötter
      b.sph(0.12, grey, [s * 0.25, 0.08, 0.22], [1, 0.7, 1.3]);
      // axelremmar på baksidan
      b.box(0.11, 0.85, 0.05, strap, [s * 0.22, 0.72, -0.28]).box(0.13, 0.08, 0.06, yel, [s * 0.22, 0.4, -0.29]);
      b.box(0.11, 0.05, 0.2, strap, [s * 0.22, 1.16, -0.22]);
    }
    b.tor(0.13, 0.035, strap, [0, 1.55, -0.05]);                                       // bärhandtag
    return b.done();
  },
  guitar() {   // Chitarrina Volpina – akustisk gitarr som är en räv
    const b = new B(), side = 0xc8561a, top = 0xff8a2a, wood = 0x7a4a26, white = 0xfff4e6, blk = 0x2b1a20;
    b.cyl(0.5, 0.5, 0.28, side, [0, 0.62, 0], [PI / 2, 0, 0], 12).cyl(0.38, 0.38, 0.28, side, [0, 1.12, 0], [PI / 2, 0, 0], 12);
    b.cyl(0.47, 0.47, 0.03, top, [0, 0.62, 0.14], [PI / 2, 0, 0], 12).cyl(0.35, 0.35, 0.03, top, [0, 1.12, 0.14], [PI / 2, 0, 0], 12);
    // vit nosparti med ljudhålet som mun
    b.cyl(0.29, 0.29, 0.03, white, [0, 0.82, 0.16], [PI / 2, 0, 0], 10);
    b.cyl(0.14, 0.14, 0.03, DARK, [0, 0.8, 0.18], [PI / 2, 0, 0], 10).tor(0.15, 0.02, 0x8a4a1a, [0, 0.8, 0.18]);
    b.sph(0.07, blk, [0, 1.03, 0.2], [1.3, 0.9, 0.8]);
    b.eye(-0.17, 1.22, 0.17, 0.12).eye(0.17, 1.22, 0.17, 0.12);
    b.box(0.32, 0.06, 0.05, wood, [0, 0.42, 0.17]);                                     // stall
    // hals, huvud och strängar
    b.box(0.15, 1.0, 0.14, wood, [0, 1.85, 0.04]);
    for (let i = 0; i < 4; i++) b.box(0.15, 0.02, 0.15, 0xd8c8a0, [0, 1.5 + i * 0.18, 0.04]);
    b.box(0.26, 0.36, 0.12, 0x5a3418, [0, 2.48, 0.03]);
    for (const x of [-0.05, 0, 0.05]) b.box(0.012, 2.0, 0.012, 0xf0f0f0, [x, 1.44, 0.2]);
    for (const s of [-1, 1]) {
      for (const y of [2.4, 2.54]) b.sph(0.045, 0xffcf3a, [s * 0.16, y, 0.03]);
      b.cone(0.11, 0.28, top, [s * 0.17, 2.76, 0.03], [0, 0, -s * 0.45], 4).cone(0.05, 0.12, blk, [s * 0.23, 2.86, 0.03], [0, 0, -s * 0.45], 4);
      b.cyl(0.06, 0.05, 0.14, blk, [s * 0.24, 0.07, 0.02]).sph(0.07, blk, [s * 0.24, 0.03, 0.07], [1, 0.6, 1.3]);
    }
    // yvig svans med vit spets
    b.sph(0.16, top, [0.36, 0.3, -0.2], [1.3, 0.9, 1]).sph(0.2, top, [0.62, 0.42, -0.16], [1.3, 1, 1]).sph(0.22, top, [0.82, 0.68, -0.12], [1, 1.3, 1]);
    b.sph(0.17, white, [0.85, 0.95, -0.1], [1, 1.35, 1]).sph(0.08, white, [0.83, 1.12, -0.1]);
    return b.done();
  },
  scooter() {  // Monopattino Maialino – sparkcykel med en rosa gris
    const b = new B(), pink = 0xffa0b8, dpink = 0xff7a9a, teal = 0x2fb8b0, steel = 0xb8c0cc, tire = 0x26263a, hoof = 0x6a3a3a;
    b.box(0.3, 0.07, 1.2, teal, [0, 0.2, 0]).box(0.24, 0.02, 1.0, 0x3a3a48, [0, 0.24, -0.02]);
    for (const z of [-0.6, 0.62]) b.cyl(0.15, 0.15, 0.1, tire, [0, 0.15, z], [0, 0, PI / 2], 10).cyl(0.07, 0.07, 0.12, 0xffcf3a, [0, 0.15, z], [0, 0, PI / 2], 8);
    b.box(0.16, 0.03, 0.3, teal, [0, 0.33, -0.6], [0.2, 0, 0]);
    b.cyl(0.04, 0.04, 0.9, steel, [0, 0.62, 0.6], [-0.08, 0, 0]).box(0.12, 0.12, 0.12, teal, [0, 0.26, 0.6]);
    b.cyl(0.035, 0.035, 0.7, steel, [0, 1.06, 0.56], [0, 0, PI / 2]);
    for (const s of [-1, 1]) b.cyl(0.05, 0.05, 0.14, teal, [s * 0.33, 1.06, 0.56], [0, 0, PI / 2]);
    // grisen
    b.sph(0.34, pink, [0, 0.58, -0.12], [1, 1.05, 1.2]);
    b.sph(0.3, pink, [0, 1.08, 0.1]);
    b.cyl(0.12, 0.13, 0.12, dpink, [0, 1.02, 0.4], [PI / 2, 0, 0], 8);
    for (const s of [-1, 1]) b.sph(0.03, DARK, [s * 0.045, 1.02, 0.465]);
    b.eye(-0.13, 1.2, 0.3, 0.11).eye(0.13, 1.2, 0.3, 0.11);
    for (const s of [-1, 1]) {
      b.cone(0.11, 0.22, dpink, [s * 0.2, 1.36, 0.16], [1.1, 0, -s * 0.45], 4);
      b.sph(0.05, 0xff6a8a, [s * 0.22, 1.0, 0.3], [1, 0.6, 0.5]);
      // framben till styret
      b.cyl(0.07, 0.07, 0.48, pink, [s * 0.25, 0.92, 0.33], [PI / 2 - 0.35, 0, 0]).sph(0.075, hoof, [s * 0.3, 1.06, 0.56]);
      // bakben på brädan
      b.cyl(0.08, 0.08, 0.14, pink, [s * 0.16, 0.3, -0.12]).box(0.13, 0.06, 0.15, hoof, [s * 0.16, 0.26, -0.08]);
    }
    // knorr
    b.tor(0.07, 0.025, dpink, [0, 0.66, -0.56], [0, PI / 2, 0]).tor(0.045, 0.022, dpink, [0, 0.76, -0.6], [0, PI / 2, 0]);
    return b.done();
  },
  bin() {      // Bidone Procione – soptunna av plåt som är en tvättbjörn
    const b = new B(), tin = 0xb8c2cf, rib = 0x8d98a8, fur = 0x7d7380, mask = 0x2b2b35, white = 0xf6f6f8;
    b.cyl(0.45, 0.4, 1.0, tin, [0, 0.55, 0], [0, 0, 0], 12);
    for (const y of [0.25, 0.55, 0.88]) b.cyl(0.465, 0.465, 0.05, rib, [0, y, 0], [0, 0, 0], 12);
    b.cyl(0.47, 0.47, 0.06, rib, [0, 1.05, 0], [0, 0, 0], 12).cyl(0.42, 0.42, 0.02, DARK, [0, 1.08, 0], [0, 0, 0], 12);
    // mask och nos
    b.sph(0.3, mask, [0, 0.74, 0.34], [1.45, 0.48, 0.45]);
    b.eye(-0.17, 0.75, 0.43, 0.12).eye(0.17, 0.75, 0.43, 0.12);
    b.sph(0.2, white, [0, 0.52, 0.39], [1.2, 0.62, 0.5]).sph(0.06, DARK, [0, 0.58, 0.49], [1.2, 0.8, 0.8]);
    b.box(0.08, 0.02, 0.02, DARK, [0, 0.46, 0.49]);
    // locket hålls upp
    b.cyl(0.5, 0.5, 0.06, tin, [0, 1.3, -0.08], [-0.22, 0, 0], 12).cyl(0.44, 0.44, 0.02, rib, [0, 1.335, -0.09], [-0.22, 0, 0], 12);
    b.box(0.22, 0.06, 0.07, rib, [0.25, 1.37, -0.1], [-0.22, 0, 0]);
    for (const s of [-1, 1]) {
      b.cone(0.11, 0.2, fur, [s * 0.32, 1.17, 0.18], [0, 0, -s * 0.3], 4).cone(0.05, 0.08, white, [s * 0.35, 1.25, 0.2], [0, 0, -s * 0.3], 4);
      b.cyl(0.065, 0.065, 0.42, fur, [s * 0.47, 1.0, 0.12], [0, 0, s * 0.12]).sph(0.08, mask, [s * 0.45, 1.2, 0.1]);
      b.sph(0.1, mask, [s * 0.2, 0.06, 0.3], [1, 0.6, 1.3]);
    }
    // bananskal på locket (i lockets lutning)
    { const al = -0.22, up = [0, Math.cos(al), Math.sin(al)], Z = [0, -Math.sin(al), Math.cos(al)], c = [-0.05, 1.3 + up[1] * 0.1, -0.08 + up[2] * 0.1];
      b.sph(0.08, 0xffe14d, c).cyl(0.02, 0.03, 0.09, 0x6b4a1a, [c[0], c[1] + up[1] * 0.1, c[2] + up[2] * 0.1], [al, 0, 0]);
      for (const a of [0.4, 2.5, 4.5]) b.sph(0.07, 0xffe14d, [c[0] + Math.sin(a) * 0.12, c[1] - up[1] * 0.04 + Z[1] * Math.cos(a) * 0.12, c[2] - up[2] * 0.04 + Z[2] * Math.cos(a) * 0.12], [0.8, 0.35, 2.0], [al, a, 0]); }
    // randig svans runt tunnan
    for (let i = 0; i < 8; i++) {
      const a = PI * 0.75 - i * 0.1, r = 0.56 + i * 0.015;
      b.sph(0.14 - i * 0.004, i % 2 ? mask : fur, [Math.sin(a) * r, 0.14 + i * 0.13, Math.cos(a) * r], [1.1, 1, 1.1]);
    }
    return b.done();
  },
  board() {    // Lavagnetta Lama – griffeltavla på staffli som är en lama
    const b = new B(), wood = 0xb5793a, slate = 0x2f5a44, chalk = 0xf4f4f0, wool = 0xf3e6cc, hoof = 0x5a3a2a;
    b.box(1.04, 0.8, 0.06, wood, [0, 1.06, 0]).box(0.92, 0.68, 0.02, slate, [0, 1.06, 0.03]);
    b.box(0.98, 0.05, 0.12, wood, [0, 0.66, 0.06]).box(0.12, 0.03, 0.03, chalk, [0.25, 0.7, 0.08], [0, 0, 0.2]);
    // kritklotter: sol, 1+1=2-tecken och en våg
    b.tor(0.08, 0.012, chalk, [-0.28, 1.25, 0.045]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; b.box(0.05, 0.012, 0.01, chalk, [-0.28 + Math.cos(a) * 0.13, 1.25 + Math.sin(a) * 0.13, 0.045], [0, 0, a]); }
    b.box(0.12, 0.015, 0.01, chalk, [0.04, 1.27, 0.045]).box(0.015, 0.12, 0.01, chalk, [0.04, 1.27, 0.045]);
    b.box(0.1, 0.015, 0.01, chalk, [0.22, 1.3, 0.045]).box(0.1, 0.015, 0.01, chalk, [0.22, 1.24, 0.045]);
    for (let i = 0; i < 6; i++) b.box(0.1, 0.015, 0.01, chalk, [-0.28 + i * 0.1, 0.9, 0.045], [0, 0, i % 2 ? 0.5 : -0.5]);
    // ullig ryggkant
    for (let i = 0; i < 5; i++) b.sph(0.1, wool, [-0.4 + i * 0.2, 1.47, -0.02]);
    // halsen och huvudet
    b.cyl(0.13, 0.17, 0.56, wool, [0, 1.72, -0.02], [0.1, 0, 0]);
    for (let i = 0; i < 3; i++) b.sph(0.12, i % 2 ? wool : 0xfff4e0, [0, 1.55 + i * 0.16, 0.08 + i * 0.01]);
    b.sph(0.22, wool, [0, 2.09, 0.02], [1, 1, 1.1]).sph(0.15, 0xfffaf0, [0, 2.02, 0.22], [1, 0.85, 1]);
    b.sph(0.12, wool, [0, 2.27, 0.06]);
    b.sph(0.04, DARK, [-0.04, 2.05, 0.36]).sph(0.04, DARK, [0.04, 2.05, 0.36]).box(0.08, 0.02, 0.02, DARK, [0, 1.96, 0.35]);
    b.eye(-0.13, 2.17, 0.17, 0.1).eye(0.13, 2.17, 0.17, 0.1);
    for (const s of [-1, 1]) {
      // bananöron med tofsar
      b.cyl(0.04, 0.06, 0.18, wool, [s * 0.15, 2.33, 0.0], [0, 0, -s * 0.35]).cyl(0.02, 0.04, 0.16, wool, [s * 0.19, 2.47, 0.02], [0.2, 0, s * 0.1]);
      b.sph(0.05, s < 0 ? 0xff5aa0 : 0x4fc3ff, [s * 0.2, 2.27, 0.05]);
      // frambenen = staffliets ben
      b.cyl(0.07, 0.06, 0.66, wool, [s * 0.42, 0.34, 0.1], [-0.22, 0, s * 0.08]).box(0.13, 0.08, 0.16, hoof, [s * 0.45, 0.04, 0.18]);
      // bakbenen
      b.cyl(0.065, 0.055, 1.02, wool, [s * 0.26, 0.47, -0.3], [0.5, 0, s * -0.04]).box(0.12, 0.08, 0.15, hoof, [s * 0.28, 0.04, -0.53]);
    }
    b.sph(0.12, wool, [0, 1.0, -0.16], [1, 1.3, 1]);                                     // svanstofs bak
    return b.done();
  },
  vacuum() {   // Aspirino Formichiere – dammsugare som är en myrslok
    const b = new B(), fur = 0xa08a74, dfur = 0x5a4636, red = 0xe8434a, base = 0x3a3a48, blk = 0x1e1e26, cream = 0xf4efe6;
    // munstycket på golvet
    b.box(0.86, 0.16, 0.5, base, [0, 0.14, 0.05]).box(0.88, 0.05, 0.05, red, [0, 0.14, 0.31]);
    for (const s of [-1, 1]) b.cyl(0.14, 0.14, 0.08, blk, [s * 0.47, 0.14, -0.12], [0, 0, PI / 2], 10).cyl(0.05, 0.05, 0.1, 0xb8c0cc, [s * 0.47, 0.14, -0.12], [0, 0, PI / 2]);
    // påskroppen
    b.sph(0.44, fur, [0, 0.8, -0.06], [1, 1.3, 0.85]);
    b.cyl(0.445, 0.445, 0.13, blk, [0, 0.98, -0.06], [0, 0, 0.45], 10, [1, 1, 0.86]).cyl(0.445, 0.445, 0.07, cream, [0, 1.1, -0.06], [0, 0, 0.45], 10, [1, 1, 0.86]);
    b.cyl(0.07, 0.07, 0.1, red, [0.24, 0.5, 0.33], [PI / 2, 0, 0]);
    // handtag
    b.cyl(0.045, 0.045, 0.7, 0xb8c0cc, [0, 1.68, -0.24], [-0.15, 0, 0]).box(0.36, 0.08, 0.08, blk, [0, 2.03, -0.3]);
    // huvud och slangen som lång nos
    b.sph(0.3, fur, [0, 1.32, 0.16], [1, 0.9, 1.05]);
    b.eye(-0.15, 1.42, 0.36, 0.13).eye(0.15, 1.42, 0.36, 0.13);
    for (const s of [-1, 1]) b.sph(0.08, dfur, [s * 0.22, 1.58, 0.04], [1, 1, 0.5]);
    const P = [[0, 1.24, 0.4], [0, 1.0, 0.85], [0, 0.26, 0.72]], N = 5, pt = (t) => { const u = 1 - t; return [u * u * P[0][1] + 2 * u * t * P[1][1] + t * t * P[2][1], u * u * P[0][2] + 2 * u * t * P[1][2] + t * t * P[2][2]]; };
    for (let i = 0; i < N; i++) {
      const [y0, z0] = pt(i / N), [y1, z1] = pt((i + 1) / N), al = Math.atan2(z1 - z0, y1 - y0), len = Math.hypot(z1 - z0, y1 - y0);
      const r0 = 0.12 - (i / N) * 0.055, r1 = 0.12 - ((i + 1) / N) * 0.055;
      b.cyl(r1, r0, len + 0.02, fur, [0, (y0 + y1) / 2, (z0 + z1) / 2], [al, 0, 0], 8);
      if (i > 0) b.tor(r0 + 0.005, 0.022, 0x6a5444, [0, y0, z0], [al - PI / 2, 0, 0]);
    }
    b.cyl(0.08, 0.1, 0.1, blk, [0, 0.18, 0.72]).box(0.05, 0.02, 0.2, 0xff6a9a, [0, 0.14, 0.86]);
    // framben med klor
    for (const s of [-1, 1]) {
      b.cyl(0.09, 0.09, 0.3, fur, [s * 0.3, 0.42, 0.16]).sph(0.1, dfur, [s * 0.3, 0.27, 0.24], [1, 0.6, 1.2]);
      for (const dx of [-0.05, 0, 0.05]) b.cone(0.028, 0.13, cream, [s * 0.3 + dx, 0.26, 0.37], [PI / 2 + 0.3, 0, 0], 4);
    }
    // yvig svans som reser sig bakom
    b.sph(0.22, dfur, [0, 0.62, -0.46], [0.7, 1.1, 1]).sph(0.26, dfur, [0, 0.98, -0.58], [0.7, 1.3, 0.9]).sph(0.22, 0x4a382a, [0, 1.36, -0.6], [0.65, 1.1, 0.8]);
    for (const y of [0.7, 1.0, 1.3]) b.cone(0.08, 0.2, 0x4a382a, [0, y, -0.8], [-PI / 2, 0, 0], 4);
    return b.done();
  },
  pillow() {   // Cuscino Panda – fet fyrkantig kudde som är en sömnig panda
    const b = new B(), white = 0xf7f7fb, blk = 0x26262e, cap = 0x4f7fe0, cy = 0.72;
    // pösig kudde: platt mitt, rundade kanter, utbuktning fram och bak, hörnflikar
    b.box(1.0, 1.0, 0.3, white, [0, cy, 0]).sph(0.55, white, [0, cy, 0.05], [0.9, 0.9, 0.42]).sph(0.55, white, [0, cy, -0.05], [0.9, 0.9, 0.38]);
    for (const k of [-1, 1]) b.cyl(0.16, 0.16, 1.0, 0xeceef6, [0, cy + k * 0.5, 0], [0, 0, PI / 2], 7).cyl(0.16, 0.16, 1.0, 0xeceef6, [k * 0.5, cy, 0], [0, 0, 0], 7);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      b.sph(0.16, 0xeceef6, [sx * 0.5, cy + sy * 0.5, 0]);
      b.cone(0.1, 0.2, white, [sx * 0.6, cy + sy * 0.6, 0], [0, 0, Math.atan2(-sx, sy)], 5, [1, 1, 0.7]);
    }
    for (const s of [-1, 1]) {
      b.sph(0.16, blk, [s * 0.3, cy + 0.6, -0.02], [1, 1, 0.6]);                       // öron
      b.sph(0.17, blk, [s * 0.22, cy + 0.12, 0.25], [1, 1.25, 0.4], [0, 0, s * 0.5]);  // ögonfläckar
      b.eye(s * 0.22, cy + 0.12, 0.27, 0.1);
      b.sph(0.108, blk, [s * 0.22, cy + 0.165, 0.27], [1, 0.55, 1]);                   // tunga ögonlock
      b.sph(0.06, 0xffa0b8, [s * 0.38, cy - 0.06, 0.25], [1, 0.6, 0.4]);
      // armar och ben
      b.sph(0.15, blk, [s * 0.6, cy - 0.1, 0.1], [0.9, 1.3, 0.9]).sph(0.12, blk, [s * 0.44, cy - 0.3, 0.24]);
      b.sph(0.18, blk, [s * 0.32, 0.12, 0.25], [1, 0.75, 1.3]).sph(0.08, 0xffa0b8, [s * 0.32, 0.12, 0.47], [1, 1, 0.4]);
    }
    b.sph(0.06, blk, [0, cy - 0.04, 0.29], [1.3, 0.9, 0.8]).box(0.1, 0.02, 0.02, blk, [0, cy - 0.13, 0.29]);
    b.sph(0.06, 0x7ec8ff, [0, cy - 0.36, 0.28], [1, 1, 0.5]);                          // knapp
    // nattmössa
    b.cyl(0.24, 0.26, 0.08, white, [-0.08, cy + 0.62, 0], [0, 0, 0.25], 8).cone(0.24, 0.5, cap, [-0.17, cy + 0.9, 0], [0, 0, 0.55], 7);
    b.sph(0.08, 0xffffff, [-0.4, cy + 1.1, 0]).sph(0.04, 0xffe14d, [-0.15, cy + 0.87, 0.17]);
    return b.done();
  },
};
