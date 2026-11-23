/**
 * Correction d'un avertissement d'import (RG-GTA-88 à 94, 110 à 113) : RÈGLES PURES, sans accès à la base ni au réseau.
 * Le service (corrections-service.ts) appelle ces fonctions APRÈS avoir contrôlé le rôle, la vue et le rapport.
 * Le recontrôle réutilise le moteur d'import (mêmes contrôles qu'à l'import, RG-GTA-90).
 */
import { createHash } from "node:crypto";
import { COR } from "@/lib/libelles";
import { TOUTES_COLONNES, type NomColonne } from "./constantes";
import { analyserImport, compterRhAdminActifs, estActif, statutA } from "./moteur";
import { versCsv } from "./persistance";
import { ageA, dateFr, joursDansMois, lireDate } from "./outils";
import type { Anomalie, Collaborateur, ValeursLigne } from "./types";

export type ColonneCorrigeable = "date_naissance" | "date_embauche" | "date_fin_contrat" | "id_manager";

/** RG-GTA-88 : les 5 seuls avertissements corrigeables ; RG-GTA-110 : 3 d'entre eux se confirment sans modifier. */
export const CORRIGEABLES: Record<string, { colonnes: readonly ColonneCorrigeable[]; confirmable: boolean }> = {
  "M-IMP-51": { colonnes: ["date_naissance", "date_embauche"], confirmable: true },
  "M-IMP-49": { colonnes: ["date_fin_contrat"], confirmable: true },
  "M-IMP-50": { colonnes: ["date_fin_contrat"], confirmable: true },
  "M-IMP-45": { colonnes: ["id_manager"], confirmable: false },
  "M-IMP-46": { colonnes: ["id_manager"], confirmable: false },
};
export const estCorrigeable = (code: string) => Object.prototype.hasOwnProperty.call(CORRIGEABLES, code);
/** Avertissements qui, apparus après une correction, sont ajoutés au rapport (RG-GTA-90 point 6). */
const SUIVIS = ["M-IMP-51", "M-IMP-49", "M-IMP-50", "M-IMP-45", "M-IMP-46", "M-IMP-42", "M-IMP-47"];

export type EtatAvertissement = "a_corriger" | "corrige" | "verifie" | "information";

/** RG-GTA-88 point 4 : l'avertissement porte-t-il encore sur l'état ACTUEL de la fiche ? */
export function avertissementToujoursVrai(code: string, f: Collaborateur): boolean {
  switch (code) {
    case "M-IMP-51": return ageA(f.date_naissance, f.date_embauche) < 16;
    case "M-IMP-49": return (f.type_contrat === "CDD" || f.type_contrat === "Stage") && f.date_fin_contrat === null;
    case "M-IMP-50": return (f.type_contrat === "CDI" || f.type_contrat === "Alternance" || f.type_contrat === "Freelance") && f.date_fin_contrat !== null;
    case "M-IMP-45": case "M-IMP-46": return f.id_manager === null;
    default: return false;
  }
}

/** RG-GTA-111 : dernier jour corrigeable = même quantième 6 mois plus tard (ou dernier jour du mois d'arrivée). */
export function dernierJourCorrigeable(dateImportIso: string): string {
  const [a, m, j] = dateImportIso.split("-").map(Number);
  const total = m - 1 + 6;
  const an = a + Math.floor(total / 12);
  const mois = (total % 12) + 1;
  const jour = Math.min(j, joursDansMois(an, mois));
  return `${String(an).padStart(4, "0")}-${String(mois).padStart(2, "0")}-${String(jour).padStart(2, "0")}`;
}
export const rapportCorrigeable = (dateImportIso: string, aujourdhui: string) => aujourdhui <= dernierJourCorrigeable(dateImportIso);

/** Toute la ligne hiérarchique SOUS une personne, inactifs compris (un lien vers elle créerait une boucle). */
export function descendants(id: number, fiches: ReadonlyMap<number, Collaborateur>): Set<number> {
  const enfants = new Map<number, number[]>();
  for (const f of fiches.values()) if (f.id_manager !== null) enfants.set(f.id_manager, [...(enfants.get(f.id_manager) ?? []), f.id_collaborateur]);
  const res = new Set<number>();
  const pile = [id];
  while (pile.length) for (const e of enfants.get(pile.pop()!) ?? []) if (!res.has(e) && e !== id) { res.add(e); pile.push(e); }
  return res;
}

/** RG-GTA-89 point 3 : managers proposés = actifs, MANAGER ou RH_ADMIN, hors la personne et hors sa ligne. */
export function managersProposes(idCible: number, fiches: ReadonlyMap<number, Collaborateur>, dateRef: string) {
  const bas = descendants(idCible, fiches);
  return [...fiches.values()]
    .filter((f) => f.id_collaborateur !== idCible && !bas.has(f.id_collaborateur) && estActif(f, dateRef) && (f.profil_acces === "MANAGER" || f.profil_acces === "RH_ADMIN"))
    .map((f) => ({ id: f.id_collaborateur, nom: f.nom, prenom: f.prenom }))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr") || a.prenom.localeCompare(b.prenom, "fr"));
}

/** RG-GTA-112 : empreinte de la fiche entière HORS soldes (un solde qui bouge ne bloque pas la correction). Jamais affichée. */
export function jetonFiche(f: Collaborateur): string {
  const { solde_cp: _cp, solde_rtt: _rtt, ...reste } = f;
  const stable = Object.fromEntries(Object.entries(reste).sort(([a], [b]) => a.localeCompare(b)));
  return createHash("sha256").update(JSON.stringify(stable)).digest("hex").slice(0, 32);
}

export function ficheVersValeurs(f: Collaborateur): ValeursLigne {
  const v = {} as ValeursLigne;
  const brut = f as unknown as Record<string, unknown>;
  for (const c of TOUTES_COLONNES) v[c] = brut[c] === null || brut[c] === undefined ? "" : String(brut[c]);
  v.solde_cp = String(f.solde_cp ?? 0);
  v.solde_rtt = String(f.solde_rtt ?? 0);
  return v;
}

/** Valeurs sensibles masquées dans toute trace (D-026 QR-02). */
export const masquerSiSensible = (colonne: string, v: string | null) => (colonne === "date_naissance" ? COR.valeurMasquee : v);

/** Message de refus d'une correction selon l'anomalie du contrôle d'import. Une date de fin absente n'est jamais formatée (sinon « undefined »). */
export function messageRefusCorrection(code: string | undefined, colonne: string | undefined, apres: Pick<Collaborateur, "date_embauche" | "date_fin_contrat">): string {
  if (code === "M-IMP-35" && apres.date_fin_contrat) return COR.finAvantEmbauche(dateFr(apres.date_fin_contrat), dateFr(apres.date_embauche));
  if (code === "M-IMP-22" || code === "M-IMP-23") return COR.dateInvalide;
  if (colonne === "id_manager") return COR.managerIndisponible;
  return COR.titreRefus;
}

export type Evaluation =
  | { ok: false; message: string; champ?: string }
  | {
      ok: true;
      colonnes: Partial<Record<ColonneCorrigeable, string | null>>;
      apres: Collaborateur;
      actifAvant: boolean;
      actifApres: boolean;
      reste: boolean;
      nouveaux: Anomalie[];
    };

export interface EntreeEvaluation {
  fiche: Collaborateur;
  fiches: ReadonlyMap<number, Collaborateur>;
  enAttente: ReadonlySet<number>;
  code: string;
  /** Nouvelles valeurs par colonne ; chaîne vide = supprimer la date ou « Sans manager ». */
  valeurs: Record<string, unknown>;
  dateRef: string;
  auteurId: number;
}

/** RG-GTA-89 à 90 : colonnes autorisées, valeurs valides, recontrôle complet par le moteur d'import. Rien n'est écrit ici. */
export function evaluerCorrection(e: EntreeEvaluation): Evaluation {
  const regle = CORRIGEABLES[e.code];
  if (!regle) return { ok: false, message: COR.champInterdit };
  const cles = Object.keys(e.valeurs);
  if (cles.length === 0 || cles.some((c) => !(regle.colonnes as readonly string[]).includes(c))) return { ok: false, message: COR.champInterdit };

  const f = e.fiche;
  const colonnes: Partial<Record<ColonneCorrigeable, string | null>> = {};
  for (const c of cles as ColonneCorrigeable[]) {
    const brut = e.valeurs[c];
    if (typeof brut !== "string") return { ok: false, message: COR.champInterdit };
    const v = brut.trim();
    if (c === "id_manager") {
      if (v === "") colonnes[c] = null;
      else if (!/^[1-9]\d{0,8}$/.test(v)) return { ok: false, champ: c, message: COR.managerIndisponible };
      else colonnes[c] = v;
    } else if (v === "") {
      if (c === "date_fin_contrat" && e.code === "M-IMP-49") return { ok: false, champ: c, message: COR.finObligatoire(f.type_contrat) };
      if (c === "date_fin_contrat") colonnes[c] = null;
      else return { ok: false, champ: c, message: COR.dateInvalide };
    } else {
      const d = lireDate(v);
      if (d.statut !== "ok" || d.convertie) return { ok: false, champ: c, message: COR.dateInvalide };
      colonnes[c] = v;
    }
  }
  const actuel = (c: ColonneCorrigeable): string | null => (c === "id_manager" ? (f.id_manager === null ? null : String(f.id_manager)) : f[c]);
  if ((Object.keys(colonnes) as ColonneCorrigeable[]).every((c) => colonnes[c] === actuel(c))) return { ok: false, message: COR.aucuneModification };

  // Manager : liste fermée côté serveur aussi (RG-GTA-89 point 3)
  if (colonnes.id_manager) {
    const id = Number(colonnes.id_manager);
    if (id === f.id_collaborateur || descendants(f.id_collaborateur, e.fiches).has(id)) return { ok: false, champ: "id_manager", message: COR.boucle };
    const m = e.fiches.get(id);
    if (!m || !estActif(m, e.dateRef) || (m.profil_acces !== "MANAGER" && m.profil_acces !== "RH_ADMIN")) return { ok: false, champ: "id_manager", message: COR.managerIndisponible };
  }

  const apres = { ...f, ...(Object.fromEntries(Object.entries(colonnes).map(([c, v]) => [c, c === "id_manager" ? (v === null ? null : Number(v)) : v])) as Partial<Collaborateur>) } as Collaborateur;
  if (apres.date_fin_contrat && apres.date_fin_contrat < apres.date_embauche) {
    return { ok: false, champ: "date_fin_contrat", message: COR.finAvantEmbauche(dateFr(apres.date_fin_contrat), dateFr(apres.date_embauche)) };
  }

  // Recontrôle avec les règles de l'import, sur l'état actuel de la base (RG-GTA-90)
  const r = analyserImport(versCsv({ ...ficheVersValeurs(apres) }), { dateReference: e.dateRef, auteurId: e.auteurId, existants: e.fiches, enAttente: new Set([...e.enAttente].filter((i) => i !== f.id_collaborateur)) });
  if (r.statut === "refuse" || r.rejets.length > 0 || r.incoherences.length > 0) {
    const a = r.rejets[0]?.anomalies[0] ?? r.incoherences[0]?.anomalies[0];
    const message = messageRefusCorrection(a?.code, a?.colonne ?? undefined, apres);
    return { ok: false, message, champ: a?.colonne ?? undefined };
  }
  const apresAvert = r.anomalies.filter((a) => a.niveau === "avertissement" && a.idCollaborateur === f.id_collaborateur);
  if (apresAvert.some((a) => a.code === "M-IMP-46")) return { ok: false, champ: "id_manager", message: COR.boucle };
  const nouveauxCodes = apresAvert.filter((a) => SUIVIS.includes(a.code) && a.code !== e.code);
  const avantCodes = new Set(avertissementsActuels(f, e.fiches, e.dateRef));
  const nouveaux = nouveauxCodes.filter((a) => !avantCodes.has(a.code));
  const actifApres = estActif(apres, e.dateRef);
  if (compterRhAdminActifs([...e.fiches.values()].map((x) => (x.id_collaborateur === f.id_collaborateur ? apres : x)), e.dateRef) === 0) return { ok: false, message: COR.dernierRh };
  return { ok: true, colonnes, apres, actifAvant: estActif(f, e.dateRef), actifApres, reste: apresAvert.some((a) => a.code === e.code) || avertissementToujoursVrai(e.code, apres), nouveaux };
}

/** Codes d'avertissement de la fiche AVANT correction (pour ne signaler que les nouveaux). */
function avertissementsActuels(f: Collaborateur, fiches: ReadonlyMap<number, Collaborateur>, dateRef: string): string[] {
  const r = analyserImport(versCsv(ficheVersValeurs(f)), { dateReference: dateRef, auteurId: null, existants: fiches, enAttente: new Set() });
  return r.anomalies.filter((a) => a.niveau === "avertissement" && a.idCollaborateur === f.id_collaborateur).map((a) => a.code);
}

export const raisonStatut = (id: number, f: Collaborateur, apres: boolean, dateRef: string): string => {
  if (apres) return COR.devientActif(id);
  const s = statutA(f, dateRef);
  return COR.devientInactif(id, s.actif ? "" : dateFr(s.date));
};
export type { NomColonne };
