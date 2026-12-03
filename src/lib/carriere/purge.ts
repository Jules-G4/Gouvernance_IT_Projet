/**
 * Purge réelle à 2 ans et effacement à la demande des candidatures « Site carrière » (RG-CAR-17, 18 ; QRC-04, 05, 12). SERVEUR UNIQUEMENT.
 * Ordre (rgpd §8.1) : le FICHIER d'abord, la carte ensuite ; si le fichier ne part pas, la carte reste, la trace dit « non » et le passage suivant recommence.
 * Le jour de référence (Europe/Paris) est fourni par le serveur ; un test peut l'injecter, jamais le navigateur. Le journal ne reçoit que des
 * identifiants opaques et des codes (aucun nom, e-mail, téléphone ni message).
 */
import { admin, droitSurCarte, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "@/lib/recrutement/contexte";
import { supprimerFichiersDocuments } from "@/lib/recrutement/documents-serveur";
import { SOURCE_SITE } from "./regles";
import { BUCKET_CV } from "./service";

export async function supprimerFichier(chemin: string): Promise<boolean> {
  try {
    const r = await admin().storage.from(BUCKET_CV).remove([chemin]);
    return !r.error;
  } catch { return false; }
}

/** Une personne au vivier (consentement séparé, RG-VIV) : la carte d'origine ne peut pas disparaître avant sa fiche. */
async function auVivier(carteId: string): Promise<boolean> {
  const a = admin();
  const f = await a.from("vivier_fiches").select("id").eq("carte_origine_id", carteId).limit(1);
  const r = await a.from("vivier_reactivations").select("fiche_id").eq("carte_id", carteId).limit(1);
  if (f.error || r.error) throw new Error("vivier");
  return (f.data ?? []).length > 0 || (r.data ?? []).length > 0;
}

/** CV puis documents complémentaires : les FICHIERS d'abord. 'oui' = tous supprimés, 'sans_cv' = aucun fichier, 'non' = au moins un échec (la carte reste, le passage suivant recommence). */
async function supprimerFichiersCarte(carteId: string, cvChemin: string | null): Promise<"oui" | "non" | "sans_cv"> {
  const docs = await supprimerFichiersDocuments(carteId);
  const cvOk = cvChemin ? await supprimerFichier(cvChemin) : true;
  if (!docs.ok || !cvOk) return "non";
  return cvChemin || docs.present ? "oui" : "sans_cv";
}

export interface BilanPurge { purgees: number; partielles: number; echecs: number }

/** Tâche planifiée quotidienne (et filet) : supprime les cartes échues au jour de référence. */
export async function purgerCarriere(jour: string): Promise<BilanPurge> {
  const a = admin();
  const l = await a.rpc("car_a_purger", { p_jour: jour });
  if (l.error || !Array.isArray(l.data)) throw new Error("purge");
  const bilan: BilanPurge = { purgees: 0, partielles: 0, echecs: 0 };
  for (const x of l.data as { id: string; cv_chemin: string | null; motif: "expiration" | "inactivite"; partiel: boolean }[]) {
    if (!x.partiel && (await auVivier(x.id))) continue; // reprise automatique quand la fiche du vivier aura expiré ou aura été retirée
    const fichier = await supprimerFichiersCarte(x.id, x.cv_chemin);
    const r = await rpc("car_supprimer", { p_carte: x.id, p_motif: x.motif, p_fichier: fichier, p_jour: jour, p_auteur: null, p_libelle: "Système (site carrière)" });
    if (r.ok) { if (r.partiel) bilan.partielles++; else bilan.purgees++; } else if (r.code === "CAR_FICHIER") bilan.echecs++;
  }
  return bilan;
}

/**
 * RG-CAR-18 point 6 : « Supprimer à la demande du candidat ». RH_ADMIN actif en vue RH SEULEMENT ; une carte d'une autre source, inexistante ou d'une
 * offre non permise reçoit le même refus neutre. Candidat « Intégré » : effacement partiel (CV, message, notes ; QRC-12 A).
 */
export async function effacerALaDemande(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; partiel: boolean } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "effacement_carriere", null, null); return refuse; }
  if (!idOpaque(carteId)) { await tracerRefus(ctx, "effacement_carriere", null, null); return refuse; }
  const d = await droitSurCarte(ctx, carteId, "effacement_carriere");
  if (!d || d.acces !== "rh") return refuse;
  const c = await admin().from("candidatures").select("id, source, cv_chemin, colonne").eq("id", d.carte.id).maybeSingle();
  if (c.error) throw new Error("carte");
  if (!c.data || c.data.source !== SOURCE_SITE) { await tracerRefus(ctx, "effacement_carriere", d.offre.id, null); return refuse; }
  if (c.data.colonne !== "Intégré" && (await auVivier(d.carte.id))) return echec("CAR_VIVIER");
  const fichier = await supprimerFichiersCarte(d.carte.id, c.data.cv_chemin);
  const r = await rpc("car_supprimer", { p_carte: d.carte.id, p_motif: "effacement", p_fichier: fichier, p_jour: ctx.dateRef, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return r.code === "CAR_INTROUVABLE" ? refuse : echec(String(r.code));
  return { statut: "ok", partiel: r.partiel === true };
}
