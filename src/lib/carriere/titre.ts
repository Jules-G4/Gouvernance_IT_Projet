/** Titre d'onglet des pages publiques : « Titre · Organisation » (jamais la marque interne), calculé à la demande car la configuration est lue à l'exécution (maquette §12). */
import { configCarriere } from "./config";

export const titrePage = (t: string) => {
  const o = configCarriere().nomOrganisation;
  return { absolute: o ? `${t} · ${o}` : t };
};
