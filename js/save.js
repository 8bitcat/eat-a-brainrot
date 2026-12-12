// Sparfilen (localStorage – alla 8bitcat-spel på samma domän delar lagring, därav prefixet) och ekonomin runt den.
import { LEVEL_COUNT, SKINS, CREATURES } from './data.js';
export const KEY = 'eatabrainrot.save';

const DEF = () => ({
  level: 1, sel: 1, coins: 0, up: { size: 0, speed: 0, gulp: 0, time: 0 }, stars: {}, best: {},
  dex: {}, seen: {},                                     // dex[id] = { n, gold }, seen[id] = sett i boken
  skin: 'lime', skins: ['lime'], kop: {}, tx: [],
  daily: { step: 0, last: '' }, streak: { n: 0, last: '', best: 0 },
  notis: { daily: true, streak: true, friends: true }, notisAsked: false, pushToken: '',
  mute: false, musicOff: false, rounds: 0, wins: 0, firstDay: '', days: 0, lastDay: '', name: '',
});
export const save = (() => {
  let s = {}; try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { /* privat läge */ }
  const out = Object.assign(DEF(), s);
  for (const k of ['up', 'daily', 'streak', 'notis']) out[k] = Object.assign(DEF()[k], s[k] || {});
  if (!Array.isArray(out.skins)) out.skins = ['lime'];
  if (!Array.isArray(out.tx)) out.tx = [];
  return out;
})();
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* privat läge */ } };

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return today(d); };
(function speldag() { const t = today(); if (!save.firstDay) save.firstDay = t; if (save.lastDay !== t) { save.days++; save.lastDay = t; persist(); } })();

// ---------- banor och stjärnor ----------
export const totalStars = () => Object.values(save.stars).reduce((a, b) => a + b, 0);
export const levelOpen = (n) => n <= save.level || !!save.kop.allLevels;
export function finishLevel(n, stars, sizeM, won) {
  const gained = Math.max(0, stars - (save.stars[n] || 0));
  if (stars > (save.stars[n] || 0)) save.stars[n] = stars;
  if (sizeM > (save.best[n] || 0)) save.best[n] = sizeM;
  let unlocked = false;
  if (stars >= 1 && n === save.level && n < LEVEL_COUNT) { save.level = n + 1; unlocked = true; }
  save.rounds++; if (won) save.wins++;
  persist(); return { gained, unlocked };
}

// ---------- brainrot-boken ----------
export function addDex(eaten, golden) {
  const fresh = [];
  for (const [id, n] of Object.entries(eaten)) { const d = save.dex[id] || (save.dex[id] = { n: 0, gold: 0 }); if (!d.n) fresh.push(id); d.n += n; }
  for (const [id, n] of Object.entries(golden)) { const d = save.dex[id]; if (d) { if (!d.gold) fresh.push(id + ':gold'); d.gold += n; } }
  persist(); return fresh;
}
export const dexCount = () => CREATURES.filter((c) => save.dex[c.id]?.n).length;
export const unseenDex = () => CREATURES.some((c) => save.dex[c.id]?.n && !save.seen[c.id]);

// ---------- skins ----------
export const skinOpen = (s) => s.kop ? !!(save.kop.allSkins || save.kop[s.id] || (s.id === 'gold' && save.kop.starter)) : save.level >= s.lvl || !!save.kop.allSkins;
export const curSkin = () => SKINS.find((s) => s.id === save.skin && skinOpen(s)) || SKINS[0];

// ---------- köp i appen (USD-priser är förslag – Apple visar lokal valuta; pris kräver Carls ja) ----------
export const PRODUCTS = {
  starter:  { once: true, usd: '$1.99', coins: 3000, hot: true },   // startpaket: 3 000 mynt + guldslemmet
  double:   { once: true, usd: '$3.99' },                           // dubbla mynt för alltid
  allSkins: { once: true, usd: '$2.99' },                           // alla skins direkt
  coins1:   { usd: '$0.99', coins: 1500 },
  coins2:   { usd: '$4.99', coins: 9000, tag: 'popular' },
  coins3:   { usd: '$9.99', coins: 22000, tag: 'best' },
};
export const coinMul = () => save.kop.double ? 2 : 1;
export function grantProduct(k) {
  const p = PRODUCTS[k]; if (!p) return false;
  if (p.once) { if (save.kop[k]) return false; save.kop[k] = true; }
  if (p.coins) save.coins += p.coins;
  if (k === 'starter') save.skin = 'gold';
  persist(); return true;
}

// ---------- dagens gåva: sju kort, en missad dag tar inte bort kortserien, bara streakbonusen ----------
export const DAILY = [
  { coins: 100 }, { coins: 150 }, { coins: 200 }, { coins: 300 }, { coins: 400, box: true }, { coins: 500 }, { coins: 1000, big: true },
];
export const dailyReady = () => save.daily.last !== today();
export const streakBonus = () => Math.min(1, save.streak.n * 0.1);   // +10 %/dag, högst +100 %
export function claimDaily() {
  if (!dailyReady()) return null;
  const step = save.daily.step % 7, d = DAILY[step], scale = 1 + Math.floor((save.level - 1) / 6) * 0.5;
  const coins = Math.round(d.coins * scale * (1 + streakBonus()) / 10) * 10;
  save.coins += coins; save.daily.step = step + 1; save.daily.last = today();
  persist(); return { step, coins, box: d.box, big: d.big };
}
// streak: dagar i rad med minst en runda
export function markStreak() {
  const t = today(); if (save.streak.last === t) return false;
  save.streak.n = save.streak.last === yesterday() ? save.streak.n + 1 : 1;
  save.streak.last = t; save.streak.best = Math.max(save.streak.best, save.streak.n);
  persist(); return true;
}
