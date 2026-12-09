/**
 * Liste des onboardings : une ligne par candidat intégré, avancement de la checklist et statut. Mêmes droits que la fiche d'onboarding :
 * RH_ADMIN en vue RH seulement (D-248, relu par le serveur). Autres : page « refusée ».
 * RG-REC-121 (D-283) : tâches en retard et prochaine tâche (échéances calculées depuis l'arrivée).
 * RG-REC-127 (D-294) : personnes à surveiller pendant la période d'essai, avec la raison (aucun score).
 */
import type { Metadata } from "next";
import Link from "next/link";
import { classeBouton } from "@/components/ui/bouton-classes";
import AccesRefuse from "@/components/pages/AccesRefuse";
import s from "@/components/recrutement/recrutement.module.css";
import { Badge, Banniere, EnTetePage, EtatVide, LienBouton, Tableau } from "@/components/ui/base";
import { alertesDpae } from "@/lib/recrutement/arrivee";
import { DOSSIER_RH } from "@/lib/libelles-arrivee";
import { listeOnboardings } from "@/lib/recrutement/onboarding";
import { dateFr } from "@/lib/recrutement/regles";
import { arriveesAVerifier } from "@/lib/recrutement/onboarding-alertes";
import { filtrerOnboardings, lireFiltreOnboarding } from "@/lib/recrutement/onboarding-liste";
import { ouvrirRec, pageErreurRec } from "../garde";

export const metadata: Metadata = { title: "Onboarding" };

export default async function PageListeOnboardings({ searchParams }: { searchParams: Promise<{ q?: string; statut?: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const filtre = lireFiltreOnboarding(await searchParams);
  let r;
  try {
    r = await listeOnboardings(g.ctx);
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  const arrivees = arriveesAVerifier(r.lignes, g.ctx.dateRef);
  const dpae = await alertesDpae(g.ctx).catch(() => []);
  const vigilance = r.lignes.filter((l) => l.vigilance.length > 0);
  const nbATraiter = arrivees.length + dpae.length + vigilance.length;
  const lignes = filtrerOnboardings(r.lignes, filtre);
  return (
    <div className={s.pile}>
      <EnTetePage titre="Onboarding" sousTitre="Les personnes recrutées, de l'acceptation de l'offre à la fin de la période d'essai." actions={<LienBouton href="/recrutement/onboarding/departs" variante="secondaire">Voir les départs (fin de contrat)</LienBouton>} />
      {nbATraiter > 0 && (
        <Banniere statut={dpae.some((x) => x.niveau === "bloquant") ? "erreur" : "attention"} role="status">
          <details open={nbATraiter <= 3}>
            <summary><strong>À traiter ({nbATraiter})</strong> : {[arrivees.length > 0 && `${arrivees.length} arrivée${arrivees.length > 1 ? "s" : ""} proche${arrivees.length > 1 ? "s" : ""}`, dpae.length > 0 && `${dpae.length} DPAE`, vigilance.length > 0 && `${vigilance.length} à surveiller`].filter(Boolean).join(" · ")}</summary>
            {arrivees.length > 0 && (
              <>
                <p><strong>{arrivees.length === 1 ? "1 arrivée dans les 7 jours avec une checklist incomplète :" : `${arrivees.length} arrivées dans les 7 jours avec une checklist incomplète :`}</strong></p>
                <ul>{arrivees.map((l) => <li key={l.id}><Link href={`/recrutement/onboarding/${l.id}`}>{l.prenom} {l.nom}</Link>, le {dateFr(l.arrivee)} ({l.pourcent} %)</li>)}</ul>
              </>
            )}
            {dpae.length > 0 && (
              <>
                <p><strong>{DOSSIER_RH.alerte[dpae.some((x) => x.niveau === "bloquant") ? "bloquant" : dpae.some((x) => x.niveau === "urgent") ? "urgent" : "attention"]}</strong></p>
                <ul>{dpae.map((x) => <li key={x.onboardingId}><Link href={`/recrutement/onboarding/${x.onboardingId}`}>{x.prenom} {x.nom}</Link> : {DOSSIER_RH.alerteFiche(x.jours)}</li>)}</ul>
              </>
            )}
            {vigilance.length > 0 && (
              <>
                <p><strong>{vigilance.length === 1 ? "1 personne à surveiller pendant sa période d'essai :" : `${vigilance.length} personnes à surveiller pendant leur période d'essai :`}</strong></p>
                <ul>{vigilance.map((l) => <li key={l.id}><Link href={`/recrutement/onboarding/${l.id}`}>{l.prenom} {l.nom}</Link> : {l.vigilance[0]}{l.vigilance.length > 1 && ` (et ${l.vigilance.length - 1} autre${l.vigilance.length > 2 ? "s" : ""} signal${l.vigilance.length > 2 ? "aux" : ""})`}</li>)}</ul>
                <p className="legende">Signaux tirés du seul suivi d&apos;intégration, pour proposer un échange à temps ; ce n&apos;est pas une évaluation.</p>
              </>
            )}
          </details>
        </Banniere>
      )}
      {r.lignes.length > 0 && (
        <form method="get" className={s.filtreListe} role="search" aria-label="Filtrer les onboardings">
          <label className={s.rechercheLibelle} htmlFor="onb-q">Rechercher un candidat intégré ou un poste</label>
          <input id="onb-q" name="q" type="search" defaultValue={filtre.q} placeholder="Nom ou poste" className={`${s.rechercheChamp} ${s.filtreListeChamp}`} />
          <label className={s.rechercheLibelle} htmlFor="onb-statut">Statut</label>
          <select id="onb-statut" name="statut" defaultValue={filtre.statut} className={s.rechercheChamp}>
            <option value="">Tous les statuts</option>
            <option value="arrivee_a_venir">Arrivée à venir</option>
            <option value="en_cours">En cours</option>
            <option value="collaborateur_cree">Collaborateur créé</option>
          </select>
          <button type="submit" className={classeBouton({ variante: "secondaire" })}>Filtrer</button>
          {(filtre.q || filtre.statut) && <Link href="/recrutement/onboarding">Effacer le filtre</Link>}
        </form>
      )}
      {r.lignes.length === 0 ? (
        <EtatVide titre="Aucun candidat intégré pour l'instant.">Une personne apparaît ici dès que son offre est acceptée puis qu&apos;elle est intégrée depuis sa fiche candidat (étape « Offre accepté »).</EtatVide>
      ) : lignes.length === 0 ? (
        <EtatVide titre="Aucun résultat pour ce filtre.">Essayez un autre nom ou « Tous les statuts ».</EtatVide>
      ) : (
        <Tableau
          legende="Candidats intégrés et avancement de leur checklist"
          colonnes={[{ cle: "nom", titre: "Candidat intégré" }, { cle: "poste", titre: "Poste" }, { cle: "arrivee", titre: "Arrivée" }, { cle: "avancement", titre: "Checklist" }, { cle: "prochaine", titre: "Prochaine tâche" }, { cle: "statut", titre: "Statut" }]}
          lignes={lignes.map((l) => ({
            cle: l.id,
            cellules: {
              nom: <Link href={`/recrutement/onboarding/${l.id}`}>{l.prenom} {l.nom}</Link>,
              poste: l.poste,
              arrivee: dateFr(l.arrivee),
              avancement: <span><progress value={l.faites} max={l.total} aria-label={`Checklist de ${l.prenom} ${l.nom}`} /> {l.faites}/{l.total} · {l.pourcent} %{l.enRetard > 0 && <> <Badge statut="erreur">{l.enRetard} en retard</Badge></>}</span>,
              prochaine: l.prochaine ? <span>{l.prochaine.libelle}<br /><span className={s.meta}>pour le {dateFr(l.prochaine.echeance)}</span></span> : <span className="vide">Aucune</span>,
              statut: <span><Badge statut={l.statut === "collaborateur_cree" ? "succes" : l.statut === "arrivee_a_venir" ? "neutre" : "attention"}>{l.statutLibelle}</Badge>{l.vigilance.length > 0 && <> <Badge statut="attention">À surveiller</Badge></>}</span>,
            },
          }))}
        />
      )}
    </div>
  );
}
