// Nya brainrots, del 1 (0.3). Samma byggare som js/models.js.
import { B, PI } from './builder.js';

const D = 0x2b1240;   // mörka detaljer
// cylinder (eller kon om r1 = 0) från punkt p (radie r0) till punkt q (radie r1)
function link(b, p, q, r0, r1, c, seg = 6, s) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
  const rx = Math.acos(Math.max(-1, Math.min(1, d[1] / L))), ry = Math.atan2(d[0], d[2]);
  return b.cyl(r1, r0, L, c, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [rx, ry, 0], seg, s, 'YXZ');
}

export const MORE1 = {
  tomato() {   // Pomodorino Pulcino – tomat som är en kyckling
    const b = new B(), red = 0xe8352e, hi = 0xff7a6a, leaf = 0x3fae3a, yel = 0xffd23a, beak = 0xffa21a, org = 0xff7a1a;
    b.sph(0.6, red, [0, 0.78, 0], [1.05, 0.85, 1]);
    b.sph(0.11, hi, [-0.33, 1.06, 0.33], [1, 0.7, 0.5]).sph(0.05, 0xffffff, [-0.36, 1.1, 0.37]);
    // bladkrona + stjälk
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + 0.25; link(b, [0, 1.29, 0], [Math.sin(a) * 0.42, 1.17, Math.cos(a) * 0.42], 0.1, 0.01, leaf, 4, [1, 1, 0.35]); }
    b.cyl(0.04, 0.05, 0.2, 0x2f8f3a, [0.02, 1.38, 0], [0, 0, -0.3]);
    // kycklingtofs
    for (const [x, rz] of [[-0.05, 0.4], [0.05, -0.4], [0, 0]]) b.cyl(0.0, 0.05, 0.18, yel, [x, 1.48, 0.06], [0, 0, rz], 5);
    // ansikte: ögon, näbb
    b.eye(-0.22, 0.98, 0.48, 0.16).eye(0.22, 0.98, 0.48, 0.16);
    b.sph(0.07, D, [0, 0.74, 0.53], [1.2, 0.8, 0.6]);
    link(b, [0, 0.8, 0.52], [0, 0.76, 0.8], 0.11, 0.0, beak, 6);
    link(b, [0, 0.7, 0.5], [0, 0.66, 0.7], 0.08, 0.0, org, 6);
    // kycklingvingar
    for (const s of [-1, 1]) {
      b.sph(0.28, yel, [s * 0.66, 0.8, -0.02], [0.4, 0.9, 0.8], [0, 0, -s * 0.55]);
      for (const dz of [-0.12, 0.06]) link(b, [s * 0.74, 0.66, dz], [s * 0.92, 0.54, dz], 0.07, 0.0, yel, 5);
    }
    // ben och fötter
    for (const s of [-1, 1]) {
      b.cyl(0.04, 0.04, 0.28, org, [s * 0.2, 0.16, 0.04]);
      for (const a of [-0.5, 0, 0.5]) link(b, [s * 0.2, 0.03, 0.04], [s * 0.2 + Math.sin(a) * 0.2, 0.02, 0.04 + Math.cos(a) * 0.2], 0.045, 0.03, org, 5);
      link(b, [s * 0.2, 0.03, 0.04], [s * 0.2, 0.02, -0.1], 0.04, 0.03, org, 5);
    }
    return b.done();
  },
  bubble() {   // Bolla Pesciolina – såpbubbla med en guldfisk i, står på stjärtfenan
    const b = new B(), bub = 0xbdeeff, shine = 0xffffff, fish = 0xff8a1a, fin = 0xff6a1a, finL = 0xffb04a, lil = 0xe6c4ff;
    b.sph(0.6, bub, [0, 1.0, 0]);
    // regnbågsskimmer + glans
    b.sph(0.1, lil, [0.38, 1.3, 0.28], [1, 0.7, 0.6]).sph(0.08, 0xc8ffd8, [0.48, 1.08, 0.3], [0.7, 1, 0.6]).sph(0.07, 0xfff0b0, [-0.5, 0.86, 0.24], [0.6, 1, 0.8]);
    b.sph(0.1, shine, [-0.28, 1.3, 0.42], [1, 1.5, 0.5]).sph(0.045, shine, [-0.12, 1.45, 0.44]);
    // fisken som sticker ut framåt
    b.sph(0.38, fish, [0, 0.98, 0.38], [1, 1, 0.9]);
    b.eye(-0.14, 1.08, 0.66, 0.13).eye(0.14, 1.08, 0.66, 0.13);
    b.tor(0.05, 0.022, 0xd8343a, [0, 0.88, 0.71]).sph(0.035, D, [0, 0.88, 0.71]);
    for (const s of [-1, 1]) b.sph(0.05, 0xffc07a, [s * 0.26, 0.9, 0.63], [1, 0.6, 0.5]);
    // fenor genom bubblan
    b.sph(0.2, fin, [0, 1.6, -0.02], [0.2, 1, 1.4]).sph(0.12, finL, [0, 1.66, -0.12], [0.18, 1, 1.2]);
    for (const s of [-1, 1]) b.sph(0.18, fin, [s * 0.62, 0.92, 0.12], [0.25, 0.7, 1.2], [0.5, 0, -s * 0.5]);
    // stjärtfenan är foten
    link(b, [0, 0.55, -0.05], [0, 0.18, -0.05], 0.18, 0.09, fish, 8);
    for (const s of [-1, 1]) {
      b.sph(0.28, fin, [s * 0.26, 0.1, -0.02], [1.3, 0.36, 0.95], [0, 0, s * 0.35]);
      b.sph(0.16, finL, [s * 0.34, 0.14, 0.02], [1.2, 0.3, 0.8], [0, 0, s * 0.35]);
    }
    // små bubblor
    b.sph(0.1, bub, [0.44, 1.56, 0.12]).sph(0.06, bub, [0.6, 1.72, 0.1]).sph(0.03, shine, [0.41, 1.62, 0.2]);
    return b.done();
  },
  sock() {     // Calzino Canguro – randig strumpa som är en känguru
    const b = new B(), cor = 0xff5a6a, cre = 0xfff1d0, blu = 0x3a8fe0, tan = 0xc8844a, pink = 0xffb0c0;
    // strumpskaftet = kroppen
    for (let i = 0; i < 5; i++) b.cyl(0.3, 0.3, 0.18, i % 2 ? cre : cor, [0, 0.42 + i * 0.17, i * 0.02], [0.12, 0, 0], 10);
    b.cyl(0.33, 0.33, 0.16, 0xffffff, [0, 0.3, 0], [0, 0, 0], 10);
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; b.box(0.03, 0.15, 0.02, 0xd8d8e0, [Math.sin(a) * 0.33, 0.3, Math.cos(a) * 0.33], [0, a, 0]); }
    // hälen i böjen, foten = huvudet
    b.sph(0.3, cor, [0, 1.32, 0.06]).sph(0.25, blu, [0, 1.38, -0.12], [1.05, 1, 0.8]);
    b.cyl(0.28, 0.28, 0.18, cre, [0, 1.38, 0.3], [PI / 2, 0, 0], 10).cyl(0.27, 0.27, 0.18, cor, [0, 1.38, 0.48], [PI / 2, 0, 0], 10);
    b.sph(0.25, blu, [0, 1.36, 0.6], [1, 0.85, 0.9]).sph(0.07, D, [0, 1.42, 0.82]);
    b.box(0.16, 0.03, 0.03, D, [0, 1.25, 0.78]);
    b.eye(-0.15, 1.64, 0.36, 0.15).eye(0.15, 1.64, 0.36, 0.15);
    for (const s of [-1, 1]) {
      b.sph(0.13, cor, [s * 0.15, 1.86, 0.2], [0.7, 2.0, 0.45], [-0.2, 0, -s * 0.25]);
      b.sph(0.09, pink, [s * 0.15, 1.85, 0.25], [0.6, 1.8, 0.3], [-0.2, 0, -s * 0.25]);
    }
    // armar, lår, stora fötter
    for (const s of [-1, 1]) {
      link(b, [s * 0.2, 1.02, 0.25], [s * 0.22, 0.88, 0.44], 0.06, 0.05, cor);
      b.sph(0.07, tan, [s * 0.22, 0.86, 0.46]);
      b.sph(0.22, cor, [s * 0.27, 0.4, -0.02], [0.8, 1.1, 1.3]);
      b.box(0.2, 0.12, 0.62, tan, [s * 0.24, 0.06, 0.2]).sph(0.1, tan, [s * 0.24, 0.07, 0.5], [1, 0.6, 1]);
    }
    // svansen, randig
    const T = [[0, 0.6, -0.22], [0, 0.38, -0.5], [0, 0.2, -0.75], [0, 0.06, -1.0]], R = [0.18, 0.14, 0.1, 0.04];
    for (let i = 0; i < 3; i++) { link(b, T[i], T[i + 1], R[i], R[i + 1], i % 2 ? cre : cor, 8); b.sph(R[i + 1] * 1.02, i % 2 ? cre : cor, T[i + 1]); }
    // pungen med en liten strumpa
    b.sph(0.22, blu, [0, 0.68, 0.31], [1.1, 0.85, 0.5]).box(0.4, 0.03, 0.04, 0x2a5aa8, [0, 0.85, 0.39]);
    b.cyl(0.07, 0.07, 0.2, 0xffd84a, [0.04, 0.92, 0.37]).cyl(0.075, 0.075, 0.05, cor, [0.04, 1.02, 0.37]);
    b.eye(0.01, 0.94, 0.43, 0.035).eye(0.07, 0.94, 0.43, 0.035);
    return b.done();
  },
  bulb() {     // Lampadina Lucciola – glödlampa som är en eldfluga
    const b = new B(), glow = 0xfff07a, ray = 0xfffbc8, sil = 0xc0c4d0, dsil = 0x7a7f8c, wing = 0xdff4ff;
    b.sph(0.52, glow, [0, 1.25, 0]).cyl(0.36, 0.24, 0.38, glow, [0, 0.72, 0], [0, 0, 0], 10);
    b.cyl(0.37, 0.37, 0.06, 0xff7a2a, [0, 0.88, 0], [0, 0, 0], 10);
    // sockeln = bakkroppen
    for (let i = 0; i < 4; i++) b.cyl(0.24 - i * 0.01, 0.24 - i * 0.01, 0.08, i % 2 ? dsil : sil, [0, 0.49 - i * 0.08, 0], [0, 0, 0], 10);
    b.cyl(0.2, 0.08, 0.12, 0x3a3a4a, [0, 0.15, 0], [0, 0, 0], 8).sph(0.06, 0xd8a03a, [0, 0.08, 0]);
    // ansikte
    b.eye(-0.2, 1.3, 0.45, 0.17).eye(0.2, 1.3, 0.45, 0.17);
    b.sph(0.06, D, [0, 1.08, 0.48], [1.5, 0.6, 0.4]);
    for (const s of [-1, 1]) b.sph(0.07, 0xffa040, [s * 0.33, 1.12, 0.37], [1, 0.6, 0.4]);
    b.sph(0.08, 0xffffff, [-0.28, 1.55, 0.3], [1, 1.4, 0.6]);
    // ljusstrålar
    for (const a of [-1.1, -0.55, 0.55, 1.1]) link(b, [Math.sin(a) * 0.6, 1.25 + Math.cos(a) * 0.6, 0.05], [Math.sin(a) * 0.82, 1.25 + Math.cos(a) * 0.82, 0.05], 0.035, 0.035, ray, 4);
    // antenner
    for (const s of [-1, 1]) { link(b, [s * 0.12, 1.72, 0.05], [s * 0.32, 2.08, 0.2], 0.025, 0.025, D, 4); b.sph(0.05, D, [s * 0.32, 2.08, 0.2]); }
    // genomskinliga vingar med ådror
    for (const s of [-1, 1]) {
      b.sph(0.36, wing, [s * 0.34, 1.42, -0.58], [0.5, 1.3, 0.1], [-0.5, 0, -s * 0.6]);
      link(b, [s * 0.16, 1.15, -0.5], [s * 0.52, 1.7, -0.7], 0.015, 0.01, 0x9ac8e8, 4);
    }
    // sex tunna ben
    for (const s of [-1, 1]) for (const z of [-0.14, 0, 0.14]) {
      const k = [s * 0.5, 0.52, z * 1.8], f = [s * 0.64, 0.0, z * 2.6];
      link(b, [s * 0.2, 0.42, z], k, 0.025, 0.025, D, 4); link(b, k, f, 0.025, 0.02, D, 4); b.sph(0.04, D, f);
    }
    return b.done();
  },
  slipper() {  // Ciabatta Coccinella – fluffig toffel som är en nyckelpiga
    const b = new B(), red = 0xe8303a, sole = 0xf3e2c0, fluff = 0xffffff;
    b.sph(0.5, 0xd8b88a, [0, 0.12, 0], [0.8, 0.12, 1.62]).sph(0.5, sole, [0, 0.16, 0], [0.78, 0.16, 1.6]);
    b.sph(0.5, red, [0, 0.24, 0.22], [0.78, 0.66, 1.1]);
    b.sph(0.5, 0xffd0dc, [0, 0.24, -0.38], [0.66, 0.06, 0.82]);
    // prickar och mittsöm
    const top = (u, w) => [u * 0.39, 0.24 + 0.33 * Math.sqrt(Math.max(0, 1 - u * u - w * w)), 0.22 + w * 0.55];
    for (const [u, w] of [[0.45, -0.1], [-0.45, -0.1], [0.55, 0.45], [-0.55, 0.45], [0.22, -0.55], [-0.22, -0.55], [0.3, 0.75], [-0.3, 0.75]]) b.sph(0.075, D, top(u, w), [1, 0.55, 1]);
    const seam = [[0, -0.62], [0, -0.2], [0, 0.2], [0, 0.62]].map(([u, w]) => { const p = top(u, w); p[1] += 0.01; return p; });
    for (let i = 0; i < 3; i++) link(b, seam[i], seam[i + 1], 0.018, 0.018, D, 4);
    // fluffig kant runt öppningen
    for (let i = 0; i <= 6; i++) { const a = i / 6 * PI; b.sph(0.08, fluff, [Math.cos(a) * 0.27, 0.24 + Math.sin(a) * 0.23, -0.18]); }
    for (const s of [-1, 1]) for (const z of [-0.32, -0.5, -0.66]) b.sph(0.075, fluff, [s * 0.39 * Math.sqrt(1 - (z / 0.8) ** 2), 0.27, z]);
    b.sph(0.075, fluff, [0, 0.27, -0.78]);
    // nyckelpigshuvud vid tån
    b.sph(0.23, D, [0, 0.36, 0.82]);
    b.eye(-0.11, 0.45, 0.97, 0.12).eye(0.11, 0.45, 0.97, 0.12);
    b.sph(0.04, 0xff6a8a, [0, 0.3, 1.04], [1.4, 0.6, 0.5]);
    for (const s of [-1, 1]) { link(b, [s * 0.08, 0.55, 0.85], [s * 0.22, 0.8, 0.98], 0.02, 0.02, D, 4); b.sph(0.045, D, [s * 0.22, 0.8, 0.98]); }
    // sex små ben
    for (const s of [-1, 1]) for (const z of [-0.4, 0, 0.4]) link(b, [s * 0.3, 0.12, z], [s * 0.48, 0.0, z + 0.06], 0.035, 0.03, D, 4);
    return b.done();
  },
  sponge() {   // Spugnetto Granchio – disksvamp som är en krabba
    const b = new B(), yel = 0xffd23a, hole = 0xc8901a, grn = 0x2fa84a, crab = 0xff4a2a, crabL = 0xff8a5a;
    b.box(1.1, 0.42, 0.72, yel, [0, 0.47, 0]).box(1.12, 0.14, 0.74, grn, [0, 0.75, 0]);
    for (const [x, z] of [[-0.4, 0.2], [-0.1, -0.2], [0.25, 0.1], [0.42, -0.25], [-0.35, -0.22], [0.05, 0.25]]) b.box(0.08, 0.02, 0.05, 0x1f7a34, [x, 0.825, z], [0, x * 3, 0]);
    for (const [x, y, r] of [[-0.42, 0.58, 0.05], [-0.28, 0.36, 0.04], [0.32, 0.6, 0.045], [0.44, 0.36, 0.05], [0.14, 0.32, 0.035], [-0.12, 0.6, 0.03]]) b.sph(r, hole, [x, y, 0.36], [1, 1, 0.5]);
    for (const s of [-1, 1]) for (const [z, y, r] of [[-0.2, 0.55, 0.05], [0.12, 0.38, 0.04], [0.22, 0.6, 0.035], [-0.05, 0.4, 0.03]]) b.sph(r, hole, [s * 0.55, y, z], [0.5, 1, 1]);
    for (const [x, y] of [[-0.3, 0.5], [0.2, 0.45], [0.0, 0.58]]) b.sph(0.04, hole, [x, y, -0.36], [1, 1, 0.5]);
    // munnen
    b.sph(0.07, D, [0, 0.44, 0.36], [1.8, 0.7, 0.4]);
    // ögonstjälkar
    for (const s of [-1, 1]) { b.cyl(0.04, 0.05, 0.36, crab, [s * 0.2, 1.0, 0.15]); b.eye(s * 0.2, 1.24, 0.18, 0.15); }
    // klor
    for (const s of [-1, 1]) {
      link(b, [s * 0.55, 0.47, 0.1], [s * 0.78, 0.55, 0.38], 0.07, 0.07, crab);
      b.sph(0.07, crabL, [s * 0.66, 0.51, 0.24]);
      b.sph(0.23, crab, [s * 0.82, 0.6, 0.5], [1, 0.85, 1.15]);
      link(b, [s * 0.82, 0.66, 0.64], [s * 0.82, 0.78, 1.0], 0.12, 0.01, crab, 6);
      link(b, [s * 0.82, 0.52, 0.64], [s * 0.84, 0.46, 0.92], 0.085, 0.01, crabL, 6);
    }
    // ben
    for (const s of [-1, 1]) for (const z of [-0.26, -0.06, 0.12]) {
      const k = [s * 0.8, 0.42, z - 0.05], f = [s * 0.9, 0.0, z - 0.1];
      link(b, [s * 0.5, 0.32, z], k, 0.04, 0.04, crab, 5); b.sph(0.045, crabL, k); link(b, k, f, 0.04, 0.015, crab, 5);
    }
    return b.done();
  },
  cone() {     // Conetto Coniglio – glasstrut med en kaninglasskula
    const b = new B(), waf = 0xd99a4a, wafD = 0xa8642a, pink = 0xff9ec8, pinkL = 0xffd6e8, cre = 0xfff0f6;
    b.cone(0.42, 1.0, waf, [0, 0.72, 0], [PI, 0, 0], 8);
    for (const y of [0.5, 0.78, 1.02]) b.tor(0.42 * (y - 0.22) + 0.01, 0.018, wafD, [0, y, 0], [PI / 2, 0, 0]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; link(b, [0, 0.22, 0], [Math.sin(a) * 0.43, 1.22, Math.cos(a) * 0.43], 0.018, 0.018, wafD, 4); }
    b.tor(0.43, 0.06, 0xe8b060, [0, 1.22, 0], [PI / 2, 0, 0]);
    // glasskulan = kaninhuvudet
    b.sph(0.46, pink, [0, 1.58, 0], [1, 0.95, 1]);
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + 0.3; b.sph(0.11, pink, [Math.sin(a) * 0.42, 1.2 - (i % 2) * 0.06, Math.cos(a) * 0.42], [1, 1.4, 1]); }
    for (const s of [-1, 1]) {
      b.sph(0.14, pink, [s * 0.18, 2.2, -0.08], [0.75, 2.0, 0.45], [-0.15, 0, -s * 0.28]);
      b.sph(0.1, pinkL, [s * 0.18, 2.19, -0.03], [0.55, 1.8, 0.3], [-0.15, 0, -s * 0.28]);
    }
    b.eye(-0.18, 1.7, 0.36, 0.15).eye(0.18, 1.7, 0.36, 0.15);
    for (const s of [-1, 1]) b.sph(0.12, cre, [s * 0.09, 1.47, 0.4], [1, 0.8, 0.7]);
    b.sph(0.06, 0xff4a7a, [0, 1.55, 0.47]);
    for (const s of [-1, 1]) {
      b.box(0.06, 0.1, 0.03, 0xffffff, [s * 0.035, 1.37, 0.46]);
      for (const rz of [0.15, -0.12]) b.box(0.26, 0.014, 0.014, D, [s * 0.3, 1.48 + rz * 0.3, 0.38], [0, s * 0.3, s * rz]);
    }
    // strössel + svans
    for (const [x, z, c, r] of [[0.12, 0.15, 0x4fc3ff, 0.4], [-0.2, 0.05, 0xffe14d, 1.2], [0.05, -0.2, 0x9be24f, 2.0], [0.25, -0.12, 0xffffff, 2.6], [-0.1, -0.25, 0x7a5aff, 0.9]]) b.box(0.08, 0.025, 0.025, c, [x, 2.0, z], [0, r, 0]);
    b.sph(0.11, 0xffffff, [0, 1.48, -0.45]);
    // små fötter
    for (const s of [-1, 1]) { link(b, [s * 0.04, 0.3, 0], [s * 0.16, 0.06, 0.04], 0.04, 0.04, pink, 5); b.sph(0.1, pink, [s * 0.17, 0.05, 0.1], [0.9, 0.5, 1.5]); }
    return b.done();
  },
  clock() {    // Sveglino Criceto – väckarklocka som är en hamster
    const b = new B(), fur = 0xf0a04a, face = 0xfff6e6, gold = 0xffcf3a, cheek = 0xffe0b8, pink = 0xffb0b8;
    b.cyl(0.6, 0.6, 0.42, fur, [0, 0.85, 0], [PI / 2, 0, 0], 14);
    b.cyl(0.5, 0.5, 0.04, face, [0, 0.85, 0.22], [PI / 2, 0, 0], 14).tor(0.53, 0.045, gold, [0, 0.85, 0.23]).tor(0.58, 0.04, gold, [0, 0.85, -0.21]);
    // timstreck
    for (const [x, y, w, h] of [[0, 1.27, 0.04, 0.1], [0.42, 0.85, 0.1, 0.04], [-0.42, 0.85, 0.1, 0.04], [0, 0.43, 0.04, 0.1]]) b.box(w, h, 0.02, D, [x, y, 0.245]);
    // ansikte: ögon, nos = visarnas nav, visarna = munnen
    b.eye(-0.2, 1.04, 0.27, 0.15).eye(0.2, 1.04, 0.27, 0.15);
    for (const [ang, len] of [[-0.52, 0.22], [PI + 0.52, 0.3]]) { const dx = Math.cos(ang), dy = Math.sin(ang); b.box(len, 0.04, 0.02, D, [dx * len / 2, 0.85 + dy * len / 2, 0.25], [0, 0, ang]); }
    b.sph(0.065, 0xff7a9a, [0, 0.86, 0.26]);
    for (const s of [-1, 1]) {
      b.sph(0.07, 0xffa0a0, [s * 0.32, 0.78, 0.24], [1, 0.6, 0.3]);
      for (const dy of [0.03, -0.04]) b.box(0.16, 0.012, 0.012, D, [s * 0.32, 0.9 + dy, 0.25], [0, 0, s * dy * 3]);
    }
    // kindpåsar, öron
    for (const s of [-1, 1]) {
      b.sph(0.24, cheek, [s * 0.56, 0.68, 0.1], [0.9, 0.85, 0.9]);
      b.sph(0.13, fur, [s * 0.47, 1.33, 0.02], [1, 1, 0.6]).sph(0.08, pink, [s * 0.47, 1.33, 0.08], [1, 1, 0.4]);
    }
    // klockorna + hammaren
    for (const s of [-1, 1]) {
      b.cyl(0.03, 0.03, 0.14, 0x9aa3b0, [s * 0.24, 1.4, -0.02], [0, 0, -s * 0.45]);
      b.sph(0.22, gold, [s * 0.29, 1.52, -0.02], [1, 0.75, 1], [0, 0, -s * 0.45]);
      b.sph(0.05, 0xfff1a0, [s * 0.24, 1.62, 0.1]);
    }
    b.cyl(0.025, 0.025, 0.2, 0x9aa3b0, [0, 1.5, -0.02]).sph(0.06, gold, [0, 1.62, -0.02]);
    // tassar, fötter, svans, uppdragningsnyckel
    for (const s of [-1, 1]) {
      b.sph(0.09, pink, [s * 0.16, 0.44, 0.27], [1, 0.8, 0.7]);
      link(b, [s * 0.3, 0.38, 0], [s * 0.33, 0.07, 0.04], 0.05, 0.04, gold, 6);
      b.sph(0.1, pink, [s * 0.34, 0.05, 0.12], [1, 0.5, 1.4]);
    }
    b.sph(0.07, fur, [0, 0.42, -0.2]);
    b.cyl(0.03, 0.03, 0.14, gold, [0, 0.85, -0.28], [PI / 2, 0, 0]).box(0.24, 0.12, 0.03, gold, [0, 0.85, -0.36]);
    return b.done();
  },
  umbrella() { // Ombrello Fenicottero – rosa paraply med flamingohals som handtag
    const b = new B(), pink = 0xff6fae, pinkD = 0xff4f9a, neck = 0xff8fb8, leg = 0xf0609a, rib = 0xfff0f6, Y0 = 1.35;
    // skärmen = kroppen
    b.cone(0.95, 0.5, pink, [0, Y0, 0], [0, 0, 0], 8);
    b.cone(0.92, 0.14, pinkD, [0, Y0 - 0.31, 0], [PI, 0, 0], 8);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * PI * 2, rim = [Math.sin(a) * 0.96, Y0 - 0.25, Math.cos(a) * 0.96];
      link(b, [0, Y0 + 0.25, 0], rim, 0.018, 0.018, rib, 4); b.sph(0.04, rib, rim);
    }
    // stjärtfjädrar
    for (const x of [-0.14, 0, 0.14]) link(b, [x, Y0 - 0.15, -0.65], [x * 1.6, Y0 + 0.02, -1.12], 0.1, 0.0, pinkD, 5);
    // halsen = handtagets krok
    b.cyl(0.06, 0.08, 0.08, 0xc8c8d0, [0, Y0 + 0.28, 0]);
    const P = [[0, Y0 + 0.28, 0], [0, Y0 + 0.7, 0]];
    for (let i = 1; i <= 6; i++) { const t = i / 6 * PI; P.push([0, Y0 + 0.7 + 0.2 * Math.sin(t), 0.2 - 0.2 * Math.cos(t)]); }
    P.push([0, Y0 + 0.62, 0.43]);
    for (let i = 0; i < P.length - 1; i++) { link(b, P[i], P[i + 1], 0.065, 0.065, neck, 6); b.sph(0.065, neck, P[i + 1]); }
    // huvudet
    const H = [0, Y0 + 0.6, 0.5];
    b.sph(0.19, neck, H);
    b.eye(-0.1, H[1] + 0.07, H[2] + 0.12, 0.11).eye(0.1, H[1] + 0.07, H[2] + 0.12, 0.11);
    link(b, [0, H[1] - 0.07, H[2] + 0.13], [0, H[1] - 0.16, H[2] + 0.32], 0.075, 0.045, 0xfff4f0, 6);
    link(b, [0, H[1] - 0.16, H[2] + 0.32], [0, H[1] - 0.3, H[2] + 0.35], 0.045, 0.0, D, 6);
    // långa ben med knä bakåt
    b.cyl(0.04, 0.04, 0.12, 0xc8c8d0, [0, Y0 - 0.32, 0]);
    for (const s of [-1, 1]) {
      const k = [s * 0.12, 0.55, -0.12];
      link(b, [s * 0.06, Y0 - 0.36, 0], k, 0.03, 0.03, leg, 5); b.sph(0.045, leg, k);
      link(b, k, [s * 0.14, 0.04, 0.02], 0.03, 0.025, leg, 5);
      b.cyl(0.13, 0.13, 0.03, leg, [s * 0.14, 0.02, 0.1], [0, 0, 0], 3);
    }
    return b.done();
  },
};
