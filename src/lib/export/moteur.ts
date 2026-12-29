/**
 * Moteur d'export Excel (RG-GTA-104 à 109, EXP-01 à 06). Ne connaît ni Next.js ni Supabase : sources, journal et limiteur
 * sont injectés (testé avec le CSV fictif, tests/export-excel.test.ts).
 *
 * LE FICHIER EST TOUJOURS CALCULÉ PAR LE SERVEUR, jamais à partir de lignes envoyées par le navigateur : la demande ne contient
 * que le NOM du tableau, les COLONNES affichées, les filtres, le tri et la recherche. Le périmètre, les lignes et les valeurs
 * viennent de la base, avec les droits de la personne connectée et la vue active revérifiée.
 *
 * ORDRE : 1. droits et périmètre (source) → 2. limite de débit (5 par 10 minutes) → 3. colonnes et filtres comparés à la liste
 * autorisée (une colonne interdite refuse TOUT l'export) → 4. lignes : 0 refusé, plus de 5 000 refusé → 5. trace écrite AVANT
 * l'envoi (sinon pas d'export) → 6. fichier fabriqué en mémoire, jamais conservé.
 */
import { correspondFiltre, trierPar, type Sens, type ValeurTri } from "@/lib/tableau";
import { construireCsv } from "./csv";
import { construireXlsx, type Cellule, type ColonneFeuille, type Feuille } from "./xlsx";

export type TableauId = "collaborateurs" | "absents-semaine" | "jours-absence-mois" | "import-avertissements" | "import-historique-rejets" | "import-historique" | "absences" | "candidats" | "entretiens" | "objectifs"
  | "stats-tout" | "stats-offres" | "stats-delais" | "stats-conversion" | "stats-sources" | "stats-mois" | "tdb-effectifs";

/** RG-GTA-104 / 108 et RG-EXP-01 : les 9 tableaux exportables et leur nom de fichier. */
export const TABLEAUX: Record<TableauId, { slug: string; titre: string; /** D-212 : nom du fichier = ce qui est exporté (sans accents interdits, jamais un nom de personne, d'offre ni de campagne). */ fichier: string }> = {
  collaborateurs: { slug: "collaborateurs", titre: "Liste des collaborateurs", fichier: "Liste des collaborateurs" },
  "absents-semaine": { slug: "absents-semaine", titre: "Qui est absent cette semaine ?", fichier: "Absents de la semaine" },
  "jours-absence-mois": { slug: "jours-absence-mois", titre: "Jours d'absence du mois", fichier: "Jours d'absence du mois" },
  "import-avertissements": { slug: "import-avertissements", titre: "Avertissements du rapport d'import", fichier: "Avertissements du rapport d'import" },
  "import-historique-rejets": { slug: "import-historique-rejets", titre: "Rejets, incohérences et corrections", fichier: "Rejets incohérences et corrections des imports" },
  "import-historique": { slug: "import-historique", titre: "Historique des imports", fichier: "Historique des imports" },
  // RG-EXP-01 : trois listes de plus (D-099) ; le nom du fichier ne porte jamais l'intitulé d'une offre ni le nom d'une campagne (RG-EXP-12)
  absences: { slug: "absences", titre: "Demandes d'absence", fichier: "Demandes d'absence" },
  candidats: { slug: "candidats", titre: "Candidats d'une offre", fichier: "Candidats Recrutement" },
  entretiens: { slug: "entretiens", titre: "Entretiens d'une campagne", fichier: "Entretiens Campagne" },
  // RG-ENT-95 (D-673) : suivi des objectifs de la ligne du manager ou de l'entreprise (RH) ; le nom du fichier ne porte ni nom de personne ni de campagne
  objectifs: { slug: "suivi-objectifs", titre: "Suivi des objectifs", fichier: "Suivi des objectifs" },
  // D-140, RG-STA-06 : statistiques de recrutement, agrégats seulement (aucune donnée personnelle)
  "stats-tout": { slug: "statistiques-recrutement", titre: "Statistiques de recrutement", fichier: "Statistique Global Recrutement" },
  "stats-offres": { slug: "stats-candidatures-par-offre", titre: "Candidatures reçues par offre", fichier: "Statistique Candidatures reçues par offre Recrutement" },
  "stats-delais": { slug: "stats-delai-moyen", titre: "Délai moyen de recrutement", fichier: "Statistique Délai moyen de recrutement" },
  "stats-conversion": { slug: "stats-taux-conversion", titre: "Taux de conversion par étape", fichier: "Statistique Entonnoir de conversion Recrutement" },
  "stats-sources": { slug: "stats-sources", titre: "Répartition des sources", fichier: "Statistique Répartition des sources Recrutement" },
  "stats-mois": { slug: "stats-recrutements-par-mois", titre: "Recrutements par mois", fichier: "Statistique Recrutements par mois" },
  // D-142, RG-TBRH-21 : tableau de bord des effectifs de l'accueil RH (agrégats, seuil de 5)
  "tdb-effectifs": { slug: "tableau-de-bord-effectifs", titre: "Tableau de bord des effectifs", fichier: "Tableau de bord Effectifs" },
};
/** D-140 : un export de statistiques ne contient que des agrégats. */
export const estExportStats = (t: string) => t.startsWith("stats-") || t === "tdb-effectifs";
export const estTableau = (v: unknown): v is TableauId => typeof v === "string" && Object.prototype.hasOwnProperty.call(TABLEAUX, v);

export type FormatExport = "xlsx" | "csv";
export const PLAFOND_LIGNES = 5000;
export const EXPORTS_PAR_TRANCHE = 5;
export const TRANCHE_SECONDES = 600;
export const MENTION = "Document confidentiel, données personnelles. Ne pas diffuser, ne pas conserver au-delà du besoin, supprimer le fichier après usage."; // avis RGPD N-01
/** Candidats : durée de conservation maximale d'un fichier (CNIL, RG-REC-21), reprise dans le fichier Excel et dans la fenêtre d'avertissement. */
/** D-140, RG-STA-06 : mention des fichiers de statistiques (aucune donnée personnelle, mais usage interne). */
export const MENTION_STATS = "Document interne : chiffres agrégés, sans donnée personnelle. Ne pas diffuser hors du service RH.";
export const MENTION_CANDIDATS = "Ne pas conserver plus de 2 ans après le dernier contact.";

export const MESSAGES_EXPORT = {
  trop: (n: number) => `Trop de lignes : affine ta recherche ou tes filtres. Un fichier ne peut pas contenir plus de ${PLAFOND_LIGNES.toLocaleString("fr-FR")} lignes ; ton tableau en contient ${n.toLocaleString("fr-FR")}.`, // M-EXP-01
  vide: "Aucune ligne à exporter.", // M-EXP-02
  debit: "Trop d'exports pour le moment. Réessaie dans quelques minutes. Tu peux faire 5 exports toutes les 10 minutes.", // M-EXP-03
  colonne: "Colonne non disponible. Rien n'a été exporté. Recharge la page, puis réessaie.", // M-EXP-04
  droits: "Tu n'as pas les droits pour faire cette action. Si tu penses que c'est une erreur, contacte le service RH.", // M-ACC-05
  technique: "L'export n'a pas pu aboutir (connexion interrompue). Rien n'a été téléchargé. Vérifie ta connexion, puis réessaie.", // M-EXP-06
  vue: "Ta vue a changé. Recharge la page.", // M-VUE-02 / M-EXP-15
  indisponible: "Cet export n'est pas encore disponible.",
};

export type MotifRefus = "droits" | "debit" | "colonne_interdite" | "vide" | "plafond" | "vue" | "journal" | "indisponible";

export interface ColonneExport extends ColonneFeuille {
  cle: string;
  /** Filtre par liste (égalité) au lieu du début de mot. */
  choix?: boolean;
}
export interface LigneExport {
  /** Valeur écrite dans le fichier, par colonne. */
  valeurs: Record<string, Cellule>;
  /** Texte filtré, par colonne (le même que celui de l'écran). */
  textes: Record<string, string>;
  tris?: Record<string, ValeurTri>;
}

/** Ce que la source a établi côté serveur : droits, vue, colonnes autorisées et lignes du périmètre. */
export type Preparation =
  | { ok: true; auteurId: number; profil: "RH_ADMIN" | "MANAGER" | "COLLABORATEUR"; vue: "rh" | "manager"; colonnes: ColonneExport[]; lignes: LigneExport[]; /** Codes (périmètre, semaine, mois) ajoutés à la trace : jamais un nom ni un contenu. */ trace?: Record<string, string>; filtrerRecherche?: (l: LigneExport, terme: string) => boolean;
    /** D-212 : prénom et nom de la personne qui exporte (feuille « Informations » ; jamais dans la trace ni le nom du fichier). */ auteurNom?: string;
    /** D-212 : périmètre lisible (« Toute l'entreprise »…), écrit dans la feuille « Informations » seulement. */ perimetre?: string;
    /** D-212 : lignes d'information propres au rapport (offre, campagne, période…), dans la feuille « Informations » seulement. */ infos?: [string, string][];
    /** D-630 : Excel en UNE FEUILLE PAR RUBRIQUE (valeur de la colonne `colonne`) avec un graphique natif quand la rubrique a au moins 2 valeurs numériques ; `formes` : « secteurs » (camembert) par rubrique, sinon colonnes. */ rubriques?: { colonne: string; categorie: string; valeur: string; formes?: Record<string, "colonnes" | "secteurs"> } }
  | { ok: false; motif: "droits" | "vue" | "indisponible"; auteurId?: number; profil?: "RH_ADMIN" | "MANAGER" | "COLLABORATEUR"; vue?: string; /** Identifiant interne de l'offre ou de la campagne visée (jamais un nom), écrit dans la trace du refus. */ trace?: Record<string, string> };

export interface TraceExport {
  auteurId: number;
  profil: "RH_ADMIN" | "MANAGER" | "COLLABORATEUR";
  vue: string;
  /** « inconnu » : nom de liste non reconnu (refus compté dans la limite de débit, sans jamais écrire le nom reçu). */
  tableau: TableauId | "inconnu";
  format?: FormatExport;
  colonnes: string[];
  nbLignes: number | null;
  /** Filtres PAR CODE (service, statut, contrat) ; un texte de recherche libre n'est qu'un « présent » (RG-GTA-109). */
  filtres: Record<string, string | boolean>;
  resultat: "reussi" | "refuse";
  motif: MotifRefus | null;
}
export interface DepotExport {
  /** Écrit la trace ; renvoie false si elle n'a pas pu être écrite (alors pas d'export). */
  tracer(t: TraceExport): Promise<boolean>;
  /** Compte un export ; false si 5 exports ont déjà été faits dans la tranche de 10 minutes. */
  consommer(auteurId: number): Promise<boolean>;
}

export interface DemandeExport {
  tableau: unknown;
  colonnes: unknown;
  filtres?: unknown;
  tri?: unknown;
  recherche?: unknown;
  /** « xlsx » (défaut) ou « csv ». */
  format?: unknown;
}
export type ReponseExport =
  | { statut: "ok"; nomFichier: string; octets: Uint8Array; nbLignes: number }
  | { statut: "refus"; motif: MotifRefus; message: string };

/**
 * D-212 : nom du fichier = le rapport exporté, suivi de la date et de l'heure (Paris) : « Statistique Entonnoir de conversion Recrutement - 2026-12-03 14h32.xlsx ».
 * Jamais un nom de personne, d'offre ou de campagne, ni un filtre (RG-GTA-108, RG-EXP-12) ; les caractères interdits dans un nom de fichier sont retirés.
 */
export function nomFichier(tableau: TableauId, maintenant: Date, format: FormatExport = "xlsx"): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(maintenant).map((x) => [x.type, x.value]),
  );
  const base = TABLEAUX[tableau].fichier.replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim();
  return `${base} - ${p.year}-${p.month}-${p.day} ${p.hour}h${p.minute}.${format}`;
}
const dateHeureParis = (d: Date) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
};

const NOMS_VUE = { rh: "Vue RH", manager: "Vue manager" } as const;
const NOMS_PROFIL = { RH_ADMIN: "RH", MANAGER: "Manager", COLLABORATEUR: "Collaborateur" } as const;
/** D-212 : périmètre lisible à défaut d'un texte plus précis fourni par la source. */
const perimetreParDefaut = (vue: "rh" | "manager"): string => (vue === "rh" ? "Toute l'entreprise (droits de la vue RH)" : "Ta ligne hiérarchique : tes subordonnés directs et indirects (droits de la vue manager)");
const SENS = { asc: "croissant", desc: "décroissant" } as const;

export async function produireExport(
  tableauDemande: unknown,
  preparer: (t: TableauId) => Promise<Preparation>,
  depot: DepotExport,
  demande: DemandeExport,
  maintenant: Date = new Date(),
  /** Personne connectée (lue dans la session par l'appelant) : sert à COMPTER et tracer un refus pour un nom de liste inconnu (avis RGPD N-04). */
  identite?: { auteurId: number; profil: TraceExport["profil"]; vue: string },
): Promise<ReponseExport> {
  if (!estTableau(tableauDemande)) {
    if (identite) {
      const consomme = await depot.consommer(identite.auteurId).catch(() => false);
      await depot.tracer({ ...identite, tableau: "inconnu", format: "xlsx", colonnes: [], nbLignes: null, filtres: {}, resultat: "refuse", motif: consomme ? "droits" : "debit" }).catch(() => false);
      if (!consomme) return { statut: "refus", motif: "debit", message: MESSAGES_EXPORT.debit };
    }
    return { statut: "refus", motif: "droits", message: MESSAGES_EXPORT.droits };
  }
  const tableau = tableauDemande;
  if (demande.format !== undefined && demande.format !== "xlsx" && demande.format !== "csv") return { statut: "refus", motif: "droits", message: MESSAGES_EXPORT.droits };
  const format: FormatExport = demande.format === "csv" ? "csv" : "xlsx";
  const refus = async (motif: MotifRefus, message: string, p: { auteurId: number; profil: TraceExport["profil"]; vue: string }, extra: Partial<TraceExport> = {}): Promise<ReponseExport> => {
    await depot.tracer({ ...p, tableau, format, colonnes: [], nbLignes: null, filtres: {}, resultat: "refuse" as const, motif, ...extra }).catch(() => false);
    return { statut: "refus", motif, message };
  };

  // 1. droits, vue, périmètre (calculés par la source côté serveur)
  const prep = await preparer(tableau);
  if (!prep.ok) {
    if (prep.auteurId !== undefined && prep.profil) {
      // N-04 : un refus compte dans la limite de 5 exports par 10 minutes (sinon on pourrait tester sans fin des identifiants d'offre ou de campagne)
      const id0 = { auteurId: prep.auteurId, profil: prep.profil, vue: prep.vue ?? "inconnue" };
      const consomme = await depot.consommer(prep.auteurId).catch(() => false);
      if (!consomme) return refus("debit", MESSAGES_EXPORT.debit, id0, prep.trace ? { filtres: prep.trace } : {});
      await refus(prep.motif, "", id0, prep.trace ? { filtres: prep.trace } : {});
    }
    return { statut: "refus", motif: prep.motif, message: prep.motif === "vue" ? MESSAGES_EXPORT.vue : prep.motif === "indisponible" ? MESSAGES_EXPORT.indisponible : MESSAGES_EXPORT.droits };
  }
  const id = { auteurId: prep.auteurId, profil: prep.profil, vue: prep.vue };

  // 2. débit
  if (!(await depot.consommer(prep.auteurId))) return refus("debit", MESSAGES_EXPORT.debit, id);

  // 3. colonnes et filtres : tout ce qui n'est pas dans la liste autorisée refuse l'export entier
  const autorisees = new Map(prep.colonnes.map((c) => [c.cle, c]));
  const brutes = demande.colonnes;
  if (!Array.isArray(brutes) || brutes.length === 0 || brutes.length > autorisees.size || new Set(brutes).size !== brutes.length || brutes.some((c) => typeof c !== "string" || !autorisees.has(c))) {
    return refus("colonne_interdite", MESSAGES_EXPORT.colonne, id);
  }
  const colonnes = (brutes as string[]).map((c) => autorisees.get(c)!);
  const filtresBruts = demande.filtres === undefined || demande.filtres === null ? {} : demande.filtres;
  if (typeof filtresBruts !== "object" || Array.isArray(filtresBruts)) return refus("colonne_interdite", MESSAGES_EXPORT.colonne, id);
  const filtres: Record<string, string> = {};
  for (const [k, v] of Object.entries(filtresBruts as Record<string, unknown>)) {
    if (!autorisees.has(k) || typeof v !== "string" || v.length > 50) return refus("colonne_interdite", MESSAGES_EXPORT.colonne, id, { colonnes: colonnes.map((c) => c.cle) });
    if (v.trim() !== "") filtres[k] = v;
  }
  let tri: { cle: string; sens: Sens } | null = null;
  if (demande.tri !== undefined && demande.tri !== null) {
    const t = demande.tri as { cle?: unknown; sens?: unknown };
    if (typeof t !== "object" || typeof t.cle !== "string" || !autorisees.has(t.cle) || (t.sens !== "asc" && t.sens !== "desc")) return refus("colonne_interdite", MESSAGES_EXPORT.colonne, id);
    tri = { cle: t.cle, sens: t.sens };
  }
  const recherche = typeof demande.recherche === "string" ? demande.recherche.trim().slice(0, 50) : "";

  // 4. les lignes : les mêmes filtres que l'écran, sur toutes les pages
  let lignes = prep.lignes.filter((l) =>
    Object.entries(filtres).every(([k, f]) => correspondFiltre(l.textes[k] ?? "", f, autorisees.get(k)?.choix === true)) &&
    (recherche === "" || !prep.filtrerRecherche || prep.filtrerRecherche(l, recherche)),
  );
  if (tri) lignes = trierPar(lignes, tri, (l, cle) => l.tris?.[cle] ?? l.textes[cle] ?? "");
  const tracable = { colonnes: colonnes.map((c) => c.cle), filtres: { ...filtres, ...(recherche ? { recherche: true } : {}) } as Record<string, string | boolean> };
  // Les filtres de TEXTE libre ne sont jamais copiés : seuls les filtres par liste (codes) le sont
  for (const k of Object.keys(tracable.filtres)) if (k !== "recherche" && autorisees.get(k)?.choix !== true) tracable.filtres[k] = true;
  Object.assign(tracable.filtres, prep.trace ?? {});
  if (lignes.length === 0) return refus("vide", MESSAGES_EXPORT.vide, id, { ...tracable, nbLignes: 0 });
  if (lignes.length > PLAFOND_LIGNES) return refus("plafond", MESSAGES_EXPORT.trop(lignes.length), id, { ...tracable, nbLignes: lignes.length });

  // 5. la trace d'abord : si elle ne peut pas être écrite, pas d'export
  const ecrite = await depot.tracer({ ...id, tableau, format, ...tracable, nbLignes: lignes.length, resultat: "reussi", motif: null }).catch(() => false);
  if (!ecrite) return { statut: "refus", motif: "journal", message: MESSAGES_EXPORT.technique };

  // 6. feuille « Informations » (D-212) : qui exporte, quand, quoi, avec quels filtres exacts et sur quel périmètre
  const filtresLignes: [string, string][] = Object.entries(filtres).map(([k, v]) => [`Filtre : ${autorisees.get(k)?.titre ?? k}`, v]);
  const informations: [string, Cellule][] = [
    ["Rapport", TABLEAUX[tableau].titre],
    ["Exporté par", `${prep.auteurNom ? `${prep.auteurNom}, ` : ""}${NOMS_PROFIL[prep.profil]}`],
    ["Date et heure (Paris)", dateHeureParis(maintenant)],
    ["Vue", NOMS_VUE[prep.vue]],
    ["Périmètre", prep.perimetre ?? perimetreParDefaut(prep.vue)],
    ...(prep.infos ?? []),
    ...(filtresLignes.length ? filtresLignes : ([[prep.infos?.length ? "Filtres de colonnes" : "Filtres", prep.infos?.length ? "Aucun filtre supplémentaire" : "Aucun filtre"]] as [string, string][])),
    ["Recherche", recherche || "Aucune"],
    ["Tri", tri ? `${autorisees.get(tri.cle)?.titre ?? tri.cle} (${SENS[tri.sens]})` : "Ordre affiché à l'écran"],
    ["Colonnes exportées", colonnes.map((c) => c.titre).join(", ")],
    ["Format", format === "csv" ? "CSV" : "Excel"],
    ["Nombre de lignes", lignes.length],
    ["Confidentialité", estExportStats(tableau) ? MENTION_STATS : MENTION],
    ...(tableau === "candidats" ? ([["Conservation", MENTION_CANDIDATS]] as [string, string][]) : []),
  ];
  if (format === "csv") {
    // le CSV n'a qu'une feuille : le tableau d'abord, puis une ligne vide et le bloc « Informations » (mêmes lignes que dans l'Excel)
    const tableauCsv = construireCsv(colonnes.map((c) => ({ titre: c.titre, format: c.format })), lignes.map((l) => colonnes.map((c) => l.valeurs[c.cle] ?? "")));
    const info = construireCsv([{ titre: "Informations" }, { titre: "Valeur" }], informations.map(([k, v]) => [k, v]));
    const octets = new Uint8Array(tableauCsv.length + 2 + info.length - 3);
    octets.set(tableauCsv, 0);
    octets.set(new TextEncoder().encode("\r\n"), tableauCsv.length);
    octets.set(info.slice(3), tableauCsv.length + 2); // sans le BOM de la seconde partie
    return { statut: "ok", nomFichier: nomFichier(tableau, maintenant, "csv"), octets, nbLignes: lignes.length };
  }
  const feuilleInfos: Feuille = { nom: "Informations", colonnes: [{ titre: "Information" }, { titre: "Valeur" }], lignes: informations.map(([k, v]) => [k, v]) };
  const rub = prep.rubriques;
  if (rub && colonnes.some((c) => c.cle === rub.colonne) && colonnes.some((c) => c.cle === rub.categorie) && colonnes.some((c) => c.cle === rub.valeur)) {
    // D-630 : une feuille par rubrique, sans les filtres (ils sont dans « Informations »), avec graphique natif
    const reste = colonnes.filter((c) => c.cle !== rub.colonne);
    const groupes = new Map<string, LigneExport[]>();
    for (const l of lignes) { const k = l.textes[rub.colonne] ?? ""; groupes.set(k, [...(groupes.get(k) ?? []), l]); }
    const pris = new Set<string>(["informations"]);
    const feuillesRub: Feuille[] = [...groupes.entries()].map(([nomRub, ls]) => {
      let nom = (nomRub || "Données").replace(/[\\/?*[\]:]/g, " ").trim().slice(0, 31) || "Données";
      for (let i = 2; pris.has(nom.toLowerCase()); i++) nom = `${nom.slice(0, 28)} ${i}`;
      pris.add(nom.toLowerCase());
      const iCat = reste.findIndex((c) => c.cle === rub.categorie), iVal = reste.findIndex((c) => c.cle === rub.valeur);
      const rows = ls.map((l) => reste.map((c) => l.valeurs[c.cle] ?? ""));
      const numeriques = rows.filter((x) => typeof x[iVal] === "number").length;
      return { nom, colonnes: reste.map((c) => ({ titre: c.titre, format: c.format })), lignes: rows,
        ...(numeriques >= 2 && iCat >= 0 && iVal >= 0 ? { graphique: { type: rub.formes?.[nomRub] ?? "colonnes", titre: nomRub, categories: iCat, valeurs: iVal } } : {}) };
    });
    return { statut: "ok", nomFichier: nomFichier(tableau, maintenant), octets: construireXlsx([...feuillesRub, feuilleInfos]), nbLignes: lignes.length };
  }
  const octets = construireXlsx([
    { nom: TABLEAUX[tableau].titre.replace(/[\\/?*[\]:]/g, " ").slice(0, 31), colonnes: colonnes.map((c) => ({ titre: c.titre, format: c.format })), lignes: lignes.map((l) => colonnes.map((c) => l.valeurs[c.cle] ?? "")) },
    feuilleInfos,
  ]);
  return { statut: "ok", nomFichier: nomFichier(tableau, maintenant), octets, nbLignes: lignes.length };
}
