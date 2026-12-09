/**
 * Export PDF de la fiche d'onboarding (RG-REC-33) : RH_ADMIN (vue RH) et manager rattaché (vue manager). Droit relu depuis la fiche,
 * généré par le serveur, jamais conservé, jamais mis en mémoire ; chaque export est tracé (auteur, date). Appel direct par un autre rôle : refus neutre.
 */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/recrutement/contexte";
import { donneesPdf } from "@/lib/recrutement/onboarding";
import { genererPdfOnboarding } from "@/lib/recrutement/pdf";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const d = await donneesPdf(c.ctx, id);
    if (d.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    const pdf = genererPdfOnboarding(d.fiche, d.identifiant, new Date());
    return new NextResponse(Buffer.from(pdf), {
      status: 200,
      headers: { ...ENTETES, "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${d.fiche.nomPdf}"` },
    });
  } catch {
    return new NextResponse("Je n'ai pas pu préparer le PDF. Vérifie ta connexion, puis réessaie.", { status: 500, headers: ENTETES });
  }
}
