/**
 * Suivi d'une campagne (RH_ADMIN, vue RH) : page en lecture seule. Les entretiens sont menés par les managers ; aucun bouton de modification.
 * Aucune donnée sensible : noms, évaluateur, statut. Jamais de potentiel ni de 9-box.
 * Présentation simplifiée (retour d'Elsa PAYAN, D-099) : UN bloc de synthèse (avancement en haut, groupes « À faire », « En cours », « Signés » repliés avec leur compteur),
 * puis le tableau compact des entretiens (composant commun : tri, filtres, colonnes masquables, export), les évaluateurs en retard dans un bloc replié
 * et les actions regroupées dans un menu « Actions ». L'état est toujours dit en mots et en icône, jamais par la couleur seule.
 */
import Link from "next/link";
import { Badge, Banniere, Carte, EtatVide, LienRetour } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import SuiviLignes from "./SuiviLignes";
import ActionsCampagne from "./ActionsCampagne";
import RelancerEvaluateurs from "./RelancerEvaluateurs";
import type { SuiviVue } from "@/lib/entretiens/campagnes";
import { dateFr } from "@/lib/entretiens/regles";
import s from "./entretiens.module.css";

const pluriel = (n: number, mot?: string) => (mot ? `${n} ${mot}${n > 1 ? "s" : ""}` : n > 1 ? "s" : "");

export default function SuiviCampagne({ suivi }: { suivi: SuiviVue }) {
  const c = suivi.campagne;
  const libelles = [...new Set(suivi.lignes.map((l) => l.statutLibelle))];
  const services = [...new Set(suivi.lignes.map((l) => l.service))].filter(Boolean).sort((a, b) => a.localeCompare(b, "fr"));
  const evaluateurs = [...new Set(suivi.lignes.map((l) => l.evaluateur))].sort((a, b) => a.localeCompare(b, "fr"));
  const relance = c.etat === "cloturee" && c.retardataires > 0;
  const actions = suivi.peutSupprimer || suivi.peutAnnuler || relance;
  return (
    <div className={s.pile}>
      <LienRetour href="/entretiens?onglet=campagnes">Retour aux campagnes</LienRetour>
      <div className={s.enteteSuivi}>
        <div>
          <h1>{c.nom}</h1>
          <p className={s.meta}>{c.typeLibelle} · du {dateFr(c.dateDebut)} au {dateFr(c.dateCloture)} · {c.population}</p>
        </div>
        {actions && (
          <details className={s.menuActions}>
            <summary>Actions</summary>
            <div className={s.menuActionsCorps}>
              {relance && <RelancerEvaluateurs id={c.id} />}
              {(suivi.peutSupprimer || suivi.peutAnnuler) && (
                <ActionsCampagne id={c.id} nom={c.nom} comptage={suivi.comptage} peutSupprimer={suivi.peutSupprimer} peutAnnuler={suivi.peutAnnuler} />
              )}
            </div>
          </details>
        )}
      </div>
      <p className="legende">Lecture seule : les managers mènent ces entretiens, tu ne les modifies pas.</p>
      {suivi.annulation && (
        <Banniere statut="attention" titre={`Campagne annulée le ${dateFr(suivi.annulation.le)}`}>
          <p>Motif : {suivi.annulation.motifLibelle}.{suivi.annulation.complement ? ` ${suivi.annulation.complement}` : ""}</p>
          <p>Les {pluriel(c.signes, "entretien")} signé{c.signes > 1 ? "s" : ""} {c.signes > 1 ? "sont conservés" : "est conservé"} ; les autres sont en lecture seule sous le statut « Annulé ».</p>
        </Banniere>
      )}

      <Carte as="section" aria-label="Synthèse de la campagne" className={s.syntheseBloc}>
        <div className={s.progression}>
          <p>
            <strong>{c.pourcent} %</strong> complétés ({c.signes} signé{pluriel(c.signes)} sur {c.total}) · {c.retardataires > 0 ? <span className={s.retard}>{c.retardataires} en retard</span> : "aucun retard"}
          </p>
          <span className={s.piste} role="progressbar" aria-label="Avancement de la campagne" aria-valuemin={0} aria-valuemax={100} aria-valuenow={c.pourcent}>
            <span className={s.remplissage} style={{ width: `${c.pourcent}%` }} />
          </span>
        </div>
      </Carte>

      {suivi.managersIncomplets.length > 0 && (
        <details className={s.groupeSuivi}>
          <summary><Icone nom="attention" taille={18} /><span>Évaluateurs en retard</span><span className={s.compteur}>{suivi.managersIncomplets.length}</span></summary>
          <ul className={s.listeCompacte}>
            {suivi.managersIncomplets.map((m) => {
              const faits = Math.max(0, m.total - m.restants);
              const pc = m.total > 0 ? Math.round((faits / m.total) * 100) : 0;
              return (
                <li key={m.id} className={s.ligneRetard}>
                  <strong>{m.nom}</strong>
                  <Badge statut="attention">{m.restants} sur {m.total} à terminer</Badge>
                  <span className={s.piste} role="progressbar" aria-label={`Avancement de ${m.nom}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pc}>
                    <span className={s.remplissage} style={{ width: `${pc}%` }} />
                  </span>
                  <span className={s.meta}>{faits} terminé{pluriel(faits)} sur {m.total}</span>
                </li>
              );
            })}
          </ul>
        </details>
      )}

      <h2>Entretiens de la campagne</h2>
      {suivi.lignes.length === 0 ? (
        <EtatVide titre="Aucun entretien dans cette campagne.">Les entretiens apparaîtront ici dès qu&apos;ils seront créés pour les personnes concernées.</EtatVide>
      ) : (
        <SuiviLignes campagneId={c.id} nomCampagne={c.nom} lignes={suivi.lignes} libelles={libelles} evaluateurs={evaluateurs} services={services} />
      )}
    </div>
  );
}
