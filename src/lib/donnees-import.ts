/**
 * Lectures des tables de l'import, côté serveur, avec la session de la personne connectée.
 * À n'appeler qu'APRÈS rhAdminActif() (contrôle applicatif) ; la RLS de la base n'autorise
 * de toute façon ces lectures qu'à un RH_ADMIN actif (I-04, I-05, INC-01, I-10).
 * Aucune écriture ici : la base n'accepte aucune écriture directe d'un utilisateur connecté.
 */
import type { Compteurs, Conversions, Anomalie, ValeursLigne } from "@/lib/import/types";
import { clientServeur } from "./supabase/serveur";
import { erreurService } from "@/lib/erreurs-base";

export interface LigneImport {
  id: string;
  numero: number;
  debute_le: string;
  termine_le: string | null;
  auteur_id: number | null;
  auteur_libelle: string;
  nom_fichier: string;
  taille_octets: number;
  statut: "en_cours" | "termine" | "refuse" | "interrompu";
  motif_refus: string | null;
  conversions: Conversions | null;
  compteurs: Compteurs | null;
  modifie_fiche_auteur: string[] | null;
}

export interface LigneAnomalie {
  id: number;
  ordre: number;
  ligne: number | null;
  id_collaborateur: number | null;
  colonne: string | null;
  valeur: string | null;
  niveau: "rejet" | "incoherence" | "avertissement" | "conversion" | "information";
  code: string;
  raison: string;
  action: string;
  /** Avertissement ajouté au rapport par une correction (RG-GTA-90 point 6). */
  issu_correction: boolean;
}

export interface TraceCorrection {
  anomalie_id: number;
  type: "corrige" | "verifie";
  id_collaborateur: number;
  changements: { colonne: string; avant: string | null; apres: string | null }[] | null;
  motif: string | null;
  commentaire: string | null;
  auteur_id: number;
  cree_le: string;
  import_id?: string;
  imports?: { debute_le: string; nom_fichier: string } | null;
}

export interface LigneIncoherence {
  id: string;
  import_id: string;
  ligne: number;
  id_collaborateur: number;
  nom: string;
  prenom: string;
  existant: boolean;
  valeurs: ValeursLigne;
  anomalies: Anomalie[];
  proposition_taux: number | null;
  conversion_acceptee: boolean | null;
  intitule_corrige: boolean;
  cree_le: string;
  imports: { debute_le: string; nom_fichier: string; auteur_id: number | null; auteur_libelle: string } | null;
}

export interface LigneRejet {
  id: number;
  import_id: string | null;
  ligne: number | null;
  id_collaborateur: number | null;
  type: "rejet_automatique" | "rejet_manuel" | "validee_apres_correction" | "remplacee";
  details: { colonne?: string | null; valeur?: string | null; raison?: string }[];
  corrections: { colonne: string; avant: string | null; apres: string | null }[] | null;
  auteur_id: number | null;
  auteur_libelle: string;
  decide_le: string;
  motif: string | null;
  commentaire: string | null;
  imports: { debute_le: string; nom_fichier: string } | null;
}

const COLONNES_IMPORT =
  "id, numero, debute_le, termine_le, auteur_id, auteur_libelle, nom_fichier, taille_octets, statut, motif_refus, conversions, compteurs, modifie_fiche_auteur";

/** Nombre de lignes en attente (compteur du menu et de la barre du bas). */
export async function compterIncoherences(): Promise<number> {
  try {
    const supabase = await clientServeur();
    const { count, error } = await supabase.from("lignes_incoherence").select("id", { count: "exact", head: true });
    return error ? 0 : count ?? 0;
  } catch {
    return 0;
  }
}

/** Données des bannières E-02 : lignes en attente (dont celles de la personne) et dernier import. */
export async function donneesBannieres(moiId: number) {
  const supabase = await clientServeur();
  const [attente, dernier] = await Promise.all([
    supabase.from("lignes_incoherence").select("id_collaborateur"),
    supabase.from("imports").select(COLONNES_IMPORT).neq("statut", "en_cours").order("debute_le", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (attente.error || dernier.error) throw erreurService(attente.error ?? dernier.error, "lecture");
  const lignes = (attente.data ?? []) as { id_collaborateur: number }[];
  return {
    enAttente: lignes.length,
    propres: lignes.filter((l) => l.id_collaborateur === moiId).length,
    dernierImport: (dernier.data as LigneImport | null) ?? null,
  };
}

export async function dernierImport(): Promise<LigneImport | null> {
  const supabase = await clientServeur();
  const { data, error } = await supabase.from("imports").select(COLONNES_IMPORT).order("debute_le", { ascending: false }).limit(1).maybeSingle();
  if (error) throw erreurService(error, "lecture");
  return (data as LigneImport | null) ?? null;
}

export async function listeImports(): Promise<LigneImport[]> {
  const supabase = await clientServeur();
  const { data, error } = await supabase.from("imports").select(COLONNES_IMPORT).order("debute_le", { ascending: false });
  if (error) throw erreurService(error, "lecture");
  return (data ?? []) as LigneImport[];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function rapportImport(id: string): Promise<{ import: LigneImport; anomalies: LigneAnomalie[] } | null> {
  if (!UUID.test(id)) return null;
  const supabase = await clientServeur();
  const { data, error } = await supabase.from("imports").select(COLONNES_IMPORT).eq("id", id).maybeSingle();
  if (error) throw erreurService(error, "lecture");
  if (!data) return null;
  const anomalies: LigneAnomalie[] = [];
  // Lecture par pages de 1 000 (limite par défaut de l'API).
  for (let debut = 0; ; debut += 1000) {
    const r = await supabase
      .from("anomalies_import")
      .select("id, ordre, ligne, id_collaborateur, colonne, valeur, niveau, code, raison, action, issu_correction")
      .eq("import_id", id)
      .order("ordre", { ascending: true })
      .range(debut, debut + 999);
    if (r.error) throw erreurService(r.error, "lecture");
    anomalies.push(...((r.data ?? []) as LigneAnomalie[]));
    if (!r.data || r.data.length < 1000) break;
  }
  return { import: data as LigneImport, anomalies };
}

const COLONNES_INCOHERENCE =
  "id, import_id, ligne, id_collaborateur, nom, prenom, existant, valeurs, anomalies, proposition_taux, conversion_acceptee, intitule_corrige, cree_le, imports(debute_le, nom_fichier, auteur_id, auteur_libelle)";

export async function listeIncoherences(): Promise<LigneIncoherence[]> {
  const supabase = await clientServeur();
  const { data, error } = await supabase.from("lignes_incoherence").select(COLONNES_INCOHERENCE);
  if (error) throw erreurService(error, "lecture");
  const lignes = (data ?? []) as unknown as LigneIncoherence[];
  // Tri : import le plus ancien d'abord, puis numéro de ligne (§6.2).
  return lignes.sort((a, b) => (a.imports?.debute_le ?? "").localeCompare(b.imports?.debute_le ?? "") || a.ligne - b.ligne);
}

export interface FicheActuelle {
  [colonne: string]: string | number | null;
}

export async function detailIncoherence(id: string): Promise<{ ligne: LigneIncoherence; actuelle: FicheActuelle | null; noms: Map<number, string> } | null> {
  if (!UUID.test(id)) return null;
  const supabase = await clientServeur();
  const { data, error } = await supabase.from("lignes_incoherence").select(COLONNES_INCOHERENCE).eq("id", id).maybeSingle();
  if (error) throw erreurService(error, "lecture");
  if (!data) return null;
  const ligne = data as unknown as LigneIncoherence;
  let actuelle: FicheActuelle | null = null;
  if (ligne.existant) {
    const r = await supabase.from("collaborateurs").select("*").eq("id_collaborateur", ligne.id_collaborateur).maybeSingle();
    if (r.error) throw erreurService(r.error, "lecture");
    actuelle = (r.data as FicheActuelle | null) ?? null;
  }
  // Noms des managers cités (valeur actuelle et valeur du fichier), pour l'affichage « 1094 — PERRIN Francois ».
  const ids = [Number(ligne.valeurs.id_manager), Number(actuelle?.id_manager)].filter((n) => Number.isInteger(n) && n > 0);
  const noms = new Map<number, string>();
  if (ids.length) {
    const r = await supabase.from("collaborateurs").select("id_collaborateur, nom, prenom").in("id_collaborateur", ids);
    if (r.error) throw erreurService(r.error, "lecture");
    for (const c of r.data ?? []) noms.set(c.id_collaborateur as number, `${c.nom} ${c.prenom}`);
  }
  return { ligne, actuelle, noms };
}

export async function historiqueRejets(): Promise<LigneRejet[]> {
  const supabase = await clientServeur();
  const { data, error } = await supabase
    .from("historique_rejets")
    .select("id, import_id, ligne, id_collaborateur, type, details, corrections, auteur_id, auteur_libelle, decide_le, motif, commentaire, imports(debute_le, nom_fichier)")
    .order("decide_le", { ascending: false })
    .limit(5000);
  if (error) throw erreurService(error, "lecture");
  return (data ?? []) as unknown as LigneRejet[];
}


/** Traces de correction et de vérification d'un rapport (lecture RH_ADMIN : RLS). */
export async function correctionsDuRapport(importId: string): Promise<TraceCorrection[]> {
  const supabase = await clientServeur();
  const { data, error } = await supabase
    .from("corrections_avertissements")
    .select("anomalie_id, type, id_collaborateur, changements, motif, commentaire, auteur_id, cree_le")
    .eq("import_id", importId);
  if (error) throw erreurService(error, "lecture");
  return (data ?? []) as TraceCorrection[];
}

/** Toutes les traces de correction (page « Suivi des imports › Rejets », C-38). */
export async function historiqueCorrections(): Promise<TraceCorrection[]> {
  const supabase = await clientServeur();
  const { data, error } = await supabase
    .from("corrections_avertissements")
    .select("anomalie_id, type, id_collaborateur, changements, motif, commentaire, auteur_id, cree_le, import_id, imports(debute_le, nom_fichier)")
    .order("cree_le", { ascending: false })
    .limit(5000);
  if (error) throw erreurService(error, "lecture");
  return (data ?? []) as unknown as TraceCorrection[];
}
