/**
 * D-402 (RG-OFF-06) : ouverture automatique des dossiers de départ (fin de CDD ou d'alternance). Protégée par le secret CRON_SECRET (variable d'environnement, jamais dans le dépôt) : sans lui, ou avec un autre, la réponse est un 401 sans
 * rien exécuter. La réponse ne contient que des nombres. Jour de référence : date du jour à Paris.
 */
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { ouvrirDepartsAutomatiques } from "@/lib/recrutement/departs-auto";
import { dateDuJourParis } from "@/lib/import/outils";

export const dynamic = "force-dynamic";
const ENTETES = { "Cache-Control": "private, no-store" };

function secretValide(recu: string | null): boolean {
  const attendu = process.env.CRON_SECRET;
  if (!attendu || !recu) return false;
  const a = Buffer.from(recu);
  const b = Buffer.from(`Bearer ${attendu}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: Request) {
  if (!secretValide(req.headers.get("authorization"))) return new NextResponse(null, { status: 401, headers: ENTETES });
  try {
    const r = await ouvrirDepartsAutomatiques(dateDuJourParis());
    return NextResponse.json({ ouverts: r.ouverts, ignores: r.ignores, echecs: r.echecs }, { headers: ENTETES });
  } catch {
    return NextResponse.json({ erreur: true }, { status: 500, headers: ENTETES });
  }
}
