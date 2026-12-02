// D-194 : l'e-mail professionnel (identifiant de connexion) apparaît dans la fiche, y compris pour le manager de la ligne ; le reste du niveau « manager » reste masqué
import { describe, expect, it } from "vitest";
import { COLONNES_FICHE } from "@/lib/collaborateurs/fiche";

describe("D-194 : colonnes lues pour la fiche", () => {
  it("le niveau manager lit l'e-mail, jamais la date de naissance, le salaire, l'adresse ni le téléphone", () => {
    const c = COLONNES_FICHE.manager.split(",").map((x) => x.trim());
    expect(c).toContain("email");
    for (const interdit of ["date_naissance", "salaire_brut_mensuel", "adresse", "telephone", "code_postal", "ville", "profil_acces", "categorie"]) expect(c).not.toContain(interdit);
  });
  it("rh et soi lisent toujours l'e-mail", () => {
    expect(COLONNES_FICHE.rh.split(",").map((x) => x.trim())).toContain("email");
    expect(COLONNES_FICHE.soi.split(",").map((x) => x.trim())).toContain("email");
  });
});
