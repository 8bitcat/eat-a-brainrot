# HANDOVER – Eat a Brainrot: Idle Tycoon (avslutad 2026-12-21)

## Läge nu
- **1.2 (bygge 10) är READY_FOR_SALE** i App Store. 1.1 är ersatt.
- **PPO-testet «Månbasen först» ligger hos Apple:** experiment `92c3595b-484e-4a95-9005-8812a50317f8`, variant
  `13e5ee2c-4534-4e7a-94ea-2c9e5f87a289`, reviewSubmission `fec9f1b4-ab3e-4044-8513-055fb269047e`, WAITING_FOR_REVIEW.
  50 % av trafiken, 15 språk, iPhone 6 + iPad 6 bilder per språk (alla COMPLETE).
- Inga bakgrundsjobb, vakter, loopar eller köjobb körs. Arbetskopian är committad.

## Klart
- 21 dec: varianten byggdes om från 1.2:s skärmbilder (Månbasen först, sedan ät, band, bas, samla, byt) i bbdd5e8,
  eftersom mappen var från 1.1. Laddades upp med `bilder manen --om` (originalets filnamn är desamma) och skickades in
  med `skicka 1.2`.
- 18 dec: 1.2 med alla 30 förslag ur apprapporten, Slempasset ($4.99), Game Center-prestationen Book Worm, nytt namn
  enligt NAMNVAL, nya skärmbilder. Se BESLUT.md.

## Väntar på
- **Apple:** granskningen av PPO-testet (fec9f1b4).

## Nästa steg när tornet väcker
1. **Testet godkänt:** `node app/tools/asc-ppo.mjs starta 1.2`, sedan `node app/tools/asc-ppo.mjs lage` och kolla att
   testet står som startat (startdatum satt). Skicka ett klart.mjs-meddelande till Carl.
2. **Testet avvisat:** läs Apples svar, rätta bilderna i `app/store/ppo-manen/<en|sv>/`, kör
   `node app/tools/asc-ppo.mjs bilder manen --om` och `node app/tools/asc-ppo.mjs skicka 1.2` igen.
3. **Medan testet går: släpp ingen ny version**, eftersom det avbryter testet. Utvärdera tidigast 4 jan 2027 (helst efter
   4–6 veckor) i App Store Connect → Product Page Optimization. Byt bara vid «performing better» med ~90 % sannolikhet:
   «Apply treatment» i ASC, eller kopiera bilderna till nästa version med `asc-app.mjs bilder --om --mapp ppo-manen`.

## Öppna frågor
- Inga till Carl.
- Topplistan `lb.book` har bara 4 språk (LIVE, stoppar inget). De övriga 11 kan läggas till vid tillfälle.
- `tools/retention-test.mjs` var rött redan före 1.2 (hämtar kampanjkod och applista från nätet). Det har inte åtgärdats.

## Bevis
- BESLUT.md, avsnitten 2026-12-21 (PPO) och 2026-12-18 (1.2).
- Commits: bbdd5e8 (variantbilderna från 1.2), 91a6d34 (PPO inskickat), d593e81 / 179188b / cc50f2c (1.2).
- `node app/tools/asc-ppo.mjs lage` visar experimentet, varianten och bildantalen per språk.
