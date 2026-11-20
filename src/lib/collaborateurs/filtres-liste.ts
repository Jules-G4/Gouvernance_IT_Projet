/**
 * Filtres de départ de la liste des collaborateurs, portés par l'adresse (D-099, retour d'Elsa PAYAN) : des CODES simples d'une liste fermée
 * (service, type de contrat, statut), jamais un nom, un identifiant ni une donnée personnelle. Une valeur hors liste est ignorée sans message.
 * Le filtre ne donne aucun droit : la liste reçue est déjà limitée au périmètre par le serveur ; ce n'est qu'un réglage d'affichage.
 * Exemple : /collaborateurs?service=RH&statut=actif  →  « Filtre appliqué : service RH · actifs ».
 */
import { CODES_SERVICE, TYPES_CONTRAT } from "@/lib/import/constantes";

export interface FiltreListe { service?: string; contrat?: string; statut?: "actif" | "inactif" }

const un = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Lit les codes de l'adresse ; tout ce qui n'est pas dans une liste fermée est ignoré. */
export function lireFiltreListe(params: Record<string, string | string[] | undefined>): FiltreListe {
  const f: FiltreListe = {};
  const service = un(params.service);
  const contrat = un(params.contrat);
  const statut = un(params.statut);
  if (service && (CODES_SERVICE as readonly string[]).includes(service)) f.service = service;
  if (contrat && (TYPES_CONTRAT as readonly string[]).includes(contrat)) f.contrat = contrat;
  if (statut === "actif" || statut === "inactif") f.statut = statut;
  return f;
}

/** Adresse de la liste avec ses filtres (ordre fixe : service, contrat, statut). */
export function adresseListe(f: FiltreListe): string {
  const p = new URLSearchParams();
  if (f.service) p.set("service", f.service);
  if (f.contrat) p.set("contrat", f.contrat);
  if (f.statut) p.set("statut", f.statut);
  const q = p.toString();
  return `/collaborateurs${q ? `?${q}` : ""}`;
}

export const filtreVide = (f: FiltreListe) => !f.service && !f.contrat && !f.statut;

/** Phrase du bandeau : « service RH · actifs ». */
export function etiquetteFiltre(f: FiltreListe): string {
  return [
    f.service ? `service ${f.service}` : null,
    f.contrat ? `contrat ${f.contrat}` : null,
    f.statut ? (f.statut === "actif" ? "actifs" : "inactifs") : null,
  ].filter(Boolean).join(" · ");
}
