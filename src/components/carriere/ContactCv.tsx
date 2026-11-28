/**
 * M-CAR-80 (D-124) : sous le message « CV manquant » (variante a seulement), une ligne de contact RH pour la personne qui ne peut pas déposer de CV.
 * L'adresse est CELLE DE LA CONFIGURATION, jamais une adresse écrite ici ni un repli ; sans adresse configurée, rien n'est affiché. Aucune voie de candidature
 * alternative : le texte dit au contraire que le site n'accepte pas de candidature sans CV. Lien `mailto:` dont le texte est l'adresse complète.
 */
import { MSG_CAR } from "@/lib/carriere/messages";
import s from "./carriere.module.css";

/** Seule la variante (a) de M-CAR-15 (aucun fichier à l'envoi) appelle le contact ; (b) « à rechoisir », type, taille, fichier illisible : non. */
export const estCvManquant = (messageCv: string | null | undefined): boolean => messageCv === MSG_CAR.CV_MANQUANT;

export default function ContactCv({ emailRh }: { emailRh: string | null }) {
  if (!emailRh) return null;
  return <p id="cv-contact" className={`legende ${s.contactCv}`}>{MSG_CAR.CONTACT_CV_AVANT}<a href={`mailto:${emailRh}`}>{emailRh}</a>{MSG_CAR.CONTACT_CV_APRES}</p>;
}
