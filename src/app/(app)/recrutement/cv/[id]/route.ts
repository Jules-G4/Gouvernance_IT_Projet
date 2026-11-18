/**
 * Ouverture d'un CV (RG-REC-18, rgpd §7) : session, rôle, vue et droit PAR OFFRE relus avant tout ; puis redirection vers une adresse
 * temporaire de 60 secondes. Réponse jamais mise en mémoire. Aucune donnée de candidat dans les journaux techniques.
 */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/recrutement/contexte";
import { adresseTemporaireCv } from "@/lib/recrutement/fiche";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const r = await adresseTemporaireCv(c.ctx, id);
    if (r.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    return new NextResponse(null, { status: 302, headers: { ...ENTETES, Location: r.url } });
  } catch {
    return new NextResponse("Oups, ça n'a pas marché.", { status: 500, headers: ENTETES });
  }
}
