/**
 * Fiche Talent allégée (D-090, priorité 2, étape 2) : une carte sur la fiche d'une AUTRE personne, vue par le RH (vue RH) ou le manager de
 * son équipe (vue manager, RG-ENT-30), c'est-à-dire exactement ceux qui lisent déjà ses entretiens (peutVoirFiche).
 * Contenu : statut global, campagne en cours, dernier entretien (date, statut). Rien d'autre : ni potentiel, ni 9-box, ni note, ni texte libre.
 * « Prochain entretien attendu » : NON calculé, car aucune règle écrite ne le définit (docs/regles/module-c-entretiens.md, S-ENT-01 : signalement des entretiens dus non géré).
 * Le statut global est un simple résumé des statuts existants (RG-ENT-05, RG-ENT-12), pas une nouvelle règle de gestion.
 */
import { admin, type CtxRec } from "./contexte";
import { peutVoirFiche } from "./objectifs";
import { estRetardataire, LIBELLE_STATUT, LIBELLE_TYPE, type StatutEntretien, type TypeCampagne } from "./regles";

export type StatutGlobal = "en_retard" | "en_cours" | "rien_en_cours" | "aucun";
export const LIBELLE_STATUT_GLOBAL: Record<StatutGlobal, string> = {
  en_retard: "Entretien en retard", en_cours: "Entretien en cours", rien_en_cours: "Aucun entretien en cours", aucun: "Aucun entretien pour l'instant",
};

export interface EntretienBrut { statut: StatutEntretien; finaliseLe: string | null; campagne: string; type: TypeCampagne; dateDebut: string; dateCloture: string }
export interface CarteTalent {
  statutGlobal: StatutGlobal; statutGlobalLibelle: string;
  campagneEnCours: { nom: string; type: string; dateCloture: string; enRetard: boolean } | null;
  dernier: { campagne: string; type: string; statutLibelle: string; date: string; dateLibelle: "Signé le" } | null;
}

/** Calcul pur (testé) : à partir des seuls statuts et dates des entretiens de la personne. Les départs (« non réalisé ») sont ignorés. */
export function syntheseCarteTalent(entretiens: readonly EntretienBrut[], jour: string): CarteTalent {
  const utiles = entretiens.filter((e) => e.statut !== "non_realise_depart" && e.statut !== "annule")
    .sort((p, q) => q.dateDebut.localeCompare(p.dateDebut) || q.dateCloture.localeCompare(p.dateCloture));
  const ouverts = utiles.filter((e) => e.statut !== "signe");
  const enCours = ouverts[0] ?? null;
  const retard = ouverts.some((e) => estRetardataire(e.statut, e.dateCloture, jour));
  const statutGlobal: StatutGlobal = !utiles.length ? "aucun" : retard ? "en_retard" : enCours ? "en_cours" : "rien_en_cours";
  // ANO-P2-04 : « dernier entretien » = le dernier entretien SIGNÉ (date de signature) ; l'entretien en cours reste dans « campagne en cours »
  const d = utiles.filter((e) => e.statut === "signe")
    .sort((p, q) => (q.finaliseLe ?? q.dateDebut).localeCompare(p.finaliseLe ?? p.dateDebut))[0] ?? null;
  return {
    statutGlobal, statutGlobalLibelle: LIBELLE_STATUT_GLOBAL[statutGlobal],
    campagneEnCours: enCours ? { nom: enCours.campagne, type: LIBELLE_TYPE[enCours.type], dateCloture: enCours.dateCloture, enRetard: estRetardataire(enCours.statut, enCours.dateCloture, jour) } : null,
    dernier: d ? {
      campagne: d.campagne, type: LIBELLE_TYPE[d.type], statutLibelle: LIBELLE_STATUT[d.statut],
      date: d.finaliseLe ? d.finaliseLe.slice(0, 10) : d.dateDebut,
      dateLibelle: "Signé le",
    } : null,
  };
}

/**
 * Lecture serveur, APRÈS le contrôle de périmètre. Retourne null (aucune carte) pour sa propre fiche, hors périmètre, en vue collaborateur
 * ou pour un identifiant invalide : l'appelant n'affiche alors rien (la page de la fiche a déjà refusé l'accès si nécessaire).
 */
export async function carteTalent(ctx: CtxRec, collabId: number): Promise<CarteTalent | null> {
  if (!Number.isInteger(collabId) || collabId === ctx.moi.id || !(await peutVoirFiche(ctx, collabId))) return null;
  const a = admin();
  const e = await a.from("entretiens").select("campagne_id, statut, finalise_le").eq("id_evalue", collabId).limit(500);
  if (e.error) throw new Error("carte_talent");
  const lignes = e.data ?? [];
  if (!lignes.length) return syntheseCarteTalent([], ctx.dateRef);
  const c = await a.from("campagnes_entretien").select("id, nom, type_campagne, date_debut, date_cloture").in("id", [...new Set(lignes.map((x) => x.campagne_id as string))]).limit(500);
  if (c.error) throw new Error("carte_talent_campagnes");
  const cp = new Map((c.data ?? []).map((x) => [x.id as string, x]));
  const bruts: EntretienBrut[] = lignes.flatMap((x) => {
    const k = cp.get(x.campagne_id);
    return k ? [{ statut: x.statut as StatutEntretien, finaliseLe: x.finalise_le ?? null, campagne: k.nom as string, type: k.type_campagne as TypeCampagne, dateDebut: k.date_debut as string, dateCloture: k.date_cloture as string }] : [];
  });
  return syntheseCarteTalent(bruts, ctx.dateRef);
}
