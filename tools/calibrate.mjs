// Stjärnmål per bana ur simulering: node tools/calibrate.mjs [seeds] → skriver js/stars.js.
// Boten spelar med skicklighet 0.55 och de uppgraderingar en spelare troligen köpt vid banan.
// Stjärna 1/2/3 = 25/50/80-percentilen av slutstorleken, utjämnad (glidande median över 3 banor) och aldrig lägre än banan innan.
import fs from 'node:fs';
import { createGame, step, sizeM } from '../js/game.js';
import { LEVEL_COUNT } from '../js/data.js';
const seeds = +(process.argv[2] || 20), raw = [];
for (let n = 1; n <= LEVEL_COUNT; n++) {
  const u = Math.min(10, Math.floor((n - 1) / 2.5)), ms = [];
  for (let s = 0; s < seeds; s++) {
    const g = createGame({ level: n, seed: 1000 * n + s, up: { size: u, speed: u, gulp: u, time: u } });
    Object.assign(g.player, { bot: true, skill: 0.55 });
    while (!g.over) step(g, 1 / 30);
    ms.push(sizeM(g.player.r));
  }
  ms.sort((a, b) => a - b);
  const pc = (p) => ms[Math.min(ms.length - 1, Math.floor(p * ms.length))];
  raw.push([pc(0.25), pc(0.5), pc(0.8)]);
  console.error(`bana ${n} upp ${u}: ${ms.join(' ')}`);
}
const med3 = (a, b, c) => [a, b, c].sort((x, y) => x - y)[1];
const out = raw.map((r, i) => r.map((_, k) => med3(raw[Math.max(0, i - 1)][k], r[k], raw[Math.min(raw.length - 1, i + 1)][k])));
for (let i = 0; i < out.length; i++) for (let k = 0; k < 3; k++) {
  if (i) out[i][k] = Math.max(out[i][k], out[i - 1][k]);
  if (k) out[i][k] = Math.max(out[i][k], out[i][k - 1] * 1.3);
  out[i][k] = +out[i][k].toFixed(1);
}
fs.writeFileSync(new URL('../js/stars.js', import.meta.url), `// Stjärnmål (meter) per bana, framräknade med tools/calibrate.mjs ${new Date().toISOString().slice(0, 10)} (${seeds} rundor/bana).\nexport const STARS = ${JSON.stringify(out)};\n`);
console.error(out.map((s, i) => `${i + 1}: ${s.join('/')}`).join('\n'));
