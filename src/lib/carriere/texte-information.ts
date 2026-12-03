/**
 * Texte d'information du candidat, VERSION 4 (D-179, voir plus bas) ; la version 3 (D-124 : contact RH pour qui ne peut pas déposer de CV, M-CAR-78, et suppression du CV seul, M-CAR-79 ;
 * docs/rgpd/site-carriere.md §3.1 et 3.4, docs/maquettes/site-carriere.md §8.3).
 * Les versions 1 (« CV facultatif ») et 2 (« CV obligatoire », D-123) restent définies ci-dessous comme TRACES : elles sont conservées telles quelles en base
 * (les versions sont immuables) mais ne sont plus jamais proposées à un candidat.
 * Le MÊME texte s'affiche sur le formulaire et sur la page « Mentions légales et confidentialité ». Les crochets sont remplacés par la configuration.
 * Si une valeur manque, AUCUN texte n'est produit (jamais de crochet ni de « à renseigner » côté public, D-124) : le dépôt est alors fermé de toute façon.
 * Le gabarit est identique, mot pour mot, à la ligne de la table carriere_textes_information (version 1 : migration 20261128000001 ; version 2 :
 * 20261128000002 ; version 3 : 20261128000003 ; version 4 : 20261201000022 ; version 5 : 20261201000024 ; version 6 : 20261202000016) : un test le vérifie. Une modification crée une NOUVELLE version.
 */
import type { ConfigCarriere } from "./config";

/** Version proposée et enregistrée avec toute nouvelle candidature (D-124). */
export const VERSION_TEXTE_COURANTE = 6;

/** Version 1 : TRACE historique (CV facultatif), jamais affichée. */
export const PARAGRAPHES_V1: readonly string[] = [
  "**Qui est responsable de vos données** : [raison sociale de l'organisation]. Contact pour toute question : [adresse e-mail RH].",
  "**Pourquoi** : examiner votre candidature **à cette offre** et organiser le recrutement. Vous demandez vous-même cet examen.",
  "**Ce que nous recevons** : nom, prénom, adresse e-mail, téléphone (facultatif), message (facultatif), CV en PDF (facultatif). Merci de **ne pas** y indiquer de photo, d'âge, d'informations de santé, familiales, religieuses, politiques ou syndicales : elles ne sont pas utiles à l'examen de votre candidature.",
  "**Qui les voit** : le service RH et le responsable du recrutement de cette offre, **eux seuls**. Aucune décision n'est prise automatiquement : pas de score, pas de tri automatique.",
  "**Qui les héberge** : [hébergeur du site] et [hébergeur de la base et des fichiers], situés [région].",
  "**Combien de temps** : si votre candidature n'aboutit pas, vos données sont **supprimées 2 ans après la décision**. Si elle reste sans réponse, 2 ans après le dernier mouvement. Elles sont supprimées plus tôt à votre demande.",
  "**Vos droits** : accès, rectification, effacement, opposition : écrivez à [adresse e-mail RH] **depuis l'adresse utilisée dans votre candidature**, en indiquant votre référence. Réponse **sous un mois**. Vous pouvez aussi saisir la CNIL (cnil.fr).",
  "**Ce que nous ne faisons pas** : aucun e-mail de confirmation (accusé à l'écran seulement), aucun cookie de suivi, aucune publicité, aucune transmission à d'autres entreprises.",
  "**Votre case à cocher** sert uniquement à noter que vous avez lu ce texte. Si vous ne la cochez pas, vous ne pouvez pas envoyer ; cela n'a aucune autre conséquence.",
  "Si vous êtes salarié, vous pouvez aussi postuler depuis votre espace : votre manager actuel n'y est pas prévenu. Par ce site, **le responsable de l'offre peut voir votre nom**.",
];

/** Version 2 : seule la ligne « Ce que nous recevons » change (le CV devient obligatoire). */
export const PARAGRAPHES_V2: readonly string[] = PARAGRAPHES_V1.map((p) => p.startsWith("**Ce que nous recevons**")
  ? "**Ce que nous recevons** : nom, prénom, adresse e-mail, téléphone (facultatif), message (facultatif), **CV en PDF (obligatoire, 2 Mo au plus)**. Merci de **ne pas** y indiquer de photo, d'âge, d'informations de santé, familiales, religieuses, politiques ou syndicales : elles ne sont pas utiles à l'examen de votre candidature."
  : p);

/**
 * Version 3 (D-124) : deux phrases ajoutées, en gras.
 *  - M-CAR-78, fin de « Ce que nous recevons » : le CV est obligatoire, aucune autre façon de candidater, contact RH, « ne remplace pas une candidature » ;
 *  - M-CAR-79, dans « Vos droits » : suppression du CV seul, avec sa conséquence.
 */
export const PARAGRAPHES_V3: readonly string[] = PARAGRAPHES_V2.map((p) => {
  if (p.startsWith("**Ce que nous recevons**")) {
    return `${p} **Le CV est obligatoire : ce site ne propose pas d'autre façon de candidater. Si vous ne pouvez pas déposer de CV, ou pour toute question sur ce point, vous pouvez écrire à [adresse e-mail RH]. Ce message ne remplace pas une candidature.**`;
  }
  if (p.startsWith("**Vos droits**")) {
    return p.replace(" Vous pouvez aussi saisir la CNIL", " **Vous pouvez demander la suppression de votre CV seul : votre candidature est alors conservée, mais sans CV le service RH peut ne pas poursuivre son examen.** Vous pouvez aussi saisir la CNIL");
  }
  return p;
});

/**
 * Version 4 (D-179, 02/12/2026) : la phrase « pas de score, pas de tri automatique » n'est plus exacte, car l'application affiche au service RH un pourcentage
 * de correspondance entre les compétences déclarées et celles de l'offre. Seul le paragraphe « Qui les voit » change : une personne décide toujours,
 * le pourcentage est une aide à la lecture, il n'écarte aucune candidature, et le candidat peut demander des précisions.
 */
export const PARAGRAPHES_V4: readonly string[] = PARAGRAPHES_V3.map((p) => p.startsWith("**Qui les voit**")
  ? "**Qui les voit** : le service RH et le responsable du recrutement de cette offre, **eux seuls**. **Aucune décision n'est prise automatiquement** : une personne examine chaque candidature et décide. Pour l'aider à lire les candidatures, l'application compare les compétences que vous déclarez avec celles de l'offre et affiche un **pourcentage de correspondance** ; ce pourcentage n'est qu'une aide, il ne décide de rien, n'écarte aucune candidature et n'entre pas dans un classement. Vous pouvez demander des précisions sur ce calcul à [adresse e-mail RH]."
  : p);

/**
 * Version 5 (D-185, 02/12/2026) : l'application lit aussi le TEXTE du CV pour y repérer des compétences (référentiel de la liste) et calculer le pourcentage.
 * Seul le paragraphe « Qui les voit » change par rapport à la version 4 ; la décision reste humaine, le texte du CV n'est pas conservé.
 */
export const PARAGRAPHES_V5: readonly string[] = PARAGRAPHES_V4.map((p) => p.startsWith("**Qui les voit**")
  ? "**Qui les voit** : le service RH et le responsable du recrutement de cette offre, **eux seuls**. **Aucune décision n'est prise automatiquement** : une personne examine chaque candidature et décide. Pour l'aider à lire les candidatures, l'application **lit le texte de votre CV** pour y repérer des compétences professionnelles (le texte lu n'est pas conservé : seules les compétences repérées le sont), les compare avec celles de l'offre et affiche un **pourcentage de correspondance** ; ce pourcentage n'est qu'une aide, il ne décide de rien, n'écarte aucune candidature et n'entre pas dans un classement. Vous pouvez demander des précisions sur ce calcul à [adresse e-mail RH]."
  : p);

/**
 * Version 6 (D-208, 03/12/2026) : le dépôt accepte des documents complémentaires facultatifs (lettre de motivation, lettre de recommandation, PDF) et les réponses aux
 * questions posées pour l'offre. Seul le paragraphe « Ce que nous recevons » change par rapport à la version 5 ; ces pièces ne sont pas analysées par l'application.
 */
export const PARAGRAPHES_V6: readonly string[] = PARAGRAPHES_V5.map((p) => p.startsWith("**Ce que nous recevons**")
  ? p
    .replace("**CV en PDF (obligatoire, 2 Mo au plus)**. Merci", "**CV en PDF (obligatoire, 2 Mo au plus)**, et, si vous le souhaitez, **une lettre de motivation et une lettre de recommandation en PDF (facultatives, 2 Mo au plus chacune)** ainsi que vos **réponses aux questions éventuellement posées pour cette offre**. Merci")
    .replace(" **Le CV est obligatoire", " Les documents complémentaires et vos réponses ne sont pas analysés par l'application : ils sont lus par une personne. **Le CV est obligatoire")
  : p);

/** Gabarits complets tels que conservés en base (une ligne par paragraphe). */
export const GABARIT_V1 = PARAGRAPHES_V1.join("\n");
export const GABARIT_V2 = PARAGRAPHES_V2.join("\n");
export const GABARIT_V3 = PARAGRAPHES_V3.join("\n");
export const GABARIT_V4 = PARAGRAPHES_V4.join("\n");
export const GABARIT_V5 = PARAGRAPHES_V5.join("\n");
export const GABARIT_V6 = PARAGRAPHES_V6.join("\n");

/** Vrai si toutes les informations légales sont renseignées : seulement alors le texte d'information (et le dépôt) existent. */
export const informationComplete = (c: ConfigCarriere): boolean => !!(c.responsable && c.emailRh && c.hebergeurSite && c.hebergeurBase && c.region);

/** Paragraphes avec les valeurs de la configuration. Information incomplète : AUCUN paragraphe (jamais de crochet montré à un candidat). */
export function paragraphesInformation(c: ConfigCarriere): string[] {
  if (!c.responsable || !c.emailRh || !c.hebergeurSite || !c.hebergeurBase || !c.region) return [];
  const { responsable, emailRh, hebergeurSite, hebergeurBase, region } = c;
  return PARAGRAPHES_V6.map((p) => p
    .replaceAll("[raison sociale de l'organisation]", responsable)
    .replaceAll("[adresse e-mail RH]", emailRh)
    .replaceAll("[hébergeur du site]", hebergeurSite)
    .replaceAll("[hébergeur de la base et des fichiers]", hebergeurBase)
    .replaceAll("[région]", region));
}

/** « **gras** » → segments pour un rendu en éléments, jamais en HTML brut (RG-CAR-03 point 4). */
export function segmentsGras(texte: string): { texte: string; gras: boolean }[] {
  return texte.split("**").map((t, i) => ({ texte: t, gras: i % 2 === 1 })).filter((s) => s.texte !== "");
}
