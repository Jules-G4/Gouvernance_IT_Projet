/**
 * Idée 4 (D-305) : quatre chiffres du jour en tête de l'accueil RH (recrutement, onboarding, GTA), chacun avec son lien.
 * Composant SERVEUR : rôle et vue relus ici ; rien pour les autres ; une panne n'affiche rien.
 */
import Link from "next/link";
import { CarteCompteur } from "@/components/ui/base";
import { chiffresDuJourRh } from "@/lib/recrutement/chiffres-du-jour";
import { contexteRec } from "@/lib/recrutement/contexte";
import s from "./accueil.module.css";

export default async function ChiffresDuJourRh() {
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return null;
    const ch = await chiffresDuJourRh(c.ctx);
    if (!ch) return null;
    const sur = (perso: number | null, total: number | null) => (perso !== null && total !== null && total !== perso ? `${total} au total` : undefined);
    const cartes = [
      { titre: "Mes entretiens aujourd'hui", n: ch.entretiens, note: sur(ch.entretiens, ch.entretiensTotal), href: `/recrutement/calendrier?vue=jour&date=${c.ctx.dateRef}`, lien: "Calendrier du jour" },
      { titre: "Candidatures à trier", n: ch.nouvelles, note: sur(ch.nouvelles, ch.nouvellesTotal) ? `sur mes offres · ${sur(ch.nouvelles, ch.nouvellesTotal)}` : "sur mes offres", href: "/recrutement/pipeline", lien: "Offres par candidature" },
      { titre: "Arrivées sous 7 jours", n: ch.arrivees, note: undefined as string | undefined, href: "/recrutement/onboarding", lien: "Onboarding" },
      { titre: "Absents aujourd'hui", n: ch.absents, note: undefined as string | undefined, href: "/absences", lien: "Absences" },
    ].filter((x) => x.n !== null);
    if (cartes.length === 0) return null;
    return (
      <section aria-label="Chiffres du jour" className={s.chiffresDuJour}>
        {cartes.map((x) => <CarteCompteur key={x.titre} titre={x.titre} chiffre={x.n!} note={x.note} lien={<Link className="lien-autonome" href={x.href}>{x.lien}</Link>} />)}
      </section>
    );
  } catch {
    return null;
  }
}
