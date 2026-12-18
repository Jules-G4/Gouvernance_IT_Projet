/**
 * Cockpit RH « Pilotage des entretiens » (RG-ENT-73, D-478) : calculs PURS à partir des entretiens des campagnes ouvertes.
 * Nombres seulement : jamais de contenu d'entretien, de note, de potentiel ni de commentaire. Réservé au RH_ADMIN (le service contrôle le droit).
 */
import { estRetardataire, pourcentComplete, type EtatCampagne, type StatutEntretien } from "./regles";

export interface CampagnePil { id: string; nom: string; typeLibelle: string; dateCloture: string; etat: EtatCampagne }
export interface EntretienPil { campagneId: string; evalueId: number; evaluateurId: number; statut: StatutEntretien; service: string; aCreneau: boolean }
export interface LigneCampagnePil {
  id: string; nom: string; typeLibelle: string; dateCloture: string; total: number; signes: number; pourcent: number; retardataires: number;
  /** Jours avant la clôture (négatif : clôture dépassée). */
  joursRestants: number; nonPlanifies: number; urgence: "retard" | "proche" | "ok";
  /** RG-ENT-88 : nombres par statut, pour la barre empilée (Non commencé = brouillon). */
  repartition: { nonCommence: number; enCours: number; soumis: number; signe: number };
}
/** D-499 (PT-07) : sous SEUIL_SERVICE_PILOTAGE personnes évaluées, le service est masqué ; les nombres sont remis à 0 AVANT la réponse (rien à lire dans les outils du navigateur). */
export const SEUIL_SERVICE_PILOTAGE = 5;
export interface LigneServicePil { service: string; total: number; signes: number; pourcent: number; masque: boolean }
/** `enRetard` : entretiens non signés d'une campagne dont la clôture est dépassée (seuls ceux-là donnent droit à une relance, RG-ENT-24). */
export interface LigneManagerPil { id: number; nom: string; restants: number; total: number; enRetard: number }
export interface VuePilotage {
  kpi: { campagnesOuvertes: number; pourcent: number; retardataires: number; nonPlanifies: number; managersEnRetard: number };
  campagnes: LigneCampagnePil[]; services: LigneServicePil[]; managers: LigneManagerPil[];
}
/** Seuil d'alerte : une campagne se « resserre » à 14 jours ou moins de la clôture. */
export const JOURS_PROCHE = 14;

const COMPTE = (s: StatutEntretien) => s !== "non_realise_depart" && s !== "annule";
const OUVERT = (s: StatutEntretien) => s === "brouillon" || s === "en_cours";

export function joursEntre(du: string, au: string): number {
  return Math.round((Date.parse(`${au}T00:00:00Z`) - Date.parse(`${du}T00:00:00Z`)) / 86400000);
}

export function calculerPilotage(campagnes: CampagnePil[], entretiens: EntretienPil[], jour: string, nomDe: (id: number) => string): VuePilotage {
  // campagnes suivies : ouvertes, ou clôturées avec des retardataires
  const suivies = campagnes.filter((c) => c.etat === "ouverte" || (c.etat === "cloturee" && entretiens.some((e) => e.campagneId === c.id && estRetardataire(e.statut, c.dateCloture, jour))));
  const ids = new Set(suivies.map((c) => c.id));
  const lignes = suivies.map((c): LigneCampagnePil => {
    const es = entretiens.filter((e) => e.campagneId === c.id && COMPTE(e.statut));
    const joursRestants = joursEntre(jour, c.dateCloture);
    const retardataires = es.filter((e) => estRetardataire(e.statut, c.dateCloture, jour)).length;
    return {
      id: c.id, nom: c.nom, typeLibelle: c.typeLibelle, dateCloture: c.dateCloture, total: es.length, signes: es.filter((e) => e.statut === "signe").length,
      pourcent: pourcentComplete(es.map((e) => e.statut)), retardataires, joursRestants, nonPlanifies: es.filter((e) => OUVERT(e.statut) && !e.aCreneau).length,
      repartition: { nonCommence: es.filter((e) => e.statut === "brouillon").length, enCours: es.filter((e) => e.statut === "en_cours").length, soumis: es.filter((e) => e.statut === "soumis").length, signe: es.filter((e) => e.statut === "signe").length },
      urgence: retardataires > 0 || joursRestants < 0 ? "retard" : joursRestants <= JOURS_PROCHE ? "proche" : "ok",
    };
  }).sort((a, b) => a.joursRestants - b.joursRestants || a.nom.localeCompare(b.nom, "fr"));

  const base = entretiens.filter((e) => ids.has(e.campagneId) && COMPTE(e.statut));
  const parService = new Map<string, { total: number; signes: number }>();
  const parManager = new Map<number, { total: number; restants: number; enRetard: number }>();
  const clotureDe = new Map(suivies.map((c) => [c.id, c.dateCloture]));
  for (const e of base) {
    const s = parService.get(e.service) ?? { total: 0, signes: 0 }; s.total++; if (e.statut === "signe") s.signes++; parService.set(e.service, s);
    const m = parManager.get(e.evaluateurId) ?? { total: 0, restants: 0, enRetard: 0 }; m.total++; if (e.statut !== "signe") m.restants++;
    if (estRetardataire(e.statut, clotureDe.get(e.campagneId) ?? jour, jour)) m.enRetard++;
    parManager.set(e.evaluateurId, m);
  }
  const services: LigneServicePil[] = [...parService.entries()].map(([service, v]) => v.total < SEUIL_SERVICE_PILOTAGE
    ? { service, total: 0, signes: 0, pourcent: 0, masque: true }
    : { service, ...v, pourcent: Math.round((v.signes * 100) / v.total), masque: false })
    .sort((a, b) => Number(a.masque) - Number(b.masque) || a.pourcent - b.pourcent || a.service.localeCompare(b.service, "fr"));
  const managersTous = [...parManager.entries()].filter(([, v]) => v.restants > 0).map(([id, v]) => ({ id, nom: nomDe(id), ...v }))
    .sort((a, b) => b.restants - a.restants || a.nom.localeCompare(b.nom, "fr"));
  return {
    kpi: {
      campagnesOuvertes: lignes.length, pourcent: pourcentComplete(base.map((e) => e.statut)), retardataires: lignes.reduce((n, l) => n + l.retardataires, 0),
      nonPlanifies: lignes.reduce((n, l) => n + l.nonPlanifies, 0), managersEnRetard: managersTous.length,
    },
    campagnes: lignes, services, managers: managersTous.slice(0, 5),
  };
}
