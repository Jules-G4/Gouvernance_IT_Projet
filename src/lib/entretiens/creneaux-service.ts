/**
 * Créneaux d'entretien (E-05, RG-ENT-62, RG-ENT-71) : contrôles puis données. L'évaluateur propose (vue de gestion), la personne évaluée choisit (vue Collaborateur) ;
 * l'invitation .ics est délivrée aux deux parties seulement, pour un entretien planifié. Écriture par fonctions SQL ; le navigateur n'envoie que des choix.
 */
import { admin, echec, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { creneauxDe, droitEntretien } from "./entretien";
import { icsEntretien, nettoyerCreneaux, nettoyerMotif, plagesAbsence, type Occupation } from "./creneaux";

export async function proposerCreneaux(ctx: CtxRec, id: unknown, brut: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, "entretien_ecriture");
  if (!d || d.role !== "evaluateur") { if (d) await tracerRefus(ctx, "creneaux_proposer", d.e.id); return refuse; }
  const c = nettoyerCreneaux(brut, ctx.dateRef);
  if (!c.ok) return echec(c.code);
  const r = await rpc("ent_creneaux_proposer", { p_id: d.e.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_creneaux: c.creneaux, p_aujourdhui: ctx.dateRef });
  if (!r.ok) return echec(r.code);
  return { statut: "ok" };
}

export async function choisirCreneau(ctx: CtxRec, id: unknown, jour: unknown, heure: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, "entretien_ecriture");
  if (!d || d.role !== "evalue") { if (d) await tracerRefus(ctx, "creneau_choisir", d.e.id); return refuse; }
  if (typeof jour !== "string" || typeof heure !== "string") return echec("ENT_CRENEAUX");
  const r = await rpc("ent_creneau_choisir", { p_id: d.e.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_jour: jour, p_heure: heure });
  if (!r.ok) return echec(r.code);
  return { statut: "ok" };
}

/** RG-ENT-71 : la personne évaluée répond « Aucun ne me convient » (motif facultatif de 200 caractères, lu par l'évaluateur seulement). */
export async function refuserCreneaux(ctx: CtxRec, id: unknown, motif: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitEntretien(ctx, id, "entretien_ecriture");
  if (!d || d.role !== "evalue") { if (d) await tracerRefus(ctx, "creneaux_refuser", d.e.id); return refuse; }
  const m = nettoyerMotif(motif);
  if (!m.ok) return echec("ENT_CRENEAU_MOTIF");
  const r = await rpc("ent_creneaux_refuser", { p_id: d.e.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_motif: m.motif });
  if (!r.ok) return echec(r.code);
  return { statut: "ok" };
}

/** Invitation .ics : l'évaluateur et la personne évaluée seulement (jamais la RH ni le manager de la ligne : ce n'est pas leur agenda), créneau choisi obligatoire. */
export async function invitationEntretien(ctx: CtxRec, id: unknown, maintenant: Date): Promise<{ statut: "ok"; contenu: string; nom: string } | Refus> {
  const d = await droitEntretien(ctx, id, "creneaux_ics");
  if (!d || (d.role !== "evaluateur" && d.role !== "evalue")) { if (d) await tracerRefus(ctx, "creneaux_ics", d.e.id); return refuse; }
  const cx = (await creneauxDe(d.e.id))?.find((x) => x.statut === "choisi");
  if (!cx) return refuse;
  const autre = d.role === "evalue" ? d.e.id_evaluateur : d.e.id_evalue;
  const p = await admin().from("collaborateurs").select("prenom, nom").eq("id_collaborateur", autre).maybeSingle();
  const avec = p.data ? `${p.data.prenom} ${p.data.nom}` : "entretien";
  const horodatage = maintenant.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return { statut: "ok", contenu: icsEntretien({ id: d.e.id, typeLibelle: "Entretien", avec, creneau: cx }, horodatage), nom: `entretien-${cx.jour}.ics` };
}

const FENETRE_JOURS = 90;
const enParis = (iso: string) => {
  const p = new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(iso));
  const v = (t: string) => p.find((x) => x.type === t)?.value ?? "00";
  return { jour: `${v("year")}-${v("month")}-${v("day")}`, min: Number(v("hour")) * 60 + Number(v("minute")) };
};

/**
 * RG-ENT-72 : occupations de l'évaluateur et de la personne évaluée dans les 90 prochains jours, croisées avec les autres modules : absences VALIDÉES (GTA),
 * entretiens déjà planifiés (module C) et, pour l'évaluateur seulement, ses événements personnels du calendrier de recrutement (module B).
 * Jamais de titre, de type d'absence ni de motif : « absence » ou « rendez-vous ». Seules les deux parties de l'entretien y accèdent.
 */
export async function occupationsAgenda(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; occupations: Occupation[] } | Refus> {
  const d = await droitEntretien(ctx, id, "creneaux_agenda");
  if (!d || (d.role !== "evaluateur" && d.role !== "evalue")) { if (d) await tracerRefus(ctx, "creneaux_agenda", d.e.id); return refuse; }
  const du = ctx.dateRef;
  const au = new Date(Date.parse(`${du}T00:00:00Z`) + FENETRE_JOURS * 86400000).toISOString().slice(0, 10);
  const parties = [d.e.id_evaluateur, d.e.id_evalue];
  const de = (p: number): "toi" | "autre" => (p === ctx.moi.id ? "toi" : "autre");
  const a = admin();
  const out: Occupation[] = [];
  const abs = await a.from("demandes_absence").select("id_collaborateur, date_debut, date_fin, debut_apres_midi, fin_a_midi").in("id_collaborateur", parties).eq("statut", "validee").lte("date_debut", au).gte("date_fin", du).limit(500);
  for (const x of abs.error ? [] : abs.data ?? [])
    for (const p of plagesAbsence({ debut: x.date_debut as string, fin: x.date_fin as string, debutApresMidi: x.debut_apres_midi === true, finAMidi: x.fin_a_midi === true }, du, au))
      out.push({ ...p, de: de(x.id_collaborateur as number), nature: "absence" });
  const [ents1, ents2] = await Promise.all([
    a.from("entretiens").select("id").in("id_evaluateur", parties).neq("id", d.e.id).limit(2000),
    a.from("entretiens").select("id").in("id_evalue", parties).neq("id", d.e.id).limit(2000),
  ]);
  const ids = [...new Set([...(ents1.error ? [] : ents1.data ?? []), ...(ents2.error ? [] : ents2.data ?? [])].map((x) => x.id as string))];
  if (ids.length > 0) {
    const cx = await a.from("entretien_creneaux").select("entretien_id, jour, heure, duree_min").in("entretien_id", ids).eq("statut", "choisi").gte("jour", du).lte("jour", au).limit(500);
    const lig = await a.from("entretiens").select("id, id_evaluateur, id_evalue").in("id", ids).limit(2000);
    const par = new Map((lig.error ? [] : lig.data ?? []).map((x) => [x.id as string, x]));
    for (const x of cx.error ? [] : cx.data ?? []) {
      const e = par.get(x.entretien_id as string);
      const debut = Number((x.heure as string).slice(0, 2)) * 60 + Number((x.heure as string).slice(3, 5));
      for (const p of parties) if (e && (e.id_evaluateur === p || e.id_evalue === p)) out.push({ jour: x.jour as string, debutMin: debut, finMin: debut + (x.duree_min as number), de: de(p), nature: "rendez-vous" });
    }
  }
  if (d.role === "evaluateur") {
    const ev = await a.from("evenements_calendrier").select("debut, duree_minutes").eq("auteur_id", ctx.moi.id).gte("debut", `${du}T00:00:00Z`).lte("debut", `${au}T23:59:59Z`).limit(500);
    for (const x of ev.error ? [] : ev.data ?? []) {
      const o = enParis(x.debut as string);
      out.push({ jour: o.jour, debutMin: o.min, finMin: o.min + (x.duree_minutes as number), de: "toi", nature: "rendez-vous" });
    }
  }
  return { statut: "ok", occupations: out };
}
