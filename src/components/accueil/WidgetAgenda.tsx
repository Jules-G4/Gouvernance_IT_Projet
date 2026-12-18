/**
 * Widget « Agenda » de l'accueil (D-078, D-083 point 4) : qui est absent cette semaine, avec le type de l'absence (D-151), sans commentaire ni pièce jointe.
 * Le périmètre vient du serveur (service `agenda`) : collaborateur = lui seul, manager = sa ligne, RH = l'entreprise.
 * Présentation seulement : bandeau de semaine sur ordinateur (aujourd'hui mis en avant), liste groupée par jour sur téléphone ;
 * un seul message quand la semaine est vide ; fichier .ics sur chaque événement. Aucune règle métier ni aucun droit modifié.
 */
import { Icone } from "@/components/ui/Icone";
import Link from "next/link";
import { Badge, Carte, EtatVide } from "@/components/ui/base";
import { contexteAbsences } from "@/lib/absences/adaptateurs";
import { ajouterJours, estFerie, estWeekEnd, JOURS_FERIES } from "@/lib/absences/calendrier";
import { ECRAN, dateFr, jourCourt, nomJourComplet } from "@/lib/absences/ecrans";
import { lienIcs } from "@/lib/absences/ics";
import { agenda, periodeAgenda, type CreneauPartage } from "@/lib/absences/services";
import { detailCourt, grouperParJour, listeMobile } from "@/lib/absences/agenda-mobile";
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
  const precision = detailCourt(c, jourCourt);
  return (
    <div className={s.evenement}>
      <span>{afficherNom ? <strong>{c.prenom} {c.nom}</strong> : null}{afficherNom ? " · " : ""}{c.libelle}</span>
      {precision && <span className={s.meta}>{precision}</span>}
      <span className={s.actionsEvenement}>
        <a href={lienIcs(c)} download={`absence-${c.debut}.ics`} aria-label={`${AGENDA.ajouter} : ${c.prenom} ${c.nom}, ${AGENDA.du(dateFr(c.debut), dateFr(c.fin))}`}>{AGENDA.ajouter}</a>
        {afficherNom && c.idCollaborateur !== moiId && <Link href={`/collaborateurs/${c.idCollaborateur}`}>{ECRAN.voirFiche}</Link>}
      </span>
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
  const dateRef = g.ctx.dateRef;
  // L-05 : la liste du téléphone suit la semaine affichée ; sans navigation, seulement ce qui reste à venir
  const aVenir = listeMobile(r.creneaux, du, brute !== undefined, dateRef);
  const groupes = grouperParJour(aVenir, du);
  const moiId = g.ctx.moi.id;
  const semaineVide = !jours.some((j) => r.creneaux.some((c) => c.debut <= j && c.fin >= j));
  return (
    <Carte aria-labelledby="titre-agenda"><div className={s.widget}>
      <h2 id="titre-agenda">{equipe ? AGENDA.titreEquipe : AGENDA.titreMoi}</h2>
      <a href="/calendrier" target="_blank" rel="noopener">Ouvrir le calendrier complet (nouvelle fenêtre)</a>
      <nav className={s.nav} aria-label={AGENDA.navigation}>
        <Link href={href(params, ajouterJours(du, -7))} scroll={false} className={s.lienIcone}><Icone nom="retour" taille={16} />{ECRAN.semainePrecedente}</Link>
        <strong>{ECRAN.semaineDu(du)}</strong>
        <Link href={href(params, ajouterJours(du, 7))} scroll={false} className={s.lienIcone}>{ECRAN.semaineSuivante}<Icone nom="suivant" taille={16} /></Link>
        {brute && <Link href={href(params, null)} scroll={false}>{ECRAN.aujourdhui}</Link>}
      </nav>
      {semaineVide ? (
        <EtatVide titre={equipe ? AGENDA.videEquipe : AGENDA.videMoi} />
      ) : (
        <>
          <div className={s.bandeau}>
            {jours.map((j) => {
              const ici = r.creneaux.filter((c) => c.debut <= j && c.fin >= j);
              const aujourdhui = j === dateRef;
              return (
                <section key={j} className={aujourdhui ? `${s.jour} ${s.aujourdhui}` : s.jour} aria-label={nomJourComplet(j)} aria-current={aujourdhui ? "date" : undefined}>
                  <h3>{nomJourComplet(j)}{aujourdhui && <Badge statut="neutre">{AGENDA.aujourdhuiBadge}</Badge>}</h3>
                  {estFerie(j) && <p className={s.meta}>{JOURS_FERIES[j]}, férié</p>}
                  {ici.length === 0 && !estFerie(j) && !estWeekEnd(j) && <p className={s.meta}><span aria-hidden="true">{AGENDA.jourSansAbsence}</span><span className="sr-only">{AGENDA.jourSansAbsenceLecteur}</span></p>}
                  {ici.map((c) => <Evenement key={c.idCollaborateur + c.debut} c={c} afficherNom={equipe} moiId={moiId} />)}
                </section>
              );
            })}
          </div>
          <div className={s.mobile}>
            <h3>{AGENDA.aVenir}</h3>
            {groupes.length === 0 ? <p className={s.meta}>{AGENDA.rienAVenir}</p> : (
              groupes.map((gr) => (
                <div key={gr.jour} className={gr.jour === dateRef ? `${s.groupe} ${s.aujourdhui}` : s.groupe}>
                  <h4>{nomJourComplet(gr.jour)}{gr.jour === dateRef && <Badge statut="neutre">{AGENDA.aujourdhuiBadge}</Badge>}</h4>
                  <ul className={s.liste}>
                    {gr.creneaux.map((c) => <li key={c.idCollaborateur + c.debut}><Evenement c={c} afficherNom={equipe} moiId={moiId} /></li>)}
                  </ul>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div></Carte>
  );
}
