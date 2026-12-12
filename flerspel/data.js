// «Fler spel från 8bitcat» (rutan i inställningarna, js/main.js): de andra apparna med sina namn i App Store
// (itunes.apple.com/lookup, country=us och se, 2026-12-12) och ikonerna härbredvid (artworkUrl512, nedskalade till
// 144 px), så att rutan fungerar utan nät. Eat a Brainrot själv visas aldrig, CAP (kundapp) aldrig.
// Jupiter Incident visas som Lite (gratis). Pixelskolan och Elprisprognos bara på svenska.
// Nya appar när de är ute: Backstreet Racing 6845650949, Santa Surfer 6846173985, Console Empire 6839358453,
// 2011 Saturn Incident 6845260554, Nap Maximizer 6845998913 – ikon: samma lookup, 144 px jpg i den här mappen.
export const FLERSPEL = [
  { id: '6818844405', namn: { en: 'Pixelcity: Life Sim', sv: 'Pixelcity: Familj & husdjur' } },
  { id: '6845627013', namn: { en: 'Kurvkungen' } },
  { id: '6844266864', namn: { en: 'Add & Conquer' } },
  { id: '6845551031', namn: { en: 'Survive the Sea' } },
  { id: '6843512242', namn: { en: 'Last Fire: Survive the Night' } },
  { id: '6843474604', namn: { en: 'Moon Dust Inc' } },
  { id: '6839119728', namn: { en: 'Smartphone Empire: Tycoon', sv: 'Mobilfabriken: Tycoon' } },
  { id: '6840295031', namn: { en: 'Imperium: Laws & Nations', sv: 'Imperium: Lagar & Nationer' } },
  { id: '6843678986', namn: { en: '2011 Jupiter Incident Lite' } },
  { id: '6841989640', namn: { en: 'Momiji: Learn Japanese', sv: 'Momiji: Lär dig japanska' } },
  { id: '6840662887', namn: { en: 'Strength Stretching' } },
  { id: '6821125548', namn: { sv: 'Pixelskolan: Matte & läxor' }, bara: 'sv' },
  { id: '6842198520', namn: { sv: 'Elprisprognos: Elpris idag' }, bara: 'sv' },
];
export const butikLank = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=eatabrainrot-flerspel&mt=8`;
export const flerSpel = (lang) => FLERSPEL.filter((a) => a.id !== '6846432826' && (!a.bara || a.bara === lang))
  .map((a) => ({ id: a.id, namn: a.namn[lang] || a.namn.en || Object.values(a.namn)[0], lank: butikLank(a.id), ikon: `flerspel/${a.id}.jpg` }));
