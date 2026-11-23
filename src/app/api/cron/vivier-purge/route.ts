/**
 * Tâche planifiée quotidienne (vercel.json) : purge RÉELLE des fiches du vivier expirées et de leurs CV (RG-VIV-11, D-110).
 * Protégée par le secret CRON_SECRET (variable d'environnement, jamais dans le dépôt) : sans lui, ou avec un autre, la réponse est un 401 sans rien exécuter.
 * La réponse ne contient que des nombres. Jour de référence : date du jour à Paris (V-06).
 */
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { dateDuJourParis } from "@/lib/import/outils";
import { purgerVivier } from "@/lib/recrutement/vivier";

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
    const r = await purgerVivier(dateDuJourParis());
    return NextResponse.json({ purgees: r.purgees, echecs: r.echecs }, { headers: ENTETES });
  } catch {
    return NextResponse.json({ erreur: true }, { status: 500, headers: ENTETES });
  }
}
