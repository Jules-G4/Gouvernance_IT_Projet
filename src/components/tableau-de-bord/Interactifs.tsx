"use client";
/**
 * Parties interactives du tableau de bord manager. Aucune ne calcule quoi que ce soit : chaque choix (périmètre, semaine, page de
 * « Jours d'absence ») redemande les chiffres AU SERVEUR, qui revalide la personne, sa vue et son équipe (RG-GTA-126).
 */
import Link, { useLinkStatus } from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { actionBlocTableauDeBord } from "@/app/(app)/tableau-de-bord/actions";
import { Banniere, Bouton, Tableau } from "@/components/ui/base";
import BoutonExport from "@/components/ui/BoutonExport";
import { Icone } from "@/components/ui/Icone";
import { EXPORT, TDB } from "@/lib/libelles";
import type { PerimetreTdb } from "@/lib/tableau-de-bord/calculs";
import { urlTableau } from "@/lib/tableau-de-bord/liens";
import { dateComplete } from "@/lib/tableau-de-bord/calculs";
import type { BlocJours, LigneJours } from "@/lib/tableau-de-bord/services";
import s from "./tdb.module.css";
import b from "@/components/ui/ui.module.css";

/** Texte visible tant que la nouvelle page se prépare (état « chargement » d'un bloc, M-TDB-32). */
function Attente() {
  const { pending } = useLinkStatus();
  return pending ? <span role="status" className={s.chargement}>{TDB.chargementBloc}</span> : null;
}

/** Lien de navigation (semaine) : il recharge la page depuis le serveur ; l'adresse ne porte que la semaine et le périmètre. */
export function LienChiffres({ href, children, discret }: { href: string; children: ReactNode; discret?: boolean }) {
  return (
    <Link href={href} className={`${b.bouton} ${discret ? b.discret : b.secondaire} ${b.compact}`}>
      {children}
      <Attente />
    </Link>
  );
}

export function FiltrePerimetre({ perimetre, semaine, annonce }: { perimetre: PerimetreTdb; semaine: string | null; annonce: string }) {
  const routeur = useRouter();
  const [attente, demarrer] = useTransition();
  const choisir = (p: PerimetreTdb) => {
    if (p !== perimetre) demarrer(() => routeur.push(urlTableau(p, semaine)));
  };
  return (
    <fieldset className={s.filtre} aria-busy={attente}>
      <legend>{TDB.afficherLes}</legend>
      {/* D-144 : boutons segmentés (radios natifs, mêmes valeurs) : le choix actif se voit d'un coup d'œil */}
      <div className={s.segments}>
        {(["equipes", "ligne"] as const).map((p) => (
          <label key={p} className={s.segment} data-actif={perimetre === p ? "oui" : undefined}>
            <input type="radio" name="perimetre-tdb" value={p} checked={perimetre === p} onChange={() => choisir(p)} className="sr-only" />
            {p === "equipes" ? TDB.mesEquipes : TDB.toutMaLigne}
          </label>
        ))}
      </div>
      <p className="texte-2"><Icone nom="info" taille={16} /> {TDB.aidePerimetre}</p>
      <p role="status" className="sr-only">{annonce}</p>
      {attente && <p role="status" className={s.chargement}>{TDB.chargementBloc}</p>}
    </fieldset>
  );
}

/** Erreur dans UN bloc : les autres restent affichés et aucune décision n'est perdue (M-TDB-33). */
export function BlocErreur({ message = TDB.erreurBloc }: { message?: string } = {}) {
  const routeur = useRouter();
  return (
    <Banniere statut="erreur" action={<Bouton variante="secondaire" compact onClick={() => routeur.refresh()}>{TDB.reessayer}</Bouton>}>
      <p>{message}</p>
    </Banniere>
  );
}

/**
 * Bloc « Jours d'absence du mois » (TB-08). Le serveur envoie la première page (25 lignes) ; « Afficher 25 de plus » redemande
 * le bloc au serveur (jamais 67 lignes chargées pour en masquer 42). Aucune mise en valeur d'un total, aucun tri par valeur.
 * Sur téléphone la carte est repliée (« 3 collaborateurs ▸ ») ; sur ordinateur elle est ouverte.
 */
/**
 * D-144, RG-GTA-155 : période des jours d'absence en dates (« du JJ/MM/AAAA au JJ/MM/AAAA »), le mois en cours par défaut.
 * Le navigateur n'envoie que deux dates dans l'adresse ; le serveur les revalide (periodeJours) et recalcule.
 */
export function BlocJoursClient({ jours, perimetre, ligneHierarchique, semaine = null, parDefaut }: { jours: BlocJours; perimetre: PerimetreTdb; ligneHierarchique: boolean; semaine?: string | null; parDefaut?: boolean }) {
  const routeur = useRouter();
  const [attente, demarrer] = useTransition();
  const [du, setDu] = useState(jours.du);
  const [au, setAu] = useState(jours.au);
  const periodeOk = du !== "" && au !== "" && du <= au;
  const [lignes, setLignes] = useState<LigneJours[]>(jours.lignes);
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState(false);
  const [ouvert, setOuvert] = useState(true);
  useEffect(() => {
    if (window.matchMedia("(max-width: 1023px)").matches) setOuvert(false);
  }, []);

  const plus = async () => {
    setOccupe(true);
    setErreur(false);
    try {
      const nombre = Math.ceil(lignes.length / 25) * 25 + 25;
      const r = await actionBlocTableauDeBord("jours", { perimetre, nombre, ...(parDefaut ? {} : { du: jours.du, au: jours.au }) });
      if (r.statut === "ok") setLignes((r.donnees as BlocJours).lignes);
      else setErreur(true);
    } catch {
      setErreur(true);
    }
    setOccupe(false);
  };
  // D-144 (retour d'Elsa PAYAN) : titre court « Jours d'absence », la période est dans les champs Du / Au ; un seul bloc, filtres et export sur une ligne
  const titre = TDB.titreJoursCourt;
  const legende = TDB.titreJours(dateComplete(jours.du), dateComplete(jours.au));
  return (
    <section className={`${s.bloc} ${s.carteJours}`} aria-labelledby="titre-jours">
      <details className={s.repliable} open={ouvert} onToggle={(e) => setOuvert((e.currentTarget as HTMLDetailsElement).open)}>
        <summary>
          <h2 id="titre-jours">{titre}</h2>
          <span className="sr-only"> ({jours.total} {jours.total > 1 ? "collaborateurs" : "collaborateur"})</span>
        </summary>
        <div className={s.bloc}>
          <div className={s.periode}>
          <form className={s.periodeForm} aria-busy={attente} onSubmit={(e) => { e.preventDefault(); if (periodeOk) demarrer(() => routeur.push(urlTableau(perimetre, semaine, { du, au }), { scroll: false })); }}>
            {/* D-146 : « Du » et « Au » sur la même ligne que leur date */}
            <label className={s.champLigne} htmlFor="jours-du"><span>Du</span><input id="jours-du" type="date" className={b.saisie} value={du} max={au || undefined} onChange={(e) => setDu(e.target.value)} /></label>
            <label className={s.champLigne} htmlFor="jours-au"><span>Au</span><input id="jours-au" type="date" className={b.saisie} value={au} min={du || undefined} onChange={(e) => setAu(e.target.value)} /></label>
            <Bouton type="submit" variante="secondaire" disabled={!periodeOk || attente}>Afficher</Bouton>
            {!parDefaut && <Bouton type="button" variante="discret" onClick={() => demarrer(() => routeur.push(urlTableau(perimetre, semaine), { scroll: false }))}>Revenir au mois en cours</Bouton>}
          </form>
            <span className={s.exportLigne}>
            <BoutonExport
              e={{
                tableau: "jours-absence-mois", titre: TDB.exportJoursTitre, parametres: { perimetre, ...(parDefaut ? {} : { du: jours.du, au: jours.au }) },
                phrase: "toutes-pages",
                avertissements: [
                  TDB.exportJoursPeriode(dateComplete(jours.du), dateComplete(jours.au), ligneHierarchique), TDB.exportJoursColonnes, EXPORT.absences,
                ],
              }}
              colonnes={["nom", "prenom", "jours"]} filtres={{}} tri={null} nbLignes={jours.total}
            />
            </span>
          </div>
          {jours.total > lignes.length && <p className={s.sousTitre}>{TDB.affichage(lignes.length, jours.total)}</p>}
          <Tableau
            legende={legende}
            colonnes={[{ cle: "nom", titre: TDB.colCollaborateur, sansTri: true }, { cle: "jours", titre: TDB.colJours, sansTri: true }]}
            lignes={lignes.map((l, i) => ({
              cle: `${i}`,
              cellules: {
                nom: <>{l.prenom} {l.nom}<span className="sr-only"> : {TDB.joursLecteur(l.prenom, l.nom, l.jours, `du ${dateComplete(jours.du)} au ${dateComplete(jours.au)}`)}</span></>,
                jours: <span className={s.jourLigne}>{TDB.jours(l.jours)}</span>,
              },
            }))}
          />
          {jours.total > lignes.length && (
            <div className={s.pagination}>
              <Bouton variante="secondaire" disabled={occupe} onClick={() => void plus()}>{TDB.afficherPlus}</Bouton>
              {occupe && <span role="status" className={s.chargement}>{TDB.chargementBloc}</span>}
              {erreur && <Banniere statut="erreur"><p>{TDB.erreurPerimetre}</p></Banniere>}
            </div>
          )}
        </div>
      </details>
    </section>
  );
}
