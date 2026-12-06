/**
 * D-328 (RG-CAR-34 à 36) : diffusion externe des offres publiées, SANS compte externe : (1) données structurées « JobPosting » (schema.org) lues par Google for Jobs,
 * (2) flux XML des offres publiées (format de flux à plat accepté par les agrégateurs : Indeed, Jooble, Talent.com…). Calcul PUR.
 * Seules les données DÉJÀ publiques du site carrière sortent (liste blanche : intitulé, service, contrat, description, profil, dates, lien). Jamais le motif d'un CDD,
 * le manager, le salaire, ni une donnée de candidat. Le dépôt de candidature reste sur le site carrière (aucune donnée ne repasse par un tiers).
 */
import type { OffreDetail, OffreListe } from "./service";

export const ENTREPRISE_DIFFUSION = "Entreprise fictive (projet SIRH M2)";

const TYPE_SCHEMA: Record<string, string> = { CDI: "FULL_TIME", CDD: "TEMPORARY", Stage: "INTERN", Alternance: "OTHER", Freelance: "CONTRACTOR" };
export const typeEmploiSchema = (contrat: string | null): string | null => (contrat ? TYPE_SCHEMA[contrat] ?? null : null);

export const urlOffre = (base: string, reference: string) => `${base.replace(/\/$/, "")}/carrieres/${reference}`;

/** Texte de l'offre pour un tiers : description, profil et compétences, en texte simple. */
export function texteDiffusion(o: Pick<OffreDetail, "description" | "profil" | "competences">): string {
  const p: string[] = [];
  if (o.description) p.push(o.description);
  if (o.profil) p.push(`Profil recherché : ${o.profil}`);
  if (o.competences.length) p.push(`Compétences souhaitées : ${o.competences.join(", ")}`);
  return p.join("\n\n");
}

/** Données structurées Google for Jobs (JSON-LD). `validThrough` = date de clôture si elle existe. */
export function jsonLdOffre(o: OffreDetail, base: string): Record<string, unknown> {
  const j: Record<string, unknown> = {
    "@context": "https://schema.org", "@type": "JobPosting", title: o.intitule, description: texteDiffusion(o) || o.intitule,
    identifier: { "@type": "PropertyValue", name: ENTREPRISE_DIFFUSION, value: o.reference },
    hiringOrganization: { "@type": "Organization", name: ENTREPRISE_DIFFUSION },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressCountry: "FR" } },
    directApply: true, url: urlOffre(base, o.reference),
  };
  if (o.datePublication) j.datePosted = o.datePublication;
  if (o.dateCloture) j.validThrough = o.dateCloture;
  const t = typeEmploiSchema(o.contrat);
  if (t) j.employmentType = t;
  return j;
}

/** JSON sûr dans une balise <script> : « < » devient « \u003c » (aucune fermeture de balise possible depuis un texte d'offre). */
export const jsonPourScript = (v: unknown): string => JSON.stringify(v).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");

const xml = (t: string) => t.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cdata = (t: string) => `<![CDATA[${t.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;

/** Flux XML à plat des offres publiées. `offres` = offres déjà filtrées « publiées, non clôturées » par la base. */
export function fluxXml(offres: OffreDetail[], base: string, maintenant: Date): string {
  const lignes = ['<?xml version="1.0" encoding="UTF-8"?>', "<source>", "  <publisher>" + xml(ENTREPRISE_DIFFUSION) + "</publisher>", `  <publisherurl>${xml(base.replace(/\/$/, "") + "/carrieres")}</publisherurl>`, `  <lastBuildDate>${maintenant.toUTCString()}</lastBuildDate>`];
  for (const o of offres) {
    lignes.push(
      "  <job>", `    <title>${cdata(o.intitule)}</title>`, `    <date>${cdata(o.datePublication ?? "")}</date>`, `    <referencenumber>${cdata(o.reference)}</referencenumber>`,
      `    <url>${cdata(urlOffre(base, o.reference))}</url>`, `    <company>${cdata(ENTREPRISE_DIFFUSION)}</company>`, `    <country>${cdata("FR")}</country>`,
      `    <description>${cdata(texteDiffusion(o) || o.intitule)}</description>`,
      ...(o.contrat ? [`    <jobtype>${cdata(o.contrat)}</jobtype>`] : []), ...(o.service ? [`    <category>${cdata(o.service)}</category>`] : []),
      ...(o.dateCloture ? [`    <expirationdate>${cdata(o.dateCloture)}</expirationdate>`] : []),
      "  </job>",
    );
  }
  lignes.push("</source>");
  return lignes.join("\n") + "\n";
}

export type { OffreListe };

/** Adresse publique du site (même règle que le lien de suivi, D-321). */
export const baseSite = (env: Record<string, string | undefined> = process.env): string =>
  (env.NEXT_PUBLIC_SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://gouvernance-it-projet.vercel.app")).replace(/\/$/, "");
