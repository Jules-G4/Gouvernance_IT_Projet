/** Texte d'information (version courante) EN ENTIER, à plat (RG-CAR-08, QU-CAR-05) : même rendu sur le formulaire et sur la page des mentions. Rendu en éléments, jamais en HTML brut. */
import type { ConfigCarriere } from "@/lib/carriere/config";
import { paragraphesInformation, segmentsGras } from "@/lib/carriere/texte-information";
import s from "./carriere.module.css";

export default function TexteInformation({ config }: { config: ConfigCarriere }) {
  return (
    <div className={s["information-texte"]}>
      {paragraphesInformation(config).map((p) => (
        <p key={p}>{segmentsGras(p).map((x, i) => (x.gras ? <strong key={i}>{x.texte}</strong> : <span key={i}>{x.texte}</span>))}</p>
      ))}
    </div>
  );
}
