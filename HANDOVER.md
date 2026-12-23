# HANDOVER – Eat a Brainrot: Idle Tycoon (uppdaterad 2026-12-23)

## Läge nu
- **1.2 (bygge 10) är READY_FOR_SALE.** Den kan inte uppdatera sig själv.
- **1.3 (bygge 11) med omritningen ligger i TestFlight**, från `main`. Den är inte inskickad.
- **PPO-testet «Månbasen först» pågår** (experiment `92c3595b-484e-4a95-9005-8812a50317f8`): startade 2026-12-21 22:31 PT
  och slutar senast **2027-03-21**. En ny App Store-version avbryter det.

## Skicka in 1.3 när testet är slut
Utvärdera tidigast **4 jan 2027**, helst efter 4–6 veckor (18 jan–1 feb). Byt bara vid «performing better» med ~90 %.
Testet slutar av sig självt 21 mar 2027. Sedan:
1. Vann Månbasen: lägg bild 6 först i butiksbilderna för 1.3 (`app/store/skarmbilder/<en|sv>/`). Använd inte
   `ppo-manen`, som visar den gamla grafiken.
2. Skapa version 1.3 med `app/tools/asc-app.mjs`: texterna («Nytt i 1.3» finns på 15 språk), de nya skärmbilderna och
   senaste bygget. Appikonen följer med bygget.
3. Ladda upp Game Center-bilderna i `app/store/gc/bilder/` (21 st) och granskningsbilden `app/store/iap/granskning.jpg`.
4. Skicka in med AFTER_APPROVAL. Läs `D:\GamesProjects\APPLE-FEL.md` och `NAMNVAL.md` först.
5. När 1.3 är ute går nästa ändringar som självuppdatering: `node tools/slapp.mjs 1.3.1 "Vad som är nytt"`.

Ändringar före dess: bygg ett nytt 1.3-bygge till TestFlight.

## Öppna frågor
- Inga till Carl.
- 1.3 bör provas på en äldre iPhone: varje bild har fler trianglar än förut.
- Topplistan `lb.book` har bara 4 språk (LIVE, stoppar inget).
- `tools/retention-test.mjs` var rött redan före 1.2 och är inte kört för 1.3.

## Bevis
- Före och efter: https://kingensdator.taildec823.ts.net/rapport/eat-a-brainrot-omritning/
- Gröna prov 23 dec: guide-test (844×390 och 1280×720), prov-12, trade-test, ljud-status0-test, i18n-kolla.
- `node app/tools/asc-ppo.mjs lage` visar testet.
