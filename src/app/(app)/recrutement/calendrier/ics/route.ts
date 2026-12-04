/**
 * D-241 (M6) : téléchargement .ics des entretiens de la période affichée. Mêmes droits que le calendrier (RH : tous ; manager : ses offres) :
 * le périmètre vient de `calendrierEntretiens`, jamais du navigateur. Les événements personnels ne sont pas exportés.
 */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/recrutement/contexte";
import { calendrierEntretiens } from "@/lib/recrutement/entretiens";
import { construireIcs } from "@/lib/recrutement/ics";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(req: Request) {
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const q = new URL(req.url).searchParams;
    const r = await calendrierEntretiens(c.ctx, q.get("vue"), q.get("date"));
    if (r.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    const maintenant = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    return new NextResponse(construireIcs(r.creneaux, maintenant), { status: 200, headers: { ...ENTETES, "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="entretiens-${r.du}.ics"` } });
  } catch {
    return new NextResponse("Oups, ça n'a pas marché.", { status: 500, headers: ENTETES });
  }
}
