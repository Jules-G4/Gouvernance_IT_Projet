/**
 * D-221 : propositions du vivier dans une offre. SERVEUR UNIQUEMENT. Pour une offre PUBLIÉE que la personne RH gère, on propose les fiches actives du vivier dont les compétences
 * correspondent à 80 % ou plus à celles de l'offre (aide à la lecture, D-179), SAUF les personnes déjà vues dans cette offre (une candidature de même e-mail, quelle que soit l'étape,
 * refus compris). Ni e-mail ni téléphone n'est renvoyé. L'ajout à l'offre passe par la réactivation habituelle (intérêt confirmé, contrôles serveur et base).
 */
import { admin, droitSurOffre, refuse, tracerRefus, type CtxRec, type Refus } from "./contexte";
import { correspondance } from "./correspondance";
import { estExpiree } from "./vivier-regles";

export const SEUIL_PROPOSITION = 80;
export const MAX_PROPOSITIONS = 20;
export interface PropositionVivier { id: string; nom: string; prenom: string; pourcentage: number; couvertes: string[] }

export async function propositionsVivier(ctx: CtxRec, offreId: unknown): Promise<{ statut: "ok"; propositions: PropositionVivier[] } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "vivier_propositions", null, null); return refuse; }
  const d = await droitSurOffre(ctx, offreId, "kanban_mouvement");
  if (!d) return refuse;
  if (d.offre.statut !== "publiee") return { statut: "ok", propositions: [] };
  const a = admin();
  const [o, f, c] = await Promise.all([
    a.from("offres_emploi").select("competences").eq("id", d.offre.id).single(),
    a.from("vivier_fiches").select("id, nom, prenom, email, competences, expire_le").limit(5000),
    a.from("candidatures").select("email").eq("offre_id", d.offre.id).limit(5000),
  ]);
  if (o.error || !o.data) throw new Error("offre");
  if (f.error) throw new Error("vivier");
  if (c.error) throw new Error("cartes");
  const vus = new Set(((c.data ?? []) as { email: string | null }[]).map((x) => (x.email ?? "").trim().toLowerCase()).filter(Boolean));
  const propositions: PropositionVivier[] = [];
  for (const x of (f.data ?? []) as { id: string; nom: string; prenom: string; email: string; competences: string[] | null; expire_le: string }[]) {
    if (estExpiree(x.expire_le, ctx.dateRef) || vus.has(x.email.trim().toLowerCase())) continue;
    const r = correspondance((o.data.competences ?? []) as string[], x.competences ?? []);
    if (r.pourcentage !== null && r.pourcentage >= SEUIL_PROPOSITION) propositions.push({ id: x.id, nom: x.nom, prenom: x.prenom, pourcentage: r.pourcentage, couvertes: r.couvertes });
  }
  propositions.sort((p, q) => q.pourcentage - p.pourcentage || p.nom.localeCompare(q.nom, "fr") || p.prenom.localeCompare(q.prenom, "fr"));
  return { statut: "ok", propositions: propositions.slice(0, MAX_PROPOSITIONS) };
}
