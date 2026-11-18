/**
 * Fiche collaborateur (« Profil », D-057) : ce que chaque niveau de lecture a le droit de recevoir.
 * D-060 / maquette §7.1 : le RH_ADMIN reçoit salaire et date de naissance (masqués à l'écran par défaut) ;
 * le MANAGER ne les reçoit JAMAIS (absents de la réponse du serveur, pas seulement cachés) ; le
 * COLLABORATEUR reçoit les siens. La réponse est construite champ par champ (liste blanche).
 * Fonction pure, testée dans tests/collaborateurs-fiche.test.ts.
 */
import { ageA } from "@/lib/import/outils";
import type { Vue } from "./acces";

export type NiveauLecture = "rh" | "manager" | "soi";

/** Niveau de lecture : la vue RH lit en RH ; sinon sa propre fiche en « soi » ; sinon en « manager ». */
export function niveauLecture(vue: Vue, cibleId: number, moiId: number): NiveauLecture {
  if (vue === "rh") return "rh";
  return cibleId === moiId ? "soi" : "manager";
}

/** Colonnes lues en base selon le niveau : le salaire et la naissance ne sont même pas lus pour un manager. */
const COMMUNES = "id_collaborateur, nom, prenom, intitule_poste, code_service, type_contrat, date_embauche, date_fin_contrat, solde_cp, solde_rtt, id_manager";
export const COLONNES_FICHE: Record<NiveauLecture, string> = {
  manager: COMMUNES,
  soi: `${COMMUNES}, email, date_naissance, categorie, taux_temps_travail, salaire_brut_mensuel, niveau_formation, competences_cles`,
  rh: `${COMMUNES}, email, date_naissance, categorie, taux_temps_travail, salaire_brut_mensuel, niveau_formation, competences_cles, profil_acces`,
};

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
  solde_cp: number | null;
  solde_rtt: number | null;
  id_manager: number | null;
  email?: string;
  date_naissance?: string;
  categorie?: string;
  taux_temps_travail?: number;
  salaire_brut_mensuel?: number;
  niveau_formation?: string | null;
  competences_cles?: string | null;
  profil_acces?: string;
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
  manager: InfoManager | null;
  contrat: {
    type: string;
    dateEmbauche: string;
    dateFin?: string | null;
    taux?: number;
  };
  /** null = non applicable (freelance, stagiaire) ; négatif permis (D-017). */
  soldes: { cp: number | null; rtt: number | null };
  // Champs réservés (absents pour un manager)
  email?: string;
  dateNaissance?: string;
  age?: number;
  categorie?: string;
  salaireBrutMensuel?: number;
  niveauFormation?: string | null;
  competencesCles?: string | null;
  profilAcces?: string;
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
    contrat: { type: l.type_contrat, dateEmbauche: l.date_embauche },
    soldes: { cp: l.solde_cp ?? null, rtt: l.solde_rtt ?? null },
  };
  if (niveau === "manager") return f;

  // « rh » et « soi » : fiche complète (sans le profil d'accès pour « soi »)
  f.contrat.dateFin = l.date_fin_contrat;
  if (l.taux_temps_travail !== undefined) f.contrat.taux = l.taux_temps_travail;
  if (l.email !== undefined) f.email = l.email;
  if (l.date_naissance !== undefined) {
    f.dateNaissance = l.date_naissance;
    f.age = ageA(l.date_naissance, dateRef);
  }
  if (l.categorie !== undefined) f.categorie = l.categorie;
  if (l.salaire_brut_mensuel !== undefined) f.salaireBrutMensuel = l.salaire_brut_mensuel;
  if (l.niveau_formation !== undefined) f.niveauFormation = l.niveau_formation;
  if (l.competences_cles !== undefined) f.competencesCles = l.competences_cles;
  if (niveau === "rh") {
    if (l.profil_acces !== undefined) f.profilAcces = l.profil_acces;
    if (!actif && l.date_fin_contrat) f.echuLe = l.date_fin_contrat;
  }
  return f;
}
