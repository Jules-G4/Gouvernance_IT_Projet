/**
 * RG-GTA-260 : notifications de la cloche pour MES feuilles de temps : « validée » (information, 7 jours) et « à renvoyer » (action, tant qu'elle est à corriger,
 * y compris quand une absence validée la modifie, RG-GTA-244). Fonction pure : le serveur lui passe mes feuilles déjà lues ; aucun nom, aucun motif d'autrui.
 */
import type { LigneFaire } from "@/lib/accueil-faire-maintenant";

export interface FeuilleNotif { id: string; semaine: string; statut: "validee" | "a_corriger"; decideLe: string | null; motif: string | null }
const fr = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;

export function lignesFeuilles(feuilles: FeuilleNotif[], aujourdhui: string): LigneFaire[] {
  const out: LigneFaire[] = [];
  for (const f of feuilles) {
    const lien = `/absences/feuille?semaine=${f.semaine}`;
    if (f.statut === "a_corriger") {
      out.push({ id: `feuille-corriger-${f.id}`, ordre: 3, attention: true, texte: `Ta feuille de temps de la semaine du ${fr(f.semaine)} est à renvoyer${f.motif ? ` : ${f.motif}` : "."}`, lien: { href: lien, libelle: "Ouvrir ma feuille" } });
    } else if (f.decideLe) {
      const ecart = Math.round((Date.parse(`${aujourdhui}T00:00:00Z`) - Date.parse(`${f.decideLe.slice(0, 10)}T00:00:00Z`)) / 86400000);
      if (ecart >= 0 && ecart <= 7) out.push({ id: `feuille-validee-${f.id}`, ordre: 5, information: true, notifSeulement: true, texte: `Ta feuille de temps de la semaine du ${fr(f.semaine)} a été validée.`, lien: { href: lien, libelle: "Voir ma feuille" } });
    }
  }
  return out;
}
