/**
 * RG-CAL-21 (D-720) : lecture des créneaux pris, SERVEUR uniquement (clé de service), en LECTURE SEULE sur les tables des modules.
 * Ne renvoie que les identifiants des personnes prises. Une source illisible fait échouer l'ensemble : jamais de « Disponible » à tort.
 */
import { plagesAbsence } from "@/lib/entretiens/creneaux";
import { adminServeur } from "@/lib/supabase/admin";
import { parisVersUtc, utcVersParis } from "@/lib/recrutement/regles";
import { enMinutes, personnesPrises, type Prise } from "./disponibilites-regles";
import { estIdReunion } from "./reunions-regles";

type Reponse<T> = { data: T[] | null; error: unknown };
function lignes<T>(r: Reponse<T>): T[] {
  if (r.error) throw new Error("disponibilites");
  return r.data ?? [];
}

export async function occupes(moi: number, d: { jour: string; debut: string; fin: string; invites: number[] }, reunionModifiee: unknown): Promise<number[]> {
  const a = adminServeur();
  if (!a) throw new Error("disponibilites");
  const { jour, invites: ids } = d;
  const prises: Prise[] = [];
  const liste = ids.join(",");

  for (const x of lignes(await a.from("demandes_absence").select("id_collaborateur, date_debut, date_fin, debut_apres_midi, fin_a_midi")
    .in("id_collaborateur", ids).eq("statut", "validee").lte("date_debut", jour).gte("date_fin", jour).limit(500))) {
    for (const p of plagesAbsence({ debut: x.date_debut as string, fin: x.date_fin as string, debutApresMidi: x.debut_apres_midi === true, finAMidi: x.fin_a_midi === true }, jour, jour))
      prises.push({ personne: x.id_collaborateur as number, debutMin: p.debutMin, finMin: p.finMin });
  }

  // réunions du jour : organisateur, ou invité qui a accepté ; la réunion qu'on modifie ne compte pas (seulement si c'est la mienne)
  const reunions = lignes(await a.from("agenda_reunions").select("id, organisateur_id, debut, fin").eq("jour", jour).is("annulee_le", null).limit(1000))
    .filter((r) => !(estIdReunion(reunionModifiee) && r.id === reunionModifiee && r.organisateur_id === moi));
  const acceptees = reunions.length
    ? lignes(await a.from("agenda_invitations").select("reunion_id, collaborateur_id").in("reunion_id", reunions.map((r) => r.id as string)).in("collaborateur_id", ids).eq("reponse", "acceptee").limit(10000))
    : [];
  for (const r of reunions) {
    const presents = [r.organisateur_id as number, ...acceptees.filter((i) => i.reunion_id === r.id).map((i) => i.collaborateur_id as number)];
    for (const personne of presents) prises.push({ personne, debutMin: enMinutes(String(r.debut)), finMin: enMinutes(String(r.fin)) });
  }

  // entretiens d'évaluation : créneau choisi, évaluateur ou évalué
  const creneaux = lignes(await a.from("entretien_creneaux").select("entretien_id, heure, duree_min").eq("jour", jour).eq("statut", "choisi").limit(1000));
  if (creneaux.length) {
    const e = lignes(await a.from("entretiens").select("id, id_evaluateur, id_evalue").in("id", creneaux.map((c) => c.entretien_id as string))
      .or(`id_evaluateur.in.(${liste}),id_evalue.in.(${liste})`).neq("statut", "annule").limit(1000));
    for (const c of creneaux) {
      const x = e.find((y) => y.id === c.entretien_id);
      if (!x) continue;
      const debutMin = enMinutes(String(c.heure));
      for (const personne of [x.id_evaluateur as number, x.id_evalue as number]) prises.push({ personne, debutMin, finMin: debutMin + (c.duree_min as number) });
    }
  }

  // entretiens de recrutement (interlocuteurs) et événements personnels : la journée de Paris
  const de = parisVersUtc(jour, "00:00"), a2 = parisVersUtc(jour, "23:59");
  if (!de || !a2) throw new Error("disponibilites");
  for (const x of lignes(await a.from("entretiens_recrutement").select("debut, duree_minutes, interlocuteurs").eq("statut", "planifie").gte("debut", de).lte("debut", a2).limit(1000))) {
    const debutMin = enMinutes(utcVersParis(x.debut as string).heure);
    for (const personne of (x.interlocuteurs as number[] | null) ?? []) prises.push({ personne, debutMin, finMin: debutMin + (x.duree_minutes as number) });
  }
  for (const x of lignes(await a.from("evenements_calendrier").select("auteur_id, debut, duree_minutes").in("auteur_id", ids).gte("debut", de).lte("debut", a2).limit(1000))) {
    const debutMin = enMinutes(utcVersParis(x.debut as string).heure);
    prises.push({ personne: x.auteur_id as number, debutMin, finMin: debutMin + (x.duree_minutes as number) });
  }

  return personnesPrises(ids, prises, d.debut, d.fin);
}
