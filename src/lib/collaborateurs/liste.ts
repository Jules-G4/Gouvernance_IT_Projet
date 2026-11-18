/**
 * Liste des collaborateurs (RG-GTA-44, 46) : colonnes autorisées selon le niveau, construites champ par champ.
 * RH_ADMIN (vue RH) : identifiant, nom, prénom, poste, service, contrat, embauche, manager, soldes + statut,
 * e-mail, catégorie, taux, fin de contrat, formation, compétences. MANAGER (vue manager) : les 10 premières seulement.
 * JAMAIS : salaire, date de naissance, âge, profil d'accès. Fonction pure, testée.
 */
import { estActif } from "@/lib/import/moteur";

export type NiveauListe = "rh" | "manager";

export const COLONNES_LISTE: Record<NiveauListe, string> = {
  manager: "id_collaborateur, nom, prenom, intitule_poste, code_service, type_contrat, date_embauche, id_manager, solde_cp, solde_rtt",
  rh: "id_collaborateur, nom, prenom, intitule_poste, code_service, type_contrat, date_embauche, id_manager, solde_cp, solde_rtt, email, categorie, taux_temps_travail, date_fin_contrat, niveau_formation, competences_cles",
};

export interface LigneListeBrute {
  id_collaborateur: number;
  nom: string;
  prenom: string;
  intitule_poste: string;
  code_service: string;
  type_contrat: string;
  date_embauche: string;
  id_manager: number | null;
  solde_cp: number | null;
  solde_rtt: number | null;
  email?: string;
  categorie?: string;
  taux_temps_travail?: number;
  date_fin_contrat?: string | null;
  niveau_formation?: string | null;
  competences_cles?: string | null;
}

export interface NomManager { id: number; nom: string; prenom: string; dateEmbauche: string; dateFin: string | null }

export interface LigneListe {
  id: number;
  nom: string;
  prenom: string;
  poste: string;
  service: string;
  typeContrat: string;
  dateEmbauche: string;
  /** Nom seul (jamais de lien dans la liste) ; « inactif » signalé. */
  manager: { id: number; nom: string; prenom: string; actif: boolean } | null;
  soldeCp: number | null;
  soldeRtt: number | null;
  /** Badge « Toi » (manager). */
  toi?: true;
  // Colonnes réservées au RH_ADMIN
  actif?: boolean;
  /** Embauche à venir (RG-REC-44) : date d'embauche d'une personne pas encore active. */
  aVenirLe?: string;
  email?: string;
  categorie?: string;
  taux?: number;
  dateFin?: string | null;
  niveauFormation?: string | null;
  competencesCles?: string | null;
}

export function construireLigneListe(
  r: LigneListeBrute,
  niveau: NiveauListe,
  managers: ReadonlyMap<number, NomManager>,
  moiId: number,
  dateRef: string,
): LigneListe {
  const m = r.id_manager !== null ? managers.get(r.id_manager) : undefined;
  const l: LigneListe = {
    id: r.id_collaborateur,
    nom: r.nom,
    prenom: r.prenom,
    poste: r.intitule_poste,
    service: r.code_service,
    typeContrat: r.type_contrat,
    dateEmbauche: r.date_embauche,
    manager: m ? { id: m.id, nom: m.nom, prenom: m.prenom, actif: estActif({ date_embauche: m.dateEmbauche, date_fin_contrat: m.dateFin }, dateRef) } : null,
    soldeCp: r.solde_cp ?? null,
    soldeRtt: r.solde_rtt ?? null,
  };
  if (niveau === "manager") {
    if (r.id_collaborateur === moiId) l.toi = true;
    return l;
  }
  l.actif = estActif({ date_embauche: r.date_embauche, date_fin_contrat: r.date_fin_contrat ?? null }, dateRef);
  if (l.actif === false && r.date_embauche > dateRef) l.aVenirLe = r.date_embauche;
  if (r.email !== undefined) l.email = r.email;
  if (r.categorie !== undefined) l.categorie = r.categorie;
  if (r.taux_temps_travail !== undefined) l.taux = r.taux_temps_travail;
  if (r.date_fin_contrat !== undefined) l.dateFin = r.date_fin_contrat;
  if (r.niveau_formation !== undefined) l.niveauFormation = r.niveau_formation;
  if (r.competences_cles !== undefined) l.competencesCles = r.competences_cles;
  return l;
}

/** Tri par défaut : nom A→Z (sans casse ni accents), puis prénom, puis identifiant (RG-GTA-45). */
export function trierListe<T extends { nom: string; prenom: string; id: number }>(lignes: readonly T[]): T[] {
  const c = (a: string, b: string) => a.localeCompare(b, "fr", { sensitivity: "base" });
  return [...lignes].sort((a, b) => c(a.nom, b.nom) || c(a.prenom, b.prenom) || a.id - b.id);
}
