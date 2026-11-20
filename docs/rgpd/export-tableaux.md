# Avis RGPD et sécurité : export des 3 listes (absences, candidats, entretiens)

> **Statut** : avis de rgpd-securite, 20/11/2026, sur `docs/regles/export-tableaux.md` (RG-EXP-01 à 12, D-099 / D-105). Aucun code relu à ce stade : ce sont des contrôles à vérifier à l'audit.
> **Idée directrice** : un fichier exporté sort de l'application et n'est plus protégé par les droits. On exporte donc ce que la personne voit déjà, jamais plus.
> **Verdict** : les règles sont conformes sur les droits, les colonnes et la journalisation. **4 non-conformités** à corriger dans les règles (section 9), aucune bloquante.

## 1. Matrice des droits par rôle et par vue

Profils : RH = RH_ADMIN en vue RH ; Mgr ligne = manager, périmètre légitime ; Mgr hors = manager hors périmètre ; Collab = COLLABORATEUR ; RH-M = RH_ADMIN en vue manager ; RH-C = RH_ADMIN en vue collaborateur.

| Liste | RH | Mgr ligne | Mgr hors | Collab | RH-M | RH-C | Cas de contournement à tester |
|---|---|---|---|---|---|---|---|
| Absences | Toutes, tous statuts sauf Brouillon | Validées, actifs de sa ligne, jamais les siennes | Refus (403) | Refus, aucun bouton | Comme un manager (sa ligne) | Refus | 1004 appelle l'export directement ; 1091 en vue collaborateur appelle l'API ; liste `salaires` ou `journal-absences` |
| Candidats (une offre) | Toute offre | Offre rattachée seulement, pas d'extension à la ligne | Refus neutre (même réponse qu'une offre inexistante) | Refus | Offres rattachées à lui seulement | Refus | 1094 envoie l'identifiant de l'offre de 1002 ; identifiant inexistant |
| Entretiens (une campagne) | Tous | Actifs de sa ligne, hors le sien | Refus ou fichier vide sans révéler la campagne | Refus | Comme un manager | Refus | 1042 appelle l'export ; manager qui passe l'identifiant d'une campagne hors ligne |

## 2. Contrôle côté serveur et appel direct

- **CT-EXP-01** : le serveur lit l'identité et le rôle dans la session, puis la **vue active** côté serveur. Il ignore tout rôle, périmètre, liste de collaborateurs ou colonne envoyé par le navigateur autrement que comme simple demande à valider.
- **CT-EXP-02** : le périmètre (ligne hiérarchique, offre rattachée) est **recalculé** à chaque appel. Un identifiant d'offre ou de campagne n'est jamais cru sur parole.
- **CT-EXP-03** : refus identique (message et temps de réponse proches) pour une offre inexistante et une offre non rattachée ; pas de fuite d'existence (RG-REC-07).
- **CT-EXP-04** : un nom de liste inconnu est refusé comme un tableau inconnu.

## 3. Colonnes exclues (liste fermée côté serveur)

- **CT-EXP-05** : liste blanche de colonnes par liste et par profil ; toute colonne hors liste refuse **tout** l'export, sans fichier partiel.
- **CT-EXP-06** : **le mot « Maladie » n'apparaît nulle part** (cellules, en-têtes, feuille « Informations », nom de fichier, journal). **Aucun type d'absence** pour aucun rôle (réponse A de QX-01, que je confirme : donnée de santé art. 9, déjà tranchée D-051 pour le manager).
- **CT-EXP-07** : jamais d'e-mail ni de téléphone de candidat (réponse A de QX-02, confirmée : minimisation art. 5 §1 c), ni CV, notes, motif de refus, salaire, date de naissance, potentiel, 9-box, évaluations.
- **CT-EXP-08** : recherche dans toutes les cellules du fichier de test de 5850,40 (salaire fictif), d'une date de naissance et de « Maladie » : zéro résultat.

## 4. Neutralisation des formules

- **CT-EXP-09** : tout texte commençant par `=`, `+`, `-`, `@`, tabulation ou retour chariot reçoit une apostrophe en CSV et est écrit comme texte en Excel. Test avec une source `=HYPERLINK(...)` et un nom `@x`.
- **CT-EXP-10** : la neutralisation s'applique à **toutes les cellules texte**, pas seulement à une liste de champs (voir non-conformité N-02).

## 5. Journalisation, volume et débit

- **CT-EXP-11** : la trace est écrite **avant** l'envoi ; si l'écriture échoue, aucun fichier. Contenu : auteur (identifiant), vue, liste, format, nombre de lignes, colonnes, filtres par code, identifiant d'offre ou de campagne, motif de refus. **Jamais** de nom, de valeur, ni de texte de recherche (« recherche : présente »).
- **CT-EXP-12** : la trace n'est ni modifiable ni supprimable par un utilisateur applicatif ; lecture réservée à RH_ADMIN (vue RH).
- **CT-EXP-13** : 5 000 lignes acceptées, 5 001 refusées ; 5 exports par 10 minutes et par personne, tous tableaux confondus. **Le compteur doit être partagé entre toutes les instances du serveur** (en base), pas gardé en mémoire d'une instance Vercel, sinon la limite est contournable.
- **CT-EXP-14** : un 6e export refusé est tracé.

## 6. Conservation et fichier hors application

- Aucune conservation du fichier côté serveur : fabrication en mémoire, aucune écriture disque ou stockage (**CT-EXP-15**, vérifier aussi qu'il n'y a ni cache ni lien de téléchargement réutilisable).
- Candidats : durée de conservation en base 2 ans après le dernier contact (CNIL, RG-REC-21) ; les candidatures purgées ne sortent plus. **Mais un fichier déjà exporté n'est pas purgé** : voir N-01.
- **CT-EXP-16** : les propriétés du fichier Excel ne contiennent ni nom d'auteur ni identifiant de compte ; le nom de fichier ne contient aucune donnée personnelle (RG-EXP-12).

## 7. Risques de recoupement

- **Entre exports** : le manager obtient des dates d'absence de sa ligne sans type ni date de demande (bien). Plusieurs exports successifs ne lui apprennent rien de plus que l'écran « Qui est absent ». Le RH, lui, voit durée et statut : acceptable car il a déjà accès à ces données à l'écran.
- **Candidats** : le manager rattaché obtient noms, étape et source ; en croisant avec les entretiens d'équipe, il peut repérer un **candidat interne** (RG-REC-22). Risque faible, déjà présent à l'écran ; ne pas exporter d'identifiant de collaborateur (déjà prévu).
- **Avec le tableau de bord RH** (seuil de 5, RG-TBRH) : le RH détient déjà le détail nominatif, donc pas de ré-identification nouvelle. Le risque existe seulement si un export manager était croisé avec des agrégats : ce n'est pas possible, le manager n'accède pas au tableau de bord RH. **CT-EXP-17** : vérifier qu'aucun export (RH comme manager) ne contient d'effectif par catégorie de moins de 5, ni d'agrégat du tableau de bord.
- **Filtres** : un manager qui filtre « Refusé » ou « Intégré » obtient un sous-ensemble ; accepté car lisible à l'écran pour l'offre rattachée.

## 8. Cas à transmettre à testeur-qa

Les cas CT-EXP-01 à 17, plus : 1004, 1042 et 1094 en appel direct sur les 3 listes ; 1091 en vue collaborateur ; colonnes « Type », « Statut » et « E-mail » ajoutées par appel direct ; source `=1+1` ; journal lu par 1091 (aucun nom).

## 9. Non-conformités réelles et corrections

| N° | Gravité | Problème (en clair) | Correction attendue | Test |
|---|---|---|---|---|
| N-01 | Majeure | L'avertissement de confidentialité n'existe qu'en Excel (feuille « Informations »). Le **CSV**, format le plus courant, part sans aucune mention, et rien n'indique que le fichier de candidats doit être détruit (2 ans maximum après le dernier contact). | Afficher **à l'écran, avant le téléchargement**, pour les deux formats : « Document confidentiel, données personnelles. Ne pas diffuser, ne pas conserver au-delà du besoin, supprimer le fichier après usage. » Pour les candidats, ajouter « Ne pas conserver plus de 2 ans après le dernier contact ». Reprendre la mention dans la feuille Excel. | Exporter en CSV et en Excel : le message apparaît avant le fichier dans les deux cas. |
| N-02 | Mineure | La neutralisation des formules cite certaines saisies libres (noms, intitulés, sources) mais pas toutes (service et évaluateur viennent de l'import CSV, également libre). | Appliquer la règle à **toute cellule texte**, sans liste. | Service `=2+2` à l'import, exporté : `'=2+2`. |
| N-03 | Mineure | Le journal des exports n'a pas de durée de conservation. | Fixer 12 mois (recommandation CNIL pour les traces d'accès, entre 6 et 12 mois), puis purge ; à consigner dans `docs/decisions.md`. | Entrée de plus de 12 mois absente après la purge. |
| N-04 | Mineure | Les refus comptent-ils dans la limite de 5 exports ? Si non, on peut tester sans fin des identifiants d'offre. | Compter aussi les tentatives refusées dans la limite de débit. | 5 refus de 1094 puis un 6e : « Trop d'exports ». |

## 10. Question pour l'équipe

- **Q-EXP-RGPD-01** : durée du journal des exports (recommandation : 12 mois, voir N-03). À consigner dans `docs/decisions.md` par l'orchestrateur.
