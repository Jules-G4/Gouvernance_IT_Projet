/** SC-02 : détail d'une offre (RG-CAR-02, 03). Texte simple : les retours à la ligne sont respectés, rien n'est interprété (jamais de HTML). */
import type { Metadata } from "next";
import OffreIntrouvable, { metadataIntrouvable } from "@/components/carriere/OffreIntrouvable";
import { Badge, Banniere, Carte, LienBouton } from "@/components/ui/base";
import { baseSite, jsonLdOffre, jsonPourScript } from "@/lib/carriere/diffusion";
import { configCarriere, secretCarriere } from "@/lib/carriere/config";
import { lireOffre } from "@/lib/carriere/lecture-page";
import { titrePage } from "@/lib/carriere/titre";
import { MSG_CAR } from "@/lib/carriere/messages";
import { dateFr } from "@/lib/carriere/regles";
import s from "@/components/carriere/carriere.module.css";

type Props = { params: Promise<{ reference: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await lireOffre((await params).reference);
  if (!r.ok) return { title: titrePage("Offre"), robots: { index: false, follow: false } };
  return r.offre ? { title: titrePage(r.offre.intitule) } : metadataIntrouvable();
}

export default async function PageOffre({ params }: Props) {
  const { reference } = await params;
  const r = await lireOffre(reference);
  if (!r.ok) {
    return (
      <>
        <Banniere statut="erreur"><p>{MSG_CAR.ERREUR_CHARGEMENT}</p></Banniere>
        <LienBouton href="/carrieres" variante="secondaire">Toutes les offres</LienBouton>
      </>
    );
  }
  const o = r.offre;
  if (!o) return <OffreIntrouvable />;
  const postuler = `/carrieres/${o.reference}/postuler`;
  // QU-CAR-33 : dépôt fermé (quel qu'en soit le motif) = le bouton « Postuler » est remplacé par la même phrase, sans rien dévoiler de la configuration.
  const cfg = configCarriere();
  const ouvert = cfg.depotActif && !!secretCarriere();
  const action = (pleineLargeur: boolean) => (ouvert
    ? <LienBouton href={postuler} pleineLargeur={pleineLargeur}>Postuler à cette offre</LienBouton>
    : <p className={s.depotFerme}>{MSG_CAR.INDISPONIBLE}</p>);
  return (
    <>
      {/* D-328 : données structurées Google for Jobs (mêmes champs que la page) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonPourScript(jsonLdOffre(o, baseSite())) }} />
      <LienBouton href="/carrieres" variante="secondaire" icone="retour" className={s.retour}>Toutes les offres</LienBouton>
      <div className={s.titre}>
        <h1>{o.intitule}</h1>
        <div className={s.badges}>
          {o.service && <Badge statut="neutre">{o.service}</Badge>}
          {o.contrat && <Badge statut="neutre">{o.contrat}</Badge>}
        </div>
        <p className={s.meta}>
          {o.datePublication ? `Publiée le ${dateFr(o.datePublication)}` : ""}
          {o.dateCloture ? ` · Candidature possible jusqu'au ${dateFr(o.dateCloture)} inclus` : ""}
        </p>
      </div>
      <div className={s.mobileSeulement}>{action(true)}</div>
      <div className={s.detail}>
        <div className={s.blocOffre} style={{ gap: 24 }}>
          {o.description && <section className={s.blocOffre}><h2>Description du poste</h2><p className={s.texteOffre}>{o.description}</p></section>}
          {o.profil && <section className={s.blocOffre}><h2>Profil recherché</h2><p className={s.texteOffre}>{o.profil}</p></section>}
          {o.competences.length > 0 && (
            <section className={s.blocOffre}>
              <h2>Compétences souhaitées</h2>
              <ul className={s.puces}>{o.competences.map((c) => <li key={c}>{c}</li>)}</ul>
            </section>
          )}
          <div>{action(false)}</div>
        </div>
        <aside className={`${s.laterale} ${s.ordinateurSeulement}`} aria-label="Résumé de l'offre">
          <Carte>
            {action(true)}
            <dl className={s.definitions}>
              {o.service && <div><dt>Service</dt><dd>{o.service}</dd></div>}
              {o.contrat && <div><dt>Contrat</dt><dd>{o.contrat}</dd></div>}
              {o.dateCloture && <div><dt>Date limite</dt><dd>{dateFr(o.dateCloture)} inclus</dd></div>}
            </dl>
          </Carte>
        </aside>
      </div>
    </>
  );
}
