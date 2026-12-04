/*
 * Pointage Équipe — branchement du socle 2.0
 * ------------------------------------------------------------------
 * Ajoute sans toucher au fonctionnement du logiciel : barre d'état, recherche universelle (Ctrl+K)
 * sur les écrans, base commune des clients et chantiers, assistant commun (Ctrl+I), notifications,
 * profils, code de verrouillage, Réglages communs (Ctrl+,), aide (F1), raccourcis (Ctrl+/),
 * statistiques d'usage et rapports de plantage.
 * Le logiciel garde ses propres sauvegardes, son Ctrl+Z et son thème.
 */
(function () {
  'use strict';
  var S = window.Socle;
  if (!S) return;
  S.init({logiciel: "Pointage Équipe", version: "1.1.0", suite: 'chantier', cles: [], depot: 'didail84/pointage-chantier',
    recharger: function () { location.reload(); }});
  var RETIRER = ["Ctrl+Maj+D"];
  S.raccourcis = S.raccourcis.filter(function (r) { return RETIRER.indexOf(r.combo) < 0; });
  S.ui.installer({barre: true});
  /* La barre d'état du socle prend 30 px en bas : la page du logiciel s'arrête au-dessus */
  var st = document.createElement('style');
  st.textContent = 'html.sc-avec-barre,html.sc-avec-barre body{height:100%}html.sc-avec-barre body{box-sizing:border-box}' +
    /* téléphone : barre allégée */
    '.sc-barre .sc-profil-nom,.sc-barre .sc-enreg{display:none}' + /* un téléphone par chef d’équipe ; les fiches sont dans la base du téléphone */
    '@media (max-width:600px){.sc-barre{gap:.6em;padding-left:10px}.sc-barre .sc-version,.sc-barre .sc-etat-reseau,.sc-barre .sc-b-rech kbd,.sc-barre .sc-b-ia{display:none}.sc-barre .sc-b-rech{font-size:0}.sc-barre .sc-b-rech::before{content:"🔍";font-size:14px}}';
  document.head.appendChild(st);
  /* Recherche Ctrl+K : les écrans du logiciel */
  var NAV = "button.tab[data-tab]";
  S.recherche.source('Écrans', function () {
    return Array.prototype.slice.call(document.querySelectorAll(NAV)).filter(function (b) { return b.textContent.trim(); }).map(function (b) {
      var t = b.textContent.replace(/\s+/g, ' ').trim();
      return {titre: t, sous: 'Aller à l’écran', ouvrir: function () { b.click(); S.usage.noter('ecran:' + t); }};
    });
  });
  S.aide.page({titre: 'Nouveautés du socle commun', texte: 'Ctrl+K cherche dans les écrans et la base commune (clients, chantiers partagés avec les autres logiciels). Ctrl+, ouvre les Réglages communs : profils, code de verrouillage, taille du texte, contraste, lecture à voix haute, statistiques, mode démo. Ctrl+/ affiche tous les raccourcis. Le bouton 🔔 regroupe les notifications.'});
})();
