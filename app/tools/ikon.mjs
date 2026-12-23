// Appikonen och startbilden till Xcode-projektet: spelets eget slem Chomp (js/models.js) med munnen på vid gavel och
// Tamburino Tok-Tok (trätrumman) på väg in, mot en solstråle i spelets färger (lime, hjärnrosa, mörklila). Samma modeller, material och ljus som i
// spelet, renderade med three.js i Playwright och gjorda till RGB med PIL (Apple nekar ikoner med alfakanal).
//   node app/tools/ikon.mjs [--byte drum]  (sedan 2026-12-13 vår egen trumma igen, inte Tung Tung Tung Sahur som har varumärkesanspråk) [--vinkel 0.45]
//   - ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png   1024×1024 RGB
//   - Splash.imageset/splash-2732x2732*.png                               lila startbild, samma färger som uppstarten i css/style.css (#boot)
//   - app/out/ikon.png                                                    för granskning
import fs from 'fs';
import http from 'http';
import path from 'path';
import { execFileSync } from 'child_process';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ROOT = path.resolve(APP, '..');
const XC = path.join(APP, 'ios/App/App/Assets.xcassets'), OUT = path.join(APP, 'out');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const BYTE = arg('byte', 'drum'), VINKEL = +arg('vinkel', 0.45);
fs.mkdirSync(OUT, { recursive: true });

const SIDA = `<!doctype html><meta charset="utf-8">
<script type="importmap">{"imports":{"three":"/vendor/three.module.js","three/addons/":"/vendor/addons/"}}</script>
<style>html,body{margin:0}#ruta{position:relative;width:1024px;height:1024px;overflow:hidden;background:radial-gradient(circle at 50% 46%,#ffd6ea 0%,#ff7ab6 42%,#b04aa8 78%,#5a1f6e 100%)}
#sol{position:absolute;left:0;top:0}canvas#c{position:absolute;left:0;top:0}</style>
<div id="ruta"><svg id="sol" width="1024" height="1024">
${Array.from({ length: 14 }, (_, i) => { const a0 = (i / 14) * Math.PI * 2, a1 = a0 + Math.PI / 14, R = 1100, cx = 512, cy = 470; return `<path d="M${cx} ${cy} L${cx + Math.cos(a0) * R} ${cy + Math.sin(a0) * R} L${cx + Math.cos(a1) * R} ${cy + Math.sin(a1) * R}Z" fill="#fff" opacity=".13"/>`; }).join('')}
${Array.from({ length: 16 }, (_, i) => { const r = (n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); }; return `<circle cx="${(r(1) * 1024) | 0}" cy="${(r(2) * 1024) | 0}" r="${(6 + r(3) * 10) | 0}" fill="${['#ffe14d', '#9be24f', '#fff'][i % 3]}" opacity=".85"/>`; }).join('')}
</svg><canvas id="c" width="1024" height="1024"></canvas></div>
<script type="module">
import * as THREE from 'three';
import { CREATURE_MODELS, makeChomp, toyMaterial, studio, LJUS } from '/js/models.js';
const r = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
r.setPixelRatio(1); r.setSize(1024, 1024, false); r.outputColorSpace = THREE.SRGBColorSpace;
const sc = new THREE.Scene();
sc.environment = studio(r); sc.add(new THREE.HemisphereLight(...LJUS.hemi));
const sol = new THREE.DirectionalLight(...LJUS.sol); sol.position.set(-4, 8, 7); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 6; Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); sol.shadow.bias = -0.002; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; sc.add(sol);
const g = new THREE.Group(); sc.add(g);
const ch = makeChomp(0x9be24f); ch.rotation.y = ${VINKEL}; ch.userData.mouth.scale.set(1.2, 1.6, 1.2); g.add(ch);
for (const p of ch.userData.pupils) p.position.y += 0.05;
const geo = CREATURE_MODELS['${BYTE}'](), mat = toyMaterial({ vertexColors: true });
const by = new THREE.Mesh(geo, mat); by.scale.setScalar(0.95); by.position.set(1.5, 0.3, 1.4); by.rotation.set(0.08, -0.4, 0.22); g.add(by);
const sm = toyMaterial({ color: 0xffe14d, vertexColors: false });
for (const [x, y, z, s] of [[1.6, 1.4, 1.1, 0.09], [1.35, 0.35, 1.5, 0.07], [1.75, 0.9, 0.9, 0.06]]) { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 3), sm); k.position.set(x, y, z); g.add(k); }
g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
const box = new THREE.Box3().setFromObject(g), mid = box.getCenter(new THREE.Vector3()), stor = box.getSize(new THREE.Vector3()).length();
const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 200);
const d = stor * 2.2;
cam.position.set(mid.x + 0.6, mid.y + stor * 0.22, mid.z + d);
cam.lookAt(mid); cam.updateMatrixWorld();
const ram = () => { let x0 = 1, x1 = -1, y0 = 1, y1 = -1; for (let i = 0; i < 8; i++) { const p = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(cam); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); } return { x0, x1, y0, y1 }; };
let b = ram(); cam.zoom = 2.3 / Math.max(b.x1 - b.x0, b.y1 - b.y0); cam.updateProjectionMatrix();
b = ram(); cam.setViewOffset(1024, 1024, ((b.x0 + b.x1) / 2) * 512, (-(b.y0 + b.y1) / 2 + 0.02) * 512, 1024, 1024);
r.render(sc, cam);
window.klar = true;
</script>`;

const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/ikon.html') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(SIDA); }
  const f = path.join(ROOT, u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' });
  res.end(fs.readFileSync(f));
}).listen(0);
const port = srv.address().port;
const require = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/');
const { chromium } = require('playwright');
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
page.on('pageerror', (e) => console.log('FEL', e.message));
await page.goto(`http://localhost:${port}/ikon.html`);
await page.waitForFunction(() => window.klar === true, null, { timeout: 60000 });
const raw = path.join(OUT, 'ikon-rgba.png');
await page.locator('#ruta').screenshot({ path: raw });
await browser.close(); srv.close();

const py = `
import sys, os
from PIL import Image
src, xc, out = sys.argv[1:4]
im = Image.open(src).convert('RGB').resize((1024, 1024))
im.save(out + '/ikon.png')
if os.path.isdir(xc):
    im.save(xc + '/AppIcon.appiconset/AppIcon-512@2x.png', optimize=True)
    L = Image.radial_gradient('L').resize((2732, 2732))   # 0 i mitten, 255 i hörnen
    lut = [[], [], []]
    for i in range(256):
        k = i / 255 * 1.9; a, b, t = ((138, 86, 196), (85, 48, 127), min(1, k / .55)) if k < .55 else ((85, 48, 127), (51, 22, 76), min(1, (k - .55) / .5))
        for c in range(3): lut[c].append(int(a[c] + (b[c] - a[c]) * t))
    sp = Image.merge('RGB', [L.point(t) for t in lut])
    for f in ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']:
        sp.save(xc + '/Splash.imageset/' + f, optimize=True)
    print('ikon + startbild klara')
else:
    print('bara app/out/ikon.png (iOS-projektet finns inte än)')
`;
execFileSync('python', ['-c', py, raw, XC, OUT], { stdio: 'inherit' });
console.log(`granska: ${path.join(OUT, 'ikon.png')}`);
