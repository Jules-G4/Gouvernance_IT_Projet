/**
 * Site carrière PUBLIC (D-121, D-122). Hors du groupe connecté : aucune session, aucun rôle, aucun cookie. Toutes les pages sont calculées à chaque demande
 * (l'état d'une offre change à tout moment ; la configuration est lue à l'exécution). Production : indexation autorisée ; démonstration : jamais (QRC-20).
 */
import type { Metadata } from "next";
import { configCarriere } from "@/lib/carriere/config";
import Cadre from "@/components/carriere/Cadre";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const c = configCarriere();
  return {
    title: { default: c.nomOrganisation ? `Carrières · ${c.nomOrganisation}` : "Carrières", template: c.nomOrganisation ? `%s · ${c.nomOrganisation}` : "%s" },
    description: "Offres d'emploi ouvertes.",
    robots: c.demo ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default function LayoutCarrieres({ children }: { children: React.ReactNode }) {
  return <Cadre>{children}</Cadre>;
}

// D-662 : l'analyse du CV par IA (tâche de fond après la réponse, ou relance manuelle) peut durer jusqu'à une minute.
export const maxDuration = 60;
