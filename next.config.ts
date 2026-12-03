import type { NextConfig } from "next";

const config: NextConfig = {
  // D-140 : bibliothèque de lecture des CV PDF, utilisée côté serveur seulement (src/lib/recrutement/cv-lecture.ts) : chargée depuis node_modules, pas empaquetée.
  serverExternalPackages: ["pdfjs-dist"],
  // Import (1 Mo, RG-GTA-38) et CV de candidat (2 Mo, RG-REC-18) : marge pour que notre propre
  // message « Fichier trop volumineux » s'affiche plutôt qu'une erreur technique.
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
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
        ],
      },
      // Site carrière public (rgpd §6) : aucune adresse d'origine transmise, jamais intégré dans un autre site, jamais gardé en mémoire (accusé, erreurs).
      {
        source: "/carrieres/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
    ];
  },
};

export default config;
