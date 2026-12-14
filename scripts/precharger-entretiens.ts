/**
 * Pré-chargement du module Entretiens : campagnes, entretiens, objectifs et potentiels FICTIFS de démonstration.
 * À lancer APRÈS « npm run precharger » (les collaborateurs doivent exister). Idempotent.
 * Les évaluateurs sont calculés avec la MÊME règle que l'application (valideur d'absence, freelance remplacé par le RH désigné).
 * Variables attendues : SUPABASE_URL (ou NEXT_PUBLIC_SUPABASE_URL), SUPABASE_SERVICE_ROLE_KEY. Aucune valeur secrète n'est affichée.
 */
import { createClient } from "@supabase/supabase-js";
import type { PersonneAbs } from "../src/lib/absences/valideur";
import { calculerEvaluateurs } from "../src/lib/entretiens/regles";

async function principal() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !cle) {
    console.error("Secrets manquants : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY. Rien n'a été modifié.");
    process.exit(1);
  }
  const admin = createClient(url, cle, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: rows, error: e1 } = await admin
    .from("collaborateurs").select("id_collaborateur, id_manager, profil_acces, date_embauche, date_fin_contrat, code_service, type_contrat").limit(5000);
  if (e1 || !rows) {
    console.error("Erreur technique : impossible de lire les collaborateurs. Rien n'a été modifié.");
    process.exit(1);
  }
  const personnes = new Map<number, PersonneAbs>(rows.map((r) => [r.id_collaborateur, {
    id: r.id_collaborateur, idManager: r.id_manager, profil: r.profil_acces, dateEmbauche: r.date_embauche, dateFin: r.date_fin_contrat, codeService: r.code_service, typeContrat: r.type_contrat,
  }]));
  const aujourdhui = new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(new Date());
  const evaluateurs = calculerEvaluateurs(personnes, aujourdhui);
  const { data, error } = await admin.rpc("ent_charger_demo", { p_evaluateurs: evaluateurs });
  if (error || !data) {
    console.error("Erreur technique : la migration des entretiens est-elle appliquée ? Rien de secret n'est affiché.");
    process.exit(1);
  }
  if (!data.ok) {
    console.error(`Pré-chargement refusé (${data.code}) : lance d'abord « npm run precharger ».`);
    process.exit(1);
  }
  // Lot 0 (C-05, RG-ENT-31) : jeu complémentaire pour la 9-box (25 à 30 personnes hors VENTES), idempotent
  const talents = await admin.rpc("ent_charger_demo_talents", { p_evaluateurs: evaluateurs });
  if (talents.error || !talents.data) {
    console.error("Erreur technique : la migration 20261214000060 est-elle appliquée ? Les données de la 9-box ne sont pas chargées.");
  } else if (!talents.data.ok) {
    console.error(`Chargement de la 9-box refusé (${talents.data.code}).`);
  } else {
    console.log(talents.data.deja ? "Les données de démonstration de la 9-box existent déjà." : `9-box : ${talents.data.entretiens} personnes positionnées dans ${talents.data.campagnes} campagnes fictives.`);
  }
  console.log(data.deja ? "Les données de démonstration des entretiens existent déjà : rien à faire." : `Terminé : ${data.campagnes} campagnes et ${data.entretiens} entretiens fictifs créés.`);
}

principal().catch(() => {
  console.error("Erreur technique pendant le pré-chargement des entretiens.");
  process.exit(1);
});
