'use strict';
// OpenBite-Design-Vorschau: ersetzt den Server durch einen Speicher im Browser (nur für diese Seite).
// Kein Netz: Open Food Facts und Barcode sind abgeschaltet. Lebensmittel: Auszug aus dem BLS 4.0 (MRI, CC BY 4.0).
(() => {
  window.OB_APP = true; // kein Service Worker, keine Lichtbrechung (wie in der App)
  const D = window.__OB_PREVIEW; // Beispieldaten + BLS-Auszug, vom Bauskript eingesetzt
  // Beispieldaten relativ zu heute: "@-3" = vor 3 Tagen, "@ms-1000" = vor 1 s
  const day = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv-SE'); };
  const fix = v => typeof v === 'string' && /^@ms-?\d+$/.test(v) ? Date.now() + +v.slice(3) : typeof v === 'string' && /^@-?\d+$/.test(v) ? day(+v.slice(1))
    : Array.isArray(v) ? v.map(fix) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)])) : v;
  const mem = {};
  for (const [k, v] of Object.entries(D.store)) mem[k.replace(/^day-@(-?\d+)$/, (_, n) => 'day-' + day(+n))] = fix(v);
  const store = { get: k => (k in mem ? JSON.parse(JSON.stringify(mem[k])) : null), set: (k, v) => { mem[k] = JSON.parse(JSON.stringify(v)); }, keys: p => Object.keys(mem).filter(k => k.startsWith(p)) };

  const BLS = D.bls.map(r => ({ r, lc: r[1].toLowerCase(), ns: r[1].toLowerCase().replace(/[\s-]/g, '') }));
  const IDX = new Map(BLS.map(x => [x.r[0], x.r]));
  const item = r => ({ code: r[0], n: r[1], k: r[2], p: r[3] ?? 0, c: r[4] ?? 0, f: r[5] ?? 0, s: r[6], fb: r[7], sf: r[8], na: r[9], mi: r[10], src: 'bls' });
  function search(q) {
    const t = q.toLowerCase().split(/\s+/).filter(Boolean); if (!t.length) return [];
    const hits = [];
    for (const x of BLS) if (t.every(w => x.lc.includes(w) || x.ns.includes(w))) hits.push([(x.lc.startsWith(t[0]) || x.ns.startsWith(t[0]) ? 0 : 1000) + x.lc.length - (/\broh\b/.test(x.lc) ? 15 : 0), x.r]);
    return hits.sort((a, b) => a[0] - b[0]).slice(0, 30).map(h => item(h[1]));
  }

  const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
  async function api(u, opt) {
    const p = u.pathname, m = (opt && opt.method || 'GET').toUpperCase(), body = () => opt && opt.body ? JSON.parse(opt.body) : {};
    if (p === '/api/login' || p === '/api/logout') return json({ ok: true });
    if (p === '/api/profile') { if (m === 'PUT') { store.set('profile', body()); return json({ ok: true }); } return json(store.get('profile') || {}); }
    let x = /^\/api\/day\/(\d{4}-\d{2}-\d{2})$/.exec(p);
    if (x) { if (m === 'PUT') { store.set('day-' + x[1], body()); return json({ ok: true }); } return json(store.get('day-' + x[1]) || {}); }
    if (p === '/api/days') { const f = u.searchParams.get('from'), t = u.searchParams.get('to'), o = {}; for (const k of store.keys('day-')) { const d = k.slice(4); if (d >= f && d <= t) o[d] = store.get(k); } return json(o); }
    if (p === '/api/bls/search') { const q = String(u.searchParams.get('q') || '').trim(); return json({ items: q.length < 2 ? [] : search(q) }); }
    if (p === '/api/bls/codes') return json({ items: String(u.searchParams.get('c') || '').split(',').map(c => IDX.get(c)).filter(Boolean).map(item) });
    if (p.startsWith('/api/off/')) return json({ error: 'off' }); // Vorschau: kein Internet
    return json({ error: 'not_found' }, 404);
  }
  const real = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = (input, opt) => {
    const s = typeof input === 'string' ? input : input.url;
    if (s.startsWith('/api/')) return api(new URL(s, 'https://openbite.local'), opt);
    return real ? real(input, opt) : Promise.reject(new Error('offline'));
  };
  window.obScan = () => Promise.resolve(''); // Vorschau: kein Scanner
  document.addEventListener('click', e => {
    const a = e.target.closest('#exportLink, #importBtn'); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    if (window.obToast) window.obToast('In der Vorschau nicht verfügbar');
  }, true);
})();
