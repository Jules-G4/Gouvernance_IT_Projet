"use client";
import { useRouter } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { JulesState } from "@/components/jules/Jules";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { Banniere, Bouton, Carte, IndicateurEtapes, Repliable } from "@/components/ui/base";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { FenetreConfirmation, ZoneDepot } from "@/components/ui/interactifs";
import { TAILLE_MAX_OCTETS } from "@/lib/import/constantes";
import { tailleLisible } from "@/lib/format";
import { ALT_JULES, IMPORT } from "@/lib/libelles";
import { apercuImport, lancerImport, type ApercuImport, type ResultatLancement } from "./actions";
import s from "@/components/pages/pages.module.css";

type Etat =
  | { phase: "attente"; fichier: File | null; refus: string | null }
  | { phase: "confirmation"; fichier: File }
  | { phase: "enCours"; fichier: File }
  | { phase: "resultat"; fichier: File; resultat: ResultatLancement };

/** Contrôle immédiat dans le navigateur (§3.2), refait sur le serveur. */
function controler(f: File): string | null {
  if (!/\.csv$/i.test(f.name)) return IMPORT.m01(f.name);
  if (f.size > TAILLE_MAX_OCTETS) return IMPORT.m02(tailleLisible(f.size));
  if (f.size === 0) return IMPORT.m05Vide;
  return null;
}

export default function ImportClient() {
  const [etat, setEtat] = useState<Etat>({ phase: "attente", fichier: null, refus: null });
  const [aide, setAide] = useState(false);
  /** RG-GTA-262 : l'aperçu se calcule dès le choix du fichier (lecture seule) et reste visible avant la confirmation. */
  const [apercu, setApercu] = useState<ApercuImport | null>(null);
  const [, demarrer] = useTransition();
  const routeur = useRouter();

  const choisir = useCallback((f: File) => {
    setAide(false);
    setApercu(null);
    setEtat({ phase: "attente", fichier: controler(f) ? null : f, refus: controler(f) });
    if (!controler(f)) {
      const fd = new FormData();
      fd.set("fichier", f);
      apercuImport(fd).then(setApercu).catch(() => setApercu({ type: "indisponible" }));
    }
  }, []);
  const annulerConfirmation = useCallback(() => {
    setEtat((e) => (e.phase === "confirmation" ? { phase: "attente", fichier: e.fichier, refus: null } : e));
  }, []);

  const confirmer = () => {
    if (etat.phase !== "confirmation") return;
    const fichier = etat.fichier;
    setEtat({ phase: "enCours", fichier }); // bouton désactivé dès le premier clic
    const fd = new FormData();
    fd.set("fichier", fichier);
    demarrer(async () => {
      try {
        const resultat = await lancerImport(fd);
        if (resultat.type === "rapport") {
          routeur.push(`/administration/import/rapports/${resultat.id}?fin=1`);
          routeur.refresh();
          return;
        }
        setEtat({ phase: "resultat", fichier, resultat });
      } catch {
        setEtat({ phase: "resultat", fichier, resultat: { type: "refus", message: IMPORT.m10 } });
      }
    });
  };

  if (etat.phase === "resultat" && etat.resultat.type === "acces") return <AccesRefuse />;

  // E-05 Import en cours
  if (etat.phase === "enCours") {
    return (
      <Carte>
        <JulesState
          etat="travail"
          titre={IMPORT.enCoursTitre}
          texte={<p>{IMPORT.enCours(etat.fichier.name)}</p>}
          alt={ALT_JULES.ordi}
          niveauTitre={1}
          enfants={
            <div className={`${s.pile} ${s.pileCentree}`}>
              <IndicateurEtapes etapes={IMPORT.etapes} courante={1} libelleEtape={IMPORT.etapeSur} />
              <p className="texte-2">{IMPORT.enCoursAide}</p>
              <Bouton disabled>{IMPORT.boutonEnCours}</Bouton>
            </div>
          }
        />
      </Carte>
    );
  }

  const blocApercu = (<>
          {apercu === null && <p className="texte-2" role="status">{IMPORT.apercuChargement}</p>}
          {apercu?.type === "apercu" && (
            <div role="status">
              <p><strong>{IMPORT.apercuTitre}</strong></p>
              <ul>
                <li>{IMPORT.apercuCreations(apercu.creations)}</li>
                <li>{IMPORT.apercuMaj(apercu.misesAJour, apercu.sansChangement)}</li>
                <li>{IMPORT.apercuManagers(apercu.changementsManager.length)}</li>
                {apercu.incoherences + apercu.rejets > 0 && <li>{IMPORT.apercuAttention(apercu.incoherences, apercu.rejets)}</li>}
              </ul>
              {apercu.changementsManager.length > 0 && (
                <ul>
                  {apercu.changementsManager.map((c) => <li key={c.id}>{c.nom} : {c.avant} → {c.apres}</li>)}
                </ul>
              )}
            </div>
          )}
          {apercu && apercu.type !== "apercu" && apercu.type !== "acces" && <p className="texte-2">{IMPORT.apercuIndispo}</p>}
  </>);
  const fichier = etat.phase === "attente" ? etat.fichier : etat.fichier;
  const refus = etat.phase === "attente" ? etat.refus : etat.phase === "resultat" && etat.resultat.type === "refus" ? etat.resultat.message : null;
  const indisponible = etat.phase === "resultat" && etat.resultat.type === "indisponible";

  return (
    <>
      <div className={s.entete}>
        <h2>{IMPORT.titre}</h2>
        <p className={s.intro}>{IMPORT.intro}</p>
      </div>

      {indisponible && (
        <Banniere statut="info" titre={IMPORT.indisponibleTitre}>
          <p>{IMPORT.indisponible}</p>
        </Banniere>
      )}

      <Carte>
        <div className={s.pile}>
          {fichier && etat.phase !== "resultat" ? (
            <Banniere statut="succes" icone="fichier" titre={IMPORT.fichierPret(fichier.name)}>
              <p>{IMPORT.taille(tailleLisible(fichier.size))}</p>
              <div>
                <Bouton variante="secondaire" compact onClick={() => setEtat({ phase: "attente", fichier: null, refus: null })}>
                  {IMPORT.changer}
                </Bouton>
              </div>
            </Banniere>
          ) : (
            <ZoneDepot
              libelleZone={IMPORT.zoneDepot}
              libelleOu={IMPORT.ou}
              libelleBouton={refus || indisponible ? IMPORT.choisirAutre : IMPORT.choisir}
              contraintes={IMPORT.contraintes}
              accept=".csv,text/csv"
              onFichier={choisir}
              idAide={aide ? "aide-fichier" : undefined}
            />
          )}
          {fichier && etat.phase === "attente" && blocApercu}
          {refus && <Banniere statut="erreur">{refus}</Banniere>}
          {aide && !fichier && <p id="aide-fichier" className="texte-2" role="status">{IMPORT.aideAucunFichier}</p>}
          <div className={s.ligneActionsDroite}>
            {fichier && etat.phase !== "resultat" && (
              <Bouton variante="secondaire" onClick={() => setEtat({ phase: "attente", fichier: null, refus: null })}>
                {IMPORT.annuler}
              </Bouton>
            )}
            {/* Toujours actif : sans fichier, il affiche l'aide (pas de bouton grisé, §6.4) */}
            <Bouton
              pleineLargeurMobile
              onClick={() => {
                if (fichier && etat.phase !== "resultat") {
                  setEtat({ phase: "confirmation", fichier });
                } else setAide(true);
              }}
            >
              {IMPORT.lancer}
            </Bouton>
          </div>
        </div>
      </Carte>

      <Repliable resume={<h2 className={s.questionFormat}>{IMPORT.formatQuestion}</h2>}>
        <div className={s.pile}>
          <p>{IMPORT.formatIntro}</p>
          <TableauInteractif
            legende={IMPORT.formatLegende}
            colonnes={IMPORT.formatTitresColonnes.map((titre, i) => ({ cle: String(i), titre }))}
            lignes={IMPORT.formatColonnes.map((c) => ({ cle: c[0], cellules: { "0": c[0], "1": c[1], "2": c[2] } }))}
          />
        </div>
      </Repliable>

      {etat.phase === "confirmation" && (
        <FenetreConfirmation
          titre={IMPORT.confirmationTitre}
          libelleConfirmer={IMPORT.confirmer}
          libelleAnnuler={IMPORT.annuler}
          onConfirmer={confirmer}
          onAnnuler={annulerConfirmation}
        >
          <p>{IMPORT.confirmationIntro(etat.fichier.name)}</p>
          {blocApercu}
          <ul>
            {IMPORT.confirmationPoints.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </FenetreConfirmation>
      )}
    </>
  );
}
