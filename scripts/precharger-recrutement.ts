/**
 * Pré-chargement du module Recrutement (RG-REC-41) : offres et candidats FICTIFS de démonstration.
 * À lancer APRÈS « npm run precharger » (les collaborateurs 1002, 1004 et 1091 doivent exister). Idempotent.
 * Variables attendues : SUPABASE_URL (ou NEXT_PUBLIC_SUPABASE_URL), SUPABASE_SERVICE_ROLE_KEY. Aucune valeur secrète n'est affichée.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { completerDemoFiltres } from "../src/lib/recrutement/demo-filtres";
import { completerDemoInterne } from "../src/lib/recrutement/demo-interne";
import { choisirCandidats, genererPdfFictif, LIBELLE_PRECHARGEMENT, pdfAcceptable, type CarteCv } from "./cv-demo";

const BUCKET = "cv-candidats";

/** Étape CV fictifs (idempotente). Renvoie false si une erreur empêche de la terminer ; n'affiche jamais de secret. */
async function chargerCvDemo(admin: SupabaseClient): Promise<boolean> {
  const b = await admin.storage.getBucket(BUCKET);
  if (b.error || !b.data) {
    console.error("CV fictifs non chargés : bucket cv-candidats introuvable : le créer dans Supabase › Storage, privé. Les étapes précédentes restent valables.");
    return false;
  }
  const lu = await admin.from("candidatures").select("id, offre_id, nom, prenom, colonne, cv_type").in("nom", ["MARCHAND", "BENALI", "ROUSSEAU", "LEROY"]).like("email", "%@example.org");
  if (lu.error) {
    console.error("CV fictifs non chargés : lecture des candidats impossible.");
    return false;
  }
  const choix = choisirCandidats((lu.data ?? []) as CarteCv[]);
  let ok = true;
  for (const n of choix.introuvables) console.warn(`CV fictif ignoré : candidat ${n} introuvable (pré-chargement du recrutement incomplet).`);
  for (const c of choix.dejaCv) console.log(`CV déjà présent pour ${c.prenom} ${c.nom} : rien à faire.`);
  for (const c of choix.fermees) console.warn(`CV fictif non ajouté pour ${c.prenom} ${c.nom} : carte « ${c.colonne} » fermée, la règle du recrutement refuse toute modification (REC_CARTE_FERMEE).`);
  for (const c of choix.aTraiter) {
    const octets = genererPdfFictif(c.prenom, c.nom);
    if (!pdfAcceptable(octets)) { console.error(`CV fictif invalide pour ${c.prenom} ${c.nom} : abandon de cette carte.`); ok = false; continue; }
    const chemin = `${c.offre_id}/${crypto.randomUUID()}.pdf`;
    const up = await admin.storage.from(BUCKET).upload(chemin, octets, { contentType: "application/pdf", upsert: false });
    if (up.error) { console.error(`CV fictif non envoyé pour ${c.prenom} ${c.nom} (stockage).`); ok = false; continue; }
    const nomFichier = `CV fictif ${c.prenom} ${c.nom}.pdf`;
    let enregistre = false;
    try {
      const r = await admin.rpc("rec_definir_cv", { p_carte: c.id, p_type: "pdf", p_chemin: chemin, p_nom: nomFichier, p_lien: null, p_auteur: null, p_libelle: LIBELLE_PRECHARGEMENT });
      enregistre = !r.error && !!r.data?.ok;
      if (!enregistre) console.error(`CV fictif non enregistré pour ${c.prenom} ${c.nom}${r.data?.code ? ` (${r.data.code})` : ""}.`);
    } catch {
      console.error(`CV fictif non enregistré pour ${c.prenom} ${c.nom} (erreur technique).`);
    }
    if (!enregistre) {
      await admin.storage.from(BUCKET).remove([chemin]); // pas de fichier orphelin
      ok = false;
    } else console.log(`CV fictif ajouté pour ${c.prenom} ${c.nom}.`);
  }
  return ok;
}

async function principal() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !cle) {
    console.error("Secrets manquants : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Rien n'a été modifié.");
    process.exit(1);
  }
  const admin = createClient(url, cle, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await admin.rpc("rec_charger_demo");
  if (error || !data) {
    console.error("Erreur technique : la migration du recrutement est-elle appliquée ? Rien de secret n'est affiché.");
    process.exit(1);
  }
  if (!data.ok) {
    console.error(`Pré-chargement refusé (${data.code}) : lance d'abord « npm run precharger ».`);
    process.exit(1);
  }
  console.log(data.deja ? "Les données de démonstration du recrutement existent déjà : rien à faire." : `Terminé : ${data.offres} offres et ${data.candidats} candidats fictifs créés.`);
  const cvOk = await chargerCvDemo(admin); // les compléments d'Elsa ci-dessous sont faits même si l'étape CV échoue
  // Filtres (D-111) : compétences de Julie ROUSSEAU et candidat fictif Samir TEST sur « Gestionnaire paie » (manager 1094). Idempotent.
  const f = await completerDemoFiltres(admin);
  console.log(`Démonstration des filtres : Julie ROUSSEAU ${f.julie === "mise_a_jour" ? "mise à jour" : f.julie === "deja" ? "déjà à jour" : "absente"} ; Samir TEST ${f.samir === "cree" ? "créé" : f.samir === "deja" ? "déjà présent" : "non créé (lance d'abord « npm run precharger »)"}.`);
  // Candidature interne (D-114) : 1004 a postulé à « Gestionnaire paie » ; « Chargé(e) de paie » reste libre pour l'envoi en direct. Idempotent.
  const i = await completerDemoInterne(admin);
  console.log(`Démonstration de la candidature interne : ${i === "cree" ? "candidature de 1004 créée sur « Gestionnaire paie »" : i === "deja" ? "déjà présente" : "non créée (offre « Gestionnaire paie » publiée ou collaborateur 1004 absents)"}.`);
  if (!cvOk) process.exit(1);
}

principal().catch(() => {
  console.error("Erreur technique pendant le pré-chargement du recrutement.");
  process.exit(1);
});
