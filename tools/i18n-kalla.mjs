// Skriver tools/i18n/kalla.json: alla engelska texter som ska översättas (spelet, butiken, köpen, push, Game Center,
// händelsen) i ett och samma paket, plus svenskan för sammanhang. node tools/i18n-kalla.mjs
import fs from 'node:fs';
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const { TEXTS } = await import('../js/i18n.js');
const md = fs.readFileSync('app/appstore-en.md', 'utf8').replace(/\r\n/g, '\n');
const blk = (r) => (md.match(new RegExp(`\\*\\*${r}\\*\\*[^\\n]*\\n\`\`\`\\n([\\s\\S]*?)\\n\`\`\``)) || [])[1];
const iap = (await import('./i18n/iap-en.mjs')).default;
const ut = {
  _om: 'Engelska källtexter för Eat a Brainrot 1.1. Översätt värdena, aldrig nycklarna, {platshållare}, emoji eller brainrot-namn (italienska egennamn som Razzetto Riccio).',
  game: TEXTS.en, gameSv: TEXTS.sv,
  store: { subtitle: blk('Subtitle'), promo: blk('Promotional Text'), description: blk('Description'), whatsNew: blk("What's New"), keywords: blk('Keywords') },
  iap,
  push: { van: '{n} added you as a friend 🧠', inne: '{n} is playing Eat a Brainrot right now – come trade brainrots! 🔁', bud: '{n} wants to trade their {a} for your {b} 🔁', present: '{n} gave you {a}! 🎁', ja: '{n} said yes! {b} is on its way to your base 🎉', nej: '{n} said no – {a} is going back to your base' },
  gc: JSON.parse(fs.readFileSync('app/store/gc/en-US.json', 'utf8')),
  event: JSON.parse(fs.readFileSync('app/store/handelse/en-US.json', 'utf8')),
};
fs.writeFileSync('tools/i18n/kalla.json', JSON.stringify(ut, null, 1));
console.log('tools/i18n/kalla.json', (JSON.stringify(ut).length / 1024).toFixed(0), 'kB');
