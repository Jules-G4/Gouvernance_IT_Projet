/**
 * Widget « Agenda » de l'accueil (D-078) : qui est absent cette semaine, en « Absent(e) » sans type ni motif.
 * Le périmètre vient du serveur (service `agenda`) : collaborateur = lui seul, manager = sa ligne, RH = l'entreprise.
 * Bandeau de semaine sur ordinateur, liste « À venir » sur téléphone ; fichier .ics sur chaque événement.
 */
import Link from "next/link";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { ajouterJours, estFerie, estWeekEnd, JOURS_FERIES } from "@/lib/absences/calendrier";
import { ECRAN, dateFr, nomJourComplet } from "@/lib/absences/ecrans";
import { lienIcs } from "@/lib/absences/ics";
import { agenda, periodeAgenda, type CreneauPartage } from "@/lib/absences/services";
import { listeMobile } from "@/lib/absences/agenda-mobile";
import { AGENDA } from "@/lib/libelles";
import s from "./accueil.module.css";

type Params = Record<string, string | string[] | undefined>;

function href(params: Params, semaine: string | null) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (k !== "agenda" && typeof v === "string") q.set(k, v);
  if (semaine) q.set("agenda", semaine);
  const t = q.toString();
  return t ? `/?${t}` : "/";
}

function Evenement({ c, afficherNom, moiId }: { c: CreneauPartage; afficherNom: boolean; moiId: number }) {
  return (
    <div className={s.evenement}>
      <span>
        {afficherNom ? `${c.prenom} ${c.nom} · ` : ""}{c.libelle}
      </span>
      <span className={s.meta}>{AGENDA.du(dateFr(c.debut), dateFr(c.fin))}</span>
      <a href={lienIcs(c)} download={`absence-${c.debut}.ics`}>{AGENDA.ajouter}</a>
      {afficherNom && c.idCollaborateur !== moiId && <Link href={`/collaborateurs/${c.idCollaborateur}`}>{ECRAN.voirFiche}</Link>}
    </div>
  );
}

export default async function WidgetAgenda({ params }: { params: Params }) {
  const g = await contexteAbsences();
  if (g.etat !== "actif") return null;
  const brute = typeof params.agenda === "string" ? params.agenda : undefined;
  let r;
  try {
    r = await agenda(g.ctx, brute);
  } catch {
    return null;
  }
  if (r.statut !== "ok") return null;
  const { du } = periodeAgenda(brute, g.ctx.dateRef);
  const equipe = r.perimetre === "equipe";
  const jours = Array.from({ length: 5 }, (_, i) => ajouterJours(du, i));
  // L-05 : la liste du téléphone suit la semaine affichée ; sans navigation, seulement ce qui reste à venir
  const aVenir = listeMobile(r.creneaux, du, brute !== undefined, g.ctx.dateRef);
  const moiId = g.ctx.moi.id;
  return (
    <section className={s.widget} aria-labelledby="titre-agenda">
      <h2 id="titre-agenda">{equipe ? AGENDA.titreEquipe : AGENDA.titreMoi}</h2>
      <nav className={s.nav} aria-label={AGENDA.navigation}>
        <Link href={href(params, ajouterJours(du, -7))} scroll={false}>‹ {ECRAN.semainePrecedente}</Link>
        <strong>{ECRAN.semaineDu(du)}</strong>
        <Link href={href(params, ajouterJours(du, 7))} scroll={false}>{ECRAN.semaineSuivante} ›</Link>
        {brute && <Link href={href(params, null)} scroll={false}>{ECRAN.aujourdhui}</Link>}
      </nav>
      <div className={s.bandeau}>
        {jours.map((j) => {
          const ici = r.creneaux.filter((c) => c.debut <= j && c.fin >= j);
          return (
            <section key={j} className={s.jour} aria-label={nomJourComplet(j)}>
              <h3>{nomJourComplet(j)}</h3>
              {estFerie(j) && <p className={s.meta}>{JOURS_FERIES[j]}, férié</p>}
              {ici.length === 0 && !estFerie(j) && !estWeekEnd(j) && <p className={s.meta}>{AGENDA.personne}</p>}
              {ici.map((c) => <Evenement key={c.idCollaborateur + c.debut} c={c} afficherNom={equipe} moiId={moiId} />)}
            </section>
          );
        })}
      </div>
      <div className={s.mobile}>
        <h3>{AGENDA.aVenir}</h3>
        {aVenir.length === 0 ? <p className={s.meta}>{AGENDA.rienAVenir}</p> : (
          <ul className={s.liste}>
            {aVenir.map((c) => <li key={c.idCollaborateur + c.debut}><Evenement c={c} afficherNom={equipe} moiId={moiId} /></li>)}
          </ul>
        )}
      </div>
    </section>
  );
}
