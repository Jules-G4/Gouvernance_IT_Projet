// @vitest-environment node
/** Jeu de validation V1 (D-660) : phrases jamais vues par le moteur au moment de l'écriture. Sert de mesure ; les échecs servent ensuite à élargir formulations et synonymes. */
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { comprendre, parContenu } from "@/lib/assistant/moteur";
type Cas = [string, string];
export const V1: Cas[] = [
  ["j'aimerais créer une offre pour recruter un développeur", "FICHE_01"], ["comment faire passer une annonce sur le site ?", "J-REC-02"], ["je veux voir mes candidats sous forme de colonnes", "J-REC-04"],
  ["comment ajouter quelqu'un qui a postulé par téléphone ?", "J-REC-05"], ["comment accéder au cv d'un postulant ?", "J-REC-06"], ["il faut que je dise non à un candidat", "J-REC-07"],
  ["je cherche à organiser un rendez-vous avec un candidat", "J-REC-08"], ["où je donne mon ressenti sur un candidat que j'ai vu ?", "J-REC-09"], ["je veux voir quand j'ai des entretiens de recrutement", "J-REC-10"],
  ["j'arrive pas à passer un candidat en recruté", "J-REC-11"], ["qu'est-ce qui se passe une fois que le candidat est embauché ?", "J-REC-14"], ["comment mettre de côté un profil intéressant ?", "J-REC-15"],
  ["je voudrais candidater à un poste de ma société", "J-REC-16"], ["où je vois les annonces qui sont en ligne ?", "J-REC-17"], ["comment chercher un candidat précis ?", "J-REC-19"],
  ["je veux des chiffres sur mes recrutements", "J-REC-20"], ["mon annonce a disparu de la liste", "J-REC-21"], ["comment donner un manager à mon offre ?", "J-REC-22"],
  ["je veux arrêter une offre", "J-REC-23"], ["où trouver les offres que je dois suivre ?", "J-REC-24"], ["mon équipe a besoin d'un nouveau collègue, que faire ?", "J-REC-25"],
  ["comment savoir si ma demande de poste est acceptée ?", "J-REC-26"], ["comment répondre à un manager qui veut embaucher ?", "J-REC-27"], ["comment valider les tâches de la recrue ?", "J-REC-29"],
  ["comment sait-on où en est l'intégration d'une personne ?", "J-REC-30"], ["à quelle date se termine l'essai d'un nouveau ?", "J-REC-31"], ["le nouveau commence plus tard que prévu, que faire ?", "J-REC-32"],
  ["comment donner un accès au nouveau collaborateur ?", "J-REC-33"], ["le nouveau n'a rien reçu pour se connecter", "J-REC-34"], ["j'ai transmis l'offre au candidat, et maintenant ?", "J-REC-36"],
  ["c'est quoi ce chiffre en pourcentage sur chaque candidat ?", "J-REC-37"], ["le cv est lu automatiquement ?", "J-REC-38"], ["à quoi sert un critère indispensable ?", "J-REC-39"],
  ["comment mettre un candidat de côté comme préféré ?", "J-REC-40"], ["le candidat est-il averti par mail ?", "J-REC-41"], ["où saisir mon évaluation du candidat ?", "J-REC-42"],
  ["comment préparer mon entretien avec le candidat ?", "J-REC-43"], ["comment le candidat choisit son horaire ?", "J-REC-44"], ["qui doit valider avant que le contrat parte ?", "J-REC-45"],
  ["comment le candidat signe son contrat ?", "J-REC-46"], ["quelles infos pour une offre en contrat à durée déterminée ?", "J-REC-48"], ["comment proposer le profil d'un copain ?", "J-REC-49"],
  ["pourquoi cette candidature est en rouge ?", "J-REC-51"], ["je veux fabriquer une grille pour mes entretiens", "J-REC-70"], ["où mettre mon offre sur linkedin ?", "J-REC-80"],
  ["comment passer vite en revue les nouveaux ?", "J-REC-81"], ["comment refaire une offre déjà publiée ?", "J-REC-84"], ["je ne veux plus recevoir de candidatures temporairement", "J-REC-85"],
  ["comment faire plusieurs entretiens successifs pour une offre ?", "J-REC-86"], ["comment effacer un poste de la liste des postes types ?", "J-REC-87"], ["la personne a dit oui, je fais quoi ?", "J-REC-88"],
  ["combien de temps on stocke les candidatures ?", "J-REC-89"], ["je veux créer un questionnaire d'entretien", "J-REC-70"], ["comment augmenter la visibilité de mon offre ?", "J-REC-80"],
  ["comment accueillir quelqu'un qui arrive ?", "J-ONB-01"], ["pourquoi telle tâche d'arrivée a cette date limite ?", "J-ONB-02"], ["que veut dire retard sur une tâche d'accueil ?", "J-ONB-03"],
  ["comment suivre un nouveau après trois mois ?", "J-ONB-04"], ["qui remplit le questionnaire de satisfaction du nouveau ?", "J-ONB-05"], ["où je réponds à l'enquête sur mon arrivée ?", "J-ONB-06"],
  ["une recrue se sent mal intégrée, comment le voir ?", "J-ONB-07"], ["que voit le futur salarié avant son premier jour ?", "J-ONB-08"], ["que contient la page de ma première semaine ?", "J-ONB-09"],
  ["à quoi sert la déclaration préalable à l'embauche ?", "J-ONB-10"], ["comment mettre un référent pour la recrue ?", "J-ONB-11"], ["on m'a désigné pour accompagner un nouveau, que dois-je faire ?", "J-ONB-12"],
  ["qui prépare l'ordinateur et les accès du nouveau ?", "J-ONB-13"], ["quels papiers générer pour l'arrivée ?", "J-ONB-14"],
  ["un collaborateur annonce son départ, que faire ?", "J-OFF-10"], ["comment lancer une procédure de départ ?", "J-OFF-01"], ["quelles tâches avant le départ d'un salarié ?", "J-OFF-02"],
  ["pourquoi un dossier de départ est apparu seul ?", "J-OFF-03"], ["quel délai de préavis pour un départ ?", "J-OFF-04"], ["quels papiers donner à la sortie d'un salarié ?", "J-OFF-05"],
  ["mon alternant termine son contrat, que faire ?", "J-OFF-03"], ["comment faire l'offboarding ?", "J-OFF-10"], ["je dois gérer une fin de contrat", "J-OFF-10"],
  ["comment faire pour qu'un candidat soit prévenu de son refus ?", "J-REC-41"], ["comment savoir si le candidat a lu mon mail ?", "J-REC-41"],
];
describe("Validation V1 (D-660)", () => {
  it("mesure", () => {
    let ok = 0, acc = 0; const notes: string[] = [];
    for (const [q, att] of V1) {
      const r = comprendre(q, "RH_ADMIN", "rh") ?? parContenu(q, "RH_ADMIN", "rh");
      const c = r?.type === "fiche" ? r.fiche.code : r?.type === "intention" ? `INTENTION:${r.intention.code}` : r?.type ?? null;
      if (c === att) ok++; else if (r?.type === "precision" && r.choix.some((f) => f.code === att)) acc++; else notes.push(`KO ${q} -> ${c} (attendu ${att})`);
    }
    writeFileSync(process.env.MESURE_SORTIE ?? "/tmp/mesure-v1.txt", `V1 ${ok}/${V1.length} directs (${((ok / V1.length) * 100).toFixed(0)} %), précisions correctes ${acc}, acceptable ${(((ok + acc) / V1.length) * 100).toFixed(0)} %\n${notes.join("\n")}`);
    expect(true).toBe(true);
  });
});
