// Alla modeller byggs i kod av enkla former i low poly (få sidor, platt skuggning: MeshLambertMaterial flatShading). Varje brainrot/sak blir EN sammanslagen geometri med vertexfärger,
// normaliserad så att fotavtrycket har radie 1 och står på y = 0 med ansiktet mot +z. main.js ritar dem instansierat.
import * as THREE from 'three';
import { B, PI } from './builder.js';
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
  toast() {   // Toastolino Frogetti – rostbröd med grodben
    const b = new B(), crust = 0xb5702f, tan = 0xf2c36b, frog = 0x5cc94a;
    b.box(1.0, 1.1, 0.28, crust, [0, 0.8, 0]).cyl(0.55, 0.55, 0.28, crust, [0, 1.35, 0], [PI / 2, 0, 0]);
    b.box(0.86, 0.98, 0.3, tan, [0, 0.8, 0.01]).cyl(0.47, 0.47, 0.3, tan, [0, 1.35, 0.01], [PI / 2, 0, 0]);
    b.sph(0.2, frog, [-0.25, 1.78, 0.02]).sph(0.2, frog, [0.25, 1.78, 0.02]);
    b.eye(-0.25, 1.84, 0.12, 0.15).eye(0.25, 1.84, 0.12, 0.15);
    b.box(0.36, 0.06, 0.04, 0x6a2a1a, [0, 0.95, 0.17]).sph(0.06, 0xff7aa0, [0, 0.9, 0.17], [1, 0.6, 0.5]);
    for (const s of [-1, 1]) {
      b.box(0.18, 0.45, 0.18, frog, [s * 0.42, 0.28, 0], [0, 0, s * 0.5]).box(0.34, 0.08, 0.42, frog, [s * 0.56, 0.04, 0.1]);
      b.cyl(0.06, 0.06, 0.4, frog, [s * 0.62, 0.85, 0.05], [0, 0, s * 1.1]);
    }
    return b.done();
  },
  drum() {    // Tamburino Tok-Tok – ilsken trätrumma med trumpinnen höjd till slag (vår egen figur)
    const b = new B(), wood = 0xb5793a, dark = 0x7a4a22, red = 0xd8343a, gold = 0xffcf3a, skin = 0xf3e2c0;
    b.cyl(0.5, 0.5, 0.9, wood, [0, 0.77, 0], [0, 0, 0], 10);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 + PI / 10; if (Math.abs(Math.sin(a)) < 0.45 && Math.cos(a) > 0) continue; b.box(0.05, 0.86, 0.04, dark, [Math.sin(a) * 0.5, 0.77, Math.cos(a) * 0.5], [0, a, 0]); }
    for (const y of [0.34, 1.2]) { b.cyl(0.54, 0.54, 0.1, red, [0, y, 0], [0, 0, 0], 10); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; b.sph(0.035, gold, [Math.sin(a) * 0.55, y, Math.cos(a) * 0.55]); } }
    b.cyl(0.47, 0.47, 0.05, skin, [0, 1.26, 0], [0, 0, 0], 10);
    b.eye(-0.18, 0.92, 0.42, 0.15).eye(0.18, 0.92, 0.42, 0.15);
    for (const s of [-1, 1]) b.box(0.24, 0.06, 0.05, 0x2b1240, [s * 0.18, 1.09, 0.5], [0, 0, s * -0.4]);
    b.sph(0.13, 0x2b1240, [0, 0.62, 0.47], [1.3, 0.85, 0.4]).sph(0.06, 0xff6a9a, [0, 0.57, 0.5], [1.4, 0.6, 0.5]);
    for (const s of [-1, 1]) b.cyl(0.07, 0.07, 0.34, dark, [s * 0.22, 0.17, 0.02]).box(0.2, 0.08, 0.3, dark, [s * 0.22, 0.04, 0.08]);
    b.cyl(0.06, 0.06, 0.42, wood, [-0.6, 0.6, 0.05], [0, 0, -0.5]).sph(0.08, wood, [-0.7, 0.42, 0.06]);
    b.cyl(0.06, 0.06, 0.42, wood, [0.62, 1.0, 0.08], [0, 0, -0.9]).sph(0.08, wood, [0.8, 1.13, 0.1]);
    b.cyl(0.035, 0.05, 0.95, 0xe6c28a, [0.95, 1.5, 0.12], [0, 0, -0.35]).sph(0.11, red, [1.11, 1.94, 0.12]);
    return b.done();
  },
  snail() {   // Sneakerino Lumacone – snigel med sneaker som skal
    const b = new B(), body = 0xc7e35a;
    b.sph(0.3, body, [0, 0.16, 0], [1, 0.55, 2.4]).sph(0.22, body, [0, 0.36, 0.62]);
    for (const s of [-1, 1]) { b.cyl(0.03, 0.03, 0.3, body, [s * 0.1, 0.62, 0.64], [0.2, 0, s * -0.2]); b.eye(s * 0.13, 0.8, 0.68, 0.09); }
    b.box(0.52, 0.1, 0.95, 0xffffff, [0, 0.38, -0.15]).box(0.48, 0.34, 0.62, 0xff3b5c, [0, 0.6, -0.3]).sph(0.24, 0xff3b5c, [0, 0.52, 0.12], [1, 0.75, 1.1]);
    b.box(0.5, 0.14, 0.2, 0xffffff, [0, 0.72, -0.62]).box(0.12, 0.2, 0.06, 0xffd84a, [0, 0.82, -0.63]);
    for (let i = 0; i < 3; i++) b.box(0.3, 0.04, 0.04, 0xffffff, [0, 0.79 + i * 0.01, -0.12 - i * 0.12]);
    b.box(0.49, 0.08, 0.3, 0x7a5aff, [0, 0.55, -0.28]);
    return b.done();
  },
  cup() {     // Cappuccino Ragnetto – kaffekopp med spindelben
    const b = new B(), leg = 0x3a2a2a;
    b.cyl(0.45, 0.35, 0.62, 0xfafafa, [0, 0.62, 0]).cyl(0.42, 0.42, 0.03, 0x7a4a2a, [0, 0.93, 0]).sph(0.2, 0xfff4e0, [0, 0.95, 0], [1, 0.25, 1]);
    b.tor(0.15, 0.05, 0xfafafa, [0.5, 0.62, 0]).cyl(0.47, 0.47, 0.06, 0xff8fb0, [0, 0.42, 0]);
    b.eye(-0.16, 0.7, 0.38, 0.12).eye(0.16, 0.7, 0.38, 0.12);
    for (const s of [-1, 1]) for (const z of [-0.3, -0.1, 0.1, 0.3]) {
      b.box(0.06, 0.06, 0.45, leg, [s * 0.55, 0.5, z], [0, s * (PI / 2), 0.6 * s]);
      b.box(0.06, 0.5, 0.06, leg, [s * 0.8, 0.24, z], [0, 0, s * 0.3]);
    }
    return b.done();
  },
  banana() {  // Bananello Pinguino – banan som är pingvin
    const b = new B(), y = 0xffe14d;
    b.cyl(0.3, 0.26, 0.55, y, [0, 0.32, 0]).cyl(0.26, 0.3, 0.5, y, [0, 0.82, 0.03], [0.1, 0, 0]).cyl(0.1, 0.26, 0.45, y, [0, 1.25, -0.06], [-0.35, 0, 0]);
    b.cyl(0.05, 0.08, 0.14, 0x6b4a1a, [0, 1.5, -0.15], [-0.35, 0, 0]);
    b.sph(0.22, 0xffffff, [0, 0.6, 0.18], [1, 1.6, 0.6]);
    b.cone(0.08, 0.2, 0xff9a2a, [0, 1.0, 0.36], [PI / 2, 0, 0]);
    b.eye(-0.11, 1.12, 0.25, 0.1).eye(0.11, 1.12, 0.25, 0.1);
    for (const s of [-1, 1]) { b.box(0.08, 0.45, 0.2, 0x26263a, [s * 0.33, 0.65, 0], [0, 0, s * 0.45]); b.box(0.2, 0.06, 0.3, 0xff9a2a, [s * 0.13, 0.03, 0.12]); }
    return b.done();
  },
  brocco() {  // Brocco Bombastico – broccoli med bodybuilderarmar
    const b = new B(), stem = 0xa8d86a, top = 0x2f8f3a, arm = 0x8fd05a;
    b.cyl(0.22, 0.28, 0.62, stem, [0, 0.42, 0]);
    b.sph(0.42, top, [0, 1.05, 0]);
    for (const [x, z] of [[0.32, 0], [-0.32, 0], [0, 0.3], [0, -0.3]]) b.sph(0.3, top, [x, 0.92, z]);
    for (const [x, z] of [[0.2, 0.15], [-0.2, 0.15], [0.2, -0.15], [-0.2, -0.15]]) b.sph(0.26, 0x3aa246, [x, 1.25, z]);
    b.box(0.46, 0.1, 0.06, 0x111111, [0, 0.6, 0.27]).box(0.18, 0.04, 0.03, 0xffffff, [0, 0.42, 0.27]);
    for (const s of [-1, 1]) {
      b.cyl(0.1, 0.1, 0.36, arm, [s * 0.42, 0.5, 0], [0, 0, PI / 2]).sph(0.17, arm, [s * 0.47, 0.56, 0]);
      b.cyl(0.09, 0.09, 0.32, arm, [s * 0.62, 0.72, 0]).sph(0.12, arm, [s * 0.62, 0.9, 0]);
      b.cyl(0.07, 0.07, 0.2, stem, [s * 0.12, 0.1, 0]).box(0.16, 0.06, 0.24, stem, [s * 0.12, 0.03, 0.05]);
    }
    return b.done();
  },
  pizza() {   // Pizzone Pipistrello – pizzabit med fladdermusvingar
    const b = new B(), wing = 0x4a2a6a;
    b.cyl(0.7, 0.7, 0.12, 0xffcf4a, [0, 0.5, 0], [0, 0, 0], 3).box(1.25, 0.2, 0.2, 0xd08a3a, [0, 0.52, -0.36]);
    for (const [x, z] of [[0, 0.12], [-0.2, -0.14], [0.22, -0.12]]) b.cyl(0.1, 0.1, 0.03, 0xd8343a, [x, 0.57, z]);
    for (const s of [-1, 1]) {
      b.cyl(0.5, 0.5, 0.03, wing, [s * 0.75, 0.58, -0.12], [0, s * 0.5, s * 0.25], 3);
      b.cyl(0.35, 0.35, 0.03, wing, [s * 1.05, 0.62, -0.25], [0, s * 0.9, s * 0.35], 3);
      b.cone(0.03, 0.08, 0xffffff, [s * 0.06, 0.4, 0.42], [PI, 0, 0], 6);
    }
    b.eye(-0.13, 0.68, 0.16, 0.11).eye(0.13, 0.68, 0.16, 0.11);
    return b.done();
  },
  giraffe() { // Gelatino Giraffino – glassgiraff
    const b = new B(), y = 0xffd84a, spot = 0xa8642a;
    b.cone(0.34, 1.0, 0xd99a4a, [0, 0.82, -0.12], [-PI / 2, 0, 0]).sph(0.34, 0xfff0d8, [0, 0.82, 0.38], [1, 1, 0.5]);
    for (const [x, z] of [[0.18, 0.3], [-0.18, 0.3], [0.15, -0.35], [-0.15, -0.35]]) b.cyl(0.06, 0.05, 0.7, y, [x, 0.35, z]);
    b.cyl(0.08, 0.11, 0.85, y, [0, 1.3, 0.42], [0.3, 0, 0]);
    for (const [yy, zz] of [[1.15, 0.47], [1.35, 0.52], [1.5, 0.58]]) b.sph(0.05, spot, [0.08, yy, zz]).sph(0.045, spot, [-0.07, yy + 0.08, zz]);
    b.sph(0.27, 0xff8fb0, [0, 1.78, 0.6]).sph(0.08, 0xff8fb0, [0.15, 1.58, 0.75]);
    for (const s of [-1, 1]) { b.cyl(0.03, 0.03, 0.2, spot, [s * 0.1, 2.05, 0.56]).sph(0.05, spot, [s * 0.1, 2.16, 0.56]); }
    b.eye(-0.12, 1.82, 0.8, 0.09).eye(0.12, 1.82, 0.8, 0.09);
    for (const [x, z, c] of [[0.1, 0.8, 0x4fc3ff], [-0.15, 0.6, 0xffffff], [0.18, 0.55, 0x9be24f]]) b.box(0.05, 0.02, 0.02, c, [x, 2.0, z]);
    b.cyl(0.02, 0.02, 0.3, y, [0, 0.9, -0.75], [-0.8, 0, 0]);
    return b.done();
  },
  lion() {    // Lavatrice Leoncino – tvättmaskin med lejonman
    const b = new B(), mane = 0xff9a2a;
    b.tor(0.68, 0.24, mane, [0, 0.7, 0.05]);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; b.sph(0.2, 0xffb04a, [Math.cos(a) * 0.85, 0.7 + Math.sin(a) * 0.85, 0]); }
    b.box(1.0, 1.0, 0.9, 0xf2f4f8, [0, 0.62, 0]);
    b.tor(0.28, 0.06, 0x9aa3b0, [0, 0.55, 0.46]).cyl(0.26, 0.26, 0.04, 0x7ec8ff, [0, 0.55, 0.46], [PI / 2, 0, 0]);
    b.sph(0.1, 0xffffff, [-0.08, 0.5, 0.47], [1, 1, 0.3]).sph(0.07, 0xffffff, [0.1, 0.6, 0.47], [1, 1, 0.3]);
    b.box(1.0, 0.18, 0.06, 0xd8dde6, [0, 1.02, 0.44]).eye(-0.22, 1.02, 0.46, 0.11).eye(0.22, 1.02, 0.46, 0.11);
    b.cyl(0.05, 0.05, 0.04, 0xff5a6a, [0.42, 1.02, 0.48], [PI / 2, 0, 0]).sph(0.07, 0x6a3a2a, [0, 0.88, 0.48]);
    for (const [x, z] of [[0.35, 0.3], [-0.35, 0.3], [0.35, -0.3], [-0.35, -0.3]]) b.cyl(0.12, 0.13, 0.16, 0xe8b060, [x, 0.06, z]);
    b.cyl(0.04, 0.04, 0.5, 0xe8b060, [0, 0.5, -0.62], [-1.0, 0, 0]).sph(0.12, mane, [0, 0.66, -0.85]);
    return b.done();
  },
  sofa() {    // Divano Dinosauro – soffa som är dinosaurie
    const b = new B(), red = 0xd8434a, dino = 0x5ccf6a;
    b.box(1.6, 0.35, 0.8, red, [0, 0.45, 0]).box(1.6, 0.62, 0.22, red, [0, 0.86, -0.32]);
    for (const s of [-1, 1]) { b.box(0.25, 0.5, 0.82, 0xc23a40, [s * 0.82, 0.6, 0]); b.box(0.72, 0.12, 0.6, 0xf06a6a, [s * 0.38, 0.68, 0.05]); }
    for (const [x, z] of [[0.7, 0.3], [-0.7, 0.3], [0.7, -0.3], [-0.7, -0.3]]) b.cyl(0.06, 0.04, 0.3, 0x6a3a2a, [x, 0.15, z]);
    for (let i = 0; i < 5; i++) b.cone(0.1, 0.22, dino, [-0.6 + i * 0.3, 1.25, -0.32], [0, 0, 0], 4);
    b.cyl(0.14, 0.17, 0.95, dino, [0.82, 1.2, 0.2], [0.45, 0, 0]);
    b.box(0.42, 0.32, 0.6, dino, [0.82, 1.62, 0.5]).box(0.4, 0.1, 0.4, 0x4ab85a, [0.82, 1.43, 0.6]);
    for (const x of [0.68, 0.96]) b.cone(0.03, 0.07, 0xffffff, [x, 1.44, 0.78], [PI, 0, 0], 5);
    b.eye(0.68, 1.8, 0.6, 0.09).eye(0.96, 1.8, 0.6, 0.09);
    b.cone(0.2, 1.0, dino, [-1.15, 0.55, -0.3], [0, 0, 1.25]);
    return b.done();
  },
  fridge() {  // Frigorifero Gorilla – kylskåpsgorilla
    const b = new B(), arm = 0x4a4a55;
    b.box(0.9, 1.8, 0.75, 0xeef3f6, [0, 1.0, 0]).box(0.9, 0.03, 0.02, 0x8a93a0, [0, 1.3, 0.38]);
    b.box(0.05, 0.3, 0.06, 0x9aa3b0, [0.34, 1.55, 0.41]).box(0.05, 0.4, 0.06, 0x9aa3b0, [0.34, 0.9, 0.41]);
    b.box(0.6, 0.45, 0.04, 0x6b4a3a, [0, 1.6, 0.39]).eye(-0.14, 1.68, 0.42, 0.1).eye(0.14, 1.68, 0.42, 0.1);
    b.sph(0.08, 0x3a2a22, [0, 1.52, 0.42], [1.4, 0.8, 0.6]).box(0.26, 0.05, 0.02, 0x2a1a12, [0, 1.43, 0.42]);
    for (const [x, y, c] of [[-0.25, 1.0, 0xff5a6a], [-0.05, 0.85, 0x4fc3ff], [-0.2, 0.7, 0xffd84a], [0.05, 1.05, 0x9be24f]]) b.box(0.1, 0.1, 0.03, c, [x, y, 0.39]);
    for (const s of [-1, 1]) {
      b.sph(0.22, arm, [s * 0.55, 1.6, 0.05]).cyl(0.15, 0.17, 1.0, arm, [s * 0.62, 1.08, 0.1], [0, 0, s * 0.18]);
      b.sph(0.21, arm, [s * 0.72, 0.52, 0.15]).cyl(0.15, 0.15, 0.22, arm, [s * 0.25, 0.08, 0]);
    }
    return b.done();
  },
  bus() {     // Autobus Balena – val som är buss
    const b = new B(), blue = 0x3f7fe0;
    b.sph(1, blue, [0, 0.78, 0], [0.6, 0.55, 1.25]).sph(1, 0xbfe3ff, [0, 0.55, 0.08], [0.5, 0.34, 1.1]);
    b.box(1.22, 0.12, 2.1, 0xffd84a, [0, 0.62, 0]);
    for (const s of [-1, 1]) for (const z of [-0.55, -0.18, 0.2, 0.55]) b.box(0.08, 0.22, 0.26, 0xcff4ff, [s * 0.56, 0.9, z]);
    for (const s of [-1, 1]) for (const z of [-0.6, 0.6]) b.cyl(0.2, 0.2, 0.16, 0x222230, [s * 0.5, 0.2, z], [0, 0, PI / 2]);
    b.box(0.95, 0.08, 0.4, blue, [0, 0.95, -1.3], [0.3, 0, 0]).box(0.5, 0.06, 0.3, blue, [0, 0.95, -1.5], [0.3, 0, 0]);
    b.cone(0.12, 0.42, 0x9fe4ff, [0, 1.45, 0.35]).sph(0.07, 0x9fe4ff, [0.12, 1.62, 0.35]).sph(0.06, 0x9fe4ff, [-0.12, 1.6, 0.32]);
    b.eye(-0.32, 1.0, 0.98, 0.13).eye(0.32, 1.0, 0.98, 0.13);
    b.box(0.5, 0.05, 0.03, 0x1a1a3a, [0, 0.6, 1.24]).sph(0.07, 0xfff1a0, [-0.35, 0.55, 1.18]).sph(0.07, 0xfff1a0, [0.35, 0.55, 1.18]);
    return b.done();
  },
  tower() {   // Torre Tartaruga – sköldpadda med lutande torn
    const b = new B(), skin = 0x9fdc7a, stone = 0xf3ead2;
    b.sph(0.8, 0x3f9f4f, [0, 0.45, 0], [1, 0.55, 1.1]).cyl(0.82, 0.86, 0.1, 0x8acb5a, [0, 0.3, 0], [0, 0, 0], 16, [1, 1, 1.1]);
    for (const [x, z] of [[0.35, 0.3], [-0.35, 0.3], [0, -0.35], [0.3, -0.25], [-0.3, -0.25]]) b.sph(0.18, 0x2f7f3f, [x, 0.78, z], [1, 0.3, 1]);
    for (const [x, z] of [[0.55, 0.5], [-0.55, 0.5], [0.55, -0.5], [-0.55, -0.5]]) b.cyl(0.17, 0.19, 0.32, skin, [x, 0.14, z]);
    b.sph(0.27, skin, [0, 0.48, 1.0]).eye(-0.12, 0.58, 1.18, 0.08).eye(0.12, 0.58, 1.18, 0.08);
    for (let i = 0; i < 5; i++) {
      const x = i * 0.05, y = 1.05 + i * 0.36, r = 0.34 - i * 0.025;
      b.cyl(r, r, 0.34, stone, [x, y, 0], [0, 0, -0.1]).cyl(r + 0.04, r + 0.04, 0.05, 0xd8cba8, [x + 0.02, y + 0.17, 0], [0, 0, -0.1]);
      for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; b.box(0.05, 0.16, 0.02, 0x8a7a5a, [x + Math.sin(a) * (r + 0.005), y, Math.cos(a) * (r + 0.005)], [0, a, -0.1]); }
    }
    b.cyl(0.14, 0.18, 0.25, 0xd8cba8, [0.27, 2.95, 0], [0, 0, -0.1]);
    return b.done();
  },
  volcano() { // Vulcano Polpo – vulkanbläckfisk
    const b = new B(), rock = 0x6b4a4a, ten = 0x9a4adf;
    b.cyl(0.38, 1.0, 1.25, rock, [0, 0.72, 0]).cyl(0.36, 0.36, 0.06, 0xff6a1a, [0, 1.34, 0]);
    for (const [a, l] of [[0.3, 0.5], [2.2, 0.4], [4.2, 0.55]]) b.cyl(0.07, 0.07, l, 0xff8a2a, [Math.sin(a) * 0.5, 1.15 - l / 2, Math.cos(a) * 0.5], [Math.cos(a) * 0.55, 0, -Math.sin(a) * 0.55]);
    b.sph(0.26, 0xb0a8b8, [0.05, 1.7, 0]).sph(0.2, 0xc8c0d0, [-0.15, 1.95, 0.05]).sph(0.15, 0xd8d0e0, [0.1, 2.15, -0.05]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2 + 0.2;
      b.cyl(0.15, 0.12, 0.6, ten, [Math.sin(a) * 1.05, 0.13, Math.cos(a) * 1.05], [PI / 2, a, 0], 10, undefined, 'YXZ');
      b.sph(0.13, ten, [Math.sin(a) * 1.38, 0.2, Math.cos(a) * 1.38]);
      b.sph(0.05, 0xf0c8ff, [Math.sin(a) * 1.1, 0.24, Math.cos(a) * 1.1]);
    }
    b.eye(-0.26, 0.92, 0.72, 0.17).eye(0.26, 0.92, 0.72, 0.17);
    b.box(0.4, 0.06, 0.04, 0x2a1a1a, [0, 0.62, 0.86], [0.4, 0, 0]);
    return b.done();
  },
};
// de nya brainrotsen (0.3) ligger i egna filer
Object.assign(CREATURE_MODELS, MORE1, MORE2, MORE3, MEME1, MEME2, MEME3, MEME4, MEME5, SPACE1, SPACE2, SPACE3);
CREATURE_MODELS.cactus = MORE3.chameleon;   // Cactusso Camaleonte
// ---------------- saker i världen ----------------
export const PROP_MODELS = {
  flower() { const b = new B(); b.cyl(0.03, 0.03, 0.42, 0x3fa34a, [0, 0.21, 0]); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; b.sph(0.09, 0xff7ab6, [Math.sin(a) * 0.1, 0.46, Math.cos(a) * 0.1]); } b.sph(0.07, 0xffe14d, [0, 0.48, 0]).box(0.12, 0.02, 0.06, 0x3fa34a, [0.07, 0.15, 0], [0, 0, 0.5]); return b.done(); },
  cone() { const b = new B(); b.box(0.45, 0.05, 0.45, 0xff6a1a, [0, 0.025, 0]).cone(0.19, 0.6, 0xff7a2a, [0, 0.33, 0]).cyl(0.11, 0.135, 0.1, 0xffffff, [0, 0.38, 0]); return b.done(); },
  trash() { const b = new B(); b.cyl(0.28, 0.24, 0.7, 0x4f8a6a, [0, 0.35, 0]).cyl(0.3, 0.3, 0.06, 0x3a6a52, [0, 0.72, 0]).box(0.2, 0.06, 0.06, 0x3a6a52, [0, 0.77, 0]); for (let i = 0; i < 5; i++) b.box(0.03, 0.5, 0.02, 0x3a6a52, [Math.sin(i * 1.26) * 0.27, 0.35, Math.cos(i * 1.26) * 0.27], [0, i * 1.26, 0]); return b.done(); },
  bench() { const b = new B(), w = 0xc8843f; b.box(1.2, 0.08, 0.42, w, [0, 0.45, 0]).box(1.2, 0.12, 0.05, w, [0, 0.68, -0.2]).box(1.2, 0.12, 0.05, w, [0, 0.84, -0.2]); for (const s of [-1, 1]) b.box(0.06, 0.45, 0.4, 0x3a3a4a, [s * 0.5, 0.22, 0]).box(0.06, 0.5, 0.05, 0x3a3a4a, [s * 0.5, 0.65, -0.22]); return b.done(); },
  bush() { const b = new B(); b.sph(0.45, 0x3faa4a, [0, 0.4, 0]).sph(0.35, 0x4cbf55, [0.35, 0.32, 0.1]).sph(0.33, 0x37964a, [-0.33, 0.3, -0.05]).sph(0.08, 0xff5a6a, [0.2, 0.7, 0.3]).sph(0.07, 0xff5a6a, [-0.25, 0.55, 0.3]); return b.done(); },
  tree() { const b = new B(); b.cyl(0.13, 0.18, 1.1, 0x8a5a3a, [0, 0.55, 0]).sph(0.7, 0x4cbf4f, [0, 1.55, 0]).sph(0.5, 0x5fd060, [0.4, 1.3, 0.2]).sph(0.5, 0x40a845, [-0.35, 1.35, -0.2]).sph(0.42, 0x5fd060, [0, 2.0, 0.1]); for (const [x, y, z] of [[0.3, 1.7, 0.55], [-0.4, 1.5, 0.4], [0.1, 2.15, 0.4]]) b.sph(0.08, 0xff5a5a, [x, y, z]); return b.done(); },
  kiosk() { const b = new B(); b.box(1.4, 1.1, 1.0, 0xff9ec8, [0, 0.55, 0]).box(1.1, 0.5, 0.04, 0x2b1240, [0, 0.75, 0.5]).box(1.4, 0.1, 0.4, 0xffffff, [0, 0.52, 0.65]); for (let i = 0; i < 7; i++) b.box(0.2, 0.14, 1.3, i % 2 ? 0xffffff : 0xff4a6a, [-0.6 + i * 0.2, 1.17, 0.1]); b.cone(0.22, 0.6, 0xd99a4a, [0, 1.55, 0], [PI, 0, 0]).sph(0.26, 0x9be24f, [0, 1.92, 0]).sph(0.2, 0xff8fb0, [0, 2.15, 0]); return b.done(); },
  car() { const b = new B(), c = 0x3ac0c0; b.box(1.4, 0.5, 2.8, c, [0, 0.45, 0]).box(1.2, 0.45, 1.4, 0x5ad8d8, [0, 0.92, -0.15]); for (const s of [-1, 1]) { b.box(0.02, 0.3, 1.1, 0xcff4ff, [s * 0.61, 0.95, -0.15]); for (const z of [-0.9, 0.9]) b.cyl(0.3, 0.3, 0.2, 0x222230, [s * 0.65, 0.3, z], [0, 0, PI / 2]); b.sph(0.1, 0xfff1a0, [s * 0.5, 0.5, 1.4]); } b.box(1.1, 0.3, 0.02, 0xcff4ff, [0, 0.95, 0.56], [-0.4, 0, 0]); return b.done(); },
  fountain() { const b = new B(); b.cyl(1.4, 1.5, 0.45, 0xc8c8d8, [0, 0.22, 0], [0, 0, 0], 18).cyl(1.25, 1.25, 0.05, 0x6ac8ff, [0, 0.44, 0], [0, 0, 0], 18).cyl(0.22, 0.3, 1.0, 0xb8b8c8, [0, 0.9, 0]).cyl(0.65, 0.4, 0.18, 0xc8c8d8, [0, 1.4, 0]).cyl(0.55, 0.55, 0.04, 0x6ac8ff, [0, 1.5, 0]).cone(0.12, 0.7, 0xaee6ff, [0, 1.85, 0]).sph(0.1, 0xaee6ff, [0, 2.25, 0]); return b.done(); },
  house() { const b = new B(); b.box(3, 2.2, 2.6, 0xffe8c2, [0, 1.1, 0]).cyl(1.75, 1.75, 3.2, 0xd8534a, [0, 2.6, 0], [0, 0, PI / 2], 3, [1, 1, 0.85]).box(0.6, 1.1, 0.05, 0x8a5a3a, [0, 0.55, 1.31]); for (const x of [-0.95, 0.95]) b.box(0.6, 0.6, 0.05, 0x9fdcff, [x, 1.3, 1.31]).box(0.7, 0.08, 0.08, 0xffffff, [x, 0.98, 1.33]); b.box(0.35, 0.8, 0.35, 0xa8584a, [0.8, 3.2, -0.4]); return b.done(); },
  tower() { const b = new B(); b.box(2, 6, 2, 0xb8a8d8, [0, 3, 0]).box(2.2, 0.3, 2.2, 0x9a8ac0, [0, 6.1, 0]).cone(1.3, 1.6, 0xff6a8a, [0, 7.0, 0], [0, PI / 4, 0], 4); for (let y = 0; y < 8; y++) for (const s of [-1, 1]) for (const k of [-0.5, 0, 0.5]) { b.box(0.3, 0.4, 0.04, 0xfff1a0, [k, 0.8 + y * 0.65, s * 1.01]); b.box(0.04, 0.4, 0.3, 0xfff1a0, [s * 1.01, 0.8 + y * 0.65, k]); } b.cyl(0.5, 0.5, 0.05, 0xffffff, [0, 5.3, 1.03], [PI / 2, 0, 0], 16); return b.done(); },
  // 1.1 Månbasen
  crater() { const b = new B(); b.cyl(1, 1.15, 0.22, 0xa8a4c8, [0, 0.11, 0], [0, 0, 0], 12).cyl(0.78, 0.78, 0.04, 0x6c6890, [0, 0.21, 0], [0, 0, 0], 12); for (let i = 0; i < 6; i++) { const a = i * 1.05; b.sph(0.13, 0x9894b8, [Math.sin(a) * 0.95, 0.2, Math.cos(a) * 0.95], [1.3, 0.6, 1]); } return b.done(); },
  crystal() { const b = new B(); b.cone(0.22, 1.2, 0xff6ad8, [0, 0.6, 0], [0, 0, 0], 5).cone(0.16, 0.8, 0x3affd8, [0.25, 0.38, 0.05], [0, 0, -0.35], 5).cone(0.14, 0.7, 0xb07bff, [-0.22, 0.33, -0.05], [0.1, 0, 0.4], 5).cone(0.1, 0.45, 0xffffff, [0.05, 0.22, 0.24], [-0.4, 0, 0], 5).sph(0.28, 0x7d7a9c, [0, 0.05, 0], [1.4, 0.4, 1.2]); return b.done(); },
  dome() { const b = new B(); b.cyl(1, 1, 0.3, 0xe8e6f8, [0, 0.15, 0], [0, 0, 0], 12).add(new THREE.SphereGeometry(0.92, 12, 6, 0, PI * 2, 0, PI / 2), 0x9fe8ff, [0, 0.3, 0]).box(0.5, 0.6, 0.3, 0xe8e6f8, [0, 0.3, 0.92]).box(0.3, 0.45, 0.05, 0x2b1240, [0, 0.28, 1.08]); for (let i = 0; i < 6; i++) { const a = i * 1.05; b.sph(0.06, i % 2 ? 0xff5ad8 : 0x3affd8, [Math.sin(a) * 1.0, 0.32, Math.cos(a) * 1.0]); } return b.done(); },
  antenna() { const b = new B(); b.box(0.5, 0.2, 0.5, 0xc8c4e0, [0, 0.1, 0]).cyl(0.05, 0.07, 1.6, 0xd8d6ec, [0, 1.0, 0]).cyl(0.5, 0.08, 0.25, 0xf2f0ff, [0, 1.7, 0.1], [0.6, 0, 0], 10).cyl(0.02, 0.02, 0.45, 0x9a96b8, [0, 1.85, 0.25], [0.6, 0, 0], 5).sph(0.07, 0xff4a6a, [0, 2.05, 0.38]); return b.done(); },
  rock() { const b = new B(); b.sph(0.5, 0x8c88ac, [0, 0.3, 0], [1.2, 0.7, 1]).sph(0.32, 0x9a96b8, [0.4, 0.22, 0.15], [1, 0.8, 1]).sph(0.25, 0x7d7a9c, [-0.35, 0.18, -0.1]); return b.done(); },
  flag() { const b = new B(); b.cyl(0.03, 0.03, 1.6, 0xd8d6ec, [0, 0.8, 0]).box(0.7, 0.42, 0.02, 0x9be24f, [0.36, 1.35, 0]).sph(0.12, 0xff7ab6, [0.36, 1.35, 0.02], [1, 1, 0.2]).sph(0.06, 0xffcf3a, [0, 1.62, 0]); return b.done(); },
  lamp() { const b = new B(); b.cyl(0.06, 0.09, 1.8, 0x5a5680, [0, 0.9, 0]).box(0.5, 0.08, 0.08, 0x5a5680, [0.2, 1.8, 0]).sph(0.14, 0x3affd8, [0.42, 1.72, 0]); return b.done(); },
};

// ---------------- hattar (1.1): sitter på Chomps huvud, normerade som allt annat ----------------
export const HAT_MODELS = {
  antenna() { const b = new B(); b.tor(0.55, 0.06, 0x3a3a5a, [0, 0.05, 0], [PI / 2, 0, 0]); for (const s of [-1, 1]) b.cyl(0.03, 0.03, 0.7, 0x3a3a5a, [s * 0.3, 0.4, 0], [0, 0, -s * 0.35]).sph(0.12, 0x9be24f, [s * 0.42, 0.75, 0]); return b.done(); },
  party() { const b = new B(); b.cone(0.45, 1.1, 0xff7ab6, [0, 0.55, 0], [0, 0, 0], 10); for (let i = 0; i < 4; i++) b.tor(0.38 - i * 0.09, 0.04, i % 2 ? 0xffcf3a : 0x4fc3ff, [0, 0.12 + i * 0.23, 0], [PI / 2, 0, 0]); b.sph(0.13, 0xffcf3a, [0, 1.12, 0]); return b.done(); },
  propeller() { const b = new B(); b.add(new THREE.SphereGeometry(0.55, 10, 5, 0, PI * 2, 0, PI / 2), 0x4fc3ff, [0, 0, 0]).box(0.2, 0.06, 0.4, 0xff5a6a, [0, 0.02, 0.5]).cyl(0.03, 0.03, 0.25, 0x3a3a5a, [0, 0.66, 0]).box(1.1, 0.04, 0.16, 0xffcf3a, [0, 0.8, 0], [0, 0.4, 0.1]).sph(0.07, 0xff5a6a, [0, 0.82, 0]); return b.done(); },
  chef() { const b = new B(); b.cyl(0.42, 0.45, 0.4, 0xffffff, [0, 0.2, 0], [0, 0, 0], 10); for (const [x, z] of [[0, 0], [0.25, 0.1], [-0.25, 0.1], [0.12, -0.2], [-0.15, -0.18]]) b.sph(0.3, 0xffffff, [x, 0.62, z]); return b.done(); },
  ufo() { const b = new B(); b.cyl(0.25, 0.6, 0.18, 0xc9c4e8, [0, 0.12, 0], [0, 0, 0], 12).add(new THREE.SphereGeometry(0.3, 10, 5, 0, PI * 2, 0, PI / 2), 0x9fe8ff, [0, 0.2, 0]); for (let i = 0; i < 6; i++) { const a = i * 1.05; b.sph(0.06, i % 2 ? 0xff5ad8 : 0xffcf3a, [Math.sin(a) * 0.52, 0.1, Math.cos(a) * 0.52]); } return b.done(); },
  crown() { const b = new B(), g = 0xffcf3a; b.cyl(0.48, 0.48, 0.32, g, [0, 0.16, 0], [0, 0, 0], 10); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; b.cone(0.13, 0.35, g, [Math.sin(a) * 0.43, 0.48, Math.cos(a) * 0.43], [0, 0, 0], 4).sph(0.06, [0xff4a5a, 0x4fc3ff, 0x9be24f, 0xff7ab6, 0xb06bff][i], [Math.sin(a) * 0.49, 0.18, Math.cos(a) * 0.49]); } return b.done(); },
  halo() { const b = new B(); b.tor(0.6, 0.07, 0xfff6a8, [0, 0.55, 0], [PI / 2, 0, 0]).sph(0.22, 0x6a4aff, [0, 0.55, 0]).tor(0.36, 0.04, 0xff5ad8, [0, 0.55, 0], [1.2, 0, 0.3]).cyl(0.02, 0.02, 0.5, 0xfff6a8, [0, 0.25, 0]); return b.done(); },
  rocket() { const b = new B(); b.cyl(0.22, 0.26, 0.7, 0xf2f0ff, [0, 0.5, 0], [0, 0, 0], 10).cone(0.22, 0.35, 0xff4a5a, [0, 1.02, 0], [0, 0, 0], 10).sph(0.1, 0x4fc3ff, [0, 0.6, 0.22], [1, 1, 0.4]); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; b.box(0.04, 0.3, 0.22, 0xff4a5a, [Math.sin(a) * 0.28, 0.22, Math.cos(a) * 0.28], [0, a, 0]); } b.cone(0.16, 0.3, 0xffcf3a, [0, 0.0, 0], [PI, 0, 0], 8); return b.done(); },
};

// ---------------- Chomp (spelaren och rivalerna) ----------------
// En grupp (inte sammanslagen) så att munnen kan öppnas och kroppen kan dallra. Radie 1, står på y = 0.
export function makeChomp(color, gradient) {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color, flatShading: true });
  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), mat); body.scale.set(1, 0.86, 1); body.position.y = 0.86; g.add(body);
  const puddle = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.12, 0.12, 9), mat); puddle.position.y = 0.06; g.add(puddle);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.4, d = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), mat); d.position.set(Math.sin(a) * 1.08, 0.12, Math.cos(a) * 1.08); g.add(d); }
  const mouth = new THREE.Group(); mouth.position.set(0, 0.78, 0.74); g.add(mouth);
  const dark = new THREE.MeshLambertMaterial({ color: 0x2b1240, flatShading: true });
  const hole = new THREE.Mesh(new THREE.IcosahedronGeometry(0.56, 1), dark); hole.scale.set(1, 0.62, 0.42); mouth.add(hole);
  const tongue = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), new THREE.MeshLambertMaterial({ color: 0xff6a9a, flatShading: true })); tongue.scale.set(1, 0.4, 0.8); tongue.position.set(0, -0.18, 0.1); mouth.add(tongue);
  const toothM = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  for (const x of [-0.18, 0.18]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.08), toothM); t.position.set(x, 0.27, 0.18); mouth.add(t); }
  const eyes = new THREE.Group(); g.add(eyes);
  const white = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), pupilM = new THREE.MeshBasicMaterial({ color: 0x1a1020 });
  const pupils = [];
  for (const x of [-0.34, 0.34]) {
    const e = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), white); e.position.set(x, 1.55, 0.38); eyes.add(e);
    const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 1), pupilM); p.position.set(x, 1.6, 0.64); eyes.add(p); pupils.push(p);
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 0), new THREE.MeshBasicMaterial({ color: 0xffffff })); s.position.set(x + 0.06, 1.68, 0.76); eyes.add(s);
  }
  g.userData = { body, mouth, eyes, pupils, mat };
  return g;
}

// Toon-gradient: tre tydliga ljusnivåer
export function toonGradient() {
  const d = new Uint8Array([90, 90, 90, 255, 180, 180, 180, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
}

// Kontur: inverterat skal som skjuts ut längs normalen i vertexshadern (funkar med instansiering)
export function outlineMaterial(width = 0.035, color = 0x2b1240) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normal * ${width.toFixed(3)};`); };
  return m;
}
