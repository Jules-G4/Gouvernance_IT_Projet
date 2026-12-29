/**
 * Mise en page de l'accueil « copilote » (D-094, D-095) pour les trois vues. Composant de présentation : toutes les données
 * (carte chargée pour la phrase de Jules, solde, questions du rôle) arrivent déjà lues et contrôlées par la page ; rien n'est lu ici.
 * Ordre (identique pour les trois rôles, section 1 de la spécification) :
 * barre fine, bandeau « Bonjour », « Comment puis-je t'aider ? », puis cartes de contexte (l'agenda n'est plus affiché : voir docs/produit/roadmap.md), pied.
 * L'ordre du DOM est l'ordre visuel : l'ordre de focus au clavier le suit.
 * D-141 : plus de lien « Revoir la visite » (la visite s'ouvre seule à la première connexion) ; la progression « Où tu en es » est retirée

 * Le bloc « À faire » (carte, rappels, « Masquer », « Tout réafficher ») est supprimé de l'accueil (D-4xx) ; la cloche « À faire » du header reste.
 * Des pages (la propriété reste pour compatibilité, plus aucun appelant ne la donne).
 */
import type { ReactNode } from "react";
import BandeauJules from "./BandeauJules";
import BlocAide from "./BlocAide";
import VisiteGuidee from "./VisiteGuidee";
import { cartesVisite, introJules, phraseJules, poseAccueil, toutEstFait, type VueAccueil } from "@/lib/accueil-phrases";
import { Carte, LienBouton } from "@/components/ui/base";
import { pagesRecherche } from "@/lib/pages-recherche";
import { lienAvecHalo, type CarteFaire } from "@/lib/accueil-faire-maintenant";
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

const destinations: Record<VueAccueil, string[]> = {
  rh: ["/recrutement/offres/nouvelle", "/recrutement/calendrier", "/recrutement/vivier"],
  manager: ["/recrutement/demandes/nouvelle", "/recrutement/calendrier", "/collaborateurs"],
  collaborateur: ["/absences/nouvelle", "/absences/feuille", "/absences/signalements", "/recrutement/mes-candidatures", "/parrainage"],
};

function actionsAccueil(vue: VueAccueil, carte: CarteFaire | null) {
  // La carte serveur est déjà triée. Ne jamais promouvoir une simple notification.
  const priorite = carte?.etat === "lignes" && !carte.panne
    ? carte.lignes.find((l) => !l.information && !l.notifSeulement)
    : undefined;
  const pages = pagesRecherche(vue);
  const raccourcis = destinations[vue]
    .filter((href) => href !== priorite?.lien.href)
    .flatMap((href) => pages.filter((page) => page.href === href))
    .slice(0, vue === "collaborateur" ? 3 : 2); // RG-GTA-229 : demande d'absence, feuille de temps, signalement
  return { priorite, raccourcis };
}

export default function AccueilCopilote(p: PropsAccueilCopilote) {
  const { priorite, raccourcis } = actionsAccueil(p.vue, p.carte);
  return (
    <div className={st.accueil}>
      {p.barre}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--jules-esp-4)" }}>
        <div style={{ flex: "3 1 29rem", minWidth: 0 }}>
          <BandeauJules
            prenom={p.prenom}
            intro={toutEstFait(p.carte) && p.vue === "rh" ? "Ta liste « À faire maintenant » est à jour." : introJules(p.dateIso, p.heure, toutEstFait(p.carte))}
            phrase={phraseJules(p.vue, p.carte, p.texteSolde)}
            pose={poseAccueil(p.carte)}
          />
        </div>
        {(priorite || raccourcis.length > 0) && (
          <Carte aria-labelledby="titre-actions-accueil"
            style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "center", flex: "2 1 20rem", minWidth: 0, padding: "var(--jules-esp-4)", gap: "var(--jules-esp-2)", overflowWrap: "anywhere" }}>
            <h2 id="titre-actions-accueil">{priorite ? "Prochaine action" : "Accès rapides"}</h2>
            {priorite && (
              <>
                <p id="detail-action-accueil">{priorite.texte}</p>
                <LienBouton compact variante="principal" href={lienAvecHalo(priorite.lien.href)}
                  style={{ maxWidth: "100%", whiteSpace: "normal" }} aria-describedby="detail-action-accueil">{priorite.lien.libelle}</LienBouton>
              </>
            )}
            {raccourcis.length > 0 && (
              <nav aria-label="Accès rapides" style={{ display: "flex", flexWrap: "wrap", gap: "var(--jules-esp-2)" }}>
                {raccourcis.map((page) => (
                  <LienBouton key={page.href} href={page.href} compact variante="secondaire"
                    style={{ maxWidth: "100%", whiteSpace: "normal" }}>
                    {page.href === "/recrutement/calendrier" ? "Calendrier de recrutement" : page.libelle}
                  </LienBouton>
                ))}
              </nav>
            )}
          </Carte>
        )}
      </div>
      <BlocAide questions={p.questions} />
      {p.sousAide}
      {p.avant}
      {p.progression && <div className={st.contexteBloc}>{p.progression}</div>}
      {p.contexte && <div className={st.contexteBloc}>{p.contexte}</div>}
      {p.signature}
      <VisiteGuidee cartes={cartesVisite(p.vue, p.questions)} />
    </div>
  );
}
