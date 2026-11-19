/**
 * Fil « Jules te rappelle » de l'accueil en vue collaborateur (A-01, A-06, QD-09) : mes demandes en attente et les décisions
 * des 7 derniers jours. Le motif d'un refus n'est jamais écrit ici ; le type d'absence non plus.
 */
import { JulesAvatar } from "@/components/jules/Jules";
import { LienBouton } from "@/components/ui/base";
import { ECRAN } from "@/lib/absences/ecrans";
import type { RappelCollab } from "@/lib/absences/services";
import { texteRappel } from "@/lib/absences/rappels";
import s from "./absences.module.css";

export { periodeRappel, texteRappel } from "@/lib/absences/rappels";

export default function RappelsJules({ rappels }: { rappels: RappelCollab[] }) {
  return (
    <section aria-labelledby="titre-rappels" className={s.pile}>
      <h2 id="titre-rappels">{ECRAN.rappelsTitre}</h2>
      {rappels.length === 0 ? (
        <p className="texte-2">{ECRAN.rappelsTousAJour}</p>
      ) : (
        <ul className={s.liste}>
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
