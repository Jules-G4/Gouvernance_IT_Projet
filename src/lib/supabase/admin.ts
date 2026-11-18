/**
 * Client Supabase avec la clé de service (D-049). SERVEUR UNIQUEMENT (P-06) :
 * - la clé est lue dans SUPABASE_SERVICE_ROLE_KEY (variables de Vercel), jamais préfixée NEXT_PUBLIC_ ;
 * - n'appeler adminServeur() qu'APRÈS rhAdminActif() (rôle relu en base) ;
 * - la clé n'est jamais renvoyée au navigateur ni écrite dans les journaux.
 */
import { createClient } from "@supabase/supabase-js";

export function adminServeur() {
  if (typeof window !== "undefined") throw new Error("Interdit dans le navigateur");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !cle) return null;
  return createClient(url, cle, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Mot de passe de démonstration des nouveaux comptes (README uniquement, jamais dans le code). */
export function motDePasseDemo(): string | null {
  return process.env.DEMO_PASSWORD || null;
}
