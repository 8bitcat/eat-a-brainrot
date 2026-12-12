# Eat a Brainrot – speldesign (utkast 2, 2026-12-12)

Carl 2026-12-12: «Low poly grafik / Rullband i mitten / Så håller man inne för att äta brainroots / Man ska ha ett
eget hus … man kan inte äta vad som är större och man blir större desto bättre brainrot man äter / Det ska vara som
steal a brainrot / Men man äter brainrots … köpa den till sin base … man får pengar från sina brainrots i basen».

Spelmekaniken liknar «Steal a Brainrot» (rullband, bas, inkomst), men namn, figurer och utseende är våra egna. Alla
brainrots är egna påhitt med egna pseudoitalienska namn och byggs i kod som low poly.

## Kärnan
- **Rullbandet** går genom mitten av kartan (portal i båda ändar). Det bär brainrots med namn, sällsynthet, pris och
  $/s ovanför sig. Ställ dig vid kanten och tryck **KÖP**, så går brainroten hem till din bas.
- **Basen** är ditt hus (6 hus, ett är ditt och fem är rivalers, bottar nu och kompisar senare). Brainrots på
  socklarna tjänar pengar hela tiden. Pengarna samlas på sockeln och plockas upp när du går förbi.
- **Äta** (0.3, Carl: «man ska ju få äta upp dem»): inne i ditt hus HÅLLER du **ÄT** vid en brainrot som är mindre
  än du (en ring fylls). Den tas i fyra tuggor: varje tugga ger «MUMS!», smulor i brainrotens egna färger, skak och
  ljud, och brainroten krymper och darrar. Chomp lutar sig fram och tuggar. Sist rapar Chomp och växer med ett ryck.
  Sockelns pengar följer med. Är den för stor står det FÖR STOR och vilken storlek som krävs.
- **🍴 GÅ OCH ÄT!**: så fort något i basen går att äta dyker en rosa knapp upp; den går hem åt dig, in genom dörren
  och fram till brainroten (styr du själv tar du över). Brainrots som går att äta har en grön, pulserande ring.
- **Att växa lönar sig två gånger**: alla brainrots i basen tjänar mer (×(r/0,5)^0,5), och du kan äta större och
  sällsyntare brainrots. Det som är mycket mindre än du ger mindre tillväxt, så man måste äta större för att växa.
- **SÄLJ** ger halva priset tillbaka plus det som ligger på sockeln. Behövs när basen är full.
- **Golv**: står basen tom och pengarna inte räcker till den billigaste brainroten fylls de på, så att man aldrig
  fastnar.
- **Gyllene** brainrots (5 %) kostar och tjänar 3× och ger mer tillväxt.
- Rivalerna köper också från bandet och äter ibland. Man kan inte äta eller stjäla från andras baser (öppen fråga
  till Carl).

## Progression (alltid synlig)
- Storlek i meter och inkomstfaktor syns överst, med nästa mål: «Väx till 2,4 m för att äta Gelatino Giraffino».
- **42 brainrots** (0.3) i sex sällsyntheter (Vanlig 10, Sällsynt 9, Episk 8, Legendarisk 6, Mytisk 5, Kosmisk 4).
  Storlek 0,26 × 1,075^nivå, inkomst 1,42^nivå, pris = inkomst × 25 s × 1,15^nivå. Med perfekt spel: sällsynt
  ~9 min, episk ~29 min, legendarisk ~1,5 h, mytisk ~3 h, kosmisk ~4 h.
- **Brainrot-boken**: siluett tills man köpt eller ätit en, med räknare för köpta och uppätna.
- **Krafter** för pengar: fler socklar (6 → 10), bandtur, fart och stor mun (äta fortare).
- **Slem** låses upp av storleken eller köps.
- **Pengar medan man var borta**: halva takten, högst 2 h.
- Dagens gåva (7 kort, värdet följer inkomsten) och streak (+10 %/dag).

Ekonomisimuleringen (`tools/economy.mjs`) med en perfekt spelare ger sällsynt efter ca 4 min, episk efter 16 min,
legendarisk efter 30 min och mytisk efter ca 4 h. Pengarna hopar sig efter första timmen, så det behövs en
pengasänka senare (t.ex. «återfödelse» som nollställer basen mot en permanent faktor).

## Köp i appen (följer med i 1.0, priser kräver Carls ja)
Startpaket, dubbel inkomst, VIP-tur, alla slem och tre pengapaket, som räknas i timmar av inkomsten.

## Menyer
Eget slemformspråk: limegrönt slem som droppar, mörklila konturer, hjärnrosa accenter, Modak (logga/rubriker)
och Fredoka (text), båda OFL och lokala. Allt viktigt ligger ett tryck bort: pengar (öppnar butiken), gåva,
inställningar, boken, krafter, slem och butik. Knappen nere till höger byter mellan KÖP, ÄT (håll) och FÖR STOR.

## Senare faser
App (Capacitor), egen server `eatabrainrot.8bitcat.io` (kompisar, push), köp i appen, notiser, STATS8, ljud från
lokal AI (`D:\GamesProjects\ai-ljud`), butiksbilder, granskningsfilm. Inskick kräver Carls ja.
