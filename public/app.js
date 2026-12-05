'use strict';
{
// Schnellere Datumsformatierung: Formatierer zwischenspeichern (gleiches Ergebnis wie toLocale…String)
{
  const FC = new Map(), DP = Date.prototype, oD = DP.toLocaleDateString, oT = DP.toLocaleTimeString;
  const get = (l, o) => { const k = l + '|' + JSON.stringify(o); let f = FC.get(k); if (!f) { f = new Intl.DateTimeFormat(l, o); FC.set(k, f); } return f; };
  const has = (o, ks) => ks.some(k => o[k] !== undefined);
  DP.toLocaleDateString = function (l, o) { try { o = Object.assign({}, o); if (!has(o, ['weekday', 'year', 'month', 'day', 'dateStyle', 'timeStyle'])) Object.assign(o, { year: 'numeric', month: 'numeric', day: 'numeric' }); return get(l, o).format(this); } catch { return oD.call(this, l, o); } };
  DP.toLocaleTimeString = function (l, o) { try { o = Object.assign({}, o); if (!has(o, ['hour', 'minute', 'second', 'dayPeriod', 'fractionalSecondDigits', 'dateStyle', 'timeStyle'])) Object.assign(o, { hour: 'numeric', minute: 'numeric', second: 'numeric' }); return get(l, o).format(this); } catch { return oT.call(this, l, o); } };
}
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r0 = n => Math.round(+n || 0);
const de = (n, d = 0) => (+n || 0).toLocaleString('de-DE', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const MEALS = [['fr', 'Frühstück'], ['mi', 'Mittagessen'], ['ab', 'Abendessen'], ['sn', 'Snacks']];
// Richtwerte pro 100 g: Name, kcal, Eiweiß, Kohlenhydrate, Fett, Einheit, Gramm pro Einheit
// BLS-Codes: Nährwerte der Grundnahrungsmittel kommen aus dem Bundeslebensmittelschlüssel (Max Rubner-Institut, CC BY 4.0)
const BLSCODE = {"Haferflocken": "C133000", "Vollkornbrot": "B101000", "Mischbrot": "B271000", "Brötchen": "B511000", "Toastbrot": "B314000", "Knäckebrot": "B6A2000", "Cornflakes": "C515000", "Müsli ohne Zucker": "C512300", "Reis, gekocht": "C352032", "Nudeln, gekocht": "E401032", "Kartoffeln, gekocht": "K110132", "Pommes frites": "X654042", "Hähnchenbrust, roh": "V416100", "Hackfleisch gemischt, roh": "U050100", "Lachs, roh": "T410100", "Thunfisch im eigenen Saft": "T121902", "Ei": "E111100", "Kochschinken": "W424000", "Salami": "W140000", "Tofu natur": "H861000", "Milch 1,5 %": "M111200", "Milch 3,5 %": "M111300", "Haferdrink": "C660000", "Magerquark": "M713100", "Skyr natur": "M710100", "Naturjoghurt 3,5 %": "M141300", "Gouda": "M402600", "Mozzarella": "M032100", "Frischkäse natur": "M710800", "Butter": "Q630000", "Olivenöl": "Q120000", "Apfel": "F110100", "Banane": "F503100", "Orange": "F603100", "Erdbeeren": "F301100", "Tomate": "G561100", "Gurke": "G520100", "Paprika, rot": "G543100", "Brokkoli": "G312100", "Möhre": "G620100", "Zwiebel": "G480100", "Spinat": "G211100", "Kopfsalat": "G105100", "Linsen, gekocht": "H730132", "Kichererbsen, Dose abgetropft": "H720902", "Nuss-Nougat-Creme": "S145000", "Erdnussbutter": "H110800", "Mandeln": "H210100", "Vollmilchschokolade": "S539900", "Gummibärchen": "S361000", "Kartoffelchips": "K280100", "Pizza Margherita (TK)": "X912033", "Döner Kebab": "Y921162", "Cola": "N330000", "Cola zero": "N331000", "Orangensaft": "F603600", "Bier": "P163000", "Kaffee, schwarz": "N410100", "Zucker": "S111000", "Honig": "S120000"};
const FOODS = [
['Haferflocken',370,13.5,59,7,'EL',10],['Vollkornbrot',215,7,39,1.2,'Scheibe',50],['Mischbrot',225,6.5,45,1.2,'Scheibe',50],
['Brötchen',265,9,52,1.5,'Stück',60],['Toastbrot',260,8,48,3.5,'Scheibe',25],['Knäckebrot',350,9,68,1.5,'Scheibe',10],
['Cornflakes',378,7,84,0.9,'Portion',30],['Müsli ohne Zucker',360,10,60,7,'Portion',50],
['Reis, gekocht',130,2.7,28,0.3],['Nudeln, gekocht',150,5.5,30,0.9],['Kartoffeln, gekocht',72,2,15,0.1,'Stück',80],
['Pommes frites',290,3.5,36,15,'Portion',150],['Hähnchenbrust, roh',110,23,0,1.5],['Hackfleisch gemischt, roh',250,19,0,19],
['Lachs, roh',200,20,0,13],['Thunfisch im eigenen Saft',110,25,0,1,'Dose',150],['Ei',155,13,0.7,11,'Stück',60],
['Kochschinken',110,19,1,3.5,'Scheibe',20],['Salami',380,22,1,32,'Scheibe',10],['Tofu natur',120,13,1.5,7],
['Milch 1,5 %',47,3.4,4.8,1.5,'Glas',200],['Milch 3,5 %',64,3.3,4.8,3.6,'Glas',200],['Haferdrink',45,0.6,6.8,1.5,'Glas',200],
['Magerquark',67,12,4,0.3,'Becher',250],['Skyr natur',63,11,4,0.2,'Becher',150],['Naturjoghurt 3,5 %',61,3.4,4.4,3.5,'Becher',150],
['Gouda',365,25,0,29,'Scheibe',25],['Mozzarella',250,18,1,19,'Kugel',125],['Frischkäse natur',230,5.5,3.5,21.5,'EL',20],
['Butter',740,0.7,0.6,82,'TL',5],['Olivenöl',884,0,0,100,'EL',10],
['Apfel',52,0.3,12,0.4,'Stück',150],['Banane',93,1.1,20,0.2,'Stück',120],['Orange',47,1,9,0.2,'Stück',150],['Erdbeeren',32,0.7,5.5,0.4],
['Tomate',18,0.9,2.6,0.2,'Stück',80],['Gurke',12,0.6,1.8,0.1],['Paprika, rot',30,1,5,0.3,'Stück',150],['Brokkoli',34,3.8,2.7,0.4],
['Möhre',36,0.9,6.5,0.2,'Stück',80],['Zwiebel',40,1.2,8,0.1,'Stück',80],['Spinat',23,2.9,0.6,0.4],['Kopfsalat',15,1.3,1.2,0.2],
['Linsen, gekocht',116,9,20,0.4],['Kichererbsen, Dose abgetropft',120,7,16,2.5],
['Nuss-Nougat-Creme',540,6,57,31,'TL',10],['Erdnussbutter',600,25,13,50,'EL',15],['Mandeln',600,21,6,52,'Handvoll',25],
['Vollmilchschokolade',535,7.5,55,31,'Stück',6],['Gummibärchen',340,7,77,0.1,'Handvoll',25],['Kartoffelchips',535,6,50,34,'Handvoll',25],
['Pizza Margherita (TK)',240,10,30,9,'Pizza',350],['Döner Kebab',215,12,20,10,'Stück',400],
['Cola',42,0,10.6,0,'Glas',250],['Cola zero',0.3,0,0,0,'Glas',250],['Orangensaft',45,0.7,10,0.2,'Glas',200],['Bier',43,0.5,3,0,'Flasche',500],
['Kaffee, schwarz',2,0.2,0.3,0,'Tasse',200],['Zucker',400,0,100,0,'TL',5],['Honig',310,0.4,76,0,'TL',8],['Proteinpulver (Whey)',380,75,8,5,'Portion',30]
].map(a => ({ n: a[0], k: a[1], p: a[2], c: a[3], f: a[4], u: a[5] || '', ug: a[6] || 0, src: 'basis', code: BLSCODE[a[0]] }));

const DEF = { sex: 'm', age: '', height: '', weight: '', goal: '', act: 1.2, pace: 0.5, water: 2500, fastH: 16, fastStart: null, fastLog: [], custom: [], recentFoods: [], weights: [], macro: 'std', stepGoal: 8000, dishes: [], measures: [] };
// Makro-Verteilung: Anteil der Kalorien aus Kohlenhydraten, Eiweiß, Fett
const MACROS = { std: [.45, .25, .30, 'Ausgewogen (45 / 25 / 30)'], prot: [.35, .40, .25, 'High Protein (35 / 40 / 25)'], lowcarb: [.25, .35, .40, 'Low Carb (25 / 35 / 40)'], keto: [.05, .25, .70, 'Keto (5 / 25 / 70)'], aufbau: [.50, .20, .30, 'Aufbau zum Zunehmen (50 / 20 / 30)'] };
const targets = b => { const m = MACROS[P.macro] || MACROS.std; return { c: b * m[0] / 4, p: b * m[1] / 4, f: b * m[2] / 9, s: b * .10 / 4, sf: b * .10 / 9, fb: 30, na: 6 }; };
const MEASURES = [['bauch', 'Bauchumfang', 'cm'], ['huefte', 'Hüftumfang', 'cm'], ['brust', 'Brustumfang', 'cm'], ['arm', 'Oberarm', 'cm'], ['bein', 'Oberschenkel', 'cm'], ['fett', 'Körperfett', '%']];
const STAGES = [[0, 'Verdauung', 'Der Körper verarbeitet die letzte Mahlzeit.'], [4, 'Blutzucker sinkt', 'Insulin fällt, die Speicher werden angezapft.'], [8, 'Umstellung', 'Die Zuckerspeicher in der Leber leeren sich.'], [12, 'Fettverbrennung', 'Der Körper greift stärker auf Fett zurück.'], [16, 'Ketose beginnt', 'Die Leber bildet mehr Ketonkörper.'], [24, 'Langes Fasten', 'Nur mit Erfahrung und viel Trinken.']];
const stepKcal = st => (+st || 0) * 0.00057 * (+P.weight || 75);
const nsBadge = g => g ? `<span class="ns ns-${g}" title="Nutri-Score ${g.toUpperCase()}">${g.toUpperCase()}</span>` : '';
let P = Object.assign({}, DEF);
const tk = () => new Date().toLocaleDateString('sv-SE');
const shift = (k, n) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv-SE'); };
let cur = tk(), tab = 'diary', picked = null, offResults = [], blsResults = [], newEan = '';
// BLS-Werte der Grundnahrungsmittel (vom Server, im Gerät zwischengespeichert)
const BLSV = {};
const blsVals = x => ({ k: x.k, p: x.p, c: x.c, f: x.f, s: x.s, fb: x.fb, sf: x.sf, na: x.na, mi: x.mi });
function applyBls(items) { for (const x of items) BLSV[x.code] = blsVals(x); for (const f of FOODS) if (f.code && BLSV[f.code]) Object.assign(f, BLSV[f.code]); }
const days = {}, loaded = new Set();
const emptyDay = () => ({ fr: [], mi: [], ab: [], sn: [], water: 0, sport: [] });
// Lokaler Speicher mit Zwischenspeicher (localStorage ist in Safari langsam)
const LSC = new Map();
const lsGet = k => { try { let v = LSC.get(k); if (v === undefined) { v = localStorage.getItem('teller:' + k); LSC.set(k, v); } return v ? JSON.parse(v) : null; } catch { return null; } };
const lsSet = (k, v) => { const j = JSON.stringify(v); LSC.set(k, j); try { localStorage.setItem('teller:' + k, j); } catch {} };
const setSync = t => { $('#sync').textContent = t === 'Gespeichert' ? '' : t; };

// ---------- Server ----------
async function api(method, url, body) {
  const r = await fetch(url, { method, credentials: 'same-origin',
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : {}, body: body !== undefined ? JSON.stringify(body) : undefined });
  if (r.status === 401) { showLogin(); throw new Error('login'); }
  if (!r.ok) throw new Error('http ' + r.status);
  return r.json();
}
const pending = {}, busy = {}, timers = {};
function save(key, url, v) {
  lsSet(key, v); pending[key] = { url, v: JSON.parse(JSON.stringify(v)) };
  clearTimeout(timers[key]); timers[key] = setTimeout(() => flush(key), 600); setSync('Speichert…');
}
async function flush(key) {
  if (busy[key] || !pending[key]) return;
  const { url, v } = pending[key]; delete pending[key]; busy[key] = true;
  let ok = true;
  try { await api('PUT', url, v); if (!Object.keys(pending).length) setSync('Gespeichert'); }
  catch (e) {
    ok = false;
    if (e.message !== 'login') { setSync('Offline, wird nachgeholt'); if (!pending[key]) pending[key] = { url, v }; clearTimeout(timers[key]); timers[key] = setTimeout(() => flush(key), 15000); }
  }
  busy[key] = false; if (ok && pending[key]) flush(key);
}
const saveP = () => save('profile', '/api/profile', P);
const saveDay = k => save('day-' + k, '/api/day/' + k, days[k]);
const getDay = k => days[k] || (days[k] = Object.assign(emptyDay(), lsGet('day-' + k) || {}));
async function ensureDay(k) {
  if (loaded.has(k)) return getDay(k);
  try { const d = await api('GET', '/api/day/' + k); days[k] = Object.assign(emptyDay(), d); lsSet('day-' + k, days[k]); loaded.add(k); }
  catch { getDay(k); }
  return days[k];
}

// ---------- Rechnen ----------
const GAIN = () => +P.pace < 0;
// Ist ein Tag „daneben“? Abnehmen/halten: über dem Budget. Zunehmen: deutlich (mehr als 10 %) unter dem Ziel.
const missed = (kcal, budget) => GAIN() ? kcal < budget * .9 : kcal > budget;
function calc() {
  const w = +P.weight, h = +P.height, a = +P.age;
  if (!(w && h && a)) return { ok: false, goal: 2000 };
  const bmr = 10 * w + 6.25 * h - 5 * a + (P.sex === 'm' ? 5 : -161), tdee = bmr * (+P.act);
  // Negatives Tempo = zunehmen (Überschuss). Die Untergrenze gilt nur beim Abnehmen.
  const floor = P.sex === 'm' ? 1500 : 1200; let g = tdee - (+P.pace) * 7700 / 7; const floored = +P.pace > 0 && g < floor; if (+P.pace > 0) g = Math.max(g, floor);
  return { ok: true, bmr, tdee, goal: Math.round(g / 10) * 10, floored };
}
function totals(d) {
  const t = { kcal: 0, p: 0, c: 0, f: 0, s: 0, fb: 0, sf: 0, na: 0, n: 0, miss: 0, mi: {} };
  for (const [m] of MEALS) for (const e of d[m] || []) {
    for (const x of ['kcal', 'p', 'c', 'f', 's', 'fb', 'sf', 'na']) t[x] += +e[x] || 0;
    if (e.mi) for (const [k, v] of Object.entries(e.mi)) t.mi[k] = (t.mi[k] || 0) + (+v || 0);
    t.n++; if (e.s == null && e.fb == null && e.sf == null && e.na == null) t.miss++;
  }
  t.steps = stepKcal(d.steps);
  t.burn = (d.sport || []).reduce((s, x) => s + (+x.kcal || 0), 0) + t.steps; return t;
}
function dayLabel(k) {
  const t = tk(); if (k === t) return 'Heute'; if (k === shift(t, -1)) return 'Gestern'; if (k === shift(t, 1)) return 'Morgen';
  return new Date(k + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });
}

// ---------- Ansichten ----------
const MSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>', PSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>';
const TSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12M10.5 11v5M13.5 11v5"/></svg>';
// Anzahl eines Eintrags ändern: Werte werden aus der Einzelportion (e.b) neu berechnet
const QK = ['kcal', 'p', 'c', 'f', 's', 'fb', 'sf', 'na'];
function setQty(e, n) {
  const q = e.q || 1; n = Math.max(1, Math.min(99, n));
  if (!e.b) { e.b = {}; for (const x of QK) if (typeof e[x] === 'number') e.b[x] = e[x] / q; if (e.mi) e.b.mi = Object.fromEntries(Object.entries(e.mi).map(([a, v]) => [a, typeof v === 'number' ? v / q : v])); }
  for (const x of QK) if (typeof e.b[x] === 'number') e[x] = Math.round(e.b[x] * n * 100) / 100;
  if (e.b.mi) e.mi = Object.fromEntries(Object.entries(e.b.mi).map(([a, v]) => [a, typeof v === 'number' ? Math.round(v * n * 1000) / 1000 : v]));
  e.q = n; if (n === 1) { delete e.q; delete e.b; }
}
const XSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const DROP = '<svg viewBox="0 0 18 24" aria-hidden="true"><path d="M9 1.8C9 1.8 2.2 9.8 2.2 15.2a6.8 6.8 0 0013.6 0C15.8 9.8 9 1.8 9 1.8z"/></svg>';
function setRing(el, frac) {
  const c = 2 * Math.PI * +el.getAttribute('r');
  el.style.strokeDasharray = c.toFixed(2); el.style.strokeDashoffset = (c * (1 - Math.max(0, Math.min(1, frac || 0)))).toFixed(2);
}
const hasEntries = d => !!d && (MEALS.some(([m]) => (d[m] || []).length) || +d.water > 0 || (d.sport || []).length > 0);
const longDate = k => new Date(k + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
let centered = null;
const openMeals = new Set();
// Vorgewählte Mahlzeit nach Uhrzeit: <10 Frühstück, <15 Mittagessen, <17 Snacks, sonst Abendessen
const defaultMeal = () => { const h = new Date().getHours(); return h < 10 ? 'fr' : h < 15 ? 'mi' : h < 17 ? 'sn' : 'ab'; };
// Tagesleiste: ganze Wochen (Mo bis So), durchgehend scrollbar, rastet auf Wochen ein; lädt am Rand weitere Wochen nach
const monday = k => { const d = new Date(k + 'T12:00:00'); return shift(k, -((d.getDay() + 6) % 7)); };
let stripFrom = null, stripTo = null, stripHtml = '';
function stripRange() {
  const t = tk(), lo = monday(cur < t ? cur : t), hi = shift(monday(cur > t ? cur : t), 6);
  if (!stripFrom || lo < stripFrom) stripFrom = shift(lo, -7 * 8);
  if (!stripTo || hi > stripTo) stripTo = shift(hi, 7 * 4);
}
function renderStrip() {
  stripRange();
  const t = tk(), g = calc().goal, s = $('#strip'); let h = '';
  const WDS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'], WDL = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const p2 = n => (n < 10 ? '0' : '') + n, dt = new Date(stripFrom + 'T12:00:00');
  for (let k = stripFrom; k <= stripTo; dt.setDate(dt.getDate() + 1), k = `${dt.getFullYear()}-${p2(dt.getMonth() + 1)}-${p2(dt.getDate())}`) {
    const raw = days[k] || lsGet('day-' + k), dd = raw ? Object.assign(emptyDay(), raw) : null, has = hasEntries(dd);
    const tt = has ? totals(dd) : null, over = has && (GAIN() ? k < t : true) && missed(tt.kcal, g + tt.burn);
    const pct = has ? Math.min(1, tt.kcal / Math.max(1, g + tt.burn)) : 0, C = 106.8;
    h += `<button class="dy${dt.getDay() === 1 ? ' wks' : ''}${k === cur ? ' on' : ''}${k === t ? ' today' : ''}${k > t ? ' fut' : ''}${over ? ' over' : ''}" data-day="${k}" aria-label="${WDL[dt.getDay()]}, ${dt.getDate()}. ${MON[dt.getMonth()]}${has ? `, ${de(r0(tt.kcal))} kcal` : ''}"${k === cur ? ' aria-current="date"' : ''}><small>${WDS[dt.getDay()]}</small><span class="dr"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="tr" cx="20" cy="20" r="17"/>${pct ? `<circle class="pr" cx="20" cy="20" r="17" stroke-dasharray="${(pct * C).toFixed(1)} ${C}"/>` : ''}</svg><b>${dt.getDate()}</b></span></button>`;
  }
  const keep = s.scrollLeft, first = s.firstElementChild && s.firstElementChild.dataset.day;
  if (h !== stripHtml) { stripHtml = h; s.innerHTML = h; } // nur neu aufbauen, wenn sich etwas geändert hat
  if (centered !== cur) { const m = s.querySelector(`[data-day="${monday(cur)}"]`); if (m && s.clientWidth) { s.scrollLeft = m.offsetLeft - s.firstElementChild.offsetLeft; centered = cur; } }
  else if (first) { const f = s.querySelector(`[data-day="${first}"]`); s.scrollLeft = keep + (f ? f.offsetLeft - s.firstElementChild.offsetLeft : 0); }
  stripHead();
}
// Monat über der Leiste und „Heute“-Knopf, wenn man woanders ist
function stripHead() {
  const s = $('#strip'), w = s.clientWidth / 7; if (!w) return;
  const i = Math.max(0, Math.round(s.scrollLeft / w)), mid = s.children[i + 3]; if (!mid) return;
  const d = new Date(mid.dataset.day + 'T12:00:00'), t = tk();
  $('#stMon').textContent = d.toLocaleDateString('de-DE', d.getFullYear() === new Date().getFullYear() ? { month: 'long' } : { month: 'long', year: 'numeric' });
  const wk = [...s.children].slice(i, i + 7).some(c => c.dataset.day === t);
  $('#stToday').hidden = wk && cur === t;
}
let stripBusy = false;
function stripEdge() {
  const s = $('#strip'); if (stripBusy || !s.clientWidth) return;
  const nearL = s.scrollLeft < s.clientWidth * 1.5, nearR = s.scrollLeft > s.scrollWidth - s.clientWidth * 2.5;
  if (!nearL && !nearR) return;
  stripBusy = true;
  requestAnimationFrame(() => {
    if (nearL) stripFrom = shift(stripFrom, -7 * 8);
    if (nearR) stripTo = shift(stripTo, 7 * 8);
    renderStrip(); stripBusy = false;
  });
}
for (const ev of ['scroll', 'scrollend', 'touchend']) $('#strip').addEventListener(ev, () => setTimeout(() => { stripEdge(); stripHead(); }, ev === 'touchend' ? 400 : 0), { passive: true });
$('#stToday').addEventListener('click', () => { cur = tk(); centered = null; renderDiary(); ensureDay(cur).then(renderDiary); });
// Ausweichlösung (Safari meldet nicht jedes Scrollen): Rand der Leiste beobachten
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) stripEdge(); }, { root: $('#strip'), threshold: 0 });
  new MutationObserver(() => { io.disconnect(); const s = $('#strip'); if (s.children.length > 14) { io.observe(s.children[7]); io.observe(s.children[s.children.length - 8]); } }).observe($('#strip'), { childList: true });
}
function renderDiary() {
  const d = getDay(cur), t = totals(d), g = calc(), budget = g.goal + t.burn, left = budget - t.kcal, over = left < 0;
  const tg = targets(budget), wGoal = +P.water || 2500, t0 = tk(), y = getDay(shift(cur, -1));
  const hr = new Date().getHours(), hi = hr >= 5 && hr < 11 ? 'Guten Morgen' : hr >= 17 && hr < 23 ? 'Guten Abend' : 'Hallo', nm = String(P.name || '').trim();
  // Kopf: Datumszeile klein, darunter Begrüßung (heute) bzw. Gestern/Morgen/Wochentag
  $('#dateline').textContent = longDate(cur); $('#dateline').hidden = false;
  $('#ttl').textContent = cur === t0 ? (nm ? `${hi}, ${nm}` : hi) : cur === shift(t0, -1) ? 'Gestern' : cur === shift(t0, 1) ? 'Morgen' : new Date(cur + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'long' });
  $('#sub').textContent = '';
  $('.rings').setAttribute('aria-label', `Kalorien ${de(r0(t.kcal))} von ${de(r0(budget))}, Wasser ${de(d.water / 1000, 2)} von ${de(wGoal / 1000, 1)} Liter, Eiweiß ${r0(t.p)} von ${r0(tg.p)} Gramm`);
  $('#glasses').setAttribute('aria-label', `Wasser: ${de(d.water / 1000, 2)} von ${de(wGoal / 1000, 1)} Liter`);
  const gain = GAIN();
  const dl = (n, t) => `<b>${n}</b> <span>${t}</span>`;
  if (gain) $('#dLabel').innerHTML = left > 0 ? dl(de(r0(left)), 'kcal fehlen') : left < 0 ? dl('+' + de(r0(-left)), 'kcal über Ziel') : dl('Ziel', 'erreicht');
  else $('#dLabel').innerHTML = over ? dl(de(r0(-left)), 'kcal zu viel') : dl(de(r0(left)), 'kcal übrig');
  $('#dDate').textContent = longDate(cur);
  const pill = $('#pill');
  if (gain) { const low = t.kcal < budget * .9; pill.className = 'pill' + (low && t.kcal ? ' p2' : ''); pill.textContent = !t.kcal ? 'noch leer' : low ? 'unter Ziel' : 'Ziel erreicht'; }
  else { pill.className = 'pill' + (over ? ' p3' : left < budget * .1 && t.kcal ? ' p2' : ''); pill.textContent = over ? 'über dem Ziel' : !t.kcal ? 'noch leer' : left < budget * .1 ? 'fast erreicht' : 'im Rahmen'; }
  setRing($('#rK'), t.kcal / budget); setRing($('#rW'), d.water / wGoal); setRing($('#rP'), t.p / tg.p);
  $('.rings').classList.toggle('over', over && !gain);
  $('#lgK').className = over && !gain ? 'cr' : 'cg';
  $('#lgK').innerHTML = `${de(r0(t.kcal))}<i> von ${de(r0(budget))}</i>`;
  $('#lgW').innerHTML = `${de(d.water / 1000, 2)}<i> von ${de(wGoal / 1000, 1)} l</i>`;
  $('#lgP').innerHTML = `${r0(t.p)}<i> von ${r0(tg.p)} g</i>`;
  $('#mini').innerHTML = `<div>Kohlenhydrate<b>${r0(t.c)} / ${r0(tg.c)} g</b></div><div>Fett<b>${r0(t.f)} / ${r0(tg.f)} g</b></div><div>Verbrannt<b>${de(r0(t.burn))} kcal</b></div>`;
  $('#profHint').hidden = g.ok;
  $('#mealSum').textContent = `${de(r0(t.kcal))} kcal`;
  $('#meals').innerHTML = MEALS.map(([k, n]) => {
    const items = d[k], sum = items.reduce((a, e) => a + (+e.kcal || 0), 0), open = openMeals.has(k + cur);
    if (!items.length) {
      const yest = (y[k] || []).length ? `<button class="pillbtn sm" data-copy="${k}">Wie gestern</button>` : '';
      return `<div class="mrow empty"><button class="mmain" data-add="${k}"><b>${n}</b><small class="now">Jetzt eintragen</small></button>${yest}</div>`;
    }
    const list = items.map(e => ((e.q || 1) > 1 ? e.q + '× ' : '') + esc(e.name)).join(', ');
    return `<div class="mrow${open ? ' open' : ''}"><button class="mmain" data-mo="${k}" aria-expanded="${open}"><b>${n}</b><small>${list}</small></button><span class="kc num">${de(r0(sum))}</span><svg class="chev" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6"/></svg></div>${open ? `<div class="mbody">${
      items.map((e, i) => { const q = e.q || 1; return `<div class="erow qrow"><div><b>${esc(e.name)}</b><small><span class="ek">${de(r0(e.kcal))} kcal</span>${e.amt ? ' · ' : ''}${q > 1 ? q + ' × ' : ''}${esc(e.amt || '')}</small><small>${r0(e.p)} g E · ${r0(e.c)} g KH · ${r0(e.f)} g F</small></div><div class="qty" role="group" aria-label="Anzahl ${esc(e.name)}">${q > 1 ? `<button data-qm="${k}:${i}" aria-label="Eine Portion weniger">${MSVG}</button>` : `<button data-del="${k}:${i}" aria-label="${esc(e.name)} löschen">${TSVG}</button>`}<b aria-live="polite">${q}×</b><button data-qp="${k}:${i}" aria-label="Eine Portion mehr">${PSVG}</button></div></div>`; }).join('')
      }<div class="mact"><button class="pillbtn sm" data-add="${k}">+ Hinzufügen</button><button class="pillbtn sm grey" data-cp="${k}">Kopieren</button></div></div>` : ''}`;
  }).join('');
  // Kacheln: Wasser, Schritte, Bewegung
  $('#tWv').textContent = `${de(d.water / 1000, 2)} l`; $('#tWs').textContent = `von ${de(wGoal / 1000, 1)} l`;
  $('#tSv').textContent = de(+d.steps || 0); $('#tSs').textContent = `von ${de(+P.stepGoal || 8000)}`;
  $('#tBv').textContent = '+' + de(r0(t.burn));
  $('#fabT').textContent = MEALS.find(m => m[0] === defaultMeal())[1] + ' eintragen';
  const n = Math.max(1, Math.ceil(wGoal / 250)), full = Math.round(d.water / 250);
  $('#glasses').innerHTML = Array.from({ length: Math.max(n, full) }, (_, i) => `<button class="drop${i < full ? ' on' : ''}" data-glass="${i}" aria-label="${de((i + 1) * .25, 2)} l">${DROP}</button>`).join('');
  $('#wTxt').textContent = `${de(d.water / 1000, 2)} von ${de(wGoal / 1000, 1)} l`;
  $('#sport').innerHTML = d.sport.map((s, i) => `<div class="erow"><div><b>${esc(s.name)}</b>${s.min ? `<small>${de(s.min)} min</small>` : ''}</div><span class="num">${de(r0(s.kcal))} kcal</span><button class="x" data-sdel="${i}" aria-label="${esc(s.name)} löschen">${XSVG}</button></div>`).join('');
  $('#sTxt').textContent = de(r0(t.burn - t.steps)) + ' kcal';
  if (document.activeElement !== $('#steps')) $('#steps').value = d.steps || '';
  $('#stepTxt').textContent = `${de(+d.steps || 0)} von ${de(+P.stepGoal || 8000)} · ${de(r0(t.steps))} kcal`;
  if (document.activeElement !== $('#dNote')) $('#dNote').value = d.note || '';
  const row = (name, v, goal, unit, max, sub) => {
    const pc = goal ? Math.min(100, v / goal * 100) : 0, bad = max && v > goal;
    return `<div class="nrow${sub ? ' sub' : ''}"><span>${name}</span><div class="wbar"><i class="${bad ? 'over' : ''}" style="width:${pc}%"></i></div><b class="num">${de(v, v < 10 ? 1 : 0)}<i> / ${de(r0(goal))}${unit}${max ? ' max.' : ''}</i></b></div>`;
  };
  $('#nutr').innerHTML = row('Kohlenhydrate', t.c, tg.c, ' g') + row('davon Zucker', t.s, tg.s, ' g', 1, 1) + row('Ballaststoffe', t.fb, tg.fb, ' g', 0, 1)
    + row('Eiweiß', t.p, tg.p, ' g') + row('Fett', t.f, tg.f, ' g') + row('davon gesättigt', t.sf, tg.sf, ' g', 1, 1) + row('Salz', t.na, tg.na, ' g', 1);
  renderMicro(t); renderTip(); updateFlame();
  // Gewicht des gewählten Tages
  const wd = P.weights.find(w => w.d === cur), last = [...P.weights].filter(w => w.d <= cur).sort((a, b) => a.d < b.d ? -1 : 1).pop();
  if (document.activeElement !== $('#dW')) $('#dW').value = wd ? wd.kg : '';
  $('#wtTxt').textContent = wd ? 'eingetragen' : last ? `zuletzt ${de(last.kg, 1)} kg am ${new Date(last.d + 'T12:00:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' })}` : 'morgens nach dem Aufstehen';
  // Nährwerte eingeklappt: die wichtigsten Werte in einer Zeile
  const tgx = targets(budget), bad = (v, g) => v > g ? ' class="up"' : '';
  $('#nutSum').innerHTML = `<button class="irow sumrow" id="nutOpen"><span>Zucker <b${bad(t.s, tgx.s)}>${de(t.s, 0)} g</b> · Ballaststoffe <b>${de(t.fb, 0)} g</b> · Salz <b${bad(t.na, tgx.na)}>${de(t.na, 1)} g</b></span><svg viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6"/></svg></button>`;
  setNut();
  $('#nutNote').hidden = !t.miss || !nutOpen;
  $('#nutNote').textContent = t.miss ? `Bei ${t.miss} von ${t.n} Einträgen fehlen Zucker, Ballaststoffe, gesättigte Fette und Salz. Die Werte oben sind deshalb zu niedrig.` : '';
  renderStrip();
}

let allStages = false;
const toLocalInput = t => { const d = new Date(t - new Date(t).getTimezoneOffset() * 60e3); return d.toISOString().slice(0, 16); };
const dayTime = t => { const d = new Date(t), today = tk(), k = d.toLocaleDateString('sv-SE'), hm = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  return (k === today ? 'Heute' : k === shift(today, -1) ? 'Gestern' : k === shift(today, 1) ? 'Morgen' : d.toLocaleDateString('de-DE', { weekday: 'short' })) + ', ' + hm; };
function tickFast() {
  const H = +P.fastH || 16, target = H * 3600e3;
  $('#fPlan').value = String(H); $('#fPill').textContent = `${H}:${24 - H}`;
  if (tab === 'fast') $('#sub').textContent = subFor('fast');
  const hrs = P.fastStart ? (Date.now() - P.fastStart) / 3600e3 : -1;
  // Phasen: nur die aktuelle, außer „Alle Phasen“
  const ci = STAGES.findIndex(([h], i) => hrs >= h && !(STAGES[i + 1] && hrs >= STAGES[i + 1][0]));
  const vis = allStages || ci < 0 ? STAGES.map((x, i) => i) : [ci];
  const st = $('#fStages'), html = vis.map(i => { const [h, n, txt] = STAGES[i], next = STAGES[i + 1] ? STAGES[i + 1][0] : 1e9, state = hrs >= next ? 'done' : hrs >= h ? 'now' : '';
    const extra = state === 'now' && STAGES[i + 1] && !allStages ? ` Nächste Phase in ${Math.floor(next - hrs)}:${String(Math.floor((next - hrs) * 60) % 60).padStart(2, '0')} h.` : '';
    return `<li class="stage ${state}"><span class="dot"></span><div><small class="lab">${state === 'now' ? 'Aktuelle Phase · ' : ''}ab ${h} h</small><b>${n}</b><small>${txt}${extra}</small></div></li>`; }).join('');
  if (st.dataset.h !== html) { st.innerHTML = html; st.dataset.h = html; }
  $('#fStTitle').textContent = allStages || ci < 0 ? 'Phasen' : 'Aktuelle Phase'; $('#allStages').textContent = allStages ? 'Nur aktuelle' : 'Alle Phasen'; $('#allStages').hidden = ci < 0;
  // Phasenmarker auf dem Ring
  const mk = STAGES.filter(([h]) => h > 0 && h < H).map(([h]) => { const a = h / H * 2 * Math.PI; return `<circle class="fmark" cx="${(64 + 56 * Math.cos(a)).toFixed(2)}" cy="${(64 + 56 * Math.sin(a)).toFixed(2)}" r="3.2"/>`; }).join('');
  if ($('#fMarks').dataset.h !== mk) { $('#fMarks').innerHTML = mk; $('#fMarks').dataset.h = mk; }
  const inp = $('#fBegIn');
  if (!P.fastStart) {
    $('#fLbl').textContent = 'Bereit'; $('#fTime').textContent = '0:00:00'; $('#fSub').textContent = `${H} h Ziel`; setRing($('#fArc'), 0);
    $('#fBtn').textContent = 'Fasten starten'; $('#fBtn').classList.remove('stop');
    $('#fBeg').textContent = 'Jetzt'; $('#fGoalT').textContent = dayTime(Date.now() + target); inp.disabled = true;
  } else {
    const el = Date.now() - P.fastStart, s = Math.floor(el / 1000), rest = target - el;
    $('#fLbl').textContent = 'Gefastet';
    $('#fTime').textContent = `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    $('#fSub').textContent = rest > 0 ? `noch ${Math.floor(rest / 3600e3)}:${String(Math.floor(rest / 60e3) % 60).padStart(2, '0')} h` : 'Ziel erreicht';
    setRing($('#fArc'), el / target);
    $('#fBtn').textContent = 'Fasten beenden'; $('#fBtn').classList.add('stop');
    $('#fBeg').textContent = dayTime(P.fastStart); $('#fGoalT').textContent = dayTime(P.fastStart + target); inp.disabled = false;
    if (document.activeElement !== inp) { inp.value = toLocalInput(P.fastStart); inp.max = toLocalInput(Date.now()); }
  }
  $('#fLog').innerHTML = (P.fastLog || []).slice(-7).reverse().map(x =>
    `<li class="irow"><span>${new Date(x.start).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })}<small>Ziel ${x.h} h</small></span><b class="num ${(x.end - x.start) / 3600e3 >= x.h ? 'cgr' : 'muted'}">${de((x.end - x.start) / 3600e3, 1)} h</b></li>`).join('')
    || '<li class="empty">Noch keine Fastenzeiten.</li>';
}
setInterval(() => { if (tab === 'fast') tickFast(); }, 1000);

function drawChart() {
  const s = $('#wChart'), W = s.clientWidth, H = s.clientHeight; if (!W || !H) return;
  const pts = [...P.weights].sort((a, b) => a.d < b.d ? -1 : 1);
  if (pts.length < 2) { s.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="13">Ab zwei Einträgen siehst du hier deinen Verlauf</text>`; return; }
  const ms = d => new Date(d + 'T12:00:00').getTime(), t0 = ms(pts[0].d), t1 = Math.max(ms(pts[pts.length - 1].d), t0 + 864e5);
  const vs = pts.map(p => +p.kg); if (+P.goal) vs.push(+P.goal);
  const lo = Math.floor(Math.min(...vs) - 1), hi = Math.ceil(Math.max(...vs) + 1);
  const pl = 8, pr = 34, pt = 10, pb = 24, X = d => pl + (ms(d) - t0) / (t1 - t0) * (W - pl - pr), Y = v => pt + (hi - v) / (hi - lo) * (H - pt - pb);
  const step = Math.max(1, Math.ceil((hi - lo) / 5));
  let o = '';
  for (let v = lo; v <= hi; v += step) o += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" style="stroke:var(--sep);stroke-width:.5"/><text x="${W - pr + 6}" y="${Y(v) + 4}">${v}</text>`;
  const f = d => new Date(d + 'T12:00:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' });
  o += `<text x="${pl}" y="${H - 6}">${f(pts[0].d)}</text><text x="${W - pr}" y="${H - 6}" text-anchor="end">${f(pts[pts.length - 1].d)}</text>`;
  if (+P.goal) o += `<line x1="${pl}" x2="${W - pr}" y1="${Y(+P.goal)}" y2="${Y(+P.goal)}" style="stroke:var(--mut);stroke-width:1;stroke-dasharray:3 4"/><text x="${W - pr - 2}" y="${Y(+P.goal) - 5}" text-anchor="end">Ziel ${de(+P.goal, 1)} kg</text>`;
  const ln = pts.map((p, i) => (i ? 'L' : 'M') + X(p.d).toFixed(1) + ' ' + Y(+p.kg).toFixed(1)).join(' ');
  o += `<path d="${ln} L${X(pts[pts.length - 1].d).toFixed(1)} ${H - pb} L${X(pts[0].d).toFixed(1)} ${H - pb} Z" style="fill:var(--g);fill-opacity:.1"/>`;
  o += `<path d="${ln}" style="fill:none;stroke:var(--g);stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round"/>`;
  const lp = pts[pts.length - 1]; o += `<circle cx="${X(lp.d)}" cy="${Y(+lp.kg)}" r="4.5" style="fill:var(--g);stroke:var(--card);stroke-width:2"/>`;
  s.innerHTML = o;
}
const chartRO = new ResizeObserver(() => { if (tab === 'prog') drawChart(); }); chartRO.observe($('#wChart'));

async function renderProg() {
  const pts = [...P.weights].sort((a, b) => a.d < b.d ? -1 : 1), last = pts[pts.length - 1], first = pts[0];
  $('#stNow').innerHTML = last ? `${de(last.kg, 1)}<i> kg</i>` : '–';
  const df = pts.length > 1 ? last.kg - first.kg : null;
  // Grün = in Richtung Ziel (beim Zunehmen ist mehr Gewicht gut)
  $('#stDiff').className = df === null || !df ? '' : (GAIN() ? df > 0 : df < 0) ? 'down' : 'up';
  $('#stDiff').innerHTML = df === null ? '–' : `${df > 0 ? '+' : df < 0 ? '−' : ''}${de(Math.abs(df), 1)} kg`;
  $('#stSince').textContent = first && pts.length > 1 ? 'seit ' + new Date(first.d + 'T12:00:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long' }) : '';
  $('#wCount').textContent = pts.length ? `${pts.length} ${pts.length === 1 ? 'Eintrag' : 'Einträge'}` : '';
  $('#stMini').innerHTML = `<div>Start<b>${first ? de(first.kg, 1) + ' kg' : '–'}</b></div><div>Ziel<b>${+P.goal ? de(P.goal, 1) + ' kg' : '–'}</b></div><div>Bis zum Ziel<b>${last && +P.goal ? de(Math.max(0, GAIN() ? P.goal - last.kg : last.kg - P.goal), 1) + ' kg' : '–'}</b></div>`;
  $('#wList').innerHTML = pts.slice(-8).reverse().map(p => `<li class="erow"><div><b>${new Date(p.d + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'long' })}</b></div><span class="num">${de(p.kg, 1)} kg</span><button class="x" data-wdel="${esc(p.d)}" aria-label="Eintrag löschen">${XSVG}</button></li>`).join('')
    || '<li class="empty">Noch keine Einträge.</li>';
  drawChart();
  renderMeasures();
  const g = calc().goal, t = tk(), from = shift(t, -29);
  try { const all = await api('GET', `/api/days?from=${from}&to=${t}`); for (const [k, v] of Object.entries(all)) if (!pending['day-' + k]) { days[k] = Object.assign(emptyDay(), v); loaded.add(k); } } catch {}
  const vals = []; for (let i = 6; i >= 0; i--) { const k = shift(t, -i), s = totals(getDay(k)); vals.push({ k, v: s.kcal, b: g + s.burn }); }
  renderAnalysis(); renderStreak(); renderAch();
  // Kalorien der Woche als senkrechte Balken (rot = daneben, heute heller)
  const max = Math.max(1, ...vals.map(v => Math.max(v.v, v.b))) * 1.05, done = vals.filter(v => v.v > 0), ok = done.filter(v => !missed(v.v, v.b)).length;
  $('#weekHead').textContent = done.length ? `Kalorien · Ø ${de(r0(done.reduce((a, v) => a + v.v, 0) / done.length))} kcal` : 'Kalorien';
  $('#weekOk').textContent = done.length ? `${ok} von ${done.length} im Ziel` : '';
  $('#week').innerHTML = vals.map(v => `<div class="vb${v.k === t ? ' today' : ''}"><div class="col"><i class="${v.v && missed(v.v, v.b) && v.k !== t ? 'bad' : ''}" style="height:${Math.max(v.v ? 4 : 0, v.v / max * 100)}%"></i><span class="goalmark" style="bottom:${v.b / max * 100}%"></span></div><small>${new Date(v.k + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'short' }).slice(0, 2)}</small></div>`).join('');
}

let anDays = 7;
function renderAnalysis() {
  const t = tk(), g = calc().goal, list = [];
  for (let i = anDays - 1; i >= 0; i--) { const k = shift(t, -i), d = days[k] || lsGet('day-' + k); if (d) { const dd = Object.assign(emptyDay(), d), s = totals(dd); if (s.n) list.push({ k, s, b: g + s.burn, w: dd.water }); } }
  let streak = 0; for (let i = 0; i < 400; i++) { const k = shift(t, -i), d = days[k] || lsGet('day-' + k); if (d && totals(Object.assign(emptyDay(), d)).n) streak++; else if (i > 0) break; }
  const n = list.length, avg = x => n ? list.reduce((a, v) => a + v.s[x], 0) / n : 0, inB = list.filter(v => !missed(v.s.kcal, v.b)).length;
  const tg = targets(g);
  $('#anCard').innerHTML = `<div class="kpi"><div><small>Ø Kalorien pro Tag</small><b>${n ? de(r0(avg('kcal'))) : '–'}<i> kcal</i></b></div><div class="r"><small>Serie</small><b class="${streak ? 'cg' : ''}">${streak}<i> ${streak === 1 ? 'Tag' : 'Tage'}</i></b></div></div>
  <div class="mini" style="margin-top:14px"><div>Ø Eiweiß<b>${r0(avg('p'))} g</b></div><div>Ø Kohlenh.<b>${r0(avg('c'))} g</b></div><div>Ø Fett<b>${r0(avg('f'))} g</b></div></div>
  <div class="mini" style="margin-top:12px"><div>Erfasst<b>${n} von ${anDays}</b></div><div>${GAIN() ? 'Im Ziel' : 'Im Budget'}<b>${inB} von ${n}</b></div><div>Ø Wasser<b>${n ? de(list.reduce((a, v) => a + (+v.w || 0), 0) / n / 1000, 1) : 0} l</b></div></div>
  ${n ? `<p class="note" style="margin:12px 0 0">Ziel Eiweiß ${r0(tg.p)} g, Kohlenhydrate ${r0(tg.c)} g, Fett ${r0(tg.f)} g pro Tag.</p>` : ''}`;
  document.querySelectorAll('#anSeg button').forEach(b => b.classList.toggle('on', +b.dataset.an === anDays));
}
function renderMeasures() {
  const ms = [...(P.measures || [])].sort((a, b) => a.d < b.d ? -1 : 1);
  if (!$('#mKind').options.length) $('#mKind').innerHTML = MEASURES.map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
  $('#mUnit').textContent = (MEASURES.find(m => m[0] === $('#mKind').value) || MEASURES[0])[2];
  const rows = MEASURES.map(([k, n, u]) => { const l = ms.filter(m => m.k === k); if (!l.length) return '';
    const a = l[0].v, b = l[l.length - 1].v, df = b - a;
    return `<li class="irow"><span>${n}<small>${new Date(l[l.length - 1].d + 'T12:00:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })}${l.length > 1 ? ` · seit Start <span class="${df < 0 ? 'down' : df > 0 ? 'up' : ''}">${df > 0 ? '+' : df < 0 ? '−' : '±'}${de(Math.abs(df), 1)} ${u}</span>` : ''}</small></span><b class="num">${de(b, 1)} ${u}</b></li>`; }).join('');
  const bmi = +P.height && +P.weight ? P.weight / (P.height / 100) ** 2 : 0;
  const cat = bmi < 17.5 ? 'Deutliches Untergewicht · bitte ärztlich abklären' : bmi < 18.5 ? 'Untergewicht · Ursache ärztlich abklären lassen' : bmi < 25 ? 'Normalgewicht' : bmi < 30 ? 'Übergewicht' : 'Adipositas';
  $('#mList').innerHTML = (bmi ? `<li class="irow"><span>BMI<small>${cat}</small></span><b class="num">${de(bmi, 1)}</b></li>` : '') + rows
    + (ms.length ? `<li class="irow"><span class="muted">Letzte Einträge</span></li>` + ms.slice(-6).reverse().map(m => { const i = P.measures.indexOf(m), d = MEASURES.find(x => x[0] === m.k) || ['', m.k, ''];
      return `<li class="erow"><div><b>${d[1]}</b><small>${new Date(m.d + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })}</small></div><span class="num">${de(m.v, 1)} ${d[2]}</span><button class="x" data-mdel="${i}" aria-label="Löschen">${XSVG}</button></li>`; }).join('') : '')
    || '<li class="empty">Noch keine Maße. Trag unten deinen Bauchumfang ein, der sagt oft mehr als die Waage.</li>';
}
function renderProf() {
  const gg = calc(), tgp = targets(gg.goal), nm = String(P.name || '').trim();
  $('#pWho').textContent = nm || 'Dein Profil';
  $('#pWho2').textContent = +P.weight ? `${de(+P.weight, 1)} kg${+P.goal ? ' · Ziel ' + de(+P.goal, 1) + ' kg' : ''}` : 'Daten eintragen';
  $('#pGoals').innerHTML = `<div><small class="cg">Kalorien</small><b>${de(gg.goal)} kcal</b></div><div><small class="co">Eiweiß</small><b>${r0(tgp.p)} g</b></div><div><small class="cc">Wasser</small><b>${de((+P.water || 2500) / 1000, 1)} l</b></div>`;
  const pace = +P.pace; $('#vPace').textContent = pace ? `${pace > 0 ? '−' : '+'}${de(Math.abs(pace), 2)} kg/Woche` : 'Halten';
  $('#vAct').textContent = ({ '1.2': 'Kaum aktiv', '1.375': 'Leicht aktiv', '1.55': 'Mäßig aktiv', '1.725': 'Sehr aktiv' })[String(P.act)] || '';
  $('#vMacro').textContent = (MACROS[P.macro] || MACROS.std)[3].split(' (')[0];
  $('#cFav').textContent = (P.favs || []).length || ''; $('#cDish').textContent = (P.dishes || []).length || ''; $('#cOwn').textContent = (P.custom || []).length || '';
  $('#pName').value = P.name || ''; $('#pSex').value = P.sex; $('#pAge').value = P.age; $('#pH').value = P.height; $('#pW').value = P.weight; $('#pGoal').value = P.goal;
  $('#pAct').value = String(P.act); $('#pPace').value = String(P.pace); $('#pWater').value = P.water;
  if (!$('#pMacro').options.length) $('#pMacro').innerHTML = Object.entries(MACROS).map(([k, m]) => `<option value="${k}">${m[3]}</option>`).join('');
  $('#pMacro').value = P.macro || 'std'; $('#pSteps').value = P.stepGoal || 8000;
  $('#favList').innerHTML = (P.favs || []).map((f, i) => `<li class="erow"><div><b>${esc(f.n)} ${nsBadge(f.ns)}</b><small>${esc(sub(f))}</small></div><span class="num">${f.k == null ? '' : de(r0(f.k)) + ' kcal'}</span><button class="x" data-fvdel="${i}" aria-label="${esc(f.n)} entfernen">${XSVG}</button></li>`).join('') || '<li class="empty">Noch keine Favoriten.</li>';
  $('#dishList').innerHTML = (P.dishes || []).map((x, i) => `<li class="erow"><div><b>${esc(x.n)}</b><small>${x.items.length} ${x.items.length === 1 ? 'Zutat' : 'Zutaten'} · ${x.items.map(e => esc(e.name)).join(', ')}</small></div><span class="num">${de(r0(x.items.reduce((a, e) => a + (+e.kcal || 0), 0)))} kcal</span><button class="x" data-ddel="${i}" aria-label="${esc(x.n)} löschen">${XSVG}</button></li>`).join('')
    || '<li class="empty">Noch keine Gerichte.</li>';
  const g = calc();
  $('#calc').innerHTML = g.ok
    ? `<div class="kpi"><div><small>Tagesziel</small><b>${de(g.goal)}<i> kcal</i></b></div><div class="r"><small>Gesamtumsatz</small><b>${de(r0(g.tdee))}<i> kcal</i></b></div></div>
       <div class="mini" style="margin-top:14px"><div>Grundumsatz<b>${de(r0(g.bmr))} kcal</b></div><div>${g.goal > g.tdee ? 'Überschuss' : 'Defizit'}<b>${de(Math.abs(r0(g.tdee - g.goal)))} kcal</b></div><div>Eiweiß<b>${r0(targets(g.goal).p)} g</b></div></div>`
    : '<div class="kpi"><div><small>Tagesziel</small><b>2.000<i> kcal</i></b></div></div><p class="note" style="margin:8px 0 0">Alter, Größe und Gewicht eintragen, dann wird dein Ziel berechnet.</p>';
  const bmiP = +P.height && +P.weight ? P.weight / (P.height / 100) ** 2 : 0, notes = [];
  if (bmiP && bmiP < 18.5 && +P.pace > 0) notes.push(`Dein BMI liegt bei ${de(bmiP, 1)}, also im Untergewicht. Abnehmen ist dann nicht sinnvoll. Wähle bei Tempo „halten“ oder „zunehmen“ und lass die Ursache ärztlich abklären.`);
  else if (bmiP && bmiP < 17.5) notes.push(`Dein BMI liegt bei ${de(bmiP, 1)}. Bei deutlichem Untergewicht solltest du das Zunehmen ärztlich begleiten lassen.`);
  if (+P.goal && +P.weight && +P.goal > +P.weight && +P.pace > 0) notes.push('Dein Zielgewicht liegt über deinem Gewicht. Wähle bei Tempo „zunehmen“.');
  if (+P.goal && +P.weight && +P.goal < +P.weight && +P.pace < 0) notes.push('Dein Zielgewicht liegt unter deinem Gewicht. Wähle bei Tempo „abnehmen“.');
  if (g.ok && g.floored) notes.push('Das gewählte Tempo würde unter die Untergrenze fallen, deshalb gilt die Untergrenze.');
  $('#calcNote').textContent = notes.join(' ');
  $('#calcNote').hidden = !$('#calcNote').textContent;
  $('#ownList').innerHTML = P.custom.map((f, i) => `<li class="erow"><div><b>${esc(f.n)}</b><small>${de(f.k, 1)} kcal pro 100 g${f.u ? ' · ' + esc(f.u) + ' = ' + de(f.ug) + ' g' : ''}${f.ean ? ' · EAN ' + esc(f.ean) : ''}</small></div><span></span><button class="x" data-odel="${i}" aria-label="${esc(f.n)} löschen">${XSVG}</button></li>`).join('')
    || '<li class="empty">Noch keine. Leg sie beim Hinzufügen unter „Eigenes“ an.</li>';
}

const TITLES = { fast: ['Fasten'], prog: ['Fortschritt'], prof: ['Profil'] };
function subFor(t) {
  if (t === 'fast') return P.fastStart ? 'Seit ' + dayTime(P.fastStart).replace(/^(Heute|Gestern|Morgen)/, m => m.toLowerCase()) : 'Kein Fasten aktiv';
  if (t === 'prog') { const ws = [...P.weights].sort((a, b) => a.d < b.d ? -1 : 1); if (ws.length < 2) return 'Gewicht, Statistik und Erfolge'; const df = ws[ws.length - 1].kg - ws[0].kg;
    return `${df > 0 ? '+' : df < 0 ? '−' : '±'}${de(Math.abs(df), 1)} kg seit ${new Date(ws[0].d + 'T12:00:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}`; }
  if (t === 'prof') return `Tagesziel ${de(calc().goal)} kcal`;
  return '';
}
function show(t) {
  tab = t;
  for (const v of ['diary', 'fast', 'prog', 'prof']) $('#v-' + v).hidden = v !== t;
  document.querySelectorAll('#tabs .tab').forEach(b => { b.classList.toggle('on', b.dataset.tab === t); b.setAttribute('aria-current', b.dataset.tab === t ? 'page' : 'false'); });
  const h = document.documentElement; h.classList.remove('t-diary', 't-fast', 't-prog', 't-prof'); h.classList.add('t-' + t);
  if (TITLES[t]) { $('#ttl').textContent = TITLES[t][0]; $('#sub').textContent = subFor(t); $('#dateline').hidden = true; }
  h.classList.toggle('hd', t === 'diary');
  placeLens(); // Linse sofort losfedern lassen
  if (t === 'diary') { centered = null; renderDiary(); } if (t === 'fast') tickFast(); if (t === 'prog') renderProg(); if (t === 'prof') renderProf();
  scrollTo(0, 0);
  if (REFR) requestAnimationFrame(() => { glassify(); placeLens(); });
}

// ---------- Sportarten (MET-Werte nach dem Compendium of Physical Activities) ----------
const SPORTS = [['Spazieren gehen', 3], ['Gassi gehen', 3], ['Gehen, zügig', 4.3], ['Nordic Walking', 4.8], ['Wandern', 6], ['Bergwandern', 7.3], ['Joggen, locker', 7], ['Laufen, 10 km/h', 9.8], ['Laufen, 12 km/h', 11.5],
  ['Radfahren, gemütlich', 4], ['Radfahren, zügig', 8], ['E-Bike fahren', 4], ['Mountainbike', 8.5], ['Ergometer', 6.8], ['Spinning', 8.5], ['Schwimmen, gemütlich', 6], ['Schwimmen, zügig', 9.8], ['Aquafitness', 5.3],
  ['Krafttraining, moderat', 3.5], ['Krafttraining, intensiv', 6], ['Zirkeltraining', 8], ['HIIT', 8], ['Crossfit', 8], ['Calisthenics', 5], ['Yoga', 2.5], ['Pilates', 3], ['Dehnen', 2.3],
  ['Tanzen', 5], ['Zumba', 6.5], ['Aerobic', 7.3], ['Rudergerät', 7], ['Crosstrainer', 5], ['Stepper', 8.8], ['Treppensteigen', 8.8], ['Seilspringen', 11.8], ['Boxen am Sandsack', 5.5], ['Kampfsport', 10.3],
  ['Fußball', 7], ['Basketball', 6.5], ['Handball', 8], ['Volleyball', 4], ['Beachvolleyball', 8], ['Tennis', 7.3], ['Badminton', 5.5], ['Tischtennis', 4], ['Squash', 7.3], ['Padel', 6], ['Golf', 4.8],
  ['Klettern', 8], ['Bouldern', 5.8], ['Skifahren', 5.3], ['Skilanglauf', 9], ['Snowboarden', 5.3], ['Eislaufen', 7], ['Inlineskaten', 7.5], ['Reiten', 5.5], ['Kajak fahren', 5], ['Stand-up-Paddling', 6],
  ['Gartenarbeit', 3.8], ['Rasen mähen', 5.5], ['Putzen', 3.3], ['Einkaufen', 2.3], ['Mit Kindern spielen', 3.5], ['Umzug, Kisten tragen', 6], ['Holz hacken', 6.3], ['Schnee schippen', 5.3], ['Auto waschen', 3.5]];
// Sportart erkennen: genauer Name, gängige Begriffe (Joggen, Gym, Rad …) oder Teilwort („Fußball spielen“)
const sNorm = t => String(t || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const SPORT_SYN = {
  'Joggen, locker': ['joggen', 'jogging', 'laufen', 'lauf', 'rennen', 'running', 'run', 'dauerlauf', 'waldlauf', 'lauftraining', 'traben'],
  'Laufen, 12 km/h': ['sprint', 'sprinten', 'tempolauf', 'intervalllauf', 'schnell laufen'],
  'Spazieren gehen': ['spazieren', 'spaziergang', 'gehen', 'walking', 'walk', 'flanieren', 'bummeln'],
  'Gassi gehen': ['gassi', 'hund', 'hunderunde', 'hundespaziergang'],
  'Gehen, zügig': ['zugig gehen', 'schnell gehen', 'power walking', 'powerwalking'],
  'Nordic Walking': ['nordic', 'stockwalking'],
  'Wandern': ['wanderung', 'hiking', 'trekking', 'wandertour'],
  'Bergwandern': ['bergtour', 'bergsteigen', 'berg'],
  'Radfahren, gemütlich': ['rad', 'radfahren', 'fahrrad', 'fahrradfahren', 'radeln', 'radtour', 'biken', 'bike', 'cycling', 'velo'],
  'Radfahren, zügig': ['rennrad', 'roadbike', 'radtraining', 'zugig radfahren'],
  'E-Bike fahren': ['ebike', 'e bike', 'pedelec'],
  'Mountainbike': ['mtb', 'mountainbiken', 'downhill', 'enduro'],
  'Ergometer': ['heimtrainer', 'fahrradergometer', 'hometrainer'],
  'Spinning': ['indoor cycling', 'indoorcycling', 'spinningkurs', 'peloton'],
  'Schwimmen, gemütlich': ['schwimmen', 'swimming', 'brustschwimmen', 'baden', 'schwimmbad', 'freibad'],
  'Schwimmen, zügig': ['kraulen', 'kraul', 'bahnen schwimmen', 'schwimmtraining'],
  'Aquafitness': ['aqua', 'aquagymnastik', 'wassergymnastik', 'aquajogging', 'aquazumba'],
  'Krafttraining, moderat': ['kraft', 'krafttraining', 'kraftsport', 'fitness', 'fitnessstudio', 'gym', 'gewichte', 'hanteln', 'pumpen', 'muckibude', 'workout', 'training', 'bodybuilding', 'gerate', 'geratetraining', 'studio'],
  'Krafttraining, intensiv': ['powerlifting', 'kreuzheben', 'gewichtheben', 'schwer heben'],
  'Zirkeltraining': ['zirkel', 'circuit', 'kurs', 'bootcamp'],
  'HIIT': ['intervall', 'intervalltraining', 'tabata', 'hiit'],
  'Calisthenics': ['eigengewicht', 'liegestutze', 'klimmzuge', 'bodyweight'],
  'Yoga': ['yogakurs', 'vinyasa', 'hatha'],
  'Dehnen': ['stretching', 'mobility', 'mobilisation', 'dehnubungen'],
  'Tanzen': ['tanz', 'dance', 'salsa', 'disco', 'feiern', 'party', 'ballett', 'hip hop', 'tanzkurs'],
  'Rudergerät': ['rudern', 'rowing', 'ruderergometer', 'ruderboot'],
  'Crosstrainer': ['ellipsentrainer', 'elliptical', 'crosser'],
  'Treppensteigen': ['treppe', 'treppen', 'stairs'],
  'Seilspringen': ['springseil', 'seil springen', 'rope skipping', 'seilchen'],
  'Boxen am Sandsack': ['boxen', 'sandsack', 'boxtraining'],
  'Kampfsport': ['karate', 'judo', 'mma', 'kickboxen', 'taekwondo', 'jiu jitsu', 'bjj', 'muay thai', 'krav maga', 'aikido', 'ringen'],
  'Fußball': ['fussball', 'soccer', 'kicken', 'bolzen'],
  'Basketball': ['basket', 'korbball'],
  'Tischtennis': ['ping pong', 'pingpong'],
  'Badminton': ['federball'],
  'Klettern': ['climbing', 'kletterhalle', 'klettersteig'],
  'Bouldern': ['boulder', 'bouldering', 'boulderhalle'],
  'Skifahren': ['ski', 'ski alpin', 'skiing'],
  'Skilanglauf': ['langlauf', 'langlaufen'],
  'Snowboarden': ['snowboard'],
  'Eislaufen': ['schlittschuh', 'schlittschuhlaufen', 'eishockey'],
  'Inlineskaten': ['inliner', 'skaten', 'rollschuh', 'skateboard', 'rollerblades'],
  'Reiten': ['pferd', 'ausreiten'],
  'Kajak fahren': ['kajak', 'kanu', 'paddeln', 'kanufahren'],
  'Stand-up-Paddling': ['sup', 'stand up paddling', 'standup'],
  'Gartenarbeit': ['garten', 'unkraut', 'umgraben'],
  'Rasen mähen': ['rasen', 'mahen', 'rasenmahen'],
  'Putzen': ['hausarbeit', 'haushalt', 'staubsaugen', 'saubermachen', 'aufraumen', 'wischen'],
  'Einkaufen': ['shopping', 'einkauf'],
  'Mit Kindern spielen': ['kinder', 'spielplatz', 'toben'],
  'Umzug, Kisten tragen': ['umzug', 'kisten', 'mobel tragen'],
  'Holz hacken': ['holz'],
  'Schnee schippen': ['schnee', 'schneeschippen', 'schnee raumen'],
};
const SPORT_IDX = (() => { const m = []; for (const s of SPORTS) m.push([sNorm(s[0]), s]); for (const [n, ks] of Object.entries(SPORT_SYN)) { const s = SPORTS.find(x => x[0] === n); if (s) for (const k of ks) m.push([sNorm(k), s]); } return m; })();
function findSport(name) {
  const n = sNorm(name); if (n.length < 2) return null;
  const joined = n.replace(/ /g, ''), words = n.split(' ');
  const exact = SPORT_IDX.find(([k]) => k === n || k.replace(/ /g, '') === joined); if (exact) return exact[1];
  // Laufen mit Tempo: „laufen 12 km/h“
  const kmh = /(\d+(?:[.,]\d+)?)\s*km/.exec(String(name)); if (kmh && /lauf|jogg|renn|run/.test(n)) { const v = parseFloat(kmh[1].replace(',', '.')); return SPORTS.find(x => x[0] === (v >= 11 ? 'Laufen, 12 km/h' : v >= 9 ? 'Laufen, 10 km/h' : 'Joggen, locker')); }
  let best = null, bl = 0;
  for (const [k, s] of SPORT_IDX) {
    const kj = k.replace(/ /g, '');
    const hit = k.length <= 3 ? words.includes(k) : (joined.includes(kj) || words.some(w => w.length >= 4 && kj.startsWith(w) && w.length >= kj.length - 3));
    const sc = kj.length + (joined.startsWith(kj) ? 100 : 0);
    if (hit && sc > bl) { best = s; bl = sc; }
  }
  return best;
}
const sportKcal = (name, min) => { const s = findSport(name); return s && min > 0 ? r0(s[1] * (+P.weight || 75) * min / 60) : null; };

// ---------- Portionsgrößen ----------
const GENERIC = [['Esslöffel', 15], ['Teelöffel', 5], ['Handvoll', 30], ['Tasse', 200], ['Glas', 250], ['Schüssel', 300], ['Teller', 350], ['Prise', 0.5]];
const pKey = f => f.ean ? 'ean:' + f.ean : 'n:' + f.n;
function portionsOf(f) {
  const list = [], add = (u, g, own) => { if (u && g > 0 && !list.some(x => x.u === u)) list.push({ u, g, own }); };
  if (f.ug) add(f.u, f.ug);
  for (const x of f.pp || []) add(x.u, x.g);
  for (const x of (P.portions || {})[pKey(f)] || []) add(x.u, x.g, 1);
  const n = list.length; for (const [u, g] of GENERIC) add(u, g);
  return { list, own: n };
}

// ---------- Weitere Nährwerte: Name, Einheit, Referenz pro Tag (EU-Referenzmengen bzw. Höchstmenge) ----------
const MICRO = { mufa: ['Einfach ungesättigte Fettsäuren', 'g', 0, 'f'], pufa: ['Mehrfach ungesättigte Fettsäuren', 'g', 0, 'f'], o3: ['davon Omega-3', 'g', 0, 'f'], alc: ['Alkohol', 'g', 0, 'f'], trans: ['Transfettsäuren', 'g', 2, 'f', 1], add: ['Zuckerzusatz', 'g', 25, 'f', 1], chol: ['Cholesterin', 'mg', 300, 'f', 1],
  va: ['Vitamin A', 'µg', 800, 'v'], vd: ['Vitamin D', 'µg', 20, 'v'], ve: ['Vitamin E', 'mg', 12, 'v'], vk: ['Vitamin K', 'µg', 75, 'v'], vc: ['Vitamin C', 'mg', 80, 'v'], b1: ['Vitamin B1', 'mg', 1.1, 'v'], b2: ['Vitamin B2', 'mg', 1.4, 'v'],
  b3: ['Niacin (B3)', 'mg', 16, 'v'], b5: ['Pantothensäure (B5)', 'mg', 6, 'v'], b6: ['Vitamin B6', 'mg', 1.4, 'v'], b7: ['Biotin (B7)', 'µg', 50, 'v'], b9: ['Folsäure (B9)', 'µg', 200, 'v'], b12: ['Vitamin B12', 'µg', 2.5, 'v'],
  ca: ['Kalzium', 'mg', 800, 'm'], fe: ['Eisen', 'mg', 14, 'm'], mg: ['Magnesium', 'mg', 375, 'm'], k: ['Kalium', 'mg', 2000, 'm'], zn: ['Zink', 'mg', 10, 'm'], p: ['Phosphor', 'mg', 700, 'm'], i: ['Jod', 'µg', 150, 'm'],
  se: ['Selen', 'µg', 55, 'm'], cu: ['Kupfer', 'mg', 1, 'm'], mn: ['Mangan', 'mg', 2, 'm'], fl: ['Fluorid', 'mg', 3.5, 'm'], cl: ['Chlorid', 'mg', 800, 'm'], cr: ['Chrom', 'µg', 40, 'm'], mo: ['Molybdän', 'µg', 50, 'm'] };
let microOpen = false, nutOpen = false;
function setNut() {
  $('#nutr').hidden = !nutOpen; $('#nutSum').hidden = nutOpen; $('#microBtn').hidden = !nutOpen;
  $('#micro').hidden = !(nutOpen && microOpen); $('#nutToggle').textContent = nutOpen ? 'Einklappen' : 'Details anzeigen';
  $('#nutNote').hidden = !nutOpen || !$('#nutNote').textContent;
}
// Fortschritt: Körper | Statistik | Erfolge
let pg = 'koerper';
function setPg(p) {
  pg = p; document.querySelectorAll('#pgSeg button').forEach(b => { b.classList.toggle('on', b.dataset.pg === p); b.setAttribute('aria-selected', b.dataset.pg === p); });
  document.querySelectorAll('[data-pgv]').forEach(v => { v.hidden = v.dataset.pgv !== p; });
  if (p === 'koerper') requestAnimationFrame(drawChart);
}
function renderMicro(t) {
  const groups = [['f', 'Fette und Zucker'], ['v', 'Vitamine'], ['m', 'Mineralstoffe']]; let h = '';
  for (const [g, title] of groups) {
    const rows = Object.entries(MICRO).filter(([k, m]) => m[3] === g && t.mi[k] > 0);
    if (!rows.length) continue;
    h += `<div class="mhd">${title}</div>` + rows.map(([k, [n, u, ref, , max]]) => {
      const v = t.mi[k], pc = ref ? v / ref * 100 : 0;
      return `<div class="nrow"><span>${n}</span><div class="wbar">${ref ? `<i class="${max && v > ref ? 'over' : ''}" style="width:${Math.min(100, pc)}%"></i>` : ''}</div><b class="num">${de(v, v < 10 ? 1 : 0)} ${u}${ref ? `<i> · ${r0(pc)} %</i>` : ''}</b></div>`;
    }).join('');
  }
  $('#micro').innerHTML = h || '<p class="note" style="margin:12px 16px">Heute noch keine Angaben. Die Werte kommen aus dem Bundeslebensmittelschlüssel (Grundnahrungsmittel und BLS-Treffer in der Suche) und von Open-Food-Facts-Produkten, sofern diese Angaben haben. Eigene Lebensmittel und Schnelleinträge haben keine.</p>';
  $('#micro').hidden = !(nutOpen && microOpen); $('#microBtn').textContent = microOpen ? 'Weniger anzeigen' : 'Vitamine, Mineralstoffe und mehr';
}

// ---------- Serie mit Meilensteinen und Freeze ----------
const MILES = [3, 7, 14, 30, 60, 100, 180, 365];
const tracked = k => { const d = days[k] || lsGet('day-' + k); return !!d && MEALS.some(([m]) => (d[m] || []).length); };
function streakInfo() {
  // Von vor einem Jahr bis gestern durchgehen: jeder 7. Tag am Stück bringt einen Freeze (max. 2), ein verpasster Tag verbraucht einen.
  const t = tk(); let s = 0, fz = 0, best = 0; const marks = {};
  for (let i = 365; i >= 1; i--) {
    const k = shift(t, -i);
    if (tracked(k)) { s++; marks[k] = 'ok'; if (s % 7 === 0) fz = Math.min(2, fz + 1); }
    else if (s > 0 && fz > 0) { fz--; marks[k] = 'frozen'; }
    else { s = 0; marks[k] = 'miss'; }
    best = Math.max(best, s);
  }
  const today = tracked(t); if (today) { s++; marks[t] = 'ok'; best = Math.max(best, s); }
  const next = MILES.find(m => m > s) || s + 100, prev = [...MILES].reverse().find(m => m <= s) || 0;
  return { s, fz, best, today, marks, next, prev };
}
function updateFlame() {
  const st = streakInfo(), b = $('#flame');
  b.hidden = !st.s; $('#flameN').textContent = st.s; b.classList.toggle('dim', !st.today);
  b.setAttribute('aria-label', `Serie: ${st.s} Tage${st.today ? '' : ', heute noch nichts eingetragen'}`);
  // Meilenstein erreicht? Einmal feiern.
  if (st.today && MILES.includes(st.s) && P.lastMile !== tk() + ':' + st.s) { P.lastMile = tk() + ':' + st.s; saveP(); toast(`${st.s} Tage am Stück! Meilenstein erreicht.`); }
}
function renderStreak() {
  const st = streakInfo(), t = tk(), pc = Math.min(100, (st.s - st.prev) / (st.next - st.prev) * 100);
  const week = Array.from({ length: 7 }, (_, i) => shift(t, i - 6)).map(k => {
    const m = st.marks[k] || (k === t ? 'open' : 'miss');
    return `<div class="sd ${m}"><span>${new Date(k + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'short' }).slice(0, 2)}</span><i></i></div>`;
  }).join('');
  $('#streakCard').innerHTML = `<div class="kpi"><div><small>Aktuelle Serie</small><b class="${st.s ? 'co' : ''}">${st.s}<i> ${st.s === 1 ? 'Tag' : 'Tage'}</i></b></div><div class="r"><small>Beste Serie</small><b>${st.best}<i> Tage</i></b></div></div>
    <div class="week7">${week}</div>
    <div class="mileline"><span>Nächster Meilenstein: ${st.next} Tage</span><span>noch ${st.next - st.s}</span></div><div class="wbar"><i style="width:${pc}%;background:var(--o)"></i></div>
    <div class="mini" style="margin-top:14px"><div>Freeze<b>${st.fz} von 2</b></div><div>Heute<b class="${st.today ? 'cg' : ''}">${st.today ? 'gesichert' : 'offen'}</b></div><div>Meilensteine<b>${MILES.filter(m => st.best >= m).length} von ${MILES.length}</b></div></div>
    <p class="note" style="margin:12px 0 0">Ein Tag zählt, sobald du eine Mahlzeit einträgst. Alle 7 Tage am Stück bekommst du einen Freeze (höchstens 2). Er rettet die Serie, wenn du einen Tag auslässt.</p>`;
}

// ---------- Erfolge ----------
// Eigene Linien-Symbole im Stil der Tab-Leiste (statt Emojis)
const ICON = {plate: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>',flame: '<path d="M12 21a6 6 0 0 0 6-6c0-4.5-3.5-6.5-4.5-11-2 2-3 4-3 6-1-.6-1.8-1.7-2-3C7 8.6 6 11 6 15a6 6 0 0 0 6 6z"/>',medal: '<circle cx="12" cy="15" r="5"/><path d="M8.5 3 12 10l3.5-7"/>',trophy: '<path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4.5A2.5 2.5 0 0 0 7 9.5M17 6h2.5A2.5 2.5 0 0 1 17 9.5M12 13v4M8.5 20h7M10 17h4"/>',target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',drop: '<path d="M12 3.5s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>',egg: '<path d="M12 3c3.5 0 6.5 5.5 6.5 10.5a6.5 6.5 0 0 1-13 0C5.5 8.5 8.5 3 12 3z"/>',steps: '<path d="M8.5 3.5c1.5 0 2.5 2 2.5 4.3s-1 3.7-2.5 3.7S6 10.1 6 7.8s1-4.3 2.5-4.3zM15.5 8.5c1.5 0 2.5 2 2.5 4.3s-1 3.7-2.5 3.7-2.5-1.4-2.5-3.7 1-4.3 2.5-4.3zM6.5 14.5h4M13.5 19.5h4"/>',timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5"/>',scale: '<path d="M5 20h14M12 4v16M6 8h12M6 8l-3 6a3 3 0 0 0 6 0zM18 8l-3 6a3 3 0 0 0 6 0z"/>',star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',pot: '<path d="M4 10h16v3.5a6.5 6.5 0 0 1-6.5 6.5h-3A6.5 6.5 0 0 1 4 13.5zM2 10h20M9.5 7c0-1.2 1-1.6 1-2.8M14 7c0-1.2 1-1.6 1-2.8"/>',bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'};
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[k] || ''}</svg>`;

function achievements() {
  const t = tk(), g = calc().goal, wGoal = +P.water || 2500; let n = 0, inB = 0, water = 0, prot = 0, steps = 0;
  for (let i = 0; i <= 365; i++) {
    const k = shift(t, -i), raw = days[k] || lsGet('day-' + k); if (!raw) continue; const d = Object.assign(emptyDay(), raw), s = totals(d);
    if (s.n) { n++; if (!missed(s.kcal, g + s.burn) && s.kcal > g * .5) inB++; if (s.p >= targets(g + s.burn).p * .9) prot++; }
    if (d.water >= wGoal) water++; if ((+d.steps || 0) >= (+P.stepGoal || 8000)) steps++;
  }
  const st = streakInfo(), ws = [...P.weights].sort((a, b) => a.d < b.d ? -1 : 1), lost = ws.length > 1 ? (GAIN() ? Math.max(...ws.map(w => w.kg)) - ws[0].kg : ws[0].kg - Math.min(...ws.map(w => w.kg))) : 0, dir = GAIN() ? 'zugenommen' : 'abgenommen';
  const fasts = (P.fastLog || []).filter(f => (f.end - f.start) / 3600e3 >= f.h).length;
  const A = (ic, name, txt, have, need) => ({ ic, name, txt, have: Math.min(have, need), need, done: have >= need });
  return [
    A('plate', 'Erster Bissen', 'Den ersten Eintrag gemacht', n, 1), A('flame', 'Dranbleiber', '3 Tage am Stück', st.best, 3), A('flame', 'Eine Woche', '7 Tage am Stück', st.best, 7),
    A('flame', 'Zwei Wochen', '14 Tage am Stück', st.best, 14), A('medal', 'Ein Monat', '30 Tage am Stück', st.best, 30), A('trophy', 'Hundert', '100 Tage am Stück', st.best, 100),
    A('target', 'Im Rahmen', '7 Tage im Kalorienziel', inB, 7), A('target', 'Profi im Rahmen', '30 Tage im Kalorienziel', inB, 30), A('drop', 'Gut gegossen', '7 Tage Wasserziel erreicht', water, 7),
    A('drop', 'Wasserratte', '30 Tage Wasserziel erreicht', water, 30), A('egg', 'Eiweiß-Fan', '10 Tage Eiweißziel erreicht', prot, 10), A('steps', 'Schrittmacher', '10 Tage Schrittziel erreicht', steps, 10),
    A('timer', 'Erstes Fasten', 'Eine Fastenzeit geschafft', fasts, 1), A('timer', 'Fastenprofi', '10 Fastenzeiten geschafft', fasts, 10), A('scale', 'Erstes Kilo', '1 kg ' + dir, r0(lost * 10) / 10, 1),
    A('scale', 'Fünf Kilo', '5 kg ' + dir, r0(lost * 10) / 10, 5), A('medal', 'Ziel erreicht', 'Zielgewicht erreicht', +P.goal && ws.length && (GAIN() ? ws[ws.length - 1].kg >= +P.goal : ws[ws.length - 1].kg <= +P.goal) ? 1 : 0, 1),
    A('star', 'Sammler', '5 Favoriten gespeichert', (P.favs || []).length, 5), A('pot', 'Hobbykoch', '3 Gerichte gespeichert', (P.dishes || []).length, 3)];
}
function renderAch() {
  const list = achievements(), done = list.filter(a => a.done).length;
  $('#achSum').textContent = `${done} von ${list.length}`;
  $('#achs').innerHTML = [...list.filter(a => a.done), ...list.filter(a => !a.done)].map(a => `<div class="ach${a.done ? ' done' : ''}"><span class="ic">${ico(a.ic)}</span><b>${a.name}</b><small>${a.txt}</small>${a.done ? '' : `<div class="wbar"><i style="width:${a.have / a.need * 100}%"></i></div><small class="num">${de(a.have, 1)} / ${a.need}</small>`}</div>`).join('');
}

// ---------- Tipps (eigene Texte) ----------
const TIPS = [
  ['Trink vor dem Essen', 'Ein großes Glas Wasser vor der Mahlzeit füllt den Magen und du isst oft automatisch etwas weniger.'],
  ['Eiweiß macht satt', 'Eiweiß sättigt länger als Kohlenhydrate oder Fett. Skyr, Quark, Eier, Hülsenfrüchte und mageres Fleisch helfen beim Durchhalten.'],
  ['Gemüse zuerst', 'Fang die Mahlzeit mit Gemüse oder Salat an. Das bringt Volumen und Ballaststoffe für wenig Kalorien.'],
  ['Wiegen statt schätzen', 'Bei Öl, Nüssen und Käse verschätzt man sich leicht. Ein paar Tage mit der Küchenwaage schärfen das Auge.'],
  ['Getränke zählen mit', 'Saft, Limo, Bier und Kaffee mit Milch und Zucker haben oft mehr Kalorien als gedacht. Trag sie ein.'],
  ['Langsam essen', 'Das Sättigungsgefühl kommt erst nach etwa 20 Minuten. Wer langsam isst, merkt früher, wann es reicht.'],
  ['Schlaf hilft beim Abnehmen', 'Wer zu wenig schläft, hat oft mehr Hunger und Lust auf Süßes. 7 bis 9 Stunden Schlaf machen es leichter.'],
  ['Wochenschnitt zählt', 'Ein Tag über dem Budget ist kein Drama. Entscheidend ist der Durchschnitt über die Woche. Schau in den Verlauf.'],
  ['Plane Snacks ein', 'Wenn du weißt, dass am Nachmittag Hunger kommt, plane einen Snack ein, statt ihn zu verbieten.'],
  ['Ballaststoffe', 'Vollkorn, Hülsenfrüchte, Gemüse und Obst bringen Ballaststoffe. Ziel sind etwa 30 g am Tag, dazu viel trinken.'],
  ['Bewegung im Alltag', 'Treppe statt Aufzug, kurze Wege zu Fuß, eine Runde mit dem Hund: Alltagsbewegung verbrennt oft mehr als ein kurzes Training.'],
  ['Wiege dich unter gleichen Bedingungen', 'Am besten morgens nach dem Aufstehen, vor dem Frühstück. Schwankungen von 1 kg am Tag sind normal, das ist meist Wasser.'],
  ['Kleinere Teller', 'Auf einem kleineren Teller sieht dieselbe Portion größer aus. Das hilft, weniger nachzunehmen.'],
  ['Gerichte speichern', 'Isst du oft dasselbe Frühstück? Speichere es als Gericht. Dann trägst du es mit einem Tipp ein.'],
  ['Hunger oder Durst?', 'Manchmal ist Durst getarnt als Hunger. Trink ein Glas Wasser und warte zehn Minuten.'],
  ['Nicht hungern', 'Ein zu großes Defizit macht schlapp und führt oft zu Heißhunger. Bleib nah an deinem Tagesziel.'],
  ['Alkohol', 'Alkohol hat 7 kcal pro Gramm und senkt die Hemmschwelle beim Essen. Ein alkoholfreier Abend spart doppelt.'],
  ['Nach dem Essen bewegen', 'Ein Spaziergang von 10 bis 15 Minuten nach dem Essen hilft dem Blutzucker und der Verdauung.'],
  ['Vorkochen', 'Wer am Wochenende ein paar Portionen vorkocht, greift unter der Woche seltener zu Fertigessen.'],
  ['Einkaufen mit Liste', 'Satt und mit Einkaufsliste einkaufen gehen. So landen weniger Spontankäufe im Wagen.'],
  ['Nährwerte im Blick', 'Unter „Vitamine, Mineralstoffe und mehr“ siehst du, was dein Essen heute liefert, sofern das Produkt Angaben hat.'],
  ['Fasten ist kein Muss', 'Intervallfasten kann helfen, Struktur zu finden. Entscheidend bleibt aber die Kalorienbilanz über den Tag.'],
  ['Sei nett zu dir', 'Rückschläge gehören dazu. Trag auch die schlechten Tage ein. Ehrliche Daten helfen dir am meisten.'],
  ['Salz', 'Mehr als 6 g Salz am Tag sollten es nicht sein. Fertiggerichte, Brot und Wurst sind die größten Quellen.'],
  ['Zuckerzusatz', 'Zugesetzter Zucker steckt auch in Joghurt, Müsli und Soßen. Natur-Varianten haben oft deutlich weniger.'],
  ['Kauen', 'Gründliches Kauen verlangsamt das Essen und hilft der Verdauung.'],
  ['Kohlenhydrate sind kein Feind', 'Vollkorn, Kartoffeln und Haferflocken sättigen gut. Achte eher auf die Menge und auf versteckte Fette.'],
  ['Kleine Ziele', 'Statt „10 kg weniger“ lieber „diese Woche jeden Tag eintragen“. Kleine Ziele schafft man und sie motivieren.']];
const GAIN_TIPS = [
  ['Öfter essen', 'Wer schnell satt ist, schafft mit fünf bis sechs kleineren Mahlzeiten mehr als mit drei großen.'],
  ['Kalorien trinken', 'Milch, Smoothies, Kakao oder ein Shake mit Haferflocken und Banane bringen viel Energie, ohne lange satt zu machen.'],
  ['Gute Fette', 'Ein Esslöffel Olivenöl hat rund 90 kcal. Öl, Nüsse, Nussmus und Avocado machen Mahlzeiten energiereicher, ohne dass die Portion größer wird.'],
  ['Snacks griffbereit', 'Nüsse, Trockenobst, Käse oder Müsliriegel in Tasche und Schreibtisch. So kommt zwischendurch etwas dazu.'],
  ['Krafttraining', 'Ohne Training landet ein Überschuss eher als Fett auf den Hüften. Zwei bis drei Mal Krafttraining pro Woche hilft, Muskeln aufzubauen.'],
  ['Eiweiß nicht vergessen', 'Für Muskelaufbau braucht der Körper genug Eiweiß, etwa 1,2 bis 1,6 g pro kg Körpergewicht.'],
  ['Erst essen, dann trinken', 'Große Mengen Wasser direkt vor dem Essen füllen den Magen. Lieber nach der Mahlzeit trinken.'],
  ['Langsam steigern', '0,25 bis 0,5 kg pro Woche sind ein gesundes Tempo. Mehr landet meist als Fett.'],
  ['Lieblingsessen nutzen', 'Wer Appetit hat, isst mehr. Plane Gerichte ein, auf die du dich freust.'],
  ['Ursache klären', 'Ungewolltes Untergewicht kann viele Gründe haben, etwa Schilddrüse, Verdauung oder Stress. Lass das ärztlich abklären.'],
  ['Abends ein Snack', 'Ein Joghurt mit Nüssen oder ein Brot mit Käse vor dem Schlafen ist eine einfache Extra-Mahlzeit.'],
  ['Wiegen unter gleichen Bedingungen', 'Am besten morgens nach dem Aufstehen. Schwankungen von 1 kg am Tag sind normal, das ist meist Wasser.']];
let tipOff = 0;
function renderTip() {
  const L = GAIN() ? GAIN_TIPS : TIPS, day = Math.floor(new Date(tk() + 'T12:00:00').getTime() / 864e5), tp = L[((day + tipOff) % L.length + L.length) % L.length];
  $('#tip').innerHTML = `<span class="tipic">${ico('bulb')}</span><div><b>${tp[0]}</b><p>${tp[1]}</p></div>`;
}

// ---------- Kopieren mit Auswahl ----------
let cpFrom = null;
function openCopy(meal) {
  cpFrom = meal; const items = getDay(cur)[meal];
  $('#cpList').innerHTML = items.map((e, i) => `<li class="cprow"><label><input type="checkbox" data-cpi="${i}" checked><span><b>${esc(e.name)}</b><small>${esc(e.amt || '')}${e.amt ? ' · ' : ''}${de(r0(e.kcal))} kcal</small></span></label></li>`).join('');
  $('#cpDate').value = shift(cur, 1); $('#cpMeal').innerHTML = MEALS.map(([k, n]) => `<option value="${k}"${k === meal ? ' selected' : ''}>${n}</option>`).join('');
  $('#copySheet').hidden = false;
}
const cpSel = () => [...document.querySelectorAll('#cpList input:checked')].map(x => getDay(cur)[cpFrom][+x.dataset.cpi]).filter(Boolean);
async function doCopy() {
  const sel = cpSel(), to = $('#cpDate').value, m = $('#cpMeal').value; if (!sel.length || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return;
  const d = await ensureDay(to); d[m].push(...JSON.parse(JSON.stringify(sel))); saveDay(to);
  hideSheet($('#copySheet')); renderDiary();
  toast(`${sel.length} ${sel.length === 1 ? 'Eintrag' : 'Einträge'} kopiert nach ${MEALS.find(x => x[0] === m)[1]}, ${dayLabel(to)}.`);
}
function cpAsDish() {
  const sel = cpSel(); if (!sel.length) return;
  const n = (prompt('Name für das Gericht', MEALS.find(m => m[0] === cpFrom)[1] + ' ' + new Date(cur + 'T12:00:00').toLocaleDateString('de-DE')) || '').trim().slice(0, 60); if (!n) return;
  P.dishes = [...(P.dishes || []).filter(x => x.n !== n), { n, items: JSON.parse(JSON.stringify(sel)) }]; saveP();
  hideSheet($('#copySheet')); toast(`„${n}“ gespeichert. Du findest es beim Hinzufügen ganz oben.`);
}

// ---------- Kurze Meldung ----------
let toastT = 0;
window.obToast = msg => toast(msg);
function toast(msg, undo) { const t = $('#toast'); t.textContent = msg;
  if (undo) { const b = document.createElement('button'); b.className = 'undo'; b.textContent = 'Rückgängig'; b.onclick = () => { undo(); t.hidden = true; }; t.append(b); } t.hidden = false; t.classList.remove('go'); void t.offsetWidth; t.classList.add('go'); clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, undo ? 5500 : 3600); }

// ---------- Glas (Lichtbrechung nur in Chrome, sonst Unschärfe) und Tab-Linse ----------
// In der Android-App (window.OB_APP) ohne Lichtbrechung: in der WebView verzerrte sie Text.
const REFR = (() => { const u = navigator.userAgent; return !window.OB_APP && !!window.chrome && /Chrome\//.test(u) && !/CriOS|FxiOS|EdgiOS|Firefox/.test(u); })();
if (REFR) document.documentElement.classList.add('refr');
const NS = 'http://www.w3.org/2000/svg', FM = {}; let defs = null;
function sq(x) { return Math.pow(1 - Math.pow(1 - x, 4), .25); }
function prof(b, H, T) { const N = 128, o = new Float32Array(N); for (let i = 0; i < N; i++) { const x = i / (N - 1), e = .001, a = Math.max(0, x - e), c = Math.min(1, x + e), sl = (sq(c) - sq(a)) / (c - a) * H / b, t1 = Math.atan(sl), t2 = Math.asin(Math.sin(t1) / 1.5); o[i] = (T + H * sq(x)) * Math.tan(t1 - t2); } return o; }
function maps(w, h, r, b, zoom) {
  const k = .5, cw = Math.max(2, Math.ceil(w * k)), ch = Math.max(2, Math.ceil(h * k)), P2 = prof(b, b * .9, b * .45), hw = w / 2, hh = h / 2, V = new Float32Array(cw * ch * 2), S = new Float32Array(cw * ch); let mx = .001; const lx = -.5, ly = -.866;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const px = (x + .5) / k - hw, py = (y + .5) / k - hh, qx = Math.abs(px) - (hw - r), qy = Math.abs(py) - (hh - r); let sd, nx, ny;
    if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy); sd = l - r; nx = qx / l * Math.sign(px); ny = qy / l * Math.sign(py); } else if (qx > qy) { sd = qx - r; nx = Math.sign(px); ny = 0; } else { sd = qy - r; nx = 0; ny = Math.sign(py); }
    const d = -sd, j = y * cw + x; let vx = 0, vy = 0;
    if (d >= 0 && d < b) { const u = d / b, m = P2[Math.min(127, Math.round(u * 127))]; vx = -nx * m; vy = -ny * m; const tilt = 1 - sq(u), dl = Math.abs(nx * lx + ny * ly); S[j] = Math.min(1, Math.pow(tilt, 1.6) * (.3 + .7 * Math.pow(dl, 2.2))); }
    if (zoom && d >= 0) { vx -= px * zoom; vy -= py * zoom; }
    V[j * 2] = vx; V[j * 2 + 1] = vy; mx = Math.max(mx, Math.abs(vx), Math.abs(vy));
  }
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const cx = cv.getContext('2d'), im = cx.createImageData(cw, ch), sp = cx.createImageData(cw, ch);
  for (let j = 0; j < cw * ch; j++) { const i = j * 4; im.data[i] = 128 + V[j * 2] / mx * 127; im.data[i + 1] = 128 + V[j * 2 + 1] / mx * 127; im.data[i + 2] = 128; im.data[i + 3] = 255; sp.data[i] = sp.data[i + 1] = sp.data[i + 2] = 255; sp.data[i + 3] = S[j] * 235; }
  cx.putImageData(im, 0, 0); const dm = cv.toDataURL(); cx.clearRect(0, 0, cw, ch); cx.putImageData(sp, 0, 0); return { dm, sp: cv.toDataURL(), scale: 2 * mx };
}
function fe(tag, at, p) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); p.appendChild(e); return e; }
function glassify() {
  if (!REFR) return;
  if (!defs) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('width', '0'); s.setAttribute('height', '0'); s.setAttribute('aria-hidden', 'true'); s.style.position = 'absolute'; defs = document.createElementNS(NS, 'defs'); s.appendChild(defs); document.body.appendChild(s); }
  for (const el of document.querySelectorAll('.glass')) {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (!w || !h) continue;
    const lz = el.classList.contains('lens'), r = Math.min(w / 2, h / 2), b = Math.min(lz ? 16 : 22, h / 2.2), id = (lz ? 'lz' : 'lg') + w + 'x' + h;
    if (!FM[id]) {
      const M = maps(w, h, r, b, lz ? .14 : 0), f = fe('filter', { id, x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' }, defs);
      fe('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: lz ? .3 : .8, result: 'bl' }, f); fe('feImage', { href: M.dm, x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'm' }, f);
      const MX = ['1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0', '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0', '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0'];
      [1, 1.035, 1.07].forEach((q, j) => { fe('feDisplacementMap', { in: 'bl', in2: 'm', scale: (M.scale * q).toFixed(2), xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' + j }, f); fe('feColorMatrix', { in: 'd' + j, type: 'matrix', values: MX[j], result: 'c' + j }, f); });
      fe('feComposite', { in: 'c0', in2: 'c1', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0, result: 'c01' }, f); fe('feComposite', { in: 'c01', in2: 'c2', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0, result: 'rf' }, f);
      fe('feImage', { href: M.sp, x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'sp' }, f); fe('feBlend', { in: 'sp', in2: 'rf', mode: 'screen' }, f); FM[id] = 1;
    }
    const bf = `url(#${id}) saturate(165%) brightness(1.04)`;
    if (lz) { el.dataset.bf = bf; const f = (dragging || anim) ? bf : 'none'; el.dataset.cur = f; el.style.backdropFilter = el.style.webkitBackdropFilter = f; }
    else { el.style.backdropFilter = bf; el.style.webkitBackdropFilter = bf; }
  }
}
let lensSnap = 0, lensX = null, lensV = 0, lensT = 0, lensS = 0, anim = false, dragging = false, dragMoved = false, dsx = 0;
const RM = matchMedia('(prefers-reduced-motion: reduce)');
function lensApply() {
  const ln = document.querySelector('.lens'); if (!ln || lensX === null) return; lensS = lensS * .85 + Math.abs(lensV) * .15; const act = dragging || anim, g = dragging ? .1 : 0;
  if (ln.dataset.bf) { const f = act ? ln.dataset.bf : 'none'; if (ln.dataset.cur !== f) { ln.dataset.cur = f; ln.style.backdropFilter = f; ln.style.webkitBackdropFilter = f; } }
  ln.style.transform = `translate3d(${lensX.toFixed(2)}px,0,0) scale(${(1 + Math.min(.32, lensS / 2600) + g).toFixed(3)},${(1 - Math.min(.14, lensS / 5600) + g).toFixed(3)})`;
}
function lensAnim() {
  if (RM.matches && !dragging) { lensX = lensT; lensV = 0; lensS = 0; anim = false; lensApply(); return; }
  // Sicherheitsnetz: falls Animationsbilder ausbleiben (App im Hintergrund o. Ä.), nach 1 s am Ziel einrasten
  clearTimeout(lensSnap); lensSnap = setTimeout(() => { if (!dragging) { lensX = lensT; lensV = 0; lensS = 0; anim = false; lensApply(); } }, 1000);
  if (anim) return; anim = true; let t0 = performance.now();
  const step = t => {
    const dt = Math.min(.05, (t - t0) / 1000); t0 = t; const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n, k = dragging ? 620 : 380, c = dragging ? 50 : 30;
    for (let i = 0; i < n; i++) { lensV += (-k * (lensX - lensT) - c * lensV) * h; lensX += lensV * h; }
    if (dragging || Math.abs(lensX - lensT) > .25 || Math.abs(lensV) > 3) { lensApply(); requestAnimationFrame(step); } else { lensX = lensT; lensV = 0; lensS = 0; anim = false; lensApply(); }
  };
  requestAnimationFrame(step);
}
function placeLens() {
  const tb = $('#tabs'), ln = tb.querySelector('.lens'), on = tb.querySelector('.tab.on'); if (!ln || !on || !on.offsetWidth) return;
  ln.style.width = on.offsetWidth + 'px'; lensT = on.offsetLeft; if (lensX === null) lensX = lensT; lensApply();
  if (Math.abs(lensX - lensT) > .25 || Math.abs(lensV) > 3 || dragging) lensAnim();
}
function endDrag() {
  if (!dragging) return; dragging = false; const tb = $('#tabs');
  if (dragMoved) {
    const bs = [...tb.querySelectorAll('.tab')], c = lensX + tb.querySelector('.lens').offsetWidth / 2; let bi = 0, bd = 1e9;
    bs.forEach((x, i) => { const dd = Math.abs(x.offsetLeft + x.offsetWidth / 2 - c); if (dd < bd) { bd = dd; bi = i; } });
    const nt = bs[bi].dataset.tab; if (nt !== tab) show(nt); else placeLens(); setTimeout(() => { dragMoved = false; }, 50);
  } else lensAnim();
}
function dStart(x) { dragging = true; dragMoved = false; dsx = x; lensAnim(); }
function dMove(x) {
  if (!dragging) return false; const tb = $('#tabs'), ln = tb.querySelector('.lens'), rc = tb.getBoundingClientRect(), w = ln.offsetWidth;
  if (!dragMoved && Math.abs(x - dsx) > 6) dragMoved = true; if (dragMoved) { lensT = Math.max(5, Math.min(rc.width - 5 - w, x - rc.left - w / 2)); lensAnim(); } return dragMoved;
}
{
  const tb = $('#tabs');
  tb.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || e.button > 0) return; dStart(e.clientX); });
  tb.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !dragging) return; if (dMove(e.clientX)) { try { if (!tb.hasPointerCapture(e.pointerId)) tb.setPointerCapture(e.pointerId); } catch {} } });
  tb.addEventListener('pointerup', e => { if (e.pointerType !== 'touch') endDrag(); });
  tb.addEventListener('touchstart', e => { if (e.touches.length === 1) dStart(e.touches[0].clientX); }, { passive: true });
  tb.addEventListener('touchmove', e => { if (dragging && e.touches.length === 1 && dMove(e.touches[0].clientX)) e.preventDefault(); }, { passive: false });
  tb.addEventListener('touchend', e => { if (dragging) { const m = dragMoved; endDrag(); if (m) e.preventDefault(); } }, { passive: false });
  tb.addEventListener('touchcancel', () => endDrag());
  let gt = 0; new ResizeObserver(() => { clearTimeout(gt); gt = setTimeout(() => { glassify(); placeLens(); }, 120); }).observe(document.body);
}

// ---------- Hinzufügen ----------
const ownFoods = () => P.custom.map(f => Object.assign({ src: 'eigen' }, f));
function openSheet(m) {
  $('#shMeal').innerHTML = MEALS.map(([k, n]) => `<option value="${k}"${k === m ? ' selected' : ''}>${n}</option>`).join('');
  $('#shMealName').textContent = MEALS.find(x => x[0] === m)[1];
  $('#sheet').hidden = false; sheetIn(); picked = null; offResults = []; $('#amt').innerHTML = ''; $('#q').value = ''; setOwnEan('');
  mode('search'); renderRes();
}
// Fenster weich schließen: Hintergrund blendet aus, Fenster gleitet nach unten (kein Helligkeitssprung)
function hideSheet(el) {
  if (!el || el.hidden || el.classList.contains('closing')) return;
  el.classList.add('closing');
  setTimeout(() => { el.hidden = true; el.classList.remove('closing'); const p = el.querySelector('.panel'); if (p) { p.style.transform = ''; p.style.transition = ''; } el.style.removeProperty('--dim'); }, 240);
}
function closeSheet() { stopCam(); hideSheet($('#sheet')); }
function mode(m) {
  if (m !== 'search' && typeof setFull === 'function') setFull($('#sheet .panel'), true);
  document.querySelectorAll('#shSeg button').forEach(b => b.classList.toggle('on', b.dataset.mode === (m === 'scan' ? 'search' : m))); // Scannen gehört zu „Suchen“
  for (const x of ['search', 'scan', 'own', 'quick']) $('#m-' + x).hidden = x !== m;
  if (m === 'scan') startCam(); else stopCam();
}
const sub = f => [f.src === 'off' ? [f.brand || 'Open Food Facts', f.qty].filter(Boolean).join(', ') : f.src === 'eigen' ? 'Eigenes' : f.src === 'bls' ? 'BLS' : '',
  f.k === null ? 'Nährwerte beim Antippen' : `${r0(f.p)} g E · ${r0(f.c)} g KH · ${r0(f.f)} g F`].filter(Boolean).join(' · ');
const item = (f, i, list) => `<li><button data-pick="${list}:${i}"><span><b>${esc(f.n)} ${nsBadge(f.ns)}</b><small>${esc(sub(f))}</small></span><span class="num muted">${f.k === null ? '' : de(r0(f.k)) + ' kcal'}</span></button></li>`;
let lists = {};
// Standardmenge für Sofort-Eintragen: erste echte Portion, sonst 100 g
const defAmt = f => { const po = portionsOf(f); return po.own ? `1 ${po.list[0].u}` : '100 g'; };
const recentRow = (f, i, list) => `<li class="rrow"><button class="rmain" data-pick="${list}:${i}"><b>${esc(f.n)} ${nsBadge(f.ns)}</b><small>${f.k === null ? 'Nährwerte beim Antippen' : `${de(r0(f.k))} kcal · ${r0(f.p)} g E`} <span class="muted">je 100 g</span></small></button><button class="qchip" data-pick="${list}:${i}">${esc(defAmt(f))}</button><button class="qadd" data-qa="${list}:${i}" aria-label="${esc(f.n)} sofort eintragen"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button></li>`;
function renderRes() {
  const q = $('#q').value.trim().toLowerCase();
  const local = [...ownFoods(), ...FOODS];
  lists = { b: q ? blsResults : [], fv: (P.favs || []).filter(f => !q || f.n.toLowerCase().includes(q)), r: P.recentFoods, l: q ? local.filter(f => f.n.toLowerCase().includes(q)).slice(0, 30) : [], o: offResults,
    d: (P.dishes || []).filter(x => !q || x.n.toLowerCase().includes(q)) };
  // Leere Suche: Favoriten als Chips
  $('#favChips').innerHTML = !q && lists.fv.length ? lists.fv.map((f, i) => `<button class="fchip" data-pick="fv:${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>${esc(f.n)}</button>`).join('') : '';
  let h = '';
  if (q && lists.fv.length) h += '<li class="head">Favoriten</li>' + lists.fv.map((f, i) => item(f, i, 'fv')).join('');
  if (lists.d.length) h += '<li class="head">Gerichte</li>' + lists.d.map((x, i) => `<li><button data-pick="d:${i}"><span><b>${esc(x.n)}</b><small>${x.items.length} ${x.items.length === 1 ? 'Zutat' : 'Zutaten'}</small></span><span class="num muted">${de(r0(x.items.reduce((a, e) => a + (+e.kcal || 0), 0)))} kcal</span></button></li>`).join('');
  if (!q && lists.r.length) h += '<li class="head">Zuletzt gegessen</li>' + lists.r.map((f, i) => recentRow(f, i, 'r')).join('');
  if (!q && !lists.r.length) { lists.l = local.slice(0, 15); h += '<li class="head">Grundnahrungsmittel</li>' + lists.l.map((f, i) => recentRow(f, i, 'l')).join(''); }
  if (q) h += lists.l.length ? '<li class="head">Deine Liste</li>' + lists.l.map((f, i) => item(f, i, 'l')).join('') : '<li class="head">Nicht in deiner Liste. Tipp auf „Online“.</li>';
  if (lists.b.length) h += '<li class="head">Lebensmittel (Bundeslebensmittelschlüssel)</li>' + lists.b.map((f, i) => item(f, i, 'b')).join('');
  if (lists.o.length) h += '<li class="head">Open Food Facts</li>' + lists.o.map((f, i) => item(f, i, 'o')).join('');
  $('#res').innerHTML = h;
}
async function searchOnline() {
  const q = $('#q').value.trim(); if (q.length < 2) return;
  $('#res').insertAdjacentHTML('afterbegin', '<li class="head">Suche bei Open Food Facts…</li>');
  try {
    const r = await api('GET', '/api/off/search?q=' + encodeURIComponent(q));
    if (r.error === 'rate') { offResults = []; renderRes(); $('#res').insertAdjacentHTML('afterbegin', '<li class="head">Kurz warten, Suchlimit erreicht (10 pro Minute).</li>'); return; }
    if (r.error) throw new Error('off');
    offResults = (r.items || []).map(offFood); renderRes();
    if (!offResults.length) $('#res').insertAdjacentHTML('beforeend', '<li class="head">Online nichts gefunden.</li>');
  } catch { renderRes(); $('#res').insertAdjacentHTML('afterbegin', '<li class="head">Open Food Facts nicht erreichbar.</li>'); }
}
// Portion von Open Food Facts nur übernehmen, wenn plausibel (≤ 350 g), sonst wäre es oft die ganze Packung
const offFood = p => ({ n: p.brand && !p.n.toLowerCase().includes(p.brand.toLowerCase()) ? `${p.n} (${p.brand})` : p.n, brand: p.brand, qty: p.qty || '', k: p.k, p: p.p, c: p.c, f: p.f,
  u: p.sg > 0 && p.sg <= 350 ? 'Portion' : '', ug: p.sg > 0 && p.sg <= 350 ? p.sg : 0, ean: p.ean, src: 'off', s: p.s ?? null, fb: p.fb ?? null, sf: p.sf ?? null, na: p.na ?? null, ns: p.ns || '', mi: p.mi });
async function pickOffByEan(f) {
  $('#amt').innerHTML = '<p class="muted">Nährwerte werden geladen…</p>';
  try {
    const r = await api('GET', '/api/off/product/' + f.ean);
    if (r.found) { pick(offFood(r.product)); return; }
    if (r.error === 'off') throw new Error('off');
    $('#amt').innerHTML = `<p class="hint">${r.error === 'rate' ? 'Kurz warten, Abfragelimit erreicht.' : 'Für dieses Produkt fehlen bei Open Food Facts die Nährwerte. Leg es unter „Eigenes“ an.'}</p>`;
  } catch { $('#amt').innerHTML = '<p class="hint">Open Food Facts nicht erreichbar.</p>'; }
}
function pick(f) {
  setFull($('#sheet .panel'), true); // Mengenauswahl braucht Platz
  picked = f = Object.assign({}, f, f.code && BLSV[f.code] ? BLSV[f.code] : {}); delete picked.po; mode('search');
  const po = portionsOf(f), fav = (P.favs || []).some(x => x.n === f.n);
  picked.po = po.list;
  const opt = (x, i) => `<option value="${i}">${esc(x.u)} (${de(x.g, 1)} g)${i >= po.own ? ' ca.' : ''}</option>`;
  $('#amt').innerHTML = `<div class="amtbox"><div class="amthead"><b>${esc(f.n)} ${nsBadge(f.ns)}</b><button class="star${fav ? ' on' : ''}" id="aFav" aria-pressed="${fav}" aria-label="Favorit"><svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg></button></div><small class="muted">${esc(sub(f))}</small><div class="amtrow"><input id="aQty" type="number" step="0.1" inputmode="decimal" value="${po.own ? 1 : 100}" aria-label="Menge"><select id="aUnit" aria-label="Einheit">${po.list.slice(0, po.own).map(opt).join('')}<option value="g"${po.own ? '' : ' selected'}>Gramm</option>${po.list.slice(po.own).length ? `<optgroup label="Haushaltsmaße (ungefähr)">${po.list.map(opt).slice(po.own).join('')}</optgroup>` : ''}</select></div><button class="linkbtn" id="aPortion">+ Eigene Portionsgröße</button><p class="big" id="aK"></p><p class="note" id="aM" style="margin:2px 0 0"></p><button class="btn wide" id="aAdd">Hinzufügen</button></div>`;
  upd(); panelReveal($('#amt'));
}
const unitP = () => { const v = $('#aUnit').value; return v === 'g' ? null : picked.po[+v]; };
const grams = () => { const q = +$('#aQty').value || 0, u = unitP(); return u ? q * u.g : q; };
function upd() { if (!picked) return; const f = grams() / 100; $('#aK').textContent = de(r0(picked.k * f)) + ' kcal'; $('#aM').textContent = `${de(picked.p * f, 1)} g Eiweiß · ${de(picked.c * f, 1)} g KH · ${de(picked.f * f, 1)} g Fett` + [['s', 'Zucker'], ['fb', 'Ballaststoffe'], ['na', 'Salz']].filter(([k]) => picked[k] != null).map(([k, n]) => ` · ${de(picked[k] * f, 1)} g ${n}`).join(''); }
function addEntry(e) { const d = getDay(cur); d[$('#shMeal').value].push(e); saveDay(cur); renderDiary(); }
function addPicked(stay) {
  const g = grams(); if (!(g > 0)) return; const f = g / 100, q = +$('#aQty').value;
  const u = unitP(), amt = u ? `${de(q, 1)} ${u.u} (${de(r0(g))} g)` : `${de(r0(g))} g`;
  const e = { name: picked.n, amt, kcal: picked.k * f, p: picked.p * f, c: picked.c * f, f: picked.f * f };
  for (const x of ['s', 'fb', 'sf', 'na']) if (picked[x] != null) e[x] = picked[x] * f;
  if (picked.mi) { e.mi = {}; for (const [k, v] of Object.entries(picked.mi)) e.mi[k] = v * f; }
  addEntry(e);
  const keep = { n: picked.n, brand: picked.brand || '', k: picked.k, p: picked.p, c: picked.c, f: picked.f, u: picked.u, ug: picked.ug, ean: picked.ean || '', src: picked.src, s: picked.s ?? null, fb: picked.fb ?? null, sf: picked.sf ?? null, na: picked.na ?? null, ns: picked.ns || '', mi: picked.mi, code: picked.code };
  P.recentFoods = [keep, ...P.recentFoods.filter(x => x.n !== keep.n)].slice(0, 20); saveP();
  if (stay) { $('#amt').innerHTML = ''; picked = null; renderRes(); toast(`„${e.name}“ eingetragen · ${amt}`); } else closeSheet();
}

// ---------- Barcode ----------
function validEan(c) {
  if (!/^\d{8}$|^\d{13,14}$/.test(c)) return false;
  const d = c.split('').map(Number), chk = d.pop(); let s = 0;
  d.reverse().forEach((n, i) => { s += n * (i % 2 === 0 ? 3 : 1); });
  return (10 - s % 10) % 10 === chk;
}
const normEan = c => { c = String(c || '').replace(/\D/g, ''); return c.length === 12 ? '0' + c : c; };
function setOwnEan(c) { $('#oEan').value = c; $('#oEanTxt').hidden = !c; }
let stream = null, scanTimer = null, detector = null, lastCode = '', busyScan = false, scanN = 0;
const canvas = document.createElement('canvas');
async function initDetector() {
  if (detector !== null || !('BarcodeDetector' in window)) { if (detector === null) detector = false; return; }
  try { const fm = await BarcodeDetector.getSupportedFormats(); if (fm.includes('ean_13')) detector = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }); } catch {}
}
function zxingDecode(src, sx, sy, sw, sh) {
  const Z = window.ZXing; if (!Z) return null;
  const scale = Math.min(1, 900 / sw); canvas.width = Math.round(sw * scale); canvas.height = Math.round(sh * scale);
  canvas.getContext('2d', { willReadFrequently: true }).drawImage(src, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  const hints = new Map(); hints.set(Z.DecodeHintType.TRY_HARDER, true);
  hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]);
  try { return new Z.MultiFormatReader().decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(canvas))), hints).getText(); } catch { return null; }
}
let camToken = 0;
async function startCam() {
  // Android-App: Google-Scanner (ML Kit) statt Kamera in der Oberfläche
  if (window.OB_APP && window.obScan) {
    $('#bcMsg').textContent = 'Scanner öffnet …';
    const c = await window.obScan();
    if (c === null) { document.documentElement.classList.add('camfallback'); } // Scanner nicht verfügbar: Kamera in der Oberfläche
    else { if (c) { $('#bcCode').value = normEan(c); lookup(c); } else $('#bcMsg').textContent = 'Kein Barcode gescannt. Tippe auf „Barcode scannen“ oder gib die Nummer ein.'; return; }
  }
  const my = ++camToken;
  $('#bcMsg').textContent = 'Kamera startet…'; lastCode = '';
  if (!navigator.mediaDevices?.getUserMedia) { $('#bcMsg').textContent = 'Live-Kamera geht hier nicht. Nutze das Foto oder tipp die Nummer ein.'; return; }
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    if (my !== camToken) { s.getTracks().forEach(t => t.stop()); return; }
    stream = s; const v = $('#video'); v.srcObject = stream; await v.play();
    await initDetector();
    if (my !== camToken) return;
    $('#bcMsg').textContent = 'Barcode in den Rahmen halten.';
    scanTimer = setInterval(scanFrame, 200);
  } catch (e) {
    if (my !== camToken) return;
    $('#bcMsg').textContent = e.name === 'NotAllowedError' ? 'Kamerazugriff verweigert. In den Browser-Einstellungen erlauben oder das Foto nutzen.' : 'Kamera nicht verfügbar. Nutze das Foto oder tipp die Nummer ein.';
  }
}
function stopCam() {
  camToken++; clearInterval(scanTimer); scanTimer = null;
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
  const v = $('#video'); if (v) v.srcObject = null; $('#frame').classList.remove('hit');
}
async function scanFrame() {
  const v = $('#video'); if (busyScan || !v.videoWidth) return; busyScan = true;
  let code = null;
  try {
    // Eingebauter Erkenner (falls vorhanden), sonst/zusätzlich ZXing. Ohne Google-Dienste (z. B. LineageOS) meldet der
    // eingebaute Erkenner zwar Unterstützung, findet aber nie etwas. Daher ZXing immer als zweiter Versuch.
    if (detector) { try { const r = await detector.detect(v); code = r[0]?.rawValue || null; } catch { detector = false; } }
    if (!code) { const W = v.videoWidth, H = v.videoHeight; scanN++;
      code = scanN % 3 ? zxingDecode(v, W * .08, H * .28, W * .84, H * .44) : zxingDecode(v, 0, 0, W, H); } // jedes 3. Bild: ganzes Bild
  } catch {}
  busyScan = false;
  if (!code || !scanTimer) return;
  code = normEan(code); if (!validEan(code)) return;
  if (code !== lastCode) { lastCode = code; return; } // zweimal gleich lesen = sicher
  $('#frame').classList.add('hit');
  stopCam(); $('#bcCode').value = code; lookup(code);
}
async function decodePhoto(file) {
  let bmp; try { bmp = await createImageBitmap(file); } catch { return null; }
  await initDetector();
  if (detector) { try { const r = await detector.detect(bmp); if (r[0]) return r[0].rawValue; } catch {} }
  return zxingDecode(bmp, 0, 0, bmp.width, bmp.height) || zxingDecode(bmp, bmp.width * .1, bmp.height * .25, bmp.width * .8, bmp.height * .5);
}
async function lookup(raw) {
  const c = normEan(raw);
  if (!validEan(c)) { $('#bcMsg').textContent = 'Das ist kein gültiger EAN-Code. Prüf die Ziffern.'; return; }
  const own = P.custom.find(f => f.ean && normEan(f.ean) === c);
  if (own) { pick(Object.assign({ src: 'eigen' }, own)); return; }
  $('#bcMsg').textContent = `Barcode ${c}: suche bei Open Food Facts…`;
  try {
    const r = await api('GET', '/api/off/product/' + c);
    if (r.found) { pick(offFood(r.product)); return; }
    if (r.error === 'rate') { $('#bcMsg').textContent = 'Kurz warten, Abfragelimit erreicht. Gleich nochmal versuchen.'; return; }
    if (r.error) throw new Error('off');
    newEan = c; setOwnEan(c);
    $('#oEanTxt').textContent = r.incomplete ? `Barcode ${c} kennt Open Food Facts, aber ohne Nährwerte. Trag sie einmal von der Packung ein.` : `Barcode ${c} gibt es bei Open Food Facts noch nicht. Trag die Werte einmal von der Packung ein, danach erkennt die App es sofort.`;
    mode('own'); $('#oName').focus({ preventScroll: true });
  } catch { $('#bcMsg').textContent = 'Open Food Facts nicht erreichbar. Versuch es gleich nochmal oder leg das Produkt unter „Eigenes“ an.'; }
}

// ---------- Events ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const ds = b.dataset;
  if (ds.tab) { if (dragMoved) { dragMoved = false; return; } if (ds.tab !== tab) show(ds.tab); }
  else if (ds.day) { if (ds.day !== cur) { cur = ds.day; renderDiary(); ensureDay(cur).then(renderDiary); } }
  else if (ds.add) openSheet(ds.add);
  else if (ds.qp || ds.qm) { const [m, i] = (ds.qp || ds.qm).split(':'), e = getDay(cur)[m][+i]; if (e) { setQty(e, (e.q || 1) + (ds.qp ? 1 : -1)); saveDay(cur); renderDiary(); } }
  else if (ds.del) { const [m, i] = ds.del.split(':'), k = cur, d = getDay(k), e = d[m].splice(+i, 1)[0]; saveDay(k); renderDiary();
    toast(`„${e.name}“ gelöscht`, () => { getDay(k)[m].splice(+i, 0, e); saveDay(k); renderDiary(); }); }
  else if (ds.glass !== undefined) { const d = getDay(cur), v = (+ds.glass + 1) * 250; d.water = d.water === v ? v - 250 : v; saveDay(cur); renderDiary(); }
  else if (ds.sdel !== undefined) { const k = cur, i = +ds.sdel, e = getDay(k).sport.splice(i, 1)[0]; saveDay(k); renderDiary();
    toast(`„${e.name}“ gelöscht`, () => { getDay(k).sport.splice(i, 0, e); saveDay(k); renderDiary(); }); }
  else if (ds.wdel) { const old = P.weights.slice(); P.weights = P.weights.filter(w => w.d !== ds.wdel); saveP(); renderProg();
    toast('Gewicht gelöscht', () => { P.weights = old; saveP(); renderProg(); }); }
  else if (ds.odel !== undefined) { const i = +ds.odel, e = P.custom.splice(i, 1)[0]; saveP(); renderProf(); toast(`„${e.n}“ gelöscht`, () => { P.custom.splice(i, 0, e); saveP(); renderProf(); }); }
  else if (ds.mode) mode(ds.mode);
  else if (ds.cp) openCopy(ds.cp);
  else if (b.id === 'cpGo') doCopy();
  else if (b.id === 'cpDish') cpAsDish();
  else if (b.id === 'cpClose') hideSheet($('#copySheet'));
  else if (b.id === 'cpAll') { const all = [...document.querySelectorAll('#cpList input')], on = all.every(x => x.checked); all.forEach(x => { x.checked = !on; }); }
  else if (b.id === 'tipNext') { tipOff++; renderTip(); }
  else if (b.id === 'microBtn') { microOpen = !microOpen; $('#micro').hidden = !(nutOpen && microOpen); b.textContent = microOpen ? 'Weniger anzeigen' : 'Vitamine, Mineralstoffe und mehr'; }
  else if (b.id === 'flame') { show('prog'); setPg('erfolge'); }
  else if (ds.pg) { setPg(ds.pg); scrollTo(0, 0); }
  else if (b.id === 'nutToggle' || b.id === 'nutOpen') { nutOpen = !nutOpen; setNut(); }
  else if (b.id === 'aFav') { const keep = Object.assign({}, picked); delete keep.po; const on = (P.favs || []).some(x => x.n === keep.n);
    P.favs = on ? P.favs.filter(x => x.n !== keep.n) : [keep, ...(P.favs || [])].slice(0, 60); saveP(); b.classList.toggle('on', !on); b.setAttribute('aria-pressed', !on); renderRes(); }
  else if (b.id === 'aPortion') { const u = (prompt('Name der Portion, z. B. „Scheibe“ oder „Becher“') || '').trim().slice(0, 30); if (!u) return;
    const gr = +String(prompt(`Wie viel Gramm hat 1 ${u}?`) || '').replace(',', '.'); if (!(gr > 0)) return;
    const key = pKey(picked); P.portions = Object.assign({}, P.portions); P.portions[key] = [...(P.portions[key] || []).filter(x => x.u !== u), { u, g: gr }]; saveP(); pick(picked); }
  else if (ds.fvdel !== undefined) { const i = +ds.fvdel, e = P.favs.splice(i, 1)[0]; saveP(); renderProf(); toast('Favorit entfernt', () => { P.favs.splice(i, 0, e); saveP(); renderProf(); }); }
  else if (ds.copy) { const k = ds.copy, y = getDay(shift(cur, -1)); getDay(cur)[k] = JSON.parse(JSON.stringify(y[k] || [])); saveDay(cur); renderDiary(); }
  else if (ds.dish) { const items = getDay(cur)[ds.dish]; const n = (prompt('Name für das Gericht', MEALS.find(m => m[0] === ds.dish)[1] + ' ' + new Date().toLocaleDateString('de-DE')) || '').trim().slice(0, 60);
    if (n) { P.dishes = [...(P.dishes || []).filter(x => x.n !== n), { n, items: JSON.parse(JSON.stringify(items)) }]; saveP(); renderDiary(); alert(`„${n}“ gespeichert. Du findest es beim Hinzufügen ganz oben.`); } }
  else if (ds.ddel !== undefined) { const i = +ds.ddel, e = P.dishes.splice(i, 1)[0]; saveP(); renderProf(); toast(`„${e.n}“ gelöscht`, () => { P.dishes.splice(i, 0, e); saveP(); renderProf(); }); }
  else if (ds.mdel !== undefined) { const i = +ds.mdel, e = P.measures.splice(i, 1)[0]; saveP(); renderMeasures(); toast('Maß gelöscht', () => { P.measures.splice(i, 0, e); saveP(); renderMeasures(); }); }
  else if (ds.an) { anDays = +ds.an; renderAnalysis(); }
  else if (ds.pick && ds.pick.startsWith('d:')) { const x = lists.d[+ds.pick.slice(2)]; if (x) { const d = getDay(cur); d[$('#shMeal').value].push(...JSON.parse(JSON.stringify(x.items))); saveDay(cur); renderDiary(); closeSheet(); } }
  else if (ds.pick) { const [l, i] = ds.pick.split(':'); const f = lists[l] && lists[l][+i]; if (f) { if (f.k === null) pickOffByEan(f); else pick(f); } }
  else if (b.id === 'aAdd') addPicked();
  else if (b.id === 'scanBtn') startCam();
  else if (b.id === 'sportAdd') { $('#sForm').reset(); sKcalManual = false; $('#sHint').textContent = ''; $('#sportSheet').hidden = false; setTimeout(() => $('#sName').focus({ preventScroll: true }), 250); }
  else if (b.id === 'spClose') hideSheet($('#sportSheet'));
  else if (ds.mo) { const k = ds.mo + cur; openMeals.has(k) ? openMeals.delete(k) : openMeals.add(k); renderDiary(); }
  else if (b.id === 'fab') openSheet(defaultMeal());
  else if (b.id === 'tW') { const d = getDay(cur); d.water = (+d.water || 0) + 250; saveDay(cur); renderDiary(); toast(`Wasser: ${de(d.water / 1000, 2)} l`, () => { d.water = Math.max(0, d.water - 250); saveDay(cur); renderDiary(); }); }
  else if (b.id === 'tS') { setTimeout(() => { $('#steps').scrollIntoView({ block: 'center', behavior: 'smooth' }); $('#steps').focus({ preventScroll: true }); }, 60); }
  else if (b.id === 'tB') $('#sportAdd').click();
  else if (b.id === 'scanIc') mode('scan');
  else if (b.id === 'allStages') { allStages = !allStages; tickFast(); }
  else if (b.id === 'pEdit') { setTimeout(() => $('#bodyCard').scrollIntoView({ block: 'center', behavior: 'smooth' }), 60); }
  else if (ds.qa) { const [l, i] = ds.qa.split(':'), f = lists[l] && lists[l][+i]; if (f && f.k !== null) { pick(f); addPicked(true); } else if (f) pickOffByEan(f); }
  else if (b.id === 'shClose') closeSheet();
  else if (b.id === 'logout') { api('POST', '/api/logout', {}).finally(showLogin); }
  else if (b.id === 'dPrev' || b.id === 'dNext') { cur = shift(cur, b.id === 'dPrev' ? -1 : 1); renderDiary(); ensureDay(cur).then(renderDiary); }
  else if (b.id === 'fBtn') {
    if (P.fastStart) { P.fastLog = [...(P.fastLog || []), { start: P.fastStart, end: Date.now(), h: +P.fastH }].slice(-30); P.fastStart = null; }
    else P.fastStart = Date.now();
    saveP(); tickFast();
  }
});
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#sportSheet').hidden) hideSheet($('#sportSheet')); else if (!$('#copySheet').hidden) hideSheet($('#copySheet')); else if (!$('#sheet').hidden) closeSheet(); } });
$('#sportSheet').addEventListener('click', e => { if (e.target.id === 'sportSheet') hideSheet($('#sportSheet')); });
$('#copySheet').addEventListener('click', e => { if (e.target.id === 'copySheet') hideSheet($('#copySheet')); });
let sKcalManual = false, blsT = 0;
document.addEventListener('input', e => { const id = e.target.id;
  if (id === 'q') { offResults = []; renderRes(); clearTimeout(blsT); const q = e.target.value.trim();
    if (q.length < 2) blsResults = []; else blsT = setTimeout(async () => { try { const r = await api('GET', '/api/bls/search?q=' + encodeURIComponent(q)); if ($('#q').value.trim() === q) { blsResults = r.items || []; renderRes(); } } catch {} }, 220); } if (id === 'aQty') upd();
  if (id === 'sKcal') sKcalManual = !!e.target.value;
  if (id === 'sName' || id === 'sMin') { const f = findSport($('#sName').value); $('#sHint').textContent = f && sNorm(f[0]) !== sNorm($('#sName').value) ? `erkannt: ${f[0]}` : !f && $('#sName').value.trim().length > 2 ? 'unbekannt, kcal selbst eintragen' : '';
    if (!sKcalManual) { const k = sportKcal($('#sName').value, +$('#sMin').value); $('#sKcal').value = k || ''; } }
});
document.addEventListener('change', e => {
  const id = e.target.id;
  if (id === 'aUnit') { $('#aQty').value = e.target.value === 'g' ? 100 : 1; upd(); }
  if (id === 'fPlan') { P.fastH = +e.target.value; saveP(); tickFast(); }
  if (id === 'steps') { getDay(cur).steps = Math.max(0, Math.min(100000, +e.target.value || 0)); saveDay(cur); renderDiary(); }
  if (id === 'dW') { const kg = +String(e.target.value).replace(',', '.');
    P.weights = P.weights.filter(w => w.d !== cur); if (kg >= 30 && kg <= 300) P.weights.push({ d: cur, kg: Math.round(kg * 10) / 10 });
    const lw = [...P.weights].sort((a, b) => a.d < b.d ? -1 : 1).pop(); if (lw) P.weight = lw.kg; saveP(); renderDiary(); }
  if (id === 'dNote') { getDay(cur).note = e.target.value.slice(0, 1000); saveDay(cur); }
  if (id === 'mKind') renderMeasures();
  if (id === 'shMeal') $('#shMealName').textContent = MEALS.find(x => x[0] === e.target.value)[1];
  if (id === 'fBegIn' && P.fastStart) { const t = new Date(e.target.value).getTime(); if (t && t < Date.now()) { P.fastStart = t; saveP(); tickFast(); toast('Beginn geändert'); } }
  if (id === 'pName') { P.name = e.target.value.trim().slice(0, 30); saveP(); }
  if (id === 'pMacro') { P.macro = e.target.value; saveP(); renderProf(); }
  if (id === 'pSteps') { P.stepGoal = +e.target.value || 8000; saveP(); }
  const map = { pSex: 'sex', pAge: 'age', pH: 'height', pW: 'weight', pGoal: 'goal', pAct: 'act', pPace: 'pace', pWater: 'water' };
  if (map[id]) { const v = e.target.value; P[map[id]] = id === 'pSex' ? v : (v === '' ? '' : +v); saveP(); renderProf(); }
});
$('#qForm').addEventListener('submit', e => { e.preventDefault(); searchOnline(); });
$('#bcForm').addEventListener('submit', e => { e.preventDefault(); stopCam(); lookup($('#bcCode').value); });
$('#bcImg').addEventListener('change', async e => {
  const file = e.target.files[0]; e.target.value = ''; if (!file) return;
  stopCam(); $('#bcMsg').textContent = 'Barcode wird gelesen…';
  const c = await decodePhoto(file);
  if (c) { $('#bcCode').value = normEan(c); lookup(c); } else $('#bcMsg').textContent = 'Kein Barcode erkannt. Näher ran, scharf stellen oder die Nummer eintippen.';
});
$('#sForm').addEventListener('submit', e => { e.preventDefault(); const k = +$('#sKcal').value; if (!(k > 0)) return;
  const min = +$('#sMin').value || 0, nm = $('#sName').value.trim().slice(0, 60);
  getDay(cur).sport.push(min ? { name: nm, min, kcal: k } : { name: nm, kcal: k }); saveDay(cur); e.target.reset(); sKcalManual = false; $('#sHint').textContent = ''; hideSheet($('#sportSheet')); renderDiary(); toast(`„${nm}“ eingetragen`); });
$('#mForm').addEventListener('submit', e => { e.preventDefault(); const v = +$('#mVal').value, d = $('#mDate').value, k = $('#mKind').value; if (!(v > 0) || !d) return;
  P.measures = [...(P.measures || []).filter(m => !(m.d === d && m.k === k)), { d, k, v }]; saveP(); $('#mVal').value = ''; renderMeasures(); });
$('#m-own').addEventListener('submit', e => { e.preventDefault();
  const f = { n: $('#oName').value.trim().slice(0, 80), k: +$('#oK').value || 0, p: +$('#oP').value || 0, c: +$('#oC').value || 0, f: +$('#oF').value || 0,
    u: $('#oU').value.trim().slice(0, 20), ug: +$('#oUG').value || 0, ean: $('#oEan').value || '' };
  for (const [id, k] of [['oS', 's'], ['oFB', 'fb'], ['oSF', 'sf'], ['oNA', 'na']]) { const v = $('#' + id).value; f[k] = v === '' ? null : +v; }
  if (!f.n) return; if (!f.u || !f.ug) { f.u = ''; f.ug = 0; }
  P.custom = [...P.custom.filter(x => x.n !== f.n && !(f.ean && x.ean === f.ean)), f]; saveP(); e.target.reset(); setOwnEan('');
  pick(Object.assign({ src: 'eigen' }, f)); });
$('#m-quick').addEventListener('submit', e => { e.preventDefault();
  addEntry({ name: $('#kName').value.trim().slice(0, 60) || 'Schnelleintrag', amt: '', kcal: +$('#kK').value || 0, p: +$('#kP').value || 0, c: +$('#kC').value || 0, f: +$('#kF').value || 0 });
  e.target.reset(); closeSheet(); });
$('#loginForm').addEventListener('submit', async e => { e.preventDefault(); $('#loginErr').textContent = '';
  try { const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: $('#pw').value }) });
    if (!r.ok) { const j = await r.json().catch(() => ({})); $('#loginErr').textContent = j.error || 'Anmeldung fehlgeschlagen.'; return; }
    $('#pw').value = ''; boot();
  } catch { $('#loginErr').textContent = 'Server nicht erreichbar.'; } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && cur !== tk() && tab === 'diary') { cur = tk(); centered = null; ensureDay(cur).then(renderDiary); } });

// ---------- Start ----------
// Startanimation ausblenden, sobald die App bereit ist (mindestens bis der Biss zu sehen war)
const T0 = performance.now();
function hideSplash() {
  const sp = document.getElementById('splash'); if (!sp || sp.dataset.out) return; sp.dataset.out = 1;
  const wait = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.max(0, 3000 - (performance.now() - T0));
  setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 450); }, wait);
}
setTimeout(hideSplash, 6000);
function showLogin() { hideSplash(); stopCam(); $('#appView').hidden = true; $('#tabs').hidden = true; $('#sheet').hidden = true; $('#loginView').hidden = false; }
async function boot() {
  P = Object.assign({}, DEF, lsGet('profile') || {});
  let fresh = false;
  try {
    const pr = await api('GET', '/api/profile');
    fresh = !Object.keys(pr).length && !lsGet('profile');
    if (Object.keys(pr).length) { P = Object.assign({}, DEF, pr); lsSet('profile', P); } else if (lsGet('profile')) saveP();
    await ensureDay(cur); setSync('Gespeichert');
  } catch (e) { if (e.message === 'login') return; setSync('Offline'); }
  applyAccent(P.accent || (() => { try { return localStorage.getItem('teller:accent'); } catch { return null; } })() || 'indigo');
  // Erst rendern, wenn die Startanimation ruhig steht (sonst ruckelt sie), danach Hintergrundarbeit
  if (document.getElementById('splash')) await new Promise(r => setTimeout(r, Math.max(0, 1950 - (performance.now() - T0))));
  $('#loginView').hidden = true; $('#appView').hidden = false; $('#tabs').hidden = false;
  $('#mDate').value = tk();
  try { show(tab); } finally { hideSplash(); }
  if (fresh) showOnb();
  if (document.getElementById('splash')) await new Promise(r => setTimeout(r, Math.max(0, 3500 - (performance.now() - T0))));
  const t = tk();
  const cached = lsGet('bls-base'); if (cached) applyBls(cached);
  api('GET', '/api/bls/codes?c=' + FOODS.filter(f => f.code).map(f => f.code).join(',')).then(r => { applyBls(r.items || []); lsSet('bls-base', r.items || []); }).catch(() => {});
  $('#sportList').innerHTML = SPORTS.map(s => `<option value="${s[0]}"></option>`).join('');
  api('GET', `/api/days?from=${shift(t, -366)}&to=${shift(t, 3)}`).then(all => {
    for (const [k, v] of Object.entries(all)) if (!pending['day-' + k] && k !== cur) { days[k] = Object.assign(emptyDay(), v); if (k >= shift(t, -30)) lsSet('day-' + k, days[k]); loaded.add(k); }
    if (tab === 'diary') renderDiary();
  }).catch(() => {});
}
// Kein Zoomen per Geste (Safari ignoriert user-scalable=no)
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('gesturechange', e => e.preventDefault());
if ('serviceWorker' in navigator && !window.OB_APP) navigator.serviceWorker.register('/sw.js').catch(() => {});
boot();

// ===== Bildschirm bleibt stehen =====
// Element innerhalb eines Fensters sichtbar machen, ohne die Seite dahinter zu verschieben
function panelReveal(el) {
  const pn = el && el.closest('.panel'); if (!pn) return;
  const r = el.getBoundingClientRect(), pr = pn.getBoundingClientRect();
  if (r.bottom > pr.bottom) pn.scrollTop += Math.min(r.bottom - pr.bottom + 16, r.top - pr.top - 8);
  else if (r.top < pr.top) pn.scrollTop -= pr.top - r.top + 8;
}
// Solange ein Fenster offen ist, steht die Seite dahinter fest (iOS verschiebt sie sonst beim Tippen)
let lockY = null;
const jump = y => { const h = document.documentElement, b = h.style.scrollBehavior; h.style.scrollBehavior = 'auto'; scrollTo(0, y); h.style.scrollBehavior = b; };
function syncLock() {
  const open = [...document.querySelectorAll('.sheet')].some(x => !x.hidden), b = document.body;
  document.documentElement.classList.toggle('sheet-open', open); // Tab-Leiste und Eintragen-Knopf ausblenden
  if (open && lockY === null) { lockY = scrollY; Object.assign(b.style, { position: 'fixed', top: -lockY + 'px', left: '0', right: '0' }); }
  else if (!open && lockY !== null) { const y = lockY; lockY = null; Object.assign(b.style, { position: '', top: '', left: '', right: '' }); jump(y); }
}
const lockObs = new MutationObserver(syncLock);
for (const x of document.querySelectorAll('.sheet')) lockObs.observe(x, { attributes: true, attributeFilter: ['hidden'] });
// Auswahllisten (iOS-Auswahlrad schiebt die Seite): danach wieder an die alte Stelle
let focusY = null, focusT = 0;
document.addEventListener('focusin', e => {
  if (!e.target.matches('select') || e.target.closest('.sheet') || lockY !== null) return;
  if (focusY === null) focusY = scrollY; clearTimeout(focusT);
}, true);
document.addEventListener('focusout', e => {
  if (focusY === null || !e.target.matches('select')) return;
  clearTimeout(focusT);
  focusT = setTimeout(() => {
    const a = document.activeElement;
    if (a && a.matches && a.matches('select')) return; // nächste Auswahl aktiv: noch nicht zurück
    const y = focusY; focusY = null;
    if (lockY === null && Math.abs(scrollY - y) > 2) jump(y);
  }, 120);
}, true);


// Tagesleiste: merken, ob sie oben angeheftet ist (dann bekommt sie ihren Hintergrund)
(() => {
  const st = $('.strip'); let on = null;
  const chk = () => { const t = parseFloat(getComputedStyle(st).top) || 0, s = st.getBoundingClientRect().top <= t + .5 && scrollY > 4; if (s !== on) { on = s; st.classList.toggle('stk', s); } };
  addEventListener('scroll', chk, { passive: true }); addEventListener('resize', chk); chk();
})();

// Mahlzeit-Zeile: überall antippbar (auch auf kcal und Pfeil), nicht nur auf dem Namen
document.addEventListener('click', e => {
  if (e.target.closest('button,a,input,select,label')) return;
  const r = e.target.closest('.mrow'); if (!r) return;
  const m = r.querySelector('.mmain'); if (m) m.click();
});

// ===== Erster Start: Einrichtung in Schritten (nur wenn noch kein Profil gespeichert ist) =====
const ONB_N = 7; let onbStep = 0;
const OCK = '<svg class="ock" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function onbOpts(box, sel, val) {
  box.innerHTML = [...$(sel).options].map(o => { const m = /^(.*?)\s*\((.*)\)\s*$/.exec(o.textContent), t = m ? m[1] : o.textContent, d = m ? m[2] : '';
    return `<button type="button" class="opt${String(o.value) === String(val) ? ' on' : ''}" data-v="${o.value}" role="radio" aria-checked="${String(o.value) === String(val)}"><span><b>${esc(t)}</b>${d ? `<small>${esc(d)}</small>` : ''}</span>${OCK}</button>`; }).join('');
}
function showOnb() {
  onbOpts($('#onPace'), '#pPace', P.pace); onbOpts($('#onAct'), '#pAct', P.act);
  $('#onb').hidden = false; $('#tabs').hidden = true; document.documentElement.classList.add('onb-open'); onbGo(0, 0);
}
const onbNum = id => { const v = String($(id).value).replace(',', '.'); return v === '' ? NaN : +v; };
function onbCheck(s) {
  if (s === 2) { const a = onbNum('#onAge'), h = onbNum('#onH'); if (!(a >= 14 && a <= 99)) return ['#onAge', 'Bitte gib dein Alter an (14 bis 99 Jahre).']; if (!(h >= 120 && h <= 230)) return ['#onH', 'Bitte gib deine Größe in cm an (120 bis 230).']; }
  if (s === 3) { const w = onbNum('#onW'), g = onbNum('#onGoal'); if (!(w >= 30 && w <= 300)) return ['#onW', 'Bitte gib dein Gewicht in kg an.']; if (!isNaN(g) && !(g >= 30 && g <= 300)) return ['#onGoal', 'Das Zielgewicht passt nicht (30 bis 300 kg).'];
    // Ziel vorschlagen: zunehmen, halten oder abnehmen
    const pv = isNaN(g) ? null : g > w + 1 ? '-0.25' : Math.abs(g - w) <= 1 ? '0' : null; if (pv && !$('#onPace').dataset.touched) onbOpts($('#onPace'), '#pPace', pv); }
  return null;
}
function onbApply() {
  const g = onbNum('#onGoal'), on = sel => +$(sel + ' .opt.on').dataset.v;
  Object.assign(P, { name: $('#onName').value.trim(), sex: $('#onSex .on').dataset.v, age: onbNum('#onAge'), height: onbNum('#onH'), weight: onbNum('#onW'), goal: isNaN(g) ? '' : g, pace: on('#onPace'), act: on('#onAct') });
}
function onbGo(s, dir = 1) {
  onbStep = s; const steps = [...document.querySelectorAll('.onbs')];
  steps.forEach((el, i) => { el.classList.toggle('cur', i === s); el.classList.toggle('prev', i < s); el.setAttribute('aria-hidden', i !== s); el.inert = i !== s; });
  $('#onbBar').style.width = (s / (ONB_N - 1) * 100) + '%'; $('#onbBack').style.visibility = s ? 'visible' : 'hidden';
  $('#onbCount').textContent = s && s < ONB_N - 1 ? `${s} von ${ONB_N - 2}` : '';
  $('#onbNext').textContent = s === 0 ? 'Los geht’s' : s === ONB_N - 1 ? 'Fertig' : 'Weiter'; $('#onbErr').textContent = '';
  if (s === ONB_N - 1) { onbApply(); const c = calc(), tg = targets(c.goal);
    $('#onbKcal').textContent = de(c.goal); $('#onbMac').innerHTML = `<div>Eiweiß<b>${r0(tg.p)} g</b></div><div>Kohlenhydrate<b>${r0(tg.c)} g</b></div><div>Fett<b>${r0(tg.f)} g</b></div>`;
    $('#onbInfo').textContent = `Grundumsatz ${de(r0(c.bmr))} kcal · Gesamtumsatz ${de(r0(c.tdee))} kcal${c.floored ? ' · Untergrenze für gesundes Abnehmen greift' : ''}.`; }
  const f = steps[s].querySelector('input'); if (f && dir > 0 && s > 0) setTimeout(() => f.focus({ preventScroll: true }), 320);
}
function onbNext() {
  const bad = onbCheck(onbStep); if (bad) { $('#onbErr').textContent = bad[1]; $(bad[0]).focus({ preventScroll: true }); return; }
  if (onbStep < ONB_N - 1) return onbGo(onbStep + 1);
  onbApply(); if (!(P.weights || []).length) P.weights = [{ d: tk(), kg: P.weight }]; saveP();
  $('#onb').hidden = true; $('#tabs').hidden = false; document.documentElement.classList.remove('onb-open');
  show('diary'); toast(`Los geht’s! Dein Tagesziel: ${de(calc().goal)} kcal`);
}
$('#onbNext').addEventListener('click', onbNext);
$('#onbBack').addEventListener('click', () => { if (onbStep > 0) onbGo(onbStep - 1, -1); });
$('#onbForm').addEventListener('submit', e => { e.preventDefault(); onbNext(); });
$('#onbForm').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); const ins = [...document.querySelectorAll('.onbs.cur input')], i = ins.indexOf(e.target); if (i >= 0 && i < ins.length - 1) ins[i + 1].focus(); else onbNext(); } });
$('#onb').addEventListener('click', e => {
  const sx = e.target.closest('#onSex button'); if (sx) { document.querySelectorAll('#onSex button').forEach(b => { b.classList.toggle('on', b === sx); b.setAttribute('aria-checked', b === sx); }); return; }
  const o = e.target.closest('.opt'); if (o) { const box = o.parentElement; box.dataset.touched = 1; box.querySelectorAll('.opt').forEach(b => { b.classList.toggle('on', b === o); b.setAttribute('aria-checked', b === o); }); }
});

// ===== Akzentfarbe =====
const ACCENTS = [['indigo', 'Indigo', '#5856d6'], ['violett', 'Violett', '#9446d8'], ['pink', 'Pink', '#d93a72'], ['salbei', 'Salbei', '#2f8a5d'], ['ozean', 'Ozean', '#1a6fe0']];
function applyAccent(a) {
  if (!ACCENTS.some(x => x[0] === a)) a = 'indigo';
  if (a === 'indigo') delete document.documentElement.dataset.accent; else document.documentElement.dataset.accent = a;
  try { localStorage.setItem('teller:accent', a); } catch {}
  $('#swatches').innerHTML = ACCENTS.map(([k, n, c]) => `<button type="button" class="swatch${k === a ? ' on' : ''}" style="--sw:${c}" data-acc="${k}" role="radio" aria-checked="${k === a}" aria-label="${n}"></button>`).join('');
}
$('#swatches').addEventListener('click', e => { const b = e.target.closest('[data-acc]'); if (!b) return; P.accent = b.dataset.acc; saveP(); applyAccent(P.accent); });

// ===== Tastatur (iOS): offenes Fenster an den sichtbaren Bereich über der Tastatur anpassen =====
const VV = window.visualViewport;
function fitSheets() {
  for (const s of document.querySelectorAll('.sheet')) {
    if (!VV || s.hidden) { s.style.top = s.style.height = s.style.bottom = ''; s.style.removeProperty('--vvh'); continue; }
    const t = Math.round(VV.offsetTop) + 'px', h = Math.round(VV.height) + 'px';
    if (s.style.top !== t) s.style.top = t; if (s.style.height !== h) { s.style.height = h; s.style.setProperty('--vvh', h); } s.style.bottom = 'auto';
  }
}
let fitT = 0; const fitSoon = () => { cancelAnimationFrame(fitT); fitT = requestAnimationFrame(fitSheets); }; // pro Bild höchstens einmal
if (VV) { VV.addEventListener('resize', fitSoon); VV.addEventListener('scroll', fitSoon); }
new MutationObserver(fitSheets).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
// Suchfeld antippen: Fenster nach oben scrollen, damit Suche und Treffer sichtbar bleiben
$('#q').addEventListener('focus', () => { $('#sheet .panel').scrollTop = 0; });

// ===== Gesten =====
// 1) Fenster ziehen
const sheetClose = id => { if (id === 'sheet') closeSheet(); else hideSheet($('#' + id)); };
// 1a) „Hinzufügen“: zwei Höhen (halb/ganz), folgt dem Finger, rastet mit Schwung ein (nur transform → flüssig)
const SH = $('#sheet'), SP = $('#sheet .panel'), SPRING = 'transform .42s cubic-bezier(.22,1,.36,1)';
let detent = 'half';
const panH = () => SP.offsetHeight || innerHeight;
const halfOff = () => Math.max(0, panH() - Math.round((SH.clientHeight || innerHeight) * .58));
function placeDet(y, anim) {
  SP.style.transition = anim ? SPRING : 'none'; SP.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
  const ho = halfOff(); SH.style.setProperty('--dim', y <= ho ? 1 : Math.max(0, 1 - (y - ho) / Math.max(1, panH() - ho)));
}
function setFull(pn, on) { detent = on ? 'full' : 'half'; SP.classList.toggle('full', on); SP.classList.toggle('half', !on); if (!SH.hidden && !SH.classList.contains('closing')) placeDet(on ? 0 : halfOff(), true); }
function sheetIn() { detent = 'half'; SP.classList.add('half'); SP.classList.remove('full'); placeDet(panH(), false); requestAnimationFrame(() => requestAnimationFrame(() => placeDet(halfOff(), true))); }
{
  let y0 = 0, x0 = 0, start = 0, cur = 0, mode = null, ok = false, samp = [];
  SP.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) return;
    ok = !e.target.closest('input[type=range],textarea,.fchips,.qty');
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; start = cur = detent === 'full' ? 0 : halfOff(); mode = null; samp = [[performance.now(), y0]];
  }, { passive: true });
  SP.addEventListener('touchmove', e => {
    if (!ok) return;
    const y = e.touches[0].clientY, d = y - y0, dx = Math.abs(e.touches[0].clientX - x0);
    if (!mode) {
      if (Math.abs(d) < 6 && dx < 6) return;
      if (dx > Math.abs(d)) { mode = 'none'; return; }
      mode = detent === 'full' && (d < 0 || SP.scrollTop > 0) ? 'scroll' : 'drag';
      if (mode === 'drag' && document.activeElement && document.activeElement.blur && d > 0) document.activeElement.blur();
    }
    if (mode !== 'drag') return;
    e.preventDefault();
    cur = start + d; if (cur < 0) cur = cur * .25; // oben etwas nachgeben
    placeDet(cur, false); samp.push([performance.now(), y]); if (samp.length > 6) samp.shift();
  }, { passive: false });
  const end = () => {
    if (mode !== 'drag') { mode = null; return; } mode = null;
    const a = samp[0], z = samp[samp.length - 1], v = (z[1] - a[1]) / Math.max(16, z[0] - a[0]); // px/ms
    const ho = halfOff(), H = panH(), order = ['full', 'half', 'close'], i = detent === 'full' ? 0 : 1;
    let t;
    if (v < -.25 || cur < start - 50) t = order[Math.max(0, i - 1)];        // Wisch nach oben: eine Stufe höher
    else if (v > .25 || cur > start + 50) t = order[Math.min(2, i + 1)];    // Wisch nach unten: eine Stufe tiefer
    else t = [[0, 'full'], [ho, 'half'], [H, 'close']].reduce((m, x) => Math.abs(x[0] - cur) < Math.abs(m[0] - cur) ? x : m)[1];
    if (t === 'close') closeSheet(); else setFull(SP, t === 'full');
  };
  SP.addEventListener('touchend', end); SP.addEventListener('touchcancel', end);
  // Tippen ins Suchfeld / Formular braucht Platz für die Tastatur → ganz auf
  const quickFull = () => { if (detent === 'full') return; detent = 'full'; SP.classList.add('full'); SP.classList.remove('half'); SP.style.transition = 'transform .2s ease-out'; SP.style.transform = 'translate3d(0,0,0)'; SH.style.setProperty('--dim', 1); };
  SP.addEventListener('touchstart', e => { if (e.target.closest('input:not([type=file]),textarea')) quickFull(); }, { passive: true });
  SP.addEventListener('focusin', e => { if (e.target.matches('input:not([type=file]),textarea,select:not(#shMeal)')) quickFull(); });
  // Griff antippen wechselt halb/ganz
  SP.addEventListener('click', e => { const r = SP.getBoundingClientRect(); if (e.clientY - r.top < 22 && !e.target.closest('button')) setFull(SP, detent === 'half'); });
  addEventListener('resize', () => { if (!SH.hidden) placeDet(detent === 'full' ? 0 : halfOff(), false); });
}
// 1b) Andere Fenster: nach unten ziehen zum Schließen
for (const sh of document.querySelectorAll('.sheet:not(#sheet)')) {
  const pn = sh.querySelector('.panel'); let y0 = 0, x0 = 0, t0 = 0, dy = 0, drag = false, armed = false;
  pn.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) return;
    armed = pn.scrollTop <= 0 && !e.target.closest('input[type=range],textarea,.fchips,.qty');
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; t0 = Date.now(); dy = 0; drag = false;
  }, { passive: true });
  pn.addEventListener('touchmove', e => {
    if (!armed) return;
    const d = e.touches[0].clientY - y0, dx = Math.abs(e.touches[0].clientX - x0);
    if (!drag) { if (d > 8 && d > dx * 1.2 && pn.scrollTop <= 0) { drag = true; pn.style.transition = 'none'; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } else if (d < -4 || dx > 12) { armed = false; return; } else return; }
    e.preventDefault(); dy = Math.max(0, d - 8);
    pn.style.transform = `translate3d(0,${dy}px,0)`; sh.style.setProperty('--dim', Math.max(0, 1 - dy / 500));
  }, { passive: false });
  const end = () => {
    if (!drag) return; drag = false; armed = false;
    const v = dy / Math.max(1, Date.now() - t0);
    if (dy > 120 || (dy > 40 && v > .5)) sheetClose(sh.id);
    else { pn.style.transition = SPRING; pn.style.transform = ''; sh.style.removeProperty('--dim'); setTimeout(() => { pn.style.transition = ''; }, 420); }
  };
  pn.addEventListener('touchend', end); pn.addEventListener('touchcancel', end);
}
// 2) Über die Wassertropfen wischen, um die Menge zu wählen
(() => {
  const g = $('#glasses'); let on = false, x0 = 0, y0 = 0, val = -1, lastSwipe = 0;
  const idxAt = x => {
    const ds = [...g.querySelectorAll('.drop')]; if (!ds.length) return -1;
    const r0 = ds[0].getBoundingClientRect(); if (x < r0.left) return -1;
    let best = 0; ds.forEach((d, i) => { if (d.getBoundingClientRect().left <= x) best = i; }); return best;
  };
  const show = i => { g.querySelectorAll('.drop').forEach((d, j) => d.classList.toggle('on', j <= i)); $('#wTxt').textContent = `${de((i + 1) * .25, 2)} von ${de((+P.water || 2500) / 1000, 1)} l`; };
  g.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; on = false; val = -1; }, { passive: true });
  g.addEventListener('touchmove', e => {
    const t = e.touches[0];
    if (!on) { if (Math.abs(t.clientX - x0) > 8 && Math.abs(t.clientX - x0) > Math.abs(t.clientY - y0)) on = true; else return; }
    e.preventDefault(); const i = idxAt(t.clientX); if (i !== val) { val = i; show(i); }
  }, { passive: false });
  const end = () => { if (!on) return; on = false; lastSwipe = Date.now(); const d = getDay(cur); d.water = (val + 1) * 250; saveDay(cur); renderDiary(); };
  g.addEventListener('touchend', end); g.addEventListener('touchcancel', end);
  g.addEventListener('click', e => { if (Date.now() - lastSwipe < 500) { e.stopPropagation(); e.preventDefault(); } }, true);
})();
}
