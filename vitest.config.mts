import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  // Les tests sur la base embarquée (PGlite) démarrent plusieurs bases : sous charge (suite complète en parallèle), 5 s ne suffisent pas.
  test: { include: ["tests/**/*.test.{ts,tsx}"], environment: "node", testTimeout: 30000, hookTimeout: 60000 },
});
