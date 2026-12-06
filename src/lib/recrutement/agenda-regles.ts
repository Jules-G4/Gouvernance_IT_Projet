/**
 * D-329 (RG-REC-140) : agenda abonnable (Google Agenda, Outlook, Apple) SANS compte externe ni accès OAuth. Calcul PUR.
 * Le lien contient un secret aléatoire de 32 octets ; la base ne garde que son empreinte SHA-256 (un vol de la base ne donne pas les liens).
 * Régénérer le lien révoque l'ancien. Le flux ne contient ni nom de candidat ni interlocuteur (le service tiers le stocke) : « Entretien · poste », date, heure, durée.
 */
import { createHash, randomBytes } from "node:crypto";

export const nouveauSecretAgenda = (): string => randomBytes(32).toString("base64url");
export const empreinteAgenda = (secret: string): string => createHash("sha256").update(`agenda:${secret}`).digest("hex");
/** 43 caractères base64url exactement : toute autre forme est refusée avant d'interroger la base. */
export const secretAgendaValide = (v: unknown): v is string => typeof v === "string" && /^[A-Za-z0-9_-]{43}$/.test(v);
export const lienAgenda = (base: string, secret: string) => `${base.replace(/\/$/, "")}/api/agenda/${secret}`;
export const lienAbonnement = (lien: string) => lien.replace(/^https?:\/\//, "webcal://");
