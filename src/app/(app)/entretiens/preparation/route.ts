/**
 * Récapitulatif « Préparer mes entretiens » (E-08, RG-ENT-64) : PDF de l'évaluateur, calculé sur le serveur à partir de ses seuls entretiens ouverts ; jamais conservé.
 */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/entretiens/contexte";
import { donneesPreparation, genererPdfPreparation } from "@/lib/entretiens/pdf";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET() {
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const d = await donneesPreparation(c.ctx);
    if (d.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    const pdf = genererPdfPreparation(d.fiches, new Date());
    return new NextResponse(Buffer.from(pdf), { status: 200, headers: { ...ENTETES, "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="preparer-mes-entretiens.pdf"' } });
  } catch {
    return new NextResponse("Je n'ai pas pu préparer le PDF. Vérifie ta connexion, puis réessaie.", { status: 500, headers: ENTETES });
  }
}
