# Eat a Brainrot – beslut

Rekommenderade val som tagits utan att fråga Carl (rules/appstore.md, autonom-korning.md). Nyast överst.

## 2026-12-23 – 1.3 ute, Game Center-bilderna inskickade
- 19:55 · Eget inskick utan appversion: `94bf833a-03ce-452a-9a99-a7ab77bb0f4b`, 21 prestationer med nya bilder på 15 språk, WAITING_FOR_REVIEW.
  Kommandot är `asc-gamecenter.mjs inskick`. Texter och poäng är oförändrade.
- PPO-testet är oförändrat efter att 1.3 gick ut. Butiksbilderna byttes 23 dec.

## 2026-12-23 – Balansen (grenen balans, byggd på 1.3:s kod)

- Priserna på figurerna stiger fortare från den tionde (`PRIS` i js/data.js). De första är oförändrade och inget är billigare än förut.
- Belöningarna är andelar av de gamla minuterna (`BEL` i js/save.js): uppdrag 10 %, samlingar 15 %, dagens och gåvan 25 %, passets gratisrad 25 %.
- Tiden borta: högst 2 h med en tiondel av takten (förut hälften), alltså 12 minuters inkomst.
- Krafterna: bandtur 16 nivåer (10), fart 12 (8), mun 14 (8). Farten börjar på $200 (300).
- Slempassets steg glesas ut (3, 17, 44 … 2 329 uppätna). Det köpta passet ger samma minuter som förut.
- Gåvobonusen räknar speldagar och nollas aldrig. Notiserna om att något tar slut är borta. «Populär» är borta.
- Högst ett erbjudande per start; Dubbel inkomst i bortarutan högst en gång i veckan.
- Tom bas: en billig brainrot läggs strax uppströms, eftersom rivalerna hann före till det enda man hade råd med.
- Äldre sparfiler räknas om en gång (`raknaOm`): pengarna höjs så att de räcker till samma figurer, och det som var klart betalas som förut.
- Prov: `node tools/sparfil-balans.mjs <gammal js> <sparfiler.json>`, `node tools/balans-prov.mjs 5`.
- **Släpps som självuppdatering 1.3.1 när 1.3 är ute.** 1.2 kan inte ta emot den.

## 2026-12-23 – 1.3 (bygge 11) inskickad till App Review
- 07:01 · reviewSubmission `a19e19c0-eb05-4b06-b66f-f3629b8c7ea7`, WAITING_FOR_REVIEW, AFTER_APPROVAL. Kina avstängt, inga priser ändrade.
- **Rättelse:** versionen väntar inte på PPO-testet. En ny version avbryter det inte (kollat hos Apple på två andra spel).
  Testets läge var detsamma före och efter: APPROVED, 50 %, 21 dec 2026–21 mar 2027. Kollas igen när 1.3 är ute.
- Siffror före och efter bildbytet går inte att jämföra rakt av: originalet får ny grafik, varianten har den gamla.
- **Game Center-bilderna följer inte med.** Uppladdningen tog slut på Apples timkvot, som alla spel delar. 14 av 21
  prestationer har fått nya bilder i utkast, resten byts efter godkännandet i ett eget inskick (HANDOVER.md).
- Kontroller: likhetskoll högst 3 % mot 95 spel, inskickskoll 0 fel, WebKit med rotation, TestFlight-raderna ✓.

## 2026-12-23 – Omritningen (1.3, bygge 11) till TestFlight
- All grafik omritad i kod med Opus 5.6: 109 brainrots, slemmen, hattarna, båda världarna, ikonerna och menyerna.
  Samma figurer, färger och silhuetter. Spelregler, priser och sparfil är oförändrade.
- **Inget inskick och ingen självuppdatering nu (fel antagande om PPO-testet, se rättelsen ovan):** 1.2 i App Store kan inte uppdatera sig själv, och en
  ny App Store-version avbryter PPO-testet «Månbasen först» (startat 21 dec 22:31 PT, slutar senast 21 mar 2027).
- Appikonen, Game Center-bilderna, butiksbilderna (en/sv, iPhone/iPad) och «Nytt i 1.3» på 15 språk är klara i repot men
  inte uppladdade. `app/store/ppo-manen` är testets bilder från 1.2 och är orörd.
- Händelsebilderna till «Moon Base Launch» är kvar i gammal stil: händelsen slutar 4 jan, före 1.3.
- Emojis i spelet är utbytta mot egna ikoner. Notiserna har kvar sina tecken, eftersom iOS ritar dem.
- Prestanda: 60 bilder/s i testet, lika många ritanrop som förut, ungefär 0,8 miljoner trianglar per bild (förut 0,07).
  Inte provat på en äldre iPhone.

## 2026-12-21 – 1.2 ute, PPO-testet «Månbasen först» inskickat
- 1.2 (bygge 10) är READY_FOR_SALE. Ingen ny version skickas in, eftersom en ny version skulle avbryta testet (fel, se 23 dec).
- **Varianten byggdes om från 1.2:s bilder (rekommenderat val):** ppo-manen var från 1.1, men originalet i butiken är nu
  1.2:s bilder med ätbilden först. Varianten = samma 1.2-bilder med Månbasen (bild 6) först, sedan ät, band, bas, samla, byt
  (bbdd5e8). Uppladdad med `--om`, eftersom originalets filnamn är desamma.
- Experiment `92c3595b-484e-4a95-9005-8812a50317f8`, variant `13e5ee2c`, 15 språk × (iPhone 6 + iPad 6) COMPLETE, 50 % trafik.
- Inskickat till App Review: reviewSubmission `fec9f1b4-ab3e-4044-8513-055fb269047e`, WAITING_FOR_REVIEW.
- Nästa steg: efter godkännandet `node app/tools/asc-ppo.mjs starta 1.2`. Utvärdera tidigast 4 jan, helst efter 4–6 veckor.
  Släpp ingen ny version under tiden.

## 2026-12-18 – Apprapporten (tornet, Carl 17 dec: «gör den för de appar som inte fått den … och genomför allt»)

- 08:55 · **Rapporten klar:** https://kingensdator.taildec823.ts.net/rapport/eat-a-brainrot/ (källa
  `D:\GamesProjects\kontrolltorn\app\rapporter\eat-a-brainrot\`, skripten i `verktyg\`). Fem flikar, 31 förslag.
  Störst: pengarna öppnar inte Butik (HUD:en släpper igenom tryck), meddelandena klipps på 390 punkter, första ätningen
  sker under guidens nedtoning, inga pilar mot bandet och basen. App Store: 266 visningar, 3,4 % öppnar sidan,
  2 nedladdningar, D1 6,7 %, 0 köp. 1.1 är READY_FOR_SALE. Alla förslag följer med 1.2 (bygge 9), eftersom spelet
  saknar självuppdatering. Ingen kod ändrad under granskningen.
- **Tornet: alla 30 förslag byggda (d593e81)**, i ordningen u1–u6, m1–m6, a1–a5, s1–s6, p1–p7:
  - UX: pengarna öppnar Butik med «+», meddelandena radbryts, sidoknapparna får text, Kraft sorteras billigast först
    med «saknar $X», landskapsläget krymper knapparna, ÅNGRA i 3 s efter sälj.
  - Spelmoment: guidens ÄT-steg utan nedtoning, Kraft-steget väntar tills pengarna räcker, pilar mot bandet/basen de två
    första dagarna, «Saknar $X» på knappen, firande när man kan äta något nytt, ihopslagning av tvillingar → gyllene.
  - Animationer: pengarna räknas upp, mynt flyger till lådan, kameran zoomar in vid ätande, resan får rymdövergång,
    gyllene brainrots glittrar.
  - Utbyggnad: dagliga uppdrag (3 per dag), Stora smällen (omstart vid 5 m, +25 % inkomst och Boom-slemmet),
    räder in i rivalernas hus och rivaler som räder tillbaka, husdjuret som hämtar pengar, gyllene timmen
    (2 min/h), notiser för uppdrag och timmen.
  - Försäljning: butiken sorterad (start, dubbel, nytt), mätning per butiksingång, starterbjudandet, Dubbel inkomst i
    borta-rutan, Slempasset ($4.99, nytt köp), nya skärmbilder med ätbilden först (p3).
- **Rekommenderade val:** ambient ljud (ljudlöst följer knappen). Starterbjudandet är ärligt: dubbla pengar i Startpaketet
  i 48 h till samma pris, och paketet finns kvar efteråt (en nedräkning på ett paket som alltid finns vore vilseledande).
  Passet är permanent med Neon-slemmet, inte per händelse. Undertiteln är översatt per språk.
  **p7 (belöningsvideo) hoppad:** spelet har inga annonser och ett annonsnätverk är en ny tjänst.
  Avvikelser: ingen veckouppgift, Kraft låses inte i guiden, kameran zoomar inte ut vid ny storlek.
- **Namn enligt NAMNVAL:** «Eat a Brainrot: Idle Tycoon» på alla 15 språk, undertiteln «Grow a slime, collect memes»
  (översatt). Bundle-id och SKU orörda. Likhetskollen mot 89 spel: högst 5 %.
- 09:20 · Fel som syntes på App Store-bilden: meddelandet hoppade åt höger i 0,5 s när det gungade in (wobble skrev
  över transform). Rättat med `translate` (cc50f2c). Därför bygge 10 i stället för 9.
- 09:26 · **1.2 bygge 10 inskickad**, AFTER_APPROVAL: reviewSubmission `b4571f31-efe6-4345-804e-53acd5c4b9f1` med
  versionen, Slempasset och Book Worm. Kina otillgänglig. TestFlight: bygge 10 IN_BETA_TESTING, Carl INSTALLED ✓.

## 2026-12-16 – Ljudval från ljudsidan (Carl 10:54: «Skicka till fixning»)

- Carls val: **game.m4a → GÖR NY LÅT**, de 11 effekterna «Bra» och orörda. Inga miljöslingor är beställda för spelet, och
  ingen inspelad slinga har Carls OK, så ingen miljöslinga kopplas in. Låten behåller sitt reglage (Musik av/på).
- Rekommenderat val: lugn bakgrundsmusik i samma italienska kafé-ton (mandolin, dragspel, nylongitarr, pizzicato,
  88 bpm, utan tunga trummor) i stället för den studsiga tarantellan. ACE-Step v1, 2 tagningar
  (`ai-ljud/gen_eab_lugn_musik.py`, kedjan `eab_lugn_kedja.sh`, GPU-kön job-000194, vakt `eab_lugn_vakt.sh` var 5:e min).
- Nytt prov `tools/ljud-status0-test.mjs` (fetch svarar ok=false, status 0 som på iPhone): 12/12 filer avkodas.
- 15:49 · Båda tagningarna klara (job-000194, 226 s). **Tagning 1 vald:** CLAP «lugn» 0,59 mot 0,42 och «italiensk
  kafé» 0,57 mot 0,46. Topp −1 dBFS, −15 LUFS, LRA 3,6, inga tysta hål. Slinga 0,16–66,99 s (66,8 s). Den gamla
  tarantellan sparad i `ai-ljud/ut-eab/musik/game_gammal.m4a`.
- **Mixen (en minut med effekter varannan sekund, uppmätt):** med den gamla nivån 0,35 låg myntljudet bara ~8 dB över
  låten i sitt band (2–8 kHz). Rekommenderat val: musikens gain 0,35 → **0,28** (−2 dB). Då ligger myntet ~10 dB över
  och övriga effekter 12–21 dB över låten. Reglaget Musik av/på är oförändrat.
- Prov: status 0-provet GRÖNT 12/12 (låten 66,8 s), guide-test 844×390 och 1280×720 inga fel, och i webbläsaren startar
  låten som slinga vid första trycket på spelytan.
- 16:05 · **1.2 bygge 8 VALID** (hemmabygget, byggkön job-000195), TestFlight IN_BETA_TESTING, Carl INSTALLED ✓.
  I bygget: nya låten, ljudlöst-rättningen (playback) och Book Worm. **Inte inskickad:** 1.1 ligger fortfarande i
  WAITING_FOR_REVIEW, och tornet vill att Carl väljer playback eller ambient först.
- 16:15 · App Store-läget: rekommenderat val om Carl inte svarar = **ambient**. Bygge 8 (playback) ligger kvar i
  TestFlight så att Carl kan prova. Bytet görs först vid inskicket (bygge 9), om Carl inte valt (se HANDOVER).

## 2026-12-15 – «Bygg om och skicka in» (version 1.1)

- **1.1 = Månbasen + grundreglerna.** Förra sessionens utbyggnad (Månbasen, 26 rymd-brainrots, samlingar, uppdrag,
  hattar, händelsen, Rymdpaketet och Guldfeber) var klar men inte committad. Den committades (8253805) och följer med i
  samma version som grundreglerna och bonusen. 1.0 (bygge 6) är ute och ingen version låg hos Apple.
- **Redan uppfyllt:** AI-ljuden (`audio/sfx`, `audio/music`, Stable Audio + ACE-Step), lokala notiser (`js/notify.js`)
  och servernotiser (APNs från eatabrainrot.8bitcat.io, `server/`). Tornets koll hade bara läst en del av mappen.
- **Guiden (regel 1c)** har sex steg: förklaring → KÖP på bandet → hämta pengarna → HÅLL ÄT → Kraft → pokalen.
  KÖP- och ÄT-stegen lyser först när slemmet står vid något att köpa eller äta. Under tiden visar bubblan längst ner
  vart man ska gå, och styrningen fungerar. Första köpet bjuds (högst $120, en gång), så att steget aldrig fastnar.
  Gamla spelare (tut ≥ 3 eller något i boken) får ingen guide, bara nyhetsrutan. Guiden finns i Inställningar
  («Visa guiden»). Provet: `node tools/guide-test.mjs 844 390` och `1280 720` (bilder `shots/guide-*`).
- **Nyhetsrutan** väntar tills ingen annan ruta eller guide är öppen. Förut skrev den över «pengar medan du var borta».
- **15 språk** som i Jupiter Incident och Imperium: en, sv, es, de, fr, pl, it, pt, nl, nb, da, id, tr, vi, ar.
  Brainrot-namnen är egennamn och översätts inte. Arabiska: texten sätts med `unicode-bidi: plaintext`, och layouten
  spegelvänds inte.
- **Game Center:** Imperiums plugin (`ios-linux/mall/GameCenterPlugin.swift`) och entitlement i hemmabygget.
  Prestationer = uppdragen (`eatabrainrot.ach.<id>`), topplistor `eatabrainrot.lb.size` (cm) och `.lb.book`.
- **Ekonomin** (`DT=1 node tools/economy.mjs 180 0.15 30`): legendarisk efter ~134 min. Månbasens minsta (Razzetto
  Riccio $1.2M) ligger bland Ängens episka, och dess största går långt förbi Ängens kosmiska, så spelet blir längre.
- 2026-12-15 15:50 · Apple-nyckelns timkvot (3600 anrop, delad av alla sessioner) var slut (`user-hour-rem:-1`). Game Center, köpbilderna och händelsen körs av en kö (scratchpad api-ko.sh) som väntar tills minst 600 anrop finns kvar. Byggkön: jobb 151, BYGGKO rad #107.
- 2026-12-15 21:00 · Inskick av 1.1 (bygge 7, uppladdat 19:05 med Game Center). inskickskoll 0 fel, APPLE-FEL och
  grundreglerna avbockade. `asc-gamecenter koll` (~360 anrop) stoppades tre gånger av tornets asc-paus och den delade
  timkvoten. Rekommenderat val: hoppa över kollen och skicka direkt. Saknas en bild svarar Apple 409 och inget skickas in.
  Kollen körs bara då. Alla anrop går högst ett var 3:e sekund (tornets regel).
- 2026-12-15 21:26 · **Inskickad till App Review:** 1.1 bygge 7, reviewSubmission `0e1172d4-df38-4d37-a350-d89c4596f3b7`
  (WAITING_FOR_REVIEW, AFTER_APPROVAL). I inskicket finns versionen, alla 8 köp, 21 av 22 prestationer och 2 topplistor.
  Första försöket gav 409 BUILD_INDICATES_GAME_CENTER_ENABLED. Rättat med `asc-gamecenter.mjs koppla 1.1` före utkastet.
- Rekommenderat val: prestationen «Book Worm» (`eatabrainrot.ach.book60`) kom inte med, eftersom den polska bilden stod som
  AWAITING_UPLOAD (avbruten uppladdning). Den skickas med nästa version. Inskicket väntade inte på den, eftersom spelet
  fungerar utan den. Rättning före 1.2: ladda upp `app/store/gc/bilder/book60.png` för pl igen och kör `koll`, som nu kräver COMPLETE.
- TestFlight: bygge 7 IN_BETA_TESTING, Carl INSTALLED ✓.
- 2026-12-15 15:55 · PPO (rekommenderat val): ett test «Månbasen först» mot originalet, 50 % av trafiken, samma bilder med Månbasen-bilden först (app/store/ppo-manen). Det skapas och skickas in först när 1.1 är READY_FOR_SALE, eftersom en ny version avbryter ett pågående test.
- 2026-12-16 01:20 · **Ljudfixen (LJUDFIX-16-DEC):** Eat a Brainrot har inte status 0-felet. `load()` i `js/audio.js` läser
  `arrayBuffer()` utan att kolla `r.ok`, så filerna kommer fram på iPhone. Däremot saknades rättningen för ljudlöst-knappen
  (Web Audio är tyst när iPhonen står på ljudlöst). Inlagd som i Kurvkungen: `navigator.audioSession.type = 'playback'`,
  med ett tyst `<audio>` i loop som reserv på äldre iOS. Första trycket var som helst startar ljudet, och en tom fil ger
  syntljudet. Prov: guide-test 0 fel, alla .m4a 200 och avkodade i webbvyn. Rekommenderat val: 1.1 ligger i granskning
  och dras inte tillbaka. Rättningen följer med i 1.2 (spelet saknar självuppdatering).
- 2026-12-16 01:35 · **Händelsen «Moon Base Launch 2026» inskickad** (reviewSubmission `6d9dc313-ff78-4926-89ee-0468610aa6e7`).
  Första försöket gav 409: Apple kräver `deepLink`. Rekommenderat val: `eatabrainrot://moonlaunch` (schemat finns i
  bygget via variant.sh). Okänd sökväg öppnar bara spelet.
- 2026-12-16 02:15 · **Book Worm (pl) COMPLETE.** `allt` såg bilden i AWAITING_UPLOAD som befintlig och hoppade över den.
  Rättat: `allt` tar bort och laddar upp en fastnad bild igen, och `bild <vendorId> <locale>` byter ut en enda bild med
  ~8 anrop. Rekommenderat val: prestationen följer med 1.2. Högst två inskick får ligga hos Apple (1.1 + händelsen).
- Tornet 16 dec: audioSession «playback» hörs på ljudlöst, medan andra spel följer knappen. **1.2 skickas inte innan Carl valt.**
- 2026-12-24 Balansen (mätt med C:\GamesProjects\balansagenten): **Dubbel inkomst** dubblar det brainrotsen tjänar, och för den som köper den från och med 28 dec räknas uppdrag, samlingar, dagens uppdrag, gåvan och slempassets gratissteg på inkomsten utan dubblingen (`save.dubbelNy`). Den som redan har köpt behåller sina belöningar. Köpets text är sann och ändras inte. Priset är oförändrat. **Krafterna** har fler och billigare steg (tur 16 → 32, mun 14 → 30, fart 12 → 18), ingen nivå är dyrare än förut. **Belöningarna** är ungefär dubbelt så stora för alla (BEL). **Tre nya uppdrag** (eat1200, book70, streak10), utan Game Center-prestation.
