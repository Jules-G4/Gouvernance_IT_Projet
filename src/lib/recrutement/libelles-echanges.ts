// D-245 (M8, M7) : libellés du journal des échanges et du suivi de l'offre envoyée (sans dépendance serveur : utilisables par les composants).
export const LIBELLE_CANAL: Record<string, string> = { telephone: "Téléphone", email: "E-mail", message: "Message", autre: "Autre" };
export const LIBELLE_SENS: Record<string, string> = { sortant: "Envoyé au candidat", entrant: "Reçu du candidat" };
export const LIBELLE_REPONSE_OFFRE: Record<string, string> = { acceptee: "Offre acceptée", refusee: "Offre refusée" };
