/**
 * Fiche candidat en panneau (RG-REC-17 à 22), notes (appel SÉPARÉ, RG-REC-20) et CV (RG-REC-18, espace privé).
 * Les données de la fiche ne sont envoyées qu'à l'ouverture explicite d'une carte ; les notes qu'à l'ouverture de leur onglet.
 */
import { dateDuJourParis } from "@/lib/import/outils";
import { admin, droitSurCarte, echec, idOpaque, refuse, rpc, type CtxRec, type Echec, type Refus } from "./contexte";
import { etatVivierCarte } from "./vivier";
import { comparatif, estActive, finConservation, lienCvValide, controlerFichierCv, estColonne, type Colonne, type Comparatif } from "./regles";

const BUCKET = "cv-candidats";

export interface LigneHistorique { quand: string; evenement: string; de: string | null; vers: string; auteur: string; auteurInactif: boolean; motif: string | null; commentaire: string | null }
export interface EntretienVue {
  id: string; type: string; debut: string; dureeMinutes: number; statut: "planifie" | "realise" | "annule";
  interlocuteurs: { id: number; nom: string; prenom: string; inactif: boolean }[]; aRenseigner: boolean;
}
export interface FicheVue {
  id: string; nom: string; prenom: string; email: string; telephone: string | null; source: string; dateCandidature: string; competences: string[];
  colonne: Colonne; lectureSeule: boolean;
  cv: { type: "pdf" | "lien"; nom: string | null; lien: string | null } | null;
  /** null : comparatif impossible (RG-REC-19 pt 5). */ comparatif: Comparatif | null;
  conservation: { genre: "en_cours" } | { genre: "refus"; jusqua: string } | { genre: "integre" };
  historique: LigneHistorique[];
  entretiens: EntretienVue[];
  /** RH en vue RH seulement, carte Refusée seulement (RG-VIV-01) : jamais renvoyé à un manager ni à un collaborateur (CT-VIV-06). */
  vivier?: { genre: "possible" } | { genre: "dedans"; jusqua: string };
  /** Candidature interne (RG-INT-05, 08) : message du candidat ; l'identifiant du collaborateur n'est renvoyé qu'au RH_ADMIN en vue RH (NC-2). Jamais d'autre donnée de la fiche. */
  interne?: { message: string | null; identifiant?: number };
  /** RG-REC-66 : messages au candidat (accusé, refus) et leur état d'envoi. Aucun contenu ni adresse. */
  messages: { type: string; statut: string; quand: string }[];
  /** Statut de la proposition (RG-REC-54) : null tant que la carte n'a pas de statut. */
  proposition: string | null;
  /** Vrai pour le RH en vue RH : seul à pouvoir changer la proposition (RG-REC-54). */
  rh: boolean;
  /** RG-REC-64/65 : réponses aux questions de présélection, dans l'ordre. Une réponse éliminatoire est SIGNALÉE, jamais appliquée. */
  preselection: { libelle: string; reponse: boolean; eliminatoire: boolean }[];
  /** RG-REC-62 : nombre d'AUTRES candidatures de la même personne ; RH seulement (absent sinon). */
  doublons?: number;
  /** RG-REC-63 : observations de la grille, par entretien. Aucune note. */
  grille: { entretienId: string; critere: string; observation: string; quand: string }[];
}

export async function ficheCandidat(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; fiche: FicheVue } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "fiche_candidat");
  if (!d) return refuse;
  const a = admin();
  const c = await a.from("candidatures").select("id, offre_id, nom, prenom, email, telephone, source, date_candidature, competences, colonne, refuse_le, cv_type, cv_nom, cv_lien, message_interne, collaborateur_id, proposition_statut").eq("id", d.carte.id).single();
  if (c.error || !c.data) throw new Error("carte");
  const o = await a.from("offres_emploi").select("poste_reference").eq("id", c.data.offre_id).single();
  if (o.error) throw new Error("offre");
  let comp: Comparatif | null = null;
  if (o.data?.poste_reference) {
    const t = await a.from("collaborateurs").select("competences_cles, date_embauche, date_fin_contrat").eq("intitule_poste", o.data.poste_reference).limit(500);
    if (t.error) throw new Error("titulaires");
    const actifs = (t.data ?? []).filter((x) => x.date_embauche <= ctx.dateRef && (x.date_fin_contrat === null || x.date_fin_contrat >= ctx.dateRef));
    if (actifs.length > 0) comp = comparatif(c.data.competences ?? [], actifs.map((x) => x.competences_cles ?? "").filter(Boolean));
  }
  const h = await a.from("historique_candidature").select("id, cree_le, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, motif, commentaire").eq("candidature_id", d.carte.id).order("id", { ascending: true }).limit(500);
  if (h.error) throw new Error("historique");
  const e = await a.from("entretiens_recrutement").select("id, type_entretien, debut, duree_minutes, interlocuteurs, statut").eq("candidature_id", d.carte.id).order("debut", { ascending: true }).limit(100);
  if (e.error) throw new Error("entretiens");
  const criteres = (e.data ?? []).length
    ? await a.from("entretien_criteres").select("entretien_id, critere, observation, cree_le").in("entretien_id", (e.data ?? []).map((x) => x.id)).order("cree_le", { ascending: true }).limit(1000)
    : { data: [], error: null };
  if (criteres.error) throw new Error("grille");
  // Deux lectures simples, rassemblées ici (sans jointure imbriquée)
  const msgs = await a.from("messages_candidat").select("type, statut, cree_le").eq("candidature_id", d.carte.id).order("cree_le", { ascending: true }).limit(20);
  if (msgs.error) throw new Error("messages");
  const reponsesPre = await a.from("reponses_preselection").select("question_id, reponse").eq("candidature_id", d.carte.id).limit(50);
  if (reponsesPre.error) throw new Error("preselection");
  const questionsPre = (reponsesPre.data ?? []).length
    ? await a.from("questions_preselection").select("id, libelle, eliminatoire, ordre").eq("offre_id", c.data.offre_id).limit(50)
    : { data: [], error: null };
  if (questionsPre.error) throw new Error("questions-preselection");
  const doublons = ctx.estRh ? await a.rpc("rec_autres_candidatures", { p_carte: d.carte.id, p_est_rh: true }) : null;
  if (doublons && doublons.error) throw new Error("doublons");
  const ids = new Set<number>();
  for (const l of h.data ?? []) if (l.auteur_id) ids.add(l.auteur_id);
  for (const x of e.data ?? []) for (const i of x.interlocuteurs as number[]) ids.add(i);
  const pers = new Map<number, { nom: string; prenom: string; inactif: boolean }>();
  if (ids.size) {
    const p = await a.from("collaborateurs").select("id_collaborateur, nom, prenom, date_embauche, date_fin_contrat").in("id_collaborateur", [...ids]);
    if (p.error) throw new Error("personnes");
    for (const x of p.data ?? []) pers.set(x.id_collaborateur, { nom: x.nom, prenom: x.prenom, inactif: !(x.date_embauche <= ctx.dateRef && (x.date_fin_contrat === null || x.date_fin_contrat >= ctx.dateRef)) });
  }
  const colonne = c.data.colonne as Colonne;
  const maintenant = Date.now();
  const interne = c.data.source === "Interne";
  const vivier = interne ? null : await etatVivierCarte(ctx, c.data.email, colonne); // RG-INT-14 : jamais de vivier pour une candidature interne
  return {
    statut: "ok",
    fiche: {
      id: c.data.id, nom: c.data.nom, prenom: c.data.prenom, email: c.data.email, telephone: c.data.telephone, source: c.data.source,
      dateCandidature: c.data.date_candidature, competences: c.data.competences ?? [], colonne, lectureSeule: !estActive(colonne),
      cv: c.data.cv_type ? { type: c.data.cv_type, nom: c.data.cv_nom, lien: c.data.cv_type === "lien" ? c.data.cv_lien : null } : null,
      comparatif: comp,
      conservation: colonne === "Refusé" && c.data.refuse_le ? { genre: "refus", jusqua: finConservation(dateDuJourParis(new Date(c.data.refuse_le))) } : colonne === "Intégré" ? { genre: "integre" } : { genre: "en_cours" },
      proposition: (c.data.proposition_statut as string | null) ?? null,
      rh: ctx.estRh,
      messages: (msgs.data ?? []).map((m) => ({ type: m.type as string, statut: m.statut as string, quand: m.cree_le as string })),
      preselection: (questionsPre.data ?? [])
        .map((qp) => ({ qp, rep: (reponsesPre.data ?? []).find((r) => r.question_id === qp.id) }))
        .filter((x): x is { qp: typeof x.qp; rep: { question_id: string; reponse: boolean } } => x.rep !== undefined)
        .sort((x, y) => x.qp.ordre - y.qp.ordre)
        .map((x) => ({ libelle: x.qp.libelle as string, reponse: x.rep.reponse, eliminatoire: x.qp.eliminatoire as boolean })),
      ...(doublons && typeof doublons.data === "number" ? { doublons: doublons.data } : {}),
      grille: (criteres.data ?? []).map((x) => ({ entretienId: x.entretien_id as string, critere: x.critere as string, observation: x.observation as string, quand: x.cree_le as string })),
      ...(vivier ? { vivier } : {}),
      ...(interne ? { interne: { message: c.data.message_interne ?? null, ...(ctx.estRh && c.data.collaborateur_id !== null ? { identifiant: c.data.collaborateur_id as number } : {}) } } : {}),
      historique: (h.data ?? []).map((l) => ({
        quand: l.cree_le, evenement: l.evenement, de: l.colonne_depart, vers: l.colonne_arrivee,
        auteur: l.auteur_libelle, auteurInactif: l.auteur_id ? pers.get(l.auteur_id)?.inactif ?? false : false, motif: l.motif, commentaire: l.commentaire,
      })),
      entretiens: (e.data ?? []).map((x) => ({
        id: x.id, type: x.type_entretien, debut: x.debut, dureeMinutes: x.duree_minutes, statut: x.statut,
        interlocuteurs: (x.interlocuteurs as number[]).map((i) => ({ id: i, nom: pers.get(i)?.nom ?? "", prenom: pers.get(i)?.prenom ?? "", inactif: pers.get(i)?.inactif ?? false })),
        aRenseigner: x.statut === "planifie" && new Date(x.debut).getTime() < maintenant,
      })),
    },
  };
}

// ---------------------------------------------------------------------------
// Notes (RG-REC-20) : table séparée, appel séparé, jamais copiées dans le journal
// ---------------------------------------------------------------------------
export interface NoteVue { id: string; quand: string; auteur: string; auteurInactif: boolean; texte: string; entretienId: string | null }

export async function notesCandidat(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; notes: NoteVue[] } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "notes_lecture");
  if (!d) return refuse;
  const n = await admin().from("notes_candidature").select("id, cree_le, auteur_id, auteur_libelle, texte, entretien_id").eq("candidature_id", d.carte.id).order("cree_le", { ascending: true }).limit(500);
  if (n.error) throw new Error("notes");
  const ids = [...new Set((n.data ?? []).map((x) => x.auteur_id).filter((x): x is number => !!x))];
  const inactifs = new Set<number>();
  if (ids.length) {
    const p = await admin().from("collaborateurs").select("id_collaborateur, date_embauche, date_fin_contrat").in("id_collaborateur", ids);
    if (p.error) throw new Error("auteurs");
    for (const x of p.data ?? []) if (!(x.date_embauche <= ctx.dateRef && (x.date_fin_contrat === null || x.date_fin_contrat >= ctx.dateRef))) inactifs.add(x.id_collaborateur);
  }
  return { statut: "ok", notes: (n.data ?? []).map((x) => ({ id: x.id, quand: x.cree_le, auteur: x.auteur_libelle, auteurInactif: !!x.auteur_id && inactifs.has(x.auteur_id), texte: x.texte, entretienId: x.entretien_id })) };
}

export async function ajouterNote(ctx: CtxRec, carteId: unknown, texte: unknown, entretienId: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "note_ecriture");
  if (!d) return refuse;
  if (typeof texte !== "string") return echec("REC_NOTE_VIDE");
  if (texte.length > 2000) return echec("REC_NOTE_LONGUE");
  const r = await rpc("rec_ajouter_note", { p_carte: d.carte.id, p_entretien: idOpaque(entretienId) ? entretienId : null, p_texte: texte, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

// ---------------------------------------------------------------------------
// CV (RG-REC-18) : fichier PDF dans l'espace privé, ou lien https
// ---------------------------------------------------------------------------
function nomAffichable(nom: string): string {
  return nom.replace(/[\\/]/g, "_").replace(/[^\p{L}\p{N} ._()-]/gu, "_").slice(0, 100);
}

/** `fichier` : octets lus par la couche d'appel ; le nom d'origine ne sert qu'à l'affichage (nettoyé), le fichier stocké a un nom aléatoire. */
export async function definirCvFichier(ctx: CtxRec, carteId: unknown, nom: string, octets: Uint8Array): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "cv_ecriture");
  if (!d) return refuse;
  const ctl = controlerFichierCv(nom, octets);
  if (ctl !== "ok") return echec({ extension: "REC_CV_EXTENSION", vide: "REC_CV_VIDE", taille: "REC_CV_TAILLE", contenu: "REC_CV_CONTENU" }[ctl]);
  if (!estColonne(d.carte.colonne) || !estActive(d.carte.colonne)) return echec("REC_CARTE_FERMEE");
  const chemin = `${d.offre.id}/${crypto.randomUUID()}.pdf`;
  const a = admin();
  const up = await a.storage.from(BUCKET).upload(chemin, octets, { contentType: "application/pdf", upsert: false });
  if (up.error) throw new Error("stockage");
  let r: Awaited<ReturnType<typeof rpc>>;
  try {
    r = await rpc("rec_definir_cv", { p_carte: d.carte.id, p_type: "pdf", p_chemin: chemin, p_nom: nomAffichable(nom), p_lien: null, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  } catch (e) {
    await a.storage.from(BUCKET).remove([chemin]); // pas de fichier orphelin dans l'espace privé
    throw e;
  }
  if (!r.ok) { await a.storage.from(BUCKET).remove([chemin]); return echec(r.code); }
  if (typeof r.ancien_chemin === "string" && r.ancien_chemin) await a.storage.from(BUCKET).remove([r.ancien_chemin]); // l'ancien fichier est supprimé (rgpd §7)
  return { statut: "ok" };
}

export async function definirCvLien(ctx: CtxRec, carteId: unknown, lien: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "cv_ecriture");
  if (!d) return refuse;
  if (typeof lien !== "string" || !lienCvValide(lien.trim())) return echec("REC_CV_LIEN");
  const r = await rpc("rec_definir_cv", { p_carte: d.carte.id, p_type: "lien", p_chemin: null, p_nom: null, p_lien: lien.trim(), p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return echec(r.code);
  if (typeof r.ancien_chemin === "string" && r.ancien_chemin) await admin().storage.from(BUCKET).remove([r.ancien_chemin]);
  return { statut: "ok" };
}

/** Adresse temporaire (60 secondes) créée APRÈS le contrôle de droit ; jamais enregistrée ni journalisée (rgpd §7). */
export async function adresseTemporaireCv(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; url: string } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "cv_lecture");
  if (!d) return refuse;
  const c = await admin().from("candidatures").select("cv_type, cv_chemin").eq("id", d.carte.id).single();
  if (c.error || !c.data || c.data.cv_type !== "pdf" || !c.data.cv_chemin) return refuse;
  const s = await admin().storage.from(BUCKET).createSignedUrl(c.data.cv_chemin, 60);
  if (s.error || !s.data) throw new Error("adresse");
  return { statut: "ok", url: s.data.signedUrl };
}

// ---------------------------------------------------------------------------
// Proposition (RG-REC-54) et grille d'évaluation (RG-REC-63)
// ---------------------------------------------------------------------------
export const STATUTS_PROPOSITION = ["envoyee", "negociation", "declinee", "acceptee"] as const;

export async function changerProposition(ctx: CtxRec, carteId: unknown, statut: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "proposition_ecriture");
  if (!d) return refuse;
  if (typeof statut !== "string" || !(STATUTS_PROPOSITION as readonly string[]).includes(statut)) return echec("REC_PROPOSITION_INCONNUE");
  const r = await rpc("rec_changer_proposition", { p_carte: d.carte.id, p_statut: statut, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_est_rh: ctx.estRh });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

export const CRITERES_GRILLE = ["competences", "experience", "motivation", "communication", "questions_candidat"] as const;

export async function evaluerCritere(ctx: CtxRec, carteId: unknown, entretienId: unknown, critere: unknown, observation: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "grille_ecriture");
  if (!d) return refuse;
  if (!idOpaque(entretienId)) return echec("REC_INTROUVABLE");
  if (typeof critere !== "string" || !(CRITERES_GRILLE as readonly string[]).includes(critere)) return echec("REC_CRITERE_INCONNU");
  if (typeof observation !== "string") return echec("REC_OBSERVATION_INVALIDE");
  const r = await rpc("rec_evaluer_critere", { p_entretien: entretienId, p_critere: critere, p_observation: observation, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_autorise: true });
  return r.ok ? { statut: "ok" } : echec(r.code);
}
