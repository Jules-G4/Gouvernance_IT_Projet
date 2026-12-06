/**
 * D-325 : relances J-10 et J-5 des pièces manquantes du dossier d'arrivée
 * (RG-ONB-REL-01 à 03). Protégée par le secret CRON_SECRET (variable d'environnement, jamais dans le dépôt) : sans lui, ou avec un autre, la réponse est un 401 sans
 * rien exécuter. La réponse ne contient que des nombres. Jour de référence : date du jour à Paris.
 */
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { relancerPieces } from "@/lib/recrutement/relances";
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
    const r = await relancerPieces(dateDuJourParis());
    return NextResponse.json({ envoyees: r.envoyees, ignorees: r.ignorees, echecs: r.echecs }, { headers: ENTETES });
  } catch {
    return NextResponse.json({ erreur: true }, { status: 500, headers: ENTETES });
  }
}
