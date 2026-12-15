// Ekonomiprov utan grafik: node tools/economy.mjs [minuter] [ätgräns] [loggminuter]
// 1.1: från 3 m väljer boten det band (Ängen/Månbasen) där det bästa den snart har råd med finns.
// Spelarboten: hämtar pengar var 5:e s, köper det bästa den har råd med när det passerar huset, säljer sämsta när
// basen är full och något bättre finns, äter det minsta ätbara när dess inkomst är < ätgränsen (andel av total).
import { createWorld, step, buy, sell, incomeOf, slotIncome, nextGoal, sizeM, smallFood } from '../js/game.js';
import { CR, POOL, canEat, K, upCost, WORLDS } from '../js/data.js';
const MIN = +(process.argv[2] || 60), EATQ = +(process.argv[3] || 0.15), LOGM = +(process.argv[4] || 5);
let tWorld = 0, firstMoon = 0;
const w = createWorld({ seed: 7 }), p = w.player;
const fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : n.toFixed(0);
const first = {};
let tCol = 0, tLog = 0, eaten = 0, bought = 0;
const dt = +(process.env.DT || 0.25);
while (w.t < MIN * 60) {
  step(w, dt, {});
  if (w.t > tCol) { tCol = w.t + 5; for (const s of p.slots) if (s && !s.walk) { p.money += s.acc; s.acc = 0; } }
  // köp: det som passerar huset (z inom ±10)
  for (const it of [...w.belt]) {
    if (Math.abs(it.z) > 10 || it.price > p.money) continue;
    const free = p.slots.slice(0, p.open).some((s) => !s);
    if (!free) {
      let wi = -1; for (let i = 0; i < p.open; i++) if (!p.slots[i].walk && (wi < 0 || slotIncome(p.slots[i]) < slotIncome(p.slots[wi]))) wi = i;
      if (wi >= 0 && it.inc > slotIncome(p.slots[wi]) * 1.5) sell(w, p, wi); else continue;
    }
    if (buy(w, p, it) === 'ok') { if (!first[it.c.rar]) { first[it.c.rar] = Math.round(w.t / 60); console.log(`  första ${it.c.rar} (${it.c.id}) efter ${first[it.c.rar]} min`); } bought++; w.walkers.find((k) => k.owner === p && k.slot !== undefined && (k.x = 99)); }
  }
  for (const k of w.walkers) if (k.owner === p) { p.slots[k.slot].walk = false; k.done = true; }
  w.walkers = w.walkers.filter((k) => !k.done);
  // ät
  const tot = incomeOf(p) / (Math.pow(p.r / K.START_R, K.MULT_EXP));
  let ei = -1; for (let i = 0; i < p.open; i++) { const s = p.slots[i]; if (s && !s.walk && canEat(p.r, CR[s.t]) && slotIncome(s) < tot * EATQ && (ei < 0 || CR[s.t].r > CR[p.slots[ei].t].r)) ei = i; }
  if (ei >= 0 && w.t % 20 < dt) { const s = p.slots[ei], c = CR[s.t]; p.money += s.acc; p.slots[ei] = null; p.r = Math.sqrt(p.r * p.r + c.r * c.r * (s.g ? K.GOLD_GAIN : 1) * smallFood(p.r, c)); eaten++; }
  // köp fler socklar
  const sc = upCost('slots', p.open - 6); if (p.open < 10 && p.money > sc * 1.5) { p.money -= sc; p.open++; }
  if (w.t > tWorld && p.r * 2 >= WORLDS[2].gate) {
    tWorld = w.t + 30; const cap = p.money * 1.5 + incomeOf(p) * 120;
    const best = (pool) => Math.max(0, ...pool.filter((c) => c.price <= cap).map((c) => c.inc));
    const nw = best(POOL[2]) > best(POOL[1]) ? 2 : 1;
    if (nw !== w.world) { w.world = nw; w.pool = POOL[nw]; w.belt.length = 0; if (nw === 2 && !firstMoon) { firstMoon = 1; console.log(`  Månbasen efter ${Math.round(w.t / 60)} min`); } }
  }
  if (w.t > tLog) { tLog = w.t + LOGM * 60; const g = nextGoal(p.r); console.log(`${String(Math.round(w.t / 60)).padStart(3)} min  $${fmt(p.money).padStart(7)}  ${fmt(incomeOf(p)).padStart(6)}/s  storlek ${sizeM(p.r)} m  v${w.world} socklar ${p.open}  köpt ${bought} ätit ${eaten}  bas: ${p.slots.filter(Boolean).map((s) => s.t + (s.g ? '*' : '')).join(',')}  nästa: ${g ? g.c.id + ' ' + g.needM + ' m' : '-'}`); }
}
