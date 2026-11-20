/**
 * Accueil : notifications et relances du module Entretiens (RG-ENT-09, 12, 15). Nombres seulement, aucun contenu d'entretien ni potentiel.
 * Calculé sur le serveur selon la vue active ; rien à afficher = rien (le composant ne casse jamais l'accueil).
 */
import { Banniere, LienBouton } from "@/components/ui/base";
import { contexteRec } from "@/lib/entretiens/contexte";
import { resumeAccueilEntretiens } from "@/lib/entretiens/tableaux";

export default async function AccueilEntretiens() {
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return null;
    const r = await resumeAccueilEntretiens(c.ctx);
    if (!r.aLire && !r.aTraiter && !r.objectifsEnRetard && !r.relance) return null;
    const onglet = (o: string) => (c.ctx.estRh || c.ctx.vue === "manager" ? `/entretiens?onglet=${o}` : "/entretiens");
    return (
      <>
        {r.aLire > 0 && (
          <Banniere statut="info" titre="Ton entretien est prêt à lire" action={<LienBouton href={onglet("mes")} compact>Lire mon entretien</LienBouton>} />
        )}
        {r.aTraiter > 0 && (
          <Banniere
            statut={r.enRetard > 0 ? "attention" : "info"}
            titre={`Entretiens à traiter : ${r.aTraiter}${r.enRetard > 0 ? ` (dont ${r.enRetard} en retard)` : ""}`}
            action={<LienBouton href={onglet("a_realiser")} compact>Voir les entretiens</LienBouton>}
          />
        )}
        {r.relance > 0 && (
          <Banniere statut="attention" titre={`Le service RH te relance : ${r.relance} entretien${r.relance > 1 ? "s" : ""} en retard`} action={<LienBouton href={onglet("a_realiser")} compact>Voir les entretiens</LienBouton>} />
        )}
        {r.objectifsEnRetard > 0 && (
          <Banniere statut="attention" titre={`Objectifs en retard : ${r.objectifsEnRetard}`} action={<LienBouton href={onglet("mes")} compact>Mettre à jour</LienBouton>} />
        )}
      </>
    );
  } catch {
    return null;
  }
}
