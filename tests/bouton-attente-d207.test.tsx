// D-207 : retour visuel d'attente sur les boutons (roue, bouton inactif, annonce « en cours »), pour qu'on ne clique plus plusieurs fois
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Bouton } from "@/components/ui/base";

describe("D-207 : bouton en cours de chargement", () => {
  it("avec `enCours` : roue, inactif, aria-busy et annonce pour les lecteurs d'écran", () => {
    const h = renderToString(<Bouton enCours>Envoyer</Bouton>).replaceAll("<!-- -->", "");
    expect(h).toContain('aria-busy="true"');
    expect(h).toContain("disabled");
    expect(h).toContain("rouet");
    expect(h).toContain("(en cours)");
    expect(h).toContain("Envoyer");
  });
  it("au repos : ni roue ni aria-busy, le bouton reste cliquable", () => {
    const h = renderToString(<Bouton>Envoyer</Bouton>);
    expect(h).not.toContain("aria-busy");
    expect(h).not.toContain("rouet");
    expect(h).not.toContain("disabled");
  });
  it("une action indisponible (disabled) sans chargement ne montre pas de roue", () => {
    const h = renderToString(<Bouton disabled>Envoyer</Bouton>);
    expect(h).toContain("disabled");
    expect(h).not.toContain("rouet");
  });
});
