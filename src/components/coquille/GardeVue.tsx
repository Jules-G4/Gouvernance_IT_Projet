"use client";
/**
 * Garde de cohérence de la vue (RG-GTA-98) : la vue active est enregistrée par personne sur le serveur ; si un autre onglet ou appareil la change,
 * la barre latérale de cet onglet reste sur l'ancienne vue alors que les pages, elles, suivent la nouvelle (mélange RH / collaborateur).
 * Au retour sur l'onglet, la vue est relue sur le serveur ; en cas d'écart, rechargement complet (même geste que le changement de vue).
 */
import { useEffect } from "react";
import { actionVueCourante } from "@/app/(app)/collaborateurs/actions";
import type { Vue } from "@/lib/collaborateurs/acces";

export default function GardeVue({ vue }: { vue: Vue }) {
  useEffect(() => {
    let enCours = false;
    const verifier = async () => {
      if (enCours || document.visibilityState !== "visible") return;
      enCours = true;
      try {
        const v = await actionVueCourante();
        if (v && v !== vue) window.location.reload();
      } catch { /* hors ligne : on réessaiera au prochain retour sur l'onglet */ }
      enCours = false;
    };
    window.addEventListener("focus", verifier);
    document.addEventListener("visibilitychange", verifier);
    return () => { window.removeEventListener("focus", verifier); document.removeEventListener("visibilitychange", verifier); };
  }, [vue]);
  return null;
}
