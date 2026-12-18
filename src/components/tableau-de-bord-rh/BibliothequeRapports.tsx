"use client";
/**
 * D-645 (RG-PA-BIB-01 à 03) : catalogue de la bibliothèque de rapports : recherche, filtre par thème, favoris et récents (gardés dans CE navigateur, sans donnée personnelle),
 * cartes qui disent la question RH avant le clic. Aucun calcul ici : un clic ouvre le rapport (le serveur calcule et confidentialise).
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { Bouton, Champ } from "@/components/ui/base";
import { classeBouton } from "@/components/ui/bouton-classes";
import { CATALOGUE, entreeParCode, rechercher, THEMES_BIB, type EntreeBib, type ThemeBib } from "@/lib/tableau-de-bord-rh/bibliotheque-regles";
import r from "./rapports-pa.module.css";

interface Props { ouvertCode: string | null; onOuvrir: (e: EntreeBib) => void; favoris: string[]; recents: string[]; onFavori: (code: string) => void; occupe: boolean }

export default function BibliothequeRapports({ ouvertCode, onOuvrir, favoris, recents, onFavori, occupe }: Props) {
  const [texte, setTexte] = useState("");
  const [theme, setTheme] = useState<ThemeBib | "tous">("tous");
  const filtre = texte.trim().length > 0 || theme !== "tous";
  const trouves = useMemo(() => rechercher(CATALOGUE, texte).filter((e) => theme === "tous" || e.theme === theme), [texte, theme]);
  const carte = (e: EntreeBib) => {
    const favori = favoris.includes(e.code);
    return (
      <li key={e.code} className={r.carteRapport} data-ouvert={ouvertCode === e.code ? "oui" : undefined}>
        <div className={r.carteHaut}>
          <h4>{e.titre}</h4>
          <button type="button" className={r.etoile} aria-pressed={favori} aria-label={favori ? `Retirer des favoris : ${e.titre}` : `Ajouter aux favoris : ${e.titre}`} onClick={() => onFavori(e.code)}>{favori ? "★" : "☆"}</button>
        </div>
        <p>{e.question}</p>
        <div className={r.carteActions}>
          {e.genre === "rapport"
            ? <Bouton type="button" variante="secondaire" compact disabled={occupe} aria-label={`Afficher le rapport : ${e.titre}`} onClick={() => onOuvrir(e)}>Afficher</Bouton>
            : <Link href={`/people-analytics?onglet=talent&vue=${e.vue}`} className={classeBouton({ variante: "secondaire", compact: true })} aria-label={`Afficher : ${e.titre}`}>Afficher</Link>}
        </div>
      </li>
    );
  };
  const liste = (titre: string, id: string, entrees: EntreeBib[]) => entrees.length > 0 && (
    <section key={id} aria-labelledby={`h-bib-${id}`} className={r.theme}>
      <h3 id={`h-bib-${id}`}>{titre}</h3>
      <ul className={r.cartes}>{entrees.map(carte)}</ul>
    </section>
  );
  const dansCatalogue = (codes: string[]) => codes.map((c) => entreeParCode(c)).filter((e): e is EntreeBib => !!e);
  return (
    <div className={r.theme}>
      <div className={r.recherche}>
        <Champ id="bib-recherche" type="search" libelle="Chercher un rapport ou une question" placeholder="Ex. : âge, source, absences…" value={texte} onChange={(e) => setTexte(e.target.value)} />
      </div>
      <ul className={r.pastilles} aria-label="Thèmes">
        {([{ code: "tous", titre: "Tous" }, ...THEMES_BIB] as { code: ThemeBib | "tous"; titre: string }[]).map((t) => (
          <li key={t.code}><button type="button" className={r.pastille} aria-pressed={theme === t.code} onClick={() => setTheme(t.code)}>{t.titre}</button></li>
        ))}
      </ul>
      {filtre ? (
        trouves.length ? <><p className="legende" role="status">{trouves.length} rapport{trouves.length > 1 ? "s" : ""} trouvé{trouves.length > 1 ? "s" : ""}.</p><ul className={r.cartes}>{trouves.map(carte)}</ul></>
          : <p className="legende" role="status">Aucun rapport ne correspond. Essaie un autre mot, ou retire le filtre de thème.</p>
      ) : (
        <>
          {liste("Mes favoris", "favoris", dansCatalogue(favoris))}
          {liste("Consultés récemment", "recents", dansCatalogue(recents).filter((e) => !favoris.includes(e.code)))}
          {THEMES_BIB.map((t) => liste(t.titre, t.code, CATALOGUE.filter((e) => e.theme === t.code)))}
        </>
      )}
    </div>
  );
}
