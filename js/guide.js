// GUIDEN (1.1, grundregel 1c: «spelaren gör för att komma framåt»). Sex korta steg första gången spelet startar:
//   1 förklaring (Nästa) · 2 köp på bandet (KÖP lyser) · 3 hämta pengarna · 4 håll ÄT (ÄT lyser) · 5 Kraft · 6 Uppdrag.
// Ett steg som pekar på en knapp tonar ner resten av skärmen (trycken går bara igenom hålet) och går vidare först när
// spelaren gör just det. Steg där man ska gå visar bara pratbubblan, så att styrningen fungerar. «Hoppa över» finns
// alltid, och guiden kan startas igen från Inställningar. Guiden bjuder en gång på det som saknas för första köpet.
import { canEat } from './data.js';

const STEPS = [
  { id: 'hello', txt: 'g1', next: true },
  { id: 'buy', txt: 'g2walk', at: 'g2buy', el: '#btnAct', when: (w) => w.target?.kind === 'belt', done: 'buy' },
  { id: 'collect', txt: 'g3', done: 'collect' },
  { id: 'eat', txt: 'g4walk', at: 'g4eat', el: '#btnAct', when: (w) => w.target?.kind === 'slot' && canEat(w.player.r, w.target.c), done: 'eat' },
  // 1.2: Kraft-steget pekar först när spelaren har råd med den billigaste kraften (innan dess: hämta pengar)
  { id: 'power', txt: 'g5wait', at: 'g5', el: '.side-btn[data-panel="upgrades"]', when: (w) => w.player.money >= C.minUp(), done: 'panel:upgrades' },
  { id: 'missions', txt: 'g6', el: '#btnMissions', done: 'panel:missions' },
];

let C = null, root, block, ring, hand, bub, bubT, bNext, bSkip, lastKey = '', lastStep = -2;

export const guideActive = () => !!C && C.save.guide >= 0 && C.save.guide < STEPS.length;
export const guideStep = () => guideActive() ? STEPS[C.save.guide].id : null;

// ctx: { world: () => world, save, persist, t, sfx, st8, busy: () => bool (en ruta/panel är öppen), gift: (belopp) }
export function startGuide(ctx) {
  C = ctx;
  if (C.save.guide == null) C.save.guide = C.isNew() ? 0 : -1;
  root = document.createElement('div'); root.id = 'guide'; root.hidden = true;
  root.innerHTML = '<div class="gblock"></div><div class="gring"></div><div class="ghand"><i class="ic ic-hand"></i></div>'
    + '<div class="gbub"><p></p><div class="gbtns"><button class="goo small" data-g="next"></button><button class="gskip" data-g="skip"></button></div></div>';
  document.body.appendChild(root);
  [block, ring, hand, bub] = ['.gblock', '.gring', '.ghand', '.gbub'].map((s) => root.querySelector(s));
  bubT = bub.querySelector('p'); bNext = bub.querySelector('[data-g=next]'); bSkip = bub.querySelector('[data-g=skip]');
  bNext.addEventListener('click', () => { C.sfx('click'); advance(); });
  bSkip.addEventListener('click', () => { C.sfx('click'); C.st8('guide_hoppad_' + STEPS[C.save.guide]?.id); finish(false); });
  addEventListener('resize', () => { lastKey = ''; guideTick(); });
  if (guideActive()) C.st8('guide_start');
}

export function guideRestart() { if (!C) return; C.save.guide = 0; C.persist(); lastKey = ''; C.st8('guide_igen'); guideTick(); }

function advance() {
  C.save.guide++; C.persist(); lastKey = '';
  if (C.save.guide >= STEPS.length) finish(true); else { C.st8('guide_' + STEPS[C.save.guide].id); guideTick(); }
}
function finish(done) {
  C.save.guide = -1; C.persist(); root.hidden = true; lastKey = '';
  if (done) { C.st8('guide_klar'); C.sfx('star'); C.toast(C.t('gDone')); }
}

// spelet säger vad som hände: 'buy', 'collect', 'eat', 'panel:<namn>'
export function guideEvent(what) {
  if (!guideActive()) return;
  if (STEPS[C.save.guide].done === what) { C.sfx('star'); advance(); }
}

// varje tiondels sekund från HUD:en: visa rätt bubbla och flytta hålet till knappen
export function guideTick() {
  if (!guideActive()) { if (root && !root.hidden) root.hidden = true; return; }
  const s = STEPS[C.save.guide], w = C.world();
  if (C.busy()) { root.hidden = true; lastKey = ''; return; }
  // guiden bjuder (en gång) på det som saknas för första köpet, så att steget aldrig fastnar
  if (s.id === 'buy' && w.target?.kind === 'belt' && w.player.money < w.target.item.price && w.target.item.price <= 120 && !C.save.guideGift) {
    C.save.guideGift = 1; C.gift(w.target.item.price - Math.floor(w.player.money));
  }
  const on = s.el && (!s.when || s.when(w)), el = on ? document.querySelector(s.el) : null;
  const r = el && !el.hidden && el.offsetParent !== null ? el.getBoundingClientRect() : null;
  const txt = C.t(r && s.at ? s.at : s.txt, { m: C.money(C.minUp()) });
  // 1.2: medan man håller ÄT tonas skärmen inte ner, så att man ser sitt slem äta
  const hold = s.id === 'eat' && C.holding();
  const key = `${C.save.guide}|${txt}|${hold}|${r ? [r.left, r.top, r.width, r.height].map(Math.round).join(',') : '-'}|${innerWidth}x${innerHeight}`;
  root.hidden = false;
  if (key === lastKey) return;
  lastKey = key;
  bubT.textContent = txt; bNext.textContent = C.t('gNext'); bNext.hidden = !s.next; bSkip.textContent = C.t('gSkip'); bSkip.hidden = C.save.guide === 0;   // 1.2: «Hoppa över» först efter första steget
  root.classList.toggle('dim', (!!r || !!s.next) && !hold);
  root.classList.toggle('first', C.save.guide === 0);   // «Hoppa över» är mindre på första steget
  // nytt steg: ringen hoppar direkt till sin nya knapp (förr gled den från den gamla i några bildrutor)
  if (C.save.guide !== lastStep) { lastStep = C.save.guide; ring.style.transition = 'none'; requestAnimationFrame(() => { ring.style.transition = ''; }); }
  if (r) {
    const pad = 10, x1 = r.left - pad, y1 = r.top - pad, x2 = r.right + pad, y2 = r.bottom + pad, W = innerWidth, H = innerHeight;
    block.style.clipPath = `polygon(evenodd, 0 0, ${W}px 0, ${W}px ${H}px, 0 ${H}px, 0 0, ${x1}px ${y1}px, ${x2}px ${y1}px, ${x2}px ${y2}px, ${x1}px ${y2}px, ${x1}px ${y1}px)`;
    Object.assign(ring.style, { left: x1 + 'px', top: y1 + 'px', width: x2 - x1 + 'px', height: y2 - y1 + 'px' });
    ring.hidden = false; hand.hidden = hold;
    // handen pekar på knappen från det håll där det finns plats; bubblan hamnar på andra sidan skärmen
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, below = cy < H * 0.5;
    Object.assign(hand.style, { left: cx - 22 + 'px', top: (below ? y2 + 4 : y1 - 52) + 'px' });
    hand.classList.toggle('up', below);
    bub.style.bottom = ''; bub.style.top = (hold ? Math.max(70, H * 0.12) : below ? Math.min(H - 150, y2 + 70) : Math.max(70, y1 - 200)) + 'px';
    bub.style.left = Math.min(Math.max(cx, 190), W - 190) + 'px';
  } else {
    block.style.clipPath = 'none';
    ring.hidden = hand.hidden = true;
    // gåsteg: nere i mitten där tipsraden satt, så att pengarna och målet syns
    if (s.next) { bub.style.bottom = ''; bub.style.top = '34%'; } else { bub.style.top = ''; bub.style.bottom = `calc(env(safe-area-inset-bottom, 0px) + ${innerHeight < 500 ? 6 : 40}px)`; }
    bub.style.left = '50%';
  }
}
