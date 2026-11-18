"use client";
/**
 * Registre des formulaires modifiés mais non enregistrés (RG-GTA-97 point 5, maquette C-41 a).
 * Chaque formulaire important déclare son état avec `useFormulaireModifie` ; le sélecteur de vue consulte ce registre
 * AVANT de changer de vue et prévient la personne que ses modifications seraient perdues. Rien n'est conservé :
 * le registre ne vit que dans la page ouverte.
 */
import { useEffect, useId } from "react";

const modifies = new Map<string, string>();

export function formulairesModifies(): string[] {
  return [...new Set(modifies.values())];
}

export function declarerFormulaire(id: string, nom: string, modifie: boolean): void {
  if (modifie) modifies.set(id, nom);
  else modifies.delete(id);
}

/** À appeler dans un formulaire : `modifie` = la personne a saisi quelque chose qui n'est pas enregistré. */
export function useFormulaireModifie(nom: string, modifie: boolean): void {
  const id = useId();
  useEffect(() => {
    declarerFormulaire(id, nom, modifie);
    return () => declarerFormulaire(id, nom, false);
  }, [id, nom, modifie]);
  // Fermeture de l'onglet ou rechargement : message natif du navigateur (non personnalisable)
  useEffect(() => {
    if (!modifie) return;
    const avant = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", avant);
    return () => window.removeEventListener("beforeunload", avant);
  }, [modifie]);
}
