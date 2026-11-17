/**
 * Constantes métier de l'import CSV des collaborateurs.
 * Source : docs/regles/import-csv.md (RG-GTA-01 à 43) et docs/decisions.md.
 * Les listes fermées sont écrites dans le code (aucun écran ne permet de les modifier, I-12).
 */

/** RG-GTA-07 : 16 colonnes obligatoires (présence de la colonne dans l'en-tête). */
export const COLONNES_OBLIGATOIRES = [
  "id_collaborateur",
  "nom",
  "prenom",
  "email",
  "date_naissance",
  "date_embauche",
  "type_contrat",
  "code_service",
  "intitule_poste",
  "niveau_classification",
  "salaire_brut_mensuel",
  "taux_temps_travail",
  "solde_cp",
  "solde_rtt",
  "id_manager",
  "profil_acces",
] as const;

/** RG-GTA-07 : 3 colonnes facultatives. */
export const COLONNES_FACULTATIVES = ["niveau_formation", "competences_cles", "date_fin_contrat"] as const;

export type NomColonne = (typeof COLONNES_OBLIGATOIRES)[number] | (typeof COLONNES_FACULTATIVES)[number];

export const TOUTES_COLONNES: readonly NomColonne[] = [...COLONNES_OBLIGATOIRES, ...COLONNES_FACULTATIVES];

/** RG-GTA-09 : valeurs obligatoires (id_manager peut être vide). */
export const VALEURS_OBLIGATOIRES: readonly NomColonne[] = COLONNES_OBLIGATOIRES.filter((c) => c !== "id_manager");

/** RG-GTA-36 : colonnes de texte soumises au contrôle des formules (D-037). */
export const COLONNES_TEXTE: readonly NomColonne[] = [
  "nom",
  "prenom",
  "email",
  "type_contrat",
  "code_service",
  "intitule_poste",
  "niveau_classification",
  "profil_acces",
  "niveau_formation",
  "competences_cles",
];

export const COLONNES_DATE: readonly NomColonne[] = ["date_naissance", "date_embauche", "date_fin_contrat"];

export const COLONNES_DECIMALES: readonly NomColonne[] = [
  "salaire_brut_mensuel",
  "taux_temps_travail",
  "solde_cp",
  "solde_rtt",
];

/** Colonnes dont la valeur est masquée hors de l'écran de fin d'import (D-026 QR-02). */
export const COLONNES_SENSIBLES: readonly NomColonne[] = ["salaire_brut_mensuel", "date_naissance"];

/** Libellés RH affichés avec le nom technique (D-027 Q-UX-03). */
export const LIBELLES_COLONNES: Record<NomColonne, string> = {
  id_collaborateur: "Identifiant",
  nom: "Nom",
  prenom: "Prénom",
  email: "Adresse e-mail",
  date_naissance: "Date de naissance",
  date_embauche: "Date d'embauche",
  type_contrat: "Type de contrat",
  code_service: "Code service",
  intitule_poste: "Intitulé de poste",
  niveau_classification: "Niveau de classification",
  salaire_brut_mensuel: "Salaire brut mensuel",
  taux_temps_travail: "Taux de temps de travail",
  solde_cp: "Solde CP",
  solde_rtt: "Solde RTT",
  id_manager: "Manager",
  profil_acces: "Profil d'accès",
  niveau_formation: "Niveau de formation",
  competences_cles: "Compétences clés",
  date_fin_contrat: "Date de fin de contrat",
};

/** RG-GTA-14 */
export const TYPES_CONTRAT = ["CDI", "CDD", "Alternance", "Stage", "Freelance"] as const;
export type TypeContrat = (typeof TYPES_CONTRAT)[number];

/** RG-GTA-14 */
export const PROFILS_ACCES = ["RH_ADMIN", "MANAGER", "COLLABORATEUR"] as const;
export type ProfilAcces = (typeof PROFILS_ACCES)[number];

/** RG-GTA-15, D-005 : 9 codes service. */
export const CODES_SERVICE = ["RH", "IT", "COMPTA", "VENTES", "LOG", "MKT", "JUR", "DIR", "ACHAT"] as const;
export type CodeService = (typeof CODES_SERVICE)[number];

/** RG-GTA-42, D-037 : catégorie déduite du niveau de classification. */
export const CATEGORIES = ["Employé", "TAM", "Cadre", "Non déterminée"] as const;
export type Categorie = (typeof CATEGORIES)[number];

/** Clés comparées sans majuscules, sans accents et sans espaces autour (RG-GTA-42). */
export const TABLE_CATEGORIES: Record<string, Categorie> = {
  "employe n1": "Employé",
  "employe n2": "Employé",
  "employe n3": "Employé",
  "tam n1": "TAM",
  "tam n2": "TAM",
  "tam n3": "TAM",
  cadre: "Cadre",
  "cadre confirme": "Cadre",
  "cadre dirigeant": "Cadre",
};

/** RG-GTA-41, D-034 : liste fermée des 14 correspondances (comparaison exacte, majuscules comprises). */
export const CORRECTIONS_INTITULES: Readonly<Record<string, string>> = {
  "Directeurtrice commercial": "Directeur ou directrice commercial(e)",
  "Directeurtrice commerciale": "Directeur ou directrice commercial(e)",
  "Directeurtrice général": "Directeur ou directrice général(e)",
  "Directeurtrice achats": "Directeur ou directrice achats",
  "Directeurtrice juridique": "Directeur ou directrice juridique",
  "Directeurtrice marketing": "Directeur ou directrice marketing",
  "Contrôleuruse de gestion": "Contrôleur ou contrôleuse de gestion",
  "Contrôleureuse de gestion": "Contrôleur ou contrôleuse de gestion",
  "Développeuruse Full-Stack": "Développeur ou développeuse Full-Stack",
  "Développeureuse Full-Stack": "Développeur ou développeuse Full-Stack",
  "Préparateurtrice de commandes": "Préparateur ou préparatrice de commandes",
  "Administrateurtrice systèmes": "Administrateur ou administratrice systèmes",
  "Coordinateurtrice transport": "Coordinateur ou coordinatrice transport",
  Acheteuruse: "Acheteur ou acheteuse",
};

/** RG-GTA-37, RG-GTA-38, D-026 QR-12 */
export const LONGUEUR_MAX_VALEUR = 255;
export const TAILLE_MAX_OCTETS = 1024 * 1024; // 1 Mo
export const LIGNES_MAX = 5000;

/** RG-GTA-20 */
export const AGE_MIN_EMBAUCHE = 16;

/** Motifs de rejet manuel (D-036 (6), QR-17). */
export const MOTIFS_REJET = [
  "Erreur de saisie dans le fichier",
  "Personne inconnue",
  "Doublon",
  "Autre",
] as const;

export const AUTEUR_PRECHARGEMENT = "Pré-chargement (système)";
