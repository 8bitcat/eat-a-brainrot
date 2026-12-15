// Månbasens brainrots, del 3 (1.1): de kosmiska topparna. Samma byggare som js/models.js.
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
// kedja av kulor genom punkterna P med radierna R, länkade med cylindrar
function chain(b, P, R, c, seg = 6) {
  for (let i = 0; i < P.length; i++) {
    const ci = Array.isArray(c) ? c[i % c.length] : c;
    b.sph(R[i], ci, P[i]);
    if (i) stick(b, P[i - 1], P[i], R[i - 1], ci, R[i], seg);
  }
}
// leende som en båge av mörka kulor
function smile(b, cx, cy, z, w, curve, r, c = INK) {
  for (let i = 0; i <= 6; i++) { const t = i / 3 - 1; b.sph(r, c, [cx + t * w, cy + curve * t * t, z], [1, 1, 0.5]); }
}
// platt skiva (fena, vinge, mantel) genom de konvexa hörnen P, tjocklek t
function slab(b, P, t, c) {
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], u = sub(P[1], P[0]), v = sub(P[2], P[0]);
  let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const l = Math.hypot(...n); n = n.map((x) => x / l * t / 2);
  const T = P.map((p) => [p[0] + n[0], p[1] + n[1], p[2] + n[2]]), D = P.map((p) => [p[0] - n[0], p[1] - n[1], p[2] - n[2]]), a = [];
  for (let i = 1; i < P.length - 1; i++) a.push(...T[0], ...T[i], ...T[i + 1], ...D[0], ...D[i + 1], ...D[i]);
  for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; a.push(...T[i], ...D[i], ...D[j], ...T[i], ...D[j], ...T[j]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals();
  return b.add(g, c);
}
// rund ring med fler segment än b.tor (för stora ringar), arc = båge
const ring = (b, rad, tube, c, p, r, s, seg = 24, arc = PI * 2) => b.add(new THREE.TorusGeometry(rad, tube, 4, seg, arc), c, p, r, s);
// HSL (0–1) till hex
function hsl(h, s, l) {
  h = ((h % 1) + 1) % 1;
  const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h * 12) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return (Math.round(f(0) * 255) << 16) | (Math.round(f(8) * 255) << 8) | Math.round(f(4) * 255);
}
// krona: guldband med uddar och ädelstenar runt (x, y, z), radie r
function crown(b, x, y, z, r, gold = 0xffc83a, gems = [0xe8343a, 0x3a8aff, 0x3adf7a], n = 5) {
  b.cyl(r, r * 0.88, r * 0.55, gold, [x, y, z], undefined, 10).tor(r * 0.97, r * 0.1, 0xffe27a, [x, y - r * 0.24, z], [PI / 2, 0, 0]);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2, px = x + Math.sin(a) * r * 0.92, pz = z + Math.cos(a) * r * 0.92;
    b.cone(r * 0.22, r * 0.6, gold, [px, y + r * 0.55, pz], undefined, 5).sph(r * 0.1, gems[i % gems.length], [px, y + r * 0.88, pz]);
    b.sph(r * 0.13, gems[(i + 1) % gems.length], [x + Math.sin(a) * r * 0.98, y, z + Math.cos(a) * r * 0.98], [1, 1, 0.6], [0, a, 0]);
  }
}

export const SPACE3 = {
  seahorse() {    // Missilone Ippocampo – raket som är en sjöhäst: ringlad svans, raketfenor, nosen är noskonen
    const b = new B(), tq = 0x2fc8c0, tqD = 0x1d8f9a, cream = 0xfff0c8, gold = 0xffc83a, red = 0xe8343a, wht = 0xf4f6ff, glass = 0x9ae8ff, steel = 0x5a6478, f1 = 0xfff27a, f2 = 0xff9a2a, f3 = 0xff4a2a;
    // raketkroppen = sjöhästens bål
    b.sph(0.36, tq, [0, 0.74, 0], [1, 0.6, 1]);
    b.cyl(0.37, 0.34, 0.5, tq, [0, 0.98, 0.02], undefined, 12).cyl(0.33, 0.37, 0.5, tq, [0, 1.48, 0.02], undefined, 12).cyl(0.24, 0.33, 0.3, tq, [0, 1.88, 0.02], undefined, 12);
    for (const y of [0.98, 1.24, 1.73]) b.tor(0.36, 0.035, gold, [0, y, 0.02], [PI / 2, 0, 0]);
    // magplattor framtill
    b.sph(0.34, tq, [0, 1.12, 0.1], [1, 1.35, 1]);
    for (let k = 0; k < 6; k++) b.sph(0.2, k % 2 ? cream : 0xffe2a0, [0, 0.8 + k * 0.17, 0.3 + 0.12 * Math.sin((k / 5) * PI * 0.9)], [1.05, 0.38, 0.55]);
    // runda fönster på sidorna
    for (const s of [-1, 1]) { b.cyl(0.1, 0.1, 0.05, glass, [s * 0.35, 1.48, 0.0], [0, 0, PI / 2], 10); ring(b, 0.1, 0.025, gold, [s * 0.36, 1.48, 0.0], [0, PI / 2, 0], undefined, 12); }
    // huvudet med nosen som noskon
    b.sph(0.3, tq, [0, 2.12, 0.08], [0.9, 1, 1.15]);
    stick(b, [0, 2.04, 0.28], [0, 1.84, 0.7], 0.12, tq, 0.09, 8);
    b.tor(0.1, 0.03, gold, [0, 1.85, 0.68], [-0.45, 0, 0]);
    spike(b, [0, 1.84, 0.7], [0, -0.5, 1], 0.1, 0.32, red, 8);
    crown(b, 0, 2.42, 0.02, 0.15, gold, [red, 0x3a8aff, 0x3adf7a], 5);
    for (const s of [-1, 1]) {
      eyeDir(b, s * 0.19, 2.2, 0.27, 0.13, [s * 0.5, 0.05, 1]);
      b.sph(0.05, 0xff7aa0, [s * 0.22, 2.02, 0.3], [1.2, 0.7, 0.5]);
      // små bröstfenor bakom ögonen
      slab(b, [[s * 0.25, 2.12, -0.06], [s * 0.46, 2.26, -0.14], [s * 0.46, 1.98, -0.22]], 0.03, cream);
      // raketfenor nertill, med boosters och lågor
      slab(b, [[s * 0.33, 1.25, -0.03], [s * 0.82, 0.9, -0.05], [s * 0.82, 0.55, -0.05], [s * 0.33, 0.82, -0.03]], 0.05, red);
      stick(b, [s * 0.33, 1.25, -0.03], [s * 0.82, 0.9, -0.05], 0.025, gold);
      b.cyl(0.11, 0.11, 0.5, wht, [s * 0.86, 0.72, -0.05], undefined, 8).tor(0.11, 0.025, gold, [s * 0.86, 0.9, -0.05], [PI / 2, 0, 0]);
      b.cone(0.11, 0.24, red, [s * 0.86, 1.09, -0.05], undefined, 8);
      b.cyl(0.08, 0.12, 0.08, steel, [s * 0.86, 0.43, -0.05], undefined, 8);
      b.cone(0.065, 0.4, f3, [s * 0.86, 0.19, -0.05], [PI, 0, 0], 6).cone(0.1, 0.3, f2, [s * 0.86, 0.24, -0.05], [PI, 0, 0], 7).cone(0.13, 0.18, f1, [s * 0.86, 0.3, -0.05], [PI, 0, 0], 7);
    }
    // ryggfenan = sjöhästfena med guldstrålar
    slab(b, [[0, 1.78, -0.26], [0, 1.4, -0.72], [0, 1.02, -0.7], [0, 1.05, -0.33]], 0.05, red);
    for (const t of [0.15, 0.45, 0.75]) stick(b, [0, 1.75 - t * 0.7, -0.3], [0, 1.4 - t * 0.38 + 0.05, -0.71], 0.018, gold);
    // ringlad svans som står på marken och snurrar ut åt sidan (syns framifrån)
    const P = [[0, 0.58, 0.02]], R = [0.14];
    for (let k = 0; k <= 18; k++) {
      const t = k / 18, th = -PI / 2 - t * PI * 2 * 1.4, r = 0.3 * (1 - 0.72 * t);
      P.push([0.3 + r * Math.sin(th), 0.36 + r * Math.cos(th), 0.06]); R.push(0.13 - 0.085 * t);
    }
    chain(b, P, R, [tq, tqD]);
    b.sph(0.05, gold, P[P.length - 1]);
    return b.done();
  },
  sun() {         // Solone Istrice – solen som ett piggsvin: taggarna är solstrålar
    const b = new B(), y1 = 0xffcf2a, y2 = 0xfff2a0, or = 0xff9a1a, or2 = 0xff6a1a, tip = 0xfffbe0, face = 0xffeaa8, nose = 0x8a3a1a, feet = 0xe0701a, pink = 0xff7a9a, gold = 0xffc23a;
    const C = [0, 0.95, 0], R = 0.72;
    b.sph(R, y1, C).sph(R * 0.8, 0xffe04a, [0, 1.0, 0.18], [1, 1, 0.9]);
    // taggar/strålar runt om, svepta bakåt, ljusa spetsar
    const N = 96;
    for (let i = 0; i < N; i++) {
      const y = 1 - 2 * (i + 0.5) / N, rr = Math.sqrt(1 - y * y), th = i * 2.39996, n = [Math.cos(th) * rr, y, Math.sin(th) * rr];
      if ((n[2] > 0.3 && n[1] < 0.6) || n[1] < -0.55 || (n[1] > 0.82 && n[2] > -0.2)) continue;
      const d = [n[0], n[1] + 0.08, n[2] - 0.3], base = [C[0] + n[0] * R * 0.85, C[1] + n[1] * R * 0.85, C[2] + n[2] * R * 0.85];
      const L = 0.48 + (i % 3 === 0 ? 0.22 : 0) + (i % 5 === 0 ? 0.1 : 0), c = [or, or2, or][i % 3];
      spike(b, base, d, 0.075, L, i % 2 ? tip : y2, 5);
      spike(b, base, d, 0.088, L * 0.72, 0xffd84a, 5);
      spike(b, base, d, 0.1, L * 0.42, c, 5);
    }
    // ansiktet med piggsvinsnos
    b.sph(0.46, face, [0, 0.9, 0.38], [1.05, 0.9, 0.62]);
    b.sph(0.2, face, [0, 0.8, 0.8], [1.1, 0.8, 1]).sph(0.075, nose, [0, 0.84, 0.99], [1.2, 0.9, 0.9]);
    smile(b, 0, 0.66, 0.84, 0.09, 0.05, 0.022);
    for (const s of [-1, 1]) {
      b.eye(s * 0.24, 1.08, 0.72, 0.15);
      b.box(0.14, 0.035, 0.04, nose, [s * 0.25, 1.33, 0.68], [0, 0, -s * 0.2]);
      b.sph(0.08, pink, [s * 0.4, 0.86, 0.66], [1.2, 0.7, 0.5]);
      b.sph(0.12, or, [s * 0.46, 1.4, 0.36], [1, 1, 0.6]).sph(0.07, pink, [s * 0.46, 1.4, 0.42], [1, 1, 0.4]);
      // fötter och tassar
      for (const z of [-0.28, 0.3]) {
        b.cyl(0.1, 0.12, 0.2, feet, [s * 0.32, 0.18, z]).sph(0.14, feet, [s * 0.32, 0.07, z + 0.06], [1, 0.55, 1.3]);
        for (const k of [-1, 0, 1]) b.sph(0.035, nose, [s * 0.32 + k * 0.06, 0.05, z + 0.22]);
      }
      b.sph(0.1, feet, [s * 0.36, 0.62, 0.68], [1, 0.8, 1]);
    }
    // gyllene solkrona på huvudet
    crown(b, 0, 1.7, 0.1, 0.2, gold, [0xff3a3a, 0xffffff, 0xff8a1a], 6);
    return b.done();
  },
  galaxy() {      // Galassia Chiocciola – snigel vars skal är en spiralgalax
    const b = new B(), sl = 0x7aefd0, slD = 0x3ac0a8, slL = 0xc8fff0, sh = 0x3a1a8a, sh2 = 0x5a2ab0, pk = 0xff6ad8, cy = 0x6ad8ff, wht = 0xffffff, core = 0xfff2a0, gold = 0xffc83a, pink = 0xff8ab0;
    // foten
    b.sph(0.5, sl, [0, 0.2, 0.05], [0.85, 0.42, 1.95]).sph(0.5, slL, [0, 0.12, 0.05], [0.95, 0.24, 2.0]);
    // halsen och huvudet
    chain(b, [[0, 0.32, 0.7], [0, 0.55, 0.9], [0, 0.82, 1.0]], [0.3, 0.28, 0.27], sl);
    b.sph(0.32, sl, [0, 0.95, 1.02], [1, 0.95, 1]);
    for (const s of [-1, 1]) {
      stick(b, [s * 0.12, 1.15, 1.0], [s * 0.24, 1.58, 1.06], 0.05, sl, 0.04);
      b.sph(0.06, slD, [s * 0.24, 1.58, 1.06]);
      eyeDir(b, s * 0.24, 1.66, 1.08, 0.14, [s * 0.25, 0, 1]);
      stick(b, [s * 0.14, 0.86, 1.26], [s * 0.3, 0.8, 1.5], 0.04, sl, 0.03);
      b.sph(0.04, slD, [s * 0.3, 0.8, 1.5]);
      b.sph(0.06, pink, [s * 0.22, 0.88, 1.28], [1.2, 0.7, 0.5]);
    }
    smile(b, 0, 0.84, 1.33, 0.08, 0.04, 0.02);
    // skalet = spiralgalax
    const S = [0, 0.98, -0.28], Rs = 0.74, W = 0.62;
    b.sph(Rs, sh, S, [W, 1, 1]);
    ring(b, Rs, 0.045, gold, S, [0, PI / 2, 0]);
    for (const s of [-1, 1]) {
      const at = (rho, ang) => [s * (Rs * W * Math.sqrt(Math.max(0, 1 - (rho / Rs) ** 2)) + 0.01), S[1] + rho * Math.sin(ang), S[2] + rho * Math.cos(ang)];
      b.sph(0.5, sh2, [s * 0.18, S[1], S[2]], [0.4, 1, 1]);
      for (let k = 0; k < 2; k++) for (let j = 0; j <= 15; j++) {
        const t = j / 15, rho = 0.07 + t * 0.58, ang = k * PI + t * 3.8 * s;
        b.sph(0.065 + 0.035 * (1 - t), k ? cy : pk, at(rho, ang), [0.45, 1, 1], [0, 0, 0]);
        if (j % 3 === 1) b.sph(0.03, wht, at(rho + 0.09, ang + 0.15 * s), [0.5, 1, 1]);
      }
      b.sph(0.13, core, at(0, 0), [0.6, 1, 1]).sph(0.07, wht, at(0, 0).map((v, i) => i ? v : v + s * 0.05));
    }
    for (const [x, y, z] of [[0.15, 1.7, -0.1], [-0.12, 1.68, -0.5], [0.05, 1.6, -0.85]]) b.sph(0.04, wht, [x, y, z]);
    // liten ringplanet som månar runt skalet, på en ljusstrimma
    stick(b, [0, 1.72, -0.28], [0, 1.95, -0.28], 0.015, gold);
    b.sph(0.12, pk, [0, 2.02, -0.28]).tor(0.18, 0.02, core, [0, 2.02, -0.28], [PI / 2 - 0.3, 0, 0]);
    // slemspår bakom
    b.cyl(0.32, 0.32, 0.02, slL, [0, 0.01, -1.05], undefined, 10, [1, 1, 1.2]);
    return b.done();
  },
  mothership() {  // Astronave Cicala – moderskepp som är en cikada: tefatsskrov, genomskinliga vingar, facettögon
    const b = new B(), gr = 0x4ab86a, grD = 0x2a7a4a, grL = 0x9ae07a, silv = 0xc8d0e0, silvD = 0x8a94aa, gold = 0xffc83a, wing = 0xa8e4f8, vein = 0x2a6a8a, ruby = 0xd8303a, beam = 0xc8fff0;
    const lights = [0x6ae8ff, 0xffe14a, 0xff6ad8];
    // tefatet
    b.cyl(1.0, 1.25, 0.14, silv, [0, 0.72, 0], undefined, 24).cyl(1.25, 0.6, 0.22, silvD, [0, 0.54, 0], undefined, 24);
    ring(b, 1.25, 0.04, gold, [0, 0.65, 0], [PI / 2, 0, 0], undefined, 32);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; b.sph(0.065, lights[i % 3], [Math.sin(a) * 1.27, 0.65, Math.cos(a) * 1.27]); }
    ring(b, 1.1, 0.04, 0x8a6ae8, [0, 0.77, 0], [PI / 2, 0, 0], undefined, 32);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 + 0.2; b.sph(0.075, 0x9ae8ff, [Math.sin(a) * 0.95, 0.8, Math.cos(a) * 0.95], [1, 0.6, 1]); }
    // dragstråle och landningsben
    b.sph(0.26, 0xbff4ff, [0, 0.44, 0], [1, 0.4, 1]).cone(0.5, 0.42, beam, [0, 0.21, 0], undefined, 12);
    for (const s of [-1, 1]) for (const z of [-0.5, 0, 0.5]) {
      const top = [s * 0.55, 0.52, z], knee = [s * 0.9, 0.42, z * 1.25], ft = [s * 1.0, 0.05, z * 1.35];
      stick(b, top, knee, 0.05, grD); b.sph(0.05, grD, knee); stick(b, knee, ft, 0.04, grD);
      b.cyl(0.09, 0.11, 0.05, gold, [ft[0], 0.025, ft[2]], undefined, 8);
    }
    // cikadakroppen
    b.sph(0.6, gr, [0, 1.0, -0.4], [0.85, 0.62, 1.4]);
    for (const z of [-0.65, -0.92, -1.18]) b.sph(0.48, grD, [0, 0.95, z], [0.8 - (z + 0.65) * 0.35, 0.5, 0.12]);
    b.sph(0.55, gr, [0, 1.1, 0.32], [1.05, 0.72, 0.9]).sph(0.36, grL, [0, 1.38, 0.38], [1, 0.4, 0.8]);
    b.sph(0.32, 0x9ae8ff, [0, 1.42, 0.3], [1, 0.62, 1]).tor(0.3, 0.035, gold, [0, 1.38, 0.3], [PI / 2, 0, 0]).sph(0.06, lights[2], [0, 1.62, 0.3]);
    // huvudet: brett, stora facettögon, tre punktögon som lampor
    const H = [0, 1.05, 0.98];
    b.sph(0.36, gr, H, [1.45, 0.85, 0.85]);
    for (let k = 0; k < 4; k++) b.box(0.28 - k * 0.05, 0.028, 0.03, grL, [0, 0.88 + k * 0.07, 1.27 - k * 0.01]);
    smile(b, 0, 1.03, 1.28, 0.08, 0.03, 0.022);
    for (const s of [-1, 1]) {
      const E = [s * 0.52, 1.14, 1.02];
      b.sph(0.3, ruby, E);
      for (const [dx, dy] of [[0.05, 0.14], [-0.08, -0.06], [0.1, -0.12], [-0.02, 0.21]]) b.sph(0.04, 0xff9a9a, [E[0] + s * (0.12 + dx * 0.36), E[1] + dy, E[2] + 0.21 + dx * 0.24]);
      b.sph(0.18, 0x1a1020, [E[0] + s * 0.05, E[1], E[2] + 0.16]).sph(0.06, 0xffffff, [E[0] + s * 0.03, E[1] + 0.07, E[2] + 0.32]);
      stick(b, [s * 0.18, 1.28, 1.1], [s * 0.5, 1.78, 1.22], 0.03, grD);
      b.sph(0.07, lights[1], [s * 0.5, 1.78, 1.22]);
    }
    for (const [x, y] of [[0, 1.33], [-0.1, 1.27], [0.1, 1.27]]) b.sph(0.05, lights[0], [x, y, 1.18]);
    // vingarna: tak över ryggen, ådror och guldkant
    for (const s of [-1, 1]) {
      const A = [s * 0.12, 1.5, 0.42], Bw = [s * 0.82, 1.26, 0.2], Cw = [s * 1.05, 0.95, -1.3], Dw = [s * 0.3, 1.3, -1.62];
      slab(b, [A, Bw, Cw, Dw], 0.03, wing);
      const L = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + 0.025, p[2] + (q[2] - p[2]) * t];
      stick(b, L(A, A, 0), L(Bw, Cw, 0.15), 0.014, vein); stick(b, L(A, A, 0), L(Bw, Cw, 0.55), 0.014, vein); stick(b, L(A, A, 0), L(Cw, Dw, 0.25), 0.014, vein); stick(b, L(A, A, 0), L(Cw, Dw, 0.7), 0.014, vein);
      stick(b, L(Bw, Cw, 0.55), L(Cw, Dw, 0.25), 0.012, vein); stick(b, L(Bw, Cw, 0.15), L(A, Dw, 0.4), 0.012, vein);
      stick(b, Bw, Cw, 0.022, gold); stick(b, Cw, Dw, 0.022, gold);
    }
    return b.done();
  },
  quasar() {      // Quasarone Axolotto – axolotl som ringlar runt en kvasar med ljusstrålar upp och ner
    const b = new B(), pk = 0xffa6c8, pkL = 0xffd6e4, pkD = 0xe86a9a, gill = 0xff3f8f, gill2 = 0xc8206a, d1 = 0xfff09a, d2 = 0xffb43a, d3 = 0xff6a2a, jet = 0x7ae8ff, jetL = 0xd8fbff, wht = 0xffffff, gold = 0xffc83a;
    const C = [0, 1.2, 0], tilt = 0.12;
    // ackretionsskivan och kärnan
    b.cyl(1.0, 1.0, 0.04, d3, C, [tilt, 0, 0], 24).cyl(0.8, 0.8, 0.07, d2, C, [tilt, 0, 0], 24).cyl(0.5, 0.5, 0.1, d1, C, [tilt, 0, 0], 20);
    ring(b, 1.0, 0.035, gold, C, [PI / 2 + tilt, 0, 0], undefined, 32);
    b.sph(0.27, wht, C);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; spike(b, C, [Math.sin(a), 0.15 * (i % 2 ? 1 : -1), Math.cos(a)], 0.05, 0.45, jetL, 4); }
    // strålarna upp och ner (den nedre bär upp alltihop)
    b.cone(0.15, 1.35, jet, [0, C[1] + 0.2 + 0.675, 0], undefined, 8).cone(0.07, 1.4, wht, [0, C[1] + 0.2 + 0.7, 0], undefined, 6);
    b.cone(0.15, 1.0, jet, [0, C[1] - 0.2 - 0.5, 0], [PI, 0, 0], 8).cone(0.07, 1.05, wht, [0, C[1] - 0.18 - 0.52, 0], [PI, 0, 0], 6);
    for (const [y, r] of [[1.62, 0.15], [1.95, 0.12], [2.25, 0.09], [0.85, 0.13], [0.55, 0.1]]) b.tor(r, 0.022, jetL, [0, y, 0], [PI / 2, 0, 0]);
    b.sph(0.32, jetL, [0, 0.03, 0], [1, 0.18, 1]).tor(0.45, 0.025, jet, [0, 0.02, 0], [PI / 2, 0, 0]);
    // axolotlkroppen i en ring runt skivan, huvudet framme
    const Rr = 0.72, top = (a, r) => { const z = Math.cos(a) * Rr; return [Math.sin(a) * Rr, C[1] - Math.sin(tilt) * z + 0.04 + r, z]; };
    const P = [], R = [];
    for (let k = 0; k <= 20; k++) { const t = k / 20, a = 0.42 + t * (PI * 2 - 1.75), r = 0.21 - 0.14 * t; P.push(top(a, r)); R.push(r); }
    chain(b, P, R, pk, 7);
    const fin = (k) => 0.04 + 0.26 * Math.max(0, (k / (P.length - 1) - 0.45) / 0.55) ** 1.5;
    for (let k = 1; k < P.length; k++) {
      const f0 = fin(k - 1), f1 = fin(k), q0 = P[k - 1], q1 = P[k];
      slab(b, [[q0[0], q0[1] + R[k - 1] * 0.7, q0[2]], [q1[0], q1[1] + R[k] * 0.7, q1[2]], [q1[0], q1[1] + R[k] + f1, q1[2]], [q0[0], q0[1] + R[k - 1] + f0, q0[2]]], 0.025, pkL);
    }
    { const q = P[P.length - 1], a = 0.42 + (PI * 2 - 1.75), dx = Math.cos(a), dz = -Math.sin(a);
      slab(b, [[q[0], q[1] + 0.3, q[2]], [q[0], q[1] - 0.04, q[2]], [q[0] + dx * 0.32, q[1] + 0.04, q[2] + dz * 0.32], [q[0] + dx * 0.3, q[1] + 0.22, q[2] + dz * 0.3]], 0.025, pkL); }
    // ben på skivan
    for (const a of [0.7, 3.4]) for (const o of [-1, 1]) {
      const p = top(a, 0.12), ft = [Math.sin(a) * (Rr + o * 0.26), p[1] - 0.08, Math.cos(a) * (Rr + o * 0.26)];
      stick(b, p, ft, 0.06, pk, 0.045); b.sph(0.07, pkD, ft, [1, 0.6, 1]);
    }
    // huvudet
    const H = [0, 1.36, 0.84];
    stick(b, top(0.42, 0.2), [0, 1.33, 0.74], 0.2, pk, 0.24, 8);
    b.sph(0.32, pk, H, [1.45, 0.85, 1.05]).sph(0.2, pkL, [0, 1.22, 0.98], [1.6, 0.6, 0.8]);
    for (const s of [-1, 1]) {
      b.eye(s * 0.2, 1.47, 1.1, 0.11);
      b.sph(0.06, pkD, [s * 0.33, 1.33, 1.08], [1.2, 0.7, 0.5]);
      // fransiga gälar: tre stjälkar med fjädrar
      for (const [dy, dz, L] of [[0.75, -0.25, 0.42], [0.2, -0.35, 0.46], [-0.35, -0.3, 0.38]]) {
        const base = [s * 0.4, H[1] + 0.06, H[2] - 0.06], d = [s * 1, dy, dz], l = Math.hypot(...d), u = d.map((v) => v / l);
        const tipP = [base[0] + u[0] * L, base[1] + u[1] * L, base[2] + u[2] * L];
        stick(b, base, tipP, 0.04, gill2, 0.03);
        for (let j = 1; j <= 3; j++) { const t = j / 3.3; b.sph(0.065, gill, [base[0] + u[0] * L * t, base[1] + u[1] * L * t + 0.03, base[2] + u[2] * L * t - 0.02], [1, 0.7, 1]); }
        b.sph(0.06, gill, tipP);
      }
    }
    smile(b, 0, 1.3, 1.17, 0.12, 0.05, 0.022);
    crown(b, 0, 1.68, 0.78, 0.13, gold, [jet, 0xff3f8f, 0xffe14a], 5);
    return b.done();
  },
  dodoegg() {     // Uovone Dodo – kosmiskt ägg med stjärnprickar, en dront kläcks ur toppen
    const b = new B(), egg = 0x6a3ad0, eggL = 0x8a5ae8, band = 0xd85ae0, inner = 0xeadcff, crack = 0x2a0f50, star = 0xffe14a, cyan = 0x7ae8ff, wht = 0xffffff;
    const grey = 0x8e9cc4, greyL = 0xdbe2f4, beak = 0xf2d860, beakT = 0xe08a3a, beakB = 0xffb0a0, gold = 0xffc83a;
    const Y0 = 0.14, E = [[0.001, 0], [0.3, 0.03], [0.55, 0.18], [0.7, 0.42], [0.76, 0.72], [0.74, 1.0], [0.66, 1.28], [0.55, 1.5]];
    const rAt = (y) => { for (let i = 1; i < E.length; i++) if (y <= E[i][1]) { const t = (y - E[i - 1][1]) / (E[i][1] - E[i - 1][1]); return E[i - 1][0] + (E[i][0] - E[i - 1][0]) * t; } return E[E.length - 1][0]; };
    const S = (a, y, o = 0.01) => { const r = rAt(y) + o; return [Math.sin(a) * r, y + Y0, Math.cos(a) * r]; };
    // guldfot
    b.cyl(0.5, 0.56, 0.08, gold, [0, 0.04, 0], undefined, 12).cyl(0.36, 0.44, 0.08, 0x4a2a8a, [0, 0.11, 0], undefined, 12);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 + 0.3; spike(b, [Math.sin(a) * 0.4, 0.12, Math.cos(a) * 0.4], [Math.sin(a) * 0.5, 1, Math.cos(a) * 0.5], 0.06, 0.32, gold, 5); b.sph(0.05, [0xe8343a, cyan, 0x3adf7a][i % 3], [Math.sin(a) * 0.53, 0.09, Math.cos(a) * 0.53]); }
    // ägget (svarvat), insidan och stjärnprickar
    const lat = (pts) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 12).toNonIndexed(); g.computeVertexNormals(); return g; };
    b.add(lat(E), egg, [0, Y0, 0]);
    b.add(lat(E.slice(4).map(([r, y]) => [r * 0.92, y]).reverse()), inner, [0, Y0, 0]);
    for (const y of [0.6, 0.66]) ring(b, rAt(y) + 0.005, 0.03, band, [0, y + Y0, 0], [PI / 2, 0, 0], undefined, 16);
    for (let i = 0; i < 44; i++) {
      const y = 0.12 + ((i * 0.618) % 1) * 1.3, a = i * 2.4, c = [star, wht, cyan, eggL][i % 4], s = i % 4 === 3 ? 0.1 : 0.06;
      b.sph(s, c, S(a, y, 0), [1, 1, 0.35], [0, a, 0]);
    }
    // fyrspetsiga stjärnor
    for (const [a, y, s] of [[-0.35, 1.05, 0.16], [0.55, 0.38, 0.13], [1.9, 1.2, 0.14], [-2.2, 0.5, 0.15]]) {
      const p = S(a, y, 0.01);
      for (const r of [0, PI / 2]) b.box(s, 0.035, 0.03, star, p, [0, a, r]);
      b.box(s * 0.45, s * 0.45, 0.04, star, p, [0, a, PI / 4]);
    }
    // sprickor
    for (const Z of [[[0.15, 1.5], [0.32, 1.33], [0.16, 1.17], [0.3, 1.0], [0.2, 0.88]], [[-1.3, 1.5], [-1.1, 1.32], [-1.28, 1.15]], [[2.6, 1.5], [2.8, 1.3], [2.6, 1.1]]])
      for (let k = 1; k < Z.length; k++) stick(b, S(Z[k - 1][0], Z[k - 1][1]), S(Z[k][0], Z[k][1]), 0.022, crack);
    // taggig skalkant
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2, h = 0.14 + ((i * 7) % 5) * 0.04, r = 0.52;
      b.cone(0.13, h, egg, [Math.sin(a) * r, 1.5 + Y0 + h / 2 - 0.02, Math.cos(a) * r], [0, a, 0], 4, [1, 1, 0.3]);
    }
    // skalbitar på marken
    slab(b, [[0.55, 0.04, 0.6], [0.8, 0.04, 0.42], [0.86, 0.04, 0.66], [0.7, 0.04, 0.8]], 0.06, egg);
    slab(b, [[-0.6, 0.04, 0.58], [-0.82, 0.04, 0.5], [-0.78, 0.04, 0.74]], 0.06, eggL);
    // dronten
    const T = 1.5 + Y0;
    b.sph(0.46, grey, [0, T + 0.12, 0], [1, 0.85, 0.95]).sph(0.32, greyL, [0, T + 0.12, 0.2], [1, 0.9, 0.7]);
    stick(b, [0, T + 0.3, 0.02], [0, T + 0.6, 0.08], 0.2, grey, 0.2);
    const Hd = [0, T + 0.72, 0.1];
    b.sph(0.3, grey, Hd, [1, 0.95, 1]);
    b.sph(0.15, beakB, [0, Hd[1] - 0.06, Hd[2] + 0.26], [1.1, 0.95, 1]);
    stick(b, [0, Hd[1] - 0.06, Hd[2] + 0.3], [0, Hd[1] - 0.1, Hd[2] + 0.6], 0.13, beak, 0.12, 8);
    b.sph(0.13, beakT, [0, Hd[1] - 0.1, Hd[2] + 0.62], [1, 1.1, 1.15]);
    spike(b, [0, Hd[1] - 0.15, Hd[2] + 0.66], [0, -1, 0.35], 0.07, 0.14, beakT, 5);
    b.box(0.2, 0.02, 0.2, 0x9a5a2a, [0, Hd[1] - 0.12, Hd[2] + 0.45]);
    for (const s of [-1, 1]) {
      eyeDir(b, s * 0.17, Hd[1] + 0.08, Hd[2] + 0.2, 0.12, [s * 0.4, 0, 1]);
      b.sph(0.03, INK, [s * 0.05, Hd[1] - 0.04, Hd[2] + 0.66]);
      // små vingar över skalkanten
      b.sph(0.2, grey, [s * 0.5, T + 0.12, 0.08], [0.45, 0.85, 1.1], [0, 0, -s * 0.5]);
      for (const k of [0, 1, 2]) b.sph(0.06, greyL, [s * (0.6 + k * 0.03), T - 0.02 - k * 0.05, 0.1 + k * 0.05], [0.6, 1, 0.8]);
    }
    // stjärtplym bakom
    for (const [x, d] of [[-0.12, [-0.4, 1, -0.6]], [0, [0, 1, -0.8]], [0.12, [0.4, 1, -0.6]]]) { spike(b, [x, T + 0.2, -0.38], d, 0.08, 0.32, wht, 5); b.sph(0.05, wht, [x + d[0] * 0.3, T + 0.2 + d[1] * 0.3, -0.38 + d[2] * 0.3]); }
    // skalbit som hatt med en stjärna
    b.sph(0.22, egg, [0.04, Hd[1] + 0.24, Hd[2] - 0.04], [1.05, 0.7, 1.05]);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * PI * 2; b.cone(0.07, 0.12, egg, [0.04 + Math.sin(a) * 0.2, Hd[1] + 0.15, Hd[2] - 0.04 + Math.cos(a) * 0.2], [PI, a, 0], 4, [1, 1, 0.4]); }
    b.sph(0.045, star, [0.02, Hd[1] + 0.33, Hd[2] + 0.12], [1, 1, 0.4]).sph(0.035, wht, [-0.1, Hd[1] + 0.3, Hd[2] + 0.08], [1, 1, 0.4]);
    // saturnusring runt ägget med en liten måne
    ring(b, 1.0, 0.035, gold, [0, 0.95, 0], [PI / 2 + 0.3, 0, 0.18], undefined, 36);
    b.sph(0.09, cyan, [0.96, 0.95 - 0.18 * 0.96 + 0.06, -0.25]);
    return b.done();
  },
  moonking() {    // Re Lunare Ermellino – hermelin med kungamantel, krona och månspira på en månskära
    const b = new B(), wht = 0xfafbff, shade = 0xdde2f0, pink = 0xffa0b8, blk = 0x1a1a24, moon = 0xffe98a, moonD = 0xe8c860, cape = 0xc0203f, capeD = 0x8a1030, gold = 0xffc83a, pur = 0x4a2a8a, glow = 0xfff8c8;
    const gems = [0xe8343a, 0x3a8aff, 0x3adf7a];
    // fot
    b.cyl(0.45, 0.55, 0.12, pur, [0, 0.06, 0], undefined, 12).cyl(0.3, 0.4, 0.1, gold, [0, 0.17, 0], undefined, 12);
    // månskäran (horn uppåt) som tron
    const Rm = 0.78, cym = 1.32, P = [], R = [];
    for (let k = 0; k <= 22; k++) { const ph = -1.95 + (k / 22) * 3.9; P.push([Rm * Math.sin(ph), cym - Rm * Math.cos(ph), -0.05]); R.push(0.07 + 0.27 * Math.cos((ph / 1.95) * PI / 2)); }
    chain(b, P, R, moon, 8);
    for (const [k, s] of [[4, 0.07], [7, 0.09], [15, 0.08], [18, 0.06], [9, 0.05]]) b.sph(s, moonD, [P[k][0], P[k][1], P[k][2] + R[k] * 0.9], [1, 1, 0.4]);
    for (const k of [0, 22]) { b.sph(0.08, gold, P[k]); spike(b, P[k], [P[k][0] * 0.2, 1, 0], 0.05, 0.16, gold, 5); }
    // manteln bakom
    slab(b, [[-0.28, 1.66, -0.12], [0.28, 1.66, -0.12], [0.66, 0.66, -0.46], [-0.66, 0.66, -0.46]], 0.06, cape);
    for (const s of [-1, 1]) slab(b, [[s * 0.28, 1.66, -0.1], [s * 0.38, 1.6, 0.1], [s * 0.6, 0.72, -0.05], [s * 0.66, 0.66, -0.44]], 0.05, capeD);
    stick(b, [-0.66, 0.66, -0.46], [0.66, 0.66, -0.46], 0.07, wht, 0.07, 8);
    for (const s of [-1, 1]) stick(b, [s * 0.38, 1.6, 0.1], [s * 0.62, 0.7, -0.02], 0.05, wht);
    for (let i = 0; i < 7; i++) b.sph(0.03, blk, [-0.54 + i * 0.18, 0.66, -0.39], [1, 1.6, 0.6]);
    for (const s of [-1, 1]) for (const t of [0.25, 0.6]) b.sph(0.025, blk, [s * (0.38 + 0.24 * t), 1.6 - 0.9 * t, 0.1 - 0.12 * t + 0.05], [1, 1.6, 0.6]);
    // hermelinkroppen
    b.sph(0.36, wht, [0, 1.2, 0.05], [0.8, 1.15, 0.75]).sph(0.26, shade, [0, 1.12, 0.22], [0.78, 1.05, 0.5]);
    for (const s of [-1, 1]) {
      b.sph(0.16, wht, [s * 0.2, 0.95, 0.2], [0.9, 0.75, 1.3]);
      b.sph(0.08, wht, [s * 0.2, 0.9, 0.38], [1, 0.7, 1.2]);
      for (const k of [-1, 0, 1]) b.sph(0.022, pink, [s * 0.2 + k * 0.04, 0.88, 0.47]);
    }
    // svansen med svart spets runt skäran
    chain(b, [[-0.15, 0.98, -0.2], [-0.45, 1.04, -0.02], [-0.5, 1.06, 0.24], [-0.36, 1.0, 0.42]], [0.1, 0.1, 0.09, 0.085], wht);
    b.sph(0.1, blk, [-0.26, 0.98, 0.5], [1.2, 1, 1.2]);
    // pälskrage
    b.tor(0.24, 0.08, wht, [0, 1.6, 0.0], [PI / 2, 0, 0]);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; b.sph(0.025, blk, [Math.sin(a) * 0.3, 1.62, Math.cos(a) * 0.3], [1, 1.6, 1]); }
    // huvudet
    const H = [0, 1.86, 0.1];
    b.sph(0.28, wht, H, [1.05, 0.95, 1]).sph(0.14, wht, [0, 1.78, 0.33], [1.1, 0.8, 1]);
    b.sph(0.045, blk, [0, 1.81, 0.46], [1.2, 0.9, 0.9]);
    smile(b, 0, 1.7, 0.43, 0.04, 0.025, 0.014);
    for (const s of [-1, 1]) {
      b.eye(s * 0.13, 1.93, 0.29, 0.1);
      b.sph(0.05, pink, [s * 0.21, 1.78, 0.3], [1.2, 0.7, 0.5]);
      b.sph(0.09, wht, [s * 0.21, 2.08, 0.02], [1, 1, 0.5]).sph(0.05, pink, [s * 0.21, 2.08, 0.06], [1, 1, 0.4]);
      for (const k of [-1, 1]) b.box(0.18, 0.01, 0.01, shade, [s * 0.2, 1.78 + k * 0.025, 0.4], [0, s * 0.4, s * k * 0.15]);
    }
    crown(b, 0, 2.16, 0.06, 0.16, gold, gems, 5);
    b.sph(0.12, cape, [0, 2.2, 0.06], [1, 0.7, 1]).sph(0.05, gold, [0, 2.32, 0.06]);
    // armar: vänster vilar, höger håller månspiran
    stick(b, [-0.22, 1.45, 0.12], [-0.16, 1.2, 0.3], 0.07, wht); b.sph(0.07, wht, [-0.16, 1.2, 0.32]);
    stick(b, [0.22, 1.45, 0.12], [0.36, 1.28, 0.3], 0.07, wht); b.sph(0.075, wht, [0.38, 1.28, 0.33]);
    stick(b, [0.4, 0.9, 0.34], [0.42, 2.0, 0.32], 0.03, gold);
    b.sph(0.05, gold, [0.4, 0.9, 0.34]).sph(0.045, gems[1], [0.41, 1.5, 0.33]).cone(0.07, 0.08, gold, [0.42, 2.03, 0.32], undefined, 6);
    b.sph(0.13, glow, [0.42, 2.18, 0.32]);
    ring(b, 0.17, 0.035, gold, [0.42, 2.18, 0.32], [0, 0, PI * 0.25], undefined, 12, PI * 1.1);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2 + 0.4; b.sph(0.025, glow, [0.42 + Math.sin(a) * 0.26, 2.18 + Math.cos(a) * 0.26, 0.32]); }
    return b.done();
  },
  infinity() {    // Infinito Serpentone – rymdorm i en oändlighetsslinga, neonfjäll, krönt huvud
    const b = new B(), mag = 0xff4ad8, magL = 0xffa8ee, gold = 0xffc83a, navy = 0x22205a, wht = 0xffffff, tongue = 0xff4a6a;
    const a = 1.05, cy = 0.86;
    const L = (t) => { const d = 1 + Math.sin(t) ** 2; return [a * Math.cos(t) / d, cy + 1.5 * a * Math.sin(t) * Math.cos(t) / d, 0.2 * Math.sin(t)]; };
    // sockel
    b.cyl(1, 1, 0.12, navy, [0, 0.06, 0], undefined, 18, [1.3, 1, 0.45]);
    ring(b, 1, 0.035, gold, [0, 0.12, 0], [PI / 2, 0, 0], [1.3, 0.45, 1], 28);
    for (let i = 0; i < 9; i++) { const t = i * 2.4; b.sph(0.03, i % 2 ? 0xffe14a : wht, [Math.cos(t) * 1.15 * ((i % 3) + 1) / 3, 0.125, Math.sin(t) * 0.38 * ((i % 3) + 1) / 3], [1, 0.3, 1]); }
    // kroppen längs ∞, regnbågsfärgad från stjärtspetsen till halsen
    const tA = PI / 2 + 0.32, tB = PI / 2 + PI * 2 - 0.34, N = 60, P = [], R = [], C = [];
    for (let i = 0; i <= N; i++) { const u = i / N; P.push(L(tA + u * (tB - tA))); R.push(0.05 + 0.13 * Math.min(1, u * 4)); C.push(hsl(0.55 - u * 0.67, 0.95, 0.58)); }
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = P[i], r = R[i], h = 0.55 - u * 0.67;
      b.sph(r, C[i], p);
      if (i) stick(b, P[i - 1], p, R[i - 1], C[i], r, 7);
      if (i % 2 === 0) b.sph(r * 0.38, hsl(h, 1, 0.84), [p[0], p[1], p[2] + r * 0.85], [1, 1, 0.5]);
      if (i % 4 === 2 && i > 4) { const cx = p[0] > 0 ? 0.62 : -0.62, d = [p[0] - cx, p[1] - cy, 0]; spike(b, p.map((v, k) => v + (d[k] / Math.hypot(d[0], d[1])) * r * 0.8), d, 0.05, 0.16, gold, 4); }
    }
    // stjärtspets med stjärna
    b.sph(0.07, wht, P[0]); for (const d of [[-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1]]) spike(b, P[0], d, 0.03, 0.14, gold, 4);
    // halsen upp till huvudet framför korsningen
    const H = [0, cy + 1.02, 0.36], end = P[N];
    chain(b, [end, [0.13, cy + 0.5, 0.28], [0.05, cy + 0.76, 0.32]], [R[N], 0.17, 0.18], [C[N], mag, mag], 7);
    b.sph(0.29, mag, H, [1.15, 0.9, 1.15]).sph(0.2, mag, [0, H[1] - 0.09, H[2] + 0.22], [1.1, 0.72, 1]);
    b.sph(0.18, magL, [0, H[1] - 0.17, H[2] + 0.18], [1.1, 0.45, 1]);
    for (const s of [-1, 1]) {
      b.eye(s * 0.15, H[1] + 0.08, H[2] + 0.25, 0.12);
      b.sph(0.022, INK, [s * 0.06, H[1] - 0.04, H[2] + 0.43]);
      b.sph(0.05, 0xff8ab0, [s * 0.25, H[1] - 0.08, H[2] + 0.24], [1.2, 0.7, 0.5]);
      slab(b, [[s * 0.3, H[1] + 0.05, H[2] - 0.05], [s * 0.52, H[1] + 0.2, H[2] - 0.2], [s * 0.46, H[1] - 0.06, H[2] - 0.22]], 0.03, gold);
    }
    smile(b, 0, H[1] - 0.14, H[2] + 0.4, 0.07, 0.03, 0.018);
    stick(b, [0, H[1] - 0.18, H[2] + 0.38], [0, H[1] - 0.24, H[2] + 0.56], 0.02, tongue);
    for (const s of [-1, 1]) spike(b, [0, H[1] - 0.24, H[2] + 0.56], [s * 0.5, -0.2, 1], 0.02, 0.08, tongue, 4);
    crown(b, 0, H[1] + 0.3, H[2] - 0.02, 0.17, gold, [0x3a8aff, 0xe8343a, 0x3adf7a], 5);
    b.sph(0.07, wht, [0, H[1] + 0.52, H[2] - 0.02]);
    for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0]]) spike(b, [0, H[1] + 0.52, H[2] - 0.02], d, 0.03, 0.14, 0xffe14a, 4);
    // glödande stjärnor i slingornas mitt
    b.sph(0.12, 0x7ae8ff, [-0.6, cy, 0]).sph(0.12, 0xffe14a, [0.6, cy, 0]);
    return b.done();
  },
};
