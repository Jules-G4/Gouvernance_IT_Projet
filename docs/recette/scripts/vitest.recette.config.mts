import { defineConfig } from "vitest/config";
import path from "node:path";

// Configuration de la recette QA : n'exécute QUE les scripts de docs/recette/scripts (les tests du dépôt restent dans tests/).
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "..", "..", "..", "src") } },
  test: { include: ["docs/recette/scripts/**/*.test.ts"], environment: "node", testTimeout: 60000 },
});
