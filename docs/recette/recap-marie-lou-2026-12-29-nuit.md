# Récapitulatif pour Marie-Lou — corrections après test (29/12/2026)

Tout est **en ligne** (déploiement réussi). Vérifié dans un navigateur, sur ordinateur et sur téléphone, en vues RH, manager et collaborateur. Règles RG-GTA-232 à 239, décision D-716.

| # | Retour | Résultat |
|---|---|---|
| 1 | Bandeau et titre | Bandeau lavande « Temps et absences » + une ligne de contexte, sans pastille ; le nombre reste sur l'onglet « À valider » ; titre aussi dans la barre du haut |
| 2, 3 | Une demande = une ligne | Avatar rond, nom en gras, détail « • Absence · Congés payés · 5 → 9 janvier · 4 j · solde après 6,3 j » ; sans bordure ni ombre ; bouton indigo + lien gris à droite (ordinateur) ou sous le texte (téléphone) |
| 4 | L'équipe | Avatar, nom, régime et soldes en texte gris |
| 5 | Gestion | « Règles » devient « Gestion » : Régularisations, Délégations, Compteurs et règles |
| 6 | Phrase retirée | « Le type d'absence n'apparaît jamais ici » supprimée |
| 7 | Aller à une date | Entrée valide ; « Date invalide » disparaît dès que la date est bonne ; sélecteur en français |
| 8 | Envoi d'une absence | Compteurs « disponibles » ; « 2 j réservés sur 10 j. Débités à la validation. » (non vu à l'écran : pas de demande CP en attente dans la démo) |
| 9 | Solde au | Les chiffres changent avec la date ; sinon la page dit que le solde reste celui du fichier |
| 10 | Feuille de temps | Total prévu affiché dès l'ouverture |
| 11 | Téléphone manager | « Ouvrir la fiche » n'est plus sous le bouton de Jules |
| 12 | Repos du forfait | Déjà calculé par personne ; 9 j partout car tous les cadres sont à 218 j ; le calcul est expliqué en haut de « L'équipe » |
| 13 | CSV | **Non modifié** (48 tests de l'import en dépendent). À la place, un script `supabase/demo/ajustements-demo.sql` remet le manager et les soldes de Sophie, les régimes et les accords de démo après un réimport |

**Tes validations appliquées :** « manager inactif » affiché au RH et destinataire indiqué au collaborateur ; mention « compteur réglé par le RH, sans acquisition légale » ; accords des cadres marqués « démo », avec le cadre 1020 laissé non coché pour montrer l'alerte.

**À savoir**
- Un réimport du CSV remet Camille MEYER comme manager de Sophie tant que le script de démo n'est pas rejoué.
- 4 692 tests automatiques sur 4 697 passent ; les 5 échecs existaient avant (annulation d'absence, dépôt de candidature, 2 tests d'accueil, une couleur du module C).
- Pas de pointage, de badgeur ni d'export de prépaie ; les autres modules ne sont pas touchés.
- Gel de l'application le **10/01/2027 à 23 h 59**.
