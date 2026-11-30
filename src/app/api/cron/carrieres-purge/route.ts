/**
 * Tâche planifiée quotidienne (vercel.json) : purge RÉELLE des candidatures du site carrière échues (2 ans après la décision ou sans mouvement) et de leurs CV
 * (RG-CAR-17, QRC-04). Protégée par le secret CRON_SECRET (variable d'environnement, jamais dans le dépôt) : sans lui, ou avec un autre, la réponse est un 401 sans
 * rien exécuter. La réponse ne contient que des nombres. Jour de référence : date du jour à Paris.
 */
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { purgerCarriere } from "@/lib/carriere/purge";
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
    const r = await purgerCarriere(dateDuJourParis());
    return NextResponse.json({ purgees: r.purgees, partielles: r.partielles, echecs: r.echecs }, { headers: ENTETES });
  } catch {
    return NextResponse.json({ erreur: true }, { status: 500, headers: ENTETES });
  }
}
