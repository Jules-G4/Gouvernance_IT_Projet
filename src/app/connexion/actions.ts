"use server";
/**
 * Connexion (E-01, RG-GTA-29) et déconnexion volontaire.
 * - Mot de passe vérifié par Supabase Auth (stocké haché).
 * - Après vérification, le statut actif est relu en base : inactif → session refusée et fermée (D-024).
 * - E-mail inconnu ou mot de passe faux : un seul et même message (ne pas révéler qu'un e-mail existe).
 * - SEC-05 (D-464) : nombre de tentatives limité par e-mail et par adresse (compteurs HACHÉS), avant toute vérification du mot de passe.
 */
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { CONNEXION } from "@/lib/libelles";
import { fabriquerActivite } from "@/lib/activite";
import { COOKIE_ACTIVITE, COOKIE_JETON } from "@/lib/session-constantes";
import { estFuturCollaborateur } from "@/lib/recrutement/arrivee";
import { clientServeur } from "@/lib/supabase/serveur";
import { adminServeur } from "@/lib/supabase/admin";
import { cleLimiteConnexion, tentativeAutorisee, type ConsommateurDebit } from "@/lib/limite-connexion";

export interface EtatConnexion {
  email: string;
  erreurGlobale: string | null;
  erreurEmail: string | null;
  erreurMotDePasse: string | null;
}

async function adresseVisiteur(): Promise<string> {
  const h = await headers();
  // Sur Vercel, ces en-têtes sont posés par la plateforme (le navigateur ne peut pas les imposer).
  return (h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "").trim();
}

/** Compteur de débit en base (fonction consommer_debit_tranche, clé de service) ; null si la base de service est indisponible → repli en mémoire. */
async function consommateur(): Promise<ConsommateurDebit | null> {
  const a = adminServeur();
  if (!a) return null;
  return async (cle, max, secondes) => {
    const r = await a.rpc("consommer_debit_tranche", { p_cle: cle, p_max: max, p_secondes: secondes });
    if (r.error || typeof r.data !== "boolean") throw new Error("compteur indisponible");
    return r.data;
  };
}

export async function seConnecter(_precedent: EtatConnexion, donnees: FormData): Promise<EtatConnexion> {
  // RG-GTA-13 : l'e-mail est comparé en minuscules.
  const email = String(donnees.get("email") ?? "").trim().toLowerCase();
  const motDePasse = String(donnees.get("motDePasse") ?? "");
  const etat: EtatConnexion = { email, erreurGlobale: null, erreurEmail: null, erreurMotDePasse: null };
  if (!email) etat.erreurEmail = CONNEXION.erreurEmailVide;
  if (!motDePasse) etat.erreurMotDePasse = CONNEXION.erreurMotDePasseVide;
  if (etat.erreurEmail || etat.erreurMotDePasse) return etat;

  if (!(await tentativeAutorisee(await consommateur(), cleLimiteConnexion(email, await adresseVisiteur())))) return { ...etat, erreurGlobale: CONNEXION.erreurTropDeTentatives };

  let supabase;
  try {
    supabase = await clientServeur();
  } catch {
    return { ...etat, erreurGlobale: CONNEXION.erreurTechnique };
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });
  if (error || !data.user) {
    // Compte désactivé dans Supabase (D-024) : le mot de passe était juste.
    if (error?.code === "user_banned") return { ...etat, erreurGlobale: CONNEXION.erreurInactif };
    if (error && (error.status ?? 0) >= 500) return { ...etat, erreurGlobale: CONNEXION.erreurTechnique };
    return { ...etat, erreurGlobale: CONNEXION.erreurIdentifiants };
  }

  // P-02 : statut relu en base. La RLS ne renvoie la fiche que si la personne est active.
  const { data: fiche, error: erreurFiche } = await supabase
    .from("collaborateurs")
    .select("id_collaborateur")
    .eq("auth_user_id", data.user.id)
    .maybeSingle();
  if (erreurFiche) {
    await supabase.auth.signOut({ scope: "local" });
    return { ...etat, erreurGlobale: CONNEXION.erreurTechnique };
  }
  if (!fiche && !(await estFuturCollaborateur(data.user.id))) {
    await supabase.auth.signOut({ scope: "local" });
    return { ...etat, erreurGlobale: CONNEXION.erreurInactif };
  }

  const magasin = await cookies();
  magasin.set(COOKIE_ACTIVITE, await fabriquerActivite(Date.now(), data.user.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  // Jeton d'affichage du tiroir de Jules : nouveau à CHAQUE connexion, aléatoire, sans lien avec l'identité (D-101)
  magasin.set(COOKIE_JETON, crypto.randomUUID(), { httpOnly: false, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
  redirect("/");
}

export async function seDeconnecter(): Promise<void> {
  try {
    const supabase = await clientServeur();
    await supabase.auth.signOut({ scope: "local" });
  } catch {
    // rien à faire : on renvoie vers la connexion
  }
  const magasin = await cookies();
  magasin.delete(COOKIE_ACTIVITE);
  magasin.delete(COOKIE_JETON);
  redirect("/connexion");
}
