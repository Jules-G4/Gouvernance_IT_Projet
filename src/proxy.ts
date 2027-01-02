/**
 * Proxy (anciennement « middleware ») exécuté sur le serveur avant chaque page :
 *  - rafraîchit la session Supabase (cookies) ;
 *  - P-01 : un visiteur non connecté est renvoyé vers la connexion, sans aucune donnée ;
 *  - D-038 / QR-16 : déconnexion automatique après 30 minutes sans action.
 * Le rôle et le statut actif ne sont PAS décidés ici : ils sont relus en base par chaque page.
 */
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { fabriquerActivite, verifierActivite } from "@/lib/activite";
import { COOKIE_ACTIVITE } from "@/lib/session-constantes";

const PUBLIQUES = ["/connexion", "/deconnexion"];

/**
 * Site carrière PUBLIC (D-121, D-122) : aucune session, aucun cookie, aucun appel à Supabase Auth. Seules les adresses « /carrieres » et « /carrieres/… »
 * sont publiques (comparaison exacte, jamais « commence par /carrieres » : « /carrieres-x » reste protégée). Tout le reste de l'application est inchangé.
 */
export const estPubliqueCarriere = (chemin: string) => chemin === "/carrieres" || chemin.startsWith("/carrieres/");

/** D-265 : page d'activation de l'accès (lien reçu par e-mail) : PUBLIQUE, la personne n'a pas encore de session. Comparaison exacte du préfixe « /activer/ ». */
export const estPubliqueActivation = (chemin: string) => chemin.startsWith("/activer/");

/** D-303 (RG-REC-136) : choix d'un créneau d'entretien par le candidat (lien reçu par e-mail) : PUBLIQUE, sans session. Préfixe exact « /creneaux/ ». */
export const estPubliqueCreneaux = (chemin: string) => chemin.startsWith("/creneaux/");

/**
 * ANO-CAR-11 (D-361) : les pages publiques du site carrière sont en lecture seule. Une écriture (POST, PUT, DELETE, PATCH) qui n'est pas un appel d'action
 * serveur (en-tête « next-action », ou formulaire multipart sans JavaScript) reçoit 405 ; le dépôt de candidature passe par une action serveur et reste possible.
 */
export function ecritureCarriereRefusee(chemin: string, methode: string, enTetes: Headers): boolean {
  if (!estPubliqueCarriere(chemin) || ["GET", "HEAD", "OPTIONS"].includes(methode)) return false;
  if (enTetes.has("next-action")) return false;
  return !(enTetes.get("content-type") ?? "").toLowerCase().startsWith("multipart/form-data");
}

export async function proxy(request: NextRequest) {
  const chemin = request.nextUrl.pathname;
  if (ecritureCarriereRefusee(chemin, request.method, request.headers)) return new NextResponse(null, { status: 405, headers: { Allow: "GET, HEAD, OPTIONS" } });
  if (estPubliqueCarriere(chemin) || estPubliqueActivation(chemin) || estPubliqueCreneaux(chemin)) return NextResponse.next();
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
  let utilisateur = "";
  try {
    const { data } = await supabase.auth.getUser();
    connecte = Boolean(data.user);
    utilisateur = data.user?.id ?? "";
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

  // Inactivité : date de la dernière demande, SIGNÉE (ANO-006). Un cookie absent, modifié ou expiré ferme la session :
  // supprimer le cookie ne permet plus de contourner les 30 minutes.
  const maintenant = Date.now();
  if (chemin !== "/deconnexion") {
    const etat = await verifierActivite(request.cookies.get(COOKIE_ACTIVITE)?.value, utilisateur, maintenant);
    if (etat !== "valide") {
      // Jamais de cookie renouvelé pour une date invalide ou expirée, même sur une page publique
      await supabase.auth.signOut({ scope: "local" });
      if (publique) {
        reponse.cookies.delete(COOKIE_ACTIVITE);
        return reponse;
      }
      const r = rediriger("/connexion?motif=expiree");
      r.cookies.delete(COOKIE_ACTIVITE);
      return r;
    }
  }

  reponse.cookies.set(COOKIE_ACTIVITE, await fabriquerActivite(maintenant, utilisateur), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return reponse;
}

export const config = {
  // Exclut les fichiers statiques, les images optimisées et la mascotte, ainsi que la tâche planifiée (api/cron/, protégée par un secret) et le flux d'agenda abonnable (api/agenda/, protégé par un secret aléatoire, D-329).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|jules/|api/cron/|api/agenda/).*)"],
};
