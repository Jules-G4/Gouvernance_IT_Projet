/**
 * Tâche planifiée quotidienne (vercel.json) : lecture des CV PDF en attente (RG-REC-54, 60 ; D-140) : CV déjà en base avant la mise en service,
 * CV dont la lecture a échoué au dépôt, CV du vivier. Au plus 200 CV par passage (le reste au passage suivant, ou à l'affichage des écrans).
 * Protégée par le secret CRON_SECRET (variable d'environnement, jamais dans le dépôt) : sans lui, ou avec un autre, 401 sans rien exécuter.
 * La réponse ne contient qu'un nombre ; aucun texte de CV n'est écrit dans un journal (avis analyse-cv §5).
 */
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { analyserEnAttente } from "@/lib/recrutement/cv-texte";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const ENTETES = { "Cache-Control": "private, no-store" };
const PAR_PASSAGE = 200;

function secretValide(recu: string | null): boolean {
  const attendu = process.env.CRON_SECRET;
  if (!attendu || !recu) return false;
  const a = Buffer.from(recu);
  const b = Buffer.from(`Bearer ${attendu}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: Request) {
  if (!secretValide(req.headers.get("authorization"))) return new NextResponse(null, { status: 401, headers: ENTETES });
  const debut = Date.now();
  // on s'arrête avant la limite de durée de la fonction : le reste sera lu au prochain passage
  let lus = 0;
  while (lus < PAR_PASSAGE && Date.now() - debut < 45_000) {
    const n = await analyserEnAttente(10, { vivier: true });
    lus += n;
    if (n === 0) break;
  }
  return NextResponse.json({ lus }, { headers: ENTETES });
}
