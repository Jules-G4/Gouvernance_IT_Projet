"use client";
/**
 * ONB-01 à ONB-04 : « Mon arrivée » (D-265, RG-REC-111 à 113). Le navigateur n'envoie que ses choix ; chaque action est revérifiée par le serveur.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { actionAccuserLecture, actionChoisirMateriel, actionConfirmerMesInfos, actionDeposerPhoto, actionOuvrirMaPhoto, actionRetirerPhoto, actionDeposerJustificatif, actionModifierMesInfos, actionOuvrirMonJustificatif, actionRetirerJustificatif, actionTransmettreDossier } from "@/app/mon-arrivee/actions";
import s from "@/app/mon-arrivee/arrivee.module.css";
import { JulesAvatar } from "@/components/jules/Jules";
import { Badge, Banniere, Bouton, Carte, Champ, ChampFichier, Choix, Definitions } from "@/components/ui/base";
import { FenetreConfirmation } from "@/components/ui/interactifs";
import { ARRIVEE, ARRIVEE_V2 } from "@/lib/libelles-arrivee";
import type { DossierPersonne } from "@/lib/recrutement/arrivee";
import { dateFr } from "@/lib/recrutement/regles";
import { MATERIELS } from "@/lib/recrutement/accueil-regles";

type Retour = { statut: string; message?: string; champs?: Record<string, string>; manquants?: string[]; url?: string };

export default function MonArrivee({ dossier: d, seDeconnecter }: { dossier: DossierPersonne; seDeconnecter: () => Promise<void> }) {
  const routeur = useRouter();
  const verrouille = d.statut !== "non_transmis";
  const [nom, setNom] = useState(d.nom);
  const [prenom, setPrenom] = useState(d.prenom);
  const [naissance, setNaissance] = useState(d.naissance);
  const [sejour, setSejour] = useState(d.sejour);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [occupe, setOccupe] = useState(false);
  const [confirmer, setConfirmer] = useState(false);

  async function appeler(f: () => Promise<unknown>, ok: string | null) {
    setOccupe(true); setMessage(null); setErreurs({});
    try {
      const r = (await f()) as Retour;
      if (r.statut === "ok") { if (ok) setMessage({ type: "succes", texte: ok }); routeur.refresh(); setOccupe(false); return r; }
      if (r.statut === "session") { window.location.assign("/connexion"); return r; }
      if (r.champs) setErreurs(r.champs);
      const manque = r.manquants?.length ? ` ${ARRIVEE.transmettre.manque(r.manquants.join(", "))}` : "";
      setMessage({ type: "erreur", texte: `${r.message ?? ARRIVEE.erreurReseau}${manque}` });
      setOccupe(false);
      return r;
    } catch { setMessage({ type: "erreur", texte: ARRIVEE.erreurReseau }); setOccupe(false); }
  }
  const infosChangees = nom !== d.nom || prenom !== d.prenom || naissance !== d.naissance;
  // D-355 : progression et reste à faire (calculés sur l'état déjà relu par le serveur, rien de nouveau côté données)
  const manquantsDossier = [...(d.infosConfirmees ? [] : ["Confirmer mes informations"]), ...d.obligatoires.filter((t) => { const x = d.pieces.find((p) => p.type === t); return !x?.present || x.statut === "refusee"; }).map((t) => d.pieces.find((p) => p.type === t)?.libelle ?? String(t))];
  const etapesTotal = d.obligatoires.length + 1;
  const etapesFaites = etapesTotal - manquantsDossier.length;
  const toutPret = d.obligatoires.every((t) => { const x = d.pieces.find((p) => p.type === t); return x?.present && x.statut !== "refusee"; }) && d.infosConfirmees;

  return (
    <main className={s.page}>
      <header className={s.entete}>
        <p className={s.logo} aria-hidden="true">jules<span>.</span></p>
        <form action={seDeconnecter}><Bouton type="submit" variante="secondaire" compact>{ARRIVEE.seDeconnecter}</Bouton></form>
      </header>
      <div className={s.jules}>
        <JulesAvatar alt={ARRIVEE.altJules} taille={56} />
        <p>{ARRIVEE.jules}</p>
      </div>
      <p className="legende">{ARRIVEE_V2.bonjour(d.prenom)}</p>
      <h1>{ARRIVEE_V2.compte(d.joursAvant)}</h1>
      <p>{ARRIVEE.introDate(dateFr(d.entreprise.arrivee))}</p>
      <Carte>
        <section className={s.carte} aria-labelledby="t-parcours">
          <div className={s.actions} style={{ justifyContent: "space-between", alignItems: "center" }}><h2 id="t-parcours">{ARRIVEE_V2.parcours}</h2><Badge statut={manquantsDossier.length === 0 ? "succes" : "neutre"}>{etapesFaites} sur {etapesTotal}</Badge></div>
          <progress className={s.barre} value={etapesFaites} max={etapesTotal} aria-label="Avancement de mon dossier" />
          <p role="status" className="legende">{verrouille ? "Ton dossier est transmis." : manquantsDossier.length > 0 ? <>{ARRIVEE_V2.parcoursReste(manquantsDossier.length)} Il reste : {manquantsDossier.join(", ")}.</> : "Tout est prêt, tu peux transmettre ton dossier."}</p>
        </section>
      </Carte>
      <Banniere statut="info">{ARRIVEE.bandeauFictif}</Banniere>
      {message && <Banniere statut={message.type === "succes" ? "succes" : "erreur"} role={message.type === "erreur" ? "alert" : "status"}>{message.texte}</Banniere>}
      {d.motifReouverture && !verrouille && <Banniere statut="attention">{ARRIVEE.transmettre.rouvert(d.motifReouverture)}</Banniere>}
      {d.statut === "dpae_faite" && <Banniere statut="succes">{ARRIVEE.transmettre.dpaeFaite}</Banniere>}
      {d.statut === "transmis" && <Banniere statut="succes">{ARRIVEE.transmettre.attente}</Banniere>}

      {/* D-303 (RG-ONB-SEM-01, 02) : « Ma première semaine », à partir de J-7 */}
      {d.semaine && (
        <Carte>
          <section className={s.carte} aria-labelledby="t-semaine">
            <h2 id="t-semaine">Ma première semaine</h2>
            <p>Le {dateFr(d.entreprise.arrivee)}, ton premier jour : {d.semaine.programme.join(", ").toLowerCase()}.</p>
            {d.semaine.manager && <p><strong>Ton manager :</strong> {d.semaine.manager.prenom} {d.semaine.manager.nom}{d.semaine.manager.poste ? `, ${d.semaine.manager.poste}` : ""}</p>}
            {d.semaine.parrain && <p><strong>Ton parrain :</strong> {d.semaine.parrain.prenom} {d.semaine.parrain.nom}{d.semaine.parrain.poste ? `, ${d.semaine.parrain.poste}` : ""}. Il t&apos;accompagne pendant ton premier mois.</p>}
            {d.semaine.equipe.length > 0 && (
              <>
                <h3>Ton équipe ({d.semaine.equipe.length})</h3>
                <ul className={s.equipeArrivee}>{d.semaine.equipe.map((x) => <li key={`${x.nom}-${x.prenom}-${x.poste}`}><span className={s.initiales} aria-hidden="true">{x.prenom[0]}{x.nom[0]}</span><span><strong>{x.prenom} {x.nom}</strong><br /><span className="legende">{x.poste}</span></span></li>)}</ul>
              </>
            )}
          </section>
        </Carte>
      )}

      <Carte>
        <section className={s.carte} aria-labelledby="t-mois">
          <h2 id="t-mois">{ARRIVEE_V2.troisMois}</h2>
          <p className="legende">{ARRIVEE_V2.troisMoisAide}</p>
          <ul className={s.puces}>{ARRIVEE_V2.jalons.map((j) => <li key={j}>{j}</li>)}</ul>
        </section>
      </Carte>

      <Carte>
        <section className={s.carte} aria-labelledby="t-docs">
          <h2 id="t-docs">Documents à lire</h2>
          <p className="legende">Lis chaque document, puis confirme. Ta confirmation est datée et gardée comme preuve de remise.</p>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "var(--jules-esp-2)" }}>
            {d.accuses.map((x) => (
              <li key={x.id} style={{ display: "flex", gap: "var(--jules-esp-3)", alignItems: "center", flexWrap: "wrap" }}>
                <span>{x.libelle}</span>
                {x.luLe ? <Badge statut="succes" icone="coche">Lu le {dateFr(x.luLe.slice(0, 10))}</Badge> : <Bouton variante="secondaire" compact enCours={occupe} onClick={() => appeler(() => actionAccuserLecture(x.id), null)}>J&apos;ai lu ce document</Bouton>}
              </li>
            ))}
          </ul>
        </section>
      </Carte>

      <Carte>
        <section className={s.carte} aria-labelledby="t-infos">
          <h2 id="t-infos">{ARRIVEE.infos.titre}</h2>
          <p className="legende">{ARRIVEE.infos.aide}</p>
          <div className={s.grille}>
            <Champ id="a-nom" libelle={ARRIVEE.infos.nom} value={nom} maxLength={100} disabled={verrouille} erreur={erreurs.nom} onChange={(e) => setNom(e.target.value)} />
            <Champ id="a-prenom" libelle={ARRIVEE.infos.prenom} value={prenom} maxLength={100} disabled={verrouille} erreur={erreurs.prenom} onChange={(e) => setPrenom(e.target.value)} />
            <Champ id="a-naissance" libelle={d.naissance ? ARRIVEE.infos.naissance : `${ARRIVEE.infos.naissance} (à renseigner)`} type="date" value={naissance} disabled={verrouille} erreur={erreurs.naissance} onChange={(e) => setNaissance(e.target.value)} />
          </div>
          {!verrouille && infosChangees && <div><Bouton enCours={occupe} onClick={() => appeler(() => actionModifierMesInfos({ nom, prenom, naissance }), ARRIVEE.infos.enregistre)}>{ARRIVEE.infos.enregistrer}</Bouton></div>}
          <h3>{ARRIVEE.infos.entreprise}</h3>
          <Definitions elements={[
            { cle: "poste", terme: ARRIVEE.infos.poste, valeur: d.entreprise.poste },
            { cle: "service", terme: ARRIVEE.infos.service, valeur: d.entreprise.service },
            { cle: "contrat", terme: ARRIVEE.infos.contrat, valeur: d.entreprise.contrat },
            { cle: "arrivee", terme: ARRIVEE.infos.arrivee, valeur: dateFr(d.entreprise.arrivee) },
            { cle: "manager", terme: ARRIVEE.infos.manager, valeur: d.entreprise.manager ?? "—" },
            { cle: "email", terme: ARRIVEE.infos.email, valeur: d.entreprise.email },
          ]} />
          {!verrouille && (
            <Choix id="a-correct" checked={d.infosConfirmees} disabled={occupe || infosChangees || !d.naissance}
              onChange={(e) => { if (e.target.checked) void appeler(() => actionConfirmerMesInfos(sejour), null); }}>{ARRIVEE.infos.confirmer}</Choix>
          )}
        </section>
      </Carte>

      {/* D-684 (RG-ONB-ACC-02 à 04) : mot du manager (validé par le RH), choix du matériel, photo facultative */}
      <Carte>
        <section className={s.carte} aria-labelledby="t-accueil">
          <h2 id="t-accueil">Mon accueil</h2>
          {d.accueil.mot && <blockquote className="legende" style={{ margin: 0, paddingLeft: "var(--jules-esp-3)", borderLeft: "3px solid var(--jules-bordure, #ccc)" }}><strong>Le mot de ton manager{d.entreprise.manager ? `, ${d.entreprise.manager}` : ""}</strong><br />{d.accueil.mot}</blockquote>}
          <fieldset disabled={occupe || d.statut === "dpae_faite"} style={{ border: 0, padding: 0, margin: 0 }}>
            <legend><strong>Mon ordinateur</strong></legend>
            {MATERIELS.map((m) => (
              <Choix key={m.choix} type="radio" name="a-materiel" checked={d.accueil.materiel === m.choix} onChange={() => void appeler(() => actionChoisirMateriel(m.choix), "Ton choix est enregistré.")}>{m.libelle}</Choix>
            ))}
          </fieldset>
          <div>
            <strong>Ma photo (facultative)</strong>
            <p className="legende">JPEG ou PNG, 5 Mo au plus. Elle sert au trombinoscope interne ; tu peux la retirer à tout moment.</p>
            <div className={s.actions}>
              <ChampFichier id="a-photo" libelle={d.accueil.photo ? "Remplacer ma photo" : "Ajouter ma photo"} accept="image/jpeg,image/png" disabled={occupe}
                onChange={(e) => { const fichier = e.target.files?.[0]; e.target.value = ""; if (fichier) { const fd = new FormData(); fd.set("fichier", fichier); void appeler(() => actionDeposerPhoto(fd), "Ta photo est enregistrée."); } }} />
              {d.accueil.photo && <Bouton variante="secondaire" disabled={occupe} onClick={() => void appeler(async () => { const r = (await actionOuvrirMaPhoto()) as Retour; if (r.statut === "ok" && r.url) window.open(r.url, "_blank", "noopener"); return r; }, null)}>Voir ma photo</Bouton>}
              {d.accueil.photo && <Bouton variante="secondaire" disabled={occupe} onClick={() => void appeler(() => actionRetirerPhoto(), "Ta photo est retirée.")}>Retirer ma photo</Bouton>}
            </div>
          </div>
        </section>
      </Carte>

      <Carte>
        <section className={s.carte} aria-labelledby="t-pieces">
          <h2 id="t-pieces">{ARRIVEE.pieces.titre}</h2>
          <p className="legende">{ARRIVEE.pieces.aide}</p>
          {!verrouille && <Choix id="a-sejour" checked={sejour} disabled={occupe || d.infosConfirmees} onChange={(e) => setSejour(e.target.checked)}>{ARRIVEE.pieces.sejour}</Choix>}
          <ul className={s.liste}>
            {d.pieces.filter((p) => p.type !== "sejour" || sejour || p.present).map((p) => (
              <li key={p.type} className={s.piece}>
                <span><strong>{p.libelle}</strong> {d.obligatoires.includes(p.type) && <span className="legende">({ARRIVEE.pieces.obligatoire})</span>}</span>
                <Badge statut={p.statut === "validee" ? "succes" : p.statut === "refusee" ? "erreur" : p.present ? "information" : "attention"} icone={p.statut === "validee" ? "coche" : null}>{p.statut === "validee" ? ARRIVEE.pieces.validee : p.statut === "refusee" ? ARRIVEE.pieces.refusee : p.present ? ARRIVEE.pieces.present : ARRIVEE.pieces.manquant}</Badge>
                {p.statut === "refusee" && p.motifRefus && <span role="alert" className="legende">{ARRIVEE.pieces.motif(p.motifRefus)}</span>}
                <span className={s.actions}>
                  {p.present && <Bouton variante="secondaire" compact onClick={async () => { const r = (await actionOuvrirMonJustificatif(p.type)) as Retour; if (r.url) window.open(r.url, "_blank", "noopener"); }}>{ARRIVEE.pieces.ouvrir}</Bouton>}
                  {!verrouille && p.statut !== "validee" && (
                    <ChampFichier id={`f-${p.type}`} libelle={p.present ? ARRIVEE.pieces.remplacer : ARRIVEE.pieces.deposer} accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" disabled={occupe || d.infosConfirmees}
                      onChange={(e) => {
                        const fichier = e.target.files?.[0]; e.target.value = "";
                        if (!fichier) return;
                        const fd = new FormData(); fd.set("type", p.type); fd.set("fichier", fichier);
                        void appeler(() => actionDeposerJustificatif(fd), ARRIVEE.pieces.depose);
                      }} />
                  )}
                  {!verrouille && p.present && p.statut !== "validee" && <Bouton variante="secondaire" compact disabled={occupe || d.infosConfirmees} onClick={() => appeler(() => actionRetirerJustificatif(p.type), ARRIVEE.pieces.retire)}>{ARRIVEE.pieces.retirer}</Bouton>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </Carte>

      {!verrouille && (
        <Carte>
          <section className={s.carte} aria-labelledby="t-transmettre">
            <h2 id="t-transmettre">{ARRIVEE.transmettre.titre}</h2>
            <p className="legende">{ARRIVEE.transmettre.aide}</p>
            <div><Bouton disabled={!toutPret || occupe} onClick={() => setConfirmer(true)}>{ARRIVEE.transmettre.bouton}</Bouton></div>
          </section>
        </Carte>
      )}
      {confirmer && (
        <FenetreConfirmation titre={ARRIVEE.transmettre.confirmationTitre} libelleConfirmer={ARRIVEE.transmettre.confirmer} libelleAnnuler={ARRIVEE.transmettre.revenir} enCours={occupe}
          onAnnuler={() => setConfirmer(false)} onConfirmer={async () => { await appeler(() => actionTransmettreDossier(), ARRIVEE.transmettre.ok); setConfirmer(false); }}>
          <p>{ARRIVEE.transmettre.confirmationTexte}</p>
        </FenetreConfirmation>
      )}
    </main>
  );
}
