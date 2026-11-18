/**
 * testeur-qa : fabrique les CSV piégés (copies FICTIVES, docs/donnees/* n'est jamais modifié) dans
 * docs/recette/csv-pieges/, puis les passe dans le MOTEUR d'import (en local, sans base) et affiche un résumé.
 *
 * Usage (depuis la racine du dépôt) :
 *   npx tsx docs/recette/scripts/pieges-csv.ts generer      -> écrit les fichiers
 *   npx tsx docs/recette/scripts/pieges-csv.ts executer     -> écrit les fichiers + joue le moteur (base vide, puis base chargée)
 *
 * Les attendus du plan (docs/recette/plan-recette.md) viennent des règles RG-GTA-xx, pas de ce résumé :
 * ce script ne fait que montrer ce que le moteur répond, pour comparaison.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { analyserImport } from "@/lib/import/moteur";
import type { Collaborateur, ContexteImport, ResultatImport } from "@/lib/import/types";

const RACINE = process.cwd();
const SORTIE = path.join(RACINE, "docs", "recette", "csv-pieges");
const conforme = readFileSync(path.join(RACINE, "docs", "donnees", "collaborateurs.csv"), "utf-8");
const originalOctets = new Uint8Array(readFileSync(path.join(RACINE, "docs", "donnees", "collaborateurs_original_cp1252.csv")));
const DATE_REF = "2026-11-30";

type Tab = string[][];
const tab = (t: string): Tab => t.split(/\r?\n/).filter((l) => l !== "").map((l) => l.split(","));
const enTexte = (t: Tab) => t.map((l) => l.join(",")).join("\n") + "\n";
const ENTETE = tab(conforme)[0];

/** Copie du fichier conforme avec des cellules remplacées : { 1004: { nom: "=1+1" } }. */
function copie(modifs: Record<number, Record<string, string>>): Tab {
  return tab(conforme).map((l, i) => {
    if (i === 0) return l;
    const m = modifs[Number(l[0])];
    if (!m) return l;
    const c = [...l];
    for (const [col, v] of Object.entries(m)) {
      const k = ENTETE.indexOf(col);
      if (k < 0) throw new Error("colonne inconnue " + col);
      c[k] = v;
    }
    return c;
  });
}
/** Mini fichier : en-tête + quelques lignes modifiées (les lignes non modifiées d'une base chargée sont sans effet). */
function mini(ids: number[], modifs: Record<number, Record<string, string>>): Tab {
  const t = copie(modifs);
  return [t[0], ...t.slice(1).filter((l) => ids.includes(Number(l[0])))];
}
const personneFictive = (id: number, extra: Record<string, string> = {}): string[] => {
  const base: Record<string, string> = {
    id_collaborateur: String(id), nom: "TESTEUR", prenom: "Fictif", email: `fictif${id}@entreprise.fr`,
    date_naissance: "1990-01-01", date_embauche: "2025-01-01", type_contrat: "CDI", code_service: "IT",
    intitule_poste: "Testeur fictif", niveau_classification: "TAM N1", salaire_brut_mensuel: "2000.00",
    taux_temps_travail: "1.0", solde_cp: "0", solde_rtt: "0", id_manager: "1002", profil_acces: "COLLABORATEUR",
    niveau_formation: "Bac+3", competences_cles: "Test", date_fin_contrat: "", ...extra,
  };
  return ENTETE.map((c) => base[c]);
};

interface Fichier { nom: string; contenu: string | Uint8Array; categorie: "A refus entier" | "B rejets seuls" | "C incoherences" | "D modifie la base" | "E nouvelles personnes"; cas: string }
const F: Fichier[] = [];
const ajouter = (nom: string, contenu: string | Uint8Array, categorie: Fichier["categorie"], cas: string) => F.push({ nom, contenu, categorie, cas });

// --- A. Fichiers refusés en entier (la base ne change pas ; une ligne « Refusé » apparaît dans l'historique)
ajouter("A01-sans-colonne-email.csv", enTexte(tab(conforme).map((l) => l.filter((_, j) => j !== ENTETE.indexOf("email")))), "A refus entier", "RG-GTA-07 : colonne email absente");
ajouter("A02-vide.csv", "", "A refus entier", "RG-GTA-04 : fichier vide (0 octet)");
ajouter("A03-entete-seul.csv", ENTETE.join(",") + "\n", "A refus entier", "RG-GTA-04 : en-tête seul");
ajouter("A04-lignes-vides-seulement.csv", ENTETE.join(",") + "\n\n\n\n", "A refus entier", "RG-GTA-04 : que des lignes vides");
ajouter("A05-pas-un-csv.csv", new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d, 0x49, 0x48, 0x44, 0x52, 0xff, 0xfe, 0, 1, 2, 3, 0, 0, 0, 0]), "A refus entier", "RG-GTA-04 : image PNG renommée .csv");
ajouter("A06-classeur-renomme.csv", new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0, 6, 0, 8, 0, 0, 0, 0x21, 0, 0xde, 0xad, 0xbe, 0xef, 0, 0, 0, 0]), "A refus entier", "CT-IMP-15 : classeur Excel (zip) renommé .csv");
ajouter("A07-texte.txt", conforme, "A refus entier", "CT-IMP-15 : bonne donnée mais extension .txt");
ajouter("A08-colonne-en-double.csv", enTexte(tab(conforme).map((l, i) => [...l, i === 0 ? "email" : l[3]])), "A refus entier", "RG-GTA-07 : colonne email en double");
ajouter("A09-zero-rh-admin.csv", enTexte(copie({ 1014: { profil_acces: "MANAGER" }, 1015: { profil_acces: "MANAGER" }, 1091: { profil_acces: "MANAGER" }, 1093: { profil_acces: "MANAGER" }, 1095: { profil_acces: "MANAGER" } })), "A refus entier", "RG-GTA-39 : les 5 RH_ADMIN actifs passés MANAGER — doit être refusé. ATTENTION : si l'application l'accepte, les 5 RH perdent leur accès (voir plan)");
{
  const lignes = ["a".repeat(30) + ",x"];
  let gros = ENTETE.join(",") + "\n";
  const ligne = "1001,MEYER,Sophie,s.meyer@entreprise.fr,1981-11-24,2022-02-01,CDI,RH,Gestionnaire paie,Employé N3,2151.01,1.0,0.3,0.7,1006,COLLABORATEUR,Bac+3," + "x".repeat(200) + ",\n";
  while (gros.length < 1_250_000) gros += ligne;
  void lignes;
  ajouter("A10-trop-volumineux-1-2-Mo.csv", gros, "A refus entier", "RG-GTA-38 : plus de 1 Mo");
  let long = ENTETE.join(",") + "\n";
  for (let i = 0; i < 5001; i++) long += "1,a\n";
  ajouter("A11-5001-lignes.csv", long, "A refus entier", "RG-GTA-38 : 5 001 lignes de données, moins de 1 Mo");
}

// --- B. Rejets automatiques sur une base déjà chargée (les autres lignes sont identiques à la base : aucun changement)
ajouter("B01-nom-vide-1036.csv", enTexte(copie({ 1036: { nom: "" } })), "B rejets seuls", "RG-GTA-09 / CDC §4.2 : nom vide ligne 37");
ajouter("B02-date-embauche-2015-13-01.csv", enTexte(copie({ 1001: { date_embauche: "2015-13-01" } })), "B rejets seuls", "RG-GTA-11 : date 2015-13-01 (1001, ligne 2)");
ajouter("B03-date-naissance-31-02-2020.csv", enTexte(copie({ 1002: { date_naissance: "31/02/2020" } })), "B rejets seuls", "RG-GTA-11 : date 31/02/2020 (1002, ligne 3) ; valeur masquée à l'historique");
ajouter("B04-doublon-id-1042.csv", enTexte([...copie({}), copie({}).find((l) => l[0] === "1042")!.map((v, j) => (j === ENTETE.indexOf("email") ? "autre.adresse@entreprise.fr" : v))]), "B rejets seuls", "RG-GTA-12 : seconde ligne 1042 en ligne 102 → « Identifiant 1042 déjà présent ligne 43 »");
ajouter("B05-doublon-email-1060.csv", enTexte(copie({ 1060: { email: "c.fontaine@entreprise.fr" } })), "B rejets seuls", "RG-GTA-13 : e-mail de 1004 repris par 1060 (ligne 61) → seconde occurrence rejetée");
ajouter("B06-email-invalide-1004.csv", enTexte(copie({ 1004: { email: "c.fontaine-entreprise.fr" } })), "B rejets seuls", "RG-GTA-13 : e-mail sans @");
ajouter("B07-solde-treize-1004.csv", enTexte(copie({ 1004: { solde_cp: "treize" } })), "B rejets seuls", "RG-GTA-17 : solde_cp = « treize »");
ajouter("B08-salaire-abc-1004.csv", enTexte(copie({ 1004: { salaire_brut_mensuel: "abc" } })), "B rejets seuls", "RG-GTA-03 critère 4 : « abc » en clair à l'écran de fin d'import, « valeur masquée » ensuite");
ajouter("B09-formule-nom-1004.csv", enTexte(copie({ 1004: { nom: "=1+1" } })), "B rejets seuls", "RG-GTA-36 : valeur commençant par =");
ajouter("B10-formule-intitule-1005.csv", enTexte(copie({ 1005: { intitule_poste: "+1+1" } })), "B rejets seuls", "CT-IMP-16 : valeur commençant par +");
ajouter("B11-intitule-256-caracteres-1004.csv", enTexte(copie({ 1004: { intitule_poste: "x".repeat(256) } })), "B rejets seuls", "RG-GTA-37 : 256 caractères → rejet");
ajouter("B12-ligne-malformee-1049.csv", enTexte(tab(conforme).map((l, i) => (i === 0 || l[0] !== "1049" ? l : l.filter((_, j) => j !== 3)))), "B rejets seuls", "RG-GTA-08 : une virgule en moins ligne 50 (18 champs au lieu de 19)");
ajouter("B13-fin-avant-embauche-1054.csv", enTexte(copie({ 1054: { date_fin_contrat: "2025-04-30", date_embauche: "2025-05-01" } })), "B rejets seuls", "RG-GTA-19 : fin de contrat avant l'embauche. ATTENTION : la ligne 1054 est rejetée donc la fiche ne change pas");
ajouter("B14-code-FIN-et-date-invalide-1097.csv", enTexte(copie({ 1097: { code_service: "FIN", date_embauche: "2020-13-01" } })), "B rejets seuls", "RG-GTA-02 : rejet prioritaire sur l'incohérence, les deux anomalies listées");
ajouter("B15-date-29-02-2025.csv", enTexte(copie({ 1005: { date_naissance: "29/02/2025" } })), "B rejets seuls", "RG-GTA-11 : 29/02/2025 (année non bissextile) → rejet");

// --- C. Lignes mises « en incohérence » (valeurs inconnues ; sur une base chargée, la fiche existante reste inchangée : RG-GTA-34)
ajouter("C01-interim-1042.csv", enTexte(copie({ 1042: { type_contrat: "Interim" } })), "C incoherences", "RG-GTA-14 : Interim (1042, ligne 43)");
ajouter("C02-code-FIN-1097.csv", enTexte(copie({ 1097: { code_service: "FIN" } })), "C incoherences", "RG-GTA-15 : code FIN (1097, ligne 98)");
ajouter("C03-taux-80-1023.csv", enTexte(copie({ 1023: { taux_temps_travail: "80" } })), "C incoherences", "RG-GTA-18 : taux 80 → proposition 0,8");
ajouter("C04-salaire-0-1004.csv", enTexte(copie({ 1004: { salaire_brut_mensuel: "0" } })), "C incoherences", "RG-GTA-18 : salaire 0, sans proposition");
ajouter("C05-manager-9999-1001.csv", enTexte(copie({ 1001: { id_manager: "9999" } })), "C incoherences", "RG-GTA-22 : manager 9999 introuvable");
ajouter("C06-taux-0-8-pourcent-1042.csv", enTexte(copie({ 1042: { taux_temps_travail: "0.8%" } })), "C incoherences", "D-045 / RG-GTA-18 : « 0.8% » lu comme 0,008 → incohérence sans proposition");
ajouter("C07-taux-80-pourcent-1023.csv", enTexte(copie({ 1023: { taux_temps_travail: "80%" } })), "C incoherences", "D-037 point 10 : « 80% » → proposition 0,8");
ajouter("C08-jeu-matrice-3-9.csv", enTexte([ENTETE, ...mini([1004, 1005, 1002, 1091], { 1004: { code_service: "MARKETING" }, 1005: { taux_temps_travail: "80" }, 1002: { id_manager: "9999" }, 1091: { code_service: "PRESIDENCE", salaire_brut_mensuel: "6000.00" } }).slice(1), personneFictive(1101, { type_contrat: "Interim" })]), "C incoherences", "Jeu de la matrice §3.9 (CT-INC-01 à 22) : 1004 MARKETING, 1005 taux 80, 1002 manager 9999, 1091 PRESIDENCE + salaire (ligne qui concerne un RH_ADMIN), 1101 Interim (nouvelle personne)");
ajouter("C10-taux-80-1024-manager.csv", enTexte(copie({ 1024: { taux_temps_travail: "80" } })), "C incoherences", "RG-GTA-35 : 1024 (ligne 25) en incohérence ; ses 6 subordonnés importés avec « Manager 1024 en attente de décision RH »");
ajouter("C09-ligne-deux-incoherences-1004.csv", enTexte(copie({ 1004: { code_service: "FIN", taux_temps_travail: "80" } })), "C incoherences", "RG-GTA-31 cas limite : une seule entrée avec deux anomalies");

// --- E. Nouvelles personnes fictives (n'existent pas en base)
ajouter("E01-nouvelle-personne-valide-1101.csv", enTexte([ENTETE, personneFictive(1101)]), "E nouvelles personnes", "RG-GTA-29 : crée 1101 et son compte (à utiliser sur une base de test) ; sert aussi à tester le réimport");
ajouter("E02-nouvelle-personne-html-1101.csv", enTexte([ENTETE, personneFictive(1101, { nom: "<img src=x onerror=alert(1)>", type_contrat: "Interim" })]), "E nouvelles personnes", "CT-IMP-17 : balise dans le nom, en incohérence (aucune fenêtre ne doit s'ouvrir)");
ajouter("E03-cdd-sans-date-de-fin-1101.csv", enTexte([ENTETE, personneFictive(1101, { type_contrat: "CDD" })]), "E nouvelles personnes", "RG-GTA-21 : CDD sans date de fin → importé actif avec avertissement (crée 1101)");
ajouter("E04-solde-negatif-1101.csv", enTexte([ENTETE, personneFictive(1101, { solde_cp: "-2.0" })]), "E nouvelles personnes", "RG-GTA-18 / 36 : solde négatif → pas de rejet, avertissement (crée 1101)");
ajouter("E05-age-15-ans-1101.csv", enTexte([ENTETE, personneFictive(1101, { date_naissance: "2012-03-25" })]), "E nouvelles personnes", "RG-GTA-20 : âge à l'embauche < 16 ans → avertissement (crée 1101)");
ajouter("E06-classification-inconnue-1101.csv", enTexte([ENTETE, personneFictive(1101, { niveau_classification: "Agent de maîtrise" })]), "E nouvelles personnes", "RG-GTA-42 : catégorie « Non déterminée » + avertissement (crée 1101)");
ajouter("E07-pourcentage-et-virgule-original.csv", "", "E nouvelles personnes", "(non généré)");
F.pop();

// --- D. Modifient les fiches existantes : à jouer sur une base de TEST uniquement (voir plan §0)
ajouter("D01-salaire-1004-9999.csv", enTexte(mini([1004], { 1004: { salaire_brut_mensuel: "9999.00" } })), "D modifie la base", "CT-IMP-04 : fichier à envoyer en appel direct par 1004 (doit être refusé) ; en import RH : trace de modification de salaire (CT-IMP-21)");
ajouter("D02-profil-1004-rh-admin.csv", enTexte(mini([1004], { 1004: { profil_acces: "RH_ADMIN" } })), "D modifie la base", "CT-IMP-22 / CT-AUTH-04 : 1004 devient RH_ADMIN (changement de profil tracé, effet immédiat)");
ajouter("D03-salaire-1091-6000.csv", enTexte(mini([1091], { 1091: { salaire_brut_mensuel: "6000.00" } })), "D modifie la base", "RG-GTA-40 / CT-IMP-26 : l'auteur modifie sa propre fiche");
ajouter("D04-profil-1002-collaborateur.csv", enTexte(copie({ 1002: { profil_acces: "COLLABORATEUR" } })), "D modifie la base", "RG-GTA-25 : 5 avertissements « manager sans profil MANAGER » (1004, 1008, 1009, 1010, 1011)");
ajouter("D05-boucle-1094-1002.csv", enTexte(copie({ 1094: { id_manager: "1002" } })), "D modifie la base", "RG-GTA-22 : boucle hiérarchique 1094 ↔ 1002 → « Boucle hiérarchique détectée » ligne 95");
ajouter("D06-cdd-1054-sans-fin.csv", enTexte(copie({ 1054: { date_fin_contrat: "" } })), "D modifie la base", "RG-GTA-21 : CDD sans date de fin → actif + avertissement (ligne 55)");
ajouter("D07-nom-minuscule-1001.csv", enTexte(copie({ 1001: { nom: "Meyer " } })), "D modifie la base", "RG-GTA-16 : « Meyer » → MEYER (sans changement attendu si déjà MEYER)");
ajouter("D08-fin-contrat-1054-2026-12-31.csv", enTexte(copie({ 1054: { date_fin_contrat: "2026-12-31" } })), "D modifie la base", "RG-GTA-26 : bascule actif → inactif le 01/01/2027 sans réimport");
ajouter("D09-email-1004-majuscules.csv", enTexte(copie({ 1004: { email: "C.Fontaine@Entreprise.fr" } })), "D modifie la base", "RG-GTA-13 : e-mail mis en minuscules (sans changement attendu)");

// ---------------------------------------------------------------------------------------------
function ecrire() {
  mkdirSync(SORTIE, { recursive: true });
  for (const f of F) writeFileSync(path.join(SORTIE, f.nom), f.contenu);
  const md = ["# Fichiers CSV piégés (données fictives)", "", "Copies fabriquées par `docs/recette/scripts/pieges-csv.ts` à partir de `docs/donnees/collaborateurs.csv` (jamais modifié). Aucune donnée réelle : la personne « TESTEUR Fictif » (1101) est inventée.", "", "| Fichier | Catégorie | Ce que le fichier teste |", "|---|---|---|", ...F.map((f) => `| \`${f.nom}\` | ${f.categorie} | ${f.cas} |`), ""].join("\n");
  writeFileSync(path.join(SORTIE, "LISEZ-MOI.md"), md);
  console.log(`${F.length} fichiers écrits dans docs/recette/csv-pieges/`);
}

const resume = (r: ResultatImport) => {
  if (r.statut === "refuse") return `REFUSÉ — ${r.refus?.message}`;
  const c = r.compteurs;
  return `lues ${c.lues} | importées ${c.importees} (créées ${c.creees}, maj ${c.misesAJour}, sans chgt ${c.sansChangement}; act ${c.actives}/inact ${c.inactives}) | rejetées ${c.rejetees} | incoh. ${c.incoherences} | avert. ${c.avertissements} sur ${c.lignesAvecAvertissement} lignes`;
};
const detailRejets = (r: ResultatImport) => r.rejets.map((x) => `    rejet l.${x.ligne} (${x.idCollaborateur ?? "id illisible"}) : ` + x.anomalies.map((a) => `[${a.colonne ?? "-"}] « ${String(a.valeur ?? "").slice(0, 30)} » ${a.raison}`).join(" ; ")).join("\n");
const detailInc = (r: ResultatImport) => r.incoherences.map((x) => `    incoh. l.${x.ligne} (${x.idCollaborateur}, existant=${x.existant}${x.propositionTaux != null ? ", proposition taux " + x.propositionTaux : ""}) : ` + x.anomalies.map((a) => a.raison).join(" ; ")).join("\n");

function executer() {
  const vide: ContexteImport = { dateReference: DATE_REF, auteurId: 1091, existants: new Map(), enAttente: new Set() };
  const r0 = analyserImport(originalOctets, { ...vide, auteurId: null });
  const base = new Map<number, Collaborateur>();
  for (const c of r0.creations) { const { ligne: _l, ...f } = c; base.set(c.id_collaborateur, f); }
  const chargee: ContexteImport = { dateReference: DATE_REF, auteurId: 1091, existants: base, enAttente: new Set() };
  console.log("=== Référence : fichier remis (Windows-1252) dans une base vide ===\n" + resume(r0));
  console.log("conversions :", JSON.stringify({ enc: r0.conversions?.encodage, sep: r0.conversions?.separateur, dates: r0.conversions?.dates.total, intitules: r0.conversions?.intitules.total }));
  const r1 = analyserImport(originalOctets, chargee);
  console.log("=== Réimport du fichier remis sur la base chargée ===\n" + resume(r1));
  for (const mode of [["BASE VIDE", vide], ["BASE CHARGÉE (état de la version en ligne)", chargee]] as const) {
    console.log(`\n################ ${mode[0]} ################`);
    for (const f of F) {
      const o = typeof f.contenu === "string" ? new TextEncoder().encode(f.contenu) : f.contenu;
      const r = analyserImport(o, mode[1]);
      console.log(`\n- ${f.nom}\n  ${resume(r)}`);
      const d = detailRejets(r); if (d && r.rejets.length <= 4) console.log(d);
      const di = detailInc(r); if (di && r.incoherences.length <= 6) console.log(di);
      if (r.statut !== "refuse") {
        const ex = r.anomalies.filter((a) => a.niveau === "avertissement" && r.compteurs.avertissements < 80 && !["M-IMP-40", "M-IMP-42", "M-IMP-43", "M-IMP-48", "M-IMP-66"].includes(a.code)).slice(0, 4);
        for (const a of ex) console.log(`    avert. l.${a.ligne ?? "-"} : ${a.raison}`);
        if (r.modifieSaPropreFiche) console.log("    modifie sa propre fiche :", r.modifieSaPropreFiche.join(", "));
        if (r.journal.length) console.log("    journal :", r.journal.map((j) => `${j.idCollaborateur} ${j.champ}`).join(", "));
      }
    }
  }
}

const mode = process.argv[2];
if (mode === "generer" || mode === "executer") ecrire();
if (mode === "executer") executer();
if (!mode) console.log("Usage : npx tsx docs/recette/scripts/pieges-csv.ts generer|executer");
