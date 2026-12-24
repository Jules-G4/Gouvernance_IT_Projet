/**
 * D-681 (RG-ONB-COK-01 à 06) : cockpit Onboarding/Offboarding : 4 indicateurs, « À faire aujourd'hui » (triée par risque), charge par responsable,
 * frise de 7 semaines multi-personnes, bandeau d'alerte. Composant serveur sans état ; tous les calculs viennent de onboarding-cockpit-regles.ts.
 */
import Link from "next/link";
import { Badge, Carte } from "@/components/ui/base";
import { classeBouton } from "@/components/ui/bouton-classes";
import type { ChargeResponsable, Frise, Indicateurs, LigneATraiter } from "@/lib/recrutement/onboarding-cockpit-regles";
import c from "./cockpit.module.css";

const fr = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

export default function CockpitOnboarding({ indicateurs: i, lignes, charge, frise, alertes }: { indicateurs: Indicateurs; lignes: LigneATraiter[]; charge: ChargeResponsable[]; frise: Frise; alertes: string[] }) {
  return (
    <>
      <ul className={c.kpis} aria-label="Indicateurs du jour">
        <li className={c.kpi}><span className={c.kpiTitre}>Arrivées sous 30 jours</span><span className={c.kpiValeur}>{i.arriveesSous30}</span><span className={c.kpiNote}>dont {i.arriveesSous5} dans 5 jours</span></li>
        <li className={c.kpi}><span className={c.kpiTitre}>Tâches en retard</span><span className={`${c.kpiValeur} ${i.tachesEnRetard > 0 ? c.kpiValeurErreur : ""}`}>{i.tachesEnRetard}</span><span className={c.kpiNote}>sur {i.tachesPlanifiees} tâches planifiées</span></li>
        <li className={c.kpi}><span className={c.kpiTitre}>Checklists à l&apos;heure</span><span className={`${c.kpiValeur} ${i.checklistsALHeure !== null && i.checklistsALHeure >= 90 ? c.kpiValeurSucces : ""}`}>{i.checklistsALHeure === null ? "—" : `${i.checklistsALHeure} %`}</span><span className={c.kpiNote}>objectif 90 %</span></li>
        <li className={c.kpi}><span className={c.kpiTitre}>Départs à venir</span><span className={c.kpiValeur}>{i.departsAVenir}</span><span className={c.kpiNote}>{i.departsSous7} sous 7 jours</span></li>
      </ul>
      <div className={c.deuxColonnes}>
        <Carte>
          <section className={c.carte} aria-labelledby="cok-faire">
            <h2 id="cok-faire">À faire aujourd&apos;hui</h2>
            {lignes.length === 0 ? <p>Rien d&apos;urgent : toutes les tâches sont à l&apos;heure.</p> : (
              <ul className={c.liste}>
                {lignes.slice(0, 8).map((l) => (
                  <li key={l.cle} className={c.ligne}>
                    <Badge statut={l.gravite}>{l.badge}</Badge>
                    <span><strong>{l.personne} · {l.texte}</strong><span className={c.detail}>{l.detail}</span></span>
                    <Link href={l.href} className={classeBouton({ variante: l.action === "Vérifier" ? "principal" : "secondaire", compact: true })}>{l.action}</Link>
                  </li>
                ))}
              </ul>
            )}
            <p className={c.note}>Les relances partent seules (pièces à J-7, J-3 et J-1). Aucune décision n&apos;est prise automatiquement : valider une pièce ou désigner un repreneur reste un geste humain.</p>
            <div className={c.charge}>
              <h3>Charge par responsable</h3>
              {charge.length === 0 ? <p className={c.note}>Aucune tâche planifiée.</p> : charge.map((r) => (
                <div key={r.responsable} className={c.chargeLigne}>
                  <div className={c.chargeEntete}><span>{r.responsable}</span><span>{r.enRetard} / {r.total} en retard</span></div>
                  <div className={c.barre} role="img" aria-label={`${r.responsable} : ${r.enRetard} tâche${r.enRetard > 1 ? "s" : ""} en retard sur ${r.total}`}>
                    <span className={`${c.barreRemplie} ${r.enRetard > 0 ? c.barreRetard : c.barreOk}`} style={{ width: `${r.total ? Math.max(r.enRetard > 0 ? 8 : 100, Math.round((r.enRetard / r.total) * 100)) : 0}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </Carte>
        <Carte>
          <section className={c.carte} aria-labelledby="cok-frise">
            <h2 id="cok-frise">Prochaines arrivées et départs</h2>
            {frise.lignes.length === 0 ? <p>Aucune arrivée ni départ sur les 7 prochaines semaines.</p> : (
              <div className={c.defile} data-pas-de-balayage>
                <table className={c.frise}>
                  <caption className="sr-only">Arrivées, départs et étapes 30, 60 et 90 jours sur 7 semaines</caption>
                  <thead><tr><th scope="col">Personne</th>{frise.semaines.map((s) => <th key={s.debut} scope="col">{fr(s.debut)}</th>)}</tr></thead>
                  <tbody>
                    {frise.lignes.map((l) => (
                      <tr key={l.cle}>
                        <th scope="row"><Link href={l.href}>{l.nom}</Link></th>
                        {frise.semaines.map((s, k) => {
                          const m = l.marqueurs.filter((x) => x.semaine === k);
                          return <td key={s.debut}>{m.map((x) => <span key={x.type + x.date} className={`${c.pastille} ${x.type === "arrivee" ? c.pArrivee : x.type === "depart" ? c.pDepart : c.pEtape}`} title={`${x.type === "arrivee" ? "Arrivée" : x.type === "depart" ? "Départ" : "Étape"} le ${x.date.split("-").reverse().join("/")}`}>{x.libelle}</span>)}</td>;
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className={c.legende}><span><span className={`${c.pastille} ${c.pArrivee}`}>arrivée</span></span><span><span className={`${c.pastille} ${c.pDepart}`}>départ</span></span><span><span className={`${c.pastille} ${c.pEtape}`}>étape 30/60/90</span></span></p>
            {alertes.length > 0 && <p className={c.bandeau} role="status">{alertes.join(" ")}</p>}
          </section>
        </Carte>
      </div>
    </>
  );
}
