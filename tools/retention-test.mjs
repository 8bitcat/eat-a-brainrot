// Statistik, betygsfråga och «Fler spel» (0.4.1, TRE-REGLER-BRIEF.md). Inget riktigt skickas: anropen till
// stats.8bitcat.io/p fångas och besvaras här, Apples betygsruta är en låtsasplugin (window.__betygTest) och länkarna
// till App Store fångas med window.__flerTest.
//   node tools/retention-test.mjs      (servern: node tools/serve.mjs)  → shots/retention-*.png
import { createRequire } from 'node:module';
const require = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/');
const { chromium } = require('playwright');
const SHOTS = 'D:/GamesProjects/eat-a-brainrot/shots/';
const b = await chromium.launch({ headless: true, channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
let fel = 0; const ok = (v, s) => { console.log((v ? '✓ ' : '✗ ') + s); if (!v) fel++; };
const errs = [], kroppar = [];
try {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'sv-SE', deviceScaleFactor: 2 });
  await ctx.route('https://stats.8bitcat.io/**', async (r) => { kroppar.push(JSON.parse(r.request().postData() || '{}')); await r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
  await ctx.route(/apps\.apple\.com/, (r) => r.abort());
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.stack));
  p.on('console', (m) => m.type() === 'error' && !/favicon|status of 404/.test(m.text()) && errs.push(m.text()));
  p.on('response', (res) => res.status() === 404 && !/\/audio\//.test(res.url()) && errs.push('404 ' + res.url()));   // ljudfilerna saknas tills AI-ljuden är klara (syntesen tar över)
  await p.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });   // stats8 tiger annars i automatiska tester
    window.__betygAnrop = 0; window.__betygTest = { requestReview: () => { window.__betygAnrop++; return Promise.resolve(); } };
    window.__flerTest = (u) => { window.__flerLank = u; };
  });
  await p.goto(`http://localhost:${process.env.PORT || 8971}/index.html?stats8=1&seed=3&shot=1`);
  await p.waitForTimeout(2600);
  const k0 = kroppar[0] || {};
  ok(kroppar.length === 1, `startpingen fångad: ${JSON.stringify(k0)}`);
  ok(k0.a === 'eatabrainrot' && k0.v === '0.4.1' && k0.p === 'webb' && /^\d{4}-\d{2}-\d{2}$/.test(k0.f) && k0.f === k0.d && Array.isArray(k0.h), 'a, v, p, f och d stämmer (ny spelare: f = i dag)');

  // spelhändelser: köp av en episk brainrot, pengar hämtade, äta en episk så att slemmet växer till en ny sort
  const r = await p.evaluate(async () => {
    const E = window.__eab, w = E.world, pl = w.player;
    const { CREATURES } = await import('/js/data.js');
    const epic = CREATURES.find((c) => c.rar === 'epic');
    w.events.push({ type: 'buy', owner: pl, item: { c: epic, gold: false, x: 0, z: 0, price: 1 } }); E.handleEvents(); w.events.length = 0;
    w.events.push({ type: 'collect', x: 0, z: 0, value: 5 }); E.handleEvents(); w.events.length = 0;
    const epic2 = CREATURES.filter((c) => c.rar === 'epic')[1];
    pl.r = 3;   // stort nog för många nya sorter (n ≥ 20)
    w.events.push({ type: 'eat', owner: pl, slot: 0, c: epic2, gold: false, before: 1, after: 3 }); E.handleEvents(); w.events.length = 0;
    return { tut: E.save.tut, betyg: JSON.parse(localStorage.getItem('eatabrainrot.betyg') || '{}') };
  });
  ok(r.tut === 3, 'introduktionen klar (tut 3)');
  ok(r.betyg.glada === 3 && r.betyg.n === 1, `tredje glada ögonblicket ställde frågan: ${JSON.stringify(r.betyg)}`);
  await p.waitForTimeout(2600);
  ok(await p.evaluate(() => window.__betygAnrop) === 1, 'Apples betygsruta anropad en gång (låtsasplugin)');
  // ett fjärde glatt ögonblick: ingen ny fråga på 120 dagar
  await p.evaluate(async () => { const E = window.__eab, w = E.world; const { CREATURES } = await import('/js/data.js'); w.events.push({ type: 'gift', owner: w.player, c: CREATURES.find((c) => c.rar === 'legendary'), gold: false }); E.handleEvents(); w.events.length = 0; });
  await p.waitForTimeout(2600);
  ok(await p.evaluate(() => window.__betygAnrop) === 1, 'ingen ny betygsfråga inom 120 dagar');
  const alla = kroppar.flatMap((k) => k.h || []);
  ok(kroppar.length >= 2, `händelserna skickade i ${kroppar.length - 1} anrop: ${JSON.stringify(kroppar.slice(1))}`);
  for (const h of ['forsta_brainrot', 'forsta_pengar', 'forsta_vinst', 'intro_klar', 'betyg_fragad', 'byte_fick']) ok(alla.includes(h), `händelsen ${h}`);
  ok(kroppar.every((k) => k.i === k0.i), 'samma anonyma id i alla anrop');

  // inställningarna: Fler spel + Betygsätt
  await p.evaluate(() => window.__eab.openPanel('settings'));
  await p.waitForTimeout(400);
  await p.screenshot({ path: SHOTS + 'retention-installningar.png' });
  await p.click('#btnRate'); await p.waitForTimeout(200);
  ok(/id6846432826\?action=write-review$/.test(await p.evaluate(() => window.__flerLank)), 'Betygsätt öppnar App Store-sidan för recension');
  ok(await p.evaluate(() => window.__betygAnrop) === 1, 'knappen visar aldrig Apples ruta');
  await p.click('#btnMore'); await p.waitForTimeout(800);
  await p.screenshot({ path: SHOTS + 'retention-flerspel-sv.png' });
  const appar = await p.$$eval('a.row.more', (as) => as.map((a) => ({ id: a.dataset.app, namn: a.querySelector('b').textContent, ok: a.querySelector('img').naturalWidth === 144 })));
  ok(appar.length === 13 && appar.every((a) => a.ok), `13 appar på svenska med ikoner: ${appar.map((a) => a.namn).join(', ')}`);
  ok(!appar.some((a) => a.id === '6846432826'), 'Eat a Brainrot själv visas inte');
  await p.click('a.row.more >> nth=0'); await p.waitForTimeout(200);
  ok(/apps\.apple\.com\/app\/id6818844405\?pt=129555837&ct=eatabrainrot-flerspel&mt=8/.test(await p.evaluate(() => window.__flerLank)), 'länken har kampanjkoden');
  await p.evaluate(() => { localStorage.setItem('eatabrainrot.lang', 'en'); });
  await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(() => window.__eab.openPanel('more')); await p.waitForTimeout(800);
  const en = await p.$$eval('a.row.more', (as) => as.map((a) => a.dataset.app));
  ok(en.length === 11 && !en.includes('6821125548') && !en.includes('6842198520'), 'på engelska: 11 appar, utan Pixelskolan och Elprisprognos');
  await p.screenshot({ path: SHOTS + 'retention-flerspel-en.png' });
} catch (e) { ok(false, 'krasch: ' + e.stack); }
ok(!errs.length, errs.length ? errs.join('\n') : 'inga fel i sidan');
await b.close();
console.log(fel ? `${fel} FEL` : 'ALLT OK');
process.exit(fel ? 1 : 0);
