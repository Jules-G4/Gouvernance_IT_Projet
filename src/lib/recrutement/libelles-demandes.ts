// D-244 : libellés des statuts d'une demande de recrutement (sans dépendance serveur : importables par un composant client).
// D-472 (RG-REC-DEM-06) : une demande acceptée dont l'offre est pourvue (personne recrutée) s'affiche « Réalisée » ; statut calculé, jamais stocké.
export type StatutDemande = "en_attente" | "acceptee" | "refusee" | "annulee";
export type StatutDemandeAffiche = StatutDemande | "realisee";
export const LIBELLE_STATUT_DEMANDE: Record<StatutDemandeAffiche, string> = { en_attente: "En attente", acceptee: "Acceptée", refusee: "Refusée", annulee: "Annulée", realisee: "Réalisée" };
export function statutAffiche(d: { statut: StatutDemande; offreStatut: string | null }): StatutDemandeAffiche {
  return d.statut === "acceptee" && d.offreStatut === "pourvue" ? "realisee" : d.statut;
}
