/* Banc d'essai des calculs du Pointage chantier — « node tests/banc-calculs.js ».
   Les fonctions sont prises telles quelles dans app/index.html (aucune copie), sans charger l'interface.
   A : journées calculées à la main (comme l'ancienne feuille Excel) ; B : double calcul ; C : cohérence.
   Un seul cas faux = code de sortie 1. POINTAGE_FAUX=1 fausse un cas exprès. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'app', 'index.html'), 'utf8');
function extraire(nom) {
  const i = src.indexOf('function ' + nom + '(');
  if (i < 0) throw new Error('fonction introuvable : ' + nom);
  let j = src.indexOf('{', src.indexOf(')', i)), n = 0;
  for (; j < src.length; j++) { if (src[j] === '{') n++; else if (src[j] === '}' && --n === 0) break; }
  return src.slice(i, j + 1);
}
function ligneConst(nom) { const i = src.indexOf('const ' + nom + '='); if (i < 0) throw new Error('constante introuvable : ' + nom); return src.slice(i, src.indexOf(';\n', i) + 1); }
const code = ['pad', 'ymd', 'parseD', 'lundiDe', 'addDays', 'dow', 'hm', 'fmtH', 'DEF_T', 'INT_TYPES', 'DEF_PARAMS', 'P'].map(ligneConst).join('\n') + '\n' +
  ['isoWeek', 'legacyT', 'tCalc', 'pT', 'personMin', 'personTrajet', 'personSupp', 'blocMin', 'computeRecap', 'autoIntemp', 'distKm'].map(extraire).join('\n');
const ctx = {console}; vm.createContext(ctx);
vm.runInContext(`var S={config:{params:{}},pOver:null};\n${code}\nthis.F={tCalc,personMin,computeRecap,autoIntemp,isoWeek,lundiDe,fmtH,distKm,legacyT,DEF_T,S:()=>S};`, ctx);
const F = ctx.F, FAUX = process.env.POINTAGE_FAUX === '1';
let ok = 0, ko = 0; const echecs = [];
function cas(g, nom, obtenu, attendu, tol) {
  const bon = typeof attendu === 'number' ? Math.abs(obtenu - attendu) <= (tol ?? 1e-9) : JSON.stringify(obtenu) === JSON.stringify(attendu);
  if (bon) ok++; else { ko++; echecs.push(`${g} ${nom}`); }
  console.log(`  ${bon ? '✔' : '✘'} ${g} ${nom}${bon ? '' : ` — obtenu ${JSON.stringify(obtenu)}, attendu ${JSON.stringify(attendu)}`}`);
}
const jour = (o) => Object.assign({}, F.DEF_T, o);

console.log('A. Journées calculées à la main');
/* Journée type : locaux 6h15 → 6h45 (30 min), trajet 6h45 → 7h30 (45 min), chantier 7h30 → 12h00 (4h30)
   et 12h30 → 15h30 (3h00), trajet 15h30 → 16h15 (45 min), locaux 16h15 → 16h30 (15 min).
   Travail = 30 + 270 + 180 + 15 = 495 min = 8h15 ; trajet 1h30 ; franchise 1h15 par trajet → pas de supplément. */
let c = F.tCalc(jour());
cas('A1', 'Journée type : travail 8h15', F.fmtH(c.work), FAUX ? '8h00' : '8h15');
cas('A2', 'Journée type : chantier 7h30, trajet 1h30, supplément 0', [c.chantier, c.trajet, c.supp], [450, 90, 0]);
c = F.tCalc(jour({dl: '06:00', ac: '07:30', dc: '16:00', al2: '17:40'}));
cas('A3', 'Trajets de 1h30 et 1h40 : supplément 15 + 25 = 40 min', c.supp, 40);
cas('A4', 'Sans pause saisie : 7h00 → 12h00 = 5h00 de chantier', F.tCalc({ac: '07:00', dc: '12:00'}).chantier, 300);
cas('A5', 'Départ avant la pause (11h00) : 7h30 → 11h00 = 3h30, pause non retirée', F.tCalc(jour({dc: '11:00'})).chantier, 210);
cas('A6', 'Durée confirmée 7,5 h : prime sur les horaires', F.tCalc(jour({conf: '7.5'})).chantier, 450);
cas('A7', 'Chargement / déchargement 0,5 h : + 30 min de travail', F.tCalc(jour({charg: '0.5'})).work, 525);
cas('A8', 'Ancienne saisie (début 7h00, fin 16h00, pause 60 min) : 8h00', F.tCalc(F.legacyT({debut: '07:00', fin: '16:00', pause: 60})).chantier, 480);
cas('A9', 'Heure mal saisie (« 7h30 ») ignorée, pas de calcul faux', F.tCalc({ac: '7h30', dc: '12:00'}).chantier, 0);
/* Intempéries (convention BTP) : arrêt à 10h00, fin prévue 15h30, pause 12h00 – 12h30 → 5h30 − 0h30 = 5h00 perdues */
const b = {t: jour(), intemp: {type: 'Arrêt à partir d\'une heure', heure: '10:00'}};
F.autoIntemp(b);
cas('A10', 'Arrêt intempéries à 10h00 : 5 h perdues', b.intemp.heures, 5);
const b2 = {t: jour(), intemp: {type: 'Arrêt journée entière'}}, b3 = {t: jour(), intemp: {type: 'Arrêt demi-journée'}};
F.autoIntemp(b2); F.autoIntemp(b3);
cas('A11', 'Journée entière = 35 h / 5 = 7 h ; demi-journée 3,5 h', [b2.intemp.heures, b3.intemp.heures], [7, 3.5]);
/* Semaine ISO (norme ISO 8601) */
cas('A12', 'Semaines ISO : 1/01/2026 → 1 ; 28/12/2026 → 53 ; 1/01/2027 → 53 ; 30/12/2024 → 1', ['2026-01-01', '2026-12-28', '2027-01-01', '2024-12-30'].map(F.isoWeek), [1, 53, 53, 1]);
cas('A13', 'Lundi de la semaine du vendredi 4/12/2026 : 30/11/2026', F.lundiDe('2026-12-04'), '2026-11-30');

console.log('\nB. Double calcul');
/* heures supplémentaires (Code du travail L3121-36) : de la 36e à la 43e heure +25 %, au-delà +50 %. Semaine de 5 × 9 h = 45 h */
const pers = (nom, t, extra) => Object.assign({nom, t}, extra || {});
const docs = ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'].map((d, i) => ({id: 'd' + i, date: d, blocs: [{nom: 'Phyto Saignon', code: 'A12', equipe: [pers('Paul', {ac: '07:00', pd: '12:00', pf: '13:00', dc: '17:00'}, {panier: true}), pers('Léa', jour())]}]}));
const R = F.computeRecap(docs), paul = R.per.find((r) => r.nom === 'Paul'), lea = R.per.find((r) => r.nom === 'Léa');
const h25 = Math.max(0, Math.min(45, 43) - 35), h50 = Math.max(0, 45 - 43);
cas('B1', 'Paul 45 h : 8 h à 25 %', paul.sup25 / 60, h25);
cas('B2', 'Paul 45 h : 2 h à 50 %', paul.sup50 / 60, h50);
cas('B3', 'Léa 5 × 8h15 = 41h15 : 6h15 à 25 %, rien à 50 %', [paul && lea.sup25 / 60, lea.sup50], [41.25 - 35, 0]);
cas('B4', 'Paniers de Paul : 5', paul.paniers.size, 5);
cas('B5', 'Heures du chantier = somme des personnes', R.chs[0].min, paul.min + lea.min);
cas('B6', 'Total équipe = 45 h + 41h15', (paul.min + lea.min) / 60, 86.25);
/* distance dépôt → chantier : haversine du logiciel comparée à la loi des cosinus */
const a = {lat: 43.8764, lng: 5.3983}, z = {lat: 43.9493, lng: 4.8055}, r = Math.PI / 180;
const cosLaw = 6371 * Math.acos(Math.sin(a.lat * r) * Math.sin(z.lat * r) + Math.cos(a.lat * r) * Math.cos(z.lat * r) * Math.cos((z.lng - a.lng) * r));
cas('B7', `Apt → Avignon à vol d’oiseau : ${cosLaw.toFixed(1)} km`, F.distKm(a, z), cosLaw, 1e-6);

console.log('\nC. Cohérence');
const docs2 = docs.concat([{id: 'x', date: '2026-12-02', blocs: [{nom: 'Bassin Lourmarin', equipe: [pers('Paul', jour())]}]}]);
cas('C1', 'Paul saisi deux fois le même jour : doublon signalé', F.computeRecap(docs2).doublons, [['Paul', '2026-12-02']]);
F.S().config.params = {franchise: 30};
cas('C2', 'Franchise réglée à 30 min : trajets de 45 min → 2 × 15 min de supplément', F.tCalc(jour()).supp, 30);
F.S().config.params = {};
cas('C3', 'Fin avant le début : aucune heure négative', F.tCalc({ac: '16:00', dc: '08:00'}).chantier, 0);
cas('C4', 'Affichage des heures : 0h, 7h05, 10h30', [F.fmtH(0), F.fmtH(425), F.fmtH(630)], ['0h', '7h05', '10h30']);

const res = {logiciel: 'Pointage chantier', date: new Date().toISOString(), ok: ko === 0, justes: ok, faux: ko, echecs};
fs.writeFileSync(path.join(__dirname, '..', 'controle-calculs.json'), JSON.stringify(res, null, 1));
console.log(`\n${ko ? '❌' : '✅'} Banc des calculs du Pointage : ${ok} cas justes, ${ko} faux`);
process.exit(ko ? 1 : 0);
