/**
 * D-303 (RG-REC-134 à 137) : auto-planification par lien. RH gestionnaire de l'offre (D-206) : propose des créneaux et envoie le lien ;
 * le candidat choisit sans compte sur /creneaux/<jeton>. Seule l'empreinte SHA-256 du jeton est en base ; la page publique ne montre
 * que l'intitulé de l'offre et les créneaux (aucun nom du jury). Lecture tolérante tant que la migration 32 n'est pas appliquée.
 */
import { createHash, randomBytes } from "node:crypto";
import { admin, droitSurCarte, echec, refuse, rpc, type CtxRec, type Echec, type Refus } from "./contexte";
import { envoyerCourriels } from "./courriel";
import { icsInvitation } from "./ics";
import { creneauxSuggeres, etatLien, validerCreneaux, VALIDITE_LIEN_JOURS, type EtatLien } from "./creneaux-regles";
import { TYPES_ENTRETIEN, utcVersParis } from "./regles";
import { ajouterJours } from "@/lib/absences/calendrier";

const hacher = (v: string) => createHash("sha256").update(v).digest("hex");
const ACTION = "entretien_ecriture";

function baseSite(): string {
  const u = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://gouvernance-it-projet.vercel.app");
  return u.replace(/\/$/, "");
}

export const libelleCreneau = (iso: string) => {
  const p = utcVersParis(iso);
  const jour = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" }).format(new Date(iso));
  return `${jour} à ${p.heure.replace(":", " h ")}`;
};

/** RG-REC-135 : suggestions pour le RH (moi + manager de l'offre comme jury par défaut). */
export async function suggestionsCreneaux(ctx: CtxRec, carteId: unknown, duree: unknown): Promise<{ statut: "ok"; creneaux: { iso: string; libelle: string }[] } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, ACTION);
  if (!d || d.acces !== "rh") return refuse;
  const dur = Number(duree);
  if (!Number.isInteger(dur) || dur < 15 || dur > 240 || dur % 15) return echec("REC_ERREUR");
  const jury = [ctx.moi.id, ...(d.offre.id_manager && d.offre.id_manager !== ctx.moi.id ? [d.offre.id_manager] : [])];
  const a = admin();
  const fin = ajouterJours(ctx.dateRef, 20);
  const [abs, ent] = await Promise.all([
    a.from("demandes_absence").select("date_debut, date_fin").eq("statut", "validee").in("id_collaborateur", jury).lte("date_debut", fin).gte("date_fin", ctx.dateRef).limit(500),
    a.from("entretiens_recrutement").select("debut, duree_minutes, interlocuteurs").eq("statut", "planifie").gte("debut", new Date().toISOString()).limit(2000),
  ]);
  const joursAbsence = new Set<string>();
  for (const x of (abs.data ?? []) as { date_debut: string; date_fin: string }[]) for (let j = x.date_debut; j <= x.date_fin; j = ajouterJours(j, 1)) joursAbsence.add(j);
  const occupes = ((ent.data ?? []) as { debut: string; duree_minutes: number; interlocuteurs: number[] }[])
    .filter((x) => x.interlocuteurs.some((i) => jury.includes(i)))
    .map((x) => ({ debut: new Date(x.debut).toISOString(), fin: new Date(Date.parse(x.debut) + x.duree_minutes * 60000).toISOString() }));
  const liste = creneauxSuggeres({ dateRef: ctx.dateRef, duree: dur, joursAbsence, occupes });
  return { statut: "ok", creneaux: liste.map((iso) => ({ iso, libelle: libelleCreneau(iso) })) };
}

export async function creerLienCreneaux(ctx: CtxRec, carteId: unknown, brut: { creneaux: unknown; type: unknown; duree: unknown }): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, ACTION);
  if (!d || d.acces !== "rh") return refuse;
  const creneaux = validerCreneaux(brut.creneaux, new Date().toISOString());
  if (!creneaux) return echec("REC_CRENEAUX_VALEUR");
  if (typeof brut.type !== "string" || !(TYPES_ENTRETIEN as readonly string[]).includes(brut.type)) return echec("REC_ERREUR");
  const duree = Number(brut.duree);
  if (!Number.isInteger(duree) || duree < 15 || duree > 240 || duree % 15) return echec("REC_ERREUR");
  const jury = [ctx.moi.id, ...(d.offre.id_manager && d.offre.id_manager !== ctx.moi.id ? [d.offre.id_manager] : [])];
  const a = admin();
  const c = await a.from("candidatures").select("email, prenom").eq("id", d.carte.id).single();
  const o = await a.from("offres_emploi").select("intitule").eq("id", d.offre.id).single();
  if (c.error || o.error || !c.data || !o.data) throw new Error("lien_creneaux");
  if (!c.data.email || !/^[^\s@]+@[^\s@]+$/.test(c.data.email)) return echec("REC_CRENEAUX_ADRESSE");
  const jeton = randomBytes(32).toString("base64url");
  const r = await rpc("rec_creer_lien_creneaux", { p_carte: d.carte.id, p_hash: hacher(jeton), p_creneaux: creneaux, p_type: brut.type, p_duree: duree, p_interlocuteurs: jury, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return echec(r.code);
  const corps = `Bonjour ${c.data.prenom},\n\nNous vous remercions de votre candidature au poste « ${o.data.intitule} ». Merci de choisir le créneau d'entretien qui vous convient (${brut.type.toLowerCase()}, ${duree} minutes) :\n\n${baseSite()}/creneaux/${jeton}\n\nCe lien est valable ${VALIDITE_LIEN_JOURS} jours et ne sert qu'une fois.\n\nCordialement,\n${ctx.libelle}\nService des ressources humaines`;
  const ok = await envoyerCourriels({ candidatureId: d.carte.id }, [{ destinataire: c.data.email, objet: `Choix de votre créneau d'entretien : ${o.data.intitule}`, corps }]);
  if (!ok) { await rpc("rec_revoquer_lien_creneaux", { p_carte: d.carte.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle }); return echec("ONB_ENVOI"); }
  return { statut: "ok" };
}

export async function revoquerLienCreneaux(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, ACTION);
  if (!d || d.acces !== "rh") return refuse;
  const r = await rpc("rec_revoquer_lien_creneaux", { p_carte: d.carte.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(r.code);
}

export type LienCarteVue = { etat: EtatLien; expireLe: string; creneaux: number } | null;

/** Dernier lien de la carte (fiche, RH). */
export async function lienDeCarte(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; lien: LienCarteVue; possible: boolean } | Refus> {
  const d = await droitSurCarte(ctx, carteId, ACTION);
  if (!d || d.acces !== "rh") return refuse;
  const r = await admin().from("rec_liens_creneaux").select("expire_le, utilise_le, revoque_le, creneaux").eq("candidature_id", d.carte.id).order("cree_le", { ascending: false }).limit(1);
  if (r.error) return { statut: "ok", lien: null, possible: false };
  const x = (r.data ?? [])[0] as { expire_le: string; utilise_le: string | null; revoque_le: string | null; creneaux: string[] } | undefined;
  return { statut: "ok", possible: d.carte.colonne === "Présélectionné", lien: x ? { etat: etatLien(x, new Date().toISOString()), expireLe: x.expire_le, creneaux: x.creneaux.length } : null };
}

/** Page publique : intitulé et créneaux encore futurs, rien d'autre ; null si le lien n'est plus valable. */
export async function lienPublic(jeton: string): Promise<{ intitule: string; creneaux: { iso: string; libelle: string }[]; type: string; duree: number } | null> {
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(jeton)) return null;
  const a = admin();
  const r = await a.from("rec_liens_creneaux").select("candidature_id, creneaux, type_entretien, duree_minutes, expire_le, utilise_le, revoque_le").eq("jeton_hash", hacher(jeton)).maybeSingle();
  if (r.error || !r.data) return null;
  const l = r.data as { candidature_id: string; creneaux: string[]; type_entretien: string; duree_minutes: number; expire_le: string; utilise_le: string | null; revoque_le: string | null };
  const maintenant = new Date().toISOString();
  if (etatLien(l, maintenant) !== "actif") return null;
  const c = await a.from("candidatures").select("offre_id").eq("id", l.candidature_id).single();
  const o = c.data ? await a.from("offres_emploi").select("intitule").eq("id", c.data.offre_id).single() : null;
  if (!o?.data) return null;
  const futurs = l.creneaux.map((x) => new Date(x).toISOString()).filter((x) => x > maintenant).sort();
  return { intitule: o.data.intitule as string, type: l.type_entretien, duree: l.duree_minutes, creneaux: futurs.map((iso) => ({ iso, libelle: libelleCreneau(iso) })) };
}

/** RG-REC-136 : choix du candidat ; la carte passe en « Entretien planifié » (au nom de la personne RH qui a créé le lien). */
export async function choisirCreneau(jeton: unknown, debut: unknown): Promise<{ statut: "ok"; libelle: string } | Echec> {
  if (typeof jeton !== "string" || !/^[A-Za-z0-9_-]{40,60}$/.test(jeton) || typeof debut !== "string" || Number.isNaN(Date.parse(debut))) return echec("REC_LIEN_INVALIDE");
  const iso = new Date(debut).toISOString();
  const r = await rpc("rec_choisir_creneau", { p_hash: hacher(jeton), p_debut: iso });
  if (!r.ok) return echec(r.code === "REC_CRENEAU_INVALIDE" || r.code === "REC_LIEN_INVALIDE" ? r.code : "REC_CRENEAU_PRIS");
  if (r.colonne === "Présélectionné") {
    await rpc("rec_deplacer", { p_carte: r.carte, p_depuis: "Présélectionné", p_vers: "Entretien planifié", p_auteur: r.auteur, p_libelle: r.libelle, p_est_rh: true, p_motif: null, p_commentaire: null, p_date_arrivee: null }).catch(() => null);
  }
  await confirmerAuCandidat(String(r.carte), typeof r.entretien === "string" ? r.entretien : null, iso, Number(r.auteur), String(r.libelle)).catch(() => null);
  return { statut: "ok", libelle: libelleCreneau(iso) };
}

/** RG-REC-136 : confirmation au candidat avec l'invitation .ics (même envoi que la confirmation manuelle, D-293) et trace d'échange. */
async function confirmerAuCandidat(carteId: string, entretienId: string | null, debut: string, auteur: number, libelle: string) {
  if (!entretienId) return;
  const a = admin();
  const [c, e] = await Promise.all([
    a.from("candidatures").select("prenom, email, offre_id").eq("id", carteId).single(),
    a.from("entretiens_recrutement").select("type_entretien, duree_minutes, lien_visio").eq("id", entretienId).single(),
  ]);
  if (!c.data?.email || !e.data) return;
  const o = await a.from("offres_emploi").select("intitule").eq("id", c.data.offre_id).single();
  if (!o.data) return;
  const horodatage = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ics = icsInvitation({ id: entretienId, debut, dureeMinutes: e.data.duree_minutes, type: e.data.type_entretien, poste: o.data.intitule, lienVisio: e.data.lien_visio ?? null }, horodatage);
  const corps = `Bonjour ${c.data.prenom},\n\nNous vous confirmons votre entretien pour le poste « ${o.data.intitule} » le ${libelleCreneau(debut)} (${String(e.data.type_entretien).toLowerCase()}, ${e.data.duree_minutes} minutes). L'invitation est jointe pour votre agenda.\n\nCordialement,\n${libelle}\nService des ressources humaines`;
  const ok = await envoyerCourriels({ candidatureId: carteId }, [{ destinataire: c.data.email, objet: `Confirmation de votre entretien : ${o.data.intitule}`, corps, pieceJointe: { nom: "entretien.ics", type: "text/calendar", contenu: ics } }]);
  if (ok) await rpc("rec_ajouter_echange", { p_carte: carteId, p_canal: "email", p_sens: "sortant", p_texte: "Courriel envoyé : confirmation du créneau choisi (invitation .ics jointe)", p_auteur: auteur, p_libelle: libelle });
}

/** RG-REC-137 : liens expirés sans choix, sur mes cartes encore en « Présélectionné » (pour « Mes tâches » du RH). */
export async function liensExpiresRh(ctx: CtxRec): Promise<number> {
  if (!ctx.estRh) return 0;
  const a = admin();
  const r = await a.from("rec_liens_creneaux").select("candidature_id, expire_le, utilise_le, revoque_le").eq("cree_par", ctx.moi.id).is("utilise_le", null).is("revoque_le", null).lt("expire_le", new Date().toISOString()).limit(200);
  if (r.error || !r.data?.length) return 0;
  const ids = [...new Set((r.data as { candidature_id: string }[]).map((x) => x.candidature_id))];
  const c = await a.from("candidatures").select("id").in("id", ids).eq("colonne", "Présélectionné");
  return (c.data ?? []).length;
}
