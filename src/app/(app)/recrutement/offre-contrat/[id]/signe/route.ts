/**
 * D-336 (RG-REC-149) : offre signée (ou refusée) avec sa page de preuve, pour le RH gestionnaire de l'offre. Droit relu depuis la carte ; refus neutre tracé. Jamais mis en cache.
 */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/recrutement/contexte";
import { pdfSigneRh } from "@/lib/recrutement/signature";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const r = await pdfSigneRh(c.ctx, id);
    if (r.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    return new NextResponse(Buffer.from(r.pdf), { status: 200, headers: { ...ENTETES, "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="offre-signee-preuve.pdf"' } });
  } catch {
    return new NextResponse("Je n'ai pas pu préparer le PDF. Vérifie ta connexion, puis réessaie.", { status: 500, headers: ENTETES });
  }
}
