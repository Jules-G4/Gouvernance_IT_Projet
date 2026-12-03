/**
 * D-208 : ouverture d'un document complémentaire (lettre de motivation, de recommandation). Sans paramètre = aperçu (le serveur vérifie « %PDF- » puis sert en
 * inline) ; « ?telecharger=1 » = pièce jointe. Session, rôle, vue et droit par offre relus avant tout (même contrôle que le CV). Jamais mis en mémoire.
 */
import { NextResponse } from "next/server";
import { contexteRec, UUID } from "@/lib/recrutement/contexte";
import { adresseTemporaireDocument } from "@/lib/recrutement/documents-serveur";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const PDF_MAX = 3 * 1024 * 1024;

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  if (!UUID.test(id)) return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
  try {
    const telecharger = new URL(req.url).searchParams.get("telecharger") === "1";
    const r = await adresseTemporaireDocument(c.ctx, id, telecharger);
    if (r.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    if (telecharger) return new NextResponse(null, { status: 302, headers: { ...ENTETES, Location: r.url } });
    const f = await fetch(r.url, { cache: "no-store" });
    const octets = f.ok ? new Uint8Array(await f.arrayBuffer()) : null;
    if (!octets || octets.length > PDF_MAX || String.fromCharCode(...octets.slice(0, 5)) !== "%PDF-") {
      return new NextResponse("Ce document ne peut pas être affiché ici : télécharge-le.", { status: 415, headers: ENTETES });
    }
    return new NextResponse(octets, { status: 200, headers: {
      ...ENTETES, "Content-Type": "application/pdf", "Content-Disposition": "inline; filename=\"document.pdf\"",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'self'", "X-Frame-Options": "SAMEORIGIN",
    } });
  } catch {
    return new NextResponse("Oups, ça n'a pas marché.", { status: 500, headers: ENTETES });
  }
}
