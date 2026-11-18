import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./theme.css";

// Polices de la charte (§3), chargées par next/font : aucun lien externe bloquant.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--police-bricolage",
});
const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--police-figtree",
});

// Titres d'onglet génériques, sans nom ni identifiant (RJ-10, P-13).
export const metadata: Metadata = {
  title: { default: "jules.", template: "%s — jules." },
  description: "SIRH du projet M2 SIRH 2026-2027 (données fictives).",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${bricolage.variable} ${figtree.variable}`}>
      <body>{children}</body>
    </html>
  );
}
