// Månbasens brainrots, del 2 (1.1). Samma byggare som js/models.js.
import { B, PI } from './builder.js';

const INK = 0x2b1240;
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
// kedja av länkar genom punkterna P med radierna R, leder som kulor
function chain(b, P, R, c, seg = 6) {
  for (let i = 0; i < P.length - 1; i++) { stick(b, P[i], P[i + 1], R[i], c, R[i + 1], seg); if (i > 0) b.sph(R[i], c, P[i]); }
}
// femuddig stjärna mot +z
function star(b, p, s, c = 0xffe14d) {
  b.sph(s * 0.3, c, p, [1, 1, 0.5]);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; b.cone(s * 0.2, s * 0.5, c, [p[0] - Math.sin(a) * s * 0.35, p[1] + Math.cos(a) * s * 0.35, p[2]], [0, 0, a], 4, [1, 1, 0.45]); }
}
// glittrande stjärna åt alla håll
function sparkle(b, p, s, c = 0xffffff) {
  b.sph(s * 0.28, c, p);
  for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) spike(b, p, d, s * 0.16, s, c, 4);
}

export const SPACE2 = {
  moonowl() {     // Lunetta Gufetta – månskära som är en uggla, sittande på ett moln
    const b = new B(), moon = 0xffd84a, moonL = 0xfff3b0, moonD = 0xe8a42a, owl = 0xb4a0f0, owlL = 0xeee6ff, owlD = 0x7e66d0, amber = 0xffb02a, beak = 0xff8a2a, cl = 0xffffff, clB = 0xcfe0ff;
    // molnet
    for (const [x, y, z, r] of [[-0.5, 0.2, 0.05, 0.26], [0, 0.24, 0.14, 0.32], [0.5, 0.2, 0.05, 0.26], [-0.26, 0.2, -0.24, 0.26], [0.28, 0.2, -0.24, 0.27], [0, 0.32, -0.1, 0.3], [-0.74, 0.14, -0.06, 0.17], [0.76, 0.14, -0.08, 0.17]]) b.sph(r, cl, [x, y, z]);
    for (const [x, z] of [[-0.38, 0.1], [0.38, 0.1], [0, -0.22]]) b.sph(0.3, clB, [x, 0.08, z], [1, 0.4, 1]);
    // månskäran: ytterkanten är en cirkel, tjockast nertill = kropp, hornen = uppfällda vingar
    const C = [0, 1.25, -0.05], Ro = 0.92, T = 2.35, n = 26, P = [], R = [], at = (t, r) => [Math.sin(t) * r, C[1] - Math.cos(t) * r, C[2]];
    for (let i = 0; i <= n; i++) { const t = -T + 2 * T * i / n, r = 0.045 + 0.27 * Math.pow(Math.cos(t / T * PI / 2), 1.1); P.push(at(t, Ro - r)); R.push(r); }
    chain(b, P, R, moon, 8);
    // fjäderfjäll på framsidan och kratrar
    for (const t of [-1.75, -1.4, -1.05, 1.05, 1.4, 1.75]) for (const k of [0.25, 0.6]) {
      const r = 0.045 + 0.27 * Math.pow(Math.cos(t / T * PI / 2), 1.1), p = at(t, Ro - r * (0.3 + k));
      b.sph(r * 0.32, k > 0.5 ? moonL : moonD, [p[0], p[1], C[2] + r * 0.78], [1, 1, 0.35]);
    }
    for (const [t, k] of [[-0.55, 0.5], [0.5, 0.3], [0.15, 0.75]]) { const r = 0.045 + 0.27 * Math.pow(Math.cos(t / T * PI / 2), 1.1), p = at(t, Ro - r * (0.4 + k)); b.sph(0.06, moonD, [p[0], p[1], C[2] + r * 0.85], [1, 1, 0.3]); }
    // vingspetsar: små stjärnor på hornen
    for (const s of [-1, 1]) { const p = at(s * T, Ro - 0.05); star(b, [p[0] + s * 0.04, p[1] + 0.1, C[2] + 0.04], 0.26, moonL); }
    // ugglehuvudet i skärans famn
    const H = [0, 1.22, 0.1];
    b.sph(0.4, owl, H).sph(0.3, owlL, [0, 1.04, 0.24], [1.05, 0.8, 0.7]);
    for (const k of [-1, 0, 1]) b.cone(0.045, 0.08, owlD, [k * 0.1, 0.98 + Math.abs(k) * 0.03, 0.46], [PI - 0.4, 0, 0], 4, [1, 1, 0.5]);
    for (const s of [-1, 1]) {
      b.sph(0.21, owlL, [s * 0.16, 1.28, 0.36], [1, 1, 0.45]);
      const x = s * 0.16, y = 1.29, z = 0.4;
      b.sph(0.16, 0xffffff, [x, y, z]).sph(0.115, amber, [x, y, z + 0.06], [1, 1, 0.7]).sph(0.075, 0x1a1020, [x, y, z + 0.1]).sph(0.028, 0xffffff, [x + s * 0.0 + 0.03, y + 0.045, z + 0.15]);
      b.box(0.17, 0.04, 0.04, owlD, [s * 0.17, 1.48, 0.43], [0, 0, -s * 0.25]);
      b.sph(0.05, 0xff8ac0, [s * 0.3, 1.12, 0.36], [1.2, 0.7, 0.5]);
      // örontofsar med stjärnspets
      spike(b, [s * 0.2, 1.52, 0.06], [s * 0.5, 1, 0], 0.09, 0.28, owl, 5);
      star(b, [s * 0.35, 1.8, 0.08], 0.15, 0xffe14d);
      // fötter som håller i molnet
      for (const k of [-1, 0, 1]) b.cone(0.03, 0.12, beak, [s * 0.15 + k * 0.05, 0.36, 0.28], [PI / 2 + 0.5, 0, 0], 4);
      b.sph(0.06, beak, [s * 0.15, 0.4, 0.2], [1.2, 0.7, 1]);
    }
    b.cone(0.065, 0.17, beak, [0, 1.15, 0.5], [2.6, 0, 0], 5);
    // stjärtfjädrar bak
    for (const k of [-1, 0, 1]) spike(b, [k * 0.1, 0.5, -0.2], [k * 0.3, -0.3, -1], 0.07, 0.3, owlD, 4, [1, 1, 0.4]);
    return b.done();
  },
  station() {     // Stazione Granchione – rymdstation som är en krabba
    const b = new B(), wht = 0xf2f4f8, gry = 0xa8b0c0, stl = 0x5a6272, red = 0xff5a3a, redD = 0xd03a2a, redL = 0xffa070, blue = 0x2a5adf, blueL = 0x6aa8ff, gold = 0xffc23a, win = 0x7fe8ff;
    // huvudmodulen (liggande cylinder) med dockningsportar i ändarna
    b.cyl(0.36, 0.36, 1.1, wht, [0, 0.78, 0], [0, 0, PI / 2], 12);
    for (const s of [-1, 1]) {
      b.cyl(0.3, 0.36, 0.12, gry, [s * 0.61, 0.78, 0], [0, 0, -s * PI / 2], 12);
      b.tor(0.22, 0.05, gold, [s * 0.68, 0.78, 0], [0, PI / 2, 0]).cyl(0.17, 0.17, 0.06, stl, [s * 0.69, 0.78, 0], [0, 0, PI / 2], 10);
      b.cyl(0.372, 0.372, 0.1, gold, [s * 0.36, 0.78, 0], [0, 0, PI / 2], 12);
    }
    // fönsterrad
    for (const x of [-0.42, -0.2, 0.2, 0.42]) b.tor(0.065, 0.018, gry, [x, 0.66, 0.335]).sph(0.06, win, [x, 0.66, 0.33], [1, 1, 0.45]);
    // krabbskalet ovanpå
    b.sph(0.55, red, [0, 0.98, -0.02], [1.15, 0.5, 0.85]);
    for (const [x, z, r] of [[0, 0.05, 0.14], [-0.3, -0.05, 0.09], [0.3, -0.05, 0.09], [-0.15, -0.28, 0.08], [0.17, -0.26, 0.07]]) b.sph(r, redL, [x, 1.22 - Math.abs(x) * 0.2, z], [1, 0.35, 1]);
    for (let k = 0; k < 9; k++) { const f = 0.35 + k * (PI - 0.7) / 8, cx = Math.cos(f), sz = Math.sin(f); spike(b, [0.63 * cx, 0.97, -0.02 + 0.47 * sz], [cx, 0.15, sz], 0.05, 0.12, redD, 4); }
    // mun
    b.box(0.2, 0.03, 0.03, INK, [0, 0.52, 0.32]).box(0.06, 0.03, 0.03, INK, [-0.12, 0.54, 0.31], [0, 0, -0.6]).box(0.06, 0.03, 0.03, INK, [0.12, 0.54, 0.31], [0, 0, 0.6]);
    // ögonstjälkar = periskop
    for (const s of [-1, 1]) {
      stick(b, [s * 0.16, 1.1, 0.25], [s * 0.24, 1.46, 0.34], 0.035, stl);
      b.tor(0.06, 0.02, gold, [s * 0.2, 1.28, 0.3], [PI / 2, 0, 0]);
      b.cyl(0.1, 0.12, 0.08, wht, [s * 0.24, 1.46, 0.34], undefined, 10);
      b.eye(s * 0.24, 1.58, 0.37, 0.13);
    }
    // radarparabol och antenn
    b.cyl(0.04, 0.05, 0.12, gry, [0.3, 1.25, -0.25], undefined, 6).cyl(0.17, 0.05, 0.07, wht, [0.3, 1.36, -0.25], [-0.5, 0, 0.35], 10).sph(0.03, gold, [0.27, 1.42, -0.2]);
    stick(b, [-0.25, 1.15, -0.25], [-0.32, 1.62, -0.35], 0.018, stl); b.sph(0.05, 0xff3a3a, [-0.32, 1.64, -0.35]);
    // armar med klor av solpaneler
    for (const s of [-1, 1]) {
      const S = [s * 0.58, 0.92, 0.12], E = [s * 0.92, 1.05, 0.3], W = [s * 0.92, 1.12, 0.58];
      stick(b, S, E, 0.06, red); b.sph(0.09, wht, E); stick(b, E, W, 0.065, red);
      b.box(0.26, 0.16, 0.22, wht, W).box(0.27, 0.05, 0.23, gold, [W[0], W[1], W[2]]);
      for (const [phi, L, w, dx] of [[s * 0.38, 0.64, 0.24, 0.08], [-s * 0.3, 0.5, 0.2, -0.08]]) {
        const o = [W[0] + s * dx, W[1] + 0.02, W[2] + 0.1], sn = Math.sin(phi), cs = Math.cos(phi), A = (d) => [o[0] + sn * d, o[1], o[2] + cs * d];
        b.box(w + 0.05, 0.04, L + 0.04, red, A(L / 2), [0, phi, 0]).box(w, 0.05, L, blue, A(L / 2), [0, phi, 0]);
        for (let k = 1; k < 4; k++) b.box(w, 0.055, 0.015, blueL, A(k * L / 4), [0, phi, 0]);
        b.box(0.015, 0.055, L, blueL, A(L / 2), [0, phi, 0]);
        b.sph(0.05, redD, A(L + 0.02));
      }
    }
    // ben som slutar i dockningsportar
    for (const s of [-1, 1]) for (const z of [-0.32, -0.08, 0.16]) {
      const Hp = [s * 0.42, 0.62, z], K = [s * 0.86, 0.74, z * 1.35 - 0.05], F = [s * 1.06, 0.14, z * 1.6 - 0.1];
      stick(b, Hp, K, 0.05, red); b.sph(0.065, wht, K); stick(b, K, F, 0.045, redD, 0.035);
      b.cyl(0.1, 0.12, 0.12, gry, [F[0], 0.06, F[2]], undefined, 8).tor(0.1, 0.03, gold, [F[0], 0.12, F[2]], [PI / 2, 0, 0]);
    }
    return b.done();
  },
  alien() {       // Alieno Gamberetto – storögd utomjordisk räka med strålpistol
    const b = new B(), pk = 0xff7aa8, pkD = 0xe04a8a, pkL = 0xffc6dc, tl = 0x3fd8c8, tlD = 0x1f9a9a, tlL = 0xa8fff0, glow = 0xd8ff4a, gold = 0xffc23a, sil = 0xc8d0dc, red = 0xff3a5a;
    // kroppen: välvd rygg, huvudet fram, svansen kröker ner bak
    const c = [0, 0.38, -0.22], Rr = 0.5, n = 8, P = [], R = [], F = [];
    for (let i = 0; i <= n; i++) { const f = 0.35 + 2.75 * i / n; F.push(f); P.push([0, c[1] + Rr * Math.sin(f), c[2] + Rr * Math.cos(f)]); R.push(0.3 - 0.17 * i / n); }
    chain(b, P, R, pk, 9); b.sph(R[n], pk, P[n]);
    for (let i = 0; i < n; i++) {
      const f = (F[i] + F[i + 1]) / 2, out = [0, Math.sin(f), Math.cos(f)], r = (R[i] + R[i + 1]) / 2, p = [0, c[1] + Rr * out[1], c[2] + Rr * out[2]];
      b.tor(r * 0.97, 0.045, i % 2 ? tl : tlD, p, [-f - PI / 2, 0, 0]);
      spike(b, [0, p[1] + out[1] * r * 0.85, p[2] + out[2] * r * 0.85], out, 0.05, 0.13, tlL, 4);
      if (i > 2) for (const s of [-1, 1]) spike(b, [s * r * 0.35, p[1] - out[1] * r * 0.75, p[2] - out[2] * r * 0.75], [s * 0.4, -out[1] - 0.4, -out[2]], 0.035, 0.14, pkL, 4);
    }
    // svansen och solfjädern bakåt på marken
    const T1 = [0, 0.16, -0.78];
    stick(b, P[n], T1, R[n], pk, 0.09, 8); b.sph(0.09, pk, T1);
    for (let k = -2; k <= 2; k++) { const a = k * 0.42; b.sph(0.13, k % 2 ? tl : pk, [Math.sin(a) * 0.22, 0.07, -0.8 - Math.cos(a) * 0.22], [0.55, 0.28, 1.3], [0, a, 0]); }
    // gående ben ut åt sidorna
    for (const i of [1, 2, 3, 4]) for (const s of [-1, 1]) {
      const K = [s * 0.4, 0.3, P[i][2] + 0.04];
      stick(b, [s * R[i] * 0.5, P[i][1] - R[i] * 0.5, P[i][2]], K, 0.035, pkD); stick(b, K, [s * 0.5, 0.02, P[i][2] + 0.1], 0.03, pkD, 0.018);
    }
    // huvudet: stor turkos utomjordingskupol
    const H = [0, 0.94, 0.38];
    b.sph(0.4, tl, H, [1.05, 1.0, 0.95]).sph(0.26, tlL, [0, 0.78, 0.58], [1.1, 0.6, 0.6]);
    for (const s of [-1, 1]) {
      // mandelögon
      b.sph(0.17, 0x1a1030, [s * 0.18, 1.02, 0.66], [0.9, 1.3, 0.6], [0, 0, -s * 0.45]);
      b.sph(0.045, 0xffffff, [s * 0.18 + 0.05, 1.1, 0.75]).sph(0.022, 0xffffff, [s * 0.18 - 0.03, 0.96, 0.75]);
      b.sph(0.05, 0xff8ac0, [s * 0.32, 0.82, 0.62], [1.2, 0.7, 0.5]);
      // antenner med lysande spetsar
      const A = [[s * 0.12, 1.28, 0.4], [s * 0.22, 1.6, 0.36], [s * 0.42, 1.86, 0.22], [s * 0.66, 1.92, 0.02], [s * 0.82, 1.8, -0.12]];
      chain(b, A, [0.04, 0.035, 0.03, 0.025, 0.02], pkD);
      b.sph(0.1, glow, A[4]).sph(0.05, 0xffffff, [A[4][0], A[4][1] + 0.03, A[4][2] + 0.06]);
      // långa känselspröt bakåt längs kroppen
      chain(b, [[s * 0.3, 0.88, 0.52], [s * 0.6, 0.98, 0.3], [s * 0.82, 0.9, -0.05], [s * 0.9, 0.66, -0.42]], [0.025, 0.02, 0.016, 0.012], pk);
    }
    b.box(0.14, 0.03, 0.03, INK, [0, 0.78, 0.74]).sph(0.035, red, [0, 0.75, 0.74], [1.2, 0.6, 0.6]);
    spike(b, [0, 1.2, 0.56], [0, 0.55, 1], 0.06, 0.3, pk, 5);
    // armar och strålpistol
    const G = [0.08, 0.52, 0.86];
    for (const s of [-1, 1]) { stick(b, [s * 0.18, 0.5, 0.36], [s * 0.1 + 0.06, 0.5, 0.78], 0.045, pkD); b.sph(0.06, pk, [s * 0.1 + 0.06, 0.5, 0.8]); }
    b.box(0.06, 0.14, 0.07, red, [G[0], G[1] - 0.08, G[2]], [0.3, 0, 0]);
    b.sph(0.1, gold, [G[0], G[1] + 0.02, G[2]], [1, 0.9, 1.2]);
    b.cyl(0.035, 0.06, 0.26, sil, [G[0], G[1] + 0.03, G[2] + 0.2], [PI / 2, 0, 0], 8);
    for (const z of [0.13, 0.22]) b.tor(0.06, 0.022, red, [G[0], G[1] + 0.03, G[2] + z]);
    b.sph(0.06, glow, [G[0], G[1] + 0.03, G[2] + 0.35]);
    b.cone(0.05, 0.1, red, [G[0], G[1] + 0.12, G[2] - 0.04], [0, 0, 0], 4, [0.4, 1, 1]);
    return b.done();
  },
  dish() {        // Parabola Pavone – parabolantenn som är en påfågel: skålen är stjärtfjädrarna
    const b = new B(), sil = 0xd8dee8, silD = 0x8a94a6, f1 = 0x1fae8a, f2 = 0x34cc9e, gold = 0xffc23a, bronze = 0xd8862a, turq = 0x2ad0e0, navy = 0x1a1a5a, pb = 0x2a62f0, pbL = 0x4ac8ff, wing = 0x1f8a7a, beak = 0xf0d8a0, leg = 0xa8a0b8;
    const C = [0, 1.32, -0.42], N = 18, th = 0.38, r0 = 0.16, L = 0.95, nrm = (a) => [-Math.sin(th) * Math.sin(a), -Math.sin(th) * Math.cos(a), Math.cos(th)];
    // fot och mast
    b.cyl(0.34, 0.4, 0.1, silD, [0, 0.05, -0.5], undefined, 10).cyl(0.07, 0.09, 1.25, sil, [0, 0.66, -0.58], undefined, 8);
    // skålens baksida och nav
    b.cone(0.62, 0.35, silD, [C[0], C[1], C[2] - 0.2], [-PI / 2, 0, 0], 12).sph(0.18, sil, C, [1, 1, 0.6]).sph(0.07, gold, [C[0], C[1], C[2] + 0.1]);
    // fjäderpanelerna som bildar skålen
    for (let i = 0; i < N; i++) {
      const a = (i + 0.5) / N * PI * 2, sa = Math.sin(a), ca = Math.cos(a), dir = [sa * Math.cos(th), ca * Math.cos(th), Math.sin(th)], n = nrm(a);
      const at = (d, o = 0) => [C[0] + sa * r0 + dir[0] * d + n[0] * o, C[1] + ca * r0 + dir[1] * d + n[1] * o, C[2] + dir[2] * d + n[2] * o];
      b.cyl(0.17, 0.05, L, i % 2 ? f1 : f2, at(L / 2), [th, 0, -a], 4, [1, 1, 0.18], 'ZYX');
      stick(b, at(0, 0.02), at(L * 0.68, 0.02), 0.012, sil);
      for (const [r, c, o] of [[0.125, gold, 0.025], [0.095, bronze, 0.035], [0.07, turq, 0.045], [0.038, navy, 0.055]]) b.cyl(r, r, 0.015, c, at(L * 0.8, o), aim(...n), 8);
    }
    b.tor(r0 + L * Math.cos(th), 0.035, gold, [C[0], C[1], C[2] + L * Math.sin(th)]);
    // påfågelkroppen framför skålen
    b.sph(0.32, pb, [0, 0.74, 0.22], [0.95, 1.15, 1.05]).sph(0.2, pbL, [0, 0.8, 0.44], [1, 1.2, 0.6]);
    for (const s of [-1, 1]) {
      b.sph(0.25, wing, [s * 0.25, 0.76, 0.12], [0.4, 0.85, 1.25], [0.2, 0, 0]);
      for (const k of [0, 1, 2]) b.box(0.02, 0.03, 0.3, 0x0f5a50, [s * 0.35, 0.66 + k * 0.1, 0.12]);
      // ben
      stick(b, [s * 0.12, 0.45, 0.24], [s * 0.13, 0.04, 0.3], 0.03, leg);
      for (const k of [-1, 0, 1]) b.box(0.025, 0.025, 0.14, leg, [s * 0.13 + k * 0.04, 0.02, 0.36], [0, k * 0.4, 0]);
    }
    stick(b, [0, 0.95, 0.28], [0, 1.38, 0.42], 0.15, pb, 0.11, 8);
    b.sph(0.21, pb, [0, 1.5, 0.45]);
    for (const s of [-1, 1]) { b.sph(0.08, 0xffffff, [s * 0.11, 1.52, 0.56], [1, 1.2, 0.5]); b.eye(s * 0.1, 1.53, 0.58, 0.085); }
    b.cone(0.05, 0.16, beak, [0, 1.44, 0.7], [PI / 2, 0, 0], 5);
    // tofsen = antenner med blänkande spetsar
    for (let k = -2; k <= 2; k++) {
      const top = [k * 0.13, 1.98 - Math.abs(k) * 0.05, 0.36 - Math.abs(k) * 0.02];
      stick(b, [k * 0.02, 1.66, 0.44], top, 0.014, sil);
      b.sph(0.055, k ? turq : gold, top).sph(0.025, 0xffffff, [top[0], top[1] + 0.02, top[2] + 0.04]);
    }
    return b.done();
  },
  blackhole() {   // Buconero Bassotto – svart hål-tax med lila ackretionsskiva runt kroppen
    const b = new B(), bod = 0x2c2148, bodD = 0x1a1230, glow = 0xa070ff, glowL = 0xe0b0ff, ear = 0x3c2a6e, d1 = 0xfff0ff, d2 = 0xff7ad8, d3 = 0xb050ff, d4 = 0x6a2ac0, d5 = 0x3a1a78, gold = 0xffc23a;
    const by = 0.55;
    // korvkroppen
    stick(b, [0, by, -0.62], [0, by + 0.02, 0.5], 0.27, bod, 0.28, 10);
    b.sph(0.27, bod, [0, by, -0.62]).sph(0.29, bod, [0, by + 0.03, 0.5]);
    for (const [z, y] of [[-0.5, 0.26], [-0.2, 0.27], [0.1, 0.27], [0.38, 0.28]]) b.sph(0.05, glow, [0, by + y, z], [1, 0.6, 1.3]);
    for (const [x, y, z] of [[0.15, 0.2, -0.35], [-0.18, 0.18, -0.05], [0.2, 0.17, 0.2], [-0.12, 0.23, -0.5], [0.08, 0.25, 0.42]]) b.sph(0.025, 0xffffff, [x, by + y, z]);
    // korta ben
    for (const s of [-1, 1]) for (const z of [-0.52, 0.44]) {
      b.cyl(0.085, 0.095, 0.32, bod, [s * 0.16, 0.18, z]).sph(0.1, bodD, [s * 0.16, 0.05, z + 0.04], [1, 0.6, 1.3]);
      b.sph(0.04, glow, [s * 0.16, 0.05, z + 0.15], [1.4, 0.6, 0.6]);
    }
    // huvudet
    stick(b, [0, by + 0.05, 0.5], [0, 0.82, 0.7], 0.22, bod, 0.2, 8);
    b.sph(0.27, bod, [0, 0.88, 0.72], [1, 0.95, 1.05]);
    stick(b, [0, 0.82, 0.86], [0, 0.76, 1.12], 0.16, bod, 0.12, 8); b.sph(0.12, bod, [0, 0.76, 1.12]);
    b.sph(0.07, 0x0a0612, [0, 0.8, 1.23], [1.2, 0.9, 0.8]).sph(0.02, 0xffffff, [0.02, 0.83, 1.28]);
    b.box(0.12, 0.025, 0.03, INK, [0, 0.68, 1.16]).sph(0.05, 0xff6a9a, [0.02, 0.65, 1.16], [1, 0.5, 1.2]);
    for (const s of [-1, 1]) {
      b.eye(s * 0.12, 0.97, 0.94, 0.1);
      b.box(0.12, 0.035, 0.03, glow, [s * 0.12, 1.1, 0.95], [0, 0, s * 0.25]);
      b.sph(0.16, ear, [s * 0.27, 0.74, 0.66], [0.38, 1.4, 0.85], [0, 0, s * 0.18]);
      b.sph(0.06, glow, [s * 0.31, 0.53, 0.66], [0.6, 1, 1]);
    }
    // halsband med stjärnbricka
    b.tor(0.22, 0.04, gold, [0, by + 0.14, 0.6], [-0.88, 0, 0]);
    star(b, [0, by - 0.02, 0.79], 0.17, gold);
    // svans med lysande spets
    stick(b, [0, by + 0.05, -0.82], [0, by + 0.42, -1.02], 0.05, bod, 0.025);
    b.sph(0.065, glowL, [0, by + 0.45, -1.03]);
    // ackretionsskivan: lutande ringar runt magen + spiralstrimmor
    const D = [0, by, -0.05], be = 0.32, rp = (r, a, up = 0) => [D[0] + r * Math.cos(a) * Math.cos(be) - Math.sin(be) * up, D[1] + r * Math.cos(a) * Math.sin(be) + Math.cos(be) * up, D[2] + r * Math.sin(a)];
    for (const [r, t, c] of [[0.48, 0.05, d1], [0.6, 0.07, d2], [0.75, 0.08, d3], [0.9, 0.08, d4], [1.03, 0.05, d5]]) b.tor(r, t, c, D, [PI / 2, be, 0], [1, 1, 0.32]);
    for (let k = 0; k < 3; k++) for (let j = 0; j <= 7; j++) { const t = j / 7; b.sph(0.05 * (1 - 0.5 * t), t < 0.5 ? d1 : glowL, rp(0.5 + 0.5 * t, k * PI * 2 / 3 + t * 2.4, 0.03), [1, 0.5, 1]); }
    for (const [r, a] of [[1.12, 0.6], [1.08, 2.6], [1.15, 4.4]]) b.sph(0.05, 0xffd0ff, rp(r, a, 0.06));
    return b.done();
  },
  ringshark() {   // Anellino Squalo – ringplanet som är en haj
    const b = new B(), sk = 0x5a8ee0, skD = 0x3a62b8, skL = 0x8ab8ff, bel = 0xf2f6ff, mouth = 0x8a1a3a, tongue = 0xff6a8a, r1 = 0xff8a6a, r2 = 0xffc28a, r3 = 0xfff0d0, moon = 0xd8dcff;
    const cy = 0.78, R = 0.72;
    b.sph(R, sk, [0, cy, 0]);
    for (const [h, c] of [[0.56, skD], [0.4, skL], [0.22, skD]]) b.tor(Math.sqrt(R * R - h * h) + 0.01, 0.035, c, [0, cy + h, 0], [PI / 2, 0, 0]);
    b.sph(0.6, bel, [0, cy - 0.16, 0.2], [1.05, 0.85, 0.95]);
    // munnen med tänder
    b.sph(0.25, mouth, [0, 0.64, 0.7], [1.4, 0.6, 0.45]).sph(0.1, tongue, [0, 0.58, 0.77], [1.4, 0.5, 0.6]);
    for (let i = -3; i <= 3; i++) { const x = i * 0.085; b.cone(0.035, 0.09, 0xffffff, [x, 0.72 - Math.abs(i) * 0.008, 0.8 - x * x * 0.8], [PI, 0, 0], 4); }
    for (let i = -2; i <= 2; i++) { const x = i * 0.09 + 0.045 * Math.sign(i || 1) * 0; b.cone(0.03, 0.07, 0xffffff, [x, 0.56, 0.79 - x * x * 0.8], undefined, 4); }
    for (const s of [-1, 1]) {
      b.eye(s * 0.27, 1.02, 0.6, 0.15);
      b.box(0.2, 0.05, 0.05, INK, [s * 0.27, 1.2, 0.62], [0, 0, s * 0.3]);
      // gälar
      for (const z of [0.28, 0.15, 0.02]) b.box(0.03, 0.2, 0.04, skD, [s * Math.sqrt(R * R - z * z - 0.01) * 1.0, cy + 0.02, z]);
      // bröstfenor
      b.sph(0.24, sk, [s * 0.66, 0.36, 0.22], [1.6, 0.22, 0.85], [0, s * 0.5, -s * 0.5]);
    }
    // ryggfena och stjärtfena
    b.cone(0.38, 0.62, sk, [0, cy + R + 0.16, -0.12], [-0.45, 0, 0], 3, [0.3, 1, 1]);
    stick(b, [0, cy, -0.55], [0, cy + 0.04, -0.85], 0.2, sk, 0.1, 8);
    spike(b, [0, cy + 0.04, -0.82], [0, 0.9, -0.7], 0.2, 0.55, sk, 3, [0.3, 1, 1]);
    spike(b, [0, cy, -0.82], [0, -0.6, -0.8], 0.15, 0.38, sk, 3, [0.3, 1, 1]);
    // ringen
    const rr = [0.18, 0, 0.42];
    b.cyl(1.38, 1.38, 0.02, r3, [0, cy, 0], rr, 28).cyl(1.22, 1.22, 0.035, r2, [0, cy, 0], rr, 28).cyl(1.05, 1.05, 0.05, r1, [0, cy, 0], rr, 28);
    // liten måne och stjärnor
    b.sph(0.11, moon, [1.1, cy + 0.6, 0.09]).sph(0.03, 0xb8bce8, [1.13, cy + 0.66, 0.18]);
    sparkle(b, [-0.95, cy + 0.75, 0.2], 0.12, 0xfff3b0);
    sparkle(b, [0.6, cy + 0.95, -0.5], 0.1, 0xffffff);
    return b.done();
  },
  starfish() {    // Cadentina Stellamarina – stjärnfall som är en sjöstjärna, med regnbågssvans
    const b = new B(), g = 0xffc83a, gL = 0xfff0a0, gD = 0xff961e, blush = 0xff7a9a;
    const C = [0, 0.8, 0.05], L = 0.9;
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * PI * 2, d = [Math.sin(a), Math.cos(a), 0];
      spike(b, [C[0], C[1], C[2] - 0.05], d, 0.37, L + 0.06, gD, 8, [1, 1, 0.5]);
      spike(b, C, d, 0.32, L, g, 8, [1, 1, 0.58]);
      b.sph(0.1, g, [C[0] + d[0] * (L - 0.08), C[1] + d[1] * (L - 0.08), C[2]], [1, 1, 0.7]);
      for (const t of [0.34, 0.5, 0.64, 0.76]) { const rr = 0.32 * (1 - t / L); b.sph(0.034, gL, [C[0] + d[0] * t, C[1] + d[1] * t, C[2] + rr * 0.55]); }
    }
    b.sph(0.45, gD, [C[0], C[1], C[2] - 0.05], [1, 1, 0.55]).sph(0.42, g, C, [1, 1, 0.62]);
    // ansiktet
    for (const s of [-1, 1]) { b.eye(s * 0.15, C[1] + 0.1, 0.27, 0.13); b.sph(0.06, blush, [s * 0.28, C[1] - 0.04, 0.27], [1.3, 0.7, 0.4]); }
    b.sph(0.09, INK, [0, C[1] - 0.13, 0.3], [1.4, 0.8, 0.5]).sph(0.05, 0xff6a8a, [0, C[1] - 0.16, 0.33], [1.3, 0.6, 0.5]);
    // regnbågssvansen bakom och uppåt
    const cols = [0xff4a5a, 0xff9a3a, 0xffe14d, 0x5ad86a, 0x4aa8ff, 0xa86aff], Tp = (t) => [0, C[1] + 0.1 + 1.05 * t * t, -0.15 - 1.4 * t];
    for (let i = 0; i < 6; i++) {
      const P = [], R = [];
      for (let j = 0; j <= 9; j++) { const t = j / 9, w = 1 - 0.55 * t, p = Tp(t); P.push([(i - 2.5) * 0.105 * w, p[1], p[2]]); R.push(0.065 * w); }
      chain(b, P, R, cols[i], 6);
    }
    for (const [t, x, s, c] of [[0.3, 0.32, 0.14, 0xffffff], [0.55, -0.3, 0.12, 0xfff3b0], [0.75, 0.25, 0.1, 0xffffff], [1.0, 0, 0.16, 0xfff3b0], [0.9, -0.22, 0.08, 0xffffff]]) { const p = Tp(t); sparkle(b, [x, p[1] + 0.12, p[2]], s, c); }
    sparkle(b, [0.72, 1.55, 0.0], 0.1, 0xffffff); sparkle(b, [-0.7, 1.45, -0.1], 0.08, 0xfff3b0);
    return b.done();
  },
  mech() {        // Robottone Orsacchiotto – jättelik robot-nallebjörn
    const b = new B(), br = 0xc0874e, brD = 0x8a5a30, tan = 0xf2cc94, st = 0x8a94a6, stD = 0x4a5262, gold = 0xffc23a, heart = 0xff4a8a, glow = 0x6af0ff, red = 0xff3a3a, fl = 0xffa020, pink = 0xff8aa8;
    // ben och fötter
    for (const s of [-1, 1]) {
      b.box(0.4, 0.14, 0.52, brD, [s * 0.27, 0.07, 0.06]).box(0.4, 0.08, 0.1, st, [s * 0.27, 0.06, 0.34]);
      b.box(0.3, 0.36, 0.32, br, [s * 0.27, 0.32, 0]);
      b.cyl(0.12, 0.12, 0.36, st, [s * 0.27, 0.52, 0], [0, 0, PI / 2], 8);
      b.box(0.33, 0.22, 0.35, brD, [s * 0.27, 0.64, 0]);
      b.sph(0.03, gold, [s * 0.27, 0.36, 0.165]);
    }
    b.box(0.74, 0.2, 0.44, stD, [0, 0.74, 0]).sph(0.1, tan, [0, 0.76, -0.24]);
    // bålen med magpanel och hjärtlampa
    b.box(0.98, 0.72, 0.64, br, [0, 1.18, 0]).box(1.02, 0.08, 0.68, brD, [0, 1.5, 0]).box(1.0, 0.06, 0.66, brD, [0, 0.85, 0]);
    b.box(0.6, 0.44, 0.04, tan, [0, 1.12, 0.33]);
    for (const x of [-0.26, 0.26]) for (const y of [0.94, 1.3]) b.sph(0.03, st, [x, y, 0.355]);
    b.tor(0.13, 0.03, gold, [0, 1.15, 0.36]).cyl(0.12, 0.12, 0.03, glow, [0, 1.15, 0.35], [PI / 2, 0, 0], 10);
    b.sph(0.05, heart, [-0.035, 1.17, 0.37], [1, 1, 0.5]).sph(0.05, heart, [0.035, 1.17, 0.37], [1, 1, 0.5]).cone(0.075, 0.08, heart, [0, 1.12, 0.37], [PI, 0, 0], 4, [1, 1, 0.35]);
    // armar
    for (const s of [-1, 1]) {
      b.sph(0.22, st, [s * 0.6, 1.4, 0]).box(0.36, 0.12, 0.44, brD, [s * 0.64, 1.6, 0], [0, 0, -s * 0.25]);
      b.sph(0.03, gold, [s * 0.66, 1.62, 0.2]).sph(0.03, gold, [s * 0.66, 1.62, -0.2]);
      b.cyl(0.12, 0.13, 0.36, br, [s * 0.72, 1.2, 0.02], [0, 0, s * 0.15]);
      b.sph(0.13, st, [s * 0.76, 1.0, 0.04]);
      b.box(0.3, 0.36, 0.32, br, [s * 0.78, 0.8, 0.08]).box(0.33, 0.06, 0.35, gold, [s * 0.78, 0.96, 0.08]);
      b.sph(0.2, tan, [s * 0.8, 0.52, 0.12], [1, 0.9, 1]).sph(0.075, pink, [s * 0.8, 0.5, 0.3], [1, 1, 0.5]);
      for (const k of [-1, 0, 1]) b.sph(0.035, pink, [s * 0.8 + k * 0.08, 0.6, 0.28], [1, 1, 0.5]);
      for (const y of [0.72, 0.84]) b.box(0.02, 0.02, 0.33, brD, [s * 0.94, y, 0.08]);
    }
    // huvudet
    b.cyl(0.14, 0.16, 0.14, st, [0, 1.6, 0], undefined, 8);
    b.box(0.78, 0.58, 0.62, br, [0, 1.92, 0.02]).box(0.82, 0.06, 0.66, brD, [0, 2.2, 0.02]);
    for (const s of [-1, 1]) {
      b.cyl(0.19, 0.19, 0.1, br, [s * 0.36, 2.26, -0.04], [PI / 2, 0, 0], 10).cyl(0.11, 0.11, 0.11, tan, [s * 0.36, 2.26, -0.03], [PI / 2, 0, 0], 10);
      b.tor(0.13, 0.03, st, [s * 0.19, 2.0, 0.335]); b.eye(s * 0.19, 2.0, 0.31, 0.12);
      b.sph(0.05, pink, [s * 0.3, 1.8, 0.34], [1.2, 0.7, 0.4]);
      b.cyl(0.06, 0.06, 0.08, gold, [s * 0.41, 1.88, 0.02], [0, 0, PI / 2], 8);
    }
    b.box(0.36, 0.22, 0.14, tan, [0, 1.76, 0.37]).sph(0.065, INK, [0, 1.83, 0.45], [1.4, 0.9, 0.8]);
    b.box(0.02, 0.06, 0.02, INK, [0, 1.75, 0.445]).box(0.16, 0.02, 0.02, INK, [0, 1.71, 0.445]);
    stick(b, [0.18, 2.22, -0.1], [0.24, 2.5, -0.12], 0.02, st); b.sph(0.06, red, [0.24, 2.52, -0.12]);
    // jetpack med lågor
    b.box(0.62, 0.6, 0.2, st, [0, 1.25, -0.42]).box(0.4, 0.06, 0.04, gold, [0, 1.42, -0.53]);
    for (const s of [-1, 1]) {
      b.cyl(0.13, 0.11, 0.3, stD, [s * 0.18, 0.96, -0.45], undefined, 8);
      b.cone(0.1, 0.32, fl, [s * 0.18, 0.66, -0.45], [PI, 0, 0], 6).cone(0.05, 0.18, 0xffe14d, [s * 0.18, 0.74, -0.45], [PI, 0, 0], 6);
    }
    return b.done();
  },
  nebula() {      // Nebulosa Farfallona – nebulosafjäril med vingar av moln och stjärnor
    const b = new B(), bod = 0x2a2058, bodL = 0x6a5ac0, p1 = 0x6a3ad8, p2 = 0xa86aff, p3 = 0xff7ad0, p4 = 0x8ae0ff, p5 = 0xffc0ee, bl1 = 0x3a5ae0, yel = 0xffe14d, rock = 0x8a80a0, rockD = 0x5e5678;
    // asteroiden hon sitter på
    b.sph(0.36, rock, [0, 0.26, 0], [1.25, 0.75, 1.05]).sph(0.2, rock, [0.34, 0.16, 0.12]).sph(0.17, rockD, [-0.3, 0.13, -0.15]);
    for (const [x, z] of [[-0.18, 0.15], [0.18, -0.12], [0.05, 0.28]]) b.sph(0.07, rockD, [x, 0.48, z], [1, 0.35, 1]);
    // vingarna: ringar av molntussar, mörkt inåt och ljust ut mot kanten
    const be = 0.35, W = (s, u, v, o) => [s * (u * Math.cos(be) + Math.sin(be) * o), v, -u * Math.sin(be) + Math.cos(be) * o];
    const wing = (cu, cv, rx, ry, rot, rings) => {
      rings.forEach(([f, n, rad, col], ri) => {
        for (let j = 0; j < n; j++) {
          const t = j / n * PI * 2 + ri * 0.3, lu = f * rx * Math.cos(t), lv = f * ry * Math.sin(t);
          const u = cu + lu * Math.cos(rot) - lv * Math.sin(rot), v = cv + lu * Math.sin(rot) + lv * Math.cos(rot);
          for (const s of [-1, 1]) b.sph(rad, col, W(s, u, v, 0.02 * (rings.length - ri)), [1, 1, 0.4], [0, s * be, 0]);
        }
      });
    };
    wing(0.74, 1.5, 0.62, 0.5, 0.4, [[0, 1, 0.24, p1], [0.45, 7, 0.2, p2], [0.78, 11, 0.16, p3], [1.02, 15, 0.11, p4]]);
    wing(0.5, 0.84, 0.42, 0.36, -0.5, [[0, 1, 0.18, bl1], [0.5, 6, 0.15, p2], [1.0, 11, 0.11, p5]]);
    // stjärnor i vingarna
    for (const [u, v, k] of [[0.6, 1.62, 0.14], [0.95, 1.4, 0.1], [0.82, 1.82, 0.08], [0.45, 0.8, 0.1], [0.62, 0.62, 0.07], [1.15, 1.7, 0.07]]) for (const s of [-1, 1]) star(b, W(s, u, v, 0.12), k, k > 0.09 ? yel : 0xffffff);
    for (const [u, v] of [[0.4, 1.35], [0.7, 1.25], [1.05, 1.55], [0.55, 1.9], [0.35, 0.95], [0.7, 0.85], [0.55, 0.55]]) for (const s of [-1, 1]) b.sph(0.03, 0xffffff, W(s, u, v, 0.11));
    // kroppen
    chain(b, [[0, 0.52, -0.06], [0, 0.72, -0.04], [0, 0.92, -0.02], [0, 1.1, 0]], [0.08, 0.11, 0.12, 0.13], bod, 8);
    for (const y of [0.66, 0.8, 0.94]) b.tor(0.11, 0.025, p4, [0, y, -0.03], [PI / 2, 0, 0]);
    b.sph(0.16, bod, [0, 1.16, 0]).sph(0.06, bodL, [0, 1.18, 0.13], [1, 1, 0.5]);
    b.sph(0.21, bod, [0, 1.44, 0.05]);
    for (const s of [-1, 1]) {
      b.eye(s * 0.09, 1.47, 0.2, 0.095);
      b.sph(0.04, p3, [s * 0.15, 1.36, 0.21], [1.2, 0.7, 0.5]);
      // lockiga antenner
      const A = [[s * 0.07, 1.6, 0.06], [s * 0.14, 1.8, 0.08], [s * 0.24, 1.98, 0.08], [s * 0.36, 2.09, 0.08]];
      for (let k = 0; k < 8; k++) { const a = PI * 0.6 - k * 0.75, r = 0.11 - k * 0.01; A.push([s * (0.42 + r * Math.cos(a)), 2.02 + r * Math.sin(a), 0.08]); }
      chain(b, A, A.map((_, i) => 0.022 - i * 0.0008), bod);
      star(b, [s * 0.44, 2.02, 0.12], 0.1, yel);
      // ben som håller i asteroiden
      for (const z of [-0.04, 0.08]) { const K = [s * 0.2, 0.9, z + 0.08]; stick(b, [s * 0.06, 1.08, z], K, 0.018, bod); stick(b, K, [s * 0.24, 0.5, z + 0.12], 0.016, bod); }
    }
    b.box(0.08, 0.02, 0.02, INK, [0, 1.36, 0.25]);
    return b.done();
  },
};
