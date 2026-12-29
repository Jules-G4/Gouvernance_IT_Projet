/**
 * Cockpit RH « Pilotage des entretiens » (RG-ENT-73, D-478) : une page, six réponses. Lecture seule, nombres seulement (aucun contenu d'entretien, aucun potentiel).
 * L'état n'est jamais porté par la couleur seule : chaque barre a son pourcentage, chaque alerte son mot et son icône.
 */
import Link from "next/link";
import { Badge, Carte, CarteCompteur, EtatVide } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { dateFr } from "@/lib/entretiens/regles";
import type { LigneCampagnePil, VuePilotage } from "@/lib/entretiens/pilotage";
import type { LigneADebloquer } from "@/lib/entretiens/piloter";
import ChangerEvaluateur from "./ChangerEvaluateur";
import RelancerUnEvaluateur from "./RelancerUnEvaluateur";
import ExportObjectifs from "./ExportObjectifs";
import c from "./entretiens.module.css";

const phraseDelai = (l: LigneCampagnePil) =>
  l.joursRestants < 0 ? `Clôture dépassée de ${-l.joursRestants} jour${l.joursRestants < -1 ? "s" : ""}` : l.joursRestants === 0 ? "Clôture aujourd'hui"
  : `Clôture dans ${l.joursRestants} jour${l.joursRestants > 1 ? "s" : ""} (${dateFr(l.dateCloture)})`;

/** RG-ENT-88 : barre empilée Non commencé · En cours · Soumis · Signé ; chaque segment a sa valeur écrite dans la légende (jamais la couleur seule). */
const SEGMENTS = [
  { cle: "nonCommence", libelle: "Non commencé", classe: "segNonCommence" }, { cle: "enCours", libelle: "En cours", classe: "segEnCours" },
  { cle: "soumis", libelle: "Soumis", classe: "segSoumis" }, { cle: "signe", libelle: "Signé", classe: "segSigne" },
] as const;
function BarreEmpilee({ l }: { l: LigneCampagnePil }) {
  const r = l.repartition;
  const texte = SEGMENTS.map((x) => `${x.libelle} ${r[x.cle]}`).join(", ");
  return (
    <div data-testid="graphique-campagne">
      <div className={c.barreEmpilee} role="img" aria-label={`${l.pourcent} % signés. ${texte}`}>
        {SEGMENTS.map((x) => r[x.cle] > 0 && <span key={x.cle} className={`${c.segment} ${c[x.classe]}`} style={{ flexGrow: r[x.cle] }} />)}
      </div>
      <ul className={c.legendeEmpilee}>
        {SEGMENTS.map((x) => <li key={x.cle}><span className={`${c.pastilleSeg} ${c[x.classe]}`} aria-hidden="true" />{x.libelle} <strong>{r[x.cle]}</strong></li>)}
      </ul>
    </div>
  );
}

function Barre({ pourcent, urgence }: { pourcent: number; urgence?: LigneCampagnePil["urgence"] }) {
  return (
    <div className={c.barrePilotage} role="img" aria-label={`${pourcent} % signés`}>
      <span className={`${c.remplissagePilotage} ${urgence === "retard" ? c.remplissageRetard : ""}`} style={{ width: `${pourcent}%` }} />
    </div>
  );
}

export default function PilotageEntretiens({ vue, aDebloquer = [], nbObjectifs = 0 }: { vue: VuePilotage; aDebloquer?: LigneADebloquer[]; nbObjectifs?: number }) {
  const k = vue.kpi;
  return (
    <div className={c.pilePilotage}>
      <div className={c.enteteCampagnes}><h2>Pilotage des entretiens</h2></div>
      <p className={c.aidePilotage}>Où en sont les campagnes ouvertes, qui bloque, et quoi relancer en premier. Aucun contenu d&apos;entretien n&apos;apparaît ici.</p>
      <div className={c.statsSuccession}>
        <CarteCompteur titre="Campagnes ouvertes" chiffre={k.campagnesOuvertes} lien={<a href="#pilotage-campagnes" data-testid="compteur-lien-pilotage-campagnes">Voir les campagnes</a>} />
        <CarteCompteur titre="Entretiens signés" chiffre={`${k.pourcent} %`} statut={k.pourcent >= 80 ? "succes" : undefined} lien={<a href="#pilotage-campagnes" data-testid="compteur-lien-pilotage-campagnes">Voir l'avancement</a>} />
        <CarteCompteur titre="En retard" chiffre={k.retardataires} statut={k.retardataires > 0 ? "erreur" : "succes"} lien={<a href="#pilotage-campagnes" data-testid="compteur-lien-pilotage-campagnes">Voir par campagne</a>} />
        <CarteCompteur titre="Sans date" chiffre={k.nonPlanifies} note="À planifier, pas de créneau accepté" statut={k.nonPlanifies > 0 ? "attention" : "succes"} lien={<a href="#pilotage-campagnes" data-testid="compteur-lien-pilotage-campagnes">Voir par campagne</a>} />
        <CarteCompteur titre="Évaluateurs à relancer" chiffre={k.managersEnRetard} statut={k.managersEnRetard > 0 ? "attention" : "succes"} lien={<a href="#pilotage-managers" data-testid="compteur-lien-pilotage-managers">Voir qui relancer</a>} />
      </div>
      {aDebloquer.length > 0 && (
        <section aria-labelledby="pilotage-debloquer" className={c.blocDebloquer} data-testid="bloc-a-debloquer">
          <h3 id="pilotage-debloquer" className={c.titreRelance}><Icone nom="attention" taille={20} />À débloquer <Badge statut="attention">{aDebloquer.length}</Badge></h3>
          <p className="legende">L&apos;évaluateur n&apos;est plus en poste : change-le pour que l&apos;entretien puisse avancer. Les saisies sont conservées.</p>
          {aDebloquer.map((l) => (
            <Carte key={l.id}>
              <div className={c.ligneDebloquer} data-testid="ligne-debloquer">
                <div>
                  <strong>{l.evalue}</strong> <span className={c.metaPilotage}>· {l.campagne} · {l.statutLibelle}{l.joursSansAction !== null ? ` depuis ${l.joursSansAction} jours` : ""}</span>
                  <p className="legende">Évaluateur : {l.evaluateur} ({l.raison})</p>
                </div>
                <ChangerEvaluateur id={l.id} evalue={l.evalue} evaluateur={{ id: l.evaluateurId, nom: l.evaluateur }} />
              </div>
            </Carte>
          ))}
        </section>
      )}
      {vue.campagnes.length === 0 ? (
        <EtatVide titre="Aucune campagne ouverte">Lance une campagne depuis l'onglet Campagnes : son avancement apparaîtra ici.</EtatVide>
      ) : (
        <>
          <section aria-labelledby="pilotage-campagnes" className={c.pilePilotage}>
            <h3 id="pilotage-campagnes">Avancement par campagne</h3>
            {vue.campagnes.map((l) => (
              <Carte key={l.id}>
                <div className={c.lignePilotage}>
                  <div>
                    <Link href={`/entretiens/campagnes/${l.id}`}><strong>{l.nom}</strong></Link>
                    <span className={c.metaPilotage}> · {l.typeLibelle}</span>
                    <div className={c.metaPilotage}>{phraseDelai(l)}</div>
                  </div>
                  {l.urgence === "retard" ? <Badge statut="erreur">En retard</Badge> : l.urgence === "proche" ? <Badge statut="attention">Clôture proche</Badge> : <Badge statut="succes">Dans les temps</Badge>}
                </div>
                <BarreEmpilee l={l} />
                <p className={c.metaPilotage}>
                  <strong>{l.pourcent} %</strong> signés ({l.signes} sur {l.total})
                  {l.retardataires > 0 && <> · <strong>{l.retardataires}</strong> en retard</>}
                  {l.nonPlanifies > 0 && <> · <strong>{l.nonPlanifies}</strong> sans date</>}
                </p>
              </Carte>
            ))}
          </section>
          <div className={c.deuxColonnesPilotage}>
            <section aria-labelledby="pilotage-services" className={c.pilePilotage}>
              <h3 id="pilotage-services">Par service (du moins avancé au plus avancé)</h3>
              <Carte>
                <ul className={c.listePilotage}>
                  {vue.services.map((s) => (
                    <li key={s.service}>
                      <span className={c.etiquettePilotage}>{s.service}</span>
                      {s.masque ? <span className={c.metaPilotage}>Effectif trop petit pour être affiché (moins de 5 personnes)</span> : (<>
                        <Barre pourcent={s.pourcent} />
                        <span className={c.valeurPilotage}>{s.pourcent} % <span className={c.metaPilotage}>({s.signes}/{s.total})</span></span>
                      </>)}
                    </li>
                  ))}
                </ul>
              </Carte>
            </section>
            <section aria-labelledby="pilotage-managers" className={c.pilePilotage}>
              <h3 id="pilotage-managers" className={c.titreRelance}><Icone nom="attention" taille={20} />À relancer en premier{vue.managers.length > 0 && <Badge statut="attention" icone={null}>{vue.managers.length}</Badge>}</h3>
              <Carte className={vue.managers.length > 0 ? c.carteRelance : undefined}>
                {vue.managers.length === 0 ? <p>Tous les évaluateurs sont à jour.</p> : (
                  <ol className={c.listeRelance}>
                    {vue.managers.map((m, i) => {
                      const pc = m.total > 0 ? Math.round(((m.total - m.restants) / m.total) * 100) : 0;
                      return (
                        <li key={m.id} className={c.ligneRelance}>
                          <span className={c.rangRelance} aria-hidden="true">{i + 1}</span>
                          <span className={c.nomRelance}>{m.nom}</span>
                          <Badge statut="attention">{m.restants} restant{m.restants > 1 ? "s" : ""} sur {m.total}</Badge>
                          <RelancerUnEvaluateur id={m.id} nom={m.nom} enRetard={m.enRetard} />
                          <div className={c.barrePilotage} role="img" aria-label={`${pc} % terminés`}><span className={`${c.remplissagePilotage} ${c.remplissageRetard}`} style={{ width: `${pc}%` }} /></div>
                        </li>
                      );
                    })}
                  </ol>
                )}
                <p className={c.metaPilotage}>« Relancer » prévient la personne sur son accueil (une fois par jour, sans courriel) ; il n'est possible que pour les campagnes dont la clôture est dépassée (RG-ENT-24).</p>
              </Carte>
            </section>
          </div>
          <ExportObjectifs nb={nbObjectifs} rh />
        </>
      )}
    </div>
  );
}
