/**
 * Carte « Talent » de la fiche collaborateur (D-090) : statut global, campagne en cours, dernier entretien.
 * Aucun potentiel, aucune 9-box, aucune note, aucun texte libre. Composant d'affichage seulement : le serveur a déjà contrôlé le périmètre.
 */
import { Badge, Carte, Definitions } from "@/components/ui/base";
import type { CarteTalent as Donnees } from "@/lib/entretiens/carte-talent";
import { dateFr } from "@/lib/entretiens/regles";

const BADGE = { en_retard: "attention", en_cours: "info", rien_en_cours: "neutre", aucun: "neutre" } as const;

export default function CarteTalent({ carte, className }: { carte: Donnees; className?: string }) {
  const elements = [
    { cle: "campagne", terme: "Campagne en cours", valeur: carte.campagneEnCours ? <>{carte.campagneEnCours.nom} ({carte.campagneEnCours.type}) · clôture le {dateFr(carte.campagneEnCours.dateCloture)}{carte.campagneEnCours.enRetard ? " · en retard" : ""}</> : "Aucune" },
    { cle: "dernier", terme: "Dernier entretien", valeur: carte.dernier ? <>{carte.dernier.campagne} · {carte.dernier.statutLibelle} · {carte.dernier.dateLibelle} {dateFr(carte.dernier.date)}</> : "Aucun entretien signé" },
  ];
  return (
    <Carte className={className} aria-labelledby="bloc-talent">
      <h2 id="bloc-talent">Talent</h2>
      <p><Badge statut={BADGE[carte.statutGlobal]}>{carte.statutGlobalLibelle}</Badge></p>
      <Definitions elements={elements} />
    </Carte>
  );
}
