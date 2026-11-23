/**
 * RB-12 : calendrier des entretiens de recrutement, semaine ou mois (RG-REC-26). RH : tous ; manager rattaché : ses offres ; autres : refus.
 */
import { Icone } from "@/components/ui/Icone";
import type { Metadata } from "next";
import Link from "next/link";
import { EtatVide, LienBouton } from "@/components/ui/base";
import AccesRefuse from "@/components/pages/AccesRefuse";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import s from "@/components/recrutement/recrutement.module.css";
import { ajouterJours, DATE_MAX, DATE_MIN } from "@/lib/absences/calendrier";
import { calendrierEntretiens } from "@/lib/recrutement/entretiens";
import { jourSemaineIso } from "@/lib/absences/calendrier";
import { dateFr, nomDuJour } from "@/lib/recrutement/regles";
import { ouvrirRec, pageErreurRec } from "../garde";

export const metadata: Metadata = { title: "Calendrier des entretiens" };

export default async function PageCalendrier({ searchParams }: { searchParams: Promise<{ vue?: string; date?: string }> }) {
  const g = await ouvrirRec();
  if (!("ctx" in g)) return g.page;
  const q = await searchParams;
  let r;
  try {
    r = await calendrierEntretiens(g.ctx, q.vue, q.date);
  } catch {
    return pageErreurRec();
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  const prec = r.vue === "semaine" ? ajouterJours(r.du, -7) : ajouterJours(r.du, -1);
  const suiv = ajouterJours(r.au, 1);
  const lien = (vue: string, date: string) => `/recrutement/calendrier?vue=${vue}&date=${date}`;
  const jours: string[] = [];
  for (let d = r.du; d <= r.au; d = ajouterJours(d, 1)) jours.push(d);
  const titre = r.vue === "semaine" ? `Semaine du ${dateFr(r.du)} au ${dateFr(r.au)}` : new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${r.du}T00:00:00Z`));
  return (
    <div className={s.pile}>
      <OngletsRecrutement actif="calendrier" rh={g.ctx.estRh} />
      <div className={s.entete}>
        <h1>Calendrier des entretiens</h1>
        <div className={s.actions}>
          <LienBouton href={lien("semaine", r.reference)} variante={r.vue === "semaine" ? "principal" : "secondaire"} compact aria-current={r.vue === "semaine" ? "page" : undefined}>Semaine</LienBouton>
          <LienBouton href={lien("mois", r.reference)} variante={r.vue === "mois" ? "principal" : "secondaire"} compact aria-current={r.vue === "mois" ? "page" : undefined}>Mois</LienBouton>
        </div>
      </div>
      <nav className={s.actions} aria-label="Navigation du calendrier">
        {prec >= DATE_MIN ? <LienBouton href={lien(r.vue, prec)} variante="secondaire" compact icone="retour">Précédent</LienBouton> : <span className="legende">Tu ne peux pas remonter avant le 01/01/2026.</span>}
        <strong>{titre}</strong>
        {suiv <= DATE_MAX ? <LienBouton href={lien(r.vue, suiv)} variante="secondaire" compact>Suivant<Icone nom="suivant" /></LienBouton> : <span className="legende">Le calendrier s&apos;arrête au 31/12/2027.</span>}
      </nav>
      {r.creneaux.length === 0 && <EtatVide titre={`Aucun entretien du ${dateFr(r.du)} au ${dateFr(r.au)}.`} />}
      <div className={s.semaine}>
        {r.vue === "mois" && Array.from({ length: jourSemaineIso(r.du) - 1 }, (_, i) => <div key={`v${i}`} aria-hidden="true" className={s.videCal} />)}
        {jours.map((j) => {
          const ici = r.creneaux.filter((c) => c.date === j);
          return (
            <section key={j} className={s.jourCal} aria-label={`${nomDuJour(j)} ${dateFr(j)}`}>
              <h3>{nomDuJour(j)} {dateFr(j).slice(0, 5)}</h3>
              {ici.map((c) => (
                <div key={c.id} className={s.creneau}>
                  <Link href={`/recrutement/offres/${c.offreId}`}><strong>{c.heure}</strong> {c.type} : {c.candidat}</Link>
                  <br /><span className={s.meta}>{c.poste} · {c.dureeMinutes} min · {c.statut === "realise" ? "✔ Réalisé" : c.aRenseigner ? "À renseigner" : "Planifié"}</span>
                </div>
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}
