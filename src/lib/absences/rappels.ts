/** Textes des rappels de demandes d'absence (A-01, RG-GTA-133, 134) : partagés par la carte « À faire maintenant » et l'ancien fil. */
import { ECRAN } from "@/lib/absences/ecrans";
import { dateFr } from "@/lib/absences/messages";
import type { RappelCollab } from "@/lib/absences/services";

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
