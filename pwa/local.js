'use strict';
// OpenBite ohne Server (PWA): Hier läuft alles, was in der Server-Variante der Server erledigt.
// Die Oberfläche (app.js) ruft weiterhin /api/... auf; diese Anfragen werden abgefangen und lokal beantwortet.
// - Profil und Tage: Dateien im privaten App-Speicher (über OpenBiteNative), nichts verlässt das Handy.
// - Lebensmittelsuche: Bundeslebensmittelschlüssel (bls.json) liegt in der App.
// - Open Food Facts: Anfrage geht direkt vom Handy an OFF (nativ, wegen eigenem User-Agent).
(() => {
  window.OB_APP = true;
  document.documentElement.classList.add('app');
  const N = window.OpenBiteNative;

  // ---------- Speicher ----------
  // Ohne nativen Teil (nur zum Testen im Browser) wird localStorage benutzt.
  const store = N ? {
    get: k => { const v = N.get(k); return v ? JSON.parse(v) : null; },
    set: (k, v) => N.set(k, JSON.stringify(v)),
    keys: p => JSON.parse(N.keys(p) || '[]'),
  } : {
    get: k => { const v = localStorage.getItem('ob:' + k); return v ? JSON.parse(v) : null; },
    set: (k, v) => localStorage.setItem('ob:' + k, JSON.stringify(v)),
    keys: p => Object.keys(localStorage).filter(k => k.startsWith('ob:' + p)).map(k => k.slice(3)),
  };

  // ---------- Netz (nur Open Food Facts) ----------
  const pending = new Map(); let seq = 0;
  window.__obCb = (id, status, body) => { const p = pending.get(id); if (p) { pending.delete(id); p({ status, body }); } };
  function httpGet(url) {
    if (!N) return fetch(url).then(async r => ({ status: r.status, body: await r.text() })).catch(() => ({ status: 0, body: '' }));
    return new Promise(res => { const id = ++seq; pending.set(id, res); N.httpGet(id, url); setTimeout(() => window.__obCb(id, 0, ''), 35000); });
  }
  // Barcode-Scanner (Google ML Kit). Ergebnis: Code, '' (abgebrochen) oder null (nicht verfügbar).
  window.obScan = () => !N || !N.scan ? Promise.resolve(null) : new Promise(res => { const id = ++seq; pending.set(id, r => res(r.status === 1 ? r.body : r.status === 2 ? '' : null)); N.scan(id); });

  // ---------- Open Food Facts (wie server.js) ----------
  const OFF = 'https://world.openfoodfacts.org', OFF_SEARCH = 'https://search.openfoodfacts.org/search';
  const buckets = { product: [], search: [] };
  function allow(kind, max) { const now = Date.now(); buckets[kind] = buckets[kind].filter(t => now - t < 60e3); if (buckets[kind].length >= max) return false; buckets[kind].push(now); return true; }
  const num = v => (v === undefined || v === null || v === '' || isNaN(+v)) ? null : +v;
  const cleanBrand = b => String(Array.isArray(b) ? b[0] || '' : b || '').split(',')[0].replace(/^[a-z]{2}:/, '').trim();
  function pickName(p) {
    for (const k of ['product_name_de', 'product_name', 'generic_name_de', 'generic_name']) {
      const v = p[k]; if (typeof v === 'string' && v.trim()) return v.trim();
      if (v && typeof v === 'object') { const s = v.de || v.main || Object.values(v)[0]; if (typeof s === 'string' && s.trim()) return s.trim(); }
    }
    return '';
  }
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
    if (kcal === null && num(n['energy_100g']) !== null) kcal = Math.round(num(n['energy_100g']) / 4.184);
    const name = pickName(p);
    if (!name || kcal === null) return null;
    return { ean: String(p.code || ''), n: name.slice(0, 80), brand: cleanBrand(p.brands).slice(0, 40), qty: String(p.quantity || '').slice(0, 30),
      k: kcal, p: num(n.proteins_100g) ?? 0, c: num(n.carbohydrates_100g) ?? 0, f: num(n.fat_100g) ?? 0, sg: num(p.serving_quantity) || 0,
      s: num(n.sugars_100g), fb: num(n.fiber_100g), sf: num(n['saturated-fat_100g']), na: num(n.salt_100g),
      ns: /^[a-e]$/.test(String(p.nutriscore_grade || '')) ? p.nutriscore_grade : '', mi: micro(n) };
  }
  const cacheGet = (key, maxAge) => { const c = store.get('offc-' + key); return c && Date.now() - c.t < maxAge ? c.v : undefined; };
  const cacheStale = key => { const c = store.get('offc-' + key); return c ? c.v : undefined; };
  const cacheSet = (key, v, t = Date.now()) => store.set('offc-' + key, { v, t });
  const safeKey = s => encodeURIComponent(s.toLowerCase()).slice(0, 120);
  async function offJson(url) {
    for (let i = 0; i < 2; i++) {
      const r = await httpGet(url);
      if (r.status >= 500 && i === 0) continue;
      if (r.status === 0 && i === 0) continue;
      try { return { status: r.status, json: r.status >= 200 && r.status < 300 ? JSON.parse(r.body) : null }; } catch { return { status: r.status, json: null }; }
    }
    return { status: 0, json: null };
  }
  async function offProduct(ean) {
    const key = 'p-' + ean, hit = cacheGet(key, 30 * 864e5); if (hit !== undefined) return hit;
    if (!allow('product', 12)) return { error: 'rate' };
    const fields = 'code,product_name,product_name_de,generic_name,generic_name_de,brands,quantity,serving_quantity,nutriments,nutriscore_grade';
    const { status, json } = await offJson(`${OFF}/api/v2/product/${ean}.json?fields=${fields}`);
    if (status === 404 || (json && json.status === 0)) { const v = { found: false }; cacheSet(key, v, Date.now() - 29 * 864e5); return v; }
    if (!json || !json.product) return cacheStale(key) ?? { error: 'off' };
    const p = mapProduct(json.product), v = p ? { found: true, product: p } : { found: false, incomplete: true };
    cacheSet(key, v); return v;
  }
  async function offSearch(q) {
    const key = 's-' + safeKey(q), hit = cacheGet(key, 864e5); if (hit !== undefined) return hit;
    if (!allow('search', 8)) return { error: 'rate' };
    const terms = q.replace(/["\\:()[\]{}^~*?!+\-&|/]/g, ' ').trim(); if (!terms) return { items: [] };
    const u = new URL(OFF_SEARCH);
    u.searchParams.set('q', `${terms} countries:"en:germany"`); u.searchParams.set('langs', 'de'); u.searchParams.set('page_size', '25');
    u.searchParams.set('sort_by', '-unique_scans_n'); u.searchParams.set('fields', 'code,product_name,brands,quantity,serving_quantity,nutriments,nutriscore_grade');
    const { json } = await offJson(u.toString());
    if (!json || !Array.isArray(json.hits)) return cacheStale(key) ?? { error: 'off' };
    const v = { items: json.hits.map(h => mapProduct(h) || (pickName(h) && /^\d{8,14}$/.test(String(h.code || ''))
      ? { ean: String(h.code), n: pickName(h).slice(0, 80), brand: cleanBrand(h.brands).slice(0, 40), qty: String(h.quantity || '').slice(0, 30), k: null, p: null, c: null, f: null, sg: num(h.serving_quantity) || 0 }
      : null)).filter(Boolean) };
    cacheSet(key, v); return v;
  }

  // ---------- Bundeslebensmittelschlüssel (wie server.js) ----------
  let BLS = null, BLSIDX = null;
  async function loadBls() {
    if (BLS) return;
    const d = await fetch('./bls.json').then(r => r.json());
    BLS = d.rows.map(r => ({ r, lc: r[1].toLowerCase(), ns: r[1].toLowerCase().replace(/[\s-]/g, '') }));
    BLSIDX = new Map(BLS.map(x => [x.r[0], x.r]));
  }
  const blsItem = r => ({ code: r[0], n: r[1], k: r[2], p: r[3] ?? 0, c: r[4] ?? 0, f: r[5] ?? 0, s: r[6], fb: r[7], sf: r[8], na: r[9], mi: r[10], src: 'bls' });
  function blsSearch(q) {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean); if (!terms.length) return [];
    const esc = terms[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), word = new RegExp('(^|[\\s,(/-])' + esc), hits = [];
    for (const x of BLS) if (terms.every(t => x.lc.includes(t) || x.ns.includes(t))) {
      const first = x.lc.startsWith(terms[0]) || x.ns.startsWith(terms[0]) ? 0 : word.test(x.lc) ? 1 : 2;
      hits.push([first * 1000 + x.lc.length - (/\broh\b/.test(x.lc) ? 15 : 0), x.r]);
    }
    return hits.sort((a, b) => a[0] - b[0]).slice(0, 30).map(h => blsItem(h[1]));
  }

  // ---------- Sicherung ----------
  function exportAll() {
    const all = {};
    for (const k of store.keys('')) if (k === 'profile' || k.startsWith('day-')) all[k] = store.get(k);
    return all;
  }
  async function importAll(text) {
    let d; try { d = JSON.parse(text); } catch { throw new Error('Die Datei ist keine OpenBite-Sicherung.'); }
    if (!d || typeof d !== 'object' || !Object.keys(d).some(k => k === 'profile' || /^day-\d{4}-\d{2}-\d{2}$/.test(k))) throw new Error('Die Datei ist keine OpenBite-Sicherung.');
    let n = 0;
    for (const [k, v] of Object.entries(d)) if (k === 'profile' || /^day-\d{4}-\d{2}-\d{2}$/.test(k)) { store.set(k, v); n++; }
    return n;
  }

  // ---------- /api/... abfangen ----------
  const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
  const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
  async function api(url, opt) {
    const p = url.pathname, m = (opt && opt.method || 'GET').toUpperCase();
    const body = () => opt && opt.body ? JSON.parse(opt.body) : {};
    if (p === '/api/login' || p === '/api/logout') return json({ ok: true });
    if (p === '/api/profile') { if (m === 'PUT') { store.set('profile', body()); return json({ ok: true }); } return json(store.get('profile') || {}); }
    let mt = /^\/api\/day\/(\d{4}-\d{2}-\d{2})$/.exec(p);
    if (mt) { if (m === 'PUT') { store.set('day-' + mt[1], body()); return json({ ok: true }); } return json(store.get('day-' + mt[1]) || {}); }
    if (p === '/api/days') {
      const from = url.searchParams.get('from'), to = url.searchParams.get('to'); if (!isDate(from) || !isDate(to)) return json({ error: 'datum' }, 400);
      const out = {}; for (const k of store.keys('day-')) { const d = k.slice(4); if (d >= from && d <= to) out[d] = store.get(k); }
      return json(out);
    }
    mt = /^\/api\/off\/product\/(\d{8,14})$/.exec(p); if (mt) return json(await offProduct(mt[1]));
    if (p === '/api/off/search') { const q = String(url.searchParams.get('q') || '').slice(0, 60).trim(); return json(q.length < 2 ? { items: [] } : await offSearch(q)); }
    if (p === '/api/bls/search') { await loadBls(); const q = String(url.searchParams.get('q') || '').slice(0, 60).trim(); return json({ items: q.length < 2 ? [] : blsSearch(q) }); }
    if (p === '/api/bls/codes') { await loadBls(); return json({ items: String(url.searchParams.get('c') || '').split(',').slice(0, 200).map(c => BLSIDX.get(c)).filter(Boolean).map(blsItem) }); }
    if (p === '/api/export') return json(exportAll());
    return json({ error: 'not_found' }, 404);
  }
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, opt) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    if (url.origin === location.origin && url.pathname.startsWith('/api/')) return api(url, opt).catch(e => json({ error: String(e && e.message || e) }, 500));
    return realFetch(input, opt);
  };

  // ---------- Export / Import / Version in der Oberfläche ----------
  const say = t => { if (typeof window.obToast === 'function') window.obToast(t); else alert(t); };
  document.addEventListener('click', async e => {
    const a = e.target.closest('#exportLink, #importBtn'); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    if (a.id === 'exportLink') {
      const name = `openbite-sicherung-${new Date().toLocaleDateString('sv-SE')}.json`, text = JSON.stringify(exportAll(), null, 1);
      if (N && N.saveFile) say(N.saveFile(name, 'application/json', text));
      else { // Browser/iPhone: Teilen-Menü („In Dateien sichern“) oder Download
        const file = new File([text], name, { type: 'application/json' });
        try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'OpenBite-Sicherung' }); return; } } catch (err) { if (err && err.name === 'AbortError') return; }
        const a2 = document.createElement('a'); a2.href = URL.createObjectURL(file); a2.download = name; document.body.appendChild(a2); a2.click(); setTimeout(() => { URL.revokeObjectURL(a2.href); a2.remove(); }, 1000);
        say('Sicherung gespeichert');
      }
    } else {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json,*/*';
      inp.onchange = async () => {
        const f = inp.files && inp.files[0]; if (!f) return;
        try {
          const text = await f.text();
          if (!confirm('Sicherung einspielen? Vorhandene Tage mit gleichem Datum und das Profil werden überschrieben.')) return;
          const n = await importAll(text);
          for (const k of Object.keys(localStorage)) if (k.startsWith('teller:')) localStorage.removeItem(k); // Zwischenspeicher der Oberfläche leeren
          say(`${n} Einträge eingespielt.`); setTimeout(() => location.reload(), 900);
        } catch (err) { say(err.message || 'Import fehlgeschlagen'); }
      };
      inp.click();
    }
  }, true);
  document.addEventListener('DOMContentLoaded', () => {
    const v = N && N.version ? N.version() : ''; const el = document.getElementById('appVer'); if (el && v) el.textContent = 'Version ' + v;
  });
})();
