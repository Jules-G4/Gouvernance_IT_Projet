# Maquette — Alignement strict sur le CDC (D-129 à D-135)

> Skill ux-ui, 29/11/2026. **Aucun nouvel écran.** Seuls des libellés, un filtre et un badge changent. Tutoiement conservé (`messages-tutoiement.md`).

## 1. Maladie (RG-GTA-143)

| Où | Avant | Après |
|---|---|---|
| Poser un congé, type Maladie : encart | « Envoyé au service RH. Ton manager verra seulement « Absent(e) ». » | « Envoyé à {Prénom NOM} ({rôle}). Il ou elle verra le type « Maladie » pour traiter ta demande. Pense à envoyer ton arrêt de travail au service RH sous 48 heures et n'écris aucune information médicale dans le commentaire. » |
| Bouton d'envoi | « Envoyer au service RH » | « Envoyer à {Prénom NOM} » (comme les autres types) |
| « Demandes à valider » (valideur) | Maladie absente (chez le RH désigné) | Ligne « Maladie » avec les boutons **Valider** / **Refuser** |
| Bouton « Prendre en compte » | Présent | **Supprimé** : « Valider » |
| Badge « Prise en compte » | Présent | **Supprimé** : « Validée » |
| Fenêtre de refus | Inchangée (motif obligatoire, liste) | Inchangée, aussi pour la Maladie |
| « Qui est absent ? », agenda, `.ics`, exports | « Absent(e) » | Inchangé |

Message serveur si un non-valideur tente la décision : « Cette demande n'est pas à toi de la traiter. » (message existant).

## 2. Équipe du manager (RG-GTA-142, RG-ENT-30)

- Tableau de bord manager : le sélecteur « Mes équipes / Toute ma ligne hiérarchique » est **retiré** ; le titre du bloc devient « Mon équipe ». L'export « Jours d'absence du mois » perd la mention de périmètre.
- Liste « Équipe », recherche, « Mon équipe » (Entretiens), Talents : mêmes écrans, moins de lignes.
- Fiche hors équipe : page `AccesRefuse` existante (« Oups, cette page n'est pas pour toi. »).
- Jules : les réponses « dans ta ligne » deviennent « dans ton équipe ».

## 3. Import strict (RG-GTA-145, 146)

| Cas | Message |
|---|---|
| Fichier à point-virgule | « Import refusé : je ne trouve pas les colonnes obligatoires. Le fichier doit être séparé par des virgules (format attendu au §4 du cahier des charges). Enregistre-le en « CSV UTF-8 (délimité par des virgules) » puis réessaie. » |
| Date JJ/MM/AAAA (rapport) | Ligne · Colonne · Valeur « 01/10/2007 » · Raison « Format attendu : AAAA-MM-JJ » · Conséquence « Ligne non importée » |
| Synthèse du rapport | La tuile « Conversions automatiques » ne compte plus les dates ni le séparateur (encodage seul). |
| Aide « Format attendu » de l'écran d'import | Retirer les mentions « point-virgule accepté » et « JJ/MM/AAAA converti ». |

## 4. Campagnes (RG-ENT-27, 28, 29)

- Création d'une campagne de type **parcours professionnel**, sous le choix de la population : phrase d'information (pas de clic) « {N} collaborateurs de cette population ont un entretien de parcours dû. »
- Suivi d'une campagne de parcours : colonne / badge **« Dû »** (texte + infobulle avec le motif : « 1re année (avant le JJ/MM/AAAA) », « dernier entretien le JJ/MM/AAAA », « aucun entretien de parcours enregistré ») ; case à cocher de filtre **« Dus seulement »**. L'information n'est pas portée par la seule couleur.
- Plus de mention « Freelances et stagiaires ne sont pas évalués » dans l'aide de création.

## 5. Onboarding et offre (RG-REC-52, 53)

- Checklist vue par le RH_ADMIN : cases désactivées, mention « Cochée par le manager rattaché ».
- Formulaire d'offre : champ « Date de publication » (prérempli avec aujourd'hui) à côté de « Date de clôture » ; erreur : « La date de publication doit précéder la date de clôture. »

## 6. Sélecteurs stables pour qa-e2e

Boutons « Valider », « Refuser », « Envoyer à … » ; titre « Mon équipe » ; case « Dus seulement » ; badge texte « Dû » ; message « Import refusé : je ne trouve pas les colonnes obligatoires ».
