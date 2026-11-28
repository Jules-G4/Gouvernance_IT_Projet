/**
 * SC-07 : mentions légales et confidentialité (QRC-14). Les valeurs viennent de la configuration.
 * D-124 (QU-CAR-32) : AUCUN crochet ni « à renseigner » n'est jamais montré au public. Une section dont une information légale manque est OMISE
 * (avec son entrée au sommaire) ; les sections restantes sont numérotées dans l'ordre.
 */
import type { ReactNode } from "react";
import TexteInformation from "@/components/carriere/TexteInformation";
import { configCarriere } from "@/lib/carriere/config";
import { MSG_CAR } from "@/lib/carriere/messages";
import { titrePage } from "@/lib/carriere/titre";
import { informationComplete, VERSION_TEXTE_COURANTE } from "@/lib/carriere/texte-information";
import s from "@/components/carriere/carriere.module.css";

export function generateMetadata() { return { title: titrePage(MSG_CAR.MENTIONS) }; }

export default function PageMentions() {
  const c = configCarriere();
  const jusquAu = c.dateFermeture;
  // Chaque section n'existe que si TOUT ce dont elle a besoin est renseigné.
  const sections: { id: string; titre: string; corps: ReactNode }[] = [];
  if (c.responsable && c.emailRh) {
    sections.push({ id: "qui", titre: "Qui publie ce site", corps: <p>Ce site est édité par {c.responsable}{c.adresse ? `, ${c.adresse}` : ""}. Contact : {c.emailRh}.{c.directeurPublication ? ` Directeur de la publication : ${c.directeurPublication}.` : ""}</p> });
  }
  if (c.hebergeurSite && c.hebergeurBase && c.region) {
    sections.push({ id: "heberge", titre: "Où le site est hébergé", corps: <p>Le site est hébergé par {c.hebergeurSite}. Les données de candidature et les CV sont conservés chez {c.hebergeurBase}, dans la région suivante : {c.region}.</p> });
  }
  if (informationComplete(c)) sections.push({ id: "donnees", titre: "Vos données de candidature", corps: <TexteInformation config={c} /> });
  if (c.emailRh) {
    // M-CAR-79 : la suppression du CV seul est annoncée ici comme dans le texte d'information.
    sections.push({ id: "droits", titre: "Vos droits", corps: <p>Vous pouvez accéder à vos données, les faire corriger, les faire supprimer ou vous opposer à leur conservation. Écrivez à {c.emailRh} depuis l&apos;adresse utilisée dans votre candidature, en indiquant votre référence (ou, à défaut, votre nom, votre prénom, l&apos;offre et la date d&apos;envoi). Nous répondons sous un mois. Vous pouvez demander la suppression de votre CV seul : votre candidature est alors conservée, mais sans CV le service RH peut ne pas poursuivre son examen. Vous pouvez aussi saisir la CNIL (cnil.fr).</p> });
  }
  sections.push({ id: "cookies", titre: "Cookies et suivi", corps: <p>Ce site n&apos;utilise aucun cookie de suivi, aucun outil de mesure d&apos;audience et aucun service d&apos;un autre site.</p> });
  sections.push({ id: "techniques", titre: "Les données techniques", corps: <p>Pour protéger le formulaire contre les envois en masse, nous gardons au plus 24 heures un code illisible calculé à partir de votre connexion et de votre adresse e-mail. Il ne permet pas de vous reconnaître et n&apos;est jamais relié à votre candidature.</p> });
  // « Fin du site » : seule la date est une information vérifiée ; le sort des données après cette date attend la décision de l'équipe (QRC-03) et n'est donc pas écrit.
  if (jusquAu) sections.push({ id: "fin", titre: "Fin du site", corps: <p>Ce site est ouvert jusqu&apos;au {jusquAu}.</p> });
  return (
    <>
      <div className={s.titre}>
        <h1>{MSG_CAR.MENTIONS}</h1>
        {informationComplete(c) && <p className={s.sousTitre}>Texte d&apos;information, version {VERSION_TEXTE_COURANTE}</p>}
      </div>
      <div className={s.mentions}>
        <nav className={s.sommaire} aria-label="Sur cette page">
          <p className="sous-titre">Sur cette page</p>
          <ul>{sections.map((x, i) => <li key={x.id}><a href={`#${x.id}`}>{i + 1}. {x.titre}</a></li>)}</ul>
        </nav>
        <div className={s.mentionsCorps}>
          {sections.map((x, i) => <section key={x.id} id={x.id}><h2>{i + 1}. {x.titre}</h2>{x.corps}</section>)}
        </div>
      </div>
    </>
  );
}
