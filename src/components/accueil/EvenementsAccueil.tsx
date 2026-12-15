/**
 * Bandeau « Entretien prévu » de l'accueil RH et manager (D-429, D-440, RG-GTA-187) : entretiens de recrutement planifiés des 7 prochains jours
 * (aujourd'hui compris) en petites « stories », même composant visuel que les absences (StoriesAbsences, D-142/D-144). D-440 : le clic sur une story ouvre la fiche candidat sur la grille d'évaluation (StoryEntretien).
 * Composant SERVEUR : rôle, vue et périmètre relus par `rappelEntretiens` (RH : ses offres de tâches ; manager : les offres qui lui sont rattachées) ;
 * un collaborateur ou une panne ne voit rien. Les entretiens à compléter (grille non remplie) restent dans « À faire » (RG-GTA-151, D-308).
 */
import { Carte } from "@/components/ui/base";
import { contexteRec } from "@/lib/recrutement/contexte";
import { rappelEntretiens, type CreneauVue } from "@/lib/recrutement/entretiens";
import StoryEntretien from "./StoryEntretien";
import st from "./accueil.module.css";

const JOURS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];

/** « Aujourd'hui » ou « mar. 15/12 » (date AAAA-MM-JJ). */
export function libelleJourEvenement(date: string, jour: string): string {
  if (date === jour) return "Aujourd'hui";
  const [a, m, j] = date.split("-").map(Number);
  return `${JOURS[new Date(Date.UTC(a, m - 1, j)).getUTCDay()]} ${String(j).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
}

export function trierEvenements(l: CreneauVue[]): CreneauVue[] {
  return [...l].sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure));
}

export function ListeEvenements({ creneaux, jour }: { creneaux: CreneauVue[]; jour: string }) {
  if (creneaux.length === 0) return null;
  return (
    <Carte as="section" className={st.stories} aria-labelledby="titre-evenements">
      <h2 id="titre-evenements">Entretien prévu</h2>
      <ul className={`${st.storiesListe} ${st.calendrierAccueil}`}>
        {trierEvenements(creneaux).map((x) => {
          const etat = x.date === jour ? "en_cours" : "a_venir";
          const quand = libelleJourEvenement(x.date, jour);
          return (
            <li key={x.id} className={st.story}>
              <StoryEntretien x={x} quand={quand} etat={etat} />
            </li>
          );
        })}
      </ul>
    </Carte>
  );
}

export default async function EvenementsAccueil() {
  try {
    const c = await contexteRec();
    if (c.etat !== "actif") return null;
    const l = await rappelEntretiens(c.ctx);
    return l && l.length > 0 ? <ListeEvenements creneaux={l} jour={c.ctx.dateRef} /> : null;
  } catch {
    return null;
  }
}
