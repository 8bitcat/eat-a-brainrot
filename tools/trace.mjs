// Vad äter alla? node tools/trace.mjs <bana> <seed>
import { createGame, step, sizeM } from '../js/game.js';
const u = +(process.argv[4] || 0); const g = createGame({ level: +process.argv[2], seed: +process.argv[3] || 1, up: { size: u, speed: u, gulp: u, time: u } }); Object.assign(g.player, { bot: true, skill: 0.55 });
const src = new Map(); g.eaters.forEach((e) => src.set(e, { cr: 0, prop: 0, kill: 0, bump: 0, died: 0 }));
while (!g.over) {
  const before = new Map(g.eaters.map((e) => [e, e.mass]));
  step(g, 1 / 30);
  for (const ev of g.events) {
    if (ev.type === 'eat' || ev.type === 'botEat') { const e = ev.who || g.player; src.get(e)[ev.ent.kind === 'cr' ? 'cr' : 'prop'] += e.mass - before.get(e); }
    if (ev.type === 'eatEater') { src.get(ev.who).kill += ev.who.mass - before.get(ev.who); src.get(ev.victim).died++; }
  }
}
for (const e of g.eaters) { const s = src.get(e); console.log(`${(e === g.player ? '*' : '') + e.name}`.padEnd(12), `${sizeM(e.r)} m`.padEnd(8), `brainrots +${s.cr.toFixed(1)}  saker +${s.prop.toFixed(1)}  slem +${s.kill.toFixed(1)}  dog ${s.died}`); }
