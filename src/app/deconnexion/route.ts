/**
 * Fermeture de session forcée (inactivité de 30 minutes, compte devenu inactif) puis retour à la connexion.
 * D-712 : seule la session de CE navigateur est fermée (scope « local ») ; les autres appareils du même compte restent connectés.
 * La déconnexion volontaire passe par l'action serveur seDeconnecter (formulaire POST).
 */
import { NextResponse, type NextRequest } from "next/server";
import { clientServeur } from "@/lib/supabase/serveur";
import { COOKIE_ACTIVITE, COOKIE_JETON } from "@/lib/session-constantes";

const MOTIFS = new Set(["expiree", "inactif"]);

export async function GET(request: NextRequest) {
  try {
    const supabase = await clientServeur();
    await supabase.auth.signOut({ scope: "local" });
  } catch {
    // Session déjà absente ou service indisponible : on renvoie quand même vers la connexion.
  }
  const motif = request.nextUrl.searchParams.get("motif");
  const cible = new URL("/connexion", request.url);
  if (motif && MOTIFS.has(motif)) cible.searchParams.set("motif", motif);
  const r = NextResponse.redirect(cible);
  r.cookies.delete(COOKIE_ACTIVITE);
  r.cookies.delete(COOKIE_JETON);
  return r;
}
