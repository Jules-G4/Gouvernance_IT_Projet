/**
 * Base non à jour (migration oubliée) : message neutre pour l'utilisateur, code et objet manquant dans les journaux serveur.
 * Aucune règle métier : robustesse de l'exploitation (recette en ligne, migration 20261119000002 non appliquée).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BASE_PAS_A_JOUR } from "../src/lib/libelles";
import { ErreurBaseNonAJour, erreurService, estErreurBasePasAJour, reponseErreur, texteEchecAction, texteSelonErreur } from "../src/lib/erreurs-base";

let journal: ReturnType<typeof vi.spyOn>;
beforeEach(() => { journal = vi.spyOn(console, "error").mockImplementation(() => undefined); });
afterEach(() => { journal.mockRestore(); });

const GENERIQUE = "Oups, ça n'a pas marché.";

describe("Base non à jour : les trois cas (42703, 42P01, PGRST202)", () => {
  it("42703 colonne manquante : message neutre, journal avec le code et la colonne", () => {
    const e = erreurService({ code: "42703", message: "column demandes_absence.valideurs_connus does not exist" }, "demandesDe");
    expect(e).toBeInstanceOf(ErreurBaseNonAJour);
    expect(estErreurBasePasAJour(e)).toBe(true);
    expect(journal).toHaveBeenCalledTimes(1);
    const ligne = String(journal.mock.calls[0][0]);
    expect(ligne).toContain("42703");
    expect(ligne).toContain("demandes_absence.valideurs_connus");
    expect((e as ErreurBaseNonAJour).objet).toBe("demandes_absence.valideurs_connus");
  });

  it("42P01 table manquante : message neutre, journal avec le code et la table", () => {
    const e = erreurService({ code: "42P01", message: 'relation "public.journal_exports" does not exist' }, "export");
    expect(estErreurBasePasAJour(e)).toBe(true);
    const ligne = String(journal.mock.calls[0][0]);
    expect(ligne).toContain("42P01");
    expect(ligne).toContain("public.journal_exports");
  });

  it("PGRST202 fonction introuvable : message neutre, journal avec le code et la fonction", () => {
    const e = erreurService({ code: "PGRST202", message: "Could not find the function public.decider_absence(p_id, p_action) in the schema cache" }, "rpc decider_absence");
    expect(estErreurBasePasAJour(e)).toBe(true);
    const ligne = String(journal.mock.calls[0][0]);
    expect(ligne).toContain("PGRST202");
    expect(ligne).toContain("public.decider_absence");
  });

  it("le texte affiché est le message neutre : tutoiement, aucun nom de table, de colonne ni de code", () => {
    const e = erreurService({ code: "42703", message: "column demandes_absence.valideurs_connus does not exist" }, "demandesDe");
    const texte = texteSelonErreur(e, GENERIQUE, BASE_PAS_A_JOUR);
    expect(texte).toBe("La base n'est pas à jour : une migration manque. Préviens l'équipe.");
    expect(texte).not.toMatch(/demandes_absence|valideurs_connus|42703|PGRST/);
  });

  it("une autre erreur reste « Oups, ça n'a pas marché » et n'écrit rien dans le journal", () => {
    const e = erreurService({ code: "23505", message: "duplicate key" }, "ecriture");
    expect(estErreurBasePasAJour(e)).toBe(false);
    expect(texteSelonErreur(e, GENERIQUE, BASE_PAS_A_JOUR)).toBe(GENERIQUE);
    expect(journal).not.toHaveBeenCalled();
  });

  it("action serveur : la réponse porte le drapeau « base » et l'écran affiche le message neutre", () => {
    const base = reponseErreur(erreurService({ code: "42P01", message: 'relation "x" does not exist' }, "a"));
    expect(base).toEqual({ statut: "erreur", base: true });
    expect(texteEchecAction(base, GENERIQUE, BASE_PAS_A_JOUR)).toBe(BASE_PAS_A_JOUR);
    const autre = reponseErreur(new Error("autre"));
    expect(autre).toEqual({ statut: "erreur" });
    expect(texteEchecAction(autre, GENERIQUE, BASE_PAS_A_JOUR)).toBe(GENERIQUE);
  });
});
