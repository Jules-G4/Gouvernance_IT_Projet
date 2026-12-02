/**
 * Analyse d'une ligne isolée (sans contexte) : normalisation, conversions, rejets, incohérences
 * et avertissements qui ne dépendent que de la ligne elle-même.
 * Réutilisée à la validation manuelle d'une ligne en incohérence (RG-GTA-32 : mêmes contrôles).
 */
import {
  AGE_MIN_EMBAUCHE,
  CODES_SERVICE,
  COLONNES_DATE,
  COLONNES_DECIMALES,
  COLONNES_SENSIBLES,
  COLONNES_TEXTE,
  CORRECTIONS_INTITULES,
  LIBELLES_COLONNES,
  LONGUEUR_MAX_VALEUR,
  PROFILS_ACCES,
  TABLE_CATEGORIES,
  TOUTES_COLONNES,
  TYPES_CONTRAT,
  VALEURS_OBLIGATOIRES,
  type Categorie,
  type CodeService,
  type NomColonne,
  type ProfilAcces,
  type TypeContrat,
} from "./constantes";
import { ageA, cleSansAccents, lireDate, lireDecimal, lireEntierPositif, nombreFichier, tronquer } from "./outils";
import type { Anomalie, Collaborateur, ValeursLigne } from "./types";

export const ACTION_REJET = "Ligne non importée, aucun compte créé.";
export const ACTION_INCOHERENCE = "En attente de décision RH (pas de compte ; fiche existante non modifiée).";

export const libelle = (c: NomColonne) => `${LIBELLES_COLONNES[c]} (${c})`;

export interface AnalyseLigne {
  ligne: number;
  idCollaborateur: number | null;
  valeurs: ValeursLigne;
  /** Collaborateur construit si aucune anomalie de rejet ni d'incohérence de ligne. */
  collaborateur: Collaborateur | null;
  rejets: Anomalie[];
  incoherences: Anomalie[];
  /** Avertissements qui ne dépendent que de la ligne. */
  avertissements: Anomalie[];
  datesConverties: { naissance: number; embauche: number; finContrat: number };
  nombresConvertis: number;
  intituleCorrige: { de: string; vers: string } | null;
  propositionTaux: number | null;
}

function trouver<T extends string>(liste: readonly T[], v: string): T | null {
  const k = v.trim().toUpperCase();
  return liste.find((x) => x.toUpperCase() === k) ?? null;
}

export function categorieDe(niveau: string): Categorie | null {
  return TABLE_CATEGORIES[cleSansAccents(niveau)] ?? null;
}

/**
 * @param brutes valeurs lues dans le fichier (par nom de colonne ; colonne absente = "").
 * @param separateurPointVirgule true si le fichier utilise « ; » (virgule décimale convertie, RG-GTA-06).
 */
export function analyserLigne(
  numero: number,
  brutes: Partial<Record<NomColonne, string>>,
  separateurPointVirgule: boolean,
): AnalyseLigne {
  const valeurs = {} as ValeursLigne;
  for (const c of TOUTES_COLONNES) valeurs[c] = (brutes[c] ?? "").trim(); // RG-GTA-16

  const rejets: Anomalie[] = [];
  const incoherences: Anomalie[] = [];
  const avertissements: Anomalie[] = [];
  const datesConverties = { naissance: 0, embauche: 0, finContrat: 0 };
  let nombresConvertis = 0;
  let idCollaborateur: number | null = null;

  const anomalie = (
    niveau: Anomalie["niveau"],
    code: string,
    colonne: NomColonne | null,
    valeur: string | null,
    raison: string,
    action: string,
    proposition?: number,
  ): Anomalie => ({
    ligne: numero,
    idCollaborateur: null, // renseigné en fin d'analyse
    colonne,
    valeur: valeur === null ? null : tronquer(valeur),
    niveau,
    code,
    raison,
    action,
    ...(proposition !== undefined ? { proposition } : {}),
  });
  const rejet = (code: string, c: NomColonne | null, v: string | null, raison: string) =>
    rejets.push(anomalie("rejet", code, c, v, raison, ACTION_REJET));
  const incoherence = (code: string, c: NomColonne, v: string, raison: string, proposition?: number) =>
    incoherences.push(anomalie("incoherence", code, c, v, raison, ACTION_INCOHERENCE, proposition));
  const avertir = (code: string, c: NomColonne | null, v: string | null, raison: string, action: string) =>
    avertissements.push(anomalie("avertissement", code, c, v, raison, action));

  // Colonnes « bloquées » par un rejet : on n'enchaîne pas d'autres contrôles dessus.
  const bloquee = new Set<NomColonne>();

  // 1. Longueur (RG-GTA-37) et formules (RG-GTA-36), valeur obligatoire vide (RG-GTA-09).
  for (const c of TOUTES_COLONNES) {
    const v = valeurs[c];
    const n = Array.from(v).length;
    if (n > LONGUEUR_MAX_VALEUR) {
      rejet("M-IMP-36", c, v, `Valeur trop longue (${n} caractères, maximum ${LONGUEUR_MAX_VALEUR}). À corriger : raccourcis la valeur.`);
      bloquee.add(c);
      continue;
    }
    if (COLONNES_TEXTE.includes(c) && /^[=+\-@]/.test(v)) {
      rejet(
        "M-IMP-37",
        c,
        v,
        "Valeur interdite : une valeur ne peut pas commencer par =, +, - ou @ (protection contre les formules de tableur). À corriger : retire ce caractère en début de cellule.",
      );
      bloquee.add(c);
      continue;
    }
    // D-193 : e-mail vide avec prénom et nom présents = adresse créée automatiquement (initiale du prénom + nom @entreprise.fr) après l'analyse des lignes
    if (c === "email" && v === "" && valeurs.nom !== "" && valeurs.prenom !== "" && !bloquee.has("nom") && !bloquee.has("prenom")) continue;
    if (v === "" && VALEURS_OBLIGATOIRES.includes(c)) {
      rejet("M-IMP-20", c, "(vide)", `Valeur obligatoire manquante. À corriger : renseigne ${c}.`);
      bloquee.add(c);
    }
  }
  const ok = (c: NomColonne) => !bloquee.has(c) && valeurs[c] !== "";

  // 2. Identifiant (RG-GTA-12).
  if (ok("id_collaborateur")) {
    idCollaborateur = lireEntierPositif(valeurs.id_collaborateur);
    if (idCollaborateur === null) {
      rejet(
        "M-IMP-24",
        "id_collaborateur",
        valeurs.id_collaborateur,
        `Identifiant invalide : ${valeurs.id_collaborateur}. L'identifiant doit être un nombre entier (ex. 1042).`,
      );
    } else {
      valeurs.id_collaborateur = String(idCollaborateur);
    }
  }

  // 3. Normalisations (RG-GTA-16).
  if (ok("nom")) valeurs.nom = valeurs.nom.toLocaleUpperCase("fr-FR");
  if (ok("email")) {
    valeurs.email = valeurs.email.toLowerCase();
    // RG-GTA-13 : forme partie@domaine.ext
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeurs.email)) {
      rejet("M-IMP-26", "email", valeurs.email, `Adresse e-mail invalide : ${valeurs.email}. Forme attendue : prenom.nom@entreprise.fr.`);
    }
  }

  // 4. Dates (RG-GTA-10, RG-GTA-11).
  const datesOk: Partial<Record<NomColonne, string>> = {};
  for (const c of COLONNES_DATE) {
    if (!ok(c)) continue;
    const l = lireDate(valeurs[c]);
    if (l.statut === "ok") {
      if (l.convertie) {
        if (c === "date_naissance") datesConverties.naissance++;
        else if (c === "date_embauche") datesConverties.embauche++;
        else datesConverties.finContrat++;
      }
      valeurs[c] = l.iso;
      datesOk[c] = l.iso;
    } else if (l.statut === "invalide") {
      rejet(
        "M-IMP-22",
        c,
        valeurs[c],
        `Date invalide : ${valeurs[c]} n'existe pas dans le calendrier. À corriger : saisis une date réelle au format AAAA-MM-JJ ou JJ/MM/AAAA.`,
      );
    } else {
      rejet(
        "M-IMP-23",
        c,
        valeurs[c],
        `Date non reconnue : ${valeurs[c]}. Formats acceptés : AAAA-MM-JJ (ex. 2015-09-01) ou JJ/MM/AAAA (ex. 01/09/2015).`,
      );
    }
  }

  // 5. Nombres (RG-GTA-17) et virgule décimale d'un fichier à point-virgule (RG-GTA-06).
  const nombres: Partial<Record<NomColonne, number>> = {};
  let tauxEnPourcentage = false;
  for (const c of COLONNES_DECIMALES) {
    if (!ok(c)) continue;
    let v = valeurs[c];
    if (separateurPointVirgule && /^-?\d+,\d+%?$/.test(v.replace(/\s*%$/, "%"))) {
      v = v.replace(",", ".");
      nombresConvertis++;
    }
    // D-037 (10) et D-045 : un taux saisi avec « % » (« 80% », « 0,8 % ») est lu comme un
    // pourcentage ; la valeur avant le signe est gardée ici et divisée par 100 à l'étape 8.
    if (c === "taux_temps_travail" && /\s*%$/.test(v)) {
      tauxEnPourcentage = true;
      v = v.replace(/\s*%$/, "");
    }
    const n = lireDecimal(v);
    if (n === null) {
      rejet(
        "M-IMP-32",
        c,
        valeurs[c],
        `${c} : nombre attendu, valeur reçue « ${valeurs[c]} ». À corriger : chiffres uniquement, avec un point décimal (ex. 3200.00 ; 12.5), sans espace ni symbole € ou %.`,
      );
    } else {
      nombres[c] = n;
      valeurs[c] = v;
    }
  }
  let idManager: number | null = null;
  if (ok("id_manager")) {
    idManager = lireEntierPositif(valeurs.id_manager);
    if (idManager === null) {
      rejet(
        "M-IMP-32",
        "id_manager",
        valeurs.id_manager,
        `id_manager : nombre entier attendu, valeur reçue « ${valeurs.id_manager} ». À corriger : indique l'identifiant du manager (ex. 1094) ou laisse la cellule vide.`,
      );
    } else {
      valeurs.id_manager = String(idManager);
    }
  }

  // 6. RG-GTA-19 : fin de contrat antérieure à l'embauche.
  if (datesOk.date_fin_contrat && datesOk.date_embauche && datesOk.date_fin_contrat < datesOk.date_embauche) {
    rejet(
      "M-IMP-35",
      "date_fin_contrat",
      valeurs.date_fin_contrat,
      `La date de fin de contrat (${valeurs.date_fin_contrat}) est antérieure à la date d'embauche (${valeurs.date_embauche}). À corriger : vérifie les deux dates.`,
    );
  }

  // 7. Listes fermées (RG-GTA-14, RG-GTA-15) → incohérence.
  let typeContrat: TypeContrat | null = null;
  if (ok("type_contrat")) {
    typeContrat = trouver(TYPES_CONTRAT, valeurs.type_contrat);
    if (typeContrat) valeurs.type_contrat = typeContrat;
    else
      incoherence(
        "M-IMP-29",
        "type_contrat",
        valeurs.type_contrat,
        `Type de contrat « ${valeurs.type_contrat} » non autorisé. Valeurs autorisées : ${TYPES_CONTRAT.join(", ")}.`,
      );
  }
  let profil: ProfilAcces | null = null;
  if (ok("profil_acces")) {
    profil = trouver(PROFILS_ACCES, valeurs.profil_acces);
    if (profil) valeurs.profil_acces = profil;
    else
      incoherence(
        "M-IMP-30",
        "profil_acces",
        valeurs.profil_acces,
        `Profil d'accès « ${valeurs.profil_acces} » non autorisé. Valeurs autorisées : ${PROFILS_ACCES.join(", ")}.`,
      );
  }
  let codeService: CodeService | null = null;
  if (ok("code_service")) {
    codeService = trouver(CODES_SERVICE, valeurs.code_service);
    if (codeService) valeurs.code_service = codeService;
    else
      incoherence(
        "M-IMP-31",
        "code_service",
        valeurs.code_service,
        `Code service « ${valeurs.code_service} » non autorisé. Codes autorisés : ${CODES_SERVICE.join(", ")}.`,
      );
  }

  // 8. Plages (RG-GTA-18, D-022, D-028).
  let propositionTaux: number | null = null;
  const taux = nombres.taux_temps_travail;
  const arrondi = (x: number) => Math.round(x * 100000) / 100000;
  if (taux !== undefined && tauxEnPourcentage) {
    // D-045 : « p % » = p ÷ 100. Toujours en incohérence (D-037 : même traitement que « 80 ») ;
    // proposition de conversion seulement si p est strictement supérieur à 1 et au plus 100 (D-028).
    if (taux > 1 && taux <= 100) {
      propositionTaux = arrondi(taux / 100);
      incoherence(
        "M-IMP-33",
        "taux_temps_travail",
        `${valeurs.taux_temps_travail}%`,
        `Taux de temps de travail hors limites : ${valeurs.taux_temps_travail}%. Attendu : entre 0 et 1 (ex. 0.8 pour 80 %, 1.0 pour un temps plein). Proposition : ${valeurs.taux_temps_travail}% → ${propositionTaux}.`,
        propositionTaux,
      );
    } else {
      const lu = String(arrondi(taux / 100)).replace(".", ",");
      incoherence(
        "M-IMP-33",
        "taux_temps_travail",
        `${valeurs.taux_temps_travail}%`,
        `Taux de temps de travail impossible : ${valeurs.taux_temps_travail}% est lu comme un pourcentage, soit ${lu}. Attendu : entre 0 et 1 (ex. 0.8 pour 80 %, 1.0 pour un temps plein).`,
      );
    }
  } else if (taux !== undefined && !(taux > 0 && taux <= 1)) {
    if (taux > 1 && taux <= 100) propositionTaux = arrondi(taux / 100);
    incoherence(
      "M-IMP-33",
      "taux_temps_travail",
      valeurs.taux_temps_travail,
      `Taux de temps de travail hors limites : ${valeurs.taux_temps_travail}. Attendu : entre 0 et 1 (ex. 0.8 pour 80 %, 1.0 pour un temps plein).` +
        (propositionTaux !== null ? ` Proposition : ${valeurs.taux_temps_travail} → ${propositionTaux}.` : ""),
      propositionTaux ?? undefined,
    );
  }
  const salaire = nombres.salaire_brut_mensuel;
  if (salaire !== undefined && salaire <= 0) {
    incoherence("M-IMP-34", "salaire_brut_mensuel", valeurs.salaire_brut_mensuel, `Salaire brut mensuel nul ou négatif : ${valeurs.salaire_brut_mensuel}.`);
  }

  // 9. Intitulé de poste (RG-GTA-41, D-034) : liste fermée, comparaison exacte.
  let intituleCorrige: AnalyseLigne["intituleCorrige"] = null;
  if (ok("intitule_poste")) {
    const vers = CORRECTIONS_INTITULES[valeurs.intitule_poste];
    if (vers !== undefined) {
      intituleCorrige = { de: valeurs.intitule_poste, vers };
      valeurs.intitule_poste = vers;
    }
  }

  // 10. Avertissements propres à la ligne.
  if (typeContrat) {
    const cp = nombres.solde_cp;
    const rtt = nombres.solde_rtt;
    if (typeContrat === "Freelance" || typeContrat === "Stage") {
      // RG-GTA-27, RG-GTA-43
      if (cp !== undefined && rtt !== undefined && (cp !== 0 || rtt !== 0)) {
        const qui = typeContrat === "Freelance" ? "Freelance" : "Stagiaire";
        const code = typeContrat === "Freelance" ? "M-IMP-48" : "M-IMP-66";
        avertir(
          code,
          "solde_cp",
          `CP ${nombreFichier(cp)} ; RTT ${nombreFichier(rtt)}`,
          `${qui} : soldes du fichier ignorés (CP ${nombreFichier(cp)} j ; RTT ${nombreFichier(rtt)} j).`,
          `Importé ; soldes affichés « Non applicable (${typeContrat === "Freelance" ? "freelance" : "stagiaire"}) ».`,
        );
      }
    } else {
      // RG-GTA-18, D-017 : solde négatif
      for (const [c, nomSolde] of [
        ["solde_cp", "CP"],
        ["solde_rtt", "RTT"],
      ] as const) {
        const s = nombres[c];
        if (s !== undefined && s < 0) {
          avertir("M-IMP-52", c, valeurs[c], `Solde ${nomSolde} négatif : ${valeurs[c]} j.`, "Importé avec ce solde (visible du collaborateur et de son manager).");
        }
      }
    }
    // RG-GTA-21
    if ((typeContrat === "CDD" || typeContrat === "Stage") && valeurs.date_fin_contrat === "" && !bloquee.has("date_fin_contrat")) {
      avertir(
        "M-IMP-49",
        "date_fin_contrat",
        "(vide)",
        `${typeContrat} sans date de fin de contrat.`,
        "Importé. À compléter dans le fichier au prochain import.",
      );
    }
    if ((typeContrat === "CDI" || typeContrat === "Alternance" || typeContrat === "Freelance") && datesOk.date_fin_contrat) {
      avertir(
        "M-IMP-50",
        "date_fin_contrat",
        valeurs.date_fin_contrat,
        `Date de fin renseignée pour un ${typeContrat} : à vérifier.`,
        "Importé ; la date est conservée et compte pour le statut.",
      );
    }
  }
  // RG-GTA-20
  if (datesOk.date_naissance && datesOk.date_embauche && ageA(datesOk.date_naissance, datesOk.date_embauche) < AGE_MIN_EMBAUCHE) {
    avertir(
      "M-IMP-51",
      "date_naissance",
      valeurs.date_naissance,
      "Âge à l'embauche inférieur à 16 ans : vérifie la date de naissance et la date d'embauche.",
      "Importé.",
    );
  }
  // RG-GTA-42
  let categorie: Categorie = "Non déterminée";
  if (ok("niveau_classification")) {
    const cat = categorieDe(valeurs.niveau_classification);
    if (cat) categorie = cat;
    else
      avertir(
        "M-IMP-67",
        "niveau_classification",
        valeurs.niveau_classification,
        `Classification « ${valeurs.niveau_classification} » non reconnue : catégorie non déterminée (période d'essai non calculable).`,
        "Importé ; catégorie « Non déterminée ».",
      );
  }

  for (const a of [...rejets, ...incoherences, ...avertissements]) a.idCollaborateur = idCollaborateur;

  let collaborateur: Collaborateur | null = null;
  if (rejets.length === 0 && incoherences.length === 0 && idCollaborateur !== null && typeContrat && profil && codeService) {
    const soldesApplicables = typeContrat !== "Freelance" && typeContrat !== "Stage";
    collaborateur = {
      id_collaborateur: idCollaborateur,
      nom: valeurs.nom,
      prenom: valeurs.prenom,
      email: valeurs.email,
      date_naissance: valeurs.date_naissance,
      date_embauche: valeurs.date_embauche,
      type_contrat: typeContrat,
      code_service: codeService,
      intitule_poste: valeurs.intitule_poste,
      niveau_classification: valeurs.niveau_classification,
      categorie,
      salaire_brut_mensuel: Math.round(salaire! * 100) / 100,
      taux_temps_travail: taux!,
      solde_cp: soldesApplicables ? nombres.solde_cp! : null,
      solde_rtt: soldesApplicables ? nombres.solde_rtt! : null,
      id_manager: idManager,
      profil_acces: profil,
      niveau_formation: valeurs.niveau_formation || null,
      competences_cles: valeurs.competences_cles || null,
      date_fin_contrat: valeurs.date_fin_contrat || null,
    };
  }

  return {
    ligne: numero,
    idCollaborateur,
    valeurs,
    collaborateur,
    rejets,
    incoherences,
    avertissements,
    datesConverties,
    nombresConvertis,
    intituleCorrige,
    propositionTaux,
  };
}

export function estSensible(c: NomColonne | null): boolean {
  return c !== null && COLONNES_SENSIBLES.includes(c);
}
