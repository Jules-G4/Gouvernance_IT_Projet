/**
 * Jeton de formulaire SIGNÉ (rgpd CAR-03, CT-CAR-16) : référence de l'offre, version du texte d'information et instant d'ouverture sont fixés par le
 * serveur à l'ouverture et ne peuvent pas être modifiés par le navigateur. Hachage des compteurs de débit avec un secret (jamais l'adresse en clair).
 * SERVEUR UNIQUEMENT. Aucun cookie : le jeton voyage dans un champ du formulaire.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { LIMITES } from "./regles";

const signer = (secret: string, charge: string) => createHmac("sha256", secret).update(`jeton:${charge}`).digest("base64url");

export function fabriquerJeton(secret: string, v: { reference: string; version: number; ouvertLe: number }): string {
  const charge = `${v.reference}.${v.version}.${v.ouvertLe}`;
  return `${charge}.${signer(secret, charge)}`;
}

export type LectureJeton =
  | { ok: true; reference: string; version: number; ouvertLe: number; tropRapide: boolean }
  | { ok: false; raison: "invalide" | "expire" };

export function lireJeton(secret: string, jeton: unknown, maintenant: number): LectureJeton {
  if (typeof jeton !== "string" || jeton.length > 200) return { ok: false, raison: "invalide" };
  const morceaux = jeton.split(".");
  if (morceaux.length !== 4) return { ok: false, raison: "invalide" };
  const [reference, version, ouvert, signature] = morceaux;
  const attendu = signer(secret, `${reference}.${version}.${ouvert}`);
  const a = Buffer.from(signature);
  const b = Buffer.from(attendu);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { ok: false, raison: "invalide" };
  const v = Number(version);
  const t = Number(ouvert);
  if (!Number.isInteger(v) || !Number.isInteger(t)) return { ok: false, raison: "invalide" };
  if (maintenant - t > LIMITES.jetonMaxMs || t > maintenant + 60000) return { ok: false, raison: "expire" };
  return { ok: true, reference, version: v, ouvertLe: t, tropRapide: maintenant - t < LIMITES.delaiMiniMs };
}

/** Hachage avec le secret du site : la valeur d'origine (adresse de connexion, e-mail) n'est jamais conservée. */
export const hacher = (secret: string, domaine: "ip" | "email", valeur: string) =>
  createHmac("sha256", secret).update(`${domaine}:${valeur.trim().toLowerCase()}`).digest("hex");
