# E-01 — Formulaires d'entretien par famille de postes : challenge produit (14/12/2026)

> **Statut : Proposée.** Étape 0 du circuit. Priorité confirmée par Éloïse SCHMIT le 14/12 : « en prio, la création des formulaires pour la suite » (E-01 est le socle de E-02, E-03, E-04, E-07, E-08). Périmètre : module C seulement.

## 1. Besoin
Le manager part aujourd'hui d'une page blanche pour ses objectifs, les compétences sont celles du CSV (texte libre), les souhaits sont 3 champs libres. La RH veut des **modèles par famille de postes** (un par service + « Générique »), un **socle CDC intouchable** et un **bloc métier** qu'elle personnalise.

## 2. Découpage proposé (3 livraisons, une à la fois)
| Livraison | Contenu | Écrans nouveaux | Valide quoi |
|---|---|---|---|
| **E-01a Modèles** | Onglet RH « Formulaires » (liste + page d'un modèle), bibliothèque d'objectifs types et de compétences métier par famille, attribution automatique du modèle à la création de campagne, bouton « Choisir dans les objectifs types » dans le panneau | **2** (liste, page modèle) | nouvelles règles RG-ENT-33 à 38, nouveaux écrans |
| **E-01b Souhaits structurés** | Section 4 en choix (type, horizon, poste ou famille visés, compétences à développer) + commentaire libre | 0 (panneau existant) | RG-ENT-39 ; migration des 3 champs libres |
| **E-01c Point d'étape (mi-année)** | Panneau « Point d'étape » : objectifs de l'annuel signé, commentaire par objectif, pas d'évaluation globale | 0 (variante du panneau) | **modifie RG-ENT-16** (écart) ; dépend de E-02 pour le % d'avancement |

## 3. Alternatives et arbitrages
| Option | Verdict |
|---|---|
| Un modèle par **poste** | Refusée : 100 personnes, trop de modèles à tenir |
| Un modèle par **service** + Générique (demande d'Éloïse) | **Retenue** : 9 familles + 1 |
| Modèles éditables par le manager | Refusée : casse la comparabilité pour la 9-box ; le manager **utilise** |
| Modifier un modèle déjà utilisé | Refusée : on **duplique** (l'historique des entretiens signés reste intact) |
| Nouvel onglet « Formulaires » | **Retenu** (RH seulement, entre Campagnes et À réaliser), mais **pas** de page « Dispositifs » ici (E-03) |
| Copier le modèle dans chaque entretien au lancement | **Retenu** : l'entretien garde une **copie figée** des compétences et objectifs types proposés, donc modifier ou désactiver un modèle ne change aucun entretien existant |

## 4. Note /50 (E-01a, l'écran le plus lourd)
| Critère | /5 | Justification |
|---|---|---|
| Réduction des clics | 4 | Objectifs pré-remplis par famille au lieu de page blanche |
| Simplicité | 3 | 2 écrans et une notion nouvelle (modèle) ; limitée par le socle verrouillé |
| Valeur utilisateur | 5 | Comparabilité, gain de temps du manager, base de E-02 à E-09 |
| Respect du CDC | 4 | Le socle des 5 sections et le contrôle 100 % restent identiques (§8.2) |
| Respect RGPD | 4 | Aucune donnée personnelle dans un modèle ; souhaits (E-01b) en accès restreint |
| Compatibilité mobile | 4 | Tableau défilant, page modèle en une colonne |
| Cohérence avec Jules | 4 | Réutilise EnTetePage, onglets, tableaux, bannières existants |
| Cohérence avec le produit | 4 | Même schéma que « Campagnes » (liste + création) |
| Modernité | 4 | Bibliothèque de modèles, duplication |
| Impact soutenance | 5 | Montre l'analyse métier par famille de postes |
| **Total** | **41/50** | **Go**, en 3 livraisons |

## 5. Questions pour l'équipe (à trancher avant le code)
1. **Mi-année** : OK pour modifier RG-ENT-16 (mi-année sans évaluation globale ni effet 9-box, panneau « Point d'étape ») ? Écart au CDC §8.1 à consigner.
2. **Objectifs types** : OK pour les exemples de familles de la demande (VENTES, RH, COMPTA, LOG, IT), et pour que **rh-metier propose** MKT, JUR, ACHAT, DIR et Générique (liste à relire par vous) ?
3. **Souhaits (E-01b)** : OK pour **conserver** les 3 champs libres existants en lecture sur les anciens entretiens signés et n'utiliser les choix structurés que pour les nouveaux ?
4. **Ordre** : OK pour E-01a d'abord, puis E-01b, puis E-01c (qui attend E-02) ?

## 6. À transmettre
rh-metier : RG-ENT-33 à 39 (fichier `docs/regles/module-c-entretiens.md`, section « E-01 »). rgpd-securite : droits et journalisation (`docs/rgpd/module-c-et-assistant.md`). ux-ui : `docs/maquettes/module-c-e01-formulaires.md`.
