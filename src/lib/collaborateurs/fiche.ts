/**
 * Fiche collaborateur (« Profil », D-057) : ce que chaque niveau de lecture a le droit de recevoir.
 * RG-GTA-47 à 49, D-060 : le salaire et la date de naissance ne figurent JAMAIS dans la fiche envoyée ;
 * ils sont transmis seulement après un clic « Afficher » (service de révélation, RG-GTA-48 point 4),
 * et jamais pour un manager. La réponse est construite champ par champ (liste blanche).
 * Fonction pure, testée dans tests/collaborateurs-fiche.test.ts.
 */
import { ageA } from "@/lib/import/outils";
import type { Vue } from "./acces";

export type NiveauLecture = "rh" | "manager" | "soi";

/**
 * Niveau de lecture selon la VUE (RG-GTA-98) : vue RH = « rh » ; vue collaborateur (sa propre fiche) = « soi » ;
 * vue manager = « manager », y compris pour sa propre fiche (RG-GTA-48 point 2 : un manager ne voit jamais
 * salaire ni naissance en vue manager).
 */
export function niveauLecture(vue: Vue): NiveauLecture {
  return vue === "rh" ? "rh" : vue === "collaborateur" ? "soi" : "manager";
}

/** Colonnes lues en base selon le niveau : jamais le salaire (lu seulement à la révélation). */
const COMMUNES = "id_collaborateur, nom, prenom, intitule_poste, code_service, type_contrat, date_embauche, date_fin_contrat, taux_temps_travail, solde_cp, solde_rtt, id_manager";
const COMPLETES = `${COMMUNES}, email, date_naissance, categorie, niveau_formation, competences_cles, adresse, code_postal, ville, telephone`;
export const COLONNES_FICHE: Record<NiveauLecture, string> = {
  manager: `${COMMUNES}, email`, // D-194 : l'e-mail professionnel (identifiant de connexion) est visible du manager de la ligne
  soi: COMPLETES,
  rh: `${COMPLETES}, profil_acces, id_rh_referent`,
};

/** Valeurs révélables sur demande (RG-GTA-48). */
export type ChampSensible = "salaire_brut_mensuel" | "date_naissance";
export const estChampSensible = (c: unknown): c is ChampSensible => c === "salaire_brut_mensuel" || c === "date_naissance";

/** Ancienneté en années et mois complets à la date de consultation (RG-GTA-47 point 1). */
export function anciennete(dateEmbauche: string, dateRef: string): { ans: number; mois: number } {
  const [a1, m1, j1] = dateEmbauche.split("-").map(Number);
  const [a2, m2, j2] = dateRef.split("-").map(Number);
  let total = (a2 - a1) * 12 + (m2 - m1);
  if (j2 < j1) total--;
  if (total < 0) total = 0;
  return { ans: Math.floor(total / 12), mois: total % 12 };
}

/** Ligne lue en base (colonnes selon le niveau). Les champs absents restent undefined. */
export interface LigneFiche {
  id_collaborateur: number;
  nom: string;
  prenom: string;
  intitule_poste: string;
  code_service: string;
  type_contrat: string;
  date_embauche: string;
  date_fin_contrat: string | null;
  taux_temps_travail: number;
  solde_cp: number | null;
  solde_rtt: number | null;
  id_manager: number | null;
  email?: string;
  date_naissance?: string;
  categorie?: string;
  niveau_formation?: string | null;
  competences_cles?: string | null;
  profil_acces?: string;
  /** D-580 : RH référent (vue RH seulement). */
  id_rh_referent?: number | null;
  /** D-171 : coordonnées facultatives (la personne et le RH seulement). */
  adresse?: string | null; code_postal?: string | null; ville?: string | null; telephone?: string | null;
}

export interface InfoManager {
  id: number;
  nom: string;
  prenom: string;
  /** false : « inactif », nom seul, sans lien (D-032). */
  actif: boolean;
  /** Lien vers sa fiche seulement si le serveur autorise cette fiche (QF-17). */
  lien: boolean;
}

export interface Fiche {
  niveau: NiveauLecture;
  id: number;
  nom: string;
  prenom: string;
  poste: string;
  service: string;
  actif: boolean;
  /** Date de fin de contrat d'un inactif (badge « contrat échu le … »), vue RH seulement. */
  echuLe?: string;
  /** Embauche à venir (RG-REC-44) : date d'embauche d'une personne pas encore active, vue RH seulement. */
  aVenirLe?: string;
  manager: InfoManager | null;
  contrat: {
    type: string;
    dateEmbauche: string;
    anciennete: { ans: number; mois: number };
    dateFin: string | null;
    taux: number;
  };
  /** null = non applicable (freelance, stagiaire) ; négatif permis (D-017). */
  soldes: { cp: number | null; rtt: number | null };
  // Champs réservés (absents pour un manager)
  email?: string;
  /** Âge calculé (la date elle-même n'est jamais dans la fiche). */
  age?: number;
  categorie?: string;
  /** Boutons « Afficher » proposés : la valeur n'est transmise qu'après le clic (RG-GTA-48). Vide pour un manager. */
  revelables: ChampSensible[];
  niveauFormation?: string | null;
  competencesCles?: string | null;
  profilAcces?: string;
  /** D-580 : RH référent (vue RH seulement) ; ses demandes de recrutement arrivent chez lui. */
  rhReferent?: number | null;
  /** D-171 : coordonnées facultatives, vues par la personne et le RH seulement (jamais par un manager). */
  adresse?: string | null; codePostal?: string | null; ville?: string | null; telephone?: string | null;
  /** D-164 : champs que la personne connectée peut modifier sur cette fiche (calculés par le serveur ; vide = lecture seule). */
  modifiables?: string[];
}

/** Construit la réponse par liste blanche : un champ non listé pour le niveau n'est jamais copié. */
export function construireFiche(
  l: LigneFiche,
  niveau: NiveauLecture,
  actif: boolean,
  manager: InfoManager | null,
  dateRef: string,
): Fiche {
  const f: Fiche = {
    niveau,
    id: l.id_collaborateur,
    nom: l.nom,
    prenom: l.prenom,
    poste: l.intitule_poste,
    service: l.code_service,
    actif,
    manager,
    contrat: {
      type: l.type_contrat,
      dateEmbauche: l.date_embauche,
      anciennete: anciennete(l.date_embauche, dateRef),
      dateFin: l.date_fin_contrat ?? null,
      taux: l.taux_temps_travail,
    },
    soldes: { cp: l.solde_cp ?? null, rtt: l.solde_rtt ?? null },
    revelables: [],
  };
  if (l.email !== undefined) f.email = l.email; // D-194 : visible aussi du manager
  if (niveau === "manager") return f; // ni naissance, ni âge, ni catégorie, ni formation, ni profil, ni coordonnées

  // « rh » et « soi » : fiche complète (sans le profil d'accès pour « soi »)
  if (l.date_naissance !== undefined && l.date_naissance !== null) f.age = ageA(l.date_naissance, dateRef);
  if (l.categorie !== undefined) f.categorie = l.categorie;
  if (l.niveau_formation !== undefined) f.niveauFormation = l.niveau_formation;
  if (l.competences_cles !== undefined) f.competencesCles = l.competences_cles;
  if (l.adresse !== undefined) f.adresse = l.adresse;
  if (l.code_postal !== undefined) f.codePostal = l.code_postal;
  if (l.ville !== undefined) f.ville = l.ville;
  if (l.telephone !== undefined) f.telephone = l.telephone;
  f.revelables = l.date_naissance === null ? ["salaire_brut_mensuel"] : ["date_naissance", "salaire_brut_mensuel"]; // D-569 : naissance absente = rien à révéler
  if (niveau === "rh") {
    if (l.profil_acces !== undefined) f.profilAcces = l.profil_acces;
    if (l.id_rh_referent !== undefined) f.rhReferent = l.id_rh_referent;
    if (!actif && l.date_embauche > dateRef) f.aVenirLe = l.date_embauche;
    else if (!actif && l.date_fin_contrat) f.echuLe = l.date_fin_contrat;
  }
  return f;
}
