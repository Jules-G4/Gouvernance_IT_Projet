/**
 * SC-03 : formulaire de candidature. Le jeton signé (offre, version du texte, instant d'ouverture) est posé ICI par le serveur.
 * Dépôt non ouvert (quel qu'en soit le motif, D-124) : écran unique SC-03b, aucun champ, rien n'est enregistré.
 */
import type { Metadata } from "next";
import FormulaireCandidature from "@/components/carriere/FormulaireCandidature";
import OffreIntrouvable, { metadataIntrouvable } from "@/components/carriere/OffreIntrouvable";
import TexteInformation from "@/components/carriere/TexteInformation";
import DepotFerme from "@/components/carriere/DepotFerme";
import { Banniere } from "@/components/ui/base";
import { configCarriere, secretCarriere } from "@/lib/carriere/config";
import { fabriquerJeton } from "@/lib/carriere/jeton";
import { lireOffre } from "@/lib/carriere/lecture-page";
import { questionsParReference } from "@/lib/recrutement/questions-offre-serveur";
import { titrePage } from "@/lib/carriere/titre";
import { MSG_CAR } from "@/lib/carriere/messages";
import { dateFr } from "@/lib/carriere/regles";
import { VERSION_TEXTE_COURANTE } from "@/lib/carriere/texte-information";
import s from "@/components/carriere/carriere.module.css";

type Props = { params: Promise<{ reference: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await lireOffre((await params).reference);
  return r.ok && r.offre ? { title: titrePage(`Postuler : ${r.offre.intitule}`), robots: { index: false, follow: false } } : metadataIntrouvable();
}

export default async function PagePostuler({ params }: Props) {
  const { reference } = await params;
  const r = await lireOffre(reference);
  if (!r.ok) return <Banniere statut="erreur"><p>{MSG_CAR.ERREUR_CHARGEMENT}</p></Banniere>;
  const o = r.offre;
  if (!o) return <OffreIntrouvable />;
  const cfg = configCarriere();
  const secret = secretCarriere();
  // Un seul chemin pour TOUS les motifs de fermeture (interrupteur, responsable, adresse RH, hébergeurs, région, secret) : même écran, même réponse, même durée.
  if (!cfg.depotActif || !secret) return <DepotFerme intitule={o.intitule} reference={o.reference} />;
  const jeton = fabriquerJeton(secret, { reference: o.reference, version: VERSION_TEXTE_COURANTE, ouvertLe: Date.now() });
  const resume = [o.service, o.contrat].filter(Boolean).join(" · ") + (o.dateCloture ? ` · Candidature possible jusqu'au ${dateFr(o.dateCloture)} inclus` : "");
  return (
    <div className={s.etroit} style={{ width: "100%" }}>
      <FormulaireCandidature competencesOffre={o.competences} questions={await questionsParReference(o.reference)} jeton={jeton} intitule={o.intitule} reference={o.reference} emailRh={cfg.emailRh} demo={cfg.demo} resume={resume}
        texteInformation={<TexteInformation config={cfg} />} />
    </div>
  );
}
