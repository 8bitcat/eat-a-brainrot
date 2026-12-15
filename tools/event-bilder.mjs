// Bilderna till In-App Event «Moon Base Launch» (app/tools/asc-event.mjs bilder moonlaunch app/store/handelse/moonlaunch):
// Månbasen ur spelet utan knappar och etiketter. node tools/event-bilder.mjs   (servern: node tools/serve.mjs)
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/');
const { chromium } = require('playwright');
const UT = 'D:/GamesProjects/eat-a-brainrot/app/store/handelse/moonlaunch'; fs.mkdirSync(UT, { recursive: true });
const b = await chromium.launch({ headless: true, channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
for (const [W, H, fil] of [[1920, 1080, 'kort'], [1080, 1920, 'sida']]) {
  const p = await b.newPage({ viewport: { width: W / 2, height: H / 2 }, deviceScaleFactor: 2 });
  await p.addInitScript(() => {
    localStorage.clear(); localStorage.setItem('eatabrainrot.lang', 'en');
    const S = (t, g = 0) => ({ t, g, acc: 0 });
    localStorage.setItem('eatabrainrot.save2', JSON.stringify({ money: 4.2e9, r: 2.1, tut: 3, guide: -1, news11: true, world: 2, moonOpen: true, visited: { 1: true, 2: true }, lastSeen: Date.now(), notisAsked: true, skin: 'moon', hat: 'antenna',
      base: { open: 10, slots: [S('ufo'), S('rocket', 1), S('alien'), S('moonowl'), S('satellite'), S('comet', 1), S('helmet'), S('station'), S('meteor'), S('telescope')] },
      dex: { ufo: { n: 1, eaten: 0, gold: 0 } } }));
  });
  await p.addStyleTag({ content: '' }).catch(() => {});
  await p.goto('http://localhost:8971/index.html?seed=11&shot=1'); await p.waitForTimeout(3000);
  await p.addStyleTag({ content: '#hud,#actions,#labels,#floaters,#joy,#toast,#guide,#reward{display:none!important}' });
  await p.evaluate(() => { const pl = window.__eab.world.player; pl.x = -6; pl.z = 2; });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${UT}/${fil}.png` });
  await p.close();
}
await b.close(); console.log('klart', UT);
