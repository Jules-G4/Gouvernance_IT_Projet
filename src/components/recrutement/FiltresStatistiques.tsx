"use client";
/**
 * Filtres des statistiques de recrutement (D-140, RG-STA-01 à 03) : services (« domaine »), offres cherchées par leur nom avec suggestions,
 * statuts d'offre, période « Du … au … ». Le navigateur n'envoie que des CHOIX dans l'adresse (codes, identifiants, dates) ; le serveur
 * les relit (lireFiltreStats) et recalcule tout. Bouton « Afficher » : un seul calcul par validation.
 * D-159 : présentation alignée sur les autres filtres de l'application (menus déroulants à cases + pastilles retirables).
 */
import ListeChoixCherchable from "@/components/ui/ListeChoixCherchable";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bouton, Champ } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import BoutonsFiltresDefaut from "@/components/ui/FiltresParDefaut";
import { LIBELLE_STATUT } from "@/lib/recrutement/regles";
import { STATUTS_STATS, versRecherche, type FiltreStats, type StatutStats } from "@/lib/recrutement/statistiques-regles";
import { suggerer, type Suggestion } from "@/lib/recrutement/suggestions";
import ListeSuggestions, { clavierSuggestions, proprietesCombobox } from "./ListeSuggestions";
import f from "./filtres.module.css";
import s from "./recrutement.module.css";
import st from "../tableau-de-bord-rh/effectifs.module.css";

export default function FiltresStatistiques({ filtre, offres, services, defaut, cleDefaut }: {
  /** D-212 : clé de mémoire des filtres par défaut (contient l'identifiant de la personne). */ cleDefaut?: string;
  filtre: FiltreStats;
  offres: { id: string; intitule: string; service: string }[];
  services: { code: string; libelle: string }[];
  defaut: { du: string; au: string };
}) {
  const routeur = useRouter();
  const idBase = useId();
  const [e, setE] = useState<FiltreStats>(filtre);
  const [texte, setTexte] = useState("");
  const [active, setActive] = useState(-1);
  const [fermee, setFermee] = useState(false);
  const idListe = `${idBase}-offres`;

  const options: Suggestion[] = offres.map((o) => ({ groupe: o.service || "Offre", valeur: o.id, libelle: o.intitule }));
  const liste = fermee ? [] : suggerer(texte, options, e.offres.map((id) => `${offres.find((o) => o.id === id)?.service || "Offre"}:${id}`));
  const basculer = <K extends "services" | "statuts">(cle: K, v: FiltreStats[K][number]) =>
    setE((x) => ({ ...x, [cle]: (x[cle] as string[]).includes(v) ? (x[cle] as string[]).filter((y) => y !== v) : [...(x[cle] as string[]), v] }));
  function choisir(o: Suggestion) {
    setE((x) => (x.offres.includes(o.valeur) ? x : { ...x, offres: [...x.offres, o.valeur] }));
    setTexte("");
    setActive(-1);
  }
  const afficher = (cible: FiltreStats) => routeur.push(`/people-analytics?onglet=recrutement&${versRecherche(cible)}`);

  // D-159 : même barre que le tableau de bord des effectifs (menus déroulants à cases, pastilles retirables) ; « Afficher » : un calcul par validation
  const [ouvert, setOuvert] = useState<"services" | "statuts" | null>(null);
  const zone = useRef<HTMLFormElement>(null);
  const reglages = useRef<HTMLDetailsElement>(null);
  // D-401 : sur mobile, la recherche d'offre et la période sont repliées derrière « Modifier les filtres » (les filtres appliqués restent visibles en pastilles)
  useEffect(() => { if (reglages.current && window.matchMedia("(max-width: 640px)").matches) reglages.current.open = false; }, []);
  useEffect(() => {
    if (!ouvert) return;
    const dehors = (ev: PointerEvent) => { if (!(ev.target instanceof Element) || !ev.target.closest(`.${st.menu}`)) setOuvert(null); /* D-246 : un clic n'importe où hors d'un menu (même dans la barre de filtres) le ferme */ };
    document.addEventListener("pointerdown", dehors);
    return () => document.removeEventListener("pointerdown", dehors);
  }, [ouvert]);
  const menus: { cle: "services" | "statuts"; titre: string; options: { code: string; libelle: string }[] }[] = [
    { cle: "services", titre: "Service", options: services },
    { cle: "statuts", titre: "Statut de l'offre", options: STATUTS_STATS.map((x: StatutStats) => ({ code: x, libelle: LIBELLE_STATUT[x] })) },
  ];
  const pastilles = [
    ...e.services.map((v) => ({ cle: `s-${v}`, libelle: services.find((x) => x.code === v)?.libelle ?? v, retirer: () => basculer("services", v) })),
    ...e.statuts.map((v) => ({ cle: `t-${v}`, libelle: LIBELLE_STATUT[v], retirer: () => basculer("statuts", v) })),
    ...e.offres.map((id) => ({ cle: `o-${id}`, libelle: `Offre : ${offres.find((o) => o.id === id)?.intitule ?? "Offre"}`, retirer: () => setE((x) => ({ ...x, offres: x.offres.filter((y) => y !== id) })) })),
  ];
  return (
    <form className={st.barreFiltres} ref={zone} aria-label="Filtres des statistiques" onSubmit={(ev) => { ev.preventDefault(); afficher(e); }}>
      <div className={st.menus} role="group" aria-label="Filtrer les statistiques">
        <span className={st.libelleFiltrer}><Icone nom="filtre" taille={16} /> Filtrer :</span>
        {menus.map((m) => {
          const n = e[m.cle].length;
          const id = `${idBase}-${m.cle}`;
          return (
            <div key={m.cle} className={st.menu} onKeyDown={(ev) => { if (ev.key === "Escape") setOuvert(null); }}>
              <button type="button" className={st.boutonMenu} data-actif={n ? "oui" : undefined} aria-expanded={ouvert === m.cle} aria-controls={id} onClick={() => setOuvert(ouvert === m.cle ? null : m.cle)}>
                {m.titre}{n ? ` (${n})` : ""} <Icone nom={ouvert === m.cle ? "chevronHaut" : "chevronBas"} taille={16} />
              </button>
              {ouvert === m.cle && (
                <div id={id} className={st.panneau} role="group" aria-label={m.titre}>
                  <ListeChoixCherchable options={m.options} titre={m.titre}>
                    {(vis) => vis.map((o) => (
                      <label key={o.code} className={st.option}>
                        <input type="checkbox" checked={(e[m.cle] as string[]).includes(o.code)} onChange={() => basculer(m.cle, o.code as never)} />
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
      <details className={s.filtresMobile} ref={reglages} open>
        <summary className={s.resumeFiltresMobile}>Modifier la recherche et la période</summary>
      <div className={s.ligneFiltres}>
        <div className={f.champBarre}>
          <Champ
            id={`${idBase}-recherche`} type="text" inputMode="search" libelle="Sélectionner une offre" placeholder="Tape quelques lettres, puis choisis dans la liste" aide={texte.trim() && liste.length === 0 && !fermee ? "Aucune offre ne correspond : choisis une offre dans la liste proposée." : undefined}
            value={texte} maxLength={50} autoComplete="off" spellCheck={false}
            onChange={(x) => { setTexte(x.target.value); setActive(-1); setFermee(false); }}
            onBlur={() => setFermee(true)}
            onKeyDown={(x) => {
              if (clavierSuggestions(x, liste.length, active, setActive, (i) => choisir(liste[i]), () => setFermee(true))) return;
              if (x.key === "Enter") x.preventDefault(); // Entrée sans suggestion choisie ne lance pas le calcul par erreur
            }}
            {...proprietesCombobox(idListe, liste.length > 0, active)}
          />
          <ListeSuggestions id={idListe} suggestions={liste} active={active} onChoisir={choisir} titre="Offres" />
        </div>
        <Champ id={`${idBase}-du`} type="date" libelle="Du" value={e.du} max={e.au || undefined} onChange={(x) => setE({ ...e, du: x.target.value })} />
        <Champ id={`${idBase}-au`} type="date" libelle="Au" value={e.au} min={e.du || undefined} onChange={(x) => setE({ ...e, au: x.target.value })} />
      </div>
      </details>
      {pastilles.length > 0 && (
        <ul className={st.pastilles} aria-label="Filtres choisis">
          {pastilles.map((p) => (
            <li key={p.cle}>
              <button type="button" className={st.pastille} aria-label={`Retirer le filtre ${p.libelle}`} onClick={p.retirer}>{p.libelle} <Icone nom="croix" taille={14} /></button>
            </li>
          ))}
        </ul>
      )}
      <div className={s.actions}>
        <Bouton type="submit">Afficher</Bouton>
        <Bouton type="button" variante="discret" onClick={() => { const v = { services: [], offres: [], statuts: [], ...defaut }; setE(v); setTexte(""); afficher(v); }}>Réinitialiser les filtres</Bouton>
        {cleDefaut && (
          <BoutonsFiltresDefaut cle={cleDefaut} courant={{ q: versRecherche(e) }}
            onAppliquer={(d) => { if (typeof window !== "undefined" && window.location.search === "?onglet=recrutement" && d.q) routeur.replace(`/people-analytics?onglet=recrutement&${d.q}`); }} />
        )}
      </div>
    </form>
  );
}
