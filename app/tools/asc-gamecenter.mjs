try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Game Center i App Store Connect via API (1.1, bonus 12 / E5): 21 prestationer (= uppdragen i js/data.js MISSIONS) och
// två topplistor. Kopierad från jupiter-incident/app/tools/asc-gc.mjs. Id:n måste stämma med js/gamecenter.js
// (eatabrainrot.ach.<id>, eatabrainrot.lb.size|book). Texterna: app/store/gc/<locale>.json, bilderna:
// app/store/gc/bilder/<id>.png (python tools/gc-bilder.py). Språk och bilder hör till versionen. Första gången skickas
// de i samma reviewSubmission som appversionen (kommandot `skicka`). Nyckelfilen läses bara för att signera anropen.
//   node app/tools/asc-gamecenter.mjs lista                      vad som finns (versioner, språk, bilder)
//   node app/tools/asc-gamecenter.mjs allt                       skapa det som saknas
//   node app/tools/asc-gamecenter.mjs koll                       före inskick: varje språkversion av en prestation har bild
//   node app/tools/asc-gamecenter.mjs nybilder [vendorId]       ny version + nya bilder på prestationer som redan är ute (kör om tills ALLA BILDER KLARA)
//   node app/tools/asc-gamecenter.mjs inskick                    eget inskick med prestationerna som väntar, utan appversion
//   node app/tools/asc-gamecenter.mjs koppla <appversion>        slå på Game Center för appversionen (t.ex. 1.1)
//   node app/tools/asc-gamecenter.mjs skicka <reviewSubmissionId>  lägg alla versioner som väntar i inskicket
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), GC = path.join(HERE, '..', 'store', 'gc');
const LITEV = false;
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6846432826';   // Eat a Brainrot
const PRE = 'eatabrainrot.';
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body, forsok = 0) {
  let r;
  try { r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); }
  catch (e) {
    // nätverksavbrott («other side closed»): GET/PATCH går att göra om; POST kan ha gått fram, så den får nästa «allt» rätta
    if (method !== 'POST' && forsok < 4) { await new Promise((res) => setTimeout(res, 10000)); return call(method, p, body, forsok + 1); }
    throw e;
  }
  const txt = await r.text(); let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
  // 429 (Apple: för många anrop – 9 prestationer × 15 språk × bild blir många): vänta och försök igen
  if (r.status === 429 && forsok < 3) { await new Promise((res) => setTimeout(res, 3600000 - (Date.now() % 3600000) + 20000 + Math.random() * 40000)); return call(method, p, body, forsok + 1); }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
  return j;
}
async function alla(p) { const out = []; let next = p; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const tyst404 = (p) => p.catch((e) => { if (e.status === 404) return null; throw e; });
const rel = (type, id) => ({ data: { type, id } });

// id (efter PRE) → poäng, syns före (gömda slut visas inte)
const MIS = [['eat10', 10], ['eat50', 20], ['eat250', 40], ['eat1000', 80], ['buy25', 10], ['buy150', 30], ['buy600', 60], ['book25', 20], ['book60', 40], ['book83', 60], ['book109', 100],
  ['size5', 20], ['size10', 40], ['size20', 60], ['size40', 100], ['moon', 30], ['gold10', 30], ['coll1', 20], ['coll6', 50], ['coll14', 100], ['streak7', 30]];   // = MISSIONS[].gc
const PRESTATIONER = Object.fromEntries(MIS.map(([id, p]) => ['ach.' + id, [p, true]]));
const TOPPLISTOR = {
  'lb.size': { defaultFormatter: 'DECIMAL_POINT_2_PLACE', submissionType: 'BEST_SCORE', scoreSortType: 'DESC', scoreRangeStart: '0', scoreRangeEnd: '100000000', visibility: 'SHOW_FOR_ALL' },   // cm → «12.34 m»
  'lb.book': { defaultFormatter: 'INTEGER', submissionType: 'BEST_SCORE', scoreSortType: 'DESC', scoreRangeStart: '0', scoreRangeEnd: '1000', visibility: 'SHOW_FOR_ALL' },
};
const kort = (id) => id.replace(/^(ach|lb)\./, '');
const TEXT = Object.fromEntries(fs.readdirSync(GC).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(GC, f), 'utf8'))]));
const NAMN = (id) => TEXT['en-US'].achievements[kort(id)]?.name || TEXT['en-US'].leaderboards[kort(id)]?.name;

async function detalj(skapa) {
  const d = await tyst404(call('GET', `/v1/apps/${APP}/gameCenterDetail`));
  if (d?.data) return d.data.id;
  if (!skapa) return null;
  const n = await call('POST', '/v1/gameCenterDetails', { data: { type: 'gameCenterDetails', relationships: { app: rel('apps', APP) } } });
  console.log('+ Game Center påslaget för appen'); return n.data.id;
}
const senaste = (vs) => vs.sort((a, b) => (b.attributes.version || 0) - (a.attributes.version || 0))[0];

async function laddaUppBild(locId, fil) {
  const buf = fs.readFileSync(fil);
  const r = await call('POST', '/v2/gameCenterAchievementImages', { data: { type: 'gameCenterAchievementImages', attributes: { fileName: path.basename(fil), fileSize: buf.length }, relationships: { localization: rel('gameCenterAchievementLocalizations', locId) } } });
  for (const op of r.data.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen: ${u.status} ${await u.text()}`);
  }
  await call('PATCH', `/v2/gameCenterAchievementImages/${r.data.id}`, { data: { type: 'gameCenterAchievementImages', id: r.data.id, attributes: { uploaded: true } } });
  return r.data.id;
}

async function prestationer(did, skapa) {
  const finns = await alla(`/v1/gameCenterDetails/${did}/gameCenterAchievementsV2?limit=200`);
  const per = Object.fromEntries(finns.map((a) => [a.attributes.vendorIdentifier, a]));
  for (const [id, [points, syns]] of Object.entries(PRESTATIONER)) {
    const vid = PRE + id;
    let a = per[vid];
    if (!a && skapa) {
      a = (await call('POST', '/v2/gameCenterAchievements', {
        data: { type: 'gameCenterAchievements', attributes: { referenceName: NAMN(id), vendorIdentifier: vid, points, showBeforeEarned: syns, repeatable: false },
          relationships: { gameCenterDetail: rel('gameCenterDetails', did), versions: { data: [{ type: 'gameCenterAchievementVersions', id: '${v1}' }] } } },
        included: [{ type: 'gameCenterAchievementVersions', id: '${v1}' }],
      })).data;
      console.log(`+ prestation ${vid} (${points} p)`);
    }
    if (!a) { console.log(`  saknas: ${vid}`); continue; }
    const v = senaste(await alla(`/v2/gameCenterAchievements/${a.id}/versions?limit=50`));
    const locs = await alla(`/v2/gameCenterAchievementVersions/${v.id}/localizations?limit=50`);
    const harLoc = Object.fromEntries(locs.map((l) => [l.attributes.locale, l]));
    let nyaBilder = 0;
    for (const [loc, t] of Object.entries(TEXT)) {
      const x = t.achievements[kort(id)]; if (!x) continue;
      let l = harLoc[loc], ny = false;
      if (!l && skapa && v.attributes.state === 'PREPARE_FOR_SUBMISSION') {
        l = (await call('POST', '/v2/gameCenterAchievementLocalizations', { data: { type: 'gameCenterAchievementLocalizations',
          attributes: { locale: loc, name: x.name, beforeEarnedDescription: x.before, afterEarnedDescription: x.after },
          relationships: { version: rel('gameCenterAchievementVersions', v.id) } } })).data;
        ny = true;
      }
      if (!l) continue;
      // en nyss skapad språkversion har ingen bild – spara anropet (den delade nyckeln har 3600 i timmen)
      const bild = ny ? null : await tyst404(call('GET', `/v2/gameCenterAchievementLocalizations/${l.id}/image`));
      // en avbruten uppladdning (AWAITING_UPLOAD/FAILED) räknas inte av Apple: ta bort den och ladda upp igen
      const fast = bild?.data && bild.data.attributes?.assetDeliveryState?.state !== 'COMPLETE';
      if (fast && skapa) { await call('DELETE', `/v2/gameCenterAchievementImages/${bild.data.id}`); console.log(`  - fastnad bild borttagen ${vid} ${loc}`); }
      if ((!bild?.data || fast) && skapa) { await laddaUppBild(l.id, path.join(GC, 'bilder', kort(id) + '.png')); nyaBilder++; }
    }
    const efter = skapa ? (await alla(`/v2/gameCenterAchievementVersions/${v.id}/localizations?limit=50`)).length : locs.length;
    console.log(`  ${vid}: version ${v.attributes.version} ${v.attributes.state}, ${efter} språk${nyaBilder ? `, +${nyaBilder} bilder` : ''}`);
  }
}

async function topplistor(did, skapa) {
  const finns = await alla(`/v1/gameCenterDetails/${did}/gameCenterLeaderboardsV2?limit=200`);
  const per = Object.fromEntries(finns.map((a) => [a.attributes.vendorIdentifier, a]));
  for (const [id, attr] of Object.entries(TOPPLISTOR)) {
    const vid = PRE + id;
    let b = per[vid];
    if (!b && skapa) {
      b = (await call('POST', '/v2/gameCenterLeaderboards', {
        data: { type: 'gameCenterLeaderboards', attributes: { referenceName: NAMN(id), vendorIdentifier: vid, ...attr },
          relationships: { gameCenterDetail: rel('gameCenterDetails', did), versions: { data: [{ type: 'gameCenterLeaderboardVersions', id: '${v1}' }] } } },
        included: [{ type: 'gameCenterLeaderboardVersions', id: '${v1}' }],
      })).data;
      console.log(`+ topplista ${vid}`);
    }
    if (!b) { console.log(`  saknas: ${vid}`); continue; }
    const v = senaste(await alla(`/v2/gameCenterLeaderboards/${b.id}/versions?limit=50`));
    const locs = await alla(`/v2/gameCenterLeaderboardVersions/${v.id}/localizations?limit=50`);
    const har = new Set(locs.map((l) => l.attributes.locale));
    for (const [loc, t] of Object.entries(TEXT)) {
      const x = t.leaderboards[kort(id)]; if (!x || har.has(loc) || !skapa || v.attributes.state !== 'PREPARE_FOR_SUBMISSION') continue;
      await call('POST', '/v2/gameCenterLeaderboardLocalizations', { data: { type: 'gameCenterLeaderboardLocalizations', attributes: { locale: loc, name: x.name, ...(x.suffix ? { formatterSuffix: x.suffix, formatterSuffixSingular: x.suffix } : {}) },
        relationships: { version: rel('gameCenterLeaderboardVersions', v.id) } } });
      har.add(loc);
    }
    console.log(`  ${vid}: version ${v.attributes.version} ${v.attributes.state}, ${har.size} språk`);
  }
}

async function koppla(ver) {
  const v = (await call('GET', `/v1/apps/${APP}/appStoreVersions?filter[versionString]=${ver}&filter[platform]=IOS`)).data[0];
  if (!v) throw new Error(`ingen appversion ${ver}`);
  const g = await tyst404(call('GET', `/v1/appStoreVersions/${v.id}/gameCenterAppVersion`));
  if (g?.data) { console.log(`Game Center redan på för ${ver} (${g.data.id})`); return; }
  const n = await call('POST', '/v1/gameCenterAppVersions', { data: { type: 'gameCenterAppVersions', relationships: { appStoreVersion: rel('appStoreVersions', v.id) } } });
  console.log(`+ Game Center på för appversion ${ver} (${n.data.id})`);
}

async function skicka(subId) {
  const did = await detalj(false); if (!did) throw new Error('inget Game Center för appen');
  const lagg = async (typ, relNamn, id) => {
    try {
      await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', subId), [relNamn]: rel(typ, id) } } });
      console.log(`+ ${typ} ${id} i inskicket`);
    } catch (e) { console.log(`  ${typ} ${id}: ${e.message.slice(0, 200)}`); }
  };
  for (const a of await alla(`/v1/gameCenterDetails/${did}/gameCenterAchievementsV2?limit=200`)) {
    const v = senaste(await alla(`/v2/gameCenterAchievements/${a.id}/versions?limit=50`));
    if (['PREPARE_FOR_SUBMISSION', 'READY_FOR_REVIEW', 'DEVELOPER_REJECTED', 'REJECTED'].includes(v.attributes.state)) await lagg('gameCenterAchievementVersions', 'gameCenterAchievementVersion', v.id);
  }
  for (const b of await alla(`/v1/gameCenterDetails/${did}/gameCenterLeaderboardsV2?limit=200`)) {
    const v = senaste(await alla(`/v2/gameCenterLeaderboards/${b.id}/versions?limit=50`));
    if (['PREPARE_FOR_SUBMISSION', 'READY_FOR_REVIEW', 'DEVELOPER_REJECTED', 'REJECTED'].includes(v.attributes.state)) await lagg('gameCenterLeaderboardVersions', 'gameCenterLeaderboardVersion', v.id);
  }
}

// Byter bild på prestationer som redan är LIVE: en ny version per prestation (PREPARE_FOR_SUBMISSION), språken med
// dagens texter och den nya bilden på varje språk. Går att köra om: en färdig bild med rätt filstorlek hoppas över.
async function nybilder(bara) {
  const did = await detalj(false); let kvar = 0;
  for (const a of await alla(`/v1/gameCenterDetails/${did}/gameCenterAchievementsV2?limit=200`)) {
    const vid = a.attributes.vendorIdentifier, id = kort(vid.slice(PRE.length)); if (bara && bara !== vid) continue;
    const fil = path.join(GC, 'bilder', id + '.png'), storlek = fs.statSync(fil).size;
    let v = senaste(await alla(`/v2/gameCenterAchievements/${a.id}/versions?limit=50`));
    if (v.attributes.state === 'LIVE') { v = (await call('POST', '/v2/gameCenterAchievementVersions', { data: { type: 'gameCenterAchievementVersions', relationships: { achievement: rel('gameCenterAchievements', a.id) } } })).data; console.log(`+ ${vid} version ${v.attributes.version}`); }
    if (v.attributes.state !== 'PREPARE_FOR_SUBMISSION') { console.log(`  ${vid}: ${v.attributes.state}, rörs inte`); continue; }
    const j = await call('GET', `/v2/gameCenterAchievementVersions/${v.id}/localizations?limit=50&include=image`);
    const bilder = Object.fromEntries((j.included || []).map((x) => [x.id, x])), har = Object.fromEntries(j.data.map((l) => [l.attributes.locale, l]));
    let nya = 0, klara = 0;
    for (const [loc, t] of Object.entries(TEXT)) {
      const x = t.achievements[id]; if (!x) continue;
      let l = har[loc];
      if (!l) l = (await call('POST', '/v2/gameCenterAchievementLocalizations', { data: { type: 'gameCenterAchievementLocalizations', attributes: { locale: loc, name: x.name, beforeEarnedDescription: x.before, afterEarnedDescription: x.after }, relationships: { version: rel('gameCenterAchievementVersions', v.id) } } })).data;
      const b = bilder[l.relationships?.image?.data?.id];
      if (b?.attributes?.fileSize === storlek && b.attributes.assetDeliveryState?.state !== 'AWAITING_UPLOAD' && b.attributes.assetDeliveryState?.state !== 'FAILED') { if (b.attributes.assetDeliveryState?.state === 'COMPLETE') klara++; continue; }
      if (b) await call('DELETE', `/v2/gameCenterAchievementImages/${b.id}`);
      await laddaUppBild(l.id, fil); nya++;
    }
    const antal = Object.keys(TEXT).length; if (klara < antal) kvar++;
    console.log(`  ${vid}: version ${v.attributes.version}, ${klara}/${antal} klara, +${nya} nya bilder`);
  }
  console.log(kvar ? `${kvar} prestationer inte bekräftade än, kör igen` : 'ALLA BILDER KLARA');
}

// Eget inskick för prestationerna, utan appversion (t.ex. nya bilder). Skickar bara om varje väntande version kom med.
async function egetInskick() {
  const did = await detalj(false), oppna = (await alla(`/v1/reviewSubmissions?filter[app]=${APP}&filter[platform]=IOS&limit=50`)).filter((r) => r.attributes.state !== 'COMPLETE');
  if (oppna.some((r) => r.attributes.state !== 'READY_FOR_REVIEW')) throw new Error('ett inskick granskas redan: ' + oppna.map((r) => r.id + ' ' + r.attributes.state).join(', '));
  const vantar = [];
  for (const a of await alla(`/v1/gameCenterDetails/${did}/gameCenterAchievementsV2?limit=200`)) {
    const v = senaste(await alla(`/v2/gameCenterAchievements/${a.id}/versions?limit=50`));
    if (['PREPARE_FOR_SUBMISSION', 'READY_FOR_REVIEW', 'DEVELOPER_REJECTED', 'REJECTED'].includes(v.attributes.state)) vantar.push([a.attributes.vendorIdentifier, v.id]);
  }
  if (!vantar.length) { console.log('inget att skicka'); return; }
  const rs = oppna[0] || (await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: rel('apps', APP) } } })).data;
  console.log(`inskick ${rs.id}, ${vantar.length} prestationer`);
  const med = async () => (await alla(`/v1/reviewSubmissions/${rs.id}/items?limit=200&include=gameCenterAchievementVersion,appStoreVersion`));
  const har = new Set((await med()).map((i) => i.relationships?.gameCenterAchievementVersion?.data?.id).filter(Boolean));
  for (const [vid, id] of vantar) {
    if (har.has(id)) continue;
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', rs.id), gameCenterAchievementVersion: rel('gameCenterAchievementVersions', id) } } });
    console.log(`+ ${vid}`);
  }
  const poster = await med();
  if (poster.length !== vantar.length) throw new Error(`${poster.length} poster i inskicket men ${vantar.length} väntade, skickar INTE`);
  const r = await call('PATCH', `/v1/reviewSubmissions/${rs.id}`, { data: { type: 'reviewSubmissions', id: rs.id, attributes: { submitted: true } } });
  console.log(`✓ inskickat ${rs.id}: ${poster.length} prestationer, ${r.data.attributes.state}`);
}

const [cmd, arg] = process.argv.slice(2);
console.log(`Eat a Brainrot (${APP})`);
if (cmd === 'lista' || cmd === 'allt') {
  const skapa = cmd === 'allt', did = await detalj(skapa);
  if (!did) { console.log('Game Center är inte påslaget för appen (kör allt)'); process.exit(0); }
  console.log('gameCenterDetail', did);
  await prestationer(did, skapa); await topplistor(did, skapa);
} else if (cmd === 'koll') {
  // Före inskick (APPLE-FEL.md, Hollowmere 15 dec): varje språkversion av en prestation måste ha en bild, annars 409.
  const did = await detalj(false); if (!did) { console.log('inget Game Center'); process.exit(1); }
  let utan = 0, antal = 0;
  for (const a of await alla(`/v1/gameCenterDetails/${did}/gameCenterAchievementsV2?limit=200`)) {
    const v = senaste(await alla(`/v2/gameCenterAchievements/${a.id}/versions?limit=50`));
    for (const l of await alla(`/v2/gameCenterAchievementVersions/${v.id}/localizations?limit=50`)) {
      antal++;
      const b = await tyst404(call('GET', `/v2/gameCenterAchievementLocalizations/${l.id}/image`));
      if (!b?.data) { utan++; console.log(`UTAN BILD ${a.attributes.vendorIdentifier} ${l.attributes.locale}`); }
      // en avbruten uppladdning lämnar bilden i AWAITING_UPLOAD – den räknas inte (1.1, book60 pl, 409 vid inskick)
      else if (b.data.attributes?.assetDeliveryState?.state !== 'COMPLETE') { utan++; console.log(`BILD EJ KLAR ${a.attributes.vendorIdentifier} ${l.attributes.locale} ${b.data.attributes?.assetDeliveryState?.state}`); }
    }
  }
  console.log(`${antal} språkversioner, ${utan} utan bild`); if (utan) process.exit(1);
} else if (cmd === 'bild' && arg) {
  // node app/tools/asc-gamecenter.mjs bild <vendorId> <locale>: byt ut en enda bild (fastnad i AWAITING_UPLOAD) – få anrop
  const loc = process.argv[4]; const did = await detalj(false);
  const a = (await alla(`/v1/gameCenterDetails/${did}/gameCenterAchievementsV2?limit=200`)).find((x) => x.attributes.vendorIdentifier === arg);
  if (!a || !loc) { console.log('okänd prestation eller saknat språk'); process.exit(1); }
  const v = senaste(await alla(`/v2/gameCenterAchievements/${a.id}/versions?limit=50`));
  const l = (await alla(`/v2/gameCenterAchievementVersions/${v.id}/localizations?limit=50`)).find((x) => x.attributes.locale === loc);
  if (!l) { console.log('språket finns inte'); process.exit(1); }
  const b = await tyst404(call('GET', `/v2/gameCenterAchievementLocalizations/${l.id}/image`));
  if (b?.data) { await call('DELETE', `/v2/gameCenterAchievementImages/${b.data.id}`); console.log(`- gamla bilden borttagen (${b.data.attributes?.assetDeliveryState?.state})`); }
  const nid = await laddaUppBild(l.id, path.join(GC, 'bilder', kort(arg.replace(/^eatabrainrot\./, '')) + '.png'));
  for (let i = 0; i < 10; i++) {
    await new Promise((r) => setTimeout(r, 6000));
    const st = (await call('GET', `/v2/gameCenterAchievementImages/${nid}`)).data.attributes?.assetDeliveryState?.state;
    console.log(`  bild ${nid}: ${st}`); if (st === 'COMPLETE' || st === 'FAILED') break;
  }
} else if (cmd === 'koppla' && arg) await koppla(arg);
else if (cmd === 'inskick') await egetInskick();
else if (cmd === 'nybilder') await nybilder(arg);
else if (cmd === 'skicka' && arg) await skicka(arg);
else { console.log('kommandon: lista | allt | koll | koppla <appversion> | skicka <reviewSubmissionId>'); process.exit(1); }
