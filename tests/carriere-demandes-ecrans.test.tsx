// @vitest-environment node
/**
 * Écrans des demandes du candidat (D-124) : bloc « Demandes du candidat » (SC-10), rectification (SC-10a), suppression du CV seul (SC-10b), historique.
 * Ce que la personne lit, sans accès à la base. Textes EXACTS de la maquette (M-CAR-65 à M-CAR-77), RH au tutoiement, rien de plus pour le manager.
 */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries(
  "actionEnregistrerOffre actionPublierOffre actionAnnulerOffre actionCartesActives actionCandidaturesAClore actionSaisirCandidat actionDeplacer actionFiche actionNotes actionAjouterNote actionLienCv actionFichierCv actionInterlocuteurs actionAvertissementsEntretien actionPlanifierEntretien actionStatutEntretien actionCocherTache actionCorrigerArrivee actionCreerCollaborateur actionAjouterVivier".split(" ").map((n) => [n, vi.fn()]),
));
vi.mock("@/app/(app)/recrutement/actions-carriere", () => ({ actionEffacerCarriere: vi.fn(), actionRectifierCarriere: vi.fn(), actionSupprimerCvCarriere: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/recrutement" }));

import { OngletCandidature, OngletHistorique } from "@/components/recrutement/PanneauCandidat";
import RectificationCoordonnees from "@/components/recrutement/RectificationCoordonnees";
import {
  cvEfface, HISTORIQUE_CV_EFFACE, historiqueCoordonnees, MESSAGES_RH, MSG_RH, resumeRectification, succesRectification, succesSuppressionCv, titreConfirmation, titreRectification, titreSuppressionCv,
} from "@/lib/carriere/messages-rh";
import { validerCoordonnees } from "@/lib/carriere/regles";
import type { FicheVue } from "@/lib/recrutement/fiche";

const fiche = (o: Partial<FicheVue> & { rh?: boolean } = {}): FicheVue => {
  const { rh = true, ...reste } = o;
  return {
    id: "20000000-0000-4000-8000-000000000001", nom: "TEST", prenom: "Samir", email: "samir.test@example.org", telephone: "+33 6 39 98 12 34", source: "Site carrière",
    dateCandidature: "2026-12-16", competences: [], colonne: "Nouveau", lectureSeule: false, motifAPreciser: false, competencesCv: [], correspondance: { pourcentage: null, couvertes: [], manquantes: [], enPlus: [], demandees: 0 },
    cv: { type: "pdf", nom: "CV de Samir TEST", lien: null }, comparatif: null, conservation: { genre: "en_cours" },
    historique: [{ quand: "2026-12-16T08:10:00Z", evenement: "creation", de: null, vers: "Nouveau", auteur: "Système (site carrière)", auteurInactif: false, motif: null, commentaire: null }],
    entretiens: [], site: { message: "Bonjour", infoAcceptee: { quand: "2026-12-16T08:10:00Z", version: 3 }, ...(rh ? { reference: "K7QM-4D9X-ZT2B" } : {}), peutEffacer: rh },
    ...reste,
  };
};
const onglet = (f: FicheVue) => renderToString(<OngletCandidature fiche={f} ouverte recharger={async () => {}} onRectifier={() => {}} onCvSupprime={async () => {}} />);

describe("SC-10, M-CAR-65 : bloc « Demandes du candidat », RH_ADMIN seulement", () => {
  it("le RH_ADMIN voit le titre, la consigne et les trois boutons aux libellés exacts", () => {
    const h = onglet(fiche());
    expect(h).toContain("Demandes du candidat");
    expect(h).toContain("À utiliser seulement après une demande écrite reçue depuis l&#x27;adresse e-mail de la candidature (référence ou, à défaut, nom, prénom, offre et date).");
    for (const b of ["Rectifier les coordonnées", "Supprimer le CV à la demande du candidat", "Supprimer à la demande du candidat"]) expect(h, b).toContain(b.replace("'", "&#x27;"));
    expect(h).not.toContain("Droits du candidat");
    expect(h).not.toMatch(/aria-disabled/); // candidat non Intégré : rien de grisé
  });
  it("le manager rattaché ne voit NI le bloc NI ses boutons (pas même grisés) ; il voit la fiche, sans la référence", () => {
    const h = onglet(fiche({ rh: false, site: { message: "Bonjour", infoAcceptee: { quand: "2026-12-16T08:10:00Z", version: 3 }, peutEffacer: false } }));
    for (const t of ["Demandes du candidat", "Rectifier les coordonnées", "Supprimer le CV à la demande", "Supprimer à la demande du candidat", "K7QM-4D9X-ZT2B"]) expect(h, t).not.toContain(t);
    expect(h).toContain("Ouvrir le CV");
  });
  it("Candidat Refusé : le même bloc, les mêmes actions possibles", () => {
    const h = onglet(fiche({ colonne: "Refusé", lectureSeule: true, conservation: { genre: "refus", jusqua: "2028-12-17" } }));
    expect(h).toContain("Rectifier les coordonnées");
    expect(h).toContain("Supprimer le CV à la demande du candidat");
    expect(h).not.toMatch(/aria-disabled/);
  });
  it("Candidat Intégré : « Supprimer le CV » reste à sa place, atteignable au clavier (aria-disabled, pas disabled), relié à l'explication M-CAR-73 TOUJOURS écrite ; la rectification reste possible", () => {
    const h = onglet(fiche({ colonne: "Intégré", lectureSeule: true, conservation: { genre: "integre" } }));
    expect(h).toMatch(/<button[^>]*aria-disabled="true"[^>]*aria-describedby="cv-integre"[^>]*>Supprimer le CV à la demande du candidat<\/button>|<button[^>]*aria-describedby="cv-integre"[^>]*aria-disabled="true"[^>]*>Supprimer le CV à la demande du candidat<\/button>/);
    expect(h).not.toMatch(/<button[^>]*\sdisabled(="")?[^>]*>Supprimer le CV à la demande du candidat/);
    expect(h).toContain('<p id="cv-integre"');
    expect(h).toContain("Impossible : cette candidature est au statut « Intégré ». Ses données ont été reprises dans le dossier du salarié. Pour une demande de suppression, suis la procédure du dossier du salarié.");
    expect(h).toContain("Rectifier les coordonnées");
  });
  it("aucune case à cocher dans le bloc ni dans les fenêtres (QU-CAR-34, défaut non validé)", () => {
    expect(onglet(fiche())).not.toContain('type="checkbox"');
  });
});

describe("SC-10b, M-CAR-75 : carte sans CV (CV effacé à la demande du candidat)", () => {
  const sansCv = (rh: boolean) => fiche({
    rh, cv: null,
    ...(rh ? {} : { site: { message: "Bonjour", infoAcceptee: { quand: "2026-12-16T08:10:00Z", version: 3 }, peutEffacer: false } }),
    historique: [
      { quand: "2026-12-16T08:10:00Z", evenement: "creation", de: null, vers: "Nouveau", auteur: "Système (site carrière)", auteurInactif: false, motif: null, commentaire: null },
      { quand: "2026-12-20T09:00:00Z", evenement: "cv_efface", de: null, vers: "Nouveau", auteur: "Prénom NOM", auteurInactif: false, motif: null, commentaire: null },
    ],
  });
  it("le RH_ADMIN lit « Aucun CV », la date, « La candidature n'est pas bloquée… » et « Ajouter un CV (PDF) » ; plus de bouton « Ouvrir le CV » ni d'avertissement de fichier ; plus de bouton « Supprimer le CV »", () => {
    const h = onglet(sansCv(true));
    expect(h).toContain("Aucun CV");
    expect(h).toContain("CV effacé à la demande du candidat, 20/12/2026.");
    expect(h).toContain("La candidature n&#x27;est pas bloquée : tu peux la déplacer, la refuser et planifier un entretien comme d&#x27;habitude.");
    expect(h).toContain("Ajouter un CV (PDF)");
    expect(h).not.toContain("Ouvrir le CV");
    expect(h).not.toContain("Ce fichier vient d&#x27;un inconnu");
    expect(h).not.toContain("Supprimer le CV à la demande");
    expect(h).not.toContain("Retirer le CV");
    // seul le dépôt d'un PDF est proposé : pas de lien, jamais de « retirer »
    expect(h).not.toContain("… ou un lien");
    expect(h).toContain("Rectifier les coordonnées");
  });
  it("le manager rattaché voit « Aucun CV » et la même date, SANS le bouton « Ajouter un CV (PDF) » ni la phrase réservée au RH ni aucun bouton de demande", () => {
    const h = onglet(sansCv(false));
    expect(h).toContain("Aucun CV");
    expect(h).toContain("CV effacé à la demande du candidat, 20/12/2026.");
    for (const t of ["Ajouter un CV", "La candidature n&#x27;est pas bloquée", "Rectifier", "Supprimer"]) expect(h, t).not.toContain(t);
  });
  it("jamais « Aucun CV » tant que la fiche a un CV (la section CV reste inchangée après un échec de suppression)", () => {
    const h = onglet(fiche());
    expect(h).not.toContain("Aucun CV");
    expect(h).toContain("Ouvrir le CV (CV de Samir TEST)");
  });
});

describe("Historique de la carte (M-CAR-71, M-CAR-76) : date et auteur, jamais une valeur ni un motif", () => {
  it("« Coordonnées corrigées (champs : adresse e-mail, téléphone) » et « CV effacé à la demande du candidat », sans « en <colonne> »", () => {
    const h = renderToString(<OngletHistorique fiche={fiche({ historique: [
      { quand: "2026-12-16T08:10:00Z", evenement: "creation", de: null, vers: "Nouveau", auteur: "Système (site carrière)", auteurInactif: false, motif: null, commentaire: null },
      { quand: "2026-12-18T10:00:00Z", evenement: "coordonnees_corrigees", de: null, vers: "Nouveau", auteur: "Prénom NOM", auteurInactif: false, motif: null, commentaire: "adresse e-mail, téléphone" },
      { quand: "2026-12-20T09:00:00Z", evenement: "cv_efface", de: null, vers: "Nouveau", auteur: "Prénom NOM", auteurInactif: false, motif: null, commentaire: null },
    ] })} />);
    expect(h).toContain("Coordonnées corrigées (champs : adresse e-mail, téléphone)");
    expect(h).toContain("CV effacé à la demande du candidat");
    expect(h).toContain("Candidature créée par le site carrière");
    expect(h).not.toMatch(/Coordonnées corrigées[^<]*en Nouveau|CV effacé[^<]*en Nouveau/);
    expect(h).not.toMatch(/samir|TEST|Motif/);
  });
});

describe("SC-10a : formulaire de rectification (M-CAR-66 à M-CAR-72)", () => {
  const rendu = (f = fiche()) => renderToString(<RectificationCoordonnees fiche={f} onRetour={() => {}} onSucces={async () => {}} onFermer={() => {}} />);
  it("champs préremplis avec les valeurs actuelles, libellés et aides exacts, boutons exacts, types e-mail et téléphone, pas de champ CV, pas de fenêtre ouverte", () => {
    const h = rendu();
    for (const t of ["‹ Retour à la fiche", "Corrige ces coordonnées seulement à la demande du candidat, reçue depuis l&#x27;adresse e-mail de sa candidature. Les anciennes valeurs ne sont pas conservées.",
      "Nom", "Prénom", "Adresse e-mail", "Téléphone (facultatif)", "Le candidat devra écrire depuis cette adresse pour ses prochaines demandes.",
      "Chiffres, espaces, points ou tirets. Le + est accepté au début.", "Enregistrer les corrections", "Annuler"]) expect(h, t).toContain(t);
    for (const v of ['value="TEST"', 'value="Samir"', 'value="samir.test@example.org"', 'value="+33 6 39 98 12 34"']) expect(h, v).toContain(v);
    expect(h).toContain('type="email"');
    expect(h).toContain('type="tel"');
    expect(h).not.toMatch(/type="file"|CV/);
    expect(h).not.toContain('role="dialog"');
    expect(h).not.toContain("aria-invalid");
    const champs = [...h.matchAll(/<input[^>]*\sid="([^"]+)"/g)].map((m) => m[1]);
    expect(champs).toEqual(["rect-nom", "rect-prenom", "rect-email", "rect-telephone"]);
  });
  it("candidat Intégré : ligne d'information au-dessus du formulaire (la fiche du collaborateur n'est pas modifiée) ; sinon absente", () => {
    expect(rendu(fiche({ colonne: "Intégré", lectureSeule: true }))).toContain("Cette candidature est au statut « Intégré » : la correction ne modifie pas la fiche du collaborateur déjà créée. Corrige-la aussi dans le dossier du salarié.");
    expect(rendu()).not.toContain("au statut « Intégré »");
  });
  it("les messages exacts de la maquette (M-CAR-66 à M-CAR-77), RH au tutoiement", () => {
    expect(titreRectification("Samir", "TEST")).toBe("Rectifier les coordonnées de Samir TEST");
    expect(titreConfirmation("Samir", "TEST")).toBe("Corriger les coordonnées de Samir TEST ?");
    expect(titreSuppressionCv("Samir", "TEST")).toBe("Supprimer le CV de Samir TEST ?");
    expect(resumeRectification(2)).toBe("Les corrections n'ont pas été enregistrées : 2 champs sont à corriger.");
    expect(resumeRectification(1)).toBe("Les corrections n'ont pas été enregistrées : 1 champ est à corriger.");
    expect(succesRectification("Samir", "TEST", ["adresse e-mail", "téléphone"])).toBe("Les coordonnées de Samir TEST ont été corrigées (adresse e-mail, téléphone).");
    expect(succesSuppressionCv("Samir", "TEST")).toBe("Le CV de Samir TEST a été supprimé définitivement. La candidature reste dans le Kanban.");
    expect(historiqueCoordonnees("adresse e-mail, téléphone")).toBe("Coordonnées corrigées (champs : adresse e-mail, téléphone)");
    expect(HISTORIQUE_CV_EFFACE).toBe("CV effacé à la demande du candidat");
    expect(cvEfface("20/12/2026")).toBe("CV effacé à la demande du candidat, 20/12/2026.");
    expect(MSG_RH.RIEN_CHANGE).toBe("Tu n'as modifié aucune valeur. Rien n'a été enregistré.");
    expect(MSG_RH.CONFIRMER_ANCIENNES).toBe("Les anciennes valeurs ne seront pas conservées.");
    expect(MSG_RH.CONFIRMER_EMAIL).toBe("Le candidat devra écrire depuis sa nouvelle adresse e-mail pour ses prochaines demandes.");
    expect(MSG_RH.REVENIR_FORMULAIRE).toBe("Revenir au formulaire");
    expect(MSG_RH.RECT_DISPARUE).toBe("Cette candidature n'existe plus (suppression ou purge). Rien n'a été modifié.");
    expect(MSG_RH.RECT_REFUSEE).toBe("Tu n'as pas accès à cette action. Seul le service RH peut corriger les coordonnées d'un candidat.");
    expect(MSG_RH.RECT_PROBLEME).toBe("Un problème est survenu : les corrections n'ont pas été enregistrées. Ce que tu as saisi est conservé. Réessaie ; si le problème continue, préviens l'équipe technique.");
    expect(MSG_RH.CV_CONSIGNE).toBe("À faire seulement si le candidat l'a demandé par écrit, depuis l'adresse e-mail de sa candidature.");
    expect(MSG_RH.CV_PUCE_1).toBe("le fichier du CV est supprimé définitivement : personne ne pourra le rouvrir ni le récupérer ;");
    expect(MSG_RH.CV_PUCE_3).toBe("sans CV, tu peux continuer à la traiter ; le service RH peut aussi ne pas poursuivre son examen : dis-le au candidat dans ta réponse ;");
    expect(MSG_RH.CV_PUCE_4).toBe("une ligne est ajoutée à l'historique (date et auteur, rien d'autre).");
    expect(MSG_RH.CV_DEJA).toBe("Le CV de cette candidature a déjà été supprimé. Rien n'a été modifié.");
    expect(MSG_RH.CV_REFUSE).toBe("Tu n'as pas accès à cette action. Seul le service RH peut traiter les demandes d'un candidat.");
    expect(MSG_RH.CV_PROBLEME).toBe("Le CV n'a pas pu être supprimé. La fiche n'a pas changé. Réessaie ; si le problème continue, préviens l'équipe technique.");
    expect(MSG_RH.CV_EN_COURS).toBe("Suppression en cours…");
    expect(MSG_RH.ENREGISTREMENT).toBe("Enregistrement en cours…");
    // aucun message RH n'est au vouvoiement (écran interne)
    expect(Object.values(MSG_RH).join(" ")).not.toMatch(/\b(vous|votre|vos)\b/i);
  });
  it("mêmes règles que le formulaire public, autres messages : tutoiement pour le RH, vouvoiement pour le candidat", () => {
    const vide = { nom: "", prenom: "", email: "", telephone: "" };
    expect(validerCoordonnees(vide, MESSAGES_RH)).toEqual({ nom: "Indique le nom du candidat.", prenom: "Indique le prénom du candidat.", email: "Indique l'adresse e-mail du candidat." });
    expect(validerCoordonnees({ nom: "=x", prenom: "ok", email: "ok@example.org", telephone: "-1" }, MESSAGES_RH)).toEqual({ nom: MSG_RH.FORMULE, telephone: MSG_RH.FORMULE });
  });
});
