// Prov för 1.2 (rapportens förslag): node tools/prov-12.mjs [bredd] [höjd]   (PORT=18971 om servern går där)
// Spelare som kommit en bit: alla rutor, erbjudandet, bandets timmar, SLÅ IHOP, ÅNGRA, plundring, resan, Stora smällen.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/');
const { chromium } = require('playwright');
const W = +(process.argv[2] || 390), H = +(process.argv[3] || 844), PORT = process.env.PORT || 8971, OUT = 'shots/prov12';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ headless: true, channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true }); const errs = [], st = [];
p.on('pageerror', (e) => errs.push('pageerror: ' + e.stack));
p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await p.exposeFunction('__st8', (n) => st.push(n));
const yday = new Date(Date.now() - 864e5); const yd = `${yday.getFullYear()}-${String(yday.getMonth() + 1).padStart(2, '0')}-${String(yday.getDate()).padStart(2, '0')}`;
await p.addInitScript(({ yd }) => {
  if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('eatabrainrot.lang', 'sv');
  const slots = Array(10).fill(null); slots[0] = { t: 'toast', g: 0, acc: 50 }; slots[1] = { t: 'toast', g: 0, acc: 5 }; slots[2] = { t: 'trippi', g: 1, acc: 0 };
  localStorage.setItem('eatabrainrot.save2', JSON.stringify({ money: 2000, r: 0.8, base: { slots, open: 6 }, tut: 3, guide: -1, news11: true, firstDay: yd, days: 1, lastDay: yd, dex: { toast: { n: 3, eaten: 5, gold: 0 } }, lastSeen: Date.now() - 3600e3 }));
  const h = setInterval(() => { if (globalThis.stats8) { const o = globalThis.stats8.h; globalThis.stats8.h = (n) => { window.__st8?.(n); try { o.call(globalThis.stats8, n); } catch {} }; clearInterval(h); } }, 20);
}, { yd });
const ok = (n, v) => console.log((v ? '✓ ' : '✗ ') + n);
const shot = async (n) => { await p.waitForTimeout(350); await p.screenshot({ path: `${OUT}/${n}-${W}x${H}.png` }); };
await p.goto(`http://localhost:${PORT}/index.html?seed=5&shot=1&rush=gold`); await p.waitForTimeout(3000);
await shot('01-borta');
// balansen: ett erbjudande per start. Startpaketet visas nu, så bortarutan har inget erbjudande.
ok('borta-rutan utan erbjudande', await p.evaluate(() => !/Dubbel inkomst/.test(document.querySelector('#rwText').textContent)));
await p.click('#rwNo').catch(() => p.click('#rwOk')); await p.waitForTimeout(600);
ok('erbjudandet visas (dag 2, 1,6 m)', await p.evaluate(() => !document.querySelector('#reward').hidden && !!window.__eab.save.offer.at));
await shot('02-erbjudande'); await p.click('#rwNo'); await p.waitForTimeout(300);
ok('märke på Butik', await p.evaluate(() => !document.querySelector('#shopBadge').hidden));
ok('Guldregn-skylten', await p.evaluate(() => !document.querySelector('#rush').hidden && window.__eab.world.goldMul > 1));
// pengarutan öppnar butiken
const mb = await (await p.$('.moneybox')).boundingBox(); await p.touchscreen.tap(mb.x + mb.width / 2, mb.y + mb.height / 2); await p.waitForTimeout(500);
ok('pengarutan öppnar Butik', await p.evaluate(() => !document.querySelector('#panel').hidden && document.querySelector('#ptitle').textContent === 'Butik'));
ok('startpaketet först med nedräkning', await p.evaluate(() => /Startpaket/.test(document.querySelector('#pbody .row b').textContent) && !!document.querySelector('[data-cd]')));
await shot('03-butik');
for (const n of ['upgrades', 'book', 'missions', 'worlds', 'skins', 'daily', 'settings']) { await p.evaluate((n) => window.__eab.openPanel(n), n); await shot('04-' + n); }
ok('Krafter: Saknar-rad eller köpbar', await p.evaluate(() => { window.__eab.openPanel('upgrades'); return document.querySelectorAll('#pbody .row').length >= 5; }));
ok('Boken har flikar', await p.evaluate(() => { window.__eab.openPanel('book'); return document.querySelectorAll('#pbody .tabs button').length === 2; }));
ok('Uppdrag: dagens tre + passet', await p.evaluate(() => { window.__eab.openPanel('missions'); return document.querySelectorAll('#pbody .row.dm').length === 3 && document.querySelectorAll('#pbody .pstep').length === 20; }));
await p.evaluate(() => document.querySelector('#pclose').click());
// SLÅ IHOP: ställ slemmet vid sockel 0 (två toast)
await p.evaluate(() => { const w = window.__eab.world, [x, z] = window.__eab.slotPos(0, 0); w.player.x = x + 1.2; w.player.z = z; });
await p.waitForTimeout(500); ok('SLÅ IHOP syns', await p.evaluate(() => !document.querySelector('#btnMerge').hidden));
await shot('05-slaihop');
await p.click('#btnMerge'); await p.waitForTimeout(400);
ok('ihopslagen till gyllene', await p.evaluate(() => { const s = window.__eab.world.player.slots; return s.filter((x) => x?.t === 'toast').length === 1 && s.find((x) => x?.t === 'toast').g === 1; }));
// SÄLJ + ÅNGRA
await p.evaluate(() => { const w = window.__eab.world, [x, z] = window.__eab.slotPos(0, 2); w.player.x = x + 1.2; w.player.z = z; }); await p.waitForTimeout(500);
await p.click('#btnSell'); await p.waitForTimeout(300); ok('ÅNGRA syns', await p.evaluate(() => !document.querySelector('#btnUndo').hidden));
await shot('06-angra');
await p.click('#btnUndo'); await p.waitForTimeout(300); ok('ångrad', await p.evaluate(() => window.__eab.world.player.slots[2]?.t === 'trippi'));
// plundring: gå in i rival 1:s hus vid en sockel
const raid = await p.evaluate(() => { const w = window.__eab.world, o = w.owners[1], i = o.slots.findIndex((s) => s && !s.walk); if (i < 0) return false; const [x, z] = window.__eab.slotPos(o.house, i); w.player.r = 2; w.player.x = x + 0.4; w.player.z = z + 0.4; return true; });
await p.waitForTimeout(600); ok('plundringsmål hos rivalen', raid && await p.evaluate(() => window.__eab.world.target?.kind === 'raid'));
await shot('07-plundra');
// ny storlek + Stora smällen + resan
await p.evaluate(() => { window.__eab.world.player.r = 2.6; window.__eab.sync(); window.__eab.openPanel('worlds'); }); await shot('08-varldar-5m');
ok('Stora smällen-knappen', await p.evaluate(() => !!document.querySelector('.wcard.prest.ready button')));
await p.evaluate(() => document.querySelector('.wcard.w2 button')?.click()); await p.waitForTimeout(500); await shot('09-resan'); await p.waitForTimeout(1800);
ok('resan till Månbasen', await p.evaluate(() => window.__eab.world.world === 2));
await p.evaluate(() => { document.querySelector('#rwOk').click(); window.__eab.openPanel('worlds'); }); await p.waitForTimeout(300);
await p.evaluate(() => document.querySelector('.wcard.prest.ready button').click()); await p.waitForTimeout(300); await p.click('#rwOk'); await p.waitForTimeout(1200);
ok('Stora smällen: 1 m, +25 %', await p.evaluate(() => window.__eab.save.prest === 1 && window.__eab.world.player.r === 0.5 && window.__eab.world.world === 1));
await shot('10-smallen');
ok('samlarkompisen finns kvar (rBest 5,2 m)', await p.evaluate(() => window.__eab.world.pet === true));
console.log('stats8:', [...new Set(st)].join(' '));
console.log(errs.length ? errs.join('\n') : 'inga fel'); await b.close(); process.exit(errs.length ? 1 : 0);
