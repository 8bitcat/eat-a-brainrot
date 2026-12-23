// Byten i spelet på riktigt: två webbläsare (Anna och Bo) mot eatabrainrot.8bitcat.io. Anna lägger till Bo, budar sin
// gyllene Semaforo mot Bos Sottomarino med knapparna i rutan «Vänner», Bo trycker BYT!, och båda baserna kollas.
//   node tools/trade-test.mjs [bredd] [höjd]      (servern: node tools/serve.mjs)  → shots/trade-*.png
// Testspelarna tas bort på slutet (/test/stada, nyckeln i C:\Users\palss\.secrets\eatabrainrot-test.txt).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/');
const { chromium } = require('playwright');
const W = +(process.argv[2] || 1280), H = +(process.argv[3] || 720), SHOTS = 'D:/GamesProjects/eat-a-brainrot/shots/';
const b = await chromium.launch({ headless: true, channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const errs = [], koder = [];
let fel = 0; const ok = (v, s) => { console.log((v ? '✓ ' : '✗ ') + s); if (!v) fel++; };
async function player(name, slots) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, locale: 'sv-SE' });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(name + ' pageerror: ' + e.stack));
  p.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errs.push(name + ': ' + m.text()));
  await p.addInitScript(([slots]) => {
    if (localStorage.getItem('eatabrainrot.save2')) return;
    localStorage.setItem('eatabrainrot.save2', JSON.stringify({ money: 5000, r: 0.9, tut: 3, news11: true, guide: -1, lastSeen: Date.now(), notisAsked: true, base: { open: 8, slots: [...slots, ...Array(10 - slots.length).fill(null)] } }));
  }, [slots]);
  await p.goto(`http://localhost:${process.env.PORT || 8971}/index.html?seed=3&shot=1`);
  await p.waitForTimeout(1500);
  return p;
}
const S = (t, g = 0) => ({ t, g, acc: 5 });
const slotsOf = (p) => p.evaluate(() => window.__eab.world.player.slots.map((s) => s && (s.g ? 'G:' : '') + s.t + (s.walk ? '*' : '')));
try {
  const A = await player('Anna', [S('trafficlight', 1), S('eraser'), S('tomato')]);
  const B = await player('Bo', [S('submarine'), S('snail')]);
  // Anna: rutan Vänner → skaffa vänkod med knappen
  await A.evaluate(() => window.__eab.openPanel('friends'));
  await A.waitForTimeout(400); await A.screenshot({ path: SHOTS + 'trade-1-start.png' });
  await A.click('.frbtns button.gold'); await A.waitForFunction(() => window.__eab.FR.registered(), null, { timeout: 15000 });
  const kA = await A.evaluate(() => window.__eab.FR.myCode()); koder.push(kA);
  const kB = await B.evaluate(async () => { await window.__eab.FR.register(); return window.__eab.FR.myCode(); }); koder.push(kB);
  ok(/^[A-Z2-9]{6}$/.test(kA) && /^[A-Z2-9]{6}$/.test(kB), `vänkoder ${kA} ${kB}`);
  // B synkar så att basen finns på servern; Anna skriver in Bos kod
  await B.evaluate(() => window.__eab.FR.sync(() => window.__eab.world.player.slots.map((s) => s ? { t: s.t, g: s.g } : null)));
  await A.waitForTimeout(500); await A.fill('#frCodeIn', kB.toLowerCase()); await A.click('.fradd button');
  await A.waitForSelector('.row.friend', { timeout: 15000 });
  await A.screenshot({ path: SHOTS + 'trade-2-friend.png' });
  ok(true, 'Bo syns i Annas vänlista');
  // välj Bo → vill ha Sottomarino, ge gyllene Semaforo → Skicka bud
  await A.click('.row.friend button'); await A.waitForSelector('.picks');
  await A.locator('.picks').nth(0).locator('.pick').first().click(); await A.waitForTimeout(200);
  await A.locator('.picks').nth(1).locator('.pick').first().click(); await A.waitForTimeout(200);
  await A.screenshot({ path: SHOTS + 'trade-3-pick.png' });
  await A.click('.frbtns button.gold');
  await A.waitForFunction(() => window.__eab.FR.outgoingBids().length === 1, null, { timeout: 15000 });
  ok((await slotsOf(A))[0] === null, 'Annas Semaforo ligger som pant (borta ur basen): ' + JSON.stringify(await slotsOf(A)));
  await A.waitForTimeout(600); await A.screenshot({ path: SHOTS + 'trade-4-sent.png' });
  // Bo: rutan Vänner visar budet → BYT!
  await B.evaluate(() => window.__eab.openPanel('friends'));
  await B.waitForSelector('.bid', { timeout: 20000 }); await B.waitForTimeout(300);
  // brickan tänds vid nästa HUD-varv, som kan dröja på en belastad dator
  ok(await B.waitForFunction(() => !document.querySelector('#frBadge').hidden, null, { timeout: 5000 }).then(() => true, () => false), 'Bo har en bricka på Vänner-knappen');
  await B.screenshot({ path: SHOTS + 'trade-5-offer.png' });
  await B.click('.bid .frbtns button.gold');
  await B.waitForFunction(() => window.__eab.world.player.slots.some((s) => s && s.t === 'trafficlight' && s.g), null, { timeout: 30000 });
  ok(true, 'Bo fick den gyllene Semaforo: ' + JSON.stringify(await slotsOf(B)));
  ok(!(await slotsOf(B)).some((s) => s && s.includes('submarine')), 'Bos Sottomarino är borta');
  await B.evaluate(() => window.__eab.openPanel('book')); await B.evaluate(() => document.querySelector('#pclose').click());
  await B.waitForTimeout(1500); await B.screenshot({ path: SHOTS + 'trade-6-arrived.png' });
  // Anna får Sottomarino vid nästa synk (8 s med rutan öppen)
  await A.waitForFunction(() => window.__eab.world.player.slots.some((s) => s && s.t === 'submarine'), null, { timeout: 40000 });
  ok(true, 'Anna fick Sottomarino: ' + JSON.stringify(await slotsOf(A)));
  ok(await A.evaluate(() => !!window.__eab.save.dex.submarine), 'Sottomarino står i Annas bok');
} catch (e) { ok(false, 'krasch: ' + (e?.stack || e)); }
finally {
  let nyckel = ''; try { nyckel = readFileSync('C:/Users/palss/.secrets/eatabrainrot-test.txt', 'utf8').trim(); } catch { /* */ }
  if (nyckel && koder.length) {
    const r = await fetch('https://eatabrainrot.8bitcat.io/test/stada', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nyckel, koder }) });
    console.log('städat:', (await r.json()).borttagna);
  }
  console.log(errs.length ? errs.join('\n') : 'inga fel i sidorna');
  console.log(fel ? `${fel} FEL` : 'ALLT OK'); await b.close(); process.exit(fel ? 1 : 0);
}
