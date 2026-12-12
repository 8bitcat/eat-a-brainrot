# Eat a Brainrots server – kontraktet mellan spelet och servern

Bas: `https://eatabrainrot.8bitcat.io` (Cloudflare Worker + en SQLite-Durable Object «Hub», gratisnivån; samma Worker nås
också på `https://eatabrainrot.pixelcity-kbk-push.workers.dev`). Allt är JSON, `POST`, CORS `*`. Svar `{ok: true, ...}` eller
`{ok: false, fel}` med 4xx. Klienten är `js/friends.js` (nät + sparfil) och vänrutan i `js/main.js`. `GET /` → `{ok, tjanst}`.
Driftsätt: `bash tools/server-deploy.sh` (första gången `--secrets`). Test: `node server/test.mjs` (31 kontroller) och
`node tools/trade-test.mjs` (två webbläsare byter på riktigt).

## Identitet
Spelet skapar `hemlig` (32 hex) och sparar den i `save.net.sec`; servern sparar bara sha256. Vänkod: 6 tecken ur
`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`. Namnet slumpas i spelet («Turbo Chomp 42», inga egna texter).
En brainrot skickas som `{t: id, g: 0|1}` (gyllene). Servern känner inte listan; spelet hoppar över id:n det inte känner.

| Anrop | Kropp | Svar |
|---|---|---|
| `/registrera` | `{hemlig, namn}` | `{kod}` – skapar eller byter namn |
| `/token` | `{hemlig, token, lang}` | `{}` – APNs-token (högst 5 telefoner). Tom token = glöm alla |
| `/van/lagg-till` | `{hemlig, kod}` | `{van:{kod, namn}}` – åt båda hållen, push «X lade till dig som vän» |
| `/van/ta-bort` | `{hemlig, kod}` | `{}` – öppna bud mellan dem stängs och panten går tillbaka |
| `/synk` | `{hemlig, bas:[sak\|null], kvitto:[id]}` | `{kod, namn, vanner:[{kod, namn, inne, bas}], bud:[…öppna], lada:[{id, t, g, fran, namn, varfor}]}` |
| `/bud` | `{hemlig, till, ge, vill?, geNamn, villNamn}` | `{bud}` – eller `{present: true}` utan `vill` (direkt till vännens brevlåda) |
| `/bud/svara` | `{hemlig, id, ja}` | `{}` – ja: båda får det nya i brevlådan (`varfor:'byte'`); nej: panten tillbaka (`'tillbaka'`) |
| `/bud/angra` | `{hemlig, id}` | `{}` – bara budgivaren; panten tillbaka |

**Panten:** spelet tar bort `ge` ur basen först när `/bud` svarat ok, och `vill` först när `/bud/svara` med ja svarat ok.
**Brevlådan** ligger kvar tills spelet skickat id:t i `kvitto` i en senare `/synk` (spelet sparar sakerna i `save.net.queue`
först), så inget försvinner om ett svar inte kommer fram. `/synk` var 30:e s när spelet syns, var 8:e s med rutan öppen.
**Push:** van, bud, ja, nej alltid; present och «X spelar just nu» (första synken efter 30 min tystnad, högst var 3:e
timme per vänpar) inte 21–08 svensk tid. Data `{typ, open:'friends'}` → spelet öppnar vänrutan.
Gränser: 100 vänner, 10 öppna bud, 30 bud/presenter i timmen, 200 saker i brevlådan.
