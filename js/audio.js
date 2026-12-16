// Ljud: ljudeffekterna och musiken är gjorda av vår lokala AI (D:\GamesProjects\ai-ljud: gen_eab_sfx.py = Stable Audio
// Open 1.0, gen_eab_lugn_musik.py = ACE-Step, lugna låten 16 dec, eab_valj.py trimmar/kodar; källor och frön i audio/README.md). Saknas en fil
// (eller går den inte att avkoda) spelas syntljudet nedan som reserv.
import { save } from './save.js';
const SFX = ['chomp', 'gulp', 'burp', 'coin', 'buy', 'bump', 'click', 'open', 'star', 'win', 'gift'];
const FILES = Object.fromEntries([...SFX.map((n) => [n, `sfx/${n}.m4a`]), ['music_game', 'music/game.m4a']]);
let ctx = null, master = null;
const buffers = {};
// iPhone: Web Audio följer annars ljudlöst-knappen, och då hörs ingenting alls (samma lösning som Kurvkungen och
// Jupiter Incident). 'playback' = som en video- eller musikapp. Äldre iOS utan audioSession: ett tyst <audio> i loop.
let tystEl = null;
function ljudlage() {
  try { if (navigator.audioSession) { navigator.audioSession.type = 'playback'; return; } } catch { /* ok */ }
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  if (!ios || tystEl) return;
  try {
    const n = 2000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, str) => [...str].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
    tystEl = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); tystEl.loop = true; tystEl.setAttribute('playsinline', '');
    tystEl.play().catch(() => { tystEl = null; });
  } catch { tystEl = null; }
}
function ac() {
  ljudlage();
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function unlock() { ac(); }
// iOS vill att ljudet startas inne i själva trycket: första trycket var som helst räcker, inte bara spelknapparna.
for (const ev of ['pointerdown', 'touchend', 'keydown']) document.addEventListener(ev, () => unlock(), true);
async function load(f) { if (buffers[f] !== undefined) return buffers[f]; buffers[f] = null; try { const r = await fetch('audio/' + f); const ab = await r.arrayBuffer(); /* iPhone: status 0 är ok, kolla bara att filen kom */ if (!ab.byteLength) throw new Error('tom'); buffers[f] = await ac().decodeAudioData(ab); } catch { buffers[f] = null; } return buffers[f]; }

function tone(type, f0, f1, dur, vol = 0.3, when = 0) {
  const c = ac(); if (!c) return; const t = c.currentTime + when;
  const o = c.createOscillator(), g = c.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.2, freq = 1200, when = 0) {
  const c = ac(); if (!c) return; const t = c.currentTime + when;
  const b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
const SYNTH = {
  chomp: (k = 1) => { const p = 1 / Math.sqrt(k); noise(0.08, 0.25, 900 * p); tone('square', 320 * p, 90 * p, 0.12, 0.12); },
  gulp: (k = 1) => { const p = 1 / Math.sqrt(k); tone('sine', 520 * p, 140 * p, 0.22, 0.3); tone('sine', 260 * p, 80 * p, 0.25, 0.2, 0.06); },
  coin: () => { tone('square', 988, 988, 0.06, 0.08); tone('square', 1319, 1319, 0.12, 0.08, 0.06); },
  gold: () => { [784, 988, 1175, 1568].forEach((f, i) => tone('triangle', f, f, 0.14, 0.15, i * 0.07)); },
  bump: () => { tone('sine', 180, 60, 0.2, 0.4); noise(0.1, 0.2, 300); },
  burp: () => { tone('sawtooth', 120, 70, 0.35, 0.25); tone('sawtooth', 90, 55, 0.4, 0.15, 0.03); noise(0.3, 0.1, 400); },
  eaten: () => { tone('sawtooth', 400, 60, 0.6, 0.25); },
  star: () => { [660, 880, 1320].forEach((f, i) => tone('triangle', f, f * 1.01, 0.18, 0.2, i * 0.09)); },
  click: () => tone('triangle', 660, 520, 0.06, 0.15),
  open: () => { tone('sine', 300, 700, 0.12, 0.2); },
  buy: () => { [523, 659, 784, 1047].forEach((f, i) => tone('square', f, f, 0.1, 0.08, i * 0.06)); },
  win: () => { [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.2, 0.18, i * 0.12)); },
  lose: () => { [392, 330, 262].forEach((f, i) => tone('triangle', f, f * 0.98, 0.25, 0.18, i * 0.18)); },
  tick: () => tone('square', 1200, 1200, 0.04, 0.06),
  grow: () => { tone('sine', 200, 600, 0.3, 0.2); },
  gift: () => { [660, 880, 1320, 1760].forEach((f, i) => tone('triangle', f, f * 1.01, 0.16, 0.18, i * 0.07)); },
};
export function sfx(name, arg) {
  if (save.mute) return;
  const f = FILES[name];
  if (f) {
    const file = Array.isArray(f) ? f[(Math.random() * f.length) | 0] : f;
    load(file).then((b) => { if (!b) return SYNTH[name]?.(arg); const s = ctx.createBufferSource(); s.buffer = b; if (arg && name !== 'coin') s.playbackRate.value = Math.max(0.5, Math.min(1.6, 1 / Math.sqrt(arg))); s.connect(master); s.start(); });
    return;
  }
  SYNTH[name]?.(arg);
}
let music = null, musicName = '';
export async function playMusic(name) {
  musicName = name;
  if (music) { try { music.stop(); } catch { /* */ } music = null; }
  if (save.musicOff || save.mute || !FILES['music_' + name]) return;
  const b = await load(FILES['music_' + name]); if (!b || musicName !== name) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 0.28; s.buffer = b; s.loop = true; s.connect(g); g.connect(master); s.start(); music = s;
}
export const refreshMusic = () => playMusic(musicName);
// Prov (tools/ljud-status0-test.mjs): ladda alla filer och visa vilka som gick att avkoda.
export async function ljudStatus() {
  if (!ac()) return { loaded: [], failed: Object.keys(FILES), files: Object.keys(FILES).length };
  await Promise.all(Object.values(FILES).map(load));
  const k = Object.keys(FILES);
  return { loaded: k.filter((n) => buffers[FILES[n]]), failed: k.filter((n) => !buffers[FILES[n]]), files: k.length,
    musikSek: buffers[FILES.music_game]?.duration || 0 };
}
