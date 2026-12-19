// @vitest-environment node
/**
 * Candidature interne, écrans (RI-01 à RI-05, M-INT-01 à 30 ; RG-INT-01 à 15 ; CT-INT-14, 17, 18) : tests de rendu (aucune capture).
 * Rôle × vue : le bouton n'existe que dans l'état calculé par le serveur ; l'état de la candidature n'est jamais dans « Offres ouvertes » (NC-4) ;
 * « Mes candidatures » n'affiche ni motif ni note ni colonne ; l'identifiant du collaborateur n'est jamais dans la fiche du manager de l'offre.
 */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "").replaceAll("&#x27;", "'");

vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries(
  ["actionFormulaireInterne", "actionPostuler", "actionRetirerCandidature", "actionDeplacer", "actionRechercheKanban", "actionSaisirCandidat", "actionFiche", "actionNotes"].map((n) => [n, vi.fn()]),
));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/recrutement" }));

import KanbanClient from "@/components/recrutement/KanbanClient";
import MesCandidaturesClient from "@/components/recrutement/MesCandidaturesClient";
import OffresClient from "@/components/recrutement/OffresClient";
import OnboardingClient from "@/components/recrutement/OnboardingClient";
import { ZonePostuler } from "@/components/recrutement/PostulerClient";
import { INFO_INTERNE } from "@/lib/recrutement/libelles-interne";
import type { OffreVue } from "@/lib/recrutement/offres";

const offre = (o: Partial<OffreVue> = {}): OffreVue => ({
  id: "10000000-0000-4000-8000-000000000001", intitule: "Chargé(e) de paie", statut: "publiee", codeService: "RH", typeContrat: "CDI", niveau: "Employé N3",
  description: "d", profil: "p", competences: [], datePublication: "2026-12-14", dateCloture: "2027-01-29", clotureDepassee: false, managerNom: "Adrien FRANCOIS",
  managerInactif: false, posteReference: null, idManager: null, candidatures: null, kanban: false, ...o,
} as OffreVue);

describe("RI-01 : les 5 états du bouton « Postuler » (jamais la couleur seule)", () => {
  const rendu = (etat: Parameters<typeof ZonePostuler>[0]["etat"]) => renderToString(<ZonePostuler etat={etat} onPostuler={() => undefined} />);
  it("disponible : bouton « Postuler » actif", () => expect(rendu({ genre: "disponible", avertissementLigne: false })).toMatch(/<button[^>]*>Postuler<\/button>/));
  it("déjà postulé : « Candidature envoyée » et lien « Voir mes candidatures », JAMAIS l'état (Reçue, En cours…) ni de bouton (NC-4)", () => {
    const h = rendu({ genre: "deja" });
    expect(h).toContain("Candidature envoyée");
    expect(h).toContain('href="/recrutement/mes-candidatures"');
    expect(h).not.toMatch(/Reçue|En cours|Retenue|Non retenue|Retirée|>Postuler</);
  });
  it("offre close : badge « Clôturée » et phrase « La date limite de cette offre est dépassée. » ; pas de bouton", () => {
    const h = rendu({ genre: "close" });
    expect(h).toContain("Clôturée");
    expect(h).toContain("La date limite de cette offre est dépassée.");
    expect(h).not.toContain(">Postuler<");
  });
  it("non éligible : phrase visible (pas une infobulle) pour chaque raison, sans bouton", () => {
    expect(rendu({ genre: "non_eligible", raison: "salaries" })).toContain("Les candidatures internes sont réservées aux salariés. Contacte le service RH.");
    expect(rendu({ genre: "non_eligible", raison: "vue_manager" })).toContain("Pour postuler, passe en vue Collaborateur.");
    expect(rendu({ genre: "non_eligible", raison: "rh" })).toContain("Tu gères cette offre : tu ne peux pas y postuler.");
    expect(rendu({ genre: "non_eligible", raison: "rh" })).not.toContain(">Postuler<");
  });
  it("conflit d'intérêts : message neutre, sans nommer la raison", () => {
    const h = rendu({ genre: "conflit" });
    expect(h).toContain("Tu ne peux pas postuler à cette offre. Contacte le service RH.");
    expect(h).not.toMatch(/manager|ligne|hiérarchi/i);
  });
  it("aucun état (hors vue Collaborateur, offre inconnue) : rien n'est affiché", () => expect(rendu(null)).toBe(""));
});

describe("Offres ouvertes : le bouton n'apparaît qu'en vue Collaborateur et sur l'état fourni par le serveur", () => {
  const etats = { "10000000-0000-4000-8000-000000000001": { genre: "disponible", avertissementLigne: false } as const };
  it("vue Collaborateur : « Postuler » et « Mes candidatures » ; aucun état de candidature dans la liste partagée", () => {
    const h = renderToString(<OffresClient offres={[offre()]} rh={false} vueCollaborateur etatsPostuler={etats} />);
    expect(h).toContain(">Postuler<");
    expect(h).toContain('href="/recrutement/mes-candidatures"');
    expect(h).not.toMatch(/Reçue|En cours|Non retenue|Retirée/);
  });
  it("vue RH ou Manager (sans « vueCollaborateur ») : jamais de bouton, même si des états étaient fournis", () => {
    for (const rh of [true, false]) {
      const h = renderToString(<OffresClient offres={[offre()]} rh={rh} etatsPostuler={etats} />);
      expect(h).not.toContain(">Postuler<");
      expect(h).not.toContain("mes-candidatures");
    }
  });
});

describe("RI-03 « Mes candidatures » : 5 états en mot + icône, retrait seulement tant qu'actif, aucun motif ni note", () => {
  const lignes = [
    { id: "a", offre: "Chargé(e) de paie", envoyeeLe: "2026-12-15", etat: "Reçue" as const, peutRetirer: true, conserveeJusqua: null },
    { id: "b", offre: "Gestionnaire formation", envoyeeLe: "2026-12-03", etat: "En cours" as const, peutRetirer: true, conserveeJusqua: null },
    { id: "c", offre: "Assistant(e) RH", envoyeeLe: "2026-11-20", etat: "Retenue" as const, peutRetirer: false, conserveeJusqua: null },
    { id: "d", offre: "Chargé(e) de recrutement", envoyeeLe: "2026-11-02", etat: "Non retenue" as const, peutRetirer: false, conserveeJusqua: "2028-12-17" },
    { id: "e", offre: "Responsable SIRH", envoyeeLe: "2026-11-05", etat: "Retirée" as const, peutRetirer: false, conserveeJusqua: "2029-01-12" },
  ];
  const h = renderToString(<MesCandidaturesClient lignes={lignes} aujourdhui="2027-01-12" />);
  it("les 5 libellés, les dates, « Retirer » sur Reçue et En cours seulement, mention de conservation sur Non retenue et Retirée", () => {
    for (const t of ["Reçue", "En cours", "Retenue", "Non retenue", "Retirée", "Envoyée le 15/12/2026", "Conservée jusqu'au 17/12/2028 par le service RH.", "Conservée jusqu'au 12/01/2029 par le service RH."]) expect(h).toContain(t);
    expect((h.match(/>Retirer</g) ?? []).length).toBe(2);
    expect(h).toContain("Pour avoir un retour sur une candidature, parles-en au service RH.");
  });
  it("ni motif, ni commentaire, ni note, ni colonne, ni nombre de candidats, ni classement", () => {
    expect(h).not.toMatch(/motif|commentaire|note|colonne|Présélectionné|Entretien planifié|Offre envoyée|Refusé|classement|candidats? en/i);
  });
  it("état vide : phrase et lien vers les offres ouvertes", () => {
    const v = renderToString(<MesCandidaturesClient lignes={[]} />);
    expect(v).toContain("Tu n&apos;as encore postulé à aucune offre.".replace("&apos;", "'"));
    expect(v).toContain('href="/recrutement"');
  });
});

describe("Texte fixe d'information avant l'envoi (CT-INT-14) : tutoiement, 5 rubriques, date de conservation de 2 ans, aucune case à cocher", () => {
  it("le texte fixe est complet", () => {
    expect(INFO_INTERNE.transmis).toContain("Rien d'autre de ta fiche (ni salaire, ni absences, ni évaluations, ni date de naissance)");
    expect(INFO_INTERNE.quiVoit).toContain("Ton manager actuel n'est pas prévenu par l'application.");
    expect(INFO_INTERNE.pourquoi).toContain("c'est toi qui le demandes");
    expect(INFO_INTERNE.duree).toContain("conservée 2 ans");
    expect(INFO_INTERNE.droits).toContain("dans un délai d'un mois");
    expect(JSON.stringify(INFO_INTERNE).toLowerCase()).not.toMatch(/\bvous\b|\bvotre\b|\bvos\b/);
  });
});

describe("RI-04 Kanban : pastille « Interne », extrait du message, bulle de Jules déterministe", () => {
  const k = (cartes: Record<string, unknown>[]) => ({
    offre: { id: "10000000-0000-4000-8000-000000000001", intitule: "Chargé(e) de paie", statut: "publiee" as const, clotureDepassee: false, datePublication: "2026-12-14", dateCloture: "2027-01-29" },
    estRh: true, ouverte: true, cartes,
  });
  const carte = (id: string, source: string, message?: string) => ({ id, nom: "FONTAINE", prenom: "Christophe", dateCandidature: "2026-12-15", source, colonne: "Nouveau", ...(message ? { message } : {}) });
  it("1 candidature interne sur 3 : pastille, message, phrase fixe de Jules", () => {
    const h = renderToString(<KanbanClient kanban={k([carte("20000000-0000-4000-8000-000000000001", "Interne", "Très intéressé par la paie."), carte("20000000-0000-4000-8000-000000000002", "Indeed"), carte("20000000-0000-4000-8000-000000000003", "LinkedIn")]) as never} moi={1091} vue="rh" />);
    expect(h).toContain(">Interne<");
    expect(h).toContain("« Très intéressé par la paie. »");
    expect(h).toContain("1 candidature interne sur 3 dans cette offre.");
    expect(h).not.toMatch(/Ajouter au vivier/);
  });
  it("aucune candidature interne : pas de bulle ; « Interne » absent de la saisie manuelle (liste de saisie sans « Interne »)", () => {
    const h = renderToString(<KanbanClient kanban={k([carte("20000000-0000-4000-8000-000000000002", "Indeed")]) as never} moi={1091} vue="rh" />);
    expect(h).not.toContain("candidature interne");
    expect(h).not.toContain("Je ne trie jamais");
  });
});

describe("RI-05 onboarding d'un candidat interne : aucun « Créer le collaborateur » ; identifiant et lien pour le RH seulement", () => {
  const fiche = (collaborateur: unknown) => ({
    id: "30000000-0000-4000-8000-000000000001", nom: "FONTAINE", prenom: "Christophe", poste: "Chargé(e) de paie", service: "RH", contrat: "CDI", niveau: "Employé N3", categorie: null,
    manager: "Adrien FRANCOIS", arrivee: "2027-01-04", integreLe: "2026-12-22T10:00:00Z", essai: { genre: "sans_objet" },
    taches: [], avancement: { faites: 0, total: 6, pourcent: 0 }, collaborateur, peutCorrigerArrivee: false, nomPdf: "x.pdf", offreId: "10000000-0000-4000-8000-000000000001", dateRef: "2026-12-19", suivi: { jalons: [], reponses: null, vigilance: [] },
  });
  it("RH : « Collaborateur interne : fiche existante, identifiant 1004 », lien vers la fiche, période d'essai non applicable, rappel du fichier d'import, pas de création", () => {
    const h = renderToString(<OnboardingClient ongletInitial="collab" fiche={fiche({ cree: false, interne: true, id: 1004, inactif: false, aFaire: { intitule: "Chargé(e) de paie", service: "RH", contrat: "CDI", niveau: "Employé N3", manager: "Adrien FRANCOIS" } }) as never} />);
    expect(h).toContain("Collaborateur interne : fiche existante, identifiant 1004");
    expect(h).toContain('href="/collaborateurs/1004"');
    expect(h).toContain("non applicable");
    expect(h).toContain("fichier d'import");
    expect(h).not.toContain("Créer le collaborateur");
  });
  it("manager de l'offre : « Collaborateur interne », sans identifiant ni lien (NC-2)", () => {
    const h = renderToString(<OnboardingClient ongletInitial="collab" fiche={fiche({ cree: false, interne: true, id: null, inactif: false, aFaire: null }) as never} />);
    expect(h).toContain("Collaborateur interne : fiche existante");
    expect(h).not.toMatch(/1004|href="\/collaborateurs/);
    expect(h).not.toContain("Créer le collaborateur");
  });
  it("candidat devenu inactif : message dédié (RH)", () => {
    const h = renderToString(<OnboardingClient ongletInitial="collab" fiche={fiche({ cree: false, interne: true, id: 1004, inactif: true, aFaire: null }) as never} />);
    expect(h).toContain("Le collaborateur est inactif : sa fiche doit être mise à jour avant la prise de poste.");
  });
});
