/**
 * D-329 (RG-REC-140) : flux .ics ABONNABLE des entretiens de la personne (RH ou manager). Adresse PUBLIQUE protégée par un secret aléatoire (empreinte en base) :
 * le service tiers (Google, Outlook) lit sans session. Mêmes droits que « Mes tâches » (relus en base : personne active, profil) ; titres sans nom de candidat.
 * Secret inconnu, révoqué ou personne inactive : la même réponse 404. Débit limité. Jamais mis en cache.
 */
import { NextResponse } from "next/server";
import { estActifLe } from "@/lib/absences/valideur";
import { dateDuJourParis } from "@/lib/import/outils";
import { empreinteAgenda, secretAgendaValide } from "@/lib/recrutement/agenda-regles";
import { admin, type CtxRec } from "@/lib/recrutement/contexte";
import { entretiensPourAgenda } from "@/lib/recrutement/entretiens";
import { construireIcs } from "@/lib/recrutement/ics";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" };
const introuvable = () => new NextResponse("Introuvable", { status: 404, headers: ENTETES });

export async function GET(_req: Request, { params }: { params: Promise<{ secret: string }> }) {
  const { secret } = await params;
  if (!secretAgendaValide(secret)) return introuvable();
  try {
    const a = admin();
    const empreinte = empreinteAgenda(secret);
    const debit = await a.rpc("consommer_debit", { p_cle: `agenda:${empreinte.slice(0, 16)}`, p_max: 30 });
    if (debit.data !== true) return new NextResponse("Trop de demandes", { status: 429, headers: ENTETES });
    const j = await a.from("agenda_jetons").select("id_collaborateur").eq("empreinte", empreinte).maybeSingle();
    if (j.error || !j.data) return introuvable();
    const p = await a.from("collaborateurs").select("id_collaborateur, nom, prenom, profil_acces, date_embauche, date_fin_contrat").eq("id_collaborateur", j.data.id_collaborateur).maybeSingle();
    const jour = dateDuJourParis();
    if (p.error || !p.data || !["RH_ADMIN", "MANAGER"].includes(p.data.profil_acces) || !estActifLe({ dateEmbauche: p.data.date_embauche, dateFin: p.data.date_fin_contrat }, jour)) return introuvable();
    const ctx: CtxRec = {
      moi: { id: p.data.id_collaborateur, profil: p.data.profil_acces, prenom: p.data.prenom, nom: p.data.nom },
      vue: p.data.profil_acces === "RH_ADMIN" ? "rh" : "manager", dateRef: jour, libelle: `${p.data.prenom} ${p.data.nom}`, estRh: p.data.profil_acces === "RH_ADMIN",
    };
    const creneaux = await entretiensPourAgenda(ctx);
    const maintenant = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    return new NextResponse(construireIcs(creneaux, maintenant, { anonyme: true, nom: "Entretiens Jules" }), { status: 200, headers: { ...ENTETES, "Content-Type": "text/calendar; charset=utf-8" } });
  } catch {
    return new NextResponse("Service indisponible", { status: 503, headers: ENTETES });
  }
}
