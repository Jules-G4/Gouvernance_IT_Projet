"use client";
/**
 * Bloc « Mes tâches » de l'accueil v2 (D-102, M-ACC-10 à 18) : présentation seule. Il reçoit le résultat déjà composé par le serveur
 * (src/lib/accueil-faire-maintenant.ts : mêmes sources, mêmes droits) ; rien n'est lu, filtré ni mémorisé ici.
 * Deux groupes « À faire » et « En cours », 5 lignes au plus chacun, un seul bouton par ligne ; le bouton arrive avec le halo « Y aller »
 * quand la page a un chemin accompagné. Bascule « Par tâche / Par onglet » (D-141) : simple regroupement d'affichage, jamais mémorisé.
 * D-141, RG-GTA-150 : case « C'est fait » sur chaque ligne : l'action serveur relit la session et la carte, la page est recalculée ;
 * la tâche revient dès qu'il y a du nouveau. « Tout réafficher » efface les masques de la vue.
 */
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { actionMasquerTache, actionReafficherTaches } from "@/app/(app)/accueil/actions";
import { Bouton, Carte, LienBouton } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { BlocErreur } from "@/components/tableau-de-bord/Interactifs";
import { FAIRE } from "@/lib/libelles";
import EtatDuJour from "./EtatDuJour";
import type { EtatJour } from "@/lib/accueil-phrases";
import type { ReactNode } from "react";
import { THEMES, lienAvecHalo, themeDe, type CarteFaire, type LigneFaire } from "@/lib/accueil-faire-maintenant";
import st from "./accueil.module.css";

/** Case « C'est fait » : masque la tâche jusqu'à du nouveau (RG-GTA-150). */
function CaseFait({ l }: { l: LigneFaire }) {
  const routeur = useRouter();
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState(false);
  return (
    <span className={st.caseFait}>
      <input
        type="checkbox" aria-label={FAIRE.cocher(l.texte)} title="C'est fait" disabled={enCours}
        onChange={(e) => {
          if (!e.target.checked) return;
          setErreur(false);
          demarrer(async () => {
            const r = await actionMasquerTache(l.id);
            if (r.statut === "ok") routeur.refresh();
            else { e.target.checked = false; setErreur(true); }
          });
        }}
      />
      {erreur && <span role="alert" className={st.tacheErreur}>{FAIRE.erreurMasquer}</span>}
    </span>
  );
}

function Ligne({ l, enCours }: { l: LigneFaire; enCours: boolean }) {
  return (
    <li className={st.tacheLigne}>
      <CaseFait l={l} />
      <span className={st.tachePastille} aria-hidden="true"><Icone nom={l.attention ? "attention" : enCours ? "historique" : "fichier"} taille={20} /></span>
      {/* « En retard » (triangle + mot) et le thème sont du texte généré par la feuille de style : le texte de la ligne reste celui de la règle */}
      <p className={st.tacheTexte} data-theme={themeDe(l.lien.href)} data-retard={l.attention ? FAIRE.enRetard : undefined}>
        {l.attention && <span className={st.iconeRetard} aria-hidden="true"><Icone nom="attention" taille={16} /></span>}
        {l.attention && <span className="sr-only">Attention : </span>}{l.texte}
      </p>
      <LienBouton href={lienAvecHalo(l.lien.href)} variante="discret" compact>{l.lien.libelle}</LienBouton>
    </li>
  );
}

function Groupe({ id, titre, lignes, vide, enCours, autres }: { id: string; titre: string; lignes: LigneFaire[]; vide: string; enCours: boolean; autres?: number }) {
  return (
    <section aria-labelledby={id} className={lignes.length === 0 && !autres ? `${st.tacheGroupe} ${st.tacheGroupeVide}` : st.tacheGroupe}>
      <h3 id={id} className={st.titreGroupe}>{titre} ({lignes.length + (autres ?? 0)})</h3>
      {lignes.length === 0 ? <p className={st.tacheVide}>{vide}</p> : <ul className={st.faireListe}>{lignes.map((l) => <Ligne key={l.id} l={l} enCours={enCours} />)}</ul>}
      {autres ? <p className={st.tacheAutres}>{FAIRE.autres(autres)}</p> : null}
    </section>
  );
}

/** « N tâches masquées · Tout réafficher » (RG-GTA-150). */
function Masquees({ n }: { n: number }) {
  const routeur = useRouter();
  const [enCours, demarrer] = useTransition();
  return (
    <p className={st.tacheAutres}>
      {FAIRE.masquees(n)}{" "}
      <Bouton variante="discret" compact disabled={enCours} onClick={() => demarrer(async () => { const r = await actionReafficherTaches(); if (r.statut === "ok") routeur.refresh(); })}>{FAIRE.reafficher}</Bouton>
    </p>
  );
}

/**
 * En-tête (retour d'Elsa PAYAN) : l'état du jour (Jules le dit dans sa bulle) et la progression « Où tu en es » sont DANS ce bloc, une seule fois ;
 * puis les groupes. Les sources ne changent pas ; « Tout est à jour » reste interdit si une source est en panne.
 */
export default function CarteFaireMaintenant({ carte, etat, progression }: { carte: CarteFaire; etat?: EtatJour | null; progression?: ReactNode }) {
  const [theme, setTheme] = useState(false);
  const lignes = carte.etat === "lignes" ? carte.lignes : [];
  const aFaire = lignes.filter((l) => !l.information);
  const enCours = lignes.filter((l) => l.information);
  return (
    <Carte accent aria-labelledby="titre-faire-maintenant" className={st.faire}>
      <div className={st.tachesEnTete}>
        <h2 id="titre-faire-maintenant">{FAIRE.titre}</h2>
        {carte.etat === "lignes" && (
          <div role="group" aria-label={FAIRE.vue} className={st.bascule}>
            <button type="button" aria-pressed={!theme} onClick={() => setTheme(false)}>{FAIRE.parUrgence}</button>
            <button type="button" aria-pressed={theme} onClick={() => setTheme(true)}>{FAIRE.parTheme}</button>
          </div>
        )}
      </div>
      {etat !== undefined && <EtatDuJour etat={etat} />}
      {progression}
      {/* ANO-RA-02 et 03 : quand la bulle de Jules dit déjà « Tout est à jour » ou la panne, le bloc ne le répète pas */}
      {carte.etat === "a_jour" && etat?.genre !== "a_jour" && <p>{FAIRE.aJour}</p>}
      {carte.etat === "panne" && etat?.genre !== "panne" && <BlocErreur message={FAIRE.erreurCarte} />}
      {carte.etat === "lignes" && carte.panne && etat?.genre !== "panne" && <BlocErreur message={FAIRE.erreurPartielle} />}
      {carte.etat === "lignes" && !theme && (
        <>
          <Groupe id="taches-a-faire" titre={FAIRE.aFaire} lignes={aFaire} vide={FAIRE.rienAFaire} enCours={false} autres={carte.autres} />
          <Groupe id="taches-en-cours" titre={FAIRE.enCours} lignes={enCours} vide={FAIRE.rienEnCours} enCours autres={carte.autresEnCours} />
        </>
      )}
      {carte.etat === "lignes" && theme && THEMES.map((t) => {
        const l = lignes.filter((x) => themeDe(x.lien.href) === t);
        return l.length === 0 ? null : (
          <section key={t} aria-label={t} className={st.tacheGroupe}>
            <h3 className={st.titreGroupe}>{t} ({l.length})</h3>
            <ul className={st.faireListe}>{l.map((x) => <Ligne key={x.id} l={x} enCours={!!x.information} />)}</ul>
          </section>
        );
      })}
      {carte.etat !== "panne" && carte.masquees ? <Masquees n={carte.masquees} /> : null}
    </Carte>
  );
}
