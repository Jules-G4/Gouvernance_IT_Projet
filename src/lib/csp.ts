/**
 * Content-Security-Policy globale (SEC-12, D-465). Politique « compatible » avec l'application existante : scripts et styles en ligne autorisés
 * (amorçage de Next.js, styles en ligne des composants), mais AUCUNE ressource externe (scripts, images, polices, connexions), aucun objet,
 * aucune base d'adresse détournée, formulaires envoyés au site seulement, intégration dans un autre site interdite.
 * Durcissement ultérieur possible (nonce) : voir docs/rgpd/cybersecurite.md. `CSP_REPORT_ONLY=1` (variable Vercel, à la construction) la passe en observation seule.
 */
export interface OptionsCsp {
  /** Qui peut intégrer la page : personne (défaut) ou le site lui-même (aperçu de CV, documents). */
  cadre?: "none" | "self";
  /** Développement : React a besoin de l'évaluation de code pour les messages d'erreur. */
  dev?: boolean;
}

export function construireCsp({ cadre = "none", dev = false }: OptionsCsp = {}): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors '${cadre}'`,
  ].join("; ");
}

export const PERMISSIONS_POLICY = "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()";
export const HSTS = "max-age=63072000; includeSubDomains";
