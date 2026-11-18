/**
 * Sources d'export des 3 tableaux de l'import (RG-GTA-104 à 106, D-059 : levée de D-027 Q-UX-04) : RH_ADMIN en vue RH seulement.
 * Salaire et date de naissance : toujours « valeur masquée » ; jamais de nom ni de prénom de collaborateur ; l'auteur d'un rejet
 * ou d'une correction est exporté par son identifiant ; les commentaires libres ne sont pas exportés (ils peuvent contenir
 * une information personnelle). Fonctions pures : les données sont lues par l'appelant, après contrôle du rôle ET de la vue.
 */
import type { LigneAnomalie, LigneImport, LigneRejet, TraceCorrection } from "@/lib/donnees-import";
import type { ColonneExport, LigneExport, Preparation } from "@/lib/export/moteur";
import { dateHeure } from "@/lib/format";
import { COR, HISTORIQUE_REJETS, NIVEAUX, STATUTS_IMPORT } from "@/lib/libelles";
import { valeurAffichee } from "@/lib/masquage";
import { LIBELLES_COLONNES, type NomColonne } from "./constantes";

type Moi = { id: number };
const ok = (moi: Moi, colonnes: ColonneExport[], lignes: LigneExport[]): Preparation => ({ ok: true, auteurId: moi.id, profil: "RH_ADMIN", vue: "rh", colonnes, lignes });
const ligne = (cles: string[], v: (string | number | null)[], t?: string[]): LigneExport => ({
  valeurs: Object.fromEntries(cles.map((c, i) => [c, v[i] ?? ""])),
  textes: Object.fromEntries(cles.map((c, i) => [c, t?.[i] ?? String(v[i] ?? "")])),
});
/** « Adresse e-mail (email) » : libellé et nom technique (D-027 Q-UX-03). */
const colonneLibelle = (c: string | null) => (!c ? "" : LIBELLES_COLONNES[c as NomColonne] ? `${LIBELLES_COLONNES[c as NomColonne]} (${c})` : c);

export function preparerAvertissements(moi: Moi, anomalies: LigneAnomalie[], etat: (a: LigneAnomalie) => string): Preparation {
  const cles = ["ligne", "id", "colonne", "valeur", "raison", "niveau", "etat"];
  const colonnes: ColonneExport[] = [
    { cle: "ligne", titre: "Ligne" }, { cle: "id", titre: "Identifiant" }, { cle: "colonne", titre: "Colonne" }, { cle: "valeur", titre: "Valeur en cause" },
    { cle: "raison", titre: "Raison" }, { cle: "niveau", titre: "Niveau", choix: true }, { cle: "etat", titre: "État", choix: true },
  ];
  return ok(moi, colonnes, anomalies.filter((a) => a.niveau !== "conversion").map((a) =>
    ligne(cles, [a.ligne, a.id_collaborateur, colonneLibelle(a.colonne), valeurAffichee(a.colonne, a.valeur) ?? "", a.raison, NIVEAUX[a.niveau]?.libelle ?? a.niveau, etat(a)]),
  ));
}

export function preparerRejets(moi: Moi, rejets: LigneRejet[], corrections: TraceCorrection[]): Preparation {
  const cles = ["decision", "import", "ligne", "id", "colonne", "valeur", "raison", "type", "auteur", "motif"];
  const debut: ColonneExport[] = HISTORIQUE_REJETS.colonnes.slice(0, 7).map((t, i) => ({ cle: cles[i], titre: t }));
  const colonnes: ColonneExport[] = debut
    .concat([{ cle: "type", titre: "Type", choix: true }, { cle: "auteur", titre: "Auteur (identifiant)" }, { cle: "motif", titre: "Motif" }]);
  const lignes = rejets.map((r) => {
    const d = Array.isArray(r.details) ? r.details : [];
    return ligne(cles, [
      dateHeure(r.decide_le), r.imports ? `${dateHeure(r.imports.debute_le)} · ${r.imports.nom_fichier}` : "", r.ligne, r.id_collaborateur,
      d.map((x) => colonneLibelle(x.colonne ?? null)).join(" ; "), d.map((x) => valeurAffichee(x.colonne ?? null, x.valeur ?? null) ?? "(vide)").join(" ; "),
      d.map((x) => x.raison ?? "").join(" "), HISTORIQUE_REJETS.types[r.type] ?? r.type, r.auteur_id, r.motif ?? "",
    ]);
  });
  for (const c of corrections) {
    const ch = c.changements ?? [];
    lignes.push(ligne(cles, [
      dateHeure(c.cree_le), c.imports ? `${dateHeure(c.imports.debute_le)} · ${c.imports.nom_fichier}` : "", null, c.id_collaborateur,
      ch.map((x) => colonneLibelle(x.colonne)).join(" ; "), ch.map((x) => `${valeurAffichee(x.colonne, x.avant) ?? "(vide)"} → ${valeurAffichee(x.colonne, x.apres) ?? "(vide)"}`).join(" ; "),
      c.type === "corrige" ? COR.traceTypes.corrige : COR.traceTypes.verifie, HISTORIQUE_REJETS.types[c.type === "corrige" ? "avertissement_corrige" : "avertissement_verifie"], c.auteur_id, c.motif ?? "",
    ]));
  }
  return ok(moi, colonnes, lignes);
}

export function preparerHistoriqueImports(moi: Moi, imports: LigneImport[]): Preparation {
  const cles = ["date", "auteur", "fichier", "statut", "lues", "importees", "rejetees", "incoherences", "avertissements"];
  const colonnes: ColonneExport[] = [
    { cle: "date", titre: "Date" }, { cle: "auteur", titre: "Auteur" }, { cle: "fichier", titre: "Fichier" }, { cle: "statut", titre: "Statut", choix: true },
    { cle: "lues", titre: "Lignes lues" }, { cle: "importees", titre: "Importées" }, { cle: "rejetees", titre: "Rejetées" },
    { cle: "incoherences", titre: "En incohérence" }, { cle: "avertissements", titre: "Avertissements" },
  ];
  return ok(moi, colonnes, imports.map((i) => ligne(cles, [
    dateHeure(i.debute_le), i.auteur_libelle, i.nom_fichier, STATUTS_IMPORT[i.statut] ?? i.statut,
    i.compteurs?.lues ?? null, i.compteurs?.importees ?? null, i.compteurs?.rejetees ?? null, i.compteurs?.incoherences ?? null, i.compteurs?.avertissements ?? null,
  ])));
}
