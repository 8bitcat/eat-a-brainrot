// Eat a Brainrot – servern (Cloudflare Worker + en SQLite-Durable Object på gratisnivån). Kontraktet står i ../API.md.
// Vänner och push kopierade från Santa Surfers server (2026-12-12) och byggda om för byten (Carl 2026-12-12: «gör så man
// kan byta brainroots med sin kompis»):
//   - spelet skickar sin bas (vilka brainrots som står på socklarna) vid varje /synk, så vännerna ser den
//   - ett bud = «min X mot din Y». Budgivarens X lämnas som PANT: spelet tar bort den ur basen när servern sagt ok.
//     Ja → båda får det nya i brevlådan. Nej eller ångrat → X tillbaka i budgivarens brevlåda.
//   - utan Y är budet en present: X går direkt till vännens brevlåda.
//   - brevlådan töms först när spelet kvitterat (kvitto i nästa /synk), så inget försvinner om svaret inte kommer fram.
//
//   POST /registrera, /token, /van/lagg-till, /van/ta-bort, /synk, /bud, /bud/svara, /bud/angra → Hubben
//   POST /test/stada {nyckel, koder:[kod]} → tar bort testspelare (bara med hemligheten TEST_NYCKEL)
//   GET  /  → {ok, tjanst}
// Hemligheter: APNS_KEY (Apples .p8), TEST_NYCKEL. Variabler: TEAM_ID, APNS_KEY_ID, TOPIC, APNS_HOST (bara test).
import { DurableObject } from 'cloudflare:workers';

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type' };
const svar = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...CORS } });

const KODTECKEN = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // 32 tecken → byte % 32 ger jämn fördelning
const HEM_RE = /^[0-9a-f]{32}$/i, KOD_RE = /^[A-Z2-9]{6}$/, TOKEN_RE = /^[0-9a-f]{64,200}$/i, T_RE = /^[a-z]{2,16}$/;
const MAX_VANNER = 100, MAX_TOKENS = 5, MAX_LADA = 200, MAX_BUD = 10, MAX_BAS = 12, MAX_BUD_TIMME = 30;
const INNE_S = 120, TYST_S = 30 * 60, INNE_SPARR_MS = 3 * 3600e3;

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const ren = (v, n) => [...String(v ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f<>]/g, '').trim()].slice(0, n).join('').trim();
const kodRen = (v) => String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
// en brainrot: {t: id, g: 0|1 (gyllene)} – servern känner inte listan, spelet hoppar över id:n det inte känner
const sak = (v) => (v && typeof v === 'object' && T_RE.test(String(v.t || ''))) ? { t: String(v.t), g: v.g ? 1 : 0 } : null;
const bas = (v) => (Array.isArray(v) ? v.slice(0, MAX_BAS) : []).map(sak);
const json = (s, def) => { try { return JSON.parse(s); } catch { return def; } };

// ---------- Svensk tid ----------
const fmtTim = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Stockholm', hour: '2-digit', hourCycle: 'h23' });
const natt = (t = Date.now()) => { const h = +fmtTim.format(new Date(t)); return h >= 21 || h < 8; };   // ingen «inne»-/present-push 21–08

// Notistexterna: svenska och engelska här, de 13 andra språken (1.1) som mallar i FLER ({n} namn, {a}/{b} brainrots). Titeln är alltid «Eat a Brainrot».
const TEXT = {
  van: { sv: (n) => `${n} lade till dig som vän 🧠`, en: (n) => `${n} added you as a friend 🧠` },
  inne: { sv: (n) => `${n} spelar Eat a Brainrot just nu – kom och byt brainrots! 🔁`, en: (n) => `${n} is playing Eat a Brainrot right now – come trade brainrots! 🔁` },
  bud: { sv: (n, a, b) => `${n} vill byta sin ${a} mot din ${b} 🔁`, en: (n, a, b) => `${n} wants to trade their ${a} for your ${b} 🔁` },
  present: { sv: (n, a) => `${n} gav dig ${a}! 🎁`, en: (n, a) => `${n} gave you ${a}! 🎁` },
  ja: { sv: (n, b) => `${n} sa ja! ${b} är på väg till din bas 🎉`, en: (n, b) => `${n} said yes! ${b} is on its way to your base 🎉` },
  nej: { sv: (n, a) => `${n} sa nej – ${a} går tillbaka till din bas`, en: (n, a) => `${n} said no – ${a} is going back to your base` },
};
const FLER = {
 "ar": {
  "van": "{n} أضافك صديقًا 🧠",
  "inne": "{n} يلعب Eat a Brainrot الآن – تعال وبادل البرينروت! 🔁",
  "bud": "{n} يريد مبادلة {a} الخاص به بـ {b} الخاص بك 🔁",
  "present": "{n} أهداك {a}! 🎁",
  "ja": "{n} وافق! {b} في طريقه إلى قاعدتك 🎉",
  "nej": "{n} رفض – {a} يعود إلى قاعدتك"
 },
 "da": {
  "van": "{n} har tilføjet dig som ven 🧠",
  "inne": "{n} spiller Eat a Brainrot lige nu – kom og byt brainrots! 🔁",
  "bud": "{n} vil bytte sin {a} for din {b} 🔁",
  "present": "{n} gav dig {a}! 🎁",
  "ja": "{n} sagde ja! {b} er på vej til din base 🎉",
  "nej": "{n} sagde nej – {a} går tilbage til din base"
 },
 "de": {
  "van": "{n} hat dich als Freund hinzugefügt 🧠",
  "inne": "{n} spielt gerade Eat a Brainrot – komm Brainrots tauschen! 🔁",
  "bud": "{n} will {a} gegen deinen {b} tauschen 🔁",
  "present": "{n} hat dir {a} geschenkt! 🎁",
  "ja": "{n} hat Ja gesagt! {b} ist unterwegs zu deiner Basis 🎉",
  "nej": "{n} hat Nein gesagt – {a} geht zurück in deine Basis"
 },
 "es": {
  "van": "{n} te ha añadido como amigo 🧠",
  "inne": "{n} está jugando a Eat a Brainrot ahora mismo: ¡ven a intercambiar brainrots! 🔁",
  "bud": "{n} quiere cambiar su {a} por tu {b} 🔁",
  "present": "¡{n} te ha regalado {a}! 🎁",
  "ja": "¡{n} ha dicho que sí! {b} va de camino a tu base 🎉",
  "nej": "{n} ha dicho que no: {a} vuelve a tu base"
 },
 "fr": {
  "van": "{n} t’a ajouté en ami 🧠",
  "inne": "{n} joue à Eat a Brainrot en ce moment – viens échanger des brainrots ! 🔁",
  "bud": "{n} veut échanger son {a} contre ton {b} 🔁",
  "present": "{n} t’a offert {a} ! 🎁",
  "ja": "{n} a dit oui ! {b} arrive dans ta base 🎉",
  "nej": "{n} a dit non – {a} retourne dans ta base"
 },
 "id": {
  "van": "{n} menambahkanmu sebagai teman 🧠",
  "inne": "{n} sedang main Eat a Brainrot – ayo tukar brainrot! 🔁",
  "bud": "{n} mau menukar {a} miliknya dengan {b} milikmu 🔁",
  "present": "{n} memberimu {a}! 🎁",
  "ja": "{n} setuju! {b} sedang menuju markasmu 🎉",
  "nej": "{n} menolak – {a} kembali ke markasmu"
 },
 "it": {
  "van": "{n} ti ha aggiunto agli amici 🧠",
  "inne": "{n} sta giocando a Eat a Brainrot proprio ora – vieni a scambiare brainrot! 🔁",
  "bud": "{n} vuole scambiare il suo {a} con il tuo {b} 🔁",
  "present": "{n} ti ha regalato {a}! 🎁",
  "ja": "{n} ha detto sì! {b} sta arrivando nella tua base 🎉",
  "nej": "{n} ha detto no – {a} torna nella tua base"
 },
 "nb": {
  "van": "{n} la deg til som venn 🧠",
  "inne": "{n} spiller Eat a Brainrot akkurat nå – kom og bytt brainrots! 🔁",
  "bud": "{n} vil bytte {a} mot din {b} 🔁",
  "present": "{n} ga deg {a}! 🎁",
  "ja": "{n} sa ja! {b} er på vei til basen din 🎉",
  "nej": "{n} sa nei – {a} går tilbake til basen din"
 },
 "nl": {
  "van": "{n} heeft je als vriend toegevoegd 🧠",
  "inne": "{n} speelt nu Eat a Brainrot – kom brainrots ruilen! 🔁",
  "bud": "{n} wil {a} ruilen voor jouw {b} 🔁",
  "present": "{n} gaf je {a}! 🎁",
  "ja": "{n} zei ja! {b} is onderweg naar je basis 🎉",
  "nej": "{n} zei nee – {a} gaat terug naar je basis"
 },
 "pl": {
  "van": "{n} dodaje cię do znajomych 🧠",
  "inne": "{n} gra teraz w Eat a Brainrot – wpadnij wymienić brainroty! 🔁",
  "bud": "{n} proponuje wymianę: {a} za twojego {b} 🔁",
  "present": "{n} daje ci prezent: {a}! 🎁",
  "ja": "{n} mówi tak! {b} jest już w drodze do twojej bazy 🎉",
  "nej": "{n} mówi nie – {a} wraca do twojej bazy"
 },
 "pt": {
  "van": "{n} adicionou você como amigo 🧠",
  "inne": "{n} está jogando Eat a Brainrot agora – vem trocar brainrots! 🔁",
  "bud": "{n} quer trocar {a} pelo seu {b} 🔁",
  "present": "{n} te deu {a} de presente! 🎁",
  "ja": "{n} disse sim! {b} está a caminho da sua base 🎉",
  "nej": "{n} disse não – {a} está voltando para sua base"
 },
 "tr": {
  "van": "{n} seni arkadaş olarak ekledi 🧠",
  "inne": "{n} şu an Eat a Brainrot oynuyor – gel brainrot takas et! 🔁",
  "bud": "{n}, {b} karşılığında {a} vermek istiyor 🔁",
  "present": "{n} sana hediye gönderdi: {a}! 🎁",
  "ja": "{n} evet dedi! {b} üssüne doğru yolda 🎉",
  "nej": "{n} hayır dedi – {a} üssüne geri dönüyor"
 },
 "vi": {
  "van": "{n} đã kết bạn với bạn 🧠",
  "inne": "{n} đang chơi Eat a Brainrot – vào đổi brainrot nào! 🔁",
  "bud": "{n} muốn đổi {a} của họ lấy {b} của bạn 🔁",
  "present": "{n} đã tặng bạn {a}! 🎁",
  "ja": "{n} đồng ý rồi! {b} đang trên đường về căn cứ của bạn 🎉",
  "nej": "{n} đã từ chối – {a} đang quay về căn cứ của bạn"
 }
};
const text = (typ, lang, ...a) => {
  const m = FLER[lang]?.[typ];
  if (m) return m.replace(/\{([nab])\}/g, (_, k) => String(a['nab'.indexOf(k)] ?? ''));
  return (TEXT[typ][lang] || TEXT[typ].en)(...a);
};

// ---------- APNs (samma upplägg som Santa Surfer, Knuffrakan, Earn Your Time och Pixelcity) ----------
let jwt = null, jwtT = 0;
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function apnsJwt(env) {
  const s = Math.floor(Date.now() / 1000);
  if (jwt && s - jwtT < 50 * 60) return jwt;
  const pem = String(env.APNS_KEY || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const enc = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const h = enc({ alg: 'ES256', kid: env.APNS_KEY_ID }), k = enc({ iss: env.TEAM_ID, iat: s });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${h}.${k}`));
  jwt = `${h}.${k}.${b64u(sig)}`; jwtT = s;
  return jwt;
}
async function skickaPush(env, p) {
  if (!env.APNS_KEY) return { status: 0, reason: 'ingen APNS_KEY' };
  const host = env.APNS_HOST || 'https://api.push.apple.com';
  const r = await fetch(`${host}/3/device/${p.token}`, {
    method: 'POST',
    headers: {
      authorization: `bearer ${await apnsJwt(env)}`, 'apns-topic': env.TOPIC, 'apns-push-type': 'alert', 'apns-priority': '10',
      'apns-expiration': String(Math.floor(Date.now() / 1000) + 3600 * 6), 'apns-collapse-id': p.collapse, 'content-type': 'application/json',
    },
    body: JSON.stringify({ aps: { alert: { title: 'Eat a Brainrot', body: p.body }, sound: 'default' }, ...p.data }),
  });
  if (r.status === 200) return { status: 200 };
  const f = await r.json().catch(() => ({}));
  return { status: r.status, reason: f.reason || '' };
}
async function skickaAlla(env, hub, lista) {
  const res = await Promise.all(lista.map((p) => skickaPush(env, p).catch((e) => ({ status: 0, reason: String(e) }))));
  const borta = lista.filter((p, i) => res[i].status === 410 || /BadDeviceToken|DeviceTokenNotForTopic|Unregistered/.test(res[i].reason || '')).map((p) => p.token);
  if (borta.length) await hub.glom(borta);
  return res.map((r, i) => ({ till: lista[i].till, typ: lista[i].data.typ, ...r }));
}

// ---------- Workern ----------
const VAGAR = new Set(['/registrera', '/token', '/van/lagg-till', '/van/ta-bort', '/synk', '/bud', '/bud/svara', '/bud/angra']);

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (req.method === 'GET' && url.pathname === '/') return svar({ ok: true, tjanst: 'Eat a Brainrot' });
    if (req.method !== 'POST') return svar({ ok: false, fel: 'bara POST' }, 405);
    let d;
    try { d = await req.json(); } catch { return svar({ ok: false, fel: 'trasig JSON' }, 400); }
    if (!d || typeof d !== 'object' || Array.isArray(d)) return svar({ ok: false, fel: 'trasig JSON' }, 400);
    const hub = env.HUB.get(env.HUB.idFromName('hub'));

    if (url.pathname === '/test/stada') {
      if (!env.TEST_NYCKEL || String(d.nyckel || '') !== env.TEST_NYCKEL) return svar({ ok: false, fel: 'fel nyckel' }, 403);
      return svar({ ok: true, ...(await hub.stada((Array.isArray(d.koder) ? d.koder : []).map(kodRen).filter((k) => KOD_RE.test(k)))) });
    }
    if (!VAGAR.has(url.pathname)) return svar({ ok: false, fel: 'okänd adress' }, 404);
    const r = await hub.anrop(url.pathname, d, Date.now());
    const push = r.push || [];
    if (push.length && d.vanta === true) r.body.push = await skickaAlla(env, hub, push);
    else if (push.length) ctx.waitUntil(skickaAlla(env, hub, push));
    return svar(r.body, r.status || 200);
  },
};

// ---------- Hubben: allt som sparas, i SQLite ----------
// spelare  kod, h = sha256(hemlig), namn, bas (JSON: socklarna), inne_t (senaste /synk, ms), skapad
// tokens   token → kod, lang          vanner  (a, b) åt båda hållen          sparr  (typ, fran, till) → v
// bud      id, fran, till, ge (JSON), vill (JSON), ge_namn, vill_namn, st ('oppet'|'klart'|'nej'|'angrat'), t, svar_t
// brevlada id, kod, t (brainrot-id), g, fran, namn, varfor ('byte'|'present'|'tillbaka'), tid
// budlogg  (kod, t) – högst 30 bud/presenter i timmen
const fel = (text, status = 400) => ({ status, body: { ok: false, fel: text } });
const ok = (data = {}, push = []) => ({ status: 200, body: { ok: true, ...data }, push });

export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS spelare (kod TEXT PRIMARY KEY, h TEXT NOT NULL UNIQUE, namn TEXT NOT NULL, bas TEXT NOT NULL DEFAULT '[]',
        inne_t INTEGER, skapad INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS tokens (token TEXT PRIMARY KEY, kod TEXT NOT NULL, lang TEXT, t INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS tokens_kod ON tokens (kod);
      CREATE TABLE IF NOT EXISTS vanner (a TEXT NOT NULL, b TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (a, b));
      CREATE TABLE IF NOT EXISTS sparr (typ TEXT NOT NULL, fran TEXT NOT NULL, till TEXT NOT NULL, v TEXT NOT NULL, PRIMARY KEY (typ, fran, till));
      CREATE TABLE IF NOT EXISTS bud (id INTEGER PRIMARY KEY AUTOINCREMENT, fran TEXT NOT NULL, till TEXT NOT NULL, ge TEXT NOT NULL, vill TEXT NOT NULL,
        ge_namn TEXT, vill_namn TEXT, st TEXT NOT NULL, t INTEGER NOT NULL, svar_t INTEGER);
      CREATE INDEX IF NOT EXISTS bud_fran ON bud (fran, st);
      CREATE INDEX IF NOT EXISTS bud_till ON bud (till, st);
      CREATE TABLE IF NOT EXISTS brevlada (id INTEGER PRIMARY KEY AUTOINCREMENT, kod TEXT NOT NULL, t TEXT NOT NULL, g INTEGER NOT NULL,
        fran TEXT, namn TEXT, varfor TEXT, tid INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS brevlada_kod ON brevlada (kod);
      CREATE TABLE IF NOT EXISTS budlogg (kod TEXT NOT NULL, t INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS budlogg_kod ON budlogg (kod, t);
    `);
  }

  rader(q, ...b) { return this.sql.exec(q, ...b).toArray(); }
  rad(q, ...b) { return this.rader(q, ...b)[0] || null; }
  vanKoder(kod) { return this.rader('SELECT b FROM vanner WHERE a = ?', kod).map((r) => r.b); }
  arVanner(a, b) { return !!this.rad('SELECT 1 AS x FROM vanner WHERE a = ? AND b = ?', a, b); }
  push(till, typ, fran, data, bygg) {
    return this.rader('SELECT token, lang FROM tokens WHERE kod = ?', till)
      .map((t) => ({ till, token: t.token, body: bygg(t.lang || 'sv'), collapse: `${typ}-${fran}`, data: { typ, ...data } }));
  }
  // lägg en brainrot i någons brevlåda (full låda: den äldsta presenten får ge plats – pant och byten går alltid fram)
  lagg(kod, s, fran, namn, varfor, nu) {
    if (this.rad('SELECT COUNT(*) AS n FROM brevlada WHERE kod = ?', kod).n >= MAX_LADA) {
      this.sql.exec("DELETE FROM brevlada WHERE id = (SELECT id FROM brevlada WHERE kod = ? AND varfor = 'present' ORDER BY id LIMIT 1)", kod);
    }
    this.sql.exec('INSERT INTO brevlada (kod, t, g, fran, namn, varfor, tid) VALUES (?, ?, ?, ?, ?, ?, ?)', kod, s.t, s.g, fran, namn, varfor, nu);
  }
  // ett öppet bud stängs utan byte: panten tillbaka till budgivaren
  stang(b, st, nu) {
    this.sql.exec('UPDATE bud SET st = ?, svar_t = ? WHERE id = ?', st, nu, b.id);
    this.lagg(b.fran, json(b.ge, null), b.till, null, 'tillbaka', nu);
  }
  budUt(b) {
    const namn = (k) => this.rad('SELECT namn FROM spelare WHERE kod = ?', k)?.namn || '?';
    return { id: b.id, fran: b.fran, franNamn: namn(b.fran), till: b.till, tillNamn: namn(b.till), ge: json(b.ge, null), vill: json(b.vill, null), st: b.st, t: b.t };
  }
  budTak(mig, nu) {
    this.sql.exec('DELETE FROM budlogg WHERE t < ?', nu - 3600e3);
    return this.rad('SELECT COUNT(*) AS n FROM budlogg WHERE kod = ? AND t >= ?', mig, nu - 3600e3).n >= MAX_BUD_TIMME;
  }

  nyKod() {
    for (;;) {
      const k = [...crypto.getRandomValues(new Uint8Array(6))].map((x) => KODTECKEN[x % 32]).join('');
      if (!this.rad('SELECT 1 AS x FROM spelare WHERE kod = ?', k)) return k;
    }
  }

  async anrop(vag, d, nu) {
    const hem = String(d.hemlig || '').toLowerCase();
    if (!HEM_RE.test(hem)) return fel('hemlig saknas', 400);
    const h = await sha(hem);
    const jag = this.rad('SELECT * FROM spelare WHERE h = ?', h);

    if (vag === '/registrera') {
      const namn = ren(d.namn, 20) || jag?.namn || 'Chomp';
      if (jag) {
        if (jag.namn !== namn) this.sql.exec('UPDATE spelare SET namn = ? WHERE kod = ?', namn, jag.kod);
        return ok({ kod: jag.kod });
      }
      const kod = this.nyKod();
      this.sql.exec('INSERT INTO spelare (kod, h, namn, skapad) VALUES (?, ?, ?, ?)', kod, h, namn, nu);
      return ok({ kod });
    }
    if (!jag) return fel('okänd spelare – registrera först', 403);
    const mig = jag.kod;

    switch (vag) {
      case '/token': {
        const token = String(d.token || '').toLowerCase();
        if (!token) { this.sql.exec('DELETE FROM tokens WHERE kod = ?', mig); return ok({ borttagna: true }); }
        if (!TOKEN_RE.test(token)) return fel('ogiltig token');
        const lang = /^[a-z]{2}(-[A-Za-z]{2,4})?$/.test(String(d.lang || '')) ? String(d.lang).slice(0, 2) : 'en';
        this.sql.exec('INSERT OR REPLACE INTO tokens (token, kod, lang, t) VALUES (?, ?, ?, ?)', token, mig, lang, nu);
        this.sql.exec('DELETE FROM tokens WHERE kod = ? AND token NOT IN (SELECT token FROM tokens WHERE kod = ? ORDER BY t DESC LIMIT ?)', mig, mig, MAX_TOKENS);
        return ok();
      }

      case '/van/lagg-till': {
        const kod = kodRen(d.kod);
        const van = KOD_RE.test(kod) ? this.rad('SELECT kod, namn FROM spelare WHERE kod = ?', kod) : null;
        if (!van) return fel('hittade ingen spelare med den koden', 404);
        if (kod === mig) return fel('du kan inte lägga till dig själv');
        if (this.arVanner(mig, kod)) return ok({ van: { kod, namn: van.namn } });
        const antal = (k) => this.rad('SELECT COUNT(*) AS n FROM vanner WHERE a = ?', k).n;
        if (antal(mig) >= MAX_VANNER) return fel('du har redan 100 vänner', 429);
        if (antal(kod) >= MAX_VANNER) return fel('din vän har redan 100 vänner', 429);
        this.sql.exec('INSERT OR IGNORE INTO vanner (a, b, t) VALUES (?, ?, ?), (?, ?, ?)', mig, kod, nu, kod, mig, nu);
        return ok({ van: { kod, namn: van.namn } }, this.push(kod, 'van', mig, { open: 'friends' }, (l) => text('van', l, jag.namn)));
      }

      case '/van/ta-bort': {
        const kod = kodRen(d.kod);
        this.sql.exec('DELETE FROM vanner WHERE (a = ? AND b = ?) OR (a = ? AND b = ?)', mig, kod, kod, mig);
        // öppna bud mellan dem stängs, panten tillbaka
        for (const b of this.rader("SELECT * FROM bud WHERE st = 'oppet' AND ((fran = ? AND till = ?) OR (fran = ? AND till = ?))", mig, kod, kod, mig)) this.stang(b, 'angrat', nu);
        return ok();
      }

      // spelets hjärtslag: basen in; vänner (med baser), öppna bud och brevlådan ut. kvitto = brevlådans id som spelet tagit emot.
      case '/synk': {
        const kvitto = (Array.isArray(d.kvitto) ? d.kvitto : []).map(Number).filter(Number.isInteger).slice(0, 500);
        for (const id of kvitto) this.sql.exec('DELETE FROM brevlada WHERE id = ? AND kod = ?', id, mig);
        const tyst = !jag.inne_t || nu - jag.inne_t > TYST_S * 1000;
        this.sql.exec('UPDATE spelare SET bas = ?, inne_t = ? WHERE kod = ?', JSON.stringify(bas(d.bas)), nu, mig);
        const vanner = this.rader('SELECT s.kod, s.namn, s.inne_t, s.bas FROM vanner v JOIN spelare s ON s.kod = v.b WHERE v.a = ?', mig)
          .map((s) => ({ kod: s.kod, namn: s.namn, inne: !!s.inne_t && nu - s.inne_t < INNE_S * 1000, bas: json(s.bas, []) }))
          .sort((a, b) => (b.inne - a.inne) || a.namn.localeCompare(b.namn, 'sv'));
        const bud = this.rader("SELECT * FROM bud WHERE st = 'oppet' AND (fran = ? OR till = ?) ORDER BY id", mig, mig).map((b) => this.budUt(b));
        const lada = this.rader('SELECT id, t, g, fran, namn, varfor FROM brevlada WHERE kod = ? ORDER BY id', mig);
        const push = [];
        if (tyst && !natt(nu)) {
          for (const v of this.vanKoder(mig)) {
            const s = this.rad("SELECT v FROM sparr WHERE typ = 'inne' AND fran = ? AND till = ?", mig, v);
            if (s && nu - +s.v < INNE_SPARR_MS) continue;
            const ut = this.push(v, 'inne', mig, { open: 'friends' }, (l) => text('inne', l, jag.namn));
            if (!ut.length) continue;
            this.sql.exec("INSERT OR REPLACE INTO sparr (typ, fran, till, v) VALUES ('inne', ?, ?, ?)", mig, v, String(nu));
            push.push(...ut);
          }
        }
        return ok({ kod: mig, namn: jag.namn, vanner, bud, lada }, push);
      }

      // nytt bud (eller present utan «vill»). Spelet tar bort «ge» ur basen först när svaret är ok.
      case '/bud': {
        const till = kodRen(d.till), ge = sak(d.ge), vill = sak(d.vill);
        if (!this.arVanner(mig, till)) return fel('inte vänner', 403);
        if (!ge) return fel('ogiltig brainrot');
        if (this.budTak(mig, nu)) return fel('högst 30 bud i timmen', 429);
        const geNamn = ren(d.geNamn, 40) || ge.t, villNamn = ren(d.villNamn, 40) || vill?.t || '';
        this.sql.exec('INSERT INTO budlogg (kod, t) VALUES (?, ?)', mig, nu);
        if (!vill) {
          this.lagg(till, ge, mig, jag.namn, 'present', nu);
          return ok({ present: true }, natt(nu) ? [] : this.push(till, 'present', mig, { open: 'friends' }, (l) => text('present', l, jag.namn, geNamn)));
        }
        if (this.rad("SELECT COUNT(*) AS n FROM bud WHERE fran = ? AND st = 'oppet'", mig).n >= MAX_BUD) return fel('du har redan 10 bud som väntar', 429);
        this.sql.exec("INSERT INTO bud (fran, till, ge, vill, ge_namn, vill_namn, st, t) VALUES (?, ?, ?, ?, ?, ?, 'oppet', ?)",
          mig, till, JSON.stringify(ge), JSON.stringify(vill), geNamn, villNamn, nu);
        const id = this.rad('SELECT last_insert_rowid() AS id').id;
        return ok({ bud: this.budUt(this.rad('SELECT * FROM bud WHERE id = ?', id)) },
          this.push(till, 'bud', mig, { open: 'friends' }, (l) => text('bud', l, jag.namn, geNamn, villNamn)));
      }

      // mottagaren svarar. ja = spelet har kollat att «vill» står i basen och tar bort den när svaret är ok.
      case '/bud/svara': {
        const b = this.rad("SELECT * FROM bud WHERE id = ? AND till = ? AND st = 'oppet'", Number(d.id) || 0, mig);
        if (!b) return fel('budet finns inte längre', 404);
        if (d.ja === true) {
          this.sql.exec("UPDATE bud SET st = 'klart', svar_t = ? WHERE id = ?", nu, b.id);
          this.lagg(b.fran, json(b.vill, null), mig, jag.namn, 'byte', nu);
          const franNamn = this.rad('SELECT namn FROM spelare WHERE kod = ?', b.fran)?.namn || null;
          this.lagg(mig, json(b.ge, null), b.fran, franNamn, 'byte', nu);
          return ok({}, this.push(b.fran, 'ja', mig, { open: 'friends' }, (l) => text('ja', l, jag.namn, b.vill_namn)));
        }
        this.stang(b, 'nej', nu);
        return ok({}, this.push(b.fran, 'nej', mig, { open: 'friends' }, (l) => text('nej', l, jag.namn, b.ge_namn)));
      }

      case '/bud/angra': {
        const b = this.rad("SELECT * FROM bud WHERE id = ? AND fran = ? AND st = 'oppet'", Number(d.id) || 0, mig);
        if (!b) return fel('budet finns inte längre', 404);
        this.stang(b, 'angrat', nu);
        return ok();
      }
    }
    return fel('okänd adress', 404);
  }

  glom(tokens) { for (const t of tokens) this.sql.exec('DELETE FROM tokens WHERE token = ?', t); }

  stada(koder) {
    if (!koder.length) return { borttagna: 0 };
    const q = koder.map(() => '?').join(', ');
    const n = this.rad(`SELECT COUNT(*) AS n FROM spelare WHERE kod IN (${q})`, ...koder).n;
    for (const tab of ['tokens', 'brevlada', 'budlogg', 'spelare']) this.sql.exec(`DELETE FROM ${tab} WHERE kod IN (${q})`, ...koder);
    this.sql.exec(`DELETE FROM vanner WHERE a IN (${q}) OR b IN (${q})`, ...koder, ...koder);
    this.sql.exec(`DELETE FROM sparr WHERE fran IN (${q}) OR till IN (${q})`, ...koder, ...koder);
    this.sql.exec(`DELETE FROM bud WHERE fran IN (${q}) OR till IN (${q})`, ...koder, ...koder);
    return { borttagna: n };
  }
}
