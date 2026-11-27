"use client";
/**
 * Filtres enregistrés pour les écrans dont les filtres vivent dans l'adresse (collaborateurs, entretiens).
 * Appliquer un filtre = aller à l'adresse correspondante ; le filtre par défaut s'applique à l'ouverture sans filtre.
 */
import { useRouter } from "next/navigation";
import FiltresEnregistres from "@/components/recrutement/FiltresEnregistres";
import type { ModuleFiltre } from "@/lib/recrutement/filtres-modules";

export default function FiltresEnregistresAdresse({ module, chemin, criteresActuels, auDemarrage }: {
  module: ModuleFiltre; chemin: string; criteresActuels: Record<string, string>; auDemarrage: boolean;
}) {
  const routeur = useRouter();
  return (
    <FiltresEnregistres
      module={module}
      criteresActuels={criteresActuels}
      auDemarrage={auDemarrage}
      onAppliquer={(c) => {
        const q = new URLSearchParams();
        for (const [k, v] of Object.entries(c)) if (typeof v === "string" && v !== "") q.set(k, v);
        const s = q.toString();
        routeur.push(s ? `${chemin}?${s}` : chemin);
      }}
    />
  );
}
