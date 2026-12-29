/** Familles de postes des modèles de formulaire (E-01a, RG-ENT-33, 35) : constantes pures, importables par les composants du navigateur. */
export const FAMILLES = ["RH", "IT", "COMPTA", "VENTES", "LOG", "MKT", "JUR", "DIR", "ACHAT", "GENERIQUE"] as const;
export type Famille = (typeof FAMILLES)[number];
export const LIBELLE_FAMILLE: Record<Famille, string> = {
  RH: "Ressources humaines", IT: "Informatique", COMPTA: "Comptabilité", VENTES: "Ventes", LOG: "Logistique", MKT: "Marketing", JUR: "Juridique", DIR: "Direction", ACHAT: "Achats", GENERIQUE: "Générique",
};
/** Famille d'un service du CSV : le service lui-même, sinon « Générique » (RG-ENT-35). */
export const familleDe = (service: string): Famille => ((FAMILLES as readonly string[]).includes(service) && service !== "GENERIQUE" ? (service as Famille) : "GENERIQUE");
