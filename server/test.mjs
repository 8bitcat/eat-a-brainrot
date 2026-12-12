// Testar Eat a Brainrots server (API.md) med tre påhittade spelare. Node 22, inget ramverk.
//   node server/test.mjs                              # mot https://eatabrainrot.8bitcat.io
//   node server/test.mjs http://127.0.0.1:8972        # mot `npm run dev` (ingen APNS_KEY, ingen städning)
// Testspelarna tas bort på slutet med /test/stada (nyckeln i C:\Users\palss\.secrets\eatabrainrot-test.txt).
// Push-tokens är påhittade: Apple svarar BadDeviceToken (400), och servern glömmer dem.
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

const BAS = (process.argv[2] || 'https://eatabrainrot.8bitcat.io').replace(/\/$/, '');
const LOKAL = /\/\/(127\.0\.0\.1|localhost)[:/]/.test(BAS + '/');
let NYCKEL = '';
try { NYCKEL = readFileSync('C:/Users/palss/.secrets/eatabrainrot-test.txt', 'utf8').trim(); } catch { /* ingen städning */ }

let antalOk = 0, antalFel = 0;
const ok = (v, text) => { console.log((v ? '✓ ' : '✗ ') + text); if (v) antalOk++; else antalFel++; };
async function api(vag, body) {
  const r = await fetch(BAS + vag, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return { status: r.status, j: await r.json().catch(() => ({})) };
}
const hemlig = () => randomBytes(16).toString('hex');
const nyToken = (p, lang = 'sv') => api('/token', { hemlig: p.h, token: randomBytes(32).toString('hex'), lang });
const appleSvarade = (p) => LOKAL || (p || []).length > 0 && (p || []).every((x) => x.status === 400 && x.reason === 'BadDeviceToken');
console.log(`Server: ${BAS}${LOKAL ? ' (lokalt)' : ''}`);

const koder = [];
try {
  const A = { h: hemlig() }, B = { h: hemlig() }, C = { h: hemlig() };
  const rot = await fetch(BAS + '/');
  ok(rot.status === 200 && (await rot.json()).tjanst === 'Eat a Brainrot', 'GET / svarar');
  for (const [p, n] of [[A, 'test-Anna'], [B, 'test-Bo'], [C, 'test-Cia']]) { p.kod = (await api('/registrera', { hemlig: p.h, namn: n })).j.kod; koder.push(p.kod); }
  ok(koder.every((k) => /^[A-Z2-9]{6}$/.test(k)), `tre vänkoder ${koder.join(' ')}`);
  ok((await api('/registrera', { hemlig: A.h, namn: 'test-Anna' })).j.kod === A.kod, 'samma hemlighet ger samma kod');
  ok((await api('/synk', { hemlig: hemlig() })).status === 403, 'okänd spelare nekas');

  console.log('\n— Vänner och baser');
  await nyToken(B);
  const v = await api('/van/lagg-till', { hemlig: A.h, kod: B.kod, vanta: true });
  ok(v.j.van?.namn === 'test-Bo', 'A lägger till B');
  ok(appleSvarade(v.j.push), 'push «lade till dig» gick till Apple: ' + JSON.stringify(v.j.push || []));
  ok((await api('/van/lagg-till', { hemlig: A.h, kod: A.kod })).status === 400, 'kan inte lägga till sig själv');
  await api('/synk', { hemlig: A.h, bas: [{ t: 'tim', g: 0 }, { t: 'tungtung', g: 1 }, null] });
  const sB = (await api('/synk', { hemlig: B.h, bas: [{ t: 'tralalero', g: 0 }, null] })).j;
  const annaHosB = sB.vanner?.find((x) => x.kod === A.kod);
  ok(annaHosB?.inne && annaHosB.bas?.[1]?.t === 'tungtung' && annaHosB.bas[1].g === 1, 'B ser A:s bas (gyllene Tung Tung) och att A är inne');
  ok(!(await api('/synk', { hemlig: C.h, bas: [] })).j.vanner.length, 'C har inga vänner');

  console.log('\n— Bud: ja');
  ok((await api('/bud', { hemlig: C.h, till: A.kod, ge: { t: 'tim' }, vill: { t: 'tim' } })).status === 403, 'C (inte vän) kan inte buda');
  await nyToken(B);
  const bud = await api('/bud', { hemlig: A.h, till: B.kod, ge: { t: 'tungtung', g: 1 }, vill: { t: 'tralalero', g: 0 }, geNamn: 'Tung Tung Tung Sahur', villNamn: 'Tralalero Tralala', vanta: true });
  ok(bud.j.bud?.id && bud.j.bud.st === 'oppet', 'A budar sin gyllene Tung Tung mot B:s Tralalero');
  ok(appleSvarade(bud.j.push), 'push «vill byta» gick till Apple');
  const sB2 = (await api('/synk', { hemlig: B.h, bas: [{ t: 'tralalero', g: 0 }, null] })).j;
  ok(sB2.bud?.length === 1 && sB2.bud[0].franNamn === 'test-Anna', 'B ser budet');
  ok((await api('/bud/svara', { hemlig: C.h, id: bud.j.bud.id, ja: true })).status === 404, 'C kan inte svara på budet');
  await nyToken(A);
  const ja = await api('/bud/svara', { hemlig: B.h, id: bud.j.bud.id, ja: true, vanta: true });
  ok(ja.j.ok && appleSvarade(ja.j.push), 'B säger ja, push till A');
  ok((await api('/bud/svara', { hemlig: B.h, id: bud.j.bud.id, ja: true })).status === 404, 'samma bud går inte att svara på två gånger');
  const lB = (await api('/synk', { hemlig: B.h, bas: [null, null] })).j.lada;
  ok(lB.length === 1 && lB[0].t === 'tungtung' && lB[0].g === 1 && lB[0].varfor === 'byte', 'B:s brevlåda: gyllene Tung Tung');
  const lA = (await api('/synk', { hemlig: A.h, bas: [] })).j.lada;
  ok(lA.length === 1 && lA[0].t === 'tralalero' && lA[0].namn === 'test-Bo', 'A:s brevlåda: Tralalero');
  ok((await api('/synk', { hemlig: A.h, bas: [] })).j.lada.length === 1, 'brevlådan ligger kvar tills den kvitteras');
  ok((await api('/synk', { hemlig: A.h, bas: [], kvitto: [lA[0].id] })).j.lada.length === 0, 'kvitto tömmer brevlådan');

  console.log('\n— Bud: nej, ångra, present');
  const b2 = (await api('/bud', { hemlig: A.h, till: B.kod, ge: { t: 'tim' }, vill: { t: 'tungtung', g: 1 } })).j.bud;
  await nyToken(A);
  const nej = await api('/bud/svara', { hemlig: B.h, id: b2.id, ja: false, vanta: true });
  ok(nej.j.ok && appleSvarade(nej.j.push), 'B säger nej, push till A');
  const lA2 = (await api('/synk', { hemlig: A.h, bas: [] })).j.lada;
  ok(lA2.length === 1 && lA2[0].t === 'tim' && lA2[0].varfor === 'tillbaka', 'panten (Tim Cheese) tillbaka till A');
  const b3 = (await api('/bud', { hemlig: A.h, till: B.kod, ge: { t: 'tomato' }, vill: { t: 'tungtung' } })).j.bud;
  ok((await api('/bud/angra', { hemlig: B.h, id: b3.id })).status === 404, 'bara budgivaren kan ångra');
  ok((await api('/bud/angra', { hemlig: A.h, id: b3.id })).j.ok, 'A ångrar');
  const lA3 = (await api('/synk', { hemlig: A.h, bas: [], kvitto: [lA2[0].id] })).j.lada;
  ok(lA3.length === 1 && lA3[0].t === 'tomato', 'ångrad pant tillbaka');
  const pr = await api('/bud', { hemlig: B.h, till: A.kod, ge: { t: 'bubble', g: 0 }, geNamn: 'Bolla Pesciolina' });
  ok(pr.j.present === true, 'B ger A en present');
  const lA4 = (await api('/synk', { hemlig: A.h, bas: [], kvitto: [lA3[0].id] })).j.lada;
  ok(lA4.length === 1 && lA4[0].t === 'bubble' && lA4[0].varfor === 'present', 'presenten i A:s brevlåda');
  ok((await api('/bud', { hemlig: A.h, till: B.kod, ge: { t: 'X<script>' } })).status === 400, 'ogiltigt brainrot-id nekas');

  console.log('\n— Ta bort vän stänger buden');
  const b4 = (await api('/bud', { hemlig: B.h, till: A.kod, ge: { t: 'snail' }, vill: { t: 'tim' } })).j.bud;
  ok(!!b4?.id, 'B budar');
  await api('/van/ta-bort', { hemlig: A.h, kod: B.kod });
  const sB3 = (await api('/synk', { hemlig: B.h, bas: [] })).j;
  ok(!sB3.vanner.length && !sB3.bud.length && sB3.lada.some((x) => x.t === 'snail' && x.varfor === 'tillbaka'), 'vänskapen borta, B:s pant tillbaka');
} catch (e) { ok(false, 'krasch: ' + (e?.stack || e)); }
finally {
  if (NYCKEL && !LOKAL && koder.length) { const s = await api('/test/stada', { nyckel: NYCKEL, koder }); ok(s.j.borttagna === koder.length, `testspelarna borttagna (${s.j.borttagna})`); }
  console.log(`\n${antalOk} ok, ${antalFel} fel`); process.exit(antalFel ? 1 : 0);
}
