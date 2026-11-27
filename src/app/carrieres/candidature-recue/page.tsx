/** M-CAR-34 : l'accusé ne s'affiche qu'une seule fois, juste après l'envoi. Rechargé ou rouvert plus tard : ce message, sans aucune donnée de candidature. */
import { LienBouton } from "@/components/ui/base";
import { configCarriere } from "@/lib/carriere/config";
import { titrePage } from "@/lib/carriere/titre";
import { A_RENSEIGNER, MSG_CAR } from "@/lib/carriere/messages";
import s from "@/components/carriere/carriere.module.css";

export function generateMetadata() { return { title: titrePage("Candidature"), robots: { index: false, follow: false } }; }

export default function PageDejaAffichee() {
  const c = configCarriere();
  return (
    <div className={s.vide}>
      <h1>{MSG_CAR.UNE_FOIS.split(".")[0]}.</h1>
      <p>Si vous avez envoyé votre candidature, elle est bien enregistrée. Pour toute question, écrivez à {c.emailRh ?? A_RENSEIGNER} en indiquant votre nom, votre prénom, l&apos;offre et la date d&apos;envoi.</p>
      <LienBouton href="/carrieres">Voir les offres ouvertes</LienBouton>
    </div>
  );
}
