// Balansprov utan grafik: en bot spelar som spelaren. node tools/balance.mjs [skicklighet 0–1] [uppgraderingsnivå]
import { createGame, step, standings, sizeM } from '../js/game.js';
import { levelDef } from '../js/data.js';
const skill = +(process.argv[2] ?? 0.7), upl = +(process.argv[3] ?? 0);
const levels = (process.env.BANOR || '1,2,3,6,9,12,18,24').split(',').map(Number);
for (const n of levels) {
  const res = [];
  for (let s = 1; s <= 5; s++) {
    const g = createGame({ level: n, seed: s * 7919 + n, up: { size: upl, speed: upl, gulp: upl, time: upl } });
    Object.assign(g.player, { bot: true, skill });
    let deaths = 0;
    while (!g.over) { step(g, 1 / 30); for (const e of g.events) if (e.type === 'eatEater' && e.victim === g.player) deaths++; }
    const st = standings(g), place = st.indexOf(g.player) + 1, m = sizeM(g.player.r), L = levelDef(n);
    res.push({ m, place, stars: L.stars.filter((x) => m >= x).length, coins: g.coins, deaths, top: sizeM(st[0].r) });
  }
  const L = levelDef(n), avg = (k) => (res.reduce((a, r) => a + r[k], 0) / res.length).toFixed(1);
  console.log(`bana ${String(n).padStart(2)} mål ${L.stars.join('/')} m  →  storlek ${avg('m')} m, plats ${avg('place')}/${L.rivals + 1}, stjärnor ${avg('stars')}, mynt ${avg('coins')}, uppäten ${avg('deaths')}, störst ${avg('top')} m   [${res.map((r) => r.m).join(' ')}]`);
}
if (process.env.SPAR) {   // tidslinje för en runda: SPAR=bana
  const g = createGame({ level: +process.env.SPAR, seed: 1 }); Object.assign(g.player, { bot: true, skill });
  let next = 0; while (!g.over) { step(g, 1 / 30); if (g.t >= next) { next += 10; console.log(`${g.t.toFixed(0).padStart(4)} s  ${g.eaters.map((e) => (e === g.player ? '*' : '') + sizeM(e.r)).join('  ')}`); } }
}
