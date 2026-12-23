// Game Center-bilder: en 1024×1024 PNG per prestation, med spelets egna ikoner (css/ikoner.css), Modak och slem som rinner från kanten.
//   PORT=<port> node tools/gc-bilder.mjs   (servern: node tools/serve.mjs <port>)  → app/store/gc/bilder/<id>.png   (id = uppdragets id i js/data.js MISSIONS)
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/')('playwright');
const UT = 'app/store/gc/bilder';
const G = ['#d9ff9e', '#9be24f', '#5fae2a'], O = ['#fff6bf', '#ffd447', '#ef9f22'], R = ['#ffd3e7', '#ff7ab6', '#c93f82'], H = ['#e6f8ff', '#8ed8ff', '#3f9ce0'], L = ['#b995f2', '#6b3fa8', '#35195c'], E = ['#ffe0b0', '#ff9a4a', '#dc4a2c'];
const B = { eat10: ['10', 'mouth', H], eat50: ['50', 'mouth', H], eat250: ['250', 'mouth', H], eat1000: ['1000', 'mouth', H], buy25: ['25', 'coin', G], buy150: ['150', 'coin', G], buy600: ['600', 'coin', G],
  book25: ['25', 'book', O], book60: ['60', 'book', O], book83: ['83', 'book', O], book109: ['109', 'book', O], size5: ['5 m', 'up', R], size10: ['10 m', 'up', R], size20: ['20 m', 'up', R], size40: ['40 m', 'up', R],
  moon: ['', 'rocket', L], gold10: ['10', 'star', L], coll1: ['1', 'trophy', R], coll6: ['6', 'trophy', R], coll14: ['14', 'trophy', R], streak7: ['7', 'fire', L] };
const b = await chromium.launch({ headless: true, channel: 'msedge' }), p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
const BAS = `http://localhost:${process.env.PORT || 8971}`; await p.goto(BAS + '/privacy.html');
await p.evaluate((h) => { document.head.innerHTML = ''; document.body.innerHTML = h; }, `<link rel="stylesheet" href="${BAS}/css/style.css"><style>body{overflow:hidden}#r{position:absolute;inset:0;overflow:hidden}#r .st{position:absolute;inset:-300px;background:repeating-conic-gradient(rgba(255,255,255,.2) 0 11.25deg,transparent 11.25deg 22.5deg);-webkit-mask:radial-gradient(circle,#000,transparent 62%)}#r svg{position:absolute;inset:0}#r .ic{position:absolute;left:50%;filter:drop-shadow(0 22px 14px rgba(50,14,80,.35))}#r b{position:absolute;left:0;right:0;bottom:70px;text-align:center;font:400 270px/1 Modak;color:#fff8e6;-webkit-text-stroke:46px #3b1a56;paint-order:stroke fill;text-shadow:0 18px 0 #3b1a56}</style><div id="r"></div>`);
await p.waitForTimeout(1500); await p.evaluate(() => document.fonts.load('40px Modak'));
for (const [id, [txt, ikon, f]] of Object.entries(B)) {
  await p.evaluate(([txt, ikon, f]) => {
    const s = txt ? 560 : 760;
    document.querySelector('#r').innerHTML = `<div style="position:absolute;inset:0;background:radial-gradient(circle at 38% 26%,${f[0]},${f[1]} 48%,${f[2]})"></div><div class="st"></div>
      <svg viewBox="0 0 1024 1024"><path d="M0 0H1024V92c-40 0-44 74-86 74s-40-66-92-66-46 128-98 128-42-122-104-122-52 52-104 52-50-60-106-60-44 150-98 150-46-140-100-140-46 44-92 44-44-52-144-52z" fill="#8fd846" stroke="#3b1a56" stroke-width="20"/><path d="M40 34H980" stroke="#d6ff9c" stroke-width="22" stroke-linecap="round"/></svg>
      <i class="ic ic-${ikon}" style="width:${s}px;height:${s}px;margin-left:${-s / 2}px;top:${txt ? 170 : 190}px"></i>${txt ? `<b style="${txt.length > 3 ? 'font-size:230px' : ''}">${txt}</b>` : ''}`;
  }, [txt, ikon, f]);
  await p.waitForTimeout(60); await p.screenshot({ path: `${UT}/${id}.png` });
}
await Promise.race([b.close(), new Promise((r) => setTimeout(r, 2500))]);
execFileSync('python', ['-c', "import glob\nfrom PIL import Image\nfor f in glob.glob('app/store/gc/bilder/*.png'): Image.open(f).convert('RGB').save(f, optimize=True)"], { stdio: 'inherit' });   // Apple vill ha RGB utan alfa
console.log(Object.keys(B).length, 'bilder i', UT); process.exit();
