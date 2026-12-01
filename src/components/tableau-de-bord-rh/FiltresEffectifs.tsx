"use client";
/**
 * Barre de filtres du tableau de bord des effectifs (D-144, retour d'Elsa PAYAN : « ce n'est pas évident de filtrer ») :
 *  - une ligne de menus déroulants (Direction, Statut, Contrat, Temps de travail, Ancienneté, Âge), chacun avec ses cases à cocher
 *    et le nombre de choix actifs dans son bouton ; un clic applique tout de suite (pas de bouton « Appliquer ») ;
 *  - les filtres actifs en pastilles retirables (×) et « Tout effacer ».
 * Le navigateur ne fait que changer l'adresse (codes seulement) ; le serveur relit les filtres et recalcule (RG-TBRH-18 inchangée).
 */
import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Icone } from "@/components/ui/Icone";
import { basculerFiltre, CLES_FILTRE, FILTRE_VIDE, versRechercheEffectifs, type CleFiltre, type FiltreEffectifs } from "@/lib/tableau-de-bord-rh/effectifs";
import st from "./effectifs.module.css";

export interface GroupeFiltre { cle: CleFiltre; titre: string; options: { code: string; libelle: string }[] }

export default function FiltresEffectifs({ filtre, groupes }: { filtre: FiltreEffectifs; groupes: GroupeFiltre[] }) {
  const routeur = useRouter();
  const chemin = usePathname();
  const [enCours, demarrer] = useTransition();
  const [ouvert, setOuvert] = useState<CleFiltre | null>(null);
  const zone = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: PointerEvent) => { if (zone.current && !zone.current.contains(e.target as Node)) setOuvert(null); };
    document.addEventListener("pointerdown", dehors);
    return () => document.removeEventListener("pointerdown", dehors);
  }, [ouvert]);
  const aller = (f: FiltreEffectifs) => {
    const q = versRechercheEffectifs(f);
    demarrer(() => routeur.replace(`${chemin}${q ? `?${q}` : ""}#tdb-rh`, { scroll: false }));
  };
  const actifs = CLES_FILTRE.flatMap((k) => filtre[k].map((v) => ({ k, v, libelle: groupes.find((g) => g.cle === k)?.options.find((o) => o.code === v)?.libelle ?? v })));
  return (
    <div className={st.barreFiltres} ref={zone} aria-busy={enCours}>
      <div className={st.menus} role="group" aria-label="Filtrer le tableau de bord">
        <span className={st.libelleFiltrer}><Icone nom="filtre" taille={16} /> Filtrer :</span>
        {groupes.map((g) => {
          const n = filtre[g.cle].length;
          const id = `filtre-${g.cle}`;
          return (
            <div key={g.cle} className={st.menu} onKeyDown={(e) => { if (e.key === "Escape") setOuvert(null); }}>
              <button type="button" className={st.boutonMenu} data-actif={n ? "oui" : undefined} aria-expanded={ouvert === g.cle} aria-controls={id} onClick={() => setOuvert(ouvert === g.cle ? null : g.cle)}>
                {g.titre}{n ? ` (${n})` : ""} <Icone nom={ouvert === g.cle ? "chevronHaut" : "chevronBas"} taille={16} />
              </button>
              {ouvert === g.cle && (
                <div id={id} className={st.panneau} role="group" aria-label={g.titre}>
                  {g.options.map((o) => (
                    <label key={o.code} className={st.option}>
                      <input type="checkbox" checked={filtre[g.cle].includes(o.code)} onChange={() => aller(basculerFiltre(filtre, g.cle, o.code))} />
                      {o.libelle}
                    </label>
                  ))}
                  {n > 0 && <button type="button" className={st.lienDiscret} onClick={() => aller({ ...filtre, [g.cle]: [] })}>Effacer « {g.titre} »</button>}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {actifs.length > 0 && (
        <ul className={st.pastilles} aria-label="Filtres actifs">
          {actifs.map((a) => (
            <li key={`${a.k}-${a.v}`}>
              <button type="button" className={st.pastille} aria-label={`Retirer le filtre ${a.libelle}`} onClick={() => aller(basculerFiltre(filtre, a.k, a.v))}>
                {a.libelle} <Icone nom="croix" taille={14} />
              </button>
            </li>
          ))}
          <li><button type="button" className={st.lienDiscret} onClick={() => aller(FILTRE_VIDE)}>Tout effacer</button></li>
        </ul>
      )}
      {enCours && <p role="status" className={st.note}>Mise à jour…</p>}
      <p className={st.note}>Astuce : clique sur une barre ou une part d&apos;un graphique pour filtrer dessus.</p>
    </div>
  );
}
