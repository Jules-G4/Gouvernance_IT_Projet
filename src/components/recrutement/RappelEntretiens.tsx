/**
 * Rappel de l'accueil (CDC §7.4, RG-REC-26) : entretiens de recrutement des 7 prochains jours, pour le RH_ADMIN (vue RH) et le manager
 * rattaché (vue manager, ses offres). Calculé sur le serveur ; rien pour les autres. La liste nominative n'est jamais ailleurs.
 */
import Link from "next/link";
import { Carte } from "@/components/ui/base";
import { contexteRec } from "@/lib/recrutement/contexte";
import { nbNouvellesCandidatures, rappelEntretiens } from "@/lib/recrutement/entretiens";
import { dateFr } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

/**
 * `masqueeSiVide` (D-091) : la ligne « candidatures dans Nouveau » est dans la carte « À faire maintenant » ; la carte reste séparée
 * (rappel nominatif imposé par le CDC §7.4) et disparaît quand aucun entretien n'est annoncé.
 */
export default async function RappelEntretiens({ masqueeSiVide = false }: { masqueeSiVide?: boolean } = {}) {
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return null;
    const l = await rappelEntretiens(c.ctx);
    if (l === null) return null;
    if (masqueeSiVide && l.length === 0) return null;
    const nouveaux = masqueeSiVide ? 0 : (await nbNouvellesCandidatures(c.ctx).catch(() => 0)) ?? 0;
    if (l.length === 0 && !c.ctx.estRh && nouveaux === 0) return null;
    return (
      <Carte aria-labelledby="titre-rappel-entretiens">
        <h2 id="titre-rappel-entretiens">Entretiens de recrutement</h2>
        {l.length === 0 ? <p className="vide">Aucun entretien dans les 7 prochains jours.</p> : (
          <>
            <p className={s.meta}>{l.length} entretien{l.length > 1 ? "s" : ""} de recrutement dans les 7 prochains jours.</p>
            <ul className={s.liste}>
              {l.map((e) => <li key={e.id}><Link href={`/recrutement/offres/${e.offreId}`}>{dateFr(e.date)} à {e.heure} · {e.type} · {e.candidat} · {e.poste}</Link></li>)}
            </ul>
          </>
        )}
        {nouveaux > 0 && <p className={s.meta}>{nouveaux} candidature{nouveaux > 1 ? "s" : ""} {nouveaux > 1 ? "attendent" : "attend"} dans « Nouveau ». <Link href="/recrutement">Voir le tableau</Link></p>}
        <p><Link href="/recrutement/calendrier">Ouvrir le calendrier</Link></p>
      </Carte>
    );
  } catch {
    return null;
  }
}
