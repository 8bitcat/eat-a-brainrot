// Bild av alla modeller: node tools/shot-models.mjs [cr|prop] [rot] [id,id,…] [namn]   (servern: node tools/serve.mjs)
//   med id-lista visas bara de modellerna, större; bilden blir shots/models-<namn>.png
import { createRequire } from 'node:module';
const require = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/');
const { chromium } = require('playwright');
const set = process.argv[2] || 'cr', rot = process.argv[3] || '0.5', only = process.argv[4] || '', namn = process.argv[5] || set;
const b = await chromium.launch({ headless: true, channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1800, height: 900 } }); const errs = [];
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto(`http://localhost:8971/tools/models-preview.html?set=${set}&rot=${rot}${only ? '&only=' + only : ''}`);
await p.waitForFunction(() => window.__done, null, { timeout: 30000 }).catch(() => {});
await p.screenshot({ path: `D:/GamesProjects/eat-a-brainrot/shots/models-${namn}.png` });
console.log(errs.length ? errs.join('\n') : 'ok'); await b.close(); process.exit(0);
