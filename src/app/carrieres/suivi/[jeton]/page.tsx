/**
 * D-321 (RG-CAR-30 à 33) : « Où en est ma candidature ? », page publique accessible par le lien signé envoyé au candidat. Jamais indexée.
 * Étape en clair, poste, date et délai moyen de réponse ; aucune autre donnée. Lien invalide : réponse unique « introuvable ».
 */
import type { Metadata } from "next";
import { Carte, EtatVide } from "@/components/ui/base";
import { lireSuivi } from "@/lib/carriere/suivi";
import { dateFr } from "@/lib/carriere/regles";

export const metadata: Metadata = { title: "Suivi de ma candidature", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PageSuivi({ params }: { params: Promise<{ jeton: string }> }) {
  const r = await lireSuivi((await params).jeton);
  if (r.statut !== "ok") return <EtatVide titre="Lien introuvable">Ce lien de suivi n&apos;est pas valable ou la candidature n&apos;existe plus. Écris-nous si tu as besoin d&apos;aide.</EtatVide>;
  return (
    <div style={{ display: "grid", gap: "var(--jules-esp-4)", maxWidth: 640, margin: "0 auto", width: "100%" }}>
      <h1>Suivi de ma candidature</h1>
      <Carte>
        <section aria-labelledby="t-etape" style={{ display: "grid", gap: "var(--jules-esp-2)" }}>
          <p className="legende">{r.intitule} · candidature du {dateFr(r.depuis)}</p>
          <h2 id="t-etape">{r.etape.titre}</h2>
          <p>{r.etape.phrase}</p>
          {r.delaiMoyen !== null && r.etape.code === "recue" && <p className="legende">Pour ce poste, la première réponse arrive en moyenne au bout de {r.delaiMoyen} jour{r.delaiMoyen > 1 ? "s" : ""}.</p>}
        </section>
      </Carte>
    </div>
  );
}
