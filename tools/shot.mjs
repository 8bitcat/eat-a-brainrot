// Skärmbilder av spelet: node tools/shot.mjs [menu|play|panel:<namn>] [bredd] [höjd]   (servern: node tools/serve.mjs)
//   play: startar bana PLAY (env, 1) och styr med tangenter i SEK sekunder (env, 6) innan bilden tas.
import { createRequire } from 'node:module';
const require = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/');
const { chromium } = require('playwright');
const what = process.argv[2] || 'menu', W = +(process.argv[3] || 1280), H = +(process.argv[4] || 720);
const b = await chromium.launch({ headless: true, channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); const errs = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
p.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errs.push(r.status() + ' ' + r.url()); });
const q = what === 'play' ? `?play=${process.env.PLAY || 1}` : what === 'result' ? `?play=${process.env.PLAY || 1}&bot=0.8&fast=10` : '';
await p.goto(`http://localhost:8971/index.html${q}${q ? '&' : '?'}shot=1${process.env.Q || ''}`);
await p.waitForTimeout(1500);
if (what === 'play') {
  const sek = +(process.env.SEK || 6), dirs = ['KeyW', 'KeyD', 'KeyS', 'KeyA'];
  for (let i = 0; i < sek * 2; i++) { const k = dirs[(i >> 1) % 4]; await p.keyboard.down(k); await p.waitForTimeout(500); await p.keyboard.up(k); }
  const info = await p.evaluate(() => { const g = window.__eab.game; return g && { t: g.t.toFixed(1), r: g.player.r.toFixed(2), coins: g.coins, ents: g.ents.filter((e) => e.alive).length }; });
  console.log(JSON.stringify(info));
} else if (what === 'result') {
  await p.waitForFunction(() => window.__eab.state === 'result', null, { timeout: 90000 }); await p.waitForTimeout(1800);
  console.log(await p.evaluate(() => JSON.stringify({ coins: window.__eab.save.coins, stars: window.__eab.save.stars, level: window.__eab.save.level, dex: Object.keys(window.__eab.save.dex).length })));
} else if (what.startsWith('panel:')) { await p.evaluate((n) => window.__eab.openPanel(n), what.slice(6)); await p.waitForTimeout(400); }
await p.screenshot({ path: `D:/GamesProjects/eat-a-brainrot/shots/${what.replace(':', '-')}-${W}x${H}.png` });
console.log(errs.length ? errs.join('\n') : 'inga fel'); await b.close(); process.exit(0);
