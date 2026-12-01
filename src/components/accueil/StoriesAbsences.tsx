/**
 * « Stories » des absences de l'équipe sous la barre de Jules (D-142, RG-GTA-154) : vue manager seulement.
 * Données : la liste « Qui est absent cette semaine » déjà calculée par le tableau de bord (même périmètre, même règle RG-GTA-119 :
 * « Absent(e) », jamais le type d'absence). Une pastille par personne : initiales, prénom, dates. Aucune lecture de plus.
 */
import Link from "next/link";
import type { BlocAbsents } from "@/lib/tableau-de-bord/services";
import st from "./accueil.module.css";

const initiales = (prenom: string, nom: string) => `${prenom.trim()[0] ?? ""}${nom.trim()[0] ?? ""}`.toUpperCase();

export default function StoriesAbsences({ absents }: { absents: BlocAbsents | null }) {
  if (!absents) return null;
  return (
    <section className={st.stories} aria-labelledby="titre-stories">
      <h2 id="titre-stories" className={st.titreStories}>Absents de ton équipe {absents.semaineCourante ? "cette semaine" : absents.intitule}</h2>
      {absents.lignes.length === 0 ? (
        <p className={st.storiesVide}>Toute ton équipe est là cette semaine.</p>
      ) : (
        <ul className={st.storiesListe}>
          {absents.lignes.map((a, i) => (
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
