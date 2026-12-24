/**
 * D-662, RG-REC-IA-15 : export PDF de l'analyse du CV par IA. Session, rôle, vue et droit de lecture du CV (par offre) relus avant tout ;
 * appel direct d'un autre rôle : refus neutre. Généré par le serveur, jamais conservé.
 */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/recrutement/contexte";
import { donneesExportAnalyse } from "@/lib/recrutement/analyse-cv-llm";
import { genererPdfAnalyseCv, NOM_PDF_ANALYSE_CV } from "@/lib/recrutement/analyse-cv-pdf";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const d = await donneesExportAnalyse(c.ctx, id);
    if (d.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    return new NextResponse(Buffer.from(genererPdfAnalyseCv(d.donnees)), {
      status: 200, headers: { ...ENTETES, "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${NOM_PDF_ANALYSE_CV}"` },
    });
  } catch {
    return new NextResponse("Je n'ai pas pu préparer le PDF. Réessaie dans un instant.", { status: 500, headers: ENTETES });
  }
}
