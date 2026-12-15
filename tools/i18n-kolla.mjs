// Kollar översättningarna mot engelskan: node tools/i18n-kolla.mjs [kod ...]   (utan kod: alla 13)
// Spelet js/lang/<kod>.js (samma nycklar, arrayer lika långa, samma {platshållare}), butiken app/store/sprak/<locale>.md
// (Apples gränser), köpen/push/händelsen tools/i18n/ut/<kod>.json och Game Center app/store/gc/<locale>.json.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
export const LOC = { es: 'es-ES', de: 'de-DE', fr: 'fr-FR', pl: 'pl', it: 'it', pt: 'pt-BR', nl: 'nl-NL', nb: 'no', da: 'da', id: 'id', tr: 'tr', vi: 'vi', ar: 'ar-SA' };
const K = JSON.parse(fs.readFileSync('tools/i18n/kalla.json', 'utf8'));
const koder = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(LOC);
const ph = (s) => (String(s).match(/\{[a-z]+\}/gi) || []).sort().join(',');
let fel = 0; const F = (k, m) => { fel++; console.log(`✗ ${k}: ${m}`); };
function lika(k, en, x, vag) {
  if (x === undefined || x === null || x === '') return F(k, `saknas ${vag}`);
  if (Array.isArray(en)) { if (!Array.isArray(x) || x.length !== en.length) return F(k, `${vag} ska vara en lista med ${en.length}`); en.forEach((e, i) => lika(k, e, x[i], `${vag}[${i}]`)); return; }
  if (typeof en === 'object') { if (typeof x !== 'object') return F(k, `${vag} ska vara ett objekt`); for (const n of Object.keys(en)) lika(k, en[n], x[n], `${vag}.${n}`); return; }
  if (typeof en === 'string' && ph(en) !== ph(x)) F(k, `${vag}: platshållarna ${ph(en)} ≠ ${ph(x)}`);
}
const md = (fil) => { const s = fs.readFileSync(fil, 'utf8').replace(/\r\n/g, '\n'); return (r) => (s.match(new RegExp(`\\*\\*${r.replace(/[()]/g, '\\$&')}\\*\\*[^\\n]*\\n\`\`\`\\n([\\s\\S]*?)\\n\`\`\``)) || [])[1]; };
for (const k of koder) {
  const loc = LOC[k]; let n0 = fel;
  // spelet
  const f = `js/lang/${k}.js`;
  if (!fs.existsSync(f)) F(k, `${f} saknas`); else {
    try { const L = (await import(pathToFileURL(f).href + '?' + Date.now())).default; lika(k, K.game, L, 'game'); } catch (e) { F(k, `${f}: ${e.message}`); }
  }
  // butiken
  const sf = `app/store/sprak/${loc}.md`;
  if (!fs.existsSync(sf)) F(k, `${sf} saknas`); else {
    const b = md(sf);
    for (const [r, max] of [['Name', 30], ['Subtitle', 30], ['Promotional Text', 170], ['Description', 4000], ["What's New", 4000], ['Keywords', 100]]) {
      const v = b(r); if (!v) F(k, `${sf}: **${r}** saknas`); else if ([...v].length > max) F(k, `${sf}: ${r} är ${[...v].length} tecken (högst ${max})`);
    }
    const kw = b('Keywords'); if (kw && Buffer.byteLength(kw) > 100) F(k, `${sf}: Keywords är ${Buffer.byteLength(kw)} byte (Apple räknar byte, högst 100)`);
  }
  // köp, push, händelsen
  const uf = `tools/i18n/ut/${k}.json`;
  if (!fs.existsSync(uf)) F(k, `${uf} saknas`); else {
    const U = JSON.parse(fs.readFileSync(uf, 'utf8'));
    for (const sku of Object.keys(K.iap)) { const [n, d] = U.iap?.[sku] || []; if (!n || !d) F(k, `iap.${sku} saknas`); else { if ([...n].length > 30) F(k, `iap.${sku} namn ${[...n].length} > 30`); if ([...d].length > 45) F(k, `iap.${sku} beskrivning ${[...d].length} > 45`); } }
    lika(k, K.push, U.push, 'push');
    for (const [f2, max] of [['name', 30], ['short', 50], ['long', 120]]) { const v = U.event?.[f2]; if (!v) F(k, `event.${f2} saknas`); else if ([...v].length > max) F(k, `event.${f2} ${[...v].length} > ${max}`); }
  }
  // Game Center
  const gf = `app/store/gc/${loc}.json`;
  if (!fs.existsSync(gf)) F(k, `${gf} saknas`); else {
    const G = JSON.parse(fs.readFileSync(gf, 'utf8'));
    for (const [id, a] of Object.entries(K.gc.achievements)) { const x = G.achievements?.[id]; if (!x?.name || !x.before || !x.after) F(k, `gc ${id} saknas`); else if ([...x.name].length > 30) F(k, `gc ${id} namn > 30`); }
    for (const id of Object.keys(K.gc.leaderboards)) if (!G.leaderboards?.[id]?.name) F(k, `gc topplista ${id} saknas`);
  }
  if (fel === n0) console.log(`✓ ${k} (${loc})`);
}
console.log(fel ? `${fel} fel` : 'allt stämmer'); process.exit(fel ? 1 : 0);
