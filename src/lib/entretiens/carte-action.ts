/**
 * Carte d'action de « Mes entretiens » (C-15, RG-ENT-63) : calcul PUR. Pour la personne évaluée, l'entretien à traiter en premier (clôture la plus proche),
 * la phrase d'action et la date limite. Jamais de contenu d'entretien. Aucun entretien ouvert : pas de carte.
 */
export interface LigneCarte { id: string; campagne: string; statut: string; dateCloture?: string; enRetard: boolean; prochaineEtape: string | null }
export interface CarteAction { id: string; titre: string; phrase: string; dateLimite: string | null; enRetard: boolean; bouton: string }

export function carteAction(lignes: LigneCarte[]): CarteAction | null {
  const ouverts = lignes.filter((l) => l.statut === "brouillon" || l.statut === "en_cours" || l.statut === "soumis");
  if (ouverts.length === 0) return null;
  const l = [...ouverts].sort((a, b) => (a.dateCloture ?? "9999").localeCompare(b.dateCloture ?? "9999") || a.campagne.localeCompare(b.campagne, "fr"))[0];
  const phrase = l.statut === "soumis" ? "Ton entretien est prêt à lire : lis-le, ajoute si tu veux un commentaire, puis coche « Vu et pris connaissance »."
    : "Remplis ton bilan et tes souhaits avant l'entretien : ton manager complète ensuite sa partie.";
  return { id: l.id, titre: l.campagne, phrase, dateLimite: l.dateCloture ?? null, enRetard: l.enRetard, bouton: l.statut === "soumis" ? "Lire mon entretien" : "Préparer mon entretien" };
}
