/** PDF du plan de succession (RG-ENT-75) : RH_ADMIN seul, calculé sur le serveur, jamais conservé. */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/entretiens/contexte";
import { donneesSuccessionPdf, genererPdfSuccession } from "@/lib/entretiens/pdf-succession";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET() {
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const d = await donneesSuccessionPdf(c.ctx);
    if (d.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    const pdf = genererPdfSuccession(d.vue, new Date());
    return new NextResponse(Buffer.from(pdf), { status: 200, headers: { ...ENTETES, "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="plan-de-succession.pdf"' } });
  } catch {
    return new NextResponse("Je n'ai pas pu préparer le PDF. Vérifie ta connexion, puis réessaie.", { status: 500, headers: ENTETES });
  }
}
