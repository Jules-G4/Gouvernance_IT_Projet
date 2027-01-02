/**
 * Moteur d'import CSV des collaborateurs (logique pure, exécutée côté serveur).
 * Aucune écriture : il calcule ce qu'il faut enregistrer et le rapport (RG-GTA-01 à 43).
 */
import { genererEmailAuto } from "@/lib/recrutement/creation";
import {
  COLONNES_FACULTATIVES,
  COLONNES_OBLIGATOIRES,
  LIBELLES_COLONNES,
  LIGNES_MAX,
  TAILLE_MAX_OCTETS,
  TOUTES_COLONNES,
  type NomColonne,
} from "./constantes";
import { ACTION_REJET, analyserLigne, libelle, type AnalyseLigne } from "./ligne";
import { dateFr, decoderFichier, decouperChamps, decouperLignes, estLigneVide } from "./outils";
import type {
  Anomalie,
  Collaborateur,
  CollaborateurEnBase,
  Compteurs,
  ContexteImport,
  Conversions,
  LigneEnIncoherence,
  LigneRejetee,
  MiseAJour,
  ModificationSensible,
  ResultatImport,
} from "./types";

// ---------------------------------------------------------------------------
// Statut actif / inactif (RG-GTA-26, D-014)
// ---------------------------------------------------------------------------

export type Statut = { actif: true } | { actif: false; motif: "echu" | "a_venir"; date: string };

export function statutA(c: Pick<Collaborateur, "date_embauche" | "date_fin_contrat">, dateRef: string): Statut {
  if (c.date_embauche > dateRef) return { actif: false, motif: "a_venir", date: c.date_embauche };
  if (c.date_fin_contrat && c.date_fin_contrat < dateRef) return { actif: false, motif: "echu", date: c.date_fin_contrat };
  return { actif: true };
}

export const estActif = (c: Pick<Collaborateur, "date_embauche" | "date_fin_contrat">, dateRef: string) =>
  statutA(c, dateRef).actif;

// ---------------------------------------------------------------------------
// Refus du fichier entier
// ---------------------------------------------------------------------------

function compteursVides(): Compteurs {
  return {
    lues: 0,
    importees: 0,
    creees: 0,
    misesAJour: 0,
    sansChangement: 0,
    actives: 0,
    inactives: 0,
    rejetees: 0,
    incoherences: 0,
    avertissements: 0,
    lignesAvecAvertissement: 0,
    absentsDuFichier: 0,
  };
}

function refus(code: string, message: string, conversions: Conversions | null = null, lues = 0): ResultatImport {
  return {
    statut: "refuse",
    refus: { code, message },
    conversions,
    compteurs: { ...compteursVides(), lues },
    anomalies: [],
    creations: [],
    misesAJour: [],
    sansChangement: [],
    incoherences: [],
    rejets: [],
    remplacees: [],
    journal: [],
    modifieSaPropreFiche: null,
  };
}

/** 5001 → « 5 001 » (espace ordinaire, lisible partout). */
const milliers = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

function tailleMo(octets: number): string {
  return (octets / (1024 * 1024)).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " Mo";
}

// ---------------------------------------------------------------------------
// Comparaison pour le réimport (RG-GTA-28)
// ---------------------------------------------------------------------------

const CHAMPS_COMPARES: (keyof Collaborateur)[] = [
  "nom",
  "prenom",
  "email",
  "date_naissance",
  "date_embauche",
  "type_contrat",
  "code_service",
  "intitule_poste",
  "niveau_classification",
  "categorie",
  "salaire_brut_mensuel",
  "taux_temps_travail",
  "id_manager",
  "profil_acces",
  "niveau_formation",
  "competences_cles",
  "date_fin_contrat",
];

const CHAMPS_SENSIBLES: ModificationSensible["champ"][] = ["salaire_brut_mensuel", "profil_acces", "email", "id_manager"];

const egal = (a: unknown, b: unknown) => (typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 1e-9 : a === b);

/**
 * Fusionne une ligne du fichier avec la fiche en base : soldes jamais écrasés (D-015) ;
 * un solde absent en base (ancien freelance ou stagiaire) est chargé depuis le fichier.
 */
export function fusionnerAvecExistant(
  nouveau: Collaborateur,
  avant: CollaborateurEnBase,
): { apres: Collaborateur; champs: (keyof Collaborateur)[] } {
  const apres: Collaborateur = {
    ...nouveau,
    solde_cp: avant.solde_cp ?? nouveau.solde_cp,
    solde_rtt: avant.solde_rtt ?? nouveau.solde_rtt,
    // RG-GTA-261 : une colonne id_manager vide au réimport ne retire jamais un manager déjà enregistré (il ne se change que par un id_manager renseigné ou une correction RH)
    id_manager: nouveau.id_manager ?? avant.id_manager,
  };
  const champs = CHAMPS_COMPARES.filter((k) => !egal(avant[k], apres[k]));
  if (!egal(avant.solde_cp, apres.solde_cp)) champs.push("solde_cp");
  if (!egal(avant.solde_rtt, apres.solde_rtt)) champs.push("solde_rtt");
  return { apres, champs };
}

/** Avertissements de soldes différents au réimport (M-IMP-53). */
export function avertissementsSoldes(numero: number | null, nouveau: Collaborateur, avant: CollaborateurEnBase): Anomalie[] {
  const res: Anomalie[] = [];
  if (nouveau.solde_cp === null) return res; // freelance / stagiaire : soldes non chargés
  for (const [c, nom] of [
    ["solde_cp", "CP"],
    ["solde_rtt", "RTT"],
  ] as const) {
    const enBase = avant[c];
    const fichier = nouveau[c];
    if (enBase !== null && fichier !== null && !egal(enBase, fichier)) {
      res.push({
        ligne: numero,
        idCollaborateur: nouveau.id_collaborateur,
        colonne: c,
        valeur: String(fichier),
        niveau: "avertissement",
        code: "M-IMP-53",
        raison: `Solde ${nom} du fichier (${fichier}) différent du solde dans l'application (${enBase}).`,
        action: "Solde non modifié : c'est l'application qui fait foi après le premier import.",
      });
    }
  }
  return res;
}

export function modificationsSensibles(
  avant: CollaborateurEnBase,
  apres: Collaborateur,
  ligne: number | null,
): ModificationSensible[] {
  return CHAMPS_SENSIBLES.filter((k) => !egal(avant[k], apres[k])).map((k) => ({
    idCollaborateur: apres.id_collaborateur,
    champ: k,
    ancienne: avant[k] === null ? null : String(avant[k]),
    nouvelle: apres[k] === null ? null : String(apres[k]),
    ligne,
  }));
}

// ---------------------------------------------------------------------------
// Graphe hiérarchique
// ---------------------------------------------------------------------------

/** Cherche une boucle à partir de `depart` dans le graphe id → manager. Retourne le cycle ou null. */
function trouverBoucle(depart: number, managerDe: (id: number) => number | null): number[] | null {
  const chemin: number[] = [];
  const position = new Map<number, number>();
  let courant: number | null = depart;
  while (courant !== null) {
    if (position.has(courant)) return chemin.slice(position.get(courant)!);
    position.set(courant, chemin.length);
    chemin.push(courant);
    courant = managerDe(courant);
    if (chemin.length > 100000) return null;
  }
  return null;
}

/** Premier manager actif en remontant la chaîne (D-024). */
export function premierManagerActif(
  idManager: number | null,
  fiche: (id: number) => Collaborateur | undefined,
  dateRef: string,
): number | null {
  const vus = new Set<number>();
  let courant = idManager;
  while (courant !== null && !vus.has(courant)) {
    vus.add(courant);
    const c = fiche(courant);
    if (!c) return null;
    if (estActif(c, dateRef)) return courant;
    courant = c.id_manager;
  }
  return null;
}

/** Nombre de RH_ADMIN actifs dans un ensemble de fiches (RG-GTA-39). */
export function compterRhAdminActifs(fiches: Iterable<Collaborateur>, dateRef: string): number {
  let n = 0;
  for (const c of fiches) if (c.profil_acces === "RH_ADMIN" && estActif(c, dateRef)) n++;
  return n;
}

// ---------------------------------------------------------------------------
// Avertissements de contexte (manager, statut)
// ---------------------------------------------------------------------------

export function avertissementsContexte(
  c: Collaborateur,
  ligne: number | null,
  idManagerFichier: number | null,
  fiche: (id: number) => Collaborateur | undefined,
  managersEnAttente: ReadonlySet<number>,
  dateRef: string,
): Anomalie[] {
  const res: Anomalie[] = [];
  const av = (code: string, colonne: NomColonne | null, valeur: string | null, raison: string, action: string) =>
    res.push({ ligne, idCollaborateur: c.id_collaborateur, colonne, valeur, niveau: "avertissement", code, raison, action });

  // RG-GTA-26
  const st = statutA(c, dateRef);
  if (!st.actif) {
    if (st.motif === "echu")
      av("M-IMP-40", "date_fin_contrat", c.date_fin_contrat, `Contrat échu le ${dateFr(st.date)}.`, "Importé comme inactif (historique). Ne peut pas se connecter.");
    else av("M-IMP-41", "date_embauche", c.date_embauche, `Embauche à venir le ${dateFr(st.date)}.`, "Importé comme inactif jusqu'à cette date.");
  }

  // RG-GTA-23 : id_manager vide dans le fichier
  if (idManagerFichier === null) {
    av(
      "M-IMP-43",
      "id_manager",
      "(vide)",
      "Aucun manager renseigné.",
      `Importé sans manager. Absences et entretiens traités par le RH_ADMIN désigné pour le service ${c.code_service}.`,
    );
  } else if (c.id_manager !== null) {
    const m = fiche(c.id_manager);
    if (!m && managersEnAttente.has(c.id_manager)) {
      // RG-GTA-35
      av(
        "M-IMP-68",
        "id_manager",
        String(c.id_manager),
        `Manager ${c.id_manager} en attente de décision RH (incohérence).`,
        `Importé ; absences et entretiens traités par le RH_ADMIN désigné pour le service ${c.code_service} en attendant.`,
      );
    } else if (m) {
      const stm = statutA(m, dateRef);
      if (!stm.actif) {
        // RG-GTA-24
        const suivi = premierManagerActif(m.id_manager, fiche, dateRef);
        av(
          "M-IMP-42",
          "id_manager",
          String(c.id_manager),
          `Manager ${c.id_manager} inactif (${stm.motif === "echu" ? "contrat échu le" : "embauche à venir le"} ${dateFr(stm.date)}).`,
          suivi !== null
            ? `Importé ; rattachement à ${c.id_manager} conservé. Équipe suivie par le premier manager actif au-dessus : ${suivi}.`
            : `Importé ; rattachement à ${c.id_manager} conservé. Aucun manager actif au-dessus : RH_ADMIN désigné pour le service ${c.code_service}.`,
        );
      }
      // RG-GTA-25
      if (m.profil_acces === "COLLABORATEUR") {
        av(
          "M-IMP-47",
          "id_manager",
          String(c.id_manager),
          `Le manager ${c.id_manager} n'a pas le profil MANAGER : il ne pourra pas valider les absences.`,
          "Importé ; profil inchangé.",
        );
      }
    }
  }
  return res;
}

// ---------------------------------------------------------------------------
// Lecture du fichier
// ---------------------------------------------------------------------------

export interface LectureFichier {
  conversions: Conversions;
  globales: Anomalie[];
  lignes: { numero: number; brutes: Partial<Record<NomColonne, string>> | null; champsTrouves: number }[];
  nbColonnes: number;
}

export function lireFichier(octets: Uint8Array): LectureFichier | { refus: { code: string; message: string } } {
  // RG-GTA-38 : taille contrôlée en premier.
  if (octets.length > TAILLE_MAX_OCTETS) {
    return {
      refus: {
        code: "M-IMP-02",
        message: `Fichier trop volumineux : ${tailleMo(octets.length)} pour 1 Mo maximum. Vérifie qu'il s'agit bien du fichier des collaborateurs (environ 20 Ko pour 100 personnes) ; s'il contient des onglets ou des images, enregistre-le de nouveau au format CSV.`,
      },
    };
  }
  if (octets.length === 0) {
    return { refus: { code: "M-IMP-05", message: "Le fichier est vide. Vérifie que tu as déposé le bon fichier." } };
  }
  // RG-GTA-04, RG-GTA-05
  const dec = decoderFichier(octets);
  if (dec.illisible) {
    return {
      refus: {
        code: "M-IMP-04",
        message:
          "Le fichier n'est pas un CSV lisible. Il s'agit peut-être d'un classeur Excel ou d'un PDF renommé en .csv. Ouvre-le dans Excel et enregistre-le au format CSV, puis dépose-le de nouveau.",
      },
    };
  }
  const toutes = decouperLignes(dec.texte);
  const entete = toutes[0];
  const donnees = toutes.slice(1).filter((l) => !estLigneVide(l.texte));
  if (estLigneVide(entete.texte)) {
    return { refus: { code: "M-IMP-05", message: "Le fichier est vide. Vérifie que tu as déposé le bon fichier." } };
  }
  // RG-GTA-38 : nombre de lignes.
  if (donnees.length > LIGNES_MAX) {
    return {
      refus: {
        code: "M-IMP-03",
        message: `Fichier trop long : ${milliers(donnees.length)} lignes pour ${milliers(LIGNES_MAX)} maximum. Découpe-le en plusieurs fichiers et importe-les l'un après l'autre.`,
      },
    };
  }

  // RG-GTA-06 : séparateur déterminé à partir de l'en-tête.
  const reconnues = (sep: string) =>
    (decouperChamps(entete.texte, sep) ?? []).map((n) => n.trim().toLowerCase()).filter((n) => (TOUTES_COLONNES as string[]).includes(n)).length;
  const sep: "," | ";" = reconnues(";") >= 2 && reconnues(";") >= reconnues(",") ? ";" : ",";
  const noms = (decouperChamps(entete.texte, sep) ?? []).map((n) => n.trim().toLowerCase());
  if (noms.filter((n) => (TOUTES_COLONNES as string[]).includes(n)).length === 0) {
    return {
      refus: {
        code: "M-IMP-07",
        message:
          "Import refusé : aucune colonne n'a été reconnue dans la ligne 1. Le séparateur doit être la virgule ou le point-virgule. Dans Excel, enregistre le fichier au format « CSV UTF-8 » ou « CSV (séparateur : point-virgule) ».",
      },
    };
  }

  // RG-GTA-07 : colonnes en double, obligatoires absentes.
  const vus = new Set<string>();
  for (const n of noms) {
    if (n !== "" && vus.has(n)) {
      return {
        refus: {
          code: "M-IMP-08",
          message: `Import refusé : la colonne ${n} apparaît deux fois dans la ligne 1. Supprime l'une des deux colonnes, puis relance l'import.`,
        },
      };
    }
    vus.add(n);
  }
  const manquantes = COLONNES_OBLIGATOIRES.filter((c) => !vus.has(c));
  if (manquantes.length > 0) {
    const pluriel = manquantes.length > 1;
    return {
      refus: {
        code: "M-IMP-06",
        message: `Import refusé : ${pluriel ? "colonnes obligatoires absentes" : "colonne obligatoire absente"} : ${manquantes.join(", ")}. Aucun collaborateur n'a été importé ni modifié. Ajoute ${pluriel ? "ces colonnes" : "cette colonne"} dans la ligne 1 de ton fichier (le nom doit être écrit exactement ainsi), puis relance l'import.`,
      },
    };
  }
  if (donnees.length === 0) {
    return {
      refus: {
        code: "M-IMP-05",
        message: "Le fichier ne contient aucun collaborateur : seule la ligne d'en-tête est présente. Vérifie que tu as déposé le bon fichier.",
      },
    };
  }

  const globales: Anomalie[] = [];
  const glob = (code: string, colonne: NomColonne | null, valeur: string | null, raison: string, action: string) =>
    globales.push({ ligne: 1, idCollaborateur: null, colonne, valeur, niveau: "avertissement", code, raison, action });
  for (const c of COLONNES_FACULTATIVES) {
    if (!vus.has(c)) glob("M-IMP-57", c, null, `Colonne facultative absente : ${c}.`, "Import effectué sans cette information.");
  }
  for (const n of noms) {
    if (!(TOUTES_COLONNES as string[]).includes(n)) {
      glob("M-IMP-58", null, n === "" ? "(vide)" : n, `Colonne non reconnue, ignorée : ${n === "" ? "(sans nom)" : n}.`, "Cette colonne n'a pas été lue.");
    }
  }

  const lignes = donnees.map((l) => {
    const champs = decouperChamps(l.texte, sep);
    if (!champs || champs.length !== noms.length) {
      return { numero: l.numero, brutes: null, champsTrouves: champs ? champs.length : -1 };
    }
    const brutes: Partial<Record<NomColonne, string>> = {};
    noms.forEach((n, i) => {
      if ((TOUTES_COLONNES as string[]).includes(n)) brutes[n as NomColonne] = champs[i];
    });
    return { numero: l.numero, brutes, champsTrouves: champs.length };
  });

  return {
    conversions: {
      encodage: dec.encodage,
      encodageConverti: dec.encodage !== "UTF-8",
      separateur: sep,
      separateurConverti: sep === ";",
      dates: { naissance: 0, embauche: 0, finContrat: 0, total: 0 },
      nombres: 0,
      intitules: { total: 0, detail: [] },
    },
    globales,
    lignes,
    nbColonnes: noms.length,
  };
}

// ---------------------------------------------------------------------------
// Analyse complète
// ---------------------------------------------------------------------------

export function analyserImport(octets: Uint8Array, ctx: ContexteImport): ResultatImport {
  const lecture = lireFichier(octets);
  if ("refus" in lecture) return refus(lecture.refus.code, lecture.refus.message);
  const { conversions, globales } = lecture;
  const dateRef = ctx.dateReference;

  // 1. Analyse ligne par ligne.
  const analyses: AnalyseLigne[] = [];
  const malformees: LigneRejetee[] = [];
  for (const l of lecture.lignes) {
    if (!l.brutes) {
      // RG-GTA-08
      const raison =
        l.champsTrouves < 0
          ? "Ligne malformée : un guillemet n'est jamais fermé. Une valeur contenant une virgule doit être entre guillemets."
          : `Ligne malformée : ${l.champsTrouves} champs trouvés, ${lecture.nbColonnes} attendus. Il manque ou il y a en trop un séparateur ; une valeur contenant une virgule doit être entre guillemets.`;
      malformees.push({
        ligne: l.numero,
        idCollaborateur: null,
        anomalies: [{ ligne: l.numero, idCollaborateur: null, colonne: null, valeur: null, niveau: "rejet", code: "M-IMP-21", raison, action: ACTION_REJET }],
      });
      continue;
    }
    const a = analyserLigne(l.numero, l.brutes, conversions.separateur === ";");
    conversions.dates.naissance += a.datesConverties.naissance;
    conversions.dates.embauche += a.datesConverties.embauche;
    conversions.dates.finContrat += a.datesConverties.finContrat;
    conversions.nombres += a.nombresConvertis;
    analyses.push(a);
  }
  conversions.dates.total = conversions.dates.naissance + conversions.dates.embauche + conversions.dates.finContrat;

  // 1 bis. D-193 : e-mail absent = adresse automatique (initiale du prénom + nom @entreprise.fr, 1, 2, 3… si prise) ; une fiche existante garde son adresse.
  {
    const prises = new Set<string>([...ctx.existants.values()].map((c) => c.email.toLowerCase()));
    for (const a of analyses) if (a.valeurs.email) prises.add(a.valeurs.email.toLowerCase());
    for (const a of analyses) {
      if (a.rejets.length > 0 || a.valeurs.email !== "" || a.idCollaborateur === null || !a.valeurs.prenom || !a.valeurs.nom) continue;
      const existant = ctx.existants.get(a.idCollaborateur);
      const adresse = existant ? existant.email : genererEmailAuto(a.valeurs.prenom, a.valeurs.nom, prises);
      prises.add(adresse.toLowerCase());
      a.valeurs.email = adresse;
      if (a.collaborateur) a.collaborateur.email = adresse;
      a.avertissements.push({
        ligne: a.ligne, idCollaborateur: a.idCollaborateur, colonne: "email", valeur: adresse, niveau: "information", code: "M-IMP-70",
        raison: existant ? "Adresse e-mail absente du fichier : l'adresse déjà enregistrée est conservée." : "Adresse e-mail absente du fichier : adresse créée automatiquement (première lettre du prénom + nom).",
        action: "Importé avec cette adresse, qui sert d'identifiant de connexion.",
      });
    }
  }

  // 2. Unicité de l'identifiant et de l'e-mail (RG-GTA-12, RG-GTA-13), dans l'ordre du fichier.
  const emailFichierDe = new Map<number, string>();
  for (const a of analyses) {
    if (a.idCollaborateur !== null && a.rejets.length === 0 && !emailFichierDe.has(a.idCollaborateur)) {
      emailFichierDe.set(a.idCollaborateur, a.valeurs.email);
    }
  }
  const idsEnBaseParEmail = new Map<string, number>();
  for (const c of ctx.existants.values()) idsEnBaseParEmail.set(c.email, c.id_collaborateur);

  const idReserve = new Map<number, AnalyseLigne>();
  const emailReserve = new Map<string, AnalyseLigne>();
  for (const a of analyses) {
    if (a.rejets.length > 0 || a.idCollaborateur === null) continue;
    const autre = idReserve.get(a.idCollaborateur);
    if (autre) {
      a.rejets.push({
        ligne: a.ligne,
        idCollaborateur: a.idCollaborateur,
        colonne: "id_collaborateur",
        valeur: String(a.idCollaborateur),
        niveau: "rejet",
        code: "M-IMP-25",
        raison: `Identifiant ${a.idCollaborateur} déjà présent ligne ${autre.ligne}. À corriger : attribue un identifiant unique ou supprime la ligne en double.`,
        action: ACTION_REJET,
      });
      continue;
    }
    const memeEmail = emailReserve.get(a.valeurs.email);
    if (memeEmail) {
      a.rejets.push({
        ligne: a.ligne,
        idCollaborateur: a.idCollaborateur,
        colonne: "email",
        valeur: a.valeurs.email,
        niveau: "rejet",
        code: "M-IMP-27",
        raison: `Adresse déjà utilisée ligne ${memeEmail.ligne} (${memeEmail.idCollaborateur}). L'e-mail sert d'identifiant de connexion et doit être unique. À corriger : donne une adresse différente à l'un des deux.`,
        action: ACTION_REJET,
      });
      continue;
    }
    const titulaire = idsEnBaseParEmail.get(a.valeurs.email);
    if (titulaire !== undefined && titulaire !== a.idCollaborateur) {
      const emailFutur = emailFichierDe.get(titulaire);
      if (emailFutur === undefined || emailFutur === a.valeurs.email) {
        a.rejets.push({
          ligne: a.ligne,
          idCollaborateur: a.idCollaborateur,
          colonne: "email",
          valeur: a.valeurs.email,
          niveau: "rejet",
          code: "M-IMP-28",
          raison: `Adresse déjà utilisée par le collaborateur ${titulaire} dans l'application. À corriger : choisis une autre adresse.`,
          action: ACTION_REJET,
        });
        continue;
      }
    }
    idReserve.set(a.idCollaborateur, a);
    emailReserve.set(a.valeurs.email, a);
  }

  // 3. Manager inexistant (RG-GTA-22) : contrôle après lecture de toutes les lignes.
  const existe = (id: number) => idReserve.has(id) || ctx.existants.has(id);
  for (const a of idReserve.values()) {
    const idm = a.valeurs.id_manager === "" ? null : Number(a.valeurs.id_manager);
    if (idm !== null && idm !== a.idCollaborateur && !existe(idm)) {
      a.incoherences.push({
        ligne: a.ligne,
        idCollaborateur: a.idCollaborateur,
        colonne: "id_manager",
        valeur: String(idm),
        niveau: "incoherence",
        code: "M-IMP-44",
        raison: `Manager ${idm} introuvable (aucun collaborateur ne porte cet identifiant).`,
        action: "En attente de décision RH (pas de compte ; fiche existante non modifiée).",
      });
      a.collaborateur = null;
    }
  }

  // 4. Répartition : importées / en incohérence.
  const importees: AnalyseLigne[] = [];
  const enIncoherence: AnalyseLigne[] = [];
  for (const a of idReserve.values()) {
    if (a.incoherences.length > 0) enIncoherence.push(a);
    else importees.push(a);
  }
  const idsEnIncoherence = new Set(enIncoherence.map((a) => a.idCollaborateur!));

  // 5. Manager = soi-même et boucles (RG-GTA-22, points 3 et 4).
  const avertissementsHierarchie = new Map<number, Anomalie[]>();
  const pousser = (a: AnalyseLigne, an: Anomalie) => {
    const l = avertissementsHierarchie.get(a.ligne) ?? [];
    l.push(an);
    avertissementsHierarchie.set(a.ligne, l);
  };
  const finale = new Map<number, Collaborateur>(); // fiches après import (base + fichier)
  for (const c of ctx.existants.values()) finale.set(c.id_collaborateur, c);
  const ligneDe = new Map<number, AnalyseLigne>();
  for (const a of importees) {
    const c = a.collaborateur!;
    if (c.id_manager === c.id_collaborateur) {
      c.id_manager = null;
      pousser(a, {
        ligne: a.ligne,
        idCollaborateur: c.id_collaborateur,
        colonne: "id_manager",
        valeur: String(c.id_collaborateur),
        niveau: "avertissement",
        code: "M-IMP-45",
        raison: "Le collaborateur est indiqué comme son propre manager.",
        action: "Importé sans manager.",
      });
    }
    finale.set(c.id_collaborateur, c);
    ligneDe.set(c.id_collaborateur, a);
  }
  for (;;) {
    let boucle: number[] | null = null;
    for (const a of importees) {
      boucle = trouverBoucle(a.collaborateur!.id_collaborateur, (id) => finale.get(id)?.id_manager ?? null);
      if (boucle) break;
    }
    if (!boucle) break;
    // Le lien de la ligne la plus basse dans le fichier est supprimé.
    const candidats = boucle.filter((id) => ligneDe.has(id));
    const coupe = candidats.sort((x, y) => ligneDe.get(y)!.ligne - ligneDe.get(x)!.ligne)[0];
    const a = ligneDe.get(coupe)!;
    const i = boucle.indexOf(coupe);
    const ordre = [...boucle.slice(i), ...boucle.slice(0, i), coupe];
    a.collaborateur!.id_manager = null;
    pousser(a, {
      ligne: a.ligne,
      idCollaborateur: coupe,
      colonne: "id_manager",
      valeur: ordre[1] !== undefined ? String(ordre[1]) : null,
      niveau: "avertissement",
      code: "M-IMP-46",
      raison: `Boucle hiérarchique détectée : ${ordre.join(" → ")}.`,
      action: "Lien vers le manager supprimé pour cette ligne. À corriger : vérifie la colonne id_manager.",
    });
  }

  // 6. Avertissements de contexte, création / mise à jour, journal.
  const anomaliesLignes: Anomalie[] = [];
  const creations: ResultatImport["creations"] = [];
  const misesAJour: MiseAJour[] = [];
  const sansChangement: number[] = [];
  const journal: ModificationSensible[] = [];
  const managersEnAttente = new Set([...idsEnIncoherence].filter((id) => !ctx.existants.has(id)));
  const detailIntitules = new Map<string, { de: string; vers: string; lignes: number }>();
  let actives = 0;
  let modifieSaPropreFiche: string[] | null = null;
  const lignesAvertissement = new Set<number>();

  const parLigne = new Map<number, Anomalie[]>();
  const ajouter = (an: Anomalie[]) => {
    for (const x of an) {
      const l = parLigne.get(x.ligne!) ?? [];
      l.push(x);
      parLigne.set(x.ligne!, l);
    }
  };

  for (const a of importees) {
    const c = a.collaborateur!;
    const idManagerFichier = a.valeurs.id_manager === "" ? null : Number(a.valeurs.id_manager);
    const av = [
      ...a.avertissements,
      ...(avertissementsHierarchie.get(a.ligne) ?? []),
      ...avertissementsContexte(c, a.ligne, idManagerFichier, (id) => finale.get(id), managersEnAttente, dateRef),
    ];
    if (estActif(c, dateRef)) actives++;
    if (a.intituleCorrige) {
      const k = a.intituleCorrige.de;
      const d = detailIntitules.get(k) ?? { ...a.intituleCorrige, lignes: 0 };
      d.lignes++;
      detailIntitules.set(k, d);
    }
    const avant = ctx.existants.get(c.id_collaborateur);
    if (!avant) {
      creations.push({ ...c, ligne: a.ligne });
    } else {
      const { apres, champs } = fusionnerAvecExistant(c, avant);
      av.push(...avertissementsSoldes(a.ligne, c, avant));
      if (champs.length === 0) {
        sansChangement.push(c.id_collaborateur);
      } else {
        misesAJour.push({ ligne: a.ligne, avant, apres, champs });
        const sensibles = modificationsSensibles(avant, apres, a.ligne);
        journal.push(...sensibles);
        for (const s of sensibles) {
          if (s.champ === "profil_acces")
            av.push({
              ligne: a.ligne,
              idCollaborateur: c.id_collaborateur,
              colonne: "profil_acces",
              valeur: s.nouvelle,
              niveau: "avertissement",
              code: "M-IMP-54",
              raison: `Profil d'accès modifié : ${s.ancienne} → ${s.nouvelle}.`,
              action: "Mis à jour ; les droits changent dès la prochaine action de la personne.",
            });
          if (s.champ === "salaire_brut_mensuel")
            av.push({
              ligne: a.ligne,
              idCollaborateur: c.id_collaborateur,
              colonne: "salaire_brut_mensuel",
              valeur: null,
              niveau: "avertissement",
              code: "M-IMP-55",
              raison: "Salaire modifié.",
              action: "Mis à jour ; anciens et nouveaux montants dans le journal des modifications.",
            });
        }
        // RG-GTA-40
        if (ctx.auteurId !== null && c.id_collaborateur === ctx.auteurId) {
          modifieSaPropreFiche = champs.map((k) => (k in LIBELLES_COLONNES ? LIBELLES_COLONNES[k as NomColonne].toLowerCase() : String(k)));
        }
      }
    }
    if (av.length > 0) lignesAvertissement.add(a.ligne);
    ajouter(av);
  }

  // 7. Lignes rejetées (toutes les anomalies listées, RG-GTA-02) et lignes en incohérence.
  const rejets: LigneRejetee[] = [...malformees];
  for (const a of analyses) {
    if (a.rejets.length === 0) continue;
    const toutes = [...a.rejets, ...a.incoherences.map((x) => ({ ...x, niveau: "rejet" as const, action: ACTION_REJET }))];
    rejets.push({ ligne: a.ligne, idCollaborateur: a.idCollaborateur, anomalies: toutes });
  }
  for (const r of rejets) ajouter(r.anomalies);
  const incoherences: LigneEnIncoherence[] = enIncoherence.map((a) => ({
    ligne: a.ligne,
    idCollaborateur: a.idCollaborateur!,
    nom: a.valeurs.nom,
    prenom: a.valeurs.prenom,
    existant: ctx.existants.has(a.idCollaborateur!),
    valeurs: a.valeurs,
    anomalies: a.incoherences,
    propositionTaux: a.propositionTaux,
    intituleCorrige: a.intituleCorrige !== null,
  }));
  for (const i of incoherences) ajouter(i.anomalies);

  // 8. RG-GTA-34 : lignes en attente remplacées par ce réimport.
  const idsLus = new Set(analyses.map((a) => a.idCollaborateur).filter((x): x is number => x !== null));
  const remplacees = [...ctx.enAttente].filter((id) => idsLus.has(id));

  // 9. Anomalies globales en tête.
  const globalesFinales = [...globales];
  if (modifieSaPropreFiche) {
    globalesFinales.unshift({
      ligne: null,
      idCollaborateur: ctx.auteurId,
      colonne: null,
      valeur: null,
      niveau: "avertissement",
      code: "M-IMP-56",
      raison: `Cet import modifie ta propre fiche (${ctx.auteurId}) : ${modifieSaPropreFiche.join(", ")}.`,
      action: "Mis à jour ; modification tracée.",
    });
  }
  const absents = [...ctx.existants.keys()].filter((id) => !idsLus.has(id)).length;
  if (ctx.existants.size > 0 && absents > 0) {
    globalesFinales.push({
      ligne: null,
      idCollaborateur: null,
      colonne: null,
      valeur: null,
      niveau: "information",
      code: "M-IMP-59",
      raison: `${absents} collaborateur${absents > 1 ? "s" : ""} présent${absents > 1 ? "s" : ""} dans l'application ${absents > 1 ? "sont absents" : "est absent"} du fichier.`,
      action: "Ni supprimés ni désactivés.",
    });
  }

  conversions.intitules.detail = [...detailIntitules.values()];
  conversions.intitules.total = conversions.intitules.detail.reduce((s, d) => s + d.lignes, 0);

  const anomaliesTriees = [...parLigne.keys()].sort((x, y) => x - y).flatMap((l) => parLigne.get(l)!);
  anomaliesLignes.push(...anomaliesTriees);
  const anomalies = [...globalesFinales, ...anomaliesLignes];

  const compteurs: Compteurs = {
    lues: lecture.lignes.length,
    importees: importees.length,
    creees: creations.length,
    misesAJour: misesAJour.length,
    sansChangement: sansChangement.length,
    actives,
    inactives: importees.length - actives,
    rejetees: rejets.length,
    incoherences: incoherences.length,
    avertissements: anomalies.filter((x) => x.niveau === "avertissement").length,
    lignesAvecAvertissement: lignesAvertissement.size,
    absentsDuFichier: ctx.existants.size > 0 ? absents : 0,
  };

  // 10. RG-GTA-39 : jamais zéro RH_ADMIN actif après l'import (les lignes en incohérence ne comptent pas).
  if (compterRhAdminActifs(finale.values(), dateRef) === 0) {
    const r = refus(
      "M-IMP-11",
      "Import refusé : après cet import, plus aucun RH_ADMIN ne serait actif et l'application ne pourrait plus être administrée. Aucun collaborateur n'a été importé ni modifié. Vérifie les colonnes profil_acces et date_fin_contrat, puis relance l'import.",
      conversions,
      lecture.lignes.length,
    );
    return r;
  }

  return {
    statut: "termine",
    refus: null,
    conversions,
    compteurs,
    anomalies,
    creations,
    misesAJour,
    sansChangement,
    incoherences,
    rejets: rejets.sort((x, y) => x.ligne - y.ligne),
    remplacees,
    journal,
    modifieSaPropreFiche,
  };
}

export { libelle };
