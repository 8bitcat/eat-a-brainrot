// En bild av valda modeller: node tools/arkvy.mjs "<fråga till ark.html>" <ut.png>   t.ex. "set=cr&only=pizza,bus&rot=0.5"
import { createRequire } from 'node:module';
const { chromium } = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/')('playwright');
const b = await chromium.launch({ headless: true, channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
p.on('pageerror', (e) => console.log(e.message)); await p.goto(`http://localhost:${process.env.PORT || 8463}/tools/ark.html?${process.argv[2]}`); await p.waitForFunction(() => window.__done, null, { timeout: 30000 }); await p.screenshot({ path: process.argv[3] }); await Promise.race([b.close(), new Promise((r) => setTimeout(r, 2500))]); process.exit();
