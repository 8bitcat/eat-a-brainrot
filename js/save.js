// Sparfilen (localStorage – alla 8bitcat-spel på samma domän delar lagring, därav prefixet) och ekonomin runt den.
import { SKINS, HATS, CREATURES, prisFore, POOL, COLLECTIONS, MISSIONS, WORLDS, EVENT, K, SLOT_START, SLOTS, nyId } from './data.js';
export const KEY = 'eatabrainrot.save2';      // .save2 = rullbandsversionen (0.2); den gamla rundversionen sparades i .save

const DEF = () => ({
  money: 40, r: K.START_R, base: { slots: SLOTS.map(() => null), open: SLOT_START },
  up: { luck: 0, speed: 0, mouth: 0 }, dex: {}, seen: {}, lastSeen: 0,
  skin: 'lime', kop: {}, tx: [],
  daily: { step: 0, last: '' }, streak: { n: 0, last: '', best: 0, rad: 0 },   // n = speldagar (bonusen), rad = dagar i rad (uppdraget)
  notis: { daily: true, streak: true, friends: true }, notisAsked: false, pushToken: '',
  mute: false, musicOff: false, firstDay: '', days: 0, lastDay: '', name: '', tut: 0,
  net: { sec: '', kod: '', namn: '', got: [], ack: [], queue: [], tokenSent: '' },   // vänner och byten (friends.js)
  // 1.1 Månbasen: var spelaren är, om porten är öppen (köp), hämtade samlingar och uppdrag, hatten, händelsen och «Nytt»
  world: 1, moonOpen: false, visited: { 1: true }, colls: {}, missions: {}, hat: 'none',
  ev: { gift: '', day: '', eaten: 0, goal: '' }, nytt: { worlds: true, missions: true, hats: true }, news11: false,
  // 1.2: största storleken någonsin (slem och uppdrag räknas på den, så att Stora smällen inte tar bort något), antal
  // Stora smällar, dagens uppdrag, startpaketets erbjudande (när det visades första gången), samlarkompisen och slempasset
  rBest: 0, prest: 0, dm: { day: '', eat: 0, buy: 0, coll: 0, cT: 0, got: {} }, offer: { at: 0, dubbel: 0 }, pet: false, pass: { got: {}, gotP: {} },
});
export const save = (() => {
  let s = {}; try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { /* privat läge */ }
  const out = Object.assign(DEF(), s);
  for (const k of ['up', 'daily', 'streak', 'notis', 'base', 'net', 'visited', 'ev', 'nytt', 'dm', 'offer', 'pass']) out[k] = Object.assign(DEF()[k], s[k] || {});
  if (!WORLDS[out.world]) out.world = 1;
  if (!Array.isArray(out.base.slots) || out.base.slots.length !== SLOTS.length) out.base.slots = SLOTS.map((_, i) => out.base.slots?.[i] || null);
  for (const sl of out.base.slots) if (sl) delete sl.walk;   // en brainrot som var på väg hem står på sin sockel
  if (!Array.isArray(out.tx)) out.tx = [];
  if (s.streak && s.streak.rad == null) out.streak.rad = out.streak.n;
  out.balans = s.balans || (s.base ? 0 : 1);   // 0 = sparfil från före balansen 2026-12-23, räknas om längst ner
  out.rBest = Math.max(out.rBest || 0, out.r || 0);
  // de omritade figurerna (2026-12-13): gamla id:n i socklar, boken och brevlådekön → nya
  for (const sl of out.base.slots) if (sl) sl.t = nyId(sl.t);
  for (const k of ['dex', 'seen']) out[k] = Object.fromEntries(Object.entries(out[k] || {}).map(([id, v]) => [nyId(id), v]));
  for (const q of out.net.queue || []) q.t = nyId(q.t);
  return out;
})();
const persist0 = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* privat läge */ } };   // rör inte lastSeen
export const persist = () => { save.lastSeen = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* privat läge */ } };

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return today(d); };
(function speldag() { const t = today(); if (!save.firstDay) save.firstDay = t; if (save.lastDay !== t) { save.days++; save.lastDay = t; } })();

// ---------- brainrot-boken: köpta och uppätna ----------
export function dexAdd(id, kind, gold) {
  const d = save.dex[id] || (save.dex[id] = { n: 0, eaten: 0, gold: 0 });
  const fresh = !d.n && !d.eaten;
  if (kind === 'buy') d.n++; else d.eaten++;
  if (gold) d.gold++;
  return fresh;
}
export const dexCount = () => CREATURES.filter((c) => save.dex[c.id]).length;
export const unseenDex = () => CREATURES.some((c) => save.dex[c.id] && !save.seen[c.id]);

// ---------- skins: låses upp av storleken (meter) eller köp ----------
export const skinOpen = (s) => s.prest ? save.prest >= s.prest : s.pass ? !!save.kop.pass : s.pack ? !!save.kop[s.pack] : s.kop ? !!(save.kop.allSkins || save.kop[s.id] || (s.id === 'gold' && save.kop.starter)) : Math.max(save.r, save.rBest) * 2 >= s.size || !!save.kop.allSkins;
export const curSkin = () => SKINS.find((s) => s.id === save.skin && skinOpen(s)) || SKINS[0];

// ---------- balansen 2026-12-23: belöningarna är minuter av inkomsten gånger de här andelarna ----------
// Det en äldre spelare redan hade gjort klart men inte hämtat betalas som förut (save.fore).
export const BEL = { uppdrag: 0.21, samling: 0.315, dagens: 0.525, gava: 0.525, pass: 0.25 };
// Dubbel inkomst (2026-12-24) dubblar det som brainrotsen tjänar. Belöningarna räknas på inkomsten utan dubblingen för den som köper den nu.
// Den som köpte före ändringen saknar märket och behåller belöningarna på hela inkomsten.
const belInk = (inc) => (save.dubbelNy && save.kop.double ? inc / 2 : inc);
const andel = (typ, id, ny) => (save.fore?.[typ]?.includes(id) ? 1 : ny);

// ---------- 1.1: världar, samlingar, uppdrag, hattar, händelsen ----------
export const worldOpen = (w) => w === 1 || save.moonOpen || !!save.kop.spacePack || save.r * 2 >= WORLDS[w].gate;
export const collHave = (c) => c.ids.filter((id) => save.dex[id]).length;
export const collDone = (c) => collHave(c) >= c.ids.length;
export const collReady = () => COLLECTIONS.filter((c) => collDone(c) && !save.colls[c.id]);
export const collBonus = () => COLLECTIONS.reduce((a, c) => a + (save.colls[c.id] ? c.bonus : 0), 0);
export const collValue = (c, inc) => Math.round(Math.max(belInk(inc) * 60 * c.min * andel('c', c.id, BEL.samling), 100 * c.min));
export function claimColl(c, inc) {
  if (!collDone(c) || save.colls[c.id]) return 0;
  const v = collValue(c, inc); save.colls[c.id] = today(); save.money += v; persist(); return v;
}
export const dexSum = (k) => Object.values(save.dex).reduce((a, d) => a + (d[k] || 0), 0);
export function missionNow(m) {
  switch (m.k) {
    case 'eaten': return dexSum('eaten');
    case 'bought': return dexSum('n');
    case 'book': return dexCount();
    case 'size': return Math.max(save.r, save.rBest) * 2;
    case 'moon': return save.visited[2] ? 1 : 0;
    case 'gold': return dexSum('gold');
    case 'coll': return Object.keys(save.colls).length;
    case 'streak': return Math.max(save.streak.best, save.streak.rad || 0);
    default: return 0;
  }
}
export const missionDone = (m) => missionNow(m) >= m.n;
export const missionsReady = () => MISSIONS.filter((m) => missionDone(m) && !save.missions[m.id]);
export const missionValue = (m, inc) => Math.round(Math.max(belInk(inc) * 60 * m.min * andel('m', m.id, BEL.uppdrag), 100 * m.min));
export function claimMission(m, inc) {
  if (!missionDone(m) || save.missions[m.id]) return 0;
  const v = missionValue(m, inc); save.missions[m.id] = today(); save.money += v; persist(); return v;
}
export const hatOpen = (h) => h.id === 'none' || (h.how === 'moon' ? !!save.visited[2] : h.how === 'coll' ? !!save.colls[h.coll] : !!save.kop[h.kop]);
export const curHat = () => HATS.find((h) => h.id === save.hat && hatOpen(h)) || HATS[0];
// händelsen: på om dagens datum ligger i fönstret (?event=1 tvingar fram den i proven)
export const eventOn = (d = today()) => (typeof location !== 'undefined' && /[?&]event=1/.test(location.search)) || (d >= EVENT.start && d <= EVENT.end);
export const eventGiftReady = () => eventOn() && save.ev.gift !== today();
export function claimEventGift(inc) {
  if (!eventGiftReady()) return 0;
  const v = Math.round(Math.max(belInk(inc) * 60 * EVENT.giftMin * BEL.gava, 2000)); save.ev.gift = today(); save.money += v; persist(); return v;
}
export const eventEaten = () => save.ev.day === today() ? save.ev.eaten : 0;
export function eventAte() { if (!eventOn()) return; if (save.ev.day !== today()) { save.ev.day = today(); save.ev.eaten = 0; } save.ev.eaten++; }
export const eventGoalReady = () => eventOn() && eventEaten() >= EVENT.eatGoal && save.ev.goal !== today();
export function claimEventGoal(inc) {
  if (!eventGoalReady()) return 0;
  const v = Math.round(Math.max(belInk(inc) * 60 * EVENT.goalMin * BEL.dagens, 1500)); save.ev.goal = today(); save.money += v; persist(); return v;
}
export const goldChance = () => (save.kop.goldRush ? 0.1 : 0.05) * (eventOn() && save.world === 2 ? 2 : 1);

// ---------- köp i appen (USD-priser är förslag – Apple visar lokal valuta; pris kräver Carls ja) ----------
// Pengapaketen ger inkomst i timmar (minst ett golv), så att de är värda lika mycket hela spelet igenom.
export const PRODUCTS = {
  starter:  { once: true, usd: '$1.99', hot: true },          // 2 h inkomst (minst $5 000) + guldslemmet
  double:   { once: true, usd: '$3.99' },                     // dubbel inkomst för alltid
  // 1.2 slempasset: dubbla belöningar på passets alla steg + Neonslemmet (engångsköp, går aldrig ut). Samma pris som Pengamiddag.
  pass:     { once: true, usd: '$4.99', nytt: true },
  luck:     { once: true, usd: '$2.99' },                     // VIP-tur: bättre brainrots på bandet
  allSkins: { once: true, usd: '$1.99' },
  cash1:    { usd: '$0.99', hours: 0.5, min: 1500 },
  cash2:    { usd: '$4.99', hours: 4, min: 15000 },
  cash3:    { usd: '$9.99', hours: 12, min: 50000, tag: 'best' },
  // 1.1 Månbasen (priserna följer butikens befintliga nivåer, $2.99 som VIP-tur och $1.99 som Alla slem)
  spacePack: { once: true, usd: '$2.99', hours: 4, min: 20000, nytt: true },   // Månbasen direkt + Komet- och Galaxslemmet + raketthatten + 4 h inkomst
  goldRush:  { once: true, usd: '$1.99', nytt: true },                         // gyllene brainrots dubbelt så ofta (10 %)
};
// 1.2: under erbjudandets 48 timmar ger startpaketet dubbla pengar (samma pris)
export const cashFor = (k, incPerSec) => { const p = PRODUCTS[k]; const h = k === 'starter' ? 2 : p.hours || 0; return Math.round(Math.max(k === 'starter' ? 5000 : p.min || 0, incPerSec * 3600 * h) * (k === 'starter' && offerLive() ? 2 : 1)); };
export const incomeBoost = () => (save.kop.double ? 2 : 1) * (1 + collBonus()) * (1 + PREST.bonus * save.prest);
export const luckBoost = () => save.kop.luck ? 3 : 0;
let incNow = () => 0;
export const setIncomeSource = (f) => { incNow = f; };
export function grantProduct(k, gammalt = false) {   // gammalt = köpet gjordes före 2026-12-24 (återställt på en ny telefon)
  const p = PRODUCTS[k]; if (!p) return false;
  if (p.once) { if (save.kop[k]) return false; save.kop[k] = true; }
  const cash = (p.hours || k === 'starter') ? cashFor(k, incNow()) : 0;
  if (cash) { save.money += cash; window.__eabGrant?.(cash); }
  if (k === 'double' && !gammalt) save.dubbelNy = 1;
  if (k === 'starter') save.skin = 'gold';
  if (k === 'spacePack') { save.moonOpen = true; save.skin = 'comet'; save.hat = 'rocket'; }
  if (k === 'pass') save.skin = 'neon';
  persist(); return true;
}

// ---------- dagens gåva: sju kort; en missad dag tar inte bort något: varken kortserien eller bonusen ----------
export const DAILY = [{ min: 5 }, { min: 8 }, { min: 10 }, { min: 15 }, { min: 20, box: true }, { min: 25 }, { min: 60, big: true }];   // minuter av inkomsten (× BEL.gava)
export const dailyReady = () => save.daily.last !== today();
export const streakBonus = () => Math.min(1, save.streak.n * 0.1);   // +10 % per speldag, högst +100 %
export const dailyValue = (step, inc) => Math.round(Math.max(100 * (step + 1), belInk(inc) * 60 * DAILY[step].min * BEL.gava) * (1 + streakBonus()));
export function claimDaily(inc) {
  if (!dailyReady()) return null;
  const step = save.daily.step % 7, money = dailyValue(step, inc);
  save.money += money; save.daily.step = step + 1; save.daily.last = today();
  persist(); return { step, money, box: DAILY[step].box };
}
export function markStreak() {
  const t = today(); if (save.streak.last === t) return false;
  save.streak.rad = save.streak.last === yesterday() ? (save.streak.rad || 0) + 1 : 1; save.streak.n++;
  save.streak.last = t; save.streak.best = Math.max(save.streak.best, save.streak.rad);
  persist(); return true;
}

// ---------- 1.2: dagens uppdrag – tre små mål som byts vid midnatt ----------
export const DM = [{ k: 'eat', n: 5, min: 6 }, { k: 'buy', n: 3, min: 8 }, { k: 'coll', min: 10 }];   // buy = sällsynta eller bättre
export function dmDay(inc) {
  if (save.dm.day === today()) return save.dm;
  save.dm = { day: today(), eat: 0, buy: 0, coll: 0, cT: Math.round(Math.max(300, inc * 600) / 10) * 10, got: {} }; persist(); return save.dm;
}
export const dmNeed = (m) => m.k === 'coll' ? save.dm.cT : m.n;
export const dmNow = (m) => save.dm.day === today() ? save.dm[m.k] : 0;
export const dmDone = (m) => save.dm.day === today() && dmNow(m) >= dmNeed(m);
export const dmReady = () => DM.filter((m) => dmDone(m) && !save.dm.got[m.k]);
export const dmValue = (m, inc) => Math.round(Math.max(belInk(inc) * 60 * m.min * (save.fore?.dag === today() && save.fore.d.includes(m.k) ? 1 : BEL.dagens), 150 * m.min));
export function dmAdd(k, v = 1) { if (save.dm.day !== today()) return; save.dm[k] = (save.dm[k] || 0) + v; }
export function claimDm(m, inc) {
  if (!dmDone(m) || save.dm.got[m.k]) return 0;
  const v = dmValue(m, inc); save.dm.got[m.k] = 1; save.money += v; persist(); return v;
}

// ---------- 1.2: Stora smällen – börja om från 1 m med +25 % inkomst för alltid ----------
export const PREST = { size: 5, bonus: 0.25 };
export const prestReady = () => save.r * 2 >= PREST.size;
export function doPrest() {
  if (!prestReady()) return false;
  save.rBest = Math.max(save.rBest, save.r); save.prest++;
  save.money = 40; save.r = K.START_R; save.base = { slots: SLOTS.map(() => null), open: SLOT_START };
  save.up = { luck: 0, speed: 0, mouth: 0 }; save.world = 1;
  persist(); return true;
}

// ---------- 1.2: startpaketet som erbjudande – från dag 2 vid 1,5 m, med 48 timmars nedräkning (priset ändras aldrig) ----------
export const OFFER_H = 48;
export const offerWanted = () => !save.kop.starter && save.days >= 2 && Math.max(save.r, save.rBest) * 2 >= 1.5;
export const offerLeft = () => save.offer.at ? Math.max(0, save.offer.at + OFFER_H * 3600e3 - Date.now()) : 0;
export function offerStart() { if (save.offer.at || !offerWanted()) return false; save.offer.at = Date.now(); persist(); return true; }
// Dubbel inkomst i bortarutan: högst en gång i veckan, och aldrig samma start som startpaketet visas första gången
export const dubbelOk = () => !save.kop.double && save.days >= 2 && Date.now() - (save.offer.dubbel || 0) >= 7 * 864e5 && (!offerWanted() || !!save.offer.at);
export const dubbelVisad = () => { save.offer.dubbel = Date.now(); persist(); };
export const offerLive = () => !save.kop.starter && offerLeft() > 0;

// ---------- 1.2: slempasset – 20 steg. Första steget efter 3 uppätna, sedan glesare: passet räcker i två veckor (balansen 2026-12-23).
// Den som började före balansen har kvar 3 per steg. Gratis belöning på varje steg, mer med passet ----------
export const PASS = { steps: 20 };
export const passNeed = (i) => (i <= 0 ? 0 : save.fore || !save.balans ? i * 3 : Math.round(6 * (i - 0.3) ** 2));   // uppätna för steg i: 3, 17, 44, 82 … 2329
export const passStep = () => { const e = dexSum('eaten'); let n = 0; while (n < PASS.steps && e >= passNeed(n + 1)) n++; return n; };
// premium = det köpta passet: samma minuter som före balansen, så att köpet är värt lika mycket
export const passValue = (i, inc, premium) => Math.round(Math.max((premium ? inc : belInk(inc)) * 60 * (4 + i) * (premium ? 1 : i < (save.fore?.p || 0) ? 1 : BEL.pass), 200 * (i + 1))) * (premium ? 2 : 1);
export const passReady = () => { const n = passStep(); let c = 0; for (let i = 0; i < n; i++) { if (!save.pass.got[i]) c++; if (save.kop.pass && !save.pass.gotP[i]) c++; } return c; };
export function claimPass(i, premium, inc) {
  if (i >= passStep()) return 0;
  const box = premium ? save.pass.gotP : save.pass.got;
  if (box[i] || (premium && !save.kop.pass)) return 0;
  const v = passValue(i, inc, premium); box[i] = 1; save.money += v; persist(); return v;
}

// ---------- äldre sparfiler (före balansen 2026-12-23) räknas om en gång, så att ingen förlorar något ----------
// Pengarna räcker till lika dyra figurer som förut, det som var klart men inte hämtat och tiden borta betalas som förut.
export let bortaForst = false;   // första starten efter uppdateringen: borta-pengarna med den gamla andelen
export function raknaOm() {
  if (save.balans) return false;
  save.fore = { m: missionsReady().map((m) => m.id), c: collReady().map((c) => c.id), p: passStep(), dag: today(), d: dmReady().map((m) => m.k) };
  const gick = CREATURES.filter((c) => prisFore(c) <= save.money), q = Math.max(1, ...gick.map((c) => c.price / prisFore(c)));
  save.money = Math.round(save.money * q); save.balans = 1; bortaForst = true; persist0(); return true;
}
export const bortaAndel = () => (bortaForst ? 0.5 : K.OFFLINE_SHARE);
raknaOm();
