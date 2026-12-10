/**
 * D-394 : registre des droits des candidats et copie des données (RGPD art. 15). SERVEUR UNIQUEMENT. RH_ADMIN en vue RH seulement ; droit relu en base à chaque appel.
 * Le registre ne contient aucune donnée de candidat. La copie reprend les données propres du candidat (identité, contact, source, dates, compétences, étapes) ;
 * elle exclut les notes d'entretien et le nom des personnes du service RH (droits des tiers) : le RH les examine à part.
 */
import { admin, droitSurCarte, idOpaque, refuse, tracerRefus, type CtxRec, type Refus } from "./contexte";
import { dateValide, echeanceReponse, estStatutDroit, estTypeDroit, type StatutDroit, type TypeDroit } from "./droits-candidat-regles";

export interface DemandeDroit { id: string; type: TypeDroit; recueLe: string; echeance: string; statut: StatutDroit; traiteeLe: string | null }
export type ReponseDemande = { statut: "ok" } | { statut: "invalide"; message: string } | { statut: "indisponible" } | Refus;

async function carteRh(ctx: CtxRec, carteId: unknown, action: string) {
  if (!ctx.estRh || !idOpaque(carteId)) { await tracerRefus(ctx, action, null, null); return null; }
  const d = await droitSurCarte(ctx, carteId, action);
  return d && d.acces === "rh" ? d : null;
}

export async function listerDemandesDroit(ctx: CtxRec, carteId: unknown): Promise<DemandeDroit[] | Refus> {
  const d = await carteRh(ctx, carteId, "droits_candidat_lecture");
  if (!d) return refuse;
  const r = await admin().from("demandes_droits_candidat").select("id, type, recue_le, echeance, statut, traitee_le").eq("candidature_id", d.carte.id).order("recue_le", { ascending: false }).limit(50);
  if (r.error) return []; // table absente tant que la migration 44 n'est pas appliquée : liste vide
  return (r.data ?? []).map((x) => ({ id: x.id as string, type: x.type as TypeDroit, recueLe: x.recue_le as string, echeance: x.echeance as string, statut: x.statut as StatutDroit, traiteeLe: (x.traitee_le as string | null) ?? null }));
}

export async function enregistrerDemandeDroit(ctx: CtxRec, carteId: unknown, type: unknown, recueLe: unknown): Promise<ReponseDemande> {
  const d = await carteRh(ctx, carteId, "droits_candidat_ecriture");
  if (!d) return refuse;
  if (!estTypeDroit(type)) return { statut: "invalide", message: "Type de demande inconnu." };
  if (!dateValide(recueLe) || recueLe > ctx.dateRef) return { statut: "invalide", message: "La date de réception doit être une date passée ou d'aujourd'hui." };
  const r = await admin().from("demandes_droits_candidat").insert({ candidature_id: d.carte.id, type, recue_le: recueLe, echeance: echeanceReponse(recueLe), enregistree_par: ctx.moi.id });
  return r.error ? { statut: "indisponible" } : { statut: "ok" };
}

export async function changerStatutDemandeDroit(ctx: CtxRec, carteId: unknown, id: unknown, statut: unknown): Promise<ReponseDemande> {
  const d = await carteRh(ctx, carteId, "droits_candidat_ecriture");
  if (!d) return refuse;
  if (!idOpaque(id) || !estStatutDroit(statut)) return { statut: "invalide", message: "Demande ou statut inconnu." };
  const final = statut === "traitee" || statut === "refusee";
  const r = await admin().from("demandes_droits_candidat").update({ statut, traitee_le: final ? ctx.dateRef : null, traitee_par: final ? ctx.moi.id : null }).eq("id", id).eq("candidature_id", d.carte.id).select("id");
  return r.error || !r.data?.length ? { statut: "indisponible" } : { statut: "ok" };
}

export type ReponseCopie = { statut: "ok"; nomFichier: string; contenu: string } | { statut: "indisponible" } | Refus;

/** Copie lisible des données du candidat (JSON), à transmettre après vérification de son identité par le RH. */
export async function copieDonneesCandidat(ctx: CtxRec, carteId: unknown): Promise<ReponseCopie> {
  const d = await carteRh(ctx, carteId, "droits_candidat_copie");
  if (!d) return refuse;
  const [c, h, o] = await Promise.all([
    admin().from("candidatures").select("nom, prenom, email, telephone, source, date_candidature, competences, colonne, motif_refus, commentaire_refus, cv_nom, cv_type, cree_le").eq("id", d.carte.id).maybeSingle(),
    admin().from("historique_candidature").select("cree_le, evenement, colonne_depart, colonne_arrivee, motif").eq("candidature_id", d.carte.id).order("id", { ascending: true }).limit(500),
    admin().from("offres_emploi").select("intitule").eq("id", d.offre.id).maybeSingle(),
  ]);
  if (c.error || !c.data || h.error) return { statut: "indisponible" };
  const copie = {
    genereeLe: ctx.dateRef,
    offre: o.data?.intitule ?? null,
    donnees: c.data,
    etapes: (h.data ?? []).map((x) => ({ date: x.cree_le, evenement: x.evenement, de: x.colonne_depart, vers: x.colonne_arrivee, motif: x.motif ?? null })),
    notes: "Exclus de cette copie : les notes d'entretien et les noms des personnes du service RH (droits des tiers), à examiner séparément. Le pourcentage de correspondance, s'il est affiché, est calculé à partir des compétences ci-dessus et de l'offre ; il ne décide de rien.",
  };
  return { statut: "ok", nomFichier: `copie-donnees-candidat-${ctx.dateRef}.json`, contenu: JSON.stringify(copie, null, 2) };
}
