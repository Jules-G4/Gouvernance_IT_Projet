/** A-11 « Mes décisions » : les demandes que j'ai traitées (y compris par délégation). Un manager n'y voit jamais de Maladie. */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import BadgeStatut from "@/components/absences/BadgeStatut";
import s from "@/components/absences/absences.module.css";
import { Tableau } from "@/components/ui/base";
import { ECRAN, dateSeule, dureeCourte, libelleType, periodeCourte } from "@/lib/absences/ecrans";
import { compterAValider, mesDecisions } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "../garde";
import OngletsAbsences, { delegationVisible } from "../OngletsAbsences";

export const metadata: Metadata = { title: ECRAN.titreOngletDecisions };

export default async function PageDecisions() {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  let r;
  let n = 0;
  try {
    r = await mesDecisions(g.ctx);
    n = await compterAValider(g.ctx);
  } catch (e) {
    return pageErreur(e);
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  return (
    <>
      <OngletsAbsences actif="decisions" role={g.ctx.moi.profil} vue={g.ctx.vue} aValider={n} delegation={delegationVisible(g.ctx)} />
      <div className={s.pile}>
        <h1>{ECRAN.mesDecisions}</h1>
        {r.lignes.length === 0 ? (
          <p>{ECRAN.aucuneDecision}</p>
        ) : (
          <Tableau
            legende={ECRAN.mesDecisions}
            colonnes={[
              { cle: "c", titre: ECRAN.decColonnes.collaborateur }, { cle: "t", titre: ECRAN.decColonnes.type }, { cle: "d", titre: ECRAN.decColonnes.dates },
              { cle: "u", titre: ECRAN.decColonnes.duree }, { cle: "s", titre: ECRAN.decColonnes.decision },
            ]}
            lignes={r.lignes.map((l) => ({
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
        )}
        <p className={s.meta}>{ECRAN.decisionsNote}</p>
      </div>
    </>
  );
}
