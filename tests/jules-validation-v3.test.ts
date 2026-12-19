// @vitest-environment node
/** Jeu de validation V3 (D-660) : phrases écrites écrites après la recherche par contenu et les mots-clés ; la première mesure de ce jeu est le chiffre honnête rendu à l'équipe. Les échecs servent ensuite à corriger des mécanismes généraux, pas à copier des phrases. */
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { comprendre, parContenu } from "@/lib/assistant/moteur";
type Cas = [string, string];
export const V3: Cas[] = [
  ["comment je fais une nouvelle annonce pour un poste de commercial", "FICHE_01"], ["mon offre est prête, je la lance quand ?", "J-REC-02"], ["c'est quoi la différence entre présélectionné et entretien dans le tableau", "J-REC-04"],
  ["un candidat spontané m'a appelé, je le rentre où ?", "J-REC-05"], ["je veux lire le cv de la personne qui a postulé", "J-REC-06"], ["ce candidat ne correspond pas, je le sors du processus comment", "J-REC-07"],
  ["je dois fixer un rdv avec un postulant pour mardi", "J-REC-08"], ["après l'entretien comment j'écris mon appréciation", "J-REC-09"], ["je veux voir tous mes rendez-vous de recrutement de la semaine", "J-REC-10"],
  ["le bouton pour intégrer est grisé, pourquoi", "J-REC-11"], ["quand j'intègre quelqu'un il se passe quoi derrière", "J-REC-14"], ["je veux garder le cv de ce profil pour plus tard", "J-REC-15"],
  ["en tant que salarié je peux postuler à une annonce de ma boite ?", "J-REC-16"], ["liste des annonces en ligne", "J-REC-17"], ["je cherche madame dupont parmi les candidats d'une offre", "J-REC-19"],
  ["combien de temps met-on en moyenne à recruter", "J-REC-20"], ["je ne retrouve plus mon annonce, elle est cachée ?", "J-REC-21"], ["comment ajouter un responsable sur mon annonce", "J-REC-22"],
  ["on n'a plus besoin de ce poste, comment fermer l'annonce", "J-REC-23"], ["où sont les annonces de mon équipe ?", "J-REC-24"], ["je manque de monde dans mon service, comment demander un renfort", "J-REC-25"],
  ["ma demande d'embauche est-elle validée ?", "J-REC-26"], ["un chef de service veut recruter, comment je traite sa demande", "J-REC-27"], ["la recrue a fini sa tâche, comment je la coche", "J-REC-29"],
  ["comment est calculé le pourcentage d'avancement d'une recrue", "J-REC-30"], ["jusqu'à quelle date court la période d'essai", "J-REC-31"], ["son arrivée est repoussée, je change la date où", "J-REC-32"],
  ["comment créer l'accès informatique de la personne embauchée", "J-REC-33"], ["la personne embauchée dit qu'elle n'a pas reçu l'email", "J-REC-34"], ["j'ai envoyé la proposition de contrat, j'attends quoi", "J-REC-36"],
  ["d'où vient le pourcentage sur la carte du candidat", "J-REC-37"], ["est-ce que les cv sont analysés par l'application", "J-REC-38"], ["je veux imposer une condition obligatoire dans l'offre", "J-REC-39"],
  ["comment épingler un bon candidat", "J-REC-40"], ["quels mails partent tout seuls vers le candidat", "J-REC-41"], ["où je remplis la grille de notation du candidat", "J-REC-42"],
  ["avant de recevoir un candidat, y a-t-il un guide de préparation", "J-REC-43"], ["comment le candidat réserve-t-il son rendez-vous", "J-REC-44"], ["qui approuve le contrat avant qu'il soit envoyé", "J-REC-45"],
  ["comment faire signer le contrat à la personne retenue", "J-REC-46"], ["quels champs pour un contrat à durée limitée", "J-REC-48"], ["je veux parrainer une amie pour un poste vacant", "J-REC-49"],
  ["pourquoi cette candidature clignote en rouge", "J-REC-51"], ["comment bâtir un modèle de grille pour évaluer les candidats", "J-REC-70"], ["je veux mettre mon annonce sur linkedin et indeed", "J-REC-80"],
  ["comment faire le tri des nouveaux dossiers rapidement", "J-REC-81"], ["je veux republier la même offre qu'il y a six mois", "J-REC-84"], ["je suspends le recrutement pendant les vacances, comment", "J-REC-85"],
  ["comment prévoir deux entretiens avec des interlocuteurs différents", "J-REC-86"], ["comment enlever un poste de la liste des fiches de poste", "J-REC-87"], ["il a accepté notre proposition, et maintenant je fais quoi", "J-REC-88"],
  ["au bout de combien de temps les dossiers de candidats sont supprimés", "J-REC-89"],
  ["que doit-on faire pour bien accueillir un nouveau", "J-ONB-01"], ["comment sont décidées les dates des tâches de l'arrivée", "J-ONB-02"], ["pourquoi cette tâche d'accueil est en rouge", "J-ONB-03"],
  ["je veux faire un point avec le nouveau après quelques semaines", "J-ONB-04"], ["qui doit répondre à l'enquête de satisfaction", "J-ONB-05"], ["où est le formulaire que je dois remplir pour mon arrivée", "J-ONB-06"],
  ["comment savoir si une recrue va mal", "J-ONB-07"], ["que peut voir quelqu'un qui n'est pas encore arrivé", "J-ONB-08"], ["où est mon planning de la première semaine", "J-ONB-09"],
  ["c'est quoi la dpae exactement", "J-ONB-10"], ["comment je désigne un accompagnateur pour le nouveau", "J-ONB-11"], ["je viens d'être nommé tuteur, par où je commence", "J-ONB-12"],
  ["qui s'occupe de commander le pc de la recrue", "J-ONB-13"], ["quels documents je peux sortir pour l'arrivée de quelqu'un", "J-ONB-14"],
  ["un employé nous quitte, quelles sont les étapes", "J-OFF-10"], ["je veux ouvrir le dossier de sortie d'un collaborateur", "J-OFF-01"], ["que faut-il récupérer quand quelqu'un part", "J-OFF-02"],
  ["pourquoi y a-t-il un départ que je n'ai pas créé", "J-OFF-03"], ["comment on détermine la durée du préavis", "J-OFF-04"], ["quels papiers remet-on à quelqu'un qui part", "J-OFF-05"],
  ["comment bien finir la dernière journée d'un salarié", "J-OFF-11"], ["quelqu'un a démissionné ce matin, je fais quoi", "J-OFF-10"],
  ["je veux ouvrir un poste", "FICHE_01"], ["ou je crée une annonce", "FICHE_01"], ["comment bouger un candidat vers l'étape d'après", "FICHE_13"],
  ["jeveux voir lonboarding de la nouvelle", "FICHE_21"], ["commen je refuse un candidat", "J-REC-07"], ["planifié un entretien avec un candida", "J-REC-08"],
  ["mettre une annonce en ligne svp", "J-REC-02"], ["comment je note mon candidat", "J-REC-09"], ["tuto pour intégrer un candidat", "J-REC-88"],
  ["le candidat a-t-il reçu un message de confirmation de son entretien", "J-REC-41"], ["peut-on voir combien de candidats ont postulé par canal", "J-REC-20"],
  ["la période d'essai du nouveau finit quand", "J-REC-31"], ["je dois dire à un candidat qu'il est refusé, comment", "J-REC-07"], ["comment trier mes candidats de la semaine", "J-REC-81"],
  ["quels sont les tâches à faire pour un départ à la retraite", "J-OFF-02"], ["comment sait-on qu'une recrue est bien intégrée", "J-ONB-07"], ["comment accéder à mon espace avant mon premier jour", "J-ONB-08"],
  ["où mettre l'adresse de l'entretien", "J-REC-08"], ["comment faire un deuxième tour d'entretien", "J-REC-86"],
];
describe("Validation V3 (D-660)", () => {
  it("mesure", () => {
    let ok = 0, acc = 0; const notes: string[] = [];
    const parModule = { REC: [0, 0], ONB: [0, 0], OFF: [0, 0] } as Record<string, number[]>;
    for (const [q, att] of V3) {
      const r = comprendre(q, "RH_ADMIN", "rh") ?? parContenu(q, "RH_ADMIN", "rh");
      const c = r?.type === "fiche" ? r.fiche.code : r?.type === "intention" ? `INTENTION:${r.intention.code}` : r?.type ?? null;
      const mod = att.startsWith("J-ONB") ? "ONB" : att.startsWith("J-OFF") ? "OFF" : "REC";
      parModule[mod][1]++;
      if (c === att) { ok++; parModule[mod][0]++; } else if (r?.type === "precision" && r.choix.some((f) => f.code === att)) acc++; else notes.push(`KO ${q} -> ${c} (attendu ${att})`);
    }
    writeFileSync(process.env.MESURE_SORTIE_V3 ?? "/tmp/mesure-v3.txt", `V3 ${ok}/${V3.length} directs (${((ok / V3.length) * 100).toFixed(0)} %), précisions correctes ${acc}, acceptable ${(((ok + acc) / V3.length) * 100).toFixed(0)} %\nparModule ${JSON.stringify(parModule)}\n${notes.join("\n")}`);
    expect(true).toBe(true);
  });
});
