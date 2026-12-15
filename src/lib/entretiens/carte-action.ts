/**
 * Carte d'action de « Mes entretiens » (C-15, RG-ENT-63) : calcul PUR. Pour la personne évaluée, l'entretien à traiter en premier (clôture la plus proche),
 * la phrase d'action et la date limite. Jamais de contenu d'entretien. Aucun entretien ouvert : pas de carte.
 */
export interface LigneCarte { id: string; campagne: string; statut: string; dateCloture?: string; enRetard: boolean; prochaineEtape: string | null; planification?: string; evalue?: string }
export interface CarteAction { id: string; titre: string; phrase: string; dateLimite: string | null; enRetard: boolean; bouton: string }

export function carteAction(lignes: LigneCarte[]): CarteAction | null {
  const ouverts = lignes.filter((l) => l.statut === "brouillon" || l.statut === "en_cours" || l.statut === "soumis");
  if (ouverts.length === 0) return null;
  const l = [...ouverts].sort((a, b) => (a.dateCloture ?? "9999").localeCompare(b.dateCloture ?? "9999") || a.campagne.localeCompare(b.campagne, "fr"))[0];
  const phrase = l.statut === "soumis" ? "Ton entretien est prêt à lire : lis-le, ajoute si tu veux un commentaire, puis coche « Vu et pris connaissance »."
    : "Remplis ton bilan et tes souhaits avant l'entretien : ton manager complète ensuite sa partie.";
  return { id: l.id, titre: l.campagne, phrase, dateLimite: l.dateCloture ?? null, enRetard: l.enRetard, bouton: l.statut === "soumis" ? "Lire mon entretien" : "Préparer mon entretien" };
}

/** RG-ENT-71 : carte « Choisis ton créneau » (personne évaluée) : un entretien ouvert dont des créneaux sont proposés et non encore acceptés. */
export function carteCreneauEvalue(lignes: LigneCarte[]): { id: string; titre: string; phrase: string; bouton: string } | null {
  const l = lignes.find((x) => (x.statut === "brouillon" || x.statut === "en_cours") && (x.planification === "propose" || x.planification === "reprogramme"));
  if (!l) return null;
  return { id: l.id, titre: "Choisis ton créneau", phrase: l.planification === "reprogramme" ? "Ton manager a reprogrammé ton entretien : accepte un des nouveaux créneaux." : "Ton manager te propose des créneaux pour ton entretien : accepte celui qui te convient.", bouton: "Voir les créneaux" };
}

/** RG-ENT-71 : carte « Créneau refusé » (évaluateur) : les entretiens ouverts dont la personne évaluée a répondu « Aucun ne me convient ». */
export function carteCreneauRefuse(lignes: LigneCarte[]): { id: string; titre: string; phrase: string; bouton: string } | null {
  const l = lignes.filter((x) => (x.statut === "brouillon" || x.statut === "en_cours") && x.planification === "refuse");
  if (l.length === 0) return null;
  return { id: l[0].id, titre: "Créneau refusé : propose d'autres dates", phrase: l.length === 1 ? `${l[0].evalue ?? "La personne évaluée"} n'a pas pu retenir les créneaux proposés.` : `${l.length} personnes évaluées n'ont pas pu retenir les créneaux proposés.`, bouton: "Proposer d'autres dates" };
}
