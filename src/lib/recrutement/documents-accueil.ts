/**
 * D-402 (RG-ONB-DOC-01, S-OFF-02) : documents d'accueil pré-remplis à télécharger et signer (PDF A4 d'une page, noir et blanc, texte réel), pendant des documents de sortie.
 * Lettre d'accueil (tous les dossiers) et avenant de mobilité (candidat interne seulement). Le contrat de travail lui-même reste l'offre de contrat (D-281) :
 * ce SIRH ne génère pas de contrat. Rémunération, lieu et horaires ne sont pas connus du SIRH : zones à compléter à la main. À faire valider par le juridique.
 * Jamais d'e-mail, de téléphone, de salaire ni de date de naissance.
 */
import { dateFr, FICTIF_BANDEAU } from "./regles";
import { assembler, couper, libelleEssai, Page } from "./pdf";
import type { OnboardingVue } from "./onboarding";

export type TypeDocumentAccueil = "lettre_accueil" | "avenant_mobilite";
export interface DocumentAccueil { type: TypeDocumentAccueil; libelle: string; aide: string }

export const estTypeDocumentAccueil = (v: unknown): v is TypeDocumentAccueil => v === "lettre_accueil" || v === "avenant_mobilite";
export function documentsAccueil(interne: boolean): DocumentAccueil[] {
  const l: DocumentAccueil[] = [{ type: "lettre_accueil", libelle: "Lettre d'accueil", aide: "Poste, service, manager, date d'arrivée et période d'essai ; lieu et horaires à compléter." }];
  if (interne) l.push({ type: "avenant_mobilite", libelle: "Avenant de mobilité interne", aide: "Nouveau poste, service, manager et date d'effet ; rémunération à compléter." });
  return l;
}

export function genererDocumentAccueil(type: TypeDocumentAccueil, f: OnboardingVue, edite: Date, entreprise = "Entreprise fictive (projet SIRH M2)"): Uint8Array {
  const p = new Page();
  let y = 800;
  const titre = type === "lettre_accueil" ? "Lettre d'accueil" : "Avenant au contrat de travail (mobilité interne)";
  p.texte(40, y, entreprise, 11, true);
  p.texte(40, (y -= 24), titre, 17, true);
  p.texte(40, (y -= 16), FICTIF_BANDEAU, 10, true);
  p.texte(40, (y -= 13), `Édité le ${dateFr(edite.toISOString().slice(0, 10))}`, 9);
  p.ligne(40, (y -= 10), 555, y, 1);
  const para = (t: string, taille = 10) => { for (const l of couper(t, 92)) p.texte(40, (y -= 14), l, taille); };
  const champs = (lignes: [string, string][]) => { for (const [k, v] of lignes) { p.texte(40, (y -= 15), `${k} :`, 10, true); const c = couper(v, 66); p.texte(215, y, c[0], 10); for (const s of c.slice(1)) p.texte(215, (y -= 12), s, 10); } };
  const a_completer = "________________________________";
  y -= 8;
  if (type === "lettre_accueil") {
    para(`${f.prenom} ${f.nom},`);
    para(`Nous sommes heureux de vous accueillir au sein de ${entreprise}. Voici les informations pour votre arrivée.`);
    y -= 6;
    champs([["Poste", f.poste], ["Service", f.service], ["Type de contrat", f.contrat], ["Classification", `${f.niveau}${f.categorie ? ` (${f.categorie})` : ""}`], ["Manager", f.manager ?? "À confirmer"], ["Date d'arrivée", dateFr(f.arrivee)],
      ["Période d'essai", libelleEssai(f.essai)], ["Lieu et heure d'accueil", a_completer], ["Horaires de travail", a_completer]]);
    y -= 8;
    para("Le jour de votre arrivée, merci de vous munir d'une pièce d'identité, de votre carte vitale et de votre RIB. Votre équipement et vos accès vous seront remis par le service RH et votre manager.");
    para("Nous vous souhaitons la bienvenue.");
    y -= 34;
    p.rect(40, y - 44, 250, 64, 0.6); p.texte(46, y + 8, "Le service RH (nom, qualité, signature)", 9, true); p.texte(46, y - 40, "Date et signature", 7);
  } else {
    const a = "interne" in f.collaborateur && f.collaborateur.cree === false && f.collaborateur.aFaire ? f.collaborateur.aFaire : null;
    para(`Entre ${entreprise} et ${f.prenom} ${f.nom}, il est convenu de modifier le contrat de travail comme suit, à compter du ${dateFr(f.arrivee)}.`);
    y -= 6;
    champs([["Nouveau poste", a?.intitule ?? f.poste], ["Nouveau service", a?.service ?? f.service], ["Type de contrat", a?.contrat ?? f.contrat], ["Classification", a?.niveau ?? f.niveau], ["Nouveau manager", a?.manager ?? f.manager ?? "À confirmer"],
      ["Date d'effet", dateFr(f.arrivee)], ["Rémunération", `${a_completer} (à compléter)`], ["Période d'essai", "Aucune nouvelle période d'essai n'est prévue, sauf stipulation contraire écrite."]]);
    y -= 8;
    para("Les autres clauses du contrat de travail restent inchangées. L'ancienneté acquise est conservée. Le salarié dispose du temps nécessaire pour accepter cette modification ; son accord est matérialisé par sa signature.");
    y -= 34;
    p.rect(40, y - 44, 250, 64, 0.6); p.texte(46, y + 8, "L'employeur (nom, qualité, signature)", 9, true); p.texte(46, y - 40, "Date et signature", 7);
    p.rect(305, y - 44, 250, 64, 0.6); p.texte(311, y + 8, "Le salarié (« Lu et approuvé » + signature)", 9, true); p.texte(311, y - 40, "Date et signature", 7);
  }
  p.texte(270, 30, "Page 1 / 1", 9);
  return assembler(p.flux());
}
