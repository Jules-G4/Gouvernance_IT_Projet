// D-351 : « Prochaine étape » en tête de fiche candidat : une phrase d'aide selon l'étape (calcul pur, aucune règle métier nouvelle, rien n'est décidé à la place de la personne).
import type { Colonne } from "./regles";

/** Phrase d'aide pour la personne qui lit la fiche ; null quand il n'y a plus rien à faire (Refusé, Intégré). */
export function prochaineEtape(colonne: Colonne, o: { rh: boolean; entretienAVenir: boolean; entretienRealiseSansGrille: boolean }): string | null {
  switch (colonne) {
    case "Nouveau": return "Lis le profil, puis présélectionne ou refuse la candidature.";
    case "Présélectionné": return o.rh ? "Planifie un entretien, ou demande l'approbation du salaire si tu veux faire une offre." : "Le service RH planifie l'entretien.";
    case "Entretien planifié":
      if (o.entretienRealiseSansGrille) return "L'entretien a eu lieu : remplis la grille d'entretien avec ton avis.";
      return o.entretienAVenir ? "Prépare l'entretien avec la grille ; après l'entretien, remplis-la avec ton avis." : "Planifie l'entretien ou remplis la grille.";
    case "Offre envoyée": return o.rh ? "Suis la réponse du candidat ; s'il accepte, intègre-le avec sa date d'arrivée." : "Le service RH suit la réponse du candidat.";
    default: return null;
  }
}
