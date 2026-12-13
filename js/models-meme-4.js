// Brainrot-memen, del 4 (0.4). Samma byggare som js/models.js.
import { B, PI } from './builder.js';

const D = 0x2b1240;   // mörka detaljer
// cylinder (eller kon om r1 = 0) från punkt p (radie r0) till punkt q (radie r1)
function link(b, p, q, r0, r1, c, seg = 6, s) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
  const rx = Math.acos(Math.max(-1, Math.min(1, d[1] / L))), ry = Math.atan2(d[0], d[2]);
  return b.cyl(r1, r0, L, c, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [rx, ry, 0], seg, s, 'YXZ');
}
// kedja av länkar genom punkterna P med radierna R, leder som kulor
function chain(b, P, R, c, seg = 6) {
  for (let i = 0; i < P.length - 1; i++) { link(b, P[i], P[i + 1], R[i], R[i + 1], c, seg); if (i < P.length - 2) b.sph(R[i + 1], c, P[i + 1]); }
}
// leende som en båge av mörka kulor
function smile(b, cx, cy, z, w, curve, r, c = D) {
  for (let i = 0; i <= 6; i++) { const t = i / 3 - 1; b.sph(r, c, [cx + t * w, cy + curve * t * t, z], [1, 1, 0.5]); }
}
// punkt på en ellipsoid (centrum c, radier r), lat/lon i radianer, lon 0 = framåt (+z)
function ell(c, r, lat, lon, k = 1) {
  const cl = Math.cos(lat);
  return [c[0] + r[0] * cl * Math.sin(lon) * k, c[1] + r[1] * Math.sin(lat) * k, c[2] + r[2] * cl * Math.cos(lon) * k];
}

const MEL = 0x4fae3a, MELD = 0x22702c, RIND = 0xeaf6c8, RED = 0xff4a5a;
// vattenmelon som ligger längs z: skivor från z0 (-1 … 1, bakre snittet) till framänden, ränder, röd snittyta bak
function melon(b, C, R, sz, sy, z0, stripes = 10, seg = 12) {
  const r = (t) => R * Math.sqrt(Math.max(0.0004, 1 - t * t)), Z = (t) => C[2] + t * R * sz, n = 8;
  for (let i = 0; i < n; i++) {
    const t0 = z0 + (1 - z0) * i / n, t1 = z0 + (1 - z0) * (i + 1) / n;
    b.cyl(r(t1), r(t0), (t1 - t0) * R * sz, MEL, [C[0], C[1], (Z(t0) + Z(t1)) / 2], [PI / 2, 0, 0], seg, [1, 1, sy]);
  }
  for (let k = 0; k < stripes; k++) {
    const P = [], RR = [];
    for (let j = 0; j <= 6; j++) {
      const t = z0 + (0.96 - z0) * j / 6, a = k / stripes * PI * 2 + 0.16 * Math.sin(t * 5 + k), rr = r(t) * 1.02;
      P.push([C[0] + Math.sin(a) * rr, C[1] + Math.cos(a) * rr * sy, Z(t)]); RR.push(0.028);
    }
    chain(b, P, RR, MELD, 4);
  }
  if (z0 > -0.98) {
    const zb = Z(z0), rb = r(z0);
    b.cyl(rb * 0.97, rb * 0.97, 0.02, RIND, [C[0], C[1], zb - 0.006], [PI / 2, 0, 0], seg, [1, 1, sy]);
    b.cyl(rb * 0.82, rb * 0.82, 0.02, RED, [C[0], C[1], zb - 0.016], [PI / 2, 0, 0], seg, [1, 1, sy]);
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + 0.3; b.sph(0.03, D, [C[0] + Math.sin(a) * rb * 0.5, C[1] + Math.cos(a) * rb * 0.5 * sy, zb - 0.03], [0.7, 1.1, 0.5], [0, 0, a]); }
    b.sph(0.03, D, [C[0], C[1], zb - 0.03], [0.7, 1.1, 0.5]);
  }
}
// melonbit (trekant, spetsen nedåt): skal överst, kärnor på båda sidor; vriden ry runt y (0 = framsidan mot +z)
function wedge(b, p, ry, r, h) {
  const cs = Math.cos(ry), sn = Math.sin(ry), at = (x, y, z) => [p[0] + x * cs + z * sn, p[1] + y, p[2] - x * sn + z * cs];
  b.cone(r, h, RED, p, [0, ry, PI], 3, [1, 1, 0.05 / r]);
  b.box(1.73 * r + 0.03, 0.06, 0.08, MEL, at(0, h / 2 + 0.04, 0), [0, ry, 0]);
  b.box(1.73 * r, 0.035, 0.07, RIND, at(0, h / 2 - 0.005, 0), [0, ry, 0]);
  for (const [x, y] of [[-0.35, 0.25], [0.35, 0.25], [0, 0.12], [-0.13, -0.1], [0.13, -0.1]]) for (const z of [-0.035, 0.035]) b.sph(0.022, D, at(x * r, y * h, z), [1, 1.3, 0.6], [0, ry, 0]);
}
// femuddig stjärna mot +z
function star(b, p, s, c = 0xffe14d) {
  b.sph(s * 0.3, c, p, [1, 1, 0.5]);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; b.cone(s * 0.2, s * 0.5, c, [p[0] - Math.sin(a) * s * 0.35, p[1] + Math.cos(a) * s * 0.35, p[2]], [0, 0, a], 4, [1, 1, 0.45]); }
}

export const MEME4 = {
  rhino() {       // Rhino Toasterino – noshörning vars kropp är en brödrost med två skivor och spak
    const b = new B(), sil = 0xc4ccd8, silD = 0x8a94a4, silL = 0xf0f4f8, crust = 0xc0782e, bread = 0xf6d89a, rh = 0x8e8aa0, rhL = 0xb4b0c4, horn = 0xf2e6c8, pink = 0xffa8b8;
    // brödrosten: rundad låda
    const C = [0, 0.66, -0.06], W = 0.66, H = 0.56, L = 0.86;
    b.box(W, H - 0.08, L - 0.08, sil, C).box(W - 0.08, H, L - 0.08, sil, C).box(W - 0.08, H - 0.08, L, sil, C);
    b.box(W + 0.04, 0.06, L + 0.04, silD, [0, 0.4, C[2]]);
    for (const s of [-1, 1]) b.box(0.012, 0.05, L - 0.2, silL, [s * (W / 2 + 0.002), 0.8, C[2]]);
    // två skivor i facken
    for (const x of [-0.14, 0.14]) {
      b.box(0.12, 0.02, L - 0.24, D, [x, C[1] + H / 2 + 0.002, C[2]]);
      b.box(0.08, 0.36, 0.56, crust, [x, 1.02, C[2]]).box(0.088, 0.3, 0.48, bread, [x, 1.0, C[2]]);
      b.sph(0.2, crust, [x, 1.19, C[2] - 0.14], [0.2, 0.32, 0.75]).sph(0.2, crust, [x, 1.19, C[2] + 0.14], [0.2, 0.32, 0.75]);
    }
    // spak och vred på högra sidan
    b.box(0.02, 0.34, 0.06, D, [W / 2 + 0.006, 0.66, -0.26]).box(0.12, 0.06, 0.1, 0x2a2a33, [W / 2 + 0.06, 0.78, -0.26]);
    b.cyl(0.07, 0.07, 0.04, 0x2a2a33, [W / 2 + 0.02, 0.6, 0.1], [0, 0, PI / 2], 8).box(0.03, 0.09, 0.02, silL, [W / 2 + 0.045, 0.62, 0.1]);
    // noshörningshuvudet fram
    const Hh = [0, 0.72, 0.52];
    b.sph(0.27, rh, Hh, [0.95, 0.9, 1.0]);
    b.sph(0.22, rh, [0, 0.62, 0.74], [0.95, 0.8, 1.0]);
    b.sph(0.18, rhL, [0, 0.54, 0.8], [1, 0.5, 0.9]);
    link(b, [0, 0.74, 0.86], [0, 1.08, 1.0], 0.1, 0.0, horn, 6);
    link(b, [0, 0.86, 0.68], [0, 1.0, 0.72], 0.065, 0.0, horn, 6);
    for (const s of [-1, 1]) {
      b.sph(0.03, D, [s * 0.07, 0.64, 0.95], [1, 0.8, 0.6]);
      b.cone(0.07, 0.16, rh, [s * 0.18, 0.98, 0.42], [-0.2, 0, -s * 0.4], 4).cone(0.04, 0.1, pink, [s * 0.18, 0.97, 0.45], [-0.2, 0, -s * 0.4], 4);
    }
    b.eye(-0.15, 0.8, 0.71, 0.085).eye(0.15, 0.8, 0.71, 0.085);
    smile(b, 0, 0.5, 0.94, 0.07, 0.025, 0.018);
    // korta ben med tånaglar
    for (const x of [-0.22, 0.22]) for (const z of [0.2, -0.32]) {
      b.cyl(0.1, 0.11, 0.4, rh, [x, 0.2, z]);
      for (const t of [-1, 0, 1]) b.sph(0.035, horn, [x + t * 0.055, 0.04, z + 0.1]);
    }
    // sladden med stickpropp som svans
    chain(b, [[0, 0.5, -0.5], [0.04, 0.3, -0.6], [0.1, 0.05, -0.66], [0.2, 0.04, -0.74]], [0.025, 0.025, 0.025, 0.025], 0x2a2a33, 5);
    b.box(0.1, 0.08, 0.12, 0x2a2a33, [0.24, 0.05, -0.8], [0, 0.6, 0]);
    for (const s of [-1, 1]) b.box(0.015, 0.02, 0.08, silL, [0.28 + s * 0.02, 0.05, -0.86], [0, 0.6, 0]);
    return b.done();
  },
  tigrrullini() { // Tigrrullini Watermellini – tiger vars kropp är en vattenmelon, röd snittyta bak
    const b = new B(), or = 0xff9a2a, orD = 0x2a1a12, wh = 0xfff6ea, pink = 0xff9ab0;
    // melonen med snittet framåt: tigern tittar ut ur den röda insidan
    const i0 = b.parts.length;
    melon(b, [0, 0.8, 0], 0.48, 1.25, 0.95, -0.5);
    for (let i = i0; i < b.parts.length; i++) b.parts[i].rotateY(PI);
    // tigerben med ränder och vita tassar
    for (const x of [-0.24, 0.24]) for (const z of [0.26, -0.22]) {
      b.cyl(0.09, 0.1, 0.56, or, [x, 0.28, z]);
      for (const y of [0.22, 0.38]) b.tor(0.095, 0.02, orD, [x, y, z], [PI / 2, 0, 0]);
      b.sph(0.11, wh, [x, 0.05, z + 0.04], [1, 0.6, 1.3]);
    }
    // tigerhuvudet (h = punkt relativt huvudets mitt)
    const H = [0, 1.08, 0.46], h = (x, y, z) => [H[0] + x, H[1] + y, H[2] + z];
    b.sph(0.3, or, H, [1.05, 0.95, 0.95]);
    b.sph(0.15, wh, h(0, -0.11, 0.24), [1.35, 0.8, 0.8]);
    b.sph(0.045, pink, h(0, -0.04, 0.34), [1.3, 0.8, 0.7]);
    smile(b, 0, H[1] - 0.16, H[2] + 0.36, 0.06, 0.025, 0.017);
    b.eye(H[0] - 0.12, H[1] + 0.06, H[2] + 0.24, 0.1).eye(H[0] + 0.12, H[1] + 0.06, H[2] + 0.24, 0.1);
    for (const x of [-0.08, 0, 0.08]) b.box(0.035, 0.13, 0.03, orD, h(x, 0.22 + (x ? 0 : 0.02), 0.19), [-0.7, 0, x * 2]);
    for (const s of [-1, 1]) {
      for (const dy of [0.05, -0.05]) b.box(0.03, 0.025, 0.14, orD, h(s * 0.3, -0.02 + dy, 0.05), [0, s * 0.5, 0]);
      b.sph(0.09, wh, h(s * 0.22, -0.12, 0.12), [1, 0.8, 0.7]);
      b.cone(0.09, 0.16, or, h(s * 0.2, 0.26, -0.06), [0, 0, -s * 0.35], 4).cone(0.05, 0.1, wh, h(s * 0.2, 0.25, -0.03), [0, 0, -s * 0.35], 4);
      b.box(0.035, 0.03, 0.18, orD, h(s * 0.1, 0.26, -0.15), [-0.3, 0, 0]);
    }
    // randig svans som går upp bakom
    const T = [[0, 1.0, -0.5], [0.05, 1.2, -0.66], [0.14, 1.42, -0.7], [0.22, 1.56, -0.6]];
    for (let i = 0; i < 3; i++) { link(b, T[i], T[i + 1], 0.06, 0.055, i % 2 ? orD : or, 6); b.sph(0.058, i % 2 ? or : orD, T[i + 1]); }
    return b.done();
  },
  gorillo() {     // Gorillo Watermellondrillo – gorilla med vattenmelon till överkropp, krokodilnos och krokodilsvans
    const b = new B(), fur = 0x3a3644, furL = 0x6a6680, skin = 0x5a5266, cr = 0x5aa83a, crD = 0x2f7a2a, crL = 0xc8dc7a, tooth = 0xffffff;
    // korta ben + fötter
    for (const s of [-1, 1]) { chain(b, [[s * 0.2, 0.55, 0], [s * 0.22, 0.12, 0.04]], [0.13, 0.11], fur); b.sph(0.13, skin, [s * 0.23, 0.06, 0.1], [1, 0.55, 1.3]); }
    // höfter + ljust bröst
    b.sph(0.38, fur, [0, 0.64, -0.02], [1.1, 0.8, 0.9]);
    b.sph(0.24, furL, [0, 0.66, 0.24], [1.2, 0.9, 0.5]);
    // vattenmelonen är överkropp och huvud
    melon(b, [0, 1.2, -0.04], 0.5, 1.0, 1.0, -0.6);
    // krokodilnosen fram
    b.sph(0.5, cr, [0, 1.12, 0.66], [0.4, 0.19, 0.6]);
    b.sph(0.5, crL, [0, 0.98, 0.62], [0.36, 0.13, 0.52]);
    b.sph(0.5, 0xd8404a, [0, 1.04, 0.6], [0.32, 0.08, 0.5]);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const z = 0.56 + i * 0.12, x = s * (0.17 - i * 0.025);
      b.cone(0.035, 0.09, tooth, [x, 1.02, z], [PI, 0, 0], 4);
      b.cone(0.03, 0.07, tooth, [x * 0.9, 1.03, z - 0.05], [0, 0, 0], 4);
    }
    for (const s of [-1, 1]) { b.sph(0.05, cr, [s * 0.06, 1.2, 1.0]).sph(0.025, D, [s * 0.06, 1.23, 1.02]); }
    for (const z of [0.6, 0.75, 0.88]) b.sph(0.035, crD, [0, 1.21, z]);
    // krokodilögon på toppen av melonen
    for (const s of [-1, 1]) {
      b.sph(0.13, cr, [s * 0.17, 1.54, 0.28]);
      b.eye(s * 0.17, 1.58, 0.33, 0.115);
      b.box(0.2, 0.05, 0.06, crD, [s * 0.17, 1.72, 0.32], [0, 0, s * 0.25]);
    }
    // stora gorillaarmar ner till knogarna
    for (const s of [-1, 1]) {
      b.sph(0.2, fur, [s * 0.5, 1.1, 0]);
      chain(b, [[s * 0.5, 1.1, 0], [s * 0.7, 0.6, 0.1], [s * 0.64, 0.16, 0.2]], [0.17, 0.14, 0.12], fur);
      b.sph(0.14, skin, [s * 0.64, 0.1, 0.24], [1.1, 0.8, 1.1]);
      for (const t of [-1, 0, 1]) b.sph(0.045, furL, [s * 0.64 + t * 0.06, 0.12, 0.37]);
    }
    // krokodilsvans med taggar
    const T = [[0, 0.62, -0.32], [0, 0.42, -0.58], [0, 0.22, -0.82], [0, 0.1, -0.98]], TR = [0.16, 0.12, 0.08, 0.02];
    chain(b, T, TR, cr);
    for (let i = 0; i < 3; i++) { const p = T[i], q = T[i + 1]; b.cone(0.05, 0.12, crD, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + TR[i] * 0.9, (p[2] + q[2]) / 2], [-0.5, 0, 0], 4); }
    return b.done();
  },
  girafa() {      // Girafa Celestre – giraff i rymden med hjälmbubbla runt huvudet, stjärnor och små planeter
    const b = new B(), yel = 0xf2c24a, sp = 0xb0642a, lt = 0xfbe6b0, hoof = 0x4a2a1a, suit = 0xeef2f8, blue = 0x5a8ee8, glass = 0xcfe6ff;
    // kroppen med fläckar
    const Bc = [0, 1.15, -0.06], BR = [0.306, 0.28, 0.48];
    b.sph(0.36, yel, Bc, [0.85, 0.78, 1.33]);
    for (const [lat, lon] of [[0.3, 1.2], [-0.2, 1.6], [0.5, 2.2], [0.1, 2.6], [0.3, -1.2], [-0.2, -1.6], [0.5, -2.2], [0.1, -2.6], [0.9, 0.6], [0.9, -2.8], [0.1, 0.5], [0.1, -0.5]]) b.sph(0.075, sp, ell(Bc, BR, lat, lon, 0.96));
    // syrgasryggsäck
    b.box(0.26, 0.14, 0.3, suit, [0, 1.43, -0.22]);
    for (const s of [-1, 1]) b.cyl(0.055, 0.055, 0.3, blue, [s * 0.08, 1.52, -0.22], [PI / 2, 0, 0], 7);
    // fyra långa ben med hovar
    for (const x of [-0.17, 0.17]) for (const z of [0.26, -0.38]) {
      link(b, [x, 1.0, z], [x, 0.1, z], 0.075, 0.06, yel, 6);
      b.sph(0.04, sp, [x * 1.38, 0.62, z]);
      b.cyl(0.07, 0.075, 0.1, hoof, [x, 0.05, z], [0, 0, 0], 7);
    }
    // svans
    chain(b, [[0, 1.2, -0.5], [0, 1.0, -0.62], [0, 0.82, -0.6]], [0.03, 0.025, 0.02], yel, 5);
    b.sph(0.05, hoof, [0, 0.8, -0.6], [1, 1.5, 1]);
    // lång hals med fläckar och man
    const N0 = [0, 1.28, 0.28], N1 = [0, 2.0, 0.56];
    link(b, N0, N1, 0.14, 0.09, yel, 7);
    for (const [t, s] of [[0.2, 1], [0.4, -1], [0.6, 1], [0.8, -1], [0.3, 0], [0.7, 0]]) {
      const p = [0, N0[1] + (N1[1] - N0[1]) * t, N0[2] + (N1[2] - N0[2]) * t], r = 0.14 - 0.05 * t;
      b.sph(0.05, sp, s ? [s * r * 0.9, p[1], p[2]] : [0, p[1] - 0.02, p[2] + r * 0.95], s ? [0.5, 1, 1] : [1, 1, 0.5]);
    }
    for (let i = 0; i < 6; i++) { const t = 0.1 + i * 0.15; b.box(0.04, 0.1, 0.07, sp, [0, N0[1] + (N1[1] - N0[1]) * t + 0.04, N0[2] + (N1[2] - N0[2]) * t - 0.13 + t * 0.04], [0.45, 0, 0]); }
    // hjälmkrage runt halsen
    b.tor(0.13, 0.05, suit, [0, 1.92, 0.53], [PI / 2 - 0.45, 0, 0]);
    b.tor(0.14, 0.02, blue, [0, 1.96, 0.55], [PI / 2 - 0.45, 0, 0]);
    // huvudet
    const H = [0, 2.12, 0.62];
    b.sph(0.17, yel, H, [0.95, 0.9, 1.1]);
    b.sph(0.13, lt, [0, 2.06, 0.8], [0.95, 0.8, 1.0]);
    for (const s of [-1, 1]) {
      b.sph(0.02, D, [s * 0.05, 2.1, 0.92]);
      link(b, [s * 0.07, 2.24, 0.6], [s * 0.08, 2.38, 0.58], 0.025, 0.022, yel, 5);
      b.sph(0.04, sp, [s * 0.08, 2.39, 0.58]);
      b.sph(0.07, yel, [s * 0.19, 2.2, 0.56], [1.2, 0.5, 0.7], [0, 0, -s * 0.3]);
    }
    b.eye(-0.09, 2.18, 0.74, 0.075).eye(0.09, 2.18, 0.74, 0.075);
    smile(b, 0, 2.0, 0.92, 0.04, 0.018, 0.013);
    // hjälmbubblan: glas bakom huvudet, ringar runt
    const Hc = [0, 2.17, 0.62];
    b.sph(0.34, glass, [0, Hc[1], 0.42], [1, 1, 0.4]);
    b.tor(0.35, 0.03, suit, [0, Hc[1], 0.5]);
    b.tor(0.3, 0.018, glass, [0, Hc[1], 0.84]);
    b.sph(0.03, 0xffffff, [-0.17, Hc[1] + 0.2, 0.82], [1, 2.2, 0.5], [0, 0, 0.7]).sph(0.02, 0xffffff, [-0.22, Hc[1] + 0.12, 0.8], [1, 1.5, 0.5], [0, 0, 0.9]);
    // stjärnor och små planeter
    star(b, [0.5, 2.5, 0.3], 0.18); star(b, [-0.55, 1.9, 0.2], 0.16); star(b, [-0.42, 2.62, 0.5], 0.13); star(b, [0.55, 1.6, -0.1], 0.13); star(b, [0.25, 2.8, 0.3], 0.11);
    b.sph(0.1, 0xff8a4a, [0.55, 2.08, 0.4]).tor(0.16, 0.018, 0xe0c088, [0.55, 2.08, 0.4], [PI / 2 - 0.4, 0, 0.3]);
    b.sph(0.08, 0x6ab8ff, [-0.52, 2.38, 0.36]).sph(0.035, 0x3a8a4a, [-0.5, 2.42, 0.43]);
    b.sph(0.05, 0xc8c8d0, [-0.3, 1.62, 0.5]);
    return b.done();
  },
  talpa() {       // Talpa di Ferro – mullvad i järnrustning med nitar, borr på nosen och stora grävklor
    const b = new B(), fur = 0x4a3c4e, pink = 0xff9ab0, ir = 0x8a929e, irD = 0x5a626e, irL = 0xc8d0da, riv = 0xe6ebf2, claw = 0xfff4e0;
    // ben och fötter med klor
    for (const s of [-1, 1]) {
      b.cyl(0.1, 0.11, 0.24, ir, [s * 0.18, 0.14, 0], [0, 0, 0], 8);
      b.sph(0.11, pink, [s * 0.19, 0.05, 0.1], [1, 0.5, 1.4]);
      for (const t of [-1, 0, 1]) link(b, [s * 0.19 + t * 0.05, 0.05, 0.22], [s * 0.19 + t * 0.06, 0.02, 0.3], 0.022, 0, claw, 4);
    }
    // kroppen i plåtband med nitar
    const C = [0, 0.66, 0];
    b.sph(0.42, fur, C, [1, 1.05, 0.92]);
    [[0.46, ir], [0.64, irL], [0.82, ir]].forEach(([y, c]) => {
      const rad = 0.42 * Math.sqrt(Math.max(0.05, 1 - ((y - C[1]) / 0.441) ** 2)) + 0.025;
      b.cyl(rad, rad, 0.15, c, [0, y, 0], [0, 0, 0], 10, [1, 1, 0.92]);
      for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; b.sph(0.022, riv, [Math.sin(a) * (rad + 0.01), y, Math.cos(a) * (rad + 0.01) * 0.92]); }
    });
    for (const y of [0.55, 0.73]) b.cyl(0.42 * Math.sqrt(1 - ((y - C[1]) / 0.441) ** 2) + 0.03, 0.42 * Math.sqrt(1 - ((y - C[1]) / 0.441) ** 2) + 0.03, 0.025, irD, [0, y, 0], [0, 0, 0], 10, [1, 1, 0.92]);
    // huvudet med hjälm
    b.sph(0.28, fur, [0, 1.15, 0.06], [1, 0.95, 1.15]);
    const HC = [0, 1.26, -0.05], HR = [0.33, 0.2475, 0.3135];
    b.sph(0.33, ir, HC, [1, 0.75, 0.95]);
    b.box(0.06, 0.1, 0.5, irD, [0, 1.47, -0.06]);
    for (const lon of [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2]) b.sph(0.024, riv, ell(HC, HR, 0.25, lon, 1.0));
    for (const s of [-1, 1]) b.sph(0.09, ir, [s * 0.32, 1.22, -0.05], [0.5, 1, 1]).sph(0.03, riv, [s * 0.37, 1.22, -0.05]);
    b.eye(-0.11, 1.17, 0.32, 0.085).eye(0.11, 1.17, 0.32, 0.085);
    // rosa nos med borr
    b.sph(0.12, pink, [0, 1.05, 0.38], [1.1, 0.85, 1]);
    b.cyl(0.09, 0.09, 0.06, irD, [0, 1.06, 0.48], [PI / 2, 0, 0], 8);
    b.cone(0.09, 0.34, irL, [0, 1.06, 0.68], [PI / 2, 0, 0], 8);
    for (const z of [0.56, 0.64, 0.72]) b.tor(0.09 * (0.85 - z) / 0.34 + 0.005, 0.016, irD, [0, 1.06, z], [0.3, 0, 0]);
    smile(b, 0, 0.96, 0.4, 0.05, 0.02, 0.015);
    for (const s of [-1, 1]) for (const dy of [0.02, -0.03]) b.box(0.16, 0.01, 0.01, D, [s * 0.16, 1.03 + dy, 0.4], [0, s * 0.3, s * dy * 5]);
    // axelskydd, armar med järnhandskar, stora grävklor
    for (const s of [-1, 1]) {
      b.sph(0.17, ir, [s * 0.38, 0.88, 0], [1, 0.6, 1]).sph(0.025, riv, [s * 0.44, 0.96, 0.08]).sph(0.025, riv, [s * 0.5, 0.9, -0.05]);
      chain(b, [[s * 0.4, 0.82, 0.02], [s * 0.55, 0.64, 0.16]], [0.1, 0.09], fur);
      link(b, [s * 0.52, 0.68, 0.12], [s * 0.58, 0.6, 0.22], 0.11, 0.11, ir, 8);
      b.sph(0.025, riv, [s * 0.62, 0.66, 0.18]);
      b.sph(0.16, pink, [s * 0.6, 0.56, 0.3], [1.1, 1, 0.5], [0, s * 0.3, 0]);
      for (const dx of [-0.09, -0.03, 0.03, 0.09]) link(b, [s * 0.6 + dx, 0.5, 0.36], [s * 0.6 + dx * 1.3, 0.4, 0.54], 0.035, 0, claw, 4);
    }
    // liten svans
    chain(b, [[0, 0.4, -0.36], [0, 0.32, -0.48], [0, 0.34, -0.56]], [0.03, 0.025, 0.02], pink, 5);
    return b.done();
  },
  zibra() {       // Zibra Zubra Zibralini – zebra på långa ben med melonbitar i sadelväskor och i munnen
    const b = new B(), wh = 0xf8f8f8, bk = 0x24202c, mz = 0x4a4450, pink = 0xff9ab0;
    // kroppen med ränder
    const C = [0, 1.22, 0];
    b.sph(0.38, wh, C, [0.88, 0.82, 1.45]);
    for (const z of [-0.42, -0.27, -0.12, 0.03, 0.18, 0.33]) {
      const f = Math.sqrt(1 - (z / 0.55) ** 2), rx = 0.334 * f;
      b.tor(rx, 0.03, bk, [0, C[1], z], [0, 0, 0], [1, 0.93, 1]);
    }
    // långa randiga ben med hovar
    for (const x of [-0.17, 0.17]) for (const z of [0.32, -0.34]) {
      link(b, [x, 1.05, z], [x, 0.08, z], 0.075, 0.06, wh, 7);
      for (const y of [0.32, 0.52, 0.72, 0.92]) b.tor(0.07 - (1 - y) * 0.012, 0.02, bk, [x, y, z], [PI / 2, 0, 0]);
      b.cyl(0.065, 0.075, 0.1, bk, [x, 0.05, z], [0, 0, 0], 7);
    }
    // svans med svart tofs
    chain(b, [[0, 1.3, -0.54], [0, 1.08, -0.66], [0, 0.88, -0.64]], [0.03, 0.025, 0.022], wh, 5);
    b.sph(0.06, bk, [0, 0.84, -0.64], [1, 1.6, 1]);
    // sadelgjord och melonbitar i sadelväskor
    b.tor(0.335, 0.035, MEL, [0, C[1], -0.06], [0, 0, 0], [1, 0.93, 1]);
    for (const s of [-1, 1]) wedge(b, [s * 0.38, 1.16, -0.06], s * PI / 2, 0.19, 0.3);
    // hals med ränder och man
    const N0 = [0, 1.38, 0.42], N1 = [0, 1.86, 0.66];
    link(b, N0, N1, 0.15, 0.1, wh, 8);
    for (const t of [0.25, 0.5, 0.75]) b.tor(0.15 - 0.05 * t, 0.026, bk, [0, N0[1] + (N1[1] - N0[1]) * t, N0[2] + (N1[2] - N0[2]) * t], [-1.107, 0, 0]);
    for (let i = 0; i < 7; i++) { const t = i / 6, r = 0.15 - 0.05 * t; b.box(0.05, 0.12, 0.07, i % 2 ? wh : bk, [0, N0[1] + (N1[1] - N0[1]) * t + r * 0.45, N0[2] + (N1[2] - N0[2]) * t - r * 0.9], [0.46, 0, 0]); }
    // huvudet
    const H = [0, 1.96, 0.74];
    b.sph(0.17, wh, H, [0.9, 1, 1.05]);
    b.sph(0.13, mz, [0, 1.85, 0.92], [0.9, 0.8, 1.1]);
    for (const s of [-1, 1]) {
      b.sph(0.025, D, [s * 0.05, 1.88, 1.05]);
      b.cone(0.06, 0.17, wh, [s * 0.1, 2.15, 0.68], [-0.15, 0, -s * 0.3], 4).cone(0.035, 0.07, bk, [s * 0.125, 2.22, 0.67], [-0.15, 0, -s * 0.3], 4);
      b.box(0.03, 0.025, 0.12, bk, [s * 0.15, 1.96, 0.76], [0, s * 0.4, 0]);
    }
    for (const x of [-0.05, 0, 0.05]) b.box(0.025, 0.08, 0.025, bk, [x, 2.09, 0.84], [-0.6, 0, x * 3]);
    b.eye(-0.1, 2.0, 0.85, 0.075).eye(0.1, 2.0, 0.85, 0.075);
    // melonbit i munnen
    wedge(b, [0, 1.68, 1.02], 0, 0.15, 0.24);
    b.sph(0.04, pink, [0, 1.79, 1.0], [1.5, 0.5, 0.8]);
    return b.done();
  },
  graipussi() {   // Graipussi Medussi – manet vars hatt är en druvklase, med tentakler, stjälk och blad
    const b = new B(), g1 = 0x8a3ab8, g2 = 0x6a2a9a, g3 = 0xa858d8, hl = 0xe0c0f6, jel = 0xe8b0f4, t1 = 0xc890e8, t2 = 0xff9ad8, stem = 0x6a4a22, leaf = 0x4caf50, leafD = 0x2f8a3a;
    const C = [0, 1.2, 0], R = [0.52, 0.46, 0.52];
    // druvklasen som hatt
    b.sph(0.5, g2, C, [1, 0.6, 1]);
    [[0.05, 12], [0.4, 10], [0.74, 8], [1.06, 5], [PI / 2, 1]].forEach(([lat, n], i) => {
      for (let k = 0; k < n; k++) {
        const lon = (k + (i % 2) * 0.5) / n * PI * 2, p = ell(C, R, lat, lon);
        b.sph(0.13, [g1, g3, g2][(i + k) % 3], p);
        if (Math.cos(lon) > 0.3 || i > 2) b.sph(0.03, hl, ell(C, R, lat + 0.12, lon - 0.08, 1.24));
      }
    });
    // ansiktet
    for (const s of [-1, 1]) { const p = ell(C, R, 0.32, s * 0.32, 1.2); b.eye(p[0], p[1], p[2], 0.11); b.sph(0.05, 0xff8ac0, ell(C, R, 0.08, s * 0.55, 1.22), [1, 0.6, 0.5]); }
    smile(b, 0, 1.21, 0.66, 0.07, 0.035, 0.022);
    // genomskinlig kant under hatten
    b.sph(0.5, jel, [0, 1.12, 0], [1.02, 0.18, 1.02]);
    for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; b.sph(0.06, jel, [Math.sin(a) * 0.52, 1.1, Math.cos(a) * 0.52], [1, 0.6, 1]); }
    // åtta böljande tentakler ner till marken
    for (let i = 0; i < 8; i++) {
      const a0 = i / 8 * PI * 2 + PI / 8, P = [];
      for (let j = 0; j <= 5; j++) { const t = j / 5, a = a0 + 0.28 * Math.sin(t * PI * 2 + i), r = 0.34 + 0.12 * t; P.push([Math.sin(a) * r, 1.08 - t * 1.04, Math.cos(a) * r]); }
      chain(b, P, [0.055, 0.05, 0.045, 0.04, 0.035, 0.035], i % 2 ? t1 : t2, 5);
      b.sph(0.045, i % 2 ? t1 : t2, P[5], [1.3, 0.6, 1.3]);
    }
    // krusiga munarmar i mitten
    for (const s of [-1, 1]) {
      const P = [[s * 0.06, 1.05, 0], [s * 0.12, 0.8, 0.04], [s * 0.05, 0.55, 0.0], [s * 0.12, 0.32, -0.04]];
      chain(b, P, [0.08, 0.07, 0.06, 0.04], jel, 6);
      for (let j = 1; j < 4; j++) b.sph(0.045, t2, [P[j][0] + s * 0.06, P[j][1], P[j][2] + 0.03]);
    }
    // stjälk, blad och klänge på toppen
    link(b, [0, 1.62, 0], [0.04, 1.86, -0.02], 0.04, 0.03, stem, 6);
    b.sph(0.18, leaf, [0.2, 1.82, -0.02], [1.1, 0.14, 0.6], [0, 0.2, 0.35]);
    b.box(0.3, 0.015, 0.015, leafD, [0.2, 1.84, -0.02], [0, 0.2, 0.35]);
    chain(b, [[0.03, 1.78, 0], [-0.1, 1.84, 0.02], [-0.14, 1.94, 0.0], [-0.08, 1.98, -0.02]], [0.012, 0.012, 0.012, 0.012], leafD, 4);
    return b.done();
  },
};
