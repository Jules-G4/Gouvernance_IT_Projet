/** D-334 : téléchargement du document à signer (lien secret). Même réponse 404 pour un lien inconnu, annulé ou mal formé. Jamais mis en cache. */
import { NextResponse } from "next/server";
import { pdfSignature } from "@/lib/recrutement/signature";
import { NOM_PDF_OFFRE_CONTRAT } from "@/lib/recrutement/pdf";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" };

export async function GET(_req: Request, { params }: { params: Promise<{ secret: string }> }) {
  try {
    const octets = await pdfSignature((await params).secret);
    if (!octets) return new NextResponse("Introuvable", { status: 404, headers: ENTETES });
    return new NextResponse(Buffer.from(octets), { status: 200, headers: { ...ENTETES, "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${NOM_PDF_OFFRE_CONTRAT}"` } });
  } catch {
    return new NextResponse("Service indisponible", { status: 503, headers: ENTETES });
  }
}
