/**
 * Bloc « Où en est l'entreprise ? » de l'accueil de la Vue RH, sous « Mes tâches » (M-TBRH-01, D-104). COMPOSANT SERVEUR.
 * Le serveur relit la session, le rôle, le statut actif et la vue active : hors RH_ADMIN en Vue RH, le bloc n'existe pas dans la page
 * (ni bloc grisé, ni message). Chaque carte a SA lecture (un appel par carte) et son propre « Suspense » : elle se remplit dès que sa
 * donnée arrive, sans attendre les autres ; une carte en panne n'arrête jamais les autres (RG-TBRH-12 point 5).
 * Rien n'est calculé dans le navigateur ; aucune carte d'un module retiré n'est rendue.
 */
import { Suspense } from "react";
import { Carte } from "@/components/ui/base";
import { contexteTbrh } from "@/lib/tableau-de-bord-rh/adaptateurs";
import { TBRH } from "@/lib/libelles-tableau-rh";
import { cartesAffichees, lireCarte, type CarteTbrh as NomCarte, type ContexteTbrh } from "@/lib/tableau-de-bord-rh/services";
import type { ReponseActionCarte } from "@/app/(app)/tableau-de-bord-rh/actions";
import AideALaLecture from "@/components/people-insights/AideALaLecture";
import BulleTbrh from "./BulleTbrh";
import CarteTbrh from "./CarteTbrh";
import st from "./tbrh.module.css";

type Lecture = Promise<ReponseActionCarte>;

/** Une carte, une lecture. Une erreur devient « carte indisponible » : ni détail technique ni chiffre partiel. */
function lecture(ctx: ContexteTbrh, carte: NomCarte): Lecture {
  return lireCarte(ctx, carte).catch((e: unknown) => {
    console.error("tableau de bord RH : carte indisponible", carte, e instanceof Error ? e.name : "erreur");
    return { statut: "erreur" as const };
  });
}

export function SqueletteCarte({ carte }: { carte: NomCarte }) {
  return (
    <Carte className={st.carte} aria-busy="true" aria-label={`${TBRH.cartes[carte]} : ${TBRH.chargement}`}>
      <div className={st.entete}><h3>{TBRH.cartes[carte]}</h3></div>
      <div className={st.squelette} aria-hidden="true">
        <span className={st.squeletteChiffre} />
        <span className={st.squeletteBarre} />
        <span className={st.squeletteBarre} />
      </div>
      <span className="sr-only">{TBRH.chargement}</span>
    </Carte>
  );
}

export async function CarteServeur({ carte, lecture: l }: { carte: NomCarte; lecture: Lecture }) {
  return <CarteTbrh carte={carte} initial={await l} />;
}

export async function BulleServeur({ lectures }: { lectures: Map<NomCarte, Lecture> }) {
  const lues = Object.fromEntries(await Promise.all([...lectures].map(async ([k, v]) => [k, await v] as const)));
  return <BulleTbrh cartes={{ effectifs: lues.effectifs ?? null, repartition: lues.repartition ?? null, recrutement: lues.recrutement ?? null, entretiens: lues.entretiens ?? null, onboarding: lues.onboarding ?? null }} />;
}

export default async function BlocTableauRh() {
  const c = await contexteTbrh();
  if (c.etat !== "actif" || c.ctx.moi.profil !== "RH_ADMIN" || c.ctx.vue !== "rh") return null;
  const cartes = cartesAffichees(c.ctx);
  const lectures = new Map(cartes.map((x) => [x, lecture(c.ctx, x)] as const));
  return (
    <section className={st.bloc} aria-labelledby="tbrh-titre">
      <h2 id="tbrh-titre">{TBRH.titreBloc}</h2>
      <p className={st.liaison}>{TBRH.liaison}</p>
      <Suspense fallback={null}><BulleServeur lectures={lectures} /></Suspense>
      <ul className={st.grille}>
        {cartes.map((x) => (
          <li key={x}>
            <Suspense fallback={<SqueletteCarte carte={x} />}><CarteServeur carte={x} lecture={lectures.get(x) as Lecture} /></Suspense>
          </li>
        ))}
      </ul>
      {/* Sous les 6 cartes : « Aide à la lecture » (People Insights, RG-PIN-03), fermé par défaut, chiffres demandés à l'ouverture seulement */}
      <AideALaLecture />
    </section>
  );
}
