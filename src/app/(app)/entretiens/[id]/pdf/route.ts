/**
 * Export PDF d'un entretien SIGNÉ : droit relu depuis l'entretien (évalué, évaluateur, RH vue RH, manager de la ligne en vue manager).
 * Généré par le serveur, jamais conservé ; chaque export est tracé (acteur, entretien, date). Entretien non signé ou tiers : refus neutre.
 */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/entretiens/contexte";
import { donneesPdf, genererPdfEntretien } from "@/lib/entretiens/pdf";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const d = await donneesPdf(c.ctx, id);
    if (d.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    const pdf = genererPdfEntretien(d.entretien, new Date());
    return new NextResponse(Buffer.from(pdf), {
      status: 200,
      headers: { ...ENTETES, "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${d.nom}"` },
    });
  } catch {
    return new NextResponse("Je n'ai pas pu préparer le PDF. Vérifie ta connexion, puis réessaie.", { status: 500, headers: ENTETES });
  }
}
