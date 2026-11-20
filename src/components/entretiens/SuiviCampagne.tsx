/**
 * Suivi d'une campagne (RH_ADMIN, vue RH) : page en lecture seule. Les entretiens sont menés par les managers ; aucun bouton de modification.
 * Aucune donnée sensible : noms, évaluateur, statut. Jamais de potentiel ni de 9-box.
 * Présentation : blocs de synthèse + barre de progression, tableau des entretiens (composant commun : tri, filtres, colonnes masquables),
 * évaluateurs en retard sous forme de cartes avec barre de progression. L'état est toujours dit en mots et en icône, jamais par la couleur seule.
 */
import Link from "next/link";
import { Badge, Banniere, EtatVide, type Statut } from "@/components/ui/base";
import { Icone, type NomIcone } from "@/components/ui/Icone";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import ActionsCampagne from "./ActionsCampagne";
import RelancerEvaluateurs from "./RelancerEvaluateurs";
import type { SuiviVue } from "@/lib/entretiens/campagnes";
import { dateFr, type StatutEntretien } from "@/lib/entretiens/regles";
import s from "./entretiens.module.css";

const BLOCS: { cle: string; titre: string; statuts: StatutEntretien[]; classe: string; icone: NomIcone }[] = [
  { cle: "a_faire", titre: "À faire", statuts: ["brouillon"], classe: s.blocAFaire, icone: "attention" },
  { cle: "en_cours", titre: "En cours", statuts: ["en_cours", "soumis"], classe: s.blocEnCours, icone: "info" },
  { cle: "signes", titre: "Signés", statuts: ["signe"], classe: s.blocSignes, icone: "coche" },
];

const STATUT_BADGE: Record<StatutEntretien, Statut> = { brouillon: "attention", en_cours: "information", soumis: "information", signe: "succes", non_realise_depart: "inactif", annule: "inactif" };
const ICONE_BADGE: Record<StatutEntretien, NomIcone> = { brouillon: "attention", en_cours: "info", soumis: "info", signe: "coche", non_realise_depart: "cercle", annule: "cercle" };

const pluriel = (n: number, mot?: string) => (mot ? `${n} ${mot}${n > 1 ? "s" : ""}` : n > 1 ? "s" : "");

export default function SuiviCampagne({ suivi }: { suivi: SuiviVue }) {
  const c = suivi.campagne;
  const nb = (statuts: StatutEntretien[]) => suivi.lignes.filter((l) => statuts.includes(l.statut)).length;
  const departs = nb(["non_realise_depart"]);
  const annules = nb(["annule"]);
  const libelles = [...new Set(suivi.lignes.map((l) => l.statutLibelle))];
  const evaluateurs = [...new Set(suivi.lignes.map((l) => l.evaluateur))].sort((a, b) => a.localeCompare(b, "fr"));
  return (
    <div className={s.pile}>
      <p><Link href="/entretiens?onglet=campagnes" className="lien-autonome"><Icone nom="flecheRetour" taille={16} /> Retour aux campagnes</Link></p>
      <h1>{c.nom}</h1>
      <p className={s.meta}>{c.typeLibelle} · du {dateFr(c.dateDebut)} au {dateFr(c.dateCloture)} · {c.population}</p>
      <Banniere statut="info"><p>Suivi de la campagne : ces entretiens sont menés par les managers, tu ne les modifies pas.</p></Banniere>
      {suivi.annulation && (
        <Banniere statut="attention" titre={`Campagne annulée le ${dateFr(suivi.annulation.le)}`}>
          <p>Motif : {suivi.annulation.motifLibelle}.{suivi.annulation.complement ? ` ${suivi.annulation.complement}` : ""}</p>
          <p>Les {pluriel(c.signes, "entretien")} signé{c.signes > 1 ? "s" : ""} {c.signes > 1 ? "sont conservés" : "est conservé"} ; les autres sont en lecture seule sous le statut « Annulé ».</p>
        </Banniere>
      )}

      <ul className={s.synthese} aria-label="Synthèse de la campagne">
        {BLOCS.map((b) => (
          <li key={b.cle} className={`${s.bloc} ${b.classe}`}>
            <span className={s.blocTitre}><Icone nom={b.icone} taille={20} />{b.titre}</span>
            <span className={s.blocChiffre}>{nb(b.statuts)}</span>
            <span>entretien{pluriel(nb(b.statuts))}</span>
          </li>
        ))}
        {annules > 0 && (
          <li className={`${s.bloc} ${s.blocDeparts}`}>
            <span className={s.blocTitre}><Icone nom="cercle" taille={20} />Annulés</span>
            <span className={s.blocChiffre}>{annules}</span>
            <span>entretien{pluriel(annules)}</span>
          </li>
        )}
        {departs > 0 && (
          <li className={`${s.bloc} ${s.blocDeparts}`}>
            <span className={s.blocTitre}><Icone nom="cercle" taille={20} />Non réalisés (départ)</span>
            <span className={s.blocChiffre}>{departs}</span>
            <span>entretien{pluriel(departs)}</span>
          </li>
        )}
      </ul>

      <div className={s.progression}>
        <p>
          <strong>{c.pourcent} %</strong> complétés ({c.signes} signé{pluriel(c.signes)} sur {c.total}) · {c.retardataires > 0 ? <span className={s.retard}>{c.retardataires} en retard</span> : "aucun retard"}
        </p>
        <span className={s.piste} role="progressbar" aria-label="Avancement de la campagne" aria-valuemin={0} aria-valuemax={100} aria-valuenow={c.pourcent}>
          <span className={s.remplissage} style={{ width: `${c.pourcent}%` }} />
        </span>
      </div>

      {suivi.managersIncomplets.length > 0 && (
        <section className={s.pile} aria-labelledby="evaluateurs-retard">
          <h2 id="evaluateurs-retard">Évaluateurs dont la campagne est incomplète</h2>
          {c.etat === "cloturee" && c.retardataires > 0 && <RelancerEvaluateurs id={c.id} />}
          <ul className={s.cartesRetard}>
            {suivi.managersIncomplets.map((m) => {
              const faits = Math.max(0, m.total - m.restants);
              const pc = m.total > 0 ? Math.round((faits / m.total) * 100) : 0;
              return (
                <li key={m.id} className={s.carteRetard}>
                  <strong>{m.nom}</strong>
                  <span><Badge statut="attention">{m.restants} sur {m.total} à terminer</Badge></span>
                  <span className={s.piste} role="progressbar" aria-label={`Avancement de ${m.nom}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pc}>
                    <span className={s.remplissage} style={{ width: `${pc}%` }} />
                  </span>
                  <span className={s.meta}>{faits} terminé{pluriel(faits)} sur {m.total}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {(suivi.peutSupprimer || suivi.peutAnnuler) && (
        <ActionsCampagne id={c.id} nom={c.nom} comptage={suivi.comptage} peutSupprimer={suivi.peutSupprimer} peutAnnuler={suivi.peutAnnuler} />
      )}

      <h2>Entretiens de la campagne</h2>
      {suivi.lignes.length === 0 ? (
        <EtatVide titre="Aucun entretien dans cette campagne.">Les entretiens apparaîtront ici dès qu&apos;ils seront créés pour les personnes concernées.</EtatVide>
      ) : (
        <TableauInteractif
          legende={`Entretiens de la campagne ${c.nom}`}
          cleStockage="suivi-campagne-entretiens"
          colonnes={[
            { cle: "evalue", titre: "Collaborateur", obligatoire: true },
            { cle: "evaluateur", titre: "Évaluateur", choix: evaluateurs },
            { cle: "statut", titre: "Statut", choix: libelles },
          ]}
          lignes={suivi.lignes.map((l) => ({
            cle: l.id,
            cellules: {
              evalue: <strong>{l.evalue}</strong>,
              evaluateur: l.evaluateur,
              statut: (
                <>
                  <Badge statut={STATUT_BADGE[l.statut]} icone={ICONE_BADGE[l.statut]}>{l.statutLibelle}</Badge>
                  {l.enRetard && <> <Badge statut="erreur">En retard</Badge></>}
                </>
              ),
            },
            textes: { evalue: l.evalue, evaluateur: l.evaluateur, statut: l.statutLibelle },
          }))}
        />
      )}
    </div>
  );
}
