import { createRequire } from 'node:module';
const require = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/');
const { chromium } = require('playwright');
const b = await chromium.launch({ headless: true, channel: 'msedge', args: ['--use-angle=d3d11'] });
const p = await b.newPage({ viewport: { width: 800, height: 600 } });
p.on('pageerror', (e) => console.log('pageerror', e.message)); p.on('console', (m) => console.log('console', m.type(), m.text()));
await p.goto('http://localhost:8971/index.html'); await p.waitForTimeout(1500);
console.log(await p.evaluate(process.argv[2]));
await b.close(); process.exit(0);
