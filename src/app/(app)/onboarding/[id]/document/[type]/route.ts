/**
 * D-402 (RG-ONB-DOC-01) : document d'accueil pré-rempli en PDF (lettre d'accueil, avenant de mobilité interne). RH_ADMIN en vue RH seulement ;
 * droit relu côté serveur, document généré à la demande, jamais conservé ; chaque téléchargement est tracé. Autre rôle : refus neutre.
 */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/recrutement/contexte";
import { donneesPdf } from "@/lib/recrutement/onboarding";
import { documentsAccueil, estTypeDocumentAccueil, genererDocumentAccueil } from "@/lib/recrutement/documents-accueil";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const refus = () => new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });

export async function GET(_req: Request, { params }: { params: Promise<{ id: string; type: string }> }) {
  const { id, type } = await params;
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  if (!c.ctx.estRh || !estTypeDocumentAccueil(type)) return refus();
  try {
    const d = await donneesPdf(c.ctx, id);
    if (d.statut !== "ok") return refus();
    if (!documentsAccueil("interne" in d.fiche.collaborateur).some((x) => x.type === type)) return refus();
    const pdf = genererDocumentAccueil(type, d.fiche, new Date());
    return new NextResponse(Buffer.from(pdf), { status: 200, headers: { ...ENTETES, "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${type}_${d.fiche.nomPdf.replace(/\.pdf$/i, "")}.pdf"` } });
  } catch {
    return new NextResponse("Je n'ai pas pu préparer le document. Vérifie ta connexion, puis réessaie.", { status: 500, headers: ENTETES });
  }
}
