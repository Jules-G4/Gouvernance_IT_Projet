/**
 * RG-REC-119 (D-281) : offre de contrat de travail en PDF. RH_ADMIN en vue RH sur ses offres ; droit relu depuis la carte.
 * Généré par le serveur, jamais conservé, export tracé. Appel direct par un autre rôle : refus neutre.
 */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/recrutement/contexte";
import { donneesOffreContrat } from "@/lib/recrutement/offre-contrat";
import { genererPdfOffreContrat, NOM_PDF_OFFRE_CONTRAT } from "@/lib/recrutement/pdf";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const d = await donneesOffreContrat(c.ctx, id);
    if (d.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    const pdf = genererPdfOffreContrat(d.donnees, new Date());
    return new NextResponse(Buffer.from(pdf), {
      status: 200,
      headers: { ...ENTETES, "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${NOM_PDF_OFFRE_CONTRAT}"` },
    });
  } catch {
    return new NextResponse("Je n'ai pas pu préparer le PDF. Vérifie ta connexion, puis réessaie.", { status: 500, headers: ENTETES });
  }
}
