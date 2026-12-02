/**
 * D-203 : événements personnels du calendrier de recrutement et agenda d'un jour. Un événement n'est visible et modifiable que par son auteur
 * (RH en vue RH ou manager en vue manager, comme le calendrier des entretiens) ; il ne porte aucune donnée de candidat.
 * L'agenda d'un jour (aide à la planification d'un entretien) réunit les entretiens du périmètre de la personne et SES événements.
 */
import { ajouterJours, estDateIso, DATE_MAX, DATE_MIN } from "@/lib/absences/calendrier";
import { admin, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { parisVersUtc, utcVersParis } from "./regles";
import { calendrierEntretiens, type CreneauVue } from "./entretiens";

export { DUREES_EVENEMENT, chevauche, type EvenementVue } from "./evenements-calendrier-regles";
import type { EvenementVue } from "./evenements-calendrier-regles";
import { DUREES_EVENEMENT } from "./evenements-calendrier-regles";
export interface SaisieEvenement { titre: unknown; date: unknown; heure: unknown; duree: unknown; note: unknown }

const peutAgir = (ctx: CtxRec) => ctx.estRh || (ctx.moi.profil === "MANAGER" && ctx.vue === "manager");

/** Événements de la personne entre deux dates (heure de Paris, bornes incluses). */
export async function evenementsEntre(ctx: CtxRec, du: string, au: string): Promise<EvenementVue[]> {
  if (!peutAgir(ctx)) return [];
  const { data, error } = await admin().from("evenements_calendrier").select("id, titre, debut, duree_minutes, note")
    .eq("auteur_id", ctx.moi.id).gte("debut", `${ajouterJours(du, -1)}T00:00:00Z`).lte("debut", `${ajouterJours(au, 1)}T23:59:59Z`).order("debut").limit(1000);
  if (error) throw new Error("evenements");
  return (data ?? []).map((x): EvenementVue => {
    const { date, heure } = utcVersParis(x.debut as string);
    return { id: x.id as string, date, heure, dureeMinutes: x.duree_minutes as number, titre: x.titre as string, note: (x.note as string | null) ?? "" };
  }).filter((x) => x.date >= du && x.date <= au);
}

function lireSaisie(brut: SaisieEvenement): { titre: string; debut: string; duree: number; note: string } | null {
  const titre = typeof brut.titre === "string" ? brut.titre.trim() : "";
  const date = typeof brut.date === "string" ? brut.date : "";
  const heure = typeof brut.heure === "string" ? brut.heure : "";
  const duree = Number(brut.duree);
  const note = typeof brut.note === "string" ? brut.note.trim() : "";
  if (titre.length < 1 || titre.length > 100 || note.length > 255) return null;
  if (!estDateIso(date) || date < DATE_MIN || date > DATE_MAX) return null;
  if (!Number.isInteger(duree) || !(DUREES_EVENEMENT as readonly number[]).includes(duree)) return null;
  const debut = parisVersUtc(date, heure);
  return debut ? { titre, debut, duree, note } : null;
}

export async function enregistrerEvenement(ctx: CtxRec, id: unknown, brut: SaisieEvenement): Promise<{ statut: "ok"; id: string } | Refus | Echec> {
  if (!peutAgir(ctx)) { await tracerRefus(ctx, "evenement_ecriture", null, null); return refuse; }
  if (id !== null && !idOpaque(id)) return refuse;
  const s = lireSaisie(brut);
  if (!s) return echec("REC_EVT_VALEUR");
  const r = await rpc("rec_enregistrer_evenement", { p_id: id, p_auteur: ctx.moi.id, p_titre: s.titre, p_debut: s.debut, p_duree: s.duree, p_note: s.note });
  return r.ok ? { statut: "ok", id: String(r.id) } : echec(r.code);
}

export async function supprimerEvenement(ctx: CtxRec, id: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!peutAgir(ctx)) { await tracerRefus(ctx, "evenement_ecriture", null, null); return refuse; }
  if (!idOpaque(id)) return refuse;
  const r = await rpc("rec_supprimer_evenement", { p_id: id, p_auteur: ctx.moi.id });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

export interface LigneAgenda { heure: string; dureeMinutes: number; libelle: string; genre: "entretien" | "evenement" }
/** Agenda d'un jour : entretiens du périmètre et événements de la personne, par heure. Aide à choisir un créneau libre. */
export async function agendaDuJour(ctx: CtxRec, jour: unknown): Promise<{ statut: "ok"; jour: string; lignes: LigneAgenda[] } | Refus> {
  if (!peutAgir(ctx)) { await tracerRefus(ctx, "agenda_jour", null, null); return refuse; }
  if (typeof jour !== "string" || !estDateIso(jour) || jour < DATE_MIN || jour > DATE_MAX) return refuse;
  const cal = await calendrierEntretiens(ctx, "jour", jour);
  if (cal.statut !== "ok") return refuse;
  const evts = await evenementsEntre(ctx, jour, jour);
  const lignes: LigneAgenda[] = [
    ...cal.creneaux.filter((c: CreneauVue) => c.statut === "planifie").map((c): LigneAgenda => ({ heure: c.heure, dureeMinutes: c.dureeMinutes, libelle: `${c.type} : ${c.candidat}`, genre: "entretien" })),
    ...evts.map((e): LigneAgenda => ({ heure: e.heure, dureeMinutes: e.dureeMinutes, libelle: e.titre, genre: "evenement" })),
  ].sort((a, b) => a.heure.localeCompare(b.heure));
  return { statut: "ok", jour, lignes };
}

