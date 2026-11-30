/** SC-06 (RG-CAR-04) : réponse UNIQUE pour une offre inexistante, mal formée, en brouillon, pourvue, annulée ou clôturée. Rien ne dit pourquoi. */
import { Icone } from "@/components/ui/Icone";
import { LienBouton } from "@/components/ui/base";
import { titrePage } from "@/lib/carriere/titre";
import { MSG_CAR } from "@/lib/carriere/messages";
import s from "./carriere.module.css";

export const metadataIntrouvable = () => ({ title: titrePage("Offre introuvable"), robots: { index: false, follow: false } });

export default function OffreIntrouvable() {
  return (
    <div className={s.vide}>
      <span className={s.pastille} aria-hidden="true"><Icone nom="info" taille={22} /></span>
      <h1>{MSG_CAR.OFFRE_INTROUVABLE}</h1>
      <LienBouton href="/carrieres">Voir les offres ouvertes</LienBouton>
    </div>
  );
}
