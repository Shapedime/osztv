/* Hegymenet: OSZTV gyakorlóoldal. Minden adat a böngésző localStorage tárában marad. */
(() => {
'use strict';
// ---------- alapok ----------
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const T = $('#tartalom'), param = new URLSearchParams(location.search);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const MA = () => /^\d{4}-\d\d-\d\d$/.test(param.get('nap') || '') ? param.get('nap') : iso(new Date());
const datum = s => { const [e, h, n] = s.split('-').map(Number); return new Date(e, h - 1, n, 12); };
const plusz = (s, n) => { const d = datum(s); d.setDate(d.getDate() + n); return iso(d); };
const napok = (a, b) => Math.round((datum(b) - datum(a)) / 864e5);
const kiirNap = (s, hossz = 'long') => datum(s).toLocaleDateString('hu-HU', { month: hossz, day: 'numeric', weekday: hossz });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const kever = t => { t = [...t]; for (let i = t.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [t[i], t[j]] = [t[j], t[i]]; } return t; };
const szam = x => x.toLocaleString('hu-HU', { maximumFractionDigits: 1 });
const VERSENY = '2027-01-19', KEZDET = TERV[0].d;

// saját szöveg: `kód`, **félkövér**, *dőlt*. Hivatalos kérdésnél csak a ``` blokkot értelmezzük.
const sor = s => s.split('`').map((r, i) => i % 2 ? `<code>${esc(r)}</code>` : esc(r).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s„(])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>')).join('');
const szoveg = (s, sajat) => s.split('```').map((r, i) => i % 2 ? `<pre>${esc(r.replace(/^\n|\n$/g, ''))}</pre>` : r.trim() ? `<span>${sajat ? sor(r.trim()) : esc(r.trim())}</span>` : '').join('');

// ---------- állapot ----------
const KULCS = param.get('proba-tar') ? 'osztv-teszt' : 'osztv';
const ures = () => ({ xp: 0, k: {}, t: {}, napok: {}, fonok: {}, proba: {}, rekord: {}, lecke: {}, jel: {} });
let A; try { A = { ...ures(), ...JSON.parse(localStorage.getItem(KULCS) || '{}') }; } catch { A = ures(); }
let mentesHiba = false, felho = null, oldalon = false;
const ment = () => { try { localStorage.setItem(KULCS, JSON.stringify(A)); felho?.nemsokara(); } catch { if (!mentesHiba) { mentesHiba = true; uzen('A böngésző nem engedi a mentést. A haladásod elveszhet, ha bezárod az oldalt.'); } } };
/** Másik eszközről vagy lapról érkezett állapot átvétele. A folyamatban lévő próba objektuma megmarad, mert a nyitott képernyő arra hivatkozik. */
function alkalmaz(uj) {
  const regi = A.proba; A = { ...ures(), ...uj };
  for (const ev in regi) if (A.proba[ev]) { const p = regi[ev], u = A.proba[ev]; Object.keys(p).forEach(k => { if (!(k in u)) p[k] = undefined; }); A.proba[ev] = Object.assign(p, u); }
  localStorage.setItem(KULCS, JSON.stringify(A));
  if (oldalon && document.activeElement?.tagName !== 'INPUT') megy(fejlec.akt, true); else fejlec();
}
const tudasIr = (t, ok) => { (A.tn ||= {})[t] = (A.tn[t] ?? (A.t[t] || []).length) + 1; (A.t[t] ||= []).push(ok ? 1 : 0); if (A.t[t].length > 25) A.t[t].shift(); };
const maiNap = () => A.napok[MA()] ||= { kesz: {}, db: 0 };
function uzen(s) { const u = $('#uzenet'); u.textContent = s; u.classList.add('lat'); clearTimeout(uzen.t); uzen.t = setTimeout(() => u.classList.remove('lat'), 4200); }
function xp(n) { const e = szint().n; A.xp += n; const u = szint(); if (u.n > e) uzen(`Szintet léptél: ${u.n}. szint, ${u.nev}!`); fejlec(); }
const RANG = ['Tanulópálya', 'Kék pálya', 'Piros pálya', 'Fekete pálya', 'Freeride', 'Hegyi vezető', 'Csúcshódító'];
function szint() { const n = Math.floor(Math.sqrt(A.xp / 60)) + 1; return { n, nev: RANG[Math.min(RANG.length - 1, (n - 1) / 3 | 0)], tol: 60 * (n - 1) ** 2, ig: 60 * n ** 2 }; }
function sorozat() {
  let n = 0;
  for (let d = MA(); d >= KEZDET; d = plusz(d, -1)) {
    const a = A.napok[d]; if (a && (a.aktiv || a.db >= 10)) { n++; continue; }
    const t = TERV.find(x => x.d === d); if (d === MA() || (t && (t.tip === 'piheno' || t.tip === 'si'))) continue; break;
  } return n;
}

// ---------- kérdések ----------
const probaTar = {};
// az 1. próba a gyakorlókérdésekből áll össze az új (2025 óta érvényes) szerkezetben; a sorrend és a pontok a mentésben vannak
function vegyesSor() {
  const P = A.proba[2024], k = P?.sor?.join(); if (!k) return [];
  if (probaTar[2024]?.kulcs !== k) { probaTar[2024] = P.sor.map(x => { const [id, p] = x.split(':'), q = INDEX.get(id); return q && { ...q, r: TEMAK[q.t].v + 1, p: +p }; }).filter(Boolean); probaTar[2024].kulcs = k; }
  return probaTar[2024];
}
function vegyesValogat() {
  const sor = [], PONT = [2, 3, 3, 2];
  for (let v = 0; v < 4; v++) {
    const tm = Object.keys(TEMAK).filter(x => TEMAK[x].v === v && TEMAK[x].s), ossz = tm.reduce((a, x) => a + TEMAK[x].s, 0);
    // 30 kérdés a részben, a témák súlya szerint elosztva
    const db = Object.fromEntries(tm.map(x => [x, Math.floor(30 * TEMAK[x].s / ossz)])); let hiany = 30 - Object.values(db).reduce((a, b) => a + b, 0);
    for (const x of [...tm].sort((a, b) => (30 * TEMAK[b].s / ossz % 1) - (30 * TEMAK[a].s / ossz % 1))) if (hiany > 0) { db[x]++; hiany--; }
    const resz = [];
    for (const t of tm) {
      // egyválaszos kérdések; előbb azok, amelyekkel még nem találkoztál
      const k = kever(KERDESEK.filter(q => q.t === t && !q.bal && q.j.length === 1)).sort((a, b) => !!A.k[a.id] - !!A.k[b.id]);
      resz.push(...k.slice(0, db[t]));
    }
    sor.push(...kever(resz).map(q => q.id + ':' + PONT[v]));
  }
  return sor;
}
function proba(ev) { if (ev == 2024) return vegyesSor(); if (!probaTar[ev]) { const b = atob(PROBAK[ev]); probaTar[ev] = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0)))); } return probaTar[ev]; }
const KIIR = KIIRAS.map((q, i) => ({ id: 'm-' + (i + 1), t: q.t, e: 'saját', p: 2, k: 'Mit ír ki?\n```\n' + q.k + '\n```', v: q.v, j: [q.j], m: q.m }));
KERDESEK.forEach(q => { if (q.e === 'saját') q.k = q.k.replace(/ \(\d jó válasz\)/, ''); }); // a darabszámot a kvíz külön kiírja
const INDEX = new Map([...KERDESEK, ...KIIR].map(q => [q.id, q]));
const kerdes = id => INDEX.get(id) || (/^202[56]-/.test(id) ? proba(+id.slice(0, 4)).find(q => q.id === id) : null);
const jo = (q, v) => v != null && (q.bal ? q.j.every((x, i) => v[i] === x) : q.b ? q.j.includes(v[0]) : v.length === q.j.length && q.j.every(x => v.includes(x)));
/** Pontozás: egyválaszosnál minden vagy semmi; többválaszosnál a rossz jelölés levon; nulla alá nem megy. */
function pont(q, v) {
  if (!v || !v.length) return 0;
  if (q.bal) return q.p * q.j.filter((x, i) => v[i] === x).length / q.j.length;
  if (q.b || q.j.length === 1) return jo(q, v) ? q.p : 0;
  const egy = q.p / q.j.length; return Math.max(0, v.reduce((s, x) => s + (q.j.includes(x) ? egy : -egy), 0));
}
function konyvel(q, helyes) {
  const ma = MA(), k = A.k[q.id] ||= { n: 0, j: 0 }; k.n++; if (helyes) k.j++; k.u = ma; k.ts = Date.now();
  if (!helyes) { k.sz = 0; k.kov = plusz(ma, 1); }
  else if (k.kov && k.kov <= ma) { k.sz++; if (k.sz > 2) delete k.kov; else k.kov = plusz(ma, [1, 3, 7][k.sz]); }
  tudasIr(q.t, helyes);
  const n = maiNap(); n.db++; ment();
}
const esedekes = () => Object.keys(A.k).filter(id => A.k[id].kov && A.k[id].kov <= MA()).map(kerdes).filter(Boolean);
const mindHiba = () => Object.keys(A.k).filter(id => A.k[id].kov).map(kerdes).filter(Boolean);
/** Becsült tudás 0..1: az utolsó 25 válasz, kevés adatnál a tippelés 25%-a felé húzva. */
const tudas = t => { const h = A.t[t] || []; return (h.reduce((a, b) => a + b, 0) + 1) / (h.length + 4); };
const gyengek = (n = 2, szuro = () => true) => Object.keys(TEMAK).filter(t => TEMAK[t].s && szuro(TEMAK[t])).sort((a, b) => tudas(a) - tudas(b) || TEMAK[b].s - TEMAK[a].s).slice(0, n);
function valogat(temak, n) {
  const ma = MA(), suly = q => { const k = A.k[q.id]; return (!k ? 0 : k.u === ma ? 9 : k.kov ? 1 : 2 + k.j) + Math.random(); };
  const t = KERDESEK.filter(q => temak.includes(q.t)).map(q => [suly(q), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  // témánként egyenletesen
  const cs = temak.map(x => t.filter(q => q.t === x)), ki = []; while (ki.length < n && cs.some(c => c.length)) cs.forEach(c => c.length && ki.length < n && ki.push(c.shift()));
  return kever(ki);
}
function becsles() { const v = [0, 0, 0, 0]; for (const t in TEMAK) v[TEMAK[t].v] += TEMAK[t].s * tudas(t); return { v, ossz: v.reduce((a, b) => a + b, 0), db: Object.values(A.t).reduce((a, b) => a + b.length, 0) }; }

// ---------- jelvények ----------
const JELVENY = { elso: ['Első nyomok', 'Megvan a szintfelmérő'], tiz: ['Bemelegedve', '10 jó válasz egymás után'], het: ['Egy hét a hegyen', '7 napos sorozat'], szaz: ['Százas', '100 megválaszolt kérdés'], otszaz: ['Hómaraton', '500 megválaszolt kérdés'], fonok1: ['Szörnyvadász', 'Legyőztél egy főellenséget'], fonok6: ['Lavinabiztos', 'Hat főellenség legyőzve'], villam: ['Villámkéz', '12 pont a Villámkörben'], vonal: ['A 180-as vonal fölött', 'Próbán elérted a 60%-ot'], csucs: ['Csúcsforma', 'Próbán 200 pont vagy több'] };
function jelveny(id) { if (A.jel[id]) return; A.jel[id] = MA(); ment(); uzen(`Új jelvény: ${JELVENY[id][0]}`); }
function jelvenyek() { const db = Object.values(A.k).reduce((a, k) => a + k.n, 0); if (db >= 100) jelveny('szaz'); if (db >= 500) jelveny('otszaz'); if (sorozat() >= 7) jelveny('het'); const f = Object.keys(A.fonok).length; if (f) jelveny('fonok1'); if (f >= 6) jelveny('fonok6'); }

// ---------- ikonok, kabala, hangok ----------
const IK = {
  ma: '<path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3z"/>', terkep: '<path d="M2 20 9 6l4 7 2-3 7 10z"/>', kihivas: '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
  hibak: '<path d="M12 4a8 8 0 1 0 7.7 10h-3.2A5 5 0 1 1 12 7c1.400 0 2.600.5 3.500 1.400L13 11h8V3l-2.400 2.400A8 8 0 0 0 12 4z"/>', proba: '<path d="M9 1h6v2H9zM12 4a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm1 4v6h-2V8z"/>', stat: '<path d="M6 3h12v2h3v3a4 4 0 0 1-4 4 5 5 0 0 1-4 3v3h4v3H7v-3h4v-3a5 5 0 0 1-4-3 4 4 0 0 1-4-4V5h3z"/>',
  lecke: '<path d="M3 4h7a2 2 0 0 1 2 2 2 2 0 0 1 2-2h7v15h-7l-2 2-2-2H3z"/>', gyak: '<path d="M2 10h2V7h3v4h10V7h3v3h2v4h-2v3h-3v-4H7v4H4v-3H2z"/>', csillag: '<path d="m12 2 3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z"/>', pipa: '<path d="m9 19-6-6 3-3 3 3 9-9 3 3z"/>',
  lang: '<path d="M13 1c1 4 6 7 6 13a7 7 0 0 1-14 0c0-3 1.500-5 3-6 0 2 .8 3 2 3.500C10 7 11 4 13 1z"/>', korona: '<path d="m2 7 5 4 5-7 5 7 5-4-2 12H4z"/>', zar: '<path d="M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10zm3 0h4V7a2 2 0 0 0-4 0z"/>' };
const ikon = n => `<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true">${IK[n]}</svg>`;
/** Saját kabala: síszemüveges jeti. h: vidam | szomoru | alszik */
const kabala = (h = 'vidam') => `<svg class="kabala ${h}" viewBox="0 0 120 130" aria-hidden="true"><path fill="#8fd0f2" d="M16 120c-8-34-6-62 2-78C26 22 42 8 60 8s34 14 42 34c8 16 10 44 2 78l-12-7-10 9-11-8-11 9-11-9-11 8-10-9z"/><path fill="#b9e4fa" d="M34 120c-4-16-2-32 26-32s30 16 26 32l-4 2-11-8-11 9-11-9-11 8z"/><ellipse cx="60" cy="58" rx="33" ry="27" fill="#f4fbff"/>
  <path d="M19 46q41-16 82 0" fill="none" stroke="#12303f" stroke-width="7"/><rect x="28" y="36" width="64" height="27" rx="13" fill="#12303f"/><rect x="32" y="40" width="56" height="19" rx="9.500" fill="#ff9600"/>${h === 'alszik' ? '<path d="M41 50q5 5 10 0M69 50q5 5 10 0" stroke="#12303f" stroke-width="3.500" fill="none" stroke-linecap="round"/>' : '<circle cx="46" cy="50" r="5" fill="#12303f"/><circle cx="74" cy="50" r="5" fill="#12303f"/><circle cx="48" cy="48" r="1.800" fill="#fff"/><circle cx="76" cy="48" r="1.800" fill="#fff"/>'}
  <path d="${h === 'szomoru' ? 'M50 78q10-8 20 0' : h === 'alszik' ? 'M54 75q6 4 12 0' : 'M48 70q12 15 24 0z'}" fill="${h === 'vidam' ? '#b5353b' : 'none'}" stroke="#12303f" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 86q32 16 64 0l2 9q-34 17-68 0z" fill="#ff4b4b"/><path d="m78 96 12-4 6 20-12 3z" fill="#d93636"/></svg>`;
const buborek = (sz, h) => `<div class="beszel">${kabala(h)}<p>${sz}</p></div>`;
let hangCtx;
const nema = () => localStorage.getItem(KULCS + '-nema') === '1';
/** Rövid, helyben előállított hangjelzés. */
function hang(tipus) {
  if (nema()) return;
  try {
    hangCtx ||= new AudioContext(); hangCtx.resume(); const t = hangCtx.currentTime;
    ({ jo: [[660, 0], [880, .09]], rossz: [[220, 0], [175, .12]], vege: [[523, 0], [659, .11], [784, .22], [1047, .34]] })[tipus].forEach(([f, m]) => {
      const o = hangCtx.createOscillator(), g = hangCtx.createGain(); o.type = tipus === 'rossz' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t + m); g.gain.linearRampToValueAtTime(.12, t + m + .015); g.gain.exponentialRampToValueAtTime(.001, t + m + .24); o.connect(g).connect(hangCtx.destination); o.start(t + m); o.stop(t + m + .26);
    });
  } catch { /* hang nélkül is teljes értékű */ }
}

// ---------- keret ----------
const OLDALAK = { ma: ['Mai nap', maOldal, 'Ma'], terkep: ['Térkép', terkepOldal, 'Térkép'], kihivas: ['Kihívások', kihivasOldal, 'Játék'], hibak: ['Hibáim', hibakOldal, 'Hibáim'], proba: ['Próbavizsga', probaOldal, 'Próba'], stat: ['Eredmények', statOldal, 'Profil'] };
let lepes = null, munkaNap = null, billentyu = null, takarit = null;
function ujra(html, cls = '') { oldalon = false; takarit?.(); takarit = null; billentyu = null; T.className = cls; T.innerHTML = html; window.scrollTo(0, 0); }
function megy(o, marad) { if (!marad) lepes = munkaNap = null; document.body.classList.remove('fokusz'); fejlec(o); OLDALAK[o][1](); oldalon = true; }
function fejlec(akt) {
  if (akt) fejlec.akt = akt; const s = szint(), n = esedekes().length;
  $('#menu').innerHTML = Object.entries(OLDALAK).map(([k, [nev, , rov]]) => `<button type="button" data-o="${k}" aria-label="${nev}${k === 'hibak' && n ? `, ${n} esedékes` : ''}" ${k === fejlec.akt ? 'aria-current="page"' : ''}>${ikon(k)}<span class="hosszu">${nev}</span><span class="rovid">${rov}</span>${k === 'hibak' && n ? `<b class="db">${n}</b>` : ''}</button>`).join('');
  $$('#menu button').forEach(b => b.onclick = () => megy(b.dataset.o));
  const so = sorozat(), ma = A.napok[MA()];
  $('#allas').innerHTML = `<span class="sor ${ma && (ma.aktiv || ma.db >= 10) ? 'eg' : ''}" title="Napok egymás után. Pihenőnapon és síeléskor nem szakad meg.">${ikon('lang')}<b>${so}</b><span class="hosszu">napos sorozat</span></span><span class="xpjel" title="A következő szinthez ${s.ig - A.xp} XP kell">${ikon('csillag')}<b>${A.xp}</b> XP</span><span class="szintjel">${ikon('korona')}<b>${s.n}. szint</b><span class="hosszu">${s.nev}</span><i class="csik"><i style="width:${(A.xp - s.tol) / (s.ig - s.tol) * 100}%"></i></i></span>${felho?.van ? `<button type="button" id="felhojel" class="${felho.hiba ? 'rossz' : ''}">${felho.dolgozik ? 'Mentés…' : felho.hiba ? 'Nincs szinkronban' : 'Szinkronban'}</button>` : ''}`;
  if ($('#felhojel')) $('#felhojel').onclick = () => { megy('stat'); $('#kozos')?.scrollIntoView(); };
}
const gomb = (id, sz, cls = '') => `<button type="button" id="${id}" class="gomb ${cls}">${sz}</button>`;
document.addEventListener('keydown', e => { if (billentyu && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) billentyu(e); });

// ---------- napi terv ----------
function napAdat(d) {
  const t = { ...(TERV.find(x => x.d === d) || { d, tip: d < KEZDET ? 'elotte' : 'utana', cim: d < KEZDET ? 'Ráhangolódás' : 'Szabad gyakorlás' }) };
  const p = A.proba[2025];
  if (t.cserelheto && p?.vege && p.pont < 150) { const g = gyengek(6, x => x.v < 2), i = (datum(d).getDate() - 5) * 2; t.temak = [g[i], g[i + 1]]; t.lecke = LECKE_TEMA[g[i]]; t.cim = `Célzott nap: ${t.temak.map(x => TEMAK[x].nev).join(', ')}`; t.kihivas = 'villam'; t.miert = 'A 2. próbád 150 pont alatt lett, ezért most csak frontend és backend megy: ott van a legtöbb pont.'; }
  if (t.tip === 'gyenge') { t.temak = gyengek(2); t.lecke = LECKE_TEMA[t.temak[0]]; t.miert = `Most ez a két leggyengébb témád: ${t.temak.map(x => TEMAK[x].nev).join(' és ')}.`; }
  return t;
}
const KIHIV = { villam: 'Villámkör', hiba: 'Hibavadász', kiir: 'Mit ír ki?', par: 'Párosító', szabad: 'Választott kihívás' };
function lepesek(t) {
  const l = [], kih = t.kihivas && (t.kihivas.startsWith('fonok:') ? { n: 'Főellenség: ' + FONOKOK[t.kihivas.slice(6)].nev, p: 8, f: () => fonok(t.kihivas.slice(6)) } : { n: KIHIV[t.kihivas], p: 8, f: () => ({ villam: () => villam(t.temak), hiba: () => hibavadasz(t.temak), kiir: () => mitIrKi(), par: () => parosito(t.temak), szabad: () => megy('kihivas', true) })[t.kihivas]() });
  const bem = (n = 8) => ({ n: 'Bemelegítés a hibáidból', p: Math.ceil(n * .6), f: () => bemelegit(n) });
  const lec = () => ({ n: 'Lecke: ' + LECKEK[t.lecke].cim, p: 12, f: () => lecke(t.lecke) });
  const gyak = (tm, n) => ({ n: `Gyakorlás: ${tm.map(x => TEMAK[x].nev).join(', ')}`, p: Math.ceil(n * 1.3), f: () => gyakorol(tm, n, 'Gyakorlás') });
  if (t.tip === 'felmero') l.push({ n: 'Szintfelmérő, 40 kérdés', p: 45, f: felmero });
  if (t.tip === 'tanul' || t.tip === 'gyenge') { l.push(bem(), lec(), gyak(t.temak, 15), kih); }
  if (t.tip === 'konnyu') l.push(bem(t.db || 15), kih);
  if (t.tip === 'hibak') { l.push({ n: 'A próba hibái', p: 20, f: probaHibak }); if (t.lecke) l.push(lec(), gyak(t.temak, 10)); if (kih) l.push(kih); }
  if (t.tip === 'proba') l.push({ n: t.cim, p: 180, f: () => probaNyit(t.ev) });
  if (t.tip === 'si') l.push({ n: 'Öt perc kártya, csak ha van kedved', p: 5, f: () => bemelegit(8) });
  if (t.tip === 'utolso') l.push(bem(12), gyak(t.temak, 15), kih);
  if (['tanul', 'gyenge', 'konnyu', 'utolso'].includes(t.tip)) l.push({ n: 'Lezárás', p: 5, f: () => lezaras(t) });
  return l;
}
function indit(i, d = MA()) { const t = napAdat(d); lepes = i; munkaNap = d; lepesek(t)[i].f(); }
function kesz() { const d = munkaNap || MA(), n = A.napok[d] ||= { kesz: {}, db: 0 }; n.aktiv = 1; maiNap().aktiv = 1; if (lepes != null && !n.kesz[lepes]) { n.kesz[lepes] = 1; xp(20); } ment(); jelvenyek(); megy('ma'); if (d !== MA()) maOldal(d); }
// a próba a saját tervnapján is pipát kap, akkor is, ha máskor töltötted ki
function probaPipa(ev) { const t = TERV.find(x => x.tip === 'proba' && x.ev === ev); if (t) { const n = A.napok[t.d] ||= { kesz: {}, db: 0 }; n.kesz[0] = 1; n.aktiv = 1; } }
const TIPSZ = { piheno: 'Ma ne tanulj. A sorozatod nem szakad meg, a pihenés is a terv része.', si: 'Jó síelést! Új anyag nincs. Ha a felvonóban unatkozol, jöhet pár kártya.', verseny: 'Ma mutasd meg, mit tudsz. Minden egyválaszos kérdésre jelölj valamit, és hagyj 15 percet ellenőrzésre.', elotte: 'A terv december 14-én indul a szintfelmérővel. Addig nyugodtan körülnézhetsz.', utana: 'A terv véget ért. Remélem, megvolt a 180 pont!', utolso: 'Semmi új, csak ami már megvan. Utána pihenj, és feküdj le időben.' };

function gerinc(valasztott) {
  const W = 1000, H = 190, n = TERV.length, x = i => 24 + i * (W - 48) / (n - 1);
  const y = i => { const d = TERV[i]; if (d.tip === 'si') return 62 + [0, 26, 38, 22][+d.d.slice(-2) - 14]; if (d.tip === 'verseny') return 26; if (d.tip === 'utolso') return 56; return 160 - i / 31 * 104 + Math.sin(i * 1.7) * 7; };
  const p = TERV.map((d, i) => `${x(i).toFixed(1)},${y(i).toFixed(1)}`), ma = MA(), mi = TERV.findIndex(d => d.d === ma);
  return `<div class="gerinc"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="A terv napjai">
    <polygon class="hegy2" points="0,${H} 120,96 230,140 390,60 520,118 700,34 830,92 1000,20 1000,${H}"/>
    <polygon class="hegy" points="0,${H} ${p.join(' ')} ${W},${y(n - 1) + 30} ${W},${H}"/>
    <polyline class="ut" points="${p.join(' ')}"/>${mi > 0 ? `<polyline class="megtett" points="${p.slice(0, mi + 1).join(' ')}"/>` : ''}
    ${TERV.map((d, i) => { const a = A.napok[d.d]; return `<g class="nap ${d.tip} ${a?.aktiv ? 'kesz' : ''} ${d.d === ma ? 'ma' : ''} ${d.d === valasztott ? 'val' : ''}" data-d="${d.d}" tabindex="0" role="button" aria-label="${kiirNap(d.d)}: ${esc(d.cim)}"><title>${kiirNap(d.d)}: ${esc(d.cim)}</title><circle class="fog" cx="${x(i)}" cy="${y(i)}" r="14"/>${d.tip === 'proba' || d.tip === 'verseny' ? `<path class="zaszlo" d="M${x(i)} ${y(i)}v-24l15 6-15 6"/>` : ''}<circle class="pont" cx="${x(i)}" cy="${y(i)}" r="${d.d === ma ? 8 : d.tip === 'piheno' || d.tip === 'si' ? 3.5 : 5}"/></g>`; }).join('')}
  </svg><div class="tengely">${[[0, 'dec. 14.'], [14, '1. próba, dec. 28.'], [20, '2. próba, jan. 3.'], [27, 'főpróba, jan. 10.'], [36, 'verseny']].map(([i, s]) => `<span style="left:${x(i) / 10}%">${s}</span>`).join('')}</div></div>`;
}
const DICSER = ['Szép munka, csak így tovább!', 'Jöhet a következő kapu!', 'Egyre közelebb a csúcs.', 'Ez már majdnem vizsgaforma.'];
const lepesIkon = n => /^Lecke/.test(n) ? 'lecke' : /^Gyak/.test(n) ? 'gyak' : /^(Bemel|A próba h)/.test(n) ? 'hibak' : /^Főell/.test(n) ? 'korona' : /^Lezár/.test(n) ? 'csillag' : /próba|Szint/.test(n) ? 'proba' : 'kihivas';
const cel = (ik, nev, v, m, sz) => `<li class="${v >= m ? 'kesz' : ''}">${ikon(v >= m ? 'pipa' : ik)}<div><b>${nev}</b><div class="halad"><i style="width:${Math.min(1, v / m) * 100}%"></i><span>${sz || `${Math.min(v, m)} / ${m}`}</span></div></div></li>`;
function maOldal(nezett = MA()) {
  const ma = MA(), t = napAdat(nezett), l = lepesek(t), maE = nezett === ma, n = A.napok[nezett] || { kesz: {}, db: 0 }, hatra = napok(ma, VERSENY), b = becsles();
  const perc = l.reduce((a, x) => a + x.p, 0), kov = l.findIndex((_, i) => !n.kesz[i]), kdb = l.filter((_, i) => n.kesz[i]).length, vil = t.temak ? TEMAK[t.temak[0]].v : 3, es = esedekes().length;
  const mond = t.miert ? esc(t.miert) : TIPSZ[t.tip] || (!maE ? (kov < 0 ? 'Ezt a napot már teljesítetted. Szép munka!' : nezett > ma ? 'Ez még előttünk van, de ha van kedved, már most nekiállhatsz.' : kdb ? 'Félúton vagy, innen folytathatod.' : 'Ez a nap kimaradt? Semmi baj, itt bepótolhatod.') : kov < 0 ? 'Mára kész vagy. Szép munka!' : kdb ? DICSER[kdb % DICSER.length] : t.tip === 'felmero' ? 'Szia! Nézzük meg, honnan indulunk. Nem baj, ha sokat nem tudsz.' : t.tip === 'proba' ? 'Nagy nap! Legyen kéznél papír, toll és számológép, aztán jöhet a három óra.' : t.tip === 'tanul' ? `Szia! Ma ez a téma: ${esc(t.cim)}. Kezdjük a bemelegítéssel!` : 'Szia! Ma ismétlünk: ebből lesz a legtöbb pont.');
  ujra(`<div class="mater"><div><nav class="napval" aria-label="Napok"><button type="button" id="elozo" ${nezett <= KEZDET ? 'disabled' : ''}>‹ Előző nap</button>${!maE ? `<button type="button" id="mara">Ma</button>` : ''}<button type="button" id="kovnap" ${nezett >= VERSENY ? 'disabled' : ''}>Következő nap ›</button></nav><section class="egyseg ${VILAGOK[vil].szin}"><div><p>${kiirNap(nezett)}${maE ? ', ma' : ''}</p><h1>${esc(t.cim)}</h1></div>${l.length ? `<b>${perc >= 180 ? '3 óra' : perc + ' perc'}</b>` : ''}</section>
    ${buborek(mond, t.tip === 'piheno' ? 'alszik' : 'vidam')}
    ${l.length ? `<ol class="osveny ${VILAGOK[vil].szin}">${l.map((x, i) => { const k = n.kesz[i], akt = i === kov; return `<li class="${k ? 'kesz' : akt ? 'kov' : ''}" style="--x:${[0, -52, -74, -30, 34][i % 5]}px">${akt ? `<span class="start">${maE ? 'Kezdés' : nezett < ma ? 'Pótlás' : 'Előre'}</span>` : ''}<button type="button" class="csomo" data-l="${i}" aria-label="${esc(x.n)}, ${k ? 'kész, újra' : 'indítás'}">${ikon(k ? 'pipa' : lepesIkon(x.n))}</button><b>${esc(x.n)}</b><small>${x.p >= 180 ? '3 óra' : x.p + ' perc'}</small></li>`; }).join('')}</ol>` : ''}
    ${!maE ? `<p class="kozepre">${gomb('vissza', 'Vissza a mai naphoz', 'mas')}</p>` : ''}${t.tip === 'elotte' || t.tip === 'utana' ? `<p class="kozepre">${gomb('szabad', 'Vegyes gyakorlás, 10 kérdés')}</p>` : ''}
    ${maE && ['tanul', 'gyenge', 'konnyu', 'hibak'].includes(t.tip) && !n.aktiv ? `<p class="kozepre">${gomb('mento', 'Csak 10 percem van', 'mas')}<br><span class="halk">Ez is megtartja a sorozatot.</span></p>` : ''}</div>
    <aside><section class="doboz"><h2>Napi célok</h2><ul class="celok">${maE && l.length ? cel('ma', 'Járd végig a mai ösvényt', kdb, l.length) : ''}${cel('kihivas', 'Válaszolj 20 kérdésre', A.napok[ma]?.db || 0, 20)}${cel('hibak', 'Ismételd át az esedékes hibákat', es ? 0 : 1, 1, es ? es + ' vár' : 'kész')}</ul></section>
    <section class="doboz"><h2>${hatra > 0 ? `${hatra} nap a versenyig` : hatra === 0 ? 'Ma van a verseny!' : 'A verseny lezajlott'}</h2>${b.db >= 40 ? `<p>Becsült pontszámod: <b>${Math.round(b.ossz)}</b> a 300-ból</p>${vonalzo(b.ossz)}` : `<p class="halk">Még ${40 - b.db} válasz, és megbecsülöm a pontszámodat. A cél 180.</p>`}</section>
    ${felho && !felho.van && location.protocol !== 'file:' ? `<section class="doboz"><h2>Telefonon és gépen is?</h2><p>Kösd össze az eszközeidet, és mindenhol ugyanott folytatod.</p>${gomb('osszekot', 'Összekötés', 'mas')}</section>` : ''}</aside></div>
    <section class="doboz"><h2>A teljes út</h2>${gerinc(nezett)}</section>`);
  $$('.nap').forEach(g => { const f = () => maOldal(g.dataset.d); g.onclick = f; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
  $$('[data-l]').forEach(g => g.onclick = () => {
    if (t.tip === 'proba' && ma < PROBA[t.ev][2] && !A.proba[t.ev] && !g.dataset.biztos) { g.dataset.biztos = 1; return uzen('Ez a próba még zárolva van: ha most megnézed, később nem méri a valódi tudásodat. Ha mégis kezdenéd, nyomd meg újra.'); }
    indit(+g.dataset.l, nezett);
  });
  $('#elozo').onclick = () => maOldal(nezett > VERSENY ? VERSENY : plusz(nezett, -1)); $('#kovnap').onclick = () => maOldal(nezett < KEZDET ? KEZDET : plusz(nezett, 1)); if ($('#mara')) $('#mara').onclick = () => maOldal();
  if ($('#osszekot')) $('#osszekot').onclick = () => { megy('stat'); $('#kozos').scrollIntoView(); };
  if ($('#mento')) $('#mento').onclick = () => { lepes = null; bemelegit(8, () => villam(t.temak)); };
  if ($('#vissza')) $('#vissza').onclick = () => maOldal();
  if ($('#szabad')) $('#szabad').onclick = () => gyakorol(gyengek(16), 10, 'Vegyes gyakorlás');
}
function lezaras(t) {
  const v = t.lecke ? LECKEK[t.lecke].vidd : kever(Object.values(LECKEK)).slice(0, 3).map(l => kever(l.vidd)[0]), m = A.napok[MA()] || { db: 0 };
  ujra(`<section class="szuk">${buborek('Három dolog, amit vigyél magaddal:')}<ol class="vidd">${v.map(x => `<li>${sor(x)}</li>`).join('')}</ol><p>Ma ${m.db} kérdésre válaszoltál. Mondd ki hangosan a három mondatot, aztán csukd be a gépet.</p>${gomb('ok', 'Kész a mai nap')}</section>`);
  $('#ok').onclick = kesz;
}

// ---------- kvíz ----------
/** o: {kerdesek, cim, elet, per (mp/kérdés), fonok, vege(eredmeny)} */
function kviz(o) {
  const K = o.kerdesek; if (!K.length) { uzen('Ehhez most nincs kérdés.'); return megy('ma'); }
  const xp0 = A.xp; let i = 0, jok = 0, combo = 0, elet = o.elet || 0, sebzes = 0, ido; const rossz = [];
  document.body.classList.add('fokusz');
  const kilep = () => { clearInterval(ido); megy('ma'); };
  const veg = () => { clearInterval(ido); ment(); jelvenyek(); o.vege({ jok, ossz: i, rossz, elet, sebzes, xp: Math.max(0, A.xp - xp0) }); };
  function mutat() {
    const q = K[i], tobb = !q.b && !q.bal && q.j.length > 1, fix = (q.v || []).some(v => /mindhárom|fenti|semelyik|egyik sem|mindkettő|mindegyik/i.test(v));
    const sorr = q.bal ? [] : fix ? q.v.map((_, x) => x) : kever(q.v.map((_, x) => x)); let val = [], lezart = false;
    ujra(`${kvizFej()}<article class="kerdes"><p class="halk">${TEMAK[q.t].nev}${q.e === 'saját' ? '' : `, ${q.e}-es sor`}</p><h2>${szoveg(q.k, q.e === 'saját')}</h2>${(q.kep || []).map(k => `<img src="adat/kepek/${k}" alt="A kérdéshez tartozó ábra">`).join('')}
      ${tobb ? `<p class="tobb">${q.j.length} jó válasz van</p>` : ''}${q.bal ? parMezo(q) : `<div class="valaszok">${sorr.map((x, n) => `<button type="button" data-x="${x}" aria-pressed="false"><kbd>${n + 1}</kbd><span>${q.e === 'saját' ? sor(q.v[x]) : esc(q.v[x])}</span></button>`).join('')}</div>`}
      <div class="lab">${tobb || q.bal ? gomb('ell', 'Ellenőrzés') : ''}</div><div class="magy" aria-live="polite"></div></article>`, 'kviz');
    $('#kilep').onclick = kilep;
    const g = $$('.valaszok button');
    const zar = lejart => {
      if (lezart) return; lezart = true; clearInterval(ido); if (q.bal) val = $$('select').map(s => s.value === '' ? -1 : +s.value);
      const ok = !lejart && jo(q, val); konyvel(q, ok);
      if (ok) { jok++; combo++; sebzes++; xp(10 + Math.min(10, combo)); if (combo === 10) jelveny('tiz'); } else { combo = 0; rossz.push(q); xp(2); if (o.elet) elet--; }
      g.forEach(b => { const x = +b.dataset.x; b.disabled = true; if (q.j.includes(x)) b.classList.add('jo'); else if (val.includes(x)) b.classList.add('rossz'); });
      $$('select').forEach((s, n) => { s.disabled = true; s.classList.add(val[n] === q.j[n] ? 'jo' : 'rossz'); });
      hang(ok ? 'jo' : 'rossz'); $('.kvizfej').outerHTML = kvizFej(true); $('#kilep').onclick = kilep;
      $('.magy').innerHTML = `<p class="itelet ${ok ? 'jo' : 'rossz'}">${ok ? (combo > 2 ? `Helyes! ${combo} egymás után.` : 'Helyes!') : lejart ? 'Lejárt az idő.' : 'Ez most nem talált.'}</p>${q.bal && !ok ? `<p>${q.bal.map((b, n) => `${esc(b)}: ${esc(q.jobb[q.j[n]])}`).join('; ')}</p>` : ''}<p>${esc(q.m || '')}</p>${gomb('tov', i + 1 < K.length && !(o.elet && elet <= 0) ? 'Tovább' : 'Befejezés')}`;
      $('.lab').innerHTML = ''; $('#tov').onclick = tov; $('#tov').focus({ preventScroll: true }); $('#tov').scrollIntoView({ block: 'nearest' });
    };
    const tov = () => { i++; if (i >= K.length || (o.elet && elet <= 0) || (o.fonok && sebzes >= o.fonok.kell)) veg(); else mutat(); };
    const valaszt = b => { if (lezart) return; const x = +b.dataset.x; if (!tobb) { val = [x]; return zar(); } val = val.includes(x) ? val.filter(y => y !== x) : [...val, x]; b.setAttribute('aria-pressed', val.includes(x)); };
    g.forEach(b => b.onclick = () => valaszt(b));
    if ($('#ell')) $('#ell').onclick = () => zar();
    billentyu = e => { const n = +e.key; if (n && g[n - 1]) valaszt(g[n - 1]); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (lezart) tov(); else if (tobb || q.bal) zar(); } };
    if (o.per) { let m = o.per; const f = () => { const s = $('#ora'); if (!s) return clearInterval(ido); s.textContent = m + ' mp'; s.classList.toggle('rossz', m <= 5); if (m-- <= 0) zar(true); }; clearInterval(ido); f(); ido = setInterval(f, 1000); takarit = () => clearInterval(ido); }
  }
  const kvizFej = v => `<header class="kvizfej"><button type="button" id="kilep" class="iksz" aria-label="Kilépés">✕</button><div class="halad"><i style="width:${(i + (v ? 1 : 0)) / K.length * 100}%"></i></div><span>${i + 1} / ${K.length}</span>${o.per && !v ? '<span id="ora"></span>' : ''}${o.elet ? `<span class="elet" aria-label="${elet} élet">${'♥'.repeat(Math.max(0, elet))}<s>${'♥'.repeat(Math.max(0, o.elet - elet))}</s></span>` : ''}</header>${o.fonok && !v ? fonokCsik(o.fonok, sebzes) : ''}`;
  mutat();
}
const parMezo = q => `<div class="parmezo">${q.bal.map((b, i) => `<label><code>${esc(b)}</code><select data-i="${i}"><option value="">Válassz…</option>${q.jobb.map((j, x) => `<option value="${x}">${esc(j)}</option>`).join('')}</select></label>`).join('')}</div>`;
function osszegzo(cim, e, tovabb = kesz) {
  const a = e.ossz ? Math.round(e.jok / e.ossz * 100) : 0;
  document.body.classList.remove('fokusz'); hang('vege');
  ujra(`<section class="szuk vegen"><div class="kozep">${kabala(a >= 50 ? 'vidam' : 'szomoru')}<h1>${cim}</h1></div><dl class="harom"><div class="arany"><dt>Szerzett XP</dt><dd>${e.xp || 0}</dd></div><div class="zold"><dt>Jó válasz</dt><dd>${e.jok} / ${e.ossz}</dd></div><div class="kek"><dt>Pontosság</dt><dd>${a}%</dd></div></dl><p>${a >= 80 ? 'Erős kör volt, ez a téma már fogja a havat.' : a >= 60 ? 'A 60% fölött vagy. A hibákat holnap újra kikérdezem.' : 'Most derült ki, mit érdemes gyakorolni. Ezek a kérdések holnap visszajönnek.'}</p>
    ${e.rossz.length ? `<h2>Ezeket nézd át</h2><ul class="atnez">${e.rossz.map(q => `<li>${esc(rovid(q))}<br><b>${esc(helyes(q))}</b><br><span class="halk">${esc(q.m || '')}</span></li>`).join('')}</ul>` : ''}${gomb('ok', 'Tovább')}</section>`);
  $('#ok').onclick = tovabb;
}
const rovid = q => q.k.replace(/```[\s\S]*?```/g, ' [kód] ').replace(/`/g, '').replace(/\s+/g, ' ');
const helyes = q => q.bal ? q.bal.map((b, i) => `${b}: ${q.jobb[q.j[i]]}`).join('; ') : q.j.map(x => q.v[x].replace(/`/g, '')).join(q.b ? ' vagy ' : '; ');
const gyakorol = (temak, n, cim, vege) => kviz({ kerdesek: valogat(temak, n), cim, vege: e => osszegzo('Gyakorlás kész', e, vege) });
function bemelegit(n, vege) {
  let k = kever(esedekes()).slice(0, n);
  if (k.length < n) { const volt = Object.keys(A.t).filter(t => TEMAK[t]?.s), van = new Set(k.map(q => q.id)); k = k.concat(valogat(volt.length ? gyengek(5, x => volt.some(t => TEMAK[t] === x)) : gyengek(5), n).filter(q => !van.has(q.id)).slice(0, n - k.length)); }
  kviz({ kerdesek: k, cim: 'Bemelegítés', vege: e => osszegzo('Bemelegítés kész', e, vege) });
}
function felmero() {
  const t = Object.keys(TEMAK).filter(x => TEMAK[x].s), k = t.flatMap(x => valogat([x], Math.max(1, Math.round(TEMAK[x].s / 300 * 40))));
  while (k.length > 40) k.splice(Math.random() * k.length | 0, 1); if (k.length < 40) { const v = new Set(k); k.push(...valogat(t, 80).filter(q => !v.has(q)).slice(0, 40 - k.length)); }
  ujra(`<section class="szuk"><div class="kozep">${kabala()}</div><h1>Szintfelmérő</h1><p>40 kérdés mind a négy témakörből. Nem baj, ha sokat nem tudsz: éppen ezt akarjuk megtalálni. Ha nem vagy biztos, tippelj, a versenyen is így érdemes.</p><p class="halk">Az 1–6 számokkal is válaszolhatsz, az Enter visz tovább.</p>${gomb('ok', 'Kezdjük')}</section>`);
  $('#ok').onclick = () => kviz({ kerdesek: kever(k), vege: e => { jelveny('elso'); A.felmero = { d: MA(), jok: e.jok, ossz: e.ossz }; ment(); const b = becsles(); osszegzo(`Kiindulópont: kb. ${Math.round(b.ossz)} pont a 300-ból`, e); } });
}

// ---------- lecke ----------
function lecke(id, vege = () => { A.lecke[id] = MA(); ment(); lepes != null ? kesz() : megy('terkep'); }) {
  const L = LECKEK[id];
  const r = { sz: b => `<p>${sor(b.sz)}</p>`, h: b => `<h2>${sor(b.h)}</h2>`, kod: b => `<pre>${esc(b.kod)}</pre>`, w: b => `<div class="abra" data-w="${b.w}"></div>`,
    tabla: b => `<div class="gorget"><table><thead><tr>${b.tabla.fej.map(x => `<th>${sor(x)}</th>`).join('')}</tr></thead><tbody>${b.tabla.sorok.map(s => `<tr>${s.map(x => `<td>${sor(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    kartyak: b => `<div class="kartyak">${b.kartyak.map(([e, h]) => `<button type="button" aria-expanded="false"><span>${sor(e)}</span><span class="hat">${sor(h)}</span></button>`).join('')}</div>`,
    lep: b => `<ol class="lep">${b.lep.map(([c, s], i) => `<li class="${i ? '' : 'akt'}"><button type="button">${esc(c)}</button><p>${sor(s)}</p></li>`).join('')}</ol>`,
    gyors: b => `<div class="gyors"><p><b>${sor(b.gyors.k)}</b></p><div>${b.gyors.v.map((v, i) => `<button type="button" data-j="${i === b.gyors.j ? 1 : 0}">${sor(v)}</button>`).join('')}</div><p class="gm" aria-live="polite" data-m="${esc(sor(b.gyors.m))}"></p></div>` };
  ujra(`<article class="lecke"><header><button type="button" id="kilep" class="iksz" aria-label="Kilépés">✕</button></header><h1>${esc(L.cim)}</h1>${L.blokkok.map(b => r[Object.keys(b)[0]](b)).join('')}<h2>Vidd magaddal</h2><ul class="vidd">${L.vidd.map(v => `<li>${sor(v)}</li>`).join('')}</ul>${gomb('ok', 'Értem, jöhet a gyakorlás')}</article>`);
  $$('.abra').forEach(e => ABRAK[e.dataset.w](e));
  $$('.kartyak button').forEach(b => b.onclick = () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'));
  $$('.lep').forEach(o => $$('button', o).forEach(b => b.onclick = () => $$('li', o).forEach(l => l.classList.toggle('akt', l === b.parentNode))));
  $$('.gyors').forEach(g => $$('button', g).forEach(b => b.onclick = () => { const ok = b.dataset.j === '1'; $$('button', g).forEach(x => { x.disabled = true; if (x.dataset.j === '1') x.classList.add('jo'); }); if (!ok) b.classList.add('rossz'); $('.gm', g).innerHTML = $('.gm', g).dataset.m; if (ok) xp(5); ment(); }));
  $('#kilep').onclick = () => megy(lepes != null ? 'ma' : 'terkep'); $('#ok').onclick = vege;
}

// ---------- térkép ----------
const temaSzint = t => Math.min(5, Math.floor(KERDESEK.filter(q => q.t === t && A.k[q.id]?.j).length / Math.min(4, KERDESEK.filter(q => q.t === t).length / 5)));
function terkepOldal() {
  ujra(`<h1>Pályatérkép</h1><p class="halk">Minden téma egy kapu. Új kérdések jó megválaszolásával lépsz szintet, a pálya végén főellenség vár.</p><div class="palyak">${VILAGOK.map((v, i) => `<section class="palya ${v.szin}"><header><h2>${v.nev}</h2><span>${v.pont} pont</span></header><ol>${Object.entries(TEMAK).filter(([, t]) => t.v === i).map(([k, t]) => { const s = temaSzint(k); return `<li><div><b>${t.nev}</b><span class="szintek" aria-label="${s}. szint az 5-ből">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= s ? 'van' : ''}"></i>`).join('')}</span></div><div>${LECKE_TEMA[k] ? `<button type="button" class="link" data-lecke="${k === 'git' ? 'git1' : LECKE_TEMA[k]}">Lecke</button>` : ''}<button type="button" class="link" data-gy="${k}">Gyakorlás</button></div></li>`; }).join('')}</ol>${Object.entries(FONOKOK).filter(([, f]) => f.vilag === i).map(([k, f]) => `<button type="button" class="fonokgomb ${A.fonok[k] ? 'legyozve' : ''}" data-f="${k}">${jeti(f.vilag, A.fonok[k] ? 2 : 0)}<span><b>${f.nev}</b>${A.fonok[k] ? 'Legyőzve' : f.cim}</span></button>`).join('')}</section>`).join('')}</div>`);
  $$('[data-lecke]').forEach(b => b.onclick = () => lecke(b.dataset.lecke)); $$('[data-gy]').forEach(b => b.onclick = () => gyakorol([b.dataset.gy], 10, '', () => megy('terkep')));
  $$('[data-f]').forEach(b => b.onclick = () => fonok(b.dataset.f));
}

// ---------- játékok ----------
const jeti = (v, all) => `<svg class="jeti j${v}" viewBox="0 0 80 80" aria-hidden="true"><path d="M14 74C8 40 18 10 40 8s32 32 26 66l-8-6-8 6-10-6-10 6-8-6z"/><path class="arc" d="M24 36c0-12 32-12 32 0v10c0 12-32 12-32 0z"/>${all === 2 ? '<path class="vonal" d="M29 36l6 6m0-6l-6 6M45 36l6 6m0-6l-6 6M33 52q7-5 14 0"/>' : `<circle cx="32" cy="39" r="3"/><circle cx="48" cy="39" r="3"/><path class="vonal" d="${all ? 'M33 51q7-5 14 0' : 'M27 32l9 3M53 32l-9 3M32 48q8 7 16 0'}"/>`}</svg>`;
const fonokCsik = (f, s) => `<div class="fonokcsik">${jeti(f.vilag, s >= f.kell / 2 ? 1 : 0)}<div><b>${f.nev}</b><p>„${esc(f.szov)}”</p><div class="halad ero"><i style="width:${Math.max(0, 100 - s / f.kell * 100)}%"></i></div></div></div>`;
function fonok(id) {
  const f = FONOKOK[id], db = f.db || 12, elet = f.elet || 3, kell = f.db ? 16 : 9;
  ujra(`<section class="szuk kozep">${jeti(f.vilag, 0)}<h1>${f.nev}</h1><p>„${esc(f.szov)}”</p><p>${kell} találat kell a győzelemhez. ${elet} életed van, kérdésenként 40 másodperccel.</p>${gomb('ok', 'Harc!')} ${gomb('nem', 'Most nem', 'mas')}</section>`);
  $('#nem').onclick = () => megy(lepes != null ? 'ma' : 'terkep');
  $('#ok').onclick = () => kviz({ kerdesek: valogat(f.temak, db), elet, per: 40, fonok: { ...f, kell }, vege: e => {
    const nyert = e.sebzes >= kell; hang(nyert ? 'vege' : 'rossz'); if (nyert) { if (!A.fonok[id]) xp(100); A.fonok[id] = MA(); ment(); }
    ujra(`<section class="szuk kozep">${jeti(f.vilag, nyert ? 2 : 0)}<h1>${nyert ? 'Legyőzted!' : 'Most még állja a sarat'}</h1><p>${e.sebzes} találat a szükséges ${kell}-${kell === 16 ? 'ból' : 'ből'}. ${nyert ? (id === 'maraton' ? 'A versenybizottság elismerően bólint.' : 'A pálya vége szabad.') : 'A hibáid bekerültek az ismétlésbe, holnap könnyebb lesz.'}</p>${gomb('ok', 'Tovább')} ${nyert ? '' : gomb('uj', 'Visszavágó', 'mas')}</section>${nyert ? `<div class="hoeses" aria-hidden="true">${Array.from({ length: 26 }, () => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 1.5}s;--m:${6 + Math.random() * 8}px"></i>`).join('')}</div>` : ''}`);
    document.body.classList.remove('fokusz'); jelvenyek(); $('#ok').onclick = () => lepes != null ? kesz() : megy('terkep'); if ($('#uj')) $('#uj').onclick = () => fonok(id);
  } });
}
const rekord = (k, p) => { const uj = p > (A.rekord[k] || 0); if (uj) A.rekord[k] = p; ment(); return uj; };
function jatekVege(cim, szov, ujraFn) {
  document.body.classList.remove('fokusz'); hang('vege'); ujra(`<section class="szuk kozep">${kabala()}<h1>${cim}</h1><p>${szov}</p>${gomb('ok', 'Tovább')} ${gomb('uj', 'Még egy kör', 'mas')}</section>`);
  const n = maiNap(); n.aktiv = 1; ment(); $('#ok').onclick = () => lepes != null ? kesz() : megy(fejlec.akt === 'ma' ? 'ma' : 'kihivas'); $('#uj').onclick = ujraFn;
}
function villam(temak) {
  const jok = q => !q.bal && q.j.length === 1 && !q.kep && !q.k.includes('```') && q.k.length < 130 && q.v.every(v => v.length < 70) && TEMAK[q.t].s;
  let m = KERDESEK.filter(jok), sajat = temak ? m.filter(q => temak.includes(q.t)) : []; m = kever(sajat).concat(kever(m.filter(q => !sajat.includes(q))));
  let i = 0, p = 0, h = 0, mp = 60, ido, var_; document.body.classList.add('fokusz');
  const vege = () => { clearInterval(ido); clearTimeout(var_); const r = rekord('villam', p); if (p >= 12) jelveny('villam'); xp(p * 5); jatekVege(`${p} pont 60 másodperc alatt`, `${p + h} válaszból ${p} jó. ${r ? 'Ez az új rekordod!' : `A rekordod: ${A.rekord.villam || 0}.`}`, () => villam(temak)); };
  const mutat = () => {
    const q = m[i++ % m.length], s = kever(q.v.map((_, x) => x)); let zart = false;
    const t = takarit; takarit = null; ujra(`<header class="kvizfej"><button type="button" id="kilep" class="iksz" aria-label="Kilépés">✕</button><div class="halad"><i style="width:${mp / 60 * 100}%"></i></div><span id="ora">${mp} mp</span><b>${p} pont</b></header><article class="kerdes"><h2>${szoveg(q.k, q.e === 'saját')}</h2><div class="valaszok">${s.map((x, n) => `<button type="button" data-x="${x}"><kbd>${n + 1}</kbd><span>${q.e === 'saját' ? sor(q.v[x]) : esc(q.v[x])}</span></button>`).join('')}</div></article>`, 'kviz'); takarit = t;
    $('#kilep').onclick = () => megy('kihivas');
    const g = $$('.valaszok button'), v = b => { if (zart) return; zart = true; const ok = q.j.includes(+b.dataset.x); konyvel(q, ok); hang(ok ? 'jo' : 'rossz'); ok ? p++ : h++; g.forEach(x => { if (q.j.includes(+x.dataset.x)) x.classList.add('jo'); }); if (!ok) b.classList.add('rossz'); var_ = setTimeout(() => mp > 0 && $('#ora') && mutat(), ok ? 280 : 1100); };
    g.forEach(b => b.onclick = () => v(b)); billentyu = e => { const n = +e.key; if (n && g[n - 1]) v(g[n - 1]); };
  };
  mutat(); ido = setInterval(() => { mp--; const o = $('#ora'); if (!o) return clearInterval(ido); o.textContent = mp + ' mp'; o.classList.toggle('rossz', mp <= 10); $('.halad i').style.width = mp / 60 * 100 + '%'; if (mp <= 0) vege(); }, 1000);
  takarit = () => { clearInterval(ido); clearTimeout(var_); };
}
function hibavadasz(temak) {
  const m = kever(HIBAK), s = temak ? m.filter(h => temak.includes(h.t)) : []; const K = s.concat(m.filter(h => !s.includes(h))).slice(0, 5); let i = 0, p = 0; document.body.classList.add('fokusz');
  const mutat = () => {
    const h = K[i]; ujra(`<header class="kvizfej"><button type="button" id="kilep" class="iksz" aria-label="Kilépés">✕</button><div class="halad"><i style="width:${i / K.length * 100}%"></i></div><span>${i + 1} / ${K.length}</span></header><article class="kerdes"><p class="halk">Melyik sor hibás?</p><h2>${esc(h.c)}</h2><div class="kodsorok">${h.s.map((x, n) => `<button type="button" data-n="${n}"><i>${n + 1}</i><code>${esc(x)}</code></button>`).join('')}</div><div class="magy" aria-live="polite"></div></article>`, 'kviz');
    $('#kilep').onclick = () => megy('kihivas'); let zart = false; const g = $$('.kodsorok button');
    const v = b => { if (zart) return; zart = true; const ok = +b.dataset.n === h.hiba; if (ok) { p++; xp(12); } hang(ok ? 'jo' : 'rossz'); g[h.hiba].classList.add('jo'); if (!ok) b.classList.add('rossz'); tudasIr(h.t, ok); ment(); $('.magy').innerHTML = `<p class="itelet ${ok ? 'jo' : 'rossz'}">${ok ? 'Elkaptad!' : `A(z) ${h.hiba + 1}. sor volt a hibás.`}</p><p>Így jó: <code>${esc(h.jo)}</code></p><p>${esc(h.m)}</p>${gomb('tov', 'Tovább')}`; $('#tov').onclick = tov; $('#tov').focus(); };
    const tov = () => ++i < K.length ? mutat() : jatekVege(`${p} hiba az ${K.length}-ből`, p === K.length ? 'Átlátsz minden kódon.' : 'A tesztelő szem gyakorlással élesedik.', () => hibavadasz(temak));
    g.forEach(b => b.onclick = () => v(b)); billentyu = e => { const n = +e.key; if (n && g[n - 1]) v(g[n - 1]); };
  }; mutat();
}
const mitIrKi = () => kviz({ kerdesek: kever(KIIR).sort((a, b) => (A.k[a.id]?.j || 0) - (A.k[b.id]?.j || 0)).slice(0, 8), vege: e => osszegzo('Mit ír ki? Kész', e, lepes != null ? kesz : () => megy('kihivas')) });
function parosito(temak) {
  const m = kever(PAROSITO), s = temak ? m.filter(x => temak.includes(x.t)) : [], K = (s.length ? s : m).slice(0, 2); if (K.length < 2) K.push(m.find(x => !K.includes(x)));
  let i = 0, hiba = 0; const kezd = Date.now(); document.body.classList.add('fokusz');
  const mutat = () => {
    const c = K[i], o = c.p.map((_, n) => n); let bal = null, kesz_ = 0;
    ujra(`<header class="kvizfej"><button type="button" id="kilep" class="iksz" aria-label="Kilépés">✕</button><div class="halad"><i style="width:0"></i></div><span>${i + 1} / ${K.length}</span></header><article class="kerdes"><p class="halk">Kattints egy elemre balról, aztán a párjára jobbról.</p><h2>${esc(c.c)}</h2><div class="parok"><div>${kever(o).map(n => `<button type="button" data-b="${n}"><code>${esc(c.p[n][0])}</code></button>`).join('')}</div><div>${kever(o).map(n => `<button type="button" data-jb="${n}">${esc(c.p[n][1])}</button>`).join('')}</div></div></article>`, 'kviz');
    $('#kilep').onclick = () => megy('kihivas');
    $$('[data-b]').forEach(b => b.onclick = () => { bal = b; $$('[data-b]').forEach(x => x.classList.toggle('akt', x === b)); });
    $$('[data-jb]').forEach(b => b.onclick = () => { if (!bal) return uzen('Előbb balról válassz.'); if (bal.dataset.b === b.dataset.jb) { [bal, b].forEach(x => { x.disabled = true; x.classList.remove('akt'); x.classList.add('jo'); }); bal = null; kesz_++; $('.halad i').style.width = kesz_ / o.length * 100 + '%'; if (kesz_ === o.length) setTimeout(() => { if (!b.isConnected) return; if (++i < K.length) mutat(); else { const mp = Math.round((Date.now() - kezd) / 1000); xp(Math.max(10, 50 - hiba * 5)); jatekVege('Minden pár megvan', `${mp} másodperc, ${hiba} tévesztés.${hiba ? '' : ' Hibátlan!'}`, () => parosito(temak)); } }, 450); } else { hiba++; b.classList.add('rossz'); setTimeout(() => b.classList.remove('rossz'), 450); } });
  }; mutat();
}
function kihivasOldal() {
  const J = [['villam', 'Villámkör', 'Hány kérdésre tudsz jól válaszolni 60 másodperc alatt?', () => villam(), A.rekord.villam ? `Rekord: ${A.rekord.villam} pont` : ''], ['hiba', 'Hibavadász', 'Öt kódrészlet, mindegyikben egy rossz sor. Találd meg!', () => hibavadasz()], ['kiir', 'Mit ír ki?', 'Nyolc rövid kód. Futtasd le fejben.', mitIrKi], ['par', 'Párosító', 'Parancsok, kódok, fogalmak és a jelentésük.', () => parosito()]];
  ujra(`<h1>Kihívások</h1><div class="jatekok">${J.map(j => `<button type="button" data-j="${j[0]}" class="jatek ${j[0]}"><b>${j[1]}</b><span>${j[2]}</span>${j[4] ? `<small>${j[4]}</small>` : ''}</button>`).join('')}</div><h2>Főellenségek</h2><div class="fonokok">${Object.entries(FONOKOK).map(([k, f]) => `<button type="button" class="fonokgomb ${A.fonok[k] ? 'legyozve' : ''}" data-f="${k}">${jeti(f.vilag, A.fonok[k] ? 2 : 0)}<span><b>${f.nev}</b>${A.fonok[k] ? 'Legyőzve' : f.cim}</span></button>`).join('')}</div>`);
  J.forEach(j => $(`[data-j="${j[0]}"]`).onclick = j[3]); $$('[data-f]').forEach(b => b.onclick = () => fonok(b.dataset.f));
}

// ---------- hibáim ----------
function hibakOldal() {
  const e = esedekes(), m = mindHiba().sort((a, b) => A.k[a.id].kov.localeCompare(A.k[b.id].kov));
  ujra(`<h1>Hibáim</h1><p>${m.length ? `${e.length ? `<b>${e.length}</b> kérdés vár ma ismétlésre, összesen ${m.length} van a listán.` : `Mára nincs ismétlés, ${m.length} kérdés később jön vissza.`}` : 'Még nincs elrontott kérdésed. Amit elrontasz, ide kerül, és 1, 3, majd 7 nap múlva visszakérdezem.'}</p>${e.length ? gomb('ok', `Ismétlés (${Math.min(20, e.length)} kérdés)`) : ''}${m.length ? `<ul class="atnez">${m.map(q => `<li><span class="halk">${TEMAK[q.t].nev}, ${A.k[q.id].kov <= MA() ? 'ma esedékes' : kiirNap(A.k[q.id].kov, 'short')}</span><details><summary>${esc(rovid(q))}</summary><b>${esc(helyes(q))}</b><br>${esc(q.m || '')}</details></li>`).join('')}</ul>` : ''}`);
  if ($('#ok')) $('#ok').onclick = () => kviz({ kerdesek: kever(e).slice(0, 20), vege: r => osszegzo('Ismétlés kész', r, () => { maiNap().aktiv = 1; ment(); megy('hibak'); }) });
}
function probaHibak() {
  const p = Object.entries(A.proba).filter(([, x]) => x.vege && x.hibak).sort((a, b) => b[1].vege - a[1].vege)[0], h = p ? p[1].hibak.map(kerdes).filter(q => q && A.k[q.id]?.kov) : [];
  if (!h.length) { uzen('Nincs az oldalon kitöltött próba, ezért a legutóbbi hibáidat kérdezem.'); return bemelegit(15); }
  kviz({ kerdesek: kever(h).slice(0, 25), vege: e => osszegzo('A próba hibái átnézve', e) });
}

// ---------- próbavizsga ----------
const PROBA = { 2024: ['1. próba', 'vegyes sor, új szerkezet', '2026-12-28'], 2025: ['2. próba', '2025-ös sor', '2027-01-03'], 2026: ['Főpróba', '2026-os sor', '2027-01-10'] }, IDO = 180 * 60;
const ora = s => `${s / 3600 | 0}:${String((s / 60 | 0) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
function probaOldal() {
  ujra(`<h1>Próbavizsga</h1><p>180 perc, 300 pont, a verseny szabályai szerint. Segédeszköz: toll, papír és nem programozható számológép.</p>
    <aside class="taktika"><h2>Taktika</h2><ol><li><b>Egyválaszos kérdést soha ne hagyj üresen.</b> Egy feladat pontja nem mehet nulla alá, a tipp ingyen van.</li><li>Többválaszosnál a rossz jelölés levon, ott csak azt jelöld, amiben elég biztos vagy.</li><li>Három kör: biztosak, gondolkodósak, tippek. A végére hagyj 15 percet.</li></ol></aside>
    <div class="probak">${Object.entries(PROBA).map(([ev, [c, s, d]]) => { const p = A.proba[ev], zar = MA() < d && !p; return `<section class="${zar ? 'zart' : ''}"><h2>${c}</h2><p>${s}</p>${p?.vege ? `<p class="nagy"><b>${szam(p.pont)}</b> / 300</p>` : p?.hiv != null ? `<p class="nagy"><b>${szam(p.hiv)}</b> / 300</p><p class="halk">a hivatalos oldalon</p>` : `<p class="halk">${zar ? `Zárolva eddig: ${kiirNap(d)}` : p?.start ? 'Folyamatban' : 'Kitölthető'}</p>`}${p?.vege ? `<button type="button" class="gomb mas" data-er="${ev}">Eredmény</button>` : `<button type="button" class="gomb ${zar ? 'mas' : ''}" data-p="${ev}">${p?.start ? 'Folytatás' : zar ? 'Mégis megnyitom' : 'Megnyitás'}</button>`}</section>`; }).join('')}</div>`);
  $$('[data-p]').forEach(b => b.onclick = () => { const ev = +b.dataset.p; if (MA() < PROBA[ev][2] && !A.proba[ev]) { if (b.dataset.biztos) return probaNyit(ev); b.dataset.biztos = 1; b.textContent = 'Biztos? Ha most látod, főpróbának már nem jó'; return; } probaNyit(ev); });
  $$('[data-er]').forEach(b => b.onclick = () => probaEredmeny(+b.dataset.er));
}
function probaNyit(ev) {
  const p = A.proba[ev]; if (p?.vege) return probaEredmeny(ev); if (p?.start) return probaFut(ev);
  ujra(`<section class="szuk"><h1>${PROBA[ev][0]}: ${PROBA[ev][1]}</h1><p>Tegyél magad elé papírt, tollat, számológépet és vizet. A telefon maradjon másik szobában. Az óra akkor is megy, ha bezárod az oldalt.</p>${ev === 2024 ? '<p>Ez a sor a gyakorlókérdésekből áll össze, a 2025-ös verseny szerkezetében: négy rész, mindegyikben 30 kérdés. IT-alapismeretek 60, Frontend 90, Backend 90, Fejlesztés és tesztelés 60 pont. Elsősorban olyan kérdéseket kapsz, amelyekkel még nem találkoztál.</p>' : ''}${gomb('ok', 'Indul a 180 perc')}</section>`);
  $('#ok').onclick = () => { A.proba[ev] = { start: Date.now(), v: {}, jel: {}, ...(ev === 2024 ? { sor: vegyesValogat() } : {}) }; ment(); probaFut(ev); };
}
function probaFut(ev) {
  const K = proba(ev), P = A.proba[ev]; let i = P.hol || 0, ido; document.body.classList.add('fokusz');
  const marad = () => Math.max(0, IDO - Math.floor((Date.now() - P.start) / 1000)), van = q => (P.v[q.id] || []).some(x => x >= 0);
  const vege = () => { clearInterval(ido); document.body.classList.remove('fokusz'); ertekel(ev); probaEredmeny(ev); };
  if (!marad()) return vege();
  function mutat() {
    const q = K[i], tobb = !q.bal && !q.b && q.j.length > 1; P.hol = i; ment(); const v = P.v[q.id] || [], t = takarit; takarit = null;
    ujra(`<header class="kvizfej"><button type="button" id="kilep" class="gomb mas">Félreteszem</button><span id="ora" class="nagyora">${ora(marad())}</span><span>${K.filter(van).length} / ${K.length} megválaszolva</span>${gomb('bead', 'Beadás', 'mas')}</header><div class="probater"><article class="kerdes"><p class="halk">${VRESZ(ev)[q.r - 1]}, ${i + 1}. feladat, ${q.p} pont</p><h2>${szoveg(q.k)}</h2>${(q.kep || []).map(k => `<img src="adat/kepek/${k}" alt="A feladathoz tartozó ábra">`).join('')}${tobb ? '<p class="tobb">Több helyes válasz is lehetséges</p>' : ''}${q.bal ? parMezo(q) : `<div class="valaszok">${q.v.map((x, n) => `<button type="button" data-x="${n}" aria-pressed="${v.includes(n)}"><kbd>${'abcdefgh'[n]}</kbd><span>${esc(x)}</span></button>`).join('')}</div>`}<div class="lab">${gomb('elo', 'Előző', 'mas')}${gomb('jel', P.jel[q.id] ? 'Jelölés le' : 'Visszatérek rá', 'mas')}${gomb('kov', i + 1 < K.length ? 'Következő' : 'Beadás')}</div></article><nav class="racsnav" aria-label="Feladatok">${[1, 2, 3, 4].map(r => `<div><b>${VRESZ(ev)[r - 1]}</b><p>${K.map((x, n) => x.r === r ? `<button type="button" data-u="${n}" class="${van(x) ? 'van' : ''} ${P.jel[x.id] ? 'jel' : ''}" ${n === i ? 'aria-current="true"' : ''}>${n + 1}</button>` : '').join('')}</p></div>`).join('')}</nav></div>`, 'kviz probafut'); takarit = t;
    $$('[data-x]').forEach(b => b.onclick = () => { const x = +b.dataset.x; let a = P.v[q.id] || []; a = a.includes(x) ? a.filter(y => y !== x) : tobb ? [...a, x] : [x]; if (a.length) P.v[q.id] = a; else delete P.v[q.id]; mutat2(); });
    const mutat2 = () => { const a = P.v[q.id] || []; $$('[data-x]').forEach(b => b.setAttribute('aria-pressed', a.includes(+b.dataset.x))); $(`[data-u="${i}"]`).classList.toggle('van', van(q)); $('.kvizfej span:nth-of-type(2)').textContent = `${K.filter(van).length} / ${K.length} megválaszolva`; ment(); };
    $$('select').forEach((s, n) => { if (v[n] >= 0) s.value = v[n]; s.onchange = () => { P.v[q.id] = $$('select').map(x => x.value === '' ? -1 : +x.value); mutat2(); }; });
    const ugr = n => { if (n >= 0 && n < K.length) { i = n; mutat(); } };
    $$('[data-u]').forEach(b => b.onclick = () => ugr(+b.dataset.u)); $('#elo').onclick = () => ugr(i - 1); $('#elo').disabled = !i;
    $('#jel').onclick = () => { if (P.jel[q.id]) delete P.jel[q.id]; else P.jel[q.id] = 1; mutat(); };
    const bead = b => { const u = K.filter(x => !van(x)).length; if (b.dataset.biztos) return vege(); b.dataset.biztos = 1; b.textContent = u ? `${u} üres! Mégis beadom` : 'Biztosan beadom'; };
    $('#bead').onclick = e => bead(e.target); $('#kov').onclick = e => i + 1 < K.length ? ugr(i + 1) : bead(e.target); $('#kilep').onclick = () => megy('proba');
    billentyu = e => { if (e.key === 'ArrowRight') ugr(i + 1); else if (e.key === 'ArrowLeft') ugr(i - 1); else if (/^[a-h]$/.test(e.key)) $(`[data-x="${'abcdefgh'.indexOf(e.key)}"]`)?.click(); };
  }
  mutat(); ido = setInterval(() => { const m = marad(), o = $('.nagyora'); if (!o) return clearInterval(ido); o.textContent = ora(m); o.classList.toggle('rossz', m < 900); if (!m) { uzen('Lejárt az idő, beadtam a próbát.'); vege(); } }, 1000); takarit = () => clearInterval(ido);
}
const VRESZ = () => ['IT-alapismeretek', 'Frontend', 'Backend', 'Fejlesztés és tesztelés'];
function ertekel(ev) {
  const K = proba(ev), P = A.proba[ev]; if (P.vege) return; P.vege = Date.now(); P.pont = 0; P.resz = [0, 0, 0, 0]; P.hibak = [];
  K.forEach(q => { const p = pont(q, P.v[q.id]); P.pont += p; P.resz[q.r - 1] += p; const ok = p >= q.p - .001; konyvel(q, ok); if (!ok) P.hibak.push(q.id); });
  P.pont = Math.round(P.pont * 10) / 10; P.nap = MA(); maiNap().aktiv = 1; probaPipa(ev); ment(); xp(150); if (P.pont >= 180) jelveny('vonal'); if (P.pont >= 200) jelveny('csucs');
}
function probaEredmeny(ev) {
  const K = proba(ev), P = A.proba[ev], max = [1, 2, 3, 4].map(r => K.filter(q => q.r === r).reduce((a, q) => a + q.p, 0)), tm = {};
  K.forEach(q => { const t = tm[q.t] ||= [0, 0]; t[0] += pont(q, P.v[q.id]); t[1] += q.p; }); const h = K.filter(q => P.hibak.includes(q.id)), cel = TERV.find(t => t.ev === ev)?.cel;
  ujra(`<h1>${PROBA[ev][0]}: ${szam(P.pont)} pont</h1>${vonalzo(P.pont)}<p>${P.pont >= 200 ? 'A 60% kényelmesen megvan. Így tovább!' : P.pont >= 180 ? 'Megvan a 60%, de még kevés a tartalék. A hibákból gyorsan lehet pontot szerezni.' : `Még ${szam(180 - P.pont)} pont hiányzik a 60%-hoz. A lenti hibák holnaptól visszajönnek ismétlésre.`}${cel ? ` A mai cél ${cel} pont volt.` : ''}</p>
    <div class="ketto"><section><h2>Részenként</h2>${P.resz.map((p, i) => savos(VRESZ(ev)[i], p, max[i])).join('')}</section><section><h2>Témánként</h2>${Object.entries(tm).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([t, [p, m]]) => savos(TEMAK[t].nev, p, m)).join('')}</section></div>
    ${gomb('ok', 'Tovább')}<h2>Hibák (${h.length})</h2><ul class="atnez">${h.map(q => { const v = P.v[q.id] || []; return `<li><details><summary>${esc(rovid(q))}</summary>${q.bal ? '' : `<p class="rossz">Te: ${v.length ? esc(v.map(x => q.v[x]).join('; ')) : 'üresen maradt'}</p>`}<b>${esc(helyes(q))}</b><br>${esc(q.m || '')}</details></li>`; }).join('')}</ul>`);
  $('#ok').onclick = () => lepes != null ? kesz() : megy('proba');
}
const savos = (n, p, m) => `<div class="sav"><span>${n}</span><div class="halad ${p / m >= .6 ? 'joe' : ''}"><i style="width:${p / m * 100}%"></i><s></s></div><span>${szam(p)} / ${m}</span></div>`;
const vonalzo = p => `<div class="vonalzo" role="img" aria-label="${szam(p)} pont a 300-ból, a cél 180"><i style="width:${p / 3}%"></i><b style="left:60%">180</b></div>`;

// ---------- eredmények ----------
function statOldal() {
  const b = becsles(), ossz = Object.values(A.k).reduce((a, k) => a + k.n, 0), j = Object.values(A.k).reduce((a, k) => a + k.j, 0);
  ujra(`<h1>Eredmények</h1>${b.db >= 40 ? `<p class="nagy">Becslés: <b>${Math.round(b.ossz)}</b> pont</p>${vonalzo(b.ossz)}<p class="halk">A témánkénti utolsó 25 válaszodból számolom, a 2025-ös és 2026-os sor arányaival. Nem jóslat, a próbavizsga pontosabb.</p>` : `<p>Még ${40 - b.db} válasz kell az első becsléshez.</p>`}
    <div class="ketto"><section><h2>Témakörök</h2>${VILAGOK.map((v, i) => savos(v.nev, Math.round(b.v[i]), v.pont)).join('')}</section><section><h2>Számok</h2><dl class="szamok"><dt>Válaszok</dt><dd>${ossz}</dd><dt>Ebből jó</dt><dd>${ossz ? Math.round(j / ossz * 100) : 0}%</dd><dt>Sorozat</dt><dd>${sorozat()} nap</dd><dt>XP</dt><dd>${A.xp}</dd></dl></section></div>
    <h2>Témák, a leggyengébbtől</h2><div class="temasav">${gyengek(16).map(t => savos(TEMAK[t].nev, Math.round(tudas(t) * TEMAK[t].s), TEMAK[t].s)).join('')}</div>
    <h2>Jelvények</h2><ul class="jelvenyek">${Object.entries(JELVENY).map(([k, [n, s]]) => `<li class="${A.jel[k] ? 'van' : ''}"><b>${n}</b><span>${s}</span></li>`).join('')}</ul>
    <section id="kozos"></section><h2>Hangok</h2><p><label class="pipa"><input type="checkbox" id="hangok" ${nema() ? '' : 'checked'}> Hangjelzés a válaszoknál</label></p><h2>Mentés fájlba</h2><p>Biztonsági tartalék. Visszatöltéskor a fájl tartalma lép a mostani haladás helyére.</p><p>${gomb('ki', 'Haladás mentése fájlba')} <label class="gomb mas">Visszatöltés<input id="be" type="file" accept=".json,application/json" hidden></label> ${gomb('torol', 'Mindent nulláz', 'mas')}</p>`);
  $('#hangok').onchange = e => { localStorage.setItem(KULCS + '-nema', e.target.checked ? '0' : '1'); hang('jo'); };
  $('#ki').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(A)], { type: 'application/json' })); a.download = `osztv-haladas-${MA()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  $('#be').onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()); if (typeof d.xp !== 'number' || typeof d.k !== 'object') throw 0; A = { ...ures(), ...d, gen: Date.now() }; ment(); felho.fut(); uzen('A haladás visszatöltve.'); megy('stat'); } catch { uzen('Ez nem egy kimentett haladásfájl.'); } };
  $('#torol').onclick = e => { if (!e.target.dataset.biztos) { e.target.dataset.biztos = 1; e.target.textContent = 'Biztos? Minden haladás törlődik'; return; } A = { ...ures(), gen: Date.now() }; ment(); felho.fut(); megy('ma'); };
  kozosResz();
}
function kozosResz() {
  const e = $('#kozos'); if (!e) return;
  if (felho.van) {
    e.innerHTML = `<h2>Közös haladás</h2><p class="${felho.hiba ? 'rossz' : ''}" role="status">${felho.dolgozik ? 'Szinkronizálás…' : esc(felho.hiba) || `Ez az eszköz össze van kötve.${felho.mikor ? ` Utolsó mentés: ${new Date(felho.mikor).toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })}.` : ''}`}</p><p>${gomb('most', 'Szinkronizálás most')} ${gomb('bont', 'Eszköz leválasztása', 'mas')}</p>`;
    $('#most').onclick = () => felho.fut(); $('#bont').onclick = () => { felho.bont(); kozosResz(); uzen('Leválasztva. A haladásod ezen az eszközön is megmaradt.'); }; return;
  }
  e.innerHTML = `<h2>Közös haladás telefonon és gépen</h2><p>A haladásod egy titkos GitHub Gistbe kerül. Ezt minden eszközön egyszer kell beállítani:</p>
    <ol class="vidd"><li>Nyisd meg ezt, és jelentkezz be: <a href="https://github.com/settings/tokens/new?scopes=gist&amp;description=OSZTV%20gyakorlooldal" target="_blank" rel="noopener">új GitHub-kulcs</a>.</li><li>Az <b>Expiration</b> legyen <b>90 days</b>. A 30 napos még a verseny előtt lejárna.</li><li>Csak a <b>gist</b> legyen bepipálva. Görgess le, és nyomd meg a <b>Generate token</b> gombot.</li><li>Másold ki a <code>ghp_</code> kezdetű kulcsot, és illeszd be ide. Másnak ne küldd el.</li></ol>
    <form id="kulcsform"><label class="mezo">Kulcs: <input type="password" id="kulcs" autocomplete="off" spellcheck="false" required></label> <button class="gomb">Összekötés</button></form><p class="rossz" id="kulcshiba" role="alert"></p>`;
  $('#kulcsform').onsubmit = async ev => { ev.preventDefault(); const g = $('#kulcsform button'); g.disabled = true; g.textContent = 'Kapcsolódás…'; $('#kulcshiba').textContent = '';
    try { await felho.kapcsol($('#kulcs').value); uzen('Összekötve. Mostantól ez az eszköz is a közös haladást használja.'); navigator.storage?.persist?.(); if ($('#kozos')) megy('stat'); }
    catch (h) { if ($('#kulcshiba')) { $('#kulcshiba').textContent = h.message; g.disabled = false; g.textContent = 'Összekötés'; } else uzen(h.message); } };
}

if (param.get('nap')) $('#tesztnap').textContent = `Tesztnap: ${MA()}`;
window.OSZTV = { pont, jo, proba, lepesek, napAdat, valogat, becsles, tudas, get A() { return A; } }; // ellenőrzéshez
felho = SZINKRON.kapcsolat({ tar: KULCS, olvas: () => JSON.parse(JSON.stringify(A)), alkalmaz, jelez: () => { fejlec(); if (oldalon && fejlec.akt === 'stat' && felho.van && document.activeElement?.id !== 'kulcs') kozosResz(); } });
// ha ugyanebben a böngészőben egy másik lap is nyitva van
addEventListener('storage', e => { if (e.key === KULCS && e.newValue) try { alkalmaz(JSON.parse(e.newValue)); } catch { /* sérült adatot nem veszünk át */ } });
megy('ma'); felho.fut();
if (/^https?:$/.test(location.protocol)) navigator.serviceWorker?.register('sw.js');
})();
