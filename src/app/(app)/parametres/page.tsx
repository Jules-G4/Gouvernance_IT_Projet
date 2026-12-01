/**
 * Paramètres du site (D-166, RG-PAR-01 à 04), à côté de « Se déconnecter » : langue, taille du texte, animations. Accessible à toute personne connectée.
 */
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Carte } from "@/components/ui/base";
import { COOKIE_PREFERENCES, lirePreferences } from "@/lib/preferences";
import { lireSession } from "@/lib/session";
import s from "@/components/pages/pages.module.css";
import FormulaireParametres from "./FormulaireParametres";

export const metadata: Metadata = { title: "Paramètres" };

export default async function Parametres() {
  const session = await lireSession();
  if (session.etat !== "actif") return null;
  const prefs = lirePreferences((await cookies()).get(COOKIE_PREFERENCES)?.value);
  return (
    <>
      <div className={s.entete}><h1>Paramètres</h1></div>
      <Carte>
        <FormulaireParametres initiales={prefs} />
      </Carte>
    </>
  );
}
