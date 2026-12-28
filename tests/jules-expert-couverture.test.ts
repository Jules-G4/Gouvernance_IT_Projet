// @vitest-environment node
/**
 * Jules expert (D-660, audit du 18/12/2026) : jeu de test large Recrutement / Onboarding / Offboarding. Formulations LIBRES (familières, avec fautes), distinctes de celles
 * qui nourrissent le moteur. Mesure le taux de compréhension par module : cible > 90 % (la bonne fiche, directement). Une précision à deux choix qui contient la bonne fiche compte à part.
 */
import { describe, expect, it } from "vitest";
import { comprendre } from "@/lib/assistant/moteur";

type Cas = [question: string, attendu: string];
const REC: Cas[] = [
  ["Je voudrais ouvrir un nouveau poste à pourvoir", "FICHE_01"], ["comment je fais pour lancer une annonce d'emploi ?", "FICHE_01"], ["créer ofre", "FICHE_01"],
  ["Comment sortir mon annonce en ligne ?", "J-REC-02"], ["je veux rendre mon offre visible", "J-REC-02"],
  ["à quoi servent les colonnes du tableau des candidats ?", "J-REC-04"], ["qu'est-ce que présélectionné veut dire ?", "J-REC-04"],
  ["comment rajouter un candidat qui m'a écrit par mail ?", "J-REC-05"], ["saisir un nouveau candidat à la main", "J-REC-05"],
  ["où ouvrir le dossier d'un candidat ?", "J-REC-06"], ["je veux voir le profil du candidat", "J-REC-06"],
  ["je ne retiens pas ce candidat, comment le refuser ?", "J-REC-07"], ["comment dire non à une candidature ?", "J-REC-07"], ["refuser un candidat avec un mail", "J-REC-07"],
  ["je veux programmer un entretien avec un candidat", "J-REC-08"], ["comment fixer un rdv d'entretien avec une candidate ?", "J-REC-08"], ["organiser un entretien de recrutement", "J-REC-08"],
  ["où je mets mon avis après l'entretien du candidat ?", "J-REC-09"], ["comment évaluer un candidat ?", "J-REC-09"],
  ["où voir l'agenda de mes entretiens de recrutement ?", "J-REC-10"],
  ["pourquoi le bouton intégrer est grisé ?", "J-REC-11"], ["je ne peux pas passer la carte en intégré", "J-REC-11"],
  ["que se passe-t-il quand j'intègre un candidat ?", "J-REC-14"], ["j'ai recruté quelqu'un, et après ?", "J-REC-14"],
  ["comment garder un profil dans le vivier ?", "J-REC-15"], ["je veux mettre ce candidat de côté pour plus tard", "J-REC-15"],
  ["comment postuler à une offre de mon entreprise ?", "J-REC-16"], ["je veux candidater en interne", "J-REC-16"],
  ["où voir toutes les offres publiées ?", "J-REC-17"], ["liste des annonces ouvertes", "J-REC-17"],
  ["où sont les statistiques de recrutement ?", "J-REC-20"], ["combien de temps en moyenne pour recruter ? statistiques", "J-REC-20"],
  ["pourquoi je ne vois pas une offre ?", "J-REC-21"], ["mon offre n'apparaît pas dans la liste", "J-REC-21"],
  ["comment mettre un manager sur une offre ?", "J-REC-22"], ["comment annuler une offre ?", "J-REC-23"], ["je ne recrute plus, comment arrêter l'offre ?", "J-REC-23"],
  ["où voir les offres dont je suis responsable ?", "J-REC-24"],
  ["je veux faire une demande de recrutement", "J-REC-25"], ["je suis manager, comment demander un recrutement ?", "J-REC-25"],
  ["où en est ma demande de recrutement ?", "J-REC-26"], ["comment traiter la demande d'un manager qui veut recruter ?", "J-REC-27"],
  ["comment cocher une tâche d'onboarding ?", "J-REC-29"], ["comment est calculé l'avancement de l'onboarding ?", "J-REC-30"],
  ["quand finit la période d'essai ?", "J-REC-31"], ["comment est calculée la date de fin d'essai ?", "J-REC-31"],
  ["je dois changer la date d'arrivée de la recrue", "J-REC-32"], ["la date d'embauche a bougé, où la modifier ?", "J-REC-32"],
  ["comment créer le salarié et lui envoyer son lien ?", "J-REC-33"], ["activer le compte du nouvel arrivant", "J-REC-33"],
  ["le nouveau n'a pas reçu son mail d'activation", "J-REC-34"],
  ["j'ai envoyé l'offre au candidat, que dois-je faire maintenant ?", "J-REC-36"],
  ["comment est calculé le score de correspondance ?", "J-REC-37"], ["c'est quoi le pourcentage sur la carte du candidat ?", "J-REC-37"],
  ["comment fonctionne l'analyse du cv ?", "J-REC-38"], ["comment les compétences sont lues dans le cv ?", "J-REC-38"],
  ["à quoi servent les questions éliminatoires d'une offre ?", "J-REC-39"],
  ["comment mettre un candidat en favori ?", "J-REC-40"], ["comment écrire à un candidat ?", "J-REC-41"], ["où voir ce que j'ai envoyé comme mail au candidat ?", "J-REC-41"],
  ["comment remplir la grille d'évaluation ?", "J-REC-42"], ["c'est quoi le kit de préparation d'entretien ?", "J-REC-43"],
  ["comment proposer des créneaux d'entretien au candidat ?", "J-REC-44"], ["comment l'offre de contrat est contrôlée avant l'envoi ?", "J-REC-45"],
  ["comment faire signer le contrat au candidat ?", "J-REC-46"], ["que faut-il renseigner pour un cdd ?", "J-REC-48"],
  ["comment recommander quelqu'un pour un poste ?", "J-REC-49"], ["comment fonctionne la cooptation ?", "J-REC-49"],
  ["pourquoi une candidature est marquée en retard ?", "J-REC-51"],
  ["je veux créer une grille d'entretien", "J-REC-70"], ["comment faire un modèle de grille d'évaluation ?", "J-REC-70"],
  ["comment diffuser mon offre sur linkedin ?", "J-REC-80"], ["où choisir les canaux de diffusion ?", "J-REC-80"],
  ["comment trier les nouvelles candidatures vite ?", "J-REC-81"], ["trier les candidats présélectionnés", "J-REC-81"],
  ["quels mails part-il automatiquement au candidat ?", "J-REC-82"],
  ["comment dupliquer une offre ?", "J-REC-84"], ["comment rouvrir une offre pourvue ?", "J-REC-84"],
  ["comment mettre une offre en pause ?", "J-REC-85"], ["comment clôturer une offre ?", "J-REC-85"],
  ["comment ajouter une étape d'entretien au kanban d'une offre ?", "J-REC-86"], ["parcours d'entretien selon le type de contrat", "J-REC-86"],
  ["comment supprimer un poste de référence ?", "J-REC-87"], ["j'ai recruté Elsa, je veux l'intégrer", "J-REC-88"], ["comment embaucher le candidat retenu ?", "J-REC-88"],
  ["combien de temps on garde les cv des candidats ?", "J-REC-89"],
];
const ONB: Cas[] = [
  ["quelles sont les phases de l'onboarding ?", "J-ONB-01"], ["comment se déroule l'intégration d'un nouveau ?", "J-ONB-01"],
  ["comment sont calculées les échéances de l'onboarding ?", "J-ONB-02"], ["que veut dire en retard sur une tâche d'arrivée ?", "J-ONB-03"],
  ["où voir le suivi à 30 60 et 90 jours ?", "J-ONB-04"], ["qui répond au questionnaire d'intégration ?", "J-ONB-05"],
  ["c'est quoi la vigilance d'intégration ?", "J-ONB-07"], ["comment la recrue accède à son espace avant l'arrivée ?", "J-ONB-08"],
  ["que fait la recrue dans mon arrivée ?", "J-ONB-09"], ["c'est quoi la dpae ?", "J-ONB-10"], ["où cocher dpae effectuée ?", "J-ONB-10"],
  ["comment choisir le parrain d'une recrue ?", "J-ONB-11"], ["comment attribuer un buddy à un nouvel arrivant ?", "J-ONB-11"],
  ["qui coche la checklist matériel ?", "J-ONB-13"], ["comment commander le matériel d'un nouvel arrivant ?", "J-ONB-13"],
  ["quels documents d'accueil puis-je générer ?", "J-ONB-14"], ["comment générer la lettre d'accueil ?", "J-ONB-14"],
  ["comment ouvrir un dossier de départ ?", "J-OFF-01"], ["je dois offboarder quelqu'un", "J-OFF-10"], ["un collaborateur démissionne, comment faire ?", "J-OFF-10"],
  ["comment gérer la démission d'un salarié ?", "J-OFF-10"], ["quelqu'un quitte l'entreprise, que dois-je faire ?", "J-OFF-10"],
  ["que contient la checklist de départ ?", "J-OFF-02"], ["comment clôturer un dossier de départ ?", "J-OFF-02"], ["comment récupérer le matériel d'un salarié qui part ?", "J-OFF-02"],
  ["pourquoi un dossier de départ s'est ouvert tout seul ?", "J-OFF-03"], ["comment est calculé le préavis ?", "J-OFF-04"], ["quel préavis pour une démission ?", "J-OFF-04"],
  ["quels documents de sortie puis-je générer ?", "J-OFF-05"], ["qu'est-ce que le solde de tout compte ?", "J-OFF-05"], ["comment faire le certificat de travail ?", "J-OFF-05"],
  ["comment organiser l'entretien de départ ?", "J-OFF-11"], ["comment organiser le jour 1 d'une recrue ?", "J-OFF-11"],
];
function code(q: string): { c: string | null; precision: string[] } {
  const r = comprendre(q, "RH_ADMIN", "rh");
  if (!r) return { c: null, precision: [] };
  if (r.type === "fiche") return { c: r.fiche.code, precision: [] };
  if (r.type === "precision") return { c: null, precision: r.choix.map((f) => f.code) };
  return { c: r.type === "intention" ? `INTENTION:${r.intention.code}` : r.type, precision: [] };
}
function mesure(cas: Cas[]) {
  const echecs: string[] = [];
  let ok = 0, partiel = 0;
  for (const [q, att] of cas) {
    const { c, precision } = code(q);
    if (c === att) ok++;
    else if (precision.includes(att)) { partiel++; echecs.push(`PRECISION ${q} -> ${precision.join(" | ")} (attendu ${att})`); }
    else echecs.push(`KO ${q} -> ${c} (attendu ${att})`);
  }
  return { ok, partiel, total: cas.length, taux: ok / cas.length, echecs };
}
describe("Jules expert : taux de compréhension (D-660)", () => {
  for (const [nom, cas] of [["Recrutement", REC], ["Onboarding / Offboarding", ONB]] as const) {
    it(`${nom} : plus de 90 % de bonnes fiches`, () => {
      const m = mesure(cas);
      console.log(`${nom}: ${m.ok}/${m.total} (${(m.taux * 100).toFixed(0)} %), précisions correctes ${m.partiel}\n${m.echecs.join("\n")}`);
      expect(m.taux).toBeGreaterThan(0.9);
    });
  }
});
