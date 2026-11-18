/**
 * Date de dernière activité, SIGNÉE (D-038 point 14, QR-16 ; RG-GTA-29 ; ANO-006).
 * Le cookie contient « horodatage.signature » ; la signature (HMAC-SHA256) lie la date à la personne connectée.
 * - Cookie supprimé, modifié ou venant d'une autre personne : la date est considérée comme INVALIDE, donc la session
 *   est fermée (on retire des droits, on n'en ajoute pas). Supprimer le cookie ne contourne plus l'expiration.
 * - La clé reste côté serveur (clé de service Supabase déjà secrète) ; sans clé (environnement de test), la date n'est
 *   pas signée mais un cookie absent ou illisible ferme quand même la session.
 */
import { DUREE_INACTIVITE_MS } from "./session-constantes";

const encodeur = new TextEncoder();

async function signature(cle: string, horodatage: string, utilisateur: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", encodeur.encode(cle), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const s = new Uint8Array(await crypto.subtle.sign("HMAC", k, encodeur.encode(`${horodatage}:${utilisateur}`)));
  return Array.from(s, (o) => o.toString(16).padStart(2, "0")).join("");
}

export const cleActivite = (): string => process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export async function fabriquerActivite(maintenant: number, utilisateur: string, cle = cleActivite()): Promise<string> {
  const h = String(maintenant);
  return cle ? `${h}.${await signature(cle, h, utilisateur)}` : h;
}

export type EtatActivite = "valide" | "expiree" | "invalide";

/** « invalide » (absent, modifié, autre personne) et « expiree » (plus de 30 minutes) ferment tous deux la session. */
export async function verifierActivite(valeur: string | undefined, utilisateur: string, maintenant: number, cle = cleActivite()): Promise<EtatActivite> {
  if (!valeur) return "invalide";
  const [h, sig, ...reste] = valeur.split(".");
  if (reste.length > 0 || !/^\d{10,16}$/.test(h ?? "")) return "invalide";
  if (cle) {
    if (!sig || sig !== (await signature(cle, h, utilisateur))) return "invalide";
  } else if (sig !== undefined) {
    return "invalide";
  }
  const dernier = Number(h);
  if (dernier > maintenant + 60_000) return "invalide"; // date dans le futur : falsifiée
  return maintenant - dernier > DUREE_INACTIVITE_MS ? "expiree" : "valide";
}
