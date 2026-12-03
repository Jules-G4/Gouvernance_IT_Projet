/**
 * D-208 : documents complémentaires facultatifs d'une candidature (calcul pur, utilisable par les écrans). Deux emplacements, un fichier PDF chacun
 * (2 Mo au plus, mêmes contrôles que le CV : extension .pdf, début « %PDF- », non vide). Aucun contenu n'est lu ni analysé : ils n'entrent jamais dans la correspondance.
 */
export const GENRES_DOCUMENT = ["lettre_motivation", "lettre_recommandation"] as const;
export type GenreDocument = (typeof GENRES_DOCUMENT)[number];
export const LIBELLE_DOCUMENT: Record<GenreDocument, string> = { lettre_motivation: "Lettre de motivation", lettre_recommandation: "Lettre de recommandation" };
/** Noms des champs de formulaire (site carrière et formulaire interne). */
export const CHAMP_DOCUMENT: Record<GenreDocument, string> = { lettre_motivation: "doc_motivation", lettre_recommandation: "doc_recommandation" };
export const CONSIGNE_DOCUMENTS = "Facultatif. Un fichier PDF par document, 2 Mo au plus. N'y joignez ni photo ni pièce d'identité.";
export interface DocumentVue { id: string; genre: GenreDocument; libelle: string; nom: string }
