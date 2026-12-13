// Texter på spelarens språk (engelska först, svenska). Brainrot-namnen är egennamn och översätts inte.
const T = {
  en: {
    you: 'You', perSec: '/s', mult: '×{m} income', yourBase: 'YOUR BASE',
    goalEat: 'Grow to <b>{m} m</b> to eat {name}', goalAll: 'You can eat every brainrot! Biggest slime ever.',
    buy: 'BUY', eat: 'EAT', hold: 'hold', tooBig: 'TOO BIG', needM: 'need {m} m', sell: 'SELL', full: 'Your base is full! Sell or eat one.', noMoney: 'Not enough money',
    newBrainrot: 'NEW brainrot!', grew: 'You grew to {m} m!', canEatNow: 'Now you can eat {name}!',
    away: 'Welcome back!', awayT: 'Your brainrots earned this while you were away',
    tut1: 'Walk to the belt and buy a brainrot!', tut2: 'It walks to your base and makes money. Walk past it to collect!', tut3: 'Inside your house: HOLD EAT on a smaller brainrot to grow!',
    tabBook: 'Book', tabUp: 'Power', tabSkins: 'Slimes', tabShop: 'Shop', tabDaily: 'Gift',
    rar: { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', mythic: 'Mythic', cosmic: 'Cosmic' }, gold: 'Golden',
    book: 'Brainrot Book', bookHint: '{n} of {total} found · golden ones make 3× money', unknown: '???', boughtN: 'bought {n}', eatenN: 'eaten {n}',
    upgrades: 'Power-ups', upSlots: 'More pedestals', upSlotsD: 'Room for one more brainrot', upLuck: 'Belt luck', upLuckD: 'Rarer brainrots on the belt',
    upSpeed: 'Speed', upSpeedD: 'Walk faster', upMouth: 'Big mouth', upMouthD: 'Eat faster', max: 'MAX',
    skins: 'Slimes', skinNames: { lime: 'Lime', bubble: 'Bubblegum', grape: 'Grape', ocean: 'Ocean', lava: 'Lava', night: 'Midnight', gold: 'Golden', rainbow: 'Rainbow' },
    skinSize: 'Size {m} m', skinShop: 'Shop',
    shop: 'Shop', restore: 'Restore purchases', shopNote: 'One-time purchases – no subscriptions. Purchases follow your Apple account.', owned: '✓ Owned',
    prod: { starter: ['Starter pack', '2 hours of income + the Golden slime'], double: ['Double income', '2× money from every brainrot, forever'], luck: ['VIP luck', 'Much rarer brainrots on the belt'], allSkins: ['All slimes', 'Unlock every slime now'], cash1: ['Money snack', '30 minutes of income'], cash2: ['Money meal', '4 hours of income'], cash3: ['Money feast', '12 hours of income'] },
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
  },
  sv: {
    you: 'Du', perSec: '/s', mult: '×{m} inkomst', yourBase: 'DIN BAS',
    goalEat: 'Väx till <b>{m} m</b> för att äta {name}', goalAll: 'Du kan äta alla brainrots! Största slemmet någonsin.',
    buy: 'KÖP', eat: 'ÄT', hold: 'håll', tooBig: 'FÖR STOR', needM: 'kräver {m} m', sell: 'SÄLJ', full: 'Basen är full! Sälj eller ät en.', noMoney: 'Inte nog med pengar',
    newBrainrot: 'NY brainrot!', grew: 'Du växte till {m} m!', canEatNow: 'Nu kan du äta {name}!',
    away: 'Välkommen tillbaka!', awayT: 'Det här tjänade dina brainrots medan du var borta',
    tut1: 'Gå till rullbandet och köp en brainrot!', tut2: 'Den går hem till din bas och tjänar pengar. Gå förbi den för att hämta!', tut3: 'Inne i ditt hus: HÅLL ÄT på en mindre brainrot för att växa!',
    tabBook: 'Boken', tabUp: 'Kraft', tabSkins: 'Slem', tabShop: 'Butik', tabDaily: 'Gåva',
    rar: { common: 'Vanlig', rare: 'Sällsynt', epic: 'Episk', legendary: 'Legendarisk', mythic: 'Mytisk', cosmic: 'Kosmisk' }, gold: 'Gyllene',
    book: 'Brainrot-boken', bookHint: '{n} av {total} hittade · gyllene tjänar 3× pengar', unknown: '???', boughtN: 'köpt {n}', eatenN: 'uppäten {n}',
    upgrades: 'Krafter', upSlots: 'Fler socklar', upSlotsD: 'Plats för en brainrot till', upLuck: 'Bandtur', upLuckD: 'Ovanligare brainrots på bandet',
    upSpeed: 'Fart', upSpeedD: 'Gå fortare', upMouth: 'Stor mun', upMouthD: 'Ät fortare', max: 'MAX',
    skins: 'Slem', skinNames: { lime: 'Lime', bubble: 'Tuggummi', grape: 'Druva', ocean: 'Hav', lava: 'Lava', night: 'Midnatt', gold: 'Guld', rainbow: 'Regnbåge' },
    skinSize: 'Storlek {m} m', skinShop: 'Butik',
    shop: 'Butik', restore: 'Återställ köp', shopNote: 'Engångsköp – inga prenumerationer. Köpen följer ditt Apple-konto.', owned: '✓ Ditt',
    prod: { starter: ['Startpaket', '2 timmars inkomst + Guldslemmet'], double: ['Dubbel inkomst', '2× pengar från varje brainrot, för alltid'], luck: ['VIP-tur', 'Mycket ovanligare brainrots på bandet'], allSkins: ['Alla slem', 'Lås upp alla slem nu'], cash1: ['Pengamellis', '30 minuters inkomst'], cash2: ['Pengamiddag', '4 timmars inkomst'], cash3: ['Pengafest', '12 timmars inkomst'] },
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
  },
};
const pick = () => { try { const s = localStorage.getItem('eatabrainrot.lang'); if (s && T[s]) return s; } catch { /* */ } return (navigator.language || 'en').toLowerCase().startsWith('sv') ? 'sv' : 'en'; };
export let lang = pick();
export const LANGS = Object.keys(T);
export function setLang(l) { if (!T[l]) return; lang = l; try { localStorage.setItem('eatabrainrot.lang', l); } catch { /* */ } }
export function t(k, vars) {
  let s = T[lang][k] ?? T.en[k] ?? k;
  if (vars && typeof s === 'string') for (const [a, b] of Object.entries(vars)) s = s.replaceAll(`{${a}}`, b);
  return s;
}
// pengar: $1,234 / $12.3K / $4.5M
export function money(n) {
  n = Math.floor(n); if (!Number.isFinite(n)) n = 0;   // trasig sparfil får aldrig krascha etiketterna
  if (n < 10000) return '$' + n.toLocaleString(lang === 'sv' ? 'sv-SE' : 'en-US');
  const u = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']].find(([v]) => n >= v);
  const x = n / u[0]; return '$' + (x >= 100 ? x.toFixed(0) : x.toFixed(1)) + u[1];
}
export const num = (n) => Math.floor(n).toLocaleString(lang === 'sv' ? 'sv-SE' : 'en-US');
