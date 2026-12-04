/**
 * Candidature interne (RG-INT-01 à 16, D-114, D-115). SERVEUR UNIQUEMENT. Un collaborateur postule lui-même, en vue Collaborateur.
 * Principes (avis RGPD docs/rgpd/candidature-interne.md) :
 *  - l'identité vient de la session puis de la FICHE lue en base, jamais d'un paramètre du navigateur ;
 *  - le serveur ne renvoie au collaborateur que l'état à 5 libellés, la date, le titre de l'offre et la date de conservation : jamais colonne, motif, note, historique ;
 *  - l'identifiant de candidature est opaque ; une candidature qui n'est pas la sienne a la même réponse qu'une candidature inexistante ;
 *  - le manager actuel n'est jamais prévenu : aucune tâche, aucun événement, aucune notification n'est créé (la ligne hiérarchique n'est pas lue pour cela).
 */
import { dateDuJourParis } from "@/lib/import/outils";
import { ligneHierarchique, noeudActif, type Noeud } from "@/lib/collaborateurs/acces";
import { admin, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { commenceParFormule, controlerFichierCv, finConservation, type Colonne } from "./regles";
import { libelleSensible, positionCompetenceSensible } from "./mots";
import { validerReponses, type QuestionOffre } from "./questions-offre";
import { enregistrerReponses, questionsDeOffre } from "./questions-offre-serveur";
import { enregistrerDocuments, type FichierDocument } from "./documents-serveur";
import { GENRES_DOCUMENT } from "./documents-regles";
import { texteCode } from "./messages";

import { MESSAGE_INTERNE_MAX } from "./libelles-interne";
export const MESSAGE_MAX = MESSAGE_INTERNE_MAX;
export const COMPETENCES_MAX = 20;
export const COMPETENCE_LONGUEUR = 50;

/** RG-INT-09 : un seul état affiché au collaborateur, déduit de la colonne et du motif ; rien d'autre n'est envoyé. */
export type EtatInterne = "Reçue" | "En cours" | "Retenue" | "Non retenue" | "Retirée";
export function etatAffiche(colonne: string, motif: string | null): EtatInterne {
  if (colonne === "Nouveau") return "Reçue";
  if (colonne === "Intégré") return "Retenue";
  if (colonne === "Refusé") return motif === "Désistement du candidat" ? "Retirée" : "Non retenue";
  return "En cours";
}
export const RETRAIT_POSSIBLE: readonly Colonne[] = ["Nouveau", "Présélectionné", "Entretien planifié", "Offre envoyée"];

/** Les 5 états du bouton « Postuler » (RI-01) ; « raison » = clé du message affiché sous le bouton. */
export type EtatBouton =
  | { genre: "disponible"; avertissementLigne: boolean }
  | { genre: "deja" }
  | { genre: "close" }
  | { genre: "non_eligible"; raison: "salaries" | "vue_manager" | "rh" }
  | { genre: "conflit" };

interface FicheMinimale { id: number; profil: string; typeContrat: string; actif: boolean; email: string; nom: string; prenom: string; competences: string }
export async function noeuds(): Promise<Noeud[]> {
  const { data, error } = await admin().from("collaborateurs").select("id_collaborateur, id_manager, profil_acces, date_embauche, date_fin_contrat").limit(2000);
  if (error) throw new Error("noeuds");
  return (data ?? []).map((p) => ({ id: p.id_collaborateur, idManager: p.id_manager, profil: p.profil_acces, dateEmbauche: p.date_embauche, dateFin: p.date_fin_contrat }));
}
async function fiche(id: number, dateRef: string): Promise<FicheMinimale | null> {
  const { data, error } = await admin().from("collaborateurs")
    .select("id_collaborateur, profil_acces, type_contrat, nom, prenom, email, competences_cles, date_embauche, date_fin_contrat").eq("id_collaborateur", id).maybeSingle();
  if (error) throw new Error("fiche");
  if (!data) return null;
  const actif = noeudActif({ id: data.id_collaborateur, idManager: null, profil: data.profil_acces, dateEmbauche: data.date_embauche, dateFin: data.date_fin_contrat }, dateRef);
  return { id: data.id_collaborateur, profil: data.profil_acces, typeContrat: data.type_contrat, actif, email: data.email, nom: data.nom, prenom: data.prenom, competences: data.competences_cles ?? "" };
}

/**
 * Éligibilité à UNE offre (RG-INT-01 à 03, 07), relue en base. `null` = refus neutre (hors vue Collaborateur, offre non publiée ou inconnue).
 * Le même contrôle sert au bouton (affichage) et à l'envoi (décision) : le masquage ne protège rien.
 */
export async function etatPourOffre(ctx: CtxRec, offreId: unknown): Promise<EtatBouton | null> {
  if (ctx.vue !== "collaborateur" || !idOpaque(offreId)) return null;
  const moi = await fiche(ctx.moi.id, ctx.dateRef);
  if (!moi) return null;
  if (!moi.actif || !["CDI", "CDD", "Alternance"].includes(moi.typeContrat)) return { genre: "non_eligible", raison: "salaries" };
  const o = await admin().from("offres_emploi").select("id, statut, id_manager, date_cloture, cree_par").eq("id", offreId).maybeSingle();
  if (o.error) throw new Error("offre");
  if (!o.data || o.data.statut !== "publiee") return null;
  // D-223 : une personne RH ne postule pas à une offre qu'elle gère (elle l'a créée) ; elle peut postuler aux offres des autres
  if (moi.profil === "RH_ADMIN" && o.data.cree_par === moi.id) return { genre: "non_eligible", raison: "rh" };
  const d1 = await admin().from("candidatures").select("id").eq("offre_id", offreId).eq("collaborateur_id", moi.id).limit(1);
  const d2 = await admin().from("candidatures").select("id").eq("offre_id", offreId).eq("email", moi.email.toLowerCase()).limit(1);
  if (d1.error || d2.error) throw new Error("doublon");
  if ((d1.data ?? []).length > 0 || (d2.data ?? []).length > 0) return { genre: "deja" };
  if (o.data.date_cloture && ctx.dateRef > o.data.date_cloture) return { genre: "close" };
  const idManagerOffre: number | null = o.data.id_manager;
  if (idManagerOffre === moi.id) return { genre: "conflit" };
  if (idManagerOffre === null) return { genre: "disponible", avertissementLigne: false };
  const tous = await noeuds();
  // RG-INT-03 point 4 : un membre de la ligne du candidat (il y instruirait la candidature de son supérieur) ; point 6 : le supérieur du candidat est prévenu avant l'envoi
  if (ligneHierarchique(moi.id, tous, ctx.dateRef).has(idManagerOffre)) return { genre: "conflit" };
  const avertissementLigne = ligneHierarchique(idManagerOffre, tous, ctx.dateRef).has(moi.id);
  return { genre: "disponible", avertissementLigne };
}

/** Pour la liste « Offres ouvertes » : état du bouton par offre (identifiants opaques), jamais l'état de la candidature (NC-4). */
export async function etatsBoutons(ctx: CtxRec, offreIds: string[]): Promise<Record<string, EtatBouton>> {
  const sortie: Record<string, EtatBouton> = {};
  if (ctx.vue !== "collaborateur") return sortie;
  for (const id of offreIds) {
    const e = await etatPourOffre(ctx, id);
    if (e) sortie[id] = e;
  }
  return sortie;
}

export interface FormulairePostuler { competences: string[]; avertissement: string | null; nom: string; prenom: string; email: string; /** D-204 : questions du recruteur pour cette offre. */ questions: QuestionOffre[] }
/** RI-02 : identité (lecture seule) et compétences préremplies depuis la fiche, copiées ; rien d'autre n'est lu (ni salaire, ni naissance, ni soldes). */
export async function preparerFormulaire(ctx: CtxRec, offreId: unknown): Promise<{ statut: "ok"; formulaire: FormulairePostuler } | Refus | Echec> {
  const e = await etatPourOffre(ctx, offreId);
  if (!e) { await tracerRefus(ctx, "interne_formulaire", null, null); return refuse; }
  if (e.genre !== "disponible") return echec(codeRefus(e));
  const moi = await fiche(ctx.moi.id, ctx.dateRef);
  if (!moi) return refuse;
  const competences = moi.competences.split("|").map((c) => c.trim()).filter(Boolean).slice(0, COMPETENCES_MAX);
  return { statut: "ok", formulaire: { competences, avertissement: e.avertissementLigne ? texteCode("INT_LIGNE") : null, nom: moi.nom, prenom: moi.prenom, email: moi.email, questions: await questionsDeOffre(String(offreId)) } };
}

function codeRefus(e: Exclude<EtatBouton, { genre: "disponible" }>): string {
  if (e.genre === "deja") return "INT_DEJA";
  if (e.genre === "close") return "INT_CLOTURE";
  if (e.genre === "conflit") return "INT_CONFLIT";
  return e.raison === "rh" ? "INT_RH" : e.raison === "vue_manager" ? "INT_VUE_MANAGER" : "INT_NON_ELIGIBLE";
}

/** D-161 : le CV (PDF) est OBLIGATOIRE ; `cv` = octets lus par la couche d'appel, jamais un chemin envoyé par le navigateur. */
export interface DemandePostuler { /** D-208 : documents complémentaires facultatifs (PDF). */ documents?: FichierDocument[]; /** D-204 : réponses aux questions de l'offre ({ rang → texte }). */ reponses?: unknown; competences?: unknown; message?: unknown; confirmeLigne?: unknown; cv?: { nom: string; octets: Uint8Array } | null }
const BUCKET_CV = "cv-candidats";
const nomAffichableCv = (nom: string) => nom.replace(/[\\/]/g, "_").replace(/[^\p{L}\p{N} ._()-]/gu, "_").slice(0, 100);
/**
 * Envoi (RG-INT-04 à 07). Le navigateur n'envoie QUE : l'offre, les compétences relues, le message et la confirmation de la ligne. Identité, source, date, étape et
 * auteur sont décidés ici et en base. Valeurs superflues ignorées. Refus d'éligibilité = refus tracé sans donnée.
 */
export async function postuler(ctx: CtxRec, offreId: unknown, demande: DemandePostuler): Promise<{ statut: "ok"; id: string } | Refus | Echec> {
  if (ctx.vue !== "collaborateur") { await tracerRefus(ctx, "interne_envoi", null, null); return refuse; }
  const e = await etatPourOffre(ctx, offreId);
  if (!e) { await tracerRefus(ctx, "interne_envoi", null, null); return refuse; }
  if (e.genre !== "disponible") {
    await tracerRefus(ctx, "interne_envoi", idOpaque(offreId) ? offreId : null, null);
    return echec(codeRefus(e));
  }
  if (e.avertissementLigne && demande.confirmeLigne !== true) return echec("INT_CONFIRMATION");
  const message = typeof demande.message === "string" ? demande.message.trim() : "";
  if (message.length > MESSAGE_MAX) return echec("INT_MESSAGE_LONG", { message: `Ton message fait ${message.length} caractères : ${message.length - MESSAGE_MAX} de trop. Raccourcis-le (${MESSAGE_MAX} au plus).` });
  if (message && commenceParFormule(message)) return echec("INT_MESSAGE_FORMULE");
  if (message && libelleSensible(message)) { await tracerRefus(ctx, "mot_exclu:interne", null, null); return echec("INT_MESSAGE_SENSIBLE"); }
  const brutes = Array.isArray(demande.competences) ? demande.competences : [];
  const competences = brutes.filter((c): c is string => typeof c === "string").map((c) => c.trim()).filter(Boolean);
  if (competences.length > COMPETENCES_MAX || competences.some((c) => c.length > COMPETENCE_LONGUEUR)) return echec("INT_COMPETENCES");
  if (competences.some(commenceParFormule)) return echec("INT_MESSAGE_FORMULE");
  if (positionCompetenceSensible(competences) !== null) {
    await tracerRefus(ctx, "mot_exclu:interne", null, null);
    return echec("FIL_MOT_SENSIBLE", { message: "Ce libellé ne semble pas être une compétence professionnelle. Retire-le ou reformule.", champs: { competences: "Ce libellé ne semble pas être une compétence professionnelle. Retire-le ou reformule." } });
  }
  // D-204 : réponses aux questions de l'offre (obligatoires, choix dans la liste, mêmes filtres que le message) : AVANT toute écriture
  const questions = await questionsDeOffre(String(offreId));
  const rep = validerReponses(questions, demande.reponses && typeof demande.reponses === "object" ? (demande.reponses as Record<string, unknown>) : {},
    (t) => (libelleSensible(t) ? texteCode("INT_MESSAGE_SENSIBLE") : commenceParFormule(t) ? texteCode("INT_MESSAGE_FORMULE") : null));
  if (Object.keys(rep.erreurs).length) {
    const champs = Object.fromEntries(Object.entries(rep.erreurs).map(([rang, m]) => [`q${rang}`, m]));
    return echec("REC_REPONSE_MANQUANTE", { champs, message: "Vérifie tes réponses aux questions du recruteur." });
  }
  // D-161 : CV en PDF obligatoire (mêmes contrôles que RG-REC-18 : .pdf, « %PDF- », 2 Mo au plus, non vide)
  const cv = demande.cv;
  if (!cv || typeof cv.nom !== "string" || !(cv.octets instanceof Uint8Array)) return echec("INT_CV_MANQUANT");
  const ctl = controlerFichierCv(cv.nom, cv.octets);
  if (ctl !== "ok") return echec({ extension: "REC_CV_EXTENSION", vide: "REC_CV_VIDE", taille: "REC_CV_TAILLE", contenu: "REC_CV_CONTENU" }[ctl]);
  // D-208 : documents complémentaires (facultatifs, PDF) : mêmes contrôles que le CV, AVANT toute écriture
  const docs = (Array.isArray(demande.documents) ? demande.documents : []).filter((d) => d && (GENRES_DOCUMENT as readonly string[]).includes(d.genre) && d.octets instanceof Uint8Array && typeof d.nom === "string");
  if (docs.length > GENRES_DOCUMENT.length || new Set(docs.map((d) => d.genre)).size !== docs.length) return echec("INT_DOC_INVALIDE");
  for (const d of docs) {
    const v = controlerFichierCv(d.nom, d.octets);
    if (v !== "ok") return echec("INT_DOC_INVALIDE", { message: { extension: "Un document complémentaire doit être un fichier PDF.", vide: "Un document complémentaire est vide : choisis un autre fichier.", taille: "Un document complémentaire fait plus de 2 Mo : choisis un fichier plus léger.", contenu: "Un document complémentaire n'est pas un vrai PDF : choisis un autre fichier." }[v] });
  }
  const a = admin();
  const chemin = `${String(offreId)}/${crypto.randomUUID()}.pdf`;
  const up = await a.storage.from(BUCKET_CV).upload(chemin, cv.octets, { contentType: "application/pdf", upsert: false });
  if (up.error) return echec("INT_ENVOI");
  const retirerFichier = () => a.storage.from(BUCKET_CV).remove([chemin]);
  let r: Awaited<ReturnType<typeof rpc>>;
  try {
    r = await rpc("rec_postuler_interne", { p_offre: offreId, p_collab: ctx.moi.id, p_comp: competences, p_message: message || null, p_libelle: ctx.libelle });
  } catch (e) {
    await retirerFichier();
    throw e;
  }
  if (!r.ok) {
    await retirerFichier(); // aucun fichier orphelin dans l'espace privé
    if (["INT_NON_ELIGIBLE", "INT_CONFLIT", "INT_OFFRE_NON_PUBLIEE"].includes(r.code)) await tracerRefus(ctx, "interne_envoi", idOpaque(offreId) ? offreId : null, null);
    return echec(r.code);
  }
  if (questions.length > 0) {
    const er = await enregistrerReponses(String(r.id), rep.reponses).catch(() => ({ ok: false as const, code: "INT_ENVOI" }));
    if (!er.ok) {
      await rpc("rec_retirer_interne", { p_carte: r.id, p_collab: ctx.moi.id, p_libelle: ctx.libelle }).catch(() => null);
      await retirerFichier();
      return echec("INT_ENVOI");
    }
  }
  // le CV est rattaché à la carte créée (même fonction SQL que le CV déposé depuis la fiche)
  const def = await rpc("rec_definir_cv", { p_carte: r.id, p_type: "pdf", p_chemin: chemin, p_nom: nomAffichableCv(cv.nom), p_lien: null, p_auteur: ctx.moi.id, p_libelle: ctx.libelle }).catch(() => null);
  if (!def || !def.ok) {
    await retirerFichier();
    return echec("INT_ENVOI");
  }
  // D-208 : documents complémentaires, après le CV ; en cas d'échec la candidature est retirée et les fichiers aussi
  if (docs.length > 0) {
    const ok = await enregistrerDocuments(a, String(r.id), String(offreId), docs).catch(() => false);
    if (!ok) {
      await rpc("rec_retirer_interne", { p_carte: r.id, p_collab: ctx.moi.id, p_libelle: ctx.libelle }).catch(() => null);
      await retirerFichier();
      return echec("INT_ENVOI");
    }
  }
  return { statut: "ok", id: String(r.id) };
}

export interface LigneMaCandidature { id: string; offre: string; envoyeeLe: string; etat: EtatInterne; peutRetirer: boolean; conserveeJusqua: string | null }
/** RI-03 : « Mes candidatures » : liste blanche (identifiant opaque, titre, date, état, date de conservation). Jamais colonne, motif, note, historique, nombre de candidats. */
export async function mesCandidatures(ctx: CtxRec): Promise<{ statut: "ok"; lignes: LigneMaCandidature[] } | Refus> {
  if (ctx.vue !== "collaborateur") { await tracerRefus(ctx, "interne_lecture", null, null); return refuse; }
  const c = await admin().from("candidatures").select("id, offre_id, colonne, motif_refus, refuse_le, date_candidature").eq("collaborateur_id", ctx.moi.id).eq("source", "Interne").order("date_candidature", { ascending: false }).limit(200);
  if (c.error) throw new Error("mes candidatures");
  const lignes = c.data ?? [];
  const o = lignes.length ? await admin().from("offres_emploi").select("id, intitule").in("id", [...new Set(lignes.map((x) => x.offre_id as string))]) : { data: [], error: null };
  if (o.error) throw new Error("offres");
  const titres = new Map((o.data ?? []).map((x) => [x.id as string, x.intitule as string]));
  return {
    statut: "ok",
    lignes: lignes.map((x): LigneMaCandidature => ({
      id: x.id, offre: titres.get(x.offre_id) ?? "Offre", envoyeeLe: x.date_candidature, etat: etatAffiche(x.colonne, x.motif_refus),
      peutRetirer: (RETRAIT_POSSIBLE as readonly string[]).includes(x.colonne),
      conserveeJusqua: x.colonne === "Refusé" && x.refuse_le ? finConservation(dateDuJourParis(new Date(x.refuse_le))) : null,
    })),
  };
}

/** RG-INT-10 : retrait de SA candidature. Une candidature d'un autre ou inexistante : même refus neutre. */
export async function retirer(ctx: CtxRec, candidatureId: unknown): Promise<{ statut: "ok"; conserveeJusqua: string } | Refus | Echec> {
  if (ctx.vue !== "collaborateur" || !idOpaque(candidatureId)) { await tracerRefus(ctx, "interne_retrait", null, null); return refuse; }
  const r = await rpc("rec_retirer_interne", { p_carte: candidatureId, p_collab: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) {
    if (r.code === "INT_INTROUVABLE") { await tracerRefus(ctx, "interne_retrait", null, null); return refuse; }
    return echec(r.code);
  }
  return { statut: "ok", conserveeJusqua: finConservation(dateDuJourParis(new Date(String(r.refuse_le)))) };
}

/**
 * RG-INT-03 point 5 et NC-1 : une offre ne peut pas être réaffectée à un manager candidat, ni à un supérieur ou un subordonné d'un candidat dont la
 * candidature n'est pas terminée. Retourne le code de refus ou null. Message neutre au RH (D-115).
 */
export async function conflitReaffectation(offreId: string, nouveauManager: number, dateRef: string): Promise<"INT_REAFFECTATION" | null> {
  const c = await admin().from("candidatures").select("collaborateur_id, colonne").eq("offre_id", offreId).eq("source", "Interne").limit(500);
  if (c.error) throw new Error("conflit");
  const candidats = (c.data ?? []).filter((x) => x.collaborateur_id !== null);
  if (candidats.length === 0) return null;
  if (candidats.some((x) => x.collaborateur_id === nouveauManager)) return "INT_REAFFECTATION"; // candidat, quel que soit l'état
  const encours = candidats.filter((x) => !["Intégré", "Refusé"].includes(x.colonne as string)).map((x) => x.collaborateur_id as number);
  if (encours.length === 0) return null;
  const tous = await noeuds();
  const sous = ligneHierarchique(nouveauManager, tous, dateRef); // subordonnés du nouveau manager
  if (encours.some((id) => sous.has(id))) return "INT_REAFFECTATION"; // il serait le supérieur d'un candidat
  if (encours.some((id) => ligneHierarchique(id, tous, dateRef).has(nouveauManager))) return "INT_REAFFECTATION"; // il serait le subordonné d'un candidat
  return null;
}
