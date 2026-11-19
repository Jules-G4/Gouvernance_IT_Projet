/** Anomalie de recette V1 : la bulle « Tu es passé(e) en Vue … » ne doit plus être tronquée (M-VUE-06). */
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Toast } from "@/components/ui/interactifs";
import { VUE } from "@/lib/libelles";

const racine = path.resolve(__dirname, "../src");
const fichiers = (d: string): string[] =>
  readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? fichiers(p) : [p]; });
const css = fichiers(racine).filter((f) => f.endsWith(".css"));

describe("Bulle de changement de vue (M-VUE-06)", () => {
  it("aucune règle ne combine position fixed et transform (un transform piège l'élément fixed)", () => {
    for (const f of css) {
      const regles = readFileSync(f, "utf8").match(/[^{}]+\{[^{}]*\}/g) ?? [];
      for (const r of regles) {
        if (/position:\s*fixed/.test(r) && /(^|[;\s{])transform:/.test(r)) throw new Error(`${f} : ${r.trim()}`);
      }
    }
  });

  it("NotificationVue rend le Toast directement, sans conteneur positionné", () => {
    const src = readFileSync(path.join(racine, "components/coquille/SelecteurVue.tsx"), "utf8");
    const corps = src.slice(src.indexOf("export function NotificationVue"), src.indexOf("export function EncadreDroitsChanges"));
    expect(corps).not.toContain("notificationVue");
    expect(corps).toMatch(/return <Toast type="info"/);
    expect(readFileSync(path.join(racine, "components/coquille/coquille.module.css"), "utf8")).not.toContain("notificationVue");
  });

  it("le Toast garde son texte et son rôle ARIA", () => {
    const html = renderToStaticMarkup(<Toast type="info" onFermer={() => {}}>{VUE.passe("RH")}</Toast>);
    expect(html).toContain('role="status"');
    expect(html).toContain(VUE.passe("RH").replace("'", "&#x27;"));
  });
});
