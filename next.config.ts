import type { NextConfig } from "next";
import { construireCsp, HSTS, PERMISSIONS_POLICY } from "./src/lib/csp";

// SEC-12 (D-465) : politique de sécurité du contenu ; CSP_REPORT_ONLY=1 la passe en observation seule (sans blocage) en cas de souci en production.
const CLE_CSP = process.env.CSP_REPORT_ONLY === "1" ? "Content-Security-Policy-Report-Only" : "Content-Security-Policy";
const dev = process.env.NODE_ENV !== "production";
const csp = (cadre: "none" | "self" = "none") => ({ key: CLE_CSP, value: construireCsp({ cadre, dev }) });

const config: NextConfig = {
  // Import (1 Mo, RG-GTA-38), CV de candidat (2 Mo, RG-REC-18) et justificatifs d'arrivée (5 Mo, RG-REC-112) : marge pour que notre propre
  // message « Fichier trop volumineux » s'affiche plutôt qu'une erreur technique.
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  // Point 16 (état des lieux UX) : avatars de Jules vides en prod. Les images sont déjà en WebP (≈ 55 Ko) : servies telles quelles,
  // sans passer par l'optimiseur d'images de Vercel (quota du plan gratuit).
  images: { unoptimized: true },
  // D-375 : l'onboarding a sa propre entrée de menu ; les anciennes adresses (favoris, liens Jules, courriels) redirigent.
  async redirects() {
    return [{ source: "/recrutement/onboarding/:path*", destination: "/onboarding/:path*", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // P-13 : pages de données personnelles non gardées en mémoire par le navigateur.
          { key: "Cache-Control", value: "no-store, max-age=0" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "Strict-Transport-Security", value: HSTS },
          { key: "Permissions-Policy", value: PERMISSIONS_POLICY },
          csp(),
        ],
      },
      // Point 16 : illustrations publiques de Jules (aucune donnée personnelle) gardées en cache, contrairement aux pages
      { source: "/jules/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
      // D-174 : seul l'aperçu d'un CV peut être affiché dans une page de l'application (sur-couche) ; le reste reste en DENY
      { source: "/recrutement/cv/:id", headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }, csp("self")] },
      // D-303 (RG-REC-136) : lien de créneaux : même protection que l'activation (jeton dans l'adresse)
      {
        source: "/creneaux/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
      // D-265 : page d'activation de l'accès : le jeton est dans l'adresse, donc aucune adresse d'origine transmise, jamais intégrée, jamais gardée en mémoire
      {
        source: "/activer/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
      // Site carrière public (rgpd §6) : aucune adresse d'origine transmise, jamais intégré dans un autre site, jamais gardé en mémoire (accusé, erreurs).
      {
        source: "/carrieres/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          csp(),
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
    ];
  },
};

export default config;
