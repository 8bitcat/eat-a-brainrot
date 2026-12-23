// Stående skärmbilder till App Store ur spelet självt, med en rubrik i spelets typsnitt överst (som santa-surfer/tools/storebilder.mjs).
//   node tools/serve.mjs   (port 8971, i ett annat fönster)
//   node tools/storebilder.mjs [en|sv] [iphone|ipad]   → app/store/skarmbilder/<en|sv>/iphone-N.png (1206×2622) + ipad-N.png (2064×2752)
//   GRANSKNING=1 node tools/storebilder.mjs en iphone   → också app/store/iap/granskning.jpg (butiken, 1242×2208)
// Vännerna och budet i bild 5 är påhittade (servern mockas). Butiksbilderna visar bara våra egna figurer, inte meme-figurerna (varumärken). BARA=2,3 → bara de bilderna.
import { createRequire } from 'module';
import { mkdirSync } from 'fs';
import { execFileSync } from 'child_process';
const require = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/');
const { chromium } = require('playwright');
const ROOT = 'D:/GamesProjects/eat-a-brainrot/';
const base = process.env.BASE || `http://localhost:${process.env.PORT || 8971}/`;
const SPRAK = process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHETER = process.argv[3] ? [process.argv[3]] : ['iphone', 'ipad'];
const BARA = process.env.BARA ? process.env.BARA.split(',').map(Number) : null;
const med = (n) => !BARA || BARA.includes(n);
const ENHET = { iphone: { vp: [402, 874], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 } };
const RUBRIK = {
  en: ['Buy brainrots off the belt', 'Hold EAT and grow bigger!', 'Build your brainrot base', 'Collect all 109 brainrots', 'Trade with your friends', 'NEW: fly to the Moon Base!'],
  sv: ['Köp brainrots från bandet', 'Håll ÄT och väx dig större!', 'Bygg din brainrot-bas', 'Samla alla 109 brainrots', 'Byt med dina kompisar', 'NYTT: flyg till Månbasen!'],
};
const browser = await chromium.launch({ headless: true, channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const fel = [];

const S = (t, g = 0, acc = 0) => ({ t, g, acc });
const dex = (ids) => Object.fromEntries(ids.map((id, i) => [id, { n: 1 + (i % 3), eaten: i % 2, gold: i % 7 === 0 ? 1 : 0 }]));
const MANGA = ['tim', 'tomato', 'trippi', 'toast', 'bubble', 'snail', 'sock', 'cup', 'bulb', 'slipper', 'banana', 'sponge', 'boneca', 'cone', 'brocco', 'clock', 'drum', 'pizza', 'umbrella', 'ballerina', 'tata', 'donut', 'trulimero', 'giraffe', 'bobritto', 'scooter', 'patapim', 'lion', 'glorbo', 'orangutini', 'cacto', 'lirili', 'cactus', 'cocofanto', 'sofa', 'tungtung', 'fridge', 'balloon', 'volcano'];
// en spelare en bit in i spelet: full bas med sällsynta brainrots
const RIK = {
  money: 1834500, r: 2.6, tut: 3, guide: -1, news11: true, lastSeen: Date.now(), notisAsked: true, days: 4, firstDay: '2026-12-10',
  offer: { at: 1 }, pet: true, raidHint: 1,   // 1.2: inga rutor (erbjudandet, samlarkompisen) över bilderna
  base: { open: 10, slots: [S('fridge', 0, 42000), S('balloon', 0, 15200), S('sofa', 1, 30900), S('giraffe', 0, 5400), S('lion', 0, 4100), S('guitar', 0, 1800), S('cactus', 0, 3900), S('scooter', 1, 9800), S('pizza', 0, 950), S('drum', 0, 700)] },
  dex: dex(MANGA), seen: Object.fromEntries(MANGA.map((id) => [id, 1])), up: { luck: 6, speed: 4, mouth: 3, slots: 4 },
  net: { sec: '0123456789abcdef0123456789abcdef', kod: 'CHOMP7', namn: 'Hungry Chomp 77', got: [], ack: [], queue: [], tokenSent: '' },
};
// samma spelare, men med något litet i basen som går att äta (bild 2)
const ATA = { ...RIK, r: 1.6, base: { open: 10, slots: [S('pizza', 0, 820), S('brocco', 0, 310), S('banana', 1, 95), S('toast', 0, 12), S('giraffe', 0, 2400), S('snail'), S('cup', 0, 44), S('drum', 0, 120), null, null] } };

async function sida(enhet, lang, save) {
  const E = ENHET[enhet];
  const ctx = await browser.newContext({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr, isMobile: true, hasTouch: true, locale: lang === 'en' ? 'en-US' : 'sv-SE' });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fel.push(`${enhet}/${lang}: ${e.message}`));
  await p.route('https://stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await p.route('https://eatabrainrot.8bitcat.io/**', (r) => {
    const u = new URL(r.request().url()).pathname;
    const svar = u === '/synk' ? { ok: true, kod: 'CHOMP7', namn: 'Hungry Chomp 77', lada: [],
      vanner: [{ kod: 'MEGA42', namn: 'Mega Muncher 42', inne: true, bas: [S('volcano'), S('sofa'), S('giraffe')] }, { kod: 'SPICY5', namn: 'Spicy Blob 15', inne: true, bas: [S('umbrella'), S('pizza')] }, { kod: 'TINY88', namn: 'Tiny Gobbler 88', inne: false, bas: [S('tim')] }],
      bud: [{ id: 'b1', fran: 'MEGA42', till: 'CHOMP7', franNamn: 'Mega Muncher 42', tillNamn: 'Hungry Chomp 77', ge: { t: 'volcano', g: 0 }, vill: { t: 'giraffe', g: 0 } }] } : { ok: true };
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(svar) });
  });
  await p.addInitScript(([s, l]) => { s.lastSeen = Date.now(); localStorage.setItem('eatabrainrot.save2', JSON.stringify(s)); localStorage.setItem('eatabrainrot.lang', l); }, [save, lang]);
  await p.goto(`${base}index.html?seed=7&shot=1`);
  await p.waitForFunction(() => window.__eab?.world, null, { timeout: 60000 });
  await p.waitForTimeout(2500);
  return p;
}
async function rubrik(p, text) {
  await p.evaluate((text) => {
    let el = document.getElementById('__rubrik');
    if (!el) {
      el = document.createElement('div'); el.id = '__rubrik';
      el.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:50;padding:calc(env(safe-area-inset-top) + 4vh) 6vw 6vh;text-align:center;font-family:Modak,Fredoka,sans-serif;font-size:min(12vw,96px);line-height:.95;color:#fff7d6;pointer-events:none;' +
        '-webkit-text-stroke:min(1.6vw,9px) #3b1a56;paint-order:stroke fill;' +
        'background:linear-gradient(rgba(196,245,124,.98) 0%,rgba(140,212,70,.92) 70%,rgba(121,196,58,0) 100%);text-shadow:0 .08em 0 #3b1a56';
      document.body.appendChild(el);
    }
    el.textContent = text;
    // HUD-raden överst döljs under rubriken
    for (const s of ['#btnStreak', '#dailyBadge', '#tip']) document.querySelectorAll(s).forEach((x) => { x.style.visibility = 'hidden'; });
  }, text);
  await p.waitForTimeout(300);
}

for (const lang of SPRAK) for (const enhet of ENHETER) {
  const ut = `${ROOT}app/store/skarmbilder/${lang}/`; mkdirSync(ut, { recursive: true });
  const R = RUBRIK[lang];
  // 1.2 (rapporten p3): bilden där slemmet äter ligger först i App Store, bandet som nummer 2
  const spara = async (p, n) => { const f = n === 1 ? 2 : n === 2 ? 1 : n; await p.screenshot({ path: `${ut}${enhet}-${f}.png` }); console.log(`${lang}/${enhet}-${f}`); };
  let p;

  // 1 vid bandet med KÖP
  if (med(1)) {
    p = await sida(enhet, lang, RIK);
    await p.evaluate(() => { const w = window.__eab.world, pl = w.player, it = w.belt.filter((b) => b.z < 2 && b.z > -10).sort((a, b) => b.z - a.z)[0]; pl.x = 3.4; pl.z = it ? it.z + 1.6 : 0; pl.dir = -Math.PI / 2; });
    await p.waitForTimeout(700);
    await rubrik(p, R[0]); await spara(p, 1); await p.context().close();
  }
  // 2 äter: GÅ OCH ÄT och mitt i en tugga
  if (med(2)) {
    p = await sida(enhet, lang, ATA);
    await p.evaluate(() => { const pl = window.__eab.world.player; pl.x = 4; pl.z = 6; });
    await p.waitForTimeout(400);
    await p.waitForFunction(() => { const b = document.querySelector('#btnGo'); return b && !b.hidden && b.offsetParent; }, null, { timeout: 20000 }).catch(() => fel.push(`${enhet}/${lang}: GÅ OCH ÄT syntes inte`));
    await p.click('#btnGo', { force: true });
    await p.waitForFunction(() => { const tg = window.__eab.world.target; return tg && tg.kind === 'slot'; }, null, { timeout: 25000 }).catch(() => fel.push(`${enhet}/${lang}: kom inte fram till sockeln`));
    await p.keyboard.down('KeyE'); await p.waitForTimeout(650);
    await rubrik(p, R[1]); await spara(p, 2); await p.keyboard.up('KeyE'); await p.context().close();
  }
  // 3 basen full med sällsynta brainrots
  if (med(3)) {
    p = await sida(enhet, lang, RIK);
    await p.evaluate(() => { const pl = window.__eab.world.player; pl.x = -12.5; pl.z = 2.5; pl.dir = Math.PI; });
    await p.waitForTimeout(900);
    await rubrik(p, R[2]); await spara(p, 3); await p.context().close();
  }
  // 4 brainrot-boken
  if (med(4)) {
    p = await sida(enhet, lang, RIK);
    await p.evaluate(() => window.__eab.openPanel('book')); await p.waitForTimeout(700);
    await rubrik(p, R[3]); await spara(p, 4); await p.context().close();
  }
  // 5 vänner och ett bud
  if (med(5)) {
    p = await sida(enhet, lang, RIK);
    await p.evaluate(() => window.__eab.openPanel('friends')); await p.waitForTimeout(2500);
    await p.evaluate(() => window.__eab.openPanel('friends')); await p.waitForTimeout(700);
    await rubrik(p, R[4]); await spara(p, 5); await p.context().close();
  }
  // 6 (1.1) Månbasen: rymdbandet och en bas full med rymd-brainrots
  if (med(6)) {
    p = await sida(enhet, lang, { ...RIK, r: 2.1, world: 2, moonOpen: true, visited: { 1: true, 2: true }, hat: 'antenna',
      base: { open: 10, slots: [S('ufo', 0, 9000), S('rocket', 1, 4200), S('alien', 0, 31000), S('moonowl', 0, 18000), S('satellite', 0, 2600), S('comet', 1, 12000), S('helmet', 0, 3100), S('station', 0, 22000), S('meteor', 0, 5200), S('telescope', 0, 7400)] } });
    await p.evaluate(() => { const pl = window.__eab.world.player; pl.x = -9; pl.z = 1; pl.dir = 0; });
    await p.waitForTimeout(900);
    await rubrik(p, R[5]); await spara(p, 6); await p.context().close();
  }
  // granskningsbilden för köpen: butiken
  if (process.env.GRANSKNING && enhet === 'iphone' && lang === 'en') {
    p = await sida(enhet, lang, { ...RIK, kop: {} });
    await p.evaluate(() => window.__eab.openPanel('shop')); await p.waitForTimeout(800);
    mkdirSync(`${ROOT}app/store/iap`, { recursive: true });
    const tmp = `${ROOT}app/store/iap/granskning.png`;
    await p.screenshot({ path: tmp });
    execFileSync('python', ['-c', `from PIL import Image; Image.open(r'${tmp}').convert('RGB').resize((1242, 2208)).save(r'${ROOT}app/store/iap/granskning.jpg', quality=90)`]);
    console.log('app/store/iap/granskning.jpg');
    await p.context().close();
  }
}
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 2500))]);
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel');
