/**
 * D-570 (RG-REC-171) : début de la connexion OAuth au compte LinkedIn de Jules. RH_ADMIN en vue RH seulement ; le « state » aléatoire est gardé dans un cookie
 * httpOnly et revérifié au retour (protection contre la falsification de requête).
 */
import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { contexteRec } from "@/lib/recrutement/contexte";
import { urlConnexion } from "@/lib/recrutement/linkedin";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const c = await contexteRec();
  const retour = (q: string) => NextResponse.redirect(new URL(`/recrutement/linkedin?${q}`, req.url));
  if (c.etat !== "actif" || !c.ctx.estRh) return new NextResponse(null, { status: 404 });
  const state = randomBytes(24).toString("hex");
  const url = urlConnexion(state);
  if (!url) return retour("resultat=config");
  const r = NextResponse.redirect(url);
  r.cookies.set("linkedin_state", state, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/linkedin", maxAge: 600 });
  return r;
}
