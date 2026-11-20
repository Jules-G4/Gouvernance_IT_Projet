"use client";
/**
 * Ligne « Le dernier import a rejeté N lignes » (RG-GTA-137) : ouvrir le rapport vaut fermeture, comme l'ancien bouton « Fermer »
 * de BanniereRejets. On repose le même cookie technique (identifiant de l'import seulement, aucune donnée personnelle) :
 * la ligne ne revient qu'après un nouvel import.
 */
import { LienBouton } from "@/components/ui/base";
import { COOKIE_BANNIERE_FERMEE } from "@/lib/session-constantes";

export default function LienFermeRejets({ importId, href, children }: { importId: string; href: string; children: React.ReactNode }) {
  return (
    <LienBouton
      href={href}
      variante="secondaire"
      compact
      onClick={() => {
        document.cookie = `${COOKIE_BANNIERE_FERMEE}=${encodeURIComponent(importId)}; path=/; max-age=31536000; samesite=lax`;
      }}
    >
      {children}
    </LienBouton>
  );
}
