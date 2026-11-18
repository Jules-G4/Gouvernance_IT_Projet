/**
 * Configuration Supabase lue dans les variables d'environnement (jamais dans le code).
 * Seule la clé PUBLIQUE est utilisée ici : la base est protégée par la RLS.
 * La clé de service n'est pas utilisée par cette version (voir README, « Limites »).
 */
export function configSupabase(): { url: string; cle: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !cle) return null;
  return { url, cle };
}
