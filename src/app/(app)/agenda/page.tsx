/**
 * A-09 Agenda (semaine) : MANAGER = sa ligne active + lui ; RH_ADMIN = tout le monde ; COLLABORATEUR = ses seules absences.
 * Absences validées seulement, libellé « Absent(e) » pour TOUS les types : le serveur ne renvoie aucun type pour les absences d'autrui.
 */
import type { Metadata } from "next";
import Link from "next/link";
import AccesRefuse from "@/components/pages/AccesRefuse";
import s from "@/components/absences/absences.module.css";
import { Carte, LienBouton } from "@/components/ui/base";
import { ajouterJours, estFerie, estWeekEnd, JOURS_FERIES } from "@/lib/absences/calendrier";
import { ECRAN, dateFr, libelleType, nomJourComplet } from "@/lib/absences/ecrans";
import { agenda, periodeAgenda } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "../absences/garde";

export const metadata: Metadata = { title: ECRAN.titreOngletAgenda };

export default async function PageAgenda({ searchParams }: { searchParams: Promise<{ semaine?: string }> }) {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  const { semaine } = await searchParams;
  let r;
  try {
    r = await agenda(g.ctx, semaine);
  } catch (e) {
    return pageErreur(e);
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  const { du } = periodeAgenda(semaine, g.ctx.dateRef);
  const jours = Array.from({ length: 7 }, (_, i) => ajouterJours(du, i));
  const equipe = r.perimetre === "equipe";
  return (
    <div className={s.pile}>
      <h1>{equipe ? ECRAN.titreAgenda : ECRAN.titreMonAgenda}</h1>
      <nav className={s.navSemaine} aria-label={ECRAN.titreAgenda}>
        <LienBouton href={`/agenda?semaine=${ajouterJours(du, -7)}`} variante="secondaire" compact>‹ {ECRAN.semainePrecedente}</LienBouton>
        <strong>{ECRAN.semaineDu(du)}</strong>
        <LienBouton href={`/agenda?semaine=${ajouterJours(du, 7)}`} variante="secondaire" compact>{ECRAN.semaineSuivante} ›</LienBouton>
        <LienBouton href="/agenda" variante="discret" compact>{ECRAN.aujourdhui}</LienBouton>
      </nav>
      {r.creneaux.length === 0 && <p>{ECRAN.personneCetteSemaine}</p>}
      <div className={s.semaine}>
        {jours.filter((j) => !estWeekEnd(j) || r.creneaux.some((c) => c.debut <= j && c.fin >= j)).map((j) => {
          const ici = r.creneaux.filter((c) => c.debut <= j && c.fin >= j);
          return (
            <section key={j} className={`${s.jourAgenda} ${estWeekEnd(j) ? s.jourWeekEndAgenda : ""}`} aria-label={nomJourComplet(j)}>
              <h3>{nomJourComplet(j)}</h3>
              {estFerie(j) && <p className={s.ferie}>{JOURS_FERIES[j]}, férié</p>}
              {ici.length === 0 && !estFerie(j) && <p className={s.meta}>{ECRAN.personnePasAbsent}</p>}
              {ici.map((c) => (
                <div key={c.idCollaborateur + c.debut} className={s.creneau}>
                  <span>
                    {c.prenom} {c.nom} · {c.libelle}
                    {c.debut === j && c.debutApresMidi ? ` (${ECRAN.apresMidiMention})` : ""}
                    {c.fin === j && c.finAMidi ? ` (${ECRAN.matin})` : ""}
                  </span>
                  <span className={s.meta}>du {dateFr(c.debut)} au {dateFr(c.fin)}{c.mien ? ` · ${libelleType(c.mien.type)}` : ""}</span>
                  {equipe && c.idCollaborateur !== g.ctx.moi.id && <Link href={`/collaborateurs/${c.idCollaborateur}`}>{ECRAN.voirFiche}</Link>}
                </div>
              ))}
            </section>
          );
        })}
      </div>
      <Carte variante="poudre"><p>{equipe ? ECRAN.agendaNote : ECRAN.monAgendaNote}</p></Carte>
    </div>
  );
}
