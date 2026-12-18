# HANDOVER – Eat a Brainrot

## Läge 2026-12-18 09:30 – 1.2 inskickad (apprapporten + alla 30 förslag)
- **1.2 bygge 10 inskickad** 09:26: reviewSubmission `b4571f31-efe6-4345-804e-53acd5c4b9f1`, WAITING_FOR_REVIEW,
  AFTER_APPROVAL. I inskicket: versionen, nya köpet Slempasset (`pass`, $4.99, NON_CONSUMABLE) och Book Worm.
- Namn «Eat a Brainrot: Idle Tycoon» på alla 15 språk (NAMNVAL), undertiteln översatt. Nya skärmbilder (en/sv,
  iPhone + iPad) med ätbilden först. Granskningsnoterna nämner Slempasset och starterbjudandet.
- TestFlight: bygge 10 IN_BETA_TESTING, Carl INSTALLED ✓. Kina otillgänglig ✓. Likhetskoll högst 5 % ✓.
- Ljudet: ambient (rekommenderat val). Alla 30 förslag i rapporten klara (p7 hoppad, ingen annonstjänst).
- **Nästa:** när 1.2 är READY_FOR_SALE: PPO-testet «Månbasen först» (`asc-ppo.mjs skapa/bilder/skicka/starta`,
  bilderna i `app/store/ppo-manen/`). Avvisas 1.2: läs svaret, rätta och skicka igen.
- Prov: `tools/prov-12.mjs` (1.2-funktionerna), `tools/guide-test.mjs`, `tools/trade-test.mjs` (PORT=18971).
  `tools/retention-test.mjs` var redan rött före 1.2 (kampanjkoden och applistan från nätet).

## Historik: 1.1 (pausad 2026-12-15 22:25, Carl: flytt av mappar)

Uppdraget från Kontrolltornet (start-1797339629183.txt): «Bygg om och skicka in» – grundregler, bonus, expansion E1–E6.

## Läge när sessionen pausades
- **1.1 bygge 7 är inskickad till App Review** 21:26: reviewSubmission `0e1172d4-df38-4d37-a350-d89c4596f3b7`,
  WAITING_FOR_REVIEW, AFTER_APPROVAL. I inskicket: versionen, alla 8 köp som skickades (bl.a. nya `spacePack` $2.99 och
  `goldRush` $1.99), 21 av 22 Game Center-prestationer och båda topplistorna.
- TestFlight: bygge 7 IN_BETA_TESTING, Carl INSTALLED ✓.
- App ID har nu GAME_CENTER, och en ny profil finns (io.eightbitcat.eatabrainrot xtool 2026-12-15).
- Kina (CHN) otillgänglig ✓. inskickskoll 0 fel ✓.
- Inga bakgrundsprocesser eller vakter körs. Arbetskopian är committad.

## Uppdatering 2026-12-16 ~01:50 (väckt av tornet, LJUDFIX-16-DEC)
- **Ljudet:** status 0-felet fanns inte här. Commit 709d5fd lägger till `navigator.audioSession.type = 'playback'`, så att
  ljudet hörs även med ljudlöst-knappen på, och ljudet startar vid första trycket. **Tornet: skicka INTE 1.2 innan Carl
  valt playback (hörs på ljudlöst) eller ambient (följer knappen, som de andra spelen).** Vid «ambient»: byt bara
  strängen i `ljudlage()` i `js/audio.js` och ta bort reserven med det tysta `<audio>`.
- **Händelsen Moon Base Launch är inskickad** (6d9dc313-ff78-4926-89ee-0468610aa6e7, deepLink `eatabrainrot://moonlaunch`).
  Punkt 1 nedan är gjord.
- **Book Worm klar:** den polska bilden fastnade i AWAITING_UPLOAD (`allt` hoppade över den). Nytt kommando `asc-gamecenter.mjs bild <vendorId> <locale>` tog bort den och laddade upp igen → COMPLETE. `allt` byter nu också ut fastnade bilder. Prestationen (PREPARE_FOR_SUBMISSION) följer med 1.2: två inskick ligger redan i granskning (1.1 + händelsen), och Apple tillåter högst två.
- Obs: topplistan `eatabrainrot.lb.book` har bara 4 språk (de andra har 15). Kolla med `lista` före 1.2.

## Uppdatering 2026-12-16 16:05 (ljudval från ljudsidan)
- **Ny lugn låt** i `audio/music/game.m4a` (ACE-Step, tagning 1 av 2), musiken spelas med gain 0,28. Effekterna orörda.
- **1.2 bygge 8 är VALID i TestFlight**, Carl INSTALLED. Inget inskick ännu.
- **Skicka in 1.2** (AFTER_APPROVAL) när 1.1 har lämnat granskningen **och** Carl valt playback/ambient (se ovan):
  `asc-app.mjs nyversion --version 1.2`, texter/bilder, `asc-gamecenter.mjs koppla 1.2`, `asc-app.mjs skicka --forbered`,
  `asc-gamecenter.mjs skicka <utkast>` (Book Worm), sedan skicka. Kolla `lb.book` (4 språk) före.
- **App Store-läget 16 dec (rekommenderat val):** har Carl inte svarat när 1.1 lämnat granskningen → **ambient**
  (spelet följer ljudlöst-knappen, som de andra spelen). Då: byt `'playback'` till `'ambient'` i `ljudlage()` i
  `js/audio.js`, ta bort reserven med det tysta `<audio>`, kör `tools/ljud-status0-test.mjs`, bygg 1.2 bygge 9 hemma
  och skicka in det i stället för bygge 8. Väljer Carl playback: skicka bygge 8 som det är.

## Nästa steg (i den här ordningen)
1. ~~GJORD 16 dec~~ **Händelsen «Moon Base Launch 2026»** (id 6847668642) står som **DRAFT**: texter och bilder (kort + sida) finns på
   15 språk, alla COMPLETE. Skicka in: `node app/tools/asc-event.mjs skicka moonlaunch`. Den publiceras 17 dec 08:00 UTC
   och startar 18 dec, så den måste in senast 16 dec på förmiddagen. Får du MAX_IN_REVIEW_SUBMISSIONS (högst två inskick
   i granskning), vänta tills 1.1 är granskad och försök igen.
2. ~~GJORD 16 dec (bilden), skickas med 1.2~~ **«Book Worm» (`eatabrainrot.ach.book60`)**: den polska bilden stod som AWAITING_UPLOAD, så prestationen kom inte med.
   Kör `node app/tools/asc-gamecenter.mjs allt`, som laddar upp `app/store/gc/bilder/book60.png` för pl igen, och sedan
   `koll`, som kräver COMPLETE. Den skickas med 1.2, eller ensam med `asc-gamecenter.mjs skicka <nytt utkast>`.
3. **När 1.1 är READY_FOR_SALE:** PPO-testet «Månbasen först»:
   `node app/tools/asc-ppo.mjs skapa`, `bilder`, `skicka 1.1`, och efter godkännande `starta 1.1`. Bilderna ligger i
   `app/store/ppo-manen/`.
4. Svara tornet (App Store-läget / appstore-oversikt) **KLAR** med den här filen när punkt 1 är gjord, och kör
   `node D:/GamesProjects/kontrolltorn/app/tools/klart.mjs --app 'Eat a Brainrot' --typ slappt --text '…'` när 1.1 är ute.

## Bra att veta
- Apple-nyckelns timkvot är 3600 anrop i timmen och delas av alla sessioner. Den fylls på strax efter varje hel timme.
  Läs kvoten med ett anrop innan du gör något stort. Tornets regel: högst ett anrop var 3:e sekund.
- `asc-app.mjs skicka --forbered` bygger utkastet utan att skicka det, så att Game Center (`asc-gamecenter.mjs skicka <id>`)
  hamnar i samma inskick. Kör `asc-gamecenter.mjs koppla <version>` före utkastet, annars svarar Apple 409
  BUILD_INDICATES_GAME_CENTER_ENABLED.
- Besluten med tider står i BESLUT.md.
