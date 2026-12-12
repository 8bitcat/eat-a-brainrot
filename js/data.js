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

// r = storlek (radie, m) – avgör vem som kan äta vem. price = pris på bandet, inc = pengar per sekund i basen.
// Priset = inc × 25 s × 1.3^nivå: dyrare brainrots tar längre tid att tjäna in (toast 25 s … vulkan ~13 min).
export const CREATURES = [
  { id: 'toast',   name: 'Toastolino Frogetti',  r: 0.30, rar: 'common',    price: 25,       inc: 1 },
  { id: 'snail',   name: 'Sneakerino Lumacone',  r: 0.38, rar: 'common',    price: 65,       inc: 2 },
  { id: 'cup',     name: 'Cappuccino Ragnetto',  r: 0.46, rar: 'common',    price: 170,      inc: 4 },
  { id: 'banana',  name: 'Bananello Pinguino',   r: 0.56, rar: 'rare',      price: 490,      inc: 9 },
  { id: 'brocco',  name: 'Brocco Bombastico',    r: 0.70, rar: 'rare',      price: 1400,     inc: 20 },
  { id: 'pizza',   name: 'Pizzone Pipistrello',  r: 0.86, rar: 'rare',      price: 4200,     inc: 45 },
  { id: 'giraffe', name: 'Gelatino Giraffino',   r: 1.06, rar: 'epic',      price: 13000,     inc: 110 },
  { id: 'lion',    name: 'Lavatrice Leoncino',   r: 1.32, rar: 'epic',      price: 41000,    inc: 260 },
  { id: 'cactus',  name: 'Cactusso Elefanto',    r: 1.62, rar: 'legendary', price: 130000,    inc: 650 },
  { id: 'sofa',    name: 'Divano Dinosauro',     r: 2.00, rar: 'legendary', price: 420000,   inc: 1600 },
  { id: 'fridge',  name: 'Frigorifero Gorilla',  r: 2.50, rar: 'mythic',    price: 1600000,   inc: 4500 },
  { id: 'bus',     name: 'Autobus Balena',       r: 3.20, rar: 'mythic',    price: 5400000,  inc: 12000 },
  { id: 'tower',   name: 'Torre Tartaruga',      r: 4.00, rar: 'cosmic',    price: 22000000,  inc: 38000 },
  { id: 'volcano', name: 'Vulcano Polpo',        r: 5.20, rar: 'cosmic',    price: 98000000, inc: 130000 },
];
// Priset räknas om: inc × 25 s × PRICE_GROW^nivå, avrundat till två siffror (toast 25 s … vulkan ~40 min att tjäna in)
export const PRICE_GROW = 1.42;
const nice = (v) => { const e = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.round(v / e) * e; };
CREATURES.forEach((c, i) => { c.idx = i; c.price = nice(c.inc * 25 * Math.pow(PRICE_GROW, i)); });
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
