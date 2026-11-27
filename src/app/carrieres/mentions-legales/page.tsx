/** SC-07 : mentions légales et confidentialité (QRC-14). Les valeurs viennent de la configuration ; une valeur absente s'affiche « à renseigner », jamais un faux nom. */
import TexteInformation from "@/components/carriere/TexteInformation";
import { configCarriere, ouAremplir } from "@/lib/carriere/config";
import { A_RENSEIGNER, MSG_CAR } from "@/lib/carriere/messages";
import { titrePage } from "@/lib/carriere/titre";
import { VERSION_TEXTE_COURANTE } from "@/lib/carriere/texte-information";
import s from "@/components/carriere/carriere.module.css";

export function generateMetadata() { return { title: titrePage(MSG_CAR.MENTIONS) }; }

const SECTIONS = [
  ["qui", "1. Qui publie ce site"], ["heberge", "2. Où le site est hébergé"], ["donnees", "3. Vos données de candidature"], ["droits", "4. Vos droits"],
  ["cookies", "5. Cookies et suivi"], ["techniques", "6. Les données techniques"], ["fin", "7. Fin du site"],
] as const;

export default function PageMentions() {
  const c = configCarriere();
  return (
    <>
      <div className={s.titre}>
        <h1>{MSG_CAR.MENTIONS}</h1>
        <p className={s.sousTitre}>Texte d&apos;information, version {VERSION_TEXTE_COURANTE}</p>
      </div>
      <div className={s.mentions}>
        <nav className={s.sommaire} aria-label="Sur cette page">
          <p className="sous-titre">Sur cette page</p>
          <ul>{SECTIONS.map(([id, t]) => <li key={id}><a href={`#${id}`}>{t}</a></li>)}</ul>
        </nav>
        <div className={s.mentionsCorps}>
          <section id="qui"><h2>{SECTIONS[0][1]}</h2>
            <p>Ce site est édité par {ouAremplir(c.responsable)}{c.adresse ? `, ${c.adresse}` : ""}. Contact : {ouAremplir(c.emailRh)}. Directeur de la publication : {ouAremplir(c.directeurPublication)}.</p></section>
          <section id="heberge"><h2>{SECTIONS[1][1]}</h2>
            <p>Le site est hébergé par {ouAremplir(c.hebergeurSite)}. Les données de candidature et les CV sont conservés chez {ouAremplir(c.hebergeurBase)}, dans la région suivante : {ouAremplir(c.region)}.</p></section>
          <section id="donnees"><h2>{SECTIONS[2][1]}</h2><TexteInformation config={c} /></section>
          <section id="droits"><h2>{SECTIONS[3][1]}</h2>
            <p>Vous pouvez accéder à vos données, les faire corriger, les faire supprimer ou vous opposer à leur conservation. Écrivez à {ouAremplir(c.emailRh)} depuis l&apos;adresse utilisée dans votre candidature, en indiquant votre référence (ou, à défaut, votre nom, votre prénom, l&apos;offre et la date d&apos;envoi). Nous répondons sous un mois. Vous pouvez aussi saisir la CNIL (cnil.fr).</p></section>
          <section id="cookies"><h2>{SECTIONS[4][1]}</h2>
            <p>Ce site n&apos;utilise aucun cookie de suivi, aucun outil de mesure d&apos;audience et aucun service d&apos;un autre site.</p></section>
          <section id="techniques"><h2>{SECTIONS[5][1]}</h2>
            <p>Pour protéger le formulaire contre les envois en masse, nous gardons au plus 24 heures un code illisible calculé à partir de votre connexion et de votre adresse e-mail. Il ne permet pas de vous reconnaître et n&apos;est jamais relié à votre candidature.</p></section>
          <section id="fin"><h2>{SECTIONS[6][1]}</h2>
            <p>Ce site est ouvert jusqu&apos;au {ouAremplir(c.dateFermeture)}. À cette date, les données de candidature : {A_RENSEIGNER}.</p></section>
        </div>
      </div>
    </>
  );
}
