/**
 * D-683 (RG-ONB-PAR-10 à 13, RG-ONB-MGR-10 à 12) : parcours par famille de métier, propositions de tâches (ajout par le RH) et vue manager en LECTURE SEULE. SERVEUR UNIQUEMENT.
 * - Propositions : RH_ADMIN en vue RH ; le navigateur n'envoie que le code de la proposition, le serveur la recalcule (libellé, échéance, responsable).
 * - Vue manager : le manager de l'offre de l'arrivant uniquement (identité relue en base), aucune donnée administrative (pièces, salaire, dossier).
 */
import { admin, echec, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { charger } from "./onboarding";
import { equipe, type Collegue } from "./premiere-semaine-regles";
import { familleDuPoste, modeleParCode, nbTachesTypes, OBJECTIFS_90, propositionsDeTaches, SEMAINE_MANAGER, type Proposition } from "./parcours-onboarding-regles";
import { ajouterJours } from "@/lib/absences/calendrier";
import { echeanceTache, etatEcheance, PHASE_TACHE } from "./onboarding-echeances";
import { categorieDuNiveau, periodeEssai, TACHES } from "./regles";

export interface TacheAjoutee { code: string; libelle: string; responsable: string; echeance: string; extrait: string | null; cochee: boolean }
export interface PropositionsVue { famille: string; nbTachesTypes: number; propositions: Proposition[]; ajoutees: TacheAjoutee[] }

async function contexteOffre(offreId: string) {
  const o = await admin().from("offres_emploi").select("intitule, code_service, description, profil_recherche").eq("id", offreId).single();
  if (o.error || !o.data) throw new Error("offre");
  return o.data;
}
async function ajouteesDe(onboardingId: string): Promise<TacheAjoutee[]> {
  const r = await admin().from("onboarding_taches_ajoutees").select("code, libelle, responsable, echeance, extrait, cochee").eq("onboarding_id", onboardingId).order("echeance", { ascending: true }).limit(50);
  return r.error ? [] : ((r.data ?? []) as TacheAjoutee[]); // migration 70 non appliquée : aucune tâche ajoutée
}

/** RH seulement (null sinon). */
export async function propositionsOnboarding(ctx: CtxRec, onboardingId: unknown): Promise<PropositionsVue | null> {
  const l = await charger(ctx, onboardingId, "onboarding_page");
  if (!l || l.acces !== "rh" || !ctx.estRh) return null;
  const [o, ajoutees] = await Promise.all([contexteOffre(l.offre.id), ajouteesDe(l.ob.id)]);
  const p = propositionsDeTaches({ intitule: o.intitule, service: o.code_service, description: o.description, profil: o.profil_recherche, arrivee: l.ob.date_arrivee, dejaAjoutees: ajoutees.map((x) => x.code) });
  return { famille: p.famille, nbTachesTypes: nbTachesTypes(p.famille), propositions: p.propositions, ajoutees };
}

export async function ajouterTacheProposee(ctx: CtxRec, onboardingId: unknown, code: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const l = await charger(ctx, onboardingId, "onboarding_ecriture");
  if (!l || l.acces !== "rh" || !ctx.estRh) { if (l) await tracerRefus(ctx, "onboarding_tache_ajout", l.offre.id, l.carte.id); return refuse; }
  if (typeof code !== "string" || !modeleParCode(code)) return echec("REC_ERREUR");
  const o = await contexteOffre(l.offre.id);
  const p = propositionsDeTaches({ intitule: o.intitule, service: o.code_service, description: o.description, profil: o.profil_recherche, arrivee: l.ob.date_arrivee, dejaAjoutees: [] }).propositions.find((x) => x.code === code);
  if (!p) return echec("REC_ERREUR"); // la proposition ne fait pas partie du parcours de cette personne
  const r = await rpc("rec_onb_tache_ajouter", { p_onboarding: l.ob.id, p_code: p.code, p_libelle: p.libelle, p_responsable: p.responsable, p_echeance: p.echeance, p_extrait: p.extrait, p_auteur: ctx.moi.id, p_libelle_auteur: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(String(r.code));
}

export async function cocherTacheAjoutee(ctx: CtxRec, onboardingId: unknown, code: unknown, cochee: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const l = await charger(ctx, onboardingId, "onboarding_ecriture");
  if (!l || l.acces !== "rh" || !ctx.estRh) { if (l) await tracerRefus(ctx, "onboarding_tache_ajoutee", l.offre.id, l.carte.id); return refuse; }
  if (typeof code !== "string" || typeof cochee !== "boolean") return echec("REC_ERREUR");
  const r = await rpc("rec_onb_tache_cocher", { p_onboarding: l.ob.id, p_code: code, p_cochee: cochee, p_auteur: ctx.moi.id, p_libelle_auteur: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(String(r.code));
}

// ---------------------------------------------------------------------------
// Vue manager (lecture seule)
// ---------------------------------------------------------------------------
export interface VueManagerArrivee {
  prenom: string; nom: string; poste: string; arrivee: string; jours: number; famille: string;
  semaine1: readonly string[]; rencontres: Collegue[]; objectifs: { jalon: string; libelle: string; date: string }[];
  mesTaches: { libelle: string; echeance: string | null; etat: string }[]; avancement: { faites: number; total: number };
  alerte: string | null;
}

/** Manager de l'offre de l'arrivant, en vue manager, uniquement : tout autre profil reçoit un refus tracé. */
export async function vueManagerArrivee(ctx: CtxRec, onboardingId: unknown): Promise<{ statut: "ok"; vue: VueManagerArrivee } | Refus> {
  const l = await charger(ctx, onboardingId, "arrivee_manager_page");
  if (!l || ctx.moi.profil !== "MANAGER" || ctx.vue !== "manager" || l.acces !== "manager" || l.offre.id_manager !== ctx.moi.id) { if (l) await tracerRefus(ctx, "arrivee_manager_page", l.offre.id, l.carte.id); return refuse; }
  const a = admin();
  const [t, e] = await Promise.all([
    a.from("taches_onboarding").select("numero, cochee").eq("onboarding_id", l.ob.id).limit(20),
    a.from("collaborateurs").select("id_collaborateur, prenom, nom, intitule_poste, date_embauche, date_fin_contrat").eq("id_manager", ctx.moi.id).limit(200),
  ]);
  if (t.error || e.error) throw new Error("vue manager");
  const essai = periodeEssai(l.ob.date_arrivee, categorieDuNiveau(l.ob.niveau_retenu ?? l.offre.niveau_classification), l.offre.type_contrat);
  const faites = new Set((t.data ?? []).filter((x) => x.cochee).map((x) => x.numero as number));
  const mesTaches = TACHES.filter((d) => !d.rh && !(d.numero === 6 && essai.genre !== "date")).map((d) => {
    const ech = echeanceTache(d.numero, l.ob.date_arrivee, essai);
    return { libelle: d.libelle, echeance: ech, etat: faites.has(d.numero) ? "faite" : etatEcheance(ech, false, ctx.dateRef), phase: PHASE_TACHE[d.numero] };
  });
  const retard = mesTaches.find((x) => x.etat === "en_retard");
  return { statut: "ok", vue: {
    prenom: l.carte.prenom, nom: l.carte.nom, poste: l.offre.intitule, arrivee: l.ob.date_arrivee,
    jours: Math.round((Date.parse(l.ob.date_arrivee) - Date.parse(ctx.dateRef)) / 86400000), famille: familleDuPoste(l.offre.intitule, l.offre.code_service).libelle,
    semaine1: SEMAINE_MANAGER,
    rencontres: equipe((e.data ?? []).map((x) => ({ id: x.id_collaborateur as number, prenom: x.prenom as string, nom: x.nom as string, poste: (x.intitule_poste as string | null) ?? null, embauche: (x.date_embauche as string | null) ?? null, fin: (x.date_fin_contrat as string | null) ?? null })), -1, ctx.dateRef).slice(0, 6),
    objectifs: OBJECTIFS_90.map((o) => ({ jalon: o.jalon, libelle: o.libelle, date: ajouterJours(l.ob.date_arrivee, o.jours) })),
    mesTaches: mesTaches.map((x) => ({ libelle: x.libelle, echeance: x.echeance, etat: x.etat })),
    avancement: { faites: faites.size, total: TACHES.length },
    alerte: retard ? `« ${retard.libelle} » est en retard : à faire en priorité.` : null,
  } };
}
