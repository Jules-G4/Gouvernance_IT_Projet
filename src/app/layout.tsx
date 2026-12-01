import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { cookies } from "next/headers";
import { COOKIE_PREFERENCES, lirePreferences } from "@/lib/preferences";
import "./theme.css";

// Polices de la charte (§3), chargées par next/font : aucun lien externe bloquant.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--police-bricolage",
});
const figtree = Figtree({
  subsets: ["latin"],
  display: "swap",
  variable: "--police-figtree",
});

// Titres d'onglet génériques, sans nom ni identifiant (RJ-10, P-13).
export const metadata: Metadata = {
  title: { default: "jules.", template: "%s — jules." },
  description: "SIRH : temps et absences, recrutement, entretiens.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // D-166 : préférences d'affichage (taille du texte, animations) lues dans le cookie de ce navigateur ; valeurs d'une liste fermée seulement
  const prefs = lirePreferences((await cookies()).get(COOKIE_PREFERENCES)?.value);
  return (
    <html lang={prefs.langue} className={`${bricolage.variable} ${figtree.variable}`} data-taille={prefs.taille} data-animations={prefs.animations}>
      <body>{children}</body>
    </html>
  );
}
