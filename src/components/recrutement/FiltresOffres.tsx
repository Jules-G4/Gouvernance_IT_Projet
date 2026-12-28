"use client";
/**
 * D-205 : barre de filtres de la liste des offres (RH) au format « Filtrer : menus à cases + pastilles retirables » des autres écrans (D-159),
 * avec une recherche libre (nom de l'offre, manager, service, contrat, statut). Filtrage immédiat dans le navigateur : aucune donnée en plus, le serveur
 * a déjà limité la liste aux offres que la personne peut lire.
 */
import ListeChoixCherchable from "@/components/ui/ListeChoixCherchable";
import { useEffect, useId, useRef, useState } from "react";
import { Champ } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import BoutonsFiltresDefaut from "@/components/ui/FiltresParDefaut";
import f from "./filtres.module.css";
import r from "./recrutement.module.css";
import st from "../tableau-de-bord-rh/effectifs.module.css";

export interface EtatFiltresOffres { statuts: string[]; services: string[]; managers: string[]; gestionnaires: string[]; contrats: string[]; recherche: string }
export type CleMenu = "statuts" | "services" | "managers" | "gestionnaires" | "contrats";
export const FILTRES_OFFRES_VIDES: EtatFiltresOffres = { statuts: [], services: [], managers: [], gestionnaires: [], contrats: [], recherche: "" };

export default function FiltresOffres({ etat, onChange, menus, compte, cleDefaut }: {
  /** D-212 : clé de mémoire des filtres par défaut (contient l'identifiant de la personne). */ cleDefaut?: string;
  etat: EtatFiltresOffres; onChange: (e: EtatFiltresOffres) => void;
  menus: { cle: CleMenu; titre: string; options: { code: string; libelle: string }[] }[];
  /** « n offres sur m » affiché sous la barre (lu par les lecteurs d'écran). */ compte: string;
}) {
  const idBase = useId();
  const declencheur = useRef<HTMLButtonElement>(null);
  const [ouvert, setOuvert] = useState<CleMenu | null>(null);
  const zone = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!ouvert) return;
    const dehors = (ev: PointerEvent) => { if (!(ev.target instanceof Element) || !ev.target.closest(`.${st.menu}`)) setOuvert(null); /* D-246 : un clic n'importe où hors d'un menu (même dans la barre de filtres) le ferme */ };
    document.addEventListener("pointerdown", dehors);
    return () => document.removeEventListener("pointerdown", dehors);
  }, [ouvert]);
  const basculer = (cle: CleMenu, v: string) => onChange({ ...etat, [cle]: etat[cle].includes(v) ? etat[cle].filter((x) => x !== v) : [...etat[cle], v] });
  const [deplie, setDeplie] = useState(false); // D-258 : les menus de filtre sont repliés ; la recherche, les filtres choisis et le compte restent visibles
  const pastilles = menus.flatMap((m) => etat[m.cle].map((v) => ({ cle: `${m.cle}-${v}`, libelle: m.options.find((o) => o.code === v)?.libelle ?? v, retirer: () => basculer(m.cle, v) })));
  return (
    <form className={`${st.barreFiltres} ${r.barreFiltresOffres}`} ref={zone} aria-label="Filtres des offres" onSubmit={(e) => e.preventDefault()}>
      <div className={`${f.champBarre} ${r.rechercheOffres}`}>
        <Champ id={`${idBase}-recherche`} type="search" inputMode="search" libelle="Rechercher une offre" libelleMasque placeholder="Offre, n° (OFF-…), manager ou RH" value={etat.recherche} maxLength={60} autoComplete="off" spellCheck={false}
          onChange={(e) => onChange({ ...etat, recherche: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} />
      </div>
      <button type="button" className={st.boutonMenu} data-actif={pastilles.length ? "oui" : undefined} ref={declencheur} aria-expanded={deplie} aria-controls={deplie ? `${idBase}-criteres` : undefined} onClick={() => { setDeplie(!deplie); setOuvert(null); }}>
        <Icone nom="filtre" taille={16} /> Filtres{pastilles.length ? ` (${pastilles.length})` : ""} <Icone nom={deplie ? "chevronHaut" : "chevronBas"} taille={16} />
      </button>
      {deplie && (
        <div id={`${idBase}-criteres`} className={`${st.menus} ${r.criteresOffres}`} role="group" aria-label="Filtrer les offres"
          onKeyDown={(ev) => {
            if (ev.key === "Escape" && !ev.defaultPrevented) {
              setDeplie(false);
              declencheur.current?.focus();
            }
          }}>
          {menus.map((m) => {
            const n = etat[m.cle].length;
            const id = `${idBase}-${m.cle}`;
            return (
              <div key={m.cle} className={st.menu} onBlur={(ev) => {
                if (ev.relatedTarget && !ev.currentTarget.contains(ev.relatedTarget) && ouvert === m.cle) setOuvert(null);
              }}
              onKeyDown={(ev) => {
                if (ev.key === "Escape" && !ev.defaultPrevented && ouvert === m.cle) {
                  ev.preventDefault();
                  ev.currentTarget.querySelector("button")?.focus();
                  setOuvert(null);
                }
              }}>
                <button type="button" className={st.boutonMenu} data-actif={n ? "oui" : undefined} aria-expanded={ouvert === m.cle} aria-controls={ouvert === m.cle ? id : undefined} onClick={() => setOuvert(ouvert === m.cle ? null : m.cle)}>
                  {m.titre}{n ? ` (${n})` : ""} <Icone nom={ouvert === m.cle ? "chevronHaut" : "chevronBas"} taille={16} />
                </button>
                {ouvert === m.cle && (
                  <div id={id} className={st.panneau} role="group" aria-label={m.titre}>
                    <ListeChoixCherchable options={m.options} titre={m.titre}>
                      {(vis) => vis.map((o) => (
                        <label key={o.code} className={st.option}>
                          <input type="checkbox" checked={etat[m.cle].includes(o.code)} onChange={() => basculer(m.cle, o.code)} />
                          {o.libelle}
                        </label>
                      ))}
                    </ListeChoixCherchable>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {pastilles.length > 0 && (
        <ul className={st.pastilles} aria-label="Filtres choisis">
          {pastilles.map((p) => (
            <li key={p.cle}><button type="button" className={st.pastille} aria-label={`Retirer le filtre ${p.libelle}`} onClick={() => { p.retirer(); declencheur.current?.focus(); }}>{p.libelle} <Icone nom="croix" taille={14} /></button></li>
          ))}
          {pastilles.length > 1 && (
            <li>
              <button type="button" className={r.effacerCriteres} onClick={() => {
                onChange({ ...FILTRES_OFFRES_VIDES, recherche: etat.recherche });
                declencheur.current?.focus();
              }}>Effacer les filtres</button>
            </li>
          )}
        </ul>
      )}
      <div className={r.piedFiltresOffres}>
        <p className={`legende ${r.compteOffres}`} role="status" aria-live="polite">{compte}</p>
        {cleDefaut && (
          <BoutonsFiltresDefaut cle={cleDefaut} courant={{ statuts: etat.statuts, services: etat.services, managers: etat.managers, gestionnaires: etat.gestionnaires, contrats: etat.contrats }}
            onAppliquer={(d) => onChange({ ...FILTRES_OFFRES_VIDES, ...d, recherche: "" })} />
        )}
      </div>
    </form>
  );
}
