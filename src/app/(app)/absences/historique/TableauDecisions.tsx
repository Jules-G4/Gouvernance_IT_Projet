/** Tableau « Mes décisions » (A-11) : les demandes que j'ai traitées, y compris par délégation. Un manager n'y voit jamais de Maladie (filtré par le serveur). */
import BadgeStatut from "@/components/absences/BadgeStatut";
import s from "@/components/absences/absences.module.css";
import { Tableau } from "@/components/ui/base";
import { ECRAN, dateSeule, dureeCourte, libelleType, periodeCourte } from "@/lib/absences/ecrans";
import type { mesDecisions } from "@/lib/absences/services";

type Lignes = Extract<Awaited<ReturnType<typeof mesDecisions>>, { statut: "ok" }>["lignes"];

export default function TableauDecisions({ lignes }: { lignes: Lignes }) {
  return (
    <>
        <Tableau
            vide={{ titre: ECRAN.aucuneDecision }}
            legende={ECRAN.mesDecisions}
            colonnes={[
              { cle: "c", titre: ECRAN.decColonnes.collaborateur }, { cle: "t", titre: ECRAN.decColonnes.type }, { cle: "d", titre: ECRAN.decColonnes.dates },
              { cle: "u", titre: ECRAN.decColonnes.duree }, { cle: "s", titre: ECRAN.decColonnes.decision },
            ]}
            lignes={lignes.map((l) => ({
              cle: l.id,
              cellules: {
                c: `${l.demandeur.prenom} ${l.demandeur.nom}`,
                t: libelleType(l.type),
                d: periodeCourte({ ...l, debutApresMidi: false, finAMidi: false }),
                u: dureeCourte(l.duree),
                s: (
                  <span className={s.statutLigne}>
                    <BadgeStatut statut={l.statut} />
                    <span className={s.meta}>
                      {l.statut === "refusee" && l.motifRefus ? l.motifRefus : l.statut === "annulee" ? (l.annulationOrigine === "rh" ? ECRAN.annuleeParRh : l.annulationOrigine === "systeme" ? ECRAN.annuleeAuto : "par le collaborateur") : l.maladie ? ECRAN.prisEnCompte : ""}
                      {l.decideLe ? ` le ${dateSeule(l.decideLe)}` : ""}{l.pourCompteDe ? ` · ${ECRAN.parDelegation(l.pourCompteDe)}` : ""}{l.traiteePar ? ` · ${ECRAN.traiteParDelegataire(l.traiteePar)}` : ""}
                    </span>
                  </span>
                ),
              },
            }))}
          />
      <p className={s.meta}>{ECRAN.decisionsNote}</p>
    </>
  );
}
