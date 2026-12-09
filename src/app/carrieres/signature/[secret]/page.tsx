/**
 * D-334 (RG-REC-143) : « Mon offre de contrat », page publique du candidat (lien secret envoyé par le RH). Jamais indexée. Lien inconnu, annulé ou mal formé : la même réponse.
 * Montre le poste, le contrat et le document à lire (PDF), puis la réponse : accepter (nom + case) ou refuser. Aucune autre donnée.
 */
import type { Metadata } from "next";
import { Banniere, Carte, EtatVide, LienBouton } from "@/components/ui/base";
import SignatureOffre from "@/components/carriere/SignatureOffre";
import { dateFr } from "@/lib/carriere/regles";
import { lireSignaturePublique } from "@/lib/recrutement/signature";

export const metadata: Metadata = { title: "Mon offre de contrat", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PageSignature({ params }: { params: Promise<{ secret: string }> }) {
  const { secret } = await params;
  const v = await lireSignaturePublique(secret).catch(() => ({ etat: "introuvable" as const }));
  if (v.etat === "introuvable") return <EtatVide titre="Lien introuvable">Ce lien n&apos;est pas valable. Écris au service RH pour en recevoir un nouveau.</EtatVide>;
  return (
    <div style={{ display: "grid", gap: "var(--jules-esp-4)", maxWidth: 640, margin: "0 auto", width: "100%" }}>
      <h1>Mon offre de contrat</h1>
      <Carte>
        <section aria-labelledby="t-offre" style={{ display: "grid", gap: "var(--jules-esp-3)" }}>
          <h2 id="t-offre">{v.poste}</h2>
          <p>Bonjour {v.prenom}, voici l&apos;offre de contrat{v.contrat ? ` (${v.contrat})` : ""} que nous te proposons. Lis-la avant de répondre.</p>
          <div><LienBouton href={`/carrieres/signature/${secret}/pdf`} variante="secondaire" target="_blank" rel="noopener noreferrer">Lire l&apos;offre (PDF)</LienBouton></div>
        </section>
      </Carte>
      {v.etat === "a_decider" && <Carte><SignatureOffre secret={secret} codeRequis={v.codeRequis} /><p className="legende">Ce lien est valable jusqu&apos;au {dateFr(v.expireLe.slice(0, 10))}. Il est personnel : ne le partage pas.</p></Carte>}
      {v.etat === "signee" && <Banniere statut="succes"><p>Merci, ta réponse est enregistrée : tu as accepté l&apos;offre. Le service RH te contacte pour la suite.</p></Banniere>}
      {v.etat === "refusee" && <Banniere statut="info"><p>Ta réponse est enregistrée : tu as refusé l&apos;offre. Merci pour ton temps.</p></Banniere>}
      {v.etat === "expiree" && <Banniere statut="attention"><p>{v.modifiee ? "L'offre a été modifiée depuis l'envoi de ce lien." : "Ce lien n'est plus valable."} Demande un nouveau lien au service RH.</p></Banniere>}
    </div>
  );
}
