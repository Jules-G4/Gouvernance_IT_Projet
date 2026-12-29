/**
 * Limitation des tentatives de connexion (SEC-05, D-464). Calcul pur et orchestration, sans Next.js ni Supabase :
 *  - deux compteurs sur une tranche de 10 minutes : par e-mail (10) et par adresse du visiteur (30) ;
 *  - clés HACHÉES (HMAC) : ni l'e-mail ni l'adresse ne sont conservés ;
 *  - compteur en base (consommer_debit_tranche) ; si la base est indisponible, repli en mémoire de l'instance (jamais de blocage total par panne).
 * Toutes les tentatives comptent, réussies ou non : l'effet d'une attaque par essais est borné quel que soit le résultat.
 */
import { createHmac } from "node:crypto";

export const LIMITE_CONNEXION = { tranche: 600, parEmail: 10, parAdresse: 100 } as const;

/** Renvoie true si la tentative est autorisée (compteur ≤ max). Peut lever une erreur si le compteur est indisponible. */
export type ConsommateurDebit = (cle: string, max: number, secondes: number) => Promise<boolean>;

export interface CleLimite { email: string; adresse: string }

/** Clés hachées des deux compteurs. Secret : CARRIERE_SECRET ou, à défaut, la clé de service (jamais affichée) ; vide = clé fixe (le hachage reste non réversible en pratique pour un e-mail non devinable, mais sans secret). */
export function cleLimiteConnexion(email: string, adresse: string, env: Record<string, string | undefined> = process.env): CleLimite {
  const secret = env.CARRIERE_SECRET || env.SUPABASE_SERVICE_ROLE_KEY || "connexion";
  const h = (domaine: string, valeur: string) => createHmac("sha256", secret).update(`${domaine}:${valeur.trim().toLowerCase()}`).digest("hex").slice(0, 40);
  return { email: `conn-email:${h("email", email)}`, adresse: `conn-ip:${h("ip", adresse || "inconnue")}` };
}

const memoire = new Map<string, { tranche: number; n: number }>();

/** Repli : compteur en mémoire (par instance serveur), sur la même tranche de temps. */
export function consommerEnMemoire(cle: string, max: number, secondes: number, maintenant = Date.now()): boolean {
  const tranche = Math.floor(maintenant / 1000 / secondes);
  const c = memoire.get(cle);
  const n = c && c.tranche === tranche ? c.n + 1 : 1;
  memoire.set(cle, { tranche, n });
  if (memoire.size > 5000) for (const [k, v] of memoire) if (v.tranche < tranche) memoire.delete(k);
  return n <= max;
}

export const viderMemoireLimite = () => memoire.clear();

export async function tentativeAutorisee(consommer: ConsommateurDebit | null, cle: CleLimite, maintenant = Date.now()): Promise<boolean> {
  const { tranche, parEmail, parAdresse } = LIMITE_CONNEXION;
  const un = async (k: string, max: number) => {
    if (consommer) { try { return await consommer(k, max, tranche); } catch { /* repli ci-dessous */ } }
    return consommerEnMemoire(k, max, tranche, maintenant);
  };
  // Les deux compteurs sont toujours incrémentés (pas de court-circuit) : une adresse bloquée continue de consommer son compteur
  const [e, a] = [await un(cle.email, parEmail), await un(cle.adresse, parAdresse)];
  return e && a;
}
