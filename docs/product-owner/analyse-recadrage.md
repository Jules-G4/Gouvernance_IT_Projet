# Analyse du recadrage de l'équipe — Product Owner (19/11/2026)

> Auteur : agent **product-owner**. Source : `docs/product-owner/demandes-recadrage-2026-11-19.md` (points 4 à 9).
> **Aucun code n'est écrit.** Chaque ligne ci-dessous est une proposition : l'équipe arbitre, l'orchestrateur consigne dans `docs/decisions.md`.
> Méthode : pour chaque point, j'ai vérifié le code (`src/`), `docs/decisions.md` (D-001 à D-078) et les maquettes/règles avant de répondre « déjà corrigé ». Les nombres de clics sont comptés d'après le code et les maquettes, **pas mesurés en ligne** (à confirmer par testeur-qa).
> Efforts (développeur = agent IA) : **S** = moins d'une demi-journée ; **M** = 1 à 2 jours ; **L** = plus. Toute correction passe ensuite par le circuit (CLAUDE.md §7) : rh-metier / rgpd-securite / ux-ui selon le cas, puis validation de l'équipe.

---

## 1. Tableau de synthèse (23 points)

| # | Point demandé | Déjà corrigé ? | Verdict PO | Effort | Conflit avec une décision validée ? |
|---|---|---|---|---|---|
| 4.1 | Supprimer le texte « Une vue ne te donne jamais plus de droits… » | **Non** (`libelles.ts` l. 751, affiché dans `SelecteurVue.tsx`) | À faire | S | Mineur (M-VUE-12, D-062) |
| 4.2 | Barre latérale réductible / agrandissable / repliable | **Non** | À simplifier (2 états, pas de largeur libre) | S à M | Non |
| 4.3 | Réorganiser le menu (Collaborateurs, Import, Suivi) | **Partiellement** (D-052 points 4 et 5) | À fusionner (3 propositions §3) | S à M | Léger (barre du bas, QJ-04) |
| 4.4 | Pas d'onglet Agenda ; widget sur l'accueil ; synchro Google plus tard | **Non** | À simplifier (retirer du menu, widget léger, synchro repoussée) | M | **Oui** : D-075, D-076 Q6/Q8, D-078 (D-5), D-048, D-044 |
| 5.1 | Conseils de Jules hors de la barre latérale | **Non** (`JulesSidebarTip` dans `Coquille.tsx`) | À faire | M | **Oui** : D-042, D-075 (H), D-076 Q9, D-078 |
| 5.2 | Roadmap : « Poser une question à Jules » | **Oui** (`docs/roadmap.md` l. 7) | À repousser (déjà noté) | — | Non |
| 6.1 | Commentaire facultatif impossible à refermer | **Non** (bug confirmé, `FormulairePose.tsx` l. 240-247) | À faire | S | Non |
| 6.2 | Reformuler « La RH risque de refuser » | **Non** (« Elle risque d'être refusée », `messages.ts` l. 63) | À faire | S | Mineur (messages validés) |
| 6.3 | Valideur : « Prénom Nom + Rôle » | **Non** (prénom du manager seulement ; « le service RH » sinon) | À simplifier (voir question) | M | **Oui** : QM-02, D-051, RG-GTA-72/81 |
| 6.4 | « Envoyé à Marie Dupont (RH référente) » | **Non** | À fusionner avec 6.3 | M (inclus 6.3) | **Oui** : QM-02, D-051 |
| 6.5 | Délégations dans « Gestion des absences » | **Non** (rubrique « Administration », `navigation.ts`) | À faire | S | Léger (maquette absences, D-023/D-030) |
| 6.6 | Une personne RH pose son congé depuis la vue Collaborateur | **Non** (rien n'empêche de poser en vue RH) | À faire | M | Complète RG-GTA-98 / D-062 / D-075 ; règle serveur nouvelle |
| 7.1 | Recherche par identifiant, nom, prénom, poste, e-mail ; partielle ; sans n° de ligne | **Partiellement** (D-052 point 1 ; listes et accueil) | À abandonner pour le rapport d'import | S (si oui) | **Oui** : D-055, D-026 |
| 7.2 | Avertissements corrigeables par les RH | **Oui, codé** (commit 7e3205b ; `corriger/[anomalieId]`) ; recette non faite | Déjà fait : à expliquer et à recetter | S (clarifier) | Non |
| 7.3 | Supprimer « Dernier rapport » | **Oui** (D-052 point 2 ; plus dans `ImportClient.tsx`) | — | — | Non |
| 7.4 | Aide au format : titre en question + tableau « Donnée / Format / Exemple » | **Partiellement** (titre et tableau faits ; colonnes « Colonne / Obligatoire ? / Format / Exemple ») | À simplifier | S | Non |
| 7.5 | Fusionner historiques / rejets / incohérences | **Oui** (D-052 point 4 ; `suivi-imports/page.tsx` à 3 onglets) | Suite (tiroir) à repousser | — | Non |
| 8.1 | Fusionner « Moi » et le profil nom + rôle | **Oui** (D-052 point 5 ; plus d'entrée « Moi » dans `navigation.ts`) | Option : supprimer la page `/moi` (menu déroulant) | S | Léger (rgpd §14) |
| 8.2 | Recherche d'un collaborateur depuis l'accueil (RH, manager) | **Oui pour l'accueil**, partiellement pour « profil + dossier + poste » | Garder tel quel | — | **Oui** si on rouvre D-057 / D-060 |
| 8.3 | Tableaux : colonnes masquables, redimensionnables | **Oui** (D-052 point 8 ; `TableauInteractif.tsx`) | Garder ; stop | — | Non |
| 8.4 | Export Excel **et CSV** sur tous les grands tableaux | **Partiellement** (Excel oui, commit 98013d1 ; CSV non ; liste de tableaux fermée) | CSV : à faire en option ; « tous » : à abandonner | S à M | **Oui** : RG-GTA-104, D-067, D-059 |
| 8.5 | Typographie de « Valeur en cause » | **Oui** (D-052 point 7 ; `.valeurCode`) | — | — | Non |
| 9 | Nouveau slogan | **Partiellement** (slogan fait, affiché seulement sur la connexion) ; **non** sur l'accueil | À faire (3 propositions §2, fiche 9) | S | Non (charte §1 déjà remplacée, D-052) |

**Bilan** : 7 « oui » (5.2, 7.2, 7.3, 7.5, 8.1, 8.3, 8.5), 6 « partiellement » (4.3, 7.1, 7.4, 8.2, 8.4, 9), 10 « non » (4.1, 4.2, 4.4, 5.1, 6.1 à 6.6).

> Réserve importante : 7.2 (corrections), 8.3 (tableaux) et 8.4 (export) sont **codés mais sans procès-verbal de recette** dans `docs/recette/` (seuls existent l'import ronde 1, la recherche/liste/fiche et les absences). Ils ne sont donc pas « terminés » au sens de CLAUDE.md §8.

---

## 2. Fiches par point

### 4.1 — Supprimer « Une vue ne te donne jamais plus de droits… »
1. **Déjà corrigé ?** Non. Le texte est `VUE.aide` (`src/lib/libelles.ts` l. 751), affiché dans le menu du sélecteur de vue (`SelecteurVue.tsx` l. 100). Il vient de la maquette validée en D-062 (M-VUE-12).
2. **Verdict** : à faire. C'est une explication technique que personne n'a demandée ; elle n'ajoute aucun droit ni n'en retire.
3. **Correction** : retirer la phrase. Garder les explications courtes par vue (M-VUE-13 : « Toute l'entreprise… », « Ton équipe… »), plus utiles.
4. **Effort** : S.
5. **Risques / conflits** : mineur. La règle « la vue plafonne les droits » (RG-GTA-98) reste appliquée côté serveur ; seul le texte disparaît. Mettre à jour M-VUE-12 dans la maquette et le test de libellé.
6. **Question** : retirer seulement cette phrase (A, recommandé) ou aussi les explications par vue (B) ?

### 4.2 — Barre latérale réduire / agrandir / replier
1. **Déjà corrigé ?** Non (aucun redimensionnement dans `Coquille.tsx` ni `coquille.module.css`).
2. **Verdict** : à simplifier. Une largeur libre à la souris est du confort coûteux (poignée, clavier, mobile). Deux états suffisent : **étendue** (libellés) et **repliée** (icônes seules). Les icônes existent déjà (`IconeNav`).
3. **Correction** : bouton « Replier / Déplier » en bas de la barre ; état mémorisé dans le navigateur seulement (même principe que D-060 pour les largeurs de colonnes) ; ordinateur seulement (la barre du bas du téléphone ne change pas).
4. **Effort** : S (deux états) ; M si largeur libre avec poignée accessible au clavier.
5. **Risques** : aucun conflit avec une décision. Pastilles (compteurs) à garder lisibles en mode icônes. Priorité basse avant le 15/12.
6. **Question** : A deux états (recommandé) / B largeur libre + repli / C abandonner.

### 4.3 — Réorganisation du menu (Collaborateurs, Import, Suivi)
1. **Déjà corrigé ?** Partiellement. D-052 a déjà fusionné historique des imports, historique des rejets et incohérences en **une page à onglets** « Suivi des imports », et supprimé l'entrée « Moi ». Reste dans le menu RH : Collaborateurs, Import, Suivi, (Délégation). Remarque : l'énoncé dit « Suivi des collaborateurs » ; je comprends « Suivi des imports » (c'est le seul « suivi » du menu) — à confirmer.
2. **Verdict** : à fusionner. Trois entrées de nature voisine (données du personnel) pour un seul métier.
3. **Correction** : trois propositions de menu (avantages / inconvénients) au §3 ci-dessous.
4. **Effort** : S (proposition 3) à M (proposition 2) ; M à L (proposition 1).
5. **Risques** : la barre du bas du téléphone (QJ-04, D-042) et la page « Administration » (`/administration`, accessible par l'entrée « Admin » du téléphone) sont à refaire selon la proposition. Les droits ne changent pas (RH_ADMIN en vue RH, contrôlé par chaque page).
6. **Question** : voir §3 (recommandation : proposition 2).

### 4.4 — Agenda : pas d'onglet, widget sur l'accueil, synchro Google plus tard
1. **Déjà corrigé ?** Non. « Agenda » est dans la barre latérale et la barre du bas (`navigation.ts`) ; la page `/agenda` (A-09) existe ; le tableau de bord manager affiche déjà « Qui est absent ».
2. **Verdict** : à simplifier. Le CDC (§5) n'exige **aucun** agenda pour le socle GTA (le calendrier cité au §8 concerne les entretiens du module C). La page peut rester, mais **sans entrée de menu** : on y accède par un widget « Cette semaine » sur l'accueil et le lien « Voir l'agenda ». Synchro Google : **repoussée** (hors périmètre avant le 10/01).
3. **Correction** : (a) retirer « Agenda » des deux menus ; (b) widget « Cette semaine » sur l'accueil (mes prochaines absences validées + pour manager/RH l'équipe de la semaine, mêmes données et mêmes filtres que `/agenda`, « Absent(e) » partout) ; (c) lien « Voir tout l'agenda » vers `/agenda` ; (d) bouton « Ajouter à mon agenda » (.ics, D-048) inchangé ; (e) synchro Google : ligne de roadmap.
4. **Effort** : S pour retirer du menu ; M avec le widget (nouveau bloc, filtres serveur, maquette, tests).
5. **Conflits explicites** :
   - **D-075** : « Pas de bloc agenda sur l'accueil (la page Agenda existe) » → le widget contredit cette décision (à lever par l'équipe).
   - **D-076 Q6/Q8 et D-078** : « lien Mon agenda » et raccourci « Mon agenda » ; D-078 point 5 retire le raccourci sur téléphone **parce que la barre du bas le contient** : sans entrée « Agenda » dans la barre du bas, ce raisonnement tombe.
   - **Barre du bas du collaborateur** : elle n'aurait plus que 2 entrées (Accueil, Congés), ce qui est pauvre (charte : 4 entrées). Arbitrage nécessaire (laisser 2 entrées, ou rendre un accès « Profil » sur la barre).
   - **D-048 / D-044 / Q-13** : la synchro automatique est écartée (niveau 1 = fichier .ics, sans connexion à Google). « Future synchronisation » = nouvelle décision plus tard, avec rgpd-securite (OAuth = hors délai).
6. **Question** : A retirer l'entrée de menu et ajouter le widget (recommandé) / B retirer l'entrée seulement, sans widget pour le 15/12 / C garder l'Agenda dans le menu.

### 5.1 — Conseils de Jules hors de la barre latérale
1. **Déjà corrigé ?** Non. `Coquille.tsx` affiche `JulesSidebarTip` sur presque toutes les pages (fonction `astucePour`). En revanche Jules est **déjà** dans les cartes, écrans vides et confirmations (`JulesState`, `JulesHero`, `RappelsJules`, toasts).
2. **Verdict** : à faire. La barre latérale doit rester une navigation.
3. **Correction** : supprimer la carte de la barre latérale ; les conseils spécifiques à une page deviennent le texte de l'écran vide ou de la confirmation correspondante (déjà le cas pour la plupart) ; **une seule astuce du jour** (D-075 H) devient une petite carte dans la page d'accueil (sans grand Jules supplémentaire : « un seul grand Jules » reste la règle).
4. **Effort** : M (suppression + déplacement de l'astuce du jour + mise à jour des maquettes A-01 et des tests).
5. **Conflits explicites** : **D-042** (plan de refonte : `JulesSidebarTip` est un composant validé) ; **D-075 (H), D-076 Q9, D-078** : l'astuce du jour est spécifiée comme « carte de la barre latérale, ordinateur seulement » (maquette A-01, bloc 6) ; sa nouvelle place change une maquette validée. Aucune règle métier ni aucun droit ne change.
6. **Question** : A astuce du jour sur l'accueil, plus rien dans la barre (recommandé) / B plus d'astuces du tout (Jules seulement dans les écrans vides et confirmations) / C statu quo.

### 5.2 — Roadmap : « Poser une question à Jules » (chatbot sans IA)
1. **Déjà corrigé ?** Oui : `docs/roadmap.md` l. 7, « Noté, pas de développement ».
2. **Verdict** : à repousser (déjà noté). Ne pas commencer avant le gel. Cohérent avec D-043 (IA) : un chatbot « sans IA » reste à spécifier (questions fréquentes, base de réponses validée par rh-metier).
3-6. Rien à faire ; pas de question.

### 6.1 — Commentaire facultatif qui ne se referme pas
1. **Déjà corrigé ?** Non. Bug confirmé : `commentaireOuvert` passe à `true` au clic, et aucun bouton ne le remet à `false` (sauf passage en Maladie).
2. **Verdict** : à faire (bug).
3. **Correction** : supprimer l'état « replié » : la zone de commentaire (2 lignes) est toujours visible, titre « Commentaire (facultatif) » ; −1 clic et plus de bug. Alternative : conserver le lien et ajouter « Masquer le commentaire » (le texte saisi reste conservé).
4. **Effort** : S.
5. **Risques** : maquette A-02 (D-051) prévoyait le lien discret ; changement mineur. Toujours **aucun commentaire pour une Maladie** (QR-26).
6. **Question** : A zone toujours visible (recommandé) / B bouton « Masquer ».

### 6.2 — Message « La RH risque de refuser »
1. **Déjà corrigé ?** Non. Le texte exact n'existe pas, mais le message d'alerte de solde dit « Elle risque d'être refusée » (`src/lib/absences/messages.ts` l. 63) ; il est du même ton.
2. **Verdict** : à faire. Le message doit informer sur le solde, pas anticiper une décision.
3. **Correction proposée** : « Attention : ton solde CP prévisionnel (X j) est inférieur à la durée demandée (Y j). Tu peux l'envoyer quand même : ta demande sera étudiée avec ton solde à la date de validation. Tu peux aussi réduire la période ou choisir un autre type. » (libellé final : ux-ui, dans le lot de messages au tutoiement). Rechercher aussi les autres textes de même ton (`ecrans.ts`, maquettes).
4. **Effort** : S.
5. **Risques** : les règles « alerte à la saisie, blocage à la validation » (QA, D-051) ne changent pas. Le lot de messages au tutoiement (QJ-01) reste à valider séparément : y intégrer ce libellé.
6. **Question** : valider le libellé proposé (A) ou en demander un autre à ux-ui (B).

### 6.3 — Personne qui valide : « Prénom Nom + Rôle »
1. **Déjà corrigé ?** Non. Aujourd'hui (`services.ts` `libelleValideur`) : un **manager** est nommé (prénom, parfois prénom + nom) ; dès que la demande va au **RH** (Maladie, collaborateur sans manager actif, repli) on affiche « le service RH » sans nom, par décision explicite.
2. **Verdict** : à simplifier. L'intention (savoir à qui on s'adresse) est bonne ; le mot « Rôle » est ambigu : **poste** (`intitule_poste`, ex. « Responsable formation ») ou **rôle applicatif** (Manager, RH) ? L'exemple « Thomas Martin Manager Commercial » est un poste.
3. **Correction** : un format unique « Prénom NOM » + mention courte. Trois options en question. Le valideur affiché doit rester celui **réellement affecté à l'instant** (RG-GTA-81 : jamais figé ; délégation comprise).
4. **Effort** : M (une douzaine de libellés dans `ecrans.ts`, `services.ts`, tests, recette ; plus la validation rgpd).
5. **Conflits explicites** : **QM-02 (D-051)** : « afficher “le service RH” sans nommer la personne » ; commentaire du code : « jamais le nom de la personne (QM-02) ». Afficher un **intitulé de poste** à un collaborateur est une donnée de plus visible (D-006 : un collaborateur ne voit que sa fiche) : avis de rgpd-securite requis. Cas Maladie : le nom de la personne RH ne révèle rien au manager (il ne voit que « Absent(e) »), mais à vérifier partout où le libellé est partagé.
6. **Question** : A « Prénom NOM + intitulé de poste » partout / B « Prénom NOM + libellé générique (Manager, RH référente) » (recommandé : aucune donnée de plus que le nom) / C statu quo (QM-02).

### 6.4 — « Envoyé à Marie Dupont (RH référente) »
1. **Déjà corrigé ?** Non (« Envoyer au service RH », `ecrans.ts` l. 155, 175).
2. **Verdict** : à fusionner avec 6.3 : même arbitrage, même mécanisme (table des RH désignés RG-GTA-73 ; repli).
3. **Correction** : « C'est envoyé à Marie DUPONT (RH référente) ! » ; en cas de repli (plusieurs RH possibles) afficher « au service RH » (on ne peut pas nommer une personne unique) ; pour une délégation, nommer le délégataire en vigueur.
4. **Effort** : inclus dans 6.3.
5. **Conflits** : QM-02 et D-051 (voir 6.3). Les noms de démonstration doivent rester ceux du fichier fictif.
6. **Question** : une seule, celle de 6.3.

### 6.5 — Délégations dans « Gestion des absences »
1. **Déjà corrigé ?** Non. La délégation est la page `/administration/delegation`, sous le groupe « Administration » du menu RH (visible seulement du RH_ADMIN désigné) et dans la page « Admin » du téléphone. La page « Absences et congés » a déjà Poser un congé (bouton), Mes absences (= « Mes demandes »), soldes (bloc) : seule la délégation manque.
2. **Verdict** : à faire (fusionner). Un onglet de plus dans les onglets existants « Mes absences · À valider · Mes décisions ».
3. **Correction** : onglet « Délégation » visible seulement du RH_ADMIN désigné en vue RH ; l'ancienne adresse redirige ; entrée supprimée du groupe Administration et de la page Admin. Renommer la rubrique « Gestion des absences » n'est pas nécessaire (« Absences et congés » : libellé du CDC, QJ-06) ; à confirmer.
4. **Effort** : S.
5. **Risques** : aucun droit ne change (contrôle serveur déjà en place : RH_ADMIN, vue RH, désigné). Maquette absences (D-051) à mettre à jour. Le libellé de menu change (« Délégation (absences) » disparaît).
6. **Question** : A onglet dans « Absences et congés » (recommandé) / B laisser sous Administration.

### 6.6 — Un RH pose son congé depuis la vue Collaborateur
1. **Déjà corrigé ?** Non. L'accueil montre « Poser un congé » dans toutes les vues ; `envoyerDemande` (`services.ts` l. 286) ne contrôle pas la vue. Le serveur contrôle la vue pour valider, voir la Maladie, lire le journal et déléguer, pas pour poser.
2. **Verdict** : à faire. Cohérent avec D-075 (« en vue collaborateur ils ne voient que leurs propres données ») et avec « un RH ne se valide pas lui-même » (D-031).
3. **Correction** : en vue RH (et, par cohérence, en vue manager), le bouton « Poser un congé » et « Mes absences » sont remplacés par « Pour poser un congé, passe en vue collaborateur » avec un bouton de bascule (1 clic) ; **refus côté serveur** si la vue active n'est pas « collaborateur » (même message neutre).
4. **Effort** : M (règle serveur, accueil, menu selon la vue, tests des 3 rôles).
5. **Risques** : +1 clic pour un RH qui veut poser (compensé par le bouton de bascule). Règle nouvelle : rh-metier (extension de RG-GTA-98) et rgpd-securite (contrôle serveur). La demande vise le RH ; l'appliquer aussi au manager est une décision à prendre.
6. **Question** : A RH seulement / B RH **et** manager (recommandé : même logique) / C statu quo.

### 7.1 — Recherche (identifiant, nom, prénom, poste, e-mail, partielle, sans n° de ligne)
1. **Déjà corrigé ?** Partiellement. D-052 point 1 : recherche par **début de mot** sur nom, prénom, poste, e-mail, identifiant dans les listes et sur l'accueil (`src/lib/recherche.ts` : « 1 » trouve 1002 et 1094 ; « mar » trouve Martin et Martinez) ; numéro de ligne retiré (`AnomaliesClient.tsx` l. 101). **Mais** le rapport d'import et l'historique des rejets ne cherchent que sur l'**identifiant** (D-055).
2. **Verdict** : à abandonner pour ces deux écrans : ils sont volontairement sans données personnelles (D-026). La liste des incohérences (RH_ADMIN) cherche déjà sur nom, prénom, poste, e-mail.
3. **Correction** : rien à coder. Éventuellement afficher la phrase d'aide « Cherche par identifiant (ex. 10 pour 1001, 1002…) ». Recherche « au milieu du mot » (« dup » trouve Mondupuis) : non souhaitée, hors exemples donnés.
4. **Effort** : S (aide seulement).
5. **Conflit explicite** : **D-055 / D-026** si l'équipe veut nom et e-mail dans le rapport.
6. **Question** : A garder D-055 (recommandé) / B étendre la recherche du rapport au nom et au prénom (nouvelle décision + rgpd-securite).

### 7.2 — Avertissements corrigeables
1. **Déjà corrigé ?** Oui, codé : écran `corriger/[anomalieId]`, lien « Corriger » dans `AnomaliesClient.tsx`, commit 7e3205b (RG-GTA-88 à 94, 110 à 113, maquette C-31 à C-38, D-062). **Pas de recette** (aucun PV).
2. **Pourquoi cela peut sembler en lecture seule** (à vérifier en démonstration) : correction réservée au RH_ADMIN **en vue RH** (RG-GTA-98) ; « Confirmer sans modifier » seulement sur les 3 avertissements de dates et jamais sur sa propre fiche (QC-01) ; soldes non corrigeables depuis un rapport (D-015) ; rapport de plus de 6 mois non corrigeable (QC-11) ; fiche modifiée depuis (RG-GTA-112).
3. **Verdict** : déjà fait ; **à recetter** avant tout nouveau chantier.
4-5. Effort S si un message plus clair sur « pourquoi pas corrigeable » est voulu. Aucun conflit.
6. **Question** : demander à testeur-qa une recette du lot (recommandé) avant de rouvrir le sujet.

### 7.3 — Bloc « Dernier rapport »
Déjà corrigé (D-052 point 2 ; absent d'`ImportClient.tsx`). Rien à faire.

### 7.4 — Aide au format du fichier
1. **Déjà corrigé ?** Partiellement : titre « Tu te demandes comment avoir des données fiables ? » (`IMPORT.formatQuestion`), repliable, tableau interactif ; mais colonnes « Colonne / Obligatoire ? / Format / Exemple » et une liste de phrases en plus.
2. **Verdict** : à simplifier. Aligner sur la demande : **Donnée | Format attendu | Exemple**, la mention « obligatoire » placée dans « Format attendu », et supprimer la liste de phrases redondante.
3-4. Effort S. 5. Aucun conflit (D-052 point 3 ; libellés d'import validés D-027).
6. **Question** : section ouverte ou repliée par défaut ? A repliée (recommandé : le glisser-déposer reste en haut) / B ouverte.

### 7.5 — Fusion historique des imports, rejets, incohérences
Déjà corrigé : une page « Suivi des imports » à trois onglets (`suivi-imports/page.tsx`), anciennes adresses redirigées. La suite possible (ouvrir une incohérence ou un rapport dans un **tiroir** au lieu d'une page) est **à repousser** après le 10/01 (L) ; voir §4. Voir aussi 4.3 (fusion avec la page Import).

### 8.1 — Moi
1. **Déjà corrigé ?** Oui : plus d'entrée « Moi » (`navigation.ts`, commentaire D-052) ; le bloc nom + rôle de l'en-tête et de la barre latérale mène à `/moi`.
2. **Reste** : la page `/moi` ne contient que identifiant, rôle et « Se déconnecter ».
3. **Proposition** : remplacer la page par un **petit menu déroulant** sur le bloc nom + rôle (identifiant, déconnexion) : −1 écran. À repousser (confort), à faire avec 4.2 si le temps le permet.
4. Effort S. 5. Léger : rgpd §14 exige que la déconnexion reste toujours accessible sur téléphone : le menu l'est.
6. **Question** : A garder la page (statu quo) / B menu déroulant (recommandé, après le 15/12).

### 8.2 — Recherche d'un collaborateur depuis l'accueil
1. **Déjà corrigé ?** Oui pour l'accueil (RH et manager, `BarreRecherche.tsx`, D-056, D-060 : 2 caractères, 8 suggestions, clic = fiche). Partiellement pour « profil, dossier, poste » : **D-057** a tranché « uniquement le Profil » (fiche) ; pas de rubrique Dossier ni Poste ; D-059 : « fiches de poste » = le poste dans la fiche.
2. **Verdict** : garder tel quel. Aller à la fiche = 1 clic après la saisie.
3. **Correction** : aucune. Une barre dans l'en-tête de **toutes** les pages serait un doublon et contredit D-060 (« recherche sur l'accueil seulement ») : à repousser.
4. Effort : — (L si recherche globale partout).
5. **Conflit** si l'équipe rouvre D-057 ou D-060.
6. **Question** : A garder (recommandé) / B rouvrir D-060 pour une recherche accessible depuis toutes les pages (raccourci clavier type « / » ou « Ctrl+K »), après le gel.

### 8.3 — Tableaux (colonnes, redimensionnement)
Déjà corrigé : `TableauInteractif.tsx` (colonnes affichables/masquables, redimensionnables, filtres, mémorisation dans le navigateur, D-052 point 8, D-060). Limites : pas de réorganisation par glisser-déposer ; cartes sous 1024 px (D-035). **Verdict** : garder ; ne pas ajouter de fonctions « type Airtable » (L, hors CDC). Recette du lot à faire.

### 8.4 — Export Excel et CSV
1. **Déjà corrigé ?** Partiellement : export **Excel** (.xlsx) calculé par le serveur sur plusieurs tableaux (liste des collaborateurs, historique des imports, rejets, anomalies d'un rapport, tableau de bord) : `BoutonExport.tsx`, `src/lib/export/`, commit 98013d1. **CSV : non.**
2. **Verdict** : CSV à faire **en option** (même moteur, autre format) ; « **tous** les grands tableaux » à abandonner : RG-GTA-104 fixe une **liste fermée** (« sur les tableaux suivants seulement »), et exporter les tableaux d'absences risquerait de révéler une Maladie (salaire, date de naissance et Maladie sont toujours exclus).
3. **Correction** : un menu « Exporter ▾ » (Excel / CSV) au lieu d'un bouton ; mêmes colonnes, mêmes droits, même avertissement de confidentialité (C-42 à C-44), même journalisation ; CSV en UTF-8, séparateur `;` pour Excel français, valeurs commençant par `=`, `+`, `-`, `@` neutralisées (QR-05).
4. **Effort** : S à M.
5. **Conflits explicites** : **D-067** (export toujours calculé par le serveur : le CSV doit suivre la même règle, pas de fichier fabriqué dans le navigateur) ; **D-059 / RG-GTA-104** (liste de tableaux, RH_ADMIN seulement pour l'import) ; le CDC §11 n'exige que le **PDF** (le CSV n'est cité que pour les modules A et E, hors périmètre).
6. **Question** : A Excel seulement (statu quo) / B ajouter CSV aux tableaux déjà exportables (recommandé, après le 15/12) / C CSV partout (refusé : risque Maladie).

### 9 — Slogan « Trouve-toi un Jules. L'assistant RH sur qui compter. »
1. **Déjà corrigé ?** Le slogan est en place (`MARQUE.slogan`, D-052 point 9), **affiché seulement sur la page de connexion** (`connexion/page.tsx`). Pas sur l'accueil.
2. **Verdict** : à faire (intégration).
3. **Trois propositions d'intégration à l'accueil** :
   - **A. Bandeau Jules** : le slogan en seconde ligne sous « Salut Prénom ! ». + Visible, ancré dans la mascotte. − Répété chaque jour, concurrence les messages utiles (solde, demandes).
   - **B. Pied de page** (`PiedDePage`, déjà présent partout) : phrase discrète à côté de « données fictives ». + Aucun encombrement, présent sur toutes les pages dont l'accueil. − Peu visible.
   - **C. Connexion + premier écran vide seulement** : sur l'accueil seulement quand il n'y a rien à afficher. + Jamais intrusif. − Visible rarement.
4. **Effort** : S. 5. Aucun conflit (charte §1 remplacée par D-052). Un grand Jules par écran : A ne l'ajoute pas.
6. **Question** : A / B (recommandé, avec la connexion) / C.

---

## 3. Menu : trois propositions (point 4.3)

Menu actuel : **RH** = Accueil · Absences et congés · Agenda · Collaborateurs · [Administration : Import · Suivi (n) · Délégation] (7 entrées ; barre du bas : 5 dont « Admin »). **Manager** = 4. **Collaborateur** = 3.

| | Proposition 1 : « Tout sous Collaborateurs » | Proposition 2 : « Import et suivi » fusionnés (recommandée) | Proposition 3 : « Statu quo amélioré » |
|---|---|---|---|
| Menu RH | Accueil · Absences et congés · **Collaborateurs** (onglets Liste · Importer · Suivi (n)) = 3 | Accueil · Absences et congés · Collaborateurs · **Import et suivi (n)** (onglets Importer · À traiter (n) · Historique · Rejets) = 4 | Accueil · Absences et congés · Collaborateurs · Import · Suivi (n) (renommés, regroupés sous « Données ») = 5 |
| Avantages | Menu minimal ; tout le « personnel » au même endroit | Un seul lieu pour l'import ; l'alerte « à traiter » a une entrée unique ; la liste des collaborateurs reste claire pour le manager | Presque rien à changer, risque quasi nul |
| Inconvénients | Mélange liste (manager et RH) et import (RH) ; onglets cachés au manager ; refonte de la liste et de la barre du bas | Un écran de plus à fusionner (page Import + page Suivi) ; adresse et redirections à refaire | Peu de gain de clarté ; 5 entrées |
| Clics « importer » | 1 (onglet) + 3 | 1 + 3 | 1 + 3 |
| Écrans supprimés | 2 (Import, Suivi) | 1 (Import ou Suivi) + la page « Admin » du téléphone | 0 |
| Effort | M à L | M | S |

Recommandation : **proposition 2**, qui s'appuie sur la fusion déjà faite par D-052 (page à onglets) et laisse la liste des collaborateurs simple. Elle supprime aussi la page « Admin » (la barre du bas pointe directement sur « Import »).

---

## 4. Vue globale de cohérence du produit

### Navigation actuelle et cible

| | Actuelle | Cible recommandée |
|---|---|---|
| Menu RH (ordinateur) | 7 entrées (dont Agenda, Import, Suivi, Délégation) | **4** : Accueil · Absences et congés · Collaborateurs · Import et suivi |
| Menu manager | 4 : Accueil · Absences · Agenda · Équipe | **3** : Accueil · Absences et congés · Équipe |
| Menu collaborateur | 3 : Accueil · Absences · Agenda | **2** : Accueil · Absences et congés (barre du bas à reconsidérer, voir 4.4) |
| Barre du bas RH (téléphone) | 5 dont « Admin » | 4 |
| Écrans applicatifs | **17** (+ connexion) : Accueil, Mes absences, À valider, Mes décisions, Poser, Détail de demande, Agenda, Délégation, Admin (hub), Import, Rapport d'import, Corriger un avertissement, Suivi (3 onglets), Détail d'incohérence, Liste, Fiche, Moi | **13** : Délégation → onglet d'Absences ; Admin supprimé ; Import + Suivi fusionnés ; Moi → menu déroulant (option) |

Les adresses `/administration/import/historique` et `/administration/incoherences` sont de simples **redirections** (à ne pas compter comme écrans).

### Doublons repérés
1. **Agenda** (page + entrée de menu + lien d'accueil + raccourci) pour une fonction que le CDC n'exige pas dans le socle.
2. **Mes absences / À valider / Mes décisions** : trois onglets proches ; « Mes décisions » pourrait devenir un filtre de « À valider » (à étudier après le gel, pas maintenant).
3. **Page « Admin » du téléphone** : simple liste de liens vers 3 écrans.
4. **Page `/moi`** : trois lignes d'information.
5. **Jules en barre latérale** (astuce) en plus de Jules dans la page.
6. **Import / Suivi** : deux entrées pour un seul métier.

### Nombre de clics des 5 tâches principales (hors saisie de texte ou de dates)

| Tâche | Aujourd'hui | Cible | Commentaire |
|---|---|---|---|
| Poser un congé (collaborateur) | 2 (Accueil « Poser un congé » → « Envoyer ») ; 3 par le menu | 2 | Pas de gain possible sans tiroir ; un RH en vue RH : +1 (bascule) après 6.6 |
| Valider une demande (manager) | 2 (rappel « Voir les demandes » → « Valider », D-051) | 2 | Déjà au minimum |
| Importer un fichier (RH) | 4 (Import → choisir le fichier → Importer → Confirmer, D-027) | 4 | La confirmation est validée : ne pas la retirer |
| Trouver un collaborateur | 1 depuis l'accueil (taper 2 lettres, cliquer la suggestion) ; 2 depuis une autre page | 1 / 2 | Déjà au minimum |
| Traiter une incohérence (RH) | 4 à 5 (bannière « Traiter » → ouvrir la ligne → choisir → « Valider la ligne » → confirmer) à confirmer par testeur-qa | 3 avec un tiroir | Le tiroir est **à repousser** après le gel |

**Constat** : les tâches fréquentes sont déjà à 1 à 2 clics. Les gains du recadrage portent surtout sur la **clarté du menu** et la suppression d'éléments parasites, pas sur le nombre de clics.

---

## 5. Ordre de priorité réaliste (GTA d'abord)

Contexte au 19/11/2026 : GTA (import, absences, tableau de bord manager, liste/fiche) **codé mais pas encore tous recettés ni validés en ligne** ; accueil enrichi et export .ics validés (D-076 à D-078) mais non codés ; module B **proposé, non validé** ; module C non commencé. Il reste **26 jours** avant le point du 15/12 et **52 jours** avant le gel du 10/01. Le recadrage ne doit pas manger le temps de la recette ni du module B.

| Lot | Contenu | Quand | Effort total |
|---|---|---|---|
| **0. Prioritaire (pas dans le recadrage)** | Recette en ligne de l'import, des absences, de la recherche, des corrections et de l'export ; accueil enrichi + .ics (D-078) ; scénario 5.5 de bout en bout | maintenant → 07/12 | déjà planifié |
| **R1. Petits correctifs sans conflit** | 4.1, 6.1, 6.2, 6.5, 7.4, 9 | à coder en une demi-journée à 1 jour, **avant le 27/11**, après validation du libellé par ux-ui | S × 6 |
| **R2. Cohérence du menu et de Jules** | 4.3 (proposition 2), 5.1, 4.4 (retrait du menu, puis widget), 6.6 | spécification courte (rh-metier, rgpd-securite, ux-ui) cette semaine, code **avant le 11/12** pour tenir le 15/12 | M × 3-4 |
| **R3. Après la décision RGPD** | 6.3 et 6.4 (nom du valideur) | seulement si l'équipe choisit A ou B, après avis de rgpd-securite ; **avant le 11/12** sinon repoussé | M |
| **R4. Confort, après le 15/12 et si le temps le permet** | 4.2 (barre repliable), 8.1 (menu déroulant), 8.4 (CSV) | entre le 16/12 et le 03/01, **jamais** avant le module B | S à M |
| **Après le gel** | tiroirs, recherche globale, synchro Google, chatbot Jules | non planifié | L |

Règle : tout ce qui n'est pas fini et recetté le **04/01/2027** est abandonné ; le 10/01 est le gel (CLAUDE.md §4). Mieux vaut un menu simple et recetté qu'une barre latérale sophistiquée non testée.

---

## 6. Ce qu'il ne faut PAS faire

1. **Ne pas coder avant l'arbitrage** de l'équipe (CLAUDE.md §7).
2. **Ne pas nommer la personne RH (6.3 / 6.4) sans avis de rgpd-securite** : cela renverse QM-02 (D-051).
3. **Ne pas étendre l'export à « tous » les tableaux** (risque Maladie, RG-GTA-104) ni fabriquer un CSV dans le navigateur (D-067).
4. **Ne pas ajouter de nom, de poste ni d'e-mail au rapport d'import et à l'historique des rejets** (D-055, D-026).
5. **Ne pas rouvrir D-057 (Profil seul) ni D-060 (recherche sur l'accueil seulement)** avant le gel.
6. **Ne pas lancer de synchronisation Google** (OAuth) avant le gel (D-048, D-044) ; ne pas commencer le chatbot Jules (5.2).
7. **Ne pas créer de tiroirs / panneaux latéraux généralisés** (L) : bénéfice faible sur des tâches déjà à 1-2 clics.
8. **Ne pas supprimer la confirmation avant un import** (D-027) ni celle d'un refus (D-051).
9. **Ne pas ajouter de fonctions « type Airtable »** aux tableaux (réorganisation, groupes, formules).
10. **Ne pas déclarer « terminés »** 7.2, 8.3 et 8.4 sans procès-verbal de recette et validation de l'équipe (CLAUDE.md §8).
11. **Ne pas laisser la barre du bas du collaborateur à 2 entrées sans décision** : à trancher avec 4.4.

---

## 7. Arbitrages demandés à l'équipe (questions fermées)

| # | Question | Options | Recommandation PO |
|---|---|---|---|
| Q1 | **Agenda** (4.4) : on retire l'entrée de menu ; widget sur l'accueil ? (lève D-075) | A menu retiré + widget · B menu retiré sans widget pour le 15/12 · C garder | **A** (widget léger, après R1) |
| Q2 | **Valideur** (6.3 / 6.4) : que montrer ? (lève QM-02) | A Prénom NOM + poste · B Prénom NOM + « Manager » / « RH référente » · C statu quo | **B** |
| Q3 | **Menu** (4.3) | 1 tout sous Collaborateurs · 2 « Import et suivi » fusionnés · 3 statu quo amélioré | **2** |
| Q4 | **Jules** (5.1) : astuce du jour (lève la place validée en D-078) | A sur l'accueil · B supprimée · C statu quo | **A** |
| Q5 | **Vue RH** (6.6) : poser un congé seulement en vue collaborateur | A RH seulement · B RH et manager · C statu quo | **B** |
| Q6 | **Export CSV** (8.4) | A Excel seulement · B + CSV sur les tableaux déjà exportables, après le 15/12 · C CSV partout | **B** |
| Q7 | **Barre repliable** (4.2) | A deux états · B largeur libre · C abandon | **A**, après le 15/12 |
| Q8 | **Slogan** (9) | A bandeau · B pied de page + connexion · C connexion + écran vide | **B** |
| Q9 | **Commentaire** (6.1) | A zone toujours visible · B bouton « Masquer » | **A** |
| Q10 | **Recherche du rapport d'import** (7.1) | A identifiant seulement (D-055) · B étendre au nom | **A** |

---

## 8. Compte rendu court

- **Points déjà corrigés** : **7 sur 23** entièrement (5.2, 7.2, 7.3, 7.5, 8.1, 8.3, 8.5) ; **6 partiellement** (4.3, 7.1, 7.4, 8.2, 8.4, 9) ; **10 pas du tout** (4.1, 4.2, 4.4, 5.1, 6.1 à 6.6). Trois des « oui » (7.2, 8.3, 8.4) n'ont pas de recette.
- **Conflits avec des décisions validées** : 8 vrais conflits (4.4 avec D-075, D-076, D-078 ; 5.1 avec D-042, D-075 H, D-078 ; 6.3 et 6.4 avec QM-02 et D-051 ; 7.1 avec D-055 et D-026 ; 8.2 avec D-057 et D-060 ; 8.4 avec D-067 et RG-GTA-104) et 3 mineurs (4.1, 6.2, 6.5).
- **5 arbitrages principaux** : (1) Agenda : widget sur l'accueil, au prix de D-075 ; (2) nom du valideur, au prix de QM-02 ; (3) menu : « Import et suivi » fusionnés ; (4) astuces de Jules : de la barre latérale vers l'accueil ; (5) congé posé seulement en vue collaborateur. Les autres (CSV, barre repliable, slogan, commentaire) sont des choix simples.
- **Chiffres clés** : écrans 17 → 13 ; menu RH 7 → 4 entrées ; les 5 tâches principales restent à 1 à 5 clics (déjà minimales, sauf l'incohérence).
