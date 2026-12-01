/**
 * « Stories » des absences de l'équipe sous la barre de Jules (D-142, RG-GTA-154) : vue manager seulement.
 * D-144 : absences des 2 PROCHAINES SEMAINES (aujourd'hui compris), déjà calculées par le tableau de bord (même périmètre, même règle
 * RG-GTA-119 : nombres et noms, D-151) ; la section n'apparaît pas quand personne n'est absent. Aucune lecture de plus.
 */
import Link from "next/link";
import { Carte } from "@/components/ui/base";
import type { LigneAbsent } from "@/lib/tableau-de-bord/services";
import st from "./accueil.module.css";

const initiales = (prenom: string, nom: string) => `${prenom.trim()[0] ?? ""}${nom.trim()[0] ?? ""}`.toUpperCase();

/** D-144 : « En cours » si l'absence a commencé (aujourd'hui compris), sinon « À venir ». `jour` : date du jour à Paris, donnée par le serveur. */
export const etatStory = (a: Pick<LigneAbsent, "debut" | "fin">, jour: string): "en_cours" | "a_venir" => (a.debut <= jour && a.fin >= jour ? "en_cours" : "a_venir");

export default function StoriesAbsences({ absences, jour }: { absences: LigneAbsent[] | null; jour: string }) {
  if (!absences || absences.length === 0) return null;
  return (
    // D-146 : encart dédié, titre « Absences de ton équipe » au même style que les autres titres de bloc (toutes les absences à venir, RG-GTA-154 amendée par D-153)
    <Carte as="section" className={st.stories} aria-labelledby="titre-stories">
      <h2 id="titre-stories">Absences de ton équipe</h2>
      {(
        <ul className={st.storiesListe}>
          {absences.map((a, i) => {
            const etat = etatStory(a, jour);
            const libelleEtat = etat === "en_cours" ? "En cours" : "À venir";
            return (
            <li key={`${a.nom}-${a.prenom}-${i}`} className={st.story}>
              {/* D-172 (remplace D-146) : un clic ouvre le planning de l'équipe avec un focus sur la personne et ses dates d'absence (le serveur recontrôle le périmètre) */}
              <Link href={a.id !== undefined ? `/absences/planning?focus=${a.id}&date=${a.debut}&vue=mois` : "#tableau-equipe"} className={st.storyLien} aria-label={`${a.prenom} ${a.nom} : ${a.libelle}, ${libelleEtat}, ${a.dates}. Voir le planning de l'équipe`}>
                <span className={st.storyRond} data-etat={etat} aria-hidden="true">{initiales(a.prenom, a.nom)}</span>
                <span className={st.storyEtat} data-etat={etat} aria-hidden="true">{libelleEtat}</span>
                <span className={st.storyPrenom}>{a.prenom} {a.nom}</span>
                <span className={st.storyDates}>{a.dates}</span>
              </Link>
            </li>
            );
          })}
        </ul>
      )}
    </Carte>
  );
}
