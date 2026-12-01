/**
 * « Stories » des absences de l'équipe sous la barre de Jules (D-142, RG-GTA-154) : vue manager seulement.
 * D-144 : absences des 2 PROCHAINES SEMAINES (aujourd'hui compris), déjà calculées par le tableau de bord (même périmètre, même règle
 * RG-GTA-119 : « Absent(e) », jamais le type) ; la section n'apparaît pas quand personne n'est absent. Aucune lecture de plus.
 */
import Link from "next/link";
import type { LigneAbsent } from "@/lib/tableau-de-bord/services";
import st from "./accueil.module.css";

const initiales = (prenom: string, nom: string) => `${prenom.trim()[0] ?? ""}${nom.trim()[0] ?? ""}`.toUpperCase();

export default function StoriesAbsences({ absences }: { absences: LigneAbsent[] | null }) {
  if (!absences || absences.length === 0) return null;
  return (
    <section className={st.stories} aria-labelledby="titre-stories">
      <h2 id="titre-stories" className={st.titreStories}>Absences de ton équipe dans les 2 prochaines semaines</h2>
      {(
        <ul className={st.storiesListe}>
          {absences.map((a, i) => (
            <li key={`${a.nom}-${a.prenom}-${i}`} className={st.story}>
              <Link href="#tableau-equipe" className={st.storyLien} aria-label={`${a.prenom} ${a.nom} : ${a.libelle}, ${a.dates}`}>
                <span className={st.storyRond} aria-hidden="true">{initiales(a.prenom, a.nom)}</span>
                <span className={st.storyPrenom}>{a.prenom}</span>
                <span className={st.storyDates}>{a.dates}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
