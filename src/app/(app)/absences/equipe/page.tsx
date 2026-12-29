/**
 * Onglet « L'équipe » de « Temps et absences » (RG-GTA-222) : réservé au RH_ADMIN en vue RH ; tout autre profil ou vue reçoit le refus habituel.
 * Régime, soldes CP et RTT du fichier, repos théoriques du forfait (indicatif) et prochaine absence (date seulement, jamais le type).
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AccesRefuse from "@/components/pages/AccesRefuse";
import OngletsTempsAbsences from "@/components/temps-absences/OngletsTempsAbsences";
import s from "@/components/temps-absences/temps-absences.module.css";
import { dateFr } from "@/components/temps-travail/feuille-format";
import { JulesState } from "@/components/jules/Jules";
import { nombreJours } from "@/lib/absences/ecrans";
import { contexteEquipe } from "@/lib/temps-travail/adaptateurs";
import { equipeRh } from "@/lib/temps-travail/equipe";
import { TA, FT } from "@/lib/libelles-temps-travail";
import { ALT_JULES, ERREUR } from "@/lib/libelles";
import Link from "next/link";

export const metadata: Metadata = { title: `${TA.equipe} · ${TA.titre}` };

const j = (v: number | null) => (v === null ? "—" : nombreJours(v));

export default async function PageEquipe() {
  const c = await contexteEquipe();
  if (c.etat === "anonyme") redirect("/connexion");
  if (c.etat === "inactif") redirect("/deconnexion?motif=inactif");
  if (c.etat === "erreur") return <JulesState etat="erreur" titre={ERREUR.titre} texte={FT.erreur} alt={ALT_JULES.oups} niveauTitre={1} />;
  let r;
  try { r = await equipeRh(c.ctx); } catch { return <JulesState etat="erreur" titre={ERREUR.titre} texte={FT.erreur} alt={ALT_JULES.oups} niveauTitre={1} />; }
  if (r.statut !== "ok") return <AccesRefuse />;
  const h = TA.enTeteEquipe;
  return (
    <>
      <OngletsTempsAbsences actif="equipe" aValider={null} />
      <div className={s.page}>
        <table className={s.tableau}>
          <thead><tr><th>{h.personne}</th><th>{h.regime}</th><th>{h.cp}</th><th>{h.rtt}</th><th>{h.repos}</th><th>{h.prochaine}</th></tr></thead>
          <tbody>
            {r.lignes.map((l) => (
              <tr key={l.id}>
                <td><Link href={`/collaborateurs/${l.id}`} className={s.cellulePersonne}><span className={s.avatar} aria-hidden="true">{l.prenom.charAt(0)}{l.nom.charAt(0)}</span><span><span className={s.nom}>{l.prenom} {l.nom}</span><br /><span className={s.type}>{l.poste}</span></span></Link></td>
                <td>{l.regime} · {l.heures}</td>
                <td>{j(l.cp)}</td>
                <td>{j(l.rtt)}</td>
                <td>{j(l.reposForfait)}</td>
                <td>{l.prochaineAbsence ? dateFr(l.prochaineAbsence) : TA.aucuneAbsence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
