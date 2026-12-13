// Hibavadász: melyik sor hibás? (hiba: a sor indexe)
window.HIBAK = [
  { t: 'sql1', c: 'Azokat keressük, akiknek nincs telefonszámuk.', s: ['SELECT nev', 'FROM vevo', 'WHERE telefon = NULL', 'ORDER BY nev;'], hiba: 2, jo: 'WHERE telefon IS NULL', m: 'A NULL semmivel sem egyenlő, csak IS NULL-lal vizsgálható.' },
  { t: 'sql2', c: 'Melyik osztályban van 30-nál több diák?', s: ['SELECT osztaly, COUNT(*)', 'FROM diak', 'WHERE COUNT(*) > 30', 'GROUP BY osztaly;'], hiba: 2, jo: 'HAVING COUNT(*) > 30   (a GROUP BY után)', m: 'Összesített értékre a HAVING szűr, a csoportosítás után.' },
  { t: 'sql1', c: 'Az első és a második helyezett kell.', s: ['SELECT nev, helyezes', 'FROM verseny', 'WHERE helyezes = 1 OR 2', 'ORDER BY helyezes;'], hiba: 2, jo: 'WHERE helyezes IN (1, 2)', m: 'Az OR mindkét oldalán teljes feltételnek kell állnia.' },
  { t: 'sql2', c: 'Új oszlopot adunk a táblához.', s: ['CREATE TABLE auto (id INT, tipus VARCHAR(50));', 'UPDATE TABLE auto ADD szin VARCHAR(20);', "INSERT INTO auto VALUES (1, 'Golf', 'kék');"], hiba: 1, jo: 'ALTER TABLE auto ADD szin VARCHAR(20);', m: 'Az UPDATE adatot módosít, a szerkezetet az ALTER.' },
  { t: 'sql1', c: 'Anna életkorát javítjuk.', s: ['SELECT * FROM diak;', 'UPDATE diak SET kor = 18;', "SELECT * FROM diak WHERE nev = 'Anna';"], hiba: 1, jo: "UPDATE diak SET kor = 18 WHERE nev = 'Anna';", m: 'WHERE nélkül mindenki 18 éves lesz.' },
  { t: 'js2', c: 'Kattintásra fusson le a mentés.', s: ['const gomb = document.getElementById("mentes");', 'function ment() { alert("Kész"); }', 'gomb.addEventListener("click", ment());'], hiba: 2, jo: 'gomb.addEventListener("click", ment);', m: 'A zárójel azonnal meghívja a függvényt.' },
  { t: 'js2', c: 'A cim azonosítójú elem szövegét írjuk át.', s: ['// <h1 id="cim">Régi</h1>', 'const cim = document.getElementById("#cim");', 'cim.textContent = "Új";'], hiba: 1, jo: 'document.getElementById("cim")', m: 'A getElementById nem kér kettőskeresztet. A querySelector igen.' },
  { t: 'js1', c: 'Növeljük a számlálót.', s: ['const szamlalo = 0;', 'for (let i = 0; i < 5; i++) {', '  szamlalo = szamlalo + 1;', '}', 'console.log(szamlalo);'], hiba: 0, jo: 'let szamlalo = 0;', m: 'A const nem kaphat új értéket, ezért TypeError lenne.' },
  { t: 'js1', c: 'Köszöntés sablonszöveggel.', s: ['const nev = "Bence";', 'const uzenet = "Szia, ${nev}!";', 'console.log(uzenet);'], hiba: 1, jo: 'const uzenet = `Szia, ${nev}!`;', m: 'A ${ } csak fordított aposztrófok között működik.' },
  { t: 'js2', c: 'Adatot kérünk a szervertől.', s: ['async function tolt() {', '  const valasz = await fetch("/adatok");', '  const adat = valasz.json();', '  console.log(adat.length);', '}'], hiba: 2, jo: 'const adat = await valasz.json();', m: 'A json() is Promise-t ad, meg kell várni.' },
  { t: 'js1', c: 'Írjuk ki a tömb minden elemét.', s: ['const t = [4, 8, 15];', 'for (let i = 0; i <= t.length; i++) {', '  console.log(t[i]);', '}'], hiba: 1, jo: 'i < t.length', m: 'Az utolsó index length - 1. A <= miatt a végén undefined is kiíródna.' },
  { t: 'html', c: 'Ugrás az árakhoz.', s: ['<a href="arak">Áraink</a>', '<p>Szöveg</p>', '<h2 id="arak">Árak</h2>'], hiba: 0, jo: '<a href="#arak">Áraink</a>', m: 'Kettőskereszt nélkül egy arak nevű fájlt keresne.' },
  { t: 'html', c: 'Táblázat fejléccel.', s: ['<table>', '  <tr><thead>Név</thead><thead>Pont</thead></tr>', '  <tr><td>Anna</td><td>182</td></tr>', '</table>'], hiba: 1, jo: '<tr><th>Név</th><th>Pont</th></tr>', m: 'Egy fejléccella th. A thead a teljes fejlécrész, abban vannak a sorok.' },
  { t: 'html', c: 'Űrlap, amely elküldi az adatot.', s: ['<form action="/kuld" method="post">', '  <input type="text" name="nev">', '  <button type="button">Küldés</button>', '</form>'], hiba: 2, jo: '<button type="submit">', m: 'A type="button" nem küldi el az űrlapot.' },
  { t: 'css', c: 'A fejlec azonosítójú elemet formázzuk.', s: ['/* <div id="fejlec">...</div> */', '.fejlec {', '  height: 80px;', '  font-style: italic;', '}'], hiba: 1, jo: '#fejlec {', m: 'A pont osztályt jelöl, az azonosítóhoz # kell.' },
  { t: 'css', c: 'Hivatkozás aláhúzás nélkül, kék színnel.', s: ['a {', '  font-color: blue;', '  text-decoration: none;', '}'], hiba: 1, jo: 'color: blue;', m: 'font-color nevű tulajdonság nincs.' },
  { t: 'git', c: 'Töltsük fel a módosítást.', s: ['git add index.html', 'git push', 'git commit -m "Új címsor"'], hiba: 1, jo: 'Előbb a commit, utána a push', m: 'A push a commitokat tölti fel. Amit még nem rögzítettél, azt nem viszi.' },
  { t: 'http', c: 'REST-végpontok tervezése.', s: ['GET /konyvek', 'POST /konyvek', 'GET /konyvek/torles/5', 'PUT /konyvek/5'], hiba: 2, jo: 'DELETE /konyvek/5', m: 'A műveletet a metódus mondja meg, nem az URL.' },
  { t: 'arch', c: 'Bejelentkezés adatbázisból.', s: ['string nev = keres["nev"];', 'string sql = "SELECT * FROM user WHERE nev = \'" + nev + "\'";', 'var eredmeny = db.Futtat(sql);'], hiba: 1, jo: '"... WHERE nev = @nev", paraméterként átadva', m: 'Az összefűzött bemenetbe SQL-kód is kerülhet: ez az SQL injection.' },
  { t: 'arch', c: 'Beállítások egy szerveren.', s: ['const port = process.env.PORT;', 'const jelszo = "Titkos123";', 'const db = kapcsolodas(jelszo);'], hiba: 1, jo: 'const jelszo = process.env.DB_JELSZO;', m: 'A jelszó a kódból a Git-előzményekbe is bekerül.' }
];

// Mit ír ki? (kérdésként fut, a jó válasz indexe: j)
window.KIIRAS = [
  { t: 'js1', k: 'console.log("5" + 3);', v: ['53', '8', 'NaN', 'Hiba'], j: 0, m: 'Szöveg és szám között a + összefűz.' },
  { t: 'js1', k: 'console.log("5" - 3);', v: ['2', '53', 'NaN', 'Hiba'], j: 0, m: 'Kivonásnál a szöveg számmá alakul.' },
  { t: 'js1', k: 'console.log(5 === "5");', v: ['false', 'true', 'undefined', 'Hiba'], j: 0, m: 'A típus különbözik.' },
  { t: 'js1', k: 'let a = 5;\na += 3;\na++;\nconsole.log(a);', v: ['9', '8', '53', '6'], j: 0, m: '5 + 3 = 8, majd eggyel nő.' },
  { t: 'js1', k: 'console.log(17 % 5);', v: ['2', '3', '3.4', '85'], j: 0, m: '17 = 3 · 5 + 2, a maradék 2.' },
  { t: 'js1', k: 'let x;\nconsole.log(x);', v: ['undefined', 'null', '0', 'Hiba'], j: 0, m: 'Érték nélkül undefined.' },
  { t: 'js1', k: 'if (true) { let y = 1; }\nconsole.log(typeof y);', v: ['undefined', 'number', '1', 'let'], j: 0, m: 'A let csak a blokkban él. A typeof nem dob hibát, szövegként "undefined"-et ad.' },
  { t: 'js1', k: 'const dupla = x => x * 2;\nconsole.log(dupla(4) + 1);', v: ['9', '8', '10', '41'], j: 0, m: '4 · 2 + 1.' },
  { t: 'js1', k: 'for (let i = 0; i < 3; i++) {\n  console.log(i);\n}', v: ['0 1 2', '1 2 3', '0 1 2 3', '1 2'], j: 0, m: '0-tól indul, és 3-nál már nem lép be.' },
  { t: 'js2', k: 'const t = [1, 2, 3];\nt.unshift(0);\nconsole.log(t);', v: ['[0, 1, 2, 3]', '[1, 2, 3, 0]', '[2, 3]', '[1, 2, 3]'], j: 0, m: 'Az unshift az elejére szúr be.' },
  { t: 'js2', k: 'const t = [3, 6, 9];\nconsole.log(t.shift(), t.length);', v: ['3 2', '9 2', '3 3', '9 3'], j: 0, m: 'A shift kiveszi és visszaadja az elsőt, marad 2 elem.' },
  { t: 'js2', k: 'const t = [1, 2, 3, 4];\nconsole.log(t.filter(x => x % 2 === 0));', v: ['[2, 4]', '[1, 3]', '2', 'true'], j: 0, m: 'A páros elemek maradnak.' },
  { t: 'js2', k: 'const t = [1, 2, 3];\nconst u = t.map(x => x * x);\nconsole.log(t, u);', v: ['[1, 2, 3] [1, 4, 9]', '[1, 4, 9] [1, 4, 9]', '[1, 4, 9] undefined', '[1, 2, 3] 14'], j: 0, m: 'A map nem bántja az eredetit.' },
  { t: 'js2', k: 'const auto = { tipus: "Golf", ev: 2020 };\nfor (const k in auto) console.log(k);', v: ['tipus ev', 'Golf 2020', '0 1', 'Hiba'], j: 0, m: 'A for...in a kulcsokat adja.' },
  { t: 'js2', k: 'for (const b of ["x", "y"]) console.log(b);', v: ['x y', '0 1', 'x: 0 y: 1', 'Hiba'], j: 0, m: 'A for...of az értékeket adja.' },
  { t: 'js2', k: 'console.log([10, 9, 1].sort());', v: ['[1, 10, 9]', '[1, 9, 10]', '[10, 9, 1]', 'Hiba'], j: 0, m: 'A sort alapból szövegként rendez! Számokhoz: sort((a, b) => a - b).' },
  { t: 'js2', k: 'console.log(/^[A-Z]{2}[0-9]+$/.test("AB12"));', v: ['true', 'false', 'AB12', '12'], j: 0, m: 'Két nagybetű, utána legalább egy számjegy.' },
  { t: 'js2', k: 'console.log("A");\nsetTimeout(() => console.log("B"), 0);\nconsole.log("C");', v: ['A C B', 'A B C', 'B A C', 'A C'], j: 0, m: 'Az időzített függvény a sorban lévő kód után fut, 0 ms esetén is.' },
  { t: 'algo', k: 'int x = 7;\nConsole.WriteLine(x / 2);      // C#', v: ['3', '3.5', '4', '1'], j: 0, m: 'Két egész osztása egész: a tört rész elvész.' },
  { t: 'algo', k: 'int s = 0;\nfor (int i = 1; i <= 4; i++) s += i;\nConsole.WriteLine(s);', v: ['10', '4', '6', '24'], j: 0, m: '1 + 2 + 3 + 4.' },
  { t: 'algo', k: 'int i = 10;\ndo { i++; } while (i < 5);\nConsole.WriteLine(i);', v: ['11', '10', '5', 'Semmit'], j: 0, m: 'A hátultesztelős ciklus egyszer mindig lefut.' },
  { t: 'algo', k: 'int F(int n) { return n <= 1 ? 1 : n * F(n - 1); }\nConsole.WriteLine(F(5));', v: ['120', '15', '25', '24'], j: 0, m: 'Faktoriális: 5 · 4 · 3 · 2 · 1.' }
];

// Párosító
window.PAROSITO = [
  { c: 'Linux-parancsok', t: 'parancs', p: [['ls', 'listázás'], ['cat', 'fájl tartalma'], ['rm', 'törlés'], ['mv', 'átnevezés'], ['pwd', 'hol vagyok?'], ['mkdir', 'új mappa']] },
  { c: 'Windows és Linux', t: 'parancs', p: [['dir', 'ls'], ['copy', 'cp'], ['del', 'rm'], ['ren', 'mv'], ['type', 'cat'], ['ipconfig', 'ip a']] },
  { c: 'Státuszkódok', t: 'http', p: [['200', 'rendben'], ['201', 'létrejött'], ['304', 'nem változott'], ['401', 'nem azonosítottad magad'], ['403', 'nincs jogod'], ['404', 'nem található'], ['500', 'szerverhiba']] },
  { c: 'CRUD és HTTP', t: 'http', p: [['létrehozás', 'POST'], ['olvasás', 'GET'], ['teljes csere', 'PUT'], ['részleges módosítás', 'PATCH'], ['törlés', 'DELETE']] },
  { c: 'Portok', t: 'halo', p: [['21', 'FTP'], ['22', 'SSH'], ['25', 'SMTP'], ['53', 'DNS'], ['80', 'HTTP'], ['443', 'HTTPS']] },
  { c: 'Git', t: 'git', p: [['init', 'új repó'], ['clone', 'első letöltés'], ['add', 'előkészítés'], ['commit', 'rögzítés helyben'], ['push', 'feltöltés'], ['pull', 'frissítés letöltése'], ['merge', 'ágak egyesítése']] },
  { c: 'Git haladó', t: 'git', p: [['fork', 'saját másolat GitHubon'], ['pull request', 'beolvasztási kérés'], ['rebase', 'előzmények átültetése'], ['stash', 'félretett módosítás'], ['revert', 'visszavonás új committal']] },
  { c: 'Tömbmetódusok', t: 'js2', p: [['push', 'végére tesz'], ['pop', 'végéről vesz el'], ['unshift', 'elejére tesz'], ['shift', 'elejéről vesz el'], ['map', 'mindet átalakítja'], ['filter', 'válogat']] },
  { c: 'CSS-szelektorok', t: 'css', p: [['.menu', 'osztály'], ['#menu', 'azonosító'], ['nav a', 'bárhol belül'], ['nav > a', 'közvetlen gyerek'], ['a:hover', 'egér alatt']] },
  { c: 'Bootstrap töréspontok', t: 'bootstrap', p: [['sm', '576px'], ['md', '768px'], ['lg', '992px'], ['xl', '1200px'], ['xxl', '1400px']] },
  { c: 'Scrum', t: 'agilis', p: [['Product Owner', 'backlog sorrendje'], ['Scrum Master', 'akadályok elhárítása'], ['Daily', 'napi egyeztetés'], ['Review', 'termékbemutató'], ['Retrospektív', 'csapatmunka javítása']] },
  { c: 'Tesztek', t: 'teszt', p: [['egységteszt', 'egy metódus'], ['integrációs', 'részek együtt'], ['regressziós', 'régi funkciók újra'], ['terheléses', 'sok felhasználó'], ['átvételi', 'a megrendelő dönt'], ['statikus', 'futtatás nélkül']] },
  { c: 'SQL', t: 'sql1', p: [['DISTINCT', 'ismétlődés nélkül'], ['LIMIT', 'sorok száma'], ['ORDER BY', 'sorrend'], ['CONCAT', 'összefűzés'], ['COUNT', 'darab'], ['AVG', 'átlag']] },
  { c: 'Felhő és biztonság', t: 'bizt', p: [['IaaS', 'bérelt gép'], ['PaaS', 'kész platform'], ['SaaS', 'kész program'], ['VPN', 'titkosított alagút'], ['IDS', 'behatolást jelez'], ['phishing', 'adathalászat']] }
];

// Főellenségek: témák, név, amit mondanak
window.FONOKOK = {
  htmlcss: { nev: 'Div Szörny', cim: 'HTML és CSS', temak: ['html', 'css'], vilag: 0, szov: 'Minden div! Szemantikáról nem hallottam.' },
  js: { nev: 'Undefined Jeti', cim: 'JavaScript', temak: ['js1', 'js2'], vilag: 0, szov: '"5" + 3 az 53. Ki mondta, hogy logikus vagyok?' },
  sql: { nev: 'DROP TABLE Dömötör', cim: 'SQL', temak: ['sql1', 'sql2'], vilag: 1, szov: 'WHERE? Azt sosem írok.' },
  backend: { nev: 'Ötszázas Úr', cim: 'HTTP és backend', temak: ['http', 'arch'], vilag: 1, szov: 'Belső hiba történt. Mindig.' },
  it: { nev: 'Kék Halál', cim: 'IT-alapok', temak: ['hw', 'parancs', 'halo', 'bizt'], vilag: 2, szov: 'Próbáltad már ki- és bekapcsolni?' },
  git: { nev: 'Konfliktus Kapitány', cim: 'Git és agilis', temak: ['git', 'agilis'], vilag: 3, szov: 'Az én változatom marad!' },
  teszt: { nev: 'Bug Bandita', cim: 'Tesztelés', temak: ['teszt'], vilag: 3, szov: 'Nálam lefutott.' },
  maraton: { nev: 'A Versenybizottság', cim: 'Főellenség-maraton', temak: ['html', 'css', 'js1', 'js2', 'bootstrap', 'sql1', 'sql2', 'http', 'arch', 'hw', 'parancs', 'halo', 'bizt', 'git', 'agilis', 'teszt'], vilag: 4, szov: 'Húsz kérdés. Négy élet. Jó szerencsét!', db: 20, elet: 4 }
};
