/**
 * D-570 (RG-REC-171) : retour de LinkedIn. Revérifie la session RH et le « state », échange le code côté serveur et stocke le jeton chiffré.
 * Aucun code, jeton ni message de LinkedIn n'est renvoyé au navigateur : seulement ok ou erreur.
 */
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { contexteRec } from "@/lib/recrutement/contexte";
import { enregistrerLiaison } from "@/lib/recrutement/linkedin";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const fin = (q: string) => { const r = NextResponse.redirect(new URL(`/recrutement/linkedin?resultat=${q}`, req.url)); r.cookies.delete({ name: "linkedin_state", path: "/api/linkedin" }); return r; };
  const c = await contexteRec();
  if (c.etat !== "actif" || !c.ctx.estRh) return new NextResponse(null, { status: 404 });
  const attendu = req.headers.get("cookie")?.split(/;\s*/).find((x) => x.startsWith("linkedin_state="))?.slice("linkedin_state=".length) ?? "";
  const recu = u.searchParams.get("state") ?? "";
  const a = Buffer.from(attendu), b = Buffer.from(recu);
  if (!attendu || a.length !== b.length || !timingSafeEqual(a, b)) return fin("erreur");
  if (u.searchParams.get("error")) return fin("refuse");
  const code = u.searchParams.get("code");
  return fin(code && (await enregistrerLiaison(c.ctx, code)) ? "ok" : "erreur");
}
