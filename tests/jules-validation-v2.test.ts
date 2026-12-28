// @vitest-environment node
/** Jeu de validation V2 (D-660) : phrases écrites avant tout réglage du moteur sur V1, JAMAIS utilisées pour régler formulations ni synonymes. Seuls les taux sont lus ; les échecs ne sont pas copiés dans le moteur. */
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { comprendre, parContenu } from "@/lib/assistant/moteur";
type Cas = [string, string];
export const V2: Cas[] = [
  ["je souhaite ouvrir un poste pour un comptable", "FICHE_01"], ["comment mettre en ligne l'annonce que j'ai rédigée ?", "J-REC-02"], ["à quoi servent les différentes étapes du pipeline ?", "J-REC-04"],
  ["un candidat m'a envoyé son cv par courrier, comment l'enregistrer ?", "J-REC-05"], ["où lire le curriculum vitae d'un candidat ?", "J-REC-06"], ["comment écarter une personne qui n'a pas le niveau ?", "J-REC-07"],
  ["je dois convoquer un candidat pour un échange", "J-REC-08"], ["comment laisser mon avis sur la personne rencontrée ?", "J-REC-09"], ["où est l'agenda de mes rencontres avec les candidats ?", "J-REC-10"],
  ["je n'arrive pas à faire passer la carte en intégré", "J-REC-11"], ["une fois la recrue validée, que devient-elle dans l'outil ?", "J-REC-14"], ["comment conserver un talent pour plus tard ?", "J-REC-15"],
  ["je suis salarié, comment me porter candidat sur un poste ouvert ?", "J-REC-16"], ["où sont listées les annonces actuellement publiées ?", "J-REC-17"], ["comment retrouver rapidement un candidat grâce à son nom ?", "J-REC-19"],
  ["je veux des indicateurs sur la performance de mon recrutement", "J-REC-20"], ["pourquoi mon annonce n'est pas affichée ?", "J-REC-21"], ["comment assigner un responsable à ma offre ?", "J-REC-22"],
  ["comment mettre fin à une offre qui n'est plus utile ?", "J-REC-23"], ["où je retrouve les annonces de mon service ?", "J-REC-24"], ["je souhaite qu'on embauche quelqu'un dans mon équipe, comment demander ?", "J-REC-25"],
  ["quel est le statut de ma requête de recrutement ?", "J-REC-26"], ["un manager me demande de recruter, comment lui répondre ?", "J-REC-27"], ["comment marquer une tâche d'accueil comme faite ?", "J-REC-29"],
  ["où je vois la progression de l'accueil d'une personne ?", "J-REC-30"], ["jusqu'à quand dure l'essai de la nouvelle recrue ?", "J-REC-31"], ["la date de début a changé, comment la modifier ?", "J-REC-32"],
  ["comment ouvrir un compte à la personne qui nous rejoint ?", "J-REC-33"], ["la nouvelle n'a pas eu son mail de connexion", "J-REC-34"], ["le candidat n'a pas encore répondu à ma proposition, que faire ?", "J-REC-36"],
  ["comment est obtenu le pourcentage affiché sur la carte ?", "J-REC-37"], ["l'outil lit-il les cv tout seul ?", "J-REC-38"], ["comment exiger une compétence obligatoire dans une offre ?", "J-REC-39"],
  ["comment marquer un profil comme coup de cœur ?", "J-REC-40"], ["quels courriels le candidat reçoit-il sans que j'intervienne ?", "J-REC-41"], ["où est la grille pour noter un candidat ?", "J-REC-42"],
  ["comment bien se préparer avant de rencontrer un candidat ?", "J-REC-43"], ["comment laisser le candidat choisir une date pour son entretien ?", "J-REC-44"], ["quelle validation est nécessaire avant d'envoyer la proposition au candidat ?", "J-REC-45"],
  ["comment un candidat accepte-t-il l'offre de contrat ?", "J-REC-46"], ["que renseigner pour un remplacement en contrat court ?", "J-REC-48"], ["un collègue connaît quelqu'un pour le poste, comment le suggérer ?", "J-REC-49"],
  ["pourquoi une candidature est marquée comme urgente ?", "J-REC-51"], ["comment construire une trame d'évaluation pour mes entretiens ?", "J-REC-70"], ["comment partager mon offre sur les réseaux ?", "J-REC-80"],
  ["comment traiter toutes les nouvelles candidatures d'un coup ?", "J-REC-81"], ["je veux repartir d'une offre existante pour en créer une autre", "J-REC-84"], ["comment arrêter momentanément le recrutement sur une offre ?", "J-REC-85"],
  ["peut-on enchaîner un entretien rh puis un entretien avec le manager ?", "J-REC-86"], ["comment retirer un intitulé de la bibliothèque de postes ?", "J-REC-87"], ["le candidat a accepté, comment l'ajouter aux effectifs ?", "J-REC-88"],
  ["pendant combien de temps garde-t-on les dossiers des candidats ?", "J-REC-89"],
  ["comment bien accueillir un nouvel embauché ?", "J-ONB-01"], ["comment est fixée la date limite des tâches d'accueil ?", "J-ONB-02"], ["pourquoi une tâche d'accueil s'affiche en rouge ?", "J-ONB-03"],
  ["comment faire le point avec une recrue après un mois ?", "J-ONB-04"], ["à qui est envoyé le questionnaire sur l'accueil ?", "J-ONB-05"], ["où dois-je répondre au questionnaire de fin de période d'essai ?", "J-ONB-06"],
  ["comment repérer un nouvel arrivant en difficulté ?", "J-ONB-07"], ["que peut consulter la recrue avant son arrivée ?", "J-ONB-08"], ["où je vois mon programme d'arrivée ?", "J-ONB-09"],
  ["qu'est-ce que la déclaration d'embauche obligatoire ?", "J-ONB-10"], ["comment nommer un tuteur pour l'arrivant ?", "J-ONB-11"], ["je suis le référent d'un nouvel arrivant, qu'est-ce que je dois faire ?", "J-ONB-12"],
  ["qui fournit le téléphone et le poste informatique à l'arrivant ?", "J-ONB-13"], ["comment générer les documents d'arrivée de la recrue ?", "J-ONB-14"],
  ["un salarié m'a remis sa démission, comment procéder ?", "J-OFF-10"], ["comment ouvrir un dossier de départ pour un collaborateur ?", "J-OFF-01"], ["quelles tâches faut-il faire quand quelqu'un quitte la société ?", "J-OFF-02"],
  ["pourquoi un dossier de départ a été créé sans que je le demande ?", "J-OFF-03"], ["comment est déterminé le préavis d'un salarié qui part ?", "J-OFF-04"], ["quels documents remettre à un salarié à son départ ?", "J-OFF-05"],
  ["comment préparer le dernier jour d'un collaborateur ?", "J-OFF-11"], ["on me demande de gérer la sortie d'un employé", "J-OFF-10"],
  ["je cherche à diffuser mon annonce sur un site d'emploi", "J-REC-80"], ["le contrat est signé, comment finaliser l'embauche ?", "J-REC-88"], ["où trouver les candidats que j'ai gardés pour plus tard ?", "J-REC-15"],
  ["comment savoir si mon offre est visible par les employés ?", "J-REC-21"], ["comment demander à un candidat de compléter son dossier ?", "J-REC-05"], ["comment retrouver une offre fermée ?", "J-REC-17"],
  ["comment fixer un deuxième entretien avec le même candidat ?", "J-REC-86"], ["comment rattacher un manager recruteur à mon annonce ?", "J-REC-22"], ["comment dupliquer une annonce existante ?", "J-REC-84"],
];
describe("Validation V2 (D-660)", () => {
  it("mesure", () => {
    let ok = 0, acc = 0; const notes: string[] = [];
    const parModule = { REC: [0, 0], ONB: [0, 0], OFF: [0, 0] } as Record<string, number[]>;
    for (const [q, att] of V2) {
      const r = comprendre(q, "RH_ADMIN", "rh") ?? parContenu(q, "RH_ADMIN", "rh");
      const c = r?.type === "fiche" ? r.fiche.code : r?.type === "intention" ? `INTENTION:${r.intention.code}` : r?.type ?? null;
      const mod = att.startsWith("J-ONB") ? "ONB" : att.startsWith("J-OFF") ? "OFF" : "REC";
      parModule[mod][1]++;
      if (c === att) { ok++; parModule[mod][0]++; } else if (r?.type === "precision" && r.choix.some((f) => f.code === att)) acc++; else notes.push(`KO ${q} -> ${c} (attendu ${att})`);
    }
    writeFileSync(process.env.MESURE_SORTIE_V2 ?? "/tmp/mesure-v2.txt", `V2 ${ok}/${V2.length} directs (${((ok / V2.length) * 100).toFixed(0)} %), précisions correctes ${acc}, acceptable ${(((ok + acc) / V2.length) * 100).toFixed(0)} %\nparModule ${JSON.stringify(parModule)}\n${notes.join("\n")}`);
    expect(true).toBe(true);
  });
});
