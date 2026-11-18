"use server";
/**
 * Actions de correction d'un avertissement. Le contrôle RH_ADMIN ACTIF EN VUE RH est refait ici à chaque appel
 * (rhAdminActif relit le profil, le statut et la vue en base) : masquer le bouton ne protège rien.
 * Le navigateur n'envoie que l'avertissement, les nouvelles valeurs, le motif, le commentaire et le jeton d'ouverture.
 */
import { rhAdminOuRefus } from "@/lib/refus";
import { depotCorrections } from "@/lib/import/corrections-adaptateur";
import { traiterAvertissement, type EntreeTraitement, type ReponseTraitement } from "@/lib/import/corrections-service";
import { dateDuJourParis } from "@/lib/import/outils";
import { adminServeur, motDePasseDemo } from "@/lib/supabase/admin";

export type ReponseCorrection = ReponseTraitement | { statut: "acces" } | { statut: "erreur" };

export async function actionTraiterAvertissement(entree: EntreeTraitement): Promise<ReponseCorrection> {
  const moi = await rhAdminOuRefus("import_correction");
  if (!moi) return { statut: "acces" };
  const admin = adminServeur();
  const mdp = motDePasseDemo();
  if (!admin || !mdp) return { statut: "erreur" };
  const auteur = { id: moi.id, libelle: `${moi.prenom} ${moi.nom}` };
  try {
    return await traiterAvertissement(depotCorrections(admin, mdp, auteur), auteur, dateDuJourParis(), entree);
  } catch {
    return { statut: "erreur" };
  }
}

/** Date de naissance actuelle : masquée par défaut, révélée à la demande (clic « Afficher »), jamais pour sa propre fiche. */
export async function actionRevelerNaissance(anomalieId: number): Promise<{ statut: "ok"; valeur: string } | { statut: "refuse" } | { statut: "erreur" }> {
  const moi = await rhAdminOuRefus("import_correction");
  if (!moi) return { statut: "refuse" };
  const admin = adminServeur();
  const mdp = motDePasseDemo();
  if (!admin || !mdp) return { statut: "erreur" };
  try {
    const dep = depotCorrections(admin, mdp, { id: moi.id, libelle: "" });
    const a = await dep.anomalie(Number(anomalieId));
    if (!a || a.code !== "M-IMP-51" || a.idCollaborateur === null || a.idCollaborateur === moi.id) return { statut: "refuse" };
    const { fiches } = await dep.fiches();
    const f = fiches.get(a.idCollaborateur);
    return f ? { statut: "ok", valeur: f.date_naissance } : { statut: "refuse" };
  } catch {
    return { statut: "erreur" };
  }
}
