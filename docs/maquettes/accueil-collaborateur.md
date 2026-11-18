# Maquette — Accueil du collaborateur enrichi et « Ajouter à mon agenda »

> **Auteur** : agent ux-ui (Équipe 4) — **19/11/2026**. Étape 3 du circuit (CLAUDE.md §7). **Statut : PROPOSÉ**, en attente de la validation de l'équipe (étape 4). Rien n'est codé.
> **Périmètre** : D-075 (A, B, F, G, H, I) — rien d'autre. **Pas** de bloc agenda, **pas** de jours fériés, **pas** de « qui valide », **pas** de stories, **pas** des idées écartées (J à N).
> **Sources lues** : `docs/regles/accueil-collaborateur-enrichi.md` (RG-GTA-141 à 159), `docs/regles/accueil-collaborateur.md` (RG-GTA-130 à 140), `absences.md` (A-01, A-03, A-04, A-06 §7.1, A-16), `plan-refonte-jules.md`, `docs/charte-graphique.md`, captures `03-rappels-mobile.png` et `08-poser-un-conge-mobile.png`, D-042, D-044, D-048, D-051, D-075.
> **Droits** : `docs/rgpd/accueil-collaborateur.md` **n'existe pas encore**. J'ai appliqué les contraintes énoncées par rh-metier (serveur seul juge, mes données seulement, jamais le type, Maladie écartée, aucun état mémorisé). À relire dès que rgpd-securite aura publié.
> **Écrans concernés** : A-01 (accueil, **complété**, jamais remplacé), A-03 et A-04 (bouton déjà prévu, **confirmé**), A-16 (**aligné**, voir §14).

---

## 0. En bref

| | |
|---|---|
| Ce que l'écran ajoute à A-01 | **A** solde « si tout est validé » · **B** « Mes prochaines absences » (3 au plus, compte à rebours, bouton agenda) · **F** raccourcis « Ma fiche » et « Mon agenda » · **G** brouillon non envoyé dans le fil · **H** astuce du jour (ordinateur seulement) · **I** téléchargement du fichier d'agenda |
| Ce qui ne bouge pas | Bandeau (Jules + solde + 2 boutons), fil « Jules te rappelle », « Tout est à jour. », titre d'onglet « Accueil — jules. » |
| Un seul grand Jules | **Le bandeau** (JulesHero). Aucun autre grand Jules sur l'écran, ni dans les blocs, ni dans les messages d'erreur. La carte de la barre latérale (astuce) ne compte pas (charte §5.2). |
| Mise en page | **Une seule colonne**, même ordre partout : bandeau → A (si présent) → fil → B → F. Pas de grille à deux colonnes : l'ordre de lecture, l'ordre du clavier et l'ordre sur téléphone sont identiques. |
| Rien n'est mémorisé | Ni « lu », ni « fermé », ni « déjà ajouté à l'agenda », ni « astuce vue ». Un message fermé revient si on recharge. |

### 0.1 Hypothèses de cette maquette : option A de rh-metier pour Q1 à Q9

Je n'ai tranché aucune question : j'applique la **recommandation de rh-metier (option A)** et je le signale. Si l'équipe choisit autrement, l'effet sur la maquette est dit dans la dernière colonne.

| Q | Hypothèse appliquée (option A) | Si l'équipe choisit autre chose |
|---|---|---|
| **Q1** | La **Maladie n'apparaît ni dans B ni dans le fichier**, et son bouton n'existe pas. | Option B : une ligne sans bouton trahirait le type (déconseillé). Option C : bouton partout. Les deux obligent à refaire §6 et §9. |
| **Q2** | Le bloc A nomme les **soldes** « CP » et « RTT » (jamais une absence précise). | Option B : on **retire le bloc A** ; la phrase du bandeau reste. |
| **Q3** | Demi-journée = **journée entière** dans le fichier, dite dans le message de téléchargement. | Option B : le message perd sa phrase sur les demi-journées. |
| **Q4** | Trace du téléchargement dans un **journal applicatif**, sans écran. | Aucun effet sur la maquette. |
| **Q5** | Titre du fichier = **« Absent(e) » seul**, sans description. **A-16 est aligné** (§14). | Option B : A-16 reste « Absent(e) — jules. » + « Voir dans jules. ». |
| **Q6** | Le raccourci **« Mon agenda »** est présent. | Option B (repli) : en Vue collaborateur, **« Mon agenda » est masqué** ; il reste « Ma fiche » (voir §12). |
| **Q7** | Bouton **masqué** quand l'absence est terminée. | Option B : le bouton reste sur une absence passée (et le refus « Cette absence est terminée. » n'existe plus). |
| **Q8** | F = **seulement « Ma fiche » et « Mon agenda »** ; « Poser un congé » et « Voir mes absences » restent dans le bandeau. | Option B : F à 4 liens, boutons du bandeau retirés (modifie A-01). |
| **Q9** | **Une astuce par jour** (10 ; 6 pour freelance et stagiaire). | Option B : l'astuce change à chaque chargement ; rien à redessiner. |

---

## 1. Parcours par situation

| Situation | Ce que la personne fait | Ce qu'elle voit en arrivant |
|---|---|---|
| **1004 avec une demande en attente et des absences à venir** (cas 1) | Se connecte → lit le bandeau → voit que sa demande attend Adrien → voit son solde « si tout est validé » → voit ses 3 prochaines absences → clique « Ajouter à mon agenda » sur l'une d'elles | Bandeau, A, fil (demande en attente + brouillon), B (3 lignes), F, astuce |
| **1004 sans rien** (cas 2) | Se connecte → lit « Tout est à jour. » → peut poser un congé | Bandeau, « Tout est à jour. », B vide (« Aucune absence à venir. »), F, astuce |
| **Freelance 1062** (cas 3) | Se connecte → lit que ses congés se gèrent hors solde → peut déclarer une indisponibilité | Bandeau sans chiffre, « Tout est à jour. », B avec une absence, F, astuce (liste réduite) |
| **Stagiaire 1081** (cas 4) | Se connecte → voit sa demande « Autre » en attente chez son manager | Bandeau sans chiffre, fil (demande), B vide, F, astuce (liste réduite) |

Après le clic sur « Ajouter à mon agenda » : le navigateur télécharge le fichier, **un encart de confirmation** s'affiche sous la ligne cliquée (§9.3). La personne ouvre le fichier dans **son** agenda (action hors de l'application).

---

## 2. Cas 1 — 1004, demande en attente et absences à venir (ordinateur ≥ 1024 px)

Jour de référence : **mardi 15/12/2026**. Données : CP « En attente » du 21/12 au 23/12 (3 j) ; absences validées : RTT ven. 08/01/2027, CP du 17/05 au 21/05/2027, CP du 02/08 au 06/08/2027 ; brouillon du 11/01 au 12/01/2027. *(Durées d'exemple, calculées par le serveur : le lundi 17/05/2027 est un lundi de Pentecôte, donc 4 jours ouvrés.)*

```
┌──────────────────────┬──────────────────────────────────────────────────────────────────────────────
│ jules.               │  Accueil — jules.   (titre de l'onglet : sans nom, sans solde)
│                      │
│ ▌Accueil             │  ┌────────────────────────────────────────────────────────────────────────┐
│  Absences et congés  │  │ Mardi 15 décembre                                          ╭──────────╮ │
│  Agenda              │  │ Salut Christophe !                                         │  Jules   │ │
│  Mes entretiens      │  │ Ton solde : 13,4 j de CP et 2,0 j de RTT.                  │  coucou  │ │
│                      │  │ [ Poser un congé ]  [ Voir mes absences ]                  ╰──────────╯ │
│                      │  └────────────────────────────────────────────────────────────────────────┘
│                      │
│                      │  ┌─ Ton solde si tout est validé ─────────────────────────────────────────
│                      │  │ CP : 13,4 j · en attente de validation : 3,0 j · il te resterait 10,4 j.
│                      │  │ Ton solde ne bouge que lorsqu'une demande est validée.
│                      │  └────────────────────────────────────────────────────────────────────────
│                      │
│                      │  Jules te rappelle
│                      │  ┌────────────────────────────────────────────────────────────────────────
│                      │  │ (J) Ta demande du 21/12 au 23/12 attend la réponse d'Adrien FRANCOIS.
│                      │  │                                                    [ Voir ma demande ]
│                      │  ├────────────────────────────────────────────────────────────────────────
│                      │  │ (J) Tu as une demande non envoyée (du 11/01 au 12/01).
│                      │  │                                                       [ Reprendre ]
│                      │  └────────────────────────────────────────────────────────────────────────
│                      │
│                      │  ┌─ Mes prochaines absences ──────────────────────────────────────────────
│                      │  │ « Ajouter à mon agenda » télécharge un fichier. Il n'est pas relié à
│                      │  │ ton agenda et ne suit pas une annulation.
│                      │  │
│                      │  │ Le ven. 08/01/2027                      [▦ Ajouter à mon agenda]
│                      │  │ 1 jour ouvré · ◷ dans 3 semaines
│                      │  │ ─────────────────────────────────────────────────────────────────────
│                      │  │ Du lun. 17/05 au ven. 21/05/2027        [▦ Ajouter à mon agenda]
│                      │  │ 4 jours ouvrés · ◷ dans 5 mois
│                      │  │ ─────────────────────────────────────────────────────────────────────
│                      │  │ Du lun. 02/08 au ven. 06/08/2027        [▦ Ajouter à mon agenda]
│                      │  │ 5 jours ouvrés · ◷ dans 7 mois
│                      │  │
│                      │  │ Voir toutes mes absences  ›
│                      │  └────────────────────────────────────────────────────────────────────────
│ ┌──────────────────┐ │
│ │ Astuce de Jules  │ │  ┌───────────────────────────┐ ┌───────────────────────────┐
│ │ Sur une absence  │ │  │ ◉ Ma fiche              › │ │ ▦ Mon agenda            › │
│ │ validée à venir, │ │  └───────────────────────────┘ └───────────────────────────┘
│ │ « Ajouter à mon  │ │
│ │ agenda »         │ │
│ │ télécharge un    │ │
│ │ fichier à ouvrir │ │
│ │ dans ton agenda. │ │
│ │ (buste officiel) │ │
│ └──────────────────┘ │
│ CF Christophe FONT.  │                         Projet M2 SIRH 2026-2027 · données fictives
│ [Se déconnecter]     │
└──────────────────────┴──────────────────────────────────────────────────────────────────────────────
```

*(L'astuce affichée est la n° 9 : le 15/12/2026 est le 349e jour de l'année, RG-GTA-149.)*

### 2.1 Zones, dans l'ordre (identique pour le clavier et le lecteur d'écran)

| # | Zone | Contenu | Présent quand | Remarques |
|---|---|---|---|---|
| 1 | **Bandeau** (JulesHero, A-01) | Date, « Salut Christophe ! », « Ton solde : 13,4 j de CP et 2,0 j de RTT. », « Poser un congé » (principal), « Voir mes absences » (secondaire) | Toujours | **Inchangé** par rapport à A-01 validé. Seul grand Jules. |
| 2 | **A — Ton solde si tout est validé** | Une ligne par solde concerné | Au moins une demande « En attente » CP ou RTT | Texte seul, non cliquable (§8.1) |
| 3 | **Fil « Jules te rappelle »** | 3 rappels au plus : décisions reçues, puis demandes en attente, puis brouillons | Toujours (sinon « Tout est à jour. ») | Un bouton principal par rappel sur ordinateur |
| 4 | **B — Mes prochaines absences** | 3 lignes au plus | Toujours (sinon « Aucune absence à venir. ») | §8.2 |
| 5 | **F — Raccourcis** | « Ma fiche », « Mon agenda » | Toujours | §8.3 |
| 6 | **Astuce de Jules** (H) | Carte de la barre latérale | Ordinateur seulement | §11 |

**Densité** : aucun bloc vide (sauf B, qui dit « Aucune absence à venir. ») ; au plus 3 rappels dans le fil ; si A, fil et B sont tous pleins, l'écran tient en un défilement et demi à 1280 × 800 px.

---

## 3. Cas 1 — téléphone 390 px

Barre du bas du COLLABORATEUR : Accueil · Agenda · Congés · Moi (A-01). **Aucune astuce** sur téléphone. Le compteur de l'en-tête compte les rappels du fil (ici 2).

```
┌──────────────────────────────────────┐
│ (J) jules.   Tes rappels du jour  (2)│
├──────────────────────────────────────┤
│ ┌──────────────────────────────────┐ │
│ │ Salut Christophe !        ╭────╮ │ │
│ │ Ton solde : 13,4 j de CP  │Jules│ │ │
│ │ et 2,0 j de RTT.          │ 96px│ │ │
│ │ [   Poser un congé    ]   ╰────╯ │ │
│ │ [ Voir mes absences   ]          │ │
│ └──────────────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │ Ton solde si tout est validé     │ │
│ │ CP : 13,4 j                      │ │
│ │ en attente de validation : 3,0 j │ │
│ │ Il te resterait 10,4 j           │ │
│ │ Ton solde ne bouge que quand une │ │
│ │ demande est validée.             │ │
│ └──────────────────────────────────┘ │
│ Jules te rappelle                    │
│ ┌────────────────────────────────┐   │
│ │ Ta demande du 21/12 au 23/12   │   │
│ │ attend la réponse d'Adrien     │   │
│ │ FRANCOIS.                      │   │
│ └────────────────────────────────┘   │
│ [ Voir ma demande ] [ Plus tard ]    │
│ ┌────────────────────────────────┐   │
│ │ Tu as une demande non envoyée  │   │
│ │ (du 11/01 au 12/01).           │   │
│ └────────────────────────────────┘   │
│ [ Reprendre ]       [ Plus tard ]    │
│ ┌──────────────────────────────────┐ │
│ │ Mes prochaines absences          │ │
│ │ « Ajouter à mon agenda »         │ │
│ │ télécharge un fichier. Il n'est  │ │
│ │ pas relié à ton agenda et ne     │ │
│ │ suit pas une annulation.         │ │
│ │ ──────────────────────────────── │ │
│ │ Le ven. 08/01/2027               │ │
│ │ 1 jour ouvré · ◷ dans 3 semaines │ │
│ │ [▦ Ajouter à mon agenda]         │ │
│ │ ──────────────────────────────── │ │
│ │ Du lun. 17/05 au ven. 21/05/2027 │ │
│ │ 4 jours ouvrés · ◷ dans 5 mois   │ │
│ │ [▦ Ajouter à mon agenda]         │ │
│ │ ──────────────────────────────── │ │
│ │ Du lun. 02/08 au ven. 06/08/2027 │ │
│ │ 5 jours ouvrés · ◷ dans 7 mois   │ │
│ │ [▦ Ajouter à mon agenda]         │ │
│ │ Voir toutes mes absences  ›      │ │
│ └──────────────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │ ◉ Ma fiche                     › │ │
│ └──────────────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │ ▦ Mon agenda                   › │ │
│ └──────────────────────────────────┘ │
│  Projet M2 SIRH 2026-2027 ·          │
│  données fictives                    │
├──────────────────────────────────────┤
│ ⌂ Accueil  ▦ Agenda  ✈ Congés  ◯ Moi │
│ ▔▔▔▔▔▔▔                               │
└──────────────────────────────────────┘
```

- Le bandeau garde **ses deux boutons** (A-01 n'en avait qu'un sur téléphone : « Voir mes absences » s'ajoute en secondaire, Q8 A). **À confirmer** (question D-3).
- Le bouton « Ajouter à mon agenda » est **sous** la ligne (jamais à droite : trop étroit), pleine largeur dans la carte, **44 px de haut**.
- Le dernier élément reste **au-dessus** de la barre du bas ; le pied « données fictives » n'est jamais masqué (plan §1 règle 4).

---

## 4. Cas 2 — 1004 sans rien (« Tout est à jour. »)

Jour : 15/12/2026, aucune demande, brouillon ni absence validée à venir.

### 4.1 Ordinateur

```
┌──────────────────────┬──────────────────────────────────────────────────────────────────────────────
│ ▌Accueil             │  ┌────────────────────────────────────────────────────────────────────────┐
│  Absences et congés  │  │ Mardi 15 décembre                                          ╭──────────╮ │
│  Agenda              │  │ Salut Christophe !                                         │  Jules   │ │
│  Mes entretiens      │  │ Ton solde : 13,4 j de CP et 2,0 j de RTT.                  │  coucou  │ │
│                      │  │ [ Poser un congé ]  [ Voir mes absences ]                  ╰──────────╯ │
│                      │  └────────────────────────────────────────────────────────────────────────┘
│                      │  (aucun bloc A : rien n'est en attente)
│                      │  Jules te rappelle
│                      │  Tout est à jour.
│                      │
│                      │  ┌─ Mes prochaines absences ──────────────────────────────────────────────
│                      │  │ Aucune absence à venir.
│                      │  │ Quand une absence sera validée, elle apparaîtra ici.
│                      │  └────────────────────────────────────────────────────────────────────────
│ ┌──────────────────┐ │
│ │ Astuce de Jules  │ │  ┌───────────────────────────┐ ┌───────────────────────────┐
│ │ …                │ │  │ ◉ Ma fiche              › │ │ ▦ Mon agenda            › │
│ └──────────────────┘ │  └───────────────────────────┘ └───────────────────────────┘
└──────────────────────┴──────────────────────────────────────────────────────────────────────────────
```

### 4.2 Téléphone 390 px

```
┌──────────────────────────────────────┐
│ (J) jules.   Tes rappels du jour     │   ← pas de pastille : aucun rappel
├──────────────────────────────────────┤
│ ┌──────────────────────────────────┐ │
│ │ Salut Christophe !        ╭────╮ │ │
│ │ Ton solde : 13,4 j de CP  │Jules│ │ │
│ │ et 2,0 j de RTT.          │ 96px│ │ │
│ │ [   Poser un congé    ]   ╰────╯ │ │
│ │ [ Voir mes absences   ]          │ │
│ └──────────────────────────────────┘ │
│ Jules te rappelle                    │
│ Tout est à jour.                     │
│ ┌──────────────────────────────────┐ │
│ │ Mes prochaines absences          │ │
│ │ Aucune absence à venir.          │ │
│ │ Quand une absence sera validée,  │ │
│ │ elle apparaîtra ici.             │ │
│ └──────────────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │ ◉ Ma fiche                     › │ │
│ └──────────────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │ ▦ Mon agenda                   › │ │
│ └──────────────────────────────────┘ │
├──────────────────────────────────────┤
│ ⌂ Accueil  ▦ Agenda  ✈ Congés  ◯ Moi │
└──────────────────────────────────────┘
```

- **Un seul grand Jules** : celui du bandeau. Je **n'ajoute pas** de JulesState « vide » (A-06 §7.4 le prévoit pour la page « Rappels » seule, où il remplace le bandeau) : ici il ferait deux grands Jules.
- La phrase « Quand une absence sera validée, elle apparaîtra ici. » est **ma proposition** (RG-GTA-143 dit seulement « Aucune absence à venir. »). À valider (question D-4).

---

## 5. Cas 3 — freelance 1062 (François GARCIA)

Jour : 15/12/2026. Une indisponibilité (type « Autre ») du 21/12 au 23/12 est **validée par le système** (RG-GTA-64) : elle apparaît dans B avec son bouton, **sans type**. Elle n'est pas une « décision reçue » : aucun rappel. Aucun chiffre de CP ni de RTT, **aucun bloc A**, jamais « 7,2 ».

### 5.1 Ordinateur

```
┌──────────────────────┬──────────────────────────────────────────────────────────────────────────────
│ ▌Accueil             │  ┌────────────────────────────────────────────────────────────────────────┐
│  Absences et congés  │  │ Mardi 15 décembre                                          ╭──────────╮ │
│  Agenda              │  │ Salut François !                                           │  Jules   │ │
│  Mes entretiens      │  │ Tes congés se gèrent hors solde : pose une absence         │  coucou  │ │
│                      │  │ « Autre » quand tu n'es pas disponible.                    │          │ │
│                      │  │ [ Déclarer mon indisponibilité ]  [ Voir mes absences ]    ╰──────────╯ │
│                      │  └────────────────────────────────────────────────────────────────────────┘
│                      │  Jules te rappelle
│                      │  Tout est à jour.
│                      │
│                      │  ┌─ Mes prochaines absences ──────────────────────────────────────────────
│                      │  │ « Ajouter à mon agenda » télécharge un fichier. Il n'est pas relié à
│                      │  │ ton agenda et ne suit pas une annulation.
│                      │  │ Du lun. 21/12 au mer. 23/12/2026        [▦ Ajouter à mon agenda]
│                      │  │ 3 jours ouvrés · ◷ dans 6 jours
│                      │  │ Voir toutes mes absences  ›
│                      │  └────────────────────────────────────────────────────────────────────────
│ ┌──────────────────┐ │
│ │ Astuce de Jules  │ │  [ ◉ Ma fiche  › ]  [ ▦ Mon agenda  › ]
│ │ …(liste réduite) │ │
│ └──────────────────┘ │
└──────────────────────┴──────────────────────────────────────────────────────────────────────────────
```

### 5.2 Téléphone 390 px

```
┌──────────────────────────────────────┐
│ (J) jules.   Tes rappels du jour     │
├──────────────────────────────────────┤
│ ┌──────────────────────────────────┐ │
│ │ Salut François !          ╭────╮ │ │
│ │ Tes congés se gèrent      │Jules│ │ │
│ │ hors solde : pose une     │ 96px│ │ │
│ │ absence « Autre » quand   ╰────╯ │ │
│ │ tu n'es pas disponible.          │ │
│ │ [ Déclarer mon indisponibilité ] │ │
│ │ [ Voir mes absences            ] │ │
│ └──────────────────────────────────┘ │
│ Jules te rappelle                    │
│ Tout est à jour.                     │
│ ┌──────────────────────────────────┐ │
│ │ Mes prochaines absences          │ │
│ │ (phrase sur le fichier, comme    │ │
│ │ au cas 1)                        │ │
│ │ Du lun. 21/12 au mer. 23/12/2026 │ │
│ │ 3 jours ouvrés · ◷ dans 6 jours  │ │
│ │ [▦ Ajouter à mon agenda]         │ │
│ │ Voir toutes mes absences  ›      │ │
│ └──────────────────────────────────┘ │
│ [ ◉ Ma fiche  › ]                    │
│ [ ▦ Mon agenda  › ]                  │
├──────────────────────────────────────┤
│ ⌂ Accueil  ▦ Agenda  ✈ Congés  ◯ Moi │
└──────────────────────────────────────┘
```

- La phrase de la bulle est **celle validée** (RG-GTA-132 point 3). « Non applicable » n'apparaît pas ici.
- Un brouillon d'indisponibilité donnerait le **même** rappel que pour un collaborateur : « Tu as une demande non envoyée (du … au …). » (sans « Autre »).

---

## 6. Cas 4 — stagiaire (1081, manager Pierre LECOMTE)

Jour : 15/12/2026. Une absence « Autre » du 21/12 au 22/12 est **En attente**. Pas de bloc A (aucun solde ; jamais « 3,1 »). B vide (rien de validé). Le bouton « Poser un congé » reste le libellé du stagiaire (seul le freelance a « Déclarer mon indisponibilité »).

### 6.1 Ordinateur

```
┌──────────────────────┬──────────────────────────────────────────────────────────────────────────────
│ ▌Accueil             │  ┌────────────────────────────────────────────────────────────────────────┐
│  Absences et congés  │  │ Mardi 15 décembre                                          ╭──────────╮ │
│  Agenda              │  │ Salut <Prénom> !                                           │  Jules   │ │
│  Mes entretiens      │  │ Tes congés se gèrent hors solde : pose une absence         │  coucou  │ │
│                      │  │ « Autre » quand tu n'es pas disponible.                    │          │ │
│                      │  │ [ Poser un congé ]  [ Voir mes absences ]                  ╰──────────╯ │
│                      │  └────────────────────────────────────────────────────────────────────────┘
│                      │  Jules te rappelle
│                      │  ┌────────────────────────────────────────────────────────────────────────
│                      │  │ (J) Ta demande du 21/12 au 22/12 attend la réponse de Pierre LECOMTE.
│                      │  │                                                    [ Voir ma demande ]
│                      │  └────────────────────────────────────────────────────────────────────────
│                      │  ┌─ Mes prochaines absences ──────────────────────────────────────────────
│                      │  │ Aucune absence à venir.
│                      │  │ Quand une absence sera validée, elle apparaîtra ici.
│                      │  └────────────────────────────────────────────────────────────────────────
│ ┌──────────────────┐ │  [ ◉ Ma fiche  › ]  [ ▦ Mon agenda  › ]
│ │ Astuce (réduite) │ │
│ └──────────────────┘ │
└──────────────────────┴──────────────────────────────────────────────────────────────────────────────
```

### 6.2 Téléphone 390 px

```
┌──────────────────────────────────────┐
│ (J) jules.   Tes rappels du jour  (1)│
├──────────────────────────────────────┤
│ ┌──────────────────────────────────┐ │
│ │ Salut <Prénom> !          ╭────╮ │ │
│ │ Tes congés se gèrent      │Jules│ │ │
│ │ hors solde : pose une     │ 96px│ │ │
│ │ absence « Autre » quand   ╰────╯ │ │
│ │ tu n'es pas disponible.          │ │
│ │ [   Poser un congé    ]          │ │
│ │ [ Voir mes absences   ]          │ │
│ └──────────────────────────────────┘ │
│ Jules te rappelle                    │
│ ┌────────────────────────────────┐   │
│ │ Ta demande du 21/12 au 22/12   │   │
│ │ attend la réponse de Pierre    │   │
│ │ LECOMTE.                       │   │
│ └────────────────────────────────┘   │
│ [ Voir ma demande ] [ Plus tard ]    │
│ ┌──────────────────────────────────┐ │
│ │ Mes prochaines absences          │ │
│ │ Aucune absence à venir.          │ │
│ └──────────────────────────────────┘ │
│ [ ◉ Ma fiche  › ]                    │
│ [ ▦ Mon agenda  › ]                  │
├──────────────────────────────────────┤
│ ⌂ Accueil  ▦ Agenda  ✈ Congés  ◯ Moi │
└──────────────────────────────────────┘
```

---

## 7. États : chargement, erreur, vide

Chaque bloc a son état propre ; **un bloc en erreur ne bloque jamais les autres** (RG-GTA-141 point 7). Aucune valeur inventée : jamais « 0,0 j » à la place d'un solde non chargé.

| État | Rendu | Texte |
|---|---|---|
| **Chargement** | Le bandeau reste affiché (Jules inchangé, **pas** de second Jules « réfléchit »). Les blocs A, fil, B affichent des **squelettes** gris (formes sans texte) ; la page est marquée « en cours de chargement » pour les lecteurs d'écran. Animation ≤ 200 ms, aucune si « réduire les animations ». | Après **10 s** : « C'est plus long que prévu. Ça continue, tu peux rester sur la page. » |
| **Erreur d'un bloc** | Bannière **Erreur** (fond `#FBE4E0`, texte `#8A1F12`, icône ⚠ **et** texte) à la place du bloc, annoncée aux lecteurs d'écran. Le reste de la page est utilisable. **Sans Jules.** | « Ce bloc n'a pas pu être chargé. Recharge la page. » + bouton **« Réessayer »** (recharge ce seul bloc) |
| **Erreur du solde du bandeau** | « Salut Christophe ! » reste ; la phrase du solde est remplacée. | « Ton solde n'a pas pu être chargé. Recharge la page. » (jamais « 0,0 j ») |
| **Vide du fil** | Une ligne de texte, sans Jules. | « Tout est à jour. » |
| **Vide de B** | Texte dans la carte B, **sans bouton**. | « Aucune absence à venir. » (+ ma proposition : « Quand une absence sera validée, elle apparaîtra ici. ») |
| **Vide de A** | **Le bloc n'existe pas** (pas de titre, pas de « 0,0 j en attente »). | — |
| **Vide de G** | Pas de rappel de brouillon. | — |
| **Astuce indisponible** | La carte de la barre latérale n'apparaît pas (aucun message). | — |

Exemple ordinateur, bloc B en erreur, bloc A et fil intacts :

```
│  Jules te rappelle
│  Tout est à jour.
│  ┌─ Mes prochaines absences ──────────────────────────────────────────
│  │ ⚠ Ce bloc n'a pas pu être chargé. Recharge la page.   [ Réessayer ]
│  └────────────────────────────────────────────────────────────────────
```

---

## 8. Les blocs en détail

### 8.1 Bloc A — « Ton solde si tout est validé »

**Message** (RG-GTA-142). Une ligne par solde **qui a une demande en attente** :

> « CP : 13,4 j · en attente de validation : 3,0 j · il te resterait 10,4 j. »

- Les trois chiffres sont en **Bricolage Grotesque 800** ; sur téléphone, la phrase est coupée en **trois lignes** (solde, en attente, « Il te resterait… ») ; pour un lecteur d'écran, la **phrase complète** est lue d'un seul tenant.
- Sous les lignes (13 px, `--jules-texte-2`) : « Ton solde ne bouge que lorsqu'une demande est validée. » *(reprise de A-02 ; texte de ma proposition)*.
- Le bloc n'est **pas cliquable** : aucune action, pas de « Valider ». Les mots « Maladie », « Absence non rémunérée », « Autre » n'y figurent jamais ; aucune ligne pour eux.
- **Phrase d'attention** (prévisionnel négatif) : le chiffre prend le signe « − », la couleur Erreur **et** l'icône ⚠ + la phrase écrite (jamais la couleur seule). Pas de Jules, pas de blocage.

| Variante | Rendu |
|---|---|
| **1004, CP en attente (3 j)** | « CP : 13,4 j · en attente de validation : 3,0 j · il te resterait **10,4 j**. » |
| **1004, CP et RTT en attente** | Deux lignes : la ligne CP ci-dessus, puis « RTT : 2,0 j · en attente de validation : 1,0 j · il te resterait **1,0 j**. » |
| **1004, CP « Matin seulement » le 22/12** | « CP : 13,4 j · en attente de validation : 0,5 j · il te resterait 12,9 j. » |
| **1009, CP 1,7 j, demande de 2 j** | « CP : 1,7 j · en attente de validation : 2,0 j · il te resterait **⚠ −0,3 j**. » puis, en bannière Attention : **« Attention : si tout est validé, ton solde sera négatif. Une demande risque d'être refusée. »** |
| **Rien en attente / freelance / stagiaire** | Bloc absent |

Exemple 1009 (ordinateur, extrait) :

```
│  ┌─ Ton solde si tout est validé ──────────────────────────────────
│  │ CP : 1,7 j · en attente de validation : 2,0 j · il te resterait ⚠ −0,3 j.
│  │ ⚠ Attention : si tout est validé, ton solde sera négatif.
│  │   Une demande risque d'être refusée.
│  └─────────────────────────────────────────────────────────────────
```

### 8.2 Bloc B — « Mes prochaines absences »

**Une ligne** (RG-GTA-143) : **dates en gras** · durée décomptée · **compte à rebours** · bouton. **Jamais le type** (aucun « CP », « RTT », « Maladie »). Année affichée à la fin de la période (comme A-03). Jusqu'à **3 lignes**, triées par début croissant, puis « Voir toutes mes absences » (ouvre « Mes absences »).

**Disposition d'une ligne**

| Format | Ligne 1 | Ligne 2 | Bouton |
|---|---|---|---|
| Ordinateur | Dates (gauche) | Durée · compte à rebours | **À droite de la ligne 1**, bouton discret |
| Téléphone | Dates | Durée · compte à rebours | **Sous la ligne 2**, pleine largeur de la carte, 44 px |

**Compte à rebours** (règle RG-GTA-143 point 3, affichage en pilule poudré + icône horloge ◷ + texte) :

| Écart avec aujourd'hui | Texte |
|---|---|
| 0 jour | « aujourd'hui » |
| 1 jour | « demain » |
| 2 à 13 jours | « dans N jours » |
| 14 à 59 jours | « dans N semaines » |
| 60 jours et plus | « dans N mois » |
| Absence commencée | Pilule **« En cours »** à la place du compte à rebours |

Exemples au 15/12/2026 : 21/12 → « dans 6 jours » ; 08/01/2027 → « dans 3 semaines » ; 17/05/2027 → « dans 5 mois ». Au 20/12 : « demain » ; au 21/12 : « En cours » ; au 24/12 : la ligne a disparu.

Demi-journée : « Du jeu. 24/12 au lun. 28/12/2026 · 1,5 jour ouvré ». Une ligne d'un seul jour s'écrit « Le ven. 08/01/2027 ».

**Phrase d'avertissement sous le titre de B** (écrite **avant** le clic, pour que le téléchargement soit un acte informé) :

> « « Ajouter à mon agenda » télécharge un fichier. Il n'est pas relié à ton agenda et ne suit pas une annulation. »

*(Texte de ma proposition ; il complète le message de confirmation de rh-metier, §9.3. Voir question D-2.)*

**Accessibilité d'une ligne** : le bouton se lit « Ajouter l'absence du 17 au 21 mai 2027 à mon agenda » ; la ligne se lit « Absence du lundi 17 mai au vendredi 21 mai 2027, 4 jours ouvrés, dans 5 mois ».

### 8.3 Bloc F — Raccourcis (Q8 A)

| Raccourci | Destination | Remarque |
|---|---|---|
| « Ma fiche » | **Toujours sa propre fiche** | Aucun identifiant n'est lisible dans l'adresse |
| « Mon agenda » | Page Agenda existante | Ne montre que **mes** absences (Q6). Masqué si Q6 B et Vue collaborateur (§12) |

- Ce sont des **liens** (pas des boutons), carte 56 px de haut, icône 24 px + libellé + chevron.
- Ordinateur : deux cartes **côte à côte** ; téléphone : **empilées**, pleine largeur.
- « Poser un congé » et « Voir mes absences » ne sont **pas répétés** (déjà dans le bandeau).
- Sur téléphone, « Mon agenda » double l'entrée « Agenda » de la barre du bas : conservé pour la cohérence avec l'ordinateur (question D-5).

### 8.4 Bloc G — Brouillon non envoyé dans le fil

Dans le fil « Jules te rappelle », sous les décisions et les demandes en attente. **Jamais le type** (un arrêt en brouillon reste anonyme). 3 rappels au plus : au-delà, le brouillon n'est pas affiché (il reste dans « Mes absences »).

| Cas | Message | Bouton principal |
|---|---|---|
| Un brouillon, avec dates | « Tu as une demande non envoyée (du 11/01 au 12/01). » | **Reprendre** (ouvre « Poser un congé » pré-rempli, A-02) |
| Un brouillon, sans dates | « Tu as une demande non envoyée. » | **Reprendre** |
| Plusieurs | « Tu as 2 demandes non envoyées. » | **Voir mes absences** |

Sur téléphone, bulle de Jules + [Reprendre] [Plus tard] (« Plus tard » replie dans la page seulement, A-06 §7.1). **Pas de « ● Nouveau »** sur ce rappel (question D-6).

### 8.5 Fil complet : ordre d'affichage

1. Décisions reçues depuis 7 jours au plus (validée, refusée, annulée par le RH) ; 2. demandes en attente ; 3. brouillons. Maximum **3 rappels**. Textes inchangés (A-06 §7.1), sauf G ci-dessus.

---

## 9. « Ajouter à mon agenda » (I) — emplacements, téléchargement, messages

### 9.1 Où se trouve le bouton

| Écran | Position | Style |
|---|---|---|
| **Accueil, bloc B** (3 lignes au plus) | Ordinateur : à droite de la ligne des dates ; téléphone : sous la ligne durée, pleine largeur | Bouton discret (texte terracotta `#B5472A`, sans fond), icône ▦, **44 px minimum** |
| **A-03 « Mes absences »**, carte d'une absence **Validée** à venir | Dans la ligne d'actions, **après** « Voir le détail » et « Annuler ma demande » (déjà prévu dans A-01/A-03) | Même bouton discret |
| **A-04 détail d'une demande** Validée à venir | Juste **au-dessus** de « Annuler ma demande » (déjà prévu) ; **le libellé devient « Ajouter à mon agenda »** (on retire « (.ics ) », jargon) | Même bouton discret |

**Libellé unique** : « Ajouter à mon agenda ». **Libellé accessible** : « Ajouter l'absence du 21 au 23 décembre à mon agenda » (période sur deux mois : « du 28 décembre 2026 au 4 janvier 2027 »).

### 9.2 Quand le bouton existe (le serveur revérifie à chaque clic)

| Absence | Bouton |
|---|---|
| **Validée**, à venir ou **en cours**, la mienne, type ≠ Maladie | **Présent** |
| En attente, Refusée, Annulée, Brouillon | **Absent** (pas grisé : rien) |
| Terminée (fin avant aujourd'hui) | **Absent** (Q7 A) |
| **Maladie** (même validée) | **Absent** (Q1 A), **sans** texte qui l'explique |
| Absence d'un autre, vue manager ou RH | **Absent** (A-09, A-10, A-14) |

### 9.3 Clic et téléchargement

1. Clic sur le bouton. Pendant la demande au serveur : bouton **désactivé** et libellé « Préparation… » (≤ 2 s) pour éviter le double clic.
2. Le navigateur télécharge **`jules-absence-2026-12-21.ics`** (date de début ; jamais le nom, le matricule ni le type).
3. Un **encart de confirmation** s'affiche **sous la ligne cliquée** (annoncé aux lecteurs d'écran). Il **ne disparaît pas tout seul** (le texte est long, WCAG 2.2.1) et se ferme par un bouton « Fermer » (44 px) ; rien n'est mémorisé. Un seul encart à la fois.

```
│  │ Du lun. 17/05 au ven. 21/05/2027        [▦ Ajouter à mon agenda]
│  │ 4 jours ouvrés · ◷ dans 5 mois
│  │ ┌──────────────────────────────────────────────────────────────┐
│  │ │ ✓ C'est téléchargé !                                         │
│  │ │ Ouvre le fichier pour l'ajouter à ton agenda. Les demi-      │
│  │ │ journées y apparaissent en journée entière. Si l'absence est │
│  │ │ annulée, supprime-la aussi de ton agenda : ce fichier ne se  │
│  │ │ met pas à jour tout seul.                                    │
│  │ │ Fichier : jules-absence-2027-05-17.ics            [ Fermer ] │
│  │ └──────────────────────────────────────────────────────────────┘
```

- Style **Info** poudré (`#F6DDD3`, texte brun), coche ✓ **et** mot « téléchargé » (jamais la couleur seule). Pas de Jules.
- **Message : texte exact de rh-metier** (RG-GTA-150). La ligne « Fichier : … » est **mon ajout** (aide à retrouver le fichier dans les téléchargements).
- Le message **contient l'avertissement** : fichier non relié à l'agenda, ne suit pas une annulation.
- **Aucune** connexion à un agenda en ligne, aucun lien d'abonnement : c'est un fichier.

### 9.4 Refus du serveur (messages neutres)

Affichés dans une bannière **Erreur** sous la ligne (ou sur la page si l'adresse du fichier est ouverte directement). **Même mise en page pour les cinq cas, sans Jules, sans icône propre à un cas** : on ne doit rien déduire du *type* de l'absence d'après la forme du refus. La bannière ne disparaît pas toute seule ; « Fermer » au clavier ou au toucher.

Titre commun : **« Le fichier n'a pas été créé. »**

| Cas (RG-GTA-152) | Texte |
|---|---|
| Absence d'un autre, ou identifiant inconnu (même texte) | « Oups, cette page n'est pas pour toi. » |
| Non validée ou annulée | « Cette absence n'est pas validée : tu ne peux pas l'ajouter à ton agenda. » |
| Terminée | « Cette absence est terminée. » |
| Maladie (le type n'est **pas** nommé) | « Cette absence ne peut pas être ajoutée à ton agenda. » |
| Non connecté ou compte inactif | Rien n'est envoyé ; retour à la connexion avec le message habituel de session expirée |

**Suite après un refus « non validée » ou « terminée »** : le bloc B se recalcule (la ligne périmée disparaît) ; la bannière reste lisible. *(Suggestion d'ergonomie, sans règle métier.)*

### 9.5 Annulation d'une absence déjà ajoutée (RG-GTA-153)

- L'application ne peut pas retirer l'événement : c'est **dit trois fois** — phrase sous le titre de B (§8.2), message de téléchargement (§9.3), astuce 10 (§11).
- **À reporter dans A-04, fenêtre « Annuler ma demande », cas Validée** (§5.4 de `absences.md`) : ajouter à la fin du texte « Si tu l'avais ajoutée à ton agenda, pense à l'y supprimer : ça ne se fait pas tout seul. » Cette phrase s'affiche pour **toute** annulation d'une absence validée (l'application ne sait pas si elle a été exportée), **sauf Maladie**. Après annulation, le bouton a disparu.

---

## 10. Accessibilité et responsive

### 10.1 Accessibilité

| Point | Choix |
|---|---|
| **Focus clavier** | Contour 2 px terracotta, décalage 2 px, sur **tous** les éléments : boutons, liens de F, « Réessayer », « Fermer », « Ajouter à mon agenda ». Ordre de tabulation = ordre de lecture : bandeau → A (rien) → fil → B (bouton de chaque ligne, puis « Voir toutes mes absences ») → F. Aucune « trappe ». |
| **Contrastes** | Bouton discret terracotta sur blanc 5,4:1 ; compte à rebours : texte `#7A2A14` sur poudré (> 7:1) ; légendes `--jules-texte-2` ; solde négatif `#8A1F12` sur blanc ou `#FBE4E0` (> 6,6:1). Jamais `--jules-texte-deco` pour une information. |
| **Taille des cibles** | **44 × 44 px minimum** : boutons, cartes F (56 px), « Fermer », « Réessayer », « Voir toutes mes absences » (zone de 44 px de haut). |
| **Information jamais portée par la couleur seule** | Compte à rebours = icône ◷ + mot ; « En cours » = mot ; solde négatif = « − » + ⚠ + phrase ; confirmation = ✓ + « C'est téléchargé ! » ; erreur = ⚠ + texte. |
| **Libellés** | Chaque bouton a son libellé complet (« Ajouter l'absence du … à mon agenda »). Les icônes sont décoratives (masquées aux lecteurs d'écran). |
| **Titres** | Un seul titre principal (« Salut Christophe ! »). Titres de blocs : « Ton solde si tout est validé », « Jules te rappelle », « Mes prochaines absences », « Raccourcis » (masqué à l'écran, lu par les lecteurs d'écran). |
| **Annonces** | Confirmation du téléchargement : annonce polie (une fois). Refus et erreurs de bloc : annonce **immédiate**. Chargement : page « en cours » puis annonce « Accueil chargé ». |
| **Alternatives d'image (`alt`)** | Bandeau : « Jules, la mascotte, qui te fait coucou ». Carte astuce : « Jules, la mascotte, l'index levé » (pose officielle). Avatar du fil : « Jules » (une fois par groupe de messages). Aucune image n'est la seule porteuse d'une information. |
| **Mouvement** | Animations ≤ 200 ms, supprimées si « réduire les animations ». |
| **Astuce** | Carte statique (pas de défilement, pas de minuteur), repère « complémentaire » pour les lecteurs d'écran. |

### 10.2 Responsive

| Largeur | Disposition |
|---|---|
| **≥ 1280 px** (13 pouces et plus) | Barre latérale 240 px ; contenu centré, **largeur de lecture 880 px au plus** ; marges 40 px ; F en deux cartes côte à côte ; astuce visible |
| **1024 à 1279 px** (tablette horizontale) | Barre latérale 200 px ; marges 24 px ; même contenu ; astuce visible |
| **< 1024 px** (tablette verticale 768 px et téléphone 390 px) | **Disposition téléphone** : barre du bas, **pas d'astuce**, pas de barre latérale ; contenu **640 px au plus**, centré sur tablette ; F en deux cartes côte à côte dès 600 px, empilées en dessous ; le bouton « Ajouter à mon agenda » passe **sous** la ligne dès que la carte fait moins de 520 px ; aucun défilement horizontal |

### 10.3 Titres d'onglet (sans aucune donnée)

| Page | Titre de l'onglet |
|---|---|
| Accueil | « Accueil — jules. » |
| Mes absences | « Mes absences — jules. » |
| Détail d'une demande | « Mes absences — jules. » (pas de date ni de type) |
| Ma fiche | « Ma fiche — jules. » (jamais le nom) |
| Agenda | « Agenda — jules. » |
| Refus de téléchargement (page ouverte directement) | « Accès refusé — jules. » |

Jamais : le solde, un nombre de jours, une date, le nom de la personne, « En attente », ni le mot « agenda » associé à une absence précise. Le nom du fichier téléchargé reste **neutre** (`jules-absence-AAAA-MM-JJ.ics`).

---

## 11. Astuce de Jules du jour (H) — les 10 astuces, relues

**Où** : carte **JulesSidebarTip** (barre latérale, **ordinateur seulement**), pose `jules-officiel.webp`, titre « Astuce de Jules ». **Une par jour**, identique pour tous, rien n'est mémorisé (RG-GTA-149). **Contraintes de forme** (mon ajout) : **140 caractères au plus** pour tenir dans la carte (≈ 7 lignes de 16 caractères) ; jamais de santé, de motif, de donnée personnelle ; aucune mention du type d'une absence précise.

| N° | Texte de rh-metier | Texte relu proposé | Pourquoi |
|---|---|---|---|
| 1 | « Tes jours se comptent en jours ouvrés : du lundi au vendredi, sans les jours fériés. » | **Inchangé** | Conforme à RG-GTA-51 et 52 |
| 2 | « Une demi-journée vaut 0,5 j. Tu peux la choisir le premier et le dernier jour de ta demande. » | « Une demi-journée vaut 0,5 j. Tu peux la choisir au premier ou au dernier jour de ta demande. » | « le premier **et** le dernier » laisse croire que les deux sont obligatoires |
| 3 | « Clique sur « Poser un congé », choisis tes dates : la durée en jours ouvrés s'affiche avant l'envoi. » | « Clique sur « Poser un congé » et choisis tes dates : la durée en jours ouvrés s'affiche avant l'envoi. » | Phrase mal liée (virgule) |
| 4 | « Ton solde de CP et de RTT ne bouge pas quand tu envoies ta demande : il change quand elle est validée. » | **Inchangé** | Conforme à RG-GTA-75 ; « CP » et « RTT » désignent des soldes (Q2) |
| 5 | « Une demande en attente, tu peux l'annuler à tout moment. » | « Tu peux annuler une demande en attente à tout moment. » | Tournure plus naturelle |
| 6 | « Une absence validée, tu peux l'annuler jusqu'à la veille de son début. Pour un CP ou une RTT, les jours reviennent sur ton solde. » (≈ 130 caractères) | « Tu peux annuler une absence validée jusqu'à la veille de son début. Tes jours de CP ou de RTT te sont rendus. » | Plus court ; « te sont rendus » plus clair que « reviennent ». Conforme à A-04 (« Possible jusqu'au dim. 20/12 » pour un début le 21/12) ; **dépend de RG-GTA-77** |
| 7 | « Un week-end ou un jour férié dans ta période ne te coûte aucun jour. » | **Inchangé** | Conforme à RG-GTA-52 |
| 8 | « Tu retrouves toutes tes demandes, avec leur statut, dans « Mes absences ». » | **Inchangé** | Libellé exact du menu |
| 9 | « Une absence validée ? « Ajouter à mon agenda » télécharge un fichier à ouvrir dans ton agenda. » | « Sur une absence validée à venir, « Ajouter à mon agenda » télécharge un fichier à ouvrir dans ton agenda. » | Dit « à venir » (Q7 A) ; évite de promettre le bouton sur toute absence validée |
| 10 | « Le fichier d'agenda ne se met pas à jour tout seul : si tu annules une absence, supprime-la aussi de ton agenda. » | **Inchangé** | Reprend l'avertissement de RG-GTA-153 |

**Liste réduite (freelance, stagiaire)** : astuces **1, 2, 7, 8, 9, 10** (aucune ne parle de solde ni d'annulation d'un congé payé).

**Rendu de la carte** (ordinateur, 22 px de large dans le croquis ; 15/12/2026 = astuce 9 pour 1004) :

```
┌──────────────────┐
│ Astuce de Jules  │
│ Sur une absence  │
│ validée à venir, │
│ « Ajouter à mon  │
│ agenda »         │
│ télécharge un    │
│ fichier à ouvrir │
│ dans ton agenda. │
│  (Jules, buste)  │
└──────────────────┘
```

**Deux points à signaler à rh-metier** (voir aussi « Questions ») :

1. **Erreur de calcul probable dans RG-GTA-149** : pour la liste réduite le 15/12/2026, (349 − 1) modulo 6 = **0** (348 = 6 × 58), donc la **1re** astuce de la liste réduite, soit l'astuce **1**, et **non** l'astuce 9. Le critère « 1062 le 15/12/2026 : astuce 9 » est à corriger (le sens du critère — pas de solde — reste vrai pour l'astuce 1).
2. **Astuces 9 et 10 dépendent de la fonction « Ajouter à mon agenda »**, rangée en priorité P2 par rh-metier. Si elle n'est pas livrée, ces deux astuces doivent être **retirées** et N passe à 8 (4 pour la liste réduite) : l'astuce du jour **change alors** pour toutes les dates (à rejouer pour la démonstration).

---

## 12. « Vue collaborateur » d'un MANAGER ou d'un RH_ADMIN

Même accueil, mêmes blocs A, fil, B, F, H, **uniquement leurs propres données** (RG-GTA-154). Le sélecteur de vue existant (A-05) ne change pas. Exemples : **1002** lit « 8,4 j de CP et 0,7 j de RTT » et ne voit **aucune** absence de 1004 ; **1091** lit « 0,7 j de CP et 5,2 j de RTT » ; **1015** (RH_ADMIN, freelance) voit l'accueil de freelance (cas 3).

| Point | Règle de maquette |
|---|---|
| Bouton « Ajouter à mon agenda » | Seulement sur **leurs propres** absences (bloc B, « Mes absences »). **Jamais** sur l'absence d'une autre personne dans la vue manager ou RH (Agenda d'équipe A-09, fiche A-10, A-14). |
| « Mon agenda » | Présent (Q6 A). Si Q6 B : **masqué en Vue collaborateur** tant que la page Agenda n'est pas vérifiée ; il reste « Ma fiche » seule, pleine largeur. |
| Interdits | « Demandes à valider », compteur, « Qui est absent cette semaine ? », 9-box : **aucun**, **pas même un lien grisé** |
| Barre du bas | MANAGER : Accueil · Agenda · Équipe · Moi ; RH_ADMIN : Accueil · Agenda · Équipe · Admin (A-01, §17.1 de `absences.md`) |

---

## 13. Catalogue des libellés et messages

Tutoiement, une phrase = **ce qui se passe, pourquoi, quoi faire** quand c'est possible. Textes en **gras** = reprise **exacte** d'une règle ; les autres sont **mes propositions**.

| Code | Où | Texte |
|---|---|---|
| M-ACC-01 | Chargement long (> 10 s) | « C'est plus long que prévu. Ça continue, tu peux rester sur la page. » |
| M-ACC-02 | Erreur d'un bloc | **« Ce bloc n'a pas pu être chargé. Recharge la page. »** + « Réessayer » |
| M-ACC-03 | Solde du bandeau non chargé | « Ton solde n'a pas pu être chargé. Recharge la page. » |
| M-ACC-04 | Fil vide | **« Tout est à jour. »** |
| M-ACC-05 | B vide | **« Aucune absence à venir. »** + « Quand une absence sera validée, elle apparaîtra ici. » |
| M-ACC-06 | A, une ligne | **« CP : 13,4 j · en attente de validation : 3,0 j · il te resterait 10,4 j. »** (RTT : même forme) |
| M-ACC-07 | A, solde négatif | **« Attention : si tout est validé, ton solde sera négatif. Une demande risque d'être refusée. »** |
| M-ACC-08 | A, légende | « Ton solde ne bouge que lorsqu'une demande est validée. » |
| M-ACC-09 | G, un brouillon avec dates | **« Tu as une demande non envoyée (du 11/01 au 12/01). »** + « Reprendre » |
| M-ACC-10 | G, sans dates | **« Tu as une demande non envoyée. »** + « Reprendre » |
| M-ACC-11 | G, plusieurs | **« Tu as 2 demandes non envoyées. »** + « Voir mes absences » |
| M-ACC-12 | B, titre | « Mes prochaines absences » |
| M-ACC-13 | B, phrase avant le clic | « « Ajouter à mon agenda » télécharge un fichier. Il n'est pas relié à ton agenda et ne suit pas une annulation. » |
| M-ACC-14 | B, lien | « Voir toutes mes absences » |
| M-ACC-15 | Compte à rebours | « aujourd'hui » · « demain » · « dans N jours » · « dans N semaines » · « dans N mois » · « En cours » |
| M-ACC-16 | F | « Ma fiche » · « Mon agenda » |
| M-ACC-17 | Bandeau freelance | **« Tes congés se gèrent hors solde : pose une absence « Autre » quand tu n'es pas disponible. »** ; bouton « Déclarer mon indisponibilité » |
| M-AGD-01 | Bouton | « Ajouter à mon agenda » ; en cours : « Préparation… » |
| M-AGD-02 | Confirmation | **« C'est téléchargé ! Ouvre le fichier pour l'ajouter à ton agenda. Les demi-journées y apparaissent en journée entière. Si l'absence est annulée, supprime-la aussi de ton agenda : ce fichier ne se met pas à jour tout seul. »** + « Fichier : jules-absence-AAAA-MM-JJ.ics » + « Fermer » |
| M-AGD-03 | Titre de refus | « Le fichier n'a pas été créé. » |
| M-AGD-04 | Refus, autrui ou inconnu | **« Oups, cette page n'est pas pour toi. »** |
| M-AGD-05 | Refus, non validée ou annulée | **« Cette absence n'est pas validée : tu ne peux pas l'ajouter à ton agenda. »** |
| M-AGD-06 | Refus, terminée | **« Cette absence est terminée. »** |
| M-AGD-07 | Refus, Maladie | **« Cette absence ne peut pas être ajoutée à ton agenda. »** |
| M-AGD-08 | Annulation d'une absence validée (à ajouter dans la fenêtre d'annulation A-04) | **« Si tu l'avais ajoutée à ton agenda, pense à l'y supprimer : ça ne se fait pas tout seul. »** |

Aucun message n'emploie « erreur 403 », « null », « fichier .ics » (on dit « fichier » ; l'extension n'apparaît que dans le nom du fichier).

---

## 14. Mise à jour d'A-16 (`absences.md` §15)

Si Q5 A est retenue, A-16 est **aligné** sur cette maquette : titre du fichier « Absent(e) » **seul**, **sans description** ; message de confirmation de RG-GTA-150 ; bouton présent seulement sur une absence validée, à venir ou en cours, hors Maladie. Je l'ai **déjà modifié** dans `absences.md` (§15, marqué « hypothèse Q5 A, à confirmer »). Autres reports à faire si la maquette est validée :

| Maquette | À reporter |
|---|---|
| A-01 (§3) | Ajouter A, B, F, G ; l'astuce affichée n'est plus fixe mais « du jour » ; bandeau téléphone avec 2 boutons |
| A-04 (§5.3, §5.4) | Libellé « Ajouter à mon agenda » sans « (.ics) » ; phrase M-AGD-08 dans la fenêtre d'annulation d'une absence validée |
| A-06 (§7.1) | Ligne « Brouillon non envoyé » (G) |

---

## 15. Questions de design restantes

| N° | Question | Mon choix provisoire |
|---|---|---|
| **D-1** | Le message de téléchargement est un **encart qui reste** (fermable), non un toast qui disparaît. Accord ? | Encart persistant (texte long, WCAG 2.2.1) |
| **D-2** | **Phrase d'avertissement avant le clic** sous le titre de B (M-ACC-13) : ok, ou trop de texte ? | Je la garde : c'est l'acte de téléchargement informé |
| **D-3** | Le bandeau **téléphone** gagne « Voir mes absences » (A-01 mobile n'avait qu'un bouton). Ok ? | Oui, par cohérence avec l'ordinateur (Q8 A) |
| **D-4** | Phrase « Quand une absence sera validée, elle apparaîtra ici. » sous « Aucune absence à venir. » : ok ? | Oui (rien d'autre ne guide la personne) |
| **D-5** | « Mon agenda » est **doublon** de la barre du bas sur téléphone : on le garde ou on le masque en dessous de 1024 px ? | On le garde |
| **D-6** | Le « ● Nouveau » du rappel dans A-01 laisse croire à un état « vu / pas vu ». On le **retire** de tous les rappels (comme sur ma maquette) ? | Retiré, aucune mention de « nouveau » |
| **D-7** | **Refus d'export** : même bannière **sans Jules** pour les cinq cas (pour ne rien trahir). Cela diffère de la page A-15 « Accès refusé » avec Jules gêné. Ok ? | Oui |
| **D-8** | La phrase « Les demi-journées y apparaissent en journée entière » est **toujours** affichée (texte fixe de RG-GTA-150), même sans demi-journée. On l'affiche seulement si l'absence en contient une (le serveur le sait) ? | Texte fixe, comme écrit |
| **D-9** | Pour un freelance, B s'appelle « Mes prochaines absences » (même mot que partout). Préfères-tu « indisponibilités » ? | « absences » |
| **D-10** | Faut-il un **filtre de largeur** : à 1280 px la colonne unique de 880 px laisse un vide à droite. Acceptable ? | Oui (lisibilité, 13 pouces) |

**Pour rh-metier** : erreur de calcul de l'astuce de la liste réduite (§11 point 1) ; dépendance des astuces 9 et 10 à la livraison de la fonction agenda (§11 point 2) ; texte « Quand une absence sera validée… » à valider.

---

## 16. Points d'attention pour le développeur

1. **Un seul grand Jules** : le bandeau. Ne pas ajouter de JulesState « vide » ni « erreur » sur l'accueil ; les erreurs de bloc sont des bannières sans Jules.
2. **Le serveur n'envoie jamais le type** ; il envoie seulement les dates, la durée et le texte du compte à rebours (ou la date de début pour que l'écran le calcule **avec la date de Paris**). Le bouton agenda doit être déduit d'un indicateur calculé par le serveur, et le serveur **revérifie** à chaque téléchargement (RG-GTA-152).
3. **Aucun état** : rien dans la base ni dans le navigateur pour « encart fermé », « fichier déjà téléchargé », « astuce vue ». Un rechargement réaffiche tout.
4. **Astuce du jour** : liste constante dans le code (10 textes, sous-liste 1, 2, 7, 8, 9, 10) ; index = ((jour de l'année à Paris − 1) modulo N) + 1. Si l'astuce n'a pas pu être choisie, ne pas afficher la carte.
5. **Un bloc en erreur n'empêche pas les autres** (chargements séparés, bouton « Réessayer » par bloc).
6. **Ordre du DOM = ordre visuel** : bandeau, A, fil, B, F ; la carte astuce vient en dernier dans le DOM mais reste en barre latérale.
7. **Nom du fichier et réponse** : `jules-absence-AAAA-MM-JJ.ics`, UTF-8, non mis en cache ; aucun nom, matricule ni type dans le nom, le titre ou l'adresse.
8. **Titres d'onglet** : constants, jamais construits avec une donnée de la personne.
9. **Vue collaborateur** : mêmes composants avec les données de la session ; en vue manager ou RH, ne jamais afficher le bouton sur l'absence d'une autre personne.
10. **Priorité** (rh-metier) : A, F, H d'abord ; B, G, puis I (branche et PR à part, D-048). Aucune nouvelle fonction après le 06/01/2027.
