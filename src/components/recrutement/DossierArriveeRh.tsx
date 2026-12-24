"use client";
/** ONB-05 : bloc « Dossier d'arrivée » de la fiche d'onboarding (RH_ADMIN seul, D-265, RG-REC-110 à 114). Le serveur revérifie chaque action. */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionEnregistrerDpae, actionEnvoyerAcces, actionLireJustificatifRh, actionRouvrirDossier, actionValiderMotManager, actionVerifierPiece } from "@/app/(app)/recrutement/actions";
import { Badge, Banniere, Bouton, Carte, ZoneTexte } from "@/components/ui/base";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import { dateHeure } from "@/lib/format";
import { DOSSIER_RH } from "@/lib/libelles-arrivee";
import type { DossierRhVue } from "@/lib/recrutement/arrivee";
import { compteurPieces, echeancePieces, resumeAccuses } from "@/lib/recrutement/arrivee-regles";
import { LIBELLE_ETAT_DOSSIER } from "@/lib/recrutement/arrivee-regles";
import { libelleMateriel } from "@/lib/recrutement/accueil-regles";
import { resteAFaireDossier } from "@/lib/recrutement/reste-a-faire-dossier";
import { dateFr } from "@/lib/recrutement/regles";

type Retour = { statut: string; message?: string; url?: string; supprimes?: number };
type Fenetre = null | "envoyer" | "rouvrir" | "dpae" | "refuser";

export default function DossierArriveeRh({ onboardingId, dossier: d, arrivee }: { onboardingId: string; dossier: DossierRhVue; arrivee?: string }) {
  const routeur = useRouter();
  const [fenetre, setFenetre] = useState<Fenetre>(null);
  const [motif, setMotif] = useState("");
  const [pieceARefuser, setPieceARefuser] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [msg, setMsg] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const aujourdhui = dateFr(new Date().toISOString().slice(0, 10));

  async function lancer(f: () => Promise<unknown>, ok: (r: Retour) => string) {
    setOccupe(true); setMsg(null);
    try {
      const r = (await f()) as Retour;
      if (r.statut === "ok") { setMsg({ type: "succes", texte: ok(r) }); setFenetre(null); setMotif(""); routeur.refresh(); }
      else setMsg({ type: "erreur", texte: r.message ?? DOSSIER_RH.erreur });
    } catch { setMsg({ type: "erreur", texte: DOSSIER_RH.erreur }); }
    setOccupe(false);
  }
  const attention = d.alerte;
  const reste = resteAFaireDossier(d);
  return (
    <Carte>
      <section aria-labelledby="t-dossier-arrivee" style={{ display: "grid", gap: "var(--jules-esp-3)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--jules-esp-3)", flexWrap: "wrap" }}>
          <h2 id="t-dossier-arrivee">{DOSSIER_RH.titre}</h2>
          <Badge statut={d.statut === "dpae_faite" ? "succes" : d.statut === "transmis" ? "information" : "neutre"}>{LIBELLE_ETAT_DOSSIER[d.etat]}</Badge>
        </div>
        {attention && d.statut !== "dpae_faite" && (
          <Banniere statut={attention.niveau === "attention" ? "attention" : "erreur"} titre={DOSSIER_RH.alerte[attention.niveau]}>
            {DOSSIER_RH.alerteFiche(attention.jours)}
          </Banniere>
        )}
        {/* D-358 : synthèse du reste à faire, avant le détail */}
        <p role="status"><strong>{reste.length === 0 ? "Rien à faire : la DPAE est enregistrée." : "Reste à faire :"}</strong></p>
        {reste.length > 0 && <ul>{reste.map((x) => <li key={x}>{x}</li>)}</ul>}
        {msg && <Banniere statut={msg.type === "succes" ? "succes" : "erreur"} role={msg.type === "erreur" ? "alert" : "status"}>{msg.texte}</Banniere>}
        <p>{d.accesEnvoyeLe ? DOSSIER_RH.accesDonne(dateHeure(d.accesEnvoyeLe)) : DOSSIER_RH.accesNonDonne}</p>
        {d.statut === "non_transmis" && <div><Bouton variante={d.accesEnvoyeLe ? "secondaire" : undefined} onClick={() => setFenetre("envoyer")}>{d.accesEnvoyeLe ? DOSSIER_RH.renvoyer : DOSSIER_RH.envoyer}</Bouton></div>}
        <p>{d.infosConfirmees ? DOSSIER_RH.infosConfirmees : DOSSIER_RH.infosNonConfirmees}{d.infosModifiees ? ` ${DOSSIER_RH.infosModifiees(d.infosModifiees)}` : ""}</p>
        {d.motifReouverture && d.statut === "non_transmis" && <p className="legende">« {d.motifReouverture} »</p>}
        <p>Documents d&apos;accueil lus : {resumeAccuses(d.accuses)}{d.accuses.some((x) => x.luLe) ? ` (${d.accuses.filter((x) => x.luLe).map((x) => x.libelle).join(", ")})` : ""}</p>
        {/* D-684 : accueil de la personne (matériel, photo) et mot du manager à valider */}
        <p>Matériel choisi : {libelleMateriel(d.accueil.materiel) ?? "pas encore choisi"} · Photo : {d.accueil.photo ? "déposée" : "non déposée"}</p>
        {d.accueil.mot && (
          <div>
            <p><strong>Mot du manager</strong> <Badge statut={d.accueil.motStatut === "valide" ? "succes" : "attention"}>{d.accueil.motStatut === "valide" ? "Validé, visible par la personne" : "À valider"}</Badge></p>
            <blockquote className="legende" style={{ margin: 0 }}>{d.accueil.mot}</blockquote>
            {d.accueil.motStatut !== "valide" && <div><Bouton compact disabled={occupe} onClick={() => lancer(() => actionValiderMotManager(onboardingId), () => "Le mot du manager est validé.")}>Valider le mot du manager</Bouton></div>}
          </div>
        )}
        <h3>{DOSSIER_RH.pieces}</h3>
        {(() => { const c = compteurPieces(d.pieces.filter((p) => p.type !== "sejour" || p.present).map((p) => p.type), d.pieces); return <p role="status"><strong>{DOSSIER_RH.compteur(c.validees, c.deposees, c.total)}</strong>{arrivee ? ` · ${DOSSIER_RH.echeance(dateFr(echeancePieces(arrivee)))}` : ""}</p>; })()}
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "var(--jules-esp-2)" }}>
          {d.pieces.map((p) => (
            <li key={p.type} style={{ display: "flex", gap: "var(--jules-esp-3)", alignItems: "center", flexWrap: "wrap" }}>
              <span>{p.libelle}</span>
              <Badge statut={p.statut === "validee" ? "succes" : p.statut === "refusee" ? "erreur" : p.present ? "information" : "neutre"} icone={p.statut === "validee" ? "coche" : null}>{p.statut ? DOSSIER_RH.statut[p.statut] : d.statut === "dpae_faite" ? "Supprimé" : "À déposer"}</Badge>
              {p.statut === "refusee" && p.motifRefus && <span className="legende">« {p.motifRefus} »</span>}
              {p.statut === "deposee" && d.statut !== "dpae_faite" && (
                <>
                  <Bouton compact disabled={occupe} onClick={() => lancer(() => actionVerifierPiece(onboardingId, p.type, "valider"), () => DOSSIER_RH.validerOk)}>{DOSSIER_RH.valider}</Bouton>
                  <Bouton variante="secondaire" compact disabled={occupe} onClick={() => { setPieceARefuser(p.type); setMotif(""); setFenetre("refuser"); }}>{DOSSIER_RH.refuser}</Bouton>
                </>
              )}
              {p.present && (
                <Bouton variante="secondaire" compact onClick={async () => { const r = (await actionLireJustificatifRh(onboardingId, p.type)) as Retour; if (r.url) window.open(r.url, "_blank", "noopener"); else setMsg({ type: "erreur", texte: DOSSIER_RH.erreur }); }}>{DOSSIER_RH.ouvrir}</Bouton>
              )}
            </li>
          ))}
        </ul>
        <p className="legende">{DOSSIER_RH.ouvrirAide}</p>
        {d.statut === "transmis" && (
          <div style={{ display: "flex", gap: "var(--jules-esp-2)", flexWrap: "wrap" }}>
            <Bouton variante="secondaire" onClick={() => setFenetre("rouvrir")}>{DOSSIER_RH.rouvrir}</Bouton>
            <Bouton disabled={d.pieces.some((p) => p.statut !== "validee" && p.present)} onClick={() => setFenetre("dpae")}>{DOSSIER_RH.dpae}</Bouton>
          </div>
        )}
        {d.statut === "non_transmis" && <p className="legende">{DOSSIER_RH.dpaeApresTransmission}</p>}
        {d.statut === "dpae_faite" && d.dpaeLe && <Banniere statut="succes">{DOSSIER_RH.dpaeFaite(dateHeure(d.dpaeLe))}</Banniere>}
        {d.mode === "demo" && (
          <details>
            <summary>{DOSSIER_RH.boiteDemo} ({d.courriels.length})</summary>
            <p className="legende">{DOSSIER_RH.modeDemo}</p>
            {d.courriels.map((c) => (
              <article key={c.id} style={{ borderTop: "1px solid var(--jules-bordure, currentColor)", paddingTop: "var(--jules-esp-2)" }}>
                <p><strong>{c.objet}</strong> — {c.destinataire} — {dateHeure(c.creeLe)}</p>
                <pre style={{ whiteSpace: "pre-wrap", font: "inherit" }}>{c.corps}</pre>
              </article>
            ))}
          </details>
        )}
      </section>
      {fenetre === "envoyer" && (
        <FenetreConfirmation titre={DOSSIER_RH.envoyerTitre} libelleConfirmer={DOSSIER_RH.envoyer} libelleAnnuler="Annuler" enCours={occupe} onAnnuler={() => setFenetre(null)}
          onConfirmer={() => lancer(() => actionEnvoyerAcces(onboardingId), () => DOSSIER_RH.envoyerOk(aujourdhui))}>
          <p>{DOSSIER_RH.envoyerTexte}</p>
        </FenetreConfirmation>
      )}
      {fenetre === "rouvrir" && (
        <FenetreConfirmation titre={DOSSIER_RH.rouvrirTitre} libelleConfirmer={DOSSIER_RH.rouvrirConfirmer} libelleAnnuler="Annuler" enCours={occupe} onAnnuler={() => setFenetre(null)}
          onConfirmer={() => lancer(() => actionRouvrirDossier(onboardingId, motif), () => DOSSIER_RH.rouvrirOk)}>
          <ZoneTexte id="motif-reouverture" libelle={DOSSIER_RH.rouvrirMotif} value={motif} maxLength={200} onChange={(e) => setMotif(e.target.value)} aide={`${motif.length} / 200 caractères`} />
        </FenetreConfirmation>
      )}
      {fenetre === "refuser" && pieceARefuser && (
        <FenetreConfirmation titre={DOSSIER_RH.refuserTitre} libelleConfirmer={DOSSIER_RH.refuserConfirmer} libelleAnnuler="Annuler" enCours={occupe} onAnnuler={() => setFenetre(null)}
          onConfirmer={() => lancer(() => actionVerifierPiece(onboardingId, pieceARefuser, "refuser", motif), () => DOSSIER_RH.refuserOk)}>
          <ZoneTexte id="motif-refus-piece" libelle={DOSSIER_RH.refuserMotif} value={motif} maxLength={200} onChange={(e) => setMotif(e.target.value)} aide={`${motif.length} / 200 caractères`} />
        </FenetreConfirmation>
      )}
      {fenetre === "dpae" && (
        <FenetreConfirmation titre={DOSSIER_RH.dpaeTitre} libelleConfirmer={DOSSIER_RH.dpaeConfirmer} libelleAnnuler={DOSSIER_RH.dpaePasEncore} enCours={occupe} danger onAnnuler={() => setFenetre(null)}
          onConfirmer={() => lancer(() => actionEnregistrerDpae(onboardingId), (r) => DOSSIER_RH.dpaeOk(aujourdhui, r.supprimes ?? 0))}>
          <p>{DOSSIER_RH.dpaeTexte}</p>
        </FenetreConfirmation>
      )}
    </Carte>
  );
}
