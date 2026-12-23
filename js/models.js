// Alla modeller byggs i kod som polerade leksaker (builder.js: rundade former, inmålad skugga). Varje brainrot/sak blir EN sammanslagen geometri med vertexfärger,
// normaliserad så att fotavtrycket har radie 1 och står på y = 0 med ansiktet mot +z. main.js ritar dem instansierat.
import * as THREE from 'three';
import { B, PI, roundBox } from './builder.js';
import { MORE1 } from './models-more-1.js';
import { MORE2 } from './models-more-2.js';
import { MORE3 } from './models-more-3.js';
import { MEME1 } from './models-meme-1.js';
import { MEME2 } from './models-meme-2.js';
import { MEME3 } from './models-meme-3.js';
import { MEME4 } from './models-meme-4.js';
import { MEME5 } from './models-meme-5.js';
import { SPACE1 } from './models-space-1.js';
import { SPACE2 } from './models-space-2.js';
import { SPACE3 } from './models-space-3.js';

// ---------------- brainrots ----------------
export const CREATURE_MODELS = {
  toast() {   // Toastolino Frogetti – rostbröd med grodben och en smörklick
    const b = new B(), crust = 0xb8702f, tan = 0xf4c876, frog = 0x5cc94a, ljus = 0x8fe06a;
    b.box(1.02, 1.1, 0.3, crust, [0, 0.8, 0]); for (const s of [-1, 1]) b.cyl(0.33, 0.33, 0.3, crust, [s * 0.24, 1.36, 0], [PI / 2, 0, 0], 16);
    b.box(0.86, 1.0, 0.32, tan, [0, 0.81, 0.02]); for (const s of [-1, 1]) b.cyl(0.25, 0.25, 0.32, tan, [s * 0.23, 1.33, 0.02], [PI / 2, 0, 0], 16);
    b.box(0.34, 0.26, 0.09, 0xffe88a, [0.16, 1.3, 0.2], [0, 0, 0.25]).sph(0.09, 0xffe88a, [0.05, 1.12, 0.18], [0.8, 1.5, 0.4]);
    for (const [x, y] of [[-0.3, 1.18], [0.32, 0.62], [-0.28, 0.5], [0.05, 0.44], [0.34, 0.95]]) b.sph(0.035, 0xd89a48, [x, y, 0.18], [1.3, 1, 0.4]);
    for (const s of [-1, 1]) b.sph(0.24, frog, [s * 0.27, 1.74, 0]).eye(s * 0.27, 1.8, 0.11, 0.17).sph(0.08, 0xff9a8a, [s * 0.33, 0.86, 0.18], [1.2, 0.7, 0.3]);
    b.sph(0.2, 0x7a2a3a, [0, 0.86, 0.17], [1.25, 0.75, 0.3]).sph(0.12, 0xff7aa0, [0, 0.8, 0.2], [1.2, 0.6, 0.4]);
    for (const s of [-1, 1]) {
      b.sph(0.17, frog, [s * 0.5, 0.36, 0.02], [0.9, 1.3, 1]).cyl(0.08, 0.09, 0.34, frog, [s * 0.62, 0.2, 0.05], [0, 0, s * 0.35]); for (const k of [-1, 0, 1]) b.sph(0.09, k ? frog : ljus, [s * 0.66 + k * 0.11, 0.05, 0.24], [0.8, 0.55, 1.5], [0, k * 0.4, 0]);
      b.cyl(0.055, 0.065, 0.42, frog, [s * 0.66, 0.88, 0.08], [0, 0, s * 0.9]); for (const k of [-1, 0, 1]) b.sph(0.06, ljus, [s * 0.85, 0.76 + k * 0.08, 0.12]);
    }
    return b.done();
  },
  drum() {    // Tamburino Tok-Tok – ilsken trätrumma med trumpinnen höjd till slag (vår egen figur)
    const b = new B(), wood = 0xc4813c, dark = 0x8a5226, red = 0xe23c46, gold = 0xffcf3a, skin = 0xf8ead0;
    b.cyl(0.5, 0.5, 0.9, wood, [0, 0.77, 0], [0, 0, 0], 10);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 + PI / 10; if (Math.abs(Math.sin(a)) < 0.45 && Math.cos(a) > 0) continue; b.box(0.05, 0.86, 0.04, dark, [Math.sin(a) * 0.5, 0.77, Math.cos(a) * 0.5], [0, a, 0]); }
    for (const y of [0.34, 1.2]) { b.cyl(0.54, 0.54, 0.12, red, [0, y, 0], [0, 0, 0], 10); for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; b.sph(0.045, gold, [Math.sin(a) * 0.55, y, Math.cos(a) * 0.55]); } }
    b.cyl(0.47, 0.47, 0.06, skin, [0, 1.265, 0], [0, 0, 0], 10).cyl(0.25, 0.25, 0.02, 0xecd4a8, [0, 1.3, 0], undefined, 10);
    b.eye(-0.18, 0.92, 0.42, 0.16).eye(0.18, 0.92, 0.42, 0.16);
    for (const s of [-1, 1]) b.box(0.27, 0.075, 0.08, 0x4a2438, [s * 0.18, 1.1, 0.51], [0, 0, s * -0.4]).sph(0.07, 0xff8a7a, [s * 0.33, 0.72, 0.4], [1.2, 0.7, 0.4]);
    b.sph(0.15, 0x5a1a34, [0, 0.62, 0.45], [1.35, 0.85, 0.4]).sph(0.08, 0xff7aa0, [0, 0.555, 0.49], [1.4, 0.6, 0.4]); for (const s of [-1, 1]) b.box(0.06, 0.06, 0.03, 0xffffff, [s * 0.05, 0.71, 0.51]);
    for (const s of [-1, 1]) b.cyl(0.075, 0.08, 0.3, dark, [s * 0.22, 0.2, 0.02]).sph(0.14, red, [s * 0.22, 0.07, 0.09], [0.9, 0.55, 1.3]);
    b.cyl(0.06, 0.065, 0.42, wood, [-0.6, 0.6, 0.05], [0, 0, -0.5]).sph(0.1, 0xfff6ea, [-0.72, 0.4, 0.06]);
    b.cyl(0.06, 0.065, 0.42, wood, [0.62, 1.0, 0.08], [0, 0, -0.9]).sph(0.11, 0xfff6ea, [0.81, 1.13, 0.1]);
    b.cyl(0.035, 0.05, 0.95, 0xeccb94, [0.95, 1.5, 0.12], [0, 0, -0.35]).sph(0.14, red, [1.11, 1.96, 0.12]).sph(0.04, 0xffb0b0, [1.07, 2.02, 0.23]);
    return b.done();
  },
  snail() {   // Sneakerino Lumacone – snigel med sneaker som skal
    const b = new B(), body = 0xc7e35a, ljus = 0xe2f58a, red = 0xff4a68, vit = 0xfffaf4;
    b.sph(0.3, body, [0, 0.15, -0.08], [1.15, 0.5, 2.6]).sph(0.26, body, [0, 0.38, 0.66], [1, 1.1, 0.95]).sph(0.2, ljus, [0, 0.24, 0.72], [0.9, 1.1, 0.8]);
    for (const s of [-1, 1]) { b.cyl(0.035, 0.05, 0.34, body, [s * 0.12, 0.7, 0.66], [0.15, 0, s * -0.25]).eye(s * 0.17, 0.9, 0.7, 0.13).sph(0.06, 0xff9ab0, [s * 0.17, 0.36, 0.87], [1.2, 0.8, 0.4]); }
    b.sph(0.08, 0x5a3a20, [0, 0.33, 0.91], [1.3, 0.35, 0.3]);
    b.box(0.58, 0.13, 1.05, vit, [0, 0.4, -0.17]).box(0.6, 0.045, 1.07, 0x7a5aff, [0, 0.4, -0.17]).box(0.5, 0.4, 0.6, red, [0, 0.64, -0.36]).sph(0.27, vit, [0, 0.5, 0.18], [1, 0.72, 0.9]).sph(0.27, red, [0, 0.56, 0.06], [0.98, 0.8, 1.15]);
    b.box(0.52, 0.16, 0.2, vit, [0, 0.82, -0.58]).box(0.14, 0.24, 0.08, 0xffd84a, [0, 0.94, -0.67]).box(0.36, 0.1, 0.3, 0x7a3050, [0, 0.83, -0.38]);
    for (let i = 0; i < 4; i++) b.cyl(0.028, 0.028, 0.34, vit, [0, 0.83 - i * 0.045, -0.16 + i * 0.09], [0, i % 2 ? 0.25 : -0.25, PI / 2]);
    for (const s of [-1, 1]) b.sph(0.1, vit, [s * 0.1, 0.88, -0.2], [1.1, 0.4, 0.6], [0, s * 0.6, 0]).sph(0.14, 0xffd84a, [s * 0.255, 0.62, -0.3], [0.2, 0.5, 1.5], [s * 0.4, 0, 0]);
    return b.done();
  },
  cup() {     // Cappuccino Ragnetto – kaffekopp med spindelben
    const b = new B(), leg = 0x5a3f58, vit = 0xfffaf4, rosa = 0xff8fb0;
    b.cyl(0.5, 0.34, 0.66, vit, [0, 0.66, 0], undefined, 16).tor(0.475, 0.035, vit, [0, 0.98, 0], [PI / 2, 0, 0]).cyl(0.44, 0.44, 0.05, 0x9a5a30, [0, 0.975, 0], undefined, 16);
    b.sph(0.17, 0xfff0d8, [-0.07, 1.0, 0.02], [1, 0.2, 1]).sph(0.17, 0xfff0d8, [0.09, 1.0, 0.02], [1, 0.2, 1]).cone(0.2, 0.2, 0xfff0d8, [0.01, 1.0, 0.17], [PI / 2, 0, 0], 8, [1, 1, 0.2]);
    b.tor(0.17, 0.055, vit, [0.52, 0.66, -0.1]).tor(0.435, 0.04, rosa, [0, 0.5, 0], [PI / 2, 0, 0]);
    b.eye(-0.17, 0.76, 0.39, 0.15).eye(0.17, 0.76, 0.39, 0.15); for (const s of [-1, 1]) b.sph(0.07, rosa, [s * 0.32, 0.6, 0.33], [1.1, 0.7, 0.4]).cone(0.035, 0.08, 0xffffff, [s * 0.06, 0.52, 0.42], [PI, 0, 0]);
    b.sph(0.1, 0x6a2a40, [0, 0.58, 0.41], [1.2, 0.5, 0.3]);
    for (let i = 0; i < 3; i++) b.sph(0.07 + i * 0.02, 0xf4ecff, [Math.sin(i * 1.7) * 0.09 - 0.1, 1.18 + i * 0.17, -0.1]);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = s * (0.75 + i * 0.52), sx = Math.sin(a), cz = Math.cos(a); b.cyl(0.045, 0.055, 0.5, leg, [sx * 0.58, 0.58, cz * 0.58], [PI / 2 - 0.55, a, 0], 8, undefined, 'YXZ').sph(0.075, 0xff8fb0, [sx * 0.8, 0.71, cz * 0.8]).cyl(0.045, 0.03, 0.72, leg, [sx * 0.9, 0.36, cz * 0.9], [-0.28, a, 0], 8, undefined, 'YXZ').sph(0.055, leg, [sx, 0.04, cz], [1, 0.7, 1]); }
    return b.done();
  },
  banana() {  // Bananello Pinguino – banan som är pingvin
    const b = new B(), y = 0xffdc48, y2 = 0xf2bd2c, blk = 0x3a3658;
    for (const [yy, z, r, w] of [[0.36, 0.02, 0.36, 0.34], [0.62, 0.04, 0.37, 0.34], [0.88, 0.03, 0.35, 0.32], [1.12, -0.01, 0.31, 0.3], [1.34, -0.08, 0.24, 0.28]]) b.sph(r, y, [0, yy, z], [1, 1.05, w / r]);
    b.cyl(0.08, 0.17, 0.3, y2, [0, 1.58, -0.19], [-0.5, 0, 0]).cyl(0.075, 0.085, 0.13, 0x7a5230, [0, 1.76, -0.29], [-0.5, 0, 0]);
    for (const s of [-1, 1]) b.box(0.035, 0.9, 0.05, y2, [s * 0.27, 0.72, 0.2], [0, s * 0.8, 0]);
    b.sph(0.27, 0xfffaf0, [0, 0.58, 0.2], [0.95, 1.35, 0.7]);
    b.cone(0.11, 0.24, 0xff9a2a, [0, 1.02, 0.42], [PI / 2, 0, 0]).sph(0.07, 0xf07a1a, [0, 0.95, 0.37], [1.2, 0.5, 1]);
    for (const s of [-1, 1]) { b.eye(s * 0.14, 1.19, 0.21, 0.14).sph(0.065, 0xff9a8a, [s * 0.25, 1.02, 0.25], [1, 0.7, 0.5]); b.sph(0.26, blk, [s * 0.42, 0.66, 0], [0.36, 1.25, 0.75], [0, 0, s * 0.42]); b.sph(0.16, 0xff9a2a, [s * 0.15, 0.05, 0.18], [0.85, 0.4, 1.35]); for (const k of [-1, 0, 1]) b.sph(0.055, 0xff9a2a, [s * 0.15 + k * 0.09, 0.05, 0.37]); }
    b.tor(0.12, 0.03, 0xff5f7c, [0, 0.83, 0.37], [0.2, 0, PI / 4], [1, 1, 0.8]); for (const s of [-1, 1]) b.cone(0.1, 0.17, 0xff5f7c, [s * 0.1, 0.83, 0.38], [0, 0, s * PI / 2]);
    return b.done();
  },
  brocco() {  // Brocco Bombastico – broccoli med bodybuilderarmar
    const b = new B(), stem = 0xb4e074, top = 0x3c9e46, ljus = 0x5cc25a, arm = 0x9ad85e;
    b.cyl(0.26, 0.3, 0.62, stem, [0, 0.44, 0], undefined, 12).sph(0.4, top, [0, 1.06, -0.02]);
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + 0.2; b.sph(0.27, i % 2 ? top : 0x46ac4e, [Math.sin(a) * 0.4, 0.98 + (i % 2) * 0.05, Math.cos(a) * 0.36]); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; b.sph(0.23, i % 2 ? ljus : 0x50b854, [Math.sin(a) * 0.24, 1.32, Math.cos(a) * 0.22]); } b.sph(0.2, 0x7ad668, [0, 1.46, 0.02]);
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.2 + (i % 5) * 0.09; b.sph(0.045, 0x8fe67a, [Math.sin(a) * r, 1.6 - r * r * 1.5, Math.cos(a) * r]); }
    b.eye(-0.12, 0.66, 0.24, 0.12).eye(0.12, 0.66, 0.24, 0.12); for (const s of [-1, 1]) b.box(0.18, 0.05, 0.06, 0x2f6a34, [s * 0.12, 0.79, 0.34], [0, 0, s * -0.3]);
    b.box(0.2, 0.07, 0.04, 0xffffff, [0, 0.46, 0.29]).box(0.23, 0.02, 0.05, 0x5a3a50, [0, 0.46, 0.29]).cyl(0.31, 0.31, 0.1, 0xff5f7c, [0, 0.27, 0], undefined, 12).sph(0.07, 0xffcf3a, [0, 0.27, 0.3], [1.2, 1, 0.5]);
    for (const s of [-1, 1]) {
      b.sph(0.15, arm, [s * 0.36, 0.6, 0.02]).sph(0.2, arm, [s * 0.54, 0.62, 0.02], [1.15, 1, 1]).sph(0.14, 0xb8ea80, [s * 0.55, 0.74, 0.08], [1, 0.6, 0.7]).cyl(0.13, 0.1, 0.32, arm, [s * 0.7, 0.82, 0.03], [0, 0, s * 0.12]).sph(0.15, arm, [s * 0.67, 1.02, 0.05]); for (let k = 0; k < 3; k++) b.sph(0.05, 0xb8ea80, [s * 0.67 + (k - 1) * 0.08, 1.05, 0.18]);
      b.cyl(0.1, 0.09, 0.2, stem, [s * 0.14, 0.13, 0]).sph(0.14, 0xff5f7c, [s * 0.15, 0.06, 0.08], [0.9, 0.5, 1.35]).box(0.2, 0.03, 0.34, 0xfffaf4, [s * 0.15, 0.015, 0.08]);
    }
    return b.done();
  },
  pizza() {   // Pizzone Pipistrello – pizzabit med fladdermusvingar, står upp så att ansiktet syns
    const b = new B(), wing = 0x6a4494, hud = 0x9a6cc8, ost = 0xffd25a, kant = 0xd98f42;
    // biten: spetsen nedåt, brödkanten upptill
    const S = new THREE.Shape(); S.moveTo(0, 0.12); S.quadraticCurveTo(0.34, 0.6, 0.6, 1.24); S.lineTo(-0.6, 1.24); S.quadraticCurveTo(-0.34, 0.6, 0, 0.12);
    const E = (d, z, k) => { const g = new THREE.ExtrudeGeometry(S, { depth: d, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04 * k, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, z); return g; };
    b.add(E(0.14, -0.1, 1), kant, undefined, undefined, undefined, undefined, ['b', 0.3, 0.6, 0.1]).add(E(0.08, 0.05, 0), ost);
    for (let i = 0; i < 7; i++) b.sph(0.16, i % 2 ? kant : 0xe2a052, [-0.57 + i * 0.19, 1.3 + Math.sin(i / 6 * PI) * 0.05, 0.02], [1.05, 1, 1.15]);
    for (const [x, y, l] of [[-0.31, 0.62, 0.13], [0.24, 0.45, 0.16], [0.42, 0.84, 0.12]]) b.sph(0.065, ost, [x, y - l * 0.4, 0.13], [0.9, 1.9, 0.9]);
    for (const [x, y, r] of [[-0.4, 1.12, 0.1], [0.4, 1.08, 0.11], [0.02, 0.36, 0.09]]) b.cyl(r, r, 0.05, 0xe2464a, [x, y, 0.17], [PI / 2, 0, 0], 12).sph(r * 0.3, 0xff8a7a, [x - r * 0.3, y + r * 0.3, 0.2], [1, 1, 0.4]);
    for (const [x, y, a] of [[0.05, 1.13, 0.4], [-0.2, 0.55, -0.7], [0.27, 0.66, 0.9]]) b.sph(0.06, 0x5cb850, [x, y, 0.18], [1.7, 0.8, 0.4], [0, 0, a]);
    b.eye(-0.16, 0.9, 0.16, 0.16).eye(0.16, 0.9, 0.16, 0.16).sph(0.11, 0x7a2438, [0, 0.67, 0.16], [1.4, 0.7, 0.4]); for (const s of [-1, 1]) b.cone(0.035, 0.09, 0xffffff, [s * 0.08, 0.67, 0.21], [PI, 0, 0]);
    for (const s of [-1, 1]) {
      const W = new THREE.Shape(); W.moveTo(0, 0.1); W.lineTo(0.35, 0.42); W.lineTo(0.95, 0.5); W.quadraticCurveTo(0.8, 0.2, 0.86, -0.08); W.quadraticCurveTo(0.66, 0.04, 0.56, -0.2); W.quadraticCurveTo(0.4, -0.02, 0.26, -0.24); W.quadraticCurveTo(0.14, -0.06, 0, -0.14);
      const g = new THREE.ExtrudeGeometry(W, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
      b.add(g, wing, [s * 0.4, 0.86, s > 0 ? -0.06 : -0.12], [0, s > 0 ? 0.35 : PI - 0.35, 0]);
      for (const [x, y, l, a] of [[0.72, 1.18, 0.5, -0.75], [1.1, 1.32, 0.44, -1.42]]) b.cyl(0.035, 0.045, l, hud, [s * x, y, -0.16 - x * 0.12], [0, 0, s * a]);
      b.cone(0.12, 0.26, wing, [s * 0.3, 1.52, 0], [0, 0, s * -0.15], 8).cone(0.06, 0.15, 0xff9ec8, [s * 0.3, 1.5, 0.07], [0, 0, s * -0.15], 8);
    }
    return b.done();
  },
  giraffe() { // Gelatino Giraffino – glassgiraff: våffelstrut som kropp, glasskulor som huvud
    const b = new B(), y = 0xffd65a, spot = 0xb8703a, vaf = 0xe0a358, vaf2 = 0xb87832, rosa = 0xff9ec0;
    b.cone(0.38, 1.05, vaf, [0, 0.84, -0.18], [-PI / 2, 0, 0], 16); for (let i = 0; i < 4; i++) b.tor(0.32 - i * 0.08, 0.016, vaf2, [0, 0.84, 0.14 - i * 0.22]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; b.cyl(0.013, 0.013, 0.95, vaf2, [Math.sin(a) * 0.19, 0.84 + Math.cos(a) * 0.19, -0.13], [PI / 2 - Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35]); }
    b.sph(0.37, 0xfff4e2, [0, 0.86, 0.38], [1, 1, 0.75]); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; b.sph(0.12, 0xfff4e2, [Math.sin(a) * 0.32, 0.86 + Math.cos(a) * 0.32, 0.3]); }
    for (const [x, z] of [[0.2, 0.34], [-0.2, 0.34], [0.15, -0.34], [-0.15, -0.34]]) b.cyl(0.075, 0.065, 0.64, y, [x, 0.38, z]).sph(0.1, spot, [x, 0.05, z + 0.02], [1, 0.6, 1.1]).sph(0.05, spot, [x * 1.3, 0.42, z + 0.02], [0.5, 1, 1]);
    b.cyl(0.1, 0.15, 0.85, y, [0, 1.36, 0.46], [0.22, 0, 0]); for (const [x, yy, z] of [[0.09, 1.15, 0.5], [-0.1, 1.27, 0.5], [0.05, 1.42, 0.57], [-0.06, 1.58, 0.59], [0.11, 1.6, 0.52]]) b.sph(0.06, spot, [x, yy, z], [1, 1.2, 0.8]);
    b.sph(0.32, rosa, [0, 1.88, 0.58]).sph(0.2, 0xffc2d8, [0, 1.77, 0.84], [1, 0.8, 0.9]); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; b.sph(0.09, rosa, [Math.sin(a) * 0.25, 1.68, 0.56 + Math.cos(a) * 0.23]); }
    for (const s of [-1, 1]) { b.cyl(0.035, 0.045, 0.24, y, [s * 0.12, 2.23, 0.52]).sph(0.08, spot, [s * 0.12, 2.38, 0.52]).sph(0.12, y, [s * 0.36, 1.98, 0.5], [1.4, 0.6, 0.5], [0, 0, s * 0.4]).eye(s * 0.16, 1.96, 0.78, 0.13).sph(0.022, 0x9a4a6a, [s * 0.07, 1.8, 1.01]); }
    b.sph(0.06, 0x9a3a5a, [0, 1.68, 0.98], [1.5, 0.5, 0.5]);
    for (const [x, yy, z, c, a] of [[0.12, 2.16, 0.72, 0x4fc3ff, 0.6], [-0.1, 2.19, 0.66, 0xffffff, -0.5], [0.26, 2.05, 0.62, 0x9be24f, 1.2], [-0.24, 2.09, 0.6, 0xffe14d, 0.3], [0.02, 2.2, 0.5, 0xff5f7c, 1.6]]) b.cyl(0.02, 0.02, 0.09, c, [x, yy, z], [0.4, 0, a]);
    b.cyl(0.02, 0.025, 0.3, y, [0, 0.92, -0.75], [-0.8, 0, 0]).sph(0.07, spot, [0, 1.04, -0.87]);
    return b.done();
  },
  lion() {    // Lavatrice Leoncino – tvättmaskin med lejonman
    const b = new B(), mane = 0xf08a28, mane2 = 0xffb648, vit = 0xf6f4fc, skugg = 0xd4d0e2, sand = 0xf0bc6a;
    for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2; b.cone(0.22, 0.5, i % 2 ? mane : mane2, [Math.sin(a) * 0.74, 0.74 + Math.cos(a) * 0.74, -0.02], [0, 0, -a], 10); }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2 + 0.2; b.sph(0.2, i % 2 ? mane2 : 0xffc86a, [Math.sin(a) * 0.6, 0.74 + Math.cos(a) * 0.6, 0.14]); }
    b.box(1.04, 1.08, 0.9, vit, [0, 0.68, 0.06]).box(1.06, 0.05, 0.92, skugg, [0, 0.94, 0.06]);
    b.tor(0.29, 0.065, 0xa8a4bc, [0, 0.46, 0.52]).cyl(0.27, 0.27, 0.05, 0x7ec8ff, [0, 0.46, 0.51], [PI / 2, 0, 0], 16).sph(0.12, 0xff7ab6, [0.09, 0.38, 0.53], [1.2, 0.7, 0.3]).sph(0.1, 0xffe14d, [-0.1, 0.37, 0.53], [1.2, 0.6, 0.3]);
    for (const [x, y, r] of [[-0.09, 0.53, 0.07], [0.04, 0.5, 0.05], [0.11, 0.57, 0.04]]) b.sph(r, 0xffffff, [x, y, 0.54], [1, 1, 0.4]);
    b.eye(-0.21, 1.05, 0.48, 0.15).eye(0.21, 1.05, 0.48, 0.15).sph(0.08, 0xc8604a, [0, 0.95, 0.54], [1.3, 0.8, 0.7]);
    for (const s of [-1, 1]) { b.sph(0.1, 0xfffaf0, [s * 0.08, 0.86, 0.52], [1, 0.7, 0.5]).sph(0.17, mane2, [s * 0.42, 1.3, 0.12], [1, 1, 0.6]).sph(0.1, 0xff9ec8, [s * 0.42, 1.3, 0.21], [1, 1, 0.4]); for (const k of [-1, 1]) b.cyl(0.01, 0.01, 0.24, 0x7a5a4a, [s * 0.25, 0.86 + k * 0.025, 0.54], [0, 0, PI / 2 + k * s * 0.15]); }
    b.cyl(0.05, 0.05, 0.05, 0xff5a6a, [0.42, 0.94, 0.52], [PI / 2, 0, 0]).cyl(0.04, 0.04, 0.05, 0x4fc3ff, [-0.42, 0.94, 0.52], [PI / 2, 0, 0]);
    for (const [x, z] of [[0.35, 0.42], [-0.35, 0.42], [0.35, -0.28], [-0.35, -0.28]]) { b.sph(0.17, sand, [x, 0.09, z], [1, 0.7, 1.2]); for (const k of [-1, 0, 1]) b.sph(0.05, 0xfff0d0, [x + k * 0.08, 0.05, z + 0.18]); }
    b.cyl(0.045, 0.055, 0.6, sand, [0, 0.56, -0.66], [-0.9, 0, 0]).sph(0.15, mane, [0, 0.78, -0.92]);
    return b.done();
  },
  sofa() {    // Divano Dinosauro – soffa som är dinosaurie
    const b = new B(), red = 0xe04a54, mork = 0xc23a4a, kudde = 0xf77a7e, dino = 0x5ccf6a, ljus = 0xb8f0a0;
    b.box(1.62, 0.34, 0.84, mork, [0, 0.42, 0]).box(1.62, 0.72, 0.26, red, [0, 0.86, -0.32], [-0.08, 0, 0]);
    for (const s of [-1, 1]) { b.box(0.27, 0.42, 0.86, red, [s * 0.82, 0.58, 0]).cyl(0.17, 0.17, 0.88, red, [s * 0.82, 0.82, 0], [PI / 2, 0, 0], 12).cyl(0.08, 0.08, 0.02, 0xffd06a, [s * 0.82, 0.82, 0.44], [PI / 2, 0, 0]); b.box(0.68, 0.2, 0.62, kudde, [s * 0.35, 0.66, 0.08]).box(0.66, 0.46, 0.16, kudde, [s * 0.35, 0.96, -0.2], [-0.12, 0, 0]).sph(0.035, mork, [s * 0.35, 0.96, -0.1]); }
    b.box(0.34, 0.34, 0.14, 0xffd84a, [-0.42, 0.93, -0.02], [-0.35, 0.2, 0.3]);
    for (const [x, z] of [[0.7, 0.32], [-0.7, 0.32], [0.7, -0.32], [-0.7, -0.32]]) b.sph(0.16, dino, [x, 0.1, z], [1, 0.75, 1.1]).cyl(0.1, 0.12, 0.2, dino, [x, 0.2, z]);
    for (let i = 0; i < 6; i++) b.cone(0.12, 0.26, i % 2 ? 0xffb648 : 0xff9a3a, [-0.62 + i * 0.25, 1.32, -0.36], [0, 0, 0], 4);
    b.cyl(0.15, 0.22, 0.95, dino, [0.86, 1.22, 0.22], [0.4, 0, 0]).sph(0.12, ljus, [0.86, 1.1, 0.33], [0.9, 2.2, 0.7], [0.4, 0, 0]);
    b.sph(0.28, dino, [0.86, 1.72, 0.44]).sph(0.24, dino, [0.86, 1.64, 0.7], [1, 0.75, 1.05]).sph(0.2, ljus, [0.86, 1.53, 0.68], [1, 0.5, 1.1]);
    for (const s of [-1, 1]) b.eye(0.86 + s * 0.16, 1.86, 0.56, 0.13).sph(0.025, 0x2f7a42, [0.86 + s * 0.08, 1.72, 0.93]).cone(0.03, 0.07, 0xffffff, [0.86 + s * 0.1, 1.54, 0.87], [PI, 0, 0]).sph(0.06, 0xff9a8a, [0.86 + s * 0.22, 1.66, 0.7], [0.5, 0.8, 1]);
    for (let i = 0; i < 3; i++) b.cone(0.08, 0.18, 0xffb648, [0.86, 1.97 - i * 0.22, 0.28 - i * 0.11], [-0.6 - i * 0.2, 0, 0], 4);
    b.cone(0.24, 1.0, dino, [-1.2, 0.5, -0.2], [0, 0, 1.3], 12); for (let i = 0; i < 3; i++) b.cone(0.07, 0.16, 0xffb648, [-1.02 - i * 0.2, 0.74 - i * 0.05, -0.2], [0, 0, 0.3], 4);
    return b.done();
  },
  fridge() {  // Frigorifero Gorilla – kylskåpsgorilla
    const b = new B(), arm = 0x5a5870, arm2 = 0x74728c, vit = 0xf4f4fc, skugg = 0xc9c8dc, hud = 0x8a6a62;
    b.box(0.98, 1.84, 0.8, vit, [0, 1.06, 0]).box(0.92, 0.62, 0.07, 0xfffdff, [0, 1.6, 0.4]).box(0.92, 1.06, 0.07, 0xfffdff, [0, 0.7, 0.4]).box(0.94, 0.05, 0.06, skugg, [0, 1.26, 0.39]);
    b.box(0.07, 0.28, 0.08, 0xa4a2ba, [0.38, 1.45, 0.47]).box(0.07, 0.4, 0.08, 0xa4a2ba, [0.38, 1.0, 0.47]);
    b.sph(0.3, arm, [0, 1.98, 0], [1.4, 0.55, 1.1]).sph(0.3, hud, [0, 1.62, 0.36], [1.15, 0.9, 0.45]).sph(0.2, 0xa8867a, [0, 1.48, 0.46], [1.3, 0.75, 0.6]).box(0.52, 0.1, 0.12, arm, [0, 1.84, 0.46]);
    b.eye(-0.15, 1.7, 0.43, 0.14).eye(0.15, 1.7, 0.43, 0.14); for (const s of [-1, 1]) b.sph(0.03, 0x4a2f34, [s * 0.05, 1.53, 0.575]); b.sph(0.08, 0x5a2436, [0, 1.41, 0.56], [1.8, 0.35, 0.5]);
    for (const [x, y, c, a] of [[-0.25, 1.02, 0xff5a6a, 0.2], [-0.03, 0.86, 0x4fc3ff, -0.15], [-0.24, 0.72, 0xffd84a, 0.1], [0.06, 1.08, 0x9be24f, -0.3]]) b.box(0.13, 0.13, 0.04, c, [x, y, 0.45], [0, 0, a]);
    b.box(0.22, 0.26, 0.02, 0xfff3b8, [0.08, 0.6, 0.445], [0, 0, 0.08]).sph(0.05, 0xff7ab6, [0.06, 0.62, 0.46], [1, 1, 0.3]).box(0.7, 0.1, 0.05, skugg, [0, 0.22, 0.4]);
    for (const s of [-1, 1]) {
      b.sph(0.27, arm, [s * 0.6, 1.62, 0.05]).sph(0.22, arm, [s * 0.68, 1.26, 0.08], [0.95, 1.4, 1]).sph(0.21, arm, [s * 0.75, 0.86, 0.13], [0.95, 1.4, 1]).sph(0.22, arm2, [s * 0.78, 0.46, 0.18], [0.95, 0.9, 1.05]); for (let k = 0; k < 4; k++) b.sph(0.065, arm2, [s * 0.68 + s * k * 0.075, 0.32, 0.32]);
      b.sph(0.2, arm, [s * 0.27, 0.09, 0.1], [1, 0.5, 1.4]); for (const k of [-1, 0, 1]) b.sph(0.06, arm2, [s * 0.27 + k * 0.1, 0.06, 0.36]);
    }
    return b.done();
  },
  bus() {     // Autobus Balena – val som är buss
    const b = new B(), blue = 0x4a8cf0, mork = 0x3470d8, mage = 0xd8ecff, gul = 0xffd24a;
    b.sph(1, blue, [0, 0.86, 0], [0.68, 0.62, 1.22]).sph(1, mage, [0, 0.66, 0.1], [0.62, 0.46, 1.16]);
    b.cyl(1, 1, 0.1, gul, [0, 0.7, 0.02], undefined, 24, [0.7, 1, 1.24]);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -0.62 + i * 0.32, x = 0.68 * Math.sqrt(1 - (z / 1.22) ** 2) * 0.93; b.box(0.1, 0.24, 0.25, 0xfffaf0, [s * x, 0.95, z], [0, s * z * -0.35, s * 0.25]).box(0.1, 0.18, 0.19, 0x9fe0ff, [s * (x + 0.02), 0.95, z], [0, s * z * -0.35, s * 0.25]).sph(0.05, [0xffb48a, 0x9be24f, 0xff9ec8, 0xffe14d][i], [s * (x + 0.06), 0.91, z]); }
    for (let i = 0; i < 5; i++) b.cyl(0.02, 0.02, 1.2, 0xa8ccf2, [(i - 2) * 0.17, 0.33 + Math.abs(i - 2) * 0.035, 0.45], [PI / 2, 0, 0]);
    for (const s of [-1, 1]) for (const z of [-0.62, 0.62]) b.cyl(0.25, 0.25, 0.2, 0x4a4660, [s * 0.52, 0.25, z], [0, 0, PI / 2], 16).cyl(0.13, 0.13, 0.22, gul, [s * 0.53, 0.25, z], [0, 0, PI / 2], 12).sph(0.05, 0xfffaf0, [s * 0.65, 0.25, z]);
    b.cyl(0.14, 0.32, 0.6, blue, [0, 0.98, -1.2], [-1.15, 0, 0], 12, [1, 1, 0.8]); for (const s of [-1, 1]) b.sph(0.3, mork, [s * 0.24, 1.2, -1.52], [1.1, 0.25, 0.7], [0.3, s * 0.5, s * 0.25]).sph(0.26, mork, [s * 0.72, 0.52, 0.42], [1.2, 0.25, 0.65], [0, s * -0.4, s * -0.5]);
    b.cyl(0.1, 0.13, 0.06, mork, [0, 1.47, 0.25]).cone(0.09, 0.34, 0xaee6ff, [0, 1.66, 0.25], [PI, 0, 0]); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; b.sph(0.07, i % 2 ? 0xd8f4ff : 0xaee6ff, [Math.sin(a) * 0.16, 1.84 - (i % 2) * 0.06, 0.25 + Math.cos(a) * 0.16]); } b.sph(0.1, 0xe8faff, [0, 1.92, 0.25]);
    for (const s of [-1, 1]) b.eye(s * 0.34, 1.02, 0.92, 0.17).sph(0.09, 0xff9ec8, [s * 0.44, 0.8, 0.93], [1, 0.6, 0.5]).sph(0.085, 0xfff1a0, [s * 0.3, 0.56, 1.13], [1, 1, 0.5]).tor(0.09, 0.02, 0xfffaf0, [s * 0.3, 0.56, 1.14], [0, s * 0.3, 0]);
    b.sph(0.13, 0x2f3a78, [0, 0.83, 1.2], [1.6, 0.35, 0.4]).box(0.56, 0.11, 0.1, 0xc9c8dc, [0, 0.39, 1.12]).box(0.34, 0.14, 0.06, 0xff5f7c, [0, 1.27, 0.86], [-0.7, 0, 0]);
    return b.done();
  },
  tower() {   // Torre Tartaruga – sköldpadda med lutande torn
    const b = new B(), skin = 0xa8e482, skal = 0x4fae5a, skal2 = 0x3a8f4c, stone = 0xfaf0da, list = 0xe0cfa8;
    b.sph(0.84, skal, [0, 0.46, 0], [1, 0.56, 1.08]).tor(0.83, 0.08, 0xc8ea8a, [0, 0.36, 0], [PI / 2, 0, 0], [1, 1.08, 1]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + 0.3; b.sph(0.21, skal2, [Math.sin(a) * 0.52, 0.76, Math.cos(a) * 0.55], [1, 0.4, 1], [Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6]).sph(0.12, 0x6cc870, [Math.sin(a) * 0.54, 0.8, Math.cos(a) * 0.57], [1, 0.4, 1], [Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6]); }
    for (const [x, z] of [[0.56, 0.54], [-0.56, 0.54], [0.56, -0.52], [-0.56, -0.52]]) { b.sph(0.21, skin, [x, 0.16, z], [1, 0.95, 1.1]); for (const k of [-1, 0, 1]) b.sph(0.05, 0xf4ffd8, [x + k * 0.09, 0.05, z + 0.19]); }
    b.cyl(0.15, 0.19, 0.34, skin, [0, 0.44, 0.88], [1.1, 0, 0]).sph(0.32, skin, [0, 0.6, 1.1]).eye(-0.15, 0.72, 1.3, 0.13).eye(0.15, 0.72, 1.3, 0.13).sph(0.1, 0x3f7a44, [0, 0.5, 1.39], [1.5, 0.3, 0.4]).cone(0.09, 0.24, skin, [0, 0.32, -1.0], [-1.9, 0, 0]);
    for (const s of [-1, 1]) b.sph(0.06, 0xff9a8a, [s * 0.25, 0.55, 1.29], [1, 0.7, 0.5]);
    for (let i = 0; i < 5; i++) {
      const x = 0.02 + i * 0.075, y = 1.0 + i * 0.36, r = 0.36 - i * 0.022, L = [0, 0, -0.2];
      b.cyl(r - 0.06, r - 0.06, 0.34, 0xc8a878, [x, y, 0], L, 12).cyl(r + 0.05, r + 0.05, 0.075, list, [x + 0.035, y + 0.17, 0], L, 16).cyl(r + 0.01, r + 0.01, 0.05, stone, [x - 0.02, y - 0.12, 0], L, 16);
      for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2; b.cyl(0.035, 0.035, 0.25, stone, [x + Math.sin(a) * (r - 0.03), y + 0.01 - Math.sin(a) * r * 0.2, Math.cos(a) * (r - 0.03)], L, 8); }
    }
    b.cyl(0.19, 0.19, 0.22, stone, [0.37, 2.78, 0], [0, 0, -0.2], 12).cone(0.25, 0.22, 0xff7a6a, [0.42, 2.99, 0], [0, 0, -0.2], 12).cyl(0.012, 0.012, 0.3, 0x8a7a9a, [0.47, 3.2, 0], [0, 0, -0.2]).box(0.2, 0.13, 0.02, 0x9be24f, [0.6, 3.25, 0], [0, 0, -0.2]);
    return b.done();
  },
  volcano() { // Vulcano Polpo – vulkanbläckfisk
    const b = new B(), rock = 0x8a6470, mork = 0x6e4c5e, ten = 0xa45aea, ljus = 0xc894ff, lava = 0xff7a2a, het = 0xffd24a;
    b.cyl(0.42, 0.98, 1.2, rock, [0, 0.76, 0], undefined, 16).tor(0.4, 0.1, mork, [0, 1.35, 0], [PI / 2, 0, 0]).lys(0.37, lava, [0, 1.36, 0], [1, 0.25, 1]).lys(0.2, het, [0.03, 1.42, 0.04], [1, 0.25, 1]);
    for (const [a, l] of [[1.05, 0.62], [2.4, 0.5], [4.0, 0.7], [5.2, 0.45]]) { const n = Math.round(l / 0.1); for (let i = 0; i <= n; i++) { const y = 1.36 - i * 0.1, r = 0.42 + (1.36 - y) * 0.47; b.lys(0.1 - (i === n ? -0.02 : 0), i === n ? het : lava, [Math.sin(a) * r, y, Math.cos(a) * r], [0.95, 1.1, 0.8]); } }
    for (let i = 0; i < 9; i++) { const a = i * 2.3 + 0.4, y = 0.35 + (i % 4) * 0.22, r = 0.42 + (1.36 - y) * 0.47; if (Math.cos(a) > 0.6) continue; b.sph(0.13, i % 2 ? mork : 0x9c7684, [Math.sin(a) * r, y, Math.cos(a) * r], [1.1, 0.7, 0.8]); }
    for (const [x, y, z, r] of [[0.05, 1.72, 0, 0.25], [-0.2, 1.9, 0.05, 0.22], [0.2, 1.98, -0.03, 0.2], [-0.02, 2.16, 0.02, 0.19], [0.13, 2.36, -0.04, 0.12]]) b.sph(r, 0xe4dcf0, [x, y, z]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2 + 0.2, sx = Math.sin(a), cz = Math.cos(a); for (let k = 0; k < 5; k++) b.sph(0.19 - k * 0.022, k % 2 ? ten : 0x9a4ee0, [sx * (0.86 + k * 0.14), 0.15 + (k === 4 ? 0.1 : k === 3 ? 0.02 : 0), cz * (0.86 + k * 0.14)]);
      b.sph(0.08, ten, [sx * 1.4, 0.38, cz * 1.4]); for (let k = 0; k < 3; k++) b.sph(0.05, ljus, [sx * (0.98 + k * 0.15), 0.29 - k * 0.012, cz * (0.98 + k * 0.15)], [1, 0.6, 1]);
    }
    b.eye(-0.25, 0.98, 0.56, 0.21).eye(0.25, 0.98, 0.56, 0.21); for (const s of [-1, 1]) b.box(0.32, 0.1, 0.12, mork, [s * 0.26, 1.21, 0.6], [-0.3, 0, s * -0.3]);
    b.sph(0.2, 0x4a1c34, [0, 0.66, 0.74], [1.35, 0.7, 0.4]).lys(0.12, lava, [0, 0.6, 0.79], [1.4, 0.5, 0.4]); for (const s of [-1, 1]) b.cone(0.045, 0.1, 0xffffff, [s * 0.11, 0.74, 0.8], [PI, 0, 0]);
    return b.done();
  },
};
// de nya brainrotsen (0.3) ligger i egna filer
Object.assign(CREATURE_MODELS, MORE1, MORE2, MORE3, MEME1, MEME2, MEME3, MEME4, MEME5, SPACE1, SPACE2, SPACE3);
CREATURE_MODELS.cactus = MORE3.chameleon;   // Cactusso Camaleonte

// ---------------- material och ljus (1.3) ----------------
// Leksaksplast: vertexfärger, mjuk glans ur en liten målad studio (studio()) och en ljus kant mot bakgrunden.
const kant = (m, styrka = 0.22, farg = '1.0, 0.94, 0.86') => {
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `float kantV = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.0);
 outgoingLight += kantV * ${styrka.toFixed(2)} * (vec3(${farg}) * 0.45 + diffuseColor.rgb * 0.8);
 #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'kant' + styrka + farg; return m;
};
export const toyMaterial = (o = {}) => kant(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0, envMapIntensity: 0.4, ...o }));
export const goldMaterial = () => kant(new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xffd45a, emissive: 0x6a3c00, emissiveIntensity: 0.55, roughness: 0.2, metalness: 0.45, envMapIntensity: 1.5 }), 0.5, '1.0, 0.85, 0.4');
export const slimeMaterial = (color) => kant(new THREE.MeshStandardMaterial({ vertexColors: true, color, roughness: 0.17, metalness: 0, envMapIntensity: 0.6 }), 0.3);
export const LJUS = { hemi: [0xf2ecff, 0xb08fc0, 1.05], sol: [0xfff0d6, 1.95] };
// studion: himmel, varmt golv och tre mjuka lampor som speglas i allt blankt
export function studio(renderer) {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 12), c = new THREE.Color(), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const y = g.attributes.position.getY(i) / 10; c.setHex(0x8a6fae).lerp(new THREE.Color(y > 0 ? 0xcfe6ff : 0x9a7a6a), Math.min(1, Math.abs(y) * 1.4)); a.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  for (const [x, y, z, w, h, k] of [[4, 7, 4, 4, 3, 7], [-6, 5, 2, 2, 4, 3], [0, 4, -7, 6, 1.5, 2.5]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 0.95), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.03).texture; p.dispose(); g.dispose(); return t;
}

// ---------------- saker i världen ----------------
const ring = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * PI * 2; f(Math.sin(a), Math.cos(a), a, i); } };
const blomma = (blad, mitt, n = 6, stor = 1) => () => {
  const b = new B(0), grn = 0x4fae48; b.cyl(0.028, 0.035, 0.44, grn, [0, 0.22, 0]);
  ring(n, (x, z, a) => b.sph(0.1 * stor, blad, [x * 0.13 * stor, 0.46, z * 0.13 * stor], [1.25, 0.42, 0.8], [0.35, a + PI / 2, 0]));
  b.sph(0.085 * stor, mitt, [0, 0.49, 0], [1, 0.7, 1]);
  for (const s of [-1, 1]) b.sph(0.09, 0x62c455, [s * 0.09, 0.14, 0], [1.3, 0.25, 0.6], [0, s * 0.4, s * 0.5]);
  return b.done();
};
export const PROP_MODELS = {
  flower: blomma(0xff7ab6, 0xffd84a), flower2: blomma(0xfff6ea, 0xffb82e, 8, 0.9), flower3: blomma(0xa884ff, 0xffe27a, 5, 1.1),
  mushroom() { const b = new B(0), hatt = 0xff6a7a; b.cyl(0.11, 0.15, 0.3, 0xfff0da, [0, 0.15, 0]).halv(0.32, hatt, [0, 0.27, 0], [1, 0.85, 1]).cyl(0.3, 0.27, 0.04, 0xffd9c2, [0, 0.265, 0]); for (const [x, y, z, r] of [[0.02, 0.53, 0.06, 0.07], [0.19, 0.42, 0.1, 0.055], [-0.18, 0.43, 0.1, 0.06], [0.05, 0.4, 0.23, 0.05], [-0.08, 0.44, -0.18, 0.06]]) b.sph(r, 0xfff6ea, [x, y, z], [1, 0.5, 1]); b.cyl(0.06, 0.08, 0.17, 0xfff0da, [0.33, 0.085, 0.12]).halv(0.16, hatt, [0.33, 0.15, 0.12], [1, 0.85, 1]); return b.done(); },
  stone() { const b = new B(0); b.sph(0.42, 0xc9c0cc, [0, 0.2, 0], [1.25, 0.72, 1]).sph(0.26, 0xb7adbd, [0.4, 0.13, 0.16], [1.1, 0.8, 1]).sph(0.18, 0xd8d0da, [-0.36, 0.09, 0.24]).sph(0.2, 0x7fce5c, [-0.08, 0.46, -0.04], [1.4, 0.35, 1.1]); return b.done(); },
  bench() {
    const b = new B(), w = 0xe09a50, w2 = 0xd0873f, j = 0x6b5a86;
    for (let i = 0; i < 3; i++) b.box(1.3, 0.08, 0.13, i % 2 ? w2 : w, [0, 0.45, -0.14 + i * 0.15]);
    for (let i = 0; i < 2; i++) b.box(1.3, 0.13, 0.06, i ? w : w2, [0, 0.68 + i * 0.17, -0.26 - i * 0.03], [-0.15, 0, 0]);
    for (const s of [-1, 1]) b.box(0.08, 0.42, 0.09, j, [s * 0.52, 0.21, 0.14]).box(0.08, 0.95, 0.08, j, [s * 0.52, 0.47, -0.27], [-0.1, 0, 0]).box(0.09, 0.07, 0.5, j, [s * 0.52, 0.62, -0.04]).sph(0.07, 0xffcf3a, [s * 0.52, 0.99, -0.32]);
    return b.done();
  },
  bush() { const b = new B(0); b.sph(0.46, 0x4fb84e, [0, 0.38, 0]).sph(0.36, 0x6bcf5a, [0.36, 0.3, 0.1]).sph(0.34, 0x3fa24a, [-0.36, 0.29, -0.03]).sph(0.26, 0x7fdc66, [0.1, 0.62, 0.12]).sph(0.24, 0x5cc454, [-0.2, 0.52, 0.22]); for (const [x, y, z, c] of [[0.24, 0.66, 0.31, 0xff7ab6], [-0.27, 0.62, 0.38, 0xffe14d], [0.5, 0.42, 0.36, 0xff7ab6], [-0.02, 0.36, 0.46, 0xfff6ea], [-0.52, 0.42, 0.22, 0xff7ab6]]) b.sph(0.07, c, [x, y, z]); return b.done(); },
  tree() {
    const b = new B(0), st = 0xa8714a; b.cyl(0.13, 0.22, 1.15, st, [0, 0.55, 0]); ring(4, (x, z, a) => b.sph(0.12, st, [x * 0.2, 0.05, z * 0.2], [0.8, 0.6, 1.5], [0, a, 0]), 0.4);
    b.cyl(0.06, 0.08, 0.4, st, [0.2, 0.95, 0.05], [0, 0, -0.8]);
    b.sph(0.68, 0x46ad4c, [0, 1.5, 0]); ring(5, (x, z, a, i) => b.sph(0.4, [0x58c152, 0x3f9f48, 0x67cd58, 0x4ab44e, 0x5cc454][i], [x * 0.46, 1.32 + (i % 2) * 0.1, z * 0.46])); ring(3, (x, z, a, i) => b.sph(0.36, [0x7fdc66, 0x6bd05c, 0x74d660][i], [x * 0.24, 1.92, z * 0.24]), 0.6); b.sph(0.26, 0x98ea7a, [0, 2.2, 0.02]);
    for (const [x, y, z] of [[0.36, 1.66, 0.64], [-0.42, 1.52, 0.66], [0.1, 2.02, 0.56], [0.78, 1.46, 0.2], [-0.72, 1.62, 0.1], [0.05, 1.28, 0.84]]) b.sph(0.1, 0xff5a5f, [x, y, z]).sph(0.035, 0x7a4a30, [x, y + 0.09, z]);
    return b.done();
  },
  pine() { const b = new B(0); b.cyl(0.12, 0.17, 0.6, 0x9a6844, [0, 0.3, 0]); for (let i = 0; i < 4; i++) b.cone(0.7 - i * 0.14, 0.78, [0x37944f, 0x43a655, 0x54b95c, 0x6dcc68][i], [0, 0.78 + i * 0.42, 0], [0, i * 0.4, 0], 8); return b.done(); },
  kiosk() {
    const b = new B(), rosa = 0xff9ec8, vit = 0xfff6ea, rod = 0xff5f7c;
    b.box(1.5, 0.14, 1.1, 0xd8c8e0, [0, 0.07, 0]).box(1.4, 1.0, 1.0, rosa, [0, 0.62, 0]).box(1.12, 0.5, 0.06, 0x4a2a62, [0, 0.82, 0.49]);
    for (let i = 0; i < 5; i++) b.box(0.2, 0.36, 0.05, i % 2 ? 0xff8fc0 : 0xffb4d4, [-0.5 + i * 0.25, 0.32, 0.5]);
    b.box(1.5, 0.09, 0.42, vit, [0, 0.56, 0.62]);
    for (const [x, c] of [[-0.42, 0xff8fb0], [-0.14, 0x9be24f], [0.14, 0xffd84a], [0.42, 0x8fd8ff]]) b.cone(0.07, 0.2, 0xe0a050, [x, 0.7, 0.62], [PI, 0, 0]).sph(0.09, c, [x, 0.84, 0.62]);
    for (let i = 0; i < 7; i++) { const c = i % 2 ? vit : rod, x = -0.69 + i * 0.23; b.box(0.23, 0.07, 1.35, c, [x, 1.24, 0.14], [0.16, 0, 0]).sph(0.115, c, [x, 1.13, 0.8], [1, 0.8, 0.35]); }
    b.cone(0.24, 0.62, 0xe0a050, [0, 1.62, -0.05], [PI, 0, 0], 12); for (let i = 0; i < 3; i++) b.tor(0.1 + i * 0.05, 0.012, 0xb8742e, [0, 1.52 + i * 0.13, -0.05], [PI / 2, 0, 0]);
    b.sph(0.28, 0x9be24f, [0, 1.98, -0.05]).sph(0.23, 0xff8fb0, [0, 2.26, -0.05]).sph(0.08, 0xff4a5a, [0, 2.5, -0.05]); ring(6, (x, z) => b.sph(0.07, 0x9be24f, [x * 0.23, 1.86, z * 0.23 - 0.05]));
    for (const [x, y, z, c] of [[0.1, 2.36, 0.12, 0xffe14d], [-0.13, 2.28, 0.13, 0x4fc3ff], [0.02, 2.22, 0.18, 0xffffff]]) b.box(0.07, 0.025, 0.025, c, [x, y, z], [0, 0, x * 6]);
    return b.done();
  },
  fountain() {
    const b = new B(), st = 0xe2dbe8, st2 = 0xc9bfd6, va = 0x66c8f4;
    b.cyl(1.5, 1.55, 0.14, st2, [0, 0.07, 0], undefined, 24); ring(14, (x, z, a, i) => b.box(0.6, 0.36, 0.26, i % 2 ? st : 0xd5ccdf, [x * 1.32, 0.3, z * 1.32], [0, a, 0])); b.cyl(1.24, 1.24, 0.3, va, [0, 0.24, 0], undefined, 24);
    for (const [r, k] of [[1.02, 0.5], [0.7, 0.42]]) b.tor(r, 0.022, 0xd8f4ff, [0, 0.395, 0], [PI / 2, 0, 0]);
    b.cyl(0.36, 0.42, 0.14, st2, [0, 0.42, 0], undefined, 12).cyl(0.17, 0.26, 0.85, st, [0, 0.85, 0], undefined, 12).cyl(0.72, 0.3, 0.2, st, [0, 1.34, 0], undefined, 16).cyl(0.6, 0.6, 0.06, va, [0, 1.44, 0], undefined, 16);
    b.sph(0.19, 0xff7ab6, [0, 1.56, 0], [1, 0.9, 1]).sph(0.05, 0x22142e, [-0.07, 1.62, 0.16]).sph(0.05, 0x22142e, [0.07, 1.62, 0.16]);
    ring(6, (x, z, a) => { b.lys(0.06, 0xd8f4ff, [x * 0.68, 1.36, z * 0.68]).lys(0.05, 0xc2ecff, [x * 0.82, 1.1, z * 0.82], [1, 1.8, 1]).lys(0.045, 0xc2ecff, [x * 0.9, 0.76, z * 0.9], [1, 2, 1]).lys(0.09, 0xeafaff, [x * 0.94, 0.42, z * 0.94], [1, 0.4, 1]); });
    for (let i = 0; i < 3; i++) b.lys(0.07 - i * 0.014, 0xd8f4ff, [0, 1.8 + i * 0.16, 0], [1, 1.5, 1]);
    return b.done();
  },
  lantern() { const b = new B(0), j = 0x6b5a86; b.cyl(0.16, 0.2, 0.12, j, [0, 0.06, 0]).cyl(0.045, 0.06, 1.3, j, [0, 0.72, 0]).cyl(0.13, 0.07, 0.08, j, [0, 1.4, 0]).lys(0.17, 0xfff0b0, [0, 1.58, 0], [1, 1.1, 1]).cone(0.23, 0.17, 0xff7ab6, [0, 1.81, 0], undefined, 10).sph(0.04, 0xffcf3a, [0, 1.92, 0]); return b.done(); },
  // Månbasen
  crater() { const b = new B(); b.cyl(0.8, 0.8, 0.05, 0x7d76a4, [0, 0.03, 0], undefined, 24).cyl(0.5, 0.6, 0.02, 0x6c6596, [0.05, 0.06, 0.03], undefined, 24); ring(11, (x, z, a, i) => b.sph(0.24, i % 2 ? 0xb9b2d4 : 0xaaa3c8, [x * 0.92, 0.07, z * 0.92], [1.35, 0.55 + (i % 3) * 0.12, 0.85], [0, a, 0])); b.sph(0.1, 0xc6c0de, [0.2, 0.08, -0.2]).sph(0.07, 0xb9b2d4, [-0.28, 0.07, 0.15]); return b.done(); },
  crystal() {
    const b = new B(); const k = (r, h, c, l, p, v) => { b.add(kristall(r, h), c, p, v, undefined, undefined, null, 0.45).add(kristall(r * 0.5, h * 0.72), l, [p[0], p[1] + 0.02, p[2] + r * 0.55], v, undefined, undefined, null, 1); };
    k(0.2, 1.25, 0xff6ad8, 0xffb4ee, [0, 0.06, 0], [0, 0, 0]); k(0.15, 0.85, 0x34e6c8, 0xa8fff0, [0.27, 0.04, 0.04], [0, 0.4, -0.35]); k(0.14, 0.75, 0xa574ff, 0xd8c2ff, [-0.25, 0.04, -0.02], [0.05, 0.8, 0.42]); k(0.09, 0.45, 0xfff0ff, 0xffffff, [0.06, 0.03, 0.27], [0.45, 0, 0]);
    b.sph(0.3, 0x958dba, [0, 0.03, 0], [1.4, 0.4, 1.2]).sph(0.15, 0xa8a0ca, [0.34, 0.04, 0.2]).sph(0.12, 0x857da9, [-0.3, 0.04, 0.24]); return b.done();
  },
  dome() {
    const b = new B(), v = 0xf0ecfa, v2 = 0xcfc7e6; b.cyl(1.06, 1.12, 0.12, v2, [0, 0.06, 0], undefined, 24).cyl(1, 1.02, 0.26, v, [0, 0.24, 0], undefined, 24).halv(0.92, 0x8fdcf4, [0, 0.36, 0]);
    for (let i = 0; i < 3; i++) b.bage(0.925, 0.028, v, [0, 0.36, 0], [0, i * PI / 3, 0]); b.tor(0.925, 0.05, v2, [0, 0.38, 0], [PI / 2, 0, 0]).tor(0.62, 0.025, v, [0, 1.04, 0], [PI / 2, 0, 0]).sph(0.1, 0xff5ad8, [0, 1.3, 0]);
    b.sph(0.2, 0xe4faff, [-0.42, 0.98, 0.52], [1.2, 0.7, 0.25], [-0.6, -0.65, 0.2]).sph(0.09, 0xe4faff, [-0.62, 0.76, 0.56], [1, 1, 0.25], [-0.4, -0.8, 0]);
    b.box(0.56, 0.62, 0.34, v, [0, 0.33, 0.96]).box(0.36, 0.46, 0.06, 0x4a2a62, [0, 0.31, 1.13]).lys(0.045, 0x3affd8, [0.22, 0.44, 1.14]).box(0.66, 0.08, 0.3, 0xff7ab6, [0, 0.67, 1.02]);
    ring(10, (x, z, a, i) => { if (z < 0.85) b.lys(0.055, i % 2 ? 0xff7ade : 0x5affe0, [x * 1.02, 0.26, z * 1.02]); }); return b.done();
  },
  antenna() { const b = new B(), v = 0xe8e2f6, m = 0xa79dc6; b.box(0.56, 0.2, 0.56, m, [0, 0.1, 0]).box(0.4, 0.14, 0.4, v, [0, 0.26, 0]).lys(0.04, 0x5affe0, [0.12, 0.27, 0.21]).lys(0.04, 0xff7ade, [-0.02, 0.27, 0.21]).cyl(0.06, 0.09, 1.3, v, [0, 0.95, 0]).tor(0.09, 0.025, 0xff7ab6, [0, 1.2, 0], [PI / 2, 0, 0]).sph(0.13, m, [0, 1.6, 0]); b.cyl(0.56, 0.14, 0.24, v, [0, 1.76, 0.14], [0.7, 0, 0], 16).cyl(0.46, 0.46, 0.03, 0xc4bade, [0, 1.855, 0.22], [0.7, 0, 0], 16).cyl(0.02, 0.025, 0.42, m, [0, 2.0, 0.34], [0.7, 0, 0]).lys(0.07, 0xff5a7a, [0, 2.17, 0.48]); return b.done(); },
  rock() { const b = new B(0); b.sph(0.5, 0xa39bc4, [0, 0.27, 0], [1.2, 0.7, 1]).sph(0.33, 0xb4add0, [0.42, 0.2, 0.16], [1, 0.8, 1]).sph(0.26, 0x918ab4, [-0.42, 0.16, 0.12]).sph(0.3, 0xb9b2d6, [-0.08, 0.46, -0.05], [1.1, 0.6, 1]); for (const [x, y, z, r] of [[0.12, 0.5, 0.34, 0.09], [-0.3, 0.38, 0.36, 0.07], [0.5, 0.36, 0.36, 0.06]]) b.sph(r, 0x7a72a0, [x, y, z], [1, 0.6, 0.6]); return b.done(); },
  flag() { const b = new B(); b.sph(0.22, 0xa39bc4, [0, 0.02, 0], [1.3, 0.5, 1.1]).cyl(0.035, 0.04, 1.6, 0xe8e2f6, [0, 0.8, 0]).sph(0.075, 0xffcf3a, [0, 1.64, 0]); for (let i = 0; i < 4; i++) b.box(0.21, 0.46, 0.05, i % 2 ? 0x8fd846 : 0x9be24f, [0.13 + i * 0.19, 1.34 - i * 0.01, Math.sin(i * 1.4) * 0.05], [0, Math.cos(i * 1.4) * -0.35, 0]); b.sph(0.13, 0xff7ab6, [0.4, 1.33, 0.07], [1.1, 0.9, 0.35]).sph(0.03, 0x22142e, [0.36, 1.36, 0.12]).sph(0.03, 0x22142e, [0.46, 1.36, 0.12]); return b.done(); },
  lamp() { const b = new B(0), m = 0x7a6fa6; b.cyl(0.17, 0.22, 0.12, m, [0, 0.06, 0]).cyl(0.055, 0.08, 1.7, m, [0, 0.9, 0]).tor(0.09, 0.022, 0xff7ade, [0, 0.5, 0], [PI / 2, 0, 0]).sph(0.08, m, [0, 1.76, 0]).cyl(0.045, 0.045, 0.42, m, [0.2, 1.8, 0], [0, 0, PI / 2 - 0.15]).cone(0.2, 0.18, 0xe8e2f6, [0.42, 1.8, 0], undefined, 12).lys(0.14, 0x8affea, [0.42, 1.69, 0]); return b.done(); },
};
// kristall: sexkantig stav med spets, platta sidor
function kristall(r, h) { const g = new THREE.CylinderGeometry(r, r * 0.8, h * 0.68, 6), t = new THREE.ConeGeometry(r, h * 0.32, 6); g.translate(0, h * 0.34, 0); t.translate(0, h * 0.84, 0); const a = g.toNonIndexed(), b = t.toNonIndexed(), o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute([...a.attributes.position.array, ...b.attributes.position.array], 3)); o.computeVertexNormals(); return o; }

// ---------------- hattar: sitter på Chomps huvud, normerade som allt annat ----------------
export const HAT_MODELS = {
  antenna() { const b = new B(), m = 0x5a4a7a; b.tor(0.55, 0.075, m, [0, 0.07, 0], [PI / 2, 0, 0]); for (const s of [-1, 1]) b.sph(0.09, m, [s * 0.24, 0.13, 0]).cyl(0.028, 0.035, 0.66, m, [s * 0.32, 0.42, 0], [0, 0, -s * 0.35]).sph(0.15, 0x9be24f, [s * 0.44, 0.78, 0]).lys(0.045, 0xf2ffd8, [s * 0.44 - 0.05, 0.84, 0.11]); return b.done(); },
  party() { const b = new B(); b.cone(0.46, 1.1, 0xff7ab6, [0, 0.58, 0], [0, 0, 0], 10); for (let i = 0; i < 3; i++) b.tor(0.375 - i * 0.105, 0.04, [0xffcf3a, 0x4fc3ff, 0x9be24f][i], [0, 0.2 + i * 0.25, 0], [PI / 2, 0, 0]); ring(12, (x, z, a, i) => b.sph(0.1, i % 2 ? 0xfff6ea : 0xffcf3a, [x * 0.44, 0.06, z * 0.44])); ring(8, (x, z, a, i) => b.sph(0.085, i % 2 ? 0xffcf3a : 0xffe58a, [x * 0.07, 1.16 + (i % 3) * 0.05, z * 0.07])); return b.done(); },
  propeller() { const b = new B(); b.halv(0.55, 0x4fc3ff, [0, 0.02, 0]); for (let i = 0; i < 3; i++) b.bage(0.55, 0.022, 0xfff6ea, [0, 0.02, 0], [0, i * PI / 3, 0]); b.sph(0.36, 0xff5f7c, [0, 0.04, 0.5], [1, 0.16, 0.8], [0.12, 0, 0]).tor(0.55, 0.045, 0xff5f7c, [0, 0.03, 0], [PI / 2, 0, 0]).cyl(0.035, 0.045, 0.22, 0x5a4a7a, [0, 0.66, 0]); for (const s of [-1, 1]) b.sph(0.3, 0xffcf3a, [s * 0.32, 0.79, 0], [1, 0.12, 0.38], [s * 0.3, 0.4, 0]); b.sph(0.09, 0xff5f7c, [0, 0.81, 0]); return b.done(); },
  chef() { const b = new B(), v = 0xfffaf2; b.cyl(0.43, 0.43, 0.4, v, [0, 0.2, 0], [0, 0, 0], 10).tor(0.43, 0.035, 0xff9ec8, [0, 0.12, 0], [PI / 2, 0, 0]); ring(6, (x, z) => b.sph(0.27, v, [x * 0.3, 0.62, z * 0.3])); b.sph(0.36, 0xffffff, [0, 0.75, 0]); return b.done(); },
  ufo() { const b = new B(); b.cyl(0.28, 0.62, 0.16, 0xd8d0ee, [0, 0.16, 0], [0, 0, 0], 12).cyl(0.62, 0.34, 0.1, 0xa79dc6, [0, 0.05, 0], [0, 0, 0], 12).tor(0.6, 0.035, 0xff7ab6, [0, 0.09, 0], [PI / 2, 0, 0]).halv(0.3, 0x9fe8ff, [0, 0.22, 0]).sph(0.11, 0xe8fbff, [-0.12, 0.42, 0.15], [1, 0.7, 0.3], [-0.6, -0.6, 0]); ring(8, (x, z, a, i) => b.lys(0.05, i % 2 ? 0xff7ade : 0xffe27a, [x * 0.46, 0.2, z * 0.46])); return b.done(); },
  crown() { const b = new B(), g = 0xffcf3a, d = 0xf0b020; b.cyl(0.48, 0.48, 0.3, g, [0, 0.17, 0], [0, 0, 0], 10).cyl(0.4, 0.4, 0.05, 0xb83a6a, [0, 0.31, 0], undefined, 10).tor(0.49, 0.045, d, [0, 0.05, 0], [PI / 2, 0, 0]).tor(0.48, 0.03, d, [0, 0.31, 0], [PI / 2, 0, 0]); ring(6, (x, z, a, i) => b.cone(0.15, 0.36, g, [x * 0.45, 0.46, z * 0.45], [0, 0, 0], 8).sph(0.065, 0xffe58a, [x * 0.45, 0.66, z * 0.45]).sph(0.07, [0xff4a6a, 0x4fc3ff, 0x9be24f, 0xff7ab6, 0xb06bff, 0x3affd8][i], [x * 0.49, 0.18, z * 0.49], [1, 1.2, 0.8])); return b.done(); },
  halo() { const b = new B(); b.lys(0.24, 0x7a5aff, [0, 0.55, 0]).tor(0.6, 0.075, 0xfff0a0, [0, 0.55, 0], [PI / 2, 0, 0]).tor(0.38, 0.04, 0xff7ade, [0, 0.55, 0], [1.2, 0, 0.3]).cyl(0.02, 0.03, 0.5, 0xe8d8ff, [0, 0.22, 0]); ring(3, (x, z, a, i) => b.lys(0.07, [0x5affe0, 0xffb4ee, 0xffe27a][i], [x * 0.6, 0.57, z * 0.6]), 0.4); return b.done(); },
  rocket() { const b = new B(), r = 0xff5f7c; b.cyl(0.21, 0.27, 0.5, 0xfaf6ff, [0, 0.42, 0], [0, 0, 0], 10).cyl(0.13, 0.215, 0.24, 0xfaf6ff, [0, 0.77, 0], undefined, 10).cone(0.15, 0.26, r, [0, 0.99, 0], [0, 0, 0], 10).tor(0.215, 0.025, r, [0, 0.66, 0], [PI / 2, 0, 0]).tor(0.1, 0.03, 0xc9bfd6, [0, 0.5, 0.235], [-0.1, 0, 0]).sph(0.09, 0x4fc3ff, [0, 0.5, 0.235], [1, 1, 0.4]); ring(3, (x, z, a) => b.box(0.06, 0.32, 0.24, r, [x * 0.31, 0.22, z * 0.31], [-0.25, a, 0], undefined)); b.lys(0.14, 0xffcf3a, [0, 0.1, 0], [1, 1.3, 1]).lys(0.08, 0xfff6c8, [0, 0.03, 0.05], [1, 1.3, 1]); return b.done(); },
};

// ---------------- Chomp (spelaren och rivalerna) ----------------
// En grupp (inte sammanslagen) så att munnen kan öppnas, ögonen blinka och kroppen dallra. Radie 1, står på y = 0.
let CG = null;
const leende = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, p.getY(i) + x * x * 0.95 - 0.08); } g.computeVertexNormals(); return g; };   // mungiporna uppåt
function chompGeo() {
  if (CG) return CG;
  // kroppen: en droppe som flyter ut i en pöl med rundade flikar
  const R = 28, S = 46, pos = [], cols = [], ix = [];
  for (let i = 0; i <= R; i++) for (let j = 0; j <= S; j++) {
    const t = i / R, th = j / S * PI * 2; let x, y;
    if (t < 0.72) { const a = t / 0.72 * PI * 0.7; x = Math.sin(a) ** 0.94; y = 0.86 + Math.cos(a) * 0.87; }
    else { const k = (t - 0.72) / 0.28, x0 = Math.sin(PI * 0.7) ** 0.94, flik = 1.17 + Math.sin(th * 5 + 0.7) * 0.07 + Math.sin(th * 3 + 2) * 0.05; if (k < 0.75) { const q = k / 0.75; x = x0 + (flik - x0) * q ** 1.5; y = 0.349 * (1 - q) ** 1.4 + 0.1 * q; } else { const q = (k - 0.75) / 0.25; x = flik + Math.sin(q * PI) * 0.045; y = 0.1 * (1 - q); } }
    pos.push(Math.sin(th) * x, y, Math.cos(th) * x);
    const l = y < 0.36 ? 0.66 + y * 0.5 : 0.84 + Math.min(1, (y - 0.36) / 1.3) * 0.12; cols.push(l, l * (1 + (1 - l) * 0.06), l * 0.98);
    if (i < R && j < S) { const a = i * (S + 1) + j, b = a + S + 1; ix.push(a, b, b + 1, a, b + 1, a + 1); }
  }
  const kropp = new THREE.BufferGeometry(); kropp.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); kropp.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); kropp.setIndex(ix); kropp.computeVertexNormals();
  const n = kropp.attributes.normal; for (let i = 0; i <= R; i++) { const a = i * (S + 1), b = a + S, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  const vit = (g, l = 1) => { g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(l * 0.92), 3)); return g; };
  CG = { kropp, klot: vit(new THREE.IcosahedronGeometry(1, 4)), prick: vit(new THREE.IcosahedronGeometry(1, 2)), gap: vit(leende(new THREE.SphereGeometry(1, 24, 14).scale(0.55, 0.36, 0.25))), lock: vit(new THREE.SphereGeometry(1, 22, 9, 0, PI * 2, 0, PI / 2), 1.02), lapp: vit(leende(new THREE.TorusGeometry(0.54, 0.07, 8, 32).scale(1.02, 0.7, 1)), 0.86), tand: roundBox(0.19, 0.2, 0.1, 0.045),
    morkt: new THREE.MeshStandardMaterial({ color: 0x4a1540, roughness: 0.6 }), tunga: new THREE.MeshStandardMaterial({ color: 0xff7aa6, roughness: 0.3 }), vit: kant(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18 }), 0.1),
    svart: new THREE.MeshStandardMaterial({ color: 0x22142e, roughness: 0.12 }), glans: new THREE.MeshBasicMaterial({ color: 0xffffff }), skimmer: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }), kind: new THREE.MeshBasicMaterial({ color: 0xff7ab6, transparent: true, opacity: 0.5, depthWrite: false }) };
  return CG;
}
export function makeChomp(color) {
  const G = chompGeo(), g = new THREE.Group(), mat = slimeMaterial(color);
  const till = (geo, m, x, y, z, sx, sy = sx, sz = sx, f = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); f.add(o); return o; };
  const body = till(G.kropp, mat, 0, 0, 0, 1);
  for (const [a, d, r] of [[2.3, 1.34, 0.12], [2.75, 1.3, 0.07], [-2.1, 1.33, 0.09], [0.95, 1.31, 0.06]]) till(G.prick, mat, Math.sin(a) * d, r * 0.55, Math.cos(a) * d, r, r * 0.8, r);
  // blanka fläckar och kinder
  const flack = (x, y, z, w, h, m) => { const o = till(G.prick, m, x, y, z, w, h, 0.02); o.lookAt(x * 2, 0.86 + (y - 0.86) * 2.2, z * 2); return o; };
  flack(-0.56, 1.44, 0.5, 0.15, 0.08, G.skimmer); flack(-0.77, 1.17, 0.47, 0.055, 0.075, G.skimmer); flack(0.5, 1.5, -0.45, 0.17, 0.08, G.skimmer);
  for (const s of [-1, 1]) flack(s * 0.7, 0.93, 0.725, 0.13, 0.085, G.kind);
  const mouth = new THREE.Group(); mouth.position.set(0, 0.76, 0.8); g.add(mouth);
  till(G.gap, G.morkt, 0, 0, 0, 1, 1, 1, mouth); till(G.lapp, mat, 0, 0, 0.13, 1, 1, 1, mouth);
  till(G.klot, G.tunga, 0, -0.2, 0.13, 0.31, 0.13, 0.2, mouth); for (const x of [-0.13, 0.13]) till(G.tand, G.vit, x, 0.19, 0.21, 1, 1, 1, mouth);
  const eyes = new THREE.Group(); g.add(eyes); const pupils = [], lids = [];
  for (const x of [-0.35, 0.35]) {
    till(G.klot, mat, x, 1.5, 0.3, 0.37, 0.36, 0.36, eyes); till(G.klot, G.vit, x, 1.56, 0.42, 0.315, 0.315, 0.315, eyes);
    const p = till(G.klot, G.svart, x * 0.92, 1.62, 0.61, 0.2, 0.21, 0.14, eyes); pupils.push(p);
    till(G.prick, G.glans, x * 0.92 + 0.07, 1.72, 0.715, 0.062, 0.062, 0.03, eyes); till(G.prick, G.glans, x * 0.92 - 0.065, 1.55, 0.74, 0.03, 0.03, 0.02, eyes);
    const l = till(G.lock, mat, x, 1.56, 0.42, 0.345, 0.345, 0.345, eyes); l.rotation.x = -1.75; lids.push(l);
  }
  g.userData = { body, mouth, eyes, pupils, lids, mat };
  return g;
}
