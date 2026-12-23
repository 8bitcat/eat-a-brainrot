// Byggaren för alla modeller (omritad 1.3): rundade klossar, runda klot och svarvade cylindrar med mjuk kant, sammanslagna till EN geometri
// med vertexfärger. Ljus och skugga målas in i färgerna: springor mellan delarna blir mörkare och lila (aldrig svarta), ovansidor varma,
// undersidor svala. Allt normaliseras så att fotavtrycket har radie 1 och står på y = 0 med ansiktet mot +z.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const col = new THREE.Color();
const cache = new Map();
const spara = (k, f) => { let g = cache.get(k); if (!g) { g = f(); cache.set(k, g); } return g; };

// varje punkt lagras en gång (index): skuggan räknas en femtedel så ofta och telefonen ritar färre hörn
const svetsad = new WeakMap();
const svetsa = (g) => { let s = svetsad.get(g); if (!s) { s = g.clone(); for (const k of Object.keys(s.attributes)) if (k !== 'position' && k !== 'normal') s.deleteAttribute(k); s = mergeVertices(s, 1e-4); svetsad.set(g, s); } return s; };

// ---------- grundformerna ----------
// kloss med fasade kanter: varje sida är ett rutnät 3×3 där yttersta raden rundas av
export function roundBox(w, h, d, r = Math.min(0.09, Math.min(w, h, d) * 0.3), n = Math.max(w, h, d) > 0.75 ? 2 : 1) {   // n = steg i rundningen; normalerna rundar resten
  return spara(`b${w},${h},${d},${r},${n}`, () => {
    if (Math.max(w, h, d) < 0.1) { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.deleteAttribute('uv'); return g; }
    const P = [], N = [], half = [w / 2, h / 2, d / 2], steg = [];
    for (let i = 0; i <= n; i++) steg.push([-1, i / n]); for (let i = 0; i <= n; i++) steg.push([1, 1 - i / n]);   // [sida, 0 = ytterst … 1 = plan]
    const pt = (ax, s, a, b) => {
      const [u, v] = [(ax + 1) % 3, (ax + 2) % 3], q = [0, 0, 0], nn = [0, 0, 0];
      nn[ax] = s; nn[u] = a[0] * Math.tan((1 - a[1]) * PI / 4); nn[v] = b[0] * Math.tan((1 - b[1]) * PI / 4);
      const l = Math.hypot(...nn); for (let k = 0; k < 3; k++) nn[k] /= l;
      q[ax] = s * (half[ax] - r) + nn[ax] * r; q[u] = a[0] * (half[u] - r) + nn[u] * r; q[v] = b[0] * (half[v] - r) + nn[v] * r;
      return [q, nn];
    };
    for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) for (let i = 0; i < steg.length - 1; i++) for (let j = 0; j < steg.length - 1; j++) {
      const A = pt(ax, s, steg[i], steg[j]), B1 = pt(ax, s, steg[i + 1], steg[j]), C = pt(ax, s, steg[i + 1], steg[j + 1]), D = pt(ax, s, steg[i], steg[j + 1]);
      for (const [q, nn] of s > 0 ? [A, B1, C, A, C, D] : [A, C, B1, A, D, C]) { P.push(...q); N.push(...nn); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
  });
}
// svarvad cylinder eller kon med rundad kant upptill och nertill
export function lathe(rt, rb, h, seg = 16) {
  return spara(`c${rt},${rb},${h},${seg}`, () => {
    const s = Math.atan2(rb - rt, h), nr = Math.cos(s), ny = Math.sin(s), k = Math.min(0.06, h * 0.3, Math.max(rt, rb) * 0.35), prof = [];   // [r, y, nr, ny]
    const ovan = Math.min(k, rt), under = Math.min(k, rb);
    prof.push([0, h / 2, 0, 1]);
    if (rt > 0.012) { prof.push([rt - ovan, h / 2, 0, 1], [rt - ovan * 0.3, h / 2 - ovan * 0.3, 0.707, 0.707], [rt + (rb - rt) * ovan / h, h / 2 - ovan, nr, ny]); } else prof.push([0.012, h / 2 - 0.01, nr, ny]);
    if (rb > 0.012) { prof.push([rb - (rb - rt) * under / h, -h / 2 + under, nr, ny], [rb - under * 0.3, -h / 2 + under * 0.3, 0.707, -0.707], [rb - under, -h / 2, 0, -1]); } else prof.push([0.012, -h / 2 + 0.01, nr, ny]);
    prof.push([0, -h / 2, 0, -1]);
    const P = [], N = [], p = (q, a) => { P.push(q[0] * Math.sin(a), q[1], q[0] * Math.cos(a)); N.push(q[2] * Math.sin(a), q[3], q[2] * Math.cos(a)); };
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < seg; j++) {
      const a = j / seg * PI * 2, b = (j + 1) / seg * PI * 2, A = prof[i], B1 = prof[i + 1];
      if (B1[0] > 0) { p(A, a); p(B1, a); p(B1, b); } if (A[0] > 0) { p(A, a); p(B1, b); p(A, b); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
  });
}
const kantig = (geo) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.computeVertexNormals(); return g; };   // platta sidor (kristaller, pyramider)
// stora klot görs 3 % mindre: de gamla kantiga låg innanför radien, och fläckar och munnar sitter på den ytan
const enhet = (n) => spara('e' + n, () => svetsa(new THREE.IcosahedronGeometry(1, n)));
const klot = (r, fin = 1) => spara(`s${r},${fin}`, () => {
  const g = enhet(fin ? (r > 0.55 ? 5 : r > 0.3 ? 4 : r > 0.16 ? 3 : r > 0.07 ? 2 : r > 0.025 ? 1 : 0) : (r > 0.4 ? 3 : r > 0.12 ? 2 : r > 0.04 ? 1 : 0)).clone(), k = r * (r > 0.3 ? 0.97 : 1), a = g.attributes.position.array;
  for (let q = 0; q < a.length; q++) a[q] *= k; svetsad.set(g, g); return g;
});

export class B {
  constructor(fin = 1) { this.parts = []; this.sdf = []; this.fin = fin; }   // fin 0 = färre trianglar (träd, buskar: det finns många)
  // form = [typ, mått…] används för att räkna ut springorna i done(); lyser = färgen lämnas orörd (lampor, ögon)
  add(geo, c, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], order = 'XYZ', form = null, lyser = 0) {
    const m = new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], order)), V(...s));
    const g = svetsa(geo).clone().applyMatrix4(m);
    col.setHex(c); const n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.computeBoundingSphere(); g.userData = { lyser, i: this.parts.length, hex: c, yta: g.boundingSphere.radius ** 2 };
    if (form && g.boundingSphere.radius > 0.09) this.sdf.push({ i: this.parts.length, form, inv: m.clone().invert().elements, k: Math.min(...s.map(Math.abs)), c: g.boundingSphere.center, r: g.boundingSphere.radius });
    this.parts.push(g); return this;
  }
  box(w, h, d, c, p, r) { return this.add(this.fin ? roundBox(w, h, d) : roundBox(w, h, d, undefined, 1), c, p, r, undefined, undefined, ['b', w / 2, h / 2, d / 2]); }
  sph(rad, c, p, s, r) { return this.add(klot(rad, this.fin), c, p, r, s, undefined, ['s', rad]); }
  cyl(rt, rb, h, c, p, r, seg = 7, s, order) {   // 3–5 sidor är menade som kantiga former, allt annat är runt
    const R = Math.max(rt, rb), geo = seg <= 5 ? spara(`k${rt},${rb},${h},${seg}`, () => kantig(new THREE.CylinderGeometry(rt, rb, h, seg))) : lathe(rt, rb, h, R > 0.5 ? 24 : R > 0.2 ? 16 : R > 0.07 ? 10 : 6);
    return this.add(geo, c, p, r, s, order, ['c', R, h / 2]);
  }
  cone(rad, h, c, p, r, seg = 6, s) {
    const geo = seg <= 5 ? spara(`p${rad},${h},${seg}`, () => kantig(new THREE.ConeGeometry(rad, h, seg))) : lathe(0, rad, h, rad > 0.3 ? 20 : rad > 0.08 ? 12 : 6);
    return this.add(geo, c, p, r, s, undefined, ['c', rad * 0.6, h / 2]);
  }
  tor(rad, tube, c, p, r, s) { return this.add(spara(`t${rad},${tube}`, () => new THREE.TorusGeometry(rad, tube, tube > 0.05 ? 8 : 5, rad > 0.6 ? 28 : rad > 0.25 ? 22 : 14)), c, p, r, s); }
  bage(rad, tube, c, p, r) { return this.add(spara(`a${rad},${tube}`, () => new THREE.TorusGeometry(rad, tube, tube > 0.05 ? 7 : 5, 16, PI)), c, p, r); }   // halv ring (över kupoler)
  halv(rad, c, p, s, r) { return this.add(spara('h' + rad, () => new THREE.SphereGeometry(rad, 24, 10, 0, PI * 2, 0, PI / 2)), c, p, r, s, undefined, ['s', rad]); }
  lys(rad, c, p, s, r) { return this.add(klot(rad), c, p, r, s, undefined, null, 1); }   // något som lyser: ingen inmålad skugga
  // öga som tittar framåt (+z): vitt klot, en välvd pupill, en stor glans och en liten
  eye(x, y, z, s, look = 1) {
    this.add(klot(s), 0xffffff, [x, y, z], undefined, undefined, undefined, ['s', s], 0.6);
    this.add(klot(s * 0.6), 0x22142e, [x, y + s * 0.04, z + s * 0.6 * look], undefined, [1, 1.06, 0.78], undefined, null, 1);
    this.add(klot(s * 0.2), 0xffffff, [x + s * 0.2, y + s * 0.28, z + s * 0.98 * look], undefined, [1, 1, 0.6], undefined, null, 1);
    this.add(klot(s * 0.1), 0xd8c8ff, [x - s * 0.18, y - s * 0.2, z + s * 1.02 * look], undefined, [1, 1, 0.6], undefined, null, 1);
    return this;
  }
  // målar in skuggan: hur nära varje punkt ligger andra delar (avstånd till deras form), marken och åt vilket håll ytan vetter
  mala() {
    const box = new THREE.Box3(); for (const g of this.parts) { g.computeBoundingBox(); box.union(g.boundingBox); }
    const y0 = box.min.y, H = Math.max(0.2, box.max.y - y0), D = 0.13;
    for (const g of this.parts) {
      const ly = g.userData.lyser; if (ly >= 1) continue;
      const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, bs = g.boundingSphere;
      const nara = bs.radius > 2.4 ? [] : this.sdf.filter((f) => f.i !== g.userData.i && f.c.distanceTo(bs.center) < f.r + bs.radius + D);
      for (let i = 0; i < P.length; i += 3) {
        const nx = N[i], ny = N[i + 1], nz = N[i + 2], x = P[i] + nx * D, y = P[i + 1] + ny * D, z = P[i + 2] + nz * D; let o = 0;
        for (const f of nara) {
          const e = f.inv, F = f.form; let a = e[0] * x + e[4] * y + e[8] * z + e[12], b = e[1] * x + e[5] * y + e[9] * z + e[13], c = e[2] * x + e[6] * y + e[10] * z + e[14], d;
          if (F[0] === 's') d = Math.sqrt(a * a + b * b + c * c) - F[1];
          else if (F[0] === 'b') { a = Math.abs(a) - F[1]; b = Math.abs(b) - F[2]; c = Math.abs(c) - F[3]; d = Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(0, Math.max(a, b, c)); }
          else { const q = Math.hypot(a, c) - F[1], h = Math.abs(b) - F[2]; d = Math.hypot(Math.max(q, 0), Math.max(h, 0)) + Math.min(0, Math.max(q, h)); }
          const v = 1 - d * f.k / D; if (v > 0) o += Math.min(1, v) * 0.75;
        }
        const mark = bs.radius > 2.4 ? 0 : Math.max(0, 1 - (P[i + 1] - y0) / (H * 0.3)) * 0.22 * (0.6 - ny * 0.4);
        o = Math.min(0.85, o * 0.72 + mark) * (1 - ly);
        const topp = 0.97 + ny * 0.07 + ((P[i + 1] - y0) / H - 0.5) * 0.12, l = ly ? 1 + (topp - 1) * (1 - ly) : topp;
        C[i] *= l * (1 - o * 0.6); C[i + 1] *= l * (1 - o * 0.72); C[i + 2] *= l * (1 - o * 0.5);
      }
    }
  }
  done(norm = true) {
    this.mala();
    const g = mergeGeometries(this.parts, false);
    g.computeBoundingBox();
    const bb = g.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
    const half = norm ? Math.max(bb.max.x - cx, bb.max.z - cz, 0.01) : 1;
    if (norm) { g.translate(-cx, -bb.min.y, -cz); g.scale(1 / half, 1 / half, 1 / half); }
    g.computeBoundingSphere(); g.computeBoundingBox();
    g.userData.height = (bb.max.y - bb.min.y) / half; const yta = {}; for (const p of this.parts) if (p.userData.lyser < 0.5) yta[p.userData.hex] = (yta[p.userData.hex] || 0) + p.userData.yta;
    g.userData.farger = Object.entries(yta).sort((a, b) => b[1] - a[1]).map(([k]) => +k);   // smulornas färger, störst yta först
    return g;
  }
}
