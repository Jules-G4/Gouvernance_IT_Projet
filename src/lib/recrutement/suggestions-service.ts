/**
 * Accueil collaborateur (D-143) : offres internes suggérées (RG-SUG-01 à 05) et accord d'utilisation des souhaits d'entretien. SERVEUR.
 * Seulement en VUE COLLABORATEUR (relue côté serveur) et seulement SUR SES PROPRES données : sa fiche (compétences, service), son accord,
 * et — si l'accord est donné — les souhaits de mobilité et d'évolution de son dernier entretien. Rien n'est enregistré à part l'accord ;
 * personne d'autre (RH, manager) ne voit ces suggestions ni leurs raisons.
 */
import { admin, type CtxRec } from "./contexte";
import { ligneHierarchique } from "@/lib/collaborateurs/acces";
import { noeuds } from "./interne";
import { suggerer, type OffreSuggerable, type SouhaitStructure, type Suggestion } from "./suggestions-offres";

export interface SuggestionsVue { accord: boolean; aDesSouhaits: boolean; suggestions: Suggestion[] }

export async function lireAccord(moiId: number): Promise<boolean> {
  const { data, error } = await admin().from("accords_suggestions").select("entretien").eq("collaborateur_id", moiId).maybeSingle();
  if (error) throw new Error("accord");
  return data?.entretien === true;
}

export async function suggestionsCollaborateur(ctx: CtxRec): Promise<SuggestionsVue | null> {
  if (ctx.vue !== "collaborateur") return null;
  const a = admin();
  const [fiche, offres, deja] = await Promise.all([
    a.from("collaborateurs").select("competences_cles, code_service").eq("id_collaborateur", ctx.moi.id).maybeSingle(),
    a.from("offres_emploi").select("id, intitule, code_service, competences, id_manager, date_cloture, cree_par").eq("statut", "publiee").limit(500),
    a.from("candidatures").select("offre_id").eq("collaborateur_id", ctx.moi.id).limit(500),
  ]);
  const accord = true;
  if (fiche.error || offres.error || deja.error) throw new Error("suggestions");
  let souhaits: string[] = [];
  let structure: SouhaitStructure | null = null;
  // D-153 (Elsa PAYAN, 01/12/2026) : plus de case d'accord, les souhaits de SON entretien sont utilisés par défaut.
  // La table accords_suggestions est conservée (aucune migration destructive) mais n'est plus lue pour décider.
  {
    // RG-SUG-03 : souhaits de SON dernier entretien commencé (jamais ceux d'une autre personne)
    const e = await a.from("entretiens").select("id, souhait_mobilite, souhait_evolution, modifie_le").eq("id_evalue", ctx.moi.id).neq("statut", "brouillon").order("modifie_le", { ascending: false }).limit(1);
    if (e.error) throw new Error("entretien");
    const x = e.data?.[0];
    if (x?.id) {
      // RG-SUG-06 : souhaits structurés de SON dernier entretien (table à part ; absente ou vide = pas de raison de ce type)
      const st = await a.from("entretien_souhaits").select("type_souhait, poste_vise, competences").eq("entretien_id", x.id).maybeSingle();
      if (!st.error && st.data) structure = { type: st.data.type_souhait ?? null, poste: st.data.poste_vise ?? "", competences: st.data.competences ?? "" };
    }
    souhaits = [x?.souhait_mobilite, x?.souhait_evolution].filter((s): s is string => typeof s === "string" && s.trim() !== "");
  }
  const competences = String(fiche.data?.competences_cles ?? "").split("|").map((c) => c.trim()).filter(Boolean);
  // D-173, D-223 : jamais une offre qu'il ne peut pas postuler (RG-INT-03) : il la gère (personne RH qui l'a créée), il en est le manager recruteur, ou ce manager est dans sa ligne ; ni une offre clôturée.
  const ligne = (offres.data ?? []).some((o) => o.id_manager !== null && o.id_manager !== ctx.moi.id) ? ligneHierarchique(ctx.moi.id, await noeuds(), ctx.dateRef) : new Set<number>();
  const postulables = (offres.data ?? []).filter((o) => o.cree_par !== ctx.moi.id && o.id_manager !== ctx.moi.id && !(o.id_manager !== null && ligne.has(o.id_manager)) && !(o.date_cloture && ctx.dateRef > o.date_cloture));
  const liste: OffreSuggerable[] = postulables.map((o) => ({ id: o.id, intitule: o.intitule, codeService: o.code_service, competences: o.competences ?? [] }));
  return {
    accord, aDesSouhaits: souhaits.length > 0 || structure?.type != null,
    suggestions: suggerer(liste, { competences, codeService: fiche.data?.code_service ?? null, souhaits, structure }, new Set((deja.data ?? []).map((d) => d.offre_id))),
  };
}

/** RG-SUG-03 : donner ou retirer l'accord (personne connectée seulement, vue collaborateur). */
export async function changerAccord(ctx: CtxRec, accepte: unknown): Promise<{ statut: "ok" } | { statut: "refus" }> {
  if (ctx.vue !== "collaborateur" || typeof accepte !== "boolean") return { statut: "refus" };
  const { error } = await admin().from("accords_suggestions").upsert({ collaborateur_id: ctx.moi.id, entretien: accepte, modifie_le: new Date().toISOString() });
  if (error) throw new Error("accord");
  return { statut: "ok" };
}
