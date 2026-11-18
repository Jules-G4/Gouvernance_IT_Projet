/**
 * E-13 Badges et mentions liés à l'import (§12) — prêts pour la liste et la fiche collaborateur.
 * Toujours du texte (jamais une simple couleur), entiers sur téléphone.
 */
import { Badge, BadgeInactif } from "@/components/ui/base";
import { dateCourte } from "@/lib/format";
import { BADGES } from "@/lib/libelles";

/** « ○ Inactif » (RH_ADMIN uniquement), avec le détail en infobulle et pour les lecteurs d'écran. */
export function BadgeStatutCollaborateur({ motif, date }: { motif: "echu" | "a_venir"; date: string }) {
  const detail = motif === "echu" ? BADGES.inactifEchu(dateCourte(date)) : BADGES.inactifAVenir(dateCourte(date));
  return (
    <span title={detail}>
      <BadgeInactif />
      <span className="sr-only"> — {detail}</span>
    </span>
  );
}

/** Solde CP ou RTT : « Non applicable (freelance / stagiaire) » ou valeur avec « (négatif) » écrit (D-008, D-017, D-021). */
export function MentionSolde({ valeur, typeContrat }: { valeur: number | null; typeContrat: string }) {
  if (typeContrat === "Freelance") return <span className="texte-2">{BADGES.naFreelance}</span>;
  if (typeContrat === "Stage") return <span className="texte-2">{BADGES.naStagiaire}</span>;
  if (valeur === null) return <span className="texte-2">—</span>;
  const texte = `${valeur < 0 ? "−" : ""}${Math.abs(valeur).toFixed(1).replace(".", ",")} j`;
  return valeur < 0 ? (
    <span>
      {texte} <Badge statut="attention">{BADGES.negatif}</Badge>
    </span>
  ) : (
    <span>{texte}</span>
  );
}
