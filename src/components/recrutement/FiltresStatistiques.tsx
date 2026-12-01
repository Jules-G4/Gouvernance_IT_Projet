"use client";
/**
 * Filtres des statistiques de recrutement (D-140, RG-STA-01 à 03) : services (« domaine »), offres cherchées par leur nom avec suggestions,
 * statuts d'offre, période « Du … au … ». Le navigateur n'envoie que des CHOIX dans l'adresse (codes, identifiants, dates) ; le serveur
 * les relit (lireFiltreStats) et recalcule tout. Bouton « Afficher » : un seul calcul par validation.
 */
import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Bouton, Champ, Choix } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { LIBELLE_STATUT } from "@/lib/recrutement/regles";
import { STATUTS_STATS, versRecherche, type FiltreStats, type StatutStats } from "@/lib/recrutement/statistiques-regles";
import { suggerer, type Suggestion } from "@/lib/recrutement/suggestions";
import ListeSuggestions, { clavierSuggestions, proprietesCombobox } from "./ListeSuggestions";
import f from "./filtres.module.css";
import s from "./recrutement.module.css";

export default function FiltresStatistiques({ filtre, offres, services, defaut }: {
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
  const afficher = (cible: FiltreStats) => routeur.push(`/recrutement/statistiques?${versRecherche(cible)}`);

  return (
    <form className={s.filtresStats} aria-label="Filtres des statistiques" onSubmit={(ev) => { ev.preventDefault(); afficher(e); }}>
      <fieldset className={s.groupeFiltre}>
        <legend>Service</legend>
        <div className={s.choixLigne}>
          {services.map((x) => <Choix key={x.code} checked={e.services.includes(x.code)} onChange={() => basculer("services", x.code)}>{x.libelle}</Choix>)}
        </div>
      </fieldset>
      <fieldset className={s.groupeFiltre}>
        <legend>Statut de l&apos;offre</legend>
        <div className={s.choixLigne}>
          {STATUTS_STATS.map((x: StatutStats) => <Choix key={x} checked={e.statuts.includes(x)} onChange={() => basculer("statuts", x)}>{LIBELLE_STATUT[x]}</Choix>)}
        </div>
      </fieldset>
      <div className={s.ligneFiltres}>
        <div className={f.champBarre}>
          <Champ
            id={`${idBase}-recherche`} type="text" inputMode="search" libelle="Rechercher une offre" placeholder="Tape le début du nom, par ex. : Pa"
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
      {e.offres.length > 0 && (
        <ul className={f.pastilles} aria-label="Offres choisies">
          {e.offres.map((id) => {
            const nom = offres.find((o) => o.id === id)?.intitule ?? "Offre";
            return (
              <li key={id}>
                <button type="button" className={f.pastille} aria-label={`Retirer l'offre ${nom}`} onClick={() => setE({ ...e, offres: e.offres.filter((y) => y !== id) })}>
                  <span>Offre : {nom}</span><Icone nom="croix" taille={16} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className={s.actions}>
        <Bouton type="submit">Afficher</Bouton>
        <Bouton type="button" variante="discret" onClick={() => { const v = { services: [], offres: [], statuts: [], ...defaut }; setE(v); setTexte(""); afficher(v); }}>Réinitialiser les filtres</Bouton>
      </div>
    </form>
  );
}
