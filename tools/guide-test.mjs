// Provar guiden som en helt ny spelare: node tools/guide-test.mjs [bredd] [höjd]   (servern: node tools/serve.mjs)
// Skärmbilder: shots/guide-<steg>-<B>x<H>.png. Klickar som en spelare (inga force-klick genom nedtoningen).
import { createRequire } from 'node:module';
const require = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/');
const { chromium } = require('playwright');
const W = +(process.argv[2] || 1280), H = +(process.argv[3] || 720);
const b = await chromium.launch({ headless: true, channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: W < 900 }); const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.stack));
await p.addInitScript(() => { if (!sessionStorage.getItem('x')) { localStorage.clear(); sessionStorage.setItem('x', 1); } localStorage.setItem('eatabrainrot.lang', new URLSearchParams(location.search).get('lang') || 'sv'); });
await p.goto(`http://localhost:${process.env.PORT || 8971}/index.html?seed=7&shot=1${process.env.Q || ''}`);
const shot = async (n) => { await p.waitForTimeout(450); await p.screenshot({ path: `D:/GamesProjects/eat-a-brainrot/shots/guide-${n}-${W}x${H}.png` }); };
const steg = () => p.evaluate(() => window.__eab.save.guide);
await p.waitForTimeout(2600); console.log('steg', await steg()); await shot('1');
await p.click('#guide [data-g=next]'); console.log('efter Nästa', await steg()); await shot('2');
// gå till bandet: följ en billig brainrot tills KÖP syns
for (let k = 0; k < 60; k++) {
  const ok = await p.evaluate(() => { const w = window.__eab.world, pl = w.player; if (w.target?.kind === 'belt') return true; const it = w.belt.filter((b) => b.price <= 60).sort((a, b) => Math.abs(a.z - pl.z) - Math.abs(b.z - pl.z))[0]; if (it) { pl.x = it.x - 1.6; pl.z = it.z; } return false; });
  if (ok) break; await p.waitForTimeout(120);
}
await p.waitForTimeout(250); await shot('3');
const act = await p.$('#btnAct'); const bb = await act.boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2);
await p.waitForTimeout(400); console.log('efter KÖP', await steg(), 'pengar', await p.evaluate(() => Math.round(window.__eab.world.player.money))); await shot('4');
// vänta tills den gått hem och tjänat en stund, ställ slemmet på dess sockel
await p.evaluate(() => window.__eab.setSpeed(4)); await p.waitForTimeout(5000);
for (let k = 0; k < 30 && (await steg()) === 2; k++) { await p.evaluate(() => { const w = window.__eab.world, pl = w.player, i = pl.slots.findIndex((s) => s && !s.walk); if (i >= 0 && window.__eab.slotPos) { const [x, z] = window.__eab.slotPos(0, i); pl.x = x + (Math.random() - 0.5); pl.z = z; } }); await p.waitForTimeout(300); }
console.log('efter hämta', await steg()); await shot('5');
// håll ÄT
await p.evaluate(() => window.__eab.setSpeed(1));
{ const a = await (await p.$('#btnAct')).boundingBox(); await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await p.waitForTimeout(3500); await p.mouse.up(); }
await p.waitForTimeout(1500); console.log('efter ÄT', await steg()); await shot('6');
{ const a = await (await p.$('.side-btn[data-panel="upgrades"]')).boundingBox(); await p.mouse.click(a.x + a.width / 2, a.y + a.height / 2); }
await p.waitForTimeout(500); console.log('efter Kraft', await steg()); await p.click('#pclose'); await shot('7');
{ const a = await (await p.$('#btnMissions')).boundingBox(); await p.mouse.click(a.x + a.width / 2, a.y + a.height / 2); }
await p.waitForTimeout(500); console.log('efter Uppdrag', await steg()); await p.click('#pclose'); await shot('8');
console.log(errs.length ? errs.join('\n') : 'inga fel'); await b.close(); process.exit(0);
