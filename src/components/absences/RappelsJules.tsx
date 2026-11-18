/**
 * Fil « Jules te rappelle » de l'accueil en vue collaborateur (A-01, A-06, QD-09) : mes demandes en attente et les décisions
 * des 7 derniers jours. Le motif d'un refus n'est jamais écrit ici ; le type d'absence non plus.
 */
import { JulesAvatar } from "@/components/jules/Jules";
import { LienBouton } from "@/components/ui/base";
import { ECRAN } from "@/lib/absences/ecrans";
import { dateFr } from "@/lib/absences/messages";
import type { RappelCollab } from "@/lib/absences/services";
import s from "./absences.module.css";

/** « 04/01 au 05/01/2027 » ; les deux années sont écrites si elles diffèrent. */
export function periodeRappel(debut: string, fin: string): string {
  const d = dateFr(debut), f = dateFr(fin);
  return debut.slice(0, 4) === fin.slice(0, 4) ? `${d.slice(0, 5)} au ${f}` : `${d} au ${f}`;
}

export function texteRappel(r: RappelCollab): string {
  const p = periodeRappel(r.debut, r.fin);
  if (r.genre === "attente") return ECRAN.rappelAttente(p, r.valideur);
  if (r.genre === "validee") return r.priseEnCompte ? ECRAN.rappelPriseEnCompte(p) : ECRAN.rappelValidee(p, r.decideur);
  return ECRAN.rappelRefusee(p, r.decideur);
}

export default function RappelsJules({ rappels }: { rappels: RappelCollab[] }) {
  return (
    <section aria-labelledby="titre-rappels" className={s.pile}>
      <h2 id="titre-rappels">{ECRAN.rappelsTitre}</h2>
      {rappels.length === 0 ? (
        <p className="texte-2">{ECRAN.rappelsTousAJour}</p>
      ) : (
        <ul className={s.pile} style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {rappels.map((r) => (
            <li key={r.idDemande} className={s.rappel}>
              <JulesAvatar alt="" taille={36} />
              <div className={s.rappelCorps}>
                <p>{texteRappel(r)}</p>
                <LienBouton href={`/absences/demande/${r.idDemande}`} variante="secondaire" compact>
                  {r.genre === "refusee" ? ECRAN.voirLeMotif : ECRAN.voirMaDemande}
                </LienBouton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
