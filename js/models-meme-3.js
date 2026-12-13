// Brainrot-memen, del 3 (0.4). Samma byggare som js/models.js.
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
// punkt på en ellipsoid (centrum c, radier r), lat/lon i radianer, lon 0 = framåt (+z)
function ell(c, r, lat, lon, k = 1) {
  const cl = Math.cos(lat);
  return [c[0] + r[0] * cl * Math.sin(lon) * k, c[1] + r[1] * Math.sin(lat) * k, c[2] + r[2] * cl * Math.cos(lon) * k];
}
// klot av liggande skivor (ränder), n skivor, färger växlar enligt cols
function bandBall(b, c, R, cols, seg = 12) {
  const n = cols.length;
  for (let i = 0; i < n; i++) {
    const y0 = -R + (2 * R * i) / n, y1 = -R + (2 * R * (i + 1)) / n;
    const r0 = Math.sqrt(Math.max(0.0004, R * R - y0 * y0)), r1 = Math.sqrt(Math.max(0.0004, R * R - y1 * y1));
    b.cyl(r1, r0, y1 - y0, cols[i], [c[0], c[1] + (y0 + y1) / 2, c[2]], [0, 0, 0], seg);
  }
}
// kaktuspelare: n åsar runt en kärna, taggar på åsarna
function cactus(b, c, R, h, n, g, d, sp, rows = [-0.5, 0.05, 0.55]) {
  const lr = R * 0.55;
  b.sph(R * 0.78, g, c, [1, h / (R * 0.78) * 0.96, 1]);
  for (let i = 0; i < n; i++) {
    const a = i / n * PI * 2 + PI / n;
    b.sph(lr, i % 2 ? g : d, [c[0] + Math.sin(a) * lr, c[1], c[2] + Math.cos(a) * lr], [1, h / lr, 1]);
    for (const t of rows) {
      const tt = t + (i % 2 ? 0.12 : -0.08), rr = lr + lr * Math.sqrt(Math.max(0, 1 - tt * tt)) * 0.98, y = c[1] + tt * h;
      const p = [c[0] + Math.sin(a) * rr, y, c[2] + Math.cos(a) * rr];
      link(b, p, [p[0] + Math.sin(a) * 0.1, y + tt * 0.05 + 0.02, p[2] + Math.cos(a) * 0.1], 0.022, 0.0, sp, 4);
    }
  }
}
// sandal under en fot: sula, ovansida, två korsade remmar, tåhätta i fotens färg
function sandal(b, x, z, len, wid, foot) {
  b.box(wid, 0.05, len, 0x6a3a1a, [x, 0.025, z]).box(wid * 0.92, 0.025, len * 0.94, 0xc8904a, [x, 0.06, z]);
  b.sph(wid * 0.5, foot, [x, 0.12, z + 0.02], [0.95, 0.55, len / wid * 0.95]);
  for (const t of [-1, 0, 1]) b.sph(wid * 0.13, foot, [x + t * wid * 0.27, 0.1, z + len * 0.42]);
  for (const t of [-1, 0, 1]) b.sph(wid * 0.07, 0xfff4e8, [x + t * wid * 0.27, 0.12, z + len * 0.48]);
  for (const s of [-1, 1]) b.box(wid * 1.02, 0.04, 0.06, 0x8a4a1a, [x, 0.17, z + 0.04], [0, s * 0.45, 0]);
  b.box(wid * 1.02, 0.05, 0.06, 0x8a4a1a, [x, 0.17, z - len * 0.3]);
}
// sko: tå framåt
function shoe(b, x, z, c, sole = 0xffffff) {
  b.sph(0.12, c, [x, 0.08, z + 0.06], [0.85, 0.6, 1.4]).box(0.2, 0.04, 0.34, sole, [x, 0.02, z + 0.06]);
}

export const MEME3 = {
  lirili() {      // Lirilì Larilà – kaktuselefant på bakbenen, med sandaler
    const b = new B(), g = 0x4caf50, d = 0x3a8f3e, l = 0x74cc62, sp = 0xfffbe8;
    // ben + sandaler
    for (const s of [-1, 1]) { b.cyl(0.13, 0.15, 0.34, g, [s * 0.18, 0.3, 0]); sandal(b, s * 0.18, 0.06, 0.38, 0.24, g); }
    // kaktuskroppen
    cactus(b, [0, 0.86, 0], 0.4, 0.46, 8, g, d, sp);
    // armar
    for (const s of [-1, 1]) {
      chain(b, [[s * 0.34, 1.12, 0.05], [s * 0.5, 0.9, 0.1], [s * 0.48, 0.7, 0.18]], [0.1, 0.09, 0.08], g);
      b.sph(0.1, l, [s * 0.48, 0.66, 0.2]);
      link(b, [s * 0.52, 0.92, 0.1], [s * 0.64, 0.94, 0.1], 0.02, 0, sp, 4);
    }
    // huvudet
    const H = [0, 1.52, 0.08];
    b.sph(0.34, g, H, [1, 0.95, 0.95]);
    for (const [lat, lon] of [[0.9, 0.3], [0.9, -0.3], [0.7, 1.2], [0.7, -1.2], [0.5, 2.3], [0.5, -2.3], [1.2, 3.1]]) {
      const p = ell(H, [0.33, 0.31, 0.31], lat, lon, 0.98), q = ell(H, [0.33, 0.31, 0.31], lat, lon, 1.32);
      link(b, p, q, 0.022, 0, sp, 4);
    }
    // stora öron
    for (const s of [-1, 1]) {
      b.sph(0.3, d, [s * 0.4, 1.5, -0.02], [0.22, 1, 0.85], [0, -s * 0.35, 0]);
      b.sph(0.22, l, [s * 0.42, 1.48, 0.03], [0.12, 0.9, 0.75], [0, -s * 0.35, 0]);
      link(b, [s * 0.5, 1.7, -0.06], [s * 0.6, 1.8, -0.08], 0.02, 0, sp, 4);
    }
    b.eye(-0.14, 1.62, 0.34, 0.11).eye(0.14, 1.62, 0.34, 0.11);
    // snabel + betar
    const T = [[0, 1.5, 0.32], [0, 1.34, 0.5], [0, 1.16, 0.62], [0, 1.04, 0.78], [0, 1.08, 0.94], [0, 1.22, 1.0]], TR = [0.13, 0.115, 0.1, 0.085, 0.072, 0.062];
    for (let i = 0; i < T.length - 1; i++) { link(b, T[i], T[i + 1], TR[i], TR[i + 1], i % 2 ? g : l, 7); b.sph(TR[i + 1], i % 2 ? l : g, T[i + 1]); }
    b.sph(0.04, D, [0, 1.27, 1.0]);
    for (const i of [1, 2, 3]) for (const s of [-1, 1]) link(b, [T[i][0] + s * 0.07, T[i][1], T[i][2]], [T[i][0] + s * 0.17, T[i][1] + 0.02, T[i][2] + 0.03], 0.018, 0, sp, 4);
    // liten svans
    chain(b, [[0, 0.66, -0.4], [0, 0.5, -0.52], [0, 0.4, -0.5]], [0.04, 0.03, 0.02], d, 5);
    for (const s of [-1, 1]) link(b, [s * 0.1, 1.4, 0.34], [s * 0.15, 1.28, 0.5], 0.04, 0.0, 0xfff1d0, 6);
    // rosa kaktusblomma på huvudet
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; b.sph(0.07, 0xff5aa0, [Math.sin(a) * 0.07, 1.86, 0.04 + Math.cos(a) * 0.07], [1, 0.5, 1]); }
    b.sph(0.05, 0xffe14d, [0, 1.89, 0.04]);
    return b.done();
  },
  vaca() {        // La Vaca Saturno Saturnita – Saturnus med koansikte och människoben
    const b = new B(), tan = 0xe8c27a, br = 0xc8904a, cr = 0xf6e2b0, ring = 0xe0c088, ringD = 0xa8783a, pink = 0xffa8b8, skin = 0xf0c49a, blk = 0x2a2228;
    const C = [0, 1.28, 0], R = 0.62;
    bandBall(b, C, R, [br, tan, cr, br, tan, cr, tan, br], 14);
    // svarta koprickar
    for (const [lat, lon, r] of [[0.5, 1.4, 0.15], [-0.2, -1.7, 0.17], [0.35, 2.6, 0.16], [-0.45, 2.0, 0.13], [0.6, -0.9, 0.11], [-0.1, PI, 0.15]]) b.sph(r, blk, ell(C, [R, R, R], lat, lon, 0.9), [1, 1, 1]);
    // ringen (lutad åt sidan)
    b.tor(0.95, 0.09, ring, [0, C[1] - 0.12, 0], [PI / 2, 0.32, 0], [1, 1, 0.22]);
    b.tor(0.8, 0.05, ringD, [0, C[1] - 0.12, 0], [PI / 2, 0.32, 0], [1, 1, 0.25]);
    // koansiktet
    b.sph(0.22, pink, [0, C[1] - 0.02, 0.58], [1.35, 0.85, 0.7]);
    for (const s of [-1, 1]) b.sph(0.05, 0x8a3a4a, [s * 0.1, C[1] + 0.0, 0.73], [1, 1.3, 0.5]);
    b.box(0.16, 0.025, 0.02, 0x8a3a4a, [0, C[1] - 0.12, 0.72]);
    b.eye(-0.2, C[1] + 0.24, 0.53, 0.13).eye(0.2, C[1] + 0.24, 0.53, 0.13);
    for (const s of [-1, 1]) {
      // horn och öron
      chain(b, [[s * 0.26, C[1] + 0.5, 0.12], [s * 0.42, C[1] + 0.66, 0.12], [s * 0.42, C[1] + 0.82, 0.1]], [0.07, 0.05, 0.0], 0xfff1d0);
      b.sph(0.16, tan, [s * 0.62, C[1] + 0.3, 0.06], [1.3, 0.55, 0.8], [0, 0, -s * 0.4]);
      b.sph(0.11, pink, [s * 0.64, C[1] + 0.3, 0.1], [1.2, 0.45, 0.6], [0, 0, -s * 0.4]);
    }
    // tofs mellan hornen
    b.sph(0.08, blk, [0, C[1] + 0.6, 0.18]).sph(0.07, blk, [0.07, C[1] + 0.6, 0.22]);
    // människoben med shorts och skor
    for (const s of [-1, 1]) {
      b.sph(0.14, 0x3a6ab8, [s * 0.2, C[1] - 0.6, 0.02], [1, 1, 1]);
      chain(b, [[s * 0.2, C[1] - 0.62, 0.02], [s * 0.22, 0.38, 0.08], [s * 0.22, 0.12, 0.02]], [0.1, 0.085, 0.07], skin);
      b.cyl(0.075, 0.075, 0.08, 0xffffff, [s * 0.22, 0.14, 0.02], [0, 0, 0], 7);
      shoe(b, s * 0.22, 0.02, 0xe8352e);
    }
    return b.done();
  },
  gusini() {      // Bombombini Gusini – tjock grå gås som är ett jaktplan
    const b = new B(), gr = 0xa8b0ba, grD = 0x77808c, wh = 0xeef2f6, or = 0xff8a1a, blk = 0x2a2a33;
    // gåskroppen lutar med bröstet uppåt (P = vinkel runt x, kring punkten [0, 1.0, 0])
    const P = -0.3, cp = Math.cos(P), sn = Math.sin(P);
    const T = ([x, y, z]) => { const yy = y - 1.0; return [x, 1.0 + yy * cp - z * sn, yy * sn + z * cp]; };
    // tjock flygkropp = gåskropp, vit buk
    b.sph(0.46, gr, T([0, 1.0, 0]), [1.05, 0.95, 1.32], [P, 0, 0]);
    b.sph(0.42, wh, T([0, 0.9, 0.08]), [1.0, 0.85, 1.25], [P, 0, 0]);
    b.sph(0.15, 0x7fd0ff, T([0, 1.36, -0.05]), [0.8, 0.6, 1.5], [P, 0, 0]);
    // stor S-hals och huvud
    chain(b, [[0, 1.28, 0.36], [0, 1.58, 0.47], [0, 1.82, 0.42], [0, 1.98, 0.5]], [0.19, 0.15, 0.14, 0.15], gr);
    b.sph(0.12, wh, [0, 1.42, 0.5], [1.1, 1.3, 0.7]);
    const H = [0, 2.05, 0.55];
    b.sph(0.27, grD, H, [1, 0.95, 1.05]);
    b.sph(0.12, wh, [0, 1.9, 0.66], [1.4, 0.6, 1]);
    b.eye(-0.13, 2.13, 0.74, 0.13).eye(0.13, 2.13, 0.74, 0.13);
    link(b, [0, 2.03, 0.76], [0, 1.98, 1.06], 0.11, 0.04, or, 6);
    link(b, [0, 1.95, 0.74], [0, 1.93, 0.98], 0.07, 0.02, 0xe86a10, 6);
    b.sph(0.04, or, [0, 1.98, 1.06]).sph(0.05, 0xd8343a, [0, 2.3, 0.5]);
    // svepta jetvingar (spann ca 1,6)
    for (const s of [-1, 1]) {
      b.box(0.5, 0.09, 0.44, gr, T([s * 0.52, 1.0, -0.12]), [P, s * 0.55, s * 0.18]);
      b.box(0.44, 0.095, 0.1, wh, T([s * 0.5, 1.0, -0.31]), [P, s * 0.55, s * 0.18]);
      for (const [r, c] of [[0.1, 0x2fa84a], [0.065, 0xffffff], [0.032, 0xd8343a]]) b.cyl(r, r, 0.02, c, T([s * 0.54, 1.08 + (0.1 - r) * 0.1, -0.14]), [P, 0, s * 0.18], 10);
      b.box(0.08, 0.14, 0.2, grD, T([s * 0.36, 0.95, 0.32]), [P, 0, 0]).box(0.05, 0.09, 0.02, blk, T([s * 0.36, 0.95, 0.42]), [P, 0, 0]);
    }
    // stjärtfenor
    for (const s of [-1, 1]) {
      b.box(0.04, 0.36, 0.28, grD, T([s * 0.13, 1.34, -0.5]), [P, 0, s * 0.3]);
      b.box(0.045, 0.1, 0.2, wh, T([s * 0.17, 1.46, -0.54]), [P, 0, s * 0.3]);
      b.box(0.34, 0.04, 0.2, gr, T([s * 0.22, 1.02, -0.6]), [P, s * 0.5, 0]);
    }
    // jetmotor bak med låga
    b.cyl(0.18, 0.22, 0.2, grD, T([0, 1.0, -0.62]), [PI / 2 + P, 0, 0], 10);
    b.cyl(0.13, 0.13, 0.05, blk, T([0, 1.0, -0.72]), [PI / 2 + P, 0, 0], 10);
    link(b, T([0, 1.0, -0.73]), T([0, 1.0, -0.92]), 0.12, 0.0, 0xffb02a, 8);
    link(b, T([0, 1.0, -0.73]), T([0, 1.0, -0.84]), 0.08, 0.0, 0xfff07a, 8);
    // höga gåsben som landningsställ
    for (const s of [-1, 1]) {
      chain(b, [[s * 0.18, 0.74, 0.08], [s * 0.21, 0.42, 0.16], [s * 0.21, 0.08, 0.12]], [0.07, 0.055, 0.05], or, 6);
      b.cone(0.22, 0.03, or, [s * 0.21, 0.03, 0.26], [0, PI, 0], 3, [1, 1, 1.3]);
      for (const a of [-0.45, 0, 0.45]) link(b, [s * 0.21, 0.04, 0.14], [s * 0.21 + Math.sin(a) * 0.22, 0.04, 0.14 + Math.cos(a) * 0.24], 0.02, 0.02, 0xe86a10, 4);
    }
    return b.done();
  },
  cacto() {       // Il Cacto Hipopotamo – flodhäst med kaktuskropp och sandaler
    const b = new B(), g = 0x4caf50, d = 0x3a8f3e, sp = 0xfffbe8, hip = 0x9d8fb0, hipL = 0xc0b2d0, pink = 0xffa0b8;
    for (const s of [-1, 1]) { b.cyl(0.14, 0.16, 0.24, g, [s * 0.2, 0.24, 0]); sandal(b, s * 0.2, 0.06, 0.4, 0.26, hip); }
    cactus(b, [0, 0.8, 0], 0.44, 0.48, 8, g, d, sp);
    // kaktusarmar som går uppåt
    for (const s of [-1, 1]) {
      chain(b, [[s * 0.36, 0.84, 0.02], [s * 0.62, 0.86, 0.04], [s * 0.64, 1.2, 0.05]], [0.11, 0.11, 0.1], s > 0 ? g : d);
      b.sph(0.1, g, [s * 0.64, 1.2, 0.05]);
      for (const [dy, dx] of [[0.0, 1], [0.15, 1], [0.3, 1], [0.1, -0.2]]) link(b, [s * (0.64 + dx * 0.1), 0.92 + dy, 0.05], [s * (0.64 + dx * 0.2), 0.94 + dy, 0.06], 0.02, 0, sp, 4);
      b.sph(0.06, 0xff5aa0, [s * 0.64, 1.3, 0.05]);
    }
    // flodhästhuvudet
    const H = [0, 1.5, 0.06];
    b.sph(0.3, hip, H, [1.05, 0.85, 1]);
    b.sph(0.3, hip, [0, 1.38, 0.34], [1.25, 0.8, 0.85]);
    b.sph(0.26, hipL, [0, 1.3, 0.38], [1.2, 0.55, 0.85]);
    for (const s of [-1, 1]) {
      b.sph(0.065, 0x5a4a6a, [s * 0.12, 1.5, 0.56], [1, 0.8, 0.6]);
      b.box(0.06, 0.1, 0.05, 0xffffff, [s * 0.18, 1.24, 0.6]);
      b.sph(0.07, pink, [s * 0.27, 1.38, 0.5], [1, 0.6, 0.4]);
      b.sph(0.08, hip, [s * 0.22, 1.76, -0.02]).sph(0.05, pink, [s * 0.22, 1.76, 0.02], [1, 1, 0.5]);
      b.sph(0.1, hip, [s * 0.13, 1.68, 0.2]);
    }
    b.eye(-0.13, 1.71, 0.27, 0.095).eye(0.13, 1.71, 0.27, 0.095);
    b.box(0.36, 0.03, 0.03, 0x5a4a6a, [0, 1.3, 0.6], [0, 0, 0]);
    return b.done();
  },
  dice() {        // Dado Dalmata – stor vit tärning som är en dalmatiner: ettan är nosen, prickarna är fläckarna
    const b = new B(), wh = 0xfdfdfd, sp = 0x22222e, pink = 0xff8aa8;
    const C = [0, 0.82, 0], S = 0.5;
    // rundad tärning av tre korsade lådor
    b.box(2 * S, 2 * S - 0.1, 2 * S - 0.1, wh, C).box(2 * S - 0.1, 2 * S, 2 * S - 0.1, wh, C).box(2 * S - 0.1, 2 * S - 0.1, 2 * S, wh, C);
    // prickar: sida (x, y eller z med tecken), u och v i sidans plan
    const pip = (ax, sg, u, v, r = 0.075) => {
      const p = ax === 'x' ? [sg * S, u, v] : ax === 'y' ? [u, sg * S, v] : [u, v, sg * S];
      b.sph(r, sp, [C[0] + p[0], C[1] + p[1], C[2] + p[2]], ax === 'x' ? [0.3, 1, 1] : ax === 'y' ? [1, 0.3, 1] : [1, 1, 0.3]);
    };
    const q = 0.25;
    pip('x', 1, q, -q); pip('x', 1, 0, 0); pip('x', 1, -q, q);
    for (const u of [-q, q]) for (const v of [-q, q]) pip('x', -1, u, v);
    pip('y', 1, -q, -q); pip('y', 1, q, q);
    for (const u of [-0.2, 0.2]) for (const v of [-q, 0, q]) pip('z', -1, u, v);
    // ansiktet på framsidan: ettan är nosen
    b.sph(0.15, sp, [C[0] + 0.19, C[1] + 0.16, S - 0.01], [1, 1, 0.25]);
    b.eye(-0.19, C[1] + 0.16, S + 0.03, 0.12).eye(0.19, C[1] + 0.16, S + 0.03, 0.12);
    b.sph(0.11, sp, [0, C[1] - 0.06, S + 0.01], [1.25, 0.85, 0.45]);
    for (const s of [-1, 1]) b.box(0.13, 0.025, 0.02, D, [s * 0.07, C[1] - 0.2, S + 0.01], [0, 0, s * 0.35]);
    b.sph(0.07, pink, [0.02, C[1] - 0.27, S + 0.01], [1, 0.75, 0.4]);
    // hängöron som sticker ut åt sidorna
    for (const s of [-1, 1]) b.sph(0.2, sp, [s * (S + 0.035), C[1] + 0.28, 0.26], [0.22, 1, 0.65], [0, 0, s * 0.22]);
    // fyra ben med fläckar och tassar
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      b.cyl(0.1, 0.1, 0.32, wh, [sx * 0.28, 0.16, sz * 0.24], [0, 0, 0], 7);
      b.sph(0.11, wh, [sx * 0.28, 0.05, sz * 0.24 + 0.05], [1, 0.6, 1.3]);
      if (sx * sz > 0) b.sph(0.045, sp, [sx * 0.37, 0.2, sz * 0.24], [0.4, 1, 1]);
    }
    // svans som viftar uppåt, svart spets
    chain(b, [[0, C[1] - 0.1, -S + 0.02], [0.06, C[1] + 0.04, -S - 0.24], [0.13, C[1] + 0.3, -S - 0.32]], [0.065, 0.05, 0.04], wh, 6);
    b.sph(0.05, sp, [0.14, C[1] + 0.34, -S - 0.33]);
    return b.done();
  },
  trulimero() {   // Trulimero Trulicina – fisk (på tvären) med katthuvud på kort hals och fyra människoben
    const b = new B(), fish = 0x4aa8d8, fishD = 0x2f80b8, fishM = 0x3a96cc, belly = 0xd8f0ff, fin = 0x2f7fd0, finL = 0x7cc4f0, cat = 0xf0a040, catD = 0xc87420, wh = 0xfff6ea, skin = 0xf0c49a, pink = 0xff9ab0;
    // fiskkroppen ligger längs x: stjärten åt vänster (-x), katthuvudet ovanför främre änden (+x)
    const C = [0, 0.98, 0], R = [0.62, 0.4, 0.34];
    b.sph(0.4, fish, C, [1.55, 1, 0.85]);
    b.sph(0.36, belly, [0.04, 0.88, 0.02], [1.5, 0.75, 0.85]);
    // fjäll på båda sidor (fram och bak)
    for (const lat of [-0.15, 0.3, 0.7]) for (const lon of [-0.95, -0.5, -0.05, 0.4]) for (const side of [0, PI]) {
      if (lat > 0.6 && Math.abs(lon) > 0.9) continue;
      const lo = side ? PI - lon : lon;
      b.sph(0.08, (lat > 0.1) === (lon > -0.3) ? fishD : fishM, ell(C, R, lat + (lon > 0 ? 0.08 : 0), lo, 0.92), [1, 0.85, 1]);
    }
    // gälbåge + ryggfena + bukfenor
    link(b, [0.42, 1.2, 0.2], [0.44, 0.78, 0.22], 0.025, 0.025, fishD, 4);
    b.sph(0.26, fin, [-0.05, 1.4, 0], [1.4, 0.85, 0.12], [0, 0, 0.15]);
    for (let i = 0; i < 4; i++) link(b, [-0.3 + i * 0.18, 1.32, 0], [-0.36 + i * 0.18, 1.6 - i * 0.03, 0], 0.02, 0.01, finL, 4);
    for (const z of [-1, 1]) b.sph(0.14, finL, [0.28, 0.9, z * 0.32], [1.3, 0.5, 0.2], [0, 0, -0.6]);
    // stor stjärtfena åt sidan
    b.sph(0.1, fishD, [-0.6, 0.98, 0], [1.2, 1, 0.8]);
    for (const s of [-1, 1]) {
      b.sph(0.3, fin, [-0.82, 0.98 + s * 0.22, 0], [0.62, 1, 0.13], [0, 0, -s * 0.75]);
      b.sph(0.18, finL, [-0.86, 0.98 + s * 0.24, 0], [0.5, 0.9, 0.16], [0, 0, -s * 0.75]);
    }
    // kort hals + katthuvud
    link(b, [0.36, 1.2, 0.02], [0.4, 1.46, 0.08], 0.16, 0.14, cat, 7);
    const H = [0.4, 1.66, 0.1];
    b.sph(0.29, cat, H, [1.05, 0.95, 0.95]);
    for (const x of [-0.07, 0, 0.07]) b.box(0.03, 0.1, 0.03, catD, [H[0] + x, H[1] + 0.22, H[2] + 0.12], [0.5, 0, 0]);
    for (const s of [-1, 1]) {
      b.cone(0.11, 0.22, cat, [H[0] + s * 0.18, H[1] + 0.3, H[2] - 0.03], [0, 0, -s * 0.35], 4);
      b.cone(0.065, 0.14, pink, [H[0] + s * 0.18, H[1] + 0.29, H[2]], [0, 0, -s * 0.35], 4);
      b.sph(0.09, wh, [H[0] + s * 0.07, H[1] - 0.12, H[2] + 0.23], [1, 0.8, 0.8]);
      for (const dy of [0.03, -0.03]) b.box(0.24, 0.012, 0.012, D, [H[0] + s * 0.22, H[1] - 0.1 + dy, H[2] + 0.25], [0, s * 0.25, s * dy * 4]);
    }
    b.eye(H[0] - 0.12, H[1] + 0.05, H[2] + 0.22, 0.11).eye(H[0] + 0.12, H[1] + 0.05, H[2] + 0.22, 0.11);
    b.sph(0.045, pink, [H[0], H[1] - 0.06, H[2] + 0.3], [1.3, 0.8, 0.7]);
    b.sph(0.035, D, [H[0], H[1] - 0.17, H[2] + 0.28], [1.4, 0.5, 0.5]);
    // fyra människoben med skor
    for (const x of [0.3, -0.3]) for (const z of [-1, 1]) {
      chain(b, [[x, 0.7, z * 0.15], [x + 0.02, 0.38, z * 0.17 + 0.06], [x + 0.02, 0.1, z * 0.17]], [0.09, 0.075, 0.065], skin);
      b.cyl(0.07, 0.07, 0.06, 0xffffff, [x + 0.02, 0.12, z * 0.17], [0, 0, 0], 7);
      shoe(b, x + 0.02, z * 0.17 - 0.04, 0xe8352e, 0xffffff);
    }
    return b.done();
  },
  bananita() {    // Bananita Dolfinita – delfin i ett halvskalat bananskal
    const b = new B(), yel = 0xffd83a, yelD = 0xe8b820, inn = 0xfff4c0, tip = 0x5a3a1a, dol = 0x7f9fc4, dolL = 0xdce6f2;
    // bananens nedre del
    b.cyl(0.29, 0.26, 0.68, yel, [0, 0.48, 0], [0, 0, 0], 6);
    b.cyl(0.26, 0.13, 0.12, yelD, [0, 0.08, 0], [0, 0, 0], 6).cyl(0.13, 0.1, 0.04, tip, [0, 0.02, 0], [0, 0, 0], 6);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; link(b, [Math.sin(a) * 0.27, 0.14, Math.cos(a) * 0.27], [Math.sin(a) * 0.29, 0.8, Math.cos(a) * 0.29], 0.012, 0.012, yelD, 4); }
    for (const [x, y] of [[0.12, 0.5], [-0.16, 0.32], [0.05, 0.25]]) b.sph(0.03, tip, [x, y, 0.27], [1, 1, 0.4]);
    // skalflikarna som hänger ut
    for (let i = 0; i < 4; i++) {
      const a = PI / 4 + i * PI / 2, sa = Math.sin(a), ca = Math.cos(a);
      // utsidan gul, insidan (som vänds utåt när skalet viks ner) ljus
      link(b, [sa * 0.27, 0.84, ca * 0.27], [sa * 0.6, 0.42, ca * 0.6], 0.2, 0.11, yel, 8, [1, 1, 0.2]);
      link(b, [sa * 0.3, 0.86, ca * 0.3], [sa * 0.63, 0.45, ca * 0.63], 0.17, 0.09, inn, 8, [1, 1, 0.2]);
      b.sph(0.09, tip, [sa * 0.62, 0.39, ca * 0.62], [1.2, 0.5, 1.2]);
    }
    b.cyl(0.25, 0.25, 0.1, inn, [0, 0.84, 0], [0, 0, 0], 8);
    // delfinen
    b.sph(0.27, dol, [0, 1.22, 0], [1, 1.55, 0.95]);
    b.sph(0.22, dolL, [0, 1.14, 0.1], [0.9, 1.4, 0.8]);
    link(b, [0, 1.42, 0.2], [0, 1.36, 0.52], 0.1, 0.06, dol, 6);
    b.sph(0.06, dol, [0, 1.36, 0.52]);
    link(b, [0, 1.32, 0.2], [0, 1.3, 0.5], 0.08, 0.05, dolL, 6);
    b.box(0.12, 0.02, 0.25, D, [0, 1.335, 0.38]);
    b.eye(-0.14, 1.52, 0.2, 0.09).eye(0.14, 1.52, 0.2, 0.09);
    b.sph(0.03, D, [0, 1.62, 0.05]);
    // ryggfena + bröstfenor
    link(b, [0, 1.3, -0.2], [0, 1.6, -0.42], 0.13, 0.0, dol, 6, [0.3, 1, 1]);
    for (const s of [-1, 1]) b.sph(0.14, dol, [s * 0.3, 1.04, 0.06], [0.9, 0.25, 0.6], [0, 0, -s * 0.6]);
    return b.done();
  },
  orangutini() {  // Orangutini Ananassini – orangutang med ananaskropp och bladkrona
    const b = new B(), fur = 0xd8661e, furD = 0xa8481a, face = 0x8a6a5a, faceL = 0xc89a7a, pine = 0xf0b830, pineD = 0xa86a18, leaf = 0x3fae3a, leafD = 0x2a8a32;
    // ananaskroppen med rutmönster
    const C = [0, 0.82, 0], R = [0.42, 0.5, 0.38];
    b.sph(0.42, pine, C, [1, 1.2, 0.9]);
    for (let row = 0; row < 5; row++) for (let k = 0; k < 9; k++) {
      const lat = -0.85 + row * 0.42, lon = (k + (row % 2) * 0.5) / 9 * PI * 2;
      b.sph(0.045, pineD, ell(C, R, lat, lon, 0.98));
    }
    // ben
    for (const s of [-1, 1]) { chain(b, [[s * 0.2, 0.45, 0], [s * 0.24, 0.12, 0.04]], [0.09, 0.08], fur); b.sph(0.11, face, [s * 0.25, 0.06, 0.1], [1, 0.55, 1.4]); }
    // pälstofsar vid axlarna + långa armar till marken
    for (const s of [-1, 1]) {
      b.sph(0.17, fur, [s * 0.34, 1.18, 0], [1, 0.8, 1]);
      chain(b, [[s * 0.4, 1.15, 0.02], [s * 0.62, 0.66, 0.08], [s * 0.6, 0.16, 0.18]], [0.1, 0.085, 0.075], fur);
      b.sph(0.08, furD, [s * 0.64, 0.66, 0.06]);
      b.sph(0.1, face, [s * 0.6, 0.1, 0.22], [1, 0.8, 1.2]);
    }
    // huvudet
    const H = [0, 1.52, 0.06];
    b.sph(0.3, fur, H, [1.05, 0.95, 0.95]);
    b.sph(0.27, face, [0, 1.48, 0.24], [1.35, 1.0, 0.45]);
    b.sph(0.14, faceL, [0, 1.38, 0.36], [1.3, 0.75, 0.7]);
    b.eye(-0.1, 1.57, 0.34, 0.09).eye(0.1, 1.57, 0.34, 0.09);
    for (const s of [-1, 1]) b.sph(0.025, D, [s * 0.03, 1.44, 0.46]);
    b.box(0.14, 0.025, 0.02, D, [0, 1.34, 0.45]);
    b.sph(0.1, furD, [0, 1.25, 0.24], [1.5, 0.6, 0.8]);
    // bladkronan
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * PI * 2, up = i % 2 ? 0.38 : 0.52;
      link(b, [0, 1.74, 0.04], [Math.sin(a) * 0.2, 1.74 + up, 0.04 + Math.cos(a) * 0.16], 0.07, 0.0, i % 2 ? leafD : leaf, 4, [1, 1, 0.35]);
    }
    link(b, [0, 1.74, 0.04], [0, 2.36, 0.0], 0.07, 0.0, leaf, 4, [1, 1, 0.35]);
    return b.done();
  },
  bobritto() {    // Bobritto Bandito – bäver som gangster med fedora och pengasäck
    const b = new B(), fur = 0x8a5a32, furL = 0xc8956a, suit = 0x3a3d48, stripe = 0xc8ccd8, hat = 0x22222a, band = 0xb0342a, tail = 0x5a3a22, sack = 0xd8c08a, cash = 0x2f8f3a;
    // platt bäversvans bakom
    b.sph(0.3, tail, [0, 0.2, -0.62], [0.8, 0.16, 1.35], [-0.2, 0, 0]);
    for (const z of [-0.45, -0.65, -0.85]) b.box(0.4, 0.02, 0.02, 0x3a2414, [0, 0.27 - (z + 0.45) * 0.2, z]);
    for (const x of [-0.12, 0.12]) link(b, [x, 0.27, -0.4], [x, 0.33, -0.95], 0.012, 0.012, 0x3a2414, 4);
    // ben + svarta skor
    for (const s of [-1, 1]) { b.cyl(0.11, 0.12, 0.3, suit, [s * 0.18, 0.26, 0]); shoe(b, s * 0.18, 0.02, 0x15151a, 0x15151a); b.box(0.16, 0.06, 0.12, 0xeeeeee, [s * 0.18, 0.12, 0.08]); }
    // kostymkroppen med kritstreck
    const C = [0, 0.8, 0], R = [0.4, 0.46, 0.36];
    b.sph(0.4, suit, C, [1, 1.15, 0.9]);
    for (const lon of [-1.1, -0.75, 0.75, 1.1, 2.2, -2.2, 2.7, -2.7]) {
      const P = [-0.85, -0.45, 0, 0.45, 0.85].map((lat) => ell(C, R, lat, lon, 1.0));
      for (let i = 0; i < 4; i++) link(b, P[i], P[i + 1], 0.012, 0.012, stripe, 4);
    }
    // skjortan, slipsen, knappar
    b.cone(0.16, 0.42, 0xffffff, [0, 1.0, 0.3], [PI - 0.25, 0, 0], 3, [1, 1, 0.4]);
    b.box(0.07, 0.3, 0.03, band, [0, 0.98, 0.35], [-0.25, 0, 0]).box(0.09, 0.06, 0.04, band, [0, 1.12, 0.32]);
    for (const y of [0.72, 0.58]) b.sph(0.03, 0xd8d8e0, [0, y, 0.36]);
    // huvudet
    const H = [0, 1.42, 0.04];
    b.sph(0.3, fur, H);
    b.sph(0.17, furL, [0, 1.33, 0.26], [1.25, 0.85, 0.8]);
    b.sph(0.07, D, [0, 1.42, 0.38], [1.3, 0.8, 0.8]);
    for (const s of [-1, 1]) b.box(0.07, 0.13, 0.03, 0xfff8e0, [s * 0.038, 1.2, 0.36]);
    b.eye(-0.12, 1.53, 0.24, 0.1).eye(0.12, 1.53, 0.24, 0.1);
    for (const s of [-1, 1]) b.box(0.15, 0.04, 0.04, 0x4a2a14, [s * 0.12, 1.6, 0.31], [0, 0, s * 0.22]);
    for (const s of [-1, 1]) b.sph(0.08, fur, [s * 0.26, 1.62, -0.02], [1, 1, 0.6]);
    link(b, [0.1, 1.27, 0.33], [0.26, 1.22, 0.44], 0.015, 0.015, 0xe8c890, 4);
    // fedoran, lite på sned
    b.cyl(0.38, 0.38, 0.03, hat, [0, 1.68, 0.02], [-0.08, 0, 0.12], 12);
    b.cyl(0.22, 0.25, 0.22, hat, [0.02, 1.79, 0.02], [-0.08, 0, 0.12], 10);
    b.cyl(0.255, 0.255, 0.06, band, [0.01, 1.72, 0.02], [-0.08, 0, 0.12], 10);
    b.box(0.03, 0.04, 0.3, 0x3a3a44, [0.04, 1.9, 0.02], [0, 0, 0.12]);
    // armar: vänster på höften, höger håller pengasäcken
    chain(b, [[-0.36, 1.06, 0.02], [-0.56, 0.82, 0.06], [-0.38, 0.66, 0.2]], [0.09, 0.08, 0.07], suit);
    b.sph(0.08, fur, [-0.36, 0.65, 0.22]);
    chain(b, [[0.36, 1.06, 0.02], [0.5, 0.9, 0.12]], [0.09, 0.08], suit);
    b.sph(0.08, fur, [0.52, 0.88, 0.16]);
    b.sph(0.3, sack, [0.58, 0.5, 0.16], [1, 1.05, 0.9]);
    b.cyl(0.08, 0.14, 0.12, sack, [0.56, 0.84, 0.16], [0, 0, 0], 7).tor(0.09, 0.025, 0x8a5a2a, [0.56, 0.8, 0.16], [PI / 2, 0, 0]);
    for (const [dx, dy] of [[-0.06, 0.06], [0.05, 0.06]]) b.sph(0.05, sack, [0.56 + dx, 0.93 + dy * 0.3, 0.16], [1, 1.4, 1]);
    // dollartecknet
    const X = 0.58, Y = 0.52, Z = 0.43;
    for (const y of [0.09, 0, -0.09]) b.box(0.12, 0.03, 0.03, cash, [X, Y + y, Z]);
    b.box(0.03, 0.09, 0.03, cash, [X - 0.045, Y + 0.045, Z]).box(0.03, 0.09, 0.03, cash, [X + 0.045, Y - 0.045, Z]);
    b.box(0.022, 0.28, 0.02, cash, [X, Y, Z + 0.01]);
    // sedel som sticker upp
    b.box(0.14, 0.08, 0.01, 0x8ad08a, [0.66, 0.98, 0.2], [0, 0.3, 0.3]);
    return b.done();
  },
};
