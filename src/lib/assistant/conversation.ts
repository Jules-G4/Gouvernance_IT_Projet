/**
 * Petites phrases de Jules (J-CONV, D-099) : salutations, merci, au revoir, qui es-tu… Texte FIXE, deux à trois variantes par sujet,
 * choisies de façon déterministe à partir du texte tapé (aucun hasard, donc aucune différence entre serveur et navigateur).
 * Aucune donnée lue, aucun prénom, aucun lien. Jules ne retient rien d'une phrase à l'autre. Ouvert à tous les rôles et à toutes les vues.
 * Couverts ailleurs : J-CONV-06 (« Que sais-tu faire ? ») par l'intention AIDE ; J-CONV-10 (hors sujet) par la réponse « non comprise » (un seul exemple).
 */
import { indiceVariante } from "./comprehension";

export interface PhraseConv {
  code: string;
  formulations: string[];
  variantes: string[];
}

export const CONVERSATION: PhraseConv[] = [
  { code: "J-CONV-01", formulations: ["coucou jules", "coucou", "bonjour", "bonjour jules", "salut", "salut jules", "hello", "bonsoir", "slt", "bjr", "hey jules", "cc jules", "yo"],
    variantes: ["Coucou ! Je suis là. Dis-moi ce que tu cherches.", "Bonjour ! Qu'est-ce que je peux faire pour toi ?", "Salut ! Pose-moi ta question, je t'explique où cliquer."] },
  { code: "J-CONV-02", formulations: ["ca va", "ca va jules", "comment vas tu", "tu vas bien", "la forme", "comment ca va", "quoi de neuf"],
    variantes: ["Ça va très bien, merci ! Et toi, sur quoi je peux t'aider ?", "Tout va bien, merci de demander. Dis-moi ce que tu veux faire.", "Je suis en forme ! Qu'est-ce qui t'amène ?"] },
  { code: "J-CONV-03", formulations: ["merci", "merci jules", "super merci", "mercii", "merci beaucoup", "top merci", "top", "cool merci", "nickel merci", "thanks"],
    variantes: ["Avec plaisir ! Je suis là si tu as une autre question.", "De rien ! N'hésite pas si tu as autre chose.", "Content d'avoir pu t'aider !"] },
  { code: "J-CONV-04", formulations: ["au revoir", "au revoir jules", "a bientot", "bye", "a plus", "bonne journee", "bonne soiree", "a demain", "ciao", "adieu"],
    variantes: ["À bientôt ! Bonne journée.", "Au revoir ! Je reste là si tu as besoin.", "À la prochaine !"] },
  { code: "J-CONV-05", formulations: ["qui es tu", "t es qui", "tu es qui", "tu es un robot", "qui est jules", "tu es une ia", "tu es une intelligence artificielle", "presente toi", "tu t appelles comment", "tu es quel genre d assistant"],
    variantes: ["Je suis Jules, l'assistant RH de l'application. Je n'utilise pas d'IA : mes réponses sont écrites à l'avance par l'équipe, et ce que tu écris reste dans l'application. Je t'explique où cliquer et pourquoi.", "Moi, c'est Jules, ton guide dans cette application RH. Pas d'IA ni de service extérieur : mes réponses sont écrites à l'avance. Je t'indique où cliquer, comment ça marche et pourquoi."] },
  { code: "J-CONV-07", formulations: ["tu es sympa", "t es sympa", "t es drole", "tu es drole", "raconte une blague", "une blague", "t es le meilleur"],
    variantes: ["Merci, c'est gentil ! Je suis meilleur en RH qu'en blagues. Qu'est-ce que je peux faire pour toi ?", "Merci ! Pour les blagues, repasse plus tard ; pour l'application RH, je suis là."] },
  { code: "J-CONV-08", formulations: ["je suis perdu", "je suis perdue", "je ne trouve pas", "je trouve pas", "je comprends rien", "je ne comprends rien", "j y comprends rien", "au secours"],
    variantes: ["Pas de souci, on va y arriver. Dis-moi ce que tu veux faire (faire une demande d'absence, valider une demande, voir un entretien…) et je te guide.", "Respire, je suis là. Dis-moi en quelques mots ce que tu cherches et je t'indique le chemin."] },
  { code: "J-CONV-09", formulations: ["genial", "parfait", "c est clair", "tres clair", "super", "excellent", "bravo", "ok merci", "d accord", "ok"],
    variantes: ["Content que ça t'aide !", "Parfait ! Dis-moi si tu veux autre chose."] },
  { code: "J-CONV-11", formulations: ["je n ai pas compris", "j ai pas compris", "repete", "explique autrement", "je ne comprends pas", "pas clair", "tu peux repeter", "reformule"],
    variantes: ["Pas de souci. Pose-moi la question avec d'autres mots, ou demande « Que sais-tu faire ? » pour voir ce que je connais. Je ne garde pas les réponses précédentes à l'écran : redemande-moi, je te les redonne.", "Je reformule volontiers : redemande-moi avec tes propres mots, je ne garde rien de nos échanges précédents."] },
  { code: "J-CONV-12", formulations: ["t es nul", "tu es nul", "ca marche pas", "ca ne marche pas", "tu sers a rien", "c est nul", "tu ne sers a rien", "ca bug", "ca ne fonctionne pas"],
    variantes: ["Désolé pour la gêne. Dis-moi ce qui coince, ou signale-le au service RH.", "Je suis désolé. Explique-moi ce que tu essayais de faire, je vais chercher avec toi."] },
];

/** Réponse d'une petite phrase : variante choisie à partir du texte tapé (déterministe). */
export const varianteDe = (p: PhraseConv, texte: string): string => p.variantes[indiceVariante(texte, p.variantes.length)];
