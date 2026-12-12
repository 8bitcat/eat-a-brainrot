// Spelets data utan grafik. Delas av game.js (logik, körs även i node) och main.js.
// Alla brainrots är egna påhitt – inga figurer från memen eller andra spel.

// Sällsynthet: vikt på rullbandet och färg på skylten
export const RARITY = {
  common:    { w: 1,       col: '#b8b8c8' },
  rare:      { w: 0.25,    col: '#4fa8ff' },
  epic:      { w: 0.03,    col: '#b06bff' },
  legendary: { w: 0.003,   col: '#ffcf3a' },
  mythic:    { w: 0.0004,  col: '#ff4a5a' },
  cosmic:    { w: 0.00005, col: '#3affd8' },
};

// 42 brainrots i storleksordning (0.3: Carl «gör många många fler brainrot»). Storlek, inkomst och pris räknas fram
// ur platsen i listan, så att stegen blir jämna:
//   r = 0,26 × 1,075^i (m, radie – avgör vem som kan äta vem; startslemmet kan äta de 8 första)
//   inc = 1,42^i ($/s i basen)    price = inc × 25 s × 1,15^i (tomaten tjänar in sig på 25 s, planeten på ~4 h)
const LIST = [
  ['tomato', 'Pomodorino Pulcino', 'common'], ['toast', 'Toastolino Frogetti', 'common'], ['bubble', 'Bolla Pesciolina', 'common'],
  ['snail', 'Sneakerino Lumacone', 'common'], ['sock', 'Calzino Canguro', 'common'], ['cup', 'Cappuccino Ragnetto', 'common'],
  ['bulb', 'Lampadina Lucciola', 'common'], ['slipper', 'Ciabatta Coccinella', 'common'], ['banana', 'Bananello Pinguino', 'common'],
  ['sponge', 'Spugnetto Granchio', 'common'],
  ['cone', 'Conetto Coniglio', 'rare'], ['brocco', 'Brocco Bombastico', 'rare'], ['clock', 'Sveglino Criceto', 'rare'],
  ['drum', 'Tamburino Tok-Tok', 'rare'], ['pizza', 'Pizzone Pipistrello', 'rare'], ['umbrella', 'Ombrello Fenicottero', 'rare'],
  ['teapot', 'Teiera Riccetta', 'rare'], ['donut', 'Ciambella Castoro', 'rare'], ['backpack', 'Zainetto Koala', 'rare'],
  ['giraffe', 'Gelatino Giraffino', 'epic'], ['guitar', 'Chitarrina Volpina', 'epic'], ['scooter', 'Monopattino Maialino', 'epic'],
  ['lion', 'Lavatrice Leoncino', 'epic'], ['bin', 'Bidone Procione', 'epic'], ['board', 'Lavagnetta Lama', 'epic'],
  ['vacuum', 'Aspirino Formichiere', 'epic'], ['pillow', 'Cuscino Panda', 'epic'],
  ['cactus', 'Cactusso Camaleonte', 'legendary'], ['trombone', 'Trombone Tucano', 'legendary'], ['sofa', 'Divano Dinosauro', 'legendary'],
  ['cart', 'Carrellone Rinoceronte', 'legendary'], ['jar', 'Barattolo Medusina', 'legendary'], ['wardrobe', 'Armadione Orsone', 'legendary'],
  ['fridge', 'Frigorifero Gorilla', 'mythic'], ['balloon', 'Mongolfiera Gattona', 'mythic'], ['bus', 'Autobus Balena', 'mythic'],
  ['tractor', 'Trattorone Toro', 'mythic'], ['lighthouse', 'Faro Fenicione', 'mythic'],
  ['tower', 'Torre Tartaruga', 'cosmic'], ['volcano', 'Vulcano Polpo', 'cosmic'], ['castle', 'Castellone Drago', 'cosmic'],
  ['planet', 'Pianeta Mantarossa', 'cosmic'],
];
const nice = (v) => { if (v < 10) return Math.max(1, Math.round(v)); const e = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / e) * e; };
export const CREATURES = LIST.map(([id, name, rar], i) => {
  const inc = nice(Math.pow(1.42, i));
  return { id, name, rar, idx: i, r: +(0.26 * Math.pow(1.075, i)).toFixed(3), inc, price: nice(inc * 25 * Math.pow(1.15, i)) };
});
export const CR = Object.fromEntries(CREATURES.map((c) => [c.id, c]));
export const GOLD = { chance: 0.05, mul: 3 };        // gyllene: 3× pris och inkomst, och växer mer när man äter den

// Storlek: man kan äta det som är mindre än EAT × ens egen storlek. Massa = r².
export const K = {
  START_R: 0.5, EAT: 0.92, EAT_GAIN: 1.0, GOLD_GAIN: 1.5,
  MULT_EXP: 0.5,                 // inkomstfaktor = (r / START_R)^MULT_EXP – att äta gör ALLA brainrots i basen mer värda
  SELL: 0.5,                     // sälj för halva priset
  BELT_SPEED: 2.6, BELT_EVERY: 2.2,
  OFFLINE_MAX: 2 * 3600, OFFLINE_SHARE: 0.5,   // pengar medan man är borta: högst 2 h, halva takten
};
export const incomeMul = (r) => Math.pow(r / K.START_R, K.MULT_EXP);
export const canEat = (r, c) => c.r < r * K.EAT;
export const visR = (r) => Math.min(2.2, 0.4 + r * 0.5);          // hur stor en brainrot ritas
export const visPlayer = (r) => Math.min(2.6, 0.45 + r * 0.5);      // hur stor Chomp ritas

// Kartan: rullbandet längs z i mitten, husen på båda sidor (dörren mot bandet). Hus 0 = spelarens.
export const MAP = { halfX: 34, halfZ: 64, beltHalfW: 2.2, beltZ0: -62, beltZ1: 62 };
export const HOUSE = { w: 11, d: 21, wallH: 2.2 };   // w längs x, d längs z
export const HOUSES = [
  { x: -14, z: 0, side: -1 }, { x: -14, z: -30, side: -1 }, { x: -14, z: 30, side: -1 },
  { x: 14, z: 0, side: 1 }, { x: 14, z: -30, side: 1 }, { x: 14, z: 30, side: 1 },
];
// sockel i husets lokala koordinater: lx = mot bandet (+), lz längs huset. 2 rader × 5.
export const SLOTS = [];
for (const lx of [-3, 1.2]) for (const lz of [-7.6, -3.8, 0, 3.8, 7.6]) SLOTS.push({ lx, lz });
export const SLOT_START = 6;

// Uppgraderingar för pengar
export const UPGRADES = {
  slots: { max: SLOTS.length - SLOT_START, base: 500,  grow: 4.5 },   // +1 sockel
  luck:  { max: 10, base: 800,  grow: 2.6 },                          // bättre brainrots på bandet
  speed: { max: 8,  base: 300,  grow: 2.4 },                          // gå fortare
  mouth: { max: 8,  base: 600,  grow: 2.5 },                          // äta fortare
};
export const upCost = (k, lvl) => { const v = UPGRADES[k].base * Math.pow(UPGRADES[k].grow, lvl); return v > 1000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10; };

export const SKINS = [
  { id: 'lime',   body: 0x9be24f, size: 0 },
  { id: 'bubble', body: 0xff7ab6, size: 1.2 },
  { id: 'grape',  body: 0x9a6bff, size: 2 },
  { id: 'ocean',  body: 0x4fc3ff, size: 3 },
  { id: 'lava',   body: 0xff6a3a, size: 4.5 },
  { id: 'night',  body: 0x3b3a5a, size: 6.5 },
  { id: 'gold',   body: 0xffcf3a, kop: true },
  { id: 'rainbow', body: 0xffffff, kop: true, rainbow: true },
];
export const RIVAL_NAMES = ['Gloop', 'Munchie', 'Slurpo', 'Nomzilla', 'Blobby', 'Gulpo', 'Chompers', 'Yumyum', 'Snackro', 'Mr. Belly'];
export const RIVAL_COLORS = [0xff7ab6, 0x9a6bff, 0x4fc3ff, 0xffa23a, 0xff5a6a, 0x3ae0c0];
export const HOUSE_COLORS = [0x9be24f, 0xff7ab6, 0x9a6bff, 0x4fc3ff, 0xffa23a, 0xff5a6a];
