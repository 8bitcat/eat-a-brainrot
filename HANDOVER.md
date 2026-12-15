# HANDOVER – Eat a Brainrot 1.1 (pausad 2026-12-15 22:25, Carl: flytt av mappar)

Uppdraget från Kontrolltornet (start-1797339629183.txt): «Bygg om och skicka in» – grundregler, bonus, expansion E1–E6.

## Läge när sessionen pausades
- **1.1 bygge 7 är inskickad till App Review** 21:26: reviewSubmission `0e1172d4-df38-4d37-a350-d89c4596f3b7`,
  WAITING_FOR_REVIEW, AFTER_APPROVAL. I inskicket: versionen, alla 8 köp som skickades (bl.a. nya `spacePack` $2.99 och
  `goldRush` $1.99), 21 av 22 Game Center-prestationer och båda topplistorna.
- TestFlight: bygge 7 IN_BETA_TESTING, Carl INSTALLED ✓.
- App ID har nu GAME_CENTER, och en ny profil finns (io.eightbitcat.eatabrainrot xtool 2026-12-15).
- Kina (CHN) otillgänglig ✓. inskickskoll 0 fel ✓.
- Inga bakgrundsprocesser eller vakter körs. Arbetskopian är committad.

## Nästa steg (i den här ordningen)
1. **Händelsen «Moon Base Launch 2026»** (id 6847668642) står som **DRAFT**: texter och bilder (kort + sida) finns på
   15 språk, alla COMPLETE. Skicka in: `node app/tools/asc-event.mjs skicka moonlaunch`. Den publiceras 17 dec 08:00 UTC
   och startar 18 dec, så den måste in senast 16 dec på förmiddagen. Får du MAX_IN_REVIEW_SUBMISSIONS (högst två inskick
   i granskning), vänta tills 1.1 är granskad och försök igen.
2. **«Book Worm» (`eatabrainrot.ach.book60`)**: den polska bilden stod som AWAITING_UPLOAD, så prestationen kom inte med.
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
