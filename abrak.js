// Interaktív ábrák a leckékhez. Mindegyik megkap egy üres elemet, és felépíti benne magát.
(() => {
const $ = (e, s) => e.querySelector(s), $$ = (e, s) => [...e.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const gombok = (lista, akt = 0) => `<div class="valaszto" role="group">${lista.map((g, i) => `<button type="button" aria-pressed="${i === akt}" data-i="${i}">${esc(g)}</button>`).join('')}</div>`;
function valaszto(el, fn) {
  const b = $$(el, '.valaszto button');
  b.forEach((g, i) => g.onclick = () => { b.forEach(x => x.setAttribute('aria-pressed', x === g)); fn(i); });
  fn(0);
}
const csuszka = (id, nev, min, max, ert, lep = 1) => `<label class="csuszka"><span>${nev}</span><input type="range" data-cs="${id}" min="${min}" max="${max}" step="${lep}" value="${ert}"><output data-ki="${id}"></output></label>`;
function csuszkak(el, fn) {
  const be = $$(el, '[data-cs]');
  const fut = () => { const e = {}; be.forEach(b => e[b.dataset.cs] = +b.value); fn(e, (k, t) => $(el, `[data-ki="${k}"]`).textContent = t); };
  be.forEach(b => b.oninput = fut); fut();
}

window.ABRAK = {
oldal(el) {
  const r = { header: ['<header>', 'Az oldal vagy egy rész fejléce: logó, cím.'], nav: ['<nav>', 'Fő navigáció, vagyis a menü.'], main: ['<main>', 'Az oldal fő tartalma. Egyetlen látható lehet belőle.'], article: ['<article>', 'Önállóan is megálló tartalom: cikk, bejegyzés.'], aside: ['<aside>', 'Mellékes tartalom: oldalsáv, ajánló.'], footer: ['<footer>', 'Lábléc: kapcsolat, szerzői jog.'] };
  const d = n => `<button type="button" class="o-${n}" data-r="${n}">${n}</button>`;
  el.innerHTML = `<div class="oldalvaz">${d('header')}${d('nav')}<div class="o-main"><button type="button" data-r="main">main</button>${d('article')}</div>${d('aside')}${d('footer')}</div><p class="abra-ki" aria-live="polite">Kattints egy részre!</p>`;
  $$(el, '[data-r]').forEach(b => b.onclick = () => { $$(el, '[data-r]').forEach(x => x.classList.toggle('akt', x === b)); const [t, s] = r[b.dataset.r]; $(el, '.abra-ki').innerHTML = `<code>${esc(t)}</code> ${s}`; });
},
szelektor(el) {
  const sz = [['li', 'Minden li elem.'], ['.uj', 'Minden uj osztályú elem, bármilyen típusú.'], ['#lista', 'Az egyetlen lista azonosítójú elem.'], ['div span', 'Minden span, ami bárhol egy div belsejében van.'], ['div > span', 'Csak a div közvetlen span gyereke.'], ['li.uj', 'Olyan li, amely uj osztályú is (nincs szóköz!).'], ['ul, p', 'Vessző: az ul és a p is.']];
  el.innerHTML = gombok(sz.map(x => x[0])) + `<div class="szelfa"><div data-n="div">div<span data-n="span">span</span><p data-n="p">p<span data-n="span" class="uj">span.uj</span></p></div><ul id="lista" data-n="ul">ul#lista<li data-n="li">li</li><li data-n="li" class="uj">li.uj</li><li data-n="li">li</li></ul></div><p class="abra-ki" aria-live="polite"></p>`;
  const gy = $(el, '.szelfa');
  valaszto(el, i => {
    $$(gy, '[data-n]').forEach(x => x.classList.remove('talal'));
    $$(gy, sz[i][0].split(',').map(s => ':scope ' + s.trim()).join(',')).forEach(x => x.classList.add('talal'));
    $(el, '.abra-ki').textContent = sz[i][1];
  });
},
doboz(el) {
  el.innerHTML = `<div class="ketto"><div>${csuszka('w', 'width', 60, 160, 110)}${csuszka('p', 'padding', 0, 30, 14)}${csuszka('b', 'border', 0, 14, 5)}${csuszka('m', 'margin', 0, 30, 12)}<label class="pipa"><input type="checkbox"> box-sizing: border-box</label></div><div class="dobozter"><div class="d-m"><div class="d-b"><div class="d-t">tartalom</div></div></div></div></div><p class="abra-ki" aria-live="polite"></p>`;
  const pipa = $(el, '.pipa input');
  const fut = () => csuszkak(el, (e, ki) => {
    for (const k in e) ki(k, e[k] + 'px');
    const bb = pipa.checked, sz = bb ? e.w : e.w + 2 * e.p + 2 * e.b, t = Math.max(0, sz - 2 * e.p - 2 * e.b);
    $(el, '.d-m').style.padding = e.m + 'px';
    Object.assign($(el, '.d-b').style, { padding: e.p + 'px', borderWidth: e.b + 'px', width: Math.max(sz, 2 * e.p + 2 * e.b) + 'px' });
    $(el, '.abra-ki').innerHTML = bb ? `border-box: a doboz pontosan <b>${sz}px</b>, a tartalomnak ${t}px marad.` : `${e.w} + 2·${e.p} + 2·${e.b} = <b>${sz}px</b> széles a doboz. A margin ezen kívül van.`;
  });
  pipa.onchange = fut; fut();
},
tomb(el) {
  const M = [['push(9)', t => [t.push(9), t], 'A végére tesz. Az új hosszt adja vissza.'], ['pop()', t => [t.pop(), t], 'Kiveszi és visszaadja az utolsót.'], ['unshift(9)', t => [t.unshift(9), t], 'Az elejére tesz. Az új hosszt adja vissza.'], ['shift()', t => [t.shift(), t], 'Kiveszi és visszaadja az elsőt.'], ['map(x => x * 2)', t => [t.map(x => x * 2), t], 'Új tömb, minden elem átalakítva.'], ['filter(x => x > 3)', t => [t.filter(x => x > 3), t], 'Új tömb, csak a megfelelő elemek.'], ['reduce((a, b) => a + b)', t => [t.reduce((a, b) => a + b), t], 'Egyetlen értékké gyűjt.'], ['sort()', t => [t.sort(), t], 'Helyben rendez, és ugyanazt a tömböt adja vissza.'], ['slice(1, 3)', t => [t.slice(1, 3), t], 'Másolat az 1. indextől a 3. előttig.']];
  const r = x => Array.isArray(x) ? `<span class="tomb">${x.map(v => `<i>${v}</i>`).join('')}</span>` : `<span class="tomb"><i class="egy">${x}</i></span>`;
  el.innerHTML = gombok(M.map(m => m[0])) + `<dl class="tombki"><dt>Előtte</dt><dd>${r([5, 2, 8, 4])}</dd><dt>Visszaad</dt><dd data-v></dd><dt>Az eredeti utána</dt><dd data-u></dd></dl><p class="abra-ki" aria-live="polite"></p>`;
  valaszto(el, i => { const [v, u] = M[i][1]([5, 2, 8, 4]), valt = '' + u !== '5,2,8,4'; $(el, '[data-v]').innerHTML = r(v); $(el, '[data-u]').innerHTML = r(u) + (valt ? ' <b class="rossz">megváltozott</b>' : ' <b class="jo">változatlan</b>'); $(el, '.abra-ki').textContent = M[i][2]; });
},
regex(el) {
  const R = [['^[A-Z]{3}-[0-9]{3}$', 'ABC-123'], ['^[0-9]{4}$', '2027'], ['^[a-z]+@[a-z]+\\.hu$', 'anna@suli.hu'], ['^\\d{2}:\\d{2}$', '18:02']];
  el.innerHTML = gombok(R.map(r => r[0])) + `<label class="mezo">Írj be valamit: <input type="text" spellcheck="false"></label><p class="abra-ki" aria-live="polite"></p>`;
  const be = $(el, 'input'); let akt = 0;
  const fut = () => { const ok = new RegExp(R[akt][0]).test(be.value); $(el, '.abra-ki').innerHTML = ok ? '<b class="jo">Illeszkedik.</b>' : '<b class="rossz">Nem illeszkedik.</b>'; };
  be.oninput = fut; valaszto(el, i => { akt = i; be.value = R[i][1]; fut(); });
},
racs(el) {
  el.innerHTML = csuszka('w', 'Ablak', 320, 1500, 900, 4) + `<div class="racskeret"><div class="racs">${[1, 2, 3].map(() => '<div><code>col-12<br>col-md-6<br>col-lg-4</code></div>').join('')}</div></div><p class="abra-ki" aria-live="polite"></p>`;
  csuszkak(el, (e, ki) => {
    const bp = [[1400, 'xxl'], [1200, 'xl'], [992, 'lg'], [768, 'md'], [576, 'sm'], [0, 'alap']].find(b => e.w >= b[0])[1];
    const o = e.w >= 992 ? 3 : e.w >= 768 ? 2 : 1;
    ki('w', e.w + 'px'); $(el, '.racs').style.width = (20 + (e.w - 320) / 1180 * 80) + '%'; $(el, '.racs').style.gridTemplateColumns = `repeat(${o}, 1fr)`;
    $(el, '.abra-ki').innerHTML = `Töréspont: <b>${bp}</b>. Érvényes osztály: <code>${['col-12', 'col-md-6', 'col-lg-4'][o - 1]}</code>, vagyis ${o === 1 ? 'teljes szélesség' : o === 2 ? 'a sor fele' : 'a sor harmada'}.`;
  });
},
where(el) {
  const A = [['Anna', 17, 'Pécs', null], ['Bence', 18, 'Győr', '30/111'], ['Kata', 17, 'Győr', '20/222'], ['Kornél', 19, 'Pécs', null], ['Dani', 16, 'Szeged', '70/333']];
  const F = [['(nincs feltétel)', () => 1], ["nev LIKE 'K%'", r => r[0][0] === 'K'], ["varos IN ('Pécs', 'Győr')", r => ['Pécs', 'Győr'].includes(r[2])], ['kor BETWEEN 17 AND 18', r => r[1] >= 17 && r[1] <= 18], ['telefon IS NULL', r => r[3] === null], ['telefon = NULL', () => 0], ["nev LIKE '_a%'", r => r[0][1] === 'a']];
  el.innerHTML = gombok(F.map(f => f[0])) + `<div class="gorget"><table class="adat"><thead><tr><th>nev</th><th>kor</th><th>varos</th><th>telefon</th></tr></thead><tbody>${A.map(r => `<tr>${r.map(c => `<td>${c === null ? '<em>NULL</em>' : c}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="abra-ki" aria-live="polite"></p>`;
  valaszto(el, i => { let n = 0; $$(el, 'tbody tr').forEach((s, k) => { const ok = !!F[i][1](A[k]); n += ok; s.classList.toggle('ki', !ok); }); $(el, '.abra-ki').innerHTML = `<code>SELECT * FROM diak${i ? ' WHERE ' + esc(F[i][0]) : ''};</code> ${n} sor.` + (i === 5 ? ' <b class="rossz">Semmit nem talál, pedig van üres telefon!</b>' : ''); });
},
join(el) {
  const V = [[1, 'Anna'], [2, 'Bence'], [3, 'Kata']], R = [[1, 'Laptop'], [1, 'Egér'], [3, 'Monitor'], [9, 'Kábel']];
  const T = ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL OUTER JOIN'], M = ['Csak azok a sorok, amelyeknek mindkét oldalon van párjuk.', 'Minden vevő, akkor is, ha nem rendelt: Bence mellett NULL áll.', 'Minden rendelés, akkor is, ha nincs hozzá vevő: a Kábel mellett NULL áll.', 'Mindkét oldal minden sora. (A MySQL ezt közvetlenül nem ismeri.)'];
  const t = (c, f, s) => `<table class="adat"><caption>${c}</caption><thead><tr>${f.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${s.map(r => `<tr>${r.map(x => `<td>${x === null ? '<em>NULL</em>' : x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  el.innerHTML = gombok(T) + `<div class="joinok">${t('vevo', ['id', 'nev'], V)}${t('rendeles', ['vevo_id', 'termek'], R)}<div data-e></div></div><p class="abra-ki" aria-live="polite"></p>`;
  valaszto(el, i => {
    const s = []; V.forEach(v => { const p = R.filter(r => r[0] === v[0]); p.forEach(r => s.push([v[1], r[1]])); if (!p.length && (i === 1 || i === 3)) s.push([v[1], null]); });
    if (i > 1) R.filter(r => !V.some(v => v[0] === r[0])).forEach(r => s.push([null, r[1]]));
    $(el, '[data-e]').innerHTML = t('eredmény', ['nev', 'termek'], s); $(el, '.abra-ki').textContent = M[i];
  });
},
http(el) {
  const E = [['GET /termekek/5', 'GET /termekek/5 HTTP/1.1\nHost: bolt.hu\nAccept: application/json', 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "id": 5, "nev": "Síszemüveg" }', 'Megvan, itt az adat.'], ['POST /termekek', 'POST /termekek HTTP/1.1\nContent-Type: application/json\n\n{ "nev": "Bukósisak" }', 'HTTP/1.1 201 Created\nLocation: /termekek/6', 'Létrejött az új elem.'], ['DELETE /termekek/5', 'DELETE /termekek/5 HTTP/1.1\nAuthorization: Bearer eyJ...', 'HTTP/1.1 204 No Content', 'Törölve, nincs mit visszaküldeni.'], ['GET token nélkül', 'GET /sajat-adataim HTTP/1.1', 'HTTP/1.1 401 Unauthorized', 'A szerver nem tudja, ki vagy.'], ['GET /nincsilyen', 'GET /nincsilyen HTTP/1.1', 'HTTP/1.1 404 Not Found', 'Te kértél rosszat, ezért 4-essel kezdődik.'], ['GET másodszor', 'GET /logo.png HTTP/1.1\nIf-None-Match: "abc"', 'HTTP/1.1 304 Not Modified', 'Nem változott, használd a gyorsítótárban lévőt.']];
  el.innerHTML = gombok(E.map(e => e[0])) + `<div class="ketto"><div><b>Kérés</b><pre data-k></pre></div><div><b>Válasz</b><pre data-v></pre></div></div><p class="abra-ki" aria-live="polite"></p>`;
  valaszto(el, i => { $(el, '[data-k]').textContent = E[i][1]; $(el, '[data-v]').textContent = E[i][2]; $(el, '.abra-ki').textContent = E[i][3]; });
},
injekcio(el) {
  el.innerHTML = `<label class="mezo">Felhasználónév: <input type="text" spellcheck="false" value="anna"></label><p><button type="button" class="kicsi">Támadás beírása</button></p><div class="ketto"><div><b>Összefűzve</b><pre data-a></pre></div><div><b>Paraméterrel</b><pre data-b></pre></div></div><p class="abra-ki" aria-live="polite"></p>`;
  const be = $(el, 'input'), fut = () => { const v = be.value, baj = v.includes("'"); $(el, '[data-a]').textContent = `SELECT * FROM user\nWHERE nev = '${v}'`; $(el, '[data-b]').textContent = `SELECT * FROM user\nWHERE nev = @nev\n\n@nev = ${JSON.stringify(v)}`; $(el, '.abra-ki').innerHTML = baj ? '<b class="rossz">Az aposztróf lezárta a szöveget:</b> a többi már SQL-utasításként fut, és minden felhasználót visszaad. A paraméteres változatban ez csak egy furcsa név.' : 'Ártalmatlan névnél mindkettő jól működik. Ezért veszélyes: a hiba nem látszik.'; };
  be.oninput = fut; $(el, 'button').onclick = () => { be.value = "' OR '1'='1"; fut(); }; fut();
},
ohm(el) {
  el.innerHTML = `<div class="ketto"><div>${csuszka('u', 'U (feszültség)', 1, 230, 12)}${csuszka('r', 'R (ellenállás)', 1, 500, 60)}</div><svg viewBox="0 0 200 110" class="aramkor" role="img" aria-label="Áramkör lámpával"><path d="M30 55V15H170V55M170 55V95H30V55" /><path d="M18 50H42M24 60H36" /><circle class="lampa" cx="170" cy="55" r="14"/><path d="M160 45l20 20M180 45l-20 20"/></svg></div><p class="abra-ki" aria-live="polite"></p>`;
  csuszkak(el, (e, ki) => { const i = e.u / e.r, p = e.u * i, f = x => x.toLocaleString('hu', { maximumFractionDigits: 2 }); ki('u', e.u + ' V'); ki('r', e.r + ' Ω'); $(el, '.lampa').style.fillOpacity = Math.min(1, p / 60); $(el, '.abra-ki').innerHTML = `I = U / R = ${e.u} / ${e.r} = <b>${i < 1 ? f(i * 1000) + ' mA' : f(i) + ' A'}</b>, P = U · I = <b>${f(p)} W</b>`; });
},
felho(el) {
  const R = ['Alkalmazás', 'Adatok', 'Futtatókörnyezet', 'Operációs rendszer', 'Virtualizáció', 'Szerver, hálózat'], N = [['Saját gép', 6, 'Mindent te üzemeltetsz.'], ['IaaS', 4, 'Virtuális gépet kapsz, rajta minden a te dolgod. Példa: bérelt virtuális szerver.'], ['PaaS', 2, 'Csak a kódodat és az adatodat viszed. Példa: Heroku, Azure App Service.'], ['SaaS', 0, 'Kész programot használsz. Példa: Gmail, Google Drive.']];
  el.innerHTML = gombok(N.map(n => n[0])) + `<ul class="felho">${R.map(r => `<li><span>${r}</span><b></b></li>`).join('')}</ul><p class="abra-ki" aria-live="polite"></p>`;
  valaszto(el, i => { $$(el, 'li').forEach((l, k) => { const te = k < N[i][1]; l.classList.toggle('te', te); $(l, 'b').textContent = te ? 'te' : 'szolgáltató'; }); $(el, '.abra-ki').textContent = N[i][2]; });
},
terminal(el) {
  let hely = '/home/verseny', fajlok;
  const alap = () => fajlok = { 'archiv1.zip': 'PK...', 'archiv2.zip': 'PK...', 'naplo.txt': '08:00 indulas rendben\n08:05 hiba: lemez megtelt\n08:06 leallas', 'jegyzet.txt': 'SIGTERM ker, SIGKILL kenyszerit' }; alap();
  const felad = [['Listázd ki a fájlokat!', /^ls/], ['Nézd meg, melyik mappában vagy!', /^pwd$/], ['Írd ki a naplo.txt tartalmát!', /^cat naplo\.txt$/], ['Keresd meg a naplóban a „hiba” szót!', /^grep "?hiba"? naplo\.txt$/], ['Másold le a jegyzet.txt fájlt masolat.txt néven!', /^cp jegyzet\.txt masolat\.txt$/], ['Töröld az összes archiv kezdetű fájlt egy paranccsal!', /^rm archiv\*/]]; let fi = 0;
  el.innerHTML = `<p class="feladat"></p><div class="terminal"><pre aria-live="polite"></pre><label><span>$</span><input type="text" aria-label="Parancs" spellcheck="false" autocomplete="off" autocapitalize="off"></label></div><p class="abra-ki">Súgó: <code>help</code></p>`;
  const ki = $(el, 'pre'), be = $(el, 'input'), cel = () => $(el, '.feladat').innerHTML = fi < felad.length ? `<b>${fi + 1}/${felad.length}.</b> ${felad[fi][0]}` : '<b class="jo">Mind megvan! Nyugodtan kísérletezz tovább.</b>'; cel();
  const minta = m => Object.keys(fajlok).filter(f => new RegExp('^' + m.replace(/[.]/g, '\\.').replace(/\*/g, '.*') + '$').test(f));
  const fut = s => { const [p, ...a] = s.trim().split(/\s+/), nincs = f => `${p}: ${f}: nincs ilyen fájl`;
    switch (p) { case '': return ''; case 'help': return 'ls, pwd, cat, grep, cp, mv, rm, touch, whoami, clear'; case 'ls': return Object.keys(fajlok).sort().join('  ');
      case 'pwd': return hely; case 'whoami': return 'verseny'; case 'cat': return fajlok[a[0]] ?? nincs(a[0] || ''); case 'touch': if (a[0]) fajlok[a[0]] ??= ''; return '';
      case 'grep': { const sz = (a[0] || '').replace(/"/g, ''); return fajlok[a[1]] === undefined ? nincs(a[1] || '') : fajlok[a[1]].split('\n').filter(l => l.includes(sz)).join('\n'); }
      case 'cp': case 'mv': if (fajlok[a[0]] === undefined || !a[1]) return nincs(a[0] || ''); fajlok[a[1]] = fajlok[a[0]]; if (p === 'mv' && a[0] !== a[1]) delete fajlok[a[0]]; return '';
      case 'rm': { const t = a.flatMap(minta); if (!t.length) return nincs(a[0] || ''); t.forEach(f => delete fajlok[f]); return ''; }
      case 'dir': case 'del': case 'copy': case 'ren': return `${p}: ez Windows-parancs, itt Linux fut`; default: return `${p}: ismeretlen parancs`; } };
  be.onkeydown = e => { if (e.key !== 'Enter') return; e.stopPropagation(); const s = be.value; be.value = ''; if (s.trim() === 'clear') { ki.textContent = ''; return; } const v = fut(s); ki.textContent += `$ ${s}\n${v ? v + '\n' : ''}`; ki.scrollTop = ki.scrollHeight; if (fi < felad.length && felad[fi][1].test(s.trim())) { fi++; cel(); } };
},
retegek(el) {
  const L = [['Alkalmazási', 'HTTP-kérés', 'A böngésző megírja a kérést: GET /index.html. Itt él a HTTP, DNS, FTP, SMTP is.'], ['Szállítási', 'szegmens + port', 'A TCP sorszámoz, nyugtáz, és portot ír rá (HTTPS: 443). Az UDP gyorsabb, de nem nyugtáz.'], ['Internet (hálózati)', 'csomag + IP-cím', 'Rákerül a feladó és a címzett IP-címe. A routerek ez alapján továbbítanak.'], ['Hálózatelérési', 'keret + MAC-cím', 'A következő eszköz MAC-címe kerül rá, és elindul a kábelen vagy Wi-Fin. Itt dolgozik a switch.']];
  let n = 0; el.innerHTML = `<ol class="retegek">${L.map(l => `<li><b>${l[0]}</b><span>${l[1]}</span></li>`).join('')}</ol><p class="abra-ki" aria-live="polite"></p><button type="button" class="kicsi">Következő réteg</button>`;
  const fut = () => { $$(el, 'li').forEach((l, i) => { l.classList.toggle('akt', i === n); l.classList.toggle('volt', i < n); }); $(el, '.abra-ki').textContent = L[n][2]; $(el, 'button').textContent = n === 3 ? 'Újra' : 'Következő réteg'; };
  $(el, 'button').onclick = () => { n = (n + 1) % 4; fut(); }; fut();
},
alhalo(el) {
  el.innerHTML = csuszka('m', 'Maszk', 24, 30, 27) + csuszka('g', 'Gép utolsó száma', 1, 254, 100) + `<div class="bitek" aria-hidden="true">${'<i></i>'.repeat(8)}</div><p class="abra-ki" aria-live="polite"></p>`;
  csuszkak(el, (e, ki) => { const mer = 2 ** (32 - e.m), h = Math.floor(e.g / mer) * mer; ki('m', '/' + e.m); ki('g', '192.168.1.' + e.g); $$(el, '.bitek i').forEach((b, i) => { b.textContent = e.g >> (7 - i) & 1; b.className = i < e.m - 24 ? 'halo' : 'gep'; }); $(el, '.abra-ki').innerHTML = `Maszk: <b>255.255.255.${256 - mer}</b>. Hálózatcím: <b>.${h}</b>, szórási cím: <b>.${h + mer - 1}</b>, kiosztható: ${mer} - 2 = <b>${mer - 2}</b> cím.`; });
},
git(el) {
  const A = ['Munkakönyvtár', 'Előkészített (staging)', 'Helyi repó', 'Távoli repó'], P = [['git add', 0, 1], ['git commit', 1, 2], ['git push', 2, 3]]; let f = [0];
  el.innerHTML = `<div class="gitallomas">${A.map(a => `<div><b>${a}</b><div class="fajlok"></div></div>`).join('')}</div><div class="valaszto">${P.map((p, i) => `<button type="button" data-p="${i}">${p[0]}</button>`).join('')}<button type="button" data-uj>+ módosítás</button></div><p class="abra-ki" aria-live="polite">Van egy módosított fájlod. Juttasd el a távoli repóba!</p>`;
  const rajz = () => $$(el, '.fajlok').forEach((d, i) => d.innerHTML = f.map((h, k) => h === i ? `<i>${['index.html', 'app.js', 'style.css', 'kep.png'][k % 4]}</i>` : '').join('')); rajz();
  $$(el, '[data-p]').forEach(b => b.onclick = () => { const [n, r, c] = P[b.dataset.p], van = f.includes(r); f = f.map(h => h === r ? c : h); rajz(); $(el, '.abra-ki').innerHTML = !van ? `<b class="rossz">Nincs mit vinni.</b> A <code>${n}</code> innen visz: ${A[r]}.` : ['Előkészítve: ez kerül a következő commitba.', 'Rögzítve, de még csak a te gépeden. Internet sem kellett hozzá.', 'Feltöltve! Most már a társaid is letölthetik a git pull paranccsal.'][b.dataset.p]; });
  $(el, '[data-uj]').onclick = () => { if (f.length > 3) f = []; f.push(0); rajz(); $(el, '.abra-ki').textContent = 'Új módosítás a munkakönyvtárban.'; };
},
kanban(el) {
  let ido, t; el.innerHTML = csuszka('w', 'WIP-korlát', 1, 6, 6) + `<div class="kanban"><div><b>Teendő</b><div></div></div><div><b>Folyamatban</b><div></div></div><div><b>Kész</b><div></div></div></div><button type="button" class="kicsi">Indítás</button><p class="abra-ki" aria-live="polite">Egy fejlesztő, hat feladat. Minden váltás időbe kerül. Próbáld ki 6-os, majd 2-es korláttal!</p>`;
  let w = 6; csuszkak(el, (e, ki) => { w = e.w; ki('w', e.w); });
  const rajz = () => { const o = $$(el, '.kanban > div > div'); o.forEach((d, i) => d.innerHTML = t.filter(x => x.h === i).map(x => `<i style="--k:${Math.min(100, x.k / 3 * 100)}%">${x.n}</i>`).join('')); };
  const uj = () => t = 'ABCDEF'.split('').map(n => ({ n, h: 0, k: 0 })); uj(); rajz();
  $(el, '.kicsi').onclick = () => { clearInterval(ido); uj(); let nap = 0, elso = 0, kov = 0; const korl = w;
    ido = setInterval(() => { if (!el.isConnected) return clearInterval(ido); while (t.filter(x => x.h === 1).length < korl && t.some(x => !x.h)) t.find(x => !x.h).h = 1; nap++; const f = t.filter(x => x.h === 1), x = f[kov++ % f.length]; x.k += f.length > 2 ? 0.75 : 1; if (x.k >= 3) { x.h = 2; elso ||= nap; } rajz();
      if (t.every(x => x.h === 2)) { clearInterval(ido); $(el, '.abra-ki').innerHTML = `Korlát: ${korl}. Az első feladat a(z) <b>${elso}.</b> napon lett kész, az összes a(z) <b>${nap}.</b> napon.` + (korl > 2 ? ' Sok félkész munka, késői eredmény.' : ' Kevés félkész munka, korai eredmény.'); } }, 220); };
},
piramis(el) {
  const S = [['Rendszer- és felületi teszt', '10%', 'Az egész alkalmazás, a felhasználó szemével. Lassú és törékeny, ezért kevés kell belőle.'], ['Integrációs teszt', '20%', 'Több rész együttműködése, például kód és adatbázis.'], ['Egységteszt', '70%', 'Egy metódus, izoláltan. Gyors és olcsó, ebből legyen a legtöbb.']];
  el.innerHTML = `<div class="piramis">${S.map((s, i) => `<button type="button" data-s="${i}" style="--sz:${[46, 72, 100][i]}%"><b>${s[0]}</b> ${s[1]}</button>`).join('')}</div><p class="abra-ki" aria-live="polite">Kattints egy szintre!</p>`;
  $$(el, '[data-s]').forEach(b => b.onclick = () => { $$(el, '[data-s]').forEach(x => x.classList.toggle('akt', x === b)); $(el, '.abra-ki').textContent = S[b.dataset.s][2]; });
},
hatar(el) {
  el.innerHTML = `<pre>bool Ervenyes(int pont) {        // 0 és 100 között érvényes\n  return pont >= 0 &amp;&amp; pont &lt; 100;\n}</pre><label class="mezo">Teszteld egy számmal: <input type="number" value="50"></label> <button type="button" class="kicsi">Teszt</button><p class="abra-ki" aria-live="polite">Van benne egy hiba. Melyik számmal bukik ki?</p>`;
  let db = 0; $(el, 'button').onclick = () => { const v = $(el, 'input').value; if (v === '') return; const n = +v, kap = n >= 0 && n < 100, kell = n >= 0 && n <= 100; db++; $(el, '.abra-ki').innerHTML = kap === kell ? `${n}: <b class="jo">${kap ? 'érvényes' : 'érvénytelen'}</b>, ez helyes. Próbálj a határokhoz közelebbit!` : `<b class="rossz">Megvan, ${db}. próbára!</b> A 100 érvényes lenne, de a kód elutasítja, mert &lt; áll &lt;= helyett. Ezért tesztelünk határértékeket.`; };
}
};
})();
