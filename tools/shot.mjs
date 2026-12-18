// Skärmbilder av spelet: node tools/shot.mjs [start|bot|base|belt|panel:<namn>] [bredd] [höjd]   (servern: node tools/serve.mjs)
//   start: helt ny spelare.  bot: boten spelar i SEK sekunder (env, 20) på 4× fart.
//   eat: GÅ OCH ÄT-knappen och tuggorna (HOLD = ms).  base: en spelare med full bas står vid en sockel (ÄT-knappen).  belt: samma spelare vid bandet (KÖP-knappen).
import { createRequire } from 'node:module';
const require = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/');
const { chromium } = require('playwright');
const what = process.argv[2] || 'start', W = +(process.argv[3] || 1280), H = +(process.argv[4] || 720);
const b = await chromium.launch({ headless: true, channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.stack)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
p.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errs.push(r.status() + ' ' + r.url()); });
const rich = what === 'base' || what === 'belt' || what === 'eat' || what.startsWith('panel:');
if (rich) await p.addInitScript(() => {
  const S = (t, g = 0, acc = 0) => ({ t, g, acc });
  localStorage.setItem('eatabrainrot.save2', JSON.stringify({
    money: 23456, r: 0.95, tut: 3, lastSeen: Date.now(), notisAsked: true,
    base: { open: 8, slots: [S('pizza', 0, 820), S('brocco', 0, 310), S('banana', 1, 95), S('toast', 0, 12), S('giraffe', 0, 2400), S('snail'), S('cup', 0, 44), null, null, null] },
    dex: { toast: { n: 3, eaten: 2, gold: 0 }, snail: { n: 2, eaten: 1, gold: 0 }, cup: { n: 1, eaten: 1, gold: 0 }, banana: { n: 1, eaten: 0, gold: 1 }, brocco: { n: 1, eaten: 0, gold: 0 }, pizza: { n: 1, eaten: 0, gold: 0 }, giraffe: { n: 1, eaten: 0, gold: 0 } },
    seen: { toast: 1, snail: 1, cup: 1 }, up: { luck: 2, speed: 1, mouth: 0 },
  }));
});
const q = what === 'bot' ? '?bot=1&fast=1&seed=7' : '?seed=7';
await p.goto(`http://localhost:${process.env.PORT || 8971}/index.html${q}&shot=1${process.env.Q || ''}`);
await p.waitForTimeout(1800);
if (what === 'bot') {
  await p.waitForTimeout(+(process.env.SEK || 20) * 1000);
  console.log(await p.evaluate(() => { const w = window.__eab.world, pl = w.player; return JSON.stringify({ x: pl.x.toFixed(1), z: pl.z.toFixed(1), tg: w.target && w.target.kind, t: w.t.toFixed(0), money: Math.round(pl.money), r: pl.r.toFixed(2), slots: pl.slots.map((s) => s && s.t), dex: window.__eab.save.dex }); }));
} else if (what === 'base') {
  await p.evaluate(() => { const pl = window.__eab.world.player; pl.x = -15.2; pl.z = -3.8; pl.dir = -Math.PI / 2; });   // bredvid brocco-sockeln
  await p.keyboard.down('KeyA'); await p.waitForTimeout(120); await p.keyboard.up('KeyA');
  await p.waitForTimeout(300); await p.keyboard.down('KeyE'); await p.waitForTimeout(+(process.env.HOLD || 350));
} else if (what === 'eat') {   // står vid bandet, trycker GÅ OCH ÄT, håller ÄT när slemmet är framme
  await p.evaluate(() => { const pl = window.__eab.world.player; pl.x = 4; pl.z = 6; });
  await p.waitForTimeout(400); await p.click('#btnGo', { force: true });
  await p.waitForFunction(() => { const tg = window.__eab.world.target; return tg && tg.kind === 'slot'; }, null, { timeout: 20000 }).catch(async () => console.log('fastnade', await p.evaluate(() => { const w = window.__eab.world, pl = w.player; return JSON.stringify({ x: pl.x.toFixed(1), z: pl.z.toFixed(1), r: pl.r, go: document.querySelector('#btnGo').hidden, slots: pl.slots.map((s) => s && s.t) }); })));
  await p.keyboard.down('KeyE'); await p.waitForTimeout(+(process.env.HOLD || 600));
} else if (what === 'belt') {
  await p.evaluate(() => { const w = window.__eab.world, pl = w.player, it = w.belt.filter((b) => b.z < 2 && b.z > -10).sort((a, b) => b.z - a.z)[0]; pl.x = 3.4; pl.z = it ? it.z + 1.6 : 0; pl.dir = -Math.PI / 2; });
  await p.waitForTimeout(600);
} else if (what.startsWith('panel:')) { await p.evaluate((n) => window.__eab.openPanel(n), what.slice(6)); await p.waitForTimeout(500); }
await p.waitForTimeout(400);
await p.screenshot({ path: `D:/GamesProjects/eat-a-brainrot/shots/${what.replace(':', '-')}-${W}x${H}.png` });
console.log(errs.length ? errs.join('\n') : 'inga fel'); await b.close(); process.exit(0);
