// Världens logik utan grafik (körs i webbläsaren och i node för ekonomiprov).
// Rullbandet i mitten bär brainrots som man köper. De går hem till ens hus och tjänar pengar på sin sockel.
// Inne i sitt eget hus kan man hålla inne och ÄTA en brainrot som är mindre än en själv: man växer, och
// växer man blir alla brainrots i basen mer värda (incomeMul) och man kan äta större.
import { CREATURES, CR, POOL, RARITY, RAR_ORDER, GOLD, K, incomeMul, canEat, visR, visPlayer, MAP, HOUSE, HOUSES, SLOTS, SLOT_START, RIVAL_NAMES, RIVAL_COLORS, fartPlus } from './data.js';

export function rng(seed) {   // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// husets lokala koordinater → världen. lx pekar mot bandet.
export const toWorld = (hi, lx, lz) => { const h = HOUSES[hi]; return [h.x - h.side * lx, h.z + lz]; };
export const slotPos = (hi, i) => toWorld(hi, SLOTS[i].lx, SLOTS[i].lz);
export function inHouse(hi, x, z) { const h = HOUSES[hi]; return Math.abs(x - h.x) < HOUSE.w / 2 - 0.2 && Math.abs(z - h.z) < HOUSE.d / 2 - 0.2; }
export const slotIncome = (s) => CR[s.t].inc * (s.g ? GOLD.mul : 1);
export const slotPrice = (s) => CR[s.t].price * (s.g ? GOLD.mul : 1);

// väggar som rektanglar i världen: baksida + två sidor, framsidan öppen
export const WALLS = [];
for (let hi = 0; hi < HOUSES.length; hi++) {
  const h = HOUSES[hi], hw = HOUSE.w / 2, hd = HOUSE.d / 2, t = 0.25;
  const bx = h.x + h.side * hw;                       // bakväggens x
  WALLS.push({ x0: bx - t, x1: bx + t, z0: h.z - hd, z1: h.z + hd });
  for (const s of [-1, 1]) WALLS.push({ x0: h.x - hw, x1: h.x + hw, z0: h.z + s * hd - t, z1: h.z + s * hd + t });
}

function pushOut(e, rad) {
  for (const w of WALLS) {
    const cx = Math.max(w.x0, Math.min(e.x, w.x1)), cz = Math.max(w.z0, Math.min(e.z, w.z1));
    const dx = e.x - cx, dz = e.z - cz, d = Math.hypot(dx, dz);
    if (d < rad) { if (d < 1e-4) { e.x += rad; continue; } e.x += dx / d * (rad - d); e.z += dz / d * (rad - d); }
  }
  e.x = Math.max(-MAP.halfX, Math.min(MAP.halfX, e.x)); e.z = Math.max(-MAP.halfZ, Math.min(MAP.halfZ, e.z));
}

export function emptyBase(open = SLOT_START) { return { slots: SLOTS.map(() => null), open }; }

// opts: { base: {slots, open}, money, r, up, seed, name, color, rivals, world (1 Ängen | 2 Månbasen), gold (chans för gyllene) }
export function createWorld(opts = {}) {
  const R = rng(opts.seed ?? (Math.random() * 1e9) | 0);
  const world = POOL[opts.world] ? opts.world : 1, pool = POOL[world];
  const w = { R, t: 0, world, pool, gold: opts.gold ?? GOLD.chance, belt: [], walkers: [], events: [], beltT: 0, nextId: 1, up: opts.up || {}, target: null, eatT: 0, eatNeed: 1,
    goldMul: 1, beltMul: 1, pet: false, petT: 6 };   // 1.2: bandets timmar (goldMul/beltMul) och samlarkompisen (pet)
  const base = opts.base || emptyBase();
  const p = { boost: opts.boost || 1, id: 0, house: 0, bot: false, name: opts.name || 'You', color: opts.color ?? 0x9be24f, r: opts.r || K.START_R, money: opts.money ?? 40, slots: base.slots, open: base.open, x: 0, z: 0, vx: 0, vz: 0, dir: 0, mouth: 0 };
  [p.x, p.z] = toWorld(0, 2.5, 0); p.dir = Math.PI / 2;
  w.player = p; w.owners = [p];
  const nRiv = opts.rivals ?? HOUSES.length - 1;
  for (let i = 1; i <= nRiv; i++) {
    // på Månbasen är rivalerna redan stora och har råd med bandets minsta
    const r0 = world === 1 ? K.START_R : pool[0].r / K.EAT * 1.05, m0 = world === 1 ? 30 + R() * 80 : pool[0].price * (0.6 + R() * 0.8);
    const o = { id: i, house: i, bot: true, name: RIVAL_NAMES[(i * 3 + ((R() * 10) | 0)) % RIVAL_NAMES.length], color: RIVAL_COLORS[(i - 1) % RIVAL_COLORS.length],
      r: r0 * (1 + R() * 0.4), money: m0, ...emptyBase(), x: 0, z: 0, vx: 0, vz: 0, dir: 0, mouth: 0, state: 'home', think: R() * 2, skill: 0.4 + R() * 0.5, eatT: 0 };
    const n = 1 + ((R() * 3) | 0);
    for (let k = 0; k < n; k++) o.slots[k] = { t: pool[(R() * 2) | 0].id, g: 0, acc: 0 };
    [o.x, o.z] = toWorld(i, 0, 0);
    w.owners.push(o);
  }
  // bandet är fullt redan från början
  for (let z = MAP.beltZ1 - 4; z > MAP.beltZ0; z -= K.BELT_SPEED * K.BELT_EVERY) spawnBelt(w, z);
  return w;
}

// Vad som kommer på bandet: sällsynthet × tur, och lite extra chans för det man nästan har råd med
function spawnBelt(w, z = MAP.beltZ0) {
  const luck = w.up.luck || 0, money = w.player.money + w.player.slots.reduce((a, s) => a + (s ? slotIncome(s) * 30 : 0), 0);
  const pool = w.pool;
  const ws = pool.map((c) => {
    const tier = RAR_ORDER.indexOf(c.rar);
    let v = RARITY[c.rar].w * Math.pow(1 + luck * 0.22, tier);
    if (c.price <= money * 2 && c.price >= money * 0.1) v *= 2.5;
    else if (c.price < money * 0.01) v *= 0.15;        // småsaker man vuxit ifrån kommer mer sällan
    // det man kan äta får lite extra chans, så att det alltid finns mat på bandet
    if (canEat(w.player.r, c) && c.price <= money) v *= 1.5;
    return v;
  });
  // finns inget på bandet som spelaren har råd med nu, kommer nästa ur det hen har råd med (83 brainrots gjorde
  // starten seg: första köpet dröjde 2 min)
  // (bara det som inte har åkt förbi spelarens hus räknas, annars kunde en ny spelare vänta två minuter på nästa)
  const cash = w.player.money;
  if (!w.belt.some((it) => it.price <= cash && it.z < HOUSES[0].z) && pool[0].price <= cash) pool.forEach((c, i) => { if (c.price > cash) ws[i] = 0; });
  const sum = ws.reduce((a, b) => a + b, 0); let x = w.R() * sum, k = 0; while (k < ws.length - 1 && x > ws[k]) { x -= ws[k]; k++; }
  const c = pool[k], gold = w.R() < w.gold * (w.goldMul || 1);
  const it = { id: w.nextId++, c, gold, x: (w.R() - 0.5) * 1.2, z, price: c.price * (gold ? GOLD.mul : 1), inc: c.inc * (gold ? GOLD.mul : 1), phase: w.R() * 10 };
  w.belt.push(it); w.events.push({ type: 'beltSpawn', item: it });
  return it;
}
// 1.2 guiden: en brainrot som spelaren har råd med läggs på bandet strax uppströms, så att den når fram på ~2 s
export function spawnNear(w, z) {
  const cash = w.player.money, c = [...w.pool].reverse().find((x) => x.price <= cash) || w.pool[0];
  const it = { id: w.nextId++, c, gold: false, x: (w.R() - 0.5) * 0.6, z: Math.max(MAP.beltZ0, z), price: c.price, inc: c.inc, phase: w.R() * 10 };
  w.belt.push(it); w.events.push({ type: 'beltSpawn', item: it });
  return it;
}

const freeSlot = (o) => { for (let i = 0; i < o.open; i++) if (!o.slots[i]) return i; return -1; };
export const mulOf = (o) => incomeMul(o.r) * (o.boost || 1);
export const incomeOf = (o) => o.slots.reduce((a, s) => a + (s && !s.walk ? slotIncome(s) : 0), 0) * mulOf(o);

export function buy(w, o, it) {
  if (!w.belt.includes(it) || o.money < it.price) return 'money';
  const i = freeSlot(o); if (i < 0) return 'full';
  o.money -= it.price; w.belt.splice(w.belt.indexOf(it), 1);
  o.slots[i] = { t: it.c.id, g: it.gold ? 1 : 0, acc: 0, walk: true };
  w.walkers.push({ id: it.id, c: it.c, gold: it.gold, x: it.x, z: it.z, owner: o, slot: i, dir: 0, phase: it.phase });
  w.events.push({ type: 'buy', owner: o, item: it });
  return 'ok';
}
export function sell(w, o, i) {
  const s = o.slots[i]; if (!s || s.walk) return 0;
  const v = Math.round(slotPrice(s) * K.SELL + s.acc); o.money += v; o.slots[i] = null;
  w.events.push({ type: 'sell', owner: o, slot: i, value: v });
  return v;
}
// byten med vänner (0.4): en brainrot från en vän kommer in över bandet bredvid huset och går hem till en ledig sockel
export function receive(w, o, t, g) {
  const c = CR[t]; if (!c) return 'unknown';
  const i = freeSlot(o); if (i < 0) return 'full';
  o.slots[i] = { t, g: g ? 1 : 0, acc: 0, walk: true };
  w.walkers.push({ id: w.nextId++, c, gold: !!g, x: 0, z: HOUSES[o.house].z, owner: o, slot: i, dir: 0, phase: 0 });
  w.events.push({ type: 'gift', owner: o, c, gold: !!g, slot: i });
  return 'ok';
}
// en brainrot lämnar basen (pant i ett bud, eller ett ja på ett bud); det som låg på sockeln följer med
export function giveAway(w, o, i) {
  const s = o.slots[i]; if (!s || s.walk) return null;
  o.money += s.acc; o.slots[i] = null;
  w.events.push({ type: 'gave', owner: o, slot: i, c: CR[s.t] });
  return { t: s.t, g: s.g };
}
// from = vars bas brainroten står i (1.2: man kan äta hos rivalerna); det som låg på sockeln följer med till den som äter
function eat(w, o, i, from = o) {
  const s = from.slots[i], c = CR[s.t];
  o.money += s.acc;
  from.slots[i] = null;
  const m = o.r * o.r + c.r * c.r * K.EAT_GAIN * (s.g ? K.GOLD_GAIN : 1) * smallFood(o.r, c);
  const before = o.r; o.r = Math.sqrt(m); o.mouth = 1;
  w.events.push({ type: 'eat', owner: o, from, c, gold: !!s.g, slot: i, before, after: o.r });
}
// 1.2: två likadana (inte gyllene) blir en gyllene på sockel i; den andra sockeln blir ledig
export const twinOf = (o, i) => { const s = o.slots[i]; if (!s || s.walk || s.g) return -1; return o.slots.findIndex((x, j) => j !== i && j < o.open && x && !x.walk && !x.g && x.t === s.t); };
export function merge(w, o, i) {
  const j = twinOf(o, i); if (j < 0) return false;
  const s = o.slots[i]; s.g = 1; s.acc += o.slots[j].acc; o.slots[j] = null;
  w.events.push({ type: 'merge', owner: o, slot: i, from: j, c: CR[s.t] });
  return true;
}
export const RAID_CD = 45;   // en rivals bas kan bara plundras var 45:e s
// det som är mycket mindre än en själv ger mindre tillväxt, så att man måste äta större för att fortsätta växa
export const smallFood = (r, c) => Math.min(1, (c.r / (r * 0.6)) ** 2);
export const eatNeed = (w, c) => (1.2 + c.r * 0.5) / (1 + (w.up.mouth || 0) * 0.25);   // fyra tuggor: ~1,3 s för de små

// input: { x, z, act (tryckt nu), hold (hålls), sell (tryckt nu) }
export function step(w, dt, input = {}) {
  w.events.length = 0; w.t += dt;
  const p = w.player;

  // bandet
  w.beltT -= dt;
  if (w.beltT <= 0) { w.beltT = K.BELT_EVERY / (w.beltMul || 1); spawnBelt(w); }
  for (const it of w.belt) { it.z += K.BELT_SPEED * dt; it.phase += dt; }
  w.belt = w.belt.filter((it) => it.z < MAP.beltZ1);

  // alla som går
  for (const o of w.owners) {
    let ix = 0, iz = 0;
    if (o.bot) [ix, iz] = botThink(w, o, dt); else { ix = input.x || 0; iz = input.z || 0; }
    const m = Math.hypot(ix, iz); if (m > 1) { ix /= m; iz /= m; }
    const sp = (o.bot ? 5.2 : 6 + fartPlus(w.up.speed || 0)) * (1 + Math.min(0.5, (o.r - K.START_R) * 0.08));
    const a = 1 - Math.exp(-dt * 12);
    o.vx += (ix * sp - o.vx) * a; o.vz += (iz * sp - o.vz) * a;
    o.x += o.vx * dt; o.z += o.vz * dt;
    if (Math.abs(o.x) < MAP.beltHalfW) o.z += K.BELT_SPEED * dt;   // på bandet åker man med
    if (Math.hypot(o.vx, o.vz) > 0.4) o.dir = Math.atan2(o.vx, o.vz);
    pushOut(o, visPlayer(o.r) * 0.8);
    o.mouth = Math.max(0, o.mouth - dt * 2.5);
  }

  // köpta brainrots går hem
  for (const k of w.walkers) {
    const [tx, tz] = slotPos(k.owner.house, k.slot), dx = tx - k.x, dz = tz - k.z, d = Math.hypot(dx, dz);
    k.phase += dt;
    if (d < 0.15) { k.done = true; const s = k.owner.slots[k.slot]; if (s) s.walk = false; w.events.push({ type: 'arrive', owner: k.owner, slot: k.slot, c: k.c }); continue; }
    const v = Math.min(d, 6 * dt); k.x += dx / d * v; k.z += dz / d * v; k.dir = Math.atan2(dx, dz);
  }
  w.walkers = w.walkers.filter((k) => !k.done);

  // golv: tom bas och för lite pengar för den billigaste = man kan aldrig komma igång igen
  for (const o of w.owners) if (o.money < CREATURES[0].price && !o.slots.some(Boolean) && !w.walkers.some((k) => k.owner === o)) {
    w.events.push({ type: 'pity', owner: o, value: CREATURES[0].price - o.money }); o.money = CREATURES[0].price;
  }

  // tom bas: rivalerna hinner ofta före till det enda man har råd med, så då läggs en billig brainrot strax uppströms
  if (!p.slots.some(Boolean) && w.t >= (w.tomT || 0) && !w.walkers.some((k) => k.owner === p)) {
    w.tomT = w.t + 6;
    if (!w.belt.some((it) => it.price <= p.money && it.z < p.z + 1 && it.z > p.z - 12)) spawnNear(w, p.z - K.BELT_SPEED * 2);
  }

  // inkomst
  for (const o of w.owners) { const mul = mulOf(o); for (const s of o.slots) if (s && !s.walk) s.acc += slotIncome(s) * mul * dt; }

  // 1.2 samlarkompisen: hämtar pengarna från alla socklar var 6:e s
  if (w.pet) {
    w.petT -= dt;
    if (w.petT <= 0) {
      w.petT = 6; let v = 0;
      for (const s of p.slots) if (s && !s.walk && s.acc >= 1) { const k = Math.floor(s.acc); v += k; s.acc -= k; }
      if (v > 0) { p.money += v; w.events.push({ type: 'petCollect', value: v }); }
    }
  }

  // spelarens närhet: hämta pengar, vad knappen gör
  const vp = visPlayer(p.r), home = inHouse(0, p.x, p.z);
  let target = null, best = 1e9;
  for (let i = 0; i < p.open; i++) {
    const s = p.slots[i]; if (!s || s.walk) continue;
    const [sx, sz] = slotPos(0, i), d = Math.hypot(sx - p.x, sz - p.z), reach = vp + visR(CR[s.t].r) + 0.9;
    if (d < reach && s.acc >= 1 && w.t >= (s.ct || 0)) { const v = Math.floor(s.acc); p.money += v; s.acc -= v; s.ct = w.t + 1.2; w.events.push({ type: 'collect', slot: i, value: v, x: sx, z: sz }); }
    if (home && d < reach && d < best) { best = d; target = { kind: 'slot', i, s, c: CR[s.t] }; }
  }
  // 1.2 plundring: inne i en rivals hus kan man äta det som är mindre än en själv
  if (!target) for (const o of w.owners) {
    if (!o.bot || !inHouse(o.house, p.x, p.z)) continue;
    for (let i = 0; i < o.open; i++) {
      const s = o.slots[i]; if (!s || s.walk) continue;
      const [sx, sz] = slotPos(o.house, i), d = Math.hypot(sx - p.x, sz - p.z), reach = vp + visR(CR[s.t].r) + 0.9;
      if (d < reach && d < best) { best = d; target = { kind: 'raid', o, i, s, c: CR[s.t] }; }
    }
  }
  // bandet: det räcker att stå vid kanten – det som är närmast i längdled väljs
  if (!target) for (const it of w.belt) {
    const dx = Math.abs(it.x - p.x), dz = Math.abs(it.z - p.z);
    if (dx < MAP.beltHalfW + vp + 1.0 && dz < visR(it.c.r) + vp * 0.5 + 1.0 && dz < best) { best = dz; target = { kind: 'belt', item: it }; }
  }
  if (!sameTarget(target, w.target)) w.eatT = 0;
  w.target = target;
  if (target?.kind === 'belt' && input.act) { const r = buy(w, p, target.item); if (r !== 'ok') w.events.push({ type: 'cant', why: r }); }
  if (target?.kind === 'slot') {
    if (input.sell) sell(w, p, target.i);
    else if (input.hold && canEat(p.r, target.c)) {
      w.eatNeed = eatNeed(w, target.c); w.eatT += dt; p.mouth = Math.max(p.mouth, 0.6 + 0.4 * Math.sin(w.t * 18));
      if (w.eatT >= w.eatNeed) { eat(w, p, target.i); w.eatT = 0; w.target = null; }
    } else { if (input.act && !canEat(p.r, target.c)) w.events.push({ type: 'cant', why: 'big', c: target.c }); w.eatT = 0; }
  }
  if (target?.kind === 'raid') {
    const o = target.o, cd = (o.raidT || 0) > w.t;
    if (input.hold && canEat(p.r, target.c) && !cd) {
      w.eatNeed = eatNeed(w, target.c) * 1.5; w.eatT += dt; p.mouth = Math.max(p.mouth, 0.6 + 0.4 * Math.sin(w.t * 18));
      if (w.eatT >= w.eatNeed) { eat(w, p, target.i, o); o.raidT = w.t + RAID_CD; w.eatT = 0; w.target = null; w.events.push({ type: 'raid', owner: p, from: o }); }
    } else { if (input.act && (cd || !canEat(p.r, target.c))) w.events.push({ type: 'cant', why: cd ? 'guard' : 'big', c: target.c }); if (!input.hold || cd) w.eatT = 0; }
  }
  if (input.merge && target?.kind === 'slot') merge(w, p, target.i);
}
const sameTarget = (a, b) => !!a && !!b && a.kind === b.kind && (a.kind === 'slot' ? a.i === b.i : a.kind === 'raid' ? a.o === b.o && a.i === b.i : a.item === b.item);

// Rivalernas hjärna: handla på bandet när det finns plats och pengar, gå hem, ät ibland det minsta
function botThink(w, o, dt) {
  o.think -= dt;
  const [hx, hz] = toWorld(o.house, -0.8, 0);
  if (o.think <= 0) {
    o.think = 0.8 + (1 - o.skill) * 1.5 + w.R();
    if (o.state === 'home' && freeSlot(o) >= 0) {
      let best = null, bv = 0;
      for (const it of w.belt) {
        if (it.price > o.money || it.z > HOUSES[o.house].z + 6 || it.z < HOUSES[o.house].z - 40) continue;
        const v = it.inc * (0.6 + w.R() * 0.8); if (v > bv) { bv = v; best = it; }
      }
      if (best) { o.state = 'shop'; o.want = best; }
    }
    // 1.2 plundring tillbaka: när spelaren är borta från basen (och minst 2 m) smyger en rival ibland in och äter
    // det minsta den orkar; högst var 4:e minut per rival, och kommer spelaren hem springer den
    const p = w.player;
    if (o.state === 'home' && p.r * 2 >= 2 && w.t > (o.raidCD ?? 90) && !inHouse(0, p.x, p.z) && w.R() < 0.06 * o.skill) {
      let bi = -1; for (let i = 0; i < p.open; i++) { const s = p.slots[i]; if (s && !s.walk && canEat(o.r, CR[s.t]) && (bi < 0 || CR[s.t].r < CR[p.slots[bi].t].r)) bi = i; }
      if (bi >= 0) { o.state = 'raid'; o.raidSlot = bi; o.raidS = p.slots[bi]; o.eatT = 0; o.raidCD = w.t + 240; w.events.push({ type: 'raidStart', owner: o }); }
    }
    // ät det minsta som går att äta, ibland (så att de också växer)
    if (o.state === 'home' && w.R() < 0.12 * o.skill) {
      let bi = -1; for (let i = 0; i < o.open; i++) { const s = o.slots[i]; if (s && !s.walk && canEat(o.r, CR[s.t]) && (bi < 0 || CR[s.t].r < CR[o.slots[bi].t].r)) bi = i; }
      if (bi >= 0) { o.state = 'eat'; o.eatSlot = bi; o.eatT = 0; }
    }
  }
  if (o.state === 'shop') {
    const it = o.want;
    if (!w.belt.includes(it) || it.price > o.money || it.z > MAP.beltZ1 - 3) { o.state = 'home'; return [0, 0]; }
    const dx = it.x - o.x, dz = it.z + 1.5 - o.z, d = Math.hypot(dx, dz);
    if (d < visPlayer(o.r) + visR(it.c.r) + 1) { buy(w, o, it); o.state = 'home'; return [0, 0]; }
    return [dx / d, dz / d];
  }
  if (o.state === 'raid') {
    const p = w.player, s = p.slots[o.raidSlot];
    if (!s || s !== o.raidS || s.walk) { o.state = 'home'; return [0, 0]; }
    if (inHouse(0, p.x, p.z) && Math.hypot(p.x - o.x, p.z - o.z) < 7 + visPlayer(p.r)) { o.state = 'home'; w.events.push({ type: 'raidScared', owner: o }); return [0, 0]; }
    const [sx, sz] = slotPos(0, o.raidSlot), dx = sx - o.x, dz = sz - o.z, d = Math.hypot(dx, dz);
    if (d > visPlayer(o.r) + visR(CR[s.t].r) + 0.6) {
      if (!inHouse(0, o.x, o.z)) { const [ex] = toWorld(0, HOUSE.w / 2 + 1, 0), ez = HOUSES[0].z, ddx = ex - o.x, ddz = ez - o.z, dd = Math.hypot(ddx, ddz) || 1; if (dd > 1.2) return [ddx / dd, ddz / dd]; }
      return [dx / d, dz / d];
    }
    o.eatT += dt; o.mouth = 0.8;
    if (o.eatT >= eatNeed({ up: {} }, CR[s.t]) * 1.5) { eat(w, o, o.raidSlot, p); o.state = 'home'; }
    return [0, 0];
  }
  if (o.state === 'eat') {
    const s = o.slots[o.eatSlot]; if (!s) { o.state = 'home'; return [0, 0]; }
    const [sx, sz] = slotPos(o.house, o.eatSlot), dx = sx - o.x, dz = sz - o.z, d = Math.hypot(dx, dz);
    if (d > visPlayer(o.r) + visR(CR[s.t].r) + 0.6) return [dx / d, dz / d];
    o.eatT += dt; o.mouth = 0.8;
    if (o.eatT >= eatNeed({ up: {} }, CR[s.t])) { eat(w, o, o.eatSlot); o.state = 'home'; }
    return [0, 0];
  }
  // hemma: gå hem och släntra runt lite i huset
  const dx = hx - o.x, dz = hz - o.z, d = Math.hypot(dx, dz);
  if (d > 2.5) return [dx / d, dz / d];
  if (!o.idle || o.idleT < w.t) { o.idleT = w.t + 1.5 + w.R() * 2; o.idle = [(w.R() - 0.5) * 0.5, (w.R() - 0.5) * 0.5]; }
  return o.idle;
}

// Nästa mål: den minsta brainrot man inte kan äta än
export function nextGoal(r, pool = CREATURES) {
  const c = pool.find((x) => !canEat(r, x));
  return c ? { c, needM: +((c.r / K.EAT) * 2 + 0.05).toFixed(1) } : null;
}
export const sizeM = (r) => +(r * 2).toFixed(2);
