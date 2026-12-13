/* Közös haladás több eszközön, titkos GitHub Gistben.
   Minden eszköz megjegyzi az utoljára közös állapotot (alap), így csak a saját változását adja hozzá a távolihoz. */
(() => {
'use strict';
const FAJL = 'osztv-haladas.json', API = 'https://api.github.com';
const kulcsok = (...o) => [...new Set(o.flatMap(x => Object.keys(x || {})))];
const masol = x => JSON.parse(JSON.stringify(x));
/** Kulcssorrendtől független szöveg, összehasonlításhoz. */
const kanon = x => Array.isArray(x) ? `[${x.map(kanon)}]` : x && typeof x === 'object' ? `{${Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + kanon(x[k]))}}` : JSON.stringify(x) ?? 'null';

/** Háromutas összefésülés. B: utolsó közös állapot (vagy null), L: helyi, R: távoli. */
function fesul(B, L, R, voltKozos = !!B) {
  if (voltKozos && (L.gen || 0) !== (R.gen || 0)) return masol((L.gen || 0) > (R.gen || 0) ? L : R); // nullázás vagy visszatöltés után az újabb nyer
  // közös alap nélkül a nagyobbat vesszük, így semmi sem számít duplán
  const osszead = (l, r, b) => B ? Math.max(0, (r || 0) + (l || 0) - (b || 0)) : Math.max(l || 0, r || 0);
  const terkep = (nev, f) => { const ki = {}; for (const k of kulcsok(L[nev], R[nev])) { const v = f(L[nev]?.[k], R[nev]?.[k], B?.[nev]?.[k], k); if (v !== undefined) ki[k] = v; } return ki; };
  const egyik = f => (l, r) => l === undefined ? r : r === undefined ? l : f(l, r);
  const kisebb = egyik((a, b) => a < b ? a : b), nagyobb = egyik((a, b) => a > b ? a : b);
  const M = { ...R, ...L, gen: Math.max(L.gen || 0, R.gen || 0), xp: osszead(L.xp, R.xp, B?.xp) };
  M.k = terkep('k', (l, r, b) => { if (!l || !r) return l || r; const uj = (l.ts || 0) > (r.ts || 0) ? l : r; return { ...uj, n: osszead(l.n, r.n, b?.n), j: osszead(l.j, r.j, b?.j) }; });
  const db = (x, t) => x?.tn?.[t] ?? x?.t?.[t]?.length ?? 0;
  M.tn = {};
  M.t = terkep('t', (l = [], r = [], b, t) => {
    const lt = db(L, t), rt = db(R, t);
    if (!B) { M.tn[t] = Math.max(lt, rt); return lt > rt ? l : r; }
    const uj = Math.max(0, lt - db(B, t)); M.tn[t] = rt + uj; return [...r, ...(uj ? l.slice(-uj) : [])].slice(-25);
  });
  M.napok = terkep('napok', (l, r, b) => { if (!l || !r) return l || r; const n = { ...r, ...l, kesz: { ...r.kesz, ...l.kesz }, db: osszead(l.db, r.db, b?.db) }; if (l.aktiv || r.aktiv) n.aktiv = 1; return n; });
  M.fonok = terkep('fonok', kisebb); M.jel = terkep('jel', kisebb); M.lecke = terkep('lecke', nagyobb); M.rekord = terkep('rekord', nagyobb);
  if (L.felmero && R.felmero) M.felmero = L.felmero.d <= R.felmero.d ? L.felmero : R.felmero;
  const kesz = p => p.vege || p.hiv != null, harom = (l = {}, r = {}, b) => { const ki = {}; for (const k of kulcsok(l, r)) { const v = !b ? l[k] ?? r[k] : kanon(l[k]) === kanon(b[k]) ? r[k] : l[k]; if (v !== undefined) ki[k] = v; } return ki; };
  M.proba = terkep('proba', (l, r, b) => {
    if (!l || !r) return l || r;
    if (kesz(l) && kesz(r)) return (l.vege || 0) <= (r.vege || 0) ? l : r;
    if (kesz(l) || kesz(r)) return kesz(l) ? l : r;
    if (l.start !== r.start) return Object.keys(l.v).length > Object.keys(r.v).length ? l : r;
    const p = { ...r, ...l, v: harom(l.v, r.v, b?.v), jel: harom(l.jel, r.jel, b?.jel) }; if (b && l.hol === b.hol && r.hol !== undefined) p.hol = r.hol; return p;
  });
  return masol(M);
}

/** o: { tar, olvas(), alkalmaz(uj), jelez() } */
function kapcsolat(o) {
  const be = n => { try { return JSON.parse(localStorage.getItem(`${o.tar}-${n}`)); } catch { return null; } };
  const ki = (n, x) => x == null ? localStorage.removeItem(`${o.tar}-${n}`) : localStorage.setItem(`${o.tar}-${n}`, JSON.stringify(x));
  let fut_ = false, kell = false, ido = null, utolso = 0;
  const S = { hiba: '', mikor: 0, get van() { return !!be('gist'); }, get dolgozik() { return fut_; } };
  const hivas = async (token, ut, modszer = 'GET', torzs) => {
    let v; try { v = await fetch(API + ut, { method: modszer, cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, ...(torzs ? { 'Content-Type': 'application/json' } : {}) }, body: torzs && JSON.stringify(torzs) }); }
    catch { throw Object.assign(Error('Most nincs net. A haladásod megvan ezen az eszközön, később feltöltöm.'), { halo: 1 }); }
    if (v.status === 401) throw Error('A GitHub nem fogadja el a kulcsot. Lehet, hogy lejárt vagy hiányos: készíts újat.');
    if (v.status === 403 || v.status === 429) throw Error('A kulcsnak nincs Gist-jogosultsága, vagy túl sok volt a kérés. Próbáld újra pár perc múlva.');
    if (!v.ok) throw Object.assign(Error(`A GitHub hibát jelzett (${v.status}).`), { kod: v.status });
    return v.json();
  };
  const csomag = (revs, adat) => ({ files: { [FAJL]: { content: JSON.stringify({ revs, adat }) } } });
  const ujRev = () => Math.random().toString(36).slice(2, 10);
  async function keres(token) {
    for (let i = 1; i < 11; i++) { const l = await hivas(token, `/gists?per_page=100&page=${i}`); const g = l.find(x => x.files[FAJL]); if (g) return g.id; if (l.length < 100) break; }
    return (await hivas(token, '/gists', 'POST', { description: 'OSZTV gyakorlóoldal: haladás', public: false, ...csomag([], null) })).id;
  }
  async function kor() {
    const g = be('gist'); if (!g) return; let valasz;
    try { valasz = await hivas(g.token, `/gists/${g.id}`); }
    catch (e) { if (e.kod !== 404) throw e; g.id = await keres(g.token); ki('gist', g); valasz = await hivas(g.token, `/gists/${g.id}`); }
    const f = valasz.files[FAJL]; if (f?.truncated) throw Error('A közös mentés túl nagy lett.');
    let t = { revs: [], adat: null }; if (f) { try { t = JSON.parse(f.content); } catch { throw Error('A közös mentés megsérült. Nem írom felül, hogy ne vesszen el semmi.'); } }
    if (!be('gist')) return; // közben leválasztották
    let alap = be('alap'); const fugg = be('fugg'); if (fugg && t.revs.includes(fugg.rev)) alap = fugg; // a feltöltés sikerült, csak a válasz veszett el
    const L = o.olvas(); let M = L;
    if (t.adat) {
      M = fesul(alap && t.revs.includes(alap.rev) ? alap.adat : null, L, t.adat, !!alap);
      if (kanon(M) !== kanon(L)) o.alkalmaz(masol(M));
      ki('alap', { rev: t.revs.at(-1), adat: t.adat });
    }
    ki('fugg', null);
    if (!t.adat || kanon(M) !== kanon(t.adat)) {
      const uj = { rev: ujRev(), adat: M }; ki('fugg', uj);
      await hivas(g.token, `/gists/${g.id}`, 'PATCH', csomag([...t.revs, uj.rev].slice(-500), M));
      ki('alap', uj); ki('fugg', null);
    }
  }
  async function fut() {
    if (!S.van) return; if (fut_) { kell = true; return; }
    fut_ = true; clearTimeout(ido); ido = null; utolso = Date.now(); o.jelez();
    try { await (navigator.locks ? navigator.locks.request(`${o.tar}-szinkron`, kor) : kor()); S.hiba = ''; S.mikor = Date.now(); }
    catch (e) { S.hiba = e.message; }
    fut_ = false; o.jelez(); if (kell) { kell = false; nemsokara(); }
  }
  function nemsokara(mp = 20) { if (S.van && !ido) ido = setTimeout(() => { ido = null; fut(); }, mp * 1000); }
  addEventListener('online', fut);
  document.addEventListener('visibilitychange', () => { if (document.hidden ? ido : Date.now() - utolso > 15000) fut(); });
  return Object.assign(S, { fut, nemsokara,
    async kapcsol(token) { token = token.trim(); if (!/^[\w-]{20,255}$/.test(token)) throw Error('Ez nem tűnik GitHub-kulcsnak. A ghp_ kezdetű szöveget másold be.'); const id = await keres(token); ki('alap', null); ki('fugg', null); ki('gist', { token, id }); await fut(); if (S.hiba) throw Error(S.hiba); },
    bont() { clearTimeout(ido); ido = null; ['gist', 'alap', 'fugg'].forEach(n => ki(n, null)); S.hiba = ''; S.mikor = 0; o.jelez(); } });
}
window.SZINKRON = { fesul, kapcsolat, kanon };
})();
