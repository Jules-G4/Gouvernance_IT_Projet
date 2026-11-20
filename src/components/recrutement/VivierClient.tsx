"use client";
/**
 * VIV-01 : liste du vivier (RG-VIV-07, 10, 11, 13). Ordre alphabétique, jamais de score ni de classement ; ni e-mail ni téléphone dans la liste ;
 * aucun bouton d'export. Colonnes masquables (Nom, Prénom et État restent), choix gardé pour la session seulement (QMV-03).
 * Sous 1024 px : cartes empilées, filtres derrière « Filtrer », colonnes toujours toutes visibles.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { actionListeVivier } from "@/app/(app)/recrutement/actions";
import BulleJules from "@/components/jules/BulleJules";
import { JulesState } from "@/components/jules/Jules";
import { Badge, Banniere, Bouton, Champ, Choix, LienBouton, Repliable, Selecteur, Tableau, type ColonneTableau } from "@/components/ui/base";
import { Toast } from "@/components/ui/interactifs";
import { useEcranMobile } from "@/lib/ecran-mobile";
import { ALT_JULES } from "@/lib/libelles";
import { dateFr } from "@/lib/recrutement/regles";
import type { ListeVivier } from "@/lib/recrutement/vivier";
import { ETIQUETTES, libelleEtiquette } from "@/lib/recrutement/vivier-regles";
import PanneauVivier, { BadgeEtat } from "./PanneauVivier";
import s from "./vivier.module.css";

/** M-VIV-01 : phrase de Jules, toujours la même, sans nom ni nombre. */
const PHRASE_JULES = "Je ne classe personne : c'est toi qui choisis qui contacter.";
const MASQUABLES = [{ cle: "etiquettes", titre: "Étiquettes" }, { cle: "offre", titre: "Offre d'origine" }, { cle: "jusqua", titre: "Jusqu'au" }] as const;
const pluriel = (n: number, un: string, plus: string) => (n > 1 ? plus : un);

interface Filtres { etiquettes: string[]; competence: string; nom: string; offreId: string }
const AUCUN: Filtres = { etiquettes: [], competence: "", nom: "", offreId: "" };

export default function VivierClient({ initial }: { initial: ListeVivier | null }) {
  const mobile = useEcranMobile();
  const [liste, setListe] = useState<ListeVivier | null>(initial);
  const [indispo, setIndispo] = useState(initial === null);
  const [chargement, setChargement] = useState(false);
  const [filtres, setFiltres] = useState<Filtres>(AUCUN);
  const [masquees, setMasquees] = useState<string[]>([]);
  const [menu, setMenu] = useState(false);
  const [ouverte, setOuverte] = useState<string | null>(null);
  const [message, setMessage] = useState<ReactNode | null>(null);
  /** Dernière combinaison de filtres demandée : évite de relire la liste qu'on vient de recevoir (aussi en mode développement, où l'effet est joué deux fois). */
  const derniers = useRef(JSON.stringify(AUCUN));

  const charger = useCallback(async (f: Filtres) => {
    setChargement(true);
    try {
      const r = await actionListeVivier({ ...f, offreId: f.offreId || undefined });
      if ("vivier" in r) { setListe(r.vivier); setIndispo(false); } else setIndispo(true);
    } catch { setIndispo(true); }
    setChargement(false);
  }, []);
  // Les filtres se relancent seuls (saisie retardée de 300 ms) ; la première lecture vient de la page.
  useEffect(() => {
    const cle = JSON.stringify(filtres);
    if (cle === derniers.current) return;
    derniers.current = cle;
    const t = setTimeout(() => { charger(filtres); }, 300);
    return () => clearTimeout(t);
  }, [filtres, charger]);

  const nbFiltres = filtres.etiquettes.length + (filtres.competence ? 1 : 0) + (filtres.nom ? 1 : 0) + (filtres.offreId ? 1 : 0);
  const effacer = () => setFiltres(AUCUN);

  const colonnes: ColonneTableau[] = [
    { cle: "nom", titre: "Nom", obligatoire: true },
    { cle: "prenom", titre: "Prénom", obligatoire: true },
    ...MASQUABLES.filter((c) => mobile || !masquees.includes(c.cle)).map((c) => ({ cle: c.cle, titre: c.titre })),
    { cle: "etat", titre: "État", obligatoire: true },
  ];
  const lignes = (liste?.lignes ?? []).map((l) => ({
    cle: l.id,
    cellules: {
      nom: <button type="button" className={s.nomBouton} onClick={() => setOuverte(l.id)} aria-label={`Ouvrir la fiche de ${l.prenom} ${l.nom}`}>{l.nom}</button>,
      prenom: l.prenom,
      etiquettes: <ul className={s.etiquettes}>{l.etiquettes.map((e) => <li key={e}><Badge statut="neutre">{libelleEtiquette(e)}</Badge></li>)}</ul>,
      offre: l.offreOrigine,
      jusqua: dateFr(l.expireLe),
      etat: <span className={s.etiquettes}><BadgeEtat etat={l.etat} bientot={l.bientot} /></span>,
    },
  }));

  const filtresUi = (
    <div className={s.pile}>
      <div className={s.filtres}>
        <Selecteur id="viv-f-etiquette" libelle="Étiquette" value="" onChange={(e) => { const v = e.target.value; if (v && !filtres.etiquettes.includes(v)) setFiltres({ ...filtres, etiquettes: [...filtres.etiquettes, v] }); }}>
          <option value="">Ajouter un filtre</option>
          {ETIQUETTES.map((e) => <option key={e.code} value={e.code}>{e.libelle}</option>)}
        </Selecteur>
        <Champ id="viv-f-competence" libelle="Compétence" aide="Écris le mot exact, par exemple « SIRH »." value={filtres.competence} onChange={(e) => setFiltres({ ...filtres, competence: e.target.value })} maxLength={100} />
        <Champ id="viv-f-nom" libelle="Nom ou prénom" value={filtres.nom} onChange={(e) => setFiltres({ ...filtres, nom: e.target.value })} maxLength={100} />
        <Selecteur id="viv-f-offre" libelle="Offre d'origine" value={filtres.offreId} onChange={(e) => setFiltres({ ...filtres, offreId: e.target.value })}>
          <option value="">Toutes</option>
          {(liste?.offresOrigine ?? []).map((o) => <option key={o.id} value={o.id}>{o.intitule}</option>)}
        </Selecteur>
      </div>
      {filtres.etiquettes.length > 0 && (
        <ul className={s.puces} aria-label="Filtres actifs">
          {filtres.etiquettes.map((e) => (
            <li key={e}><Bouton variante="secondaire" compact onClick={() => setFiltres({ ...filtres, etiquettes: filtres.etiquettes.filter((x) => x !== e) })} aria-label={`Retirer le filtre ${libelleEtiquette(e)}`}>Étiquette : {libelleEtiquette(e)} ✕</Bouton></li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <div className={s.pile}>
      <div className={s.entete}><h1>Vivier</h1></div>

      {indispo && (
        <div className={s.indispo}>
          <Banniere statut="erreur" role="alert"><p>Le vivier est momentanément indisponible. Tes autres écrans fonctionnent. Réessaie dans un instant ; si cela continue, préviens l'équipe technique.</p></Banniere>
          <Bouton variante="secondaire" onClick={() => charger(filtres)} disabled={chargement}>Réessayer</Bouton>
        </div>
      )}

      {!indispo && liste && (
        <>
          <div className={s.bannieres}>
            {liste.expirentBientot > 0 && <Banniere statut="info"><p>{liste.expirentBientot} {pluriel(liste.expirentBientot, "fiche expire", "fiches expirent")} dans les 30 jours.</p></Banniere>}
            <p className="legende" role="status">{liste.purgees30} {pluriel(liste.purgees30, "fiche purgée", "fiches purgées")} ces 30 derniers jours (expiration ou retrait).</p>
          </div>

          {liste.total === 0 ? (
            <JulesState etat="vide" titre="Le vivier est vide." texte="Ajoute une personne depuis la fiche d'un candidat refusé." alt={ALT_JULES.ordiVide} action={<LienBouton href="/recrutement">Aller aux offres</LienBouton>} />
          ) : (
            <>
              {mobile ? <Repliable resume={`Filtrer${nbFiltres ? ` (${nbFiltres})` : ""}`}>{filtresUi}</Repliable> : filtresUi}
              <div className={s.barreOutils}>
                <p className="legende" role="status">{liste.lignes.length} {pluriel(liste.lignes.length, "personne", "personnes")} · classées par ordre alphabétique</p>
                <span className={s.etiquettes}>
                  {nbFiltres > 0 && <Bouton variante="discret" compact onClick={effacer}>Effacer les filtres</Bouton>}
                  {!mobile && <Bouton variante="secondaire" compact icone="colonnes" aria-expanded={menu} onClick={() => setMenu(!menu)}>Colonnes</Bouton>}
                </span>
              </div>
              {menu && !mobile && (
                <div className={s.menuColonnes} role="group" aria-label="Colonnes affichées">
                  <Choix checked disabled>Nom, prénom et état (toujours affichés)</Choix>
                  {MASQUABLES.map((c) => <Choix key={c.cle} checked={!masquees.includes(c.cle)} onChange={(e) => setMasquees(e.target.checked ? masquees.filter((x) => x !== c.cle) : [...masquees, c.cle])}>{c.titre}</Choix>)}
                </div>
              )}
              <div className={s.tableau} aria-busy={chargement}>
                {chargement && lignes.length === 0 && <p role="status">Chargement du vivier…</p>}
                <Tableau
                  legende="Fiches du vivier, par ordre alphabétique" colonnes={colonnes} lignes={lignes}
                  vide={{ titre: "Aucune personne ne correspond à ces critères.", action: <Bouton variante="secondaire" onClick={effacer}>Effacer les filtres</Bouton> }}
                />
              </div>
            </>
          )}
          <BulleJules role="status"><p>{PHRASE_JULES}</p></BulleJules>
        </>
      )}

      {ouverte && <PanneauVivier ficheId={ouverte} onFermer={() => setOuverte(null)} onMessage={setMessage} onChange={() => charger(filtres)} />}
      {message && <Toast type="succes" onFermer={() => setMessage(null)}>{message}</Toast>}
    </div>
  );
}
