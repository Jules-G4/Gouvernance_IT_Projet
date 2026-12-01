/**
 * Liste « Demandes d'absence » et son export (RG-EXP-01, 03, 04 ; RG-GTA-84, 85, 106). SERVEUR UNIQUEMENT pour l'accès aux données :
 * l'écran et l'export lisent EXACTEMENT les mêmes lignes (ce qui est affiché est ce qui est exporté).
 *
 *  - RH_ADMIN en vue RH : toutes les demandes SAUF Brouillon, sur les 12 derniers mois et à venir ; durée et statut, sans le type.
 *  - MANAGER (et RH_ADMIN en vue manager) : absences « Validée » seulement, des ACTIFS de sa ligne, jamais les siennes ; le type de l'absence (D-151), jamais la pièce jointe.
 *  - Collaborateur, vue collaborateur : refus.
 * Jamais exportés, pour personne : type (Maladie en particulier), commentaire, motif de refus, valideur, soldes (RG-EXP-04 point 3).
 */
import type { ColonneExport, LigneExport, Preparation } from "@/lib/export/moteur";
import { momentExport, dateComplete } from "@/lib/tableau-de-bord/calculs";
import { ajouterJours, calculerDuree, type DateIso } from "./calendrier";
import { libelleVuePartagee } from "./messages";
import { dansHistorique12Mois, type StatutDemande } from "./regles";
import { ligne, type ContexteAbs, type DemandeLigne } from "./services";
import { estActifLe, type PersonneAbs } from "./valideur";

export const COLONNES_ABSENCES_RH: ColonneExport[] = [
  { cle: "id", titre: "Identifiant" }, { cle: "nom", titre: "Nom" }, { cle: "prenom", titre: "Prénom" }, { cle: "service", titre: "Service" },
  { cle: "debut", titre: "Date de début" }, { cle: "fin", titre: "Date de fin" }, { cle: "moment", titre: "Matin / après-midi" },
  { cle: "duree", titre: "Durée (jours ouvrés)", format: "decimal" }, { cle: "statut", titre: "Statut", choix: true }, { cle: "demande", titre: "Date de la demande" },
];
export const COLONNES_ABSENCES_MANAGER: ColonneExport[] = [
  { cle: "nom", titre: "Nom" }, { cle: "prenom", titre: "Prénom" }, { cle: "absence", titre: "Absence" },
  { cle: "debut", titre: "Date de début" }, { cle: "fin", titre: "Date de fin" }, { cle: "moment", titre: "Matin / après-midi" },
];
const NOMS_STATUT: Record<string, string> = { en_attente: "En attente", validee: "Validée", refusee: "Refusée", annulee: "Annulée" };
export const STATUTS_RH = Object.values(NOMS_STATUT);

/** Date du jour Paris d'une horodatation. */
const jourParis = (iso: string): DateIso => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};

export interface LigneDemandeListe {
  cle: string; niveau: "rh" | "manager";
  id: number; nom: string; prenom: string; service: string; debut: DateIso; fin: DateIso; moment: string; duree: number; statut: string; demande: DateIso; actif: boolean;
  /** Type de l'absence, vu du manager (D-151). */
  absence: string;
}
export type ListeDemandes = { statut: "ok"; niveau: "rh" | "manager"; lignes: LigneDemandeListe[] } | { statut: "refuse"; auteurId: number; profil: ContexteAbs["moi"]["profil"]; vue: string };

/** Borne de lecture (un peu large) ; la fenêtre exacte « 12 derniers mois et à venir » (RG-GTA-84) est appliquée ensuite. */
const debutLecture = (dateRef: DateIso): DateIso => ajouterJours(dateRef, -367);

export async function listerDemandes(c: ContexteAbs): Promise<ListeDemandes> {
  const refus: ListeDemandes = { statut: "refuse", auteurId: c.moi.id, profil: c.moi.profil, vue: c.vue };
  if (c.moi.profil === "COLLABORATEUR" || c.vue === "collaborateur") return refus;
  const personnes = new Map((await c.depot.personnes()).map((p): [number, PersonneAbs] => [p.id, p]));
  const moi = personnes.get(c.moi.id);
  if (!moi || !estActifLe(moi, c.dateRef)) return refus;
  const niveau: "rh" | "manager" = c.moi.profil === "RH_ADMIN" && c.vue === "rh" ? "rh" : "manager";
  let ids: number[] | null = null;
  let statuts: StatutDemande[] = ["en_attente", "validee", "refusee", "annulee"];
  if (niveau === "manager") {
    ids = [...ligne(c.moi.id, personnes, c.dateRef)].filter((i) => i !== c.moi.id); // actifs de la ligne, jamais lui-même
    statuts = ["validee"];
  }
  const brutes = ids !== null && ids.length === 0 ? [] : await c.depot.demandesPourExport({ finApres: debutLecture(c.dateRef), ids, statuts });
  const retenues = brutes.filter((d) => statuts.includes(d.statut) && d.statut !== "brouillon" && dansHistorique12Mois(d.fin, c.dateRef) && (ids === null || ids.includes(d.idCollaborateur)));
  const noms = new Map((retenues.length ? await c.depot.identites([...new Set(retenues.map((d) => d.idCollaborateur))]) : []).map((i) => [i.id, i]));
  const lignes = retenues
    .map((d: DemandeLigne): LigneDemandeListe => {
      const i = noms.get(d.idCollaborateur);
      const p = personnes.get(d.idCollaborateur);
      return {
        cle: d.id, niveau, id: d.idCollaborateur, nom: i?.nom ?? "", prenom: i?.prenom ?? "", service: p?.codeService ?? "", debut: d.debut, fin: d.fin,
        moment: momentExport(d), duree: d.duree ?? calculerDuree({ debut: d.debut, fin: d.fin, debutApresMidi: d.debutApresMidi, finAMidi: d.finAMidi }),
        statut: NOMS_STATUT[d.statut] ?? "", demande: jourParis(d.envoyeeLe ?? d.creeLe), actif: p ? estActifLe(p, c.dateRef) : false, absence: libelleVuePartagee(d.type),
      };
    })
    .sort((a, b) => b.debut.localeCompare(a.debut) || a.nom.localeCompare(b.nom, "fr"));
  return { statut: "ok", niveau, lignes };
}

/** Source d'export : colonnes figées par le serveur selon le niveau, lignes recalculées (RG-EXP-02 point 1, RG-EXP-04). */
export async function preparerExportAbsences(c: ContexteAbs): Promise<Preparation> {
  const l = await listerDemandes(c);
  if (l.statut !== "ok") return { ok: false, motif: "droits", auteurId: l.auteurId, profil: l.profil, vue: l.vue };
  const id = { auteurId: c.moi.id, profil: c.moi.profil };
  if (l.niveau === "rh") {
    const lignes: LigneExport[] = l.lignes.map((x) => ({
      valeurs: { id: x.id, nom: x.nom, prenom: x.prenom, service: x.service, debut: { date: x.debut }, fin: { date: x.fin }, moment: x.moment, duree: x.duree, statut: x.statut, demande: { date: x.demande } },
      textes: { id: String(x.id), nom: x.nom, prenom: x.prenom, service: x.service, debut: dateComplete(x.debut), fin: dateComplete(x.fin), moment: x.moment, duree: String(x.duree).replace(".", ","), statut: x.statut, demande: dateComplete(x.demande) },
      tris: { id: x.id, debut: x.debut, fin: x.fin, duree: x.duree, demande: x.demande },
    }));
    return { ok: true, ...id, vue: "rh", colonnes: COLONNES_ABSENCES_RH, lignes };
  }
  const lignes: LigneExport[] = l.lignes.map((x) => ({
    valeurs: { nom: x.nom, prenom: x.prenom, absence: x.absence, debut: { date: x.debut }, fin: { date: x.fin }, moment: x.moment },
    textes: { nom: x.nom, prenom: x.prenom, absence: x.absence, debut: dateComplete(x.debut), fin: dateComplete(x.fin), moment: x.moment },
    tris: { debut: x.debut, fin: x.fin },
  }));
  return { ok: true, ...id, vue: "manager", colonnes: COLONNES_ABSENCES_MANAGER, lignes };
}
