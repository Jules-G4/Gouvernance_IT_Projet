import type { NextConfig } from "next";

const config: NextConfig = {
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
    ];
  },
};

export default config;
