/**
 * Services de la feuille de temps hebdomadaire (RG-GTA-208 à 213, D-705). Sans Next.js ni Supabase : le dépôt est injecté.
 * Droits : chacun ne lit et n'écrit QUE sa propre feuille ; la décision revient au manager direct (vue manager) ou, sans manager, au RH_ADMIN en vue RH ;
 * jamais pour sa propre feuille. Identité, rôle, vue, date et prévu sont relus ou recalculés ici ; le navigateur n'envoie que ses choix.
 */
import { ajouterJours, type DateIso } from "@/lib/absences/calendrier";
import {
  controlerJours, joursDeSemaine, lundiDe, natureDuJour, prevuDuJour, semaineConsultable, semaineDeclarable, totauxSemaine,
  type JourContexte, type JourEnregistre, type TotauxSemaine,
} from "./feuille";
import { regimeAu, type ContexteTT, type LigneTT, type PersonneTT } from "./services";

export type StatutFeuille = "brouillon" | "envoyee" | "validee" | "a_corriger";
export interface FeuilleLigne {
  id: string; idCollaborateur: number; semaine: DateIso; statut: StatutFeuille;
  jours: Record<string, JourEnregistre | { nature: "ferie" | "conge" }>; envoyeeLe: string | null; motif: string | null;
}
export interface DepotFeuille {
  personne(id: number): Promise<(PersonneTT & { idManager: number | null; prenom: string; nom: string; destinataire?: string }) | null>;
  historique(id: number): Promise<LigneTT[]>;
  /** Jours couverts par une absence VALIDÉE (télétravail exclu). */
  joursDeConge(id: number, debut: DateIso, fin: DateIso): Promise<DateIso[]>;
  feuille(id: number, semaine: DateIso): Promise<FeuilleLigne | null>;
  feuillePar(id: string): Promise<FeuilleLigne | null>;
  enregistrer(a: { id: number; semaine: DateIso; jours: FeuilleLigne["jours"]; envoyer: boolean }): Promise<{ ok: boolean; code?: string; statut?: StatutFeuille }>;
  /** Feuilles « envoyée » des collaborateurs dont le manager direct est `idManager` (null : sans manager). */
  aValider(idManager: number | null): Promise<(FeuilleLigne & { prenom: string; nom: string; managerInactif?: boolean })[]>;
  decider(a: { id: string; auteur: number; action: "valider" | "refuser"; motif: string | null }): Promise<{ ok: boolean; code?: string }>;
}
export type ContexteFeuille = Omit<ContexteTT, "depot"> & { depot: DepotFeuille };

const refuse = { statut: "refuse" } as const;
export type Refus = typeof refuse;
export type Echec = { statut: "echec"; message: string };
const echec = (message: string): Echec => ({ statut: "echec", message });

export interface JourVue {
  jour: DateIso; nature: "travail" | "ferie" | "conge"; regime: "horaire" | "forfait_jours";
  prevu: JourEnregistre["prevu"] | null; conforme: boolean; declare: JourEnregistre["declare"] | null;
}
export interface FeuilleVue {
  semaine: DateIso; statut: StatutFeuille | "vierge"; motif: string | null; modifiable: boolean; jours: JourVue[]; totaux: TotauxSemaine;
  precedente: DateIso | null; suivante: DateIso | null;
  /** RG-GTA-220 : semaine à venir, en lecture seule (le prévu seulement). */
  aVenir: boolean;
  /** RG-GTA-225 : à qui la feuille est adressée (« Adrien FRANCOIS » ou « le service RH (ton manager n'est plus actif) »). */
  destinataire: string | null;
}

async function contexteSemaine(c: ContexteFeuille, id: number, semaine: DateIso): Promise<{ p: NonNullable<Awaited<ReturnType<DepotFeuille["personne"]>>>; ctxJours: JourContexte[] } | null> {
  const p = await c.depot.personne(id);
  if (!p) return null;
  const h = await c.depot.historique(id);
  const jours = joursDeSemaine(semaine);
  const conges = new Set(await c.depot.joursDeConge(id, jours[0], jours[4]));
  return { p, ctxJours: jours.map((j) => ({ jour: j, nature: natureDuJour(j, conges), regime: regimeAu(p, h, j) })) };
}

function enVue(ctxJours: JourContexte[], f: FeuilleLigne | null): JourVue[] {
  return ctxJours.map((j) => {
    const e = f?.jours[j.jour];
    const sauve = e && "regime" in e ? e : null;
    // Prévu : celui figé à l'enregistrement s'il existe, sinon celui du régime d'aujourd'hui ; jamais recalculé sur une feuille envoyée ou validée.
    return {
      jour: j.jour, nature: j.nature, regime: sauve?.regime ?? j.regime.regime,
      prevu: j.nature === "travail" ? (sauve?.prevu ?? prevuDuJour(j.regime, j.jour)) : null,
      conforme: sauve?.conforme ?? false, declare: sauve?.declare ?? null,
    };
  });
}

/** Lecture de SA feuille (semaine courante par défaut). Hors des semaines déclarables : refus neutre. */
export async function lireMaFeuille(c: ContexteFeuille, semaineDemandee?: unknown): Promise<FeuilleVue | Refus> {
  if (c.vue !== "collaborateur") return refuse; // RG-GTA-221 : ni le RH ni le manager ne remplissent leur feuille dans leurs vues de gestion
  const semaine = semaineDemandee === undefined ? lundiDe(c.dateRef) : semaineDemandee;
  if (!semaineConsultable(semaine, c.dateRef)) return refuse;
  const x = await contexteSemaine(c, c.moi.id, semaine);
  if (!x) return refuse;
  const aVenir = semaine > lundiDe(c.dateRef);
  const f = await c.depot.feuille(c.moi.id, semaine);
  const jours = enVue(x.ctxJours, f);
  const prec = ajouterJours(semaine, -7), suiv = ajouterJours(semaine, 7);
  return {
    semaine, statut: f?.statut ?? "vierge", motif: f?.statut === "a_corriger" ? f.motif : null, modifiable: !aVenir && (!f || f.statut === "brouillon" || f.statut === "a_corriger"), aVenir, destinataire: x.p.destinataire ?? null,
    jours,
    totaux: totauxSemaine(Object.fromEntries(jours.filter((j) => j.nature === "travail" && j.declare !== null).map((j) => [j.jour, { regime: j.regime, prevu: j.prevu!, conforme: j.conforme, declare: j.declare! }]))),
    precedente: semaineConsultable(prec, c.dateRef) ? prec : null, suivante: semaineConsultable(suiv, c.dateRef) ? suiv : null,
  };
}

export type ReponseEnvoiFeuille = { statut: "ok"; etat: StatutFeuille } | Echec | Refus;

/** Enregistre (brouillon) ou envoie SA feuille. Le prévu est recalculé ici ; une feuille envoyée ou validée n'est plus modifiable (RG-GTA-211). */
export async function enregistrerMaFeuille(c: ContexteFeuille, semaine: unknown, jours: unknown, envoyer: boolean): Promise<ReponseEnvoiFeuille> {
  if (c.vue !== "collaborateur") return refuse;
  if (!semaineDeclarable(semaine, c.dateRef)) return refuse;
  const x = await contexteSemaine(c, c.moi.id, semaine);
  if (!x) return refuse;
  const r = controlerJours(jours, x.ctxJours);
  if (!r.ok) return echec(r.message);
  if (envoyer && Object.values(r.jours).every((j) => !("regime" in j))) return echec("Aucun jour à déclarer cette semaine.");
  const e = await c.depot.enregistrer({ id: c.moi.id, semaine, jours: r.jours, envoyer });
  if (!e.ok) return echec(e.code === "verrouillee" ? "Cette feuille est déjà envoyée : elle n'est plus modifiable." : "L'enregistrement n'a pas abouti. Réessaie.");
  return { statut: "ok", etat: e.statut ?? (envoyer ? "envoyee" : "brouillon") };
}

const peutDecider = (c: ContexteFeuille, idManager: number | null, idSalarie: number): boolean =>
  idSalarie !== c.moi.id && ((c.moi.profil === "MANAGER" && c.vue === "manager" && idManager === c.moi.id) || (c.moi.profil === "RH_ADMIN" && c.vue === "rh" && idManager === null));

export interface FeuilleAValider { managerInactif?: boolean; id: string; prenom: string; nom: string; semaine: DateIso; envoyeeLe: string | null; jours: JourVue[]; totaux: TotauxSemaine }

/** Feuilles envoyées à décider : celles du manager direct (vue manager) ou, en vue RH, celles des personnes sans manager. Autre profil ou vue : refus. */
export async function feuillesAValider(c: ContexteFeuille): Promise<{ statut: "ok"; feuilles: FeuilleAValider[] } | Refus> {
  const manager = c.moi.profil === "MANAGER" && c.vue === "manager";
  const rh = c.moi.profil === "RH_ADMIN" && c.vue === "rh";
  if (!manager && !rh) return refuse;
  const l = (await c.depot.aValider(manager ? c.moi.id : null)).filter((f) => f.idCollaborateur !== c.moi.id);
  const feuilles: FeuilleAValider[] = [];
  for (const f of l) {
    const x = await contexteSemaine(c, f.idCollaborateur, f.semaine);
    if (!x) continue;
    const jours = enVue(x.ctxJours, f);
    feuilles.push({
      id: f.id, managerInactif: f.managerInactif, prenom: f.prenom, nom: f.nom, semaine: f.semaine, envoyeeLe: f.envoyeeLe, jours,
      totaux: totauxSemaine(Object.fromEntries(jours.filter((j) => j.nature === "travail" && j.declare !== null).map((j) => [j.jour, { regime: j.regime, prevu: j.prevu!, conforme: j.conforme, declare: j.declare! }]))),
    });
  }
  return { statut: "ok", feuilles };
}

export type ReponseDecisionFeuille = { statut: "ok"; action: "valider" | "refuser" } | Echec | Refus;

/** Valide ou renvoie à corriger (motif obligatoire, 255 caractères au plus). Droit recalculé sur la personne de la feuille, jamais sur ce que envoie le navigateur. */
export async function deciderFeuille(c: ContexteFeuille, id: unknown, action: unknown, motif: unknown): Promise<ReponseDecisionFeuille> {
  if (typeof id !== "string" || (action !== "valider" && action !== "refuser")) return refuse;
  const f = await c.depot.feuillePar(id);
  if (!f) return refuse;
  const p = await c.depot.personne(f.idCollaborateur);
  if (!p || !peutDecider(c, p.idManager, p.id)) return refuse;
  const m = typeof motif === "string" ? motif.trim() : "";
  if (action === "refuser" && (m === "" || m.length > 255)) return echec("Le motif est obligatoire (255 caractères au plus) : il est lu par la personne.");
  const r = await c.depot.decider({ id, auteur: c.moi.id, action, motif: action === "refuser" ? m : null });
  if (!r.ok) return echec(r.code === "deja_traitee" ? "Cette feuille a déjà été traitée." : "La décision n'a pas abouti. Réessaie.");
  return { statut: "ok", action };
}
