/**
 * D-662, RG-REC-IA-01 à 14 : analyse de CV par LLM d'une candidature (SERVEUR). Enchaînement : réglage actif ? clé présente ? plafond mensuel ?
 * → PDF lu dans l'espace privé → hash → cache (même hash + même version de prompt) → réservation d'UNE analyse en cours → texte → LLM → vérification
 * → stockage (cv_analyses : modèle, version du prompt, hash, jetons, coût). Ne lève jamais : un échec n'empêche ni le dépôt ni l'ouverture de la fiche.
 * Le résultat n'est jamais appliqué aux compétences déclarées (geste humain, RG-REC-IA-11). Aucune décision, aucun tri, aucune note.
 */
import { createHash } from "node:crypto";
import { after } from "next/server";
import { extraireTexteCv } from "@/lib/cv/extraction-texte";
import { ErreurAnalyse, appelAnthropic, cleConfiguree, modeleConfigure, produireAnalyse, type LlmFn } from "@/lib/cv/analyse-llm";
import { MSG_IA, PLAFOND_MENSUEL_DEFAUT_USD, VERSION_PROMPT, type ResultatIa, type StatutAnalyseIa } from "@/lib/cv/analyse-llm-regles";
import { admin, droitSurCarte, refuse, type CtxRec, type Refus } from "./contexte";

const BUCKET = "cv-candidats";
const PDF_MAX = 3 * 1024 * 1024;
/** Une analyse « en cours » depuis plus longtemps est considérée abandonnée (fonction coupée par la plateforme). */
const ABANDON_MS = 3 * 60 * 1000;

export interface AnalyseIaVue {
  /** Rien n'a été lancé : raison affichée (non configurée, désactivée, sans PDF). */
  etat: "non_configuree" | "desactivee" | "sans_pdf" | "jamais" | StatutAnalyseIa;
  message: string | null;
  resultat: ResultatIa | null;
  genereLe: string | null;
  modele: string | null;
  versionPrompt: string | null;
  /** Compteur de coût du mois, réservé au RH. */
  compteur?: { analyses: number; coutUsd: number; plafondUsd: number; active: boolean };
}

interface Reglages { active: boolean; plafond: number }
async function lireReglages(): Promise<Reglages> {
  const r = await admin().from("reglages_ia").select("analyse_cv_active, plafond_mensuel_usd").eq("id", 1).maybeSingle();
  if (r.error || !r.data) return { active: true, plafond: PLAFOND_MENSUEL_DEFAUT_USD };
  return { active: r.data.analyse_cv_active !== false, plafond: Number(r.data.plafond_mensuel_usd) };
}

const debutDuMois = () => { const d = new Date(); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString(); };

export async function compteurMois(): Promise<{ analyses: number; coutUsd: number }> {
  const r = await admin().from("cv_analyses").select("cout_usd, statut").gte("cree_le", debutDuMois()).limit(20000);
  const lignes = r.error ? [] : (r.data ?? []);
  return { analyses: lignes.filter((x) => x.statut === "terminee").length, coutUsd: Math.round(lignes.reduce((t, x) => t + Number(x.cout_usd ?? 0), 0) * 1e4) / 1e4 };
}

export type IssueAnalyse = "lancee" | "cache" | "non_configuree" | "desactivee" | "plafond" | "deja_en_cours" | "sans_pdf" | "echec";

/** Cœur : ne lève jamais. `force` : relance manuelle (ignore le cache, remplace l'analyse précédente en gardant l'historique). */
export async function lancerAnalyseIa(carteId: string, o: { force: boolean; declenchee: string; llm?: LlmFn }): Promise<IssueAnalyse> {
  try {
    const a = admin();
    const reg = await lireReglages();
    if (!reg.active) return "desactivee";
    if (!o.llm && !cleConfiguree()) return "non_configuree";
    const c = await a.from("candidatures").select("id, offre_id, prenom, nom, cv_type, cv_chemin").eq("id", carteId).maybeSingle();
    if (c.error || !c.data || c.data.cv_type !== "pdf" || !c.data.cv_chemin) return "sans_pdf";
    const dl = await a.storage.from(BUCKET).download(c.data.cv_chemin);
    if (dl.error || !dl.data) return "echec";
    const octets = new Uint8Array(await dl.data.arrayBuffer());
    if (octets.length === 0 || octets.length > PDF_MAX) return "echec";
    const sha = createHash("sha256").update(octets).digest("hex");
    const modele = modeleConfigure();

    const derniere = await a.from("cv_analyses").select("id, statut, source_sha256, version_prompt, cree_le").eq("candidature_id", carteId).order("cree_le", { ascending: false }).limit(1).maybeSingle();
    const d = derniere.data;
    if (d && ["en_attente", "en_cours"].includes(d.statut as string)) {
      if (Date.now() - new Date(d.cree_le as string).getTime() < ABANDON_MS) return "deja_en_cours";
      await a.from("cv_analyses").update({ statut: "echouee", message: MSG_IA.echouee, termine_le: new Date().toISOString() }).eq("id", d.id);
    } else if (d && !o.force && d.statut === "terminee" && d.source_sha256 === sha && d.version_prompt === VERSION_PROMPT) return "cache";

    const cpt = await compteurMois();
    if (cpt.coutUsd >= reg.plafond) {
      await a.from("cv_analyses").insert({ candidature_id: carteId, statut: "echouee", message: MSG_IA.plafond, version_prompt: VERSION_PROMPT, source_sha256: sha, modele, declenchee_par: o.declenchee, termine_le: new Date().toISOString() });
      return "plafond";
    }
    const ins = await a.from("cv_analyses").insert({ candidature_id: carteId, statut: "en_cours", version_prompt: VERSION_PROMPT, source_sha256: sha, modele, declenchee_par: o.declenchee }).select("id").single();
    if (ins.error || !ins.data) return "deja_en_cours"; // index unique : une autre analyse vient d'être réservée
    const id = ins.data.id as string;
    const fin = (patch: Record<string, unknown>) => a.from("cv_analyses").update({ ...patch, termine_le: new Date().toISOString() }).eq("id", id);
    try {
      const t = await extraireTexteCv(octets);
      if (!t.texte) { await fin({ statut: "pdf_non_textuel", message: MSG_IA.pdf_non_textuel }); return "lancee"; }
      const off = await a.from("offres_emploi").select("intitule, competences").eq("id", c.data.offre_id).maybeSingle();
      const criteres = ((off.data?.competences as string[] | null) ?? []).filter((x) => typeof x === "string" && x.trim()).slice(0, 30);
      const r = await produireAnalyse({ texte: t.texte, pages: t.pages, prenom: String(c.data.prenom ?? ""), nom: String(c.data.nom ?? ""), intitule: String(off.data?.intitule ?? ""), criteres, sha256: sha, modele, llm: o.llm ?? appelAnthropic });
      await fin({ statut: "terminee", resultat: r.resultat, jetons_entree: r.jetonsEntree, jetons_sortie: r.jetonsSortie, cout_usd: r.cout });
      return "lancee";
    } catch (e) {
      await fin({ statut: "echouee", message: e instanceof ErreurAnalyse ? e.message : MSG_IA.echouee });
      return "echec";
    }
  } catch {
    return "echec";
  }
}

/** Déclenchement en tâche de fond après la réponse (dépôt, remplacement du CV) : jamais bloquant, jamais d'exception. */
export function planifierAnalyseIa(carteId: string, declenchee: string): void {
  if (!cleConfiguree()) return;
  const tache = () => lancerAnalyseIa(carteId, { force: false, declenchee }).then(() => undefined, () => undefined);
  try { after(tache); } catch { void tache(); }
}

/** Relance manuelle depuis la fiche (droit de lecture du CV relu côté serveur). */
export async function relancerAnalyseIa(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; issue: IssueAnalyse } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "cv_lecture");
  if (!d) return refuse;
  return { statut: "ok", issue: await lancerAnalyseIa(d.carte.id, { force: true, declenchee: ctx.libelle }) };
}

/** Réglage d'activation et plafond : RH seulement (relu côté serveur), tracé (qui, quand). */
export async function reglerAnalyseIa(ctx: CtxRec, active: unknown, plafond: unknown): Promise<{ statut: "ok" } | Refus> {
  if (!ctx.estRh) return refuse;
  const patch: Record<string, unknown> = { modifie_par: ctx.moi.id, modifie_le: new Date().toISOString() };
  if (typeof active === "boolean") patch.analyse_cv_active = active;
  if (typeof plafond === "number" && Number.isFinite(plafond) && plafond >= 0 && plafond <= 10000) patch.plafond_mensuel_usd = Math.round(plafond * 100) / 100;
  const r = await admin().from("reglages_ia").update(patch).eq("id", 1);
  if (r.error) throw new Error("reglage");
  return { statut: "ok" };
}

/** Données de la fiche : dernière analyse + compteur (RH). */
export async function analyseIaDeCarte(carteId: string, cvType: string | null, estRh: boolean): Promise<AnalyseIaVue> {
  const vide = (etat: AnalyseIaVue["etat"], message: string | null): AnalyseIaVue => ({ etat, message, resultat: null, genereLe: null, modele: null, versionPrompt: null });
  const reg = await lireReglages();
  const compteur = estRh ? { ...(await compteurMois()), plafondUsd: reg.plafond, active: reg.active } : undefined;
  const avec = (v: AnalyseIaVue): AnalyseIaVue => (compteur ? { ...v, compteur } : v);
  if (cvType !== "pdf") return avec(vide("sans_pdf", MSG_IA.sans_pdf));
  const r = await admin().from("cv_analyses").select("statut, resultat, message, modele, version_prompt, cree_le, termine_le").eq("candidature_id", carteId).order("cree_le", { ascending: false }).limit(1).maybeSingle();
  const l = r.error ? null : r.data;
  if (!l) return avec(!reg.active ? vide("desactivee", MSG_IA.desactivee) : !cleConfiguree() ? vide("non_configuree", MSG_IA.non_configuree) : vide("jamais", null));
  const abandonnee = ["en_attente", "en_cours"].includes(l.statut as string) && Date.now() - new Date(l.cree_le as string).getTime() > ABANDON_MS;
  return avec({
    etat: abandonnee ? "echouee" : (l.statut as StatutAnalyseIa), message: abandonnee ? MSG_IA.echouee : ((l.message as string | null) ?? null), resultat: (l.resultat as ResultatIa | null) ?? null,
    genereLe: (l.termine_le as string | null) ?? (l.cree_le as string), modele: (l.modele as string | null) ?? null, versionPrompt: (l.version_prompt as string | null) ?? null,
  });
}

/** Données de l'export PDF : droit de lecture du CV relu côté serveur ; refus neutre sinon ou si aucune analyse terminée. */
export async function donneesExportAnalyse(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; donnees: import("./analyse-cv-pdf").DonneesAnalysePdf } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "cv_lecture");
  if (!d) return refuse;
  const a = admin();
  const l = await a.from("cv_analyses").select("resultat, modele, version_prompt, cree_le, termine_le").eq("candidature_id", d.carte.id).eq("statut", "terminee").order("cree_le", { ascending: false }).limit(1).maybeSingle();
  if (l.error || !l.data?.resultat) return refuse;
  const c = await a.from("candidatures").select("nom, prenom, numero, offre_id").eq("id", d.carte.id).single();
  const o = await a.from("offres_emploi").select("intitule").eq("id", d.carte.offre_id).maybeSingle();
  if (c.error || !c.data) return refuse;
  return { statut: "ok", donnees: { nomComplet: `${c.data.prenom} ${c.data.nom}`, numero: (c.data.numero as string | null) ?? null, offre: String(o.data?.intitule ?? ""), genereLe: String(l.data.termine_le ?? l.data.cree_le), modele: (l.data.modele as string | null) ?? null, versionPrompt: (l.data.version_prompt as string | null) ?? null, resultat: l.data.resultat as ResultatIa } };
}
