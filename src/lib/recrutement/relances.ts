/**
 * D-325 (RG-ONB-REL-01 à 03) : relances J-7, J-3 et J-1 des pièces manquantes (tâche planifiée, sans session). SERVEUR UNIQUEMENT.
 * Sans la clé courriel, les messages vont dans la boîte de démonstration (même mécanisme que les accès) : l'envoi réel s'active avec COURRIEL_API_CLE.
 * Sans la migration 34 (table des relances), rien n'est envoyé : on ne peut pas garantir une seule relance par jalon.
 */
import { ajouterJours } from "@/lib/absences/calendrier";
import { adminServeur } from "@/lib/supabase/admin";
import { admin } from "./contexte";
import { courrielRelance, elementsManquants, jalonDuJour, JALONS_RELANCE } from "./relances-regles";
import { piecesObligatoires, type TypeJustificatif } from "./arrivee-regles";
import { envoyerCourriels } from "./courriel";

const base = () => (process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://gouvernance-it-projet.vercel.app")).replace(/\/$/, "");

export async function relancerPieces(dateRef: string): Promise<{ envoyees: number; ignorees: number; echecs: number }> {
  const a = adminServeur() ?? admin();
  const dates = JALONS_RELANCE.map((j) => ajouterJours(dateRef, j));
  const ob = await a.from("onboardings").select("id, candidature_id, date_arrivee, dossier_statut, acces_envoye_le, infos_confirmees_le, sejour_concerne, id_collaborateur").in("date_arrivee", dates).limit(200);
  if (ob.error) throw new Error("onboardings");
  let envoyees = 0, ignorees = 0, echecs = 0;
  for (const o of ob.data ?? []) {
    const jalon = jalonDuJour(o.date_arrivee as string, dateRef);
    if (!jalon || o.dossier_statut !== "non_transmis" || !o.acces_envoye_le || o.id_collaborateur === null) { ignorees++; continue; }
    const deja = await a.from("rec_relances_pieces").select("jalon").eq("onboarding_id", o.id).eq("jalon", jalon).maybeSingle();
    if (deja.error) { ignorees++; continue; } // migration 34 pas appliquée
    if (deja.data) { ignorees++; continue; }
    const [j, c] = await Promise.all([
      a.from("onboarding_justificatifs").select("type, statut").eq("onboarding_id", o.id).limit(10),
      a.from("candidatures").select("email, prenom").eq("id", o.candidature_id).single(),
    ]);
    if (j.error || c.error || !c.data?.email) { echecs++; continue; }
    const manquants = elementsManquants({ obligatoires: piecesObligatoires(o.sejour_concerne === true), presents: (j.data ?? []).filter((x) => x.statut !== "refusee").map((x) => x.type as TypeJustificatif), infosConfirmees: o.infos_confirmees_le !== null });
    if (manquants.length === 0) { ignorees++; continue; }
    const m = courrielRelance({ prenom: c.data.prenom as string, manquants, jalon, lien: `${base()}/mon-arrivee` });
    if (!(await envoyerCourriels(o.id as string, [{ destinataire: c.data.email as string, ...m }]))) { echecs++; continue; }
    const ins = await a.from("rec_relances_pieces").insert({ onboarding_id: o.id, jalon });
    if (ins.error) { echecs++; continue; }
    envoyees++;
  }
  return { envoyees, ignorees, echecs };
}
