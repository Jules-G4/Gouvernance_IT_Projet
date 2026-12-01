/**
 * D-174 : sans paramètre = APERÇU (le serveur lit le PDF, vérifie qu'il commence par %PDF, le sert en inline pour la sur-couche) ;
 * « ?telecharger=1 » = téléchargement en pièce jointe. Les deux relisent session, rôle, vue et droit par offre.
 * Ouverture d'un CV (RG-REC-18, rgpd §7) : session, rôle, vue et droit PAR OFFRE relus avant tout ; puis redirection vers une adresse
 * temporaire de 60 secondes. Réponse jamais mise en mémoire. Aucune donnée de candidat dans les journaux techniques.
 */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/recrutement/contexte";
import { adresseTemporaireCv } from "@/lib/recrutement/fiche";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

const PDF_MAX = 3 * 1024 * 1024;

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const telecharger = new URL(req.url).searchParams.get("telecharger") === "1";
    const r = await adresseTemporaireCv(c.ctx, id, telecharger);
    if (r.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    if (telecharger) return new NextResponse(null, { status: 302, headers: { ...ENTETES, Location: r.url } });
    const f = await fetch(r.url, { cache: "no-store" });
    const octets = f.ok ? new Uint8Array(await f.arrayBuffer()) : null;
    // Pas un PDF valide (ou trop gros) : jamais affiché ; la personne peut seulement le télécharger
    if (!octets || octets.length > PDF_MAX || String.fromCharCode(...octets.slice(0, 5)) !== "%PDF-") {
      return new NextResponse("Ce CV ne peut pas être affiché ici : télécharge-le.", { status: 415, headers: ENTETES });
    }
    return new NextResponse(octets, { status: 200, headers: {
      ...ENTETES, "Content-Type": "application/pdf", "Content-Disposition": "inline; filename=\"cv.pdf\"",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'self'", "X-Frame-Options": "SAMEORIGIN",
    } });
  } catch {
    return new NextResponse("Oups, ça n'a pas marché.", { status: 500, headers: ENTETES });
  }
}
