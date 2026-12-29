/**
 * Invitation .ics d'un entretien planifié (E-05, RG-ENT-62) : seulement l'évaluateur et la personne évaluée, droit relu depuis l'entretien ; refus neutre sinon.
 */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/entretiens/contexte";
import { invitationEntretien } from "@/lib/entretiens/creneaux-service";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const r = await invitationEntretien(c.ctx, id, new Date());
    if (r.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    return new NextResponse(r.contenu, { status: 200, headers: { ...ENTETES, "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="${r.nom}"` } });
  } catch {
    return new NextResponse("Je n'ai pas pu préparer l'invitation. Vérifie ta connexion, puis réessaie.", { status: 500, headers: ENTETES });
  }
}
