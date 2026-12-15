// @vitest-environment node
/** Jules reste ouvert d'un écran à l'autre (demande d'Elsa, 15/12/2026) : l'état « ouvert » vit dans l'onglet (un « 1 », aucune donnée) et part avec la purge. */
import { describe, expect, it } from "vitest";
import { CLE_OUVERT, ecrireOuvert, lireOuvert, purger, type Stock, type Stocks } from "@/lib/assistant/memoire";

const stock = (): Stock => { const m = new Map<string, string>(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }; };
const stocks = (): Stocks => ({ local: stock(), session: stock() });

describe("Tiroir resté ouvert", () => {
  it("ouvert, il se relit après un changement d'écran ; fermé, il ne se rouvre pas", () => {
    const s = stocks();
    expect(lireOuvert(s)).toBe(false);
    ecrireOuvert(s, true);
    expect(lireOuvert(s)).toBe(true);
    ecrireOuvert(s, false);
    expect(lireOuvert(s)).toBe(false);
  });
  it("seule la valeur « 1 » compte ; sans stockage de session, rien ne se passe", () => {
    const s = stocks();
    s.session!.setItem(CLE_OUVERT, "oui");
    expect(lireOuvert(s)).toBe(false);
    expect(lireOuvert({ local: null, session: null })).toBe(false);
    expect(() => ecrireOuvert({ local: null, session: null }, true)).not.toThrow();
  });
  it("la purge (déconnexion, autre compte, Tout effacer) referme aussi cet état", () => {
    const s = stocks();
    ecrireOuvert(s, true);
    purger(s);
    expect(lireOuvert(s)).toBe(false);
  });
});
