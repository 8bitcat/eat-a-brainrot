// Brainrot-memen, del 2 (0.4). Samma byggare som js/models.js.
import { B, PI } from './builder.js';

const D = 0x2b1240;   // mörka detaljer
// cylinder (eller kon om r1 = 0) från punkt p (radie r0) till punkt q (radie r1)
function link(b, p, q, r0, r1, c, seg = 6, s) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
  const rx = Math.acos(Math.max(-1, Math.min(1, d[1] / L))), ry = Math.atan2(d[0], d[2]);
  return b.cyl(r1, r0, L, c, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [rx, ry, 0], seg, s, 'YXZ');
}
// en kedja av länkar genom punkterna P med radierna R, med kulor i lederna
function chain(b, P, R, c, seg = 6) {
  for (let i = 0; i < P.length - 1; i++) { link(b, P[i], P[i + 1], R[i], R[i + 1], c, seg); if (i < P.length - 2) b.sph(R[i + 1], c, P[i + 1]); }
}

export const MEME2 = {
  bombardiro() {   // Bombardiro Crocodilo – krokodil som är ett bombplan
    const b = new B(), g = 0x4f9a3a, gD = 0x2c6a26, gL = 0xc8dc7a, ol = 0x6f7f4a, olD = 0x4a5634, met = 0x5a626e, red = 0xd8404a, tooth = 0xffffff;
    const Y = 1.14;
    // tjock fjällig krokodilkropp = flygkroppen, smalnar av till en stjärt
    b.sph(0.5, g, [0, Y, -0.12], [0.98, 0.92, 1.25]);
    b.sph(0.5, gL, [0, Y - 0.14, -0.08], [0.82, 0.68, 1.12]);
    link(b, [0, Y + 0.02, -0.58], [0, Y + 0.12, -0.86], 0.3, 0.1, g, 8);
    // ryggtaggar och fjäll
    for (let i = 0; i < 7; i++) b.cone(0.07, 0.15, gD, [0, Y + 0.45 - Math.abs(i - 3) * 0.02, -0.72 + i * 0.15], [0, 0, 0], 4);
    for (const s of [-1, 1]) for (const [y, z] of [[0.22, -0.48], [0.22, -0.2], [0.24, 0.06], [0.0, -0.6], [0.02, -0.33], [0.04, -0.06], [0.04, 0.2]]) {
      const zz = (z + 0.12) / 0.63, ry = 0.46 * Math.sqrt(Math.max(0.05, 1 - zz * zz - (y / 0.46) ** 2));
      b.sph(0.075, gD, [s * (ry + 0.01), Y + y, z], [0.45, 1, 1.2]);
    }
    // cockpit på ryggen
    b.sph(0.16, 0x9adcff, [0, Y + 0.4, -0.36], [0.9, 0.7, 1.3]).sph(0.045, 0xffffff, [-0.05, Y + 0.48, -0.32]);
    // stort krokodilhuvud: öppen käft, röd mun, tänder
    b.sph(0.34, g, [0, Y + 0.08, 0.5], [1.05, 0.95, 0.9]);
    b.sph(0.5, g, [0, Y + 0.16, 0.82], [0.76, 0.34, 0.92], [-0.2, 0, 0]);
    b.sph(0.5, gL, [0, Y - 0.2, 0.8], [0.7, 0.24, 0.92], [0.3, 0, 0]);
    b.sph(0.5, red, [0, Y - 0.04, 0.74], [0.64, 0.26, 0.84], [0.06, 0, 0]);
    b.sph(0.12, 0xff7a8a, [0, Y - 0.1, 0.92], [1.2, 0.35, 1.6]);
    for (let i = 0; i < 5; i++) {
      const z = 0.62 + i * 0.13, w = 0.32 - i * 0.035;
      for (const s of [-1, 1]) {
        b.cone(0.05, 0.14, tooth, [s * w, Y + 0.03 + (z - 0.6) * 0.18, z], [PI, 0, 0], 4);
        b.cone(0.045, 0.12, tooth, [s * (w - 0.03), Y - 0.15 - (z - 0.6) * 0.3, z - 0.05], [0, 0, 0], 4);
      }
    }
    // stora ögon ovanpå, näsborrar längst fram
    for (const s of [-1, 1]) {
      b.sph(0.17, g, [s * 0.17, Y + 0.33, 0.55]);
      b.eye(s * 0.17, Y + 0.4, 0.6, 0.165);
      b.box(0.2, 0.05, 0.06, gD, [s * 0.17, Y + 0.56, 0.6], [0, 0, s * 0.25]);
      b.sph(0.06, g, [s * 0.09, Y + 0.32, 1.24], [1, 0.8, 1]).sph(0.03, D, [s * 0.09, Y + 0.36, 1.27]);
    }
    // vingar (spann ca 1,3 × kroppen) med italienska kokarder
    b.box(1.76, 0.08, 0.44, ol, [0, Y - 0.06, -0.16]);
    for (const s of [-1, 1]) {
      b.sph(0.22, ol, [s * 0.88, Y - 0.06, -0.16], [0.4, 0.18, 1]);
      b.cyl(0.12, 0.12, 0.02, 0xffffff, [s * 0.74, Y - 0.01, -0.2], [0, 0, 0], 10).cyl(0.075, 0.075, 0.025, 0x2f9a3a, [s * 0.74, Y, -0.2], [0, 0, 0], 10).cyl(0.035, 0.035, 0.03, red, [s * 0.74, Y + 0.01, -0.2], [0, 0, 0], 8);
    }
    // två motorer långt ut och bak, tunna propellerblad
    for (const s of [-1, 1]) {
      const x = s * 0.54, my = Y - 0.1;
      b.cyl(0.11, 0.14, 0.5, olD, [x, my, -0.14], [PI / 2, 0, 0], 8);
      b.cyl(0.12, 0.12, 0.05, met, [x, my, 0.12], [PI / 2, 0, 0], 8);
      b.cone(0.07, 0.14, red, [x, my, 0.2], [PI / 2, 0, 0], 6);
      for (const r of [0.3, 0.3 + PI / 2]) b.box(0.035, 0.44, 0.015, 0x8a929e, [x, my, 0.18], [0, 0, r]);
      // högt landningsställ
      link(b, [x, my - 0.1, -0.08], [x, 0.17, -0.02], 0.04, 0.035, met, 5);
      b.cyl(0.17, 0.17, 0.1, 0x2a2a30, [x, 0.17, -0.02], [0, 0, PI / 2], 10).cyl(0.08, 0.08, 0.11, 0xb8c0c8, [x, 0.17, -0.02], [0, 0, PI / 2], 6);
    }
    // stjärtfenor med trikolor
    b.box(0.06, 0.46, 0.3, ol, [0, Y + 0.34, -0.78], [-0.3, 0, 0]);
    for (const [dz, c] of [[0.08, 0x2f9a3a], [0, 0xffffff], [-0.08, red]]) b.box(0.07, 0.2, 0.08, c, [0, Y + 0.46, -0.82 + dz], [-0.3, 0, 0]);
    b.box(0.66, 0.05, 0.24, ol, [0, Y + 0.1, -0.8]);
    link(b, [0, Y - 0.1, -0.72], [0, 0.2, -0.76], 0.03, 0.03, met, 4);
    b.cyl(0.09, 0.09, 0.07, 0x2a2a30, [0, 0.2, -0.76], [0, 0, PI / 2], 8);
    // bomben under magen
    b.sph(0.5, met, [0, 0.56, -0.18], [0.28, 0.28, 0.7]);
    b.cone(0.14, 0.12, red, [0, 0.56, 0.16], [PI / 2, 0, 0], 8);
    for (const r of [0, PI / 2]) b.box(0.3, 0.02, 0.14, met, [0, 0.56, -0.5], [0, 0, r]);
    link(b, [0, Y - 0.4, -0.18], [0, 0.68, -0.18], 0.03, 0.03, D, 4);
    // står med nosen lite uppåt, som ett propellerplan på marken
    for (const p of b.parts) p.translate(0, 0, 0.02).rotateX(-0.12).translate(0, 0, -0.02);
    return b.done();
  },
  chimpanzini() {  // Chimpanzini Bananini – schimpans inne i en banan
    const b = new B(), ban = 0xf2d23a, banG = 0x9ccc3a, banD = 0x5a3a1a, inn = 0xfff3c0, fur = 0x4a2e1e, skin = 0xd8a878, skinD = 0xb07c52;
    // bananen runt kroppen, lätt böjd
    const P = [[0, 0.2, 0.34], [0, 0.3, 0.14], [0, 0.56, -0.04], [0, 0.86, -0.06], [0, 1.12, 0.02]], R = [0.1, 0.25, 0.34, 0.35, 0.32];
    for (let i = 0; i < 4; i++) link(b, P[i], P[i + 1], R[i], R[i + 1], i === 0 ? banG : ban, 6);
    for (let i = 1; i < 4; i++) b.sph(R[i] * 0.9, i === 1 ? banG : ban, P[i]);
    link(b, [0, 0.2, 0.34], [0, 0.3, 0.5], 0.06, 0.05, banG, 5);
    b.cyl(0.06, 0.06, 0.06, banD, [0, 0.31, 0.51], [-0.9, 0, 0], 5);
    // en grön ton längst ner och några bruna prickar
    for (const [a, y, cz] of [[0.6, 0.62, -0.04], [-0.7, 0.8, -0.06], [0.2, 0.95, -0.05], [-2.4, 0.5, -0.02], [2.2, 0.85, -0.06]]) b.sph(0.035, banD, [Math.sin(a) * 0.33, y, cz + Math.cos(a) * 0.33], [1, 1, 0.5], [0, a, 0]);
    // skalet öppnat i fyra flikar runt halsen
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * PI * 2 + PI / 4, sx = Math.sin(a), sz = Math.cos(a);
      const p0 = [sx * 0.26, 1.12, sz * 0.26], p1 = [sx * 0.42, 1.32, sz * 0.42], p2 = [sx * 0.56, 1.22, sz * 0.56];
      link(b, p0, p1, 0.15, 0.12, ban, 6, [1, 1, 0.3]); link(b, p1, p2, 0.12, 0.05, banG, 6, [1, 1, 0.3]);
      link(b, [p0[0] * 0.9, p0[1], p0[2] * 0.9], [p1[0] * 0.92, p1[1] - 0.01, p1[2] * 0.92], 0.12, 0.1, inn, 6, [1, 1, 0.25]);
    }
    b.cyl(0.26, 0.26, 0.04, inn, [0.02, 1.13, 0], [0, 0, 0], 8);
    // schimpanshuvudet
    const H = [0, 1.45, 0.02];
    b.sph(0.3, fur, H);
    b.sph(0.26, skin, [0, 1.44, 0.14], [1.05, 0.95, 0.75]);
    b.sph(0.12, fur, [0, 1.58, 0.24], [1.8, 0.45, 0.6]);
    b.sph(0.17, skin, [0, 1.32, 0.28], [1.25, 0.85, 0.85]);
    for (const s of [-1, 1]) {
      b.eye(s * 0.1, 1.48, 0.3, 0.1);
      b.sph(0.025, D, [s * 0.04, 1.37, 0.42]);
      b.sph(0.12, skin, [s * 0.31, 1.46, 0.0], [0.5, 1, 0.8]).sph(0.07, skinD, [s * 0.34, 1.46, 0.03], [0.4, 1, 0.7]);
    }
    b.box(0.2, 0.025, 0.03, D, [0, 1.26, 0.41], [0.3, 0, 0]);
    b.sph(0.05, 0xff8a9a, [0, 1.25, 0.4], [1.4, 0.6, 0.5]);
    // armar ut ur skalet, en vinkar
    link(b, [-0.3, 0.95, 0.06], [-0.5, 0.66, 0.18], 0.08, 0.07, fur); b.sph(0.08, skin, [-0.52, 0.62, 0.2], [1, 1.1, 0.8]);
    link(b, [0.3, 0.95, 0.06], [0.52, 1.1, 0.12], 0.08, 0.07, fur); link(b, [0.52, 1.1, 0.12], [0.56, 1.38, 0.14], 0.07, 0.065, fur);
    b.sph(0.08, skin, [0.56, 1.44, 0.14], [1, 1.2, 0.7]);
    // ben och fötter
    for (const s of [-1, 1]) {
      link(b, [s * 0.16, 0.3, 0.02], [s * 0.26, 0.08, 0.06], 0.08, 0.07, fur);
      b.sph(0.12, skin, [s * 0.28, 0.06, 0.14], [0.9, 0.5, 1.4]);
    }
    return b.done();
  },
  brush() {      // Pennello Puzzola – skunk vars svans är en målarpensel med rosa färg på spetsen, färgklickar runt fötterna
    const b = new B(), blk = 0x2a2a38, wh = 0xf8f8fa, pink = 0xff4fa0, blue = 0x3a8cff, yel = 0xffd23a, grn = 0x5ad04a, steel = 0xc8d0da, beret = 0xe8343e, nose = 0xff8aa8;
    // färgklickar på marken
    for (const [x, z, r, c] of [[-0.34, 0.3, 0.13, blue], [0.36, 0.28, 0.1, yel], [0.1, 0.42, 0.08, pink], [-0.3, -0.3, 0.1, grn], [0.36, -0.2, 0.09, pink]]) b.sph(r, c, [x, 0.01, z], [1, 0.12, 1]);
    // kroppen sitter, två vita ränder på ryggen
    b.sph(0.3, blk, [0, 0.38, 0], [1, 1.15, 0.95]);
    for (const s of [-1, 1]) chain(b, [[s * 0.09, 0.66, -0.16], [s * 0.09, 0.46, -0.27], [s * 0.09, 0.24, -0.26]], [0.055, 0.06, 0.05], wh);
    for (const [x, y, c] of [[0.12, 0.48, blue], [-0.1, 0.32, yel], [0.06, 0.22, pink]]) b.sph(0.04, c, [x, y, 0.27], [1, 1, 0.5]);
    for (const s of [-1, 1]) b.sph(0.1, blk, [s * 0.16, 0.05, 0.2], [0.9, 0.55, 1.3]);
    // huvudet med vit bläs, rosa nos och röd basker
    b.sph(0.24, blk, [0, 0.9, 0.04]);
    b.sph(0.06, wh, [0, 1.0, 0.26], [0.6, 1.8, 0.5]);
    b.sph(0.11, blk, [0, 0.83, 0.24], [1, 0.8, 1.1]).sph(0.045, nose, [0, 0.86, 0.36]);
    b.box(0.09, 0.02, 0.02, D, [0, 0.77, 0.31], [0, 0, 0]);
    for (const s of [-1, 1]) {
      b.eye(s * 0.1, 0.94, 0.23, 0.085);
      b.sph(0.04, nose, [s * 0.16, 0.82, 0.22], [1, 0.6, 0.5]);
      b.sph(0.07, blk, [s * 0.21, 1.04, 0], [1, 1, 0.6]).sph(0.04, nose, [s * 0.21, 1.04, 0.03], [1, 1, 0.5]);
    }
    b.sph(0.19, beret, [-0.03, 1.13, -0.02], [1, 0.3, 1], [0, 0, 0.2]).sph(0.03, beret, [-0.06, 1.2, -0.02]);
    // ena tassen håller en palett, den andra vilar på magen
    link(b, [-0.24, 0.56, 0.08], [-0.36, 0.44, 0.24], 0.06, 0.055, blk);
    const Pc = [-0.44, 0.46, 0.3];
    b.cyl(0.18, 0.18, 0.03, 0xf2d8a8, Pc, [PI / 2, 0, 0], 10);
    for (const [dx, dy, c] of [[-0.08, 0.07, pink], [0.03, 0.1, blue], [0.1, 0.02, yel], [-0.1, -0.04, grn]]) b.sph(0.035, c, [Pc[0] + dx, Pc[1] + dy, Pc[2] + 0.02], [1, 1, 0.5]);
    b.sph(0.06, blk, [-0.36, 0.42, 0.28]);
    link(b, [0.24, 0.56, 0.08], [0.2, 0.4, 0.26], 0.06, 0.055, blk); b.sph(0.06, blk, [0.18, 0.38, 0.27]);
    // svansen: träskaft, plåthylsa, svart tofs med vit rand och rosa färgspets
    const T = [[0, 0.24, -0.24], [0.06, 0.34, -0.48], [0.16, 0.62, -0.6], [0.24, 0.98, -0.56], [0.28, 1.3, -0.4], [0.28, 1.46, -0.18]];
    link(b, T[0], T[1], 0.07, 0.08, 0xc8803a, 7);
    const F = [0.12, 0.515, -0.555];
    link(b, T[1], F, 0.15, 0.15, steel, 8); b.sph(0.08, 0xc8803a, T[1]);
    chain(b, [F, T[2], T[3], T[4]], [0.13, 0.2, 0.24, 0.22], blk, 8);
    const C = [0.2, 0.95, -0.3], W = [];
    for (const [k, r] of [[2, 0.2], [3, 0.24], [4, 0.22]]) {
      const P = T[k], o = [P[0] - C[0], P[1] - C[1], P[2] - C[2]], L = Math.hypot(...o);
      W.push([P[0] + o[0] / L * r * 0.6, P[1] + o[1] / L * r * 0.6, P[2] + o[2] / L * r * 0.6]);
    }
    chain(b, W, [0.11, 0.13, 0.12], wh, 7);
    link(b, T[4], T[5], 0.22, 0.17, pink, 8); b.sph(0.17, pink, T[5]);
    link(b, T[5], [0.27, 1.58, 0.1], 0.17, 0.0, pink, 8);
    b.sph(0.045, pink, [0.3, 1.36, -0.2], [1, 1.4, 1]);
    return b.done();
  },
  lantern() {    // Lanterna Lemure – röd papperslykta som är en lemur, med ringad svans upp över huvudet
    const b = new B(), red = 0xe8423a, redD = 0xb02a28, gold = 0xffc83a, grey = 0x9a98a4, greyD = 0x6a6874, wh = 0xf8f8fa, blk = 0x24222c;
    // lyktan = kroppen: ribbor, guldlock, tofs
    b.sph(0.42, red, [0, 0.68, 0], [1, 0.85, 1]);
    for (const [y, r] of [[0.5, 0.37], [0.68, 0.42], [0.86, 0.37]]) b.tor(r + 0.005, 0.02, redD, [0, y, 0], [PI / 2, 0, 0]);
    for (let k = 0; k < 8; k++) b.sph(0.42, redD, [0, 0.68, 0], [0.04, 0.86, 1.01], [0, k * PI / 8, 0]);
    b.cyl(0.2, 0.25, 0.08, gold, [0, 1.06, 0], [0, 0, 0], 10).cyl(0.25, 0.2, 0.08, gold, [0, 0.31, 0], [0, 0, 0], 10);
    link(b, [0, 0.27, 0.05], [0, 0.1, 0.12], 0.025, 0.06, gold, 6);
    // lemurhuvudet ovanpå: vit mask, mörka ögonringar, spetsig nos
    b.sph(0.24, grey, [0, 1.3, 0.02]);
    b.sph(0.19, wh, [0, 1.28, 0.13], [1.05, 1, 0.7]);
    for (const s of [-1, 1]) {
      b.sph(0.075, blk, [s * 0.085, 1.31, 0.23], [1, 1, 0.6]);
      b.eye(s * 0.085, 1.31, 0.26, 0.07);
      b.sph(0.09, grey, [s * 0.2, 1.48, -0.02], [0.8, 1, 0.45], [0, 0, -s * 0.4]).sph(0.05, wh, [s * 0.2, 1.48, 0.02], [0.8, 1, 0.4], [0, 0, -s * 0.4]);
    }
    b.sph(0.08, greyD, [0, 1.2, 0.3], [0.8, 0.7, 1.2]).sph(0.035, blk, [0, 1.22, 0.39]);
    b.box(0.08, 0.015, 0.02, D, [0, 1.13, 0.31], [0, 0, 0]);
    // armar som kramar lyktan, ben och fötter
    for (const s of [-1, 1]) {
      chain(b, [[s * 0.36, 0.88, 0.08], [s * 0.42, 0.7, 0.22], [s * 0.2, 0.62, 0.38]], [0.06, 0.055, 0.05], grey);
      b.sph(0.055, blk, [s * 0.18, 0.62, 0.39]);
      link(b, [s * 0.24, 0.36, 0.06], [s * 0.28, 0.06, 0.1], 0.07, 0.06, grey);
      b.sph(0.08, blk, [s * 0.28, 0.04, 0.16], [0.9, 0.5, 1.4]);
    }
    // lång ringad svans bakom, upp över huvudet
    const P = [];
    for (let i = 0; i <= 14; i++) { const f = -1.2 + i / 14 * 3.1; P.push([0, 1.15 + Math.sin(f) * 0.7, -0.4 - Math.cos(f) * 0.32]); }
    link(b, [0, 0.58, -0.3], P[0], 0.085, 0.085, wh, 7); b.sph(0.085, wh, P[0]);
    for (let i = 0; i < P.length - 1; i++) { link(b, P[i], P[i + 1], 0.085, 0.085, i % 2 ? blk : wh, 7); b.sph(0.085, i % 2 ? blk : wh, P[i + 1]); }
    return b.done();
  },
  trippi() {       // Trippi Troppi – räka med katthuvud
    const b = new B(), sh = 0xff8a6a, shL = 0xffb49a, shD = 0xe8603e, cat = 0x9a9aa4, catD = 0x55555e, catL = 0xeeeef2, pink = 0xff9ab0;
    // räkkroppen böjer sig bakåt och in under sig
    const cy = 0.5, cz = -0.14, Rr = 0.36, n = 7, P = [], R = [];
    for (let i = 0; i < n; i++) { const a = 0.9 + i * 0.5; P.push([0, cy + Rr * Math.sin(a), cz + Rr * Math.cos(a)]); R.push(0.3 - i * 0.03); }
    for (let i = 0; i < n; i++) b.sph(R[i], i % 2 ? shL : sh, P[i], [1, 0.95, 0.95]);
    for (let i = 0; i < n - 1; i++) link(b, P[i], P[i + 1], R[i] * 0.98, R[i + 1] * 0.98, i % 2 ? sh : shL, 8);
    // stjärtfena
    const T = P[n - 1];
    for (const a of [-0.6, 0, 0.6]) b.sph(0.15, shD, [T[0] + Math.sin(a) * 0.14, T[1] - 0.07, T[2] + 0.14], [0.45, 0.18, 1], [-0.3, a, 0]);
    // framkroppen under huvudet
    b.sph(0.27, sh, [0, 0.55, 0.16], [1, 1, 1.1]);
    // små ben under
    for (const z of [-0.2, 0.0, 0.2]) for (const s of [-1, 1]) {
      link(b, [s * 0.14, 0.36, z], [s * 0.22, 0.12, z + 0.06], 0.035, 0.03, shD, 4);
      link(b, [s * 0.22, 0.12, z + 0.06], [s * 0.24, 0.0, z + 0.14], 0.03, 0.015, shD, 4);
    }
    // katthuvudet
    const H = [0, 1.12, 0.32];
    b.sph(0.32, cat, H, [1.05, 0.95, 0.95]);
    for (const dx of [-0.1, 0, 0.1]) b.box(0.04, 0.14, 0.05, catD, [dx, 1.36, 0.44], [0.6, 0, dx * -2]);
    for (const s of [-1, 1]) for (const dy of [0.0, -0.08]) b.box(0.12, 0.035, 0.05, catD, [s * 0.31, 1.14 + dy, 0.32], [0, s * 0.9, 0]);
    for (const s of [-1, 1]) {
      b.cone(0.11, 0.2, cat, [s * 0.2, 1.42, 0.28], [0, 0, -s * 0.35], 4);
      b.cone(0.06, 0.12, pink, [s * 0.19, 1.41, 0.32], [0, 0, -s * 0.35], 4);
      b.eye(s * 0.12, 1.16, 0.56, 0.11);
    }
    b.sph(0.13, catL, [0, 1.0, 0.55], [1.3, 0.8, 0.7]);
    b.sph(0.035, pink, [0, 1.06, 0.65], [1.3, 0.8, 0.7]);
    b.box(0.08, 0.02, 0.02, D, [0, 0.97, 0.64]);
    for (const s of [-1, 1]) for (const r of [0.12, -0.08]) b.box(0.26, 0.012, 0.012, D, [s * 0.24, 1.02 + r * 0.3, 0.58], [0, s * 0.25, s * r]);
    // räkans antenner och spröt bakåt
    for (const s of [-1, 1]) {
      link(b, [s * 0.08, 1.38, 0.2], [s * 0.22, 1.72, -0.05], 0.02, 0.015, shD, 4);
      link(b, [s * 0.22, 1.72, -0.05], [s * 0.34, 1.86, -0.45], 0.015, 0.008, shD, 4);
    }
    return b.done();
  },
  burbaloni() {    // Burbaloni Luliloli – kapybara som sitter i en halv kokosnöt
    const b = new B(), coco = 0x6a4226, cocoD = 0x4a2c18, meat = 0xfdf8ee, fur = 0xa8743e, furD = 0x7a4e26, nose = 0x3a2418;
    // kokosnötsskalet
    b.sph(0.5, coco, [0, 0.3, 0], [1.2, 0.6, 1.2]);
    b.cyl(0.62, 0.5, 0.36, coco, [0, 0.46, 0], [0, 0, 0], 12);
    b.tor(0.6, 0.05, meat, [0, 0.65, 0], [PI / 2, 0, 0], [1, 1, 1.6]);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + 0.2; link(b, [Math.sin(a) * 0.52, 0.18, Math.cos(a) * 0.52], [Math.sin(a) * 0.63, 0.6, Math.cos(a) * 0.63], 0.02, 0.02, cocoD, 4); }
    // kapybarakroppen i skalet
    b.sph(0.46, fur, [0, 0.78, -0.08], [1, 0.85, 1.05]);
    // huvudet: fyrkantigt med trubbig nos
    b.sph(0.27, fur, [0, 1.14, 0.12], [1, 1, 1.1]);
    b.box(0.36, 0.3, 0.42, fur, [0, 1.1, 0.4]);
    b.box(0.34, 0.26, 0.06, furD, [0, 1.09, 0.62]);
    b.box(0.37, 0.05, 0.4, furD, [0, 0.97, 0.42]);
    for (const s of [-1, 1]) {
      b.sph(0.04, nose, [s * 0.07, 1.15, 0.66], [1, 0.6, 0.5]);
      b.eye(s * 0.15, 1.27, 0.32, 0.095);
      b.sph(0.08, furD, [s * 0.2, 1.37, 0.06], [0.9, 0.7, 0.5]);
      b.sph(0.08, fur, [s * 0.25, 0.68, 0.42], [1, 0.7, 1.2]);
      for (const dx of [-0.04, 0, 0.04]) b.sph(0.025, nose, [s * 0.25 + dx, 0.66, 0.52]);
    }
    b.box(0.12, 0.02, 0.02, nose, [0, 1.03, 0.66]);
    // liten apelsin på huvudet, som kapybaror brukar ha
    b.sph(0.12, 0xff9a2a, [0.04, 1.44, 0.1]).sph(0.035, 0x3a9a2a, [0.04, 1.56, 0.1], [1.4, 0.5, 0.8]);
    return b.done();
  },
  spijuniro() {    // Spijuniro Golubiro – duva som är spion
    const b = new B(), gr = 0x9aa0ab, grD = 0x6a707c, grL = 0xc8ccd4, irid = 0x3aa07a, purp = 0x8a5aa8, coat = 0xc8a46a, coatD = 0x9a7a44, hat = 0x3a2a22, leg = 0xe86a6a, black = 0x15151a;
    // ben
    for (const s of [-1, 1]) {
      link(b, [s * 0.12, 0.4, 0.02], [s * 0.14, 0.06, 0.04], 0.04, 0.035, leg, 5);
      for (const a of [-0.5, 0, 0.5]) link(b, [s * 0.14, 0.03, 0.04], [s * 0.14 + Math.sin(a) * 0.14, 0.02, 0.04 + Math.cos(a) * 0.16], 0.035, 0.02, leg, 4);
      link(b, [s * 0.14, 0.03, 0.04], [s * 0.14, 0.02, -0.1], 0.03, 0.02, leg, 4);
    }
    // kroppen i trenchcoat med bälte
    b.sph(0.4, coat, [0, 0.7, 0], [0.95, 1.05, 1.05]);
    b.cyl(0.36, 0.38, 0.07, coatD, [0, 0.62, 0], [0, 0, 0], 10);
    b.box(0.1, 0.08, 0.04, 0xd8c070, [0, 0.62, 0.38]);
    for (const y of [0.82, 0.72, 0.5]) for (const s of [-1, 1]) b.sph(0.025, coatD, [s * 0.08, y, 0.39]);
    // vingar och stjärt
    for (const s of [-1, 1]) b.sph(0.3, grD, [s * 0.36, 0.72, -0.06], [0.3, 0.8, 1.1], [0.2, 0, -s * 0.15]);
    b.sph(0.22, gr, [0, 0.46, -0.46], [0.8, 0.25, 1.2], [-0.4, 0, 0]);
    for (const x of [-0.08, 0, 0.08]) b.box(0.07, 0.02, 0.1, black, [x, 0.33, -0.66], [-0.4, 0, 0]);
    // regnbågsskimrande hals + uppfälld krage
    b.cyl(0.2, 0.26, 0.24, irid, [0, 1.04, 0.04], [0, 0, 0], 8);
    b.sph(0.1, purp, [0, 1.0, 0.2], [1.4, 0.8, 0.6]);
    for (const s of [-1, 1]) b.box(0.22, 0.26, 0.04, coat, [s * 0.16, 1.0, 0.2], [-0.3, -s * 0.5, -s * 0.25]);
    b.box(0.5, 0.18, 0.04, coat, [0, 1.02, -0.22], [0.25, 0, 0]);
    // huvudet
    b.sph(0.25, gr, [0, 1.3, 0.08]);
    b.sph(0.055, grL, [0, 1.27, 0.33], [1, 0.8, 1]);
    link(b, [0, 1.24, 0.32], [0, 1.2, 0.48], 0.05, 0.0, 0x3a3a44, 5);
    // solglasögon
    for (const s of [-1, 1]) {
      b.box(0.17, 0.11, 0.04, black, [s * 0.1, 1.34, 0.3], [0, s * 0.2, 0]);
      b.box(0.05, 0.03, 0.02, 0x6a6a7a, [s * 0.13, 1.37, 0.33]);
      b.box(0.03, 0.03, 0.22, black, [s * 0.22, 1.36, 0.17], [0, s * 0.15, 0]);
    }
    b.box(0.06, 0.025, 0.03, black, [0, 1.36, 0.32]);
    // hatten
    b.cyl(0.34, 0.34, 0.03, hat, [0, 1.5, 0.04], [-0.1, 0, 0], 12);
    b.cyl(0.18, 0.21, 0.2, hat, [0, 1.6, 0.03], [-0.1, 0, 0], 8);
    b.cyl(0.215, 0.215, 0.05, 0x111111, [0, 1.54, 0.035], [-0.1, 0, 0], 8);
    b.box(0.2, 0.04, 0.24, 0x2a1e18, [0, 1.71, 0.02], [-0.1, 0, 0]);
    // kameran på bröstet
    b.box(0.26, 0.15, 0.09, black, [0, 0.84, 0.42]);
    b.cyl(0.06, 0.06, 0.08, 0x3a3a44, [0.03, 0.84, 0.5], [PI / 2, 0, 0], 8).cyl(0.04, 0.04, 0.02, 0x6ac0ff, [0.03, 0.84, 0.55], [PI / 2, 0, 0], 8);
    b.box(0.05, 0.03, 0.04, 0xd8d8e0, [-0.08, 0.93, 0.42]);
    for (const s of [-1, 1]) link(b, [s * 0.12, 0.88, 0.42], [s * 0.16, 1.02, 0.22], 0.015, 0.015, 0x4a3020, 4);
    return b.done();
  },
  glorbo() {       // Glorbo Fruttodrillo – krokodil med vattenmelonkropp
    const b = new B(), mel = 0x86d35a, melD = 0x1c6426, rind = 0xf4fbe0, flesh = 0xf0364a, seed = 0x1a1012, g = 0x3f8f34, gL = 0xc8dc7a;
    // stor vattenmelon som kropp, lutad uppåt framåt
    const C = [0, 0.88, -0.08], t = 0.5, R0 = 0.62, SY = 1.28, ct = Math.cos(t), st = Math.sin(t);
    const tilt = (x, y, z) => [C[0] + x, C[1] + y * ct - z * st, C[2] + y * st + z * ct];
    b.sph(R0, mel, C, [1, SY, 1], [t, 0, 0]);
    for (let i = 0; i < 5; i++) b.sph(R0, melD, C, [0.13, SY * 1.03, 1.045], [t, i * PI / 5, 0]);
    b.sph(0.07, 0x8a6a2a, tilt(0, -R0 * SY, 0)).sph(0.08, melD, tilt(0, R0 * SY, 0));
    // uppskurna bitar på sidan och ryggen: rött fruktkött med svarta kärnor
    const cut = (ux, uy, uz, r) => {
      const L = Math.hypot(ux, uy, uz); ux /= L; uy /= L; uz /= L;
      const p = tilt(ux * R0, uy * R0 * SY, uz * R0), nn = [ux, uy / SY, uz], nL = Math.hypot(...nn);
      const n = tilt(nn[0] / nL, nn[1] / nL, nn[2] / nL).map((v, k) => v - C[k]);
      const at = (d) => [p[0] + n[0] * d, p[1] + n[1] * d, p[2] + n[2] * d];
      link(b, at(-0.08), at(0.03), r * 1.2, r * 1.2, melD, 12);
      link(b, at(-0.06), at(0.045), r * 1.1, r * 1.1, rind, 12);
      link(b, at(-0.04), at(0.06), r, r, flesh, 12);
      // kärnor på snittytan
      const a = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const e1 = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], e1L = Math.hypot(...e1);
      for (let k = 0; k < 3; k++) e1[k] /= e1L;
      const e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
      for (const [u, v] of [[0.45, 0.2], [-0.4, 0.35], [0.1, -0.5], [-0.25, -0.3], [0.5, -0.25], [-0.05, 0.6]]) {
        const q = at(0.065); b.sph(0.028, seed, [q[0] + (e1[0] * u + e2[0] * v) * r, q[1] + (e1[1] * u + e2[1] * v) * r, q[2] + (e1[2] * u + e2[2] * v) * r]);
      }
    };
    cut(-1, 0.25, -0.25, 0.26);
    cut(0.55, 0.35, -1, 0.22);
    // stort krokodilhuvud upptill fram, gapet är rött som melonen
    const Y = 1.42;
    b.sph(0.32, g, [0, Y, 0.38], [1, 0.95, 0.95]);
    b.sph(0.5, g, [0, Y + 0.08, 0.76], [0.7, 0.32, 0.92], [-0.2, 0, 0]);
    b.sph(0.5, gL, [0, Y - 0.22, 0.7], [0.64, 0.22, 0.84], [0.32, 0, 0]);
    b.sph(0.5, rind, [0, Y - 0.08, 0.66], [0.6, 0.24, 0.8], [0.06, 0, 0]);
    b.sph(0.5, flesh, [0, Y - 0.07, 0.68], [0.55, 0.24, 0.76], [0.06, 0, 0]);
    for (const [x, y, z] of [[-0.1, 0.03, 0.82], [0.12, -0.02, 0.86], [-0.05, -0.06, 0.96], [0.08, 0.05, 0.94], [0, 0.0, 1.02], [-0.15, -0.03, 0.9]]) b.sph(0.026, seed, [x, Y - 0.06 + y, z + 0.04], [0.7, 1.2, 0.5]);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
      const z = 0.52 + i * 0.12, w = 0.3 - i * 0.035;
      b.cone(0.042, 0.12, 0xffffff, [s * w, Y + 0.02 + (z - 0.5) * 0.18, z], [PI, 0, 0], 4);
      b.cone(0.038, 0.11, 0xffffff, [s * (w - 0.03), Y - 0.17 - (z - 0.5) * 0.32, z - 0.03], [0, 0, 0], 4);
    }
    for (const s of [-1, 1]) {
      b.sph(0.16, g, [s * 0.16, Y + 0.28, 0.42]);
      b.eye(s * 0.16, Y + 0.34, 0.47, 0.15);
      b.box(0.18, 0.045, 0.05, 0x2c6a26, [s * 0.16, Y + 0.5, 0.47], [0, 0, s * 0.2]);
      b.sph(0.05, g, [s * 0.08, Y + 0.25, 1.12]).sph(0.025, D, [s * 0.08, Y + 0.29, 1.14]);
    }
    // bakben, korta framben, klor
    const leg = (top, knee, foot, r) => {
      link(b, top, knee, r, r * 0.85, g); b.sph(r * 0.85, g, knee); link(b, knee, foot, r * 0.85, r * 0.7, g);
      b.sph(r * 1.05, g, [foot[0], 0.05, foot[2] + 0.04], [1, 0.45, 1.35]);
      for (const dx of [-0.055, 0, 0.055]) b.cone(0.025, 0.07, 0xffffff, [foot[0] + dx, 0.03, foot[2] + r * 1.45], [PI / 2, 0, 0], 4);
    };
    for (const s of [-1, 1]) {
      leg([s * 0.4, 0.5, -0.3], [s * 0.56, 0.3, -0.18], [s * 0.54, 0.07, -0.12], 0.14);
      leg([s * 0.42, 0.95, 0.3], [s * 0.58, 0.6, 0.42], [s * 0.56, 0.07, 0.44], 0.1);
    }
    // svans bak längs marken
    const T = [[0, 0.4, -0.62], [0.08, 0.2, -0.84], [0.32, 0.08, -0.94], [0.56, 0.05, -0.86]], RT = [0.18, 0.13, 0.08, 0.02];
    for (let i = 0; i < 3; i++) { link(b, T[i], T[i + 1], RT[i], RT[i + 1], i % 2 ? melD : g, 7); if (i < 2) b.sph(RT[i + 1], i % 2 ? melD : g, T[i + 1]); }
    for (let i = 0; i < 3; i++) b.cone(0.045, 0.09, 0x2c6a26, [T[i][0], T[i][1] + RT[i] * 0.9, T[i][2]], [0, 0, 0], 4);
    return b.done();
  },
  frigo() {        // Frigo Camelo – kamel vars kropp är ett kylskåp
    const b = new B(), wh = 0xf2f4f6, edge = 0xb8c0ca, met = 0x9aa3ad, tan = 0xd8a868, tanD = 0xb07c42, tanL = 0xf0d0a0, boot = 0x5a3a22, bootD = 0x3a2414;
    // kylskåpet: frys upptill, kyl nedtill, handtag
    b.box(0.72, 1.0, 0.6, wh, [0, 0.88, 0]);
    b.box(0.74, 0.025, 0.62, edge, [0, 1.1, 0]);
    b.box(0.7, 0.98, 0.02, edge, [0, 0.88, 0.3]).box(0.68, 0.96, 0.02, wh, [0, 0.88, 0.31]);
    b.box(0.72, 0.025, 0.03, edge, [0, 1.1, 0.32]);
    b.box(0.05, 0.16, 0.06, met, [0.27, 1.22, 0.35]).box(0.05, 0.38, 0.06, met, [0.27, 0.82, 0.35]);
    for (const [y, x] of [[1.22, 0.29], [1.3, 0.29], [1.14, 0.29], [0.98, 0.29], [0.66, 0.29]]) b.box(0.03, 0.03, 0.05, met, [x - 0.02, y, 0.33]);
    // magneter
    b.sph(0.045, 0xff4a5a, [-0.18, 0.95, 0.33], [1, 1, 0.4]).box(0.1, 0.07, 0.02, 0x4ab0ff, [-0.12, 0.75, 0.33], [0, 0, 0.15]).sph(0.04, 0xffd23a, [-0.22, 0.6, 0.33], [1, 1, 0.4]);
    b.box(0.6, 0.06, 0.04, 0x6a707a, [0, 0.41, 0.31]);
    // puckeln på taket
    b.sph(0.3, tan, [0, 1.4, -0.08], [0.95, 0.85, 1.05]);
    b.sph(0.12, tanD, [0, 1.6, -0.1], [1.2, 0.5, 1.2]);
    // lång hals och kamelhuvud
    b.sph(0.17, tanD, [0, 1.38, 0.18], [1.2, 0.5, 1]);
    chain(b, [[0, 1.32, 0.2], [0, 1.6, 0.32], [0, 1.82, 0.4]], [0.17, 0.14, 0.12], tan, 7);
    const H = [0, 1.92, 0.48];
    b.sph(0.18, tan, H, [0.9, 0.85, 1.1]);
    b.sph(0.15, tanL, [0, 1.86, 0.66], [0.9, 0.75, 1.1]);
    b.sph(0.1, tanD, [0, 1.76, 0.7], [1, 0.5, 0.8]);
    b.box(0.12, 0.02, 0.02, D, [0, 1.8, 0.79]);
    for (const s of [-1, 1]) {
      b.eye(s * 0.1, 1.98, 0.6, 0.075);
      b.sph(0.08, tanD, [s * 0.1, 2.02, 0.6], [1.1, 0.45, 0.9], [-0.3, 0, 0]);
      b.sph(0.02, D, [s * 0.05, 1.89, 0.81]);
      b.sph(0.06, tanD, [s * 0.15, 2.07, 0.38], [0.6, 1.3, 0.5], [0, 0, -s * 0.5]);
    }
    b.sph(0.1, tanD, [0, 2.08, 0.46], [1, 0.5, 1]);
    // fyra ben med kängor
    for (const s of [-1, 1]) for (const z of [-0.2, 0.18]) {
      const top = [s * 0.24, 0.42, z], knee = [s * 0.25, 0.24, z + 0.02], ft = [s * 0.25, 0.1, z];
      link(b, top, knee, 0.07, 0.055, tan); b.sph(0.065, tanD, knee); link(b, knee, ft, 0.055, 0.05, tan);
      b.cyl(0.08, 0.085, 0.12, boot, [ft[0], 0.1, ft[2]], [0, 0, 0], 7);
      b.sph(0.1, boot, [ft[0], 0.05, ft[2] + 0.06], [0.9, 0.5, 1.4]);
      b.cyl(0.085, 0.085, 0.025, bootD, [ft[0], 0.16, ft[2]], [0, 0, 0], 7);
    }
    // svans
    link(b, [0, 0.95, -0.3], [0, 0.7, -0.42], 0.025, 0.02, tan, 4); b.sph(0.045, tanD, [0, 0.68, -0.43]);
    return b.done();
  },
};
