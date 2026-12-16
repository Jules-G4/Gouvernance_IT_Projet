/**
 * D-570 (RG-REC-173, 174) : état du post LinkedIn en tête d'une offre (RH seulement) : publié (lien du post), en cours, ou échec (message + nouvel essai).
 * Le post n'est jamais mis à jour automatiquement : pour le corriger ou le retirer, le faire à la main sur LinkedIn (rappelé ici).
 */
import { Banniere } from "@/components/ui/base";
import { etatPostOffre } from "@/lib/recrutement/linkedin";
import { messageEchec, urlPostLinkedin } from "@/lib/recrutement/linkedin-regles";
import { ReessayerLinkedin } from "./LinkedinClient";

export default async function EtatLinkedinOffre({ offreId }: { offreId: string }) {
  const e = await etatPostOffre(offreId).catch(() => null);
  if (!e) return null;
  if (e.statut === "publie") return (
    <p className="legende">Post LinkedIn publié{e.urn ? <> · <a href={urlPostLinkedin(e.urn)} target="_blank" rel="noopener noreferrer">voir le post</a></> : ""}. Pour le modifier ou le retirer, fais-le directement sur LinkedIn.</p>
  );
  if (e.statut === "en_cours") return <p className="legende">Post LinkedIn en cours de publication… Actualise la page dans un instant.</p>;
  return (
    <Banniere statut="attention" titre="Post LinkedIn à publier manuellement" action={<ReessayerLinkedin offreId={offreId} />}>
      <p>{messageEchec(e.erreur)} L'offre, elle, est bien publiée sur le site carrière.</p>
    </Banniere>
  );
}
