/**
 * Fiche candidat en panneau (RG-REC-17 à 22), notes (appel SÉPARÉ, RG-REC-20) et CV (RG-REC-18, espace privé).
 * Les données de la fiche ne sont envoyées qu'à l'ouverture explicite d'une carte ; les notes qu'à l'ouverture de leur onglet.
 */
import { signatureDeCarte } from "./signature";
import { syntheseAvis, type SyntheseAvis } from "./avis-regles";
import type { EtatAnalyseCv } from "./analyse-cv-regles";
import { analyserCvCarte, competencesPourMatching } from "./analyse-cv";
import { analyseIaDeCarte, planifierAnalyseIa, type AnalyseIaVue } from "./analyse-cv-llm";
import { correspondance, type Correspondance } from "./correspondance";
import { dateDuJourParis } from "@/lib/import/outils";
import { questionsDeOffre, reponsesDeCarte } from "./questions-offre-serveur";
import { criteresNonRemplis, type CritereNonRempli } from "./questions-offre";
import { documentsDeCarte } from "./documents-serveur";
import type { DocumentVue } from "./documents-regles";
import type { ReponseVue } from "./questions-offre";
import { admin, droitSurCarte, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { marquerConsultee } from "@/lib/carriere/signaux";
import { etatVivierCarte } from "./vivier";
import { offreContratPossible } from "./pdf";
import { envoyerRefusAuto } from "./candidats";
import { MOTIF_A_PRECISER, MOTIFS_REFUS, comparatif, estActive, finConservation, lienCvValide, controlerFichierCv, estColonne, type Colonne, type Comparatif } from "./regles";

const BUCKET = "cv-candidats";

export interface LigneHistorique { quand: string; evenement: string; de: string | null; vers: string; auteur: string; auteurInactif: boolean; motif: string | null; commentaire: string | null }
export interface EntretienVue {
  id: string; type: string; debut: string; dureeMinutes: number; statut: "planifie" | "realise" | "annule";
  interlocuteurs: { id: number; nom: string; prenom: string; inactif: boolean }[]; aRenseigner: boolean;
  /** D-178 : lien de visio (https), jamais ouvert par le serveur. */
  lienVisio: string | null;
}
export interface FicheVue {
  id: string; /** D-645 : CAN-AAAA-NNNN */ numero?: string | null; nom: string; prenom: string; email: string; telephone: string | null; source: string; dateCandidature: string; competences: string[];
  colonne: Colonne; lectureSeule: boolean;
  /** D-554 : prénom et nom du RH connecté, qui signe les mails au candidat (relu côté serveur). */ signataire?: string;
  cv: { type: "pdf" | "lien"; nom: string | null; lien: string | null } | null;
  /** null : comparatif impossible (RG-REC-19 pt 5). */ comparatif: Comparatif | null;
  /** D-188 : refus enregistré sans motif : le motif est à préciser. */ motifAPreciser: boolean;
  /** D-185 : compétences repérées dans le CV (vide : CV non lu automatiquement ou pas de CV PDF). */ competencesCv: string[];
  /** D-406 : état de l'analyse du CV PDF (sans_pdf : pas de PDF ; attente : pas encore analysé ; illisible : extraction impossible ; aucune : texte lu, aucune compétence reconnue). */ analyseCv?: EtatAnalyseCv;
  /** D-662 : analyse du CV par IA (aide à la lecture, jamais une décision). */ analyseIa?: AnalyseIaVue;
  /** D-179 : correspondance des compétences déclarées avec celles de l'offre (aide à la lecture, aucune décision). */ correspondance: Correspondance;
  /** D-208 : documents complémentaires joints (lettre de motivation, de recommandation). */ documents?: DocumentVue[];
  /** D-204 : réponses aux questions du recruteur (aide à la lecture ; jamais utilisées pour classer). */ reponses?: ReponseVue[];
  /** D-320 : critères indispensables non remplis (aide au tri, jamais un refus automatique). */ criteres?: CritereNonRempli[];
  /** D-245 (M7) : suivi de l'offre envoyée (délai de réponse du candidat, réponse), seulement en colonne « Offre envoyée ». */ suiviOffre?: { delai: string | null; reponse: "acceptee" | "refusee" | null; /** RG-REC-119 : offre de contrat PDF proposée (RH gestionnaire, contrat de travail). */ offreContrat: boolean; /** D-334 : dernière demande de signature de l'offre de contrat (RH gestionnaire), sinon null. */ signature?: import("./signature").SignatureVue | null };
  conservation: { genre: "en_cours" } | { genre: "refus"; jusqua: string } | { genre: "integre" };
  historique: LigneHistorique[];
  entretiens: EntretienVue[];
  /** RG-REC-118 (D-280) : synthèse des grilles d'entretien (comptes d'appréciations, extraits de synthèse) ; absente sans grille. Mêmes droits que la fiche. */
  avis?: SyntheseAvis;
  /** RH en vue RH seulement, carte Refusée seulement (RG-VIV-01) : jamais renvoyé à un manager ni à un collaborateur (CT-VIV-06). */
  vivier?: { genre: "possible" } | { genre: "dedans"; jusqua: string };
  /** Candidature interne (RG-INT-05, 08) : message du candidat ; l'identifiant du collaborateur n'est renvoyé qu'au RH_ADMIN en vue RH (NC-2). Jamais d'autre donnée de la fiche. */
  interne?: { message: string | null; identifiant?: number };
  /**
   * Candidature reçue par le site carrière (RG-CAR-06, 08, 16, 17) : message, preuve d'information, référence (RH_ADMIN seulement : jamais renvoyée au manager)
   * et droit d'effacement à la demande du candidat (RH_ADMIN seulement ; le serveur le revérifie à l'appel).
   */
  site?: { message: string | null; infoAcceptee: { quand: string; version: number }; reference?: string; peutEffacer: boolean };
}

/** D-288 : apercu = préchargement (survol, voisins) : même contrôle de droit, mais le repère « Non consultée » n'est vidé qu'à l'ouverture réelle. */
export async function ficheCandidat(ctx: CtxRec, carteId: unknown, apercu = false): Promise<{ statut: "ok"; fiche: FicheVue } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "fiche_candidat");
  if (!d) return refuse;
  const a = admin();
  // D-209 : la fiche s'ouvre vite : toutes les lectures indépendantes partent ENSEMBLE (l'offre est déjà connue par le contrôle de droit) et plus aucune analyse de CV n'a lieu à l'ouverture
  const [c, o, h, e, reponses, documents] = await Promise.all([
    a.from("candidatures").select("id, numero, offre_id, nom, prenom, email, telephone, source, date_candidature, competences, colonne, refuse_le, cv_type, cv_nom, cv_lien, message_interne, collaborateur_id, message_candidat, info_acceptee_le, info_version, reference_candidature, competences_cv, cv_analyse_le, cv_analyse_statut, motif_refus, offre_delai_reponse, offre_reponse").eq("id", d.carte.id).single(),
    a.from("offres_emploi").select("competences, type_contrat").eq("id", d.carte.offre_id).single(),
    a.from("historique_candidature").select("id, cree_le, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, motif, commentaire").eq("candidature_id", d.carte.id).order("id", { ascending: true }).limit(500),
    a.from("entretiens_recrutement").select("id, type_entretien, debut, duree_minutes, interlocuteurs, statut, lien_visio").eq("candidature_id", d.carte.id).order("debut", { ascending: true }).limit(100),
    reponsesDeCarte(d.carte.id),
    documentsDeCarte(d.carte.id),
  ]);
  if (c.error || !c.data) throw new Error("carte");
  if (o.error) throw new Error("offre");
  if (h.error) throw new Error("historique");
  if (e.error) throw new Error("entretiens");
  // RG-REC-118 : grilles des entretiens de CETTE candidature (droit déjà vérifié) ; une panne n'empêche pas la fiche de s'ouvrir
  const idsEntretiens = (e.data ?? []).map((x) => x.id as string);
  const comp: Comparatif | null = null; // D-198 : le comparatif n'est plus affiché ni calculé (la correspondance fait foi)
  const ids = new Set<number>();
  for (const l of h.data ?? []) if (l.auteur_id) ids.add(l.auteur_id);
  for (const x of e.data ?? []) for (const i of x.interlocuteurs as number[]) ids.add(i);
  const colonne = c.data.colonne as Colonne;
  const interne = c.data.source === "Interne";
  const site = c.data.source === "Site carrière";
  // D-288 : les grilles partent avec la deuxième vague (un aller-retour de moins à l'ouverture)
  const [p, vivier, , gr] = await Promise.all([
    ids.size ? a.from("collaborateurs").select("id_collaborateur, nom, prenom, date_embauche, date_fin_contrat").in("id_collaborateur", [...ids]) : Promise.resolve({ data: [] as { id_collaborateur: number; nom: string; prenom: string; date_embauche: string; date_fin_contrat: string | null }[], error: null }),
    interne ? Promise.resolve(null) : etatVivierCarte(ctx, c.data.email, colonne), // RG-INT-14 : jamais de vivier pour une candidature interne
    site && !apercu ? marquerConsultee(ctx, d.carte.id) : Promise.resolve(), // chacun vide SON repère « Non consultée » en ouvrant la fiche
    idsEntretiens.length ? a.from("grilles_entretien").select("entretien_id, criteres, synthese, terminee_le, recommandation").in("entretien_id", idsEntretiens).limit(100) : Promise.resolve({ data: [], error: null }),
  ]);
  if (p.error) throw new Error("personnes");
  const debutDe = new Map((e.data ?? []).map((x) => [x.id as string, x.debut as string]));
  const avis = gr.error ? null : syntheseAvis(((gr.data ?? []) as { entretien_id: string; criteres: unknown; synthese: string | null; terminee_le: string | null; recommandation: string | null }[]).map((g) => ({
    entretienId: g.entretien_id, debut: debutDe.get(g.entretien_id) ?? "", terminee: g.terminee_le !== null, criteres: Array.isArray(g.criteres) ? (g.criteres as { appreciation?: string }[]) : [], synthese: g.synthese, recommandation: g.recommandation,
  })));
  const pers = new Map<number, { nom: string; prenom: string; inactif: boolean }>();
  for (const x of p.data ?? []) pers.set(x.id_collaborateur, { nom: x.nom, prenom: x.prenom, inactif: !(x.date_embauche <= ctx.dateRef && (x.date_fin_contrat === null || x.date_fin_contrat >= ctx.dateRef)) });
  // D-185 : compétences repérées dans le CV (analysées en arrière-plan à l'ouverture du tableau de l'offre et au dépôt du CV ; jamais pendant l'ouverture d'une fiche)
  const competencesCv = (c.data.competences_cv as string[] | null) ?? [];
  const analyseCv: NonNullable<FicheVue["analyseCv"]> = c.data.cv_type !== "pdf" ? "sans_pdf" : !c.data.cv_analyse_le ? "attente" : ((c.data.cv_analyse_statut as NonNullable<FicheVue["analyseCv"]> | null) ?? (competencesCv.length > 0 ? "lu" : "aucune"));
  const maintenant = Date.now();
  return {
    statut: "ok",
    fiche: {
      id: c.data.id, numero: (c.data.numero as string | null) ?? null, nom: c.data.nom, prenom: c.data.prenom, email: c.data.email, telephone: c.data.telephone, source: c.data.source,
      dateCandidature: c.data.date_candidature, competences: c.data.competences ?? [], colonne, lectureSeule: !estActive(colonne), signataire: ctx.libelle,
      cv: c.data.cv_type ? { type: c.data.cv_type, nom: c.data.cv_nom, lien: c.data.cv_type === "lien" ? c.data.cv_lien : null } : null,
      comparatif: comp,
      motifAPreciser: colonne === "Refusé" && c.data.motif_refus === MOTIF_A_PRECISER,
      competencesCv,
      analyseCv,
      analyseIa: await analyseIaDeCarte(d.carte.id, c.data.cv_type as string | null, ctx.estRh).catch(() => undefined),
      reponses,
      criteres: criteresNonRemplis(await questionsDeOffre(d.carte.offre_id).catch(() => []), reponses),
      documents,
      correspondance: correspondance((o.data?.competences as string[] | null) ?? [], competencesPourMatching(c.data.competences as string[] | null, competencesCv)),
      conservation: colonne === "Refusé" && c.data.refuse_le ? { genre: "refus", jusqua: finConservation(dateDuJourParis(new Date(c.data.refuse_le))) } : colonne === "Intégré" ? { genre: "integre" } : { genre: "en_cours" },
      ...(colonne === "Offre envoyée" ? { suiviOffre: { delai: (c.data.offre_delai_reponse as string | null) ?? null, reponse: (c.data.offre_reponse as "acceptee" | "refusee" | null) ?? null, offreContrat: d.acces === "rh" && d.offre.cree_par === ctx.moi.id && offreContratPossible(colonne, (o.data?.type_contrat as string | null) ?? null), signature: d.acces === "rh" && d.offre.cree_par === ctx.moi.id ? await signatureDeCarte(d.carte.id).catch(() => null) : null } } : {}),
      ...(vivier ? { vivier } : {}),
      ...(site ? { site: { message: c.data.message_candidat ?? null, infoAcceptee: { quand: c.data.info_acceptee_le as string, version: Number(c.data.info_version) }, ...(ctx.estRh ? { reference: c.data.reference_candidature as string } : {}), peutEffacer: ctx.estRh } } : {}),
      ...(interne ? { interne: { message: c.data.message_interne ?? null, ...(ctx.estRh && c.data.collaborateur_id !== null ? { identifiant: c.data.collaborateur_id as number } : {}) } } : {}),
      historique: (h.data ?? []).map((l) => ({
        quand: l.cree_le, evenement: l.evenement, de: l.colonne_depart, vers: l.colonne_arrivee,
        auteur: l.auteur_libelle, auteurInactif: l.auteur_id ? pers.get(l.auteur_id)?.inactif ?? false : false, motif: l.motif, commentaire: l.commentaire,
      })),
      ...(avis ? { avis } : {}),
      entretiens: (e.data ?? []).map((x) => ({
        id: x.id, type: x.type_entretien, debut: x.debut, dureeMinutes: x.duree_minutes, statut: x.statut,
        interlocuteurs: (x.interlocuteurs as number[]).map((i) => ({ id: i, nom: pers.get(i)?.nom ?? "", prenom: pers.get(i)?.prenom ?? "", inactif: pers.get(i)?.inactif ?? false })),
        aRenseigner: x.statut === "planifie" && new Date(x.debut).getTime() < maintenant, lienVisio: x.lien_visio ?? null,
      })),
    },
  };
}

// ---------------------------------------------------------------------------
// Notes (RG-REC-20) : table séparée, appel séparé, jamais copiées dans le journal
// ---------------------------------------------------------------------------
export interface NoteVue { id: string; quand: string; auteur: string; auteurInactif: boolean; texte: string; entretienId: string | null }
/** D-245 (M8) : journal des échanges avec le candidat (même table, même droits et même effacement que les notes). */
export interface EchangeVue { id: string; quand: string; auteur: string; auteurInactif: boolean; texte: string; canal: string; sens: string }

export async function notesCandidat(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; notes: NoteVue[]; echanges: EchangeVue[] } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "notes_lecture");
  if (!d) return refuse;
  const n = await admin().from("notes_candidature").select("id, cree_le, auteur_id, auteur_libelle, texte, entretien_id, nature, canal, sens").eq("candidature_id", d.carte.id).order("cree_le", { ascending: true }).limit(500);
  if (n.error) throw new Error("notes");
  const ids = [...new Set((n.data ?? []).map((x) => x.auteur_id).filter((x): x is number => !!x))];
  const inactifs = new Set<number>();
  if (ids.length) {
    const p = await admin().from("collaborateurs").select("id_collaborateur, date_embauche, date_fin_contrat").in("id_collaborateur", ids);
    if (p.error) throw new Error("auteurs");
    for (const x of p.data ?? []) if (!(x.date_embauche <= ctx.dateRef && (x.date_fin_contrat === null || x.date_fin_contrat >= ctx.dateRef))) inactifs.add(x.id_collaborateur);
  }
  const lignes = n.data ?? [];
  const inactif = (id: number | null) => !!id && inactifs.has(id);
  return {
    statut: "ok",
    notes: lignes.filter((x) => x.nature !== "echange").map((x) => ({ id: x.id, quand: x.cree_le, auteur: x.auteur_libelle, auteurInactif: inactif(x.auteur_id), texte: x.texte, entretienId: x.entretien_id })),
    echanges: lignes.filter((x) => x.nature === "echange").map((x) => ({ id: x.id, quand: x.cree_le, auteur: x.auteur_libelle, auteurInactif: inactif(x.auteur_id), texte: x.texte, canal: x.canal as string, sens: x.sens as string })),
  };
}

const CANAUX = ["telephone", "email", "message", "autre"] as const;

export async function ajouterEchange(ctx: CtxRec, carteId: unknown, canal: unknown, sens: unknown, texte: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "note_ecriture");
  if (!d) return refuse;
  if (typeof canal !== "string" || !(CANAUX as readonly string[]).includes(canal) || (sens !== "sortant" && sens !== "entrant")) return echec("REC_ECHANGE_VALEUR");
  if (typeof texte !== "string") return echec("REC_NOTE_VIDE");
  if (texte.length > 500) return echec("REC_ECHANGE_LONG");
  const r = await rpc("rec_ajouter_echange", { p_carte: d.carte.id, p_canal: canal, p_sens: sens, p_texte: texte, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

/** D-245 (M7) : délai de réponse et réponse du candidat à l'offre envoyée ; n'avance pas la carte (le déplacement reste un geste du Kanban). */
export async function suivreOffre(ctx: CtxRec, carteId: unknown, delai: unknown, reponse: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "kanban_mouvement");
  if (!d) return refuse;
  const dl = delai === null || delai === "" || delai === undefined ? null : typeof delai === "string" && /^\d{4}-\d{2}-\d{2}$/.test(delai) ? delai : "invalide";
  const rep = reponse === null || reponse === "" || reponse === undefined ? null : reponse;
  if (dl === "invalide" || (rep !== null && rep !== "acceptee" && rep !== "refusee")) return echec("REC_OFFRE_VALEUR");
  const r = await rpc("rec_suivre_offre", { p_carte: d.carte.id, p_delai: dl, p_reponse: rep, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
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
  planifierAnalyseIa(d.carte.id, ctx.libelle); // D-662 : nouveau CV = nouveau hash, l'analyse par IA est relancée en tâche de fond
  await analyserCvCarte(d.carte.id, ctx.moi.id, ctx.libelle); // D-185 : compétences repérées dans le nouveau CV (sans effet si illisible)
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
export async function adresseTemporaireCv(ctx: CtxRec, carteId: unknown, telecharger = false): Promise<{ statut: "ok"; url: string } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "cv_lecture");
  if (!d) return refuse;
  const c = await admin().from("candidatures").select("cv_type, cv_chemin, source").eq("id", d.carte.id).single();
  if (c.error || !c.data || c.data.cv_type !== "pdf" || !c.data.cv_chemin) return refuse;
  // D-174 (levée de la règle rgpd §5, validée par Elsa PAYAN) : l'aperçu est lu par le serveur (contrôle %PDF) puis servi en inline ; le téléchargement reste en pièce jointe
  const s = telecharger
    ? await admin().storage.from(BUCKET).createSignedUrl(c.data.cv_chemin, 60, { download: true })
    : await admin().storage.from(BUCKET).createSignedUrl(c.data.cv_chemin, 60);
  if (s.error || !s.data) throw new Error("adresse");
  return { statut: "ok", url: s.data.signedUrl };
}

/** D-188 : préciser le motif d'un refus enregistré sans motif (« Je préciserai le motif plus tard »). Mêmes droits que le refus, liste fermée de RG-REC-13. */
export async function preciserMotif(ctx: CtxRec, carteId: unknown, motif: unknown, commentaire: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "motif_ecriture");
  if (!d) return refuse;
  if (typeof motif !== "string" || !(MOTIFS_REFUS as readonly string[]).includes(motif)) return echec("REC_MOTIF_REQUIS");
  const com = typeof commentaire === "string" ? commentaire.trim() : "";
  if (com.length > 255) return echec("REC_COMMENTAIRE_LONG");
  const r = await rpc("rec_preciser_motif", { p_carte: d.carte.id, p_motif: motif, p_commentaire: com, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (r.ok) await envoyerRefusAuto(ctx, d.carte.id, d.offre.id, motif).catch(() => undefined); // D-630 : le mail de refus part quand le motif est précisé
  return r.ok ? { statut: "ok" } : echec(r.code);
}

/** D-202 : retirer un refus (« commande spéciale ») : RH seulement (vue RH), motif obligatoire tracé ; la candidature revient à « Nouveau ». Le serveur relit tout. */
export async function retirerRefus(ctx: CtxRec, carteId: unknown, motif: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "refus_retrait", null, null); return refuse; }
  const d = await droitSurCarte(ctx, carteId, "refus_retrait");
  if (!d) return refuse;
  const m = typeof motif === "string" ? motif.trim() : "";
  if (m.length < 1 || m.length > 255) return echec("REC_MOTIF_RETRAIT");
  const r = await rpc("rec_annuler_refus", { p_carte: d.carte.id, p_motif: m, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}
