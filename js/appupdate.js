// Självuppdatering i iPhone-appen (Capacitor + @capgo/capacitor-updater i manuellt läge, som våra andra appar):
//   1. version.json på webben (WEB i paketversion.js) säger vilket paket som gäller.
//   2. Är det nyare än det som körs (PAKET) hämtas det i bakgrunden, med kontrollsumma.
//   3. next({ id }) byter till det vid NÄSTA start. Sparningen ligger kvar. Appen går aldrig bakåt.
// version.json: { version, minApp, zip, sha256 } eller { version, minApp, manifest }. manifest är en lista med varje fil och
// dess sha256: då hämtas bara filerna som har ändrats, resten kopieras ur appen.
// minApp: paketet kräver minst den appversionen. notifyAppReady måste komma i tid efter starten (appReadyTimeout i
// capacitor.config.json), annars går tillägget tillbaka till det förra paketet. På webben gör modulen ingenting.
// Släpp: node tools/slapp.mjs <version> "Vad som är nytt".
import { PAKET, WEB } from './paketversion.js';

const UPD = (() => { try { return globalThis.Capacitor?.isNativePlatform?.() ? globalThis.Capacitor.Plugins?.CapacitorUpdater || null : null; } catch { return null; } })();
export const nyare = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
const hamta = async (u) => { const r = await fetch(u + '?t=' + Date.now(), { cache: 'no-store' }); return r.ok ? r.json() : null; };
// ett paket som inte startar rullas tillbaka: försök högst tre gånger med samma version, sedan väntar appen på nästa
const forsok = (v, n) => { const k = 'uppd-forsok:' + v; try { if (n != null) localStorage.setItem(k, String(n)); return +localStorage.getItem(k) || 0; } catch { return 0; } };

let letar = false, vald = null;
export async function leta(U = UPD) {
  if (!U || letar) return;
  letar = true;
  try {
    const j = await hamta(WEB + 'version.json');
    const v = j?.version;
    if (!v || v === vald || !nyare(v, PAKET) || forsok(v) >= 3) return;
    const app = (await U.current())?.native || '0';
    if (nyare(app, v) || (j.minApp && nyare(j.minApp, app))) return;   // paketet är äldre än appen, eller kräver en nyare app
    let paket = ((await U.list())?.bundles || []).find((b) => b.version === v && (b.status === 'success' || b.status === 'pending'));
    if (!paket && j.manifest) {
      const manifest = await hamta(WEB + j.manifest);
      if (Array.isArray(manifest) && manifest.length) paket = await U.download({ url: WEB + j.manifest, version: v, manifest });
    } else if (!paket && j.zip && /^[0-9a-f]{64}$/.test(j.sha256 || '')) {
      paket = await U.download({ url: new URL(j.zip, WEB).href, version: v, checksum: j.sha256 });
    }
    if (paket?.id) { await U.next({ id: paket.id }); forsok(v, forsok(v) + 1); vald = v; }
  } catch (e) { console.warn('självuppdatering:', e?.message || e); } finally { letar = false; }
}

// anropas en gång när appen har startat
export function startaAppuppdatering() {
  if (!UPD) return;
  try { UPD.notifyAppReady(); } catch { /* ok */ }
  setTimeout(() => leta(), 4000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) leta(); });
}
