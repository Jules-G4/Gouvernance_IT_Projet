"use client";
/**
 * Carte « Avis d'une autre personne » du panneau de l'entretien (RG-ENT-99, matrice 11.15 AVI-01 à 05, 07), vue de l'ÉVALUATEUR seulement.
 * Le navigateur n'envoie que le choix de la personne : droit de demander, statut, personne sollicitable et lecture de l'avis sont relus côté serveur.
 * Le commentaire reçu est du texte (aucun HTML interprété), replié par défaut, jamais dans le PDF.
 */
import { useId, useRef, useState } from "react";
import { actionAnnulerAvis, actionChoixAvis, actionDemanderAvis } from "@/app/(app)/entretiens/actions";
import { Badge, Bouton } from "@/components/ui/base";
import { Icone } from "@/components/ui/Icone";
import { jourMois, type AvisEvaluateur } from "@/lib/entretiens/avis-libelles";
import { filtrerEvaluateurs, type EvaluateurPossible } from "@/lib/entretiens/piloter-libelles";
import s from "./entretiens.module.css";

const ERR = "Oups, ça n'a pas marché : rien n'a été modifié. Vérifie ta connexion, puis réessaie.";

export default function AvisInterne({ id, avis, peutDemander, peutAnnuler, apres }: { id: string; avis?: AvisEvaluateur; peutDemander: boolean; peutAnnuler: boolean; apres: () => Promise<void> | void }) {
  const [possibles, setPossibles] = useState<EvaluateurPossible[] | null>(null);
  const [saisie, setSaisie] = useState("");
  const [choisi, setChoisi] = useState<EvaluateurPossible | null>(null);
  const [liste, setListe] = useState(false);
  const [actif, setActif] = useState(0);
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const idCombo = useId();
  const declencheur = useRef<HTMLButtonElement>(null);

  function fermer() { setPossibles(null); setSaisie(""); setChoisi(null); setListe(false); declencheur.current?.focus(); }
  async function ouvrir() {
    if (occupe) return;
    setOccupe(true); setMessage(null);
    try {
      const r = await actionChoixAvis(id);
      if (r.statut === "ok") { setPossibles(r.possibles); setSaisie(""); setChoisi(null); }
      else setMessage({ ok: false, texte: r.statut === "echec" ? r.message : "Tu n'as pas accès à cette action." });
    } catch { setMessage({ ok: false, texte: ERR }); } finally { setOccupe(false); }
  }
  async function envoyer() {
    if (occupe || !choisi) return;
    setOccupe(true); setMessage(null);
    try {
      const r = await actionDemanderAvis(id, choisi.id);
      if (r.statut === "ok") { const nom = choisi.nom; fermer(); setMessage({ ok: true, texte: `Demande envoyée à ${nom}.` }); await apres(); }
      else setMessage({ ok: false, texte: r.statut === "echec" ? r.message : "Tu n'as pas accès à cette action." });
    } catch { setMessage({ ok: false, texte: ERR }); } finally { setOccupe(false); }
  }
  async function annuler() {
    if (occupe) return;
    setOccupe(true); setMessage(null);
    try {
      const r = await actionAnnulerAvis(id);
      if (r.statut === "ok") { setMessage({ ok: true, texte: "Demande annulée." }); await apres(); }
      else setMessage({ ok: false, texte: r.statut === "echec" ? r.message : "Tu n'as pas accès à cette action." });
    } catch { setMessage({ ok: false, texte: ERR }); } finally { setOccupe(false); }
  }
  const suggestions = possibles ? filtrerEvaluateurs(possibles, saisie) : [];
  function choisir(p: EvaluateurPossible) { setChoisi(p); setSaisie(p.nom); setListe(false); }

  return (
    <section aria-labelledby="avis-titre" className={s.pile} data-testid="avis-interne">
      <h3 id="avis-titre">Avis d&apos;une autre personne</h3>
      {!avis && !possibles && peutDemander && (
        <div><Bouton ref={declencheur} variante="secondaire" compact enCours={occupe} data-testid="bouton-demander-avis" onClick={ouvrir}>Demander un avis</Bouton></div>
      )}
      {!avis && possibles && (
        possibles.length === 0 ? <p role="alert">Aucune personne ne peut être sollicitée pour le moment.</p> : (
          <div className={s.rechercheEvaluateur}>
            <label htmlFor={`${idCombo}-saisie`}>À qui ?</label>
            <input
              id={`${idCombo}-saisie`} type="text" role="combobox" autoComplete="off" aria-expanded={liste} aria-controls={`${idCombo}-liste`} aria-autocomplete="list"
              aria-activedescendant={liste && suggestions[actif] ? `${idCombo}-o${suggestions[actif].id}` : undefined} data-testid="select-avis-personne"
              placeholder="Écris le début d'un nom ou d'un prénom" value={saisie}
              onChange={(e) => { setSaisie(e.target.value); setChoisi(null); setListe(true); setActif(0); }} onFocus={() => setListe(true)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setListe(true); setActif((a) => Math.min(a + 1, suggestions.length - 1)); }
                else if (e.key === "ArrowUp") { e.preventDefault(); setActif((a) => Math.max(a - 1, 0)); }
                else if (e.key === "Enter" && liste && suggestions[actif]) { e.preventDefault(); choisir(suggestions[actif]); }
                else if (e.key === "Escape" && liste) { e.preventDefault(); e.stopPropagation(); setListe(false); }
              }}
            />
            {liste && (
              <ul id={`${idCombo}-liste`} role="listbox" aria-label="Personnes à solliciter" className={s.suggestionsEvaluateur}>
                {suggestions.length === 0 ? <li className="legende" role="presentation">Aucune personne ne correspond à « {saisie} ».</li> : suggestions.map((p, i) => (
                  <li key={p.id} id={`${idCombo}-o${p.id}`} role="option" aria-selected={i === actif} data-actif={i === actif} onMouseDown={(e) => { e.preventDefault(); choisir(p); }}><strong>{p.nom}</strong></li>
                ))}
              </ul>
            )}
            <div className={s.avisLigne}>
              <Bouton enCours={occupe} disabled={!choisi} data-testid="avis-envoyer-demande" onClick={envoyer}>Envoyer la demande</Bouton>
              <Bouton variante="discret" compact onClick={fermer}>Annuler</Bouton>
            </div>
          </div>
        )
      )}
      {avis?.etat === "demande" && (
        <div className={s.avisLigne} data-testid="avis-interne-attente">
          <Badge statut="attention" icone="historique">Avis demandé à {avis.personne.nom} le {jourMois(avis.le)}</Badge>
          {peutAnnuler && <Bouton variante="discret" compact enCours={occupe} data-testid="avis-annuler" onClick={annuler}>Annuler la demande</Bouton>}
        </div>
      )}
      {avis?.etat === "recu" && (
        <div data-testid="avis-interne-recu">
          <div className={s.avisLigne}>
            <Badge statut="succes">Avis reçu de {avis.personne.nom} le {jourMois(avis.le)}</Badge>
            {peutAnnuler && <Bouton variante="discret" compact enCours={occupe} data-testid="avis-annuler" onClick={annuler}>Annuler la demande</Bouton>}
          </div>
          <details data-testid="avis-lecture"><summary>Lire l&apos;avis</summary><p className={s.note}>{avis.commentaire}</p></details>
        </div>
      )}
      {message && <p className="legende" role={message.ok ? "status" : "alert"} aria-live="polite" data-ok={message.ok ? "1" : "0"}><Icone nom={message.ok ? "coche" : "attention"} taille={16} /> {message.texte}</p>}
    </section>
  );
}
