/**
 * Ouverture du CV d'une fiche vivier (RG-VIV-14, V-05) : session, rôle ET vue relus avant tout (RH_ADMIN en vue RH seulement) ;
 * puis redirection vers une adresse temporaire de 60 secondes. Le chemin du fichier est relu en base, jamais reçu du navigateur.
 */
import { NextResponse } from "next/server";
import { contexteRec } from "@/lib/recrutement/contexte";
import { adresseTemporaireCvVivier } from "@/lib/recrutement/vivier";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await contexteRec();
  if (c.etat !== "actif") return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const r = await adresseTemporaireCvVivier(c.ctx, id);
    if (r.statut !== "ok") return new NextResponse("Oups, cette page n'est pas pour toi.", { status: 404, headers: ENTETES });
    return new NextResponse(null, { status: 302, headers: { ...ENTETES, Location: r.url } });
  } catch {
    return new NextResponse("Oups, ça n'a pas marché.", { status: 500, headers: ENTETES });
  }
}
