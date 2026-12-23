// Släpp en ny version till iPhone-appen utan App Store (självuppdatering):
//   node tools/slapp.mjs 1.3.1 "Vad som är nytt" [--min-app 1.3]
//   node tools/slapp.mjs 1.3.1 --prova        bygger paketet i en tillfällig mapp och slutar där, ändrar inget
// 0. Stannar om en version ligger hos App Review, om ingen version med självuppdatering är ute, om grenen inte är main
//    eller om något i appens kod är ocommittat.
// 1. PAKET i js/paketversion.js. Numret är appens version plus en tredje siffra (app 1.3 → 1.3.1, 1.3.2 …).
// 2. Paketet: en zip med hela appens innehåll, som release i repot 8bitcat/8bitcat.github.io.
// 3. version.json på den gemensamma sajten 8bitcat.github.io/brainrot/, som appen (js/appupdate.js) läser. Pushas.
// 4. Commit och tagg i det här repot. Pusha dem själv.
// Ett nytt App Store-bygge behövs bara när något inbyggt ändras (tillägg, Info.plist, ikon). Sätt då --min-app till den
// versionen när paketet använder det nya.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import zlib from 'node:zlib'; import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const K = {"namn": "brainrot", "mapp": "brainrot", "appid": "6846432826", "gren": "main", "js": "js", "www": "app/www", "bygg": "app/build.mjs", "manifest": false, "byggjson": false, "forstaApp": "1.3"};
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SAJT = 'D:/GamesProjects/8bitcat.github.io', SAJTREPO = '8bitcat/8bitcat.github.io';
const arg = process.argv.slice(2), PROVA = arg.includes('--prova');
if (PROVA) arg.splice(arg.indexOf('--prova'), 1);
const mi = arg.indexOf('--min-app'), minApp = mi >= 0 ? arg.splice(mi, 2)[1] : K.forstaApp;
const [V, titel = ''] = arg;
const stopp = (t) => { console.error('STOPP: ' + t); process.exit(1); };
if (!/^\d+\.\d+\.\d+$/.test(V || '') || !/^\d+\.\d+(\.\d+)?$/.test(minApp || '')) stopp('använd: node tools/slapp.mjs 1.3.1 "Vad som är nytt" [--min-app 1.3] [--prova]');
const nyare = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
const las = (c, a, cwd = ROOT, env) => execFileSync(c, a, { cwd, encoding: 'utf8', env: env || process.env, maxBuffer: 1 << 28 }).trim();
const PV = path.join(ROOT, K.js, 'paketversion.js'), nu = fs.readFileSync(PV, 'utf8').match(/PAKET = '([^']+)'/)[1];

if (!PROVA) {
  if (!nyare(V, nu)) stopp(`${V} är inte nyare än ${nu}`);
  // En annan gren än main går bra om den innehåller allt i origin/main (släpp från en egen worktree, till exempel balansen).
  if (las('git', ['branch', '--show-current']) !== K.gren) {
    las('git', ['fetch', '-q', 'origin', K.gren]);
    if (las('git', ['log', '--oneline', `HEAD..origin/${K.gren}`])) stopp(`grenen är inte ${K.gren} och saknar commits från origin/${K.gren}`);
  }
  if (las('git', ['status', '--porcelain', '--untracked-files=no'])) stopp('det finns ändringar som inte är committade');
  const { call } = await import('file:///D:/GamesProjects/appstore-oversikt/asc.mjs');
  const v = (await call('GET', `/v1/apps/${K.appid}/appStoreVersions?limit=5&fields[appStoreVersions]=versionString,appVersionState`)).data.map((x) => x.attributes);
  if (v.some((x) => /^(WAITING_FOR_REVIEW|IN_REVIEW|PENDING_APPLE_RELEASE|PROCESSING_FOR_DISTRIBUTION)$/.test(x.appVersionState))) stopp('en version ligger hos App Review, släpp när den är godkänd');
  const ute = v.find((x) => x.appVersionState === 'READY_FOR_DISTRIBUTION')?.versionString;
  if (!ute || nyare(minApp, ute)) stopp(`appen som är ute (${ute || 'ingen'}) är äldre än ${minApp} och kan inte ta emot paketet`);
  if (nyare(ute, V)) stopp(`${V} är äldre än appen som är ute (${ute})`);
}

// ---------- filerna i paketet (samma som i appen), med rätt PAKET
if (K.bygg) execFileSync(process.execPath, [path.join(ROOT, K.bygg)], { stdio: 'inherit' });
const WWW = path.join(ROOT, K.www), filer = [];
(function ga(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) ga(p); else if (!/^dev-.*\.html$|^\.|^(Thumbs\.db|build\.json)$/.test(e.name)) filer.push({ namn: path.relative(WWW, p).split(path.sep).join('/'), data: fs.readFileSync(p) }); } })(WWW);
filer.sort((a, b) => (a.namn < b.namn ? -1 : 1));
const byt = (t) => t.replace(/PAKET = '[^']+'/, `PAKET = '${V}'`);
const pv = filer.find((f) => f.namn === 'js/paketversion.js');
if (!pv || !filer.some((f) => f.namn === 'index.html')) stopp(`index.html eller js/paketversion.js saknas i ${K.www}`);
pv.data = Buffer.from(byt(pv.data.toString('utf8')));
if (K.byggjson) filer.push({ namn: 'build.json', data: Buffer.from(JSON.stringify({ version: V, build: 'webb' })) });
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

// ---------- zip (deflate, utan beroenden)
function zip(lista) {
  const T = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = T[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const delar = [], katalog = []; let off = 0;
  for (const f of lista) {
    const namn = Buffer.from(f.namn, 'utf8'), crc = crc32(f.data), p = zlib.deflateRawSync(f.data, { level: 9 }), lagra = p.length >= f.data.length, kropp = lagra ? f.data : p, m = lagra ? 0 : 8;
    const l = Buffer.alloc(30), c = Buffer.alloc(46);
    l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(20, 4); l.writeUInt16LE(0x0800, 6); l.writeUInt16LE(m, 8); l.writeUInt16LE(0x21, 12); l.writeUInt32LE(crc, 14); l.writeUInt32LE(kropp.length, 18); l.writeUInt32LE(f.data.length, 22); l.writeUInt16LE(namn.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(m, 10); c.writeUInt16LE(0x21, 14); c.writeUInt32LE(crc, 16); c.writeUInt32LE(kropp.length, 20); c.writeUInt32LE(f.data.length, 24); c.writeUInt16LE(namn.length, 28); c.writeUInt32LE(off, 42);
    delar.push(l, namn, kropp); katalog.push(c, namn); off += 30 + namn.length + kropp.length;
  }
  const cd = Buffer.concat(katalog), s = Buffer.alloc(22);
  s.writeUInt32LE(0x06054b50, 0); s.writeUInt16LE(lista.length, 8); s.writeUInt16LE(lista.length, 10); s.writeUInt32LE(cd.length, 12); s.writeUInt32LE(off, 16);
  return Buffer.concat([...delar, cd, s]);
}

const UT = fs.mkdtempSync(path.join(os.tmpdir(), `${K.namn}-`)), MAL = path.join(SAJT, K.mapp);
const vj = { version: V, title: titel, minApp };
let zipfil = null, nya = [];
if (K.manifest) {
  // filerna som redan ligger i apparna (ios-linux/skal/<version>-<bygge>.json skrivs av forbered.sh vid varje bygge) laddas inte upp
  const skalmapp = path.join(ROOT, 'ios-linux', 'skal');
  const skal = (fs.existsSync(skalmapp) ? fs.readdirSync(skalmapp) : []).filter((f) => /^\d+\.\d+(\.\d+)?-\d+\.json$/.test(f) && !nyare(minApp, f.split('-')[0])).map((f) => JSON.parse(fs.readFileSync(path.join(skalmapp, f), 'utf8')));
  if (!skal.length && !PROVA) stopp(`ios-linux/skal/ saknar listan för app ${minApp} eller nyare (skrivs när appen byggs)`);
  const lista = filer.map((f) => { const h = sha(f.data); if (!skal.length || !skal.every((s) => s[f.namn] === h)) nya.push({ h, data: f.data }); return { file_name: f.namn, file_hash: h, download_url: `https://8bitcat.github.io/${K.mapp}/filer/${h}` }; });
  vj.manifest = `manifest-${V}.json`;
  fs.writeFileSync(path.join(UT, vj.manifest), JSON.stringify(lista));
  console.log(`paket ${V}: ${filer.length} filer, ${skal.length ? `${nya.length} ändrade (${(nya.reduce((s, x) => s + x.data.length, 0) / 1e6).toFixed(1)} MB att hämta)` : 'ingen skallista än, så alla räknas som ändrade'}`);
} else {
  const buf = zip(filer), namn = `${K.namn}-${V}.zip`;
  zipfil = path.join(UT, namn); fs.writeFileSync(zipfil, buf);
  vj.zip = `https://github.com/${SAJTREPO}/releases/download/${K.namn}-${V}/${namn}`; vj.sha256 = sha(buf);
  console.log(`paket ${V}: ${filer.length} filer, ${(buf.length / 1e6).toFixed(1)} MB, ${zipfil}`);
}
if (PROVA) { console.log('version.json skulle bli:', JSON.stringify(vj)); process.exit(0); }

// ---------- publicera: paketet först, version.json sist
const T = las('gh', ['auth', 'token', '-u', '8bitcat']), env = { ...process.env, GH_TOKEN: T };
const push = (cwd, ...a) => execFileSync('git', ['-c', 'credential.helper=', '-c', 'credential.helper=!f() { echo username=x-access-token; echo "password=$GH_TOKEN"; }; f', ...a], { cwd, env, stdio: 'inherit' });
push(SAJT, 'pull', '-q', '--ff-only');
if (zipfil) execFileSync('gh', ['release', 'create', `${K.namn}-${V}`, zipfil, '--repo', SAJTREPO, '--title', `${K.namn} ${V}`, '--notes', titel || V], { env, stdio: 'inherit' });
fs.mkdirSync(MAL, { recursive: true });
if (K.manifest) { fs.mkdirSync(path.join(MAL, 'filer'), { recursive: true }); for (const x of nya) fs.writeFileSync(path.join(MAL, 'filer', x.h), x.data); fs.copyFileSync(path.join(UT, vj.manifest), path.join(MAL, vj.manifest)); }
fs.writeFileSync(path.join(MAL, 'version.json'), JSON.stringify(vj, null, 2) + '\n');
const medf = '\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>';
las('git', ['-c', 'core.autocrlf=false', 'add', '--', K.mapp], SAJT);
las('git', ['commit', '-q', '-m', `chore(${K.mapp}): självuppdatering ${V}${titel ? ' – ' + titel : ''}${medf}`, '--', K.mapp], SAJT);
push(SAJT, 'push', '-q');
fs.writeFileSync(PV, byt(fs.readFileSync(PV, 'utf8')));
las('git', ['commit', '-q', '-m', `chore(release): ${V}${titel ? ' – ' + titel : ''}${medf}`, '--', `${K.js}/paketversion.js`]);
las('git', ['tag', `paket-${V}`]);
console.log(`✓ ${V} släppt: https://8bitcat.github.io/${K.mapp}/version.json om ~1 min. Appen hämtar det och byter vid nästa start.`);
