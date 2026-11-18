/**
 * Client Supabase côté serveur, avec la session de la personne connectée (cookies).
 * Toutes les lectures passent par ce client : la RLS de la base s'applique (P-05, défense en profondeur).
 */
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { configSupabase } from "./config";

export class ConfigurationManquante extends Error {
  constructor() {
    super("Configuration Supabase absente");
  }
}

export async function clientServeur() {
  const conf = configSupabase();
  if (!conf) throw new ConfigurationManquante();
  const magasin = await cookies();
  return createServerClient(conf.url, conf.cle, {
    cookies: {
      getAll: () => magasin.getAll(),
      setAll: (liste) => {
        try {
          liste.forEach(({ name, value, options }) => magasin.set(name, value, options));
        } catch {
          // Appel depuis un composant serveur : le proxy (src/proxy.ts) rafraîchit la session.
        }
      },
    },
  });
}
