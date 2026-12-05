/**
 * Liste des onboardings : une ligne par candidat intégré, avancement de la checklist et statut. Mêmes droits que la fiche d'onboarding
 * (RH_ADMIN en vue RH ; manager en vue manager pour ses offres) ; le serveur relit le droit pour chaque offre. Autres : page « refusée ».
 */
import type { Metadata } from "next";
import Link from "next/link";
import AccesRefuse from "@/components/pages/AccesRefuse";
import s from "@/components/recrutement/recrutement.module.css";
import { Badge, Banniere, EnTetePage, EtatVide, Tableau } from "@/components/ui/base";
import { alertesDpae } from "@/lib/recrutement/arrivee";
import { DOSSIER_RH } from "@/lib/libelles-arrivee";
import { listeOnboardings } from "@/lib/recrutement/onboarding";
import { dateFr } from "@/lib/recrutement/regles";
import { arriveesAVerifier } from "@/lib/recrutement/onboarding-alertes";
import { ouvrirRec, pageErreurRec } from "../garde";

export const metadata: Metadata = { title: "Onboarding" };

export default async function PageListeOnboardings() {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  let r;
  try {
    r = await listeOnboardings(g.ctx);
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  const arrivees = arriveesAVerifier(r.lignes, g.ctx.dateRef);
  const dpae = await alertesDpae(g.ctx).catch(() => []);
  return (
    <div className={s.pile}>
      <EnTetePage titre="Onboarding" sousTitre="Les personnes recrutées, de l'acceptation de l'offre à la fin de la période d'essai." />
      {arrivees.length > 0 && (
        <Banniere statut="attention" role="status">
          <p><strong>{arrivees.length === 1 ? "1 arrivée dans les 7 jours avec une checklist incomplète :" : `${arrivees.length} arrivées dans les 7 jours avec une checklist incomplète :`}</strong></p>
          <ul>{arrivees.map((l) => <li key={l.id}><Link href={`/recrutement/onboarding/${l.id}`}>{l.prenom} {l.nom}</Link>, le {dateFr(l.arrivee)} ({l.pourcent} %)</li>)}</ul>
        </Banniere>
      )}
      {dpae.length > 0 && (
        <Banniere statut={dpae.some((x) => x.niveau === "bloquant") ? "erreur" : "attention"} role="status">
          <p><strong>{DOSSIER_RH.alerte[dpae.some((x) => x.niveau === "bloquant") ? "bloquant" : dpae.some((x) => x.niveau === "urgent") ? "urgent" : "attention"]}</strong></p>
          <ul>{dpae.map((x) => <li key={x.onboardingId}><Link href={`/recrutement/onboarding/${x.onboardingId}`}>{x.prenom} {x.nom}</Link> : {DOSSIER_RH.alerteFiche(x.jours)}</li>)}</ul>
        </Banniere>
      )}
      {r.lignes.length === 0 ? <EtatVide titre="Aucun candidat intégré pour l'instant." /> : (
        <Tableau
          legende="Candidats intégrés et avancement de leur checklist"
          colonnes={[{ cle: "nom", titre: "Candidat intégré" }, { cle: "poste", titre: "Poste" }, { cle: "arrivee", titre: "Arrivée" }, { cle: "avancement", titre: "Checklist" }, { cle: "statut", titre: "Statut" }]}
          lignes={r.lignes.map((l) => ({
            cle: l.id,
            cellules: {
              nom: <Link href={`/recrutement/onboarding/${l.id}`}>{l.prenom} {l.nom}</Link>,
              poste: l.poste,
              arrivee: dateFr(l.arrivee),
              avancement: <span><progress value={l.faites} max={l.total} aria-label={`Checklist de ${l.prenom} ${l.nom}`} /> {l.faites}/{l.total} · {l.pourcent} %</span>,
              statut: <Badge statut={l.statut === "collaborateur_cree" ? "succes" : l.statut === "arrivee_a_venir" ? "neutre" : "attention"}>{l.statutLibelle}</Badge>,
            },
          }))}
        />
      )}
    </div>
  );
}
