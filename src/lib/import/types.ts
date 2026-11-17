import type { Categorie, CodeService, NomColonne, ProfilAcces, TypeContrat } from "./constantes";
import type { Encodage } from "./outils";

/** Niveaux d'anomalie affichés dans le rapport (RG-GTA-02, RG-GTA-03). */
export type Niveau = "rejet" | "incoherence" | "avertissement" | "conversion" | "information";

export interface Anomalie {
  /** Numéro de ligne physique (en-tête = 1) ; null pour une anomalie globale. */
  ligne: number | null;
  idCollaborateur: number | null;
  colonne: NomColonne | null;
  /** Valeur fautive (tronquée à 50 caractères). Masquée à l'enregistrement si colonne sensible. */
  valeur: string | null;
  niveau: Niveau;
  /** Code du catalogue de messages (M-IMP-xx), non affiché. */
  code: string;
  raison: string;
  /** « Ce qui a été fait ». */
  action: string;
  /** Proposition de conversion du taux (D-028). */
  proposition?: number;
}

/** Collaborateur normalisé, prêt à être enregistré. */
export interface Collaborateur {
  id_collaborateur: number;
  nom: string;
  prenom: string;
  email: string;
  date_naissance: string;
  date_embauche: string;
  type_contrat: TypeContrat;
  code_service: CodeService;
  intitule_poste: string;
  niveau_classification: string;
  categorie: Categorie;
  salaire_brut_mensuel: number;
  taux_temps_travail: number;
  /** null : non applicable (freelance, stagiaire) ou non chargé. */
  solde_cp: number | null;
  solde_rtt: number | null;
  id_manager: number | null;
  profil_acces: ProfilAcces;
  niveau_formation: string | null;
  competences_cles: string | null;
  date_fin_contrat: string | null;
}

/** État d'un collaborateur déjà en base, utilisé pour le réimport et les contrôles de contexte. */
export type CollaborateurEnBase = Collaborateur;

/** Valeurs d'une ligne après lecture et normalisation (texte), conservées pour une ligne en incohérence. */
export type ValeursLigne = Record<NomColonne, string>;

export interface ContexteImport {
  /** Date de référence du statut actif / inactif (AAAA-MM-JJ). D-014 : date du jour en production. */
  dateReference: string;
  /** Identifiant du RH_ADMIN auteur ; null pour le pré-chargement. */
  auteurId: number | null;
  /** Collaborateurs actuellement en base. */
  existants: ReadonlyMap<number, CollaborateurEnBase>;
  /** Identifiants ayant une ligne en incohérence en attente (RG-GTA-34). */
  enAttente: ReadonlySet<number>;
}

export interface Conversions {
  encodage: Encodage;
  encodageConverti: boolean;
  separateur: "," | ";";
  separateurConverti: boolean;
  dates: { naissance: number; embauche: number; finContrat: number; total: number };
  nombres: number;
  intitules: { total: number; detail: { de: string; vers: string; lignes: number }[] };
}

export interface Compteurs {
  lues: number;
  importees: number;
  creees: number;
  misesAJour: number;
  sansChangement: number;
  actives: number;
  inactives: number;
  rejetees: number;
  incoherences: number;
  avertissements: number;
  lignesAvecAvertissement: number;
  absentsDuFichier: number;
}

export type ChampModifiable = Exclude<keyof Collaborateur, "id_collaborateur" | "solde_cp" | "solde_rtt">;

export interface MiseAJour {
  ligne: number;
  avant: CollaborateurEnBase;
  apres: Collaborateur;
  champs: (keyof Collaborateur)[];
}

export interface ModificationSensible {
  idCollaborateur: number;
  champ: "salaire_brut_mensuel" | "profil_acces" | "email" | "id_manager";
  ancienne: string | null;
  nouvelle: string | null;
  ligne: number | null;
}

export interface LigneEnIncoherence {
  ligne: number;
  idCollaborateur: number;
  nom: string;
  prenom: string;
  /** true si le collaborateur existe déjà en base (réimport, RG-GTA-34). */
  existant: boolean;
  valeurs: ValeursLigne;
  anomalies: Anomalie[];
  /** Proposition de conversion du taux (D-028), si applicable. */
  propositionTaux: number | null;
  /** Intitulé corrigé à l'import (affiché « corrigé à l'import »). */
  intituleCorrige: boolean;
}

export interface LigneRejetee {
  ligne: number;
  idCollaborateur: number | null;
  anomalies: Anomalie[];
}

export interface RefusFichier {
  code: string;
  message: string;
}

export interface ResultatImport {
  statut: "termine" | "refuse";
  refus: RefusFichier | null;
  conversions: Conversions | null;
  compteurs: Compteurs;
  /** Toutes les anomalies (globales d'abord, puis par ligne). Valeurs en clair. */
  anomalies: Anomalie[];
  creations: (Collaborateur & { ligne: number })[];
  misesAJour: MiseAJour[];
  sansChangement: number[];
  incoherences: LigneEnIncoherence[];
  rejets: LigneRejetee[];
  /** Identifiants dont la ligne en attente est remplacée par ce réimport (RG-GTA-34). */
  remplacees: number[];
  journal: ModificationSensible[];
  /** Champs modifiés de la fiche de l'auteur (RG-GTA-40). */
  modifieSaPropreFiche: string[] | null;
}
