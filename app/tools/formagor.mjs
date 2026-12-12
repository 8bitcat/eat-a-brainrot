// Slår på push (PUSH_NOTIFICATIONS) på Eat a Brainrots App ID via App Store Connect API och tar bort gamla
// profiler utan push, så att Codemagic (fetch-signing-files --create) gör en ny med push vid nästa bygge.
//   node app/tools/formagor.mjs            (kopia av D:\EarnYourTime\tools\formagor.mjs)
import fs from 'fs';
import crypto from 'crypto';
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', BUNDLE = 'io.eightbitcat.eatabrainrot';
const p8 = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const jwt = () => { const now = Math.floor(Date.now() / 1000); const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' }); return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key: p8, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`; };
async function asc(method, p, body) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); if (!r.ok) throw new Error(`${method} ${p} → ${r.status}: ${t.slice(0, 1500)}`); return t ? JSON.parse(t) : null;
}
const bid = (await asc('GET', `/v1/bundleIds?filter[identifier]=${BUNDLE}`)).data.find((d) => d.attributes.identifier === BUNDLE);
if (!bid) throw new Error('App ID saknas');
const har = (await asc('GET', `/v1/bundleIds/${bid.id}/bundleIdCapabilities`)).data.map((x) => x.attributes.capabilityType);
if (har.includes('PUSH_NOTIFICATIONS')) console.log('✓ PUSH_NOTIFICATIONS fanns redan');
else { await asc('POST', '/v1/bundleIdCapabilities', { data: { type: 'bundleIdCapabilities', attributes: { capabilityType: 'PUSH_NOTIFICATIONS' }, relationships: { bundleId: { data: { type: 'bundleIds', id: bid.id } } } } }); console.log('+ PUSH_NOTIFICATIONS'); }
console.log('förmågor nu:', (await asc('GET', `/v1/bundleIds/${bid.id}/bundleIdCapabilities`)).data.map((x) => x.attributes.capabilityType).join(', '));
const prof = (await asc('GET', `/v1/bundleIds/${bid.id}/profiles?limit=50`)).data;
for (const p of prof) {
  if (process.argv.includes('--behall')) { console.log(`  profil ${p.attributes.name} (${p.attributes.profileState})`); continue; }
  await asc('DELETE', `/v1/profiles/${p.id}`); console.log(`- profil ${p.attributes.name} (${p.attributes.profileState}) borttagen – Codemagic gör en ny med push`);
}
