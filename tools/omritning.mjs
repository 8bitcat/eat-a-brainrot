// Före- och efterbilder till omritningen (OMRITNING.md): node tools/omritning.mjs <fore|efter> [scen,scen]   (servern: node tools/serve.mjs 8463)
// → tools/out/omritning/<scen>-<fore|efter>.png i 390×844 (2×). Scenerna körs fyra åt gången i samma webbläsare.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/');
const { chromium } = require('playwright');
const SLAG = process.argv[2] || 'efter', BARA = process.argv[3]?.split(','), PORT = process.env.PORT || 8463, UT = 'tools/out/omritning';
fs.mkdirSync(UT, { recursive: true });
const S = (t, g = 0, acc = 0) => ({ t, g, acc });
const MANGA = 'tim,tomato,trippi,toast,bubble,snail,sock,cup,bulb,slipper,banana,sponge,cone,brocco,clock,drum,pizza,umbrella,giraffe,lion,cactus,guitar,scooter,fridge,sofa,balloon'.split(',');
const dex = Object.fromEntries(MANGA.map((id, i) => [id, { n: 1 + (i % 3), eaten: i % 2, gold: i % 7 ? 0 : 1 }]));
const RIK = { money: 1834500, r: 1.6, tut: 3, guide: -1, news11: true, notisAsked: true, days: 4, firstDay: '2026-12-10', offer: { at: 1 }, pet: true, raidHint: 1, dex, seen: {}, up: { luck: 4, speed: 2, mouth: 1 },
  base: { open: 8, slots: [S('fridge', 0, 42000), S('drum', 0, 15200), S('sofa', 1, 30900), S('giraffe', 0, 5400), S('lion', 0, 4100), S('pizza', 0, 1800), S('banana', 1, 900), S('snail', 0, 300), null, null] } };
const MANE = { ...RIK, r: 2.1, world: 2, moonOpen: true, visited: { 1: true, 2: true }, hat: 'antenna', base: { open: 9, slots: [S('ufo', 0, 9000), S('rocket', 1, 4200), S('alien', 0, 31000), S('moonowl'), S('satellite', 0, 2600), S('comet', 1, 12000), S('helmet'), null, null, null] } };
const till = (x, z, dir) => (p) => p.evaluate(([x, z, dir]) => { const w = window.__eab.world.player; w.x = x; w.z = z; w.dir = dir; }, [x, z, dir]);
const ruta = (n) => async (p) => { await p.evaluate((n) => window.__eab.openPanel(n), n); };
const SCENER = {
  boot: [null, null, { boot: 1 }],
  guide: [null, null],
  bandet: [RIK, till(3.4, 0, -1.57)],
  basen: [RIK, till(-14, 0, 0.2)],
  bas_sockel: [{ ...RIK, r: 0.95 }, till(-15.2, -3.8, -1.57)],
  rival: [RIK, till(12, 0, 0.3)],
  portal: [RIK, till(5.5, -44, 0.3)],
  fontan: [RIK, till(-23, -41, 0.2)],
  kiosk: [RIK, till(22, -13, 0)],
  mane_band: [MANE, till(3.4, 0, -1.57)], mane_bas: [MANE, till(-14, 0, 0.2)], mane_kupol: [MANE, till(-23, -41, 0.2)], mane_flagga: [MANE, till(22, -13, 0)],
  bok: [RIK, ruta('book')], krafter: [RIK, ruta('upgrades')], slem: [RIK, ruta('skins')], varldar: [RIK, ruta('worlds')], uppdrag: [RIK, ruta('missions')], gava: [RIK, ruta('daily')], butik: [RIK, ruta('shop')], vanner: [RIK, ruta('friends')], installningar: [RIK, ruta('settings')],
  ater: [{ ...RIK, r: 1.6 }, async (p) => { await p.evaluate(() => { const w = window.__eab.world, [x, z] = window.__eab.slotPos(0, 3); w.player.x = x + 1.6; w.player.z = z; }); await p.waitForTimeout(300); await p.keyboard.down('KeyE'); await p.waitForTimeout(450); }],
  resan: [{ ...RIK, moonOpen: true, r: 2.1 }, async (p) => { await p.evaluate(() => { window.__eab.openPanel('worlds'); }); await p.evaluate(() => document.querySelector('.wcard.w2 button')?.click()); await p.waitForTimeout(480); }, { snabb: 1 }],
};
const b = await chromium.launch({ headless: true, channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const fel = [], ko = Object.keys(SCENER).filter((n) => !BARA || BARA.includes(n));
async function scen(n) {
  const [save, gor, o = {}] = SCENER[n];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'sv-SE' }), p = await ctx.newPage(); p.setDefaultTimeout(20000);
  p.on('pageerror', (e) => fel.push(`${n}: ${e.message}`)); p.on('console', (m) => m.type() === 'error' && !/ERR_FAILED|404/.test(m.text()) && fel.push(`${n}: ${m.text()}`));
  await p.route(/8bitcat\.io/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"CHOMP7","namn":"Hungry Chomp 77","lada":[],"vanner":[{"kod":"MEGA42","namn":"Mega Muncher 42","inne":true,"bas":[]}],"bud":[]}' }));
  await p.addInitScript((s) => { localStorage.setItem('eatabrainrot.lang', 'sv'); if (s) { s.lastSeen = Date.now(); localStorage.setItem('eatabrainrot.save2', JSON.stringify(s)); } }, save);
  await p.goto(`http://localhost:${PORT}/index.html?seed=7&shot=1`, { waitUntil: o.boot ? 'commit' : 'load' });
  if (o.boot) { await p.waitForSelector('#boot .logo'); await p.evaluate(() => document.fonts.ready); await p.addStyleTag({ content: '#guide{display:none!important}#boot{opacity:1!important;transition:none!important}' }); await p.waitForTimeout(700); }
  else {
    await p.waitForFunction(() => window.__eab?.world, null, { timeout: 20000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const r = document.querySelector('#reward'); if (!r.hidden) (document.querySelector('#rwNo') || document.querySelector('#rwOk')).click(); });
    if (gor) await gor(p); await p.waitForTimeout(o.snabb ? 10 : 1100);
  }
  await p.screenshot({ path: `${UT}/${n}-${SLAG}.png` }); await ctx.close();
}
// alla figurer, saker och hattar som ark
async function ark(set, only, namn) {
  const p = await b.newPage({ viewport: { width: 1500, height: 1000 } }); p.on('pageerror', (e) => fel.push(`ark ${namn}: ${e.message}`));
  await p.goto(`http://localhost:${PORT}/tools/ark.html?set=${set}&${only}`); await p.waitForFunction(() => window.__done, null, { timeout: 20000 });
  await p.screenshot({ path: `${UT}/ark-${namn}-${SLAG}.png` }); await p.close();
}
const jobb = ko.map((n) => () => scen(n));
if (!BARA || BARA.includes('ark')) { for (let i = 0; i < 5; i++) jobb.push(() => ark('cr', `fr=${i * 24}&n=24`, 'figurer' + (i + 1))); jobb.push(() => ark('prop', '', 'saker'), () => ark('hat', '', 'hattar'), () => ark('chomp', '', 'slem')); }
await Promise.all([0, 1, 2, 3].map(async () => { while (jobb.length) await jobb.shift()().catch((e) => fel.push(e.message.slice(0, 300))); }));
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 2500))]); console.log(fel.length ? [...new Set(fel)].join('\n') : 'inga fel'); process.exit(fel.length ? 1 : 0);
