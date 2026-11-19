"use client";
/**
 * Bloc « À corriger » interactif et fenêtres de décision (E-08, E-09, §6.6 et §6.9).
 * Les listes ne proposent que les valeurs autorisées (une valeur inconnue n'est jamais gardée, D-036).
 * « Corriger et valider » reste actif : s'il manque une valeur, le message s'affiche sous le champ.
 */
import { urlSuivi } from "@/lib/liens";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import AccesRefuse from "@/components/pages/AccesRefuse";
import ui from "@/components/ui/ui.module.css";
import { Banniere, Bouton, Champ, Choix, GroupeChoix, MessageErreurChamp, Selecteur, ZoneTexte } from "@/components/ui/base";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import { MOTIFS_REJET } from "@/lib/import/constantes";
import { COMMUN, MESSAGES_INC } from "@/lib/libelles";
import { actionConversion, actionRejeter, actionValider, type ResultatAction } from "./actions";
import s from "@/components/pages/pages.module.css";

export interface ColonneACorriger {
  colonne: string;
  libelle: string;
  options: string[] | null; // listes fermées
  proposition: string | null; // taux proposé (affichage)
}

const SANS_MANAGER = "__sans_manager__";

export default function FormulaireDecision({
  id, ligne, idCollaborateur, nom, email, existant, colonnes, conversionAcceptee, collaborateurs, subordonnesLaisses,
}: {
  id: string;
  ligne: number;
  idCollaborateur: number;
  nom: string;
  email: string;
  existant: boolean;
  colonnes: ColonneACorriger[];
  conversionAcceptee: boolean | null;
  collaborateurs: { id: number; libelle: string }[];
  /** Calculés par le serveur (RG-GTA-35) */
  subordonnesLaisses: number[];
}) {
  const routeur = useRouter();
  const [valeurs, setValeurs] = useState<Record<string, string>>({});
  const [modeManager, setModeManager] = useState<"choisir" | "sans" | "">("");
  const [conversion, setConversion] = useState(conversionAcceptee);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [fenetre, setFenetre] = useState<"valider" | "rejeter" | null>(null);
  const [motif, setMotif] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [erreurMotif, setErreurMotif] = useState<string | null>(null);
  const [acces, setAcces] = useState(true);
  const [enCours, demarrer] = useTransition();
  const refs = useRef<Record<string, HTMLElement | null>>({});

  if (!acces) return <AccesRefuse />;

  const traiter = (r: ResultatAction, apresSucces: () => void) => {
    if ("acces" in r) return setAcces(false);
    if (r.ok) return apresSucces();
    if ("retourListe" in r && r.retourListe) {
      routeur.push(urlSuivi("incoherences"));
      return;
    }
    setFenetre(null);
    if ("champ" in r && r.champ) {
      setErreurs({ [r.champ]: r.message });
      setTimeout(() => refs.current[r.champ!]?.focus(), 0);
    } else setMessage(r.message);
  };

  const changerConversion = (choix: "accepter" | "refuser" | "changer") =>
    demarrer(async () => {
      const r = await actionConversion(id, choix);
      traiter(r, () => setConversion(choix === "accepter" ? true : choix === "refuser" ? false : null));
    });

  // Contrôle « valeur choisie » avant d'ouvrir la fenêtre (M-INC-07)
  const ouvrirValidation = () => {
    setMessage(null);
    const e: Record<string, string> = {};
    for (const c of colonnes) {
      if (c.colonne === "taux_temps_travail" && conversion === true) continue;
      if (c.colonne === "id_manager") {
        if (modeManager === "sans") continue;
        if (modeManager === "" || !(valeurs.id_manager ?? "").trim()) e[c.colonne] = MESSAGES_INC.m07(c.libelle);
        continue;
      }
      if (!(valeurs[c.colonne] ?? "").trim()) e[c.colonne] = MESSAGES_INC.m07(c.libelle);
    }
    setErreurs(e);
    const premier = Object.keys(e)[0];
    if (premier) return refs.current[premier]?.focus();
    setFenetre("valider");
  };

  const valider = () =>
    demarrer(async () => {
      const corrections = { ...valeurs };
      if (modeManager === "sans") corrections.id_manager = SANS_MANAGER;
      if (corrections.id_manager && corrections.id_manager !== SANS_MANAGER) corrections.id_manager = corrections.id_manager.split(/\s/)[0];
      const r = await actionValider(id, corrections, commentaire);
      traiter(r, () => routeur.push(urlSuivi("incoherences")));
    });

  const rejeter = () => {
    if (!motif) {
      setErreurMotif(MESSAGES_INC.m11);
      return;
    }
    demarrer(async () => {
      const r = await actionRejeter(id, motif, commentaire);
      traiter(r, () => routeur.push(urlSuivi("incoherences")));
    });
  };

  const champCommentaire = (
    <ZoneTexte
      id="commentaire" libelle={MESSAGES_INC.commentaire} maxLength={255} value={commentaire} onChange={(e) => setCommentaire(e.target.value)}
      aide={`${MESSAGES_INC.compteur(commentaire.length)} · ${MESSAGES_INC.rappelCommentaire}`}
    />
  );

  return (
    <>
      <div className={s.pile}>
        {colonnes.map((c) => {
          const err = erreurs[c.colonne];
          const idChamp = `correction-${c.colonne}`;
          const libelleChamp = `${c.colonne === "salaire_brut_mensuel" ? MESSAGES_INC.nouveauSalaire : c.colonne === "taux_temps_travail" ? MESSAGES_INC.nouveauTaux : `${MESSAGES_INC.nouvelleValeur} — ${c.libelle}`} *`;
          if (c.colonne === "taux_temps_travail" && c.proposition) {
            return (
              <div key={c.colonne} className={s.pileSerree}>
                {conversion === true ? (
                  <p role="status">
                    {MESSAGES_INC.conversionAcceptee(c.proposition)} ·{" "}
                    <Bouton variante="discret" compact aria-label={MESSAGES_INC.changerAccessible} onClick={() => changerConversion("changer")} disabled={enCours}>
                      {MESSAGES_INC.changer}
                    </Bouton>
                    <br />
                    <span className="legende">{MESSAGES_INC.resteAValider}</span>
                  </p>
                ) : conversion === false ? (
                  <>
                    <p>{MESSAGES_INC.conversionRefusee}</p>
                    <Champ id={idChamp} ref={(el) => { refs.current[c.colonne] = el; }} libelle={`${MESSAGES_INC.nouveauTaux} *`} inputMode="decimal" aide={MESSAGES_INC.aideTaux}
                      value={valeurs[c.colonne] ?? ""} onChange={(e) => setValeurs({ ...valeurs, [c.colonne]: e.target.value })} />
                    <p><Bouton variante="discret" compact aria-label={MESSAGES_INC.changerAccessible} onClick={() => changerConversion("changer")} disabled={enCours}>{MESSAGES_INC.changer}</Bouton></p>
                  </>
                ) : (
                  <div className={s.ligneActions}>
                    <Bouton variante="secondaire" onClick={() => changerConversion("accepter")} disabled={enCours}>{MESSAGES_INC.accepterConversion}</Bouton>
                    <Bouton variante="secondaire" onClick={() => changerConversion("refuser")} disabled={enCours}>{MESSAGES_INC.refuserConversion}</Bouton>
                  </div>
                )}
                {err && <MessageErreurChamp id={`${idChamp}-erreur`}>{err}</MessageErreurChamp>}
              </div>
            );
          }
          if (c.colonne === "id_manager") {
            return (
              <GroupeChoix key={c.colonne} legende={`${MESSAGES_INC.nouveauManager} *`}>
                <Choix type="radio" name="mode-manager" checked={modeManager === "choisir"} onChange={() => setModeManager("choisir")} ref={(el) => { refs.current[c.colonne] = el; }}>
                  {MESSAGES_INC.choisirCollaborateur}
                </Choix>
                {modeManager === "choisir" && (
                  <>
                    <input id={idChamp} className={ui.saisie} list="liste-collaborateurs" aria-label={MESSAGES_INC.choisirCollaborateur} aria-invalid={err ? true : undefined} aria-describedby={err ? `${idChamp}-erreur` : undefined}
                      value={valeurs.id_manager ?? ""} onChange={(e) => setValeurs({ ...valeurs, id_manager: e.target.value })} />
                    <datalist id="liste-collaborateurs">
                      {collaborateurs.map((x) => <option key={x.id} value={`${x.id} — ${x.libelle}`} />)}
                    </datalist>
                  </>
                )}
                <Choix type="radio" name="mode-manager" checked={modeManager === "sans"} onChange={() => setModeManager("sans")}>
                  {MESSAGES_INC.sansManager}
                </Choix>
                {modeManager === "sans" && <p className="legende">{MESSAGES_INC.aideSansManager}</p>}
                {err && <MessageErreurChamp id={`${idChamp}-erreur`}>{err}</MessageErreurChamp>}
              </GroupeChoix>
            );
          }
          return (
            <div key={c.colonne} className={s.pileSerree}>
              {c.options ? (
                <Selecteur id={idChamp} ref={(el) => { refs.current[c.colonne] = el; }} libelle={libelleChamp} erreur={err}
                  value={valeurs[c.colonne] ?? ""} onChange={(e) => setValeurs({ ...valeurs, [c.colonne]: e.target.value })}>
                  <option value="">{MESSAGES_INC.choisirValeur(c.options.join(", "))}</option>
                  {c.options.map((o) => <option key={o} value={o}>{o}</option>)}
                </Selecteur>
              ) : (
                <Champ id={idChamp} ref={(el) => { refs.current[c.colonne] = el; }} libelle={libelleChamp} inputMode="decimal" erreur={err}
                  aide={c.colonne === "salaire_brut_mensuel" ? MESSAGES_INC.aideSalaire : c.colonne === "taux_temps_travail" ? MESSAGES_INC.aideTaux : undefined}
                  value={valeurs[c.colonne] ?? ""} onChange={(e) => setValeurs({ ...valeurs, [c.colonne]: e.target.value })} />
              )}
            </div>
          );
        })}
      </div>

      {message && <Banniere statut="erreur">{message}</Banniere>}

      {/* Boutons séparés : « Rejeter » à gauche, « Corriger et valider » à droite (§6.4) */}
      <div className={s.entre}>
        <Bouton variante="secondaire" pleineLargeurMobile onClick={() => { setMessage(null); setFenetre("rejeter"); }}>{MESSAGES_INC.rejeterLigne}</Bouton>
        <Bouton pleineLargeurMobile onClick={ouvrirValidation}>{MESSAGES_INC.corrigerValider}</Bouton>
      </div>

      {fenetre === "valider" && (
        <FenetreConfirmation
          titre={MESSAGES_INC.validerTitre(ligne, idCollaborateur)}
          libelleConfirmer={enCours ? MESSAGES_INC.envoi : MESSAGES_INC.validerLigne}
          libelleAnnuler={COMMUN.annuler}
          onConfirmer={valider}
          onAnnuler={() => setFenetre(null)}
          enCours={enCours}
        >
          <ul>
            <li>{existant ? MESSAGES_INC.validerExistant(idCollaborateur, nom) : MESSAGES_INC.validerNouvelle(idCollaborateur, nom)}</li>
            {!existant && <li>{MESSAGES_INC.validerCompte(email)}</li>}
            <li>{MESSAGES_INC.definitive}</li>
          </ul>
          {champCommentaire}
        </FenetreConfirmation>
      )}

      {fenetre === "rejeter" && (
        <FenetreConfirmation
          titre={MESSAGES_INC.rejeterTitre(ligne, idCollaborateur)}
          libelleConfirmer={enCours ? MESSAGES_INC.envoi : MESSAGES_INC.rejeterLigne}
          danger
          libelleAnnuler={COMMUN.annuler}
          onConfirmer={rejeter}
          onAnnuler={() => setFenetre(null)}
          enCours={enCours}
        >
          <ul>
            {(existant ? MESSAGES_INC.rejeterExistant(idCollaborateur) : MESSAGES_INC.rejeterNouvelle(idCollaborateur)).map((t) => <li key={t}>{t}</li>)}
            <li>{MESSAGES_INC.traceMinimale}</li>
            <li>{MESSAGES_INC.rejeterDefinitive}</li>
          </ul>
          {subordonnesLaisses.length > 0 && <Banniere statut="attention">{MESSAGES_INC.rejetSansManager(subordonnesLaisses)}</Banniere>}
          <div className={s.pile}>
            <Selecteur id="motif" libelle={`${MESSAGES_INC.motif} *`} value={motif} onChange={(e) => { setMotif(e.target.value); setErreurMotif(null); }} erreur={erreurMotif} required>
              <option value="">{MESSAGES_INC.choisirMotif}</option>
              {MOTIFS_REJET.map((m) => <option key={m} value={m}>{m}</option>)}
            </Selecteur>
            {champCommentaire}
          </div>
        </FenetreConfirmation>
      )}
    </>
  );
}
