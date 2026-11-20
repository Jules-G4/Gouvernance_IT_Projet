"use client";
/**
 * R-15 / R-16 : fiche. Le salaire et la date de naissance ne figurent PAS dans la fiche reçue : ils sont demandés
 * au serveur après un clic « Afficher » (RG-GTA-48), puis effacés de la mémoire de la page au clic « Masquer »,
 * en quittant la page ou en la mettant en cache (retour du navigateur).
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AnnulationRh, { type CibleAnnulation } from "@/components/absences/AnnulationRh";
import BadgeStatut from "@/components/absences/BadgeStatut";
import CarteTalent from "@/components/entretiens/CarteTalent";
import type { CarteTalent as CarteTalentDonnees } from "@/lib/entretiens/carte-talent";
import { Toast } from "@/components/ui/interactifs";
import { ECRAN, dureeCourte, libelleType, periodeCourte } from "@/lib/absences/ecrans";
import { VUE_PARTAGEE } from "@/lib/absences/messages";
import type { BlocAbsences } from "@/lib/absences/services";
import { Avatar, BadgeInactif, Banniere, Bouton, Carte, Definitions } from "@/components/ui/base";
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
      <span>{valeur === null ? FICHE.masque : formater(valeur)}</span>
      {valeur === null ? (
        <Bouton variante="secondaire" compact onClick={afficher} disabled={attente} aria-label={FICHE.afficherChamp(libelle.toLowerCase())}>{FICHE.afficher}</Bouton>
      ) : (
        <Bouton variante="secondaire" compact onClick={() => setValeur(null)} aria-label={FICHE.masquerChamp(libelle.toLowerCase())}>{FICHE.masquer}</Bouton>
      )}
      {erreur && <Banniere statut="erreur"><p>{FICHE.erreurRevelation}</p></Banniere>}
    </span>
  );
}

/** A-10 (manager : « Absent(e) », ni type ni motif) et A-14 (RH_ADMIN : tout, avec annulation et journal). Textes affichés comme du texte (P-09). */
function BlocAbsencesFiche({ b, fiche }: { b: BlocAbsences; fiche: Fiche }) {
  const routeur = useRouter();
  const [annuler, setAnnuler] = useState<CibleAnnulation | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const soldes = fiche.soldes.cp !== null && fiche.soldes.rtt !== null ? ECRAN.soldesFiche(FICHE.jours(fiche.soldes.cp), FICHE.jours(fiche.soldes.rtt)) : `Soldes : ${ECRAN.nonApplicable(fiche.contrat.type)}`;
  return (
    <Carte className={s.blocFiche} aria-labelledby="bloc-absences">
      <h2 id="bloc-absences">{ECRAN.blocAbsences}</h2>
      <p>{soldes}</p>
      {b.genre === "partage" ? (
        <>
          <h3>{ECRAN.absencesValidees}</h3>
          {b.lignes.length === 0 ? <p>{ECRAN.aucuneAbsenceValidee}</p> : (
            <ul>
              {b.lignes.map((l) => (
                <li key={l.debut + l.fin}>{VUE_PARTAGEE} · {periodeCourte(l)} · {dureeCourte(l.duree)}</li>
              ))}
            </ul>
          )}
          <p>{ECRAN.noteManager}</p>
        </>
      ) : b.lignes.length === 0 ? <p>{ECRAN.aucuneAbsence}</p> : (
        <ul>
          {b.lignes.map((l) => (
            <li key={l.id}>
              {libelleType(l.type)} · {periodeCourte(l)} · {l.duree !== null ? dureeCourte(l.duree) : "—"} <BadgeStatut statut={l.statut} />
              {l.statut === "refusee" && l.motifRefus ? ` · ${ECRAN.motifPrefixe} ${l.motifRefus}` : ""}
              {l.commentaire ? ` · « ${l.commentaire} »` : ""}
              {" "}
              {!b.moi && <Link href={`/absences/demande/${l.id}`}>{ECRAN.journal}</Link>}
              {!b.moi && l.statut === "validee" && (
                <>
                  {" · "}
                  <Bouton variante="secondaire" compact onClick={() => setAnnuler({ id: l.id, prenom: fiche.prenom, nom: fiche.nom, type: l.type, debut: l.debut, fin: l.fin, debutApresMidi: l.debutApresMidi, finAMidi: l.finAMidi, duree: l.duree, soldeActuel: l.type === "RTT" ? fiche.soldes.rtt : fiche.soldes.cp })}>{ECRAN.annulerAbsence}</Bouton>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {b.genre === "complet" && !b.moi && <p>{ECRAN.noteBrouillons}</p>}
      {annuler && <AnnulationRh cible={annuler} onFerme={() => setAnnuler(null)} onFait={(m) => { setAnnuler(null); setToast(m); routeur.refresh(); }} />}
      {toast && <Toast onFermer={() => setToast(null)}>{toast}</Toast>}
    </Carte>
  );
}

export default function FicheClient({ fiche: f, soi, absences, entretiens, talent }: { fiche: Fiche; soi: boolean; absences?: BlocAbsences | null; entretiens?: React.ReactNode; talent?: CarteTalentDonnees | null }) {
  const peutVoirTout = f.niveau !== "manager";
  const revelable = (c: Champ) => f.revelables.includes(c);
  const manager = f.manager ? (
    <>
      {f.manager.lien ? <Link href={`/collaborateurs/${f.manager.id}`}>{f.manager.nom} {f.manager.prenom} ({f.manager.id})</Link> : <span>{f.manager.nom} {f.manager.prenom}</span>}
      {!f.manager.actif && <> — {FICHE.managerInactif}</>}
    </>
  ) : (
    FICHE.sansManager(f.service)
  );

  return (
    <>
      <p>
        <Link href={soi || f.niveau === "soi" ? "/" : "/collaborateurs"}>◄ {soi || f.niveau === "soi" ? FICHE.retourAccueil : FICHE.retourListe}</Link>
      </p>
      <div className={s.enteteFiche}>
        <Avatar prenom={f.prenom} nom={f.nom} taille={64} />
        <div>
          <h1>{f.nom} {f.prenom}</h1>
          <p className={s.sousTitreFiche}>
            {f.poste} · {f.service} · {f.id}{" "}
            {!f.actif && <BadgeInactif libelle={f.aVenirLe ? BADGES.inactifAVenir(dateCourte(f.aVenirLe)) : f.echuLe ? `${FICHE.managerInactif[0].toUpperCase()}${FICHE.managerInactif.slice(1)} — ${FICHE.echu(dateCourte(f.echuLe))}` : "Inactif"} />}
          </p>
        </div>
      </div>

      <div className={s.grilleFiche}>
        <Carte className={s.blocFiche} aria-labelledby="bloc-manager">
          <h2 id="bloc-manager">{FICHE.blocs.manager}</h2>
          <p>{manager}</p>
        </Carte>

        <Carte className={s.blocFiche} aria-labelledby="bloc-identite">
          <h2 id="bloc-identite">{FICHE.blocs.identite}</h2>
          <Definitions
            elements={[
              { cle: "id", terme: FICHE.id, valeur: f.id },
              ...(peutVoirTout ? [
                { cle: "email", terme: FICHE.email, valeur: vide(f.email) },
                { cle: "naissance", terme: FICHE.naissance, valeur: <ValeurSensible id={f.id} champ="date_naissance" libelle={FICHE.naissance} formater={dateCourte} revelable={revelable("date_naissance")} /> },
                { cle: "age", terme: FICHE.age, valeur: f.age !== undefined ? FICHE.ageValeur(f.age) : FICHE.vide },
              ] : []),
            ]}
          />
        </Carte>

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

        <Carte className={s.blocFiche} aria-labelledby="bloc-soldes">
          <h2 id="bloc-soldes">{FICHE.blocs.soldes}</h2>
          <Definitions
            elements={[
              { cle: "cp", terme: FICHE.cp, valeur: soldeTexte(f.soldes.cp, f.contrat.type) },
              { cle: "rtt", terme: FICHE.rtt, valeur: soldeTexte(f.soldes.rtt, f.contrat.type) },
            ]}
          />
        </Carte>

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

        {absences && <BlocAbsencesFiche b={absences} fiche={f} />}
        {talent && <CarteTalent carte={talent} className={s.blocFiche} />}
        {entretiens}

        {peutVoirTout && (
          <Carte className={s.blocFiche} aria-labelledby="bloc-formation">
            <h2 id="bloc-formation">{FICHE.blocs.competences}</h2>
            <Definitions
              elements={[
                { cle: "formation", terme: FICHE.formation, valeur: vide(f.niveauFormation) },
                { cle: "competences", terme: FICHE.competences, valeur: vide(f.competencesCles?.split("|").join(", ")) },
              ]}
            />
          </Carte>
        )}
      </div>
    </>
  );
}
