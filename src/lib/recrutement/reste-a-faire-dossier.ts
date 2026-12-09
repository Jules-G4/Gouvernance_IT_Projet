/**
 * D-358 (RG-REC-114 inchangée, présentation seule) : « reste à faire » du dossier d'arrivée côté RH, calculé à partir de l'état déjà relu
 * par le serveur. Aucune règle nouvelle : il ne fait que nommer l'étape suivante selon l'état existant.
 */
export interface EtatDossierPourReste {
  statut: "non_transmis" | "transmis" | "dpae_faite";
  accesEnvoyeLe: string | null;
  infosConfirmees: boolean;
  pieces: { libelle: string; present: boolean }[];
}

export function resteAFaireDossier(d: EtatDossierPourReste): string[] {
  if (d.statut === "dpae_faite") return [];
  if (d.statut === "transmis") return ["Vérifier les pièces, puis enregistrer la DPAE"];
  const r: string[] = [];
  if (!d.accesEnvoyeLe) r.push("Envoyer l'accès à la personne");
  if (!d.infosConfirmees) r.push("La personne doit confirmer ses informations");
  const manquantes = d.pieces.filter((p) => !p.present).map((p) => p.libelle);
  if (manquantes.length > 0) r.push(`Pièces à recevoir : ${manquantes.join(", ")}`);
  r.push("La personne transmet son dossier, puis enregistrer la DPAE");
  return r;
}
