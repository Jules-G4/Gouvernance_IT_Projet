/** Réunions de l'agenda commun (D-693, RG-CAL-06 à 13) : types, messages et calculs PURS (aucun accès base ni réseau). */
export type Reponse = "en_attente" | "acceptee" | "refusee";
export const LIBELLE_REPONSE: Record<Reponse, string> = { en_attente: "En attente", acceptee: "Acceptée", refusee: "Refusée" };

export interface ReunionBrute {
  id: string; organisateur: number; titre: string; jour: string; debut: string; fin: string;
  salle: string | null; autreLieu: string | null; description: string | null; annulee: boolean;
}
export interface Invitation { reunion: string; personne: number; reponse: Reponse }

/** Ce qu'une personne a le droit de voir d'une réunion (RG-CAL-08, 11). */
export interface ReunionVue {
  id: string; titre: string; jour: string; debut: string; fin: string; lieu: string; salle: string | null; autreLieu: string; description: string;
  annulee: boolean; commencee: boolean; jeSuisOrganisateur: boolean; organisateur: string;
  /** `reponse` des autres : seulement pour l'organisateur. */
  invites: { id: number; nom: string; moi: boolean; reponse: Reponse | null }[];
  maReponse: Reponse | null;
}

/** « 2027-01-07 » + « 10:00 » ≤ maintenant (« AAAA-MM-JJ HH:MM », heure de Paris). */
export const aCommence = (jour: string, debut: string, maintenant: string) => `${jour} ${debut}` <= maintenant;

export function vueReunion(r: ReunionBrute, invitations: readonly Invitation[], moi: number, noms: ReadonlyMap<number, string>, maintenant: string): ReunionVue | null {
  const inv = invitations.filter((i) => i.reunion === r.id);
  const mienne = inv.find((i) => i.personne === moi);
  const organise = r.organisateur === moi;
  if (!organise && !mienne) return null;
  const nom = (id: number) => noms.get(id) ?? "Personne sortie de l'entreprise";
  return {
    id: r.id, titre: r.titre, jour: r.jour, debut: r.debut, fin: r.fin, lieu: r.salle ?? r.autreLieu ?? "", salle: r.salle, autreLieu: r.autreLieu ?? "",
    description: r.description ?? "", annulee: r.annulee, commencee: aCommence(r.jour, r.debut, maintenant), jeSuisOrganisateur: organise, organisateur: nom(r.organisateur),
    invites: inv.map((i) => ({ id: i.personne, nom: nom(i.personne), moi: i.personne === moi, reponse: organise || i.personne === moi ? i.reponse : null }))
      .sort((a, b) => a.nom.localeCompare(b.nom, "fr")),
    maReponse: mienne?.reponse ?? null,
  };
}

/** Texte d'état affiché sur l'événement : mot, jamais la couleur seule. */
export function etatReunion(r: ReunionVue): string {
  if (r.annulee) return "Annulée";
  if (!r.jeSuisOrganisateur) return r.maReponse === "en_attente" ? "À répondre" : LIBELLE_REPONSE[r.maReponse ?? "en_attente"];
  return r.invites.length ? `Acceptée par ${r.invites.filter((i) => i.reponse === "acceptee").length} sur ${r.invites.length}` : "";
}

/** RG-CAL-13 : lignes de la cloche, nombres seuls (ni nom ni titre), réunions à venir où je suis invité. */
/** RG-CAL-13 (D-708) : invitations à venir auxquelles je n'ai pas répondu, la plus proche d'abord. */
export const invitationsEnAttente = (vues: readonly ReunionVue[]) =>
  vues.filter((r) => !r.jeSuisOrganisateur && !r.commencee && !r.annulee && r.maReponse === "en_attente").sort((a, b) => `${a.jour} ${a.debut}`.localeCompare(`${b.jour} ${b.debut}`));

export function compterNotifications(vues: readonly ReunionVue[]): { aRepondre: { n: number; date: string } | null; annulees: { n: number; date: string } | null } {
  const recues = vues.filter((r) => !r.jeSuisOrganisateur && !r.commencee).sort((a, b) => a.jour.localeCompare(b.jour));
  const bloc = (l: ReunionVue[]) => (l.length ? { n: l.length, date: l[0].jour } : null);
  return { aRepondre: bloc(recues.filter((r) => !r.annulee && r.maReponse === "en_attente")), annulees: bloc(recues.filter((r) => r.annulee && r.maReponse !== "refusee")) };
}

const MESSAGES: Record<string, string> = {
  AGENDA_TITRE: "Donne un titre à la réunion (100 caractères au plus).",
  AGENDA_DATE: "Choisis un créneau à venir, jusqu'au 31 décembre 2027.",
  AGENDA_HORAIRE: "La fin doit être après le début, par quarts d'heure.",
  AGENDA_VALEUR: "Vérifie le lieu et la description.",
  AGENDA_TROP: "30 invités au maximum.",
  AGENDA_INVITE: "Une des personnes invitées ne fait plus partie de l'entreprise.",
  AGENDA_SALLE_OCCUPEE: "Salle occupée sur ce créneau. Choisis une autre salle ou un autre horaire.",
  AGENDA_ANNULEE: "Cette réunion est annulée.",
  AGENDA_COMMENCEE: "Cette réunion a commencé : elle ne peut plus changer.",
  AGENDA_INTROUVABLE: "Cette réunion est introuvable.",
};
export const messageReunion = (code: string) => MESSAGES[code] ?? "L'enregistrement n'a pas abouti. Réessaie dans un instant.";

/** Valeurs de la liste « Lieu » hors salles. */
export const SANS_LIEU = "aucun";
export const AUTRE_LIEU = "autre";

export interface SaisieReunion { id: unknown; titre: unknown; jour: unknown; debut: unknown; fin: unknown; lieu: unknown; autre: unknown; description: unknown; invites: unknown }

const texte = (v: unknown) => (typeof v === "string" ? v.trim() : "");
export const estIdReunion = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v);

/** Met la saisie du navigateur au format de la fonction SQL ; les règles (dates, horaires, salle, invités) sont vérifiées en base. */
export function lireSaisie(s: SaisieReunion) {
  const jour = texte(s.jour), debut = texte(s.debut), fin = texte(s.fin), lieu = texte(s.lieu);
  const heure = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(jour) || Number.isNaN(Date.parse(`${jour}T00:00:00Z`)) || new Date(`${jour}T00:00:00Z`).toISOString().slice(0, 10) !== jour) return { code: "AGENDA_DATE" as const };
  if (!heure.test(debut) || !heure.test(fin)) return { code: "AGENDA_HORAIRE" as const };
  const invites = Array.isArray(s.invites) ? s.invites.map(Number).filter((n) => Number.isInteger(n) && n > 0) : [];
  return {
    valeurs: {
      id: estIdReunion(s.id) ? s.id : null, titre: texte(s.titre), jour, debut, fin,
      salle: lieu && lieu !== SANS_LIEU && lieu !== AUTRE_LIEU ? lieu : null,
      autre: lieu === AUTRE_LIEU ? texte(s.autre) || null : null,
      description: texte(s.description) || null, invites,
    },
  };
}
export type ValeursReunion = NonNullable<ReturnType<typeof lireSaisie>["valeurs"]>;
