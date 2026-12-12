// Eat a Brainrot – grafik, styrning, menyer. Logiken ligger i game.js, modellerna i models.js.
import * as THREE from 'three';
import { CREATURES, CR, PROPS, WORLDS, levelDef, LEVEL_COUNT, LEVELS_PER_WORLD, UPGRADES, upCost, SKINS } from './data.js';
import { createGame, step, standings, sizeM } from './game.js';
import { CREATURE_MODELS, PROP_MODELS, makeChomp, toonGradient, outlineMaterial } from './models.js';
import { save, persist, finishLevel, addDex, dexCount, unseenDex, skinOpen, curSkin, PRODUCTS, coinMul, dailyReady, claimDaily, DAILY, streakBonus, markStreak, levelOpen, totalStars } from './save.js';
import { t, num, lang, setLang, LANGS } from './i18n.js';
import { sfx, unlock, playMusic, refreshMusic } from './audio.js';
import { buy, restore, priceText, canBuy, startShop } from './shop.js';
import { VERSION } from './config.js';
import { startNotify, askOnce, canAsk, schedule } from './notify.js';

const $ = (s) => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const PI = Math.PI;

// ================= grafik =================
const renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('shot') });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 800);
scene.add(new THREE.HemisphereLight(0xffffff, 0x7a9a6a, 1.35));
const sun = new THREE.DirectionalLight(0xffffff, 1.7); sun.position.set(0.5, 1, 0.7); scene.add(sun);

const GRAD = toonGradient();
const crMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: GRAD });
const OUT = outlineMaterial(0.035);
const WHITE = new THREE.Color(1, 1, 1), GOLDC = new THREE.Color(1.35, 1.0, 0.25);
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), E3 = new THREE.Euler(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();

// brainrots: en instansierad mesh per sort (+ kontur som delar matriserna)
const CAP = 160;
const crGeo = {}, crView = [];
for (const c of CREATURES) {
  const g = CREATURE_MODELS[c.id](); crGeo[c.id] = g;
  const m = new THREE.InstancedMesh(g, crMat, CAP), o = new THREE.InstancedMesh(g, OUT, CAP);
  o.instanceMatrix = m.instanceMatrix; m.setColorAt(0, WHITE);
  m.frustumCulled = o.frustumCulled = false; m.count = o.count = 0; scene.add(m, o);
  crView.push({ m, o, n: 0 });
}
const prGeo = {}; for (const p of PROPS) prGeo[p.id] = PROP_MODELS[p.id]();
let prView = [];

// skuggfläckar under allt
const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.6, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const shMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: shadowTex, color: 0x2b1240, transparent: true, opacity: 0.3, depthWrite: false }), 1400);
shMesh.frustumCulled = false; shMesh.renderOrder = 1; scene.add(shMesh);

// smulor när något äts
const PCAP = 400, parts = [];
const pMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 0), new THREE.MeshToonMaterial({ gradientMap: GRAD }), PCAP);
pMesh.setColorAt(0, WHITE); pMesh.frustumCulled = false; scene.add(pMesh);
const crumbCols = { toast: [0xf2c36b, 0x5cc94a], snail: [0xff3b5c, 0xc7e35a], cup: [0xfafafa, 0x7a4a2a], banana: [0xffe14d, 0x26263a], brocco: [0x2f8f3a, 0x8fd05a], pizza: [0xffcf4a, 0xd8343a], giraffe: [0xffd84a, 0xff8fb0], lion: [0xff9a2a, 0xf2f4f8], cactus: [0x4caf50, 0xff5aa0], sofa: [0xd8434a, 0x5ccf6a], fridge: [0xeef3f6, 0x4a4a55], bus: [0x3f7fe0, 0xffd84a], tower: [0xf3ead2, 0x3f9f4f], volcano: [0xff6a1a, 0x9a4adf] };
function burst(x, y, z, r, cols, n = 10) {
  for (let i = 0; i < n; i++) {
    if (parts.length >= PCAP) parts.shift();
    const a = Math.random() * PI * 2, s = (2 + Math.random() * 3) * Math.sqrt(r);
    parts.push({ x, y, z, vx: Math.cos(a) * s, vy: 3 + Math.random() * 4 * Math.sqrt(r), vz: Math.sin(a) * s, life: 0.7 + Math.random() * 0.3, s: r * (0.15 + Math.random() * 0.15), c: new THREE.Color(cols[i % cols.length]) });
  }
}

// värld
const hex = (c) => '#' + c.toString(16).padStart(6, '0');
function groundTex(W) {   // klippta ränder + små tuvor, upprepas över marken
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = hex(W.ground); x.fillRect(0, 0, 256, 256);
  x.fillStyle = hex(W.ground2); x.fillRect(0, 0, 256, 128);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  x.strokeStyle = 'rgba(0,0,0,.10)'; x.lineWidth = 3; x.lineCap = 'round';
  for (let i = 0; i < 40; i++) { const px = rnd() * 256, py = rnd() * 256; x.beginPath(); x.moveTo(px - 4, py - 6); x.lineTo(px, py); x.lineTo(px + 4, py - 6); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 18; i++) { x.beginPath(); x.arc(rnd() * 256, rnd() * 256, 2 + rnd() * 3, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let worldGroup = null;
function buildWorld(L) {
  if (worldGroup) { scene.remove(worldGroup); worldGroup.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
  const W = WORLDS[L.world], g = new THREE.Group(); worldGroup = g; scene.add(g);
  const mat = (c) => new THREE.MeshToonMaterial({ color: c, gradientMap: GRAD });
  const gm = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: GRAD, map: groundTex(W) });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(L.R + 0.6, 96).rotateX(-PI / 2), gm); g.add(ground);
  gm.map.repeat.set((L.R + 0.6) / 4, (L.R + 0.6) / 4);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(L.R + 0.9, 0.7, 8, 120).rotateX(PI / 2), mat(0xfff1d0)); rim.position.y = 0.05; g.add(rim);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000).rotateX(-PI / 2), mat(W.edge)); water.position.y = -0.4; g.add(water);
  // vågkrusningar i vattnet
  for (let i = 0; i < 60; i++) { const a = Math.random() * PI * 2, d = L.R + 4 + Math.random() * 60; const w = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 1.6, 2, 6).rotateZ(PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); w.position.set(Math.cos(a) * d, -0.35, Math.sin(a) * d); w.rotation.y = a + PI / 2; g.add(w); }
  scene.background = new THREE.Color(W.sky);
  scene.fog = new THREE.Fog(W.sky, 60, 220);
}
function buildProps(game) {
  for (const v of prView) { scene.remove(v.m, v.o); v.m.dispose(); v.o.dispose(); }
  prView = PROPS.map((p) => {
    const n = Math.max(1, game.ents.filter((e) => e.kind === 'prop' && e.type === p.id).length);
    const m = new THREE.InstancedMesh(prGeo[p.id], crMat, n), o = new THREE.InstancedMesh(prGeo[p.id], OUT, n);
    o.instanceMatrix = m.instanceMatrix; m.frustumCulled = o.frustumCulled = false; m.count = o.count = 0; scene.add(m, o); return { m, o, n: 0, cap: n };
  });
}

// slemmen (spelaren + rivalerna)
let views = [];
function buildEaters(game) {
  for (const v of views) { scene.remove(v.g); v.label?.remove(); }
  views = game.eaters.map((e) => {
    const g = makeChomp(e.color, GRAD);
    const ob = new THREE.Mesh(g.userData.body.geometry, OUT); ob.position.copy(g.userData.body.position); ob.scale.copy(g.userData.body.scale); g.add(ob);
    scene.add(g);
    let label = null;
    if (e.bot) { label = document.createElement('div'); label.className = 'lab'; label.textContent = e.name; $('#labels').appendChild(label); }
    return { e, g, label, rot: e.dir };
  });
}

// ================= tillstånd =================
let state = 'boot', game = null, attract = null, gulps = [], shake = 0, camH = 12, camX = 0, camZ = 0, lastStars = 0, seenThisRound = new Set(), lowWarned = false;
const input = { x: 0, z: 0, dash: false }, keys = new Set();

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

// ================= styrning =================
const joy = $('#joy'), knob = $('#knob'); let joyId = null, jx0 = 0, jy0 = 0;
$('#c').addEventListener('pointerdown', (ev) => {
  unlock();
  if (state !== 'play' || joyId !== null) return;
  joyId = ev.pointerId; jx0 = ev.clientX; jy0 = ev.clientY;
  joy.style.left = jx0 + 'px'; joy.style.top = jy0 + 'px'; joy.hidden = false; knob.style.transform = '';
});
addEventListener('pointermove', (ev) => {
  if (ev.pointerId !== joyId) return;
  let dx = ev.clientX - jx0, dy = ev.clientY - jy0; const d = Math.hypot(dx, dy), R = 50;
  if (d > R) { dx *= R / d; dy *= R / d; }
  knob.style.transform = `translate(${dx}px, ${dy}px)`;
  const k = Math.min(1, d / 18); input.x = d ? dx / Math.max(d, 1) * k : 0; input.z = d ? dy / Math.max(d, 1) * k : 0;
});
const joyEnd = (ev) => { if (ev.pointerId !== joyId) return; joyId = null; joy.hidden = true; input.x = input.z = 0; };
addEventListener('pointerup', joyEnd); addEventListener('pointercancel', joyEnd);
addEventListener('keydown', (ev) => {
  keys.add(ev.code); unlock();
  if (ev.code === 'Space' && state === 'play') { input.dash = true; ev.preventDefault(); }
  if (ev.code === 'Escape' && state === 'play') pauseGame();
  if ((ev.code === 'Enter') && state === 'menu') startRound(save.sel);
});
addEventListener('keyup', (ev) => keys.delete(ev.code));
const burpBtn = $('#btnBurp');
burpBtn.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); input.dash = true; });
function keyInput() {
  let x = 0, z = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) x--; if (keys.has('KeyD') || keys.has('ArrowRight')) x++;
  if (keys.has('KeyW') || keys.has('ArrowUp')) z--; if (keys.has('KeyS') || keys.has('ArrowDown')) z++;
  return [x, z];
}

// ================= rundan =================
function startRound(n) {
  if (!levelOpen(n)) return;
  unlock(); sfx('click');
  save.sel = n; persist();
  const skin = curSkin();
  game = createGame({ level: n, up: save.up, name: t('you'), color: skin.body });
  game.player.rainbow = !!skin.rainbow;
  attract = null;
  buildWorld(game.L); buildProps(game); buildEaters(game);
  gulps = []; parts.length = 0; seenThisRound = new Set(); lastStars = 0; lowWarned = false;
  camX = game.player.x; camZ = game.player.z; camH = 8;
  const S = game.L.stars; document.querySelectorAll('#sizebar .track .star').forEach((s, i) => { s.style.left = (S[i] / S[2] * 100) + '%'; s.classList.remove('on'); });
  show('play'); toast(t('go')); playMusic('game');
  if (Q.has('bot')) Object.assign(game.player, { bot: true, skill: +(Q.get('bot') || 0.8) });   // test: boten spelar
}
function show(s) {
  state = s;
  $('#menu').hidden = s !== 'menu';
  $('#hud').hidden = burpBtn.hidden = !(s === 'play' || s === 'pause');
  $('#result').hidden = s !== 'result';
  $('#pause').hidden = s !== 'pause';
  if (s !== 'play') { joy.hidden = true; joyId = null; input.x = input.z = 0; }
  $('#labels').hidden = s !== 'play' && s !== 'pause';
}
function pauseGame() { if (state === 'play') { show('pause'); sfx('open'); } }
$('#btnPause').addEventListener('click', pauseGame);
$('#pResume').addEventListener('click', () => { sfx('click'); show('play'); });
$('#pQuit').addEventListener('click', () => { sfx('click'); toMenu(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });

let toastT = 0;
function toast(s) { const el = $('#toast'); el.textContent = s; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); toastT = 1.3; }
function floater(x, y, z, text, cls = '') {
  P3.set(x, y, z).project(camera); if (P3.z > 1) return;
  const el = document.createElement('div'); el.className = 'fl ' + cls; el.textContent = text;
  el.style.left = ((P3.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - P3.y) / 2 * innerHeight) + 'px';
  $('#floaters').appendChild(el); setTimeout(() => el.remove(), 900);
}

function handleEvents(g) {
  const p = g.player;
  for (const ev of g.events) {
    if (ev.type === 'eat') {
      const e = ev.ent, k = e.r / p.r;
      sfx(k > 0.5 ? 'gulp' : 'chomp', Math.max(0.5, e.r)); gulps.push({ ent: e, by: p, t: 0 });
      burst(e.x, e.r * 0.6, e.z, e.r, e.kind === 'cr' ? crumbCols[e.type] : [0xfff6e0, 0x9be24f], e.kind === 'cr' ? 10 : 5);
      if (ev.coins >= 3 || e.gold) floater(e.x, e.r + 0.5, e.z, '+' + ev.coins * coinMul(), e.gold ? 'big' : '');
      if (e.gold) { sfx('gold'); toast(t('goldBrainrot')); }
      else if (e.kind === 'cr' && !save.dex[e.type]?.n && !seenThisRound.has(e.type)) { seenThisRound.add(e.type); toast(t('newBrainrot')); sfx('star'); }
      if (e.kind === 'cr') seenThisRound.add(e.type);
    } else if (ev.type === 'botEat') {
      gulps.push({ ent: ev.ent, by: ev.who, t: 0 });
      if (Math.hypot(ev.ent.x - p.x, ev.ent.z - p.z) < 20) burst(ev.ent.x, ev.ent.r * 0.6, ev.ent.z, ev.ent.r, ev.ent.kind === 'cr' ? crumbCols[ev.ent.type] : [0xfff6e0], 5);
    } else if (ev.type === 'bump') { sfx('bump'); shake = 0.4; floater(p.x, p.r * 2, p.z, t('bumped'), 'bad'); }
    else if (ev.type === 'eatEater') {
      burst(ev.victim.x, ev.victim.r, ev.victim.z, ev.victim.r, [ev.victim.color, 0xffffff], 16);
      if (ev.victim === p) { sfx('eaten'); shake = 0.7; toast(t('eaten', { name: ev.who.name })); }
      else if (ev.who === p) { sfx('gulp', 1.5); shake = 0.3; floater(p.x, p.r * 2.2, p.z, 'YUM!', 'big'); }
    } else if (ev.type === 'dash') sfx('burp');
    else if (ev.type === 'end') endRound();
  }
}

function endRound() {
  const g = game, st = standings(g), place = st.indexOf(g.player) + 1, m = sizeM(g.player.r), L = g.L;
  const stars = L.stars.filter((x) => m >= x).length;
  const bonus = [60, 30, 15][place - 1] || 0;
  const coins = (g.coins + bonus) * coinMul();
  save.coins += coins;
  const fresh = addDex(g.eaten, g.golden);
  const { unlocked } = finishLevel(L.n, stars, m, place === 1);
  markStreak();
  show('result'); playMusic('menu');
  sfx(place === 1 || stars > 0 ? 'win' : 'lose');
  $('#rPlace').textContent = t('place')[place - 1] || '#' + place;
  $('#rSize').textContent = m + ' m';
  $('#rCoins').textContent = '+' + num(coins);
  document.querySelectorAll('#rStars .star').forEach((s, i) => { s.classList.toggle('on', i < stars); s.style.animationDelay = (0.3 + i * 0.35) + 's'; });
  [0, 1, 2].forEach((i) => i < stars && setTimeout(() => sfx('star'), 300 + i * 350));
  const rn = $('#rNew'); rn.innerHTML = '';
  for (const f of fresh.slice(0, 4)) { const [id, gold] = f.split(':'); rn.appendChild(card(id, true, !!gold)); }
  const next = L.n + 1;
  $('#rNext').hidden = !(next <= LEVEL_COUNT && levelOpen(next));
  if (unlocked) setTimeout(() => toast(t('unlocked', { n: next })), 900);
  // notisfrågan efter första framgången: egen ruta först, sedan Apples
  if (stars >= 1 && canAsk()) setTimeout(() => ask(t('notifAskT'), t('notifAskB'), () => askOnce()), 2600);
  updateMenu();
}
$('#rHome').addEventListener('click', () => { sfx('click'); toMenu(); });
$('#rRetry').addEventListener('click', () => startRound(game.L.n));
$('#rNext').addEventListener('click', () => startRound(Math.min(LEVEL_COUNT, game.L.n + 1)));

// ================= startskärmen =================
function toMenu() {
  game = null;
  const n = save.sel;
  attract = createGame({ level: n, seed: 42 + n, color: curSkin().body });
  Object.assign(attract.player, { bot: true, skill: 0.55 });
  attract.player.rainbow = !!curSkin().rainbow;
  buildWorld(attract.L); buildProps(attract); buildEaters(attract);
  for (const v of views) v.label?.remove();
  gulps = []; parts.length = 0; camX = attract.player.x; camZ = attract.player.z;
  show('menu'); updateMenu(); playMusic('menu');
}
function updateMenu() {
  $('#menuCoins').textContent = num(save.coins);
  $('#streakN').textContent = save.streak.n; $('#btnStreak').hidden = save.streak.n < 1;
  $('#dailyBadge').hidden = !dailyReady();
  $('#bookBadge').hidden = !unseenDex();
  $('#upBadge').hidden = !Object.keys(UPGRADES).some((k) => save.up[k] < UPGRADES[k].max && save.coins >= upCost(k, save.up[k]));
  const n = save.sel, L = levelDef(n);
  $('#lvlName').textContent = t('level', { n }) + ' · ' + t('worlds')[L.world];
  $('#lvlStars').innerHTML = [0, 1, 2].map((i) => `<span class="star${i < (save.stars[n] || 0) ? ' on' : ''}"></span>`).join('');
  $('#lvlPrev').disabled = n <= 1; $('#lvlNext').disabled = n >= LEVEL_COUNT || !levelOpen(n + 1);
  // nästa mål: första stjärnan som saknas från den högsta öppna banan och bakåt
  let goal = null;
  for (let k = 1; k <= Math.min(save.level, LEVEL_COUNT); k++) { const s = save.stars[k] || 0; if (s < 3) { goal = { n: k, m: levelDef(k).stars[s] }; if (k === save.level) break; } }
  const cur = save.level <= LEVEL_COUNT && (save.stars[save.level] || 0) < 1 ? { n: save.level, m: levelDef(save.level).stars[0] } : goal;
  $('#goalLine').innerHTML = cur ? t('goalStar', { m: cur.m, n: cur.n }) : t('goalAll');
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
}
$('#btnPlay').addEventListener('click', () => startRound(save.sel));
$('#lvlPrev').addEventListener('click', () => { if (save.sel > 1) { save.sel--; persist(); sfx('click'); toMenu(); } });
$('#lvlNext').addEventListener('click', () => { if (save.sel < LEVEL_COUNT && levelOpen(save.sel + 1)) { save.sel++; persist(); sfx('click'); toMenu(); } });
document.querySelectorAll('[data-panel]').forEach((b) => b.addEventListener('click', () => openPanel(b.dataset.panel)));
$('#btnCoins').addEventListener('click', () => openPanel('shop'));
$('#btnStreak').addEventListener('click', () => openPanel('daily'));

// ================= rutorna =================
const thumbs = {};
let thumbR = null;
function thumb(id) {
  if (thumbs[id]) return thumbs[id];
  // ritas i spelets egen WebGL-kontext till en bildbuffert (iPhone tål få kontexter)
  const S = 160;
  if (!thumbR) {
    thumbR = { rt: new THREE.WebGLRenderTarget(S, S, { samples: 4 }), s: new THREE.Scene(), c: new THREE.PerspectiveCamera(30, 1, 0.1, 50), px: new Uint8Array(S * S * 4), cv: document.createElement('canvas') };
    thumbR.rt.texture.colorSpace = THREE.SRGBColorSpace; thumbR.cv.width = thumbR.cv.height = S;
    thumbR.s.add(new THREE.HemisphereLight(0xffffff, 0x88aa66, 1.4)); const d = new THREE.DirectionalLight(0xffffff, 1.8); d.position.set(3, 6, 5); thumbR.s.add(d);
  }
  const g = crGeo[id], h = g.userData.height || 1.5, m = new THREE.Mesh(g, crMat), o = new THREE.Mesh(g, OUT);
  m.rotation.y = o.rotation.y = 0.55; thumbR.s.add(m, o);
  const size = Math.max(2.2, h * 1.1); thumbR.c.position.set(0, h * 0.55 + size * 0.5, size * 2.1); thumbR.c.lookAt(0, h * 0.45, 0);
  const prevBg = scene.background; renderer.setRenderTarget(thumbR.rt); renderer.setClearColor(0x000000, 0); renderer.clear();
  renderer.render(thumbR.s, thumbR.c); renderer.readRenderTargetPixels(thumbR.rt, 0, 0, S, S, thumbR.px); renderer.setRenderTarget(null); scene.background = prevBg;
  thumbR.s.remove(m, o);
  const x = thumbR.cv.getContext('2d'), img = x.createImageData(S, S);
  for (let y = 0; y < S; y++) img.data.set(thumbR.px.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4);   // vänd: WebGL läser nerifrån
  x.putImageData(img, 0, 0); thumbs[id] = thumbR.cv.toDataURL();
  return thumbs[id];
}
function card(id, isNew = false, gold = false) {
  const c = CR[id], d = save.dex[id], el = document.createElement('div');
  el.className = 'card' + (d?.n ? '' : ' unk') + (isNew ? ' new' : '');
  el.innerHTML = `<img src="${thumb(id)}" alt=""><b>${d?.n ? c.name : t('unknown')}</b><small>${d?.n ? t('eatenN', { n: d.n }) : (c.r * 2).toFixed(1) + ' m'}</small>${d?.gold || gold ? '<i class="gold"></i>' : ''}`;
  return el;
}
const panelEl = $('#panel');
$('#pclose').addEventListener('click', closePanel);
panelEl.addEventListener('click', (e) => { if (e.target === panelEl) closePanel(); });
function closePanel() { panelEl.hidden = true; sfx('click'); updateMenu(); }
function openPanel(name) {
  sfx('open'); const body = $('#pbody'); body.innerHTML = ''; panelEl.hidden = false; body.scrollTop = 0;
  const title = $('#ptitle');
  if (name === 'book') {
    title.textContent = t('book');
    const grid = document.createElement('div'); grid.className = 'book';
    for (const c of CREATURES) grid.appendChild(card(c.id, save.dex[c.id]?.n && !save.seen[c.id]));
    body.appendChild(grid);
    body.insertAdjacentHTML('beforeend', `<p class="hint">${t('bookHint', { n: dexCount(), total: CREATURES.length })}</p>`);
    for (const c of CREATURES) if (save.dex[c.id]?.n) save.seen[c.id] = true; persist();
  } else if (name === 'upgrades') {
    title.textContent = t('upgrades');
    const names = { size: ['upSize', 'upSizeD'], speed: ['upSpeed', 'upSpeedD'], gulp: ['upGulp', 'upGulpD'], time: ['upTime', 'upTimeD'] };
    for (const k of Object.keys(UPGRADES)) {
      const lv = save.up[k], U = UPGRADES[k], cost = upCost(k, lv), maxed = lv >= U.max;
      const row = document.createElement('div'); row.className = 'row';
      row.innerHTML = `<div class="ri"><i class="ic ic-up"></i></div><div class="rt"><b>${t(names[k][0])}</b><small>${t(names[k][1])}</small><div class="lvdots">${Array.from({ length: U.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div></div>`;
      const b = document.createElement('button'); b.className = 'goo small' + (maxed ? '' : ' gold');
      b.innerHTML = maxed ? t('max') : `<i class="coin"></i> ${num(cost)}`; b.disabled = maxed;
      b.addEventListener('click', () => {
        if (save.coins < cost) { sfx('bump'); b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 200); return; }
        save.coins -= cost; save.up[k]++; persist(); sfx('buy'); openPanel('upgrades'); updateMenu();
      });
      row.appendChild(b); body.appendChild(row);
    }
  } else if (name === 'skins') {
    title.textContent = t('skins');
    const grid = document.createElement('div'); grid.className = 'skins';
    for (const s of SKINS) {
      const open = skinOpen(s), el = document.createElement('button');
      el.className = 'skin' + (save.skin === s.id ? ' sel' : '') + (open ? '' : ' locked');
      const bg = s.rainbow ? 'linear-gradient(90deg,#ff5a6a,#ffcf3a,#9be24f,#4fc3ff,#9a6bff)' : '#' + s.body.toString(16).padStart(6, '0');
      el.innerHTML = `<div class="sb" style="background:${bg}"></div>${t('skinNames')[s.id]}<br><small>${open ? '' : s.kop ? t('skinShop') : t('skinLvl', { n: s.lvl })}</small>`;
      el.addEventListener('click', () => { if (!open) { if (s.kop) openPanel('shop'); else sfx('bump'); return; } save.skin = s.id; persist(); sfx('click'); openPanel('skins'); if (state === 'menu') toMenu(); });
      grid.appendChild(el);
    }
    body.appendChild(grid);
  } else if (name === 'shop') {
    title.textContent = t('shop');
    for (const k of Object.keys(PRODUCTS)) {
      const p = PRODUCTS[k], [nm, desc] = t('prod')[k], owned = p.once && save.kop[k];
      const row = document.createElement('div'); row.className = 'row';
      const icon = p.coins && !p.once ? '<i class="coin" style="width:36px;height:36px"></i>' : k === 'allSkins' ? '<i class="ic ic-skin"></i>' : k === 'double' ? '<b style="font:400 30px Modak">2×</b>' : '<i class="ic ic-gift"></i>';
      row.innerHTML = `<div class="ri">${icon}</div><div class="rt"><b>${nm}${p.tag ? ` <small style="background:var(--brain);color:#fff;border-radius:8px;padding:0 6px">${t('tags')[p.tag]}</small>` : ''}</b><small>${desc}</small></div>`;
      const b = document.createElement('button'); b.className = 'goo small' + (owned ? '' : ' gold'); b.textContent = owned ? t('owned') : priceText(k); b.disabled = owned;
      b.addEventListener('click', async () => {
        if (!canBuy()) { toast('App Store'); return; }
        const r = await buy(k);
        if (r === 'ok') { sfx('buy'); reward('<i class="ic ic-gift"></i>', t('bought'), nm); openPanel('shop'); updateMenu(); }
      });
      row.appendChild(b); body.appendChild(row);
    }
    const rb = document.createElement('button'); rb.className = 'goo small alt'; rb.textContent = t('restore');
    rb.addEventListener('click', async () => { const n = await restore(); if (typeof n === 'number') { sfx('click'); openPanel('shop'); updateMenu(); } });
    body.appendChild(rb); body.insertAdjacentHTML('beforeend', `<p class="hint">${t('shopNote')}</p>`);
  } else if (name === 'daily') {
    title.textContent = t('daily');
    const grid = document.createElement('div'), cur = save.daily.step % 7, ready = dailyReady(); grid.className = 'daily';
    DAILY.forEach((d, i) => {
      const el = document.createElement('div');
      el.className = 'dcard' + (d.big ? ' big' : '') + (i < cur || (!ready && i === cur - 1) ? ' done' : '') + (ready && i === cur ? ' now' : '');
      el.innerHTML = `${t('dayN', { n: i + 1 })}<br>${d.box ? '<i class="ic ic-gift"></i>' : '<i class="coin" style="width:30px;height:30px"></i>'}<br>${num(d.coins)}`;
      grid.appendChild(el);
    });
    body.appendChild(grid);
    if (save.streak.n > 0) body.insertAdjacentHTML('beforeend', `<p class="hint"><i class="ic ic-fire" style="width:20px;height:20px"></i> ${t('streakInfo', { n: save.streak.n, p: Math.round(streakBonus() * 100) })}</p>`);
    const b = document.createElement('button'); b.className = 'goo'; b.style.margin = '14px auto 4px'; b.style.display = 'flex';
    b.textContent = ready ? t('claim') : t('claimed'); b.disabled = !ready;
    b.addEventListener('click', () => { const r = claimDaily(); if (!r) return; sfx('buy'); reward('<i class="coin" style="width:80px;height:80px"></i>', '+' + num(r.coins), t('dayN', { n: r.step + 1 })); openPanel('daily'); updateMenu(); });
    body.appendChild(b);
  } else if (name === 'map') {
    title.textContent = t('map');
    const map = document.createElement('div'); map.className = 'map';
    WORLDS.forEach((w, wi) => {
      const sec = document.createElement('div'); sec.className = 'world'; sec.innerHTML = `<h3>${t('worlds')[wi]}</h3>`;
      const wl = document.createElement('div'); wl.className = 'wl';
      for (let i = 1; i <= LEVELS_PER_WORLD; i++) {
        const n = wi * LEVELS_PER_WORLD + i, open = levelOpen(n), b = document.createElement('button');
        b.className = 'lv' + (n === save.sel ? ' cur' : '') + (open ? '' : ' locked');
        b.innerHTML = open ? `${n}<span class="stars">${[0, 1, 2].map((k) => `<span class="star${k < (save.stars[n] || 0) ? ' on' : ''}"></span>`).join('')}</span>` : '<i class="ic ic-lock" style="width:24px;height:24px"></i>';
        b.addEventListener('click', () => { if (!open) { sfx('bump'); return; } save.sel = n; persist(); panelEl.hidden = true; toMenu(); });
        wl.appendChild(b);
      }
      sec.appendChild(wl); map.appendChild(sec);
    });
    body.appendChild(map);
    body.insertAdjacentHTML('beforeend', `<p class="hint">★ ${totalStars()} / ${LEVEL_COUNT * 3}</p>`);
  } else if (name === 'settings') {
    title.textContent = t('settings');
    const tog = (label, get, set) => {
      const row = document.createElement('div'); row.className = 'row'; row.innerHTML = `<div class="rt"><b>${label}</b></div>`;
      const b = document.createElement('button'); b.className = 'goo small' + (get() ? '' : ' alt'); b.textContent = get() ? t('on') : t('off');
      b.addEventListener('click', () => { set(!get()); persist(); sfx('click'); openPanel('settings'); }); row.appendChild(b); body.appendChild(row);
    };
    tog(t('sound'), () => !save.mute, (v) => { save.mute = !v; refreshMusic(); });
    tog(t('music'), () => !save.musicOff, (v) => { save.musicOff = !v; refreshMusic(); });
    tog(t('notif'), () => save.notis.daily, (v) => { save.notis.daily = save.notis.streak = v; });
    const lr = document.createElement('div'); lr.className = 'row'; lr.innerHTML = `<div class="rt"><b>${t('lang')}</b></div>`;
    for (const l of LANGS) { const b = document.createElement('button'); b.className = 'goo small' + (l === lang ? '' : ' alt'); b.textContent = l.toUpperCase(); b.addEventListener('click', () => { setLang(l); sfx('click'); updateMenu(); openPanel('settings'); }); lr.appendChild(b); }
    body.appendChild(lr);
    body.insertAdjacentHTML('beforeend', `<p class="hint"><a href="privacy.html" target="_blank">${t('privacy')}</a> · ${t('version')} ${VERSION}</p>`);
  }
}
function reward(iconHtml, title, text) {
  $('#rwOk').textContent = t('yay'); $('#rwNo')?.remove(); rwYes = null;
  $('#rwIcon').innerHTML = iconHtml; $('#rwTitle').textContent = title; $('#rwText').textContent = text || ''; $('#reward').hidden = false;
}
let rwYes = null;
$('#rwOk').addEventListener('click', () => { $('#reward').hidden = true; sfx('click'); const f = rwYes; rwYes = null; $('#rwNo')?.remove(); f?.(); });
function ask(title, text, yes) {
  reward('<i class="ic ic-gift"></i>', title, text); rwYes = yes; $('#rwOk').textContent = t('notifYes');
  const no = document.createElement('button'); no.id = 'rwNo'; no.className = 'goo small alt'; no.textContent = t('notifNo');
  no.addEventListener('click', () => { $('#reward').hidden = true; rwYes = null; no.remove(); $('#rwOk').textContent = t('yay'); });
  $('#rwOk').after(no);
}

// ================= ritning varje bild =================
function lerpAngle(a, b, k) { const d = ((b - a + PI * 3) % (PI * 2)) - PI; return a + d * k; }
function drawEnts(g, time, dt) {
  for (const v of crView) v.n = 0; for (const v of prView) v.n = 0;
  let sh = 0;
  const put = (t, x, y, z, sc, rotY, tilt = 0) => {
    const v = t.kind === 'cr' ? crView[t.idx] : prView[t.idx]; if (!v || v.n >= (v.cap || CAP)) return;
    E3.set(0, rotY, tilt); Q4.setFromEuler(E3); P3.set(x, y, z); S3.set(sc, sc, sc); M4.compose(P3, Q4, S3); v.m.setMatrixAt(v.n, M4);
    if (t.kind === 'cr') v.m.setColorAt(v.n, t.gold ? GOLDC : WHITE);
    v.n++;
  };
  const shadow = (x, z, r) => { if (sh >= 1400) return; P3.set(x, 0.03, z); Q4.identity(); S3.set(r * 1.1, 1, r * 1.1); M4.compose(P3, Q4, S3); shMesh.setMatrixAt(sh++, M4); };
  for (const t of g.ents) {
    if (!t.alive) continue;
    if (t.kind === 'cr') {
      const ph = t.phase * (5 + t.spd), fly = t.beh === 'fly' ? t.r * (0.9 + Math.sin(t.phase * 3) * 0.25) : 0;
      put(t, t.x, fly + Math.abs(Math.sin(ph)) * 0.08 * t.r, t.z, t.r, t.dir, Math.sin(ph) * 0.12);
      if (t.gold && Math.random() < dt * 6) burst(t.x + (Math.random() - 0.5) * t.r, t.r * 1.5, t.z + (Math.random() - 0.5) * t.r, 0.3, [0xffe14d, 0xffffff], 1);
    } else put(t, t.x, 0, t.z, t.r, t.rot);
    shadow(t.x, t.z, t.r);
  }
  // det som just slukas: dras in i munnen och krymper
  gulps = gulps.filter((q) => (q.t += dt) < 0.25);
  for (const q of gulps) {
    const k = q.t / 0.25, e = q.by, mx = e.x + Math.sin(e.dir) * e.r * 0.7, mz = e.z + Math.cos(e.dir) * e.r * 0.7;
    put(q.ent, q.ent.x + (mx - q.ent.x) * k, e.r * 0.6 * k, q.ent.z + (mz - q.ent.z) * k, q.ent.r * (1 - k * 0.9), (q.ent.dir || q.ent.rot || 0) + k * 4);
  }
  for (const v of [...crView, ...prView]) { v.m.count = v.o.count = v.n; v.m.instanceMatrix.needsUpdate = true; if (v.m.instanceColor) v.m.instanceColor.needsUpdate = true; }
  // slemmen
  for (const v of views) {
    const e = v.e, gr = v.g;
    gr.visible = e.alive && !(e.shield > 0 && Math.floor(time * 10) % 2 === 0);
    if (!e.alive) { if (v.label) v.label.hidden = true; continue; }
    shadow(e.x, e.z, e.r * 1.05);
    v.rot = lerpAngle(v.rot, e.dir, Math.min(1, dt * 10));
    const sp = Math.hypot(e.vx, e.vz), w = Math.sin(time * 9 + e.id) * Math.min(0.08, sp * 0.015), dash = e.dashT > 0 ? 0.18 : 0;
    gr.position.set(e.x, 0, e.z); gr.rotation.y = v.rot;
    gr.scale.set(e.r * (1 + w - dash * 0.5), e.r * (1 - w - dash * 0.3), e.r * (1 + dash));
    const near = g.ents.some((t) => t.alive && t.r < e.r * 0.9 && Math.abs(t.x - e.x) < e.r * 2.2 && Math.abs(t.z - e.z) < e.r * 2.2);
    gr.userData.mouth.scale.set(1, 0.4 + Math.max(e.mouth, near ? 0.6 : 0) * 0.9, 1);
    if (e.rainbow) gr.userData.mat.color.setHSL((time * 0.2) % 1, 0.8, 0.6);
    if (v.label) {
      P3.set(e.x, e.r * 2.1, e.z).project(camera);
      v.label.hidden = P3.z > 1 || Math.abs(P3.x) > 1.1 || Math.abs(P3.y) > 1.1;
      v.label.style.left = ((P3.x + 1) / 2 * innerWidth) + 'px'; v.label.style.top = ((1 - P3.y) / 2 * innerHeight) + 'px';
    }
  }
  shMesh.count = sh; shMesh.instanceMatrix.needsUpdate = true;
  // smulor
  let pn = 0;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt; if (p.life <= 0 || p.y < -0.5) { parts.splice(i, 1); continue; }
    p.vy -= 18 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0.05) { p.y = 0.05; p.vy *= -0.4; p.vx *= 0.7; p.vz *= 0.7; }
    P3.set(p.x, p.y, p.z); Q4.identity(); const s = p.s * Math.min(1, p.life * 3); S3.set(s, s, s); M4.compose(P3, Q4, S3);
    pMesh.setMatrixAt(pn, M4); pMesh.setColorAt(pn, p.c); pn++;
  }
  pMesh.count = pn; pMesh.instanceMatrix.needsUpdate = true; if (pMesh.instanceColor) pMesh.instanceColor.needsUpdate = true;
}

function updateCamera(g, dt, menu) {
  const p = g.player, asp = camera.aspect, f = asp < 1 ? Math.min(1.9, 0.78 / asp) : 1;
  const target = menu ? (7 + p.r * 4.5) * f : (6 + p.r * 5.2) * f;
  camH += (target - camH) * Math.min(1, dt * 2.2);
  camX += (p.x - camX) * Math.min(1, dt * 6); camZ += (p.z - camZ) * Math.min(1, dt * 6);
  const sx = shake > 0 ? (Math.random() - 0.5) * shake : 0, sz = shake > 0 ? (Math.random() - 0.5) * shake : 0; shake = Math.max(0, shake - dt * 1.5);
  if (menu) { const a = performance.now() / 9000; camera.position.set(camX + Math.sin(a) * camH * 0.7, camH * 0.85, camZ + Math.cos(a) * camH * 0.7); camera.lookAt(camX, p.r * 0.8, camZ); }
  else { camera.position.set(camX + sx, camH, camZ + camH * 0.95 + sz); camera.lookAt(camX + sx, 0, camZ - camH * 0.08 + sz); }
  scene.fog.near = camH * 2.2; scene.fog.far = camH * 7;
}

function updateHud(g) {
  const p = g.player, left = Math.max(0, g.dur - g.t), m = sizeM(p.r), S = g.L.stars;
  $('#timer').textContent = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
  $('#timer').classList.toggle('low', left < 10);
  if (left < 10 && !lowWarned) { lowWarned = true; toast(t('timeLow')); sfx('tick'); }
  $('#hudSize').textContent = m.toFixed(1);
  $('#hudCoins').textContent = num(g.coins * coinMul());
  const st = standings(g); $('#place').textContent = '#' + (st.indexOf(p) + 1) + '/' + st.length;
  $('#sizeFill').style.width = Math.min(100, m / S[2] * 100) + '%';
  const stars = S.filter((x) => m >= x).length;
  document.querySelectorAll('#sizebar .track .star').forEach((s, i) => s.classList.toggle('on', i < stars));
  if (stars > lastStars) { lastStars = stars; sfx('star'); toast(t('star')); }
  const cd = p.dashCD / 4; $('#burpCD').style.height = (cd * 100) + '%';
}

let last = performance.now(), hudT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const time = now / 1000;
  if (state === 'play' && game) {
    const [kx, kz] = keyInput();
    const inp = { x: input.x + kx, z: input.z + kz, dash: input.dash }; input.dash = false;
    const fast = +(Q.get('fast') || 1), n = (dt > 1 / 45 ? 2 : 1) * fast;
    for (let i = 0; i < n && !game.over; i++) { step(game, dt / (n / fast), inp); inp.dash = false; handleEvents(game); }
    if (state === 'play') { hudT -= dt; if (hudT <= 0) { hudT = 0.1; updateHud(game); } }
  } else if (state === 'menu' && attract) {
    step(attract, dt * 0.8, {}); for (const ev of attract.events) if (ev.type === 'eat' || ev.type === 'botEat') gulps.push({ ent: ev.ent, by: ev.who || attract.player, t: 0 });
    if (attract.over) toMenu();
  }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('#toast').classList.remove('on'); }
  const g = game || attract;
  if (g) { drawEnts(g, time, dt); updateCamera(g, dt, state === 'menu'); }
  renderer.render(scene, camera);
}

// ================= start =================
startNotify((d) => { if (d.open && d.open !== 'play' && state === 'menu') openPanel(d.open); });
startShop(() => { if (!panelEl.hidden && $('#ptitle').textContent === t('shop')) openPanel('shop'); updateMenu(); });
toMenu();
requestAnimationFrame(frame);
document.fonts?.ready.then(() => setTimeout(() => $('#boot').classList.add('gone'), 300));
if (Q.has('play')) startRound(+Q.get('play') || 1);
window.__eab = { get game() { return game; }, get attract() { return attract; }, get prView() { return prView; }, scene, get state() { return state; }, startRound, openPanel, toMenu, save };
