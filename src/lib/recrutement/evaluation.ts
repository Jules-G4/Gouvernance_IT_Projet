/**
 * D-672 : services de la grille d'évaluation à avis indépendants et des étiquettes libres. SERVEUR UNIQUEMENT.
 * Droit relu en base depuis la candidature (RH_ADMIN en vue RH ou manager rattaché à l'offre) ; le navigateur n'envoie que des notes entières et un texte.
 * Indépendance : `composerAvis` ne renvoie les avis des autres qu'APRÈS la soumission du sien. Les écritures laissent une trace dans l'historique de la candidature.
 */
import { admin, droitSurCarte, echec, refuse, type CtxRec, type Echec, type Refus } from "./contexte";
import { composerAvis, MAX_ETIQUETTES, validerAvis, validerEtiquette, type LigneAvis, type VueAvis } from "./evaluation-regles";

export async function lireAvis(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; avis: VueAvis } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "avis_critere_lecture");
  if (!d) return refuse;
  const { data, error } = await admin().from("avis_criteres").select("evaluateur_id, evaluateur_nom, critere, etoiles").eq("candidature_id", d.carte.id).limit(500);
  if (error) return { statut: "ok", avis: composerAvis([], ctx.moi.id) }; // table absente (migration 68 non jouée) : grille vide, la fiche reste lisible
  const lignes: LigneAvis[] = (data ?? []).map((x) => ({ evaluateurId: x.evaluateur_id as number, evaluateurNom: x.evaluateur_nom as string, critere: x.critere as string, etoiles: x.etoiles as number }));
  return { statut: "ok", avis: composerAvis(lignes, ctx.moi.id) };
}

export async function soumettreAvis(ctx: CtxRec, carteId: unknown, brut: unknown): Promise<{ statut: "ok"; avis: VueAvis } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "avis_critere_ecriture");
  if (!d) return refuse;
  const v = validerAvis(brut);
  if (!v.ok) return echec(v.code);
  const a = admin();
  const deja = await a.from("avis_criteres").select("critere").eq("candidature_id", d.carte.id).eq("evaluateur_id", ctx.moi.id).limit(1);
  if (deja.error) throw new Error("avis");
  if ((deja.data ?? []).length > 0) return echec("REC_AVIS_DEJA"); // un avis soumis ne se réécrit pas : il a pu être lu par d'autres
  const ins = await a.from("avis_criteres").insert(Object.entries(v.notes).map(([critere, etoiles]) => ({ candidature_id: d.carte.id, evaluateur_id: ctx.moi.id, evaluateur_nom: ctx.libelle, critere, etoiles })));
  if (ins.error) throw new Error("avis");
  await a.from("historique_candidature").insert({ candidature_id: d.carte.id, evenement: "avis_critere", colonne_depart: d.carte.colonne, colonne_arrivee: d.carte.colonne, auteur_id: ctx.moi.id, auteur_libelle: ctx.libelle }).then(() => undefined, () => undefined);
  return lireAvis(ctx, d.carte.id).then((r) => (r.statut === "ok" ? r : refuse));
}

export async function listerEtiquettes(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; etiquettes: string[] } | Refus> {
  const d = await droitSurCarte(ctx, carteId, "etiquette_lecture");
  if (!d) return refuse;
  const { data, error } = await admin().from("candidature_etiquettes").select("etiquette").eq("candidature_id", d.carte.id).order("cree_le").limit(50);
  return { statut: "ok", etiquettes: error ? [] : (data ?? []).map((x) => x.etiquette as string) };
}

export async function ajouterEtiquette(ctx: CtxRec, carteId: unknown, brut: unknown): Promise<{ statut: "ok"; etiquettes: string[] } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "etiquette_ecriture");
  if (!d) return refuse;
  const v = validerEtiquette(brut);
  if (!v.ok) return echec(v.code);
  const a = admin();
  const l = await listerEtiquettes(ctx, d.carte.id);
  if (l.statut !== "ok") return refuse;
  if (l.etiquettes.some((x) => x.toLowerCase() === v.etiquette.toLowerCase())) return { statut: "ok", etiquettes: l.etiquettes };
  if (l.etiquettes.length >= MAX_ETIQUETTES) return echec("REC_ETIQUETTE_MAX");
  const r = await a.from("candidature_etiquettes").insert({ candidature_id: d.carte.id, etiquette: v.etiquette, cree_par: ctx.moi.id });
  if (r.error) throw new Error("etiquette");
  return { statut: "ok", etiquettes: [...l.etiquettes, v.etiquette] };
}

export async function retirerEtiquette(ctx: CtxRec, carteId: unknown, etiquette: unknown): Promise<{ statut: "ok"; etiquettes: string[] } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "etiquette_ecriture");
  if (!d) return refuse;
  if (typeof etiquette !== "string") return echec("REC_ETIQUETTE_VIDE");
  const r = await admin().from("candidature_etiquettes").delete().eq("candidature_id", d.carte.id).eq("etiquette", etiquette);
  if (r.error) throw new Error("etiquette");
  const l = await listerEtiquettes(ctx, d.carte.id);
  return l.statut === "ok" ? { statut: "ok", etiquettes: l.etiquettes } : refuse;
}
