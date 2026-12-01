/**
 * Mise en page de l'accueil « copilote » (D-094, D-095) pour les trois vues. Composant de présentation : toutes les données
 * (carte « À faire maintenant », solde, questions du rôle) arrivent déjà lues et contrôlées par la page ; rien n'est lu ici.
 * Ordre (identique pour les trois rôles, section 1 de la spécification) :
 * barre fine, bandeau « Bonjour », « Comment puis-je t'aider ? », « À faire maintenant », puis cartes de contexte (l'agenda n'est plus affiché : voir docs/produit/roadmap.md), pied.
 * L'ordre du DOM est l'ordre visuel : l'ordre de focus au clavier le suit.
 * D-141 : plus de lien « Revoir la visite » (la visite s'ouvre seule à la première connexion) ; la progression « Où tu en es » est retirée
 * des pages (la propriété reste pour compatibilité, plus aucun appelant ne la donne).
 */
import type { ReactNode } from "react";
import BandeauJules from "./BandeauJules";
import BlocAide from "./BlocAide";
import CarteFaireMaintenant from "./CarteFaireMaintenant";
import VisiteGuidee from "./VisiteGuidee";
import { cartesVisite, etatDuJour, introJules, phraseJules, poseAccueil, toutEstFait, type VueAccueil } from "@/lib/accueil-phrases";
import type { CarteFaire } from "@/lib/accueil-faire-maintenant";
import st from "./accueil.module.css";

export interface PropsAccueilCopilote {
  vue: VueAccueil;
  prenom: string;
  /** AAAA-MM-JJ à Paris et heure à Paris : la variante du jour en dépend (pas de hasard). */
  dateIso: string;
  heure: number;
  carte: CarteFaire | null;
  /** Texte de solde existant (accueil du portail collaborateur) ; null ailleurs. */
  texteSolde: string | null;
  rechercheDePersonnes: boolean;
  /** Questions que Jules sait traiter pour ce rôle et cette vue (fiches.ts) : puces et exemple de la visite. */
  questions: string[];
  /** Barre fine de recherche (première ligne ; absente quand la vue ne la permet pas). */
  barre?: ReactNode;
  /** D-142 : bloc juste sous la barre « Demande n'importe quoi à Jules » (stories des absences du manager). */
  sousAide?: ReactNode;
  /** Bannières de remplacement, mention de la vue : entre « Comment puis-je t'aider ? » et « À faire maintenant ». */
  avant?: ReactNode;
  /** Progression (« Où tu en es ») : dans l'en-tête de « Mes tâches », sous l'état du jour. */
  progression?: ReactNode;
  /** Rappel de recrutement, agenda, progression, tableau de bord replié : sous « À faire maintenant ». */
  contexte?: ReactNode;
  /** Signature de Jules en pied. */
  signature?: ReactNode;
}

export default function AccueilCopilote(p: PropsAccueilCopilote) {
  const etat = etatDuJour(p.carte);
  return (
    <div className={st.accueil}>
      {p.barre}
      <BandeauJules
        prenom={p.prenom}
        intro={introJules(p.dateIso, p.heure, toutEstFait(p.carte))}
        phrase={phraseJules(p.vue, p.carte, p.texteSolde)}
        pose={poseAccueil(p.carte)}
      />
      <BlocAide questions={p.questions} />
      {p.sousAide}
      {p.avant}
      {p.carte ? <CarteFaireMaintenant carte={p.carte} etat={etat} progression={p.progression} /> : p.progression ? <div className={st.contexteBloc}>{p.progression}</div> : null}
      {p.contexte && <div className={st.contexteBloc}>{p.contexte}</div>}
      {p.signature}
      <VisiteGuidee cartes={cartesVisite(p.vue, p.questions)} />
    </div>
  );
}
