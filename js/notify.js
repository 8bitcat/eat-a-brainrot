// Lokala notiser som får folk att komma tillbaka (Carls regler): dagens gåva, streaken, «du har råd med en kraft»
// och «kom tillbaka» efter 3/7/14 dagar. Texterna roterar så att de inte blir tjat. Högst 2 per dag, inga 21–08,
// frågan om lov ställs efter första framgången (första stjärnan), aldrig vid start.
// Kompisnotiserna (push från eatabrainrot.8bitcat.io) kommer med servern – registerPush finns redan här.
import { save, persist, dailyReady, today, worldOpen } from './save.js';
import { UPGRADES, upCost, SLOT_START } from './data.js';
import { t } from './i18n.js';

const plugins = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins || {} : {}; } catch { return {}; } };
const LN = () => plugins().LocalNotifications || null;
const PN = () => plugins().PushNotifications || null;
const H = 3600000, DAY = 24 * H;
const IDS = { daily: 401, streak: 402, upgrade: 403, back3: 404, back7: 405, back14: 406, streak2: 407, dm: 408, rush: 409 };
let onOpen = () => {};

function allowed(ms) {
  const d = new Date(ms);
  if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0);
  return d.getTime();
}
const at = (days, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return d.getTime(); };
const rot = (key, n) => { const list = t(key); return Array.isArray(list) ? list[(n + new Date().getDate()) % list.length] : list; };

export function plan(now = Date.now()) {
  const N = save.notis, out = [], playedToday = save.streak.last === today();
  if (N.streak && save.streak.n >= 1) {
    if (playedToday) {
      out.push({ id: IDS.streak, prio: 0, t: at(1, 18, 0), body: rot('nStreakKeep', save.streak.n).replace('{n}', save.streak.n + 1), data: { open: 'play' } });
      if (save.streak.n >= 3) out.push({ id: IDS.streak2, prio: 0, t: at(1, 20, 15), body: t('nStreakLast').replace('{n}', save.streak.n), data: { open: 'play' } });
    } else if (new Date(now).getHours() < 20) out.push({ id: IDS.streak, prio: 0, t: Math.max(now + 45 * 60000, at(0, 18)), body: t('nStreakRisk').replace('{n}', save.streak.n), data: { open: 'play' } });
  }
  if (N.daily) {
    out.push({ id: IDS.daily, prio: 1, t: dailyReady() ? now + 3 * H : at(1, 10), body: rot('nDaily', save.daily.step), data: { open: 'daily' } });
    const lv = (k) => k === 'slots' ? save.base.open - SLOT_START : save.up[k] || 0;
    const can = Object.keys(UPGRADES).find((k) => lv(k) < UPGRADES[k].max && upCost(k, lv(k)) <= save.money);
    if (can) out.push({ id: IDS.upgrade, prio: 3, t: now + 20 * H, body: t('nUpgrade'), data: { open: 'upgrades' } });
    // 1.2: dagens uppdrag (dag 2) och bandets timmar (Jätteband kl. 19:00, udda timme)
    if (save.days <= 3) out.push({ id: IDS.dm, prio: 2, t: at(1, 12), body: t('nDm'), data: { open: 'missions' } });
    out.push({ id: IDS.rush, prio: 3, t: at(new Date(now).getHours() >= 19 ? 1 : 0, 19, 0), body: t('nRush'), data: { open: 'play' } });
    // 1.1: den som slutat innan Månbasen besökts får «Ny värld öppen!» (E6)
    const moon = !save.visited[2];
    out.push({ id: IDS.back3, prio: 4, t: at(3, 17), body: moon && worldOpen(2) ? rot('nMoon', 0) : rot('nBack', 0), data: { open: moon && worldOpen(2) ? 'worlds' : 'play' } });
    out.push({ id: IDS.back7, prio: 4, t: at(7, 17), body: moon ? rot('nMoon', 1) : rot('nBack', 1), data: { open: moon ? 'worlds' : 'daily' } });
    out.push({ id: IDS.back14, prio: 5, t: at(14, 17), body: rot('nBack', 2), data: { open: 'play' } });
  }
  for (const n of out) { n.t = allowed(n.t); n.title = 'Eat a Brainrot'; }
  const perDay = new Map(), keep = [];
  for (const n of out.sort((a, b) => a.prio - b.prio)) { const d = new Date(n.t).toDateString(), c = perDay.get(d) || 0; if (c < 2) { perDay.set(d, c + 1); keep.push(n); } }
  return keep.filter((n) => n.t > now && n.t < now + 15 * DAY).sort((a, b) => a.t - b.t);
}

async function granted() { const ln = LN(); if (!ln) return false; try { return (await ln.checkPermissions())?.display === 'granted'; } catch { return false; } }
export async function schedule() {
  const ln = LN(); if (!ln || !(await granted())) return;
  try {
    await ln.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }).catch(() => {});
    const list = plan();
    if (list.length) await ln.schedule({ notifications: list.map((n) => ({ id: n.id, title: n.title, body: n.body, extra: n.data, schedule: { at: new Date(n.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
async function clearLocal() { const ln = LN(); if (!ln) return; try { await ln.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }); } catch { /* ok */ } }

export const canAsk = () => !!LN() && !save.notisAsked;
// efter första stjärnan: spelets egen ruta har förklarat varför – nu Apples ruta, en gång
export async function askOnce() {
  const ln = LN(); if (!ln || save.notisAsked) return;
  save.notisAsked = true; persist();
  try { if ((await ln.checkPermissions())?.display === 'prompt') await ln.requestPermissions(); } catch { /* ok */ }
  try { globalThis.stats8?.h((await ln.checkPermissions())?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } catch { /* ok */ }   // 📊
  registerPush();
}
async function registerPush() {
  const pn = PN(); if (!pn) return;
  try {
    const p = await pn.checkPermissions();
    if (p?.receive === 'prompt') await pn.requestPermissions();
    if ((await pn.checkPermissions())?.receive === 'granted') await pn.register();
  } catch { /* ok */ }
}
export function startNotify(open) {
  onOpen = open;
  const ln = LN(), pn = PN();
  if (ln) ln.addListener?.('localNotificationActionPerformed', (e) => onOpen(e?.notification?.extra || {}));
  if (pn) {
    pn.addListener?.('registration', (tok) => { if (tok?.value) { save.pushToken = tok.value; persist(); } });
    pn.addListener?.('pushNotificationActionPerformed', (e) => onOpen(e?.notification?.data || {}));
    if (save.notisAsked) registerPush();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) schedule(); else clearLocal(); });
  clearLocal();
}
