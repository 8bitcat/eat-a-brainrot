// Allt fast i världen (omritat 1.3): marken, stigarna, rullbandet, portalerna, husen, socklarna och pyntet.
// Texturerna målas i canvas, resten byggs med samma rundade former som figurerna. main.js anropar buildWorld(n) och tick(t).
import * as THREE from 'three';
import { MAP, HOUSE, HOUSES, HOUSE_COLORS, SLOTS } from './data.js';
import { slotPos } from './game.js';
import { B, PI, roundBox } from './builder.js';
import { PROP_MODELS, toyMaterial, LJUS } from './models.js';

let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const mix = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex();
const ljus = (c, k) => mix(c, 0xffffff, k), mork = (c, k) => mix(c, 0x3a1a5a, k);
const css = (c) => '#' + c.toString(16).padStart(6, '0');

export const THEMES = {
  1: { sky: 0xbfe9ff, fog: [70, 150], hemi: LJUS.hemi, sun: LJUS.sol, hill: 6, sten: [0xe6c792, 0xdab67e, 0xeed6a8, 0xd0a870], bed: 0xb98f58, stomme: 0x6a5a8e, rail: 0xffc93a, knopp: 0xff7ab6, belt: ['#4b4468', '#5a5279', '#ffd65e', '#e0a93a'], portal: [0x9a6bff, 0xff8fc4], virvel: ['#3a1a6a', '#7a4ae0', '#ff9ede'], ped: 0xfff8ec },
  2: { sky: 0x1d1440, fog: [90, 190], hemi: [0xe2d8ff, 0x7a62a8, 1.15], sun: [0xf6eeff, 1.9], hill: 9, sten: [0xbdb3dc, 0xaea2d2, 0xccc4e8, 0xa094c6], bed: 0x746a9e, stomme: 0x564a92, rail: 0x3fe6cc, knopp: 0xff7ade, belt: ['#2f2a5c', '#3b3570', '#5affe0', '#28b8a8'], portal: [0x35dcc4, 0xff7ade], virvel: ['#16104a', '#2a8ac8', '#7affea'], ped: 0xf2eeff, stars: true },
};

export const LAM = toyMaterial();
const matCache = {};
export const flat = (c) => matCache[c] || (matCache[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, envMapIntensity: 0.4 }));
export const mesh = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; };
const prGeo = {}; const prop = (k) => prGeo[k] || (prGeo[k] = PROP_MODELS[k]());

// ---------- målade texturer ----------
const duk = (w, h, rita) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; rita(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const upprepa = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
// rita på en bricka som upprepas: det som går över kanten kommer in på andra sidan
const brett = (x, S, px, py, r, f) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (px + dx > -r && px + dx < S + r && py + dy > -r && py + dy < S + r) { x.save(); x.translate(px + dx, py + dy); f(); x.restore(); } };
const flack = (x, r, c, a) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, c + a); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2); };
function grasDuk() {
  return duk(1024, 1024, (x, S) => {
    x.fillStyle = '#86d65c'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 34; i++) { const r = 90 + rnd() * 150, c = ['#9be66a', '#74c850', '#a8ec78', '#6cc24e'][i % 4]; brett(x, S, rnd() * S, rnd() * S, r, () => flack(x, r, c, '88')); }
    x.lineCap = 'round';
    for (let i = 0; i < 2100; i++) {   // strån i tuvor om två–tre
      const px = rnd() * S, py = rnd() * S, h = 9 + rnd() * 13, c = ['#76cb54', '#a4ec74', '#6cc24e', '#b6f48a'][(rnd() * 4) | 0], n = 2 + (rnd() * 2 | 0);
      brett(x, S, px, py, 30, () => { x.strokeStyle = c; x.lineWidth = 3; for (let k = 0; k < n; k++) { const q = (k - (n - 1) / 2) * 6; x.beginPath(); x.moveTo(q * 0.4, 0); x.quadraticCurveTo(q * 0.5, -h * 0.6, q * 1.3, -h); x.stroke(); } });
    }
    for (let i = 0; i < 46; i++) { const px = rnd() * S, py = rnd() * S, vit = i % 3; brett(x, S, px, py, 14, () => { x.fillStyle = vit ? '#fffdf2' : '#ffd0e6'; for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; x.beginPath(); x.arc(Math.cos(a) * 4.5, Math.sin(a) * 4.5, 3.4, 0, 7); x.fill(); } x.fillStyle = '#ffc93a'; x.beginPath(); x.arc(0, 0, 3, 0, 7); x.fill(); }); }
  });
}
function manDuk() {
  return duk(1024, 1024, (x, S) => {
    x.fillStyle = '#a7a0cc'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 34; i++) { const r = 90 + rnd() * 170, c = ['#b8b0da', '#958dbd', '#c2bae2', '#8d85b6'][i % 4]; brett(x, S, rnd() * S, rnd() * S, r, () => flack(x, r, c, '88')); }
    for (let i = 0; i < 26; i++) {   // små kratrar: mörk grop, ljus kant nedåt höger
      const r = 9 + rnd() * rnd() * 46; brett(x, S, rnd() * S, rnd() * S, r * 1.6, () => { x.fillStyle = '#c9c2e6'; x.beginPath(); x.ellipse(1.5, 2, r * 1.18, r * 0.98, 0, 0, 7); x.fill(); x.fillStyle = '#7f78aa'; x.beginPath(); x.ellipse(0, 0, r, r * 0.8, 0, 0, 7); x.fill(); x.fillStyle = '#938bba'; x.beginPath(); x.ellipse(r * 0.12, r * 0.16, r * 0.8, r * 0.58, 0, 0, 7); x.fill(); });
    }
    for (let i = 0; i < 900; i++) { const r = 1.5 + rnd() * 3.5, c = ['#c6bfe4', '#8780b0', '#d6d0ee'][(rnd() * 3) | 0]; brett(x, S, rnd() * S, rnd() * S, 6, () => { x.fillStyle = c; x.beginPath(); x.ellipse(0, 0, r, r * 0.75, 0, 0, 7); x.fill(); }); }
  });
}
// golvet: ljusa plattor med fog, en matta från dörren och mörkare längs väggarna. Målas i gråvitt och färgas per hus.
function golvDuk(dorrVanster) {
  const W = 512, H = 976, R = W / HOUSE.w;
  return duk(W, H, (x) => {
    x.fillStyle = '#d9d3e2'; x.fillRect(0, 0, W, H); const n = 7, s = W / n;
    for (let i = 0; i < n; i++) for (let j = 0; j * s < H; j++) { x.fillStyle = (i + j) % 2 ? '#ffffff' : '#ebe5f2'; x.beginPath(); x.roundRect(i * s + 2, j * s + 2, s - 4, s - 4, 9); x.fill(); x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.roundRect(i * s + 8, j * s + 7, s * 0.4, 5, 3); x.fill(); }
    // mattan
    const m0 = H / 2 - 2.0 * R, mh = 4.0 * R, mx = dorrVanster ? 0 : W * 0.5; x.fillStyle = '#c3b6d8'; x.beginPath(); x.roundRect(mx - 20, m0, W * 0.5 + 20, mh, 40); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 7; x.setLineDash([18, 13]); x.beginPath(); x.roundRect(mx - 8, m0 + 14, W * 0.5 - 6, mh - 28, 30); x.stroke(); x.setLineDash([]);
    for (const sl of SLOTS) { const px = (dorrVanster ? -sl.lx : sl.lx) * R + W / 2, py = sl.lz * R + H / 2, g = x.createRadialGradient(px, py, 40, px, py, 84); g.addColorStop(0, 'rgba(80,50,120,.42)'); g.addColorStop(1, 'rgba(80,50,120,0)'); x.fillStyle = g; x.fillRect(px - 90, py - 90, 180, 180); }
    for (const [a, b, c, d] of [[0, 0, 60, 0], [W, 0, W - 60, 0], [0, 0, 0, 70], [0, H, 0, H - 70]]) { const g = x.createLinearGradient(a, b, c, d); g.addColorStop(0, 'rgba(80,50,120,.4)'); g.addColorStop(1, 'rgba(80,50,120,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  });
}
const bandDuk = (c) => duk(256, 256, (x) => {   // gummiribbor och en rundad pil
  x.fillStyle = c[0]; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { x.fillStyle = c[1]; x.beginPath(); x.roundRect(8, i * 32 + 4, 240, 20, 9); x.fill(); x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.roundRect(14, i * 32 + 6, 228, 5, 3); x.fill(); }
  x.lineCap = x.lineJoin = 'round'; for (const [w, f, dy] of [[34, c[3], 5], [30, c[2], 0]]) { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.moveTo(58, 92 + dy); x.lineTo(128, 158 + dy); x.lineTo(198, 92 + dy); x.stroke(); }
});
const virvelDuk = (c) => duk(256, 256, (x) => {
  const g = x.createRadialGradient(128, 128, 6, 128, 128, 128); g.addColorStop(0, '#ffffff'); g.addColorStop(0.16, c[2]); g.addColorStop(0.5, c[1]); g.addColorStop(1, c[0]); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.lineCap = 'round';
  for (let a = 0; a < 5; a++) { x.strokeStyle = a % 2 ? c[2] : '#ffffff'; x.globalAlpha = a % 2 ? 0.75 : 0.4; for (let i = 0; i < 40; i++) { const r = 10 + i * 3, v = a / 5 * PI * 2 + i * 0.085; x.lineWidth = 2 + i * 0.32; x.beginPath(); x.arc(128, 128, r, v, v + 0.16); x.stroke(); } }
});
const dukar = {}; const minne = (k, f) => dukar[k] || (dukar[k] = f());

// ---------- världen ----------
export const pedestals = [];   // [hus][sockel] = { top, lock }
let scene, hemi, sun, worldG = null, theme = THEMES[1], beltTex = null, virvlar = [];
const vind = { value: 0 };
export function initScenery(o) { ({ scene, hemi, sun } = o); }
export const beltTexture = () => beltTex;
export const worldGroup = () => worldG;
export function tick(time) { vind.value = time; for (const v of virvlar) v.rotation.z = time * v.userData.fart; }
const wadd = (o) => { worldG.add(o); return o; };
const instans = (geo, mat, rader, cast = false) => {   // rader: [x, y, z, sx, sy, sz, ry, färg]
  const m = new THREE.InstancedMesh(geo, mat, rader.length), o = new THREE.Object3D(), c = new THREE.Color();
  rader.forEach((r, i) => { o.position.set(r[0], r[1], r[2]); o.scale.set(r[3], r[4], r[5]); o.rotation.set(0, r[6], 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHex(r[7])); });
  m.castShadow = cast; m.receiveShadow = true; m.computeBoundingSphere(); return wadd(m);
};
const iHus = (x, z, pad = 0) => HOUSES.some((h) => Math.abs(h.x - x) < HOUSE.w / 2 + pad && Math.abs(h.z - z) < HOUSE.d / 2 + pad);
const freeAt = (x, z, pad) => Math.abs(x) > MAP.beltHalfW + pad && !iHus(x, z, pad);
const paStig = (x, z, pad = 0) => Math.abs(x) < 8.6 && HOUSES.some((h) => Math.sign(h.x) === Math.sign(x) && Math.abs(h.z - z) < 2.6 + pad);

export function buildWorld(n = 1) {
  if (worldG) { scene.remove(worldG); worldG.traverse((o) => { if (o.isInstancedMesh) o.dispose(); }); }
  worldG = new THREE.Group(); scene.add(worldG); theme = THEMES[n] || THEMES[1]; seed = n === 1 ? 11 : 2011; virvlar = [];
  scene.background = new THREE.Color(theme.sky); scene.fog = new THREE.Fog(theme.sky, theme.fog[0], theme.fog[1]);
  hemi.color.setHex(theme.hemi[0]); hemi.groundColor.setHex(theme.hemi[1]); hemi.intensity = theme.hemi[2]; sun.color.setHex(theme.sun[0]); sun.intensity = theme.sun[1];
  // marken: mjuka kullar utanför kanten, stora ljusa och mörka fält över den målade texturen
  const W = MAP.halfX * 2 + 70, D = MAP.halfZ * 2 + 70, g = new THREE.PlaneGeometry(W, D, 60, 84).rotateX(-PI / 2), pos = g.attributes.position, cols = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), e = Math.max(0, Math.abs(x) - MAP.halfX - 2); pos.setY(i, e > 0 ? Math.min(theme.hill, e * 0.35) + (Math.sin(x * 0.7) + Math.cos(z * 0.5)) * 0.4 * Math.min(1, e / 4) : 0);
    const v = 1.06 + (Math.sin(x * 0.23 + z * 0.11) + Math.sin(z * 0.19 - x * 0.07 + 2) + Math.sin(x * 0.51 - z * 0.37)) * 0.035; cols.set([v * (1 + (v - 1.06) * 0.6), v, v * 0.98], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.computeVertexNormals();
  const tx = upprepa(minne(n === 2 ? 'man' : 'gras', n === 2 ? manDuk : grasDuk), W / 13, D / 13);
  const ground = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tx, vertexColors: true })); ground.receiveShadow = true; wadd(ground);
  buildPaths(n); buildBelt(); buildHouses(); if (n === 2) buildMoonDecor(); else buildDecor();
}
// stigar till husen och en stenkant längs bandet: rundade plattor i en bädd av sand
function buildPaths(n) {
  const rader = [], sten = roundBox(1, 0.16, 1, 0.07), F = theme.sten, lagg = (x, z, w, d) => rader.push([x, 0.035, z, w, 0.8 + rnd() * 0.4, d, (rnd() - 0.5) * 0.09, F[(rnd() * 4) | 0]]);
  const bed = (x, z, w, d) => {   // bädden med ojämn kant
    const S = new THREE.Shape(), P = [], st = 0.7; for (let q = -w / 2; q < w / 2; q += st) P.push([q, -d / 2]); for (let q = -d / 2; q < d / 2; q += st) P.push([w / 2, q]); for (let q = w / 2; q > -w / 2; q -= st) P.push([q, d / 2]); for (let q = d / 2; q > -d / 2; q -= st) P.push([-w / 2, q]);
    S.setFromPoints(P.map(([a, b]) => new THREE.Vector2(a + (rnd() - 0.5) * 0.28, b + (rnd() - 0.5) * 0.28))); const m = new THREE.Mesh(new THREE.ShapeGeometry(S).rotateX(-PI / 2), flat(theme.bed)); m.position.set(x, 0.02, z); m.receiveShadow = true; wadd(m);
  };
  for (const h of HOUSES) {
    const s = Math.sign(h.x), x0 = MAP.beltHalfW + 1.55, x1 = Math.abs(h.x) - HOUSE.w / 2 + 0.2, len = x1 - x0; bed(s * (x0 + len / 2), h.z, len + 0.5, 5.4);
    for (let r = 0, x = x0; x < x1 - 0.2; r++) { const w = Math.min(x1 - x, 0.95 + rnd() * 0.35); for (let z = -2.5 + (r % 2 ? 0 : -0.35); z < 2.4;) { const d = Math.min(2.55 - z, 0.95 + rnd() * 0.6); if (d > 0.3) lagg(s * (x + w / 2), h.z + z + d / 2, w - 0.12, d - 0.12); z += d; } x += w; }
  }
  for (const s of [-1, 1]) for (let z = MAP.beltZ0; z < MAP.beltZ1;) { const d = 0.9 + rnd() * 0.6; lagg(s * (MAP.beltHalfW + 1.05), z + d / 2, 0.8, d - 0.1); z += d; }
  instans(sten, flat(0xffffff), rader);
}
function buildBelt() {
  const L = MAP.beltZ1 - MAP.beltZ0, hw = MAP.beltHalfW, zc = (MAP.beltZ0 + MAP.beltZ1) / 2, T = theme;
  beltTex = upprepa(minne('band' + T.belt[2], () => bandDuk(T.belt)), 1, L / (hw * 2));
  const top = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2, L).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: beltTex, roughness: 0.6, envMapIntensity: 0.3 })); top.position.set(0, 0.51, zc); top.receiveShadow = true; wadd(top);
  const base = mesh(new THREE.BoxGeometry(hw * 2 + 0.9, 0.5, L), flat(T.stomme)); base.position.set(0, 0.25, zc); wadd(base);
  // räcket i bitar om 4: rundad list, skarvknopp och en lampa på varannan
  const b = new B(); b.box(0.42, 0.4, 3.86, T.rail, [0, 0.66, 0]).box(0.16, 0.08, 3.5, ljus(T.rail, 0.5), [0, 0.85, 0]).box(0.5, 0.5, 0.36, mork(T.stomme, 0.15), [0, 0.64, 2]).sph(0.17, T.knopp, [0, 0.93, 2], [1, 0.8, 1]);
  for (const z of [-1.2, 0, 1.2]) b.box(0.08, 0.3, 0.7, mork(T.stomme, 0.25), [0.24, 0.22, z]).sph(0.05, T.rail, [0.27, 0.22, z]);
  const geo = b.done(false); const rad = []; for (const s of [-1, 1]) for (let z = MAP.beltZ0 + 2; z < MAP.beltZ1; z += 4) rad.push([s * (hw + 0.28), 0, z, 1, 1, 1, s > 0 ? 0 : PI, 0xffffff]);
  instans(geo, LAM, rad, true);
  // portalerna: en båge av godisfärgade stenar med slem som rinner, och en virvel i mitten
  const R = hw + 1.35, p = new B(), N = 13;
  for (const s of [-1, 1]) p.box(1.5, 0.5, 1.9, T.stomme, [s * R, 0.25, 0]).box(1.24, 1.3, 1.5, T.portal[0], [s * R, 1.1, 0]).box(1.38, 0.24, 1.64, T.rail, [s * R, 1.82, 0]);
  for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * PI, c = i % 2 ? T.portal[0] : T.portal[1]; p.box(1.2, PI * R / N * 1.02, 1.5, c, [Math.cos(a) * R, 1.94 + Math.sin(a) * R, 0], [0, 0, a]); if (i % 2 === 0) p.lys(0.16, 0xfff2b8, [Math.cos(a) * R, 1.94 + Math.sin(a) * R, 0.78], [1, 1, 0.6]); }
  for (const [a, l] of [[0.5, 0.5], [0.8, 0.9], [1.15, 0.6], [1.5, 1.05], [1.9, 0.55], [2.25, 0.85], [2.6, 0.5]]) { const x = Math.cos(a) * (R + 0.35), y = 1.94 + Math.sin(a) * (R + 0.35); p.sph(0.42, 0x9be24f, [x, y + 0.12, 0.25], [1.25, 0.75, 1.6]).cyl(0.15, 0.17, l, 0x9be24f, [x, y - l / 2, 0.86]).sph(0.2, 0x9be24f, [x, y - l, 0.86], [1, 1.15, 0.9]); }
  const pg = p.done(false), vm = new THREE.MeshBasicMaterial({ map: minne('virvel' + T.virvel[1], () => virvelDuk(T.virvel)), side: THREE.DoubleSide });
  for (const [z, ry] of [[MAP.beltZ0, 0], [MAP.beltZ1, PI]]) {
    const m = mesh(pg, LAM); m.position.z = z; wadd(m); m.rotation.y = 0;
    const v = new THREE.Mesh(new THREE.CircleGeometry(R - 0.3, 40), vm); v.position.set(0, 2.3, z); v.userData.fart = ry ? 0.7 : -0.7; wadd(v); virvlar.push(v);
  }
}
// ett hus: golv, väggar med sockel, list och rinnande slem, runda fönster, stolpar med lyktor och en vimpelrad över dörren
const husGeo = {};
function husB(hi, side) {
  const col = HOUSE_COLORS[hi], b = new B(), hw = HOUSE.w / 2, hd = HOUSE.d / 2, H = HOUSE.wallH, list = ljus(col, 0.26), fot = mork(col, 0.24), sl = ljus(col, 0.12), vit = 0xfff8ec;
  b.box(HOUSE.w + 0.5, 0.2, HOUSE.d + 0.9, fot, [0, 0.08, 0]);
  const vagg = (w, d, x, z) => { b.box(w, H, d, col, [x, H / 2, z]).box(w + 0.14, 0.42, d + 0.14, fot, [x, 0.25, z]).box(w + 0.24, 0.26, d + 0.24, list, [x, H + 0.05, z]); };
  vagg(0.5, HOUSE.d + 0.5, side * hw, 0); for (const s of [-1, 1]) vagg(HOUSE.w - 0.4, 0.5, 0, s * hd);
  // slem över listen: på framsidan av båda långväggarna och insidan av den bakre
  const drip = (x, z, l, nx, nz) => b.cyl(0.13, 0.15, l, list, [x + nx * 0.33, H - l / 2, z + nz * 0.33]).sph(0.18, list, [x + nx * 0.33, H - l, z + nz * 0.33], [1, 1.15, 0.9]);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) drip(-hw + 1.3 + i * 1.65 + (i % 2) * 0.3, s * hd, [0.5, 0.95, 0.62, 1.15, 0.45, 0.8][(i + (s > 0 ? 0 : 2)) % 6], 0, 1);
  for (let i = 0; i < 11; i++) drip(side * hw, -hd + 1.3 + i * 1.86, [0.55, 1.0, 0.7, 0.42, 1.15, 0.6][i % 6], -side, 0);
  for (const x of [-2.7, 2.7]) b.tor(0.48, 0.12, vit, [x, 1.12, hd + 0.29]).cyl(0.42, 0.42, 0.06, 0x8fdcff, [x, 1.12, hd + 0.27], [PI / 2, 0, 0], 16).box(0.08, 0.8, 0.07, vit, [x, 1.12, hd + 0.31]).box(0.8, 0.08, 0.07, vit, [x, 1.12, hd + 0.31]).sph(0.12, 0xe8faff, [x - 0.18, 1.3, hd + 0.3], [1.2, 0.7, 0.3], [0, 0, 0.6]);
  // blomlåda mellan fönstren
  b.box(1.7, 0.3, 0.36, 0xd08a4c, [0, 0.62, hd + 0.44]); for (let i = 0; i < 5; i++) b.sph(0.17, 0x5cc454, [-0.64 + i * 0.32, 0.82, hd + 0.44]).sph(0.1, [0xff7ab6, 0xffe14d, 0xfff8ec][i % 3], [-0.64 + i * 0.32, 0.98, hd + 0.5]);
  // stolparna vid öppningen
  for (const s of [-1, 1]) { const x = -side * hw, z = s * hd; b.box(1.16, 0.5, 1.16, fot, [x, 0.25, z]).box(0.84, H + 1.2, 0.84, sl, [x, (H + 1.2) / 2 + 0.2, z]).box(1.02, 0.2, 1.02, vit, [x, 1.0, z]).box(1.1, 0.3, 1.1, vit, [x, H + 1.4, z]).lys(0.46, 0xffe48a, [x, H + 1.92, z]).sph(0.2, 0xffc93a, [x, H + 2.36, z], [1, 0.7, 1]); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; b.cyl(0.05, 0.05, 0.8, 0xffc93a, [x + Math.sin(a) * 0.45, H + 1.92, z + Math.cos(a) * 0.45]); } }
  // vimplar i en båge över öppningen
  const n = 17, X = -side * hw, y = (k) => H + 1.35 - Math.sin(k * PI) * 0.75; for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, z = -hd + 0.5 + k * (HOUSE.d - 1), c = [0xff7ab6, 0xffd24a, 0x5cc8ff, 0xfff8ec, 0x9be24f][i % 5], lut = Math.cos(k * PI) * 0.11; b.cyl(0.035, 0.035, (HOUSE.d - 1) / n * 1.03, vit, [X, y(k), z], [PI / 2 + lut, 0, 0]).cone(0.36, 0.62, c, [X, y(k) - 0.34, z], [PI, PI / 4, 0], 4, [1, 1, 0.14]); }
  // skylten: ett slem i husets färg ovanför bakväggen
  b.sph(0.62, sl, [side * hw, H + 0.5, 0], [0.9, 0.85, 1.2]); for (const s of [-1, 1]) b.sph(0.22, 0xffffff, [side * (hw - 0.4), H + 0.85, s * 0.3]).lys(0.12, 0x22142e, [side * (hw - 0.56), H + 0.87, s * 0.3]);
  return b.done(false);
}
let pedGeo = null;
function buildHouses() {
  if (!pedGeo) {
    const p = new B(); p.cyl(1.12, 1.22, 0.16, 0xe2d6e8, [0, 0.08, 0], undefined, 24).cyl(0.98, 1.06, 0.3, 0xffffff, [0, 0.28, 0], undefined, 24).tor(1.03, 0.055, 0xffc93a, [0, 0.4, 0], [PI / 2, 0, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; p.sph(0.065, 0xffe48a, [Math.sin(a) * 1.05, 0.24, Math.cos(a) * 1.05]); }
    const t = new B(); t.cyl(0.98, 1.0, 0.14, 0xffffff, [0, 0, 0], undefined, 24).tor(0.74, 0.03, 0xe8def0, [0, 0.072, 0], [PI / 2, 0, 0], [1, 1, 0.4]);
    const l = new B(); l.tor(0.2, 0.065, 0xc4bcd6, [0, 0.33, 0]).box(0.09, 0.2, 0.13, 0xc4bcd6, [-0.2, 0.24, 0]).box(0.09, 0.2, 0.13, 0xc4bcd6, [0.2, 0.24, 0]).box(0.66, 0.52, 0.34, 0xffc93a, [0, 0, 0]).box(0.56, 0.1, 0.36, 0xffe48a, [0, 0.13, 0]).cyl(0.085, 0.085, 0.05, 0x6a4a2a, [0, -0.02, 0.17], [PI / 2, 0, 0]).box(0.06, 0.15, 0.05, 0x6a4a2a, [0, -0.1, 0.17]);
    pedGeo = { p: p.done(false), t: t.done(false), l: l.done(false) };
  }
  const pm = theme === THEMES[2] ? minne('pm2', () => toyMaterial({ color: 0xeae4ff })) : LAM;
  HOUSES.forEach((h, hi) => {
    const m = mesh(husGeo[hi] || (husGeo[hi] = husB(hi, h.side)), LAM); m.position.set(h.x, 0, h.z); wadd(m);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(HOUSE.w, HOUSE.d).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: minne('golv' + h.side, () => golvDuk(h.side > 0)), color: ljus(HOUSE_COLORS[hi], 0.36), roughness: 0.4, envMapIntensity: 0.35 })); fl.position.set(h.x, 0.2, h.z); fl.receiveShadow = true; wadd(fl);
    pedestals[hi] = SLOTS.map((s, i) => {
      const [x, z] = slotPos(hi, i), ped = mesh(pedGeo.p, pm); ped.position.set(x, 0.12, z); wadd(ped);
      const top = mesh(pedGeo.t, sockelMat(HOUSE_COLORS[hi]), false); top.position.set(x, 0.58, z); wadd(top);
      const lock = mesh(pedGeo.l, LAM); lock.position.set(x, 0.98, z); lock.rotation.x = -0.35; lock.scale.setScalar(1.25); lock.visible = false; wadd(lock); return { top, lock };
    });
  });
}
export const sockelMat = (c) => minne('so' + c, () => toyMaterial({ color: c, roughness: 0.3 }));
const putProp = (k, x, z, s = 1, ry = rnd() * PI * 2) => { const m = mesh(prop(k), LAM); m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = ry; wadd(m); return m; };
// tuvor som vajar i vinden (ängen) och småsten (månen)
function tuvor() {
  const P = [], N = [], C = []; for (const [a, l, w] of [[0, 0.62, 0.11], [2.1, 0.5, 0.1], [4.2, 0.54, 0.1], [1.1, 0.4, 0.09], [5.3, 0.38, 0.09]]) { const dx = Math.sin(a), dz = Math.cos(a), sx = dz * w, sz = -dx * w, f = (k, b) => [dx * (0.05 + k * k * 0.26) + sx * b, l * k, dz * (0.05 + k * k * 0.26) + sz * b]; for (let i = 0; i < 3; i++) { const k0 = i / 3, k1 = (i + 1) / 3, b0 = 1 - k0 * 0.75, b1 = i === 2 ? 0 : 1 - k1 * 0.75; for (const [k, b] of [[k0, b0], [k0, -b0], [k1, b1], [k1, b1], [k0, -b0], [k1, -b1]]) { P.push(...f(k, b)); N.push(dx * 0.35, 0.9, dz * 0.35); const v = 0.72 + k * 0.42; C.push(v, v, v * 0.95); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { sh.uniforms.vind = vind; sh.vertexShader = 'uniform float vind;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n transformed.x += sin(vind * 1.7 + instanceMatrix[3][0] * 0.6 + instanceMatrix[3][2] * 0.4) * position.y * position.y * 0.45;\n#endif'); };
  const F = [0x7fd858, 0x92e468, 0x6cc84e, 0xa6ee7c], r = []; while (r.length < 1500) { const x = (rnd() - 0.5) * (MAP.halfX * 2 + 6), z = (rnd() - 0.5) * (MAP.halfZ * 2 + 10); if (freeAt(x, z, 0.9) && Math.abs(x) > MAP.beltHalfW + 1.7 && !paStig(x, z, 0.4)) { const s = 0.75 + rnd() * 0.8; r.push([x, 0, z, s, s * (0.8 + rnd() * 0.4), s, rnd() * 6.3, F[(rnd() * 4) | 0]]); } }
  instans(g, m, r);
}
function buildDecor() {
  const put = putProp, free = freeAt, glest = [];
  const plats = (x, z, r) => { if (glest.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + r)) return false; glest.push([x, z, r]); return true; };
  for (const [k, x, z, s, ry] of [['fountain', -27, -45, 2.7], ['fountain', 27, 45, 2.7], ['kiosk', 26, -15, 1.9, -0.5], ['kiosk', -26, 15, 1.9, 0.5]]) { plats(x, z, s + 1.6); put(k, x, z, s, ry); }
  for (const [x, z, ry] of [[-22.6, -45, -PI / 2], [22.6, 45, PI / 2], [29.2, -12.6, -0.9], [-29.2, 17.4, 0.9], [-8, -46, PI / 2], [8, 46, -PI / 2]]) { plats(x, z, 1.4); put('bench', x, z, 1.25, ry); }
  for (let i = 0; i < 90; i++) { const side = rnd() < 0.5 ? -1 : 1, x = side * (MAP.halfX + 1 + rnd() * 16), z = (rnd() - 0.5) * (MAP.halfZ * 2 + 40), k = rnd(), s = 1.7 + rnd() * 1.4; if (plats(x, z, s * 0.75)) put(k < 0.45 ? 'tree' : k < 0.75 ? 'pine' : 'bush', x, z, s); }
  for (let i = 0; i < 60; i++) { const side = rnd() < 0.5 ? -1 : 1, x = side * (HOUSE.w / 2 + 17 + rnd() * 11), z = (rnd() - 0.5) * MAP.halfZ * 2, s = 1.3 + rnd() * 0.8; if (free(x, z, 2) && plats(x, z, s)) put(['tree', 'pine', 'bush', 'stone', 'tree'][i % 5], x, z, i % 5 === 3 ? 0.9 : s); }
  for (let z = MAP.beltZ0 + 5; z < MAP.beltZ1 - 4; z += 6.4) for (const s of [-1, 1]) { const x = s * (MAP.beltHalfW + 2.5); if (!paStig(x, z, 1.2)) put(Math.round(z / 6.4) % 2 ? 'lantern' : 'bush', x, z, Math.round(z / 6.4) % 2 ? 0.3 : 0.8, rnd() * 6); }
  // blommor i små grupper, svampar i skuggan
  for (let i = 0; i < 44; i++) { const cx = (rnd() - 0.5) * MAP.halfX * 2, cz = (rnd() - 0.5) * MAP.halfZ * 2, k = ['flower', 'flower2', 'flower3'][i % 3]; for (let j = 0; j < 4; j++) { const x = cx + (rnd() - 0.5) * 3, z = cz + (rnd() - 0.5) * 3; if (free(x, z, 1.4) && Math.abs(x) > MAP.beltHalfW + 2 && !paStig(x, z, 0.6) && plats(x, z, 0.35)) put(k, x, z, 0.3 + rnd() * 0.16); } }
  for (let i = 0; i < 26; i++) { const x = (rnd() - 0.5) * MAP.halfX * 2, z = (rnd() - 0.5) * MAP.halfZ * 2; if (free(x, z, 1.4) && !paStig(x, z, 1) && plats(x, z, 0.8)) put(i % 2 ? 'mushroom' : 'stone', x, z, 0.4 + rnd() * 0.3); }
  tuvor();
}
// Månbasen: kratrar, kristaller, glaskupoler, antenner och lampor; stjärnhimmel och jorden på himlen
function buildMoonDecor() {
  const put = putProp, free = freeAt, glest = [];
  const plats = (x, z, r) => { if (glest.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + r)) return false; glest.push([x, z, r]); return true; };
  for (const [k, x, z, s, ry] of [['dome', -27, -45, 3.4, 0.5], ['dome', 27, 45, 3.4, -0.4], ['antenna', 26, -15, 2.1, -0.6], ['antenna', -26, 15, 2.1, 0.6]]) { plats(x, z, s + 1.4); put(k, x, z, s, ry); }
  for (const [x, z] of [[-27.5, 20], [28, -9], [-8, -46], [8, 46]]) { plats(x, z, 1.2); put('flag', x, z, 1.3, 0.2); }
  for (let i = 0; i < 84; i++) { const side = rnd() < 0.5 ? -1 : 1, x = side * (MAP.halfX + 1 + rnd() * 16), z = (rnd() - 0.5) * (MAP.halfZ * 2 + 40), k = rnd(), s = k < 0.75 ? 1.6 + rnd() * 2 : 2.4 + rnd() * 1.6; if (plats(x, z, s * 0.8)) put(k < 0.4 ? 'rock' : k < 0.75 ? 'crystal' : 'crater', x, z, s); }
  for (let i = 0; i < 64; i++) { const side = rnd() < 0.5 ? -1 : 1, x = side * (HOUSE.w / 2 + 17 + rnd() * 11), z = (rnd() - 0.5) * MAP.halfZ * 2, s = 1.1 + rnd() * 1.2; if (free(x, z, 2) && plats(x, z, s)) put(['crater', 'rock', 'crystal'][i % 3], x, z, s); }
  for (let i = 0; i < 90; i++) { const x = (rnd() - 0.5) * MAP.halfX * 2, z = (rnd() - 0.5) * MAP.halfZ * 2; if (free(x, z, 1.5) && Math.abs(x) > MAP.beltHalfW + 2 && !paStig(x, z, 1) && plats(x, z, 0.7)) put(rnd() < 0.55 ? 'crystal' : 'rock', x, z, 0.35 + rnd() * 0.35); }
  for (let z = MAP.beltZ0 + 6; z < MAP.beltZ1 - 4; z += 9) for (const s of [-1, 1]) { const x = s * (MAP.beltHalfW + 2.4); if (!paStig(x, z, 1.2)) put('lamp', x, z, 0.62, s < 0 ? 0 : PI); }
  const r = []; while (r.length < 700) { const x = (rnd() - 0.5) * (MAP.halfX * 2 + 10), z = (rnd() - 0.5) * (MAP.halfZ * 2 + 10); if (freeAt(x, z, 0.9) && Math.abs(x) > MAP.beltHalfW + 1.7 && !paStig(x, z, 0.4)) { const s = 0.09 + rnd() * rnd() * 0.24; r.push([x, s * 0.2, z, s * 1.3, s * 0.75, s, rnd() * 6.3, [0xbdb5dc, 0x958dbc, 0xd2cbea][(rnd() * 3) | 0]]); } }
  instans(new THREE.IcosahedronGeometry(1, 2), flat(0xffffff), r);
  const n = 900, sp = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = rnd() * PI * 2, h = 0.15 + rnd() * 0.85, R = 260; sp.set([Math.cos(a) * R * Math.sqrt(1 - h * h), h * R, Math.sin(a) * R * Math.sqrt(1 - h * h)], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); wadd(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xfff6e0, size: 1.8, sizeAttenuation: false, fog: false }))).userData.follow = true;
  const e = new THREE.Group(), jm = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false }), k = (rr, c, x, y, z, s) => { const m = new THREE.Mesh(new THREE.SphereGeometry(rr, 28, 18), jm(c)); m.position.set(x, y, z); if (s) m.scale.set(...s); e.add(m); };
  k(22, 0x4a9cf0, 0, 0, 0); for (const [x, y, z, rr] of [[8, 6, 17, 8], [-10, -4, 16, 7], [2, -13, 15, 6], [-4, 13, 15, 5]]) k(rr, 0x6cd070, x, y, z, [1.2, 0.9, 0.4]); for (const [x, y, z] of [[-6, 4, 21], [9, -4, 20], [0, 12, 19]]) k(4.5, 0xffffff, x, y, z, [1.9, 0.4, 0.3]);
  e.userData.follow = true; e.position.set(-60, 120, -190); e.lookAt(0, 0, 0); wadd(e);
}
