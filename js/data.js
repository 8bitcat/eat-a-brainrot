// Spelets data utan grafik: brainrots, saker i världen, banor och uppgraderingar.
// Delas av game.js (ren logik, körs även i node för balansprov) och models.js/main.js.
// Alla brainrots är egna påhitt – inga figurer från memen eller andra spel.
import { STARS } from './stars.js';

// r = fotavtryckets radie i meter, spd = fart (m/s), beh = beteende:
//   wander (strövar), flee (springer från den som kan äta den), fly (svävar), bully (knuffar mindre slem)
export const CREATURES = [
  { id: 'toast',   name: 'Toastolino Frogetti',  r: 0.30, spd: 2.4, beh: 'flee' },
  { id: 'snail',   name: 'Sneakerino Lumacone',  r: 0.38, spd: 0.9, beh: 'wander' },
  { id: 'cup',     name: 'Cappuccino Ragnetto',  r: 0.46, spd: 2.8, beh: 'flee' },
  { id: 'banana',  name: 'Bananello Pinguino',   r: 0.56, spd: 1.6, beh: 'wander' },
  { id: 'brocco',  name: 'Brocco Bombastico',    r: 0.70, spd: 1.9, beh: 'bully' },
  { id: 'pizza',   name: 'Pizzone Pipistrello',  r: 0.86, spd: 3.0, beh: 'fly' },
  { id: 'giraffe', name: 'Gelatino Giraffino',   r: 1.06, spd: 2.2, beh: 'wander' },
  { id: 'lion',    name: 'Lavatrice Leoncino',   r: 1.32, spd: 2.6, beh: 'bully' },
  { id: 'cactus',  name: 'Cactusso Elefanto',    r: 1.62, spd: 1.5, beh: 'wander' },
  { id: 'sofa',    name: 'Divano Dinosauro',     r: 2.00, spd: 2.4, beh: 'flee' },
  { id: 'fridge',  name: 'Frigorifero Gorilla',  r: 2.50, spd: 2.7, beh: 'bully' },
  { id: 'bus',     name: 'Autobus Balena',       r: 3.20, spd: 3.2, beh: 'wander' },
  { id: 'tower',   name: 'Torre Tartaruga',      r: 4.00, spd: 1.0, beh: 'wander' },
  { id: 'volcano', name: 'Vulcano Polpo',        r: 5.20, spd: 1.8, beh: 'bully' },
];
CREATURES.forEach((c, i) => { c.idx = i; });
export const CR = Object.fromEntries(CREATURES.map((c) => [c.id, c]));

// Saker i världen – står still och kan ätas när man är stor nog
export const PROPS = [
  { id: 'flower',   r: 0.18 },
  { id: 'cone',     r: 0.22 },
  { id: 'trash',    r: 0.32 },
  { id: 'bench',    r: 0.55 },
  { id: 'bush',     r: 0.62 },
  { id: 'tree',     r: 0.95 },
  { id: 'kiosk',    r: 1.35 },
  { id: 'car',      r: 1.70 },
  { id: 'fountain', r: 2.40 },
  { id: 'house',    r: 3.60 },
  { id: 'tower',    r: 5.00 },
];
PROPS.forEach((p, i) => { p.idx = i; });
export const PR = Object.fromEntries(PROPS.map((p) => [p.id, p]));

export const WORLDS = [
  { id: 'park',    ground: 0x7fd45b, ground2: 0x6cc04c, sky: 0xbfe9ff, edge: 0x4fb3e8 },
  { id: 'beach',   ground: 0xf3d98b, ground2: 0xe9c873, sky: 0xffe2c4, edge: 0x2fb7d6 },
  { id: 'city',    ground: 0xa9a9c7, ground2: 0x9898b8, sky: 0xd6c8ff, edge: 0x5b5b86 },
  { id: 'volcano', ground: 0x7a5a6a, ground2: 0x6a4a5a, sky: 0xff9e7a, edge: 0xff5a2a },
];
export const LEVELS_PER_WORLD = 6;
export const LEVEL_COUNT = WORLDS.length * LEVELS_PER_WORLD;

// Banan avgör allt: storlek på arenan, tid, rivaler och stjärnmål (slutstorlek i meter = 2·r)
export function levelDef(n) {
  const w = Math.min(WORLDS.length - 1, Math.floor((n - 1) / LEVELS_PER_WORLD));
  const k = 1 + (n - 1) * 0.09;
  return {
    n, world: w,
    dur: Math.min(150, 90 + (n - 1) * 3),
    R: 30 + Math.min(60, n * 2.5),
    rivals: Math.min(6, 2 + Math.floor(n / 3)),
    skill: Math.min(1, 0.35 + n * 0.03),
    maxIdx: Math.min(13, 5 + n),
    maxProp: Math.min(10, 5 + Math.ceil(n / 2)),   // största saken i världen (PROPS-index)                    // största brainroten som dyker upp (CREATURES-index)            // rivalernas skärpa 0–1
    rivalStart: 0.42 + Math.min(0.5, n * 0.02),
    stars: STARS[n - 1] || [2.2, 3.4, 5.0].map((m) => +(m * k).toFixed(1)),   // meter (js/stars.js från tools/calibrate.mjs)
  };
}

// Uppgraderingar för mynt (nivå 0–10)
export const UPGRADES = {
  size:  { icon: 'size',  max: 10, base: 120, grow: 1.55 },   // startstorlek +8 %/nivå
  speed: { icon: 'speed', max: 10, base: 100, grow: 1.5 },    // fart +5 %/nivå
  gulp:  { icon: 'gulp',  max: 10, base: 150, grow: 1.6 },    // gap: äter på längre håll
  time:  { icon: 'time',  max: 10, base: 200, grow: 1.6 },    // +5 s per runda
};
export const upCost = (k, lvl) => Math.round(UPGRADES[k].base * Math.pow(UPGRADES[k].grow, lvl) / 10) * 10;

// Slem-skins: färg på kroppen, låses upp av banor (lvl) eller köp (kop)
export const SKINS = [
  { id: 'lime',   body: 0x9be24f, lvl: 1 },
  { id: 'bubble', body: 0xff7ab6, lvl: 3 },
  { id: 'grape',  body: 0x9a6bff, lvl: 6 },
  { id: 'ocean',  body: 0x4fc3ff, lvl: 9 },
  { id: 'lava',   body: 0xff6a3a, lvl: 13 },
  { id: 'night',  body: 0x3b3a5a, lvl: 18 },
  { id: 'gold',   body: 0xffcf3a, kop: true },
  { id: 'rainbow', body: 0xffffff, kop: true, rainbow: true },
];
export const RIVAL_NAMES = ['Gloop', 'Munchie', 'Slurpo', 'Nomzilla', 'Blobby', 'Gulpo', 'Chompers', 'Yumyum', 'Snackro', 'Mr. Belly'];
export const RIVAL_COLORS = [0xff7ab6, 0x9a6bff, 0x4fc3ff, 0xffa23a, 0xff5a6a, 0x3ae0c0, 0xd0ff3a, 0xb07a4a];
