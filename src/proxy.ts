/**
 * Proxy (anciennement « middleware ») exécuté sur le serveur avant chaque page :
 *  - rafraîchit la session Supabase (cookies) ;
 *  - P-01 : un visiteur non connecté est renvoyé vers la connexion, sans aucune donnée ;
 *  - D-038 / QR-16 : déconnexion automatique après 30 minutes sans action.
 * Le rôle et le statut actif ne sont PAS décidés ici : ils sont relus en base par chaque page.
 */
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_ACTIVITE, DUREE_INACTIVITE_MS } from "@/lib/session-constantes";

const PUBLIQUES = ["/connexion", "/deconnexion"];

export async function proxy(request: NextRequest) {
  const chemin = request.nextUrl.pathname;
  const publique = PUBLIQUES.includes(chemin);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  let reponse = NextResponse.next({ request });
  if (!url || !cle) {
    return publique ? reponse : NextResponse.redirect(new URL("/connexion", request.url));
  }

  const supabase = createServerClient(url, cle, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (liste) => {
        liste.forEach(({ name, value }) => request.cookies.set(name, value));
        reponse = NextResponse.next({ request });
        liste.forEach(({ name, value, options }) => reponse.cookies.set(name, value, options));
      },
    },
  });

  let connecte = false;
  try {
    const { data } = await supabase.auth.getUser();
    connecte = Boolean(data.user);
  } catch {
    connecte = false;
  }

  /** Redirection qui conserve les cookies posés par Supabase (session rafraîchie ou effacée). */
  const rediriger = (vers: string) => {
    const r = NextResponse.redirect(new URL(vers, request.url));
    reponse.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  if (!connecte) {
    if (publique) return reponse;
    return rediriger("/connexion");
  }

  // Inactivité : la date de la dernière demande est gardée dans un cookie technique (sans donnée personnelle).
  const derniere = Number(request.cookies.get(COOKIE_ACTIVITE)?.value ?? "");
  const maintenant = Date.now();
  if (Number.isFinite(derniere) && derniere > 0 && maintenant - derniere > DUREE_INACTIVITE_MS && chemin !== "/deconnexion") {
    await supabase.auth.signOut();
    const r = rediriger("/connexion?motif=expiree");
    r.cookies.delete(COOKIE_ACTIVITE);
    return r;
  }

  reponse.cookies.set(COOKIE_ACTIVITE, String(maintenant), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return reponse;
}

export const config = {
  // Exclut les fichiers statiques, les images optimisées et la mascotte.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|jules/).*)"],
};
