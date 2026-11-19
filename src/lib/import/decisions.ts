/**
 * Décisions sur une ligne en incohérence (E-08, E-09 ; RG-GTA-32, 33 ; D-036 ; INC-03, INC-04, INC-09).
 * À appeler UNIQUEMENT après vérification en base que la personne est RH_ADMIN actif (P-06).
 * - Seules les colonnes en cause sont prises en compte ; toute autre colonne envoyée est ignorée.
 * - La conversion du taux applique la proposition DU SERVEUR (le navigateur n'envoie que « accepter »).
 * - Revalidation complète par le moteur d'import (mêmes contrôles qu'à l'import).
 * - Une seule décision par ligne : la ligne est « réservée » (effacée) avant toute écriture (M-INC-01).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { MESSAGES_INC } from "@/lib/libelles";
import { CODES_SERVICE, LONGUEUR_MAX_VALEUR, MOTIFS_REJET, PROFILS_ACCES, TYPES_CONTRAT, type NomColonne } from "./constantes";
import { analyserImport } from "./moteur";
import { dateDuJourParis, lireDecimal } from "./outils";
import { lireEtatBase, masquerAnomalie, synchroniserComptes, versCsv } from "./persistance";
import type { Anomalie, ValeursLigne } from "./types";
import { erreurService } from "@/lib/erreurs-base";

type Admin = SupabaseClient;
export const SANS_MANAGER = "__sans_manager__";

export type IssueDecision =
  | { ok: true; message: string }
  | { ok: false; message: string; champ?: NomColonne; retourListe?: boolean };

interface Auteur { id: number; libelle: string }

const COLONNES_LISTES: Partial<Record<NomColonne, readonly string[]>> = {
  type_contrat: TYPES_CONTRAT,
  profil_acces: PROFILS_ACCES,
  code_service: CODES_SERVICE,
};

async function lireLigne(admin: Admin, id: string) {
  const { data, error } = await admin.from("lignes_incoherence").select("*").eq("id", id).maybeSingle();
  if (error) throw erreurService(error, "lecture");
  return data as null | {
    id: string; import_id: string; ligne: number; id_collaborateur: number; nom: string; prenom: string; existant: boolean;
    valeurs: ValeursLigne; anomalies: Anomalie[]; proposition_taux: number | null; conversion_acceptee: boolean | null;
  };
}

/** M-INC-01 : qui a déjà traité la ligne, et quand. */
async function dejaTraitee(admin: Admin, idCollaborateur: number | null): Promise<IssueDecision> {
  if (idCollaborateur !== null) {
    const { data } = await admin
      .from("historique_rejets")
      .select("auteur_libelle, auteur_id, decide_le")
      .eq("id_collaborateur", idCollaborateur)
      .order("decide_le", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (data) return { ok: false, retourListe: true, message: MESSAGES_INC.m01(data.auteur_id ? `${data.auteur_libelle} (${data.auteur_id})` : data.auteur_libelle, data.decide_le) };
  }
  return { ok: false, retourListe: true, message: MESSAGES_INC.m01Inconnu };
}

/** Accepter / refuser / annuler (« Changer ») la proposition de conversion du taux (D-028, D-040). */
export async function choisirConversion(admin: Admin, moi: Auteur, id: string, choix: "accepter" | "refuser" | "changer"): Promise<IssueDecision> {
  const l = await lireLigne(admin, id);
  if (!l) return dejaTraitee(admin, null);
  if (l.id_collaborateur === moi.id) return { ok: false, message: MESSAGES_INC.m06 };
  if (l.proposition_taux === null) return { ok: false, message: MESSAGES_INC.m07("Taux de temps de travail") };
  const valeur = choix === "accepter" ? true : choix === "refuser" ? false : null;
  const { error } = await admin.from("lignes_incoherence").update({ conversion_acceptee: valeur }).eq("id", id);
  if (error) throw erreurService(error, "écriture");
  return { ok: true, message: "" };
}

const commencePasParFormule = (v: string) => !/^[=+\-@]/.test(v);

/** « Corriger et valider » (RG-GTA-32). `corrections` : nouvelle valeur par colonne en cause. */
export async function corrigerEtValider(
  admin: Admin, moi: Auteur, id: string, corrections: Record<string, string>, commentaire: string, motDePasse: string,
): Promise<IssueDecision> {
  if (commentaire.length > 255) return { ok: false, message: MESSAGES_INC.m12(commentaire.length) };
  const l = await lireLigne(admin, id);
  if (!l) return dejaTraitee(admin, null);
  if (l.id_collaborateur === moi.id) return { ok: false, message: MESSAGES_INC.m06 };

  const enCause = [...new Set(l.anomalies.filter((a) => a.niveau === "incoherence").map((a) => a.colonne as NomColonne))];
  const valeurs: ValeursLigne = { ...l.valeurs };
  const appliquees: { colonne: NomColonne; avant: string; apres: string }[] = [];
  for (const c of enCause) {
    let v = (corrections[c] ?? "").trim();
    if (c === "taux_temps_travail" && l.proposition_taux !== null && l.conversion_acceptee === true) v = String(l.proposition_taux); // INC-04
    const libelleCol = MESSAGES_INC.libelle(c);
    if (c === "id_manager" && v === SANS_MANAGER) v = "";
    else if (!v) return { ok: false, champ: c, message: MESSAGES_INC.m07(libelleCol) };
    if (v.length > LONGUEUR_MAX_VALEUR) return { ok: false, champ: c, message: MESSAGES_INC.m10 };
    if (!commencePasParFormule(v)) return { ok: false, champ: c, message: MESSAGES_INC.m13 };
    const liste = COLONNES_LISTES[c];
    if (liste && !liste.includes(v)) return { ok: false, champ: c, message: c === "profil_acces" ? MESSAGES_INC.m04 : MESSAGES_INC.m07(libelleCol) };
    if (c === "taux_temps_travail" || c === "salaire_brut_mensuel") {
      const n = lireDecimal(v);
      if (n === null) return { ok: false, champ: c, message: MESSAGES_INC.m10 };
      if (c === "taux_temps_travail" && !(n > 0 && n <= 1)) return { ok: false, champ: c, message: MESSAGES_INC.m08 };
      if (c === "salaire_brut_mensuel" && !(n > 0)) return { ok: false, champ: c, message: MESSAGES_INC.m09 };
    }
    appliquees.push({ colonne: c, avant: l.valeurs[c], apres: v });
    valeurs[c] = v;
  }

  // Revalidation complète par le moteur, avec l'état actuel de la base.
  const etat = await lireEtatBase(admin);
  if (valeurs.id_manager && !etat.existants.has(Number(valeurs.id_manager))) {
    return { ok: false, champ: "id_manager", message: MESSAGES_INC.m03(valeurs.id_manager) };
  }
  etat.enAttente.delete(l.id_collaborateur);
  const dateRef = dateDuJourParis();
  const r = analyserImport(versCsv(valeurs), { dateReference: dateRef, auteurId: moi.id, existants: etat.existants, enAttente: etat.enAttente });
  if (r.statut === "refuse") {
    return { ok: false, message: r.refus?.code === "M-IMP-11" ? MESSAGES_INC.m05 : r.refus?.message ?? MESSAGES_INC.m15 };
  }
  if (r.incoherences.length > 0) {
    const a = r.incoherences[0].anomalies[0];
    return { ok: false, champ: (a.colonne ?? undefined) as NomColonne | undefined, message: masquerAnomalie(a).raison };
  }
  const boucle = r.anomalies.find((a) => a.code === "M-IMP-46");
  if (boucle) return { ok: false, champ: "id_manager", message: MESSAGES_INC.m02(valeurs.id_manager, String(l.id_collaborateur)) };

  // Réservation de la ligne : une seule décision possible (double clic, deux RH_ADMIN).
  const pris = await admin.from("lignes_incoherence").delete().eq("id", id).select("id");
  if (pris.error) throw erreurService(pris.error, "écriture");
  if (!pris.data || pris.data.length === 0) return dejaTraitee(admin, l.id_collaborateur);

  const auteur = { id: moi.id, libelle: moi.libelle };
  if (r.rejets.length > 0) {
    // M-INC-14 : un contrôle de rejet automatique échoue au moment de la validation → la ligne est rejetée.
    const anomalies = r.rejets[0].anomalies;
    await admin.from("historique_rejets").insert({
      import_id: l.import_id, ligne: l.ligne, id_collaborateur: l.id_collaborateur, type: "rejet_automatique",
      details: anomalies.map(masquerAnomalie).map((a) => ({ colonne: a.colonne, valeur: a.valeur, raison: a.raison })),
      auteur_id: moi.id, auteur_libelle: moi.libelle,
    });
    return { ok: false, retourListe: true, message: MESSAGES_INC.m14(masquerAnomalie(anomalies[0]).raison) };
  }

  const fiches = [...r.creations.map(({ ligne: _l, ...c }) => c), ...r.misesAJour.map((m) => ({ ...m.apres, modifie_le: new Date().toISOString() }))];
  if (fiches.length) {
    const { error } = await admin.from("collaborateurs").upsert(fiches, { onConflict: "id_collaborateur" });
    if (error) {
      // On remet la ligne en attente : rien n'a été modifié.
      await admin.from("lignes_incoherence").insert({ ...l });
      return { ok: false, message: MESSAGES_INC.m15 };
    }
  }
  if (r.journal.length) {
    await admin.from("journal_modifications").insert(
      r.journal.map((j) => ({
        auteur_id: moi.id, auteur_libelle: moi.libelle, id_collaborateur: j.idCollaborateur, champ: j.champ,
        ancienne_valeur: j.ancienne, nouvelle_valeur: j.nouvelle, origine: "correction manuelle de l'incohérence", import_id: l.import_id,
      })),
    );
  }
  const masque = (c: NomColonne, v: string) => masquerAnomalie({ colonne: c, valeur: v, raison: "" } as Anomalie).valeur;
  await admin.from("historique_rejets").insert({
    import_id: l.import_id, ligne: l.ligne, id_collaborateur: l.id_collaborateur, type: "validee_apres_correction",
    details: l.anomalies.filter((a) => a.niveau === "incoherence").map(masquerAnomalie).map((a) => ({ colonne: a.colonne, valeur: a.valeur, raison: a.raison })),
    corrections: appliquees.map((x) => ({ colonne: x.colonne, avant: masque(x.colonne, x.avant), apres: masque(x.colonne, x.apres) })),
    auteur_id: moi.id, auteur_libelle: moi.libelle, commentaire: commentaire || null,
  });
  const bilan = await synchroniserComptes(admin, [l.id_collaborateur], motDePasse, dateRef, auteur);
  const nom = `${l.nom} ${l.prenom}`;
  return { ok: true, message: l.existant ? MESSAGES_INC.valideeMaj(l.ligne, l.id_collaborateur, nom) : MESSAGES_INC.valideeCreee(l.ligne, l.id_collaborateur, nom, bilan.crees > 0) };
}

/**
 * RG-GTA-35 (critère 3) : identifiants des collaborateurs DÉJÀ importés dont le manager est la ligne en incohérence.
 * Calculé par le serveur à partir de la base, jamais fourni par le navigateur. Identifiants seulement (pas de noms).
 */
export async function subordonnesDuManager(client: SupabaseClient, idManager: number): Promise<number[]> {
  const { data, error } = await client.from("collaborateurs").select("id_collaborateur").eq("id_manager", idManager).order("id_collaborateur");
  if (error) throw erreurService(error, "lecture");
  return (data ?? []).map((x) => Number((x as { id_collaborateur: number }).id_collaborateur));
}

/** « Rejeter la ligne » : motif obligatoire, commentaire facultatif (D-036 point 6) ; ligne effacée, trace minimale. */
export async function rejeterLigne(admin: Admin, moi: Auteur, id: string, motif: string, commentaire: string): Promise<IssueDecision> {
  if (!(MOTIFS_REJET as readonly string[]).includes(motif)) return { ok: false, message: MESSAGES_INC.m11 };
  if (commentaire.length > 255) return { ok: false, message: MESSAGES_INC.m12(commentaire.length) };
  const l = await lireLigne(admin, id);
  if (!l) return dejaTraitee(admin, null);
  if (l.id_collaborateur === moi.id) return { ok: false, message: MESSAGES_INC.m06 };
  const laisses = await subordonnesDuManager(admin, l.id_collaborateur);
  const pris = await admin.from("lignes_incoherence").delete().eq("id", id).select("id");
  if (pris.error) throw erreurService(pris.error, "écriture");
  if (!pris.data || pris.data.length === 0) return dejaTraitee(admin, l.id_collaborateur);
  const { error } = await admin.from("historique_rejets").insert({
    import_id: l.import_id, ligne: l.ligne, id_collaborateur: l.id_collaborateur, type: "rejet_manuel",
    details: [
      ...l.anomalies.filter((a) => a.niveau === "incoherence").map(masquerAnomalie).map((a) => ({ colonne: a.colonne, valeur: a.valeur, raison: a.raison })),
      // Trace du nombre de collaborateurs laissés sans manager (RG-GTA-35 pt 4) : identifiants seulement
      ...(laisses.length > 0 ? [{ colonne: "id_manager", valeur: laisses.join(", "), raison: MESSAGES_INC.traceSubordonnes(laisses.length) }] : []),
    ],
    auteur_id: moi.id, auteur_libelle: moi.libelle, motif, commentaire: commentaire || null,
  });
  if (error) {
    await admin.from("lignes_incoherence").insert({ ...l });
    return { ok: false, message: MESSAGES_INC.m15 };
  }
  return { ok: true, message: MESSAGES_INC.rejetee(l.ligne, l.id_collaborateur) };
}
