/**
 * Entretiens de recrutement (RG-REC-23 à 26). Planifier et changer le statut : RH_ADMIN (vue RH) et manager rattaché (vue manager).
 * Calendrier et rappel : RH (tous) et manager rattaché (SES offres seulement). Le collaborateur interlocuteur n'y a aucun accès (RG-REC-24).
 * D-289 (RG-REC-123) : la grille porte l'avis Oui / Non de l'évaluateur, obligatoire pour la terminer.
 * L'avertissement d'absence ne dit JAMAIS le type d'absence (RG-GTA-85) et n'est calculé que pour les interlocuteurs choisis.
 */
import { ajouterJours, estDateIso, DATE_MAX, DATE_MIN } from "@/lib/absences/calendrier";
import { CRITERE_NEGOCIATION } from "./negociation-salaire";
import { estActifLe } from "@/lib/absences/valideur";
import { admin, droitSurCarte, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { avertissementJour, dansLes7Jours, dureeValide, lienCvValide, parisVersUtc, TYPES_ENTRETIEN, utcVersParis } from "./regles";
import { deplacerCarte } from "./candidats";
import { envoyerMailAutomatique } from "./messages-candidat";
import type { PersonneChoix } from "./offres";
import { chargerModeles } from "./modeles-grille";
import { estAvis, type AvisEvaluateur } from "./kit-entretien";
import { critereDepuisModele, modelePropose, type ModeleGrille } from "./modeles-grille-regles";

/** Collaborateurs ACTIFS, champs minimaux (QRB-02) : identifiant, nom, prénom, service. */
export async function interlocuteursPossibles(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; personnes: PersonneChoix[]; /** D-210 : interlocuteurs ajoutés d'office (la personne RH qui planifie). */ parDefaut: number[]; /** D-210 : seule suggestion proposée sans saisie : le manager de l'offre. */ suggeres: number[] } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "entretien_ecriture");
  if (!d) return refuse;
  const { data, error } = await admin().from("collaborateurs").select("id_collaborateur, nom, prenom, code_service, date_embauche, date_fin_contrat").limit(5000);
  if (error) throw new Error("interlocuteurs");
  const personnes = (data ?? [])
    .filter((p) => estActifLe({ dateEmbauche: p.date_embauche, dateFin: p.date_fin_contrat }, ctx.dateRef))
    .map((p) => ({ id: p.id_collaborateur, nom: p.nom, prenom: p.prenom, service: p.code_service }))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  const actifs = new Set(personnes.map((p) => p.id));
  // D-210 : la personne RH qui planifie est interlocutrice d'office ; sans saisie, on ne propose que le manager de l'offre ; les autres personnes se trouvent en tapant leur prénom ou leur nom
  const parDefaut = ctx.estRh && actifs.has(ctx.moi.id) ? [ctx.moi.id] : [];
  const manager = d.offre.id_manager;
  const suggeres = manager !== null && actifs.has(manager) && !parDefaut.includes(manager) ? [manager] : [];
  return { statut: "ok", personnes, parDefaut, suggeres };
}

/** Interlocuteurs absents ce jour-là (absence validée ou prise en compte, Maladie comprise) : NOMS seulement, jamais le type ni le statut. */
async function absentsLe(jour: string, ids: number[]): Promise<number[]> {
  if (!ids.length) return [];
  const { data, error } = await admin().from("demandes_absence").select("id_collaborateur").eq("statut", "validee").in("id_collaborateur", ids).lte("date_debut", jour).gte("date_fin", jour).limit(200);
  if (error) throw new Error("absences");
  return [...new Set((data ?? []).map((x) => x.id_collaborateur as number))];
}

export interface SaisieEntretien { type: unknown; date: unknown; heure: unknown; duree: unknown; interlocuteurs: unknown; /** D-630 : adresse (présentiel) et lien de visio, repris dans le mail de confirmation et le .ics. */ lieu?: unknown; visio?: unknown }

export type ReponsePlanification = { statut: "ok"; id: string; avertissements: string[] } | Refus | Echec;

export async function planifierEntretien(ctx: CtxRec, carteId: unknown, brut: SaisieEntretien): Promise<ReponsePlanification> {
  const d = await droitSurCarte(ctx, carteId, "entretien_ecriture");
  if (!d) return refuse;
  const champs: Record<string, string> = {};
  if (typeof brut.type !== "string" || !(TYPES_ENTRETIEN as readonly string[]).includes(brut.type)) champs.type = "Choisis le type d'entretien.";
  const date = typeof brut.date === "string" ? brut.date : "";
  const heure = typeof brut.heure === "string" ? brut.heure : "";
  const instant = estDateIso(date) ? parisVersUtc(date, heure) : null;
  if (!instant) champs.date = "Choisis une date et une heure valides.";
  // D-246 : une date passée est permise (entretien déjà eu lieu) ; la base refuse seulement une date antérieure à la candidature
  const duree = typeof brut.duree === "number" ? brut.duree : Number(brut.duree);
  if (!dureeValide(duree)) champs.duree = "Choisis une durée entre 15 et 240 minutes, par pas de 15.";
  const ids = Array.isArray(brut.interlocuteurs) ? brut.interlocuteurs.map(Number) : [];
  if (ctx.estRh && !ids.includes(ctx.moi.id)) ids.unshift(ctx.moi.id); // D-210 : la personne RH qui planifie est toujours interlocutrice (le serveur l'ajoute si besoin)
  if (ids.length < 1 || ids.length > 5 || ids.some((i) => !Number.isInteger(i) || i <= 0) || new Set(ids).size !== ids.length) champs.interlocuteurs = "Choisis de 1 à 5 interlocuteurs.";
  const lieu = typeof brut.lieu === "string" ? brut.lieu.trim() : "";
  if (brut.type === "Présentiel" && lieu.length > 200) champs.lieu = "L'adresse ne peut pas dépasser 200 caractères.";
  const visio = typeof brut.visio === "string" ? brut.visio.trim() : "";
  if (brut.type === "Visio" && visio !== "" && !lienCvValide(visio)) champs.visio = "Le lien de visio doit commencer par https:// et ne contenir ni identifiant ni mot de passe.";
  if (Object.keys(champs).length) return echec("REC_VALIDATION", { champs });
  const r = await rpc("rec_planifier_entretien", { p_carte: d.carte.id, p_type: brut.type, p_debut: instant, p_duree: duree, p_interlocuteurs: ids, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return echec(r.code, r.code === "REC_INTERLOCUTEURS" ? { champs: { interlocuteurs: "Choisis de 1 à 5 interlocuteurs actifs." } } : {});
  // D-233 : planifier un entretien fait avancer la carte à « Entretien planifié » (depuis Nouveau ou Présélectionné) ; un échec ici ne remet pas en cause l'entretien, déjà enregistré
  if (d.carte.colonne === "Nouveau" || d.carte.colonne === "Présélectionné") await deplacerCarte(ctx, d.carte.id, { depuis: d.carte.colonne, vers: "Entretien planifié" }).catch(() => null);
  // D-630 : lien de visio et adresse enregistrés AVANT le mail de confirmation ; « lieu » = colonne de la migration 65 (sans effet tant qu'elle n'est pas appliquée)
  if (brut.type === "Visio" && visio) await definirLienVisio(ctx, String(r.id), visio).catch(() => null);
  if (brut.type === "Présentiel" && lieu) await admin().from("entretiens_recrutement").update({ lieu }).eq("id", String(r.id));
  // D-630 (RG-REC-127) : le mail de confirmation (avec invitation .ics) part seul, sauf pour un entretien déjà passé (saisi pour sa grille)
  if (instant && new Date(instant).getTime() > Date.now()) await envoyerMailAutomatique(ctx, d.carte.id, d.offre.id, "confirmation", { colonne: "Entretien planifié", renvoyer: true, signature: ctx.estRh ? undefined : "L'équipe Recrutement" });
  const avertissements: string[] = [];
  const j = avertissementJour(date);
  if (j) avertissements.push(j);
  const absents = await absentsLe(date, ids);
  if (absents.length) {
    const p = await admin().from("collaborateurs").select("id_collaborateur, nom, prenom").in("id_collaborateur", absents);
    if (p.error) throw new Error("noms");
    for (const x of p.data ?? []) avertissements.push(`${x.prenom} ${x.nom} est absent(e) ce jour-là. Tu peux continuer, mais la personne n'est pas prévenue par l'application.`);
  }
  return { statut: "ok", id: String(r.id), avertissements };
}

/** Avertissement d'absence AVANT l'enregistrement (formulaire) : pour la date choisie et les interlocuteurs choisis seulement. */
export async function avertissementsEntretien(ctx: CtxRec, carteId: unknown, date: unknown, interlocuteurs: unknown): Promise<{ statut: "ok"; avertissements: string[] } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "entretien_ecriture");
  if (!d) return refuse;
  if (typeof date !== "string" || !estDateIso(date) || date < ajouterJours(ctx.dateRef, -1) || date > ajouterJours(ctx.dateRef, 366)) return { statut: "ok", avertissements: [] };
  const ids = Array.isArray(interlocuteurs) ? interlocuteurs.map(Number).filter((i) => Number.isInteger(i) && i > 0).slice(0, 5) : [];
  const avertissements: string[] = [];
  const j = avertissementJour(date);
  if (j) avertissements.push(j);
  const absents = await absentsLe(date, ids);
  if (absents.length) {
    const p = await admin().from("collaborateurs").select("id_collaborateur, nom, prenom").in("id_collaborateur", absents);
    if (p.error) throw new Error("noms");
    for (const x of p.data ?? []) avertissements.push(`${x.prenom} ${x.nom} est absent(e) ce jour-là.`);
  }
  return { statut: "ok", avertissements };
}

export async function changerStatutEntretien(ctx: CtxRec, entretienId: unknown, statut: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!idOpaque(entretienId)) { await tracerRefus(ctx, "entretien_ecriture", null, null); return refuse; }
  const e = await admin().from("entretiens_recrutement").select("id, candidature_id").eq("id", entretienId).maybeSingle();
  if (e.error) throw new Error("entretien");
  if (!e.data) { await tracerRefus(ctx, "entretien_ecriture", null, null); return refuse; }
  const d = await droitSurCarte(ctx, e.data.candidature_id, "entretien_ecriture");
  if (!d) return refuse;
  if (statut !== "realise" && statut !== "annule") return echec("REC_TRANSITION_ENTRETIEN");
  const r = await rpc("rec_statut_entretien", { p_id: e.data.id, p_statut: statut, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

// ---------------------------------------------------------------------------
// Grille d'entretien (D-177, RG-REC-63 à 66)
// ---------------------------------------------------------------------------
export const APPRECIATIONS = ["a_approfondir", "satisfaisant", "tres_satisfaisant"] as const;
/** `type` : « question » (réponse libre), « compétence » (appréciation seule) ; absent = grille d'avant D-200 (appréciation et notes). */
export interface CritereGrille { libelle: string; type?: "question" | "competence"; appreciation: (typeof APPRECIATIONS)[number] | ""; note: string }
export interface GrilleVue { /** Modèles à proposer (RH et manager) et modèle retenu d'office pour cet entretien. */ modeles: ModeleGrille[]; modeleId: string | null; /** Compétences de l'offre (pour recomposer la grille quand on change de modèle). */ competencesOffre: string[]; lienVisio: string | null; entretienId: string; criteres: CritereGrille[]; questions: string; synthese: string; /** D-289 : avis Oui / Non de l'évaluateur ('' = pas encore donné). */ recommandation: "" | AvisEvaluateur; terminee: boolean; modifiable: boolean }
const CRITERES_FIXES = ["Motivation pour le poste", "Expérience en lien avec le poste", "Savoir-être et travail en équipe", CRITERE_NEGOCIATION]; // D-420 : négociation de salaire (note = montant évoqué)

/** Critères proposés à la première ouverture : 3 critères fixes + les compétences de l'offre (6 au plus), jamais enregistrés tant que la grille n'est pas sauvegardée. */
export function criteresParDefaut(competencesOffre: string[]): CritereGrille[] {
  const comp = competencesOffre.map((c) => c.trim()).filter(Boolean).slice(0, 6).map((c) => `Compétence : ${c}`.slice(0, 100));
  return [...CRITERES_FIXES, ...comp].map((libelle) => ({ libelle, ...(libelle === CRITERE_NEGOCIATION ? { type: "question" as const } : {}), appreciation: "" as const, note: "" }));
}

/** Nettoie ce qu'envoie le navigateur : seulement des textes et des appréciations de la liste fermée ; la base revérifie. */
export function nettoyerCriteres(brut: unknown): CritereGrille[] | null {
  if (!Array.isArray(brut) || brut.length > 12) return null;
  const res: CritereGrille[] = [];
  for (const x of brut) {
    if (!x || typeof x !== "object") return null;
    const o = x as Record<string, unknown>;
    const libelle = typeof o.libelle === "string" ? o.libelle.trim() : "";
    const note = typeof o.note === "string" ? o.note : "";
    const appreciation = typeof o.appreciation === "string" ? o.appreciation : "";
    if (libelle.length < 1 || libelle.length > 100 || note.length > 1000) return null;
    if (appreciation !== "" && !(APPRECIATIONS as readonly string[]).includes(appreciation)) return null;
    const type = o.type === "question" || o.type === "competence" ? o.type : undefined;
    res.push({ libelle, ...(type ? { type } : {}), appreciation: appreciation as CritereGrille["appreciation"], note });
  }
  return res;
}

async function carteDeLEntretien(ctx: CtxRec, entretienId: unknown, action = "entretien_ecriture") {
  if (!idOpaque(entretienId)) { await tracerRefus(ctx, action, null, null); return null; }
  const e = await admin().from("entretiens_recrutement").select("id, candidature_id, statut, lien_visio").eq("id", entretienId).maybeSingle();
  if (e.error) throw new Error("entretien");
  if (!e.data) { await tracerRefus(ctx, action, null, null); return null; }
  const d = await droitSurCarte(ctx, e.data.candidature_id, action);
  return d ? { d, e: e.data } : null;
}

/** D-178 : lien de visio (https seulement, jamais ouvert par le serveur) ; mêmes droits que les entretiens. Vide = effacer le lien. */
export async function definirLienVisio(ctx: CtxRec, entretienId: unknown, lien: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const c = await carteDeLEntretien(ctx, entretienId);
  if (!c) return refuse;
  const v = typeof lien === "string" ? lien.trim() : "";
  if (v !== "" && !lienCvValide(v)) return echec("REC_LIEN_VISIO");
  const r = await rpc("rec_definir_lien_visio", { p_entretien: c.e.id, p_lien: v, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

export async function lireGrille(ctx: CtxRec, entretienId: unknown): Promise<{ statut: "ok"; grille: GrilleVue } | Refus> {
  // D-206 : la grille d'un entretien d'une offre d'une autre personne du service RH se LIT (lecture seule) ; seule la créatrice de l'offre l'écrit
  const c = await carteDeLEntretien(ctx, entretienId, "entretien_lecture");
  if (!c) return refuse;
  const autrui = c.d.acces === "rh" && c.d.offre.cree_par !== ctx.moi.id;
  // D-209 : lectures indépendantes en parallèle (la grille s'ouvre sans attendre la fiche)
  const [g, modeles, o] = await Promise.all([
    admin().from("grilles_entretien").select("criteres, questions, synthese, terminee_le, recommandation").eq("entretien_id", c.e.id).maybeSingle(),
    chargerModeles(),
    admin().from("offres_emploi").select("competences, type_contrat").eq("id", c.d.carte.offre_id).maybeSingle(),
  ]);
  if (g.error) throw new Error("grille");
  if (o.error) throw new Error("offre");
  const ferme = ["Intégré", "Refusé"].includes(c.d.carte.colonne) || c.e.statut === "annule" || autrui;
  const propose = modelePropose(modeles, (o.data?.type_contrat as string | null) ?? null);
  if (g.data) {
    return { statut: "ok", grille: { modeles, modeleId: null, competencesOffre: (o.data?.competences as string[] | null) ?? [], lienVisio: c.e.lien_visio ?? null, entretienId: c.e.id, criteres: nettoyerCriteres(g.data.criteres) ?? [], questions: g.data.questions ?? "", synthese: g.data.synthese ?? "", recommandation: estAvis(g.data.recommandation) ? g.data.recommandation : "", terminee: g.data.terminee_le !== null, modifiable: g.data.terminee_le === null && !ferme } };
  }
  // première ouverture : modèle du contrat de l'offre (sinon favori), jamais enregistré tant que la grille n'est pas sauvegardée
  const competences = (o.data?.competences as string[] | null) ?? [];
  const criteres = propose ? critereDepuisModele(propose.questions, competences) : criteresParDefaut(competences);
  return { statut: "ok", grille: { modeles, modeleId: propose?.id ?? null, competencesOffre: competences, lienVisio: c.e.lien_visio ?? null, entretienId: c.e.id, criteres, questions: "", synthese: "", recommandation: "", terminee: false, modifiable: !ferme } };
}

export async function enregistrerGrille(ctx: CtxRec, entretienId: unknown, saisie: { criteres: unknown; questions: unknown; synthese: unknown; recommandation?: unknown }, terminer: unknown): Promise<{ statut: "ok"; terminee: boolean } | Refus | Echec> {
  const c = await carteDeLEntretien(ctx, entretienId);
  if (!c) return refuse;
  const criteres = nettoyerCriteres(saisie.criteres);
  const questions = typeof saisie.questions === "string" ? saisie.questions : "";
  const synthese = typeof saisie.synthese === "string" ? saisie.synthese : "";
  const avis = saisie.recommandation === undefined || saisie.recommandation === "" ? "" : saisie.recommandation;
  if (!criteres || questions.length > 2000 || synthese.length > 2000 || (avis !== "" && !estAvis(avis))) return echec("REC_GRILLE_VALEUR");
  if (terminer === true && avis === "") return echec("REC_GRILLE_AVIS"); // RG-REC-123 : la base revérifie
  const r = await rpc("rec_enregistrer_grille", { p_entretien: c.e.id, p_criteres: criteres, p_questions: questions, p_synthese: synthese, p_terminer: terminer === true, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_recommandation: avis });
  return r.ok ? { statut: "ok", terminee: terminer === true } : echec(r.code);
}

// ---------------------------------------------------------------------------
// Calendrier (RG-REC-26) et rappel des 7 prochains jours
// ---------------------------------------------------------------------------
export interface CreneauVue {
  id: string; date: string; heure: string; dureeMinutes: number; type: string; statut: "planifie" | "realise"; aRenseigner: boolean;
  candidat: string; poste: string; offreId: string; interlocuteurs: string[];
  /** D-178 : pour ouvrir la fiche du candidat depuis le calendrier. */
  candidatureId: string; lienVisio: string | null;
}

/** Périmètre du calendrier : RH en vue RH = tout ; manager en vue manager = ses offres ; sinon refus (null). */
async function offresVisibles(ctx: CtxRec): Promise<string[] | "toutes" | null> {
  if (ctx.estRh) return "toutes";
  if (ctx.moi.profil === "MANAGER" && ctx.vue === "manager") {
    const { data, error } = await admin().from("offres_emploi").select("id").eq("id_manager", ctx.moi.id).in("statut", ["publiee", "pourvue", "annulee"]);
    if (error) throw new Error("offres");
    return (data ?? []).map((o) => o.id as string);
  }
  return null;
}

/**
 * D-214 : périmètre des COMPTEURS de l'accueil (tâches). Le RH lit toutes les offres, mais ses tâches ne comptent que les offres qu'il gère (celles qu'il a créées) ;
 * le manager garde ses offres rattachées. Les écrans de lecture (calendrier, liste) gardent `offresVisibles`.
 */
async function offresDeMesTaches(ctx: CtxRec): Promise<string[] | null> {
  if (ctx.estRh) {
    const { data, error } = await admin().from("offres_emploi").select("id").eq("cree_par", ctx.moi.id).limit(5000);
    if (error) throw new Error("offres");
    return (data ?? []).map((o) => o.id as string);
  }
  const vis = await offresVisibles(ctx);
  return vis === "toutes" ? [] : vis;
}

async function creneaux(ctx: CtxRec, du: string, au: string, statuts: ("planifie" | "realise")[], seulementMesOffres = false): Promise<CreneauVue[] | null> {
  const vis = seulementMesOffres ? await offresDeMesTaches(ctx) : await offresVisibles(ctx);
  if (vis === null) return null;
  if (vis !== "toutes" && vis.length === 0) return [];
  const a = admin();
  let qc = a.from("candidatures").select("id, nom, prenom, offre_id").limit(5000);
  if (vis !== "toutes") qc = qc.in("offre_id", vis);
  const c = await qc;
  if (c.error) throw new Error("cartes");
  const cartes = new Map((c.data ?? []).map((x) => [x.id as string, x]));
  if (cartes.size === 0) return [];
  // fenêtre élargie d'un jour de chaque côté : le filtre exact se fait sur la date de Paris
  const e = await a.from("entretiens_recrutement").select("id, candidature_id, type_entretien, debut, duree_minutes, interlocuteurs, statut, lien_visio")
    .in("candidature_id", [...cartes.keys()]).in("statut", statuts).gte("debut", `${ajouterJours(du, -1)}T00:00:00Z`).lte("debut", `${ajouterJours(au, 1)}T23:59:59Z`).limit(2000);
  if (e.error) throw new Error("entretiens");
  const offres = await a.from("offres_emploi").select("id, intitule").limit(2000);
  if (offres.error) throw new Error("offres");
  const titre = new Map((offres.data ?? []).map((o) => [o.id as string, o.intitule as string]));
  const idsP = [...new Set((e.data ?? []).flatMap((x) => x.interlocuteurs as number[]))];
  const noms = new Map<number, string>();
  if (idsP.length) {
    const p = await a.from("collaborateurs").select("id_collaborateur, nom, prenom").in("id_collaborateur", idsP);
    if (p.error) throw new Error("noms");
    for (const x of p.data ?? []) noms.set(x.id_collaborateur, `${x.prenom} ${x.nom}`);
  }
  const maintenant = Date.now();
  return (e.data ?? [])
    .map((x): CreneauVue => {
      const carte = cartes.get(x.candidature_id)!;
      const { date, heure } = utcVersParis(x.debut);
      return {
        id: x.id, date, heure, dureeMinutes: x.duree_minutes, type: x.type_entretien, statut: x.statut, aRenseigner: x.statut === "planifie" && new Date(x.debut).getTime() < maintenant,
        candidat: `${carte.prenom} ${carte.nom}`, poste: titre.get(carte.offre_id) ?? "", offreId: carte.offre_id,
        interlocuteurs: (x.interlocuteurs as number[]).map((i) => noms.get(i) ?? ""),
        candidatureId: x.candidature_id, lienVisio: x.lien_visio ?? null,
      };
    })
    .filter((x) => x.date >= du && x.date <= au)
    .sort((x, y) => (x.date + x.heure).localeCompare(y.date + y.heure));
}

export type VueCalendrier = "jour" | "semaine" | "mois";
export type ReponseCalendrier = { statut: "ok"; vue: VueCalendrier; du: string; au: string; reference: string; creneaux: CreneauVue[] } | Refus;

export async function calendrierEntretiens(ctx: CtxRec, vueBrute: unknown, dateBrute: unknown): Promise<ReponseCalendrier> {
  // D-159 : trois vues (journée, semaine, mois) ; toute autre valeur = semaine
  const vue: VueCalendrier = vueBrute === "mois" ? "mois" : vueBrute === "jour" ? "jour" : "semaine";
  let ref = typeof dateBrute === "string" && estDateIso(dateBrute) ? dateBrute : ctx.dateRef;
  if (ref < DATE_MIN) ref = DATE_MIN;
  if (ref > DATE_MAX) ref = DATE_MAX;
  let du: string, au: string;
  if (vue === "jour") {
    du = ref;
    au = ref;
  } else if (vue === "semaine") {
    const [a, m, j] = ref.split("-").map(Number);
    const jourSem = ((new Date(Date.UTC(a, m - 1, j)).getUTCDay() + 6) % 7);
    du = ajouterJours(ref, -jourSem);
    au = ajouterJours(du, 6);
  } else {
    du = `${ref.slice(0, 7)}-01`;
    const [a, m] = ref.split("-").map(Number);
    au = `${ref.slice(0, 7)}-${String(new Date(Date.UTC(a, m, 0)).getUTCDate()).padStart(2, "0")}`;
  }
  const c = await creneaux(ctx, du, au, ["planifie", "realise"]);
  if (c === null) { await tracerRefus(ctx, "calendrier_page", null, null); return refuse; }
  return { statut: "ok", vue, du, au, reference: ref, creneaux: c };
}

/** Rappel : entretiens PLANIFIÉS d'aujourd'hui à aujourd'hui + 6 jours inclus. null : la personne n'est pas concernée (pas de bloc). */
export async function rappelEntretiens(ctx: CtxRec): Promise<CreneauVue[] | null> {
  const c = await creneaux(ctx, ctx.dateRef, ajouterJours(ctx.dateRef, 6), ["planifie"], true); // D-214 : rappel de l'accueil = mon périmètre
  return c === null ? null : c.filter((x) => dansLes7Jours(x.date, ctx.dateRef));
}

/** D-329 : entretiens PLANIFIÉS de mon périmètre de tâches, d'il y a 7 jours à + 120 jours (flux d'agenda abonnable). */
export async function entretiensPourAgenda(ctx: CtxRec): Promise<CreneauVue[]> {
  return (await creneaux(ctx, ajouterJours(ctx.dateRef, -7), ajouterJours(ctx.dateRef, 120), ["planifie"], true)) ?? [];
}

/** Agenda commun (D-495, RG-CAL-05) : MES entretiens de recrutement planifiés, c'est-à-dire ceux où je suis interlocuteur. Poste et heure seulement : jamais le nom du candidat.
 *  Vue collaborateur : rien. `lien` seulement si le calendrier du recrutement m'est ouvert pour cette offre (sinon il serait refusé). */
export interface EvenementAgendaRec { id: string; date: string; heure: string; dureeMinutes: number; type: string; poste: string; lien: boolean }
export async function entretiensPourAgendaCommun(ctx: CtxRec, du: string, au: string): Promise<EvenementAgendaRec[]> {
  if (ctx.vue === "collaborateur") return [];
  const a = admin();
  const e = await a.from("entretiens_recrutement").select("id, candidature_id, type_entretien, debut, duree_minutes, interlocuteurs")
    .eq("statut", "planifie").gte("debut", `${ajouterJours(du, -1)}T00:00:00Z`).lte("debut", `${ajouterJours(au, 1)}T23:59:59Z`).limit(2000);
  if (e.error) throw new Error("entretiens");
  const miens = (e.data ?? []).filter((x) => ((x.interlocuteurs as number[]) ?? []).includes(ctx.moi.id));
  if (miens.length === 0) return [];
  const c = await a.from("candidatures").select("id, offre_id").in("id", [...new Set(miens.map((x) => x.candidature_id as string))]);
  if (c.error) throw new Error("cartes");
  const offreDe = new Map((c.data ?? []).map((x) => [x.id as string, x.offre_id as string]));
  const o = await a.from("offres_emploi").select("id, intitule").in("id", [...new Set(offreDe.values())]);
  if (o.error) throw new Error("offres");
  const titre = new Map((o.data ?? []).map((x) => [x.id as string, x.intitule as string]));
  const vis = await offresVisibles(ctx);
  return miens
    .map((x): EvenementAgendaRec => {
      const { date, heure } = utcVersParis(x.debut);
      const offre = offreDe.get(x.candidature_id) ?? "";
      return { id: x.id, date, heure, dureeMinutes: x.duree_minutes, type: x.type_entretien, poste: titre.get(offre) ?? "", lien: vis === "toutes" || (Array.isArray(vis) && vis.includes(offre)) };
    })
    .filter((x) => x.date >= du && x.date <= au)
    .sort((x, y) => (x.date + x.heure).localeCompare(y.date + y.heure));
}

/** QMB-04 : nombre (seulement) de candidatures dans « Nouveau », pour le RH et le manager rattaché ; null = rien à montrer. */
export async function nbNouvellesCandidatures(ctx: CtxRec): Promise<number | null> {
  if (await offresVisibles(ctx) === null) return null;
  const vis = await offresDeMesTaches(ctx); // D-214 : RH = les offres qu'il gère seulement
  if (vis === null) return null;
  if (vis.length === 0) return 0;
  const q = admin().from("candidatures").select("id", { count: "exact", head: true }).eq("colonne", "Nouveau").in("offre_id", vis);
  const { count, error } = await q;
  if (error) throw new Error("nouveaux");
  return count ?? 0;
}

/** D-407 : offres (les plus chargées d'abord) qui ont des candidatures dans « Nouveau », pour que le raccourci de l'accueil ouvre la bonne file. Mêmes droits que nbNouvellesCandidatures. */
export async function offresAvecNouveaux(ctx: CtxRec): Promise<string[]> {
  const vis = await offresDeMesTaches(ctx);
  if (!vis || vis.length === 0) return [];
  const { data, error } = await admin().from("candidatures").select("offre_id").eq("colonne", "Nouveau").in("offre_id", vis).limit(2000);
  if (error) throw new Error("nouveaux");
  const n = new Map<string, number>();
  for (const x of data ?? []) n.set(x.offre_id as string, (n.get(x.offre_id as string) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

/**
 * D-226 : candidats auxquels on peut planifier un entretien depuis le calendrier (candidatures encore actives des offres que la personne gère :
 * RH = offres qu'il a créées ; manager = ses offres). Le serveur re-contrôle les droits à la planification (`planifierEntretien`).
 */
export interface CandidatPlanifiable { id: string; nom: string; prenom: string; poste: string }
export async function candidatsPlanifiables(ctx: CtxRec, texte: unknown): Promise<{ statut: "ok"; candidats: CandidatPlanifiable[] } | Refus> {
  const peutManager = ctx.moi.profil === "MANAGER" && ctx.vue === "manager";
  if (!ctx.estRh && !peutManager) { await tracerRefus(ctx, "entretien_ecriture", null, null); return refuse; }
  const a = admin();
  let qo = a.from("offres_emploi").select("id, intitule").limit(5000);
  qo = ctx.estRh ? qo.eq("cree_par", ctx.moi.id) : qo.eq("id_manager", ctx.moi.id).eq("statut", "publiee");
  const { data: offres, error: eo } = await qo;
  if (eo) throw new Error("offres");
  const postes = new Map((offres ?? []).map((o) => [o.id as string, String(o.intitule ?? "")]));
  if (postes.size === 0) return { statut: "ok", candidats: [] };
  const { data, error } = await a.from("candidatures").select("id, nom, prenom, offre_id, colonne").in("offre_id", [...postes.keys()]).not("colonne", "in", '("Intégré","Refusé")').limit(5000);
  if (error) throw new Error("candidatures");
  const mot = (typeof texte === "string" ? texte : "").trim().toLowerCase().slice(0, 50);
  const cle = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const candidats = (data ?? [])
    .map((c) => ({ id: c.id as string, nom: c.nom as string, prenom: c.prenom as string, poste: postes.get(c.offre_id as string) ?? "" }))
    .filter((c) => !mot || cle(`${c.prenom} ${c.nom} ${c.nom} ${c.prenom}`).includes(cle(mot)))
    .sort((x, y) => x.nom.localeCompare(y.nom, "fr"))
    .slice(0, 20);
  return { statut: "ok", candidats };
}
