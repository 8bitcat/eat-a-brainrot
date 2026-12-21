# HANDOVER – Eat a Brainrot (uppdaterad 2026-12-21)

## Läge nu (21 dec)
- **1.2 bygge 10 är READY_FOR_SALE.**
- **PPO-testet «Månbasen först» väntar hos Apple:** experiment `92c3595b`, reviewSubmission `fec9f1b4`, WAITING_FOR_REVIEW.
  Varianten är 1.2:s bilder med Månbasen först (bbdd5e8), 15 språk, 50 % trafik.
- **Nästa steg när tornet väcker (testet godkänt):** `node app/tools/asc-ppo.mjs starta 1.2`, sedan `lage` för att se
  att det står som startat. Släpp ingen ny version medan testet går. Utvärdera tidigast 4 jan (helst 4–6 veckor) i ASC.
- Testet avvisat: läs svaret, rätta bilderna i `app/store/ppo-manen/`, kör `bilder manen --om` och `skicka 1.2` igen.

---
## Tidigare (18 dec)

## Läge nu
- **1.2 bygge 10 ligger hos Apple:** reviewSubmission `b4571f31-efe6-4345-804e-53acd5c4b9f1`, WAITING_FOR_REVIEW,
  AFTER_APPROVAL (går ut själv när den är godkänd). I inskicket: versionen, nya köpet Slempasset
  (`io.eightbitcat.eatabrainrot.pass`, $4.99, NON_CONSUMABLE) och Game Center-prestationen Book Worm (`ach.book60`).
- 1.1 (bygge 7) är READY_FOR_SALE. TestFlight: bygge 10 IN_BETA_TESTING, Carl INSTALLED ✓.
- Inga bakgrundsjobb, vakter eller köjobb körs. Arbetskopian är committad.

## Klart
- Apprapporten (5 flikar, 31 förslag): https://kingensdator.taildec823.ts.net/rapport/eat-a-brainrot/
- Alla 30 förslag som Carl valde är byggda (framsteg 30/30, p7 belöningsvideo hoppad eftersom en annonstjänst vore ny).
- Namn enligt NAMNVAL: «Eat a Brainrot: Idle Tycoon» på 15 språk. Undertiteln «Grow a slime, collect memes» är översatt.
  Bundle-id och SKU är orörda.
- Nya skärmbilder (en/sv, iPhone + iPad, ätbilden först), uppladdade till 1.2. Granskningsnoterna nämner Slempasset och
  starterbjudandet.
- Rättat före bygge 10: meddelandet (#toast) hoppade åt höger när det gungade in (cc50f2c).
- Kina otillgänglig ✓, likhetskoll högst 5 % ✓, ljudet är ambient (rekommenderat val).

## Väntar på
- **Apple:** granskningen av 1.2 (b4571f31).

## Nästa steg när tornet väcker
1. **1.2 godkänd / READY_FOR_SALE:** starta PPO-testet «Månbasen först»:
   `node app/tools/asc-ppo.mjs skapa`, `bilder`, `skicka 1.2`, och efter godkännandet `starta 1.2`. Bilderna finns i
   `app/store/ppo-manen/`. Kontrollera att verktyget tar versionen som argument, eftersom det skrevs för 1.1.
2. **1.2 avvisad:** läs Apples svar (Resolution Center via ASC API), rätta, bygg via byggkön (`jobb.mjs ny --ko bygg` +
   `MSYS_NO_PATHCONV=1 node jobb.mjs kor <jobb> -- wsl.exe -d Ubuntu -- bash /mnt/c/GamesProjects/eat-a-brainrot/ios-linux/bygg.sh brainrot 1.2`,
   sedan `git checkout -- app/ios`) och skicka igen med `asc-app.mjs bygge` + `skicka`.

## Öppna frågor
- Inga till Carl. Topplistan `lb.book` har bara 4 språk (LIVE, stoppar inget), och de övriga 11 kan läggas till vid tillfälle.
- `tools/retention-test.mjs` var rött redan före 1.2 (kampanjkoden och applistan hämtas från nätet). Det har inte
  åtgärdats.

## Bevis
- BESLUT.md (avsnittet 2026-12-18): alla val, avvikelser, tider och id:n.
- Commits: d593e81 (30 förslag), 16b555e (Slempasset i asc-iap), 179188b (namn/texter), cc50f2c (toast + bilder),
  122ce4b / 33d57d2 (beslut).
- Prov: `tools/prov-12.mjs`, `tools/guide-test.mjs`, `tools/trade-test.mjs` (PORT=18971), `tools/ljud-status0-test.mjs`.
- Bygget: byggkön job-000237 (bygg:176), 1.2 (10) VALID 2026-12-18 08:23.
