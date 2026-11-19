// @vitest-environment node
/** ANO-CF-06 : sur /assistant la réponse est visible tout de suite (au-dessus des suggestions, avec focus). Contrôle sur le source du composant. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const src = readFileSync("src/app/(app)/assistant/QuestionJules.tsx", "utf8");

describe("ANO-CF-06 : la réponse de Jules est visible immédiatement", () => {
  it("la zone de réponse est placée avant la liste de suggestions", () => {
    expect(src.indexOf("zoneReponse}")).toBeGreaterThan(0);
    expect(src.indexOf("ref={zoneReponse}")).toBeLessThan(src.indexOf('aria-labelledby="jules-sait-faire"'));
  });
  it("à l'arrivée d'une réponse, le focus est donné à la zone (lecteurs d'écran) ; la zone reste annoncée en direct", () => {
    expect(src).toContain("zoneReponse.current?.focus()");
    expect(src).toContain('tabIndex={-1} aria-live="polite"');
  });
});
