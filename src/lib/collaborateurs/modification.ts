/**
 * Modification d'une fiche collaborateur (D-164, RG-FIC-01 à 08) : fonctions PURES de contrôle de saisie, testées dans tests/fiche-modification.test.ts.
 * Elles disent quels champs une personne a le droit de modifier (jamais décidé par le navigateur : le service les relit) et valident les valeurs.
 * Le salaire, les soldes, le profil d'accès et l'identifiant ne sont JAMAIS modifiables ici.
 */
import { libelleSensible } from "@/lib/recrutement/mots";

export type ChampModifiable =
  | "nom" | "prenom" | "date_naissance" | "date_embauche" | "date_fin_contrat" | "type_contrat" | "code_service" | "intitule_poste"
  | "categorie" | "taux_temps_travail" | "niveau_formation" | "competences_cles" | "id_manager" | "id_rh_referent" | "adresse" | "code_postal" | "ville" | "telephone";

/** RG-FIC-01 : le RH_ADMIN en vue RH modifie tous ces champs (hors e-mail, salaire, soldes, profil d'accès, identifiant). D-171 : l'e-mail n'est modifiable par personne. */
export const CHAMPS_RH: readonly ChampModifiable[] = [
  "nom", "prenom", "date_naissance", "date_embauche", "date_fin_contrat", "type_contrat", "code_service", "intitule_poste",
  "categorie", "taux_temps_travail", "niveau_formation", "competences_cles", "id_manager", "id_rh_referent", "adresse", "code_postal", "ville", "telephone",
];
/** RG-FIC-02 : chacun corrige, sur SA fiche, ses coordonnées (adresse, code postal, ville, téléphone), son niveau de formation et ses compétences. */
export const CHAMPS_SOI: readonly ChampModifiable[] = ["adresse", "code_postal", "ville", "telephone", "niveau_formation", "competences_cles"];

export const CONTRATS = ["CDI", "CDD", "Alternance", "Stage", "Freelance"] as const;
export const SERVICES = ["RH", "IT", "COMPTA", "VENTES", "LOG", "MKT", "JUR", "DIR", "ACHAT"] as const;
export const CATEGORIES = ["Employé", "TAM", "Cadre", "Non déterminée"] as const;

/** Droits d'écriture sur une fiche : calculés par le serveur (vue, profil, identité), jamais envoyés par le navigateur. */
export function champsModifiables(o: { estRhEnVueRh: boolean; estSoi: boolean }): readonly ChampModifiable[] {
  if (o.estRhEnVueRh) return CHAMPS_RH;
  if (o.estSoi) return CHAMPS_SOI;
  return [];
}

export type ErreursModification = Partial<Record<ChampModifiable, string>>;
export type ResultatControle = { ok: true; valeurs: Record<string, string | number | null> } | { ok: false; erreurs: ErreursModification; global?: string };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const dateValide = (v: string) => DATE.test(v) && new Date(`${v}T12:00:00Z`).toISOString().slice(0, 10) === v;
const formule = (v: string) => /^[=+\-@]/.test(v.trim());
const texte = (v: unknown) => (typeof v === "string" ? v.trim() : v === null || v === undefined ? "" : String(v).trim());

/**
 * Contrôle les champs envoyés. `autorises` : champs permis à cette personne ; un champ hors liste est refusé en bloc (jamais ignoré en silence).
 * `dateRef` : date du jour (AAAA-MM-JJ). Chaque champ vide efface la valeur quand elle est facultative.
 */
export function controlerModification(brut: unknown, autorises: readonly ChampModifiable[], dateRef: string): ResultatControle {
  if (!brut || typeof brut !== "object" || Array.isArray(brut)) return { ok: false, erreurs: {}, global: "Aucune modification à enregistrer." };
  const entrees = Object.entries(brut as Record<string, unknown>);
  if (entrees.length === 0) return { ok: false, erreurs: {}, global: "Aucune modification à enregistrer." };
  const erreurs: ErreursModification = {};
  const valeurs: Record<string, string | number | null> = {};
  for (const [cle, v] of entrees) {
    if (!(autorises as readonly string[]).includes(cle)) return { ok: false, erreurs: {}, global: "Tu ne peux pas modifier ce champ." };
    const k = cle as ChampModifiable;
    const t = texte(v);
    switch (k) {
      case "nom": case "prenom": case "intitule_poste":
        if (t === "" || t.length > 255) erreurs[k] = "Ce champ est obligatoire (255 caractères au plus).";
        else if (formule(t)) erreurs[k] = "Ce texte ne peut pas commencer par =, +, - ou @.";
        else valeurs[k] = t;
        break;
      case "adresse":
        if (t.length > 255) erreurs[k] = "255 caractères au plus.";
        else if (t !== "" && formule(t)) erreurs[k] = "Ce texte ne peut pas commencer par =, +, - ou @.";
        else valeurs[k] = t === "" ? null : t;
        break;
      case "code_postal":
        if (t !== "" && !/^[0-9]{5}$/.test(t)) erreurs[k] = "Le code postal comporte 5 chiffres.";
        else valeurs[k] = t === "" ? null : t;
        break;
      case "ville":
        if (t.length > 100) erreurs[k] = "100 caractères au plus.";
        else if (t !== "" && formule(t)) erreurs[k] = "Ce texte ne peut pas commencer par =, +, - ou @.";
        else valeurs[k] = t === "" ? null : t;
        break;
      case "telephone":
        if (t !== "" && !/^[0-9 .+()-]{6,20}$/.test(t)) erreurs[k] = "Numéro invalide (chiffres, espaces, + . - ( ) ; 6 à 20 caractères).";
        else valeurs[k] = t === "" ? null : t;
        break;
      case "date_naissance":
        if (!dateValide(t) || t > dateRef || t < "1900-01-01") erreurs[k] = "Date invalide.";
        else valeurs[k] = t;
        break;
      case "date_embauche":
        if (!dateValide(t) || t < "1900-01-01") erreurs[k] = "Date invalide.";
        else valeurs[k] = t;
        break;
      case "date_fin_contrat":
        if (t === "") valeurs[k] = null;
        else if (!dateValide(t)) erreurs[k] = "Date invalide.";
        else valeurs[k] = t;
        break;
      case "type_contrat":
        if (!(CONTRATS as readonly string[]).includes(t)) erreurs[k] = "Type de contrat inconnu."; else valeurs[k] = t;
        break;
      case "code_service":
        if (!(SERVICES as readonly string[]).includes(t)) erreurs[k] = "Service inconnu."; else valeurs[k] = t;
        break;
      case "categorie":
        if (!(CATEGORIES as readonly string[]).includes(t)) erreurs[k] = "Catégorie inconnue."; else valeurs[k] = t;
        break;
      case "taux_temps_travail": {
        const n = Number(t.replace(",", "."));
        if (!Number.isFinite(n) || n <= 0 || n > 1) erreurs[k] = "Le taux est compris entre 1 % et 100 %.";
        else valeurs[k] = Math.round(n * 100000) / 100000;
        break;
      }
      case "niveau_formation":
        if (t.length > 255) erreurs[k] = "255 caractères au plus.";
        else if (t !== "" && formule(t)) erreurs[k] = "Ce texte ne peut pas commencer par =, +, - ou @.";
        else if (t !== "" && libelleSensible(t)) erreurs[k] = "Ce libellé ne semble pas professionnel.";
        else valeurs[k] = t === "" ? null : t;
        break;
      case "competences_cles": {
        const liste = t.split("|").map((x) => x.trim()).filter(Boolean);
        if (liste.length > 20) erreurs[k] = "20 compétences au plus.";
        else if (liste.some((c) => c.length > 50)) erreurs[k] = "Une compétence ne peut pas dépasser 50 caractères.";
        else if (liste.some(formule)) erreurs[k] = "Une compétence ne peut pas commencer par =, +, - ou @.";
        else if (liste.some((c) => libelleSensible(c))) erreurs[k] = "Une compétence doit être professionnelle : retire ce libellé.";
        else if (liste.join("|").length > 255) erreurs[k] = "La liste est trop longue (255 caractères au plus).";
        else valeurs[k] = liste.length ? liste.join("|") : null;
        break;
      }
      case "id_rh_referent": // D-580 : RH référent (vide = aucun) ; la base contrôle qu'il est RH_ADMIN actif
        if (t === "") valeurs[k] = null;
        else if (!/^[1-9]\d{0,8}$/.test(t)) erreurs[k] = "Identifiant de RH référent invalide.";
        else valeurs[k] = Number(t);
        break;
      case "id_manager":
        if (t === "") valeurs[k] = null;
        else if (!/^[1-9]\d{0,8}$/.test(t)) erreurs[k] = "Identifiant de manager invalide.";
        else valeurs[k] = Number(t);
        break;
    }
  }
  if (Object.keys(erreurs).length > 0) return { ok: false, erreurs };
  const debut = valeurs.date_embauche;
  const fin = valeurs.date_fin_contrat;
  if (typeof debut === "string" && typeof fin === "string" && fin < debut) return { ok: false, erreurs: { date_fin_contrat: "La fin de contrat ne peut pas précéder l'embauche." } };
  return { ok: true, valeurs };
}

/** Messages des refus de la fonction SQL. */
export const MESSAGES_MODIFICATION: Record<string, string> = {
  FIC_INTROUVABLE: "Cette fiche n'existe plus.",
  FIC_DROIT: "Tu ne peux pas modifier cette fiche.",
  FIC_RIEN: "Aucune modification à enregistrer.",
  FIC_CHAMP_INTERDIT: "Tu ne peux pas modifier ce champ.",
  FIC_MANAGER: "Ce manager n'existe pas ou n'est pas actif.",
  FIC_REFERENT: "Le RH référent doit être une personne RH active, autre que cette personne.",
  FIC_MANAGER_BOUCLE: "Ce manager dépend déjà de cette personne : choisis un autre manager.",
  FIC_VALEUR: "Une valeur n'est pas acceptée. Vérifie les champs.",
  FIC_DATES: "La fin de contrat ne peut pas précéder l'embauche.",
};
