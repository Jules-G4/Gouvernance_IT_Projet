# Maquette : « Aide à la lecture » (People Insights), bloc du tableau de bord RH

> **ux-ui, 20/11/2026.** Étape 3 du circuit. Règles : `docs/regles/people-insights.md` (RG-PIN-01 à 15, toutes « Proposées »). Jetons et composants : `refonte-graphique.md`, `design-system.md`, `tableau-de-bord-rh.md`. Tutoiement. Aucune règle nouvelle. À valider par l'équipe avant tout code.

## 1. Emplacement et ouverture (RG-PIN-02, 03)

- Bloc **sous les 6 cartes** de « Où en est l'entreprise ? », en **Vue RH uniquement** (absent du DOM sinon, pas de bloc grisé). Ni page, ni menu, ni 7e carte.
- Titre du bloc = bouton de dépliage (`<button aria-expanded aria-controls>`), **fermé par défaut**, rien de mémorisé : au rechargement, il se referme. Chiffres demandés au serveur **à l'ouverture seulement**.
- Fermé, une seule ligne : « Aide à la lecture » + chevron + texte « Ancienneté, absentéisme par service, rotation sur 12 mois » (M-PIN-01).
- **Phrase obligatoire, visible sans clic**, placée **dans l'en-tête du bloc, donc aussi fermé** : « **Aide à la lecture, pas une décision.** Ces chiffres décrivent des groupes, jamais une personne. » (M-PIN-02, RG-PIN-11).
- Ouvert, sous la phrase : « 66 personnes prises en compte (freelances non comptés). » (M-PIN-03) puis la bulle de Jules, puis les 3 indicateurs.

## 2. Disposition

```
BUREAU 13" (>= 1024)                 TABLETTE (768-1023)        390 px
[v] Aide à la lecture                 idem, 2 colonnes :         1 colonne, pile :
Aide à la lecture, pas une décision.  [1 Ancienneté][2 Absent.]  1, 2, 3
66 personnes prises en compte (...)   [3 Rotation pleine larg.]  libellé au-dessus,
(J) bulle de Jules                                               barre + valeur dessous
+-----------+-----------+-----------+
| 1 Ancien. | 2 Absent. | 3 Rotation|   (3 colonnes, hauteur égale)
+-----------+-----------+-----------+
```

Style : fond blanc, bordure `--jules-bordure-carte`, une seule teinte indigo pour les barres (contraste >= 3:1 sur la piste `surface-2`), texte >= 4,5:1, **aucune couleur d'alerte** (ni rouge, ni orange, ni vert), **aucune flèche de tendance**, aucun classement par valeur. Aucun bouton d'action, aucun lien nominatif.

## 3. Contenu des 3 indicateurs (valeurs : jeu du 15/12/2026, RG-PIN-15)

**Chaque indicateur** : titre, bouton « i » (44 px) pour la définition, chiffre principal en texte (Bricolage 32 px, `tabular-nums`), liste de barres. Les barres sont une **liste `<ul>`** : libellé à gauche, barre pleine sur piste, **valeur en texte à droite**. Un résumé écrit précède chaque liste (lecteur d'écran). L'information n'est jamais portée par la couleur seule.

| # | Indicateur | Chiffre principal | Barres (libellé · valeur) | ID |
|---|---|---|---|---|
| 1 | **Ancienneté** | « 10,5 ans » + « d'ancienneté moyenne » | Moins de 5 ans · 15 · 22,7 % ; 5 à moins de 10 ans · 20 · 30,3 % ; 10 à moins de 15 ans · 16 · 24,2 % ; 15 ans et plus · 15 · 22,7 % (ordre des tranches figé, tranche à 0 non affichée) | M-PIN-10 |
| 2 | **Jours d'absence pour 100 jours ouvrés** (par service, mois en cours) | Pas de chiffre global (déjà dans la carte « Absences ») | Une ligne par service : « DIR (5) · 0,0 », « IT (12) · 0,0 », etc. ; tri alphabétique, « Autres (effectifs réduits) (5) » en dernier | M-PIN-20 |
| 3 | **Rotation sur 12 mois (toutes fins de contrat)** | « 1,5 % » | Trois nombres en texte : « Entrées : 0 · Sorties : 1 · Effectif moyen : 66,5 » ; période : « du 16/12/2025 au 15/12/2026 » | M-PIN-30 |

- Pour l'indicateur 2, la barre est proportionnelle à la valeur du service sur une échelle commune ; à 0,0, la barre est vide et la valeur « 0,0 » reste écrite (0 réel, différent de « Non applicable »).
- « Autres (effectifs réduits) » : barre **hachurée** + libellé + valeur (motif, pas une autre couleur). Le détail des services regroupés n'est jamais affiché.
- Aucun mot « Maladie », « risque », « alerte », « surveiller », « probable », « bon », « mauvais » à l'écran.

**Infobulles de définition** (bouton « i », ouvrable au clavier avec Entrée ou Espace, fermable avec Échap, texte lisible sans survol) :

| ID | Texte |
|---|---|
| M-PIN-11 | Ancienneté : « Temps écoulé depuis la date d'embauche, en mois complets. Les freelances ne sont pas comptés. » |
| M-PIN-21 | Absence : « Jours d'absence validés depuis le 1er du mois, pour 100 jours ouvrés de l'équipe. Tous types d'absence confondus. Même calcul que la carte « Absences ». » |
| M-PIN-22 | Regroupement : « Pour protéger les personnes, les groupes de moins de 5 personnes sont regroupés. » |
| M-PIN-31 | Rotation : « Fins de contrat des 12 derniers mois, divisées par l'effectif moyen. Toute fin de contrat compte (CDD, stage, alternance, CDI). Aucun motif de départ n'est connu. » |

## 4. États (chaque indicateur est indépendant)

| État | Rendu | ID |
|---|---|---|
| **Chargement** (après ouverture) | 3 squelettes neutres avec leur titre, `aria-busy="true"` ; chaque indicateur se remplit dès sa réponse | M-PIN-40 |
| **Vide** (avant import) | « Aucune donnée. » (non bloquant) | M-PIN-41 |
| **Indisponible (isolé)** | Dans l'indicateur concerné, icône triangle + texte : « Cet indicateur est momentanément indisponible. » + bouton tertiaire « Réessayer » ; les deux autres restent affichés | M-PIN-42 |
| **Effectif réduit** | Ligne « Autres (effectifs réduits) » hachurée + infobulle M-PIN-22 | M-PIN-43 |
| **Total inférieur à 5** | À la place des barres : « Effectif trop réduit pour être détaillé. » | M-PIN-44 |
| **Non applicable** | « Non applicable » à la place du chiffre + « Pas assez de jours ou de personnes pour calculer. » (ex. rotation si effectif moyen < 5, absence le 02/01/2027) | M-PIN-45 |
| **Refus** (autre rôle ou vue) | Aucune présence du bloc ; appel direct : « Oups, cette page n'est pas pour toi. » | M-PIN-90 |

## 5. Bulle de Jules (une phrase au plus, règle fixe, sans IA)

Avatar 32 px, `role="status"` lu à l'ouverture seulement, aucune animation sous `prefers-reduced-motion`. Première condition vraie ; jamais de nom, de type d'absence ni de chiffre ; aucun jugement.

| Priorité | Condition | Phrase | ID |
|---|---|---|---|
| 1 | Un indicateur est indisponible | « Un indicateur n'a pas pu se charger : tu peux réessayer. » | M-PIN-50 |
| 2 | « Autres (effectifs réduits) » affiché | « Les petits groupes sont regroupés pour protéger les personnes. » | M-PIN-51 |
| 3 | Sinon | « Ces chiffres décrivent des groupes : lis-les avec le contexte que tu connais. » | M-PIN-52 |

## 6. Accessibilité

Bloc = région `<section aria-labelledby>`. Ordre de tabulation : bouton de dépliage, puis (ouvert) boutons « i » et « Réessayer ». Focus visible 2 px indigo ; cibles >= 44 px ; zoom 200 % sans défilement horizontal ; états annoncés en texte (icône + mot). À 390 px : libellé de barre au-dessus, barre et valeur dessous, aucun défilement horizontal.

## 7. Questions pour l'équipe

1. **Phrase d'aide à la lecture visible bloc fermé** (§1) : je l'ai placée dans l'en-tête pour qu'elle ne dépende jamais d'un clic. Accord ?
2. **Barres de l'absentéisme** : échelle commune et valeurs à 0,0 (barres vides) : garder, ou n'afficher que les valeurs en texte ?
3. **Bulle de Jules** : 3 phrases fixes ; sinon la supprimer, le bloc fonctionne sans.

**Pour le développeur.** Réutiliser `Carte`, `Banniere`, `EtatVide`, les barres CSS du tableau de bord RH ; aucun calcul dans le navigateur ; requête serveur uniquement à l'ouverture ; aucune couleur ni rayon en dur.

---

## 8. Adaptations D-108 (21/11/2026)

> **En cas de contradiction avec les §1 à 7, cette section prime** (D-108 et avis RGPD `docs/rgpd/people-insights.md`). Les identifiants M-PIN-xx sont conservés ; seul ce qui change est dit ici.

| ID | Avant (§3 à 5) | Maintenant |
|---|---|---|
| M-PIN-20 | « DIR (5) · 0,0 », « IT (12) · 0,0 »... une ligne par service, « Autres (5) » | **Plus aucun effectif.** Lignes « **IT** · 0,0 », « **LOG** · 0,0 », « **VENTES** · 0,0 », « **Autres (effectifs réduits)** · 0,0 ». Seuil de **10** : DIR, MKT, RH, COMPTA, ACHAT et JUR n'apparaissent jamais seuls. |
| M-PIN-22 | « les groupes de moins de 5 personnes sont regroupés » | Infobulle de l'absentéisme : « ... les **services de moins de 10 personnes** sont regroupés. » ; infobulle de l'ancienneté : « Les groupes de moins de 5 personnes sont regroupés. » (le seuil de 5 reste celui de l'ancienneté). |
| M-PIN-30 | Chiffre « 1,5 % » et « Entrées : 0 · Sorties : 1 · Effectif moyen : 66,5 » | **Aucun taux ni effectif moyen sous 5 sorties.** Période (« Du 16/12/2025 au 15/12/2026 »), puis deux lignes : « Entrées : 0 » et « **Moins de 5 sorties sur la période, non détaillé.** ». À 1 à 4 entrées : « Moins de 5 entrées sur la période, non détaillé. ». **À 0 ou à 5 et plus** des deux côtés : chiffre « 7,8 % », « Entrées : 0 », « Sorties : 5 », « Effectif moyen : 64,5 ». |
| M-PIN-31 | Définition de la rotation | Ajoute : « Sous 5 entrées ou sorties, le nombre et le taux ne sont pas affichés. » |
| M-PIN-45 | « Non applicable » (rotation, absence le 02/01/2027) | **Absentéisme : « Non applicable »** aussi quand aucun service n'atteint 10 et que le total est sous 10 ; rotation : si l'effectif moyen est sous 5. |
| M-PIN-44 | Ancienneté : « Effectif trop réduit pour être détaillé. » | Inchangé (seuil de 5). |
| M-PIN-03 | « 66 personnes prises en compte (freelances non comptés). » | Inchangé : le nombre vient de l'ancienneté (somme des tranches), **jamais** de l'absentéisme. |
| M-PIN-50 à 52 | Trois phrases fixes | Inchangées. La phrase 2 se déclenche quand « Autres (effectifs réduits) » est affiché dans l'**absentéisme ou les tranches**. |
| M-PIN-91 | (nouveau) Limite de débit | « Réessaie dans un instant. » à la place de l'indicateur (10 appels par minute, 3 par ouverture ; compteur commun avec le tableau de bord RH). Aucun chiffre. |

**Choix de protection supplémentaire (à valider)** : l'effectif moyen et le taux de rotation ne sont affichés que si **les entrées ET les sorties** valent 0 ou 5 et plus. Raison : avec 1 à 4 entrées masquées, l'effectif moyen (E0 + E1) ÷ 2, rapproché des « 66 personnes » de l'ancienneté, ferait retrouver le nombre d'entrées. Cela va au-delà de la lettre de RG-PIN-08 point 8 (qui ne parle que des sorties) dans le sens de la minimisation.

**Démonstration (RG-PIN-15)** : sans absence saisie, les 4 lignes affichent 0,0 ; la démonstration d'une absence se fait sur **IT, LOG ou VENTES**, jamais sur RH (regroupée dans « Autres »).
