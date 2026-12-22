// Eat a Brainrot 0.2 – rullbandsvärlden: grafik (low poly), styrning, HUD och rutor. Logiken ligger i game.js.
import * as THREE from 'three';
import { CREATURES, CR, POOL, WORLDS, COLLECTIONS, MISSIONS, HATS, EVENT, RARITY, RAR_ORDER, K, MAP, HOUSE, HOUSES, SLOTS, SLOT_START, UPGRADES, upCost, SKINS, HOUSE_COLORS, visR, visPlayer, canEat } from './data.js';
import { createWorld, step, slotPos, toWorld, inHouse, incomeOf, mulOf, nextGoal, sizeM, slotPrice, receive, giveAway, spawnNear, twinOf, RAID_CD } from './game.js';
import * as FR from './friends.js';
import { CREATURE_MODELS, PROP_MODELS, HAT_MODELS, makeChomp } from './models.js';
import { save, persist, dexAdd, dexCount, unseenDex, skinOpen, curSkin, PRODUCTS, cashFor, incomeBoost, luckBoost, setIncomeSource, dailyReady, claimDaily, dailyValue, DAILY, streakBonus, markStreak,
  worldOpen, collHave, collDone, collReady, collBonus, claimColl, collValue, missionNow, missionDone, missionsReady, claimMission, missionValue, hatOpen, curHat,
  eventOn, eventGiftReady, claimEventGift, eventEaten, eventAte, eventGoalReady, claimEventGoal, goldChance, today,
  DM, dmDay, dmNeed, dmNow, dmDone, dmReady, dmValue, dmAdd, claimDm, PREST, prestReady, doPrest, offerWanted, offerLeft, offerStart, offerLive,
  PASS, passStep, passValue, passReady, claimPass, dexSum } from './save.js';
import { t, money, lang, setLang, LANGS, LANG_NAMES } from './i18n.js';
import { sfx, unlock, playMusic, refreshMusic } from './audio.js';
import { buy as iapBuy, restore, priceText, canBuy, startShop } from './shop.js';
import { VERSION, APP_STORE_ID } from './config.js';
import { startNotify, askOnce, canAsk } from './notify.js';
import { betygOgonblick, BETYG_LANK } from './betyg.js';
import { flerSpel, butikLank } from '../flerspel/data.js';
import { startGC, showGC, gcTick } from './gamecenter.js';
import { startGuide, guideTick, guideEvent, guideRestart, guideActive, guideStep } from './guide.js';
import { startaAppuppdatering } from './appupdate.js';
// 📊 anonym statistik till stats.8bitcat.io (js/stats8.js, laddas i index.html före spelet)
const st8 = (n) => { try { globalThis.stats8?.h(n); } catch { /* ok */ } };
// ⭐ glatt ögonblick → kanske Apples betygsruta (js/betyg.js)
const glad = (orsak) => { if (!Q.has('bot')) betygOgonblick(orsak, { dagar: save.days }); };
const STOR = ['epic', 'legendary', 'mythic', 'cosmic', 'galactic', 'infinite'];

const $ = (s) => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const PI = Math.PI;

// ================= grafik =================
const renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('shot') });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfe9ff); scene.fog = new THREE.Fog(0xbfe9ff, 70, 150);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x88aa66, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4e0, 2.0); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 120 }); sun.shadow.bias = -0.0005;
scene.add(sun, sun.target);

const LAM = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const GOLDM = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: 0xffd24a, emissive: 0x5a3a00 });
const matCache = {};
const flat = (c) => matCache[c] || (matCache[c] = new THREE.MeshLambertMaterial({ color: c, flatShading: true }));
const crGeo = {}; for (const c of CREATURES) crGeo[c.id] = (CREATURE_MODELS[c.id] || CREATURE_MODELS.toast)();
const prGeo = {}; for (const k of Object.keys(PROP_MODELS)) prGeo[k] = PROP_MODELS[k]();
const mesh = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const shade = (c, k) => { const a = new THREE.Color(c); return (k > 0 ? a.lerp(new THREE.Color(0xffffff), k) : a.multiplyScalar(1 + k)).getHex(); };

// ---------- den fasta världen ----------
// 1.1: två världar med var sitt utseende. Allt fast ligger i worldG, så att en resa kan riva och bygga om världen.
const THEMES = {
  1: { sky: 0xbfe9ff, fog: [70, 150], hemi: [0xffffff, 0x88aa66, 1.6], sun: [0xfff4e0, 2.0], ground: [0x7fd45b, 0x74cc52, 0x88dc62], hill: 6, path: 0xf3d98b, belt: 0x3a3a4e, beltTop: ['#2e2e3e', '#55557a'], rail: 0xffcf3a, stud: 0x2b1240, portal: [0x9a6bff, 0xff7ab6], ped: 0xf3eee6 },
  2: { sky: 0x1d1440, fog: [90, 190], hemi: [0xe0d6ff, 0x5a4a7a, 1.55], sun: [0xf0ecff, 2.2], ground: [0x9a96b8, 0x8f8bae, 0xa5a1c2], hill: 9, path: 0xd6cdf2, belt: 0x26264a, beltTop: ['#1c1c3a', '#3affd8'], rail: 0x3affd8, stud: 0xff5ad8, portal: [0x3affd8, 0xff5ad8], ped: 0xe4e0f6, stars: true },
};
let worldG = null, theme = THEMES[1];
const wadd = (o) => { worldG.add(o); return o; };
function buildWorld(n = 1) {
  if (worldG) scene.remove(worldG);
  worldG = new THREE.Group(); scene.add(worldG); theme = THEMES[n] || THEMES[1]; seed = n === 1 ? 11 : 2011;
  scene.background = new THREE.Color(theme.sky); scene.fog = new THREE.Fog(theme.sky, theme.fog[0], theme.fog[1]);
  hemi.color.setHex(theme.hemi[0]); hemi.groundColor.setHex(theme.hemi[1]); hemi.intensity = theme.hemi[2];
  sun.color.setHex(theme.sun[0]); sun.intensity = theme.sun[1];
  const W = MAP.halfX * 2 + 70, D = MAP.halfZ * 2 + 70;
  const g = new THREE.PlaneGeometry(W, D, 50, 90).rotateX(-PI / 2).toNonIndexed();
  const pos = g.attributes.position, cols = new Float32Array(pos.count * 3), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), e = Math.max(0, Math.abs(x) - MAP.halfX - 2); pos.setY(i, e > 0 ? Math.min(theme.hill, e * 0.35) + (Math.sin(x * 0.7) + Math.cos(z * 0.5)) * 0.4 * Math.min(1, e / 4) : 0); }
  for (let i = 0; i < pos.count; i += 3) { c.setHex(theme.ground[(rnd() * 3) | 0]); for (let k = 0; k < 3; k++) { cols[(i + k) * 3] = c.r; cols[(i + k) * 3 + 1] = c.g; cols[(i + k) * 3 + 2] = c.b; } }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.computeVertexNormals();
  const ground = new THREE.Mesh(g, LAM); ground.receiveShadow = true; wadd(ground);
  // stigar från bandet till varje hus
  for (const h of HOUSES) {
    const x0 = MAP.beltHalfW + 0.5, x1 = Math.abs(h.x) - HOUSE.w / 2, len = x1 - x0;
    const p = mesh(new THREE.BoxGeometry(len, 0.06, 5), flat(theme.path), false); p.position.set(Math.sign(h.x) * (x0 + len / 2), 0.03, h.z); wadd(p);
  }
  buildBelt(); buildHouses(); if (n === 2) buildMoonDecor(); else buildDecor();
}
let beltTex = null;
function buildBelt() {
  const L = MAP.beltZ1 - MAP.beltZ0, bw = MAP.beltHalfW * 2, zc = (MAP.beltZ0 + MAP.beltZ1) / 2;
  const base = mesh(new THREE.BoxGeometry(bw + 1, 0.5, L), flat(theme.belt)); base.position.set(0, 0.25, zc); wadd(base);
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const x = cv.getContext('2d');
  x.fillStyle = theme.beltTop[0]; x.fillRect(0, 0, 64, 64); x.fillStyle = theme.beltTop[1];
  x.beginPath(); x.moveTo(8, 22); x.lineTo(32, 44); x.lineTo(56, 22); x.lineTo(56, 32); x.lineTo(32, 54); x.lineTo(8, 32); x.fill();
  beltTex = new THREE.CanvasTexture(cv); beltTex.wrapS = beltTex.wrapT = THREE.RepeatWrapping; beltTex.repeat.set(1, L / bw); beltTex.colorSpace = THREE.SRGBColorSpace;
  const top = new THREE.Mesh(new THREE.PlaneGeometry(bw, L).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: beltTex })); top.position.set(0, 0.51, zc); top.receiveShadow = true; wadd(top);
  for (const s of [-1, 1]) {
    const r = mesh(new THREE.BoxGeometry(0.4, 0.45, L), flat(theme.rail)); r.position.set(s * (MAP.beltHalfW + 0.3), 0.6, zc); wadd(r);
    for (let z = MAP.beltZ0 + 2; z < MAP.beltZ1; z += 4) { const b = mesh(new THREE.BoxGeometry(0.42, 0.47, 0.5), flat(theme.stud), false); b.position.set(s * (MAP.beltHalfW + 0.3), 0.6, z); wadd(b); }
  }
  // portaler i båda ändar
  for (const z of [MAP.beltZ0, MAP.beltZ1]) {
    const g = new THREE.Group(); g.position.set(0, 0, z);
    for (const s of [-1, 1]) { const p = mesh(new THREE.BoxGeometry(1.2, 5, 1.6), flat(theme.portal[0])); p.position.set(s * (MAP.beltHalfW + 1.1), 2.5, 0); g.add(p); }
    const top = mesh(new THREE.BoxGeometry(bw + 3.6, 1.3, 1.8), flat(theme.portal[1])); top.position.y = 5.4; g.add(top);
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(bw + 1, 4.8), new THREE.MeshBasicMaterial({ color: 0x2b1240, side: THREE.DoubleSide })); hole.position.set(0, 2.9, 0); g.add(hole);
    wadd(g);
  }
}
const pedestals = [];   // [hus][sockel] = { top, lock }
function buildHouses() {
  HOUSES.forEach((h, hi) => {
    const col = HOUSE_COLORS[hi], g = new THREE.Group(); g.position.set(h.x, 0, h.z); wadd(g);
    const fl = mesh(new THREE.BoxGeometry(HOUSE.w, 0.25, HOUSE.d), flat(shade(col, 0.65)), false); fl.position.y = 0.12; g.add(fl);
    const wm = flat(col), dark = flat(shade(col, -0.25)), hw = HOUSE.w / 2, hd = HOUSE.d / 2;
    const back = mesh(new THREE.BoxGeometry(0.5, HOUSE.wallH, HOUSE.d + 0.5), wm); back.position.set(h.side * hw, HOUSE.wallH / 2, 0); g.add(back);
    for (const s of [-1, 1]) {
      const side = mesh(new THREE.BoxGeometry(HOUSE.w, HOUSE.wallH, 0.5), wm); side.position.set(0, HOUSE.wallH / 2, s * hd); g.add(side);
      const pil = mesh(new THREE.BoxGeometry(0.9, HOUSE.wallH + 1.6, 0.9), dark); pil.position.set(-h.side * hw, (HOUSE.wallH + 1.6) / 2, s * hd); g.add(pil);
      const cap = mesh(new THREE.ConeGeometry(0.75, 0.9, 4), flat(0xffcf3a)); cap.position.set(-h.side * hw, HOUSE.wallH + 2.05, s * hd); cap.rotation.y = PI / 4; g.add(cap);
    }
    const beam = mesh(new THREE.BoxGeometry(0.6, 0.5, HOUSE.d), dark, false);beam.position.set(-h.side * hw, HOUSE.wallH + 1.4, 0); g.add(beam);
    pedestals[hi] = SLOTS.map((s, i) => {
      const [x, z] = slotPos(hi, i);
      const ped = mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.45, 6), flat(theme.ped)); ped.position.set(x, 0.35, z); wadd(ped);
      const top = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 6), flat(col), false); top.position.set(x, 0.6, z); wadd(top);
      const lock = new THREE.Group(); lock.position.set(x, 0.95, z);
      lock.add(mesh(new THREE.BoxGeometry(0.6, 0.5, 0.3), flat(0xffcf3a)));
      const la = mesh(new THREE.TorusGeometry(0.2, 0.07, 4, 8, PI), flat(0x9aa3b0)); la.position.y = 0.25; lock.add(la);
      wadd(lock); lock.visible = false;
      return { top, lock };
    });
  });
}
function refreshPedestals() {
  for (const o of world.owners) pedestals[o.house].forEach((p, i) => { const open = i < o.open; p.lock.visible = !open; p.top.material = flat(open ? HOUSE_COLORS[o.house] : 0x9a93a8); });
}
const putProp = (k, x, z, s = 1, ry = rnd() * PI * 2) => { const m = mesh(prGeo[k], LAM); m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = ry; wadd(m); return m; };
const freeAt = (x, z, pad) => Math.abs(x) > MAP.beltHalfW + pad && !HOUSES.some((h) => Math.abs(h.x - x) < HOUSE.w / 2 + pad && Math.abs(h.z - z) < HOUSE.d / 2 + pad);
function buildDecor() {
  const put = putProp, free = freeAt;
  // modellerna är normerade till radie 1: skalan = radien i meter
  for (let i = 0; i < 80; i++) { const side = rnd() < 0.5 ? -1 : 1, x = side * (MAP.halfX + 1 + rnd() * 16), z = (rnd() - 0.5) * (MAP.halfZ * 2 + 40); put(rnd() < 0.7 ? 'tree' : 'bush', x, z, 1.8 + rnd() * 1.6); }
  for (let i = 0; i < 26; i++) { const side = rnd() < 0.5 ? -1 : 1, x = side * (HOUSE.w / 2 + 14 + 3 + rnd() * 12), z = (rnd() - 0.5) * MAP.halfZ * 2; if (free(x, z, 2)) put(rnd() < 0.6 ? 'tree' : 'bush', x, z, 1.4 + rnd()); }
  for (let i = 0; i < 110; i++) { const x = (rnd() - 0.5) * MAP.halfX * 2, z = (rnd() - 0.5) * MAP.halfZ * 2; if (free(x, z, 1.5)) put('flower', x, z, 0.3 + rnd() * 0.2); }
  for (let z = MAP.beltZ0 + 6; z < MAP.beltZ1 - 4; z += 7) for (const s of [-1, 1]) if (!HOUSES.some((h) => Math.abs(h.z - z) < 4)) put('bush', s * (MAP.beltHalfW + 1.7), z, 0.8);
  put('fountain', -27, -45, 2.4); put('fountain', 27, 45, 2.4); put('kiosk', 26, -15, 1.6, -PI / 2); put('kiosk', -26, 15, 1.6, PI / 2);
  for (const [x, z] of [[-27, 15], [27, -15], [-8, -47], [8, 47]]) put('bench', x, z + 3, 1.1, x < 0 ? PI / 2 : -PI / 2);
}
// Månbasen: kratrar, kristaller, glaskupoler, antenner och lampor; stjärnhimmel och jorden på himlen
function buildMoonDecor() {
  const put = putProp, free = freeAt;
  for (let i = 0; i < 70; i++) { const side = rnd() < 0.5 ? -1 : 1, x = side * (MAP.halfX + 1 + rnd() * 16), z = (rnd() - 0.5) * (MAP.halfZ * 2 + 40); const k = rnd(); put(k < 0.45 ? 'rock' : k < 0.75 ? 'crystal' : 'crater', x, z, k < 0.75 ? 1.6 + rnd() * 2.2 : 2.5 + rnd() * 2); }
  for (let i = 0; i < 30; i++) { const side = rnd() < 0.5 ? -1 : 1, x = side * (HOUSE.w / 2 + 14 + 3 + rnd() * 12), z = (rnd() - 0.5) * MAP.halfZ * 2; if (free(x, z, 2)) put(rnd() < 0.5 ? 'crater' : 'rock', x, z, 1.2 + rnd() * 1.3); }
  for (let i = 0; i < 70; i++) { const x = (rnd() - 0.5) * MAP.halfX * 2, z = (rnd() - 0.5) * MAP.halfZ * 2; if (free(x, z, 1.5)) put(rnd() < 0.5 ? 'crystal' : 'rock', x, z, 0.25 + rnd() * 0.25); }
  for (let z = MAP.beltZ0 + 6; z < MAP.beltZ1 - 4; z += 9) for (const s of [-1, 1]) if (!HOUSES.some((h) => Math.abs(h.z - z) < 4)) put('lamp', s * (MAP.beltHalfW + 1.7), z, 1, s < 0 ? 0 : PI);
  put('dome', -27, -45, 3.2); put('dome', 27, 45, 3.2); put('antenna', 26, -15, 2.2, -PI / 2); put('antenna', -26, 15, 2.2, PI / 2);
  for (const [x, z] of [[-27, 15], [27, -15], [-8, -47], [8, 47]]) put('flag', x, z + 3, 1.3, x < 0 ? PI / 2 : -PI / 2);
  // stjärnor på en stor kupol och jorden långt borta
  const n = 900, sp = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = rnd() * PI * 2, h = 0.15 + rnd() * 0.85, R = 260; sp[i * 3] = Math.cos(a) * R * Math.sqrt(1 - h * h); sp[i * 3 + 1] = h * R; sp[i * 3 + 2] = Math.sin(a) * R * Math.sqrt(1 - h * h); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false })); stars.userData.follow = true; wadd(stars);
  const earth = new THREE.Group(); earth.userData.follow = true;
  const em = new THREE.Mesh(new THREE.IcosahedronGeometry(22, 2), new THREE.MeshBasicMaterial({ color: 0x3a8adf, fog: false })); earth.add(em);
  for (const [x, y, z, r] of [[8, 6, 18, 9], [-10, -4, 17, 8], [2, -12, 16, 7], [-4, 12, 16, 6]]) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshBasicMaterial({ color: 0x5fd060, fog: false })); l.position.set(x, y, z); l.scale.set(1, 1, 0.35); earth.add(l); }
  earth.position.set(-60, 120, -190); earth.lookAt(0, 0, 0); wadd(earth);
}

// ---------- det som rör sig ----------
const live = new Map();   // nyckel → Mesh
function brainrot(key, c, gold) {
  let m = live.get(key);
  if (!m) { m = mesh(crGeo[c.id], gold ? GOLDM : LAM); scene.add(m); live.set(key, m); }
  m.userData.used = true; return m;
}
let views = [];
function buildOwners() {
  for (const v of views) scene.remove(v.g);
  views = world.owners.map((o) => {
    const g = makeChomp(o.bot ? o.color : curSkin().body); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); scene.add(g);
    return { o, g, rot: o.dir };
  });
  setPlayerHat();
}
function setPlayerSkin() { const s = curSkin(), v = views[0]; if (!v) return; v.g.userData.mat.color.setHex(s.body); world.player.rainbow = !!s.rainbow; world.player.galaxy = !!s.galaxy; }
// hatten (1.1) sitter på Chomps huvud och följer med när slemmet dallrar
const hatGeo = {};
function setPlayerHat() {
  const v = views[0]; if (!v) return;
  if (v.g.userData.hat) { v.g.remove(v.g.userData.hat); v.g.userData.hat = null; }
  const h = curHat(); if (h.id === 'none' || !HAT_MODELS[h.id]) return;
  const m = mesh(hatGeo[h.id] || (hatGeo[h.id] = HAT_MODELS[h.id]()), LAM); m.position.set(0, 1.6, -0.18); m.scale.setScalar(0.5); m.rotation.x = -0.12;
  v.g.add(m); v.g.userData.hat = m;
}

// smulor
const PCAP = 240, parts = [];
const pMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 0), new THREE.MeshLambertMaterial({ flatShading: true }), PCAP);
pMesh.setColorAt(0, new THREE.Color(1, 1, 1)); pMesh.frustumCulled = false; pMesh.count = 0; scene.add(pMesh);
function burst(x, y, z, s, cols, n = 12) {
  for (let i = 0; i < n; i++) { if (parts.length >= PCAP) parts.shift(); const a = Math.random() * PI * 2, v = 2 + Math.random() * 3; parts.push({ x, y, z, vx: Math.cos(a) * v, vy: 3 + Math.random() * 4, vz: Math.sin(a) * v, life: 0.8, s: s * (0.12 + Math.random() * 0.12), c: new THREE.Color(cols[i % cols.length]) }); }
}
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), T3 = new THREE.Vector3();
function drawParts(dt) {
  let n = 0;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
    p.vy -= 18 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0.1) { p.y = 0.1; p.vy *= -0.4; }
    const s = p.s * Math.min(1, p.life * 3); P3.set(p.x, p.y, p.z); S3.set(s, s, s); M4.compose(P3, Q4.identity(), S3); pMesh.setMatrixAt(n, M4); pMesh.setColorAt(n, p.c); n++;
  }
  pMesh.count = n; pMesh.instanceMatrix.needsUpdate = true; if (pMesh.instanceColor) pMesh.instanceColor.needsUpdate = true;
}
const crumbCache = {};
function crumbs(id) {   // smulor i brainrotens egna färger (de mest använda vertexfärgerna)
  if (crumbCache[id]) return crumbCache[id];
  const a = crGeo[id].attributes.color.array, n = {};
  for (let i = 0; i < a.length; i += 9) { const k = ((a[i] * 255) << 16) | ((a[i + 1] * 255) << 8) | (a[i + 2] * 255); n[k] = (n[k] || 0) + 1; }
  const top = Object.entries(n).sort((x, y) => y[1] - x[1]).map(([k]) => +k).filter((k) => k !== 0xffffff && k !== 0x1a1020).slice(0, 4);
  return (crumbCache[id] = top.length ? top : [0xffe14d, 0xff7ab6]);
}
const gulps = [];   // brainrots som just slukas
let lastBite = 0;   // tuggor medan man håller ÄT (0–3)

// ================= världen =================
let world = null;
const upNow = () => ({ luck: save.up.luck + luckBoost(), speed: save.up.speed, mouth: save.up.mouth });
const rings = [];
function buildRings() {   // gröna ringar under spelarens socklar: den här kan du äta
  const geo = new THREE.TorusGeometry(1.15, 0.12, 4, 12).rotateX(PI / 2), mat = new THREE.MeshBasicMaterial({ color: 0x7dff6a });
  SLOTS.forEach((_, i) => { const [x, z] = slotPos(0, i), r = new THREE.Mesh(geo, mat); r.position.set(x, 0.66, z); r.visible = false; scene.add(r); rings.push(r); });
}
function startWorld() {
  if (!worldOpen(save.world)) save.world = 1;
  world = createWorld({ world: save.world, gold: goldChance(), base: save.base, money: save.money, r: save.r, up: upNow(), color: curSkin().body, name: t('you'), boost: incomeBoost(), seed: Q.has('seed') ? +Q.get('seed') : undefined });
  setIncomeSource(() => incomeOf(world.player));
  window.__eabGrant = (cash) => { world.player.money += cash; };
  buildOwners(); setPlayerSkin(); refreshPedestals();
}
// resan mellan världarna (1.1): basen, pengarna och storleken följer med; bandet, rivalerna och omgivningen byts
// 1.2: raketfärd – skärmen fylls av en raket och stjärnor, världen byts mitt i, sedan landar man
function travel(n) {
  if (!world || n === world.world || !worldOpen(n) || travelling) return false;
  travelling = true; if (!panelEl.hidden) closePanel();
  const fx = $('#travelFx'); fx.className = n === 2 ? 'up' : 'down'; fx.hidden = false; sfx('open'); st8('resa_' + n);
  setTimeout(() => { travelNow(n); }, 750);
  setTimeout(() => { fx.hidden = true; travelling = false; }, 1700);
  return true;
}
let travelling = false;
function travelNow(n) {
  sync(); save.world = n; const first = !save.visited[n]; save.visited[n] = true; persist();
  auto = false; clearLabels(); for (const q of gulps) scene.remove(q.m); gulps.length = 0;
  buildWorld(n); startWorld(); camX = world.player.x; camZ = world.player.z; lastEdible = CREATURES.filter((c) => canEat(world.player.r, c)).length;
  if (!panelEl.hidden) closePanel();
  sfx('win'); shake = 0.25; burst(world.player.x, 1.5, world.player.z, 1.6, n === 2 ? [0x3affd8, 0xff5ad8, 0xffffff] : [0x9be24f, 0xffcf3a, 0xff7ab6], 30);
  toast(t(n === 2 ? 'welcomeMoon' : 'welcomeMeadow'));
  if (first && n === 2) { st8('manbas_forsta'); setTimeout(() => reward(hatIcon('antenna'), t('moonFirstT'), t('moonFirstB')), 1400); }
  return true;
}
// 1.2 Stora smällen: allt i basen, pengarna, storleken och krafterna börjar om; boken, slemmen, hattarna och köpen finns kvar
function bigBang() {
  if (!doPrest()) return;
  st8('stora_smallen_' + save.prest);
  auto = false; clearLabels(); for (const q of gulps) scene.remove(q.m); gulps.length = 0;
  buildWorld(1); startWorld(); camX = world.player.x; camZ = world.player.z; lastEdible = CREATURES.filter((c) => canEat(world.player.r, c)).length;
  if (!panelEl.hidden) closePanel();
  sfx('win'); shake = 0.5; burst(world.player.x, 1.5, world.player.z, 2, [0xffcf3a, 0xff7ab6, 0x9be24f, 0xffffff], 40);
  setTimeout(() => reward('<div class="boom big">💥</div>', t('prestT'), t('prestDone', { p: Math.round(PREST.bonus * 100 * save.prest) })), 600);
}
// 1.2: ny storlek firas ordentligt – en stor skylt med det man nu kan äta
function celebrate(c) {
  sfx('win'); const p = world.player; burst(p.x, visPlayer(p.r) * 2, p.z, 1.6, [0xffcf3a, 0xff7ab6, 0x9be24f, 0x4fc3ff], 34); shake = 0.25;
  const el = $('#celebrate'); el.innerHTML = `<b>${t('grewBig')}</b><img src="${thumb(c.id)}" alt=""><small>${t('canEatNow', { name: c.name })}</small>`;
  el.hidden = false; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  clearTimeout(celebrate.t); celebrate.t = setTimeout(() => { el.hidden = true; }, 2300);
}
const hms = (ms) => { const x = Math.ceil(ms / 1000), h = Math.floor(x / 3600), m = Math.floor(x / 60) % 60, s = x % 60; return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; };
// 1.2 bandets timmar: de fem första minuterna varje timme – jämn timme Guldregn (4× gyllene), udda Jätteband (dubbelt så många)
function rushNow() {
  const d = new Date(), forced = Q.get('rush');
  if (forced) return { kind: forced === 'big' ? 'big' : 'gold', left: 120 - (d.getSeconds() + d.getMinutes() * 60) % 120 };
  if (d.getMinutes() >= 2) return null;
  return { kind: d.getHours() % 2 ? 'big' : 'gold', left: 120 - (d.getMinutes() * 60 + d.getSeconds()) };
}
let rushWas = null;
function updateRush() {
  const r = rushNow(), el = $('#rush');
  // Guldregn: nästan bara gyllene; Jätteband: dubbelt så tätt och mycket bättre tur (sällsynta)
  world.goldMul = r?.kind === 'gold' ? 14 : 1; world.beltMul = r?.kind === 'big' ? 2 : 1;
  const luck = upNow().luck + (r?.kind === 'big' ? 6 : 0); if (world.up.luck !== luck) world.up = { ...upNow(), luck };
  el.hidden = !r;
  if (r) { const txt = `${t(r.kind === 'gold' ? 'rushGold' : 'rushBig')} ${Math.floor(r.left / 60)}:${String(r.left % 60).padStart(2, '0')}`; if (el.textContent !== txt) el.textContent = txt; }
  const k = r?.kind || null;
  if (k && k !== rushWas && !guideActive()) { toast(t(k === 'gold' ? 'rushGoldT' : 'rushBigT')); sfx('star'); st8('timme_' + k); }
  rushWas = k;
}
function sync() {
  const p = world.player;
  save.money = p.money; save.r = p.r; save.rBest = Math.max(save.rBest || 0, p.r);
  save.base = { slots: p.slots.map((s) => s && { t: s.t, g: s.g, acc: s.acc }), open: p.open };
  persist();
}

// ================= styrning =================
const input = { x: 0, z: 0, act: false, hold: false, sell: false, merge: false }, keys = new Set();
const joy = $('#joy'), knob = $('#knob'); let joyId = null, jx0 = 0, jy0 = 0;
$('#c').addEventListener('pointerdown', (ev) => {
  unlock(); playMusic('game'); if (joyId !== null || !$('#panel').hidden) return;
  joyId = ev.pointerId; jx0 = ev.clientX; jy0 = ev.clientY; joy.style.left = jx0 + 'px'; joy.style.top = jy0 + 'px'; joy.hidden = false; knob.style.transform = '';
});
addEventListener('pointermove', (ev) => {
  if (ev.pointerId !== joyId) return;
  let dx = ev.clientX - jx0, dy = ev.clientY - jy0; const d = Math.hypot(dx, dy), R = 50;
  if (d > R) { dx *= R / d; dy *= R / d; }
  knob.style.transform = `translate(${dx}px, ${dy}px)`;
  const k = Math.min(1, d / 16); input.x = d ? dx / d * k : 0; input.z = d ? dy / d * k : 0;
});
const joyEnd = (ev) => { if (ev.pointerId !== joyId) return; joyId = null; joy.hidden = true; input.x = input.z = 0; };
addEventListener('pointerup', joyEnd); addEventListener('pointercancel', joyEnd);
const act = $('#btnAct'); let actId = null;
act.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); unlock(); actId = ev.pointerId; act.setPointerCapture?.(ev.pointerId); input.act = true; input.hold = true; });
const actEnd = (ev) => { if (ev.pointerId === actId) { actId = null; input.hold = false; } };
act.addEventListener('pointerup', actEnd); act.addEventListener('pointercancel', actEnd); act.addEventListener('lostpointercapture', actEnd);
$('#btnSell').addEventListener('pointerdown', (ev) => ev.stopPropagation());
$('#btnSell').addEventListener('click', () => { input.sell = true; });
// 1.2: SLÅ IHOP och ÅNGRA (sälj)
let lastSold = null, soldCopy = null;
for (const id of ['#btnMerge', '#btnUndo']) $(id).addEventListener('pointerdown', (ev) => ev.stopPropagation());
$('#btnMerge').addEventListener('click', () => { input.merge = true; });
$('#btnUndo').addEventListener('click', () => {
  const p = world.player, u = lastSold; $('#btnUndo').hidden = true; lastSold = null;
  if (!u || p.slots[u.i] || p.money < u.v) { sfx('bump'); return; }
  p.money -= u.v; p.slots[u.i] = { t: u.s.t, g: u.s.g, acc: 0 }; sfx('click'); st8('salj_angra');
  const [x, z] = slotPos(0, u.i); burst(x, 1, z, 0.8, [0xffffff, HOUSE_COLORS[0]], 10); sync();
});
addEventListener('keydown', (ev) => {
  unlock(); if (ev.repeat) return; keys.add(ev.code);
  if (ev.code === 'Space' || ev.code === 'KeyE') { input.act = true; ev.preventDefault(); }
  if (ev.code === 'KeyQ') input.sell = true;
  if (ev.code === 'Escape' && !panelEl.hidden) closePanel();
});
addEventListener('keyup', (ev) => keys.delete(ev.code));
addEventListener('blur', () => { keys.clear(); input.hold = false; });
function keyInput() {
  let x = 0, z = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) x--; if (keys.has('KeyD') || keys.has('ArrowRight')) x++;
  if (keys.has('KeyW') || keys.has('ArrowUp')) z--; if (keys.has('KeyS') || keys.has('ArrowDown')) z++;
  return [x, z, keys.has('Space') || keys.has('KeyE')];
}

// ================= HUD =================
// 1.2: meddelandena står i kö (förr skrev nästa över det förra direkt) och får radbrytas på två rader
let toastT = 0; const toastQ = [];
function toast(s) { if (toastQ.includes(s) || $('#toast').textContent === s && toastT > 0.6) return; if (toastQ.length >= 3) toastQ.shift(); toastQ.push(s); if (toastT <= 0) nextToast(); }
function nextToast() { const s = toastQ.shift(); if (s === undefined) return; const el = $('#toast'); el.textContent = s; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); toastT = toastQ.length ? 1.1 : 1.8; }
function screenOf(x, y, z) { P3.set(x, y, z).project(camera); return P3.z > 1 || Math.abs(P3.x) > 1.15 || Math.abs(P3.y) > 1.15 ? null : [(P3.x + 1) / 2 * innerWidth, (1 - P3.y) / 2 * innerHeight]; }
function floater(x, y, z, text, cls = '') {
  const s = screenOf(x, y, z); if (!s) return;
  const el = document.createElement('div'); el.className = 'fl ' + cls; el.textContent = text; el.style.left = s[0] + 'px'; el.style.top = s[1] + 'px';
  $('#floaters').appendChild(el); setTimeout(() => el.remove(), 900);
}
const labelPool = new Map();
function label(key, cls) { let el = labelPool.get(key); if (!el) { el = document.createElement('div'); el.className = cls; $('#labels').appendChild(el); labelPool.set(key, el); } el.dataset.used = '1'; return el; }
function place(el, x, y, z) { const s = screenOf(x, y, z); if (!s) { el.hidden = true; return; } el.hidden = false; el.style.left = s[0] + 'px'; el.style.top = s[1] + 'px'; }
const upLevel = (k) => k === 'slots' ? world.player.open - SLOT_START : save.up[k];

function updateHud() {
  const p = world.player, inc = incomeOf(p);
  $('#inc').textContent = '+' + money(inc) + t('perSec');
  $('#size').textContent = sizeM(p.r).toFixed(1) + ' m';
  $('#mult').textContent = t('mult', { m: mulOf(p).toFixed(1) });
  const g = nextGoal(p.r, world.pool);
  let goal = g ? t('goalEat', { m: g.needM, name: g.c.name }) : world.world === 1 ? t('goalAllW1') : t('goalAll');
  if (!worldOpen(2) && save.r * 2 >= 1.4) goal += `<br><small>🚀 ${t('goalMoon', { m: WORLDS[2].gate.toFixed(1) })}</small>`;
  if (prestReady()) goal += `<br><small>${t('prestGoal')}</small>`;
  if ($('#goal').innerHTML !== goal) $('#goal').innerHTML = goal;
  $('#dailyBadge').hidden = !dailyReady();
  // 1.1: «Nytt» på de nya knapparna tills de öppnats, sedan siffror för det som går att hämta
  const wb = $('#worldBadge'), wTxt = save.nytt.worlds ? t('newTag') : (eventGiftReady() || eventGoalReady() || (worldOpen(2) && !save.visited[2])) ? '!' : '';
  wb.hidden = !wTxt; if (wTxt && wb.textContent !== wTxt) wb.textContent = wTxt;
  dmDay(inc);
  const nm = missionsReady().length + dmReady().length + passReady(), mb = $('#misBadge'), mTxt = nm ? String(nm) : save.nytt.missions ? t('newTag') : '';
  mb.hidden = !mTxt; if (mTxt && mb.textContent !== mTxt) mb.textContent = mTxt;
  newsCheck();
  $('#streakN').textContent = save.streak.n; $('#btnStreak').hidden = save.streak.n < 2;
  $('#bookBadge').hidden = !unseenDex() && !collReady().length;
  $('#frBadge').hidden = !FR.incomingBids().length;
  $('#upBadge').hidden = !Object.keys(UPGRADES).some((k) => upLevel(k) < UPGRADES[k].max && p.money >= upCost(k, upLevel(k)));
  // 1.2: nästa steg efter guiden – de första dagarna gungar knappen med det man kan göra nu
  const nud = save.guide < 0 && save.days <= 3 ? (!$('#upBadge').hidden ? '.side-btn[data-panel="upgrades"]' : nm ? '#btnMissions' : dailyReady() ? '#btnDaily' : '') : '';
  if (nud !== lastNudge) { document.querySelector(lastNudge || 'x-none')?.classList.remove('nudge'); if (nud) document.querySelector(nud)?.classList.add('nudge'); lastNudge = nud; }
  $('#tip').hidden = true;
  // 1.2: startpaketet som erbjudande (en gång, från dag 2 vid 1,5 m), med märke på Butik så länge det gäller
  $('#shopBadge').hidden = !offerLive();
  if (offerWanted() && !save.offer.at && panelEl.hidden && $('#reward').hidden && !guideActive() && $('#boot').classList.contains('gone') && !Q.has('bot')) {
    offerStart(); st8('erbjudande_visat');
    ask(t('offerT'), t('offerB', { m: money(cashFor('starter', inc)) }), () => buyNow('starter', 'erbjudande'));
    $('#rwIcon').innerHTML = `<div class="offerSlime"></div>`; $('#rwOk').textContent = `${t('offerBtn')} · ${priceText('starter')}`; $('#rwNo').textContent = t('later');
  }
  if (curPanel === 'shop') { const cd = document.querySelector('#pbody [data-cd]'); if (cd) cd.textContent = '⏳ ' + t('offerLeft', { t: hms(offerLeft()) }); }
  // 1.2 samlarkompisen vid 2,5 m
  world.pet = Math.max(save.r, save.rBest) * 2 >= 2.5;
  if (world.pet && !save.pet && panelEl.hidden && $('#reward').hidden && !guideActive()) {
    save.pet = true; persist(); st8('samlare');
    setTimeout(() => { reward('<div class="offerSlime pet"></div>', t('petT'), t('petB')); }, 400);
  }
  if (world.target?.kind === 'raid' && !save.raidHint && !guideActive()) { save.raidHint = 1; toast(t('raidHint')); }
  updateRush();
}
let lastNudge = '';
const told = new Set();
function newsCheck(first) {
  for (const m of MISSIONS) if (missionDone(m) && !told.has('m' + m.id)) { told.add('m' + m.id); if (!first && !save.missions[m.id]) { sfx('star'); toast(t('missionDone')); } }
  for (const c of COLLECTIONS) if (collDone(c) && !told.has('c' + c.id)) { told.add('c' + c.id); if (!first && !save.colls[c.id]) { sfx('star'); setTimeout(() => toast(t('collDoneToast')), 1200); } }
}
// 1.2: pengarna räknas upp i stället för att hoppa; utgifter syns direkt
let shownMoney = -1, brokeUntil = 0;
function updateMoney(dt) {
  const m = world.player.money;
  if (shownMoney < 0 || m < shownMoney || m - shownMoney < 2) shownMoney = m; else shownMoney += (m - shownMoney) * Math.min(1, dt * 7) + 1;
  const txt = money(Math.min(shownMoney, m)); const el = $('#money'); if (el.textContent !== txt) el.textContent = txt;
}
// 1.2: när en pengaruta stängs flyger mynten från rutan till pengarna
function flyFromBox() {
  const r = $('#rwIcon').getBoundingClientRect(), mb = $('.moneybox').getBoundingClientRect();
  for (let i = 0; i < 7; i++) {
    const c = document.createElement('i'); c.className = 'coin flycoin'; c.style.left = r.left + r.width / 2 + (Math.random() - 0.5) * 60 + 'px'; c.style.top = r.top + r.height / 2 + (Math.random() - 0.5) * 40 + 'px'; $('#floaters').appendChild(c);
    const dx = mb.left + mb.width / 2 - parseFloat(c.style.left), dy = mb.top + mb.height / 2 - parseFloat(c.style.top);
    c.animate([{ transform: 'translate(-50%,-50%) scale(1.3)' }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.6)` }], { duration: 600 + i * 60, easing: 'cubic-bezier(.5,0,.8,.6)' }).onfinish = () => { c.remove(); sfx('coin'); };
  }
}
// mynt flyger från platsen till pengarutan
function flyCoins(x, y, z, n = 4) {
  const s = screenOf(x, y, z), mb = $('.moneybox').getBoundingClientRect(); if (!s) return;
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i'); c.className = 'coin flycoin'; c.style.left = s[0] + (Math.random() - 0.5) * 30 + 'px'; c.style.top = s[1] + (Math.random() - 0.5) * 20 + 'px';
    $('#floaters').appendChild(c);
    const dx = mb.left + mb.width / 2 - s[0], dy = mb.top + mb.height / 2 - s[1];
    c.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: `translate(calc(-50% + ${dx * 0.3}px), calc(-50% + ${dy * 0.3 - 40}px)) scale(1.2)`, offset: 0.3 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.6)` }],
      { duration: 650 + i * 70, easing: 'cubic-bezier(.5,0,.8,.6)' }).onfinish = () => { c.remove(); const b = $('.moneybox'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); };
  }
}
function updateAction() {
  const p = world.player, tg = world.target, ring = $('#actRing');
  act.hidden = !tg; $('#btnSell').hidden = tg?.kind !== 'slot';
  // 1.2: två likadana i basen → SLÅ IHOP till en gyllene
  $('#btnMerge').hidden = !(tg?.kind === 'slot' && twinOf(p, tg.i) >= 0);
  if (!tg) return;
  let cls = '', off = 276.5;
  if (tg.kind === 'belt') {
    const broke = performance.now() < brokeUntil && p.money < tg.item.price;
    $('#actT').textContent = t('buy'); $('#actS').textContent = broke ? t('upNeed', { m: money(Math.ceil(tg.item.price - p.money)) }) : money(tg.item.price);
    if (p.money < tg.item.price) cls = broke ? 'no red' : 'no';
  } else if (tg.kind === 'raid') {
    // 1.2 plundring hos en rival: håll ÄT (lite långsammare), sedan vaktar rivalen en stund
    const ok = canEat(p.r, tg.c), cd = Math.ceil((tg.o.raidT || 0) - world.t);
    cls = ok && cd <= 0 ? 'eat' : 'no';
    $('#actT').textContent = ok ? t('eat') : t('tooBig');
    $('#actS').textContent = !ok ? t('needM', { m: (tg.c.r / K.EAT * 2 + 0.05).toFixed(1) }) : cd > 0 ? `${cd} s` : t('hold');
    if (ok && cd <= 0) off = 276.5 * (1 - Math.min(1, world.eatT / world.eatNeed));
  } else {
    const ok = canEat(p.r, tg.c);
    cls = ok ? 'eat' : 'no';
    $('#actT').textContent = ok ? t('eat') : t('tooBig');
    $('#actS').textContent = ok ? t('hold') : t('needM', { m: (tg.c.r / K.EAT * 2 + 0.05).toFixed(1) });
    if (ok) off = 276.5 * (1 - Math.min(1, world.eatT / world.eatNeed));
    $('#btnSell').textContent = `${t('sell')} ${money(Math.round(slotPrice(tg.s) * K.SELL + tg.s.acc))}`;
  }
  if (act.className !== cls) act.className = cls;
  ring.style.strokeDashoffset = off;
  for (const el of [$('#actT'), $('#actS')]) if (el.dataset.fit !== el.textContent) { el.dataset.fit = el.textContent; fit(el, 9); }
}
function updateLabels() {
  for (const el of labelPool.values()) el.dataset.used = '';
  const p = world.player;
  // 1.2: hela etiketten bara på de tre närmaste (och den man står vid); de andra visar bara priset
  const near = world.belt.map((it) => [it, Math.hypot(it.x - p.x, it.z - p.z)]).filter(([, d]) => d <= 34).sort((a, b) => a[1] - b[1]);
  const full = new Set(near.slice(0, 3).map(([it]) => it));
  for (const [it, d] of near) {
    const el = label('b' + it.id, 'blab'), h = (crGeo[it.c.id].userData.height || 1.5) * visR(it.c.r);
    if (!el.firstChild) el.innerHTML = `<span class="bn">${it.gold ? t('gold') + ' ' : ''}${it.c.name}</span><span class="br" style="color:${RARITY[it.c.rar].col}">${t('rar')[it.c.rar]}</span><span class="bp"></span><span class="bi">+${money(it.inc)}${t('perSec')}</span>`;
    el.classList.toggle('sel', world.target?.item === it); el.classList.toggle('far', d > 14 || (!full.has(it) && world.target?.item !== it));
    const bp = el.querySelector('.bp'); bp.textContent = money(it.price); bp.style.color = p.money >= it.price ? '#7dff6a' : '#ff6a7a';
    place(el, it.x, 0.6 + h + 0.3, it.z);
  }
  // pengar som väntar på spelarens socklar
  p.slots.forEach((s, i) => {
    if (!s || s.walk || s.acc < 1) return;
    const [x, z] = slotPos(0, i), el = label('s' + i, 'slab'), h = (crGeo[s.t].userData.height || 1.5) * visR(CR[s.t].r);
    el.textContent = money(s.acc); place(el, x, 0.65 + h + 0.3, z);
  });
  for (const o of world.owners) { const [x, z] = toWorld(o.house, HOUSE.w / 2, 0), el = label('h' + o.id, 'hlab' + (o.bot ? '' : ' me')); el.textContent = o.bot ? o.name : t('yourBase'); place(el, x, HOUSE.wallH + 2.4, z); }
  for (const [k, el] of labelPool) if (!el.dataset.used) { el.remove(); labelPool.delete(k); }
}

// ================= händelser =================
let lastEdible = -1;
function handleEvents() {
  const p = world.player;
  for (const ev of world.events) {
    if (ev.type === 'buy' && ev.owner === p) {
      sfx('buy'); floater(ev.item.x, 2, ev.item.z, '-' + money(ev.item.price), 'bad');
      if (dexAdd(ev.item.c.id, 'buy', ev.item.gold)) { toast(t('newBrainrot')); if (STOR.includes(ev.item.c.rar)) glad('ny_' + ev.item.c.rar); }
      if (save.tut === 0) { save.tut = 1; st8('forsta_brainrot'); }
      if (ev.item.c.rar !== 'common') dmAdd('buy');
      guideEvent('buy');
      sync();
    } else if (ev.type === 'pity' && ev.owner === p) { sfx('coin'); toast(t('pity')); sync(); }
    else if (ev.type === 'cant') {
      sfx('bump');
      if (ev.why === 'money') {
        // 1.2: tydligt när pengarna inte räcker – rutan skakar rött och det står hur mycket som fattas
        const it = world.target?.item, mb = $('.moneybox'); mb.classList.remove('broke'); void mb.offsetWidth; mb.classList.add('broke');
        act.animate([{ translate: '-9px 0' }, { translate: '9px 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], 450);
        toast(it ? t('needMore', { m: money(Math.ceil(it.price - p.money)) }) : t('noMoney')); if (it) brokeUntil = performance.now() + 1000;
      } else toast(ev.why === 'full' ? t('full') : ev.why === 'guard' ? t('raidGuard', { name: world.target?.o?.name || '' }) : t('tooBig'));
    }
    else if (ev.type === 'petCollect') {
      sfx('coin'); const pv = petG; if (pv) { floater(pv.position.x, 1.6, pv.position.z, '+' + money(ev.value)); flyCoins(pv.position.x, 1, pv.position.z, 3); }
      dmAdd('coll', ev.value);
    }
    else if (ev.type === 'merge' && ev.owner === p) {
      sfx('star'); const [x, z] = slotPos(0, ev.slot); burst(x, 1.2, z, 1.3, [0xffe14d, 0xffffff, 0xffcf3a], 26); shake = 0.2;
      const d = save.dex[ev.c.id]; if (d) d.gold++;
      toast(t('mergedT')); st8('ihop'); sync();
    }
    else if (ev.type === 'raidStart') { if (!guideActive()) toast(t('raidComing', { name: ev.owner.name })); }
    else if (ev.type === 'raidScared') { sfx('star'); toast(t('raidScared', { name: ev.owner.name })); st8('plundring_jagad'); }
    else if (ev.type === 'eat' && ev.from === p && ev.owner !== p) { sfx('bump'); const [x, z] = slotPos(0, ev.slot); burst(x, 1, z, 1, crumbs(ev.c.id), 14); toast(t('raidedYou', { name: ev.owner.name, c: ev.c.name })); sync(); }
    else if (ev.type === 'raid') { toast(t('raidOk', { name: ev.from.name })); if (!save.raided) { save.raided = 1; st8('plundring_forsta'); } }
    else if (ev.type === 'gift' && ev.owner === p) { sfx('gift'); const h = HOUSES[0]; burst(0, 1.2, h.z, 1.2, [0xffe14d, 0xff7ab6, 0x9be24f], 26); if (dexAdd(ev.c.id, 'buy', ev.gold)) setTimeout(() => toast(t('newBrainrot')), 2000); st8('byte_fick'); glad('byte'); }
    else if (ev.type === 'gave' && ev.owner === p) { sfx('click'); const [x, z] = slotPos(0, ev.slot); burst(x, 1, z, 1, [0xffffff, 0x9be24f], 14); }
    else if (ev.type === 'arrive' && ev.owner === p) { sfx('click'); const [x, z] = slotPos(0, ev.slot); burst(x, 1, z, 0.6, [0xffffff, HOUSE_COLORS[0]], 8); }
    else if (ev.type === 'collect') {
      sfx('coin'); floater(ev.x, 2.2, ev.z, '+' + money(ev.value)); flyCoins(ev.x, 1.4, ev.z, ev.value > 50 ? 4 : 2);
      dmAdd('coll', ev.value);
      if (save.tut === 1) { save.tut = 2; st8('forsta_pengar'); }
      guideEvent('collect');
    } else if (ev.type === 'sell' && ev.owner === p) {
      sfx('coin'); const [x, z] = slotPos(0, ev.slot); floater(x, 2, z, '+' + money(ev.value)); sync();
      // 1.2: ÅNGRA i 3 s, om man råkade sälja fel
      lastSold = { i: ev.slot, s: soldCopy, v: ev.value, until: performance.now() + 3000 }; $('#btnUndo').hidden = false;
    }
    else if (ev.type === 'eat') {
      const o = ev.owner, [x, z] = slotPos((ev.from || o).house, ev.slot);
      const m = mesh(crGeo[ev.c.id], ev.gold ? GOLDM : LAM); m.position.set(x, 0.65, z); m.scale.setScalar(visR(ev.c.r)); scene.add(m);
      gulps.push({ m, o, t: 0, s0: visR(ev.c.r) });
      if (o === p) {
        sfx('gulp', ev.c.r * 2); views[0].pop = 1; setTimeout(() => sfx('burp'), 750); lastBite = 0; burst(x, 1, z, 1.4, crumbs(ev.c.id), 22); shake = 0.3;
        floater(p.x, visPlayer(p.r) * 2 + 0.5, p.z, `+${(sizeM(ev.after) - sizeM(ev.before)).toFixed(2)} m`, 'big');
        if (dexAdd(ev.c.id, 'eat', ev.gold)) { toast(t('newBrainrot')); if (STOR.includes(ev.c.rar)) glad('at_' + ev.c.rar); } else toast(t('grew', { m: sizeM(ev.after).toFixed(1) }));
        const n = CREATURES.filter((c) => canEat(p.r, c)).length;
        dmAdd('eat');
        if (n > lastEdible && lastEdible >= 0) {
          setTimeout(() => celebrate(CREATURES[n - 1]), 1300);
          if (!save.st8vinst) { save.st8vinst = 1; st8('forsta_vinst'); }   // första gången slemmet vuxit till en ny sort
          if ([5, 10, 20, 30, 45, 60, 70, 83].includes(n)) st8('kan_ata_' + n);   // milstolpar i tratten
          if (n >= 20) glad('vaxte');   // tidigt växer man ofta – räknas först när man kommit en bit
        }
        lastEdible = n;
        eventAte();
        if (save.tut === 2) { save.tut = 3; st8('intro_klar'); }
        guideEvent('eat');
        sync();
        if (canAsk() && !Q.has('bot') && !guideActive()) setTimeout(() => ask(t('notifAskT'), t('notifAskB'), () => askOnce()), 2600);
      }
    }
  }
}

// ================= rita =================
let shake = 0, camX = 0, camZ = 0, camH = 16;
function draw(dt, time) {
  for (const m of live.values()) m.userData.used = false;
  for (const it of world.belt) {
    const m = brainrot('b' + it.id, it.c, it.gold), s = visR(it.c.r), ph = it.phase * 6;
    m.position.set(it.x, 0.52 + Math.abs(Math.sin(ph)) * 0.08 * s, it.z); m.rotation.set(0, 0, Math.sin(ph) * 0.08); m.scale.setScalar(s);
  }
  for (const o of world.owners) o.slots.forEach((sl, i) => {
    if (!sl || sl.walk || i >= o.open) return;
    const c = CR[sl.t], m = brainrot(`s${o.id}_${i}_${sl.t}${sl.g}`, c, sl.g), [x, z] = slotPos(o.house, i), s = visR(c.r);
    m.position.set(x, 0.65 + Math.abs(Math.sin(time * 2 + i)) * 0.05, z); m.rotation.set(0, -HOUSES[o.house].side * PI / 2 + Math.sin(time * 0.8 + i) * 0.25, 0); m.scale.setScalar(s);
    // den man äter just nu: tuggas i fyra bett, darrar och krymper
    const tg = world.target;
    if (((tg?.kind === 'slot' && o === world.player) || (tg?.kind === 'raid' && o === tg.o)) && tg.i === i && world.eatT > 0) {
      const k = Math.min(1, world.eatT / world.eatNeed), n = Math.min(3, Math.floor(k * 4));
      if (n > lastBite) { lastBite = n; sfx('chomp'); burst(x, 0.9 + s, z, 0.7 + s * 0.3, crumbs(c.id), 8); shake = Math.max(shake, 0.14); floater(x, 1.4 + s * 2, z, t('bite'), 'bite'); }
      m.scale.setScalar(s * (1 - 0.17 * n) * (1 + Math.sin(time * 45) * 0.06));
      m.rotation.z = Math.sin(time * 30) * 0.12; m.position.y += Math.abs(Math.sin(time * 22)) * 0.12;
    }
  });
  const eating = (world.target?.kind === 'slot' || world.target?.kind === 'raid') && world.eatT > 0;
  if (!eating) lastBite = 0;
  // 1.2: gyllene brainrots glittrar
  for (const it of world.belt) if (it.gold && Math.random() < dt * 2.5) burst(it.x + (Math.random() - 0.5), 0.8 + visR(it.c.r) * 1.6, it.z, 0.35, [0xfff3a8, 0xffffff, 0xffcf3a], 2);
  for (const o of world.owners) o.slots.forEach((sl, i) => { if (sl?.g && !sl.walk && i < o.open && Math.random() < dt * 1.5) { const [x, z] = slotPos(o.house, i); burst(x + (Math.random() - 0.5), 1 + visR(CR[sl.t].r) * 1.6, z, 0.35, [0xfff3a8, 0xffffff, 0xffcf3a], 2); } });
  // gröna ringar under det spelaren kan äta
  if (rings.length) world.player.slots.forEach((sl, i) => {
    const r = rings[i], ok = sl && !sl.walk && i < world.player.open && canEat(world.player.r, CR[sl.t]);
    r.visible = !!ok; if (ok) { const q = 1 + Math.sin(time * 4 + i) * 0.08; r.scale.set(q, q, q); }
  });
  for (const k of world.walkers) {
    const m = brainrot('w' + k.id, k.c, k.gold), s = visR(k.c.r), ph = k.phase * 9;
    m.position.set(k.x, Math.abs(Math.sin(ph)) * 0.15 * s + (Math.abs(k.x) < MAP.beltHalfW + 0.5 ? 0.5 : 0.12), k.z); m.rotation.set(0, k.dir, Math.sin(ph) * 0.15); m.scale.setScalar(s);
  }
  for (const [k, m] of live) if (!m.userData.used) { scene.remove(m); live.delete(k); }
  // slukas: dras in i munnen
  for (let i = gulps.length - 1; i >= 0; i--) {
    const q = gulps[i]; q.t += dt; const k = Math.min(1, q.t / 0.4), o = q.o, vp = visPlayer(o.r);
    T3.set(o.x + Math.sin(o.dir) * vp * 0.75, vp * 0.8, o.z + Math.cos(o.dir) * vp * 0.75);
    q.m.position.lerp(T3, Math.min(1, dt * 12)); q.m.scale.setScalar(q.s0 * (1 - k * 0.95)); q.m.rotation.y += dt * 12;
    if (k >= 1) { scene.remove(q.m); gulps.splice(i, 1); }
  }
  for (const v of views) {
    const o = v.o, g = v.g, s = visPlayer(o.r);
    v.rot += ((((o.dir - v.rot) % (2 * PI)) + 3 * PI) % (2 * PI) - PI) * Math.min(1, dt * 10);
    const sp = Math.hypot(o.vx, o.vz), w = Math.sin(time * 10 + o.id) * Math.min(0.07, sp * 0.012);
    let ex = 0, ez = 0, sq = 0;
    if (o === world.player && eating) {   // lutar sig mot sockeln och tuggar
      const [sx, sz] = slotPos(world.target.o?.house ?? 0, world.target.i), a = Math.atan2(sx - o.x, sz - o.z), l = Math.abs(Math.sin(time * 16)) * 0.35 * s;
      v.rot += ((((a - v.rot) % (2 * PI)) + 3 * PI) % (2 * PI) - PI) * Math.min(1, dt * 14);
      ex = Math.sin(a) * l; ez = Math.cos(a) * l; sq = Math.sin(time * 16) * 0.08;
    }
    v.pop = Math.max(0, (v.pop || 0) - dt * 1.6);
    const pop = v.pop > 0 ? Math.sin((1 - v.pop) * PI) * 0.35 : 0;
    g.position.set(o.x + ex, Math.abs(o.x) < MAP.beltHalfW + 0.3 ? 0.5 : 0, o.z + ez); g.rotation.y = v.rot;
    g.scale.set(s * (1 + w + pop + sq), s * (1 - w + pop * 1.2 - sq), s * (1 + w + pop + sq));
    g.userData.mouth.scale.set(1, 0.35 + o.mouth * 1.1, 1);
    if (o.rainbow) g.userData.mat.color.setHSL((time * 0.2) % 1, 0.8, 0.6);
    else if (o.galaxy) g.userData.mat.color.setHSL(0.66 + Math.sin(time * 0.9) * 0.12, 0.85, 0.55 + Math.sin(time * 2.3) * 0.08);
  }
  if (beltTex) beltTex.offset.y = (beltTex.offset.y + K.BELT_SPEED * dt / (MAP.beltHalfW * 2)) % 1;
  drawPet(dt, time); drawArrow(time);
  drawParts(dt);
}
// 1.2 samlarkompisen: ett litet guldslem som skuttar efter spelaren
function drawPet(dt, time) {
  if (!world.pet) { if (petG) petG.visible = false; return; }
  if (!petG) { petG = makeChomp(0xffcf3a); petG.traverse((m) => { if (m.isMesh) m.castShadow = true; }); petG.position.set(world.player.x, 0, world.player.z); scene.add(petG); }
  const g = petG, p = world.player, vp = visPlayer(p.r), back = vp + 1.2;
  g.visible = true;
  const tx = p.x - Math.sin(p.dir) * back + Math.cos(p.dir) * 0.8, tz = p.z - Math.cos(p.dir) * back - Math.sin(p.dir) * 0.8;
  const k = Math.min(1, dt * 4); g.position.x += (tx - g.position.x) * k; g.position.z += (tz - g.position.z) * k;
  g.position.y = Math.abs(Math.sin(time * 7)) * 0.35 + (Math.abs(g.position.x) < MAP.beltHalfW + 0.3 ? 0.5 : 0);
  g.rotation.y = Math.atan2(p.x - g.position.x, p.z - g.position.z); g.scale.setScalar(0.32);
}
// 1.2: pil på marken som visar vart man ska gå (guiden, och de första dagarna när det finns något att köpa)
let arrowM = null, arrowTo = null, petG = null;
function drawArrow(time) {
  if (!arrowM) { arrowM = mesh(new THREE.ConeGeometry(0.7, 1.6, 3).rotateX(PI / 2), flat(0xffcf3a), false); scene.add(arrowM); }
  const p = world.player, a = arrowTo;
  if (!a || Math.hypot(a[0] - p.x, a[1] - p.z) < visPlayer(p.r) + 2.2) { arrowM.visible = false; return; }
  const d = Math.atan2(a[0] - p.x, a[1] - p.z), r = visPlayer(p.r) + 1.6 + Math.sin(time * 6) * 0.3;
  arrowM.visible = true; arrowM.position.set(p.x + Math.sin(d) * r, 0.35, p.z + Math.cos(d) * r); arrowM.rotation.set(0, d, 0); arrowM.scale.setScalar(Math.max(1, visPlayer(p.r) * 0.6));
}
function pickArrow() {
  const p = world.player, st = guideStep(), home = inHouse(0, p.x, p.z);
  const door = toWorld(0, HOUSE.w / 2 + 1, 0);
  const toSlot = (i) => { const [x, z] = slotPos(0, i); return home ? [x, z] : door; };
  if (st === 'buy' && world.target?.kind !== 'belt') return [Math.sign(p.x || 1) * (MAP.beltHalfW + 1.5), p.z];
  if (st === 'collect') { const i = p.slots.findIndex((sl) => sl && !sl.walk && sl.acc >= 1); return i >= 0 ? toSlot(i) : null; }
  if (st === 'eat' && world.target?.kind !== 'slot') { const i = edibleSlot(); return i >= 0 ? toSlot(i) : null; }
  if (st || save.days > 2 || save.guide >= 0) return null;
  // de första två dagarna efter guiden: tom sockel + råd med något → pil till bandet
  if (!world.target && p.slots.slice(0, p.open).some((sl) => !sl) && world.belt.some((it) => it.price <= p.money) && !auto && Math.abs(p.x) > MAP.beltHalfW + 4) return [Math.sign(p.x) * (MAP.beltHalfW + 1.5), p.z];
  return null;
}
function updateCamera(dt) {
  const p = world.player, f = camera.aspect < 1 ? Math.min(1.45, 0.7 / camera.aspect) : 1;
  // 1.2: kameran går lite närmare medan man äter
  const h = (19 + visPlayer(p.r) * 3.5) * f * ((world.target?.kind === 'slot' || world.target?.kind === 'raid') && world.eatT > 0 ? 0.82 : 1);
  camH += (h - camH) * Math.min(1, dt * 2); camX += (p.x - camX) * Math.min(1, dt * 6); camZ += (p.z - camZ) * Math.min(1, dt * 6);
  const sx = shake > 0 ? (Math.random() - 0.5) * shake : 0; shake = Math.max(0, shake - dt * 1.5);
  camera.position.set(camX + sx, camH, camZ + camH * 0.75); camera.lookAt(camX + sx, 0, camZ - 1);
  sun.position.set(camX + 18, 40, camZ + 14); sun.target.position.set(camX, 0, camZ);
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

// ================= rutorna =================
const thumbs = {}; let thumbR = null;
function thumb(id) {
  if (thumbs[id]) return thumbs[id];
  const hat = id.startsWith('hat:') ? id.slice(4) : null;
  const S = 160;
  if (!thumbR) {
    thumbR = { rt: new THREE.WebGLRenderTarget(S, S, { samples: 4 }), s: new THREE.Scene(), c: new THREE.PerspectiveCamera(30, 1, 0.1, 50), px: new Uint8Array(S * S * 4), cv: document.createElement('canvas') };
    thumbR.rt.texture.colorSpace = THREE.SRGBColorSpace; thumbR.cv.width = thumbR.cv.height = S;
    thumbR.s.add(new THREE.HemisphereLight(0xffffff, 0x88aa66, 1.6)); const d = new THREE.DirectionalLight(0xffffff, 1.8); d.position.set(3, 6, 5); thumbR.s.add(d);
  }
  const g = hat ? (hatGeo[hat] || (hatGeo[hat] = HAT_MODELS[hat]())) : crGeo[id], h = g.userData.height || 1.5, m = new THREE.Mesh(g, LAM); m.rotation.y = 0.55; thumbR.s.add(m);
  // ramas in efter figurens storlek (höga figurer som trafikljuset (förr Tung Tung) blev pyttesmå med ett fast avstånd)
  const size = Math.max(1.3, Math.hypot(h * 0.5, 1)); thumbR.c.position.set(0, h * 0.5 + size * 0.55, size * 3.6); thumbR.c.lookAt(0, h * 0.5, 0);
  const bg = scene.background; renderer.setRenderTarget(thumbR.rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(thumbR.s, thumbR.c);
  renderer.readRenderTargetPixels(thumbR.rt, 0, 0, S, S, thumbR.px); renderer.setRenderTarget(null); thumbR.s.remove(m); scene.background = bg;
  const x = thumbR.cv.getContext('2d'), img = x.createImageData(S, S);
  for (let y = 0; y < S; y++) img.data.set(thumbR.px.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4);
  x.putImageData(img, 0, 0); thumbs[id] = thumbR.cv.toDataURL(); return thumbs[id];
}
function card(id) {
  const c = CR[id], d = save.dex[id], el = document.createElement('div');
  el.className = 'card' + (d ? '' : ' unk') + (d && !save.seen[id] ? ' new' : '');
  el.innerHTML = `<img src="${thumb(id)}" alt=""><b>${d ? c.name : t('unknown')}</b><span class="rar" style="color:${RARITY[c.rar].col}">${t('rar')[c.rar]}</span><small>${d ? `${t('boughtN', { n: d.n })} · ${t('eatenN', { n: d.eaten })}` : money(c.price) + ' · ' + (c.r * 2).toFixed(1) + ' m'}</small>${d?.gold ? '<i class="gold"></i>' : ''}`;
  return el;
}
const hatIcon = (id) => `<img src="${thumb('hat:' + id)}" alt="">`;
const panelEl = $('#panel');
$('#pclose').addEventListener('click', closePanel);
panelEl.addEventListener('click', (e) => { if (e.target === panelEl) closePanel(); });
function closePanel() { panelEl.hidden = true; curPanel = ''; sfx('click'); }
let curPanel = '';
document.querySelectorAll('[data-panel]').forEach((b) => b.addEventListener('click', () => openPanel(b.dataset.panel)));
$('#btnStreak').addEventListener('click', () => openPanel('daily'));
// 1.2: pengarutan är en knapp till butiken (förr gick trycket igenom till styrspaken)
$('.moneybox').addEventListener('pointerdown', (ev) => ev.stopPropagation());
$('.moneybox').addEventListener('click', () => openPanel('shop', 'pengar'));
// 1.2: köp direkt från ett erbjudande (startpaketet, Dubbel inkomst, Rymdpaketet, passet)
async function buyNow(k, src) {
  if (!canBuy()) { toast('App Store'); return; }
  st8('kopforsok_' + k + '_' + src);
  const r = await iapBuy(k);
  if (r === 'ok') { st8('kop'); st8('kop_' + k); sfx('buy'); applyKop(); reward('<i class="ic ic-gift"></i>', t('bought'), t('prod')[k][0]); if (!panelEl.hidden) openPanel(curPanel); }
}
let bookTab = 0;
function openPanel(name, src) {
  if (curPanel !== name) sfx('open');
  const keep = curPanel === name;
  if (name === 'shop' && !keep) st8('butik_oppnad_' + (src || 'knapp'));
  const body = $('#pbody'), title = $('#ptitle'), p = world.player, top = body.scrollTop; body.innerHTML = ''; panelEl.hidden = false; body.scrollTop = 0; curPanel = name;
  input.hold = false; input.x = input.z = 0;
  guideEvent('panel:' + name);
  if (name === 'friends') { friendsPanel(body, title); if (keep) body.scrollTop = top; else { frSyncT = 8; frSync(true); } }   // öppnad nu: hämta det senaste direkt
  else if (name === 'book') {
    // 1.1: en del per värld, med samlingarna överst (komplett samling = pengar + inkomst för alltid, ibland en hatt)
    title.textContent = t('book');
    body.insertAdjacentHTML('beforeend', `<p class="hint">${t('bookHint', { n: dexCount(), total: CREATURES.length })} · ${t('collBonusNow', { p: Math.round(collBonus() * 100) })}</p>`);
    const inc = incomeOf(p);
    // 1.2: en flik per värld (boken var 18 skärmar lång)
    if (!keep || !bookTab) bookTab = world.world;
    const tabs = document.createElement('div'); tabs.className = 'tabs';
    for (const w of [1, 2]) {
      const all = COLLECTIONS.find((c) => c.id === `w${w}-all`), b = document.createElement('button');
      b.className = 'goo small' + (w === bookTab ? '' : ' alt'); b.textContent = `${t('worldNames')[w]} ${collHave(all)}/${all.ids.length}`;
      b.addEventListener('click', () => { if (bookTab === w) return; bookTab = w; sfx('click'); openPanel('book'); body.scrollTop = 0; });
      tabs.appendChild(b);
    }
    body.appendChild(tabs);
    for (const w of [bookTab]) {
      body.insertAdjacentHTML('beforeend', `<h4>${t('worldNames')[w]}${w === 2 && !save.visited[2] ? ` <span class="ny">${t('newTag')}</span>` : ''}</h4>`);
      const cl = document.createElement('div'); cl.className = 'colls';
      for (const c of COLLECTIONS.filter((x) => x.w === w)) {
        const have = collHave(c), done = collDone(c), got = !!save.colls[c.id], el = document.createElement('div');
        el.className = 'coll' + (got ? ' got' : done ? ' ready' : '');
        const nm = c.rar === 'all' ? t('collAll') : t('rar')[c.rar];
        el.innerHTML = `<b style="color:${c.rar === 'all' ? 'var(--ink)' : RARITY[c.rar].col}">${nm}</b><small>${have}/${c.ids.length}</small>${c.hat ? hatIcon(c.hat) : ''}<i class="bar"><i style="width:${Math.round(have / c.ids.length * 100)}%"></i></i>`;
        if (done && !got) {
          const b = document.createElement('button'); b.className = 'goo small gold'; b.textContent = `${t('claimShort')} ${money(collValue(c, inc))}`;
          b.addEventListener('click', () => { const v = claimColl(c, incomeOf(p)); if (!v) return; p.money += v; applyKop(); st8('samling_' + c.id); sfx('win'); sync(); reward(c.hat ? hatIcon(c.hat) : '<i class="coin" style="width:80px;height:80px"></i>', '+' + money(v), t('collGot', { name: nm, p: Math.round(c.bonus * 100) }) + (c.hat ? ' ' + t('hatGot') : '')); glad('samling'); openPanel('book'); });
          el.appendChild(b);
        } else if (got) el.insertAdjacentHTML('beforeend', `<em>✓ +${Math.round(c.bonus * 100)} %</em>`);
        cl.appendChild(el);
      }
      body.appendChild(cl);
      const grid = document.createElement('div'); grid.className = 'book';
      for (const c of CREATURES) if (c.w === w) grid.appendChild(card(c.id));
      body.appendChild(grid);
    }
    for (const c of CREATURES) if (save.dex[c.id]) save.seen[c.id] = true; persist();
  } else if (name === 'upgrades') {
    title.textContent = t('upgrades');
    const names = { slots: ['upSlots', 'upSlotsD'], luck: ['upLuck', 'upLuckD'], speed: ['upSpeed', 'upSpeedD'], mouth: ['upMouth', 'upMouthD'] };
    // 1.2: billigast först, det som är fullt sist; det man inte har råd med är grått och säger hur mycket som fattas
    const ord = Object.keys(UPGRADES).sort((a, b) => (upLevel(a) >= UPGRADES[a].max) - (upLevel(b) >= UPGRADES[b].max) || upCost(a, upLevel(a)) - upCost(b, upLevel(b)));
    for (const k of ord) {
      const lv = upLevel(k), U = UPGRADES[k], cost = upCost(k, lv), maxed = lv >= U.max, poor = !maxed && p.money < cost;
      const row = document.createElement('div'); row.className = 'row';
      row.innerHTML = `<div class="ri"><i class="ic ic-up"></i></div><div class="rt"><b>${t(names[k][0])}</b><small>${t(names[k][1])}</small><div class="lvdots">${Array.from({ length: U.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div></div>`;
      if (poor) row.querySelector('.rt').insertAdjacentHTML('beforeend', `<small class="need">${t('upNeed', { m: money(Math.ceil(cost - p.money)) })}</small>`);
      const b = document.createElement('button'); b.className = 'goo small' + (maxed ? '' : poor ? ' poor' : ' gold'); b.textContent = maxed ? t('max') : money(cost); b.disabled = maxed;
      b.addEventListener('click', () => {
        if (p.money < cost) { sfx('bump'); toast(t('needMore', { m: money(Math.ceil(cost - p.money)) })); b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 200); return; }
        p.money -= cost; if (k === 'slots') { p.open++; refreshPedestals(); } else { save.up[k]++; world.up = upNow(); }
        sfx('buy'); sync(); openPanel('upgrades');
      });
      row.appendChild(b); body.appendChild(row);
    }
    // 1.2: Dubbel inkomst som en kraft för pengar (köp i appen)
    if (!save.kop.double) {
      const row = document.createElement('div'); row.className = 'row offer';
      row.innerHTML = `<div class="ri"><b style="font:400 30px Modak">2×</b></div><div class="rt"><b>${t('prod').double[0]}</b><small>${t('prod').double[1]} · +${money(incomeOf(p))}${t('perSec')}</small></div>`;
      const b = document.createElement('button'); b.className = 'goo small gold'; b.textContent = priceText('double'); b.addEventListener('click', () => buyNow('double', 'kraft'));
      row.appendChild(b); body.appendChild(row);
    }
  } else if (name === 'skins') {
    title.textContent = t('skins');
    const grid = document.createElement('div'); grid.className = 'skins';
    for (const s of SKINS) {
      const open = skinOpen(s), el = document.createElement('button');
      el.className = 'skin' + (save.skin === s.id ? ' sel' : '') + (open ? '' : ' locked');
      const bg = s.rainbow ? 'linear-gradient(90deg,#ff5a6a,#ffcf3a,#9be24f,#4fc3ff,#9a6bff)' : '#' + s.body.toString(16).padStart(6, '0');
      el.innerHTML = `<div class="sb" style="background:${bg}"></div>${t('skinNames')[s.id]}<br><small>${open ? '' : s.prest ? t('prestT') : s.pass ? t('pass') : s.pack ? t('prod')[s.pack][0] : s.kop ? t('skinShop') : t('skinSize', { m: s.size })}</small>${s.nytt && open ? '' : s.nytt ? ` <span class="ny">${t('newTag')}</span>` : ''}`;
      el.addEventListener('click', () => { if (!open) { if (s.prest) openPanel('worlds'); else if (s.pass) openPanel('missions'); else if (s.kop) openPanel('shop', 'slem'); else sfx('bump'); return; } save.skin = s.id; persist(); setPlayerSkin(); sfx('click'); openPanel('skins'); });
      grid.appendChild(el);
    }
    body.appendChild(grid);
    // hattar (1.1)
    body.insertAdjacentHTML('beforeend', `<h4>${t('hats')}</h4>`);
    const hg = document.createElement('div'); hg.className = 'skins hats';
    for (const h of HATS) {
      const open = hatOpen(h), el = document.createElement('button');
      el.className = 'skin hat' + (save.hat === h.id ? ' sel' : '') + (open ? '' : ' locked');
      el.innerHTML = `<div class="hb">${h.id === 'none' ? '—' : hatIcon(h.id)}</div>${t('hatNames')[h.id]}<br><small>${open ? '' : t('hatHow')[h.how === 'coll' ? h.coll : h.how]}</small>`;
      el.addEventListener('click', () => { if (!open) { if (h.how === 'kop') openPanel('shop', 'hatt'); else if (h.how === 'coll') openPanel('book'); else if (h.how === 'moon') openPanel('worlds'); else sfx('bump'); return; } save.hat = h.id; persist(); setPlayerHat(); sfx('click'); openPanel('skins'); });
      hg.appendChild(el);
    }
    body.appendChild(hg);
    if (save.nytt.hats) { save.nytt.hats = false; persist(); }
  } else if (name === 'worlds') {
    // 1.1 Månbasen: världarna, resan och händelsen
    title.textContent = t('worlds');
    if (save.nytt.worlds) { save.nytt.worlds = false; persist(); }
    const inc = incomeOf(p);
    if (eventOn()) {
      const ev = document.createElement('div'); ev.className = 'event';
      ev.innerHTML = `<b>🚀 ${t('evName')}</b><small>${t('evDesc')}</small>`;
      const row = document.createElement('div'); row.className = 'frbtns';
      const g = document.createElement('button'); g.className = 'goo small gold'; g.textContent = eventGiftReady() ? t('evGift') : t('evGiftDone'); g.disabled = !eventGiftReady();
      g.addEventListener('click', () => { const v = claimEventGift(incomeOf(p)); if (!v) return; p.money += v; sync(); sfx('win'); st8('event_gava'); reward('<i class="ic ic-gift"></i>', '+' + money(v), t('evName')); openPanel('worlds'); });
      const ne = Math.min(EVENT.eatGoal, eventEaten()), q = document.createElement('button'); q.className = 'goo small' + (eventGoalReady() ? ' gold' : ' alt');
      q.textContent = save.ev.goal === today() ? t('evGoalDone') : eventGoalReady() ? t('evGoalClaim') : t('evGoal', { n: ne, m: EVENT.eatGoal }); q.disabled = !eventGoalReady();
      q.addEventListener('click', () => { const v = claimEventGoal(incomeOf(p)); if (!v) return; p.money += v; sync(); sfx('win'); st8('event_uppdrag'); glad('event'); reward('<i class="ic ic-trophy"></i>', '+' + money(v), t('evGoalClaim')); openPanel('worlds'); });
      row.append(g, q); ev.appendChild(row); body.appendChild(ev);
    }
    for (const w of [1, 2]) {
      const open = worldOpen(w), here = world.world === w, all = COLLECTIONS.find((c) => c.id === `w${w}-all`), el = document.createElement('div');
      el.className = 'wcard w' + w + (here ? ' here' : '') + (open ? '' : ' locked');
      el.innerHTML = `<img src="${thumb(w === 2 ? 'ufo' : 'drum')}" alt=""><div class="rt"><b>${t('worldNames')[w]}${w === 2 && !save.visited[2] ? ` <span class="ny">${t('newTag')}</span>` : ''}</b><small>${t('worldDesc')[w]}</small><small>${t('worldFound', { n: collHave(all), total: all.ids.length })}</small></div>`;
      if (here) el.insertAdjacentHTML('beforeend', `<span class="here">${t('youAreHere')}</span>`);
      else if (open) { const b = document.createElement('button'); b.className = 'goo small gold'; b.textContent = t('travel'); b.addEventListener('click', () => travel(w)); el.appendChild(b); }
      else {
        const need = WORLDS[w].gate, k = Math.min(1, save.r * 2 / need);
        el.insertAdjacentHTML('beforeend', `<div class="gate"><i class="ic ic-lock"></i><small>${t('gateSize', { m: need.toFixed(1) })}</small><i class="bar"><i style="width:${Math.round(k * 100)}%"></i></i></div>`);
      }
      body.appendChild(el);
    }
    if (!worldOpen(2) && save.r * 2 >= 2.5 && !save.kop.spacePack) {
      // 1.2: Rymdpaketet som erbjudande när man börjar närma sig Månbasen
      const o = document.createElement('div'); o.className = 'row offer space';
      o.innerHTML = `<div class="ri"><i class="ic ic-rocket"></i></div><div class="rt"><b>${t('prod').spacePack[0]}</b><small>${t('prod').spacePack[1]}</small></div>`;
      const b = document.createElement('button'); b.className = 'goo small gold'; b.textContent = priceText('spacePack'); b.addEventListener('click', () => buyNow('spacePack', 'varldar'));
      o.appendChild(b); body.appendChild(o);
      if (!save.st8space) { save.st8space = 1; st8('erbjudande_visat_space'); }
    } else if (!worldOpen(2)) {
      const b = document.createElement('button'); b.className = 'goo small alt'; b.style.margin = '4px auto'; b.style.display = 'flex'; b.textContent = t('gateShop');
      b.addEventListener('click', () => openPanel('shop', 'varldar')); body.appendChild(b);
    }
    body.insertAdjacentHTML('beforeend', `<p class="hint">${t('worldHint')}</p>`);
    // 1.2 Stora smällen: börja om från 1 m med mer inkomst för alltid
    {
      const pb = Math.round(PREST.bonus * 100), el = document.createElement('div'); el.className = 'wcard prest' + (prestReady() ? ' ready' : ' locked');
      el.innerHTML = `<div class="boom">💥</div><div class="rt"><b>${t('prestT')}</b><small>${t('prestB', { p: pb })}</small>${save.prest ? `<small>${t('prestNow', { n: save.prest, p: pb * save.prest })}</small>` : ''}</div>`;
      if (prestReady()) {
        const b = document.createElement('button'); b.className = 'goo small gold'; b.textContent = t('prestBtn');
        b.addEventListener('click', () => { ask(t('prestT'), t('prestAsk', { p: pb }), () => bigBang()); $('#rwIcon').innerHTML = '<div class="boom big">💥</div>'; $('#rwOk').textContent = t('prestBtn'); $('#rwNo').textContent = t('later'); });
        el.appendChild(b);
      } else {
        const k = Math.min(1, save.r * 2 / PREST.size);
        el.insertAdjacentHTML('beforeend', `<div class="gate"><small>${t('prestNeed', { m: PREST.size.toFixed(1) })}</small><i class="bar"><i style="width:${Math.round(k * 100)}%"></i></i></div>`);
      }
      body.appendChild(el);
    }
  } else if (name === 'missions') {
    title.textContent = t('missions');
    if (save.nytt.missions) { save.nytt.missions = false; persist(); }
    const inc = incomeOf(p), rank = (m) => save.missions[m.id] ? 2 : missionDone(m) ? 0 : 1;
    // 1.2 dagens uppdrag: tre små mål som byts vid midnatt
    dmDay(inc);
    body.insertAdjacentHTML('beforeend', `<h4>${t('dmTitle')}</h4>`);
    for (const m of DM) {
      const now = dmNow(m), need = dmNeed(m), got = !!save.dm.got[m.k], done = dmDone(m), row = document.createElement('div');
      row.className = 'row mis dm' + (got ? ' got' : done ? ' ready' : '');
      const lbl = t('dm')[m.k].replace('{n}', m.k === 'coll' ? money(need) : need), shown = m.k === 'coll' ? `${money(Math.min(now, need))}/${money(need)}` : `${Math.min(now, need)}/${need}`;
      row.innerHTML = `<div class="ri"><i class="ic ic-gift"></i></div><div class="rt"><b>${lbl}</b><small>${shown} · ${t('reward')} ${money(dmValue(m, inc))}</small><i class="bar"><i style="width:${Math.round(Math.min(1, now / need) * 100)}%"></i></i></div>`;
      if (got) row.insertAdjacentHTML('beforeend', '<em class="ok">✓</em>');
      else if (done) {
        const b = document.createElement('button'); b.className = 'goo small gold'; b.textContent = t('claimShort');
        b.addEventListener('click', () => { const v = claimDm(m, incomeOf(p)); if (!v) return; p.money += v; sync(); sfx('win'); st8('dagens_' + m.k); reward('<i class="ic ic-gift"></i>', '+' + money(v), lbl); openPanel('missions'); });
        row.appendChild(b);
      }
      body.appendChild(row);
    }
    body.insertAdjacentHTML('beforeend', `<p class="hint">${t('dmReset')}</p>`);
    // 1.2 slempasset: ett steg per tre uppätna brainrots; gratis belöning på varje steg, dubbelt + Neonslemmet med passet
    {
      const n = passStep(), eaten = dexSum('eaten'), box = document.createElement('div'); box.className = 'pass';
      box.innerHTML = `<h4>${t('pass')} <small>${n}/${PASS.steps}</small></h4><p class="hint">${t('passB')}</p>` +
        (n < PASS.steps ? `<small class="pprog">${t('passProg', { n: eaten % PASS.per, m: PASS.per })}</small><i class="bar"><i style="width:${Math.round((eaten % PASS.per) / PASS.per * 100)}%"></i></i>` : '');
      if (!save.kop.pass) {
        const b = document.createElement('button'); b.className = 'goo small gold'; b.style.margin = '8px auto'; b.style.display = 'flex'; b.textContent = `${t('passBuy')} · ${priceText('pass')}`;
        b.addEventListener('click', () => buyNow('pass', 'pass')); box.appendChild(b);
      }
      const grid = document.createElement('div'); grid.className = 'psteps';
      const from = Math.max(0, Math.min(n - 1, PASS.steps - 6));
      for (let i = 0; i < PASS.steps; i++) {
        const open = i < n, c = document.createElement('div'); c.className = 'pstep' + (open ? ' open' : '') + (i === n ? ' next' : '');
        c.innerHTML = `<b>${i + 1}</b>`;
        const mk = (prem) => {
          const got = (prem ? save.pass.gotP : save.pass.got)[i], v = passValue(i, inc) * (prem ? 2 : 1), el = document.createElement('button');
          el.className = 'pr' + (prem ? ' prem' : '') + (got ? ' got' : open && (!prem || save.kop.pass) ? ' ready' : '');
          el.innerHTML = got ? '✓' : prem && !save.kop.pass ? `🔒 ${money(v)}` : money(v);
          el.addEventListener('click', () => {
            if (prem && !save.kop.pass) return buyNow('pass', 'pass_steg');
            const r = claimPass(i, prem, incomeOf(p)); if (!r) { sfx('bump'); return; }
            p.money += r; sync(); sfx('coin'); st8('pass_steg_' + (i + 1) + (prem ? 'p' : '')); flyCoins(world.player.x, 1, world.player.z, 3); openPanel('missions');
          });
          return el;
        };
        c.append(mk(false), mk(true)); grid.appendChild(c);
        if (i === from) requestAnimationFrame(() => { grid.scrollLeft = c.offsetLeft - grid.offsetLeft - 6; });
      }
      box.appendChild(grid); body.appendChild(box);
    }
    body.insertAdjacentHTML('beforeend', `<h4>${t('missions')}</h4>`);
    for (const m of [...MISSIONS].sort((a, b) => rank(a) - rank(b))) {
      const now = missionNow(m), got = !!save.missions[m.id], done = missionDone(m), row = document.createElement('div');
      row.className = 'row mis' + (got ? ' got' : done ? ' ready' : '');
      const shown = m.k === 'size' ? `${Math.min(now, m.n).toFixed(1)}/${m.n} m` : `${Math.min(Math.floor(now), m.n)}/${m.n}`;
      row.innerHTML = `<div class="ri"><i class="ic ic-trophy"></i></div><div class="rt"><b>${t('mis')[m.k].replace('{n}', m.n)}</b><small>${shown} · ${t('reward')} ${money(missionValue(m, inc))}</small><i class="bar"><i style="width:${Math.round(Math.min(1, now / m.n) * 100)}%"></i></i></div>`;
      if (got) row.insertAdjacentHTML('beforeend', '<em class="ok">✓</em>');
      else if (done) {
        const b = document.createElement('button'); b.className = 'goo small gold'; b.textContent = t('claimShort');
        b.addEventListener('click', () => { const v = claimMission(m, incomeOf(p)); if (!v) return; p.money += v; sync(); sfx('win'); st8('uppdrag_' + m.id); reward('<i class="ic ic-trophy"></i>', '+' + money(v), t('mis')[m.k].replace('{n}', m.n)); glad('uppdrag'); openPanel('missions'); });
        row.appendChild(b);
      }
      body.appendChild(row);
    }
    if (window.Capacitor?.isNativePlatform?.()) { const b = document.createElement('button'); b.className = 'goo small alt'; b.style.margin = '6px auto'; b.style.display = 'flex'; b.textContent = '🏆 Game Center'; b.addEventListener('click', () => showGC()); body.appendChild(b); }
  } else if (name === 'shop') {
    title.textContent = t('shop');
    const inc = incomeOf(p);
    // 1.2: startpaketet först och Dubbel inkomst sedan (det som säljer bäst i liknande spel), sedan det nya; det man redan har sist
    const first = (k) => PRODUCTS[k].once && save.kop[k] ? 9 : k === 'starter' ? 0 : k === 'double' ? 1 : PRODUCTS[k].nytt ? 2 : 3;
    for (const k of Object.keys(PRODUCTS).sort((a, b) => first(a) - first(b))) {
      const pr = PRODUCTS[k], [nm, desc] = t('prod')[k], owned = pr.once && save.kop[k];
      const row = document.createElement('div'); row.className = 'row';
      const icon = k === 'pass' ? '<i class="ic ic-trophy"></i>' : k === 'spacePack' ? '<i class="ic ic-rocket"></i>' : k === 'goldRush' ? '<i class="coin" style="width:40px;height:40px;filter:saturate(1.6)"></i>' : pr.hours ? '<i class="coin" style="width:36px;height:36px"></i>' : k === 'allSkins' ? '<i class="ic ic-skin"></i>' : k === 'double' ? '<b style="font:400 30px Modak">2×</b>' : k === 'luck' ? '<i class="ic ic-up"></i>' : '<i class="ic ic-gift"></i>';
      const extra = (pr.hours || k === 'starter' ? ` · <b>${money(cashFor(k, inc))}</b>` : '') + (k === 'starter' && offerLive() ? `<br><b class="cd" data-cd="1">⏳ ${t('offerLeft', { t: hms(offerLeft()) })}</b>` : '');
      if (k === 'starter' && !owned) row.classList.add('offer');
      row.innerHTML = `<div class="ri">${icon}</div><div class="rt"><b>${nm}${pr.nytt && !owned ? ` <span class="ny">${t('newTag')}</span>` : ''}${pr.tag ? ` <small style="background:var(--brain);color:#fff;border-radius:8px;padding:0 6px">${t('tags')[pr.tag]}</small>` : ''}</b><small>${desc}${extra}</small></div>`;
      const b = document.createElement('button'); b.className = 'goo small' + (owned ? '' : ' gold'); b.textContent = owned ? t('owned') : priceText(k); b.disabled = owned;
      b.addEventListener('click', async () => {
        if (!canBuy()) { toast('App Store'); return; }
        const r = await iapBuy(k);
        if (r === 'ok') { st8('kop'); st8('kop_' + k); sfx('buy'); applyKop(); reward('<i class="ic ic-gift"></i>', t('bought'), nm); openPanel('shop'); }
      });
      row.appendChild(b); body.appendChild(row);
    }
    const rb = document.createElement('button'); rb.className = 'goo small alt'; rb.textContent = t('restore');
    rb.addEventListener('click', async () => { const n = await restore(); if (typeof n === 'number') { sfx('click'); applyKop(); openPanel('shop'); } });
    body.appendChild(rb); body.insertAdjacentHTML('beforeend', `<p class="hint">${t('shopNote')}</p>`);
  } else if (name === 'daily') {
    title.textContent = t('daily');
    const inc = incomeOf(p), grid = document.createElement('div'), cur = save.daily.step % 7, ready = dailyReady(); grid.className = 'daily';
    DAILY.forEach((d, i) => {
      const el = document.createElement('div');
      el.className = 'dcard' + (d.big ? ' big' : '') + (i < cur ? ' done' : '') + (ready && i === cur ? ' now' : '');
      el.innerHTML = `${t('dayN', { n: i + 1 })}<br>${d.box ? '<i class="ic ic-gift"></i>' : '<i class="coin" style="width:30px;height:30px"></i>'}<br>${money(dailyValue(i, inc))}`;
      grid.appendChild(el);
    });
    body.appendChild(grid);
    if (save.streak.n > 0) body.insertAdjacentHTML('beforeend', `<p class="hint"><i class="ic ic-fire" style="width:20px;height:20px"></i> ${t('streakInfo', { n: save.streak.n, p: Math.round(streakBonus() * 100) })}</p>`);
    const b = document.createElement('button'); b.className = 'goo'; b.style.margin = '14px auto 4px'; b.style.display = 'flex';
    b.textContent = ready ? t('claim') : t('claimed'); b.disabled = !ready;
    b.addEventListener('click', () => { const r = claimDaily(inc); if (!r) return; p.money += r.money; sync(); sfx('win'); reward('<i class="coin" style="width:80px;height:80px"></i>', '+' + money(r.money), t('dayN', { n: r.step + 1 })); openPanel('daily'); });
    body.appendChild(b);
  } else if (name === 'settings') {
    title.textContent = t('settings');
    const tog = (lbl, get, set) => {
      const row = document.createElement('div'); row.className = 'row'; row.innerHTML = `<div class="rt"><b>${lbl}</b></div>`;
      const b = document.createElement('button'); b.className = 'goo small' + (get() ? '' : ' alt'); b.textContent = get() ? t('on') : t('off');
      b.addEventListener('click', () => { set(!get()); persist(); sfx('click'); openPanel('settings'); }); row.appendChild(b); body.appendChild(row);
    };
    tog(t('sound'), () => !save.mute, (v) => { save.mute = !v; refreshMusic(); });
    tog(t('music'), () => !save.musicOff, (v) => { save.musicOff = !v; refreshMusic(); });
    tog(t('notif'), () => save.notis.daily, (v) => { save.notis.daily = save.notis.streak = v; });
    const lr = document.createElement('div'); lr.className = 'row langs'; lr.innerHTML = `<div class="rt"><b>${t('lang')}</b></div>`;
    for (const l of LANGS) { const b = document.createElement('button'); b.className = 'goo small' + (l === lang ? '' : ' alt'); b.textContent = LANG_NAMES[l] || l.toUpperCase(); b.lang = l; b.addEventListener('click', () => { setLang(l); sfx('click'); texts(); clearLabels(); openPanel('settings'); }); lr.appendChild(b); }
    body.appendChild(lr);
    const ex = document.createElement('div'); ex.className = 'frbtns';
    const mb = document.createElement('button'); mb.className = 'goo small'; mb.id = 'btnMore'; mb.textContent = '🎮 ' + t('more');
    mb.addEventListener('click', () => { sfx('open'); openPanel('more'); });
    const rb = document.createElement('button'); rb.className = 'goo small gold'; rb.id = 'btnRate'; rb.textContent = t('rate');
    rb.addEventListener('click', () => { sfx('click'); oppnaLank(BETYG_LANK); });   // aldrig Apples ruta från en knapp
    const gd = document.createElement('button'); gd.className = 'goo small alt'; gd.id = 'btnGuide'; gd.textContent = '📖 ' + t('guideAgain');
    gd.addEventListener('click', () => { closePanel(); guideRestart(); });
    ex.append(mb, rb, gd); body.appendChild(ex);
    if (window.Capacitor?.isNativePlatform?.()) { const gb = document.createElement('button'); gb.className = 'goo small alt'; gb.style.margin = '6px auto'; gb.style.display = 'flex'; gb.textContent = '🏆 Game Center'; gb.addEventListener('click', () => showGC()); body.appendChild(gb); }
    body.insertAdjacentHTML('beforeend', `<p class="hint"><a href="privacy.html" target="_blank">${t('privacy')}</a> · ${t('version')} ${VERSION}</p>`);
  } else if (name === 'more') {
    // «Fler spel från 8bitcat» – i spelets egen stil (slemrader). Listan kommer från appar.8bitcat.io (js/flerspel8.js,
    // bara våra spel som är ute, namnen på spelarens land); utan nät den inbyggda listan med ikonerna i flerspel/.
    title.textContent = t('moreGames');
    const list = document.createElement('div'); body.appendChild(list);
    const reserv = flerSpel(lang).map((a) => ({ id: a.id, namn: a.namn, ikon: a.ikon }));
    const rita = (appar) => {
      list.innerHTML = '';
      for (const a of appar) {
        const lank = butikLank(a.id), lokal = `flerspel/${a.id}.jpg`;
        const row = document.createElement('a'); row.className = 'row more'; row.href = lank; row.target = '_blank'; row.rel = 'noopener'; row.dataset.app = a.id;
        row.innerHTML = `<img class="ri" alt=""><div class="rt"><b dir="auto"></b><small>App Store ↗</small></div><span class="goo small gold">${t('get')}</span>`;
        const img = row.querySelector('img'); img.src = a.ikon || lokal; img.onerror = () => { if (!img.src.endsWith(lokal)) img.src = lokal; };
        row.querySelector('b').textContent = a.namn;
        row.addEventListener('click', (e) => { e.preventDefault(); sfx('click'); oppnaLank(lank); });
        list.appendChild(row);
      }
    };
    rita(reserv);
    window.flerspel8?.hamta({ app: 'eatabrainrot', bundle: 'io.eightbitcat.eatabrainrot', reserv }).then((appar) => { if (curPanel === 'more' && appar?.length) rita(appar.filter((a) => String(a.id) !== APP_STORE_ID)); }).catch(() => {});
    const back = document.createElement('button'); back.className = 'goo small alt'; back.style.margin = '6px auto'; back.style.display = 'flex'; back.textContent = t('frBack');
    back.addEventListener('click', () => { sfx('click'); openPanel('settings'); }); body.appendChild(back);
  }
}
// i appen öppnar Capacitor target=_blank utanför appen (App Store); på webben en ny flik
function oppnaLank(u) { if (window.__flerTest) return void window.__flerTest(u); try { window.open(u, '_blank'); } catch { location.href = u; } }
function clearLabels() { for (const el of labelPool.values()) el.remove(); labelPool.clear(); }
function applyKop() { world.player.boost = incomeBoost(); world.up = upNow(); world.gold = goldChance(); setPlayerSkin(); setPlayerHat(); }
let rwYes = null;
function reward(iconHtml, title, text) { $('#rwOk').textContent = t('yay'); $('#rwNo')?.remove(); rwYes = null; $('#rwIcon').innerHTML = iconHtml; $('#rwTitle').textContent = title; $('#rwText').textContent = text || ''; $('#reward').hidden = false; }
$('#rwOk').addEventListener('click', () => { if ($('#rwTitle').textContent.startsWith('+')) flyFromBox(); $('#reward').hidden = true; sfx('click'); const f = rwYes; rwYes = null; $('#rwNo')?.remove(); f?.(); });
function ask(title, text, yes) {
  reward('<i class="ic ic-gift"></i>', title, text); rwYes = yes; $('#rwOk').textContent = t('notifYes');
  const no = document.createElement('button'); no.id = 'rwNo'; no.className = 'goo small alt'; no.textContent = t('notifNo');
  no.addEventListener('click', () => { $('#reward').hidden = true; rwYes = null; no.remove(); if (title === t('notifAskT')) st8('notis_nej'); }); $('#rwOk').after(no);
}
// 15 språk (1.1): en knapptext som inte får plats krymps tills den gör det (tyska «Schleime», polska «SPRZEDAJ» …)
const fit = (el, min = 8) => { el.style.fontSize = ''; let fs = parseFloat(getComputedStyle(el).fontSize); const box = el.parentElement; while (fs > min && el.scrollWidth > box.clientWidth - 14) { fs -= 0.5; el.style.fontSize = fs + 'px'; } };
const texts = () => { document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); }); requestAnimationFrame(() => document.querySelectorAll('.side-btn b').forEach((el) => fit(el))); };

// ================= VÄNNER OCH BYTEN (0.4) =================
// Rutan «Vänner»: vänkoden, lägg till en kompis, bud till dig (BYT!/Nej), dina bud (Ångra) och vännerna. Ett tryck på
// en vän visar hens bas: välj vad du vill ha och vad du ger → Skicka bud (eller bara ge → present). Nätet: friends.js.
let frSel = null, frWant = -1, frGive = -1, frSyncT = 2, frFullT = 0, frDeliverT = 1;
const baseOf = () => world.player.slots.map((s) => s ? { t: s.t, g: s.g ? 1 : 0 } : null);
const crName = (x) => CR[x?.t]?.name || '?';
function frThumb(x, cls = '') {
  if (!x || !CR[x.t]) return `<div class="pick empty ${cls}"><small>—</small></div>`;
  return `<div class="pick ${cls}${x.g ? ' isgold' : ''}"><img src="${thumb(x.t)}" alt=""><small>${x.g ? t('gold') + ' ' : ''}${CR[x.t].name}</small><span class="rar" style="color:${RARITY[CR[x.t].rar].col}">${t('rar')[CR[x.t].rar]}</span></div>`;
}
function frError(e) { toast(e?.message === 'net' ? t('frNet') : /koden/.test(e?.message || '') ? t('frNoCode') : t('frErr')); sfx('bump'); }
function frSync(force) {
  if (!FR.registered()) return;
  FR.sync(baseOf).then((fresh) => {
    if (fresh) sfx('star');
    if (curPanel === 'friends' && (fresh || force) && document.activeElement?.id !== 'frCodeIn') openPanel('friends');
  });
}
// var 30:e s (8 s med rutan öppen); det som kommit i brevlådan går hem till basen en i taget
function friendsTick(dt) {
  frSyncT -= dt; if (frSyncT <= 0) { frSyncT = curPanel === 'friends' ? 8 : 30; if (!document.hidden) frSync(curPanel === 'friends'); }
  frFullT -= dt; frDeliverT -= dt;
  const it = FR.peekQueue(); if (!it || frDeliverT > 0) return;
  frDeliverT = 1.2;
  const r = receive(world, world.player, it.t, it.g); handleEvents();   // step() nollställer händelserna, så läs dem nu
  if (r === 'full') { if (frFullT <= 0) { frFullT = 60; toast(t('frFull', { n: FR.queueLen() })); } return; }
  FR.doneQueue();
  if (r === 'ok') toast(it.varfor === 'tillbaka' ? t('frReturned', { name: crName(it) }) : t('frGot', { name: crName(it), who: it.namn || '?' }));
  sync();
}
function friendsPanel(body, title) {
  const p = world.player;
  title.textContent = t('friends');
  const btn = (txt, cls, fn) => { const b = document.createElement('button'); b.className = 'goo small ' + cls; b.textContent = txt; b.addEventListener('click', fn); return b; };
  if (!FR.registered()) {
    body.insertAdjacentHTML('beforeend', `<p class="hint big">${t('frIntro')}</p><div class="frme"><small>${t('frYouAre')}</small><b>${FR.myName()}</b></div>`);
    const row = document.createElement('div'); row.className = 'frbtns';
    row.append(btn(t('frReroll'), 'alt', () => { save.net.namn = FR.randomName(); persist(); sfx('click'); openPanel('friends'); }),
      btn(t('frStart'), 'gold', async (e) => { e.target.disabled = true; try { await FR.register(); st8('van_borjat'); sfx('win'); if (canAsk()) askOnce(); frSync(true); openPanel('friends'); } catch (err) { e.target.disabled = false; frError(err); } }));
    body.appendChild(row); return;
  }
  // en vän vald: välj byte
  const f = frSel && FR.net.vanner.find((v) => v.kod === frSel);
  if (f) {
    title.textContent = f.namn;
    body.insertAdjacentHTML('beforeend', `<h4>${t('frPickWant')}</h4>`);
    const g1 = document.createElement('div'); g1.className = 'picks';
    const theirs = f.bas.map((x, i) => [x, i]).filter(([x]) => x && CR[x.t]);
    if (!theirs.length) g1.innerHTML = `<p class="hint">${t('frEmptyBase')}</p>`;
    for (const [x, i] of theirs) { const d = document.createElement('div'); d.innerHTML = frThumb(x, frWant === i ? 'sel' : ''); const el = d.firstChild; el.addEventListener('click', () => { frWant = frWant === i ? -1 : i; sfx('click'); openPanel('friends'); }); g1.appendChild(el); }
    body.appendChild(g1);
    body.insertAdjacentHTML('beforeend', `<h4>${t('frPickGive')}</h4>`);
    const g2 = document.createElement('div'); g2.className = 'picks';
    const mine = p.slots.map((s, i) => [s, i]).filter(([s]) => s && !s.walk);
    if (!mine.length) g2.innerHTML = `<p class="hint">${t('frEmptyBase')}</p>`;
    for (const [s, i] of mine) { const d = document.createElement('div'); d.innerHTML = frThumb(s, frGive === i ? 'sel' : ''); const el = d.firstChild; el.addEventListener('click', () => { frGive = frGive === i ? -1 : i; sfx('click'); openPanel('friends'); }); g2.appendChild(el); }
    body.appendChild(g2);
    const row = document.createElement('div'); row.className = 'frbtns';
    row.append(btn(t('frBack'), 'alt', () => { frSel = null; sfx('click'); openPanel('friends'); }));
    const want = frWant >= 0 ? f.bas[frWant] : null, give = frGive >= 0 ? p.slots[frGive] : null;
    if (give && !give.walk) {
      row.append(btn(want ? t('frSend') : t('frGift'), 'gold', async (e) => {
        e.target.disabled = true;
        const ge = { t: give.t, g: give.g ? 1 : 0 };
        try {
          const r = await FR.sendBid(f.kod, ge, want ? { t: want.t, g: want.g ? 1 : 0 } : null, crName(ge), want ? crName(want) : '');
          if (p.slots[frGive] === give) { giveAway(world, p, frGive); handleEvents(); }
          sfx('win'); toast(t(r.present ? 'frGiftSent' : 'frSent', { name: f.namn })); frSel = null; frWant = frGive = -1;
          if (canAsk()) askOnce();
          sync(); frSync(true); openPanel('friends');
        } catch (err) { e.target.disabled = false; frError(err); }
      }));
    }
    body.appendChild(row);
    body.insertAdjacentHTML('beforeend', `<p class="hint">${t('frHint')}</p>`);
    const rm = btn(t('frRemove'), 'alt tiny', async () => { try { await FR.removeFriend(f.kod); frSel = null; frSync(true); openPanel('friends'); } catch (err) { frError(err); } });
    body.appendChild(rm);
    return;
  }
  frSel = null;
  // min kod + lägg till
  const me = document.createElement('div'); me.className = 'frme';
  me.innerHTML = `<small>${t('frCode')} · ${FR.myName()}</small><b class="code">${FR.myCode()}</b>`;
  me.appendChild(btn(t('frShare'), 'alt', async () => {
    const text = t('frShareText', { code: FR.myCode() });
    // regel 9: dela alltid appens riktiga App Store-länk (flerspel8.dela), vänkoden står i texten
    const r = window.flerspel8 ? await window.flerspel8.dela({ id: APP_STORE_ID, text, titel: 'Eat a Brainrot' }) : 'avbruten';
    if (r === 'kopierad') toast(t('frCopied'));
  }));
  body.appendChild(me);
  const add = document.createElement('div'); add.className = 'fradd';
  add.innerHTML = `<input id="frCodeIn" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${t('frAddPh')}">`;
  add.appendChild(btn(t('frAdd'), 'gold', async (e) => {
    const v = $('#frCodeIn').value; if (v.replace(/[^A-Za-z0-9]/g, '').length < 6) { sfx('bump'); return; }
    e.target.disabled = true;
    try { const r = await FR.addFriend(v); st8('van_tillagd'); sfx('win'); toast(t('frAdded', { name: r.van.namn })); if (canAsk()) askOnce(); frSync(true); }
    catch (err) { frError(err); } finally { e.target.disabled = false; }
  }));
  body.appendChild(add);
  // bud till mig
  const inc = FR.incomingBids();
  if (inc.length) body.insertAdjacentHTML('beforeend', `<h4>${t('frIn')}</h4>`);
  for (const b of inc) {
    const row = document.createElement('div'); row.className = 'bid';
    const slot = p.slots.findIndex((s) => s && !s.walk && s.t === b.vill?.t && (s.g ? 1 : 0) === (b.vill?.g ? 1 : 0));
    row.innerHTML = `<b>${t('frOffer', { name: b.franNamn })}</b><div class="swap">${frThumb(b.ge)}<span class="arr">⇄</span>${frThumb(b.vill)}</div><div class="lbls"><small>${t('frYouGet')}</small><small>${t('frYouGive')}</small></div>` +
      (slot < 0 ? `<p class="hint">${t('frMissing', { name: crName(b.vill) })}</p>` : '');
    const r2 = document.createElement('div'); r2.className = 'frbtns';
    r2.append(btn(t('frNo'), 'alt', async (e) => { e.target.disabled = true; try { await FR.answerBid(b.id, false); sfx('click'); frSync(true); } catch (err) { frError(err); } }));
    if (slot >= 0) r2.append(btn(t('frYes'), 'gold', async (e) => {
      e.target.disabled = true;
      const i = p.slots.findIndex((s) => s && !s.walk && s.t === b.vill.t && (s.g ? 1 : 0) === (b.vill.g ? 1 : 0));
      if (i < 0) { frError(); return; }
      try { await FR.answerBid(b.id, true); giveAway(world, p, i); handleEvents(); sfx('win'); toast(t('frDone', { name: crName(b.ge) })); st8('byte_klart'); sync(); frSync(true); }
      catch (err) { e.target.disabled = false; frError(err); }
    }));
    row.appendChild(r2); body.appendChild(row);
  }
  // mina bud
  const out = FR.outgoingBids();
  if (out.length) body.insertAdjacentHTML('beforeend', `<h4>${t('frOut')}</h4>`);
  for (const b of out) {
    const row = document.createElement('div'); row.className = 'bid mine';
    row.innerHTML = `<b>${t('frWaiting', { name: b.tillNamn })}</b><div class="swap">${frThumb(b.ge)}<span class="arr">⇄</span>${frThumb(b.vill)}</div><div class="lbls"><small>${t('frYouGive')}</small><small>${t('frYouGet')}</small></div>`;
    const r2 = document.createElement('div'); r2.className = 'frbtns';
    r2.append(btn(t('frUndo'), 'alt', async (e) => { e.target.disabled = true; try { await FR.cancelBid(b.id); sfx('click'); frSync(true); } catch (err) { frError(err); } }));
    row.appendChild(r2); body.appendChild(row);
  }
  // vännerna
  body.insertAdjacentHTML('beforeend', `<h4>${t('frList')}</h4>`);
  if (!FR.net.vanner.length) body.insertAdjacentHTML('beforeend', `<p class="hint">${FR.net.online || !FR.net.err ? t('frNone') : t('frNet')}</p>`);
  for (const v of FR.net.vanner) {
    const row = document.createElement('div'); row.className = 'row friend';
    const n = v.bas.filter((x) => x && CR[x.t]).length;
    row.innerHTML = `<div class="ri"><i class="dot${v.inne ? ' on' : ''}"></i></div><div class="rt"><b>${v.namn}</b><small>${v.inne ? t('frOnline') + ' · ' : ''}${t('frCount', { n })}</small></div>`;
    row.appendChild(btn(t('frTrade'), 'gold', () => { frSel = v.kod; frWant = frGive = -1; sfx('click'); openPanel('friends'); }));
    body.appendChild(row);
  }
}

// ================= GÅ OCH ÄT =================
// En knapp som syns när det finns något i basen man kan äta: slemmet går själv hem till sockeln (in genom ingången),
// sedan håller man ÄT. Styr man själv slutar autopiloten.
let auto = false;
const edibleSlot = () => { const p = world.player; let bi = -1, bd = 1e9; p.slots.forEach((s, i) => { if (!s || s.walk || i >= p.open || !canEat(p.r, CR[s.t])) return; const [x, z] = slotPos(0, i), d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; bi = i; } }); return bi; };
$('#btnGo').addEventListener('pointerdown', (ev) => ev.stopPropagation());
$('#btnGo').addEventListener('click', () => { unlock(); sfx('click'); auto = true; });
function autoInput() {
  const p = world.player, i = edibleSlot();
  if (i < 0 || (world.target?.kind === 'slot' && world.target.i === i)) { auto = false; return null; }
  const [sx, sz] = slotPos(0, i), go = (x, z) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 1; return { x: dx / d, z: dz / d }; };
  if (inHouse(0, p.x, p.z)) return go(sx, sz);
  const [ex] = toWorld(0, HOUSE.w / 2 - 1, 0);   // precis innanför dörren
  return go(ex, 0);   // först in genom dörren, sedan (i huset) till sockeln
}
function updateGo() {
  const tg = world.target, show = edibleSlot() >= 0 && !(tg?.kind === 'slot' && canEat(world.player.r, tg.c)) && !auto;
  $('#btnGo').hidden = !show;
}

// ================= loopen =================
let last = performance.now(), hudT = 0, syncT = 0, speed = Q.has('fast') ? 4 : 1;
function frame(now) {
  requestAnimationFrame(frame);
  const rdt = Math.min(0.05, (now - last) / 1000); last = now;
  const [kx, kz, kh] = keyInput();
  let inp = { x: input.x + kx, z: input.z + kz, act: input.act, hold: input.hold || kh, sell: input.sell, merge: input.merge };
  input.act = false; input.sell = false; input.merge = false;
  if (inp.sell && world.target?.kind === 'slot') soldCopy = { t: world.target.s.t, g: world.target.s.g };
  if (lastSold && now > lastSold.until) { lastSold = null; $('#btnUndo').hidden = true; }
  guideCheap(rdt);
  if (auto) { if (Math.hypot(inp.x, inp.z) > 0.2 || !panelEl.hidden) auto = false; else { const a = autoInput(); if (a) { inp.x = a.x; inp.z = a.z; } } }
  if (Q.has('bot')) inp = botInput();
  for (let i = 0; i < speed; i++) { step(world, rdt, inp); handleEvents(); inp.act = false; }
  arrowTo = pickArrow();
  draw(rdt, now / 1000); updateCamera(rdt);
  hudT -= rdt; if (hudT <= 0) { hudT = 0.1; updateHud(); }
  updateMoney(rdt); guideTick();
  updateAction(); updateLabels(); updateGo();
  if (toastT > 0) { toastT -= rdt; if (toastT <= 0) { $('#toast').classList.remove('on'); if (toastQ.length) setTimeout(nextToast, 150); } }
  syncT -= rdt; if (syncT <= 0) { syncT = 4; sync(); }
  friendsTick(rdt);
  renderer.render(scene, camera);
}
// 1.2 guiden: står spelaren vid bandet utan något den har råd med på väg, läggs en billig brainrot strax uppströms
let cheapT = 0;
function guideCheap(dt) {
  cheapT -= dt; if (cheapT > 0 || guideStep() !== 'buy') return;
  const p = world.player; if (Math.abs(p.x) > MAP.beltHalfW + 7) return;
  cheapT = 6;
  if (world.belt.some((it) => it.price <= p.money && it.z < p.z + 1 && it.z > p.z - 12)) return;
  spawnNear(world, p.z - K.BELT_SPEED * 2);
}
// test: ?bot – en enkel bot köper, går hem, hämtar och äter (för skärmbilder)
function botInput() {
  const p = world.player, tg = world.target, go = (x, z) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 1; return { x: dx / d, z: dz / d }; };
  if (tg?.kind === 'belt' && p.money >= tg.item.price && p.slots.slice(0, p.open).some((s) => !s)) return { x: 0, z: 0, act: true };
  const owned = p.slots.filter((s) => s && !s.walk).length;
  const edible = p.slots.findIndex((s) => s && !s.walk && canEat(p.r, CR[s.t]));
  // hem genom ingången (boten har ingen vägplanering)
  const home = (x, z) => inHouse(0, p.x, p.z) ? go(x, z) : Math.abs(p.z) > 2 ? go(toWorld(0, HOUSE.w / 2 + 2, 0)[0], 0) : go(x, z);
  if (edible >= 0 && owned >= 3) {
    if (tg?.kind === 'slot' && tg.i === edible) return { x: 0, z: 0, hold: true };
    const [x, z] = slotPos(0, edible); return home(x, z);
  }
  const it = world.belt.filter((b) => b.price <= p.money && b.z < p.z + 2 && b.z > p.z - 30).sort((a, b) => b.z - a.z)[0];
  if (it && p.slots.slice(0, p.open).some((s) => !s)) return go(it.x + 1.8, it.z + 1.5);
  const i = p.slots.reduce((bi, s, k) => s && !s.walk && s.acc >= 1 && (bi < 0 || s.acc > p.slots[bi].acc) ? k : bi, -1);
  if (i >= 0 && p.slots[i].acc > 5) { const [x, z] = slotPos(0, i); return home(x, z); }
  return go(MAP.beltHalfW + 1.5, 0);
}

// ================= start =================
texts();
buildWorldOnce();
function buildWorldOnce() { if (!worldOpen(save.world)) save.world = 1; buildWorld(save.world); buildRings(); startWorld(); }
lastEdible = CREATURES.filter((c) => canEat(world.player.r, c)).length;
// pengar medan man var borta
if (save.lastSeen > 0) {
  const away = (Date.now() - save.lastSeen) / 1000;
  if (away > 60) {
    const earned = Math.round(incomeOf(world.player) * Math.min(away, K.OFFLINE_MAX) * K.OFFLINE_SHARE);
    if (earned >= 1) {
      world.player.money += earned; sync();
      setTimeout(() => {
        sfx('win');
        // 1.2: utan Dubbel inkomst visas vad man hade fått med den, med en knapp direkt till köpet
        if (!save.kop.double && save.days >= 2 && !Q.has('bot')) {
          ask('+' + money(earned), t('away') + ' ' + t('awayT') + '\n' + t('awayDouble', { m: money(earned * 2) }), () => buyNow('double', 'borta'));
          $('#rwIcon').innerHTML = '<i class="coin" style="width:80px;height:80px"></i>'; $('#rwOk').textContent = `2× · ${priceText('double')}`; $('#rwNo').textContent = t('yay');
          st8('erbjudande_visat_dubbel');
        } else reward('<i class="coin" style="width:80px;height:80px"></i>', '+' + money(earned), t('away') + ' ' + t('awayT'));
      }, 900);
    }
  }
}
newsCheck(true);
startGuide({ world: () => world, save, persist, t, sfx, st8, toast: (m) => toast(m), isNew: () => save.tut < 3 && dexCount() === 0,
  money, holding: () => input.hold && world.eatT > 0, minUp: () => Math.min(...Object.keys(UPGRADES).filter((k) => upLevel(k) < UPGRADES[k].max).map((k) => upCost(k, upLevel(k))), 1e15),
  busy: () => !panelEl.hidden || !$('#reward').hidden || !$('#boot').classList.contains('gone'),
  gift: (v) => { world.player.money += v; sfx('coin'); toast(t('gGift')); sync(); } });
// «Nytt i 1.1» en gång för den som spelade 1.0 (nya spelare får guiden i stället, och märkena på knapparna)
if (!save.news11) {
  const old = save.tut >= 3 || dexCount() > 0; save.news11 = true; persist();
  // väntar tills ingen annan ruta är öppen (pengar medan du var borta, en panel), annars skriver den över dem
  const showNews = () => {
    if (!$('#reward').hidden || !panelEl.hidden || guideActive()) return setTimeout(showNews, 700);
    ask(t('newsT'), t('newsB'), () => openPanel('worlds')); $('#rwIcon').innerHTML = `<img src="${thumb('ufo')}" alt="">`; $('#rwOk').textContent = t('newsGo'); $('#rwNo').textContent = t('later');
  };
  if (old && !Q.has('bot')) setTimeout(showNews, 1500);
}
startGC(() => ({ r: save.r, book: dexCount(), done: MISSIONS.filter(missionDone).map((m) => m.id) }));
if (markStreak() && save.streak.n > 1) setTimeout(() => toast(t('streakInfo', { n: save.streak.n, p: Math.round(streakBonus() * 100) })), 2200);
try { globalThis.stats8?.start('eatabrainrot', { version: VERSION, befintlig: save.firstDay !== '' && (save.days > 1 || save.tut > 0 || dexCount() > 0) && !localStorage.getItem('stats8:eatabrainrot:id'), forsta: save.firstDay || undefined }); } catch { /* ok */ }
startNotify((d) => { st8('notis_oppnad'); if (d?.open && d.open !== 'play') openPanel(d.open); });
startShop((k) => { if (k) st8('kop'); applyKop(); if (!panelEl.hidden && $('#ptitle').textContent === t('shop')) openPanel('shop'); });
document.addEventListener('visibilitychange', () => { if (document.hidden) sync(); });
addEventListener('pagehide', sync);
camX = world.player.x; camZ = world.player.z;
requestAnimationFrame(frame);
(document.fonts?.ready || Promise.resolve()).then(() => { texts(); setTimeout(() => $('#boot').classList.add('gone'), 400); });
addEventListener('resize', () => setTimeout(texts, 100));
window.__eab = { get world() { return world; }, save, openPanel, handleEvents, sync, FR, setSpeed: (s) => { speed = s; }, slotPos };

// appen har startat: godkänn paketet och leta efter ett nyare (självuppdatering)
startaAppuppdatering();
