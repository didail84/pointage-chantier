# Pointage Équipe — fiche projet

Suite **Chantier**. Dépôt : `didail84/pointage-chantier`.

## État au 4 décembre 2026

- Version : **1.1.0** (première version numérotée ; la page livrée par Didier est le premier envoi).
- Ce que fait le logiciel : Pointage des heures de l’équipe sur chantier, en remplacement du formulaire Google.
- Technique : page HTML seule (`index.html` à la racine, à publier ou à ouvrir sur le téléphone ; source dans `app/index.html`), fiches enregistrées dans la base du téléphone (IndexedDB).

## Reste à faire

- Banc d’essai des calculs d’heures (heures sup, paniers, trajets) : aujourd’hui GitHub vérifie le socle et que la page est à jour.
- Après une modification de `app/index.html` : `python3 tools/integrer-socle.py`.
- Lien avec Devis Global (heures réelles pour la rentabilité).

## Historique

- 2026-12-21 — **installateurs 1.3.0** : application de bureau (dossier `bureau/`, Electron) fabriquée par GitHub à chaque version : Windows (.exe), Mac Intel et puce Apple (.dmg), Linux (.AppImage et .deb), jointes à la release.

- 2026-12-12 — **1.3.0** : socle 3.3.0 « Partager » (envoyer par WhatsApp ou mail avec PDF de l’écran, contacts communs, impression avec en-tête et mention ©, numérisation scanner / caméra / photo en PDF, documents et photos par dossier).

- 2026-12-11 — **1.2.1** : mention « © DIDIER BELTRAN — Toute reproduction et modification du logiciel est interdite. » en bas de la fenêtre (socle 3.2.0) ; licence tous droits réservés.
- 2026-12-05 — **1.2.0** : socle 3.0.0 « Le Carrefour » (réglages communs, registre et lancement des logiciels, Ctrl+Maj+K, rangement de la fenêtre, panneaux redimensionnables, dispositions, mode chantier, presse-papiers chantier, envois entre logiciels, Quoi de neuf, Prochainement, Mon idée, astuces, santé).

- 2026-12-04 — banc d'essai des calculs `tests/banc-calculs.js` (24 cas, fonctions prises telles quelles dans app/index.html) : journée type comme la feuille Excel (8h15), franchise de trajet, sans pause, départ avant la pause, durée confirmée, chargement, anciennes saisies, intempéries (CIBTP), semaines ISO ; heures supplémentaires 25 % / 50 % refaites à part, paniers, total chantier, distance dépôt ; doublons, heures négatives impossibles.

- 2026-12-04 — **1.1.0** : socle 2.0 recopié dans la page (un seul fichier) : barre allégée sur téléphone, Ctrl+K sur les onglets, notifications, Réglages communs (taille du texte, contraste, lecture à voix haute), rapports de plantage.

- 2026-12-04 : première mise en ligne du code sur GitHub.
