// Provar balansen i telefonmått: node tools/balans-prov.mjs [minuter] [sparfiler.json]   (servern: node tools/serve.mjs 18973, PORT=18973)
// 1. En ny spelare: styrs med tangenterna som en vanlig spelare (går, KÖP, håll ÄT, hämtar pengar, köper första kraften). Tiderna skrivs ut.
// 2. En sparfil från före balansen: inget försvinner, rutorna visas. Bilder i shots/balans/.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/')('playwright');
const MIN = +(process.argv[2] || 6), PORT = process.env.PORT || 18973, OUT = 'shots/balans'; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ headless: true, channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), errs = [];
const sida = async (init, arg) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'sv-SE' }), p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.stack)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); }); await p.addInitScript(init, arg); return p; };
if (MIN > 0) {
  const p = await sida(() => { if (!sessionStorage.getItem('x')) { localStorage.clear(); sessionStorage.setItem('x', 1); } localStorage.setItem('eatabrainrot.lang', 'sv'); });
  await p.goto(`http://localhost:${PORT}/index.html`); await p.waitForFunction(() => window.__eab && document.querySelector('#boot').classList.contains('gone'), null, { timeout: 60000 });
  const t0 = Date.now(), T = {}; const nar = (k) => { if (!T[k]) { T[k] = ((Date.now() - t0) / 1000).toFixed(0) + ' s'; console.log(k, T[k]); } };
  await p.evaluate(async () => {
    const G = await import('./js/game.js'), D = await import('./js/data.js'), nere = new Set(), E = window.__eab;
    const ev = (t, code) => window.dispatchEvent(new KeyboardEvent(t, { code, key: code, bubbles: true })), satt = (l) => { for (const k of ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'Space']) { const v = l.includes(k); if (v && !nere.has(k)) { nere.add(k); ev('keydown', k); } else if (!v && nere.has(k)) { nere.delete(k); ev('keyup', k); } } };
    const till = (x, z) => { const q = E.world.player, dx = x - q.x, dz = z - q.z, l = []; if (Math.abs(dx) > 0.5) l.push(dx < 0 ? 'KeyA' : 'KeyD'); if (Math.abs(dz) > 0.5) l.push(dz < 0 ? 'KeyW' : 'KeyS'); return l; };
    let hamtar = -1, klick = 0; const Z = [-7.6, -3.8, 0, 3.8, 7.6];
    setInterval(() => {
      const w = E.world, q = w.player, nu = performance.now();
      if (!document.querySelector('#reward').hidden || !document.querySelector('#panel').hidden) return satt([]);
      const min = Math.min(...['speed', 'luck', 'mouth'].map((k) => D.upCost(k, E.save.up[k]))), bas = q.slots.filter((s) => s && !s.walk), spar = !E.save.up.speed && q.money + bas.reduce((a, s) => a + s.acc, 0) >= min * 0.6;
      if (E.save.guide === 3) { const i = q.slots.findIndex((s) => s && !s.walk); if (i >= 0) { const [x, z] = G.slotPos(0, i), l = till(x, z); return satt(w.target?.kind === 'slot' && D.canEat(q.r, w.target.c) ? ['Space'] : l); } }
      const lada = bas.reduce((a, s) => a + s.acc, 0);
      if (hamtar < 0 && (lada > 20 || (E.save.guide === 2 && lada >= 1))) hamtar = 0;
      if (hamtar >= 0) { const l = till(-14.9, Z[hamtar]); if (!l.length && ++hamtar > 4) hamtar = -1; return satt(l); }
      satt(till(-4.2, 0));
      const tg = w.target, fri = q.slots.slice(0, q.open).some((s) => !s), hem = w.belt.filter((i) => i.price <= q.money && i.z > -14 && i.z < 1).sort((a, b) => b.inc - a.inc)[0];
      if (!spar && tg?.kind === 'belt' && fri && tg.item.price <= q.money && tg.item === hem && nu > klick) { klick = nu + 600; ev('keydown', 'Space'); setTimeout(() => ev('keyup', 'Space'), 60); }
    }, 50);
  });
  let sista = 0;
  while (Date.now() - t0 < MIN * 60000) {
    const s = await p.evaluate(() => { const E = window.__eab, w = E.world.player; document.querySelector('#guide [data-g=next]:not([hidden])')?.click(); const r = document.querySelector('#reward'); if (!r.hidden) document.querySelector('#rwNo:not([hidden])')?.click() ?? document.querySelector('#rwOk').click();
      return { t: E.world.t, m: w.money, r: w.r, g: E.save.guide, dex: Object.keys(E.save.dex).length, acc: w.slots.reduce((a, x) => a + (x ? x.acc : 0), 0), up: E.save.up, n: Object.values(E.save.dex).reduce((a, d) => a + d.n, 0) }; });
    if (s.n) nar('första köpet'); if (s.g !== 0 && s.n && s.g !== 1 && s.g !== 2) nar('första pengarna hämtade'); if (s.r > 0.5) nar('första ätna');
    if (s.m >= 200 && !s.up.speed && (s.g > 3 || s.g < 0)) { await p.evaluate(() => { window.__eab.openPanel('upgrades'); const k = [...document.querySelectorAll('#pbody .goo.small.gold')].find((x) => x.textContent.startsWith('$')); k?.click(); }); await p.screenshot({ path: `${OUT}/forsta-kraften.png` }); await p.evaluate(() => document.querySelector('#pclose').click()); }
    if (s.up.speed) nar('första kraften');
    if (Date.now() - sista > 60000) { sista = Date.now(); console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s speltid ${s.t.toFixed(0)} $${s.m.toFixed(0)} ${(s.r * 2).toFixed(2)} m figurer ${s.dex} guide ${s.g}`); }
    await p.waitForTimeout(400);
  }
  await p.screenshot({ path: `${OUT}/ny-spelare-slut.png` }); await p.context().close();
}
if (process.argv[3]) {
  const l = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')), s = l[2][2], gml = JSON.parse(s);
  const p = await sida((x) => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.setItem('eatabrainrot.lang', 'sv'); const j = JSON.parse(x); j.lastSeen = Date.now() - 5 * 3600e3; j.guide = -1; j.tut = 3; j.news11 = true; localStorage.setItem('eatabrainrot.save2', JSON.stringify(j)); }, s);
  const vanta = () => p.waitForFunction(() => window.__eab && document.querySelector('#boot').classList.contains('gone'), null, { timeout: 60000 });
  await p.goto(`http://localhost:${PORT}/index.html?shot=1`); await vanta(); await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/gammal-borta.png` });
  const n = await p.evaluate(() => { const E = window.__eab, w = E.world.player; return { m: w.money, r: w.r, up: E.save.up, dex: Object.keys(E.save.dex).length, borta: document.querySelector('#rwTitle').textContent, fel: !w.slots.filter(Boolean).length }; });
  console.log('gammal sparfil', JSON.stringify({ m: gml.money, r: gml.r, up: gml.up, dex: Object.keys(gml.dex).length }), '→', JSON.stringify(n), n.m >= gml.money && n.r >= gml.r && !n.fel ? '✓' : '✗');
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { const r = document.querySelector('#reward'); if (!r.hidden) (document.querySelector('#rwNo') || document.querySelector('#rwOk')).click(); }); await p.waitForTimeout(500); }
  for (const x of ['upgrades', 'missions', 'daily', 'shop', 'book', 'worlds']) { await p.evaluate((x) => window.__eab.openPanel(x), x); await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/gammal-${x}.png` }); const bred = await p.evaluate(() => { const o = document.querySelector('#pbody'); return o.scrollWidth - o.clientWidth; }); console.log(x, bred > 1 ? '✗ går utanför med ' + bred : '✓'); }
  await p.evaluate(() => window.__eab.sync()); await p.reload(); await vanta(); const m2 = await p.evaluate(() => window.__eab.world.player.money); console.log('omstart', m2 >= n.m && m2 < n.m * 1.5 ? '✓ pengarna räknas inte om igen' : '✗ ' + m2 + ' mot ' + n.m);
}
console.log(errs.length ? errs.join('\n') : 'inga fel'); await Promise.race([b.close(), new Promise((r) => setTimeout(r, 4000))]); process.exit(errs.length ? 1 : 0);
