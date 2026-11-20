/**
 * Données de démonstration de la candidature interne (D-114, RG-INT-06) : Christophe FONTAINE (1004, collaborateur actif CDI) a postulé à l'offre
 * « Gestionnaire paie » (manager rattaché 1094) avec un court message fictif. L'offre « Chargé(e) de paie » (manager 1002, son supérieur direct) reste
 * LIBRE pour jouer l'envoi en direct, avec l'avertissement de ligne. Appelé par scripts/precharger-recrutement.ts APRÈS rec_charger_demo et completerDemoFiltres ;
 * passe par la même fonction de base que l'écran (aucune règle contournée). Idempotent. Aucune donnée réelle.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

export const MESSAGE_DEMO_INTERNE = "Je souhaite évoluer vers la paie : j'ai déjà travaillé avec ce service.";

export async function completerDemoInterne(a: SupabaseClient): Promise<"cree" | "deja" | "impossible"> {
  const o = await a.from("offres_emploi").select("id").eq("intitule", "Gestionnaire paie").eq("statut", "publiee").limit(1);
  if (o.error) throw new Error("offre");
  const offre = (o.data ?? [])[0] as { id: string } | undefined;
  if (!offre) return "impossible";
  const d = await a.from("candidatures").select("id").eq("offre_id", offre.id).eq("collaborateur_id", 1004).limit(1);
  if (d.error) throw new Error("doublon");
  if ((d.data ?? []).length > 0) return "deja";
  const p = await a.from("collaborateurs").select("id_collaborateur").eq("id_collaborateur", 1004).maybeSingle();
  if (p.error) throw new Error("fiche");
  if (!p.data) return "impossible";
  const r = await a.rpc("rec_postuler_interne", { p_offre: offre.id, p_collab: 1004, p_comp: ["Recrutement", "GPEC", "Formation"], p_message: MESSAGE_DEMO_INTERNE, p_libelle: "Christophe FONTAINE" });
  if (r.error || !r.data) throw new Error("postuler");
  return r.data.ok ? "cree" : "impossible";
}
