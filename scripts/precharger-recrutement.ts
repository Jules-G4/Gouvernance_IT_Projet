/**
 * Pré-chargement du module Recrutement (RG-REC-41) : offres et candidats FICTIFS de démonstration.
 * À lancer APRÈS « npm run precharger » (les collaborateurs 1002, 1004 et 1091 doivent exister). Idempotent.
 * Variables attendues : SUPABASE_URL (ou NEXT_PUBLIC_SUPABASE_URL), SUPABASE_SERVICE_ROLE_KEY. Aucune valeur secrète n'est affichée.
 */
import { createClient } from "@supabase/supabase-js";
import { completerDemoFiltres } from "../src/lib/recrutement/demo-filtres";
import { completerDemoInterne } from "../src/lib/recrutement/demo-interne";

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
  // Filtres (D-111) : compétences de Julie ROUSSEAU et candidat fictif Samir TEST sur « Gestionnaire paie » (manager 1094). Idempotent.
  const f = await completerDemoFiltres(admin);
  console.log(`Démonstration des filtres : Julie ROUSSEAU ${f.julie === "mise_a_jour" ? "mise à jour" : f.julie === "deja" ? "déjà à jour" : "absente"} ; Samir TEST ${f.samir === "cree" ? "créé" : f.samir === "deja" ? "déjà présent" : "non créé (lance d'abord « npm run precharger »)"}.`);
  // Candidature interne (D-114) : 1004 a postulé à « Gestionnaire paie » ; « Chargé(e) de paie » reste libre pour l'envoi en direct. Idempotent.
  const i = await completerDemoInterne(admin);
  console.log(`Démonstration de la candidature interne : ${i === "cree" ? "candidature de 1004 créée sur « Gestionnaire paie »" : i === "deja" ? "déjà présente" : "non créée (offre « Gestionnaire paie » publiée ou collaborateur 1004 absents)"}.`);
}

principal().catch(() => {
  console.error("Erreur technique pendant le pré-chargement du recrutement.");
  process.exit(1);
});
