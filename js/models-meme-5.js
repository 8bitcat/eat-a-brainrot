// Brainrot-memen, del 5 (0.4). Samma byggare som js/models.js.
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
// sko: tå framåt
function shoe(b, x, z, c, sole = 0xffffff) {
  b.sph(0.12, c, [x, 0.08, z + 0.06], [0.85, 0.6, 1.4]).box(0.2, 0.04, 0.34, sole, [x, 0.02, z + 0.06]);
}

export const MEME5 = {
  tric() {        // Tric Trac Baraboom – zucchini på människofötter, små ekorrar klättrar på den
    const b = new B(), g = 0x2f8a34, gD = 0x1f6026, gL = 0x9ad070, skin = 0xf0c49a, fur = 0xd07a30, furL = 0xf6d8a8, furD = 0x9a5220;
    // människoben med vita sockor och skor
    for (const s of [-1, 1]) {
      chain(b, [[s * 0.15, 0.58, 0], [s * 0.17, 0.32, 0.05], [s * 0.17, 0.12, 0.02]], [0.08, 0.07, 0.06], skin);
      b.cyl(0.065, 0.065, 0.06, 0xffffff, [s * 0.17, 0.13, 0.02], [0, 0, 0], 7);
      shoe(b, s * 0.17, 0.0, 0xff8a1a);
    }
    // zucchinin, stående och lätt böjd, med ljusa ränder
    const P = [[0, 0.64, 0], [0, 1.0, 0.02], [0, 1.42, 0], [0, 1.8, -0.06]], R = [0.3, 0.32, 0.3, 0.24];
    b.sph(0.3, g, P[0], [1, 0.75, 1]);
    chain(b, P, R, g, 10);
    b.sph(0.24, g, P[3], [1, 0.9, 1]);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * PI * 2 + PI / 12; if (Math.cos(a) > 0.55) continue;
      const Q = P.map((p, k) => [p[0] + Math.sin(a) * R[k] * 1.03, p[1], p[2] + Math.cos(a) * R[k] * 1.03]);
      for (let k = 0; k < 3; k++) link(b, Q[k], Q[k + 1], 0.02, 0.02, i % 2 ? gL : gD, 4);
    }
    // stjälken överst
    link(b, [0, 1.98, -0.08], [0.05, 2.16, -0.13], 0.09, 0.06, 0x8a9a3a, 6);
    b.sph(0.08, 0xc8c87a, [0.05, 2.17, -0.13], [1, 0.4, 1]);
    // ansiktet
    b.eye(-0.12, 1.4, 0.29, 0.11).eye(0.12, 1.4, 0.29, 0.11);
    for (const s of [-1, 1]) b.sph(0.06, 0xff9ab0, [s * 0.2, 1.24, 0.25], [1, 0.7, 0.4]);
    smile(b, 0, 1.18, 0.33, 0.09, 0.04, 0.022);
    // små ekorrar som klänger på ytan vid vinkeln a, framsidan utåt; dir = svansens sida
    const sq = (a, y, rr, dir) => {
      const ca = Math.cos(a), sa = Math.sin(a), T = ([x, yy, z]) => [x * ca + (z + rr) * sa, y + yy, -x * sa + (z + rr) * ca];
      b.sph(0.09, fur, T([0, 0, 0]), [0.9, 1.25, 0.8]).sph(0.065, furL, T([0, -0.01, 0.04]), [0.8, 1.1, 0.6]);
      b.sph(0.075, fur, T([0, 0.14, 0.02])).sph(0.035, furL, T([0, 0.12, 0.08])).sph(0.015, D, T([0, 0.135, 0.11]));
      for (const s of [-1, 1]) {
        b.sph(0.024, 0xffffff, T([s * 0.035, 0.165, 0.07])).sph(0.015, 0x1a1020, T([s * 0.035, 0.168, 0.09]));
        b.cone(0.025, 0.06, fur, T([s * 0.045, 0.22, 0.0]), [0, 0, -s * 0.3], 4);
        link(b, T([s * 0.06, 0.05, 0.03]), T([s * 0.1, 0.14, 0.0]), 0.022, 0.018, fur, 4);
        b.sph(0.035, fur, T([s * 0.06, -0.1, 0.02]), [1, 0.7, 1.3]);
      }
      chain(b, [T([0, -0.08, -0.02]), T([dir * 0.1, -0.03, 0.03]), T([dir * 0.17, 0.08, 0.04]), T([dir * 0.14, 0.2, 0.03])], [0.035, 0.055, 0.065, 0.045], furD, 5);
    };
    sq(-1.1, 0.95, 0.31, -1);
    sq(1.15, 1.5, 0.29, 1);
    sq(2.7, 1.2, 0.3, 1);
    return b.done();
  },
  bobrini() {     // Bobrini Cocosini – bävrunge som sitter i en halv kokosnöt, platt bäversvans bakom
    const b = new B(), sh = 0x7a4a26, hair = 0xa8784a, meat = 0xfdf8ec, fur = 0x9a6438, furL = 0xd8a878, tail = 0x5a3a22, tooth = 0xfff4d0;
    // det halva kokosskalet: brunt och hårigt utanpå, vitt inuti
    b.cyl(0.3, 0.12, 0.12, sh, [0, 0.06, 0], [0, 0, 0], 10);
    b.cyl(0.46, 0.3, 0.18, sh, [0, 0.21, 0], [0, 0, 0], 10);
    b.cyl(0.54, 0.46, 0.2, sh, [0, 0.4, 0], [0, 0, 0], 10);
    b.cyl(0.5, 0.5, 0.03, meat, [0, 0.495, 0], [0, 0, 0], 10);
    b.tor(0.52, 0.045, meat, [0, 0.5, 0], [PI / 2, 0, 0]);
    for (let i = 0; i < 30; i++) {
      const a = i / 30 * PI * 2 + (i % 2) * 0.1, y = 0.16 + (i % 3) * 0.1, r = y < 0.3 ? 0.3 + (y - 0.12) / 0.18 * 0.16 : 0.46 + (y - 0.3) / 0.2 * 0.08;
      link(b, [Math.sin(a) * r, y, Math.cos(a) * r], [Math.sin(a) * (r + 0.07), y - 0.07, Math.cos(a) * (r + 0.07)], 0.016, 0, hair, 3);
    }
    for (const [x, y] of [[-0.07, 0.17], [0.07, 0.17], [0, 0.08]]) b.sph(0.035, 0x3a2414, [x, y, -0.36], [1, 1, 0.5]);
    // platt bäversvans som sticker upp bakom kanten, med rutmönster
    const ts = Math.sin(0.6), tc = Math.cos(0.6), TT = (u, v) => [u, 0.72 + 0.054 * tc - v * ts, -0.6 + 0.054 * ts + v * tc];
    b.sph(0.26, tail, [0, 0.72, -0.6], [0.8, 0.2, 1.2], [0.6, 0, 0]);
    for (const v of [-0.16, 0, 0.16]) { const w = 0.18 * Math.sqrt(1 - (v / 0.31) ** 2); link(b, TT(-w, v), TT(w, v), 0.01, 0.01, 0x3a2414, 4); }
    for (const u of [-0.08, 0.08]) link(b, TT(u, -0.26), TT(u, 0.26), 0.01, 0.01, 0x3a2414, 4);
    // bävrungen
    b.sph(0.3, fur, [0, 0.7, -0.02], [1, 1, 0.9]);
    b.sph(0.22, furL, [0, 0.66, 0.1], [1, 1, 0.7]);
    b.sph(0.27, fur, [0, 1.1, 0.04]);
    b.sph(0.14, furL, [0, 1.02, 0.25], [1.3, 0.85, 0.8]);
    b.sph(0.055, D, [0, 1.08, 0.36], [1.3, 0.8, 0.8]);
    for (const s of [-1, 1]) {
      b.box(0.06, 0.11, 0.03, tooth, [s * 0.032, 0.92, 0.33]);
      b.sph(0.07, fur, [s * 0.22, 1.3, 0.0], [1, 1, 0.6]).sph(0.045, 0xffa0b8, [s * 0.22, 1.3, 0.03], [1, 1, 0.4]);
      b.sph(0.05, 0xff9ab0, [s * 0.19, 1.04, 0.2], [1, 0.7, 0.4]);
      // armarna vilar på kanten
      link(b, [s * 0.26, 0.8, 0.1], [s * 0.22, 0.58, 0.4], 0.07, 0.06, fur, 6);
      b.sph(0.075, fur, [s * 0.22, 0.56, 0.44], [1, 0.7, 1.2]);
      for (const t of [-1, 0, 1]) b.sph(0.02, furL, [s * 0.22 + t * 0.035, 0.54, 0.52]);
    }
    b.eye(-0.11, 1.18, 0.23, 0.1).eye(0.11, 1.18, 0.23, 0.1);
    return b.done();
  },
  barontin() {    // Barontin Baronto – ekorre som baron: liten hög hatt, monokel, väst, käpp och stor yvig svans
    const b = new B(), fur = 0xc8682a, furD = 0x8a4418, furL = 0xf6dcb4, vest = 0x8a1a3a, gold = 0xf0c040, hat = 0x22222a, band = 0x6a2a8a;
    // stor yvig svans som böjer sig upp bakom ryggen
    chain(b, [[0, 0.3, -0.3], [0, 0.6, -0.62], [0, 1.1, -0.74], [0, 1.55, -0.58], [0, 1.8, -0.3]], [0.12, 0.26, 0.32, 0.28, 0.18], fur, 8);
    b.sph(0.15, furL, [0, 1.88, -0.22]);
    // ben och fötter
    for (const s of [-1, 1]) { b.sph(0.11, fur, [s * 0.16, 0.24, 0.02], [1, 1.5, 1]); b.sph(0.09, furD, [s * 0.17, 0.05, 0.12], [0.9, 0.55, 1.5]); }
    // kroppen med väst, vit skjorta, fluga och guldknappar
    b.sph(0.32, fur, [0, 0.66, 0], [1, 1.15, 0.9]);
    b.sph(0.32, vest, [0, 0.76, 0.01], [1.04, 0.85, 0.92]);
    b.cone(0.14, 0.34, 0xffffff, [0, 0.86, 0.26], [PI - 0.25, 0, 0], 3, [1, 1, 0.4]);
    for (const s of [-1, 1]) b.cone(0.05, 0.1, D, [s * 0.05, 1.0, 0.27], [0, 0, s * PI / 2], 4);
    b.sph(0.03, D, [0, 1.0, 0.28]);
    for (const y of [0.64, 0.54]) b.sph(0.03, gold, [0, y, 0.29]);
    // armar: vänster på höften, höger håller käppen
    chain(b, [[-0.3, 0.92, 0.02], [-0.46, 0.72, 0.08], [-0.3, 0.6, 0.22]], [0.08, 0.07, 0.06], fur);
    chain(b, [[0.3, 0.92, 0.02], [0.44, 0.78, 0.1], [0.47, 0.66, 0.2]], [0.08, 0.07, 0.06], fur);
    b.sph(0.065, furL, [0.47, 0.66, 0.22]);
    link(b, [0.48, 0.72, 0.23], [0.5, 0.0, 0.26], 0.025, 0.025, D, 5);
    b.sph(0.05, gold, [0.48, 0.74, 0.23]);
    // huvudet
    const H = [0, 1.26, 0.04];
    b.sph(0.27, fur, H, [1.05, 0.95, 0.95]);
    for (const s of [-1, 1]) b.sph(0.1, furL, [s * 0.12, 1.17, 0.2], [1, 0.85, 0.7]);
    b.sph(0.1, furL, [0, 1.18, 0.24], [1.1, 0.8, 0.8]);
    b.sph(0.035, D, [0, 1.23, 0.33]);
    b.box(0.05, 0.06, 0.02, 0xffffff, [0, 1.1, 0.3]);
    for (const s of [-1, 1]) b.sph(0.05, furD, [s * 0.07, 1.15, 0.31], [1.4, 0.5, 0.6], [0, 0, -s * 0.3]);
    b.eye(-0.11, 1.32, 0.22, 0.095).eye(0.11, 1.32, 0.22, 0.095);
    // monokel med guldkedja
    b.tor(0.11, 0.018, gold, [0.11, 1.32, 0.31]);
    chain(b, [[0.21, 1.3, 0.3], [0.25, 1.1, 0.3], [0.12, 0.9, 0.31], [0.04, 0.66, 0.3]], [0.008, 0.008, 0.008, 0.008], gold, 4);
    // öron med tofsar
    for (const s of [-1, 1]) {
      b.cone(0.07, 0.18, fur, [s * 0.21, 1.48, 0], [0, 0, -s * 0.4], 4);
      b.cone(0.035, 0.12, furD, [s * 0.26, 1.6, 0], [0, 0, -s * 0.4], 4);
    }
    // liten hög hatt, lite på sned
    b.cyl(0.15, 0.15, 0.025, hat, [0, 1.53, 0.02], [0, 0, -0.15], 10);
    b.cyl(0.1, 0.11, 0.26, hat, [0.02, 1.67, 0.02], [0, 0, -0.15], 10);
    b.cyl(0.115, 0.115, 0.05, band, [0.008, 1.58, 0.02], [0, 0, -0.15], 10);
    return b.done();
  },
  frulli() {      // Frulli Frulla – pingvin med fruktbitar, vingarna är mixerblad och mixerkannan är foten
    const b = new B(), base = 0x4a4f5a, glass = 0xcfefff, glassD = 0x9ad0ea, smoothie = 0xff8aa8, pen = 0x232a3a, wh = 0xfafcff, or = 0xff9a1a, met = 0xc8d0da, lem = 0xffe04a, lemL = 0xfff6b0, red = 0xe8303a, leaf = 0x3fae3a;
    // mixerfoten: sockel med knappar, kanna med smoothie och fruktbitar
    b.cyl(0.3, 0.34, 0.22, base, [0, 0.11, 0], [0, 0, 0], 8);
    for (const [x, c] of [[-0.1, red], [0, lem], [0.1, leaf]]) b.sph(0.035, c, [x, 0.12, 0.31], [1, 1, 0.5]);
    b.cyl(0.3, 0.24, 0.3, smoothie, [0, 0.37, 0], [0, 0, 0], 8);
    b.cyl(0.36, 0.3, 0.2, glass, [0, 0.62, 0], [0, 0, 0], 8);
    b.cyl(0.37, 0.37, 0.03, glassD, [0, 0.72, 0], [0, 0, 0], 8);
    b.tor(0.12, 0.03, glassD, [0.38, 0.5, 0]);
    for (const [a, y, c] of [[0.3, 0.32, lem], [-0.5, 0.42, red], [1.0, 0.4, leaf], [-1.1, 0.3, 0xff9a1a], [2.6, 0.36, red], [-2.4, 0.4, lem]]) {
      const r = 0.24 + (y - 0.22) / 0.3 * 0.06;
      b.box(0.08, 0.08, 0.08, c, [Math.sin(a) * r, y, Math.cos(a) * r], [0.3, a, 0.4]);
    }
    // citronskiva på kannans kant
    b.cyl(0.13, 0.13, 0.03, lem, [0.24, 0.8, 0.24], [PI / 2, 0.6, 0], 10, undefined, 'YXZ');
    b.cyl(0.11, 0.11, 0.035, lemL, [0.24, 0.8, 0.24], [PI / 2, 0.6, 0], 10, undefined, 'YXZ');
    for (let i = 0; i < 4; i++) b.box(0.012, 0.2, 0.04, lem, [0.24, 0.8, 0.24], [0, 0.6, i * PI / 4]);
    // pingvinen sitter i kannan
    b.sph(0.36, pen, [0, 1.05, 0], [1, 1.1, 0.95]);
    b.sph(0.3, wh, [0, 1.0, 0.1], [0.95, 1.05, 0.75]);
    b.sph(0.27, pen, [0, 1.48, 0.02]);
    b.sph(0.22, wh, [0, 1.44, 0.12], [1.1, 0.9, 0.75]);
    b.eye(-0.1, 1.52, 0.24, 0.1).eye(0.1, 1.52, 0.24, 0.1);
    b.cone(0.07, 0.16, or, [0, 1.42, 0.34], [PI / 2, 0, 0], 5);
    for (const s of [-1, 1]) b.sph(0.045, 0xff9ab0, [s * 0.17, 1.38, 0.24], [1, 0.7, 0.4]);
    // vingarna är mixerblad: nav + korsade blad
    for (const s of [-1, 1]) {
      b.sph(0.12, pen, [s * 0.33, 1.1, 0], [0.6, 1, 0.8]);
      b.cyl(0.07, 0.07, 0.12, met, [s * 0.41, 1.1, 0], [0, 0, PI / 2], 8);
      for (const r of [0.5, 0.5 + PI / 2]) b.box(0.03, 0.58, 0.1, met, [s * 0.46, 1.1, 0], [r, s * 0.25, 0]);
      b.sph(0.04, base, [s * 0.48, 1.1, 0]);
    }
    // jordgubbe på huvudet
    const S = [0.05, 1.82, 0.02];
    b.sph(0.12, red, S, [1, 1.25, 1]);
    for (const lat of [-0.5, 0, 0.5]) for (let k = 0; k < 6; k++) b.sph(0.016, 0xfff07a, ell(S, [0.12, 0.15, 0.12], lat, k / 6 * PI * 2 + lat, 1.0));
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; link(b, [S[0], 1.96, S[2]], [S[0] + Math.sin(a) * 0.11, 1.95, S[2] + Math.cos(a) * 0.11], 0.04, 0, leaf, 4, [1, 1, 0.4]); }
    link(b, [S[0], 1.96, S[2]], [S[0], 2.04, S[2]], 0.015, 0.012, leaf, 4);
    return b.done();
  },
  capuchini() {   // Chimpanzini Capuchini – liten schimpans som kafébiträde med förkläde och en latte med skumhjärta
    const b = new B(), fur = 0x5a3a26, furD = 0x3a2418, skin = 0xd8a878, skinL = 0xe8c098, skinD = 0xb07c52, apron = 0xd8343c, apronL = 0xf06a5a, cup = 0xffffff, coffee = 0xb8783a, foam = 0xfff4e0;
    // ben och fötter
    for (const s of [-1, 1]) { chain(b, [[s * 0.15, 0.42, 0], [s * 0.16, 0.1, 0.04]], [0.09, 0.08], fur); b.sph(0.1, skin, [s * 0.17, 0.05, 0.12], [0.9, 0.5, 1.4]); }
    // kroppen med förkläde
    b.sph(0.32, fur, [0, 0.68, 0], [1, 1.1, 0.9]);
    b.sph(0.3, apron, [0, 0.62, 0.08], [1.02, 1.0, 0.75]);
    b.box(0.26, 0.2, 0.04, apron, [0, 0.9, 0.26], [-0.2, 0, 0]);
    for (const s of [-1, 1]) link(b, [s * 0.11, 0.98, 0.26], [s * 0.12, 1.06, 0.0], 0.015, 0.015, apron, 4);
    b.box(0.16, 0.08, 0.02, apronL, [-0.06, 0.55, 0.305]);
    b.box(0.03, 0.12, 0.02, 0xffffff, [-0.1, 0.62, 0.31]);
    // huvudet
    const H = [0, 1.18, 0.04];
    b.sph(0.28, fur, H);
    b.sph(0.22, skin, [0, 1.15, 0.2], [1.15, 1.0, 0.6]);
    b.sph(0.13, skinL, [0, 1.06, 0.28], [1.3, 0.8, 0.7]);
    for (const s of [-1, 1]) b.sph(0.02, D, [s * 0.03, 1.1, 0.37]);
    smile(b, 0, 1.0, 0.36, 0.07, 0.03, 0.016);
    b.box(0.3, 0.05, 0.06, furD, [0, 1.31, 0.29]);
    b.eye(-0.09, 1.22, 0.3, 0.085).eye(0.09, 1.22, 0.3, 0.085);
    for (const s of [-1, 1]) b.sph(0.1, skin, [s * 0.3, 1.2, 0.0], [0.5, 1, 0.9]).sph(0.06, skinD, [s * 0.32, 1.2, 0.03], [0.4, 1, 0.8]);
    // liten grön kepa som passar förklädet
    b.cyl(0.2, 0.22, 0.08, apron, [0, 1.43, 0.0], [-0.15, 0, 0], 10);
    b.box(0.22, 0.02, 0.12, apronL, [0, 1.41, 0.2], [-0.15, 0, 0]);
    // vänster arm hänger, höger arm håller latten framför bröstet
    chain(b, [[-0.3, 0.88, 0.02], [-0.42, 0.62, 0.06], [-0.38, 0.42, 0.1]], [0.08, 0.07, 0.065], fur);
    b.sph(0.07, skin, [-0.38, 0.38, 0.12]);
    chain(b, [[0.3, 0.88, 0.02], [0.42, 0.68, 0.12], [0.28, 0.74, 0.34]], [0.08, 0.07, 0.065], fur);
    b.sph(0.07, skin, [0.24, 0.74, 0.38]);
    // latten: fat, kopp, kaffe och skumhjärta
    const X = 0.2, Z = 0.44;
    b.cyl(0.14, 0.12, 0.025, 0xe8eef4, [X, 0.79, Z], [0, 0, 0], 10);
    b.cyl(0.1, 0.075, 0.13, cup, [X, 0.865, Z], [0, 0, 0], 10);
    b.cyl(0.092, 0.092, 0.012, coffee, [X, 0.93, Z], [0, 0, 0], 10);
    for (const s of [-1, 1]) b.sph(0.03, foam, [X + s * 0.026, 0.94, Z - 0.012], [1, 0.3, 1]);
    b.cone(0.042, 0.06, foam, [X, 0.94, Z + 0.025], [PI / 2, 0, 0], 6, [1, 1, 0.3]);
    b.tor(0.035, 0.012, cup, [X + 0.115, 0.87, Z]);
    return b.done();
  },
  tigroligre() {  // Tigroligre Frutonni – tiger vars kropp är en grapefrukt, den skivade halvan visar fruktköttet
    const b = new B(), peel = 0xf8a060, pith = 0xfff2e0, flesh = 0xff5a6a, fleshD = 0xd8384a, tig = 0xf08a2a, tigL = 0xfff0dc, str = 0x2b1a14, pink = 0xffa0b0;
    const cy = 0.72, R = 0.5, zc = 0.14, n = 5, rz = (z) => Math.sqrt(Math.max(0.0004, R * R - z * z));
    // grapefrukten: skivor längs z, avskuren framtill
    for (let i = 0; i < n; i++) {
      const z0 = -R + (R + zc) * i / n, z1 = -R + (R + zc) * (i + 1) / n;
      b.cyl(rz(z1), rz(z0), z1 - z0, peel, [0, cy, (z0 + z1) / 2], [PI / 2, 0, 0], 14);
    }
    // snittytan: vit kant, rosa fruktkött, klyftor
    const rf = rz(zc);
    b.cyl(rf, rf, 0.02, pith, [0, cy, zc + 0.01], [PI / 2, 0, 0], 14);
    b.cyl(rf * 0.88, rf * 0.88, 0.02, flesh, [0, cy, zc + 0.02], [PI / 2, 0, 0], 14);
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * PI * 2;
      b.box(0.02, rf * 0.78, 0.012, pith, [Math.sin(a) * rf * 0.42, cy + Math.cos(a) * rf * 0.42, zc + 0.032], [0, 0, -a]);
      const a2 = a + PI / 10;
      b.sph(0.035, fleshD, [Math.sin(a2) * rf * 0.55, cy + Math.cos(a2) * rf * 0.55, zc + 0.03], [1, 1, 0.3]);
    }
    b.sph(0.05, pith, [0, cy, zc + 0.03], [1, 1, 0.4]);
    // tigerränder över skalet
    for (const z of [-0.38, -0.22, -0.06, 0.08]) for (const s of [-1, 1]) {
      const r = rz(z) * 1.02, t0 = 0.35 + (z > 0 ? 0.2 : 0), t1 = z < -0.3 ? 1.3 : 1.9;
      const Q = [t0, (t0 + t1) / 2, t1].map((t) => [s * Math.sin(t) * r, cy + Math.cos(t) * r, z]);
      chain(b, Q, [0.03, 0.035, 0.02], str, 4);
    }
    // fyra tigerben
    for (const sx of [-1, 1]) for (const z of [0.02, -0.3]) {
      b.cyl(0.08, 0.09, 0.34, tig, [sx * 0.26, 0.2, z], [0, 0, 0], 7);
      b.box(0.2, 0.03, 0.05, str, [sx * 0.26, 0.24, z], [0, 0, sx * 0.3]);
      b.sph(0.1, tigL, [sx * 0.26, 0.05, z + 0.05], [1, 0.6, 1.3]);
    }
    // tigerhuvudet
    const H = [0, 1.28, 0.0];
    b.sph(0.3, tig, H, [1.1, 0.95, 0.95]);
    b.sph(0.15, tigL, [0, 1.2, 0.24], [1.4, 0.8, 0.7]);
    for (const s of [-1, 1]) {
      b.sph(0.1, tigL, [s * 0.22, 1.16, 0.16], [1, 0.8, 0.8]);
      b.sph(0.1, tig, [s * 0.22, 1.52, -0.02], [1, 1, 0.5]).sph(0.06, pink, [s * 0.22, 1.52, 0.02], [1, 1, 0.4]);
      b.box(0.04, 0.16, 0.04, str, [s * 0.31, 1.32, 0.04], [0, 0, s * 0.4]);
      for (const dy of [0.02, -0.03]) b.box(0.22, 0.012, 0.012, D, [s * 0.24, 1.19 + dy, 0.3], [0, s * 0.25, s * dy * 4]);
    }
    for (const x of [-0.08, 0, 0.08]) b.box(0.035, 0.12, 0.03, str, [x, 1.5, 0.17], [0.6, 0, 0]);
    b.sph(0.045, pink, [0, 1.26, 0.34], [1.3, 0.8, 0.6]);
    smile(b, 0, 1.13, 0.32, 0.06, 0.025, 0.014);
    b.eye(-0.12, 1.36, 0.24, 0.1).eye(0.12, 1.36, 0.24, 0.1);
    // randig svans
    const TP = [[0, 0.72, -0.46], [0, 0.88, -0.7], [0, 1.18, -0.76], [0, 1.36, -0.64]];
    chain(b, TP, [0.055, 0.05, 0.045, 0.04], tig, 6);
    b.sph(0.055, str, TP[1]).sph(0.05, str, TP[2]).sph(0.05, str, TP[3]);
    return b.done();
  },
  tracoto() {     // Tracotocutulo – kamel vars kropp är ett bilchassi med hjul, strålkastare och kofångare
    const b = new B(), car = 0xe8402e, carD = 0xb02a20, cam = 0xd8a860, camL = 0xf0d09a, camD = 0xa87838, tire = 0x23232a, hub = 0xc8ccd8, lamp = 0xfff8c0, glass = 0x9adcff, chrome = 0xd8dde6;
    const Y = 0.42;
    // bilkroppen (kort och knubbig)
    b.box(0.74, 0.3, 1.0, car, [0, Y, 0]);
    b.box(0.78, 0.08, 0.94, carD, [0, Y - 0.14, 0]);
    b.box(0.7, 0.06, 0.3, car, [0, Y + 0.17, 0.33], [0.1, 0, 0]);
    for (const s of [-1, 1]) {
      b.box(0.01, 0.2, 0.01, carD, [s * 0.372, Y + 0.02, 0.04]);
      b.box(0.012, 0.03, 0.08, chrome, [s * 0.375, Y + 0.08, -0.03]);
    }
    // hjulen
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      b.cyl(0.17, 0.17, 0.12, tire, [sx * 0.38, 0.17, sz * 0.31], [0, 0, PI / 2], 10);
      b.cyl(0.08, 0.08, 0.13, hub, [sx * 0.38, 0.17, sz * 0.31], [0, 0, PI / 2], 6);
    }
    // framsidan: strålkastare, grill, kofångare; baksidan: bakljus och skylt
    for (const s of [-1, 1]) {
      b.sph(0.08, lamp, [s * 0.24, Y + 0.05, 0.5], [1, 1, 0.4]);
      b.tor(0.08, 0.015, chrome, [s * 0.24, Y + 0.05, 0.51]);
      b.box(0.12, 0.06, 0.02, 0xff2a3a, [s * 0.26, Y + 0.06, -0.505]);
    }
    b.box(0.26, 0.12, 0.02, 0x33333a, [0, Y + 0.0, 0.505]);
    for (const x of [-0.08, 0, 0.08]) b.box(0.02, 0.12, 0.03, chrome, [x, Y, 0.51]);
    for (const z of [0.53, -0.53]) b.box(0.82, 0.07, 0.08, chrome, [0, Y - 0.12, z]);
    b.box(0.2, 0.06, 0.01, 0xffffff, [0, Y - 0.03, -0.505]);
    // vindruta och puckeln på en färgglad sadelfilt
    b.box(0.6, 0.2, 0.03, glass, [0, Y + 0.27, 0.1], [-0.5, 0, 0]);
    b.box(0.6, 0.03, 0.5, 0x3a7ad8, [0, Y + 0.16, -0.22]);
    for (const x of [-0.3, 0.3]) b.box(0.02, 0.1, 0.5, 0xffd23a, [x, Y + 0.12, -0.22]);
    b.sph(0.3, cam, [0, Y + 0.26, -0.22], [0.9, 0.95, 0.95]);
    b.sph(0.1, camD, [0, Y + 0.54, -0.22], [1, 0.5, 1.2]);
    // kamelhalsen reser sig från motorhuven
    chain(b, [[0, Y + 0.12, 0.36], [0, Y + 0.5, 0.48], [0, Y + 0.9, 0.5], [0, Y + 1.16, 0.56]], [0.14, 0.12, 0.11, 0.11], cam);
    // kamelhuvudet
    const H = [0, Y + 1.26, 0.64];
    b.sph(0.2, cam, H, [1, 0.95, 1.3]);
    b.sph(0.14, camL, [0, Y + 1.19, 0.86], [1.1, 0.85, 1.1]);
    b.sph(0.12, camL, [0, Y + 1.1, 0.88], [1, 0.5, 1]);
    for (const s of [-1, 1]) {
      b.sph(0.025, D, [s * 0.05, Y + 1.24, 1.0]);
      b.sph(0.06, cam, [s * 0.16, Y + 1.42, 0.52], [0.6, 1.3, 0.8]);
    }
    b.eye(-0.1, Y + 1.34, 0.8, 0.085).eye(0.1, Y + 1.34, 0.8, 0.085);
    for (const s of [-1, 1]) b.box(0.15, 0.04, 0.07, camD, [s * 0.1, Y + 1.41, 0.81], [0, 0, s * 0.15]);
    b.sph(0.08, camD, [0, Y + 1.46, 0.62], [1, 0.6, 1]);
    // liten kamelsvans bak
    chain(b, [[0, Y + 0.1, -0.5], [0, Y - 0.05, -0.6], [0, Y - 0.16, -0.62]], [0.03, 0.025, 0.02], cam, 5);
    b.sph(0.05, camD, [0, Y - 0.2, -0.62], [0.8, 1.3, 0.8]);
    return b.done();
  },
};
