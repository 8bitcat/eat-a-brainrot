// Vänner och byten (0.4, Carl: «gör så man kan byta brainroots med sin kompis»). Servern: eatabrainrot.8bitcat.io
// (server/, kontraktet i server/API.md). Här finns bara nätet och sparfilen; rutan ritas i main.js.
//   - identitet: en hemlighet som skapas här och sparas, servern ger en vänkod (6 tecken)
//   - namnet slumpas (inga egna texter = inget att moderera), «Turbo Chomp 42»
//   - /synk var 30:e s när spelet syns: basen upp, vänner/bud/brevlåda ner. Det som kommer i brevlådan sparas i
//     save.net.queue först och kvitteras i nästa synk, så inget försvinner om nätet går ner mitt i.
import { save, persist } from './save.js';
import { lang } from './i18n.js';
import { nyId } from './data.js';

const SERVER = 'https://eatabrainrot.8bitcat.io';
export const net = { vanner: [], bud: [], online: false, err: '', last: 0 };
const N = () => save.net || (save.net = { sec: '', kod: '', namn: '', got: [], ack: [], queue: [], tokenSent: '' });

const ADJ = ['Turbo', 'Mega', 'Hungry', 'Sneaky', 'Cosmic', 'Chunky', 'Spicy', 'Golden', 'Wobbly', 'Mighty', 'Sleepy', 'Crunchy', 'Super', 'Tiny', 'Giga', 'Funky'];
const NOUN = ['Chomp', 'Muncher', 'Gobbler', 'Nibbler', 'Slurper', 'Cruncher', 'Snacker', 'Blob', 'Slime', 'Gulper'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const randomName = () => `${pick(ADJ)} ${pick(NOUN)} ${10 + Math.floor(Math.random() * 90)}`;
export const myName = () => { const n = N(); if (!n.namn) { n.namn = randomName(); persist(); } return n.namn; };
export const myCode = () => N().kod;
export const registered = () => !!N().kod;

function secret() {
  const n = N();
  if (!/^[0-9a-f]{32}$/.test(n.sec)) { n.sec = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); persist(); }
  return n.sec;
}
async function api(vag, body = {}) {
  let r, j;
  try {
    r = await fetch(SERVER + vag, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ hemlig: secret(), ...body }) });
    j = await r.json();
  } catch { net.online = false; throw new Error('net'); }
  net.online = true;
  if (!j?.ok) throw new Error(j?.fel || String(r.status));
  return j;
}

export async function register(name) {
  const n = N(); if (name) n.namn = name;
  const j = await api('/registrera', { namn: myName() });
  n.kod = j.kod; persist(); sendToken().catch(() => {});
  return j.kod;
}
export async function sendToken() {
  const n = N();
  if (!n.kod || !save.pushToken || n.tokenSent === save.pushToken) return;
  await api('/token', { token: save.pushToken, lang });
  n.tokenSent = save.pushToken; persist();
}

// baseOf() → [{t,g}|null] (socklarna). Returnerar true om något nytt kom (bud eller brevlåda).
let syncing = null;
export function sync(baseOf) {
  if (!registered()) return Promise.resolve(false);
  if (syncing) return syncing;
  syncing = (async () => {
    const n = N(), ack = n.ack.slice();
    const j = await api('/synk', { bas: baseOf(), kvitto: ack });
    n.ack = n.ack.filter((id) => !ack.includes(id));
    let fresh = false;
    for (const it of j.lada || []) {
      n.ack.push(it.id);
      if (n.got.includes(it.id)) continue;
      n.got.push(it.id); n.queue.push({ id: it.id, t: nyId(it.t), g: it.g, namn: it.namn || '', varfor: it.varfor }); fresh = true;
    }
    if (n.got.length > 300) n.got = n.got.slice(-300);
    const before = new Set(net.bud.map((b) => b.id));
    // vänner med äldre spel kan skicka de gamla id:na för de omritade figurerna
    const ny = (x) => (x && x.t ? { ...x, t: nyId(x.t) } : x);
    net.vanner = (j.vanner || []).map((v) => ({ ...v, bas: (v.bas || []).map(ny) }));
    net.bud = (j.bud || []).map((b) => ({ ...b, ge: ny(b.ge), vill: ny(b.vill) })); net.last = Date.now(); net.err = '';
    if (net.bud.some((b) => !before.has(b.id) && b.till === n.kod)) fresh = true;
    persist(); sendToken().catch(() => {});
    return fresh;
  })().catch((e) => { net.err = e.message; return false; }).finally(() => { syncing = null; });
  return syncing;
}

export const addFriend = (kod) => api('/van/lagg-till', { kod: String(kod || '').toUpperCase().replace(/[^A-Z0-9]/g, '') });
export const removeFriend = (kod) => api('/van/ta-bort', { kod });
// ge = {t,g}, vill = {t,g}|null (null = present). Namnen går med till notisen.
export const sendBid = (till, ge, vill, geNamn, villNamn) => api('/bud', { till, ge, vill, geNamn, villNamn });
export const answerBid = (id, ja) => api('/bud/svara', { id, ja: !!ja });
export const cancelBid = (id) => api('/bud/angra', { id });
export const incomingBids = () => net.bud.filter((b) => b.till === N().kod);
export const outgoingBids = () => net.bud.filter((b) => b.fran === N().kod);
// nästa sak i kön (som spelet ska ställa i basen) – tas bort med doneQueue när den står där
export const peekQueue = () => N().queue[0] || null;
export const doneQueue = () => { N().queue.shift(); persist(); };
export const queueLen = () => N().queue.length;
