"use client";
/**
 * R-15 / R-16 : fiche. Le salaire et la date de naissance ne figurent PAS dans la fiche reçue : ils sont demandés
 * au serveur après un clic « Afficher » (RG-GTA-48), puis effacés de la mémoire de la page au clic « Masquer »,
 * en quittant la page ou en la mettant en cache (retour du navigateur).
 * D-163 (retours d'Elsa PAYAN) : la fiche est présentée en trois volets (identité et coordonnées, poste et contrat, compétences et talent), plus aérée ;
 * sur la page « Moi », `pied` porte la déconnexion. Modification (D-164) : bouton par volet, seulement si le serveur a indiqué des champs modifiables.
 */
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import AnnulationRh, { type CibleAnnulation } from "@/components/absences/AnnulationRh";
import RegularisationRh from "@/components/absences/RegularisationRh";
import BadgeStatut from "@/components/absences/BadgeStatut";
import CarteTalent from "@/components/entretiens/CarteTalent";
import ModificationFiche from "@/components/collaborateurs/ModificationFiche";
import PreferencesAffichage from "@/components/collaborateurs/PreferencesAffichage";
import type { Preferences } from "@/lib/preferences";
import type { CarteTalent as CarteTalentDonnees } from "@/lib/entretiens/carte-talent";
import { Toast } from "@/components/ui/interactifs";
import { ECRAN, dureeCourte, libelleType, periodeCourte } from "@/lib/absences/ecrans";
import type { BlocAbsences } from "@/lib/absences/services";
import { Avatar, BadgeInactif, Banniere, Bouton, BoutonIcone, Carte, Definitions, EnTetePage, LienBouton } from "@/components/ui/base";
import { dateCourte } from "@/lib/format";
import { BADGES, FICHE } from "@/lib/libelles";
import type { Fiche } from "@/lib/collaborateurs/fiche";
import { actionReveler } from "../actions";
import s from "../collaborateurs.module.css";

type Champ = "salaire_brut_mensuel" | "date_naissance";

const eur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const vide = (v: string | null | undefined) => (v === null || v === undefined || v === "" ? FICHE.vide : v);

function soldeTexte(v: number | null, type: string): string {
  if (v === null) return FICHE.nonApplicable(type);
  return v < 0 ? FICHE.negatif(v) : FICHE.jours(v);
}

function ValeurSensible({ id, champ, libelle, formater, revelable }: { id: number; champ: Champ; libelle: string; formater: (v: string) => string; revelable: boolean }) {
  const [valeur, setValeur] = useState<string | null>(null);
  const [erreur, setErreur] = useState(false);
  const [attente, setAttente] = useState(false);
  // la valeur ne reste jamais en mémoire : page quittée ou retrouvée via le retour du navigateur
  useEffect(() => {
    const effacer = () => setValeur(null);
    window.addEventListener("pagehide", effacer);
    return () => window.removeEventListener("pagehide", effacer);
  }, []);
  if (!revelable) return <>{FICHE.vide}</>;
  const afficher = async () => {
    setErreur(false);
    setAttente(true);
    try {
      const r = await actionReveler(String(id), champ);
      if (r.statut === "ok") setValeur(r.valeur);
      else setErreur(true);
    } catch {
      setErreur(true);
    } finally {
      setAttente(false);
    }
  };
  return (
    <span className={s.ligneSensible}>
      <span className={valeur === null ? s.valeurMasquee : undefined}>{valeur === null ? FICHE.masque : formater(valeur)}</span>
      {valeur === null ? (
        <BoutonIcone icone="oeil" discret onClick={afficher} disabled={attente} libelle={FICHE.afficherChamp(libelle.toLowerCase())} />
      ) : (
        <BoutonIcone icone="oeilBarre" discret onClick={() => setValeur(null)} libelle={FICHE.masquerChamp(libelle.toLowerCase())} />
      )}
      {erreur && <Banniere statut="erreur"><p>{FICHE.erreurRevelation}</p></Banniere>}
    </span>
  );
}

/** A-10 (manager : le type, ni motif ni pièce jointe, D-151) et A-14 (RH_ADMIN : tout, avec annulation et journal). Textes affichés comme du texte (P-09). */
function BlocAbsencesFiche({ b, fiche, soi = false }: { b: BlocAbsences; fiche: Fiche; soi?: boolean }) {
  const routeur = useRouter();
  const [annuler, setAnnuler] = useState<CibleAnnulation | null>(null);
  const [regulariser, setRegulariser] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  // Mêmes données et même condition qu'avant (D-099, question 2) : les soldes ne sont montrés qu'à qui les voyait déjà dans cette carte
  const soldes = fiche.soldes.cp !== null && fiche.soldes.rtt !== null
    ? (
      <div className={s.soldes}>
        {[["CP", fiche.soldes.cp], ["RTT", fiche.soldes.rtt]].map(([nom, v]) => (
          <p key={nom as string} className={s.solde}>
            <span className={s.soldeChiffre}>{String(v).replace(".", ",").replace("-", "−")}</span>
            <span className={s.soldeLibelle}>{nom} · {(v as number) < 0 ? "jours ouvrés (négatif)" : "jours ouvrés"}</span>
          </p>
        ))}
      </div>
    )
    : <p>{`Soldes : ${ECRAN.nonApplicable(fiche.contrat.type)}`}</p>;
  // D-167 : sur SA fiche, seulement les droits (soldes CP et RTT), plus de liste d'absences
  if (soi) {
    return (
      <Carte className={s.blocFiche} aria-labelledby="bloc-droits">
        <h2 id="bloc-droits">Mes droits</h2>
        {soldes}
      </Carte>
    );
  }
  return (
    <Carte className={s.blocFiche} aria-labelledby="bloc-absences">
      <h2 id="bloc-absences">{ECRAN.blocAbsences}</h2>
      {soldes}
      {b.genre === "partage" ? (
        <>
          {/* D-172 : liste lisible (une ligne par absence : période en gras, durée en pastille) et accès au planning de l'équipe, focus sur la personne */}
          <h3 className={s.titreAbsences}>{ECRAN.absencesValidees}</h3>
          {b.lignes.length === 0 ? <p className={s.aucuneAbsence}>{ECRAN.aucuneAbsenceValidee}</p> : (
            <ul className={s.absencesLisibles}>
              {b.lignes.map((l) => (
                <li key={l.debut + l.fin} className={s.absenceLisible}>
                  <span className={s.absenceDates}>{periodeCourte(l)}</span>
                  <span className={s.absenceType}>{l.libelle}</span>
                  <span className={s.absenceDureePastille}>{dureeCourte(l.duree)}</span>
                </li>
              ))}
            </ul>
          )}
          <div><LienBouton href={`/absences/planning?focus=${fiche.id}&vue=mois`} variante="secondaire" compact>Voir dans le planning de l&apos;équipe</LienBouton></div>
          <p className="legende">{ECRAN.noteManager}</p>
        </>
      ) : b.lignes.length === 0 ? <p>{ECRAN.aucuneAbsence}</p> : (
        <ul className={s.listeAbsences}>
          {b.lignes.map((l) => {
            const note = [
              l.statut === "refusee" && l.motifRefus ? `${ECRAN.motifPrefixe} ${l.motifRefus}` : "",
              l.commentaire ? `« ${l.commentaire} »` : "",
            ].filter(Boolean).join(" · ");
            return (
              <li key={l.id} className={s.ligneAbsence}>
                <span className={s.absType}>{libelleType(l.type)}</span>
                <span className={s.absPeriode}>{periodeCourte(l)}</span>
                <span className={s.absDuree}>{l.duree !== null ? dureeCourte(l.duree) : "—"}</span>
                <span className={s.absStatut}><BadgeStatut statut={l.statut} /></span>
                {note && <span className={s.absMotif}>{note}</span>}
                <span className={s.absActions}>
                  {!b.moi && <LienBouton href={`/absences/demande/${l.id}`} variante="discret" compact>{ECRAN.journal}</LienBouton>}
                  {!b.moi && l.statut === "validee" && (
                    <Bouton variante="secondaire" compact onClick={() => setAnnuler({ id: l.id, prenom: fiche.prenom, nom: fiche.nom, type: l.type, debut: l.debut, fin: l.fin, debutApresMidi: l.debutApresMidi, finAMidi: l.finAMidi, duree: l.duree, soldeActuel: l.type === "RTT" ? fiche.soldes.rtt : fiche.soldes.cp })}>{ECRAN.annulerAbsence}</Bouton>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {b.genre === "complet" && !b.moi && <p>{ECRAN.noteBrouillons}</p>}
      {b.genre === "complet" && !b.moi && (
        <div className={s.actions}><Bouton variante="secondaire" onClick={() => setRegulariser(true)}>{ECRAN.regulariser}</Bouton></div>
      )}
      {regulariser && (
        <RegularisationRh id={fiche.id} prenom={fiche.prenom} nom={fiche.nom} contrat={fiche.contrat.type} onFerme={() => setRegulariser(false)} onFait={(m) => { setRegulariser(false); setToast(m); routeur.refresh(); }} />
      )}
      {annuler && <AnnulationRh cible={annuler} onFerme={() => setAnnuler(null)} onFait={(m) => { setAnnuler(null); setToast(m); routeur.refresh(); }} />}
      {toast && <Toast onFermer={() => setToast(null)}>{toast}</Toast>}
    </Carte>
  );
}

type Volet = "identite" | "poste" | "talent";
const LIBELLES_VOLETS: Record<Volet, string> = { identite: "Identité et coordonnées", poste: "Poste et contrat", talent: "Compétences et talent" };

export default function FicheClient({ fiche: f, soi, absences, entretiens, talent, tempsTravail, pied, preferences }: { fiche: Fiche; soi: boolean; /** RG-GTA-203 : bloc « Temps de travail », chargé après le contrôle du périmètre. */ tempsTravail?: React.ReactNode; absences?: BlocAbsences | null; entretiens?: React.ReactNode; talent?: CarteTalentDonnees | null; pied?: React.ReactNode; /** D-171 : préférences d'affichage, seulement sur SA fiche. */ preferences?: Preferences | null }) {
  const peutVoirTout = f.niveau !== "manager";
  const revelable = (c: Champ) => f.revelables.includes(c);
  const competences = (f.competencesCles ?? "").split("|").map((x) => x.trim()).filter(Boolean);
  const aTalent = peutVoirTout || Boolean(talent) || Boolean(entretiens);
  const volets: Volet[] = aTalent ? ["identite", "poste", "talent"] : ["identite", "poste"];
  const [volet, setVolet] = useState<Volet>("identite");
  const onglets = useRef<Record<string, HTMLButtonElement | null>>({});
  const aller = (v: Volet) => { setVolet(v); onglets.current[v]?.focus(); };
  const clavier = (e: KeyboardEvent, i: number) => {
    if (e.key === "ArrowRight") { e.preventDefault(); aller(volets[(i + 1) % volets.length]); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); aller(volets[(i - 1 + volets.length) % volets.length]); }
  };
  const manager = f.manager ? (
    <>
      {f.manager.lien ? <Link href={`/collaborateurs/${f.manager.id}`}>{f.manager.nom} {f.manager.prenom} ({f.manager.id})</Link> : <span>{f.manager.nom} {f.manager.prenom}</span>}
      {!f.manager.actif && <> — {FICHE.managerInactif}</>}
    </>
  ) : (
    FICHE.sansManager(f.service)
  );

  return (
    <div className={s.pageFiche}>
      <EnTetePage
        retour={{ href: soi || f.niveau === "soi" ? "/" : "/collaborateurs", libelle: soi || f.niveau === "soi" ? FICHE.retourAccueil : FICHE.retourListe }}
        avatar={<Avatar prenom={f.prenom} nom={f.nom} taille={64} />}
        titre={`${f.nom} ${f.prenom}`}
        sousTitre={`${f.poste} · ${f.service}`}
        meta={(
          <>
            <span>{f.id}</span>
            {!f.actif && <BadgeInactif libelle={f.aVenirLe ? BADGES.inactifAVenir(dateCourte(f.aVenirLe)) : f.echuLe ? `${FICHE.managerInactif[0].toUpperCase()}${FICHE.managerInactif.slice(1)} — ${FICHE.echu(dateCourte(f.echuLe))}` : "Inactif"} />}
          </>
        )}
      />

      <div className={s.barreVolets}>
      <div className={s.volets} role="tablist" aria-label="Volets de la fiche">
        {volets.map((v, i) => (
          <button
            key={v} type="button" role="tab" id={`volet-${v}`} aria-selected={volet === v} aria-controls={`panneau-${v}`} tabIndex={volet === v ? 0 : -1}
            className={s.volet} ref={(el) => { onglets.current[v] = el; }} onClick={() => setVolet(v)} onKeyDown={(e) => clavier(e, i)}
          >
            {LIBELLES_VOLETS[v]}
          </button>
        ))}
      </div>
      {/* D-167 : UN seul bouton pour modifier toute la fiche (les champs proposés dépendent des droits relus par le serveur) */}
      <ModificationFiche fiche={f} />
      </div>

      <div role="tabpanel" id="panneau-identite" aria-labelledby="volet-identite" hidden={volet !== "identite"} className={s.grilleFiche}>
        <Carte className={s.blocFiche} aria-labelledby="bloc-identite">
          <h2 id="bloc-identite">{FICHE.blocs.identite}</h2>
          <Definitions
            elements={[
              { cle: "id", terme: FICHE.id, valeur: f.id },
              { cle: "email", terme: FICHE.email, valeur: vide(f.email) },
              ...(peutVoirTout ? [
                ...(!revelable("date_naissance") && f.age === undefined ? [{ cle: "naissance", terme: FICHE.naissance, valeur: "Non renseignée" }] : []), // D-569
                ...(revelable("date_naissance") ? [{ cle: "naissance", terme: FICHE.naissance, valeur: <ValeurSensible id={f.id} champ="date_naissance" libelle={FICHE.naissance} formater={dateCourte} revelable /> }] : []),
                { cle: "age", terme: FICHE.age, valeur: f.age !== undefined ? FICHE.ageValeur(f.age) : FICHE.vide },
                { cle: "adresse", terme: FICHE.adresse, valeur: vide([f.adresse, [f.codePostal, f.ville].filter(Boolean).join(" ")].filter(Boolean).join(", ")) },
                { cle: "telephone", terme: FICHE.telephone, valeur: vide(f.telephone) },
              ] : []),
            ]}
          />
        </Carte>
        {soi && preferences && (
          <Carte className={s.blocFiche} aria-labelledby="bloc-prefs">
            <h2 id="bloc-prefs">Préférences d&apos;affichage</h2>
            <PreferencesAffichage initiales={preferences} />
          </Carte>
        )}
      </div>

      <div role="tabpanel" id="panneau-poste" aria-labelledby="volet-poste" hidden={volet !== "poste"} className={s.grilleFiche}>
        <Carte className={s.blocFiche} aria-labelledby="bloc-poste">
          <h2 id="bloc-poste">{FICHE.blocs.poste}</h2>
          <Definitions
            elements={[
              { cle: "poste", terme: FICHE.poste, valeur: f.poste },
              { cle: "service", terme: FICHE.service, valeur: f.service },
              ...(peutVoirTout ? [{ cle: "categorie", terme: FICHE.categorie, valeur: vide(f.categorie) }] : []),
              ...(f.profilAcces ? [{ cle: "profil", terme: FICHE.profil, valeur: f.profilAcces }] : []),
            ]}
          />
        </Carte>
        <Carte className={s.blocFiche} aria-labelledby="bloc-contrat">
          <h2 id="bloc-contrat">{FICHE.blocs.contrat}</h2>
          <Definitions
            elements={[
              { cle: "type", terme: FICHE.type, valeur: f.contrat.type },
              { cle: "embauche", terme: FICHE.embauche, valeur: dateCourte(f.contrat.dateEmbauche) },
              { cle: "anciennete", terme: FICHE.anciennete, valeur: FICHE.ancienneteValeur(f.contrat.anciennete.ans, f.contrat.anciennete.mois) },
              { cle: "fin", terme: FICHE.fin, valeur: f.contrat.dateFin ? dateCourte(f.contrat.dateFin) : FICHE.vide },
              { cle: "taux", terme: FICHE.taux, valeur: `${Math.round(f.contrat.taux * 100)} %` },
            ]}
          />
        </Carte>
        <Carte className={s.blocFiche} aria-labelledby="bloc-manager">
          <h2 id="bloc-manager">{FICHE.blocs.manager}</h2>
          <p>{manager}</p>
        </Carte>
        {!(soi && absences) && (
        <Carte className={s.blocFiche} aria-labelledby="bloc-soldes">
          <h2 id="bloc-soldes">{FICHE.blocs.soldes}</h2>
          <Definitions
            elements={[
              { cle: "cp", terme: FICHE.cp, valeur: soldeTexte(f.soldes.cp, f.contrat.type) },
              { cle: "rtt", terme: FICHE.rtt, valeur: soldeTexte(f.soldes.rtt, f.contrat.type) },
            ]}
          />
        </Carte>
        )}
        {tempsTravail}
        {f.revelables.includes("salaire_brut_mensuel") && (
          <Carte className={s.blocFiche} aria-labelledby="bloc-remuneration">
            <h2 id="bloc-remuneration">{FICHE.blocs.remuneration}</h2>
            <Definitions
              elements={[
                { cle: "salaire", terme: FICHE.salaire, valeur: <ValeurSensible id={f.id} champ="salaire_brut_mensuel" libelle={FICHE.salaire} formater={(v) => eur.format(Number(v))} revelable /> },
              ]}
            />
          </Carte>
        )}
        {absences && <BlocAbsencesFiche b={absences} fiche={f} soi={soi} />} {/* D-167 : sur SA fiche, seulement les droits (plus de liste d'absences) */}
      </div>

      {aTalent && (
        <div role="tabpanel" id="panneau-talent" aria-labelledby="volet-talent" hidden={volet !== "talent"} className={s.grilleFiche}>
          {peutVoirTout && (
            <Carte className={s.blocFiche} aria-labelledby="bloc-formation">
              <h2 id="bloc-formation">{FICHE.blocs.competences}</h2>
              <Definitions elements={[{ cle: "formation", terme: FICHE.formation, valeur: vide(f.niveauFormation) }]} />
              <h3>{FICHE.competences}</h3>
              {competences.length > 0
                ? <ul className={s.tags}>{competences.map((c) => <li key={c}>{c}</li>)}</ul>
                : <p>{FICHE.vide}</p>}
            </Carte>
          )}
          {talent && <CarteTalent carte={talent} className={s.blocFiche} />}
          {entretiens}
        </div>
      )}
      {pied && <div className={s.piedFiche}>{pied}</div>}
    </div>
  );
}
