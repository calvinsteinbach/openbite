'use strict';
// OpenBite (track calories. not subscriptions): kleiner Kalorien-Tracker. Keine Frameworks, nur Node-Bordmittel.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = +process.env.PORT || 3000;
const PASSWORD = process.env.APP_PASSWORD || '';
const SECRET = process.env.SESSION_SECRET || '';
const CONTACT = process.env.OFF_CONTACT || 'kontakt@example.com';
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const UA = `OpenBiteSelfhosted/1.0 (${CONTACT})`;
const OFF = 'https://world.openfoodfacts.org';
const OFF_SEARCH = 'https://search.openfoodfacts.org/search';

if (PASSWORD.length < 10 || SECRET.length < 32) {
  console.error('APP_PASSWORD (mind. 10 Zeichen) und SESSION_SECRET (mind. 32 Zeichen) in .env setzen.');
  process.exit(1);
}

fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'teller.db'));
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, updated INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS off_cache (k TEXT PRIMARY KEY, v TEXT NOT NULL, fetched INTEGER NOT NULL);`);
const qGet = db.prepare('SELECT v FROM kv WHERE k = ?');
const qSet = db.prepare('INSERT INTO kv (k, v, updated) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated = excluded.updated');
const qRange = db.prepare("SELECT k, v FROM kv WHERE k >= ? AND k <= ? AND k LIKE 'day-%'");
const qCacheGet = db.prepare('SELECT v, fetched FROM off_cache WHERE k = ?');
const qCacheSet = db.prepare('INSERT INTO off_cache (k, v, fetched) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, fetched = excluded.fetched');

// ---------- Hilfsfunktionen ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
const SEC_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(self), microphone=(), geolocation=()',
};

function send(res, status, body, headers = {}) {
  const isJson = typeof body !== 'string' && !Buffer.isBuffer(body);
  res.writeHead(status, { ...SEC_HEADERS, 'Cache-Control': 'no-store',
    ...(isJson ? { 'Content-Type': 'application/json; charset=utf-8' } : {}), ...headers });
  res.end(isJson ? JSON.stringify(body) : body);
}

function readBody(req, limit = 512 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(new Error('too_large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { reject(new Error('bad_json')); } });
    req.on('error', reject);
  });
}

function clientIp(req) {
  // Caddy setzt X-Forwarded-For; die App lauscht nur lokal bzw. im Docker-Netz.
  const xf = req.headers['x-forwarded-for'];
  return (xf ? String(xf).split(',')[0] : req.socket.remoteAddress || '').trim();
}

// ---------- Session (signiertes Cookie, kein Server-State) ----------
const SESSION_DAYS = 60;
function sign(payload) { return crypto.createHmac('sha256', SECRET).update(payload).digest('base64url'); }
function makeSession() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_DAYS * 864e5 })).toString('base64url');
  return payload + '.' + sign(payload);
}
function validSession(req) {
  const m = /(?:^|;\s*)teller=([^;]+)/.exec(req.headers.cookie || '');
  if (!m) return false;
  const [payload, sig] = m[1].split('.');
  if (!payload || !sig) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(payload));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try { return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now(); } catch { return false; }
}
const cookie = (val, maxAge) => `teller=${val}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

// Login-Bremse: 5 Fehlversuche pro IP in 15 Minuten
const fails = new Map();
function tooManyFails(ip) {
  const now = Date.now(), list = (fails.get(ip) || []).filter(t => now - t < 15 * 60e3);
  fails.set(ip, list); return list.length >= 5;
}
function checkPassword(pw) {
  const a = crypto.createHash('sha256').update(String(pw)).digest();
  const b = crypto.createHash('sha256').update(PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}

// ---------- Open Food Facts ----------
// Limits laut OFF-Doku: 15 Produktabfragen und 10 Suchen pro Minute. Wir bleiben darunter.
const buckets = { product: [], search: [] };
function allow(kind, max) {
  const now = Date.now(); buckets[kind] = buckets[kind].filter(t => now - t < 60e3);
  if (buckets[kind].length >= max) return false; buckets[kind].push(now); return true;
}
const num = v => (v === undefined || v === null || v === '' || isNaN(+v)) ? null : +v;
const cleanBrand = b => String(Array.isArray(b) ? b[0] || '' : b || '').split(',')[0].replace(/^[a-z]{2}:/, '').trim();
function pickName(p) {
  for (const k of ['product_name_de', 'product_name', 'generic_name_de', 'generic_name']) {
    const v = p[k]; if (typeof v === 'string' && v.trim()) return v.trim();
    if (v && typeof v === 'object') { const s = v.de || v.main || Object.values(v)[0]; if (typeof s === 'string' && s.trim()) return s.trim(); }
  }
  return '';
}
// Weitere Nährwerte: OFF liefert sie in Gramm pro 100 g. Umrechnung in die Anzeige-Einheit (g, mg oder µg).
const MICRO = [['mufa', 'monounsaturated-fat', 1], ['pufa', 'polyunsaturated-fat', 1], ['trans', 'trans-fat', 1], ['add', 'added-sugars', 1], ['chol', 'cholesterol', 1e3],
  ['va', 'vitamin-a', 1e6], ['vd', 'vitamin-d', 1e6], ['ve', 'vitamin-e', 1e3], ['vk', 'vitamin-k', 1e6], ['vc', 'vitamin-c', 1e3], ['b1', 'vitamin-b1', 1e3], ['b2', 'vitamin-b2', 1e3],
  ['b3', 'vitamin-pp', 1e3], ['b5', 'pantothenic-acid', 1e3], ['b6', 'vitamin-b6', 1e3], ['b7', 'biotin', 1e6], ['b9', 'vitamin-b9', 1e6], ['b12', 'vitamin-b12', 1e6],
  ['ca', 'calcium', 1e3], ['fe', 'iron', 1e3], ['mg', 'magnesium', 1e3], ['k', 'potassium', 1e3], ['zn', 'zinc', 1e3], ['p', 'phosphorus', 1e3], ['i', 'iodine', 1e6],
  ['se', 'selenium', 1e6], ['cu', 'copper', 1e3], ['mn', 'manganese', 1e3], ['fl', 'fluoride', 1e3], ['cl', 'chloride', 1e3], ['cr', 'chromium', 1e6], ['mo', 'molybdenum', 1e6]];
function micro(n) {
  const o = {};
  for (const [k, off, f] of MICRO) { let v = num(n[off + '_100g']); if (k === 'b9' && v === null) v = num(n['folates_100g']); if (v !== null && v >= 0 && v < 100) o[k] = +(v * f).toPrecision(4); }
  return Object.keys(o).length ? o : undefined;
}
function mapProduct(p) {
  const n = p.nutriments || {};
  let kcal = num(n['energy-kcal_100g']);
  if (kcal === null && num(n['energy-kj_100g']) !== null) kcal = Math.round(num(n['energy-kj_100g']) / 4.184);
  if (kcal === null && num(n['energy_100g']) !== null) kcal = Math.round(num(n['energy_100g']) / 4.184); // energy_100g ist kJ
  const name = pickName(p);
  if (!name || kcal === null) return null;
  return { ean: String(p.code || ''), n: name.slice(0, 80), brand: cleanBrand(p.brands).slice(0, 40), qty: String(p.quantity || '').slice(0, 30),
    k: kcal, p: num(n.proteins_100g) ?? 0, c: num(n.carbohydrates_100g) ?? 0, f: num(n.fat_100g) ?? 0,
    sg: num(p.serving_quantity) || 0,
    s: num(n.sugars_100g), fb: num(n.fiber_100g), sf: num(n['saturated-fat_100g']), na: num(n.salt_100g),
    ns: /^[a-e]$/.test(String(p.nutriscore_grade || '')) ? p.nutriscore_grade : '', mi: micro(n) };
}
// Open Food Facts ist manchmal kurz langsam: 15 s warten, bei Zeitüberschreitung/Netzfehler/5xx einmal neu versuchen.
async function offFetch(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 15000);
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: ctrl.signal });
      if (r.status >= 500 && attempt === 0) continue;
      return { status: r.status, json: r.ok ? await r.json() : null };
    } catch (e) {
      console.error('OFF', attempt + 1, e.name || e.message, url.slice(0, 90));
    } finally { clearTimeout(t); }
  }
  return { status: 0, json: null };
}
function cached(key, maxAgeMs) {
  const row = qCacheGet.get(key);
  return row && Date.now() - row.fetched < maxAgeMs ? JSON.parse(row.v) : undefined;
}
// Wenn OFF nicht antwortet: lieber alte Daten aus dem Cache als gar nichts
const stale = key => { const row = qCacheGet.get(key); return row ? JSON.parse(row.v) : undefined; };

async function offProduct(ean) {
  const key = 'p3:' + ean, hit = cached(key, 30 * 864e5);
  if (hit !== undefined) return hit;
  if (!allow('product', 12)) return { error: 'rate' };
  const fields = 'code,product_name,product_name_de,generic_name,generic_name_de,brands,quantity,serving_quantity,nutriments,nutriscore_grade';
  const { status, json } = await offFetch(`${OFF}/api/v2/product/${ean}.json?fields=${fields}`);
  if (status === 404 || (json && json.status === 0)) { const v = { found: false }; qCacheSet.run(key, JSON.stringify(v), Date.now() - 29 * 864e5); return v; } // 1 Tag merken
  if (!json || !json.product) return stale(key) ?? { error: 'off' };
  const p = mapProduct(json.product);
  const v = p ? { found: true, product: p } : { found: false, incomplete: true };
  qCacheSet.run(key, JSON.stringify(v), Date.now());
  return v;
}

async function offSearch(q) {
  const key = 's3:' + q.toLowerCase(), hit = cached(key, 864e5);
  if (hit !== undefined) return hit;
  if (!allow('search', 8)) return { error: 'rate' };
  const terms = q.replace(/["\\:()[\]{}^~*?!+\-&|/]/g, ' ').trim();
  if (!terms) return { items: [] };
  const u = new URL(OFF_SEARCH);
  u.searchParams.set('q', `${terms} countries:"en:germany"`);
  u.searchParams.set('langs', 'de');
  u.searchParams.set('page_size', '25');
  u.searchParams.set('sort_by', '-unique_scans_n');
  u.searchParams.set('fields', 'code,product_name,brands,quantity,serving_quantity,nutriments,nutriscore_grade');
  const { json } = await offFetch(u.toString());
  if (!json || !Array.isArray(json.hits)) return stale(key) ?? { error: 'off' };
  // Der Suchindex liefert Nährwerte nicht bei jedem Produkt mit. Dann holt die App sie beim Antippen per Barcode nach.
  const v = { items: json.hits.map(h => mapProduct(h) || (pickName(h) && /^\d{8,14}$/.test(String(h.code || ''))
    ? { ean: String(h.code), n: pickName(h).slice(0, 80), brand: cleanBrand(h.brands).slice(0, 40), qty: String(h.quantity || '').slice(0, 30), k: null, p: null, c: null, f: null, sg: num(h.serving_quantity) || 0 }
    : null)).filter(Boolean) };
  qCacheSet.run(key, JSON.stringify(v), Date.now());
  return v;
}

// ---------- Bundeslebensmittelschlüssel (BLS 4.0, Max Rubner-Institut, CC BY 4.0) ----------
// bls/bls.json: [Code, Name, kcal, Eiweiß, Kohlenhydrate, Fett, Zucker, Ballaststoffe, ges. Fett, Salz, {weitere Nährstoffe}] pro 100 g
let BLS = [], BLSIDX = new Map();
try {
  BLS = JSON.parse(fs.readFileSync(path.join(__dirname, 'bls', 'bls.json'), 'utf8')).rows.map(r => ({ r, lc: r[1].toLowerCase(), ns: r[1].toLowerCase().replace(/[\s-]/g, '') }));
  for (const x of BLS) BLSIDX.set(x.r[0], x.r);
  console.log(`BLS geladen: ${BLS.length} Lebensmittel`);
} catch (e) { console.error('BLS nicht geladen:', e.message); }
const blsItem = r => ({ code: r[0], n: r[1], k: r[2], p: r[3] ?? 0, c: r[4] ?? 0, f: r[5] ?? 0, s: r[6], fb: r[7], sf: r[8], na: r[9], mi: r[10], src: 'bls' });
function blsSearch(q) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean); if (!terms.length) return [];
  const hits = [];
  // Auch ohne Leerzeichen vergleichen: „Haferflocken“ findet „Hafer Flocken“
  for (const x of BLS) if (terms.every(t => x.lc.includes(t) || x.ns.includes(t))) {
    // Treffer am Wortanfang, „roh“/Grundform und kurze Namen zuerst
    const first = x.lc.startsWith(terms[0]) || x.ns.startsWith(terms[0]) ? 0 : new RegExp('(^|[\\s,(/-])' + terms[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(x.lc) ? 1 : 2;
    hits.push([first * 1000 + x.lc.length - (/\broh\b/.test(x.lc) ? 15 : 0), x.r]);
  }
  return hits.sort((a, b) => a[0] - b[0]).slice(0, 30).map(h => blsItem(h[1]));
}

// ---------- Routen ----------
const PUBLIC = path.join(__dirname, 'public');
const VENDOR = { '/vendor/zxing.min.js': path.join(__dirname, 'node_modules/@zxing/library/umd/index.min.js') };
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s);

async function api(req, res, url) {
  const p = url.pathname;
  if (p === '/api/login' && req.method === 'POST') {
    const ip = clientIp(req);
    if (tooManyFails(ip)) return send(res, 429, { error: 'Zu viele Versuche. Warte 15 Minuten.' });
    const body = await readBody(req, 4096);
    if (!checkPassword(body.password || '')) { fails.get(ip).push(Date.now()); return send(res, 401, { error: 'Falsches Passwort.' }); }
    fails.delete(ip);
    return send(res, 200, { ok: true }, { 'Set-Cookie': cookie(makeSession(), SESSION_DAYS * 86400) });
  }
  if (p === '/api/logout' && req.method === 'POST') return send(res, 200, { ok: true }, { 'Set-Cookie': cookie('', 0) });
  if (!validSession(req)) return send(res, 401, { error: 'login' });
  // CSRF-Schutz zusätzlich zu SameSite=Strict: schreibende Anfragen nur mit JSON-Header
  if (req.method !== 'GET' && !String(req.headers['content-type'] || '').startsWith('application/json')) return send(res, 415, { error: 'json' });

  if (p === '/api/profile') {
    if (req.method === 'GET') { const r = qGet.get('profile'); return send(res, 200, r ? JSON.parse(r.v) : {}); }
    if (req.method === 'PUT') { const b = await readBody(req); qSet.run('profile', JSON.stringify(b), Date.now()); return send(res, 200, { ok: true }); }
  }
  let m = /^\/api\/day\/(\d{4}-\d{2}-\d{2})$/.exec(p);
  if (m) {
    if (req.method === 'GET') { const r = qGet.get('day-' + m[1]); return send(res, 200, r ? JSON.parse(r.v) : {}); }
    if (req.method === 'PUT') { const b = await readBody(req); qSet.run('day-' + m[1], JSON.stringify(b), Date.now()); return send(res, 200, { ok: true }); }
  }
  if (p === '/api/days' && req.method === 'GET') {
    const from = url.searchParams.get('from'), to = url.searchParams.get('to');
    if (!isDate(from) || !isDate(to)) return send(res, 400, { error: 'datum' });
    const out = {}; for (const r of qRange.all('day-' + from, 'day-' + to)) out[r.k.slice(4)] = JSON.parse(r.v);
    return send(res, 200, out);
  }
  m = /^\/api\/off\/product\/(\d{8,14})$/.exec(p);
  if (m && req.method === 'GET') return send(res, 200, await offProduct(m[1]));
  if (p === '/api/off/search' && req.method === 'GET') {
    const q = String(url.searchParams.get('q') || '').slice(0, 60).trim();
    if (q.length < 2) return send(res, 200, { items: [] });
    return send(res, 200, await offSearch(q));
  }
  if (p === '/api/bls/search' && req.method === 'GET') {
    const q = String(url.searchParams.get('q') || '').slice(0, 60).trim();
    return send(res, 200, { items: q.length < 2 ? [] : blsSearch(q) });
  }
  if (p === '/api/bls/codes' && req.method === 'GET') {
    const codes = String(url.searchParams.get('c') || '').split(',').slice(0, 200);
    return send(res, 200, { items: codes.map(c => BLSIDX.get(c)).filter(Boolean).map(blsItem) }, { 'Cache-Control': 'private, max-age=86400' });
  }
  if (p === '/api/export' && req.method === 'GET') {
    const all = {}; for (const r of db.prepare('SELECT k, v FROM kv').all()) all[r.k] = JSON.parse(r.v);
    return send(res, 200, all, { 'Content-Disposition': 'attachment; filename="teller-export.json"' });
  }
  return send(res, 404, { error: 'not_found' });
}

function serveStatic(req, res, url) {
  let file = VENDOR[url.pathname];
  if (!file) {
    const rel = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname).replace(/^\/+/, '');
    file = path.join(PUBLIC, rel);
    if (!file.startsWith(PUBLIC + path.sep)) return send(res, 403, 'Forbidden', { 'Content-Type': 'text/plain' });
  }
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, 'Nicht gefunden', { 'Content-Type': 'text/plain; charset=utf-8' });
    const ext = path.extname(file);
    const cache = ext === '.html' || url.pathname === '/sw.js' ? 'no-cache' : 'public, max-age=86400';
    send(res, 200, data, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': cache });
  });
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://local');
  try {
    if (url.pathname.startsWith('/api/')) await api(req, res, url);
    else if (req.method === 'GET' || req.method === 'HEAD') serveStatic(req, res, url);
    else send(res, 405, { error: 'method' });
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, e.message === 'too_large' ? 413 : e.message === 'bad_json' ? 400 : 500, { error: 'server' });
  }
}).listen(PORT, () => console.log(`OpenBite läuft auf Port ${PORT}`));
