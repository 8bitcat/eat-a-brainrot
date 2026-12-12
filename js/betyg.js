// ⭐ BETYGSFRÅGAN (0.4.1, 2026-12-12 – Carls grundregler punkt 9). Apples egen ruta "Gillar du Eat a Brainrot?"
// (SKStoreReviewController via @capacitor-community/in-app-review) visas bara i ett glatt ögonblick: en ny episk eller
// sällsyntare brainrot i boken, ett genomfört byte med en kompis, eller när du vuxit så att du kan äta en ny sort.
// Aldrig för en helt ny spelare (minst 3 speldagar eller 3 glada ögonblick), högst var 120:e dag, aldrig från en knapp
// (knappen «Betygsätt» i inställningarna öppnar App Store i stället). Apple själv visar rutan högst tre gånger om året.
// På webben händer ingenting. Förlaga: mobilfabriken/js/core/betyg.js.
const NYCKEL = 'eatabrainrot.betyg';   // { senast: ms, n: antal frågor, glada: antal glada ögonblick, orsak }
export const DAGAR = 120;
export const APP_ID = '6846432826';
export const BETYG_LANK = `https://apps.apple.com/app/id${APP_ID}?action=write-review`;
const las = () => { try { const v = JSON.parse(localStorage.getItem(NYCKEL) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
const spara = (v) => { try { localStorage.setItem(NYCKEL, JSON.stringify(v)); } catch { /* ok */ } };
const plugin = () => { try { const C = window.Capacitor; return C?.isNativePlatform?.() ? C.Plugins?.InAppReview || null : null; } catch { return null; } };
export const betygLage = () => las();   // (testerna)

// Ett glatt ögonblick: räknas alltid och frågar Apple om rutan när villkoren är uppfyllda. Svarar true om frågan ställdes.
//   dagar: spelarens speldagar (save.days) – under 3 dagar krävs 3 glada ögonblick
export function betygOgonblick(orsak, { dagar = 0, fordrojning = 2200 } = {}) {
  if (typeof window === 'undefined') return false;
  const s = las();
  s.glada = (s.glada | 0) + 1;
  spara(s);
  const P = plugin() || window.__betygTest || null;   // (__betygTest: testerna)
  if (!P?.requestReview) return false;
  if (dagar < 3 && s.glada < 3) return false;                                // inte för en helt ny spelare
  if (s.senast && Date.now() - s.senast < DAGAR * 864e5) return false;       // högst var 120:e dag
  s.senast = Date.now(); s.n = (s.n | 0) + 1; s.orsak = String(orsak || '').slice(0, 12);
  spara(s);
  globalThis.stats8?.h('betyg_fragad');   // 📊 statistiken
  setTimeout(() => { try { P.requestReview()?.catch?.(() => {}); } catch { /* ok */ } }, fordrojning);
  return true;
}
