// GAME CENTER (1.1, bonusregel 12 och expansion E5): prestationer = uppdragen i js/data.js (MISSIONS), topplistorna
// «Största slemmet» (cm) och «Brainrot-boken» (antal hittade). Pluginet är vårt eget (ios-linux/mall/GameCenterPlugin.swift,
// jsName GameCenter, samma som Imperium). Id:na skapas i App Store Connect med app/tools/asc-gamecenter.mjs – byt aldrig namn.
//   • Tyst inloggning vid start. Spelet väntar aldrig på Game Center; utan inloggning händer ingenting.
//   • En vakt var 5:e sekund: en prestation rapporteras en gång, en topplista bara när resultatet blivit bättre.
//   • Knappen 🏆 Game Center finns i Uppdrag och Inställningar (bara i appen).
const native = () => { try { return !!window.Capacitor?.isNativePlatform?.(); } catch { return false; } };
const GC = () => (native() ? window.Capacitor?.Plugins?.GameCenter || null : null) || window.__gcTest || null;
export const ACH = (id) => 'eatabrainrot.ach.' + id;
export const LB = { size: 'eatabrainrot.lb.size', book: 'eatabrainrot.lb.book' };

const KEY = 'eatabrainrot.gc';
let L = {}; try { L = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { /* privat läge */ }
L.klara ||= []; L.basta ||= {};
const spara = () => { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch { /* fullt */ } };

let inloggad = false, upptagen = false, lage = () => null;

async function loggaIn() {
  const g = GC(); if (!g) return;
  try { inloggad = !!(await g.signIn())?.inloggad; } catch { inloggad = false; }
}

export async function gcTick() {
  const g = GC(); if (!g || !inloggad || upptagen) return;
  const s = lage(); if (!s) return;
  upptagen = true;
  try {
    for (const m of s.done) {
      const id = ACH(m); if (L.klara.includes(id)) continue;
      const r = await g.reportAchievement({ id, percent: 100 }).catch(() => null);
      if (r?.ok) { L.klara.push(id); spara(); }
    }
    const poang = { [LB.size]: Math.round(s.r * 200), [LB.book]: s.book };
    for (const [id, v] of Object.entries(poang)) {
      if (!(v > (L.basta[id] | 0))) continue;
      const r = await g.submitScore({ leaderboardId: id, score: v }).catch(() => null);
      if (r?.ok) { L.basta[id] = v; spara(); }
    }
  } finally { upptagen = false; }
}

export async function showGC() {
  const g = GC(); if (!g) return;
  try { await g.show(); } catch { /* ok */ }
  setTimeout(() => loggaIn().then(gcTick), 4000);   // spelaren kan ha loggat in i Apples ruta
}

// getState() → { r, book, done: [uppdrags-id] }
export function startGC(getState) {
  lage = getState;
  if (!GC()) return;   // webbläsaren: ingen Game Center
  setTimeout(() => loggaIn().then(gcTick), 2500);
  setInterval(gcTick, 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !inloggad) loggaIn(); });
}
