"use client";
/** E-02 : bannière « Dernier import avec rejets », fermable (D-027 Q-UX-06). La fermeture est gardée
 *  dans un cookie technique contenant seulement l'identifiant de l'import (aucune donnée personnelle, RJ-01). */
import Link from "next/link";
import { BanniereFermable } from "@/components/ui/interactifs";
import { BANNIERES } from "@/lib/libelles";
import { COOKIE_BANNIERE_FERMEE } from "@/lib/session-constantes";

export default function BanniereRejets({ importId, date, rejets }: { importId: string; date: string; rejets: number }) {
  return (
    <BanniereFermable
      statut="erreur"
      titre={BANNIERES.rejets(date, rejets)}
      libelleFermer={BANNIERES.fermer}
      libelleFermerAccessible={BANNIERES.fermerAccessible}
      onFermer={() => {
        document.cookie = `${COOKIE_BANNIERE_FERMEE}=${encodeURIComponent(importId)}; path=/; max-age=31536000; samesite=lax`;
      }}
    >
      <p>{BANNIERES.rejetsSuite}</p>
      <p><Link href={`/administration/import/rapports/${importId}`}>{BANNIERES.voirRapport}</Link></p>
    </BanniereFermable>
  );
}
