/**
 * Rappel de l'accueil (CDC §7.4, RG-REC-26) : entretiens de recrutement des 7 prochains jours, pour le RH_ADMIN (vue RH) et le manager
 * rattaché (vue manager, ses offres). Calculé sur le serveur ; rien pour les autres. La liste nominative n'est jamais ailleurs.
 */
import Link from "next/link";
import { Carte } from "@/components/ui/base";
import { contexteRec } from "@/lib/recrutement/contexte";
import { rappelEntretiens } from "@/lib/recrutement/entretiens";
import { dateFr } from "@/lib/recrutement/regles";
import s from "./recrutement.module.css";

/**
 * D-091 : la ligne « candidatures dans Nouveau » est dans la carte « À faire maintenant » ; cette carte reste séparée
 * (rappel nominatif imposé par le CDC §7.4) et disparaît quand aucun entretien n'est annoncé.
 */
export default async function RappelEntretiens() {
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return null;
    const l = await rappelEntretiens(c.ctx);
    if (l === null) return null;
    if (l.length === 0) return null;
    return (
      <Carte aria-labelledby="titre-rappel-entretiens">
        <h2 id="titre-rappel-entretiens">Entretiens de recrutement</h2>
        <p className={s.meta}>{l.length} entretien{l.length > 1 ? "s" : ""} de recrutement dans les 7 prochains jours.</p>
        <ul className={s.liste}>
          {l.map((e) => <li key={e.id}><Link href={`/recrutement/offres/${e.offreId}`}>{dateFr(e.date)} à {e.heure} · {e.type} · {e.candidat} · {e.poste}</Link></li>)}
        </ul>
        <p><Link href="/recrutement/calendrier">Ouvrir le calendrier</Link></p>
      </Carte>
    );
  } catch {
    return null;
  }
}
