/**
 * D-314 : synthèse CODIR du recrutement en PDF. RH_ADMIN en vue RH seulement (relu par statistiques()), mêmes filtres que la page.
 * Agrégats uniquement, généré par le serveur, jamais conservé. Refus neutre pour tout autre profil.
 */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/recrutement/contexte";
import { statistiques } from "@/lib/recrutement/statistiques";
import { genererPdfCodir, NOM_PDF_CODIR } from "@/lib/recrutement/pdf-codir";
import { admin } from "@/lib/recrutement/contexte";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(req: Request) {
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const q = new URL(req.url).searchParams;
    const r = await statistiques(c.ctx, { services: q.get("services") ?? undefined, offres: q.get("offres") ?? undefined, statuts: q.get("statuts") ?? undefined, du: q.get("du") ?? undefined, au: q.get("au") ?? undefined });
    if (r.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    const pdf = genererPdfCodir(r.stats, new Date());
    // Trace de l'export : codes seulement, jamais de donnée nominative (échec de trace = export tout de même servi)
    try { await admin().rpc("rec_tracer", { p_evenement: "export_pdf", p_auteur: c.ctx.moi.id, p_libelle: c.ctx.libelle, p_offre: null, p_carte: null, p_detail: "codir" }); } catch { /* trace best effort */ }
    return new NextResponse(Buffer.from(pdf), {
      status: 200,
      headers: { ...ENTETES, "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${NOM_PDF_CODIR}"` },
    });
  } catch {
    return new NextResponse("Je n'ai pas pu préparer le PDF. Vérifie ta connexion, puis réessaie.", { status: 500, headers: ENTETES });
  }
}
