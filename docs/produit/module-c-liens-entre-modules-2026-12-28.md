# Challenge produit : liens entre modules et idées de process (module C, 28/12/2026)

> Demande d'Éloïse SCHMIT (28/12/2026) : « le SIRH est connecté, les entretiens mènent à des dispositifs… une mise en relation pour un tutorat ». Document de pilotage : aucune règle n'est créée ici. Le CDC prime (§8 : le module est « entretiens et performance » ; le lien avec les autres modules est un ajout de l'équipe).

## 1. Ce qui est déjà connecté (à montrer en soutenance sans rien coder)

| Maillon | Où | Règle |
|---|---|---|
| Souhait d'évolution structuré (type, horizon, poste visé, compétences à développer) | Section 4 de l'entretien | RG-ENT-39 |
| Pistes calculées avec « Pourquoi cette piste ? » (CPF, VAE, mobilité interne, tutorat générique…), suivi À lancer / En cours / Fait | Sous la section 4 | RG-ENT-55, 56, 68 |
| Lien « Mobilité interne : offres ouvertes » → candidature interne (module B) | Piste « Mobilité interne » | RG-INT-01 à 16 |
| Vivier interne par compétences communes, postes clés, souhaits exprimés (RH seule, jamais visible du collaborateur) | Onglet Succession | RG-ENT-50 à 54, 65, 75 |
| Compétences du poste issues des offres du module B | Succession | RG-ENT-50 |
| Nouvel arrivant issu du recrutement (module B) → entretien de parcours | Campagnes | RG-ENT-20, 27 |
| Agenda croisé avec les absences (GTA) et les rendez-vous de recrutement | Programmer l'entretien | RG-ENT-72 |

La chaîne « je dis que je veux ce poste → pistes → offres ouvertes → candidature interne » existe donc déjà de bout en bout. Ce qui manque pour l'effet « mise en relation » est un seul maillon : le **tutorat** (Q-ENT-13).

## 2. Challenge A : RG-ENT-97, 98, 99 (validées le 28/12, D-673)

| Critère /5 | RG-ENT-97 reprise d'objectif | RG-ENT-98 aide dates | RG-ENT-99 avis interne |
|---|---|---|---|
| Réduction des clics | 4 | 5 | 3 |
| Simplicité | 4 | 5 | 3 |
| Valeur utilisateur | 4 | 2 | 3 |
| Respect du CDC | 5 (objectifs signés intacts, §8.3) | 5 | 3 (ajout hors §8 ; ne contredit pas §8.3 : aucun avis ne modifie l'évaluation) |
| Respect RGPD | 5 | 5 | 4 (vue limitée, jamais notes/potentiel) |
| Compatibilité mobile | 4 | 5 | 3 |
| Cohérence avec Jules | 3 | 3 | 3 |
| Cohérence produit | 5 | 5 | 3 |
| Modernité | 3 | 2 | 4 |
| Impact soutenance | 3 | 1 | 3 |
| **Total /50** | **40, Go** | **38, Go** | **32, Go avec réserves** |

- **Écrans** : aucun ajout. 97 = un bouton « Reprendre un objectif de 2026 » dans la section 3. 98 = une ligne d'aide dans la création de campagne. 99 = un bouton « Demander un avis » dans l'entretien et une carte dans la cloche ; la personne sollicitée ouvre une vue limitée (le seul écran nouveau, pas d'onglet).
- **Réserve de 99** : c'est la plus lourde (nouvelle table, droits d'une vue limitée, cloche) pour une valeur modeste et un risque de fuite si la vue limitée est mal découpée.

## 3. Challenge B : « le SIRH connecté » pour la soutenance

| Critère /5 | B1 rien de plus : script de démo | B2 tutorat minimal + badge « Départ prévu » | B3 « Dispositifs » léger (fiches + Mes pistes) |
|---|---|---|---|
| Réduction des clics | 5 | 3 | 3 |
| Simplicité | 5 | 3 | 3 |
| Valeur utilisateur | 4 | 4 | 2 |
| Respect du CDC | 5 | 3 (ajout hors §8) | 2 (ajout hors §8, proche module A) |
| Respect RGPD | 5 | 3 (consentement des deux, RG-ENT-52 à respecter) | 4 |
| Compatibilité mobile | 5 | 4 | 4 |
| Cohérence Jules | 3 | 3 | 2 |
| Cohérence produit | 5 | 4 | 3 |
| Modernité | 3 | 4 | 2 |
| Impact soutenance | 4 | 5 | 2 |
| **Total /50** | **44, Go** | **36, Go (limite)** | **27, Go avec réserves** |

- **B1** : zéro charge. On écrit dans le script de démo la chaîne du §1 en 4 minutes, avec les comptes de démo. C'est ce qui « montre que les modules se parlent ».
- **B2** : deux petits ajouts. (a) Dans Succession (RH seule), pour un poste visé : titulaires (mentors possibles) à côté des personnes qui ont exprimé ce souhait ; bouton « Proposer un tutorat » ; **chacun reçoit une invitation sans motif ni information sur l'autre ; rien n'est partagé avant l'accord des deux** ; jamais de potentiel, de note ni de mention « successeur » (RG-ENT-52). (b) Badge « Départ prévu le JJ/MM/AAAA » sur un poste clé dont le titulaire a une fin de contrat dans les 12 mois (donnée du CSV, sans rien de nouveau). Aucun écran de plus (onglet Succession et cloche existent). Charge : une table d'invitations, une fonction SQL, des droits, un écran de réponse dans la cloche.
- **B3** : faible gain sur le jury (les pistes existent déjà, l'info sur VAE/CPF aussi) et risque de glisser vers le module A. **No go recommandé** (D-673 inchangée sur ce point).

## 4. Charge et calendrier (D-672 : module C clos du 28 au 31/12, ensuite seulement du visuel jusqu'au 10/01)

| Chantier | Charge estimée | Remarque |
|---|---|---|
| RG-ENT-98 | 1 h | Texte d'aide seulement |
| RG-ENT-97 | 0,5 j | Un bouton, copie de l'intitulé et de l'indicateur |
| RG-ENT-99 | 1,5 j | Table, droits, vue limitée, cloche, tests |
| B2 tutorat + badge | 2 j | Table, SQL, droits, tests, recette |
| B1 script de démo | 0,25 j | Document seulement |

Les trois jours restants ne portent donc pas **tout** : 98 + 97 + B2 (≈ 2,5 j) tiennent, 99 en plus fait déborder. La recette E2E des écritures reste de toute façon limitée (une seule base, la production).

## 5. Arbitrages et recommandation

1. **B1 tout de suite** (script de démo avec la chaîne existante).
2. **98 puis 97** (petits, sans écran).
3. **B2 plutôt que 99** si on doit choisir : B2 donne l'effet « connecté » demandé pour la soutenance, 99 apporte peu de valeur visible. **99 : garder la règle Validée, coder seulement s'il reste du temps**, sinon limite connue.
4. **B2 réouvre** la décision D-673 sur le tutorat (Q-ENT-13) : à consigner comme validation humaine (déclencheur : nouvelle règle métier, nouvel écran dans la cloche).
5. **B3 : non**.

## 6. Points pour les autres skills

- **rh-metier** : formaliser Q-ENT-13 A et Q-ENT-14 A en règles RG-ENT-101 et 102 (Proposée) avec critères chiffrés (1004 souhaite le poste de 1030, etc.).
- **rgpd-securite** : consentement des deux avant tout partage ; l'invitation ne dit pas pourquoi (RG-ENT-52) ; aucun lien avec la 9-box ni le potentiel ; durée de conservation des invitations ; vue limitée de RG-ENT-99.
- **ux-ui** : bouton « Reprendre un objectif », ligne d'aide des dates, carte « Demande d'avis » dans la cloche, invitation au tutorat dans la cloche (accepter / refuser), badge « Départ prévu » (mot + icône, jamais la couleur seule).
