/**
 * Pré-chargement initial (D-050, I-09, CDC §15.2) : importe docs/donnees/collaborateurs.csv avec le
 * moteur d'import (mêmes règles, même rapport, même historique) et crée les comptes de connexion des
 * collaborateurs actifs avec le mot de passe de démonstration.
 * Idempotent : relancé, il fait un réimport (fiches mises à jour par identifiant, soldes jamais écrasés,
 * D-015) et ne crée aucun compte en double.
 * Variables attendues (secrets du dépôt GitHub) : SUPABASE_URL (ou NEXT_PUBLIC_SUPABASE_URL),
 * SUPABASE_SERVICE_ROLE_KEY, DEMO_PASSWORD. Aucune valeur secrète n'est jamais affichée.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { AUTEUR_PRECHARGEMENT } from "@/lib/import/constantes";
import { enregistrerImport } from "@/lib/import/persistance";

async function principal() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const motDePasse = process.env.DEMO_PASSWORD;
  const manquantes = [
    !url && "SUPABASE_URL",
    !cle && "SUPABASE_SERVICE_ROLE_KEY",
    !motDePasse && "DEMO_PASSWORD",
  ].filter(Boolean);
  if (manquantes.length) {
    console.error(`Secrets manquants : ${manquantes.join(", ")}. Rien n'a été modifié.`);
    process.exit(1);
  }
  const fichier = path.resolve(__dirname, "..", "docs", "donnees", "collaborateurs.csv");
  const octets = new Uint8Array(readFileSync(fichier));
  const admin = createClient(url!, cle!, { auth: { persistSession: false, autoRefreshToken: false } });

  console.log("Pré-chargement de collaborateurs.csv…");
  const issue = await enregistrerImport(admin, {
    octets,
    nomFichier: "collaborateurs.csv",
    auteurId: null,
    auteurLibelle: AUTEUR_PRECHARGEMENT,
    motDePasse: motDePasse!,
  });

  if (issue.statut === "occupe") {
    console.error("Un import est déjà en cours dans l'application. Relancez dans quelques instants.");
    process.exit(1);
  }
  if (issue.statut === "interrompu") {
    console.error("Import interrompu (erreur technique). Consultez l'historique des imports, puis relancez.");
    process.exit(1);
  }
  if (issue.statut === "refuse") {
    console.error(`Import refusé : ${issue.message}`);
    process.exit(1);
  }
  // Compteurs seulement : aucune donnée personnelle dans les journaux (P-10).
  const c = issue.resultat.compteurs;
  console.log(`Terminé. Lignes lues : ${c.lues} · importées : ${c.importees} (créées ${c.creees}, mises à jour ${c.misesAJour}, sans changement ${c.sansChangement}) · actifs ${c.actives}, inactifs ${c.inactives}`);
  console.log(`Rejetées : ${c.rejetees} · en incohérence : ${c.incoherences} · avertissements : ${c.avertissements} sur ${c.lignesAvecAvertissement} lignes`);
  console.log(`Comptes : ${issue.comptes.crees} créés, ${issue.comptes.relies} rattachés, ${issue.comptes.desactives} désactivés, ${issue.comptes.reactives} réactivés.`);
}

principal().catch(() => {
  console.error("Erreur technique pendant le pré-chargement. Rien de secret n'est affiché ; relancez ou consultez l'historique des imports.");
  process.exit(1);
});
