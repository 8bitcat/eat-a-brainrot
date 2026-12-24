// Spelets data utan grafik. Delas av game.js (logik, körs även i node) och main.js.
// Brainrots: de kända memefigurerna (ingen upphovsrätt, Carl 2026-12-12) och våra egna påhitt. Inget från andra spel.
// Memes med varumärkesansökningar eller rättighetsanspråk (Tung Tung Sahur-familjen, Tralalero, Ballerina Cappuccina,
// Boneca Ambalabu, Cappuccino Assassino, Brr Brr Patapim) och Tim Cheese (från spelet Steal a Brainrot) ritades om till egna figurer 2026-12-13 (Apple 2.3.10/5.2, Carl).

// Sällsynthet: vikt på rullbandet och färg på skylten
export const RARITY = {
  common:    { w: 1,       col: '#b8b8c8' },
  rare:      { w: 0.25,    col: '#4fa8ff' },
  epic:      { w: 0.03,    col: '#b06bff' },
  legendary: { w: 0.003,   col: '#ffcf3a' },
  mythic:    { w: 0.0004,  col: '#ff4a5a' },
  cosmic:    { w: 0.00005, col: '#3affd8' },
  galactic:  { w: 0.000008, col: '#ff5ad8' },   // 1.1: bara på Månbasen
  infinite:  { w: 0.000001, col: '#fff6a8' },
};
export const RAR_ORDER = ['common', 'rare', 'epic', 'legendary', 'mythic', 'cosmic', 'galactic', 'infinite'];

// 83 brainrots (2026-12-13: +14 riktiga TikTok-memes, Carl «det ska finnas många fler») i storleks- och sällsynthetsordning, de mest kända memesen högst upp (Carl: «lägg dem i sällsynt ordning»): de riktiga brainrot-memen (0.4, Carl: «brainrot är allas») och våra egna (0.3).
// Storlek, inkomst och pris räknas fram ur platsen i listan, så att stegen blir jämna. Exponenten skalas med
// K_STEG = 41/82 så att den största är lika stor, dyr och långt bort som när listan var 42 lång:
//   r = 0,26 × 1,075^(i·K_STEG) (m, radie – avgör vem som kan äta vem)
//   inc = 1,42^(i·K_STEG) ($/s i basen)    price = pris(inc, e), se PRIS nedan
const LIST = [
  ['eraser', 'Gomma Bruchina', 'common'], ['tomato', 'Pomodorino Pulcino', 'common'], ['trippi', 'Trippi Troppi', 'common'],
  ['toast', 'Toastolino Frogetti', 'common'], ['bubble', 'Bolla Pesciolina', 'common'], ['blueberry', 'Blueberrinni Octopussini', 'common'],
  ['snail', 'Sneakerino Lumacone', 'common'], ['sock', 'Calzino Canguro', 'common'], ['burbaloni', 'Burbaloni Luliloli', 'common'],
  ['cup', 'Cappuccino Ragnetto', 'common'], ['bulb', 'Lampadina Lucciola', 'common'], ['bananita', 'Bananita Dolfinita', 'common'],
  ['slipper', 'Ciabatta Coccinella', 'common'], ['spijuniro', 'Spijuniro Golubiro', 'common'], ['banana', 'Bananello Pinguino', 'common'],
  ['sponge', 'Spugnetto Granchio', 'common'],
  ['tric', 'Tric Trac Baraboom', 'common'], ['bobrini', 'Bobrini Cocosini', 'common'], ['barontin', 'Barontin Baronto', 'common'],
  ['wateringcan', 'Annaffiatoio Anatra', 'rare'], ['cone', 'Conetto Coniglio', 'rare'], ['svinino', 'Svinino Bombondino', 'rare'],
  ['brocco', 'Brocco Bombastico', 'rare'], ['clock', 'Sveglino Criceto', 'rare'], ['chimpanzini', 'Chimpanzini Bananini', 'rare'],
  ['drum', 'Tamburino Tok-Tok', 'rare'], ['pizza', 'Pizzone Pipistrello', 'rare'], ['brush', 'Pennello Puzzola', 'rare'],
  ['umbrella', 'Ombrello Fenicottero', 'rare'], ['candle', 'Candela Cigno', 'rare'], ['teapot', 'Teiera Riccetta', 'rare'],
  ['dice', 'Dado Dalmata', 'rare'], ['donut', 'Ciambella Castoro', 'rare'], ['backpack', 'Zainetto Koala', 'rare'],
  ['frulli', 'Frulli Frulla', 'rare'], ['graipussi', 'Graipussi Medussi', 'rare'], ['capuchini', 'Chimpanzini Capuchini', 'rare'], ['rhino', 'Rhino Toasterino', 'rare'],
  ['trulimero', 'Trulimero Trulicina', 'epic'], ['giraffe', 'Gelatino Giraffino', 'epic'], ['guitar', 'Chitarrina Volpina', 'epic'],
  ['bobritto', 'Bobritto Bandito', 'epic'], ['scooter', 'Monopattino Maialino', 'epic'], ['lantern', 'Lanterna Lemure', 'epic'],
  ['lion', 'Lavatrice Leoncino', 'epic'], ['glorbo', 'Glorbo Fruttodrillo', 'epic'], ['bin', 'Bidone Procione', 'epic'],
  ['orangutini', 'Orangutini Ananassini', 'epic'], ['board', 'Lavagnetta Lama', 'epic'], ['vacuum', 'Aspirino Formichiere', 'epic'],
  ['cacto', 'Il Cacto Hipopotamo', 'epic'], ['pillow', 'Cuscino Panda', 'epic'],
  ['zibra', 'Zibra Zubra Zibralini', 'epic'], ['talpa', 'Talpa di Ferro', 'epic'], ['tigroligre', 'Tigroligre Frutonni', 'epic'],
  ['lirili', 'Lirilì Larilà', 'legendary'], ['cactus', 'Cactusso Camaleonte', 'legendary'], ['trombone', 'Trombone Tucano', 'legendary'],
  ['cocofanto', 'Cocofanto Elefanto', 'legendary'], ['sofa', 'Divano Dinosauro', 'legendary'], ['cart', 'Carrellone Rinoceronte', 'legendary'],
  ['bicus', 'Brri Brri Bicus Dicus Bombicus', 'legendary'], ['jar', 'Barattolo Medusina', 'legendary'], ['gusini', 'Bombombini Gusini', 'legendary'],
  ['wardrobe', 'Armadione Orsone', 'legendary'],
  ['tigrrullini', 'Tigrrullini Watermellini', 'legendary'], ['gorillo', 'Gorillo Watermellondrillo', 'legendary'], ['tracoto', 'Tracotocutulo', 'legendary'],
  ['fridge', 'Frigorifero Gorilla', 'mythic'], ['balloon', 'Mongolfiera Gattona', 'mythic'], ['frigo', 'Frigo Camelo', 'mythic'],
  ['bus', 'Autobus Balena', 'mythic'], ['tractor', 'Trattorone Toro', 'mythic'], ['trafficlight', 'Semaforo Suricato', 'mythic'],
  ['lighthouse', 'Faro Fenicione', 'mythic'],
  ['girafa', 'Girafa Celestre', 'mythic'],
  ['tower', 'Torre Tartaruga', 'cosmic'], ['volcano', 'Vulcano Polpo', 'cosmic'], ['castle', 'Castellone Drago', 'cosmic'],
  ['submarine', 'Sottomarino Narvalo', 'cosmic'], ['bombardiro', 'Bombardiro Crocodilo', 'cosmic'], ['planet', 'Pianeta Mantarossa', 'cosmic'],
  ['vaca', 'La Vaca Saturno Saturnita', 'cosmic'],
];
const K_STEG = 41 / 82;
// Priset i sekunder av figurens egen inkomst (balansen 2026-12-23). Till och med PRIS.start är det som förut, så att de första
// minuterna inte blir långsammare. Sedan växer det fortare till PRIS.brant och därefter lugnare: storleken räcker i tre veckor.
const PRIS = { start: 5, upp: 1.4, brant: 17, sen: 1.085 };
const prisGammal = (inc, e) => inc * 25 * Math.pow(1.15, e);
// aldrig under det gamla priset: den som har en jättestor figur ska få lika mycket när den säljs
const pris = (inc, e) => Math.max(prisGammal(inc, e), prisGammal(inc, Math.min(e, PRIS.start)) * Math.pow(PRIS.upp, Math.max(0, Math.min(e, PRIS.brant) - PRIS.start)) * Math.pow(PRIS.sen, Math.max(0, e - PRIS.brant)));
// priset före balansen: bara för att räkna om pengarna i äldre sparfiler (save.js)
export const prisFore = (c) => nice(prisGammal(c.inc, c.e));
const nice = (v) => { if (v < 10) return Math.max(1, Math.round(v)); const e = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / e) * e; };
let lastInc = 0;   // varje steg ska tjäna minst $1/s mer än förra, annars blir de minsta likadana
const W1 = LIST.map(([id, name, rar], i) => {
  const e = i * K_STEG, inc = lastInc = Math.max(nice(Math.pow(1.42, e)), lastInc + 1);
  return { id, name, rar, w: 1, idx: i, e, r: +(0.26 * Math.pow(1.075, e)).toFixed(3), inc, price: nice(pris(inc, e)) };
});
// 1.1 Månbasen (värld 2): 26 rymd-brainrots. Samma formler, men platsen i stegen (vi) står uttryckligen: de minsta ligger
// mitt bland de episka på Ängen och de största långt bortom de kosmiska, så att utbyggnaden gör spelet längre.
const LIST2 = [
  ['rocket', 'Razzetto Riccio', 'epic', 44], ['helmet', 'Caschetto Criceto', 'epic', 47], ['satellite', 'Satellino Pipistrello', 'epic', 50], ['meteor', 'Meteorino Marmotta', 'epic', 53],
  ['ufo', 'Discovolo Ranocchio', 'legendary', 57], ['telescope', 'Telescopio Struzzo', 'legendary', 60], ['spacesuit', 'Tutaspazio Tricheco', 'legendary', 63], ['rover', 'Roverino Armadillo', 'legendary', 65], ['comet', 'Cometa Scoiattolo', 'legendary', 67],
  ['moonowl', 'Lunetta Gufetta', 'mythic', 70], ['station', 'Stazione Granchione', 'mythic', 72], ['alien', 'Alieno Gamberetto', 'mythic', 74], ['dish', 'Parabola Pavone', 'mythic', 76], ['blackhole', 'Buconero Bassotto', 'mythic', 78],
  ['ringshark', 'Anellino Squalo', 'cosmic', 81], ['starfish', 'Cadentina Stellamarina', 'cosmic', 84], ['mech', 'Robottone Orsacchiotto', 'cosmic', 87], ['nebula', 'Nebulosa Farfallona', 'cosmic', 90], ['seahorse', 'Missilone Ippocampo', 'cosmic', 93],
  ['sun', 'Solone Istrice', 'galactic', 97], ['galaxy', 'Galassia Chiocciola', 'galactic', 101], ['mothership', 'Astronave Cicala', 'galactic', 105], ['quasar', 'Quasarone Axolotto', 'galactic', 109],
  ['dodoegg', 'Uovone Dodo', 'infinite', 114], ['moonking', 'Re Lunare Ermellino', 'infinite', 119], ['infinity', 'Infinito Serpentone', 'infinite', 124],
];
const W2 = LIST2.map(([id, name, rar, vi], i) => {
  const e = vi * K_STEG, inc = nice(Math.pow(1.42, e));
  return { id, name, rar, w: 2, idx: LIST.length + i, e, r: +(0.26 * Math.pow(1.075, e)).toFixed(3), inc, price: nice(pris(inc, e)) };
});
// alla i storleksordning (nästa mål, «nu kan du äta», billigast först); POOL = det som åker på bandet i varje värld
export const CREATURES = [...W1, ...W2].sort((a, b) => a.r - b.r || a.w - b.w);
export const CR = Object.fromEntries(CREATURES.map((c) => [c.id, c]));
export const POOL = { 1: W1, 2: W2 };

// Världarna (1.1): Ängen och Månbasen. Månbasen öppnar när slemmet är 3 m (eller med Rymdpaketet). Basen följer med:
// samma socklar och samma brainrots, bara bandet, rivalerna och omgivningen byts.
export const WORLDS = { 1: { gate: 0 }, 2: { gate: 3.0 } };

// Samlingar (1.1): alla brainrots av en sällsynthet i en värld. En komplett samling ger pengar (minuter av inkomsten)
// och +2 % inkomst för alltid; en hel värld +5 % och en hatt. Allt räknas ur boken (köpt eller uppäten).
const COLL_MIN = { common: 10, rare: 20, epic: 30, legendary: 45, mythic: 60, cosmic: 90, galactic: 120, infinite: 180 };
const COLL_HAT = { 'w1-common': 'party', 'w1-rare': 'propeller', 'w1-epic': 'chef', 'w1-all': 'crown', 'w2-epic': 'ufo', 'w2-all': 'halo' };
export const COLLECTIONS = [];
for (const w of [1, 2]) {
  for (const rar of RAR_ORDER) {
    const ids = POOL[w].filter((c) => c.rar === rar).map((c) => c.id);
    if (ids.length) COLLECTIONS.push({ id: `w${w}-${rar}`, w, rar, ids, min: COLL_MIN[rar], bonus: 0.02, hat: COLL_HAT[`w${w}-${rar}`] });
  }
  COLLECTIONS.push({ id: `w${w}-all`, w, rar: 'all', ids: POOL[w].map((c) => c.id), min: 240, bonus: 0.05, hat: COLL_HAT[`w${w}-all`] });
}

// Uppdrag (1.1): stegvisa mål med en belöning i minuter av inkomsten. Samma id:n är prestationer i Game Center
// (js/gamecenter.js, app/tools/asc-gamecenter.mjs) – byt aldrig namn på dem.
// eat1200, book70 och streak10 (2026-12-24) finns inte i Game Center: utan gc.
export const MISSIONS = [
  { id: 'eat10', k: 'eaten', n: 10, min: 10, gc: 10 }, { id: 'eat50', k: 'eaten', n: 50, min: 20, gc: 20 }, { id: 'eat250', k: 'eaten', n: 250, min: 45, gc: 40 }, { id: 'eat1000', k: 'eaten', n: 1000, min: 90, gc: 80 }, { id: 'eat1200', k: 'eaten', n: 1200, min: 60 },
  { id: 'buy25', k: 'bought', n: 25, min: 10, gc: 10 }, { id: 'buy150', k: 'bought', n: 150, min: 30, gc: 30 }, { id: 'buy600', k: 'bought', n: 600, min: 60, gc: 60 },
  { id: 'book25', k: 'book', n: 25, min: 15, gc: 20 }, { id: 'book60', k: 'book', n: 60, min: 30, gc: 40 }, { id: 'book70', k: 'book', n: 70, min: 30 }, { id: 'book83', k: 'book', n: 83, min: 60, gc: 60 }, { id: 'book109', k: 'book', n: 109, min: 180, gc: 100 },
  { id: 'size5', k: 'size', n: 5, min: 15, gc: 20 }, { id: 'size10', k: 'size', n: 10, min: 30, gc: 40 }, { id: 'size20', k: 'size', n: 20, min: 60, gc: 60 }, { id: 'size40', k: 'size', n: 40, min: 120, gc: 100 },
  { id: 'moon', k: 'moon', n: 1, min: 20, gc: 30 }, { id: 'gold10', k: 'gold', n: 10, min: 20, gc: 30 },
  { id: 'coll1', k: 'coll', n: 1, min: 15, gc: 20 }, { id: 'coll6', k: 'coll', n: 6, min: 60, gc: 50 }, { id: 'coll14', k: 'coll', n: 14, min: 180, gc: 100 },
  { id: 'streak7', k: 'streak', n: 7, min: 30, gc: 30 }, { id: 'streak10', k: 'streak', n: 10, min: 30 },
];

// Händelsen som lanserar Månbasen (bonus 11, In-App Event i App Store): en rymdgåva om dagen och dagens uppdrag
// (ät 5 brainrots), och gyllene brainrots dubbelt så ofta på Månbasen. Datum i lokal tid.
export const EVENT = { id: 'moonlaunch', start: '2026-12-19', end: '2027-01-04', eatGoal: 5, giftMin: 30, goalMin: 20 };
// Gamla id:n (memes med varumärkesanspråk, före 2026-12-13) → nya. Sparfiler och vänners data översätts med nyId().
export const RENAMED = { tungtung: 'trafficlight', tralalero: 'submarine', ballerina: 'candle', boneca: 'wateringcan', assassino: 'brush', patapim: 'lantern', tata: 'dice', tim: 'eraser' };
export const nyId = (t) => RENAMED[t] || t;

export const GOLD = { chance: 0.05, mul: 3 };        // gyllene: 3× pris och inkomst, och växer mer när man äter den

// Storlek: man kan äta det som är mindre än EAT × ens egen storlek. Massa = r².
export const K = {
  START_R: 0.5, EAT: 0.92, EAT_GAIN: 1.0, GOLD_GAIN: 1.5,
  MULT_EXP: 0.5,                 // inkomstfaktor = (r / START_R)^MULT_EXP – att äta gör ALLA brainrots i basen mer värda
  SELL: 0.5,                     // sälj för halva priset
  BELT_SPEED: 2.6, BELT_EVERY: 2.2,
  OFFLINE_MAX: 2 * 3600, OFFLINE_SHARE: 0.1,   // pengar medan man är borta: högst 2 h, en tiondel av takten (= 12 min inkomst, balansen 2026-12-23)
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
  // steg = så många nivåer fanns före balansen (samma priser); nivåerna efter dem växer med sen, så att krafterna räcker i tre veckor.
  // 2026-12-24: fler och billigare steg efter steg (sen 5 → 1,55/1,7), så att det är kortare mellan köpen. Ingen nivå är dyrare än förut.
  luck:  { max: 32, base: 800,  grow: 2.6, steg: 10, sen: 1.55 },        // bättre brainrots på bandet
  speed: { max: 18, base: 200,  grow: 2.4, steg: 8,  sen: 1.7 },        // gå fortare
  mouth: { max: 30, base: 600,  grow: 2.5, steg: 8,  sen: 1.55 },        // äta fortare
};
// farten: 0,7 per nivå som förut, nivå 9–12 0,3 och resten 0,15 så att figuren går att styra
export const fartPlus = (lv) => Math.min(lv, 8) * 0.7 + Math.max(0, Math.min(lv, 12) - 8) * 0.3 + Math.max(0, lv - 12) * 0.15;
export const upCost = (k, lvl) => { const U = UPGRADES[k], steg = U.steg ?? U.max, v = U.base * Math.pow(U.grow, Math.min(lvl, steg)) * Math.pow(U.sen || 1, Math.max(0, lvl - steg)); return v > 1000 ? Math.round(v / 100) * 100 : Math.round(v / 10) * 10; };

export const SKINS = [
  { id: 'lime',   body: 0x9be24f, size: 0 },
  { id: 'bubble', body: 0xff7ab6, size: 1.2 },
  { id: 'grape',  body: 0x9a6bff, size: 2 },
  { id: 'ocean',  body: 0x4fc3ff, size: 3 },
  { id: 'lava',   body: 0xff6a3a, size: 4.5 },
  { id: 'night',  body: 0x3b3a5a, size: 6.5 },
  { id: 'gold',   body: 0xffcf3a, kop: true },
  { id: 'rainbow', body: 0xffffff, kop: true, rainbow: true },
  // 1.1 Månbasen: två låses upp av storleken, två finns i Rymdpaketet (ingår inte i «Alla slem», som såldes före 1.1)
  { id: 'moon',   body: 0xc9c4e8, size: 12, nytt: true },
  { id: 'nebula', body: 0xc05aff, size: 24, nytt: true },
  { id: 'comet',  body: 0x5af0ff, kop: true, pack: 'spacePack', nytt: true },
  { id: 'galaxy', body: 0x6a4aff, kop: true, pack: 'spacePack', galaxy: true, nytt: true },
  // 1.2: Neonslemmet följer med slempasset
  { id: 'neon', body: 0x39ff9a, kop: true, pass: true, nytt: true },
  // 1.2: Stora smällen ger Smällslemmet
  { id: 'boom', body: 0xff4f6a, prest: 1, nytt: true },
];
// Hattar (1.1, kosmetika): belöningar för samlingar, Månbasen och Rymdpaketet
export const HATS = [
  { id: 'none' },
  { id: 'antenna', how: 'moon' },             // första resan till Månbasen
  { id: 'party', how: 'coll', coll: 'w1-common' },
  { id: 'propeller', how: 'coll', coll: 'w1-rare' },
  { id: 'chef', how: 'coll', coll: 'w1-epic' },
  { id: 'ufo', how: 'coll', coll: 'w2-epic' },
  { id: 'crown', how: 'coll', coll: 'w1-all' },
  { id: 'halo', how: 'coll', coll: 'w2-all' },
  { id: 'rocket', how: 'kop', kop: 'spacePack' },
];
export const RIVAL_NAMES = ['Gloop', 'Munchie', 'Slurpo', 'Nomzilla', 'Blobby', 'Gulpo', 'Chompers', 'Yumyum', 'Snackro', 'Mr. Belly'];
export const RIVAL_COLORS = [0xff7ab6, 0x9a6bff, 0x4fc3ff, 0xffa23a, 0xff5a6a, 0x3ae0c0];
export const HOUSE_COLORS = [0x9be24f, 0xff7ab6, 0x9a6bff, 0x4fc3ff, 0xffa23a, 0xff5a6a];
