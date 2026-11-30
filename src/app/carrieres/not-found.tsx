/** M-CAR-44 : page inconnue du site carrière. */
import { LienBouton } from "@/components/ui/base";
import { titrePage } from "@/lib/carriere/titre";
import { MSG_CAR } from "@/lib/carriere/messages";
import s from "@/components/carriere/carriere.module.css";

export function generateMetadata() { return { title: titrePage("Page introuvable"), robots: { index: false, follow: false } }; }

export default function IntrouvableCarrieres() {
  return (
    <div className={s.vide}>
      <h1>{MSG_CAR.PAGE_INCONNUE}</h1>
      <LienBouton href="/carrieres">Voir les offres ouvertes</LienBouton>
    </div>
  );
}
