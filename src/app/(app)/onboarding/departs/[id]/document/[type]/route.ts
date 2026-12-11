/**
 * D-402 (RG-OFF-08) : document de sortie en PDF (certificat de travail, récapitulatif France Travail, reçu pour solde de tout compte).
 * RH_ADMIN en vue RH seulement ; droit relu côté serveur, document généré à la demande, jamais conservé ; chaque téléchargement est tracé. Autre rôle : refus neutre.
 */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/recrutement/contexte";
import { donneesDocumentSortie } from "@/lib/recrutement/cycle";
import { genererDocumentSortie } from "@/lib/recrutement/documents-sortie";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string; type: string }> }) {
  const { id, type } = await params;
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const d = await donneesDocumentSortie(c.ctx, id, type);
    if (d.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    const pdf = genererDocumentSortie(type as Parameters<typeof genererDocumentSortie>[0], d.donnees, new Date());
    return new NextResponse(Buffer.from(pdf), { status: 200, headers: { ...ENTETES, "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${d.nomFichier}"` } });
  } catch {
    return new NextResponse("Je n'ai pas pu préparer le document. Vérifie ta connexion, puis réessaie.", { status: 500, headers: ENTETES });
  }
}
