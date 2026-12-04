// D-244 : libellés des statuts d'une demande de recrutement (sans dépendance serveur : importables par un composant client).
export type StatutDemande = "en_attente" | "acceptee" | "refusee" | "annulee";
export const LIBELLE_STATUT_DEMANDE: Record<StatutDemande, string> = { en_attente: "En attente", acceptee: "Acceptée", refusee: "Refusée", annulee: "Annulée" };
