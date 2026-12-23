# HANDOVER – Eat a Brainrot: Idle Tycoon (uppdaterad 2026-12-23)

## Läge nu
- **1.3 (bygge 11) med omritningen är ute i App Store** sedan 23 dec 2026 (reviewSubmission `a19e19c0`, COMPLETE).
- **Game Center-bilderna är inskickade i ett eget inskick** 23 dec 19:55: `94bf833a-03ce-452a-9a99-a7ab77bb0f4b`, 21 prestationer
  (version 2, 15 språk, alla bilder bekräftade), WAITING_FOR_REVIEW. Version 1 är LIVE tills Apple har godkänt.
- 1.3.1 (balansen) är committad på `main` av balanssessionen, se BESLUT.md. Självuppdateringar går med `node tools/slapp.mjs`.
- **PPO-testet «Månbasen först» pågår** (experiment `92c3595b-484e-4a95-9005-8812a50317f8`): APPROVED, 50 % av trafiken,
  21 dec 2026–21 mar 2027. Kollat igen när 1.3 var ute 23 dec 19:40: samma läge. Stoppa eller ändra det inte.
- **Bildbytet: 2026-12-23.** Siffror före och efter går inte att jämföra rakt av. Originalet har den nya grafiken och
  varianten har kvar 1.2:s bilder (`ppo-manen`), så testet jämför inte längre bara bildernas ordning.

## Nästa steg
1. När inskicket `94bf833a` är godkänt: `node app/tools/asc-gamecenter.mjs lista` ska visa version 2 LIVE på alla 21.
2. Utvärdera PPO tidigast 4 jan 2027, helst 18 jan–1 feb. Byt bara vid «performing better» med ~90 %. Vinner Månbasen: lägg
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
