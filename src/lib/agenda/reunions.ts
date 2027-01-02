/**
 * Réunions de l'agenda commun (D-693, RG-CAL-06 à 13) : lecture et écriture, SERVEUR uniquement (clé de service).
 * L'identité vient toujours de la session relue par l'appelant. La lecture est filtrée DANS la requête (organisateur ou invité, RG-CAL-11).
 */
import { adminServeur } from "@/lib/supabase/admin";
import { lireSaisie, messageReunion, vueReunion, estIdReunion, type Invitation, type Reponse, type ReunionBrute, type ReunionVue, type SaisieReunion } from "./reunions-regles";

const COLONNES = "id, organisateur_id, titre, jour, debut, fin, salle, autre_lieu, description, annulee_le";
const db = () => {
  const a = adminServeur();
  if (!a) throw new Error("agenda");
  return a;
};

/** « AAAA-MM-JJ HH:MM » à Paris. */
export const maintenantParis = (d = new Date()) => d.toLocaleString("sv-SE", { timeZone: "Europe/Paris" }).slice(0, 16);

export async function mesReunions(moi: number, du: string, au: string): Promise<ReunionVue[]> {
  const a = db();
  const mesInv = await a.from("agenda_invitations").select("reunion_id").eq("collaborateur_id", moi).limit(2000);
  if (mesInv.error) throw new Error("invitations");
  const ids = (mesInv.data ?? []).map((x) => x.reunion_id as string).filter(estIdReunion);
  const periode = () => a.from("agenda_reunions").select(COLONNES).gte("jour", du).lte("jour", au).order("jour").order("debut").limit(1000);
  const [organisees, recues] = await Promise.all([periode().eq("organisateur_id", moi), ids.length ? periode().in("id", ids) : Promise.resolve({ data: [], error: null })]);
  if (organisees.error || recues.error) throw new Error("reunions");
  const brutes = new Map<string, ReunionBrute>();
  for (const x of [...(organisees.data ?? []), ...(recues.data ?? [])] as Record<string, unknown>[]) {
    brutes.set(x.id as string, {
      id: x.id as string, organisateur: x.organisateur_id as number, titre: x.titre as string, jour: x.jour as string,
      debut: String(x.debut).slice(0, 5), fin: String(x.fin).slice(0, 5), salle: (x.salle as string | null) ?? null,
      autreLieu: (x.autre_lieu as string | null) ?? null, description: (x.description as string | null) ?? null, annulee: x.annulee_le !== null,
    });
  }
  if (brutes.size === 0) return [];
  const inv = await a.from("agenda_invitations").select("reunion_id, collaborateur_id, reponse").in("reunion_id", [...brutes.keys()]).limit(10000);
  if (inv.error) throw new Error("invitations");
  const invitations: Invitation[] = (inv.data ?? []).map((x) => ({ reunion: x.reunion_id as string, personne: x.collaborateur_id as number, reponse: x.reponse as Reponse }));
  const personnes = [...new Set([...invitations.map((i) => i.personne), ...[...brutes.values()].map((r) => r.organisateur)])];
  const c = await a.from("collaborateurs").select("id_collaborateur, prenom, nom").in("id_collaborateur", personnes);
  if (c.error) throw new Error("noms");
  const noms = new Map((c.data ?? []).map((x) => [x.id_collaborateur as number, `${x.prenom} ${x.nom}`]));
  const maintenant = maintenantParis();
  return [...brutes.values()].map((r) => vueReunion(r, invitations, moi, noms, maintenant)).filter((v): v is ReunionVue => v !== null);
}

/** Choix du formulaire : salles et personnes actives (nom seulement, RG-CAL-07), sans la personne connectée. */
export async function choixReunion(moi: number, aujourdhui: string): Promise<{ salles: string[]; personnes: { id: number; libelle: string }[] }> {
  const a = db();
  const [s, c] = await Promise.all([
    a.from("agenda_salles").select("nom").order("nom"),
    a.from("collaborateurs").select("id_collaborateur, prenom, nom").lte("date_embauche", aujourdhui).or(`date_fin_contrat.is.null,date_fin_contrat.gte.${aujourdhui}`).order("nom").limit(1000),
  ]);
  if (s.error || c.error) throw new Error("choix");
  return {
    salles: (s.data ?? []).map((x) => x.nom as string),
    personnes: (c.data ?? []).filter((x) => x.id_collaborateur !== moi).map((x) => ({ id: x.id_collaborateur as number, libelle: `${x.prenom} ${x.nom}` })),
  };
}

export type ReponseReunion = { statut: "ok"; jour?: string } | { statut: "echec"; message: string };

async function rpc(fonction: string, params: Record<string, unknown>): Promise<ReponseReunion> {
  const { data, error } = await db().rpc(fonction, params);
  if (error) return { statut: "echec", message: messageReunion("") };
  const r = data as { ok: boolean; code?: string };
  return r.ok ? { statut: "ok" } : { statut: "echec", message: messageReunion(r.code ?? "") };
}

export async function enregistrerReunion(moi: number, brut: SaisieReunion): Promise<ReponseReunion> {
  const l = lireSaisie(brut);
  if (!l.valeurs) return { statut: "echec", message: messageReunion(l.code) };
  const v = l.valeurs;
  const r = await rpc("agenda_enregistrer", {
    p_id: v.id, p_organisateur: moi, p_titre: v.titre, p_jour: v.jour, p_debut: v.debut, p_fin: v.fin,
    p_salle: v.salle, p_autre: v.autre, p_description: v.description, p_invites: v.invites,
  });
  return r.statut === "ok" ? { statut: "ok", jour: v.jour } : r;
}

const introuvable: ReponseReunion = { statut: "echec", message: messageReunion("AGENDA_INTROUVABLE") };
export const annulerReunion = async (moi: number, id: unknown) => (estIdReunion(id) ? rpc("agenda_annuler", { p_id: id, p_auteur: moi }) : introuvable);
export const repondreReunion = async (moi: number, id: unknown, reponse: unknown) =>
  estIdReunion(id) && (reponse === "acceptee" || reponse === "refusee") ? rpc("agenda_repondre", { p_id: id, p_auteur: moi, p_reponse: reponse }) : introuvable;
