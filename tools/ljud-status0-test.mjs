// Prov: ljudet laddas även när filservern svarar status 0, som Capacitors WebViewAssetHandler gör på iPhone
// (APPLE-FEL.md, Beacon Beat 5c97e93). fetch() byts mot en som svarar ljudfiler med { ok: false, status: 0 } och
// riktiga bytes. Alla effekter och låten ska avkodas. node tools/ljud-status0-test.mjs   (startar egen server)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const require = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/');
const { chromium } = require('playwright');
const PORT = 8979;
const srv = spawn(process.execPath, ['tools/serve.mjs', String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const br = await chromium.launch({ headless: true, channel: 'msedge', args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await br.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
await page.route('https://**', (r) => r.fulfill({ status: 204, body: '' }));
await page.addInitScript(() => {
  const orig = window.fetch.bind(window);
  window.__status0 = 0;
  window.fetch = async (u, o) => {
    const r = await orig(u, o);
    if (!/audio\/.*\.(m4a|mp3|wav|ogg)(\?|$)/.test(String(u))) return r;
    window.__status0++;
    const ab = await r.arrayBuffer();
    return { ok: false, status: 0, statusText: '', url: String(u), arrayBuffer: async () => ab };
  };
});
await page.goto(`http://localhost:${PORT}/index.html?seed=7`);
await page.waitForTimeout(1500);
await page.mouse.click(640, 360);   // första trycket låser upp ljudet
const s = await page.evaluate(async () => (await import('/js/audio.js')).ljudStatus());
const svar = await page.evaluate(() => window.__status0);
await br.close(); srv.kill();
console.log(`status 0-svar: ${svar} · laddade: ${s.loaded.length}/${s.files} · misslyckade: ${s.failed.length} · låten ${s.musikSek.toFixed(1)} s`);
if (s.failed.length) console.log('misslyckade:', s.failed.join(', '));
if (errs.length) console.log('sidfel:', errs.join(' | '));
const ok = svar > 0 && !s.failed.length && s.loaded.includes('music_game') && s.musikSek > 20 && !errs.length;
console.log(ok ? 'GRÖNT ✓' : 'RÖTT ✗');
process.exit(ok ? 0 : 1);
