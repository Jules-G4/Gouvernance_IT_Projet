// @vitest-environment node
/**
 * Jules expert (D-660) : mesure INDÉPENDANTE, écrite APRÈS le réglage des formulations (aucune de ces phrases n'a servi à le régler).
 * Elle donne le taux réaliste de compréhension sur des tournures nouvelles ; une précision à deux choix cliquables qui contient la bonne fiche compte « acceptable ».
 */
import { describe, expect, it } from "vitest";
import { comprendre } from "@/lib/assistant/moteur";

type Cas = [string, string];
const CAS: Cas[] = [
  ["Je veux ajouter une nouvelle annonce pour un poste de comptable", "FICHE_01"], ["comment ouvrir un recrutement ?", "FICHE_01"], ["publier un poste vacant", "FICHE_01"],
  ["mon annonce est prête, comment je la diffuse ?", "J-REC-02"], ["comment passer mon offre de brouillon à publiée ?", "J-REC-02"],
  ["comment fonctionne le tableau des candidatures ?", "J-REC-04"], ["à quoi correspond la colonne offre envoyée ?", "J-REC-04"],
  ["comment je saisis un candidat ?", "J-REC-05"], ["enregistrer manuellement une candidature", "J-REC-05"],
  ["où je retrouve le dossier complet d'un candidat ?", "J-REC-06"],
  ["comment je refuse une candidature ?", "J-REC-07"], ["comment écarter un candidat qui ne convient pas ?", "J-REC-07"],
  ["je veux fixer un entretien pour un candidat", "J-REC-08"], ["comment planifier un entretien ?", "J-REC-08"],
  ["comment je note un candidat après l'entretien ?", "J-REC-09"],
  ["je veux voir le calendrier des entretiens", "J-REC-10"],
  ["pourquoi je ne peux pas intégrer ce candidat ?", "J-REC-11"],
  ["comment sauvegarder un candidat dans le vivier ?", "J-REC-15"], ["je veux garder ce candidat pour une prochaine offre", "J-REC-15"],
  ["comment faire pour postuler en interne ?", "J-REC-16"],
  ["voir les statistiques du recrutement", "J-REC-20"], ["quels sont les indicateurs de recrutement ?", "J-REC-20"],
  ["pourquoi une offre n'est pas visible ?", "J-REC-21"],
  ["comment supprimer une offre ?", "J-REC-23"],
  ["comment demander l'ouverture d'un poste pour mon équipe ?", "J-REC-25"],
  ["où en est la demande de recrutement que j'ai faite ?", "J-REC-26"],
  ["comment cocher les tâches d'onboarding ?", "J-REC-29"],
  ["comment connaître la date de fin de la période d'essai ?", "J-REC-31"],
  ["comment corriger la date d'arrivée d'une recrue ?", "J-REC-32"],
  ["comment créer le compte d'un nouvel embauché ?", "J-REC-33"],
  ["la recrue n'a pas reçu son lien d'activation, que faire ?", "J-REC-34"],
  ["comment est calculé le pourcentage de correspondance ?", "J-REC-37"],
  ["comment l'application analyse les cv ?", "J-REC-38"],
  ["comment marquer un candidat en favori ?", "J-REC-40"],
  ["qu'est-ce que le kit de préparation d'entretien ?", "J-REC-43"],
  ["comment faire signer l'offre au candidat ?", "J-REC-46"],
  ["comment recommander un ami pour un poste ?", "J-REC-49"],
  ["je veux créer un modèle de grille d'entretien", "J-REC-70"],
  ["comment publier mon offre sur linkedin ?", "J-REC-80"], ["quels sont les canaux de diffusion possibles ?", "J-REC-80"],
  ["comment trier mes nouvelles candidatures ?", "J-REC-81"],
  ["comment copier une offre existante ?", "J-REC-84"], ["comment rouvrir une offre annulée ?", "J-REC-84"],
  ["peut-on suspendre une offre ?", "J-REC-85"],
  ["comment ajouter une étape au parcours d'entretien ?", "J-REC-86"],
  ["comment embaucher un candidat ?", "J-REC-88"], ["le candidat a accepté, comment l'intégrer ?", "J-REC-88"],
  // onboarding / offboarding
  ["comment se passe l'onboarding ?", "J-ONB-01"], ["comment sont calculées les dates limites des tâches d'arrivée ?", "J-ONB-02"],
  ["que signifie le badge en retard sur une tâche d'arrivée ?", "J-ONB-03"], ["où voir le suivi d'une recrue à 30 jours ?", "J-ONB-04"],
  ["qu'est-ce que la dpae ?", "J-ONB-10"], ["comment désigner un parrain pour une recrue ?", "J-ONB-11"],
  ["je suis le parrain d'une recrue, que dois-je faire ?", "J-ONB-12"], ["qui s'occupe du matériel d'une recrue ?", "J-ONB-13"],
  ["comment faire la lettre d'accueil ?", "J-ONB-14"], ["comment gérer un départ à la retraite ?", "J-OFF-10"],
  ["un salarié s'en va, comment je fais ?", "J-OFF-10"], ["je dois faire l'offboarding de quelqu'un", "J-OFF-10"],
  ["comment fermer un dossier de départ ?", "J-OFF-02"], ["comment calculer le préavis d'un salarié ?", "J-OFF-04"],
  ["quels documents donner à un salarié qui quitte l'entreprise ?", "J-OFF-05"],
];
describe("Jules expert : mesure indépendante (D-660)", () => {
  it("taux de compréhension sur des tournures nouvelles", () => {
    let ok = 0, acc = 0; const rates: string[] = [];
    for (const [q, att] of CAS) {
      const r = comprendre(q, "RH_ADMIN", "rh");
      const c = r?.type === "fiche" ? r.fiche.code : r?.type === "intention" ? `INTENTION:${r.intention.code}` : r?.type ?? null;
      if (c === att) ok++;
      else if (r?.type === "precision" && r.choix.some((f) => f.code === att)) { acc++; rates.push(`PRECISION ${q}`); }
      else rates.push(`KO ${q} -> ${c} (attendu ${att})`);
    }
    console.log(`MESURE ${ok}/${CAS.length} directs (${((ok / CAS.length) * 100).toFixed(0)} %), ${acc} précisions correctes, acceptable ${(((ok + acc) / CAS.length) * 100).toFixed(0)} %\n${rates.join("\n")}`);
    expect((ok + acc) / CAS.length).toBeGreaterThan(0.7);
  });
});
