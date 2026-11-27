/**
 * Texte d'information du candidat, VERSION 2 (CV obligatoire, D-123 ; docs/rgpd/site-carriere.md §3.1 et 3.4, docs/maquettes/site-carriere.md §8.3).
 * La version 1 (« CV facultatif ») reste définie ci-dessous comme TRACE : elle est conservée telle quelle en base (les versions sont immuables) mais n'est
 * plus jamais proposée à un candidat.
 * Le MÊME texte s'affiche sur le formulaire et sur la page « Mentions légales et confidentialité ». Les crochets sont remplacés par la
 * configuration ; une valeur absente s'affiche « à renseigner », jamais un faux nom. Le gabarit est identique, mot pour mot, à la ligne
 * de la table carriere_textes_information (version 1 : migration 20261128000001 ; version 2 : migration 20261128000002) : un test le vérifie. Une modification crée une NOUVELLE version.
 */
import { ouAremplir, type ConfigCarriere } from "./config";

/** Version proposée et enregistrée avec toute nouvelle candidature (D-123). */
export const VERSION_TEXTE_COURANTE = 2;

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

/** Gabarits complets tels que conservés en base (une ligne par paragraphe). */
export const GABARIT_V1 = PARAGRAPHES_V1.join("\n");
export const GABARIT_V2 = PARAGRAPHES_V2.join("\n");

/** Paragraphes avec les valeurs de la configuration (ou « à renseigner »). */
export function paragraphesInformation(c: ConfigCarriere): string[] {
  return PARAGRAPHES_V2.map((p) => p
    .replaceAll("[raison sociale de l'organisation]", ouAremplir(c.responsable))
    .replaceAll("[adresse e-mail RH]", ouAremplir(c.emailRh))
    .replaceAll("[hébergeur du site]", ouAremplir(c.hebergeurSite))
    .replaceAll("[hébergeur de la base et des fichiers]", ouAremplir(c.hebergeurBase))
    .replaceAll("[région]", ouAremplir(c.region)));
}

/** « **gras** » → segments pour un rendu en éléments, jamais en HTML brut (RG-CAR-03 point 4). */
export function segmentsGras(texte: string): { texte: string; gras: boolean }[] {
  return texte.split("**").map((t, i) => ({ texte: t, gras: i % 2 === 1 })).filter((s) => s.texte !== "");
}
