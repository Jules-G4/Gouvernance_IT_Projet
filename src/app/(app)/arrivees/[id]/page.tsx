/**
 * D-683 (RG-ONB-MGR-10 à 12) : vue du MANAGER sur l'arrivée de sa recrue, en LECTURE SEULE (maquette v2), à une exception : le mot de bienvenue (D-684, RG-ONB-ACC-01), que le RH valide avant affichage à la personne. Seul le manager de l'offre de l'arrivant y accède (relu en base) ;
 * aucune donnée administrative (pièces, salaire, dossier). Tout autre profil : accès refusé tracé.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { Badge, Carte, EnTetePage } from "@/components/ui/base";
import c from "@/components/recrutement/cockpit.module.css";
import s from "@/components/recrutement/recrutement.module.css";
import MotManager from "@/components/recrutement/MotManager";
import { accueilPourEquipe } from "@/lib/recrutement/accueil";
import { vueManagerArrivee } from "@/lib/recrutement/parcours-onboarding";
import { dateFr } from "@/lib/recrutement/regles";
import { ouvrirRec, pageErreurRec } from "@/app/(app)/recrutement/garde";

export const metadata: Metadata = { title: "Arrivée de ma recrue" };

export default async function PageArriveeManager({ params }: { params: Promise<{ id: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const { id } = await params;
  try {
    const r = await vueManagerArrivee(g.ctx, id);
    if (r.statut !== "ok") return <AccesRefuse />;
    const v = r.vue;
    const accueil = (await accueilPourEquipe(g.ctx, id)) ?? { mot: null, motStatut: null, materiel: null, photo: false };
    return (
      <div className={s.pile}>
        <EnTetePage titre={`Arrivée de ${v.prenom} ${v.nom}`} sousTitre={`${v.poste} · arrive le ${dateFr(v.arrivee)}${v.jours > 0 ? ` (dans ${v.jours} jour${v.jours > 1 ? "s" : ""})` : ""} · parcours « ${v.famille} »`} />
        {v.alerte && <p className={c.bandeau} role="status">{v.alerte}</p>}
        <div className={c.deuxColonnes}>
          <Carte><section className={c.carte} aria-labelledby="m-semaine"><h2 id="m-semaine">Ta semaine 1</h2>
            <ul>{v.semaine1.map((x) => <li key={x}>{x}</li>)}</ul>
            <p className={c.note}>Suggestions : rien n&apos;est envoyé à ta place.</p>
          </section></Carte>
          <Carte><section className={c.carte} aria-labelledby="m-rencontres"><h2 id="m-rencontres">Qui {v.prenom} doit rencontrer</h2>
            {v.rencontres.length === 0 ? <p>Aucun collègue dans ton équipe pour l&apos;instant.</p> : <ul className={c.liste}>{v.rencontres.map((x) => <li key={`${x.nom}${x.prenom}`} className={c.ligne}><span /><span><strong>{x.prenom} {x.nom}</strong><span className={c.detail}>{x.poste}</span></span><span /></li>)}</ul>}
          </section></Carte>
          <Carte><section className={c.carte} aria-labelledby="m-mot"><h2 id="m-mot">Ton mot de bienvenue</h2>
            <MotManager onboardingId={id} prenom={v.prenom} mot={accueil.mot} statut={accueil.motStatut} />
          </section></Carte>
          <Carte><section className={c.carte} aria-labelledby="m-objectifs"><h2 id="m-objectifs">Ce qu&apos;on attend de {v.prenom}</h2>
            <ul className={c.liste}>{v.objectifs.map((o) => <li key={o.jalon} className={c.ligne}><Badge statut="information">{o.jalon}</Badge><span><strong>{o.libelle}</strong></span><span className={c.detail}>{dateFr(o.date)}</span></li>)}</ul>
          </section></Carte>
          <Carte><section className={c.carte} aria-labelledby="m-taches"><h2 id="m-taches">Tes tâches pour cette arrivée</h2>
            <ul className={c.liste}>{v.mesTaches.map((t) => <li key={t.libelle} className={c.ligne}><Badge statut={t.etat === "faite" ? "succes" : t.etat === "en_retard" ? "erreur" : "neutre"}>{t.etat === "faite" ? "Fait" : t.etat === "en_retard" ? "En retard" : "À venir"}</Badge><span><strong>{t.libelle}</strong>{t.echeance && <span className={c.detail}>pour le {dateFr(t.echeance)}</span>}</span><span /></li>)}</ul>
            <p className={c.note}>Lecture seule : le service RH gère le dossier. Avancement global : {v.avancement.faites} tâche{v.avancement.faites > 1 ? "s" : ""} sur {v.avancement.total}.</p>
          </section></Carte>
        </div>
      </div>
    );
  } catch {
    return pageErreurRec();
  }
}
