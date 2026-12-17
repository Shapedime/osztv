// Témák: név, világ (0 Frontend, 1 Backend, 2 IT-alapok, 3 Fejlesztés és tesztelés), becsült súly a 300 pontból
window.VILAGOK = [
  { nev: 'Frontend', pont: 90, szin: 'kek' }, { nev: 'Backend', pont: 90, szin: 'piros' },
  { nev: 'IT-alapok', pont: 60, szin: 'zold' }, { nev: 'Fejlesztés és tesztelés', pont: 60, szin: 'sarga' } ];
window.TEMAK = {
  html: { nev: 'HTML', v: 0, s: 22 }, css: { nev: 'CSS', v: 0, s: 22 }, bootstrap: { nev: 'Bootstrap', v: 0, s: 10 },
  js1: { nev: 'JavaScript alapok', v: 0, s: 16 }, js2: { nev: 'Tömbök, DOM, aszinkron', v: 0, s: 20 },
  sql1: { nev: 'SQL-lekérdezések', v: 1, s: 24 }, sql2: { nev: 'SQL haladó', v: 1, s: 21 },
  http: { nev: 'HTTP és REST', v: 1, s: 23 }, arch: { nev: 'Backend felépítés', v: 1, s: 22 },
  hw: { nev: 'Hardver', v: 2, s: 25 }, parancs: { nev: 'Rendszer és parancsok', v: 2, s: 10 },
  halo: { nev: 'Hálózat', v: 2, s: 13 }, halo2: { nev: 'Hálózat mélyebben (régi sorok, kiegészítő)', v: 2, s: 0 }, bizt: { nev: 'Biztonság és felhő', v: 2, s: 12 },
  git: { nev: 'Git', v: 3, s: 26 }, agilis: { nev: 'Agilis és projekt', v: 3, s: 12 }, teszt: { nev: 'Tesztelés', v: 3, s: 22 },
  algo: { nev: 'Algoritmusok (kiegészítő)', v: 3, s: 0 } };

// Naptár. tip: felmero | tanul | konnyu | piheno | proba | hibak | gyenge | si | utolso | verseny
// kihivas: villam | hiba | kiir | par | fonok:<id> | szabad
window.TERV = [
  { d: '2026-12-14', tip: 'felmero', cim: 'Szintfelmérő' },
  { d: '2026-12-15', tip: 'tanul', cim: 'HTML', lecke: 'html', temak: ['html'], kihivas: 'villam' },
  { d: '2026-12-16', tip: 'tanul', cim: 'SQL 1', lecke: 'sql1', temak: ['sql1'], kihivas: 'hiba' },
  { d: '2026-12-17', tip: 'tanul', cim: 'Linux- és Windows-parancsok', lecke: 'parancs', temak: ['parancs'], kihivas: 'par' },
  { d: '2026-12-18', tip: 'tanul', cim: 'Git 1', lecke: 'git1', temak: ['git'], kihivas: 'par' },
  { d: '2026-12-19', tip: 'tanul', cim: 'CSS', lecke: 'css', temak: ['css'], kihivas: 'fonok:htmlcss' },
  { d: '2026-12-20', tip: 'konnyu', cim: 'Ismétlés a hibákból', kihivas: 'szabad' },
  { d: '2026-12-21', tip: 'tanul', cim: 'JavaScript 1', lecke: 'js1', temak: ['js1'], kihivas: 'kiir' },
  { d: '2026-12-22', tip: 'tanul', cim: 'SQL 2', lecke: 'sql2', temak: ['sql2'], kihivas: 'fonok:sql' },
  { d: '2026-12-23', tip: 'tanul', cim: 'Hálózat', lecke: 'halo', temak: ['halo'], kihivas: 'villam' },
  { d: '2026-12-24', tip: 'piheno', cim: 'Pihenő' },
  { d: '2026-12-25', tip: 'piheno', cim: 'Pihenő' },
  { d: '2026-12-26', tip: 'konnyu', cim: 'Könnyű nap', kihivas: 'kiir' },
  { d: '2026-12-27', tip: 'tanul', cim: 'JavaScript 2', lecke: 'js2', temak: ['js2'], kihivas: 'fonok:js' },
  { d: '2026-12-28', tip: 'proba', cim: '1. próba: 2024-es sor', ev: 2024 },
  { d: '2026-12-29', tip: 'hibak', cim: 'A próba hibái, majd HTTP és REST', lecke: 'http', temak: ['http'], kihivas: 'par' },
  { d: '2026-12-30', tip: 'tanul', cim: 'Tesztelés', lecke: 'teszt', temak: ['teszt'], kihivas: 'fonok:teszt' },
  { d: '2026-12-31', tip: 'piheno', cim: 'Pihenő' },
  { d: '2027-01-01', tip: 'piheno', cim: 'Pihenő' },
  { d: '2027-01-02', tip: 'tanul', cim: 'Backend felépítés', lecke: 'arch', temak: ['arch'], kihivas: 'hiba' },
  { d: '2027-01-03', tip: 'proba', cim: '2. próba: 2025-ös sor', ev: 2025, cel: 165 },
  { d: '2027-01-04', tip: 'hibak', cim: 'A 2. próba hibái', kihivas: 'szabad' },
  { d: '2027-01-05', tip: 'tanul', cim: 'Bootstrap és reszponzív oldal', lecke: 'bootstrap', temak: ['bootstrap', 'css'], kihivas: 'villam', cserelheto: 1 },
  { d: '2027-01-06', tip: 'tanul', cim: 'Hardver, felhő, támadások', lecke: 'hw', temak: ['hw', 'bizt'], kihivas: 'fonok:it', cserelheto: 1 },
  { d: '2027-01-07', tip: 'tanul', cim: 'Git 2, Scrum, Kanban', lecke: 'git2', temak: ['git', 'agilis'], kihivas: 'fonok:git', cserelheto: 1 },
  { d: '2027-01-08', tip: 'gyenge', cim: 'Tartaléknap: a két leggyengébb téma', kihivas: 'szabad' },
  { d: '2027-01-09', tip: 'konnyu', cim: 'Vegyes ismétlés', kihivas: 'fonok:maraton', db: 20 },
  { d: '2027-01-10', tip: 'proba', cim: 'Főpróba: 2026-os sor', ev: 2026, cel: 200 },
  { d: '2027-01-11', tip: 'hibak', cim: 'A főpróba hibái' },
  { d: '2027-01-12', tip: 'gyenge', cim: 'A két leggyengébb téma', kihivas: 'villam' },
  { d: '2027-01-13', tip: 'konnyu', cim: 'Utolsó kör síelés előtt', kihivas: 'villam', db: 15 },
  { d: '2027-01-14', tip: 'si', cim: 'Síelés' }, { d: '2027-01-15', tip: 'si', cim: 'Síelés' },
  { d: '2027-01-16', tip: 'si', cim: 'Síelés' }, { d: '2027-01-17', tip: 'si', cim: 'Síelés' },
  { d: '2027-01-18', tip: 'utolso', cim: 'Utolsó átnézés', temak: ['http', 'parancs', 'git'], kihivas: 'par' },
  { d: '2027-01-19', tip: 'verseny', cim: 'Verseny' }
];
