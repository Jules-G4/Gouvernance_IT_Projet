/**
 * Tâche planifiée quotidienne (vercel.json) : purge des candidatures refusées au terme de la conservation (RG-REC-56).
 * Protégée par CRON_SECRET (variable d'environnement, jamais dans le dépôt). Sans secret valide : 401, rien n'est exécuté.
 * La réponse ne contient que des nombres.
 */
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { dateDuJourParis } from "@/lib/import/outils";
import { purgerCandidatures } from "@/lib/recrutement/purge";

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
    const r = await purgerCandidatures(dateDuJourParis());
    return NextResponse.json({ purgees: r.purgees, echecs: r.echecs }, { headers: ENTETES });
  } catch {
    return NextResponse.json({ erreur: true }, { status: 500, headers: ENTETES });
  }
}
