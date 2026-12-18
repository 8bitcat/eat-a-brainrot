// Texter på spelarens språk: engelska och svenska här, de övriga 13 i js/lang/<kod>.js (1.1, 15 språk som Imperium och
// Jupiter Incident). Brainrot-namnen är egennamn och översätts inte. Kolla översättningarna: node tools/i18n-kolla.mjs
import es from './lang/es.js'; import de from './lang/de.js'; import fr from './lang/fr.js'; import pl from './lang/pl.js';
import it from './lang/it.js'; import pt from './lang/pt.js'; import nl from './lang/nl.js'; import nb from './lang/nb.js';
import da from './lang/da.js'; import id from './lang/id.js'; import tr from './lang/tr.js'; import vi from './lang/vi.js';
import ar from './lang/ar.js';
const T = {
  en: {
    you: 'You', perSec: '/s', mult: '×{m} income', yourBase: 'YOUR BASE',
    goalEat: 'Grow to <b>{m} m</b> to eat {name}', goalAll: 'You can eat every brainrot! Biggest slime ever.',
    buy: 'BUY', eat: 'EAT', hold: 'hold', tooBig: 'TOO BIG', needM: 'need {m} m', sell: 'SELL', full: 'Your base is full! Sell or eat one.', noMoney: 'Not enough money',
    newBrainrot: 'NEW brainrot!', grew: 'You grew to {m} m!', canEatNow: 'Now you can eat {name}!',
    away: 'Welcome back!', awayT: 'Your brainrots earned this while you were away',
    tut1: 'Walk to the belt and buy a brainrot!', tut2: 'It walks to your base and makes money. Walk past it to collect!', tut3: 'Inside your house: HOLD EAT on a smaller brainrot to grow!',
    tabBook: 'Book', tabUp: 'Power', tabSkins: 'Slimes', tabShop: 'Shop', tabDaily: 'Gift',
    rar: { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', mythic: 'Mythic', cosmic: 'Cosmic', galactic: 'Galactic', infinite: 'Infinite' }, gold: 'Golden',
    book: 'Brainrot Book', bookHint: '{n} of {total} found · golden ones make 3× money', unknown: '???', boughtN: 'bought {n}', eatenN: 'eaten {n}',
    upgrades: 'Power-ups', upSlots: 'More pedestals', upSlotsD: 'Room for one more brainrot', upLuck: 'Belt luck', upLuckD: 'Rarer brainrots on the belt',
    upSpeed: 'Speed', upSpeedD: 'Walk faster', upMouth: 'Big mouth', upMouthD: 'Eat faster', max: 'MAX',
    skins: 'Slimes', skinNames: { lime: 'Lime', bubble: 'Bubblegum', grape: 'Grape', ocean: 'Ocean', lava: 'Lava', night: 'Midnight', gold: 'Golden', rainbow: 'Rainbow', moon: 'Moon dust', nebula: 'Nebula', comet: 'Comet', galaxy: 'Galaxy', neon: 'Neon', boom: 'Big Bang' },
    skinSize: 'Size {m} m', skinShop: 'Shop',
    shop: 'Shop', restore: 'Restore purchases', shopNote: 'One-time purchases – no subscriptions. Purchases follow your Apple account.', owned: '✓ Owned',
    prod: { starter: ['Starter pack', '2 hours of income + the Golden slime'], double: ['Double income', '2× money from every brainrot, forever'], luck: ['VIP luck', 'Much rarer brainrots on the belt'], allSkins: ['All slimes', 'Unlock every slime now'], cash1: ['Money snack', '30 minutes of income'], cash2: ['Money meal', '4 hours of income'], cash3: ['Money feast', '12 hours of income'], spacePack: ['Space pack', 'Moon Base right now + Comet & Galaxy slimes + rocket hat + 4 hours of income'], goldRush: ['Gold rush', 'Golden brainrots twice as often – they make 3× money'], pass: ['Slime Pass', 'Double rewards on every pass step + the Neon slime'] },
    tags: { popular: 'Popular', best: 'Best value' },
    daily: 'Daily gift', dayN: 'Day {n}', claim: 'Take it!', claimed: 'Come back tomorrow!', streakInfo: '{n} days in a row: +{p}% money',
    tabFriends: 'Friends', friends: 'Trade with friends', frIntro: 'Trade brainrots with your friends! Get your friend code and give it to a friend.',
    frYouAre: 'Your name', frReroll: 'New name', frStart: 'Get my friend code', frCode: 'Your friend code', frShare: 'Share',
    frShareText: 'Trade brainrots with me in Eat a Brainrot! My friend code: {code}', frCopied: 'Code copied!', frAddPh: 'Friend code', frAdd: 'Add',
    frAdded: '{name} is now your friend!', frNone: 'No friends yet. Share your code!', frList: 'Friends', frOnline: 'playing now', frCount: '{n} brainrots',
    frTrade: 'Trade', frIn: 'Offers for you', frOut: 'Your offers', frYes: 'TRADE!', frNo: 'No', frUndo: 'Cancel', frWaiting: 'waiting for {name}',
    frOffer: '{name} wants to trade', frYouGet: 'you get', frYouGive: 'you give', frMissing: 'You no longer have {name} in your base',
    frPickWant: '1. Pick what you want', frPickGive: '2. Pick what you give', frEmptyBase: 'Empty base', frSend: 'Send offer', frGift: 'Give as a gift 🎁',
    frSent: 'Offer sent to {name}!', frGiftSent: 'Gift sent to {name}!', frBack: 'Back', frGot: 'You got {name} from {who}!', frReturned: '{name} came back to your base',
    frFull: 'Your base is full – {n} brainrots are waiting outside', frNet: 'No connection – try again soon', frNoCode: 'No player with that code', frErr: 'Something went wrong',
    frRemove: 'Remove friend', frHint: 'While the offer waits, your brainrot is held in the trade. If they say no, it comes back.', frDone: 'Traded! {name} is on its way',
    settings: 'Settings', sound: 'Sound', music: 'Music', notif: 'Reminders', lang: 'Language', on: 'On', off: 'Off', privacy: 'Privacy', version: 'Version',
    moreGames: 'More games from 8bitcat', rate: 'Rate us ⭐', more: 'More games', get: 'GET',
    yay: 'Yum!', bought: 'Thanks! Enjoy!', pity: 'Your slime found some coins on the ground!', goEat: '🍴 GO EAT!', bite: 'CHOMP!',
    nStreakKeep: ['🔥 Day {n} is waiting – keep your streak alive!', 'Your slime is hungry again. Day {n} streak?', 'A rare brainrot could be on the belt right now 👀 Day {n}!'],
    nStreakLast: 'Last chance today for your {n}-day streak 🔥', nStreakRisk: 'Your {n}-day streak ends tonight! Pop in to save it 🔥',
    nDaily: ['🎁 Your daily gift is ready!', 'A gift is waiting in Eat a Brainrot 🎁', 'Free money today – come grab it!'],
    nUpgrade: 'Your brainrots made enough for a power-up 💪',
    nBack: ['Your base is full of money – come collect it! 💰', 'Golden brainrots are riding the belt ✨', 'Your slime misses you… and it is starving.'],
    notifAskT: 'Reminders?', notifAskB: 'We can tell you when your daily gift is ready and when your streak is in danger. Never at night.', notifYes: 'Yes please', notifNo: 'Not now',
    // 1.1 Månbasen
    worlds: 'Worlds', worldNames: { 1: 'The Meadow', 2: 'Moon Base' }, worldDesc: { 1: 'Where it all began: 83 brainrots on the belt', 2: '26 space brainrots – Galactic and Infinite are found only here' },
    worldFound: '{n} of {total} found', youAreHere: 'You are here', travel: 'FLY!', gateSize: 'Grow to {m} m', gateShop: '🚀 Space pack: open it now', worldHint: 'Your base, money and size come with you. Only the belt and the rivals change.',
    welcomeMoon: 'MOON BASE!', welcomeMeadow: 'BACK HOME!', moonFirstT: 'Welcome to the Moon Base!', moonFirstB: 'New brainrots ride the belt up here. You got the Antenna hat!',
    newTag: 'NEW', goalAllW1: 'You can eat everything here – fly to the Moon Base 🚀', goalMoon: 'Moon Base opens at {m} m',
    collBonusNow: 'collections: +{p}% income', collAll: 'Whole world', claimShort: 'TAKE', collGot: '{name} complete! +{p}% income forever.', hatGot: 'New hat!',
    missionDone: 'MISSION DONE!', collDoneToast: 'COLLECTION DONE!',
    hats: 'Hats', hatNames: { none: 'No hat', antenna: 'Antenna', party: 'Party', propeller: 'Propeller', chef: 'Chef', ufo: 'UFO', crown: 'Crown', halo: 'Ring planet', rocket: 'Rocket' },
    hatHow: { moon: 'Visit the Moon Base', 'w1-common': 'All Common (Meadow)', 'w1-rare': 'All Rare (Meadow)', 'w1-epic': 'All Epic (Meadow)', 'w2-epic': 'All Epic (Moon)', 'w1-all': 'The whole Meadow', 'w2-all': 'The whole Moon Base', kop: 'Space pack' },
    missions: 'Missions', reward: 'reward',
    mis: { eaten: 'Eat {n} brainrots', bought: 'Buy {n} brainrots', book: 'Find {n} brainrots', size: 'Grow to {n} m', moon: 'Fly to the Moon Base', gold: 'Get {n} golden brainrots', coll: 'Complete {n} collections', streak: 'Play {n} days in a row' },
    newsT: 'NEW: Moon Base!', newsB: '26 space brainrots, two new rarities, collections with rewards, missions, hats and Game Center.', newsGo: 'Show me!', later: 'Later',
    evName: 'Moon Base Launch', evDesc: 'Until Jan 4: a space gift every day, a daily mission and golden brainrots twice as often on the Moon.',
    evGift: '🎁 Space gift', evGiftDone: 'Gift taken ✓', evGoal: 'Eat 5 today: {n}/{m}', evGoalClaim: 'Mission done – take it!', evGoalDone: 'Done today ✓',
    nMoon: ['🚀 The Moon Base is open – 26 new brainrots are waiting!', 'New world open! Fly your slime to the Moon Base 🌙'],
    // 1.1 guiden (grundregel 1c)
    g1: 'You are Chomp, a hungry slime! Buy brainrots, let them make money, and eat them to grow.', g2walk: 'Drag your finger to walk to the conveyor belt.', g2buy: 'Tap BUY!',
    g3: 'Your brainrot walks home and makes money. Walk past it in your base to collect!', g4walk: 'Walk up to a brainrot in your base that is smaller than you.', g4eat: 'HOLD EAT to gobble it up and grow!',
    g5: 'Tap Power to make your base better.', g6: 'Tap the trophy – missions give big rewards.', gDone: 'Well done! You can replay the guide in Settings.',
    gNext: 'Next', gSkip: 'Skip guide', guideAgain: 'Show the guide', gGift: 'The guide treats you!',
    // 1.2 rapportens förslag
    tabMenu: 'Menu', needMore: 'You need {m} more', upNeed: 'Need {m} more', undo: 'UNDO', merge: 'MERGE', mergedT: 'Merged! Now golden ✨',
    raidHint: 'A rival base! HOLD EAT on a smaller brainrot to steal it', raidOk: 'You ate a brainrot from {name}!', raidGuard: '{name} is on guard – come back soon',
    grewBig: 'NEW SIZE!', g5wait: 'Collect money from your brainrots. Power costs {m}.',
    dmTitle: "Today's missions", dm: { eat: 'Eat {n} brainrots', buy: 'Buy {n} rare brainrots', coll: 'Collect {n}' }, dmReset: 'New missions every midnight',
    prestT: 'Big Bang', prestB: 'Start over at 1 m and earn +{p}% income forever. You keep your book, slimes, hats and purchases.', prestBtn: 'BIG BANG!', prestNeed: 'Ready at {m} m',
    prestAsk: 'Your money, size, base and power-ups start over. Income +{p}% forever.', prestDone: 'Fresh start! Income +{p}% forever.', prestGoal: '💥 Big Bang is ready – tap Worlds', prestNow: 'Big Bangs: {n} · +{p}% income',
    rushGold: '✨ Golden rain', rushBig: '🎢 Mega belt', rushGoldT: 'GOLDEN RAIN! 4× golden brainrots', rushBigT: 'MEGA BELT! Twice the brainrots',
    petT: 'You got a Collector!', petB: 'Your little buddy collects money from all your pedestals.',
    offerT: 'Starter pack offer', offerB: 'Double money in the Starter pack for 48 hours: {m} + the Golden slime.', offerBtn: 'Get it', offerLeft: 'Double money ends in {t}',
    awayDouble: 'With Double income you would have got {m}!',
    pass: 'Slime Pass', passB: 'Every 3 brainrots you eat is a step. Free reward on every step – the pass doubles them and gives the Neon slime.', passProg: 'Next step: {n}/{m} eaten', passBuy: 'Get the pass',
    raidComing: '{name} is sneaking into your base!', raidScared: 'You chased {name} away!', raidedYou: '{name} ate your {c}!', nDm: '📋 New daily missions are waiting – 3 quick rewards!', nRush: '🎢 Mega belt right now – twice the brainrots for 2 minutes!',
  },
  sv: {
    you: 'Du', perSec: '/s', mult: '×{m} inkomst', yourBase: 'DIN BAS',
    goalEat: 'Väx till <b>{m} m</b> för att äta {name}', goalAll: 'Du kan äta alla brainrots! Största slemmet någonsin.',
    buy: 'KÖP', eat: 'ÄT', hold: 'håll', tooBig: 'FÖR STOR', needM: 'kräver {m} m', sell: 'SÄLJ', full: 'Basen är full! Sälj eller ät en.', noMoney: 'Inte nog med pengar',
    newBrainrot: 'NY brainrot!', grew: 'Du växte till {m} m!', canEatNow: 'Nu kan du äta {name}!',
    away: 'Välkommen tillbaka!', awayT: 'Det här tjänade dina brainrots medan du var borta',
    tut1: 'Gå till rullbandet och köp en brainrot!', tut2: 'Den går hem till din bas och tjänar pengar. Gå förbi den för att hämta!', tut3: 'Inne i ditt hus: HÅLL ÄT på en mindre brainrot för att växa!',
    tabBook: 'Boken', tabUp: 'Kraft', tabSkins: 'Slem', tabShop: 'Butik', tabDaily: 'Gåva',
    rar: { common: 'Vanlig', rare: 'Sällsynt', epic: 'Episk', legendary: 'Legendarisk', mythic: 'Mytisk', cosmic: 'Kosmisk', galactic: 'Galaktisk', infinite: 'Oändlig' }, gold: 'Gyllene',
    book: 'Brainrot-boken', bookHint: '{n} av {total} hittade · gyllene tjänar 3× pengar', unknown: '???', boughtN: 'köpt {n}', eatenN: 'uppäten {n}',
    upgrades: 'Krafter', upSlots: 'Fler socklar', upSlotsD: 'Plats för en brainrot till', upLuck: 'Bandtur', upLuckD: 'Ovanligare brainrots på bandet',
    upSpeed: 'Fart', upSpeedD: 'Gå fortare', upMouth: 'Stor mun', upMouthD: 'Ät fortare', max: 'MAX',
    skins: 'Slem', skinNames: { lime: 'Lime', bubble: 'Tuggummi', grape: 'Druva', ocean: 'Hav', lava: 'Lava', night: 'Midnatt', gold: 'Guld', rainbow: 'Regnbåge', moon: 'Månstoft', nebula: 'Nebulosa', comet: 'Komet', galaxy: 'Galax', neon: 'Neon', boom: 'Smäll' },
    skinSize: 'Storlek {m} m', skinShop: 'Butik',
    shop: 'Butik', restore: 'Återställ köp', shopNote: 'Engångsköp – inga prenumerationer. Köpen följer ditt Apple-konto.', owned: '✓ Ditt',
    prod: { starter: ['Startpaket', '2 timmars inkomst + Guldslemmet'], double: ['Dubbel inkomst', '2× pengar från varje brainrot, för alltid'], luck: ['VIP-tur', 'Mycket ovanligare brainrots på bandet'], allSkins: ['Alla slem', 'Lås upp alla slem nu'], cash1: ['Pengamellis', '30 minuters inkomst'], cash2: ['Pengamiddag', '4 timmars inkomst'], cash3: ['Pengafest', '12 timmars inkomst'], spacePack: ['Rymdpaketet', 'Månbasen direkt + Komet- och Galaxslemmet + raketthatten + 4 timmars inkomst'], goldRush: ['Guldfeber', 'Gyllene brainrots dubbelt så ofta – de tjänar 3× pengar'], pass: ['Slempasset', 'Dubbla belöningar på passets alla steg + Neonslemmet'] },
    tags: { popular: 'Populär', best: 'Mest för pengarna' },
    daily: 'Dagens gåva', dayN: 'Dag {n}', claim: 'Ta den!', claimed: 'Kom tillbaka i morgon!', streakInfo: '{n} dagar i rad: +{p} % pengar',
    tabFriends: 'Vänner', friends: 'Byt med kompisar', frIntro: 'Byt brainrots med dina kompisar! Skaffa din vänkod och ge den till en kompis.',
    frYouAre: 'Ditt namn', frReroll: 'Nytt namn', frStart: 'Skaffa min vänkod', frCode: 'Din vänkod', frShare: 'Dela',
    frShareText: 'Byt brainrots med mig i Eat a Brainrot! Min vänkod: {code}', frCopied: 'Koden kopierad!', frAddPh: 'Kompisens kod', frAdd: 'Lägg till',
    frAdded: '{name} är nu din vän!', frNone: 'Inga vänner än. Dela din kod!', frList: 'Vänner', frOnline: 'spelar nu', frCount: '{n} brainrots',
    frTrade: 'Byt', frIn: 'Bud till dig', frOut: 'Dina bud', frYes: 'BYT!', frNo: 'Nej', frUndo: 'Ångra', frWaiting: 'väntar på {name}',
    frOffer: '{name} vill byta', frYouGet: 'du får', frYouGive: 'du ger', frMissing: 'Du har inte {name} i basen längre',
    frPickWant: '1. Välj vad du vill ha', frPickGive: '2. Välj vad du ger', frEmptyBase: 'Tom bas', frSend: 'Skicka bud', frGift: 'Ge som present 🎁',
    frSent: 'Budet skickat till {name}!', frGiftSent: 'Presenten skickad till {name}!', frBack: 'Tillbaka', frGot: 'Du fick {name} av {who}!', frReturned: '{name} kom tillbaka till din bas',
    frFull: 'Basen är full – {n} brainrots väntar utanför', frNet: 'Ingen kontakt – försök snart igen', frNoCode: 'Ingen spelare med den koden', frErr: 'Något gick fel',
    frRemove: 'Ta bort vän', frHint: 'Medan budet väntar ligger din brainrot i bytet. Säger kompisen nej kommer den tillbaka.', frDone: 'Bytt! {name} är på väg',
    settings: 'Inställningar', sound: 'Ljud', music: 'Musik', notif: 'Påminnelser', lang: 'Språk', on: 'På', off: 'Av', privacy: 'Integritet', version: 'Version',
    moreGames: 'Fler spel från 8bitcat', rate: 'Betygsätt ⭐', more: 'Fler spel', get: 'HÄMTA',
    yay: 'Mums!', bought: 'Tack! Smaklig måltid!', pity: 'Ditt slem hittade lite pengar på marken!', goEat: '🍴 GÅ OCH ÄT!', bite: 'MUMS!',
    nStreakKeep: ['🔥 Dag {n} väntar – håll streaken vid liv!', 'Ditt slem är hungrigt igen. Dag {n} i rad?', 'En sällsynt brainrot kan åka på bandet just nu 👀 Dag {n}!'],
    nStreakLast: 'Sista chansen i dag för din streak på {n} dagar 🔥', nStreakRisk: 'Din streak på {n} dagar tar slut i kväll! Titta in och rädda den 🔥',
    nDaily: ['🎁 Dagens gåva är redo!', 'En gåva väntar i Eat a Brainrot 🎁', 'Gratis pengar i dag – kom och hämta!'],
    nUpgrade: 'Dina brainrots har tjänat ihop till en kraft 💪',
    nBack: ['Din bas är full av pengar – kom och hämta! 💰', 'Gyllene brainrots åker på bandet ✨', 'Ditt slem saknar dig… och det är jättehungrigt.'],
    notifAskT: 'Påminnelser?', notifAskB: 'Vi kan säga till när dagens gåva är redo och när din streak är i fara. Aldrig på natten.', notifYes: 'Ja tack', notifNo: 'Inte nu',
    // 1.1 Månbasen
    worlds: 'Världar', worldNames: { 1: 'Ängen', 2: 'Månbasen' }, worldDesc: { 1: 'Där allt började: 83 brainrots på bandet', 2: '26 rymd-brainrots – Galaktiska och Oändliga finns bara här' },
    worldFound: '{n} av {total} hittade', youAreHere: 'Du är här', travel: 'FLYG!', gateSize: 'Väx till {m} m', gateShop: '🚀 Rymdpaketet: öppna den nu', worldHint: 'Basen, pengarna och storleken följer med. Bara bandet och rivalerna byts.',
    welcomeMoon: 'MÅNBASEN!', welcomeMeadow: 'HEMMA IGEN!', moonFirstT: 'Välkommen till Månbasen!', moonFirstB: 'Här uppe åker nya brainrots på bandet. Du fick antennhatten!',
    newTag: 'NY', goalAllW1: 'Du kan äta allt här – flyg till Månbasen 🚀', goalMoon: 'Månbasen öppnar vid {m} m',
    collBonusNow: 'samlingar: +{p} % inkomst', collAll: 'Hela världen', claimShort: 'TA', collGot: '{name} komplett! +{p} % inkomst för alltid.', hatGot: 'Ny hatt!',
    missionDone: 'UPPDRAG KLART!', collDoneToast: 'SAMLING KLAR!',
    hats: 'Hattar', hatNames: { none: 'Ingen hatt', antenna: 'Antenn', party: 'Kalas', propeller: 'Propeller', chef: 'Kock', ufo: 'Ufo', crown: 'Krona', halo: 'Ringplanet', rocket: 'Raket' },
    hatHow: { moon: 'Besök Månbasen', 'w1-common': 'Alla Vanliga (Ängen)', 'w1-rare': 'Alla Sällsynta (Ängen)', 'w1-epic': 'Alla Episka (Ängen)', 'w2-epic': 'Alla Episka (Månen)', 'w1-all': 'Hela Ängen', 'w2-all': 'Hela Månbasen', kop: 'Rymdpaketet' },
    missions: 'Uppdrag', reward: 'belöning',
    mis: { eaten: 'Ät {n} brainrots', bought: 'Köp {n} brainrots', book: 'Hitta {n} brainrots', size: 'Väx till {n} m', moon: 'Flyg till Månbasen', gold: 'Få {n} gyllene brainrots', coll: 'Gör klart {n} samlingar', streak: 'Spela {n} dagar i rad' },
    newsT: 'NYTT: Månbasen!', newsB: '26 rymd-brainrots, två nya sällsyntheter, samlingar med belöningar, uppdrag, hattar och Game Center.', newsGo: 'Visa!', later: 'Senare',
    evName: 'Månbasen lyfter', evDesc: 'Till 4 jan: en rymdgåva varje dag, dagens uppdrag och gyllene brainrots dubbelt så ofta på Månen.',
    evGift: '🎁 Rymdgåva', evGiftDone: 'Gåvan tagen ✓', evGoal: 'Ät 5 i dag: {n}/{m}', evGoalClaim: 'Uppdraget klart – ta det!', evGoalDone: 'Klart i dag ✓',
    nMoon: ['🚀 Månbasen är öppen – 26 nya brainrots väntar!', 'Ny värld öppen! Flyg ditt slem till Månbasen 🌙'],
    g1: 'Du är Chomp, ett hungrigt slem! Köp brainrots, låt dem tjäna pengar och ät dem för att växa.', g2walk: 'Dra med fingret och gå till rullbandet.', g2buy: 'Tryck på KÖP!',
    g3: 'Din brainrot går hem och tjänar pengar. Gå förbi den i din bas och hämta pengarna!', g4walk: 'Gå fram till en brainrot i din bas som är mindre än du.', g4eat: 'HÅLL inne ÄT för att sluka den och växa!',
    g5: 'Tryck på Kraft för att göra basen bättre.', g6: 'Tryck på pokalen – uppdragen ger stora belöningar.', gDone: 'Bra jobbat! Guiden finns kvar i Inställningar.',
    gNext: 'Nästa', gSkip: 'Hoppa över guiden', guideAgain: 'Visa guiden', gGift: 'Guiden bjuder!',
    tabMenu: 'Meny', needMore: 'Du behöver {m} till', upNeed: 'Saknar {m}', undo: 'ÅNGRA', merge: 'SLÅ IHOP', mergedT: 'Ihopslagna! Nu gyllene ✨',
    raidHint: 'En rivals bas! HÅLL ÄT på en mindre brainrot för att sno den', raidOk: 'Du åt en brainrot från {name}!', raidGuard: '{name} vaktar – kom tillbaka snart',
    grewBig: 'NY STORLEK!', g5wait: 'Hämta pengar från dina brainrots. Kraft kostar {m}.',
    dmTitle: 'Dagens uppdrag', dm: { eat: 'Ät {n} brainrots', buy: 'Köp {n} sällsynta brainrots', coll: 'Hämta {n}' }, dmReset: 'Nya uppdrag varje midnatt',
    prestT: 'Stora smällen', prestB: 'Börja om från 1 m och tjäna +{p} % mer för alltid. Boken, slemmen, hattarna och köpen finns kvar.', prestBtn: 'SMÄLL!', prestNeed: 'Redo vid {m} m',
    prestAsk: 'Pengarna, storleken, basen och krafterna börjar om. Inkomst +{p} % för alltid.', prestDone: 'Nystart! Inkomst +{p} % för alltid.', prestGoal: '💥 Stora smällen är redo – tryck på Världar', prestNow: 'Stora smällar: {n} · +{p} % inkomst',
    rushGold: '✨ Guldregn', rushBig: '🎢 Jätteband', rushGoldT: 'GULDREGN! 4× gyllene brainrots', rushBigT: 'JÄTTEBAND! Dubbelt så många brainrots',
    petT: 'Du fick en samlare!', petB: 'Din lilla kompis hämtar pengarna från alla dina socklar.',
    offerT: 'Startpaketet – erbjudande', offerB: 'Dubbla pengar i Startpaketet i 48 timmar: {m} + Guldslemmet.', offerBtn: 'Ta det', offerLeft: 'Dubbla pengar slutar om {t}',
    awayDouble: 'Med Dubbel inkomst hade du fått {m}!',
    pass: 'Slempasset', passB: 'Var tredje brainrot du äter är ett steg. Gratis belöning på varje steg – passet dubblar dem och ger Neonslemmet.', passProg: 'Nästa steg: {n}/{m} uppätna', passBuy: 'Skaffa passet',
    raidComing: '{name} smyger in i din bas!', raidScared: 'Du jagade bort {name}!', raidedYou: '{name} åt upp din {c}!', nDm: '📋 Nya dagens uppdrag väntar – 3 snabba belöningar!', nRush: '🎢 Jätteband just nu – dubbelt så många brainrots i 2 minuter!',
  },
  es, de, fr, pl, it, pt, nl, nb, da, id, tr, vi, ar,
};
// språkets eget namn i väljaren
export const LANG_NAMES = { en: 'English', sv: 'Svenska', es: 'Español', de: 'Deutsch', fr: 'Français', pl: 'Polski', it: 'Italiano', pt: 'Português', nl: 'Nederlands', nb: 'Norsk', da: 'Dansk', id: 'Indonesia', tr: 'Türkçe', vi: 'Tiếng Việt', ar: 'العربية' };
// telefonens språk → spelets (norska: nb/no/nn)
const fromDevice = () => {
  for (const l of [...(navigator.languages || []), navigator.language || 'en']) {
    const k = String(l).toLowerCase().split(/[-_]/)[0], m = k === 'no' || k === 'nn' ? 'nb' : k;
    if (T[m]) return m;
  }
  return 'en';
};
const pick = () => { try { const s = localStorage.getItem('eatabrainrot.lang'); if (s && T[s]) return s; } catch { /* */ } return fromDevice(); };
export let lang = pick();
const markLang = () => { try { document.documentElement.lang = lang; document.documentElement.classList.toggle('rtl', lang === 'ar'); } catch { /* node */ } };
markLang();
export const LANGS = Object.keys(T);
export const TEXTS = T;   // tools/i18n-kalla.mjs läser texterna härifrån
export function setLang(l) { if (!T[l]) return; lang = l; markLang(); try { localStorage.setItem('eatabrainrot.lang', l); } catch { /* */ } }
export function t(k, vars) {
  let s = T[lang][k] ?? T.en[k] ?? k;
  if (vars && typeof s === 'string') for (const [a, b] of Object.entries(vars)) s = s.replaceAll(`{${a}}`, b);
  return s;
}
const numLoc = () => (lang === 'ar' ? 'en-US' : lang === 'en' ? 'en-US' : lang === 'nb' ? 'nb-NO' : lang);
// pengar: $1,234 / $12.3K / $4.5M
export function money(n) {
  n = Math.floor(n); if (!Number.isFinite(n)) n = 0;   // trasig sparfil får aldrig krascha etiketterna
  if (n < 10000) return '$' + n.toLocaleString(numLoc());
  const u = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']].find(([v]) => n >= v);
  const x = n / u[0]; return '$' + (x >= 100 ? x.toFixed(0) : x.toFixed(1)) + u[1];
}
export const num = (n) => Math.floor(n).toLocaleString(numLoc());
