/**
 * Données de démonstration des filtres (D-111, RG-REC-41) : compétences de Julie ROUSSEAU et candidat FICTIF Samir TEST sur l'offre « Gestionnaire paie »
 * (manager rattaché 1094). Appelé par scripts/precharger-recrutement.ts APRÈS rec_charger_demo ; aucune migration. Idempotent : rejouer ne change rien,
 * et des compétences déjà modifiées par l'équipe ne sont jamais écrasées. Aucune donnée réelle : e-mails en @example.org.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

const COMPETENCES_JULIE_AVANT = ["Paie", "SIRH", "DSN"];
export const COMPETENCES_JULIE = ["Microsoft Excel", "Paie", "Négociation"];
export const OFFRE_SAMIR = "Gestionnaire paie";

export async function completerDemoFiltres(a: SupabaseClient): Promise<{ julie: "mise_a_jour" | "deja" | "absente"; samir: "cree" | "deja" | "impossible" }> {
  // 1. Julie ROUSSEAU : compétences du jeu de démonstration (seulement si ce sont encore celles d'origine)
  const j = await a.from("candidatures").select("id, competences").eq("email", "julie.rousseau@example.org");
  if (j.error) throw new Error("julie");
  const julie = (j.data ?? [])[0] as { id: string; competences: string[] } | undefined;
  let etatJulie: "mise_a_jour" | "deja" | "absente" = "absente";
  if (julie) {
    if (JSON.stringify(julie.competences) === JSON.stringify(COMPETENCES_JULIE_AVANT)) {
      const u = await a.from("candidatures").update({ competences: COMPETENCES_JULIE }).eq("id", julie.id);
      if (u.error) throw new Error("julie");
      etatJulie = "mise_a_jour";
    } else etatJulie = "deja";
  }

  // 2. Samir TEST (fictif) sur « Gestionnaire paie », manager 1094
  const s = await a.from("candidatures").select("id").eq("email", "samir.test@example.org");
  if (s.error) throw new Error("samir");
  if ((s.data ?? []).length > 0) return { julie: etatJulie, samir: "deja" };
  const m = await a.from("collaborateurs").select("id_collaborateur").eq("id_collaborateur", 1094);
  if (m.error) throw new Error("manager");
  if ((m.data ?? []).length === 0) return { julie: etatJulie, samir: "impossible" }; // « npm run precharger » n'a pas été lancé
  const o = await a.from("offres_emploi").select("id").eq("intitule", OFFRE_SAMIR);
  if (o.error) throw new Error("offre");
  let offreId = ((o.data ?? [])[0] as { id: string } | undefined)?.id;
  if (!offreId) {
    const c = await a.from("offres_emploi").insert({
      intitule: OFFRE_SAMIR, code_service: "RH", type_contrat: "CDI", niveau_classification: "Employé N3",
      description: "Traite la paie mensuelle d'un portefeuille de salariés et prépare les déclarations.", profil_recherche: "Première expérience en paie, rigueur, maîtrise d'Excel.",
      competences: ["Paie", "Excel"], poste_reference: "Gestionnaire paie", id_manager: 1094, statut: "publiee", date_publication: "2027-01-04", date_cloture: "2027-02-28",
      cree_le: "2027-01-04T09:00:00+01:00", cree_par: 1091,
    }).select("id").single();
    if (c.error || !c.data) throw new Error("offre");
    offreId = (c.data as { id: string }).id;
  }
  const k = await a.from("candidatures").insert({
    offre_id: offreId, nom: "TEST", prenom: "Samir", email: "samir.test@example.org", telephone: "06 39 98 00 04", source: "Autre", date_candidature: "2027-01-05",
    competences: ["Paie", "Excel"], colonne: "Nouveau", cree_le: "2027-01-05T10:00:00+01:00", cree_par: 1091,
  }).select("id").single();
  if (k.error || !k.data) throw new Error("samir");
  const h = await a.from("historique_candidature").insert({
    candidature_id: (k.data as { id: string }).id, cree_le: "2027-01-05T10:00:00+01:00", evenement: "creation", colonne_depart: null, colonne_arrivee: "Nouveau", auteur_id: 1091, auteur_libelle: "Isabelle LEFEVRE",
  });
  if (h.error) throw new Error("historique");
  return { julie: etatJulie, samir: "cree" };
}
