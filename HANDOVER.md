# HANDOVER – Eat a Brainrot: Idle Tycoon (uppdaterad 2026-12-23)

## Läge nu
- **1.3 (bygge 11) med omritningen är inskickad 2026-12-23 07:01 och står WAITING_FOR_REVIEW**, AFTER_APPROVAL.
  reviewSubmission `a19e19c0-eb05-4b06-b66f-f3629b8c7ea7`, bara versionen i inskicket. Kina avstängt, inga priser ändrade.
  Rör inte versionen medan den granskas. Nya ändringar byggs till TestFlight.
- 1.2 (bygge 10) är READY_FOR_SALE tills dess. Den kan inte uppdatera sig själv.
- **PPO-testet «Månbasen först» pågår** (experiment `92c3595b-484e-4a95-9005-8812a50317f8`): APPROVED, 50 % av trafiken,
  startade 2026-12-21 22:31 PT, slutar senast 2027-03-21. Samma läge före och efter inskicket 23 dec.
  En ny version avbryter inte testet. Stoppa eller ändra det inte.
- **Bildbytet:** de nya butiksbilderna (en/sv, iPhone + iPad) laddades upp 23 dec och syns först när 1.3 är ute.
  Skriv in det datumet här: ______. Siffror före och efter går inte att jämföra rakt av. Originalet får då den nya
  grafiken medan varianten har kvar 1.2:s bilder (`ppo-manen`), så testet jämför inte längre bara bildernas ordning.

## Nästa steg
1. När 1.3 är ute: kör `node app/tools/asc-ppo.mjs lage` igen, jämför med läget ovan och skriv in datumet för bildbytet.
2. **Game Center-bilderna efter godkännandet, i ett eget inskick.** De nya bilderna ligger i utkast (version 2). Version 1 är
   LIVE och orörd, så spelarna ser de gamla bilderna så länge.
   - Uppladdade: eat10 (15/15 bekräftade), eat50, eat250, eat1000, buy25, buy150, buy600, book25, book60, book83, book109, coll1,
     coll6, coll14 (bekräfta med en körning till).
   - Kvar: size5, size10, size20, size40, moon, gold10, streak7.
   - `node app/tools/asc-gamecenter.mjs nybilder eatabrainrot.ach.<id>`, en i taget och aldrig två samtidigt. Läs
     `user-hour-rem` först: under 1 500 väntar du till nästa timme (OMRITNING.md punkt 6). Kör om tills varje visar 15/15.
   - Sedan `koll` och `skicka <reviewSubmissionId>` i ett nytt inskick.
3. Nästa ändringar går som självuppdatering när 1.3 är ute: `node tools/slapp.mjs 1.3.1 "Vad som är nytt"`.
4. Utvärdera PPO tidigast 4 jan 2027, helst 18 jan–1 feb. Byt bara vid «performing better» med ~90 %. Vinner Månbasen: lägg
   bild 6 först i `app/store/skarmbilder/<en|sv>/`, inte `ppo-manen` (gammal grafik).

## Öppna frågor
- Inga till Carl.
- 1.3 bör provas på en äldre iPhone: varje bild har fler trianglar än förut.
- Topplistan `lb.book` har bara 4 språk (LIVE, stoppar inget).
- `tools/retention-test.mjs` var rött redan före 1.2 och är inte kört för 1.3.

## Bevis
- Före och efter: https://kingensdator.taildec823.ts.net/rapport/eat-a-brainrot-omritning/
- Gröna prov 23 dec: guide-test (844×390 och 1280×720), prov-12, trade-test, ljud-status0-test, i18n-kolla. Safaris motor (WebKit) med rotation: världen syns, inga fel.
- Likhetskoll 23 dec mot 95 spel: högst 3 %. Inskickskoll på bygge 11: 0 fel.
- `node app/tools/asc-ppo.mjs lage` visar testet.
