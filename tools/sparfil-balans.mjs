// Prov: sparfiler från före balansen 2026-12-23 förlorar inget. node tools/sparfil-balans.mjs <gammal js-mapp> <sparfiler.json …>
// sparfiler.json = [[dag, pass, "<save2-json>"], …] gjorda med den gamla koden. Jämför gammal och ny kod på samma sparfil.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [gammal, ...filer] = process.argv.slice(2), KEY = 'eatabrainrot.save2', ny = path.resolve('js'); let mem = {}, n = 0, fel = 0;
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const las = async (rot, s, f) => { mem = { [KEY]: s }; const u = (x) => pathToFileURL(path.join(rot, x)).href; const D = await import(u('data.js')), S = await import(u('save.js') + '?' + f), G = await import(u('game.js')); return { D, S, G, s: S.save }; };
const fall = filer.flatMap((f) => JSON.parse(fs.readFileSync(f, 'utf8')).map(([d, p, s]) => [`${path.basename(f)} dag ${d} pass ${p}`, s]));
// tomma och udda sparfiler
fall.push(['1.0 utan nya fält', JSON.stringify({ money: 900, r: 0.9, base: { slots: [{ t: 'toast', g: 0, acc: 3 }], open: 6 }, up: { luck: 1, speed: 2, mouth: 0 }, dex: { tim: { n: 2, eaten: 1, gold: 0 } }, tut: 3, streak: { n: 4, last: '2026-12-22', best: 4 } })]);
fall.push(['allt fullt', JSON.stringify({ money: 1e15, r: 40, rBest: 60, base: { slots: Array(10).fill({ t: 'infinity', g: 1, acc: 1e6 }), open: 10 }, up: { luck: 10, speed: 8, mouth: 8 }, dex: {}, prest: 3, kop: { double: true, pass: true }, visited: { 1: true, 2: true } })]);
for (const [namn, s] of fall) {
  n++; const a = await las(path.resolve(gammal), s, 'g' + n), b = await las(ny, s, 'n' + n), F = [];
  const koll = (t, v) => { if (!v) { F.push(t); fel++; } };
  koll('pengar', b.s.money >= a.s.money); koll('storlek', b.s.r === a.s.r && b.s.rBest === a.s.rBest); koll('bas', JSON.stringify(a.s.base) === JSON.stringify(b.s.base));
  koll('krafter', JSON.stringify(a.s.up) === JSON.stringify(b.s.up)); koll('boken', JSON.stringify(a.s.dex) === JSON.stringify(b.s.dex)); koll('köp', JSON.stringify(a.s.kop) === JSON.stringify(b.s.kop));
  koll('slem', a.D.SKINS.every((x) => !a.S.skinOpen(x) || b.S.skinOpen(b.D.SKINS.find((y) => y.id === x.id)))); koll('hattar', a.D.HATS.every((x) => !a.S.hatOpen(x) || b.S.hatOpen(x)));
  koll('månbasen', !a.S.worldOpen(2) || b.S.worldOpen(2)); koll('inkomst', b.S.incomeBoost() >= a.S.incomeBoost());
  // det man hade råd med på bandet har man råd med nu, och nästa nivå på varje kraft är inte dyrare
  koll('råd med', a.D.CREATURES.every((c) => c.price > a.s.money || b.D.CR[c.id].price <= b.s.money));
  koll('krafternas pris', Object.keys(a.D.UPGRADES).every((k) => { const l = k === 'slots' ? a.s.base.open - 6 : a.s.up[k]; return l >= a.D.UPGRADES[k].max || b.D.upCost(k, l) <= a.D.upCost(k, l); }));
  koll('sålt', a.D.CREATURES.every((c) => b.D.CR[c.id].price >= c.price));
  koll('klart men inte hämtat', a.S.missionsReady().every((m) => b.S.missionValue(m, 1000) >= a.S.missionValue(m, 1000)) && a.S.collReady().every((c) => b.S.collValue(c, 1000) >= a.S.collValue(c, 1000)));
  koll('passteg', b.S.passStep() >= a.S.passStep() && b.S.passNeed(5) === 15); koll('passet', [...Array(20).keys()].every((i) => b.S.passValue(i, 1000, true) >= a.S.passValue(i, 1000) * 2 && (i >= a.S.passStep() || b.S.passValue(i, 1000) >= a.S.passValue(i, 1000))));
  koll('första borta', b.S.bortaAndel() === 0.5); koll('bonusen', b.S.streakBonus() >= a.S.streakBonus());
  const sparad = mem[KEY], c = await las(ny, sparad, 'o' + n); koll('räknas om bara en gång', c.s.money === b.s.money && c.S.bortaAndel() === 0.1);
  if (F.length || n % 4 === 1) console.log((F.length ? '✗ ' : '✓ ') + namn, F.join(', '), `$${Math.round(a.s.money)} → $${Math.round(b.s.money)}`);
}
console.log(`${fall.length} sparfiler, ${fel} fel`); process.exit(fel ? 1 : 0);
