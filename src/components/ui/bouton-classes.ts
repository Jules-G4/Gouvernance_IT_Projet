/** Classes communes des boutons et des liens-boutons (C-01) : partagées entre le composant client « Bouton » et les composants sans état. */
import s from "./ui.module.css";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
/** D-161 : « refus » = bouton secondaire qui devient rouge au survol (Refuser une demande, une candidature…). */
export type VarianteBouton = "principal" | "secondaire" | "discret" | "discretDanger" | "danger" | "refus";
export interface PropsCommunesBouton {
  variante?: VarianteBouton;
  compact?: boolean;
  pleineLargeur?: boolean;
  pleineLargeurMobile?: boolean;
  icone?: import("./Icone").NomIcone;
  children: import("react").ReactNode;
}
export const classeBouton = (p: Omit<PropsCommunesBouton, "children"> & { children?: import("react").ReactNode }) =>
  cx(s.bouton, s[p.variante ?? "principal"], p.compact && s.compact, p.pleineLargeur && s.pleineLargeur, p.pleineLargeurMobile && s.pleineLargeurMobile);
