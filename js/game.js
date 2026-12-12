// Spelets logik utan grafik. Körs i webbläsaren (main.js) och i node (tools/balance.mjs).
// Koordinater: x/z på marken, y uppåt. Storlek r = radie (m), massa = r².
import { CREATURES, CR, PROPS, PR, levelDef, RIVAL_NAMES, RIVAL_COLORS } from './data.js';

export const K = {
  EAT: 0.9,          // man äter det som har r < EAT·egen r
  GAIN: 0.6,         // andel av bytets massa man får
  PROP_GAIN: 0.5,
  REACH: 0.25,       // bytet ska in så här långt (andel av dess r) innanför munnen
  BUMP: 0.05,        // massa man tappar när en större bully knuffar
  RESPAWN: 2,        // s
  SHIELD: 2.5,       // s osårbar efter återkomst
  REFILL: 1.2,
  ECO: 1.5,          // ekologins lutning: högre = färre stora
  NEAR: 0.25,        // andel nya brainrots i spelarens storlek       // hur många nya brainrots som får dyka upp under rundan (× startbefolkningen)
  KILL_GAIN: 0.3,   // andel av ett uppätet slems massa
  DASH_T: 0.35, DASH_CD: 4, DASH_MUL: 2.4,
};

export function rng(seed) {   // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const eaterSpeed = (e) => (3.0 + 1.7 * Math.sqrt(e.r)) * e.spdMul;

// opts: { level, up: {size,speed,gulp,time}, seed, name }
export function createGame(opts = {}) {
  const L = levelDef(opts.level || 1), up = opts.up || {}, R = rng(opts.seed ?? (Math.random() * 1e9) | 0);
  const g = {
    L, R, rand: R, t: 0, dur: L.dur + (up.time || 0) * 5, arena: L.R, over: false,
    ents: [], eaters: [], events: [], nextId: 1, spawnT: 0, coins: 0, eaten: {}, golden: {}, kills: 0,
  };
  const startR = 0.5 * (1 + (up.size || 0) * 0.08);
  g.player = addEater(g, { name: opts.name || 'You', color: opts.color ?? 0x9be24f, r: startR, spdMul: 1 + (up.speed || 0) * 0.05, gulp: (up.gulp || 0) * 0.06, bot: false });
  for (let i = 0; i < L.rivals; i++) {
    const r0 = L.rivalStart * (0.85 + R() * 0.3);
    addEater(g, { name: RIVAL_NAMES[(i + L.n) % RIVAL_NAMES.length], color: RIVAL_COLORS[i % RIVAL_COLORS.length], r: r0, spdMul: 0.9 + L.skill * 0.12, gulp: 0, bot: true, skill: L.skill * (0.8 + R() * 0.4) });
  }
  placeEaters(g);
  scatterProps(g);
  for (let i = 0; i < popTarget(g); i++) spawnCreature(g, true);
  g.spawnLeft = Math.round(popTarget(g) * K.REFILL);   // maten är begränsad per runda (som i hole.io): ingen oändlig snöboll
  return g;
}

function addEater(g, o) {
  const e = { start: o.r, id: g.nextId++, kind: 'eater', x: 0, z: 0, vx: 0, vz: 0, dir: 0, mass: o.r * o.r, r: o.r, alive: true, deadT: 0, shield: 0, dashT: 0, dashCD: 0, mouth: 0, bumpCD: 0, think: 0, tx: 0, tz: 0, ...o };
  g.eaters.push(e); return e;
}
function placeEaters(g) {
  const n = g.eaters.length;
  g.eaters.forEach((e, i) => { const a = (i / n) * Math.PI * 2 + 0.3, d = i === 0 ? 0 : g.arena * 0.45; e.x = Math.cos(a) * d; e.z = Math.sin(a) * d; e.dir = Math.atan2(-e.x, -e.z); });
}

function randPoint(g, margin = 2) { const a = g.R() * Math.PI * 2, d = Math.sqrt(g.R()) * (g.arena - margin); return [Math.cos(a) * d, Math.sin(a) * d]; }

function freeSpot(g, r, avoidPlayer = 0) {
  for (let tries = 0; tries < 20; tries++) {
    const [x, z] = randPoint(g, r + 1);
    if (avoidPlayer && Math.hypot(x - g.player.x, z - g.player.z) < avoidPlayer) continue;
    let ok = true;
    for (const t of g.ents) if (t.kind === 'prop' && Math.hypot(t.x - x, t.z - z) < t.r + r + 0.3) { ok = false; break; }
    if (ok) return [x, z];
  }
  return randPoint(g, r + 1);
}

// Saker i världen: många små, färre stora; kluster för att det ska se ut som en park
function scatterProps(g) {
  const area = Math.PI * g.arena * g.arena, n = Math.round(area / 15);
  const weights = PROPS.map((p) => 1 / Math.pow(p.r, 1.25));
  const sum = weights.reduce((a, b) => a + b, 0);
  const maxP = g.L.maxProp ?? PROPS.length - 1;
  for (let i = 0; i < n; i++) {
    let x = g.R() * sum, k = 0; while (x > weights[k]) { x -= weights[k]; k++; }
    const p = PROPS[Math.min(k, maxP)];
    const [px, pz] = freeSpot(g, p.r, 3 + p.r);
    g.ents.push({ id: g.nextId++, kind: 'prop', type: p.id, idx: p.idx, x: px, z: pz, r: p.r, mass: p.r * p.r, rot: g.R() * Math.PI * 2, alive: true });
  }
}

const popTarget = (g) => Math.round(Math.PI * g.arena * g.arena / 17);
const viewR = (e) => 9 + e.r * 9;

// Banans ekologi: många små, färre stora (vikt 1/r^ECO). Maten följer INTE spelarens storlek – då växer man exponentiellt.
// Lite extra mat i spelarens storlek bara så länge den är mindre än banans största brainrots (så att början aldrig blir tom).
function spawnCreature(g, initial = false) {
  const pool = CREATURES.slice(0, g.L.maxIdx + 1), er = g.player.r;
  let c;
  const near = pool.filter((x) => x.r > er * 0.35 && x.r < er * 0.85);
  if (near.length && g.R() < K.NEAR) c = near[(g.R() * near.length) | 0];
  else {
    const w = pool.map((x) => 1 / Math.pow(x.r, K.ECO)), sum = w.reduce((a, b) => a + b, 0);
    let x = g.R() * sum, k = 0; while (k < w.length - 1 && x > w[k]) { x -= w[k]; k++; }
    c = pool[k];
  }
  const [x, z] = freeSpot(g, c.r, initial ? 2 : viewR(g.player));
  const ent = { id: g.nextId++, kind: 'cr', type: c.id, idx: CR[c.id].idx, x, z, r: c.r, mass: c.r * c.r, beh: c.beh, spd: c.spd, dir: g.R() * Math.PI * 2, turn: 0, alive: true, gold: g.R() < 0.04, phase: g.R() * 10, scared: 0 };
  g.ents.push(ent); return ent;
}

const canEat = (e, t) => t.r < e.r * K.EAT;
const coinsFor = (t) => Math.max(1, Math.round((2 + Math.sqrt(t.mass) * 5) * (t.kind === 'cr' ? 1 : 0.5) * (t.gold ? 5 : 1)));

export function step(g, dt, input = {}) {
  if (g.over) return;
  g.events.length = 0;
  g.t += dt;
  if (g.t >= g.dur) { g.over = true; g.events.push({ type: 'end' }); return; }

  for (const e of g.eaters) {
    if (!e.alive) { e.deadT -= dt; if (e.deadT <= 0) respawn(g, e); continue; }
    e.shield = Math.max(0, e.shield - dt); e.dashCD = Math.max(0, e.dashCD - dt); e.dashT = Math.max(0, e.dashT - dt); e.bumpCD = Math.max(0, e.bumpCD - dt);
    e.mouth = Math.max(0, e.mouth - dt * 3);
    let ix = 0, iz = 0, dash = false;
    if (e.bot) ({ ix, iz, dash } = botThink(g, e, dt)); else { ix = input.x || 0; iz = input.z || 0; dash = !!input.dash; }
    const m = Math.hypot(ix, iz); if (m > 1) { ix /= m; iz /= m; }
    if (dash && e.dashCD <= 0 && (m > 0.1)) { e.dashT = K.DASH_T; e.dashCD = K.DASH_CD; if (e === g.player) g.events.push({ type: 'dash' }); }
    const sp = eaterSpeed(e) * (e.dashT > 0 ? K.DASH_MUL : 1);
    const a = 1 - Math.exp(-dt * 10);
    const tx = (e.dashT > 0 && m < 0.1 ? Math.sin(e.dir) : ix) * sp, tz = (e.dashT > 0 && m < 0.1 ? Math.cos(e.dir) : iz) * sp;
    e.vx += (tx - e.vx) * a; e.vz += (tz - e.vz) * a;
    e.x += e.vx * dt; e.z += e.vz * dt;
    if (Math.hypot(e.vx, e.vz) > 0.3) e.dir = Math.atan2(e.vx, e.vz);
    const d = Math.hypot(e.x, e.z), lim = g.arena - e.r * 0.6;
    if (d > lim) { e.x *= lim / d; e.z *= lim / d; }
  }

  // brainrots rör sig
  for (const t of g.ents) if (t.kind === 'cr' && t.alive) moveCreature(g, t, dt);

  // äta och krocka
  for (const e of g.eaters) {
    if (!e.alive) continue;
    const reach = e.r * (1 + e.gulp);
    for (const t of g.ents) {
      if (!t.alive) continue;
      const dx = t.x - e.x, dz = t.z - e.z, d = Math.hypot(dx, dz);
      if (d > reach + t.r) continue;
      if (canEat(e, t)) {
        if (d < reach - t.r * K.REACH) eat(g, e, t);
      } else if (d < e.r + t.r) {
        const push = (e.r + t.r - d) / Math.max(d, 0.001);
        if (t.kind === 'prop' || t.r > e.r * 1.4) { e.x -= dx * push; e.z -= dz * push; }
        else { const w = e.mass / (e.mass + t.mass); e.x -= dx * push * (1 - w); e.z -= dz * push * (1 - w); t.x += dx * push * w; t.z += dz * push * w; }
        if (t.kind === 'cr' && t.beh === 'bully' && e.bumpCD <= 0 && e.shield <= 0) {
          e.bumpCD = 1.2; e.mass *= 1 - K.BUMP; e.r = Math.sqrt(e.mass);
          const n = Math.max(d, 0.001); e.vx = -dx / n * 9; e.vz = -dz / n * 9;
          if (e === g.player) g.events.push({ type: 'bump', by: t });
        }
      }
    }
  }
  // slem äter slem
  for (const a of g.eaters) for (const b of g.eaters) {
    if (a === b || !a.alive || !b.alive || b.shield > 0) continue;
    if (b.r < a.r * 0.85) {
      const d = Math.hypot(b.x - a.x, b.z - a.z);
      if (d < a.r * (1 + a.gulp) - b.r * 0.3) {
        a.mass += b.mass * K.KILL_GAIN * (a.bot ? Math.min(1, Math.max(0.2, 1.6 - a.r / g.player.r * 0.6)) : 1); a.r = Math.sqrt(a.mass); a.mouth = 1; b.alive = false; b.deadT = K.RESPAWN + (b.bot ? 1 : 0);
        if (a === g.player) { g.kills++; g.coins += 20 + Math.round(Math.sqrt(b.mass) * 10); }
        g.events.push({ type: 'eatEater', who: a, victim: b });
      }
    }
  }
  // städa och fyll på
  if (g.ents.length > 600) g.ents = g.ents.filter((t) => t.alive);
  g.spawnT -= dt;
  if (g.spawnT <= 0) {
    g.spawnT = 0.4;
    let n = 0; for (const t of g.ents) if (t.kind === 'cr' && t.alive) n++;
    if (n < popTarget(g) && g.spawnLeft > 0) { spawnCreature(g); g.spawnLeft--; }
    // brainrots som ingen längre bryr sig om (mycket mindre än alla) försvinner utom synhåll
    const minR = Math.min(...g.eaters.map((e) => e.r));
    for (const t of g.ents) if (t.kind === 'cr' && t.alive && t.r < minR * 0.18 && Math.hypot(t.x - g.player.x, t.z - g.player.z) > viewR(g.player)) { t.alive = false; break; }
  }
}

function eat(g, e, t) {
  t.alive = false; t.by = e;
  // små byten ger mindre: man måste jaga det som är nära ens egen storlek för att växa
  const f = Math.min(1, Math.max(0.12, (t.r / e.r - 0.1) / 0.35));
  const lead = e.bot ? Math.min(1, Math.max(0.3, 1.6 - e.r / g.player.r * 0.45)) : 1;   // gummiband: rival som dragit ifrån växer långsammare
  e.mass += t.mass * (t.kind === 'cr' ? K.GAIN : K.PROP_GAIN) * f * lead; e.r = Math.sqrt(e.mass); e.mouth = 1;
  if (e === g.player) {
    const c = coinsFor(t); g.coins += c;
    if (t.kind === 'cr') { g.eaten[t.type] = (g.eaten[t.type] || 0) + 1; if (t.gold) g.golden[t.type] = (g.golden[t.type] || 0) + 1; }
    g.events.push({ type: 'eat', ent: t, coins: c });
  } else g.events.push({ type: 'botEat', who: e, ent: t });
}

function respawn(g, e) {
  e.alive = true; e.mass = Math.max(e.mass * (e.bot ? 0.35 : 0.75), e.start * e.start); e.r = Math.sqrt(e.mass); e.shield = K.SHIELD; e.vx = e.vz = 0;
  const [x, z] = freeSpot(g, e.r, e.bot ? viewR(g.player) : 0);
  let bx = x, bz = z;
  // undvik att hamna bredvid något större slem
  for (let i = 0; i < 10; i++) { if (!g.eaters.some((o) => o !== e && o.alive && o.r > e.r && Math.hypot(o.x - bx, o.z - bz) < 6 + o.r * 3)) break; [bx, bz] = freeSpot(g, e.r); }
  e.x = bx; e.z = bz;
  g.events.push({ type: 'respawn', who: e });
}

function moveCreature(g, t, dt) {
  t.phase += dt;
  let sp = t.spd * 0.55;
  t.turn -= dt;
  if (t.turn <= 0) { t.turn = 1 + g.R() * 2.5; t.want = t.dir + (g.R() - 0.5) * 2.2; }
  if (t.beh === 'flee' || t.beh === 'fly') {
    for (const e of g.eaters) {
      if (!e.alive || !canEat(e, t)) continue;
      const dx = t.x - e.x, dz = t.z - e.z, d = Math.hypot(dx, dz);
      if (d < 3 + e.r * 2.5) { t.want = Math.atan2(dx, dz); sp = t.spd; t.scared = 0.6; break; }
    }
  } else if (t.beh === 'bully') {
    const p = g.player;
    if (p.alive && !canEat(p, t) && t.r > p.r * 0.95) {
      const dx = p.x - t.x, dz = p.z - t.z, d = Math.hypot(dx, dz);
      if (d < 4 + t.r * 3) { t.want = Math.atan2(dx, dz); sp = t.spd * 0.8; }
    }
  }
  let da = ((t.want ?? t.dir) - t.dir + Math.PI * 3) % (Math.PI * 2) - Math.PI;
  t.dir += da * Math.min(1, dt * 4);
  t.x += Math.sin(t.dir) * sp * dt; t.z += Math.cos(t.dir) * sp * dt;
  const d = Math.hypot(t.x, t.z), lim = g.arena - t.r;
  if (d > lim) { t.x *= lim / d; t.z *= lim / d; t.want = Math.atan2(-t.x, -t.z); }
  t.scared = Math.max(0, t.scared - dt);
}

// Bottarnas hjärna: fly från det som kan äta dem, jaga bästa bytet i närheten, annars ströva
function botThink(g, e, dt) {
  e.think -= dt;
  if (e.think <= 0) {
    e.think = 0.25 + (1 - e.skill) * 0.35;
    let fx = 0, fz = 0, threat = false;
    for (const o of g.eaters) {
      if (o === e || !o.alive || !(e.r < o.r * 0.85)) continue;
      const dx = e.x - o.x, dz = e.z - o.z, d = Math.hypot(dx, dz), lim = 3 + o.r * 3 * (0.5 + e.skill);
      if (d < lim) { fx += dx / d * (lim - d); fz += dz / d * (lim - d); threat = true; }
    }
    if (threat) { e.tx = e.x + fx * 4; e.tz = e.z + fz * 4; e.dash = e.skill > 0.6 && g.R() < 0.3; }
    else {
      let best = null, bv = 0; const sense = 8 + e.r * 6;
      for (const t of g.ents) {
        if (!t.alive || !canEat(e, t)) continue;
        const d = Math.hypot(t.x - e.x, t.z - e.z); if (d > sense) continue;
        const v = t.mass * (t.gold ? 2 : 1) / (d + 1.5); if (v > bv) { bv = v; best = t; }
      }
      for (const o of g.eaters) {   // mindre slem är också mat
        if (o === e || !o.alive || o.shield > 0 || !(o.r < e.r * 0.85)) continue;
        const d = Math.hypot(o.x - e.x, o.z - e.z); if (d > sense) continue;
        const v = o.mass * 1.5 * e.skill / (d + 1.5); if (v > bv) { bv = v; best = o; }
      }
      if (best) { e.tx = best.x; e.tz = best.z; e.dash = e.skill > 0.5 && best.kind === 'eater' && g.R() < 0.4; }
      else if (Math.hypot(e.tx - e.x, e.tz - e.z) < 2 || g.R() < 0.05) { const [x, z] = randPoint(g, 4); e.tx = x; e.tz = z; e.dash = false; }
    }
    // ofullkomlighet: lite fladder i styrningen
    const j = (1 - e.skill) * 0.6; e.jx = (g.R() - 0.5) * j; e.jz = (g.R() - 0.5) * j;
  }
  let ix = e.tx - e.x, iz = e.tz - e.z; const m = Math.hypot(ix, iz) || 1;
  ix = ix / m + (e.jx || 0); iz = iz / m + (e.jz || 0);
  const dash = !!e.dash; e.dash = false;
  return { ix, iz, dash };
}

// Placering i slutet (efter storlek)
export function standings(g) { return [...g.eaters].sort((a, b) => b.mass - a.mass); }
export const sizeM = (r) => +(r * 2).toFixed(1);
