/**
 * D-328 (RG-CAR-35) : flux XML PUBLIC des offres publiées (agrégateurs d'offres). Aucune session ; mêmes offres et mêmes champs que le site carrière.
 * Lecture à chaque demande (jamais mise en cache : une offre clôturée ou annulée doit disparaître tout de suite). Erreur = réponse 503 sans détail.
 */
import { baseSite, fluxXml } from "@/lib/carriere/diffusion";
import { offrePublique, offresPubliques } from "@/lib/carriere/service";
import type { OffreDetail } from "@/lib/carriere/service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const liste = (await offresPubliques()).slice(0, 100);
    const details = (await Promise.all(liste.map((o) => offrePublique(o.reference)))).filter((o): o is OffreDetail => !!o);
    return new Response(fluxXml(details, baseSite(), new Date()), { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  } catch {
    return new Response("Service indisponible", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
