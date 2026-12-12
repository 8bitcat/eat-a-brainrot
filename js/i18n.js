// Texter på spelarens språk (engelska först, svenska). Brainrot-namnen är egennamn och översätts inte.
const T = {
  en: {
    you: 'You', play: 'PLAY', tabBook: 'Book', tabUp: 'Power', tabSkins: 'Slimes', tabShop: 'Shop', tabMap: 'Map',
    level: 'Level {n}', worlds: ['Park', 'Beach', 'City', 'Volcano'],
    goalStar: 'Next: grow to <b>{m} m</b> on level {n}', goalAll: 'All stars! You are the biggest brainrot eater.',
    burp: 'BURP!', finalSize: 'Your size', home: 'Home', retry: 'Retry', next: 'Next ▶', paused: 'Paused', resume: 'Resume', quit: 'Quit round', yay: 'Yum!',
    place: ['1st!', '2nd', '3rd', '4th', '5th', '6th', '7th'],
    newBrainrot: 'NEW brainrot!', goldBrainrot: 'GOLDEN!', eaten: 'You got eaten by {name}!', bumped: 'Bonk!',
    star: 'STAR!', go: 'EAT!', timeLow: '10 seconds!',
    book: 'Brainrot Book', bookHint: '{n} of {total} found · golden ones give 5× coins', unknown: '???', eatenN: 'eaten {n}×',
    upgrades: 'Power-ups', upSize: 'Start size', upSizeD: 'Start bigger every round', upSpeed: 'Speed', upSpeedD: 'Slide faster', upGulp: 'Big mouth', upGulpD: 'Gulp from further away', upTime: 'More time', upTimeD: '+5 seconds per round', max: 'MAX',
    skins: 'Slimes', skinNames: { lime: 'Lime', bubble: 'Bubblegum', grape: 'Grape', ocean: 'Ocean', lava: 'Lava', night: 'Midnight', gold: 'Golden', rainbow: 'Rainbow' },
    skinLvl: 'Level {n}', skinShop: 'Shop',
    shop: 'Shop', restore: 'Restore purchases', shopNote: 'One-time purchases – no subscriptions. Purchases follow your Apple account.', owned: '✓ Owned',
    prod: { starter: ['Starter pack', '3,000 coins + the Golden slime'], double: ['Double coins', '2× coins from every round, forever'], allSkins: ['All slimes', 'Unlock every slime now'], coins1: ['Coin snack', '1,500 coins'], coins2: ['Coin meal', '9,000 coins'], coins3: ['Coin feast', '22,000 coins'] },
    tags: { popular: 'Popular', best: 'Best value' },
    daily: 'Daily gift', dayN: 'Day {n}', claim: 'Take it!', claimed: 'Come back tomorrow!', streakInfo: '{n} days in a row: +{p}% coins', mystery: 'Box',
    map: 'Map', settings: 'Settings', sound: 'Sound', music: 'Music', notif: 'Reminders', lang: 'Language', on: 'On', off: 'Off', privacy: 'Privacy', version: 'Version',
    unlocked: 'Level {n} unlocked!', notEnough: 'Not enough coins', bought: 'Thanks! Enjoy!', locked: 'Get 1 star on the level before',
    nStreakKeep: ['🔥 Day {n} is waiting – keep your streak alive!', 'Your slime is hungry again. Day {n} streak?', 'Brainrots spotted in the park 👀 Come eat – day {n}!'],
    nStreakLast: 'Last chance today for your {n}-day streak 🔥', nStreakRisk: 'Your {n}-day streak ends tonight! One quick round saves it 🔥',
    nDaily: ['🎁 Your daily gift is ready!', 'A gift is waiting in Eat a Brainrot 🎁', 'Free coins today – come grab them!'],
    nUpgrade: 'You have coins for a power-up 💪 Grow bigger next round!',
    nBack: ['The brainrots got fat while you were gone 😋', 'New golden brainrots are out there ✨', 'Your slime misses you… and it is starving.'],
    notifAskT: 'Reminders?', notifAskB: 'We can tell you when your daily gift is ready and when your streak is in danger. Never at night.', notifYes: 'Yes please', notifNo: 'Not now',
  },
  sv: {
    you: 'Du', play: 'SPELA', tabBook: 'Boken', tabUp: 'Kraft', tabSkins: 'Slem', tabShop: 'Butik', tabMap: 'Karta',
    level: 'Bana {n}', worlds: ['Parken', 'Stranden', 'Staden', 'Vulkanen'],
    goalStar: 'Nästa: väx till <b>{m} m</b> på bana {n}', goalAll: 'Alla stjärnor! Du är störst av alla brainrotätare.',
    burp: 'RAP!', finalSize: 'Din storlek', home: 'Hem', retry: 'Igen', next: 'Nästa ▶', paused: 'Paus', resume: 'Fortsätt', quit: 'Avsluta rundan', yay: 'Mums!',
    place: ['Etta!', 'Tvåa', 'Trea', 'Fyra', 'Femma', 'Sexa', 'Sjua'],
    newBrainrot: 'NY brainrot!', goldBrainrot: 'GYLLENE!', eaten: '{name} åt upp dig!', bumped: 'Bonk!',
    star: 'STJÄRNA!', go: 'ÄT!', timeLow: '10 sekunder!',
    book: 'Brainrot-boken', bookHint: '{n} av {total} hittade · gyllene ger 5× mynt', unknown: '???', eatenN: 'uppäten {n} ggr',
    upgrades: 'Krafter', upSize: 'Startstorlek', upSizeD: 'Börja större varje runda', upSpeed: 'Fart', upSpeedD: 'Glid snabbare', upGulp: 'Stor mun', upGulpD: 'Sluka på längre håll', upTime: 'Mer tid', upTimeD: '+5 sekunder per runda', max: 'MAX',
    skins: 'Slem', skinNames: { lime: 'Lime', bubble: 'Tuggummi', grape: 'Druva', ocean: 'Hav', lava: 'Lava', night: 'Midnatt', gold: 'Guld', rainbow: 'Regnbåge' },
    skinLvl: 'Bana {n}', skinShop: 'Butik',
    shop: 'Butik', restore: 'Återställ köp', shopNote: 'Engångsköp – inga prenumerationer. Köpen följer ditt Apple-konto.', owned: '✓ Ditt',
    prod: { starter: ['Startpaket', '3 000 mynt + Guldslemmet'], double: ['Dubbla mynt', '2× mynt från varje runda, för alltid'], allSkins: ['Alla slem', 'Lås upp alla slem nu'], coins1: ['Myntmellis', '1 500 mynt'], coins2: ['Myntmiddag', '9 000 mynt'], coins3: ['Myntfest', '22 000 mynt'] },
    tags: { popular: 'Populär', best: 'Mest för pengarna' },
    daily: 'Dagens gåva', dayN: 'Dag {n}', claim: 'Ta den!', claimed: 'Kom tillbaka i morgon!', streakInfo: '{n} dagar i rad: +{p} % mynt', mystery: 'Låda',
    map: 'Karta', settings: 'Inställningar', sound: 'Ljud', music: 'Musik', notif: 'Påminnelser', lang: 'Språk', on: 'På', off: 'Av', privacy: 'Integritet', version: 'Version',
    unlocked: 'Bana {n} upplåst!', notEnough: 'Inte nog med mynt', bought: 'Tack! Smaklig måltid!', locked: 'Ta 1 stjärna på banan innan',
    nStreakKeep: ['🔥 Dag {n} väntar – håll streaken vid liv!', 'Ditt slem är hungrigt igen. Dag {n} i rad?', 'Brainrots har synts i parken 👀 Kom och ät – dag {n}!'],
    nStreakLast: 'Sista chansen i dag för din streak på {n} dagar 🔥', nStreakRisk: 'Din streak på {n} dagar tar slut i kväll! En snabb runda räddar den 🔥',
    nDaily: ['🎁 Dagens gåva är redo!', 'En gåva väntar i Eat a Brainrot 🎁', 'Gratis mynt i dag – kom och hämta!'],
    nUpgrade: 'Du har mynt till en kraft 💪 Väx större nästa runda!',
    nBack: ['Brainrotsen blev tjocka medan du var borta 😋', 'Nya gyllene brainrots är ute ✨', 'Ditt slem saknar dig… och det är jättehungrigt.'],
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
export const num = (n) => n.toLocaleString(lang === 'sv' ? 'sv-SE' : 'en-US');
