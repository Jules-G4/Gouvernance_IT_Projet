"use server";
/**
 * Paramètres du site (D-166) : enregistre les préférences d'affichage dans un cookie. Seules les valeurs d'une liste fermée sont retenues ;
 * le navigateur n'envoie que des choix. Aucune donnée personnelle.
 */
import { cookies } from "next/headers";
import { COOKIE_PREFERENCES, lirePreferences, type Preferences } from "@/lib/preferences";

export async function actionEnregistrerPreferences(choix: unknown): Promise<{ statut: "ok"; preferences: Preferences }> {
  const p = lirePreferences(choix);
  (await cookies()).set(COOKIE_PREFERENCES, JSON.stringify(p), { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", secure: true });
  return { statut: "ok", preferences: p };
}
