/**
 * Tâche planifiée (toutes les 15 minutes) : envoi des messages au candidat en attente (RG-REC-66). Protégée par CRON_SECRET.
 * Sans ENVOI_CANDIDATS_ACTIF=oui et RESEND_API_KEY : rien n'est envoyé, la réponse le dit.
 */
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { envoyerMessagesEnAttente } from "@/lib/recrutement/envoi-messages";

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
    const r = await envoyerMessagesEnAttente();
    return NextResponse.json(r, { headers: ENTETES });
  } catch {
    return NextResponse.json({ erreur: true }, { status: 500, headers: ENTETES });
  }
}
