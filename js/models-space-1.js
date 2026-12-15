// Månbasens brainrots, del 1 (1.1). Samma byggare som js/models.js.
import * as THREE from 'three';
import { B, PI } from './builder.js';

const INK = 0x2b1240;   // mörka detaljer
// rotation som vrider +y mot riktningen (dx, dy, dz) (Euler XYZ)
const aim = (dx, dy, dz) => { const l = Math.hypot(dx, dy, dz) || 1; return [Math.atan2(dz, dy), 0, -Math.asin(dx / l)]; };
// cylinder från p till q (radie r0 vid p, r1 vid q)
function stick(b, p, q, r0, c, r1 = r0, seg = 6) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  b.cyl(r1, r0, Math.hypot(...d), c, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], aim(...d), seg);
}
// kon som växer ut från base i riktningen dir
function spike(b, base, dir, rad, h, c, seg = 6, s) {
  const l = Math.hypot(...dir), u = dir.map((v) => v / l);
  b.cone(rad, h, c, [base[0] + u[0] * h / 2, base[1] + u[1] * h / 2, base[2] + u[2] * h / 2], aim(...dir), seg, s);
}
// öga som tittar åt riktningen d
function eyeDir(b, x, y, z, s, d) {
  const l = Math.hypot(...d), u = d.map((v) => v / l);
  b.sph(s, 0xffffff, [x, y, z]);
  b.sph(s * 0.55, 0x1a1020, [x + u[0] * s * 0.62, y + u[1] * s * 0.62, z + u[2] * s * 0.62]);
  b.sph(s * 0.16, 0xffffff, [x + u[0] * s * 0.95 + s * 0.12, y + u[1] * s * 0.95 + s * 0.22, z + u[2] * s * 0.95]);
}
const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
// femuddig stjärna mot +z
function star(b, p, s, c = 0xffe14d) {
  b.sph(s * 0.3, c, p, [1, 1, 0.5]);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; b.cone(s * 0.2, s * 0.5, c, [p[0] - Math.sin(a) * s * 0.35, p[1] + Math.cos(a) * s * 0.35, p[2]], [0, 0, a], 4, [1, 1, 0.45]); }
}
// solpanel längs benet p→q (u = utåt, v = y) på sidan s, hänger åt höger om riktningen; rutnät ovanpå
function panel(b, s, p, q, w, z, c, g, edge) {
  const du = q[0] - p[0], dv = q[1] - p[1], L = Math.hypot(du, dv), eu = du / L, ev = dv / L;
  const at = (a, k) => [s * (p[0] + eu * a + ev * k), p[1] + ev * a - eu * k, z], ang = s * Math.atan2(dv, du);
  b.box(L, w, 0.03, c, at(L / 2, w / 2), [0, 0, ang]);
  b.box(L, 0.02, 0.045, g, at(L / 2, w / 2), [0, 0, ang]);
  for (const t of [0.25, 0.5, 0.75]) b.box(0.02, w, 0.045, g, at(L * t, w / 2), [0, 0, ang]);
  b.box(L, 0.035, 0.05, edge, at(L / 2, w), [0, 0, ang]);
}
const HALF = new THREE.CylinderGeometry(1, 1, 1, 14, 1, false, -PI / 2, PI);   // halv cylinder (övre halvan efter vridning)

export const SPACE1 = {
  rocket() {      // Razzetto Riccio – liten raket som är en igelkott: taggar på ryggen och fenorna, ansiktet i ventilen
    const b = new B(), wht = 0xf4f5fb, red = 0xe8343a, sil = 0xb8c2d2, br = 0x6e4428, brL = 0x9a6438, tip = 0xf3dcaa, cream = 0xf6dcb0, glass = 0x8fe0ff, f1 = 0xff5a1a, f2 = 0xffa020, f3 = 0xfff27a, pink = 0xff8aa8;
    // eldpuffen
    b.sph(0.24, f1, [0, 0.36, 0]).sph(0.15, f3, [0, 0.13, 0]);
    for (let k = 0; k < 6; k++) { const a = k * PI / 3; b.sph(0.12, k % 2 ? f2 : f1, [Math.sin(a) * 0.2, 0.2, Math.cos(a) * 0.2]); b.sph(0.06, f3, [Math.sin(a + 0.5) * 0.33, 0.1, Math.cos(a + 0.5) * 0.33]); }
    // kroppen
    b.cyl(0.2, 0.28, 0.16, sil, [0, 0.6, 0], undefined, 10);
    b.cyl(0.46, 0.42, 1.02, wht, [0, 1.19, 0], undefined, 12).cyl(0.445, 0.445, 0.12, red, [0, 0.76, 0], undefined, 12);
    b.cyl(0.48, 0.48, 0.07, sil, [0, 1.7, 0], undefined, 12).cone(0.47, 0.68, red, [0, 2.07, 0], undefined, 12).sph(0.07, sil, [0, 2.43, 0]);
    // fenor: röda trekanter med taggspets
    for (const a of [0.8, -0.8, 2.35, -2.35]) {
      const sa = Math.sin(a), ca = Math.cos(a);
      b.cyl(0.32, 0.32, 0.06, red, [sa * 0.55, 0.74, ca * 0.55], [PI / 2, a + PI / 2, 0], 3, [1, 1, 1.3], 'YXZ');
      spike(b, [sa * 0.8, 0.86, ca * 0.8], [sa, -0.5, ca], 0.06, 0.26, br, 5);
    }
    // ventilen med igelkottsansiktet
    const fy = 1.22;
    b.cyl(0.29, 0.29, 0.06, glass, [0, fy, 0.41], [PI / 2, 0, 0], 12).tor(0.3, 0.055, sil, [0, fy, 0.43]);
    b.sph(0.24, cream, [0, fy - 0.03, 0.45], [1, 0.9, 0.45]);
    for (const s of [-1, 1]) {
      b.eye(s * 0.1, fy + 0.05, 0.53, 0.085).sph(0.045, pink, [s * 0.17, fy - 0.09, 0.54], [1.2, 0.7, 0.5]);
      b.sph(0.075, brL, [s * 0.21, fy + 0.31, 0.37], [1, 1, 0.6]).sph(0.04, 0xff9ab8, [s * 0.21, fy + 0.31, 0.41], [1, 1, 0.5]);
      b.sph(0.09, brL, [s * 0.46, 1.04, 0.16], [0.8, 1, 1]).sph(0.05, cream, [s * 0.5, 1.0, 0.22]);
    }
    spike(b, [0, fy - 0.07, 0.5], [0, -0.1, 1], 0.085, 0.22, cream, 7);
    b.sph(0.045, INK, [0, fy - 0.09, 0.72]).box(0.1, 0.02, 0.02, INK, [0, fy - 0.17, 0.53]);
    for (const x of [-0.13, 0, 0.13]) spike(b, [x, fy + 0.32, 0.3], [x * 2, 0.7, -0.6], 0.06, 0.26, x ? br : brL, 5);
    // taggarna på ryggen
    for (let r = 0; r < 7; r++) {
      const y = 0.86 + r * 0.17, R = y < 1.7 ? 0.44 : 0.47 * (2.41 - y) / 0.68, L = 0.16 + R * 0.45;
      for (let a = 1.7 + (r % 2) * 0.16; a < 4.6; a += 0.32) {
        const d = [Math.sin(a), -0.5, Math.cos(a)], l = Math.hypot(...d), base = [Math.sin(a) * R * 0.9, y, Math.cos(a) * R * 0.9];
        spike(b, base, d, 0.075, L * 0.7, (r + Math.round(a * 3)) % 2 ? br : brL, 5);
        spike(b, add(base, d, L * 0.68 / l), d, 0.03, L * 0.3, tip, 4);
      }
    }
    return b.done();
  },
  helmet() {      // Caschetto Criceto – knubbig hamster i en rund astronauthjälm
    const b = new B(), wht = 0xf4f5fb, suitD = 0xc8cede, sil = 0xb8c2d2, glass = 0x9fdcff, glassL = 0xe2f6ff, ham = 0xeb9a48, hamL = 0xfff1dc, pink = 0xff9ab8, boot = 0x5a6070, or = 0xff8a2a, cyan = 0x3fd8ff, red = 0xff4a5a, yel = 0xffd84a;
    for (const s of [-1, 1]) {
      b.cyl(0.13, 0.14, 0.24, wht, [s * 0.2, 0.3, 0], undefined, 8).cyl(0.15, 0.15, 0.06, or, [s * 0.2, 0.2, 0], undefined, 8);
      b.box(0.26, 0.16, 0.36, boot, [s * 0.2, 0.08, 0.04]).sph(0.13, boot, [s * 0.2, 0.1, 0.2], [1, 0.75, 1]);
      stick(b, [s * 0.32, 0.86, 0], [s * 0.55, 0.58, 0.12], 0.1, wht, 0.09);
      b.cyl(0.11, 0.11, 0.05, or, [s * 0.55, 0.58, 0.12], aim(s * 0.23, -0.28, 0.12)).sph(0.12, or, [s * 0.58, 0.51, 0.15]);
    }
    // dräkten
    b.sph(0.42, wht, [0, 0.66, 0], [1, 0.85, 0.85]);
    b.tor(0.4, 0.04, or, [0, 0.55, 0], [PI / 2, 0, 0], [1, 0.85, 1]);
    b.box(0.3, 0.2, 0.06, suitD, [0, 0.74, 0.33]).box(0.12, 0.06, 0.02, cyan, [0, 0.8, 0.365]);
    for (const [x, c] of [[-0.08, red], [0, yel], [0.08, cyan]]) b.sph(0.03, c, [x, 0.69, 0.37]);
    b.box(0.5, 0.5, 0.22, sil, [0, 0.76, -0.34]);
    for (const s of [-1, 1]) b.cyl(0.08, 0.08, 0.46, or, [s * 0.14, 0.78, -0.48], undefined, 8);
    // kragen
    b.cyl(0.36, 0.42, 0.14, sil, [0, 1.0, 0], undefined, 14).tor(0.4, 0.05, suitD, [0, 1.07, 0], [PI / 2, 0, 0]);
    // glasbubblan: blå bakvägg, ljus kant och glansstreck framför
    const hy = 1.52;
    b.sph(0.6, glass, [0, hy, -0.12], [1, 0.98, 0.72]);
    b.tor(0.58, 0.035, glassL, [0, hy, 0.04]);
    b.sph(0.07, 0xffffff, [-0.36, hy + 0.32, 0.12], [0.55, 1.7, 0.5], [0, 0, 0.75]).sph(0.04, 0xffffff, [-0.45, hy + 0.12, 0.1], [0.6, 1.4, 0.5], [0, 0, 0.3]);
    stick(b, [0.3, hy + 0.46, -0.15], [0.38, hy + 0.8, -0.2], 0.02, sil);
    b.sph(0.06, red, [0.38, hy + 0.82, -0.2]);
    // hamstern
    b.sph(0.36, ham, [0, hy - 0.04, 0.1], [1.12, 0.95, 0.95]).sph(0.26, hamL, [0, hy - 0.13, 0.22], [1.15, 0.8, 0.75]);
    for (const s of [-1, 1]) {
      b.sph(0.17, hamL, [s * 0.24, hy - 0.14, 0.26]).sph(0.06, pink, [s * 0.27, hy - 0.08, 0.41], [1.2, 0.7, 0.5]);
      b.eye(s * 0.14, hy + 0.07, 0.38, 0.1);
      b.sph(0.11, ham, [s * 0.27, hy + 0.28, 0.06], [1, 1, 0.55]).sph(0.065, pink, [s * 0.27, hy + 0.28, 0.11], [1, 1, 0.4]);
      b.sph(0.07, hamL, [s * 0.13, hy - 0.34, 0.36], [1, 0.8, 0.8]);
    }
    b.sph(0.045, pink, [0, hy - 0.04, 0.46], [1.3, 0.9, 0.8]).box(0.08, 0.08, 0.02, 0xffffff, [0, hy - 0.18, 0.4]).box(0.01, 0.08, 0.025, INK, [0, hy - 0.18, 0.4]);
    return b.done();
  },
  satellite() {   // Satellino Pipistrello – satellit som är en fladdermus: solpanelerna är vingarna
    const b = new B(), sil = 0xc4ccd8, silD = 0x8a94a4, gold = 0xf5c542, goldD = 0xd8962a, fur = 0x6a4a9a, furD = 0x4a2a6a, pnl = 0x2a5adf, grid = 0x9ac4ff, pink = 0xff8ab8, red = 0xff3a5a;
    const cy = 1.0;
    b.box(0.66, 0.62, 0.6, sil, [0, cy, 0]);
    b.box(0.68, 0.16, 0.62, gold, [0, cy - 0.2, 0]).box(0.685, 0.035, 0.625, goldD, [0, cy - 0.11, 0]);
    b.box(0.4, 0.3, 0.02, silD, [0, cy + 0.04, -0.31]);
    for (const x of [-0.29, 0.29]) for (const y of [cy + 0.27, cy - 0.27]) b.sph(0.03, silD, [x, y, 0.3]);
    // fladdermusansiktet
    b.sph(0.3, fur, [0, cy + 0.04, 0.28], [1.05, 0.95, 0.3]);
    for (const s of [-1, 1]) {
      b.eye(s * 0.13, cy + 0.1, 0.34, 0.11).box(0.14, 0.035, 0.03, INK, [s * 0.13, cy + 0.25, 0.36], [0, 0, s * 0.3]);
      b.sph(0.022, INK, [s * 0.035, cy - 0.02, 0.41]);
      b.cone(0.035, 0.1, 0xffffff, [s * 0.07, cy - 0.17, 0.37], [PI, 0, 0], 4);
      b.cone(0.15, 0.42, fur, [s * 0.24, cy + 0.5, 0.02], [0, 0, -s * 0.3], 4).cone(0.08, 0.28, pink, [s * 0.245, cy + 0.47, 0.08], [0, 0, -s * 0.3], 4, [1, 1, 0.4]);
    }
    b.sph(0.07, pink, [0, cy - 0.02, 0.37], [1.4, 0.9, 0.6]).box(0.2, 0.025, 0.02, INK, [0, cy - 0.11, 0.37]);
    // parabolen och antennen
    stick(b, [0, cy + 0.31, -0.15], [0, cy + 0.42, -0.15], 0.04, silD);
    b.cyl(0.2, 0.03, 0.1, sil, [0, cy + 0.48, -0.15], [-0.5, 0, 0], 12).cyl(0.17, 0.17, 0.01, silD, [0, cy + 0.525, -0.17], [-0.5, 0, 0], 12);
    stick(b, [0, cy + 0.5, -0.16], [0, cy + 0.72, -0.28], 0.015, silD);
    b.sph(0.045, red, [0, cy + 0.73, -0.29]);
    // vingarna = solpaneler på fladdermusfingrar
    const S = [0.3, cy + 0.14], W = [0.72, cy + 0.52], T = [[1.3, cy + 0.48], [1.26, cy + 0.04], [0.92, cy - 0.24]];
    for (const s of [-1, 1]) {
      panel(b, s, S, W, 0.26, -0.05, pnl, grid, furD);
      T.forEach((t, i) => panel(b, s, W, t, 0.3 - i * 0.02, -0.05 - (i + 1) * 0.004, pnl, grid, furD));
      const P3 = (p, z = -0.05) => [s * p[0], p[1], z];
      stick(b, P3(S), P3(W), 0.045, furD);
      for (const t of T) { stick(b, P3(W), P3(t), 0.035, furD, 0.025); b.sph(0.04, furD, P3(t)); }
      b.sph(0.07, furD, P3(W));
      spike(b, P3(W), [s * -0.3, 1, 0], 0.04, 0.16, 0xfff4e0, 4);
      // ben och klor
      stick(b, [s * 0.15, cy - 0.3, 0], [s * 0.18, 0.12, 0.05], 0.04, furD);
      b.sph(0.08, furD, [s * 0.18, 0.08, 0.08], [1, 0.6, 1.2]);
      for (const k of [-1, 0, 1]) spike(b, [s * 0.18 + k * 0.04, 0.05, 0.15], [k * 0.3, -0.1, 1], 0.02, 0.09, 0xfff4e0, 4);
    }
    return b.done();
  },
  meteor() {      // Meteorino Marmotta – knölig meteorsten med en murmeldjursfjäs och lågsvans
    const b = new B(), rock = 0x8c8698, rockD = 0x5e586e, rockL = 0xaaa4b8, lava = 0xff6a1a, mar = 0xb47a44, marD = 0x8a5a30, cream = 0xf6e0b8, f1 = 0xe8241a, f2 = 0xff7a1a, f3 = 0xffd23a, f4 = 0xfff6a8;
    // lågsvansen bakåt-uppåt
    const t = [0, 0.9, -0.8], tl = Math.hypot(...t), tu = t.map((v) => v / tl), e2 = [0, 0.664, 0.747], Bk = [0, 0.85, -0.42];
    for (let k = 0; k < 8; k++) {
      const f = k / 8 * PI * 2, perp = [Math.cos(f), Math.sin(f) * e2[1], Math.sin(f) * e2[2]];
      spike(b, add(Bk, perp, 0.32), add(tu, perp, 0.3), 0.22, 0.85 + 0.3 * ((k * 5) % 3) / 2, k % 2 ? f2 : f1, 6);
    }
    for (let k = 0; k < 6; k++) {
      const f = k / 6 * PI * 2 + 0.4, perp = [Math.cos(f), Math.sin(f) * e2[1], Math.sin(f) * e2[2]];
      spike(b, add(add(Bk, perp, 0.18), e2, 0.12), add(tu, perp, 0.2), 0.15, 0.62 + 0.18 * (k % 2), k % 2 ? f3 : f2, 6);
    }
    spike(b, add(Bk, e2, 0.22), tu, 0.14, 0.55, f4, 6);
    for (const [k, x] of [[1.2, 0.3], [1.45, -0.35], [1.6, 0.1], [1.0, -0.1]]) b.sph(0.05, k > 2 ? f4 : f3, add(add(Bk, tu, k), [x, 0.1, 0]));
    // stenen
    b.sph(0.6, rock, [0, 0.6, -0.08], [1.08, 0.95, 1]);
    for (const [x, y, z, r, c] of [[0.42, 0.82, -0.22, 0.28, rockL], [-0.45, 0.72, -0.12, 0.3, rock], [0.12, 1.02, -0.3, 0.3, rock], [-0.25, 0.98, -0.02, 0.24, rockL], [0.45, 0.32, 0.05, 0.26, rockD], [-0.38, 0.28, 0.12, 0.25, rockD], [0, 0.3, -0.5, 0.3, rockD], [0.36, 0.6, 0.3, 0.2, rock], [-0.36, 0.62, 0.34, 0.2, rockL]]) b.sph(r, c, [x, y, z]);
    for (const [x, y, z] of [[0.58, 0.85, -0.1], [-0.2, 1.22, -0.3], [-0.62, 0.55, 0.02], [0.3, 1.2, 0.05]]) b.sph(0.08, rockD, [x, y, z], [1, 0.8, 1]).sph(0.05, 0x46405a, [x * 1.04, y + 0.03, z * 1.04]);
    for (const [p, r] of [[[0.55, 0.45, -0.05], [0, 0, 0.6]], [[-0.55, 0.4, -0.2], [0, 0.4, -0.5]], [[0.2, 1.12, -0.45], [0.5, 0, 0]]]) b.box(0.24, 0.035, 0.035, lava, p, r);
    // murmeldjuret
    b.sph(0.37, mar, [0, 0.82, 0.5], [1.08, 0.95, 0.85]);
    b.sph(0.17, cream, [0, 0.72, 0.76], [1.25, 0.85, 0.7]).sph(0.055, 0x4a2a1a, [0, 0.8, 0.88], [1.3, 0.9, 0.8]);
    b.box(0.1, 0.11, 0.03, 0xffffff, [0, 0.6, 0.84]).box(0.01, 0.11, 0.035, INK, [0, 0.6, 0.84]);
    for (const s of [-1, 1]) {
      b.eye(s * 0.16, 0.95, 0.74, 0.12).sph(0.055, 0xff8aa8, [s * 0.26, 0.76, 0.74], [1.2, 0.7, 0.5]);
      b.sph(0.09, marD, [s * 0.29, 1.1, 0.44], [1, 0.9, 0.6]).sph(0.05, 0xe8a8a0, [s * 0.29, 1.1, 0.49], [1, 0.9, 0.5]);
      b.sph(0.1, mar, [s * 0.26, 0.42, 0.62], [1, 0.7, 1.1]);
      for (const k of [-1, 0, 1]) spike(b, [s * 0.26 + k * 0.05, 0.4, 0.71], [0, -0.3, 1], 0.02, 0.08, 0xfff4e0, 4);
    }
    return b.done();
  },
  ufo() {         // Discovolo Ranocchio – grönt flygande tefat som är en groda: ögon på kupolen, grodben som landningsben
    const b = new B(), g = 0x5ccf4a, gD = 0x3a9a3a, gL = 0xa8f07a, belly = 0xe8f4a0, glass = 0xbff0ff, sil = 0xb8c2d2, pink = 0xff6aa0, beam = 0x7af0ff;
    const cy = 0.82, LC = [0xff4a5a, 0xffd84a, 0x3fd8ff, 0xd85aff];
    b.cyl(1.05, 0.5, 0.24, belly, [0, cy - 0.12, 0], undefined, 16).cyl(0.62, 1.05, 0.22, g, [0, cy + 0.11, 0], undefined, 16);
    b.cyl(1.09, 1.09, 0.06, gD, [0, cy, 0], undefined, 16);
    for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; b.sph(0.065, LC[k % 4], [Math.sin(a) * 1.1, cy, Math.cos(a) * 1.1]); }
    b.cyl(0.3, 0.3, 0.05, beam, [0, cy - 0.26, 0], undefined, 12).tor(0.38, 0.03, sil, [0, cy - 0.25, 0], [PI / 2, 0, 0]);
    for (const [a, r] of [[1.2, 0.8], [2.2, 0.75], [3.4, 0.8], [4.4, 0.72], [5.3, 0.82], [2.8, 0.7]]) b.sph(0.08, gD, [Math.sin(a) * r, cy + 0.15 - (r - 0.7) * 0.5, Math.cos(a) * r], [1, 0.35, 1]);
    // munnen och tungan på tefatets framsida
    for (let i = 0; i <= 10; i++) { const a = -0.75 + i * 0.15; b.sph(0.03, INK, [Math.sin(a) * 0.86, cy + 0.09 + 0.05 * (a / 0.75) ** 2, Math.cos(a) * 0.86]); }
    stick(b, [0, cy + 0.08, 0.86], [0, cy - 0.04, 1.12], 0.06, pink);
    b.sph(0.08, pink, [0, cy - 0.06, 1.15], [1.2, 0.6, 1]);
    for (const s of [-1, 1]) b.sph(0.07, 0xff9ab8, [s * 0.55, cy + 0.14, 0.68], [1.2, 0.5, 0.7]);
    // glaskupolen med grodögon
    b.sph(0.52, glass, [0, cy + 0.22, 0], [1, 0.85, 1]);
    b.sph(0.06, 0xffffff, [-0.28, cy + 0.46, 0.3], [0.6, 1.5, 0.5], [0, 0, 0.7]);
    for (const s of [-1, 1]) {
      b.sph(0.2, g, [s * 0.25, cy + 0.62, 0.12]).tor(0.16, 0.04, gD, [s * 0.25, cy + 0.67, 0.22], [-0.3, 0, 0]);
      eyeDir(b, s * 0.25, cy + 0.67, 0.2, 0.16, [s * 0.25, 0.35, 1]);
      b.sph(0.025, gD, [s * 0.07, cy + 0.42, 0.46]);
    }
    // grodbenen
    for (const a of [0.7, -0.7, 2.45, -2.45]) {
      const sa = Math.sin(a), ca = Math.cos(a), hip = [sa * 0.45, cy - 0.2, ca * 0.45], knee = [sa * 1.0, cy - 0.16, ca * 1.0], ank = [sa * 0.9, 0.1, ca * 0.9];
      stick(b, hip, knee, 0.11, g, 0.09); b.sph(0.1, g, knee);
      stick(b, knee, ank, 0.075, gL, 0.06); b.sph(0.06, gL, ank);
      b.cyl(0.18, 0.18, 0.03, gD, [ank[0] + sa * 0.11, 0.03, ank[2] + ca * 0.11], [0, a + PI, 0], 3);
      for (const t of [-0.45, 0, 0.45]) { const tp = [ank[0] + Math.sin(a + t) * 0.24, 0.05, ank[2] + Math.cos(a + t) * 0.24]; stick(b, ank, tp, 0.035, g); b.sph(0.055, gL, tp); }
    }
    return b.done();
  },
  telescope() {   // Telescopio Struzzo – teleskop som är en struts: tuben är halsen, objektivet huvudet, stativet benen
    const b = new B(), blk = 0x34304a, blkL = 0x4e4870, wht = 0xfafafa, leg = 0xf0a8a0, legD = 0xd88a84, navy = 0x2f4ab0, sil = 0xc4ccd8, brass = 0xf0b840, lens = 0x8fe8ff, beak = 0xffb070;
    // benen (+ ett tredje stativben bakom)
    for (const s of [-1, 1]) {
      const hip = [s * 0.2, 0.92, -0.12], knee = [s * 0.24, 0.5, -0.26], foot = [s * 0.24, 0.07, -0.02];
      b.sph(0.18, blk, [s * 0.21, 0.98, -0.1], [1, 1.2, 1]);
      stick(b, hip, knee, 0.06, leg, 0.05); stick(b, knee, foot, 0.05, leg, 0.045);
      b.sph(0.075, brass, knee).cyl(0.07, 0.07, 0.06, brass, [s * 0.24, 0.2, -0.06], aim(0, 1, -0.5), 8);
      stick(b, [s * 0.24, 0.05, -0.04], [s * 0.25, 0.045, 0.24], 0.055, legD, 0.035); b.sph(0.03, INK, [s * 0.25, 0.04, 0.26]);
      stick(b, [s * 0.24, 0.04, -0.02], [s * 0.36, 0.035, 0.15], 0.035, legD, 0.025);
    }
    stick(b, [0, 0.95, -0.45], [0, 0.04, -0.85], 0.045, brass, 0.035); b.sph(0.06, INK, [0, 0.04, -0.86], [1, 0.6, 1]);
    // fjäderkroppen
    b.sph(0.5, blk, [0, 1.2, -0.15], [1, 0.8, 1.2]);
    for (const [x, y, z] of [[0.2, 1.48, -0.1], [-0.22, 1.45, -0.25], [0, 1.5, -0.42], [0.3, 1.3, -0.45], [-0.32, 1.32, 0.05]]) b.sph(0.14, blkL, [x, y, z], [1, 0.6, 1]);
    for (const s of [-1, 1]) {
      b.sph(0.2, wht, [s * 0.46, 1.2, -0.25], [0.45, 0.7, 1.3], [0.25, 0, 0]).sph(0.14, wht, [s * 0.47, 1.1, -0.48], [0.45, 0.7, 1.2], [0.5, 0, 0]);
    }
    for (const x of [-0.24, -0.08, 0.08, 0.24]) { spike(b, [x, 1.3, -0.62], [x * 1.6, 1, -0.7], 0.1, 0.5, wht, 6); b.sph(0.08, wht, add([x, 1.3, -0.62], [x * 1.6 / 1.3, 0.77, -0.54], 0.55)); }
    // halsen = tuben
    const N0 = [0, 1.36, 0.18], N1 = [0, 2.42, 0.4], dn = [0, 1.06, 0.22].map((v) => v / Math.hypot(1.06, 0.22));
    stick(b, N0, N1, 0.11, navy, 0.13, 10);
    for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; b.sph(0.1, blkL, [Math.sin(a) * 0.16, 1.36, 0.16 + Math.cos(a) * 0.16]); }
    for (const tt of [0.4, 0.75]) { const p = lerp(N0, N1, tt); stick(b, add(p, dn, -0.04), add(p, dn, 0.04), 0.15, brass, 0.15, 10); }
    stick(b, lerp(N0, N1, 0.3), add(lerp(N0, N1, 0.3), [0, 0.12, -0.3]), 0.045, sil, 0.045, 8); b.sph(0.05, INK, add(lerp(N0, N1, 0.3), [0, 0.13, -0.32]));
    b.sph(0.05, brass, add(lerp(N0, N1, 0.55), [0.14, 0, 0])).sph(0.05, brass, add(lerp(N0, N1, 0.55), [-0.14, 0, 0]));
    // huvudet = objektivet, med sökarkikare, ögon och näbb
    const hv = [0, 0.2, 1], hl = Math.hypot(...hv), h = hv.map((v) => v / hl), up = [0, 0.981, -0.196], H0 = [0, 2.44, 0.42], H1 = add(H0, h, 0.42);
    b.sph(0.15, navy, H0);
    stick(b, H0, H1, 0.17, navy, 0.21, 12);
    stick(b, add(H1, h, -0.06), add(H1, h, 0.015), 0.225, brass, 0.225, 12);
    stick(b, H1, add(H1, h, 0.03), 0.175, lens, 0.175, 12);
    b.sph(0.05, 0xffffff, add(add(H1, h, 0.04), [-0.07, 0.07, 0]), [1, 1, 0.4]);
    stick(b, add(add(H0, up, 0.27), h, -0.05), add(add(H0, up, 0.27), h, 0.3), 0.045, wht, 0.05, 8);
    for (const s of [-1, 1]) {
      const E = add(add(add(H0, h, 0.18), up, 0.08), [s * 0.18, 0, 0]);
      eyeDir(b, E[0], E[1], E[2], 0.12, [s * 0.6, 0.15, 1]);
      for (const k of [-1, 0, 1]) b.box(0.015, 0.08, 0.015, INK, add(E, [s * 0.03 + k * 0.035, 0.12, -0.02]), [0, 0, -k * 0.4 - s * 0.2]);
    }
    b.sph(0.13, beak, add(add(H0, h, 0.5), up, -0.17), [1.1, 0.4, 1.7], [-0.2, 0, 0]);
    b.box(0.2, 0.015, 0.02, 0xd8784a, add(add(H0, h, 0.6), up, -0.17), [-0.2, 0, 0]);
    b.sph(0.08, blkL, add(add(H0, up, 0.15), h, -0.12)).sph(0.06, blkL, add(add(H0, up, 0.2), h, -0.02));
    return b.done();
  },
  spacesuit() {   // Tutaspazio Tricheco – valross i vit rymddräkt med ryggsäck, betar, mustasch och flagga
    const b = new B(), wht = 0xf4f5fb, suitD = 0xc8cede, sil = 0xb8c2d2, wal = 0xb87a5c, walD = 0x8a5a42, muz = 0xf2d2b0, stache = 0x6e4a36, ivory = 0xfff6dc, or = 0xff8a2a, cyan = 0x3fd8ff, red = 0xff4a5a, yel = 0xffd84a, boot = 0x5a6070;
    for (const s of [-1, 1]) b.sph(0.2, boot, [s * 0.28, 0.08, 0.12], [1, 0.45, 1.4]).cyl(0.16, 0.17, 0.22, wht, [s * 0.28, 0.24, 0], undefined, 8);
    // dräkten
    b.sph(0.6, wht, [0, 0.78, 0], [1.12, 1, 1]);
    b.tor(0.555, 0.045, or, [0, 0.55, 0], [PI / 2, 0, 0], [1.12, 1, 1]);
    b.box(0.36, 0.24, 0.08, suitD, [0, 0.92, 0.56]).box(0.14, 0.07, 0.02, cyan, [-0.07, 0.96, 0.605]);
    for (const [x, y, c] of [[0.09, 0.97, red], [0.09, 0.87, yel], [-0.07, 0.86, or]]) b.sph(0.03, c, [x, y, 0.61]);
    // ryggsäck med tuber och antenn
    b.box(0.72, 0.78, 0.3, sil, [0, 0.92, -0.66]);
    for (const s of [-1, 1]) b.cyl(0.12, 0.12, 0.66, cyan, [s * 0.2, 0.94, -0.86], undefined, 8).sph(0.12, wht, [s * 0.2, 1.27, -0.86], [1, 0.5, 1]);
    stick(b, [-0.26, 1.3, -0.7], [-0.3, 1.95, -0.75], 0.02, sil); b.sph(0.06, red, [-0.3, 1.97, -0.75]);
    // kragen
    b.cyl(0.38, 0.44, 0.12, sil, [0, 1.36, 0.02], undefined, 14).tor(0.41, 0.045, suitD, [0, 1.42, 0.02], [PI / 2, 0, 0]);
    // valrosshuvudet
    const hy = 1.7;
    b.sph(0.42, wal, [0, hy, 0.02], [1.12, 0.92, 1]);
    for (const s of [-1, 1]) {
      b.sph(0.19, muz, [s * 0.14, hy - 0.15, 0.36], [1, 0.9, 0.9]);
      for (const [x, y] of [[0.1, -0.2], [0.18, -0.17], [0.13, -0.26], [0.21, -0.24]]) b.sph(0.02, walD, [s * x, hy + y, 0.53]);
      b.sph(0.16, stache, [s * 0.15, hy - 0.07, 0.44], [1.3, 0.5, 0.75], [0, 0, -s * 0.25]);
      spike(b, [s * 0.1, hy - 0.27, 0.44], [s * 0.08, -1, 0.32], 0.055, 0.48, ivory, 6);
      b.eye(s * 0.18, hy + 0.14, 0.33, 0.1).box(0.13, 0.035, 0.03, walD, [s * 0.18, hy + 0.27, 0.35], [0, 0, s * 0.25]);
      b.sph(0.06, 0xff9ab0, [s * 0.32, hy, 0.3], [1.2, 0.7, 0.5]);
    }
    b.sph(0.07, INK, [0, hy - 0.01, 0.48], [1.3, 0.8, 0.8]);
    // armar med fenor; höger fena håller flaggan
    stick(b, [-0.55, 1.05, 0.05], [-0.8, 0.72, 0.2], 0.13, wht, 0.12); b.sph(0.12, or, [-0.81, 0.71, 0.21]).sph(0.15, wal, [-0.86, 0.6, 0.24], [0.6, 1.1, 1]);
    stick(b, [0.55, 1.05, 0.05], [0.74, 0.82, 0.26], 0.13, wht, 0.12); b.sph(0.12, or, [0.75, 0.81, 0.27]).sph(0.14, wal, [0.79, 0.72, 0.3], [0.8, 1, 1]);
    stick(b, [0.8, 0.04, 0.32], [0.8, 2.0, 0.32], 0.025, sil); b.sph(0.05, yel, [0.8, 2.02, 0.32]);
    const fa = 0.6, fd = [Math.cos(fa), 0, -Math.sin(fa)];
    b.box(0.44, 0.3, 0.025, cyan, add([0.8, 1.83, 0.32], fd, 0.23), [0, fa, 0]).box(0.44, 0.06, 0.03, or, add([0.8, 1.72, 0.32], fd, 0.23), [0, fa, 0]);
    star(b, add([0.8, 1.86, 0.33], fd, 0.22), 0.14, yel);
    return b.done();
  },
  rover() {       // Roverino Armadillo – månbil som är en bältdjur: bandat skal, sex hjul, svansen är antennen
    const b = new B(), sh1 = 0xd8b088, sh2 = 0xb88e64, rim = 0xe8ecf4, dark = 0x3a3e4e, tire = 0x26262e, hub = 0x3fd8ff, sil = 0xb8c2d2, skin = 0xf0b0a0, skinD = 0xd08a80, red = 0xff3a5a, yel = 0xffe14d;
    b.box(0.84, 0.14, 1.5, dark, [0, 0.45, 0]);
    // skalet: halvcylindrar med ljusa kanter
    for (let i = 0; i < 7; i++) {
      const z = -0.66 + i * 0.22, R = 0.52 * Math.sqrt(1 - (z / 0.92) ** 2) + 0.06;
      b.add(HALF, i % 2 ? sh2 : sh1, [0, 0.52, z], [-PI / 2, 0, 0], [R, 0.22, R * 0.95]);
      if (i < 6) b.add(new THREE.TorusGeometry(R + 0.005, 0.03, 4, 12, PI), rim, [0, 0.52, z + 0.11], [0, 0, 0], [1, 0.95, 1]);
      for (const a of [-0.9, -0.3, 0.3, 0.9]) b.sph(0.035, sh2 - (i % 2) * 0x181410, [Math.sin(a) * R * 1.0, 0.52 + Math.cos(a) * R * 0.95, z]);
    }
    // huvudet fram
    b.sph(0.24, skin, [0, 0.62, 0.86], [0.95, 0.85, 1.15]).sph(0.2, sh1, [0, 0.74, 0.84], [1.05, 0.45, 1.1]);
    spike(b, [0, 0.56, 1.06], [0, -0.2, 1], 0.11, 0.28, skin, 7);
    b.sph(0.05, skinD, [0, 0.51, 1.33]);
    for (const s of [-1, 1]) {
      b.eye(s * 0.12, 0.69, 1.04, 0.1).sph(0.04, 0xff7a9a, [s * 0.18, 0.56, 1.04], [1.2, 0.7, 0.5]);
      spike(b, [s * 0.12, 0.74, 0.8], [s * 0.5, 1, -0.3], 0.06, 0.22, skin, 5);
      b.sph(0.05, yel, [s * 0.32, 0.45, 0.76]);
    }
    // hjul och boggi
    for (const s of [-1, 1]) {
      b.box(0.05, 0.06, 1.16, sil, [s * 0.46, 0.3, 0]);
      for (const z of [-0.55, 0, 0.55]) {
        b.box(0.04, 0.14, 0.04, sil, [s * 0.44, 0.38, z]);
        b.cyl(0.21, 0.21, 0.16, tire, [s * 0.56, 0.21, z], [0, 0, PI / 2], 12).cyl(0.11, 0.11, 0.18, hub, [s * 0.56, 0.21, z], [0, 0, PI / 2], 8).cyl(0.04, 0.04, 0.2, sil, [s * 0.56, 0.21, z], [0, 0, PI / 2], 6);
        for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; b.box(0.17, 0.05, 0.05, dark, [s * 0.56, 0.21 + Math.cos(a) * 0.21, z + Math.sin(a) * 0.21], [a, 0, 0]); }
      }
    }
    // svansen = antennen
    const TP = [[0, 0.55, -0.78], [0, 0.78, -0.98], [0, 1.06, -1.05], [0, 1.34, -1.0], [0, 1.58, -0.9]], TR = [0.1, 0.08, 0.065, 0.05, 0.035];
    for (let i = 0; i < 4; i++) { stick(b, TP[i], TP[i + 1], TR[i], i % 2 ? sh2 : sh1, TR[i + 1], 8); b.sph(TR[i + 1] + 0.012, rim, TP[i + 1]); }
    b.sph(0.08, red, [0, 1.64, -0.88]).sph(0.03, 0xffffff, [0.03, 1.68, -0.84]);
    return b.done();
  },
  comet() {       // Cometa Scoiattolo – ekorre på en isboll; den yviga svansen är en lysande komet
    const b = new B(), ice = 0xcff2ff, iceD = 0x9ad4f0, sq = 0xe07a30, sqD = 0xb85a22, cream = 0xfff0d8, pink = 0xff8ab0, c1 = 0x3fe0ff, c2 = 0x9af4ff, c3 = 0xffffff, c4 = 0xfff08a, c5 = 0xffc83a;
    // isbollen
    b.sph(0.52, ice, [0, 0.5, 0], [1.1, 0.95, 1.1]);
    for (const [x, y, z] of [[0.36, 0.55, 0.3], [-0.42, 0.42, 0.2], [0.1, 0.3, 0.5], [-0.2, 0.65, -0.45], [0.45, 0.4, -0.3]]) b.sph(0.15, iceD, [x, y, z], [1, 0.8, 1]);
    for (const [x, y, z] of [[0.5, 0.75, 0.1], [-0.35, 0.8, 0.35], [-0.55, 0.5, -0.15], [0.2, 0.62, -0.5]]) spike(b, [x * 0.9, y, z * 0.9], [x, 0.5, z], 0.06, 0.22, c2, 4);
    // ekorren
    b.sph(0.3, sq, [0, 1.22, -0.05], [1, 1.15, 0.9]).sph(0.22, cream, [0, 1.18, 0.12], [1, 1.2, 0.7]);
    for (const s of [-1, 1]) {
      b.sph(0.17, sq, [s * 0.22, 1.02, 0]).sph(0.09, cream, [s * 0.18, 0.97, 0.25], [0.9, 0.5, 1.5]);
      b.sph(0.07, sq, [s * 0.1, 1.33, 0.28]);
      b.sph(0.1, cream, [s * 0.15, 1.58, 0.24]).sph(0.045, pink, [s * 0.2, 1.62, 0.3], [1.2, 0.7, 0.5]);
      b.eye(s * 0.12, 1.73, 0.27, 0.1);
      b.cone(0.08, 0.24, sq, [s * 0.17, 1.96, 0], [0, 0, -s * 0.25], 5).cone(0.045, 0.15, pink, [s * 0.17, 1.95, 0.04], [0, 0, -s * 0.25], 5, [1, 1, 0.5]);
      spike(b, [s * 0.2, 2.05, 0], [s * 0.3, 1, -0.1], 0.04, 0.16, c2, 4);
    }
    b.sph(0.28, sq, [0, 1.66, 0.06]).sph(0.14, cream, [0, 1.56, 0.27], [1.2, 0.85, 0.8]);
    b.sph(0.04, pink, [0, 1.63, 0.39]).box(0.06, 0.06, 0.02, 0xffffff, [0, 1.49, 0.37]);
    star(b, [0, 1.33, 0.38], 0.2, c5);
    // svansen = kometen
    const P = [[0, 1.0, -0.3], [0.02, 1.15, -0.62], [0.04, 1.5, -0.86], [0.04, 1.92, -0.88], [0.02, 2.28, -0.7], [0, 2.46, -0.4], [0, 2.44, -0.12]], R = [0.14, 0.22, 0.3, 0.34, 0.3, 0.22, 0.14], C = [sq, c1, c1, c2, c3, c4, c5];
    b.sph(0.12, c5, P[6]);
    for (let i = 0; i < P.length - 1; i++) for (const tt of [0, 0.34, 0.67]) {
      const p = lerp(P[i], P[i + 1], tt), r = R[i] + (R[i + 1] - R[i]) * tt, c = tt > 0.5 ? C[i + 1] : C[i], j = i * 3 + tt * 3;
      b.sph(r, c, p);
      for (let k = 0; k < 3; k++) { const a = j * 1.3 + k * 2.1; b.sph(r * 0.55, c, add(p, [Math.cos(a), 0.15, Math.sin(a) * 0.8 - 0.3], r * 0.62)); }
    }
    for (const [i, L] of [[2, 0.7], [3, 0.9], [4, 0.8], [5, 0.6]]) for (const x of [-0.15, 0.15]) spike(b, add(P[i], [x, 0, -R[i] * 0.8]), [x, -0.15, -1], 0.07, L, i < 4 ? c2 : c3, 5);
    for (const p of [[0.4, 2.1, -1.1], [-0.4, 1.7, -1.2], [0.3, 2.65, -0.5], [-0.35, 2.5, -0.9], [0.45, 1.5, -0.9]]) star(b, p, 0.12, c4);
    return b.done();
  },
};
