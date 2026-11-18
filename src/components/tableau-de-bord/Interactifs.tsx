"use client";
/**
 * Parties interactives du tableau de bord manager. Aucune ne calcule quoi que ce soit : chaque choix (périmètre, semaine, page de
 * « Jours d'absence ») redemande les chiffres AU SERVEUR, qui revalide la personne, sa vue et son équipe (RG-GTA-126).
 */
import Link, { useLinkStatus } from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { actionBlocTableauDeBord } from "@/app/(app)/tableau-de-bord/actions";
import { actionChangerVue } from "@/app/(app)/collaborateurs/actions";
import { Bouton, Tableau } from "@/components/ui/base";
import BoutonExport from "@/components/ui/BoutonExport";
import { Icone } from "@/components/ui/Icone";
import { EXPORT, TDB } from "@/lib/libelles";
import type { PerimetreTdb } from "@/lib/tableau-de-bord/calculs";
import { urlTableau } from "@/lib/tableau-de-bord/liens";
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
      <div className={s.choix}>
        <label>
          <input type="radio" name="perimetre-tdb" value="equipes" checked={perimetre === "equipes"} onChange={() => choisir("equipes")} />
          {TDB.mesEquipes}
        </label>
        <label>
          <input type="radio" name="perimetre-tdb" value="ligne" checked={perimetre === "ligne"} onChange={() => choisir("ligne")} />
          {TDB.toutMaLigne}
        </label>
      </div>
      <p className="texte-2"><Icone nom="info" taille={16} /> {TDB.aidePerimetre}</p>
      <p role="status" className="sr-only">{annonce}</p>
      {attente && <p role="status" className={s.chargement}>{TDB.chargementBloc}</p>}
    </fieldset>
  );
}

/** Erreur dans UN bloc : les autres restent affichés et aucune décision n'est perdue (M-TDB-33). */
export function BlocErreur() {
  const routeur = useRouter();
  return (
    <div className={s.erreurBloc} role="alert">
      <p>{TDB.erreurBloc}</p>
      <Bouton variante="secondaire" compact onClick={() => routeur.refresh()}>{TDB.reessayer}</Bouton>
    </div>
  );
}

export function BoutonVueCollaborateur() {
  const [occupe, setOccupe] = useState(false);
  return (
    <Bouton
      variante="secondaire" pleineLargeurMobile disabled={occupe}
      onClick={async () => {
        setOccupe(true);
        try {
          const r = await actionChangerVue("collaborateur");
          if (r.statut === "ok") { window.location.assign("/"); return; }
        } catch { /* le choix reste possible dans le sélecteur de vue */ }
        setOccupe(false);
      }}
    >
      {TDB.passerVueCollaborateur}
    </Bouton>
  );
}

/**
 * Bloc « Jours d'absence du mois » (TB-08). Le serveur envoie la première page (25 lignes) ; « Afficher 25 de plus » redemande
 * le bloc au serveur (jamais 67 lignes chargées pour en masquer 42). Aucune mise en valeur d'un total, aucun tri par valeur.
 * Sur téléphone la carte est repliée (« 3 collaborateurs ▸ ») ; sur ordinateur elle est ouverte.
 */
export function BlocJoursClient({ jours, perimetre, ligneHierarchique }: { jours: BlocJours; perimetre: PerimetreTdb; ligneHierarchique: boolean }) {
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
      const r = await actionBlocTableauDeBord("jours", { perimetre, nombre });
      if (r.statut === "ok") setLignes((r.donnees as BlocJours).lignes);
      else setErreur(true);
    } catch {
      setErreur(true);
    }
    setOccupe(false);
  };
  const titre = TDB.titreJours(jours.mois);
  const perimetreLibelle = ligneHierarchique ? TDB.toutMaLigne : TDB.mesEquipes;
  return (
    <section className={s.bloc} aria-labelledby="titre-jours">
      <details className={s.repliable} open={ouvert} onToggle={(e) => setOuvert((e.currentTarget as HTMLDetailsElement).open)}>
        <summary>
          <h2 id="titre-jours" style={{ margin: 0 }}>{titre}</h2>
          <span className="sr-only"> ({jours.total} {jours.total > 1 ? "collaborateurs" : "collaborateur"})</span>
        </summary>
        <div className={s.bloc}>
          <p className={s.sousTitre}>{perimetreLibelle} · {TDB.sousTitreJours}</p>
          <div className={s.actionsBloc}>
            <BoutonExport
              e={{
                tableau: "jours-absence-mois", titre: TDB.exportJoursTitre, parametres: { perimetre },
                phrase: "toutes-pages",
                avertissements: [
                  TDB.exportJoursPeriode(jours.mois, jours.annee, ligneHierarchique), TDB.exportJoursColonnes, EXPORT.absences,
                ],
              }}
              colonnes={["nom", "prenom", "jours"]} filtres={{}} tri={null} nbLignes={jours.total}
            />
          </div>
          {jours.total > lignes.length && <p className={s.sousTitre}>{TDB.affichage(lignes.length, jours.total)}</p>}
          <Tableau
            legende={titre}
            colonnes={[{ cle: "nom", titre: TDB.colCollaborateur, sansTri: true }, { cle: "jours", titre: TDB.colJours, sansTri: true }]}
            lignes={lignes.map((l, i) => ({
              cle: `${i}`,
              cellules: {
                nom: <>{l.prenom} {l.nom}<span className="sr-only"> : {TDB.joursLecteur(l.prenom, l.nom, l.jours, jours.mois)}</span></>,
                jours: <span className={s.jourLigne}>{TDB.jours(l.jours)}</span>,
              },
            }))}
          />
          {jours.total > lignes.length && (
            <div className={s.pagination}>
              <Bouton variante="secondaire" disabled={occupe} onClick={() => void plus()}>{TDB.afficherPlus}</Bouton>
              {occupe && <span role="status" className={s.chargement}>{TDB.chargementBloc}</span>}
              {erreur && <span role="alert" className="erreur">{TDB.erreurPerimetre}</span>}
            </div>
          )}
        </div>
      </details>
    </section>
  );
}
