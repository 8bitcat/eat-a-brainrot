// Byggaren för alla modeller: enkla former i low poly med vertexfärger, sammanslagna till EN geometri,
// normaliserad så att fotavtrycket har radie 1 och står på y = 0 med ansiktet mot +z.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const col = new THREE.Color();

export class B {
  constructor() { this.parts = []; }
  add(geo, c, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], order = 'XYZ') {
    const m = new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], order)), V(...s));
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m);
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    col.setHex(c); const n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    this.parts.push(g); return this;
  }
  box(w, h, d, c, p, r) { return this.add(new THREE.BoxGeometry(w, h, d), c, p, r); }
  sph(rad, c, p, s, r) { return this.add(new THREE.IcosahedronGeometry(rad, rad > 0.12 ? 1 : 0), c, p, r, s); }   // low poly
  cyl(rt, rb, h, c, p, r, seg = 7, s, order) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), c, p, r, s, order); }
  cone(rad, h, c, p, r, seg = 6, s) { return this.add(new THREE.ConeGeometry(rad, h, seg), c, p, r, s); }
  tor(rad, tube, c, p, r, s) { return this.add(new THREE.TorusGeometry(rad, tube, 4, 10), c, p, r, s); }
  // öga som tittar framåt (+z): vitt + pupill + glans
  eye(x, y, z, s, look = 1) {
    this.sph(s, 0xffffff, [x, y, z]);
    this.sph(s * 0.55, 0x1a1020, [x, y + s * 0.05, z + s * 0.62 * look]);
    this.sph(s * 0.16, 0xffffff, [x + s * 0.15, y + s * 0.25, z + s * 0.95 * look]);
    return this;
  }
  done() {
    const g = mergeGeometries(this.parts, false);
    g.computeBoundingBox();
    const bb = g.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
    const half = Math.max(bb.max.x - cx, bb.max.z - cz, 0.01);
    g.translate(-cx, -bb.min.y, -cz); g.scale(1 / half, 1 / half, 1 / half);
    g.computeBoundingSphere();
    g.userData.height = (bb.max.y - bb.min.y) / half;
    return g;
  }
}

