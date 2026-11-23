/** Fil d'Ariane : les étapes sont séparées par une icône (jamais par un caractère typographique, R9). Dernière étape = page courante. */
import { Icone } from "@/components/ui/Icone";
import s from "./pages.module.css";

export default function FilAriane({ etapes, className }: { etapes: readonly string[]; className?: string }) {
  return (
    <nav aria-label="Fil d'Ariane" className={className}>
      <ol className={s.filArianeListe}>
        {etapes.map((e, i) => (
          <li key={e} aria-current={i === etapes.length - 1 ? "page" : undefined}>
            {i > 0 && <Icone nom="suivant" taille={14} />}
            {e}
          </li>
        ))}
      </ol>
    </nav>
  );
}
