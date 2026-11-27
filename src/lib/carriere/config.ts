/**
 * Configuration du site carrière, lue dans les variables d'environnement (SERVEUR UNIQUEMENT, jamais dans le dépôt).
 * INTERRUPTEUR DE SÉCURITÉ (D-122) : le dépôt de candidature est DÉSACTIVÉ PAR DÉFAUT. Il ne s'active que si
 *   CARRIERE_DEPOT_ACTIF vaut « oui », ET que le responsable du traitement (CARRIERE_RESPONSABLE) ET l'adresse RH (CARRIERE_EMAIL_RH) sont
 *   renseignés, ET que le secret de signature et de hachage (CARRIERE_SECRET) est présent.
 * Aucune valeur n'est inventée : une valeur vide s'affiche « à renseigner », jamais un faux nom.
 */
import { A_RENSEIGNER } from "./messages";

export interface ConfigCarriere {
  depotActif: boolean;
  /** Raisons (codes, jamais de valeur) pour lesquelles le dépôt est fermé : aide au diagnostic de l'équipe. */
  manques: string[];
  demo: boolean;
  nomOrganisation: string | null;
  responsable: string | null;
  emailRh: string | null;
  adresse: string | null;
  directeurPublication: string | null;
  hebergeurSite: string | null;
  hebergeurBase: string | null;
  region: string | null;
  dateFermeture: string | null;
}

const oui = (v: string | undefined) => ["oui", "1", "true"].includes((v ?? "").trim().toLowerCase());
const texte = (v: string | undefined) => { const t = (v ?? "").trim(); return t ? t : null; };

export function configCarriere(env: Record<string, string | undefined> = process.env): ConfigCarriere {
  const responsable = texte(env.CARRIERE_RESPONSABLE);
  const emailRh = texte(env.CARRIERE_EMAIL_RH);
  const manques: string[] = [];
  if (!oui(env.CARRIERE_DEPOT_ACTIF)) manques.push("interrupteur");
  if (!responsable) manques.push("responsable");
  if (!emailRh) manques.push("adresse_rh");
  if (!texte(env.CARRIERE_SECRET)) manques.push("secret");
  return {
    depotActif: manques.length === 0, manques, demo: oui(env.CARRIERE_DEMO),
    nomOrganisation: texte(env.CARRIERE_NOM_ORGANISATION) ?? responsable,
    responsable, emailRh, adresse: texte(env.CARRIERE_ADRESSE), directeurPublication: texte(env.CARRIERE_DIRECTEUR_PUBLICATION),
    hebergeurSite: texte(env.CARRIERE_HEBERGEUR_SITE), hebergeurBase: texte(env.CARRIERE_HEBERGEUR_BASE), region: texte(env.CARRIERE_REGION),
    dateFermeture: texte(env.CARRIERE_DATE_FERMETURE),
  };
}

/** Secret de signature des formulaires et de hachage des compteurs. Absent = dépôt fermé. */
export const secretCarriere = (env: Record<string, string | undefined> = process.env) => texte(env.CARRIERE_SECRET);

/** Valeur ou mention « à renseigner » : jamais un faux nom. */
export const ouAremplir = (v: string | null) => v ?? A_RENSEIGNER;
