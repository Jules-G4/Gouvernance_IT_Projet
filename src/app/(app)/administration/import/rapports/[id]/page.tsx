/**
 * E-06 Rapport d'import, rouvert depuis l'historique (§4.4) : salaires et dates de naissance masqués.
 * RH_ADMIN actif uniquement (I-04, I-05). Adresse avec un identifiant technique non prévisible.
 */
import { rhAdminOuRefus } from "@/lib/refus";
import { urlSuivi } from "@/lib/liens";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { POSES } from "@/components/jules/Jules";
import BadgeStatutImport from "@/components/pages/BadgeStatutImport";
import { Banniere, Carte, CarteCompteur, LienBouton, Repliable } from "@/components/ui/base";
import { TableauInteractif } from "@/components/ui/TableauInteractif";
import { Icone } from "@/components/ui/Icone";
import { correctionsDuRapport, listeIncoherences, rapportImport } from "@/lib/donnees-import";
import { depotCorrections } from "@/lib/import/corrections-adaptateur";
import { rapportCorrigeable } from "@/lib/import/corrections";
import { resumeRapport, suiteAvertissement } from "@/lib/import/etat-rapport";
import { dateDuJourParis } from "@/lib/import/outils";
import { estActif } from "@/lib/import/moteur";
import { adminServeur, motDePasseDemo } from "@/lib/supabase/admin";
import { COR } from "@/lib/libelles";
import { dateHeure } from "@/lib/format";
import { ACCES_REFUSE, ALT_JULES, IMPORT, RAPPORT, STATUTS_IMPORT } from "@/lib/libelles";
import { valeurAffichee } from "@/lib/masquage";
import { libelleAuteur, rhAdminActif } from "@/lib/session";
import AnomaliesClient, { type AnomalieAffichee } from "./AnomaliesClient";
import FilAriane from "@/components/pages/FilAriane";
import s from "@/components/pages/pages.module.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await rhAdminActif()) ? RAPPORT.titreOnglet : ACCES_REFUSE.titreOnglet };
}

export default async function PageRapport({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ fin?: string }> }) {
  const moi = await rhAdminOuRefus("import_rapport");
  if (!moi) return <AccesRefuse />; // rôle vérifié AVANT toute lecture (P-07)
  const { id } = await params;
  const { fin } = await searchParams;
  const donnees = await rapportImport(id);
  if (!donnees) {
    return (
      <>
        <h1>{RAPPORT.titre}</h1>
        <Banniere statut="info">{RAPPORT.introuvable}</Banniere>
      </>
    );
  }
  const imp = donnees.import;
  const c = imp.compteurs;
  const conv = imp.conversions;
  const enAttente = (await listeIncoherences()).filter((l) => l.import_id === imp.id);
  const lienTraiter = Object.fromEntries(enAttente.map((l) => [l.id_collaborateur, l.id]));

  // État de chaque avertissement (RG-GTA-92) : calculé ici, jamais écrit dans le rapport
  const dateRef = dateDuJourParis();
  let fiches = new Map<number, import("@/lib/import/types").Collaborateur>();
  const admin = adminServeur();
  const mdp = motDePasseDemo();
  if (admin && mdp) {
    try { fiches = (await depotCorrections(admin, mdp, { id: moi.id, libelle: "" }).fiches()).fiches; } catch { /* sans les fiches, aucune action n'est proposée */ }
  }
  const traces = (await correctionsDuRapport(imp.id).catch(() => [])).map((t) => ({ anomalieId: t.anomalie_id, type: t.type, auteurId: t.auteur_id, creeLe: t.cree_le }));
  const autreRhActif = [...fiches.values()].some((f) => f.profil_acces === "RH_ADMIN" && f.id_collaborateur !== moi.id && estActif(f, dateRef));
  const rapportOuvert = rapportCorrigeable(dateDuJourParis(new Date(imp.debute_le)), dateRef);
  const suites = new Map(donnees.anomalies.map((a) => [a.id, suiteAvertissement(
    { id: a.id, code: a.code, niveau: a.niveau, idCollaborateur: a.id_collaborateur }, traces,
    { fiches, moiId: moi.id, rapportOuvert, autreRhActif },
  )]));
  const resume = resumeRapport([...suites.values()]);

  const anomalies: AnomalieAffichee[] = donnees.anomalies
    .filter((a) => a.niveau !== "conversion")
    .map((a) => ({
      issu: a.issu_correction,
      suite: suites.get(a.id)
        ? {
            etat: suites.get(a.id)!.etat,
            trace: suites.get(a.id)!.trace ? { type: suites.get(a.id)!.trace!.type, auteurId: suites.get(a.id)!.trace!.auteurId, date: suites.get(a.id)!.trace!.creeLe.slice(0, 10) } : null,
            bloque: suites.get(a.id)!.bloque ?? null,
            lien: suites.get(a.id)!.agir ? `/administration/import/rapports/${imp.id}/corriger/${a.id}` : null,
            confirmable: suites.get(a.id)!.confirmable,
          }
        : null,
      cle: String(a.id),
      ligne: a.ligne,
      id: a.id_collaborateur,
      colonne: a.colonne,
      valeur: valeurAffichee(a.colonne, a.valeur),
      niveau: a.niveau,
      code: a.code,
      raison: a.raison,
      action: a.action,
      traiter: a.niveau === "incoherence" && a.id_collaborateur ? lienTraiter[a.id_collaborateur] ?? null : null,
    }));

  const termine = imp.statut === "termine" && c;
  const pose = termine ? POSES.bravo : POSES["tete-oups"];

  return (
    <>
      <div className={s.entete}>
        <FilAriane etapes={RAPPORT.filAriane} className={`${s.filAriane} ${s.masqueMobile}`} />
        <h1>{RAPPORT.titre}</h1>
        <p className="texte-2">{RAPPORT.entete(imp.nom_fichier, dateHeure(imp.debute_le), libelleAuteur(imp.auteur_libelle, imp.auteur_id))}</p>
        <p>
          {RAPPORT.statut} : <BadgeStatutImport statut={imp.statut} />
        </p>
      </div>

      <Banniere statut="info">{fin ? RAPPORT.masquesFin : RAPPORT.depuisHistorique}</Banniere>

      {/* Carte bilan : un seul grand Jules, loin du tableau des anomalies (RJ-06) */}
      <Carte grande>
        <div className={s.bilan}>
          {termine ? (
            <div className={s.archeBilan}>
              <Image src={pose.src} width={pose.l} height={pose.h} alt={ALT_JULES.bravo} sizes="150px" />
            </div>
          ) : (
            <div className={s.teteBilan}>
              <Image src={pose.src} width={pose.l} height={pose.h} alt={ALT_JULES.oups} sizes="120px" />
            </div>
          )}
          {termine ? (
            <ul className={s.listeBilan}>
              <li><Icone nom="coche" /> <h2 className={s.titreBilan}>{RAPPORT.bilanImportes(c.importees, c.lues, c.actives, c.inactives)}</h2></li>
              <li><Icone nom="croix" /> <span>{c.rejetees > 0 ? RAPPORT.bilanRejets(c.rejetees) : RAPPORT.bilanAucunRejet}</span></li>
              <li>
                <Icone nom="question" />
                <span>
                  {c.incoherences > 0 ? RAPPORT.bilanIncoherences(c.incoherences) : RAPPORT.bilanAucuneIncoherence}
                  {c.incoherences > 0 && <> <Link href={urlSuivi("incoherences")}>{RAPPORT.voirIncoherences}</Link></>}
                </span>
              </li>
              <li><Icone nom="attention" /> <span>{c.avertissements > 0 ? RAPPORT.bilanAvertissements(c.avertissements, c.lignesAvecAvertissement) : RAPPORT.bilanAucunAvertissement}</span></li>
            </ul>
          ) : (
            <div className={s.pileSerree}>
              <h2 className={s.titreBilan}>{imp.statut === "interrompu" ? IMPORT.m10 : imp.motif_refus ?? STATUTS_IMPORT[imp.statut]}</h2>
              <p>{RAPPORT.refuseAucun}</p>
              <div className={s.ligneActions}>
                <Link href="/imports?onglet=importer">{RAPPORT.voirFormat}</Link>
                <LienBouton href="/imports?onglet=importer">{RAPPORT.importerCorrige}</LienBouton>
              </div>
            </div>
          )}
        </div>
      </Carte>

      {termine && (
        <>
          <section className={s.pile} aria-labelledby="titre-conversions">
            <h2 id="titre-conversions" className="sr-only">{RAPPORT.conversionsTitre}</h2>
            <Repliable resume={RAPPORT.conversionsTitre}>
            <Carte variante="poudre" as="div"><div className={s.bandeauPoudre}>
              {conv && (conv.encodageConverti || conv.separateurConverti || conv.dates.total > 0 || conv.nombres > 0) && <p>{RAPPORT.conversionsIntro}</p>}
              <ul>
                {conv?.encodageConverti && <li><Icone nom="info" /> {RAPPORT.m60}</li>}
                {conv?.separateurConverti && <li><Icone nom="info" /> {RAPPORT.m61}</li>}
                {conv && conv.dates.total > 0 && <li><Icone nom="info" /> {RAPPORT.m62(conv.dates.total, conv.dates.naissance, conv.dates.embauche, conv.dates.finContrat)}</li>}
                {conv && conv.nombres > 0 && <li><Icone nom="info" /> {RAPPORT.m63(conv.nombres)}</li>}
                {conv && conv.intitules.total > 0 && <li><Icone nom="info" /> <span>{RAPPORT.m64(conv.intitules.total)} {RAPPORT.m64Exemple}</span></li>}
                {(!conv || (!conv.encodageConverti && !conv.separateurConverti && conv.dates.total === 0 && conv.nombres === 0 && conv.intitules.total === 0)) && (
                  <li><Icone nom="info" /> {RAPPORT.m65}</li>
                )}
              </ul>
              {conv && conv.intitules.total > 0 && (
                <Repliable resume={RAPPORT.detailIntitules(conv.intitules.total)}>
                  <TableauInteractif
                    legende={RAPPORT.detailIntitules(conv.intitules.total)}
                    colonnes={RAPPORT.intitulesColonnes.map((t, i) => ({ cle: String(i), titre: t }))}
                    lignes={conv.intitules.detail.map((d) => ({ cle: d.de, cellules: { "0": d.de, "1": d.vers, "2": d.lignes } }))}
                  />
                  <p className={`legende ${s.noteSous}`}>{RAPPORT.intitulesNote}</p>
                </Repliable>
              )}
            </div></Carte>
            </Repliable>
          </section>

          <section className={s.pile} aria-labelledby="titre-chiffres">
            <h2 id="titre-chiffres" className="sr-only">{RAPPORT.chiffresTitre}</h2>
            <Repliable resume={RAPPORT.chiffresTitre}>
            <div className={s.grilleCompteurs}>
              <CarteCompteur titre={RAPPORT.carteLues} chiffre={c.lues} note={RAPPORT.carteLuesNote} />
              <CarteCompteur
                titre={RAPPORT.carteImportees}
                chiffre={c.importees}
                statut="succes"
                icone="coche"
                note={<>{RAPPORT.carteImporteesDetail(c.actives, c.inactives)}<br />{RAPPORT.carteImporteesRepartition(c.creees, c.misesAJour, c.sansChangement)}</>}
              />
              <CarteCompteur titre={RAPPORT.carteRejetees} chiffre={c.rejetees} statut="erreur" icone="croix" note={RAPPORT.carteRejeteesNote} lien={<a href="#anomalies">{RAPPORT.voirRejets}</a>} />
              <CarteCompteur
                titre={RAPPORT.carteIncoherences}
                chiffre={c.incoherences}
                statut="attention"
                icone="question"
                note={RAPPORT.carteIncoherencesNote(c.incoherences)}
                lien={<Link href={urlSuivi("incoherences")}>{RAPPORT.voirIncoherences}</Link>}
              />
              <CarteCompteur
                titre={RAPPORT.carteAvertissements}
                chiffre={c.avertissements}
                statut="attention"
                icone="attention"
                note={RAPPORT.carteAvertissementsNote(c.lignesAvecAvertissement)}
                lien={<a href="#anomalies">{RAPPORT.voirAvertissements}</a>}
              />
            </div>
            </Repliable>
          </section>

          {(resume.a_corriger + resume.corrige + resume.verifie) > 0 && (
            <p className="texte-2" role="status">{COR.resume(resume.a_corriger, resume.corrige, resume.verifie, resume.information)}</p>
          )}
          <AnomaliesClient anomalies={anomalies} rapportId={imp.id} />

          <div className={s.ligneActions}>
            <LienBouton href="/imports?onglet=importer" pleineLargeurMobile>{RAPPORT.importerCorrige}</LienBouton>
          </div>
        </>
      )}
    </>
  );
}
