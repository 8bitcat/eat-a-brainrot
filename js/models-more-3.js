// Nya brainrots, del 3 (0.3). Samma byggare som js/models.js.
import { B, PI } from './builder.js';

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

export const MORE3 = {
  trombone() {    // Trombone Tucano – trombon som är en tukan: den jättelika näbben är klockan
    const b = new B(), blk = 0x1e1a2a, cream = 0xfff1c8, gold = 0xf5c542, brass = 0xd9961e, red = 0xe8343a, blue = 0x4a8adf;
    b.sph(0.5, blk, [0, 0.78, -0.1], [0.9, 1.15, 0.95]);
    b.sph(0.36, cream, [0, 0.86, 0.22], [0.75, 0.95, 0.45]);
    b.sph(0.38, blk, [0, 1.5, 0.0]).sph(0.2, cream, [0, 1.2, 0.22], [1, 0.7, 0.7]);
    for (const s of [-1, 1]) {
      b.sph(0.18, 0x3fa0ff, [s * 0.17, 1.64, 0.24]).eye(s * 0.17, 1.65, 0.31, 0.15);
      b.sph(0.34, blk, [s * 0.42, 0.84, -0.12], [0.35, 1, 0.95], [0, 0, s * 0.2]);
      b.sph(0.2, 0x3a3550, [s * 0.46, 0.55, -0.3], [0.3, 0.8, 1], [0, 0, s * 0.3]);
      b.cyl(0.05, 0.05, 0.28, blue, [s * 0.16, 0.14, 0.02]).box(0.09, 0.05, 0.26, blue, [s * 0.16, 0.025, 0.1]).box(0.07, 0.05, 0.12, blue, [s * 0.16, 0.025, -0.08]);
    }
    // näbben = trombonklockan, lite uppåtlutad (f = framåt längs näbben, u = vinkelrätt uppåt)
    const t = 0.12, ct = Math.cos(t), sn = Math.sin(t), rx = [PI / 2 - t, 0, 0];
    const P = (x, a, u) => [x, 1.24 + sn * a + ct * u, 0.3 + ct * a - sn * u];
    b.cyl(0.11, 0.14, 0.36, gold, P(0, 0.18, 0), rx, 8);
    b.cyl(0.38, 0.11, 0.58, 0xff8a1e, P(0, 0.65, 0), rx, 12);
    b.tor(0.38, 0.05, red, P(0, 0.94, 0), [-t, 0, 0]).cyl(0.34, 0.34, 0.02, 0x9a2a1a, P(0, 0.945, 0), rx, 12);
    b.tor(0.13, 0.03, brass, P(0, 0.08, 0), [-t, 0, 0]).tor(0.12, 0.03, brass, P(0, 0.34, 0), [-t, 0, 0]);
    // dragen under näbben = underkäken
    for (const s of [-1, 1]) {
      b.cyl(0.035, 0.035, 0.93, gold, P(s * 0.08, 0.265, -0.52), rx, 6);
      b.cyl(0.05, 0.05, 0.6, brass, P(s * 0.08, 0.98, -0.52), rx, 6);
    }
    b.cyl(0.05, 0.05, 0.26, brass, P(0, 1.28, -0.52), [0, 0, PI / 2], 6).sph(0.07, gold, P(0, 1.32, -0.52), [1.6, 1, 1], [-t, 0, 0]);
    b.box(0.2, 0.04, 0.04, brass, P(0, 0.18, -0.52), [-t, 0, 0]).box(0.2, 0.04, 0.04, brass, P(0, 0.76, -0.52), [-t, 0, 0]);
    stick(b, P(0, 0.48, -0.5), P(0, 0.48, -0.15), 0.025, gold);
    // böjen bakom huvudet + stjärt
    b.tor(0.26, 0.045, gold, [0, 1.04, -0.6], [0, PI / 2, 0]);
    b.box(0.34, 0.07, 0.55, blk, [0, 0.42, -0.62], [-0.5, 0, 0]).sph(0.13, red, [0, 0.38, -0.4], [1.2, 0.7, 1]);
    return b.done();
  },
  cart() {        // Carrellone Rinoceronte – kundvagn som är en noshörning
    const b = new B(), wire = 0xc9d3e0, wd = 0x7d8796, rh = 0x8a8f9c, rhd = 0x6a6f7c, horn = 0xfff0cc, red = 0xe8343a, blk = 0x22222e, dark = 0x2b1240;
    const W = 0.46, L = 0.72, y0 = 0.5, y1 = 1.12, ym = (y0 + y1) / 2;
    // korgen: botten, ramar och galler
    b.box(2 * W, 0.05, 2 * L, wd, [0, y0, 0]);
    for (const [y, t] of [[y1, 0.06], [ym, 0.035]]) {
      for (const s of [-1, 1]) b.box(t, t, 2 * L + t, wire, [s * W, y, 0]);
      b.box(2 * W + t, t, t, wire, [0, y, -L]).box(2 * W + t, t, t, wire, [0, y, L]);
    }
    for (let i = 0; i <= 8; i++) { const z = -L + i * (2 * L / 8); for (const s of [-1, 1]) b.box(0.03, y1 - y0, 0.03, wire, [s * W, ym, z]); }
    for (let i = 1; i < 6; i++) { const x = -W + i * (2 * W / 6); b.box(0.03, y1 - y0, 0.03, wire, [x, ym, -L]).box(0.03, y1 - y0, 0.03, wire, [x, ym, L]); }
    for (let i = 1; i < 4; i++) b.box(2 * W, 0.02, 0.025, wire, [0, y0 + 0.03, -L + i * (2 * L / 4)]);
    // handtaget
    for (const s of [-1, 1]) stick(b, [s * W, y1, -L], [s * W, y1 + 0.18, -L - 0.26], 0.03, wire);
    b.cyl(0.06, 0.06, 2 * W + 0.12, red, [0, y1 + 0.18, -L - 0.26], [0, 0, PI / 2], 8);
    // noshörningskroppen under korgen, ben med hjul
    b.sph(0.5, rh, [0, 0.36, 0], [0.9, 0.3, 1.45]);
    for (const s of [-1, 1]) for (const z of [-0.5, 0.5]) {
      b.cyl(0.11, 0.13, 0.3, rh, [s * 0.33, 0.32, z]).cyl(0.14, 0.14, 0.05, rhd, [s * 0.33, 0.18, z]);
      b.box(0.05, 0.1, 0.05, wire, [s * 0.33, 0.12, z]).cyl(0.1, 0.1, 0.07, blk, [s * 0.33, 0.1, z], [0, 0, PI / 2], 10).cyl(0.04, 0.04, 0.09, red, [s * 0.33, 0.1, z], [0, 0, PI / 2], 6);
    }
    // huvudet fram
    b.sph(0.34, rh, [0, 0.72, 0.92], [0.95, 0.85, 1.15]).tor(0.3, 0.04, rhd, [0, 0.72, 0.78]);
    b.sph(0.24, rh, [0, 0.62, 1.22], [1.05, 0.85, 1]);
    b.cone(0.12, 0.5, horn, [0, 0.98, 1.3], [0.45, 0, 0], 7).cone(0.07, 0.22, horn, [0, 0.98, 1.06], [0.25, 0, 0], 6);
    for (const s of [-1, 1]) {
      b.eye(s * 0.2, 0.88, 1.12, 0.12);
      b.box(0.16, 0.04, 0.04, dark, [s * 0.2, 1.02, 1.12], [0, 0, s * 0.3]);
      b.cone(0.08, 0.22, rh, [s * 0.25, 1.04, 0.8], [0, 0, -s * 0.4], 5).sph(0.05, 0xff9ab8, [s * 0.26, 1.02, 0.85], [0.8, 1.4, 0.5]);
      b.sph(0.04, dark, [s * 0.09, 0.62, 1.45]);
    }
    b.box(0.26, 0.03, 0.03, dark, [0, 0.5, 1.38]);
    // svans
    stick(b, [0, 0.38, -0.68], [0, 0.24, -0.86], 0.025, rh);
    b.sph(0.06, rhd, [0, 0.22, -0.88]);
    // varor i korgen
    b.sph(0.17, 0x3fae4a, [-0.2, 0.69, -0.3]).box(0.17, 0.3, 0.17, 0xffffff, [0.2, 0.67, -0.38]).box(0.18, 0.06, 0.18, 0x3f7fe0, [0.2, 0.85, -0.38]);
    b.sph(0.1, red, [0.22, 0.62, 0.1]);
    stick(b, [-0.32, 0.6, 0.45], [-0.05, 0.62, 0.0], 0.065, 0xe0a050);
    b.cyl(0.14, 0.14, 0.09, 0xffd84a, [0.15, 0.58, 0.45], undefined, 3);
    return b.done();
  },
  jar() {         // Barattolo Medusina – syltburk som är en manet
    const b = new B(), glass = 0xcdeefa, jam = 0xb46ae0, cream = 0xfff4d8, pink = 0xff8fd0, pk2 = 0xff5fb0, pk3 = 0xffc4ea;
    b.cyl(0.5, 0.47, 0.45, jam, [0, 0.225, 0], undefined, 14);
    b.cyl(0.505, 0.505, 0.28, cream, [0, 0.59, 0], undefined, 14);
    b.cyl(0.5, 0.5, 0.22, glass, [0, 0.84, 0], undefined, 14);
    b.cyl(0.42, 0.5, 0.1, glass, [0, 1.0, 0], undefined, 14).cyl(0.42, 0.42, 0.08, glass, [0, 1.09, 0], undefined, 14);
    // glans på glaset
    for (const [a, y, h] of [[-0.55, 0.84, 0.18], [-0.35, 0.86, 0.1], [-0.6, 0.24, 0.3]]) b.box(0.05, h, 0.02, 0xffffff, [Math.sin(a) * 0.5, y, Math.cos(a) * 0.5], [0, a, 0]);
    // etiketten: hjärta + rader
    b.sph(0.05, pk2, [-0.035, 0.63, 0.51], [1, 1, 0.4]).sph(0.05, pk2, [0.035, 0.63, 0.51], [1, 1, 0.4]).cone(0.07, 0.08, pk2, [0, 0.57, 0.51], [PI, 0, 0], 4, [1, 1, 0.3]);
    b.box(0.26, 0.025, 0.02, 0x8a5a9a, [0, 0.5, 0.505]).box(0.26, 0.025, 0.02, 0x8a5a9a, [0, 0.69, 0.505]);
    // locket = maneten
    b.cyl(0.47, 0.47, 0.14, pk2, [0, 1.18, 0], undefined, 14);
    b.sph(0.52, pink, [0, 1.25, 0], [1, 0.85, 1]).tor(0.5, 0.08, pk3, [0, 1.17, 0], [PI / 2, 0, 0]);
    for (const [x, y, z] of [[0.25, 1.58, -0.1], [-0.2, 1.62, -0.15], [0.02, 1.66, 0.12], [-0.35, 1.48, 0.12], [0.38, 1.46, 0.08]]) b.sph(0.07, pk3, [x, y, z], [1, 0.5, 1]);
    for (const s of [-1, 1]) { b.eye(s * 0.2, 1.42, 0.4, 0.15); b.sph(0.06, 0xff6a9a, [s * 0.33, 1.3, 0.4], [1.3, 0.7, 0.5]); }
    b.sph(0.06, 0x2b1240, [0, 1.31, 0.49], [1.3, 0.7, 0.5]);
    // tentaklar runt burken
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * PI * 2 + PI / 8;
      let prev = null;
      for (let k = 0; k <= 5; k++) {
        const a = a0 + 0.13 * Math.sin(k * 1.6 + i), r = 0.55 + 0.05 * Math.sin(k * 1.9 + i * 0.7) + 0.025 * k, rad = 0.065 - k * 0.007, c = k % 2 ? pk2 : pink;
        const p = [Math.sin(a) * r, 1.15 - k * 0.17, Math.cos(a) * r];
        if (prev) stick(b, prev, p, rad + 0.007, c, rad);
        b.sph(rad, c, p);
        prev = p;
      }
    }
    return b.done();
  },
  wardrobe() {    // Armadione Orsone – klädskåp som är en björn
    const b = new B(), wood = 0x9a5a2e, dark = 0x6e3e1e, panel = 0xb8743c, fur = 0x7a4a2a, snout = 0xe0b07a, gold = 0xffc83a, ink = 0x2b1240;
    b.box(1.3, 1.8, 0.75, wood, [0, 1.15, 0]);
    b.box(1.45, 0.14, 0.86, dark, [0, 2.1, 0]).box(1.36, 0.08, 0.8, wood, [0, 2.2, 0]).box(1.4, 0.1, 0.82, dark, [0, 0.28, 0]);
    // dörrar, springa, knoppar, nyckelhål
    for (const s of [-1, 1]) {
      b.box(0.6, 1.15, 0.04, panel, [s * 0.315, 1.45, 0.39]);
      b.box(0.44, 0.03, 0.02, dark, [s * 0.315, 1.0, 0.415]).box(0.03, 0.12, 0.02, dark, [s * 0.55, 1.1, 0.415]);
      b.sph(0.05, gold, [s * 0.07, 1.25, 0.43]);
    }
    b.box(0.03, 1.15, 0.05, dark, [0, 1.45, 0.4]);
    // baksidan: pälsfläck, stubbsvans, panelram
    b.sph(0.4, fur, [0, 1.3, -0.36], [1.2, 1.4, 0.15]).sph(0.12, fur, [0, 0.62, -0.4]);
    b.box(1.1, 0.04, 0.03, dark, [0, 1.95, -0.385]).box(1.1, 0.04, 0.03, dark, [0, 0.45, -0.385]);
    // lådor
    for (const y of [0.48, 0.74]) b.box(1.2, 0.22, 0.04, panel, [0, y, 0.39]).box(0.26, 0.05, 0.05, gold, [0, y, 0.43]);
    // björnansiktet på dörrarna
    b.sph(0.26, snout, [0, 1.52, 0.42], [1.15, 0.8, 0.7]).sph(0.1, ink, [0, 1.62, 0.6], [1.4, 0.85, 0.8]);
    b.box(0.03, 0.1, 0.03, ink, [0, 1.48, 0.6]).box(0.18, 0.03, 0.03, ink, [0, 1.43, 0.58]);
    b.sph(0.05, 0xff6a8a, [0, 1.39, 0.57], [1.2, 0.6, 0.6]);
    for (const s of [-1, 1]) {
      b.eye(s * 0.27, 1.82, 0.42, 0.14).box(0.2, 0.05, 0.04, ink, [s * 0.27, 1.99, 0.43], [0, 0, -s * 0.2]);
      b.sph(0.08, 0xff8a9a, [s * 0.44, 1.58, 0.41], [1.2, 0.7, 0.4]);
      // öron
      b.sph(0.22, fur, [s * 0.48, 2.42, 0], [1, 1, 0.6]).sph(0.13, snout, [s * 0.48, 2.42, 0.08], [1, 1, 0.5]);
      // armar och tassar
      b.sph(0.2, fur, [s * 0.72, 1.78, 0.04]).cyl(0.14, 0.16, 0.85, fur, [s * 0.78, 1.32, 0.1], [0, 0, s * 0.1]);
      b.sph(0.21, fur, [s * 0.82, 0.86, 0.18], [1, 0.9, 1.1]).sph(0.1, snout, [s * 0.82, 0.86, 0.39], [1, 1, 0.35]);
      for (const k of [-1, 0, 1]) b.cone(0.03, 0.1, 0xfff4e0, [s * 0.82 + k * 0.08, 0.76, 0.36], [PI * 0.65, 0, 0], 5);
      // ben
      for (const z of [-0.22, 0.22]) b.cyl(0.15, 0.17, 0.3, fur, [s * 0.47, 0.15, z]);
      b.sph(0.17, fur, [s * 0.47, 0.08, 0.32], [1, 0.55, 1.1]);
      for (const k of [-1, 0, 1]) b.cone(0.03, 0.09, 0xfff4e0, [s * 0.47 + k * 0.07, 0.06, 0.5], [PI / 2, 0, 0], 5);
    }
    return b.done();
  },
  balloon() {     // Mongolfiera Gattona – randig luftballong som är ett katthuvud
    const b = new B(), or = 0xff8a2a, st = 0xffd75a, cream = 0xfff4e0, pink = 0xff8fb0, wick = 0xc8923a, wd = 0x8a5a2a, rope = 0x6a4a2a, ink = 0x2b1240;
    const cy = 1.95, R = 0.85;
    // höljet med ränder
    b.sph(R, or, [0, cy, 0]);
    for (let i = 0; i < 4; i++) b.sph(0.92, st, [0, cy, 0], [0.24, 1, 1], [0, i * PI / 4 + PI / 8, 0]);
    b.cyl(0.34, 0.2, 0.3, or, [0, 1.1, 0], undefined, 10).cyl(0.21, 0.21, 0.05, st, [0, 0.94, 0], undefined, 10);
    // brännare och låga
    b.cyl(0.09, 0.09, 0.1, 0x8a8a9a, [0, 0.74, 0], undefined, 8).cone(0.07, 0.16, 0xffb020, [0, 0.87, 0], undefined, 6);
    // linor
    for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) stick(b, [x * 0.25, 0.44, z * 0.25], [x * 0.33, 1.28, z * 0.33], 0.018, rope);
    // korgen
    b.box(0.55, 0.4, 0.55, wick, [0, 0.2, 0]).box(0.64, 0.08, 0.64, wd, [0, 0.42, 0]);
    for (const y of [0.12, 0.27]) b.box(0.57, 0.03, 0.57, wd, [0, y, 0]);
    for (const k of [-0.15, 0, 0.15]) b.box(0.03, 0.38, 0.57, wd, [k, 0.2, 0]).box(0.57, 0.38, 0.03, wd, [0, 0.2, k]);
    // sandsäckar
    for (const s of [-1, 1]) { stick(b, [s * 0.31, 0.42, 0], [s * 0.33, 0.25, 0], 0.012, rope); b.sph(0.07, 0xd8c8a0, [s * 0.34, 0.2, 0], [1, 1.2, 1]); }
    // tassar över kanten
    for (const s of [-1, 1]) {
      b.sph(0.1, or, [s * 0.13, 0.46, 0.33], [1, 0.75, 1.2]);
      for (const k of [-1, 0, 1]) b.sph(0.03, pink, [s * 0.13 + k * 0.05, 0.43, 0.44]);
      b.cyl(0.07, 0.07, 0.2, or, [s * 0.13, 0.37, 0.35], [0.2, 0, 0]);
    }
    // ansiktet
    for (const s of [-1, 1]) {
      const ex = s * 0.32, ey = cy + 0.12, ez = 0.7;
      b.sph(0.2, 0xffffff, [ex, ey, ez]).sph(0.14, 0x6ad84a, [ex, ey, ez + 0.09], [1, 1, 0.8]);
      b.sph(0.11, 0x1a1020, [ex, ey, ez + 0.15], [0.42, 1, 0.6]).sph(0.035, 0xffffff, [ex + 0.04, ey + 0.07, ez + 0.22]);
      b.sph(0.2, cream, [s * 0.13, cy - 0.25, 0.72], [1, 0.8, 0.6]);
      for (let k = 0; k < 3; k++) b.box(0.42, 0.015, 0.015, ink, [s * 0.44, cy - 0.21 + (k - 1) * 0.07, 0.73], [0, s * 0.45, s * (k - 1) * 0.2]);
      // öron
      b.cone(0.26, 0.42, or, [s * 0.55, cy + 0.79, 0], [0, 0, -s * 0.6], 4, [1, 1, 0.55]);
      b.cone(0.15, 0.26, pink, [s * 0.53, cy + 0.74, 0.1], [0, 0, -s * 0.6], 4, [1, 1, 0.4]);
    }
    b.sph(0.07, pink, [0, cy - 0.13, 0.83], [1.3, 0.8, 0.8]);
    b.box(0.03, 0.08, 0.03, ink, [0, cy - 0.21, 0.83]).box(0.1, 0.03, 0.03, ink, [-0.05, cy - 0.26, 0.82], [0, 0, 0.4]).box(0.1, 0.03, 0.03, ink, [0.05, cy - 0.26, 0.82], [0, 0, -0.4]);
    // svans bakom
    { let prev = [0, 1.55, -0.7];
      for (let k = 1; k <= 6; k++) {
        const p = [0.06 * k, 1.5 + 0.35 * Math.sin(k * 0.6), -0.7 - k * 0.12], r = 0.1 - k * 0.008;
        stick(b, prev, p, r + 0.008, k % 2 ? st : or, r, 7); b.sph(r, k % 2 ? st : or, p); prev = p;
      } }
    return b.done();
  },
  tractor() {     // Trattorone Toro – röd traktor som är en tjur
    const b = new B(), red = 0xd8282e, rd = 0xa81e24, blk = 0x22222e, hub = 0xffc83a, ivory = 0xfff0cc, muz = 0xf2b8a0, ink = 0x2b1240, glass = 0xbfe8ff, fur = 0x5a2a1a, steel = 0x3a3a46;
    b.box(0.56, 0.26, 1.7, steel, [0, 0.5, 0.1]);
    b.box(0.66, 0.46, 0.95, red, [0, 0.82, 0.5]).box(0.68, 0.05, 0.97, rd, [0, 1.06, 0.5]);
    b.box(0.5, 0.36, 0.05, steel, [0, 0.78, 0.99]);
    for (const s of [-1, 1]) for (const z of [0.25, 0.45, 0.65]) b.box(0.02, 0.2, 0.12, rd, [s * 0.335, 0.86, z]);
    // tjurmulen = grillen
    b.sph(0.3, muz, [0, 0.7, 1.02], [1.05, 0.7, 0.55]);
    for (const s of [-1, 1]) {
      b.sph(0.06, ink, [s * 0.11, 0.72, 1.17], [1, 1.2, 0.6]);
      b.sph(0.07, 0xffffff, [s * 0.14, 0.69, 1.25]).sph(0.06, 0xffffff, [s * 0.22, 0.66, 1.33]).sph(0.045, 0xffffff, [s * 0.28, 0.65, 1.4]);
      // ögon = strålkastare
      b.tor(0.15, 0.035, 0xd8dde6, [s * 0.2, 0.97, 0.99]).eye(s * 0.2, 0.97, 0.98, 0.13);
      b.box(0.22, 0.05, 0.05, ink, [s * 0.2, 1.13, 1.0], [0, 0, s * 0.35]);
      // horn
      stick(b, [s * 0.26, 1.02, 0.86], [s * 0.58, 1.1, 0.86], 0.075, ivory, 0.06);
      spike(b, [s * 0.58, 1.1, 0.86], [s * 0.45, 1, 0.12], 0.06, 0.32, ivory, 6);
      b.cone(0.03, 0.1, 0x6a5a4a, [s * 0.68, 1.4, 0.88], aim(s * 0.45, 1, 0.12), 5);
      // öron
      spike(b, [s * 0.3, 1.0, 0.7], [s * 1, 0.25, -0.2], 0.08, 0.22, rd, 5, [1, 1, 0.5]);
    }
    b.tor(0.1, 0.025, hub, [0, 0.6, 1.17]);
    b.sph(0.11, fur, [0, 1.12, 0.84], [1.3, 0.6, 1]).sph(0.08, fur, [-0.08, 1.16, 0.9]).sph(0.07, fur, [0.07, 1.17, 0.88]);
    // hytt
    b.box(0.8, 0.3, 0.75, red, [0, 0.8, -0.42]);
    for (const x of [-0.37, 0.37]) for (const z of [-0.08, -0.76]) b.box(0.05, 0.8, 0.05, blk, [x, 1.35, z]);
    b.box(0.92, 0.08, 0.84, red, [0, 1.79, -0.42]).box(0.94, 0.04, 0.86, rd, [0, 1.74, -0.42]);
    b.box(0.68, 0.55, 0.02, glass, [0, 1.32, -0.08]).box(0.68, 0.55, 0.02, glass, [0, 1.32, -0.76]);
    b.box(0.3, 0.08, 0.25, blk, [0, 1.0, -0.55]).box(0.3, 0.3, 0.06, blk, [0, 1.15, -0.68]);
    stick(b, [0, 0.95, -0.15], [0, 1.2, -0.25], 0.025, blk);
    b.tor(0.1, 0.02, blk, [0, 1.2, -0.25], [-1.1, 0, 0]);
    // hjul
    for (const s of [-1, 1]) {
      b.cyl(0.55, 0.55, 0.32, blk, [s * 0.6, 0.55, -0.42], [0, 0, PI / 2], 12).cyl(0.3, 0.3, 0.34, hub, [s * 0.6, 0.55, -0.42], [0, 0, PI / 2], 10);
      b.cyl(0.1, 0.1, 0.38, rd, [s * 0.6, 0.55, -0.42], [0, 0, PI / 2], 6);
      for (let k = 0; k < 10; k++) { const a = (k / 10) * PI * 2; b.box(0.34, 0.08, 0.12, blk, [s * 0.6, 0.55 + 0.55 * Math.cos(a), -0.42 + 0.55 * Math.sin(a)], [a, 0, 0]); }
      b.box(0.38, 0.05, 0.8, red, [s * 0.6, 1.17, -0.42]);
      b.cyl(0.3, 0.3, 0.2, blk, [s * 0.44, 0.3, 0.72], [0, 0, PI / 2], 10).cyl(0.16, 0.16, 0.22, hub, [s * 0.44, 0.3, 0.72], [0, 0, PI / 2], 8);
    }
    // avgasrör med rök
    b.cyl(0.05, 0.05, 0.6, 0x55555f, [0.2, 1.35, 0.55]).cyl(0.07, 0.06, 0.06, 0x55555f, [0.2, 1.66, 0.55]);
    b.sph(0.1, 0xcfcfd8, [0.22, 1.78, 0.53]).sph(0.08, 0xdedee6, [0.28, 1.9, 0.48]);
    // svans och dragkrok
    b.box(0.12, 0.08, 0.2, steel, [0, 0.42, -0.82]);
    stick(b, [0, 0.55, -0.76], [0, 0.28, -0.95], 0.025, fur);
    b.sph(0.07, fur, [0, 0.25, -0.97], [1, 1.4, 1]);
    return b.done();
  },
  lighthouse() {  // Faro Fenicione – fyrtorn som är en fenixfågel
    const b = new B(), red = 0xe8343a, wht = 0xfafafa, stone = 0x8a8a9a, glow = 0xfff27a, f1 = 0xe8241a, f2 = 0xff7a1a, f3 = 0xffd23a, gold = 0xffc23a, ink = 0x2b1240, rail = 0x3a3a4a;
    b.cyl(0.62, 0.7, 0.22, stone, [0, 0.11, 0], undefined, 10);
    for (let i = 0; i < 5; i++) { const r0 = 0.48 - i * 0.04; b.cyl(r0 - 0.04, r0, 0.44, i % 2 ? wht : red, [0, 0.44 + i * 0.44, 0], undefined, 12); }
    b.box(0.2, 0.32, 0.05, 0x6a3a2a, [0, 0.38, 0.47], [-0.08, 0, 0]).cyl(0.1, 0.1, 0.05, 0x6a3a2a, [0, 0.54, 0.465], [PI / 2 - 0.08, 0, 0], 8);
    for (const [y, z] of [[1.3, 0.39], [2.15, 0.33]]) b.box(0.12, 0.16, 0.04, ink, [0, y, z]);
    // galleri, lanternin, tak
    b.cyl(0.44, 0.4, 0.08, rail, [0, 2.46, 0], undefined, 12).tor(0.42, 0.02, rail, [0, 2.64, 0], [PI / 2, 0, 0]);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2 + PI / 8; b.box(0.025, 0.18, 0.025, rail, [Math.sin(a) * 0.42, 2.56, Math.cos(a) * 0.42]); }
    b.cyl(0.28, 0.28, 0.42, glow, [0, 2.71, 0], undefined, 10);
    for (const a of [1.1, -1.1, 2.1, -2.1, PI]) b.box(0.03, 0.42, 0.03, rail, [Math.sin(a) * 0.28, 2.71, Math.cos(a) * 0.28]);
    b.cyl(0.32, 0.32, 0.05, rail, [0, 2.94, 0], undefined, 10).cone(0.36, 0.36, red, [0, 3.14, 0], undefined, 10).sph(0.06, gold, [0, 3.34, 0]);
    // ansiktet i lanterninen
    for (const s of [-1, 1]) { b.eye(s * 0.13, 2.76, 0.22, 0.12); b.box(0.16, 0.04, 0.04, f1, [s * 0.14, 2.91, 0.27], [0, 0, s * 0.3]); }
    b.cone(0.08, 0.24, gold, [0, 2.6, 0.38], [PI / 2, 0, 0], 6).cone(0.05, 0.12, 0xe8a020, [0, 2.55, 0.5], [PI * 0.75, 0, 0], 5);
    // flamkam
    for (const [x, z, h, c, t] of [[0, 0, 0.55, f3, 0], [0.1, -0.04, 0.42, f2, -0.35], [-0.1, -0.04, 0.42, f2, 0.35], [0, -0.1, 0.45, f1, 0], [0.17, -0.08, 0.3, f1, -0.6], [-0.17, -0.08, 0.3, f1, 0.6]])
      b.cone(0.08, h, c, [x + Math.sin(-t) * h * 0.5, 3.32 + Math.cos(t) * h * 0.5, z], [0, 0, t], 5, [1, 1, 0.5]);
    // vingar: tre lager fjädrar, gult längst ut, rött närmast
    for (const s of [-1, 1]) {
      const px = s * 0.33, py = 1.75;
      b.sph(0.17, f1, [px, py, -0.04]);
      for (let k = 0; k < 6; k++) {
        const th = -0.25 + k * 0.29, L = 1.05 + Math.sin((k / 5) * PI) * 0.35, dx = s * Math.cos(th), dy = Math.sin(th);
        spike(b, [px + dx * 0.1, py + dy * 0.1, -0.14], [dx, dy, 0], 0.13, L, f3, 6, [1, 1, 0.35]);
        spike(b, [px + dx * 0.08, py + dy * 0.08, -0.08], [dx, dy, 0], 0.12, L * 0.7, f2, 6, [1, 1, 0.35]);
        spike(b, [px, py, -0.02], [dx, dy, 0], 0.11, L * 0.42, f1, 6, [1, 1, 0.35]);
      }
    }
    // stjärtfjädrar längs marken bakom
    for (let k = 0; k < 5; k++) {
      const a = (k - 2) * 0.32, dx = Math.sin(a), dz = -Math.cos(a), L = 1.1 - Math.abs(k - 2) * 0.12;
      spike(b, [dx * 0.4, 0.24, dz * 0.4], [dx, 0.12, dz], 0.13, L, k % 2 ? f2 : f1, 6, [1, 1, 0.35]);
      b.sph(0.09, f3, [dx * (0.4 + L), 0.24 + 0.12 * L, dz * (0.4 + L)], [1, 0.5, 1]);
    }
    // klor på sockeln
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) b.cone(0.035, 0.2, gold, [s * 0.2 + k * 0.07, 0.25, 0.62], [PI / 2 + 0.3, 0, 0], 5);
    return b.done();
  },
  castle() {      // Castellone Drago – stenborg som är en drake
    const b = new B(), st = 0xc9c3b8, sd = 0x9f988c, roof = 0x7a4ad8, gr = 0x3fbf5a, gd = 0x2a8f45, bel = 0xd8f08a, pur = 0x9a4ae0, ivory = 0xfff0cc, ink = 0x2b1240;
    const H = 0.62, S = 0.8;
    // murar med tinnar
    b.box(2 * S, H, 0.16, st, [0, H / 2, -S]).box(2 * S, H, 0.16, st, [0, H / 2, S]);
    for (const s of [-1, 1]) b.box(0.16, H, 2 * S, st, [s * S, H / 2, 0]);
    for (let i = 0; i < 4; i++) {
      const t = -0.45 + i * 0.3;
      b.box(0.14, 0.14, 0.18, sd, [t, H + 0.07, -S]).box(0.14, 0.14, 0.18, sd, [t, H + 0.07, S]);
      b.box(0.18, 0.14, 0.14, sd, [-S, H + 0.07, t]).box(0.18, 0.14, 0.14, sd, [S, H + 0.07, t]);
    }
    // port, fällgaller, vindbrygga
    b.box(0.34, 0.36, 0.04, ink, [0, 0.18, S + 0.08]).cyl(0.17, 0.17, 0.04, ink, [0, 0.36, S + 0.08], [PI / 2, 0, 0], 8);
    for (const x of [-0.1, 0, 0.1]) b.box(0.025, 0.45, 0.03, 0x6a6a7a, [x, 0.24, S + 0.1]);
    b.box(0.3, 0.025, 0.03, 0x6a6a7a, [0, 0.3, S + 0.1]);
    b.box(0.38, 0.04, 0.42, 0x9a6a3a, [0, 0.02, S + 0.3]);
    // hörntorn med koniska tak och flaggor
    for (const [x, z] of [[-S, -S], [S, -S], [-S, S], [S, S]]) {
      b.cyl(0.26, 0.28, 1.0, st, [x, 0.5, z], undefined, 8).cyl(0.31, 0.31, 0.1, sd, [x, 1.02, z], undefined, 8);
      b.cone(0.34, 0.55, roof, [x, 1.35, z], undefined, 8);
      b.box(0.05, 0.16, 0.03, ink, [x + Math.sign(x) * 0.19, 0.7, z + Math.sign(z) * 0.19], [0, Math.atan2(x, z), 0]);
      b.cyl(0.015, 0.015, 0.3, 0x5a4a3a, [x, 1.75, z], undefined, 4).box(0.2, 0.12, 0.02, 0xe8343a, [x + 0.1, 1.83, z]);
    }
    // borgtorn
    b.box(0.8, 1.1, 0.7, st, [0, 0.55, -0.15]);
    for (const [x, z] of [[-0.33, 0.13], [0.33, 0.13], [-0.33, -0.43], [0.33, -0.43], [0, 0.13]]) b.box(0.14, 0.14, 0.14, sd, [x, 1.17, z]);
    for (const x of [-0.2, 0.2]) b.box(0.08, 0.16, 0.03, ink, [x, 0.85, 0.21]);
    // drakhalsen ur borgtornet
    for (let k = 0; k < 7; k++) {
      const y = 1.15 + k * 0.21, z = -0.18 + k * 0.08 + Math.sin(k * 0.9) * 0.05, r = 0.28 - k * 0.016;
      b.sph(r, gr, [0, y, z]).sph(r * 0.75, bel, [0, y, z + r * 0.45], [1, 0.9, 0.6]);
      b.cone(0.07, 0.18, pur, [0, y + 0.05, z - r - 0.02], [-1.1, 0, 0], 4);
    }
    // huvudet (k = skala kring huvudets mitt)
    const k = 1.4, Hd = (x, y, z) => [x * k, 2.55 + y * k, 0.45 + z * k];
    b.sph(0.3 * k, gr, Hd(0, 0.02, -0.08), [1, 0.85, 1.1]).sph(0.22 * k, gr, Hd(0, -0.08, 0.22), [0.95, 0.7, 1.15]).sph(0.18 * k, bel, Hd(0, -0.18, 0.2), [0.9, 0.45, 1.1]);
    for (const s of [-1, 1]) {
      b.eye(...Hd(s * 0.17, 0.14, 0.1), 0.13 * k).box(0.18 * k, 0.05 * k, 0.04 * k, pur, Hd(s * 0.17, 0.28, 0.12), [0, 0, s * 0.35]);
      spike(b, Hd(s * 0.15, 0.2, -0.2), [s * 0.3, 1, -0.9], 0.07 * k, 0.45 * k, ivory, 6);
      b.sph(0.03 * k, ink, Hd(s * 0.08, -0.02, 0.46));
      for (const z of [0.15, 0.32]) b.cone(0.03 * k, 0.08 * k, 0xffffff, Hd(s * 0.13, -0.19, z), [PI, 0, 0], 4);
      b.cone(0.1 * k, 0.25 * k, gd, Hd(s * 0.26, 0.12, -0.22), [0, 0, -s * 1.2], 4, [1, 1, 0.4]);
    }
    // vingar från murarna
    for (const s of [-1, 1]) {
      stick(b, [s * 0.42, 0.95, -0.25], [s * 1.1, 1.55, -0.35], 0.05, gr);
      stick(b, [s * 1.1, 1.55, -0.35], [s * 1.75, 1.25, -0.45], 0.04, gr);
      b.cone(0.04, 0.12, ivory, [s * 1.12, 1.64, -0.35], undefined, 4);
      b.cyl(0.55, 0.55, 0.03, pur, [s * 1.12, 1.2, -0.4], [0, s * (PI / 2 - 0.35), s * 0.45], 3);
      b.cyl(0.45, 0.45, 0.03, roof, [s * 1.0, 1.05, -0.55], [0, s * (PI / 2 + 0.5), s * 0.4], 3);
      b.cyl(0.4, 0.4, 0.03, pur, [s * 0.85, 1.0, -0.2], [0, s * (PI / 2 - 0.9), s * 0.35], 3);
    }
    // svansen runt borgen
    const tail = (a) => [Math.sin(a) * 1.28, 0, Math.cos(a) * 1.28];
    for (let k = 0; k < 12; k++) {
      const a = 2.95 - k * 0.19, r = 0.2 - k * 0.011, [x, , z] = tail(a);
      b.sph(r, gr, [x, r, z]);
      if (k % 2 === 0) b.cone(0.06, 0.16, pur, [x, r * 2 + 0.04, z], undefined, 4);
    }
    { const a = 2.95 - 12 * 0.19, [x, , z] = tail(a); b.cone(0.15, 0.3, pur, [x - Math.cos(a) * 0.08, 0.08, z + Math.sin(a) * 0.08], aim(-Math.cos(a), 0, Math.sin(a)), 4, [1, 1, 0.35]); }
    return b.done();
  },
  planet() {      // Pianeta Mantarossa – ringplanet som är en röd manta
    const b = new B(), pr = 0xd8403a, pb1 = 0xff7a4a, pb2 = 0xa82a3a, fin = 0x9a1f3a, fin2 = 0xc8303a, ring1 = 0xffd98a, ring2 = 0xe8a850, ring3 = 0xfff2c8, navy = 0x2a2a5a, gold = 0xffc23a, ink = 0x2b1240;
    const cy = 1.2, R = 0.8, tilt = 0.18;
    // stativ
    b.cyl(0.42, 0.48, 0.1, navy, [0, 0.05, 0], undefined, 10).cyl(0.07, 0.1, 0.4, gold, [0, 0.3, 0], undefined, 8).cyl(0.16, 0.12, 0.06, gold, [0, 0.47, 0], undefined, 8);
    for (let k = 0; k < 5; k++) { const a = k * 1.26; b.sph(0.04, gold, [Math.sin(a) * 0.35, 0.11, Math.cos(a) * 0.35], [1, 0.4, 1]); }
    // planeten med band
    b.sph(R, pr, [0, cy, 0]);
    for (const [h, c] of [[0.53, pb1], [0.37, pb2], [-0.34, pb2], [-0.53, pb1]]) b.tor(Math.sqrt(R * R - h * h) + 0.01, 0.04, c, [0, cy + h, 0], [PI / 2, 0, 0]);
    b.sph(0.13, 0xffffff, [-0.2, cy + 0.68, -0.28], [1.4, 0.4, 0.8]).sph(0.13, 0xffffff, [0.2, cy + 0.68, -0.28], [1.4, 0.4, 0.8]);
    // ringen
    b.cyl(1.42, 1.42, 0.03, ring3, [0, cy, 0], [tilt, 0, 0], 28).cyl(1.25, 1.25, 0.05, ring1, [0, cy, 0], [tilt, 0, 0], 28).cyl(1.06, 1.06, 0.07, ring2, [0, cy, 0], [tilt, 0, 0], 28);
    // mantafenorna längs ringen
    for (const s of [-1, 1]) {
      b.cyl(0.6, 0.6, 0.06, fin, [s * 0.78, cy + 0.06, -0.05], [tilt, s * (PI / 2 + 0.25), 0], 3, [1, 1, 1.5]);
      b.cyl(0.48, 0.48, 0.06, fin2, [s * 0.78, cy + 0.08, -0.05], [tilt, s * (PI / 2 + 0.25), 0], 3, [1, 1, 1.4]);
      b.cyl(0.6, 0.6, 0.03, 0xffe8ec, [s * 0.78, cy + 0.01, -0.05], [tilt, s * (PI / 2 + 0.25), 0], 3, [1, 1, 1.5]);
      // huvudfenor vid munnen
      b.sph(0.14, fin, [s * 0.4, cy - 0.03, 0.72], [0.55, 1, 1.6], [0, s * 0.25, 0]);
      b.eye(s * 0.26, cy + 0.3, 0.62, 0.17);
      b.box(0.2, 0.045, 0.045, ink, [s * 0.26, cy + 0.5, 0.64], [0, 0, -s * 0.2]);
    }
    b.sph(0.22, ink, [0, cy, 0.75], [1.5, 0.35, 0.5]).sph(0.1, 0xff6a9a, [0, cy - 0.03, 0.81], [1.3, 0.3, 0.4]);
    // svansen
    stick(b, [0, cy + 0.05, -0.7], [0, cy + 0.5, -1.8], 0.05, fin, 0.015);
    // små månar på ringen
    for (const [x, zl, c] of [[0.55, 1.12, 0xcfd8ff], [-0.45, -1.2, 0xb8f0c8]]) b.sph(0.08, c, [x, cy - zl * Math.sin(tilt) + 0.08, zl * Math.cos(tilt)]);
    return b.done();
  },
  chameleon() {   // Cactusso Camaleonte – krukkaktus som är en kameleont
    const b = new B(), g = 0x5ccf4a, gd = 0x3a9a3a, gl = 0xa8f07a, terra = 0xd8743a, tr = 0xe8884a, soil = 0x6a4a2a, spine = 0xfffbe8, pink = 0xff5aa0, ink = 0x2b1240;
    // kruka
    b.cyl(0.42, 0.32, 0.5, terra, [0, 0.25, 0], undefined, 10).cyl(0.48, 0.48, 0.12, tr, [0, 0.52, 0], undefined, 10).cyl(0.42, 0.42, 0.04, soil, [0, 0.58, 0], undefined, 10);
    b.box(0.5, 0.04, 0.02, 0xb85a2a, [0, 0.3, 0.38], [-0.2, 0, 0]);
    // stammen
    b.cyl(0.27, 0.29, 1.25, g, [0, 1.2, 0], undefined, 9).sph(0.27, g, [0, 1.83, 0], [1, 0.8, 1]);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2 + PI / 8; b.box(0.04, 1.1, 0.04, gd, [Math.sin(a) * 0.275, 1.15, Math.cos(a) * 0.275], [0, a, 0]); }
    b.sph(0.22, gl, [0, 1.02, 0.15], [1, 1.6, 0.6]);
    // armar
    stick(b, [0.2, 1.0, 0], [0.55, 1.0, 0], 0.12, g, 0.12, 8);
    b.sph(0.12, g, [0.55, 1.0, 0]).cyl(0.12, 0.12, 0.45, g, [0.55, 1.22, 0], undefined, 8).sph(0.12, g, [0.55, 1.45, 0]);
    stick(b, [-0.2, 0.85, 0], [-0.5, 0.85, 0], 0.11, g, 0.11, 8);
    b.sph(0.11, g, [-0.5, 0.85, 0]).cyl(0.11, 0.11, 0.35, g, [-0.5, 1.02, 0], undefined, 8).sph(0.11, g, [-0.5, 1.2, 0]);
    // taggar
    for (let i = 0; i < 16; i++) { const a = i * 2.4 + 0.3, y = 0.75 + (i % 5) * 0.2; spike(b, [Math.sin(a) * 0.27, y, Math.cos(a) * 0.27], [Math.sin(a), 0.2, Math.cos(a)], 0.02, 0.1, spine, 4); }
    for (const [x, y, d] of [[0.67, 1.1, [1, 0, 0]], [0.55, 1.58, [0, 1, 0]], [-0.62, 0.95, [-1, 0, 0]], [0.45, 1.3, [0, 0, 1]], [-0.5, 1.33, [0, 1, 0.3]]]) spike(b, [x, y, 0], d, 0.02, 0.1, spine, 4);
    // kameleonthuvudet: kask, tornögon, mun
    b.cone(0.24, 0.45, gd, [0, 2.0, -0.1], [-0.45, 0, 0], 5, [0.45, 1, 1]);
    for (const s of [-1, 1]) {
      b.sph(0.17, g, [s * 0.24, 1.66, 0.06]);
      b.tor(0.13, 0.045, gd, [s * 0.27, 1.66, 0.17]);
    }
    eyeDir(b, -0.27, 1.66, 0.17, 0.14, [-0.3, 0.1, 1]);
    eyeDir(b, 0.27, 1.66, 0.17, 0.14, [0.6, 0.8, 0.5]);
    b.box(0.34, 0.035, 0.03, ink, [0, 1.47, 0.27]).box(0.12, 0.035, 0.03, ink, [-0.21, 1.5, 0.24], [0, 0.6, 0.4]).box(0.12, 0.035, 0.03, ink, [0.21, 1.5, 0.24], [0, -0.6, -0.4]);
    b.sph(0.05, 0xff8ab0, [-0.18, 1.55, 0.24], [1.2, 0.6, 0.5]).sph(0.05, 0xff8ab0, [0.18, 1.55, 0.24], [1.2, 0.6, 0.5]);
    // ryggkam
    for (let k = 0; k < 5; k++) b.cone(0.05, 0.12, gd, [0, 0.8 + k * 0.2, -0.29], [-PI / 2, 0, 0], 4);
    // fötter som griper krukkanten
    for (const s of [-1, 1]) for (const z of [-0.18, 0.2]) {
      stick(b, [s * 0.2, 0.78, z * 0.8], [s * 0.42, 0.6, z * 1.2], 0.06, g);
      b.sph(0.06, g, [s * 0.45, 0.6, z * 1.2 + 0.05], [1, 0.8, 1]).sph(0.06, g, [s * 0.45, 0.6, z * 1.2 - 0.05], [1, 0.8, 1]);
      b.sph(0.05, g, [s * 0.5, 0.5, z * 1.2], [0.7, 1.2, 1]);
    }
    // ringlad svans bakom krukan
    stick(b, [0, 0.85, -0.25], [0, 0.66, -0.62], 0.08, g, 0.065);
    b.tor(0.17, 0.06, g, [0, 0.5, -0.66], [0, PI / 2, 0]).tor(0.07, 0.045, gd, [0, 0.45, -0.66], [0, PI / 2, 0]);
    // rosa blomma på armen
    for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; b.sph(0.07, pink, [-0.5 + Math.sin(a) * 0.08, 1.32, Math.cos(a) * 0.08], [1, 0.6, 1]); }
    b.sph(0.05, 0xffe14d, [-0.5, 1.36, 0]);
    return b.done();
  },
};
