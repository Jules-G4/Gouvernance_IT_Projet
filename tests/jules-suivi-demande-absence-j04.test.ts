// @vitest-environment node
// J04 (recette 15/12/2026) : Jules oriente vers « Mes absences » pour le suivi d'une demande (sujet J-GTA-09, formulations ajoutées).
import { describe, expect, it } from "vitest";
import { comprendre } from "@/lib/assistant/moteur";
import { PERSONNES, type Qui } from "./aides-assistant-fiches";

describe("J04 : suivi d'une demande d'absence", () => {
  const questions = [
    "Où puis-je vérifier si ma demande d'absence a été validée ?",
    "Quel est le statut d'une demande d'absence déjà envoyée, et où puis-je le voir ?",
  ];
  for (const qui of Object.keys(PERSONNES) as Qui[]) {
    for (const q of questions) {
      it(`${qui} : « ${q} »`, () => {
        const c = comprendre(q, PERSONNES[qui].profil, PERSONNES[qui].vue);
        // les personnes qui n'ont pas accès au sujet (hors rôle) ne reçoivent rien de plus que la réponse neutre : on vérifie seulement le sujet quand il est compris
        if (c && c.type === "fiche") expect(c.fiche.code).toBe("J-GTA-09");
        if (qui === "collab") expect(c && c.type === "fiche" ? c.fiche.code : null).toBe("J-GTA-09");
      });
    }
  }
});
