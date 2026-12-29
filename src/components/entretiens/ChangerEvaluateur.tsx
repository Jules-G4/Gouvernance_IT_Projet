"use client";
/**
 * « Changer d'évaluateur » (RG-ENT-89, matrice 11.14 PIL-01 à 06) : RH en vue RH seulement. Le navigateur envoie un choix (nouvel évaluateur, motif,
 * commentaire) ; l'évaluateur affiché sert de garde contre un changement simultané ; tout le reste est relu et contrôlé sur le serveur.
 */
import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { actionChoixReaffectation, actionReaffecterEvaluateur } from "@/app/(app)/entretiens/actions";
import { Bouton, Selecteur, ZoneTexte } from "@/components/ui/base";
import { MOTIFS_REAFFECTATION, COMMENTAIRE_MAX, filtrerEvaluateurs, type ChoixReaffectation } from "@/lib/entretiens/piloter-libelles";
import c from "./entretiens.module.css";

const ERR = "Oups, ça n'a pas marché : rien n'a été changé. Vérifie ta connexion, puis réessaie.";

export default function ChangerEvaluateur({ id, evalue, evaluateur }: { id: string; evalue: string; evaluateur: { id: number; nom: string } }) {
  const routeur = useRouter();
  const [choix, setChoix] = useState<ChoixReaffectation | null>(null);
  const [nouveau, setNouveau] = useState("");
  const [motif, setMotif] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [saisie, setSaisie] = useState("");
  const [liste, setListe] = useState(false);
  const [actif, setActif] = useState(0);
  const idCombo = useId();
  const declencheur = useRef<HTMLButtonElement>(null);

  function fermer() { setChoix(null); setNouveau(""); setSaisie(""); setListe(false); setMotif(""); setCommentaire(""); declencheur.current?.focus(); }
  async function ouvrir() {
    if (occupe) return;
    setOccupe(true); setMessage(null);
    try {
      const r = await actionChoixReaffectation(id);
      if (r.statut === "ok") { setChoix(r.choix); setNouveau(""); setSaisie(""); }
      else setMessage({ ok: false, texte: r.statut === "echec" ? r.message : "Tu n'as pas accès à cette action." });
    } catch { setMessage({ ok: false, texte: ERR }); } finally { setOccupe(false); }
  }
  async function confirmer() {
    if (occupe || !choix) return;
    setOccupe(true); setMessage(null);
    try {
      const r = await actionReaffecterEvaluateur(id, Number(nouveau), motif, commentaire, choix.actuel.id);
      if (r.statut === "ok") {
        const nom = choix.possibles.find((p) => String(p.id) === nouveau)?.nom ?? "le nouvel évaluateur";
        fermer(); setMessage({ ok: true, texte: `C'est fait : ${choix.evalue} sera évalué(e) par ${nom}. L'entretien et ses saisies n'ont pas changé.` });
        routeur.refresh();
      } else setMessage({ ok: false, texte: r.statut === "echec" ? r.message : "Tu n'as pas accès à cette action." });
    } catch { setMessage({ ok: false, texte: ERR }); } finally { setOccupe(false); }
  }
  const suggestions = choix ? filtrerEvaluateurs(choix.possibles, saisie) : [];
  function choisir(p: { id: number; nom: string }) { setNouveau(String(p.id)); setSaisie(p.nom); setListe(false); }
  const pret = nouveau !== "" && motif !== "" && (motif !== "erreur_affectation" || commentaire.trim().length > 0);
  return (
    <>
      <Bouton ref={declencheur} variante="secondaire" compact enCours={occupe && !choix} data-testid="bouton-changer-evaluateur" aria-label={`Changer d'évaluateur de ${evalue}`} onClick={ouvrir}>Changer d&apos;évaluateur</Bouton>
      {message && <p className="legende" role="status" aria-live="polite" data-ok={message.ok ? "1" : "0"}>{message.texte}</p>}
      {choix && (
        <dialog
          className={c.modalePilotage} aria-labelledby={`titre-reaff-${id}`} data-testid="modale-evaluateur"
          ref={(el) => { if (el && !el.open) el.showModal(); }}
          onCancel={(e) => { e.preventDefault(); fermer(); }}
        >
          <div className={c.modaleCorps}>
            <h2 id={`titre-reaff-${id}`}>Changer l&apos;évaluateur de {choix.evalue}</h2>
            <p className="legende">Évaluateur actuel : {choix.actuel.nom}. L&apos;entretien, ses saisies et son statut ne changent pas.</p>
            {choix.possibles.length === 0 ? (
              <p role="alert">Aucun évaluateur disponible. Vérifie les contrats des managers.</p>
            ) : (
              <>
                <div className={c.rechercheEvaluateur}>
                  <label htmlFor={`${idCombo}-saisie`}>Nouvel évaluateur <span aria-hidden="true">*</span></label>
                  <input
                    id={`${idCombo}-saisie`} type="text" role="combobox" autoComplete="off" required aria-expanded={liste} aria-controls={`${idCombo}-liste`} aria-autocomplete="list"
                    aria-activedescendant={liste && suggestions[actif] ? `${idCombo}-o${suggestions[actif].id}` : undefined} data-testid="select-nouvel-evaluateur"
                    placeholder="Écris le début d'un nom ou d'un prénom" value={saisie}
                    onChange={(e) => { setSaisie(e.target.value); setNouveau(""); setListe(true); setActif(0); }}
                    onFocus={() => setListe(true)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") { e.preventDefault(); setListe(true); setActif((a) => Math.min(a + 1, suggestions.length - 1)); }
                      else if (e.key === "ArrowUp") { e.preventDefault(); setActif((a) => Math.max(a - 1, 0)); }
                      else if (e.key === "Enter" && liste && suggestions[actif]) { e.preventDefault(); choisir(suggestions[actif]); }
                      else if (e.key === "Escape" && liste) { e.preventDefault(); e.stopPropagation(); setListe(false); }
                    }}
                  />
                  {liste && (
                    <ul id={`${idCombo}-liste`} role="listbox" aria-label="Évaluateurs possibles" className={c.suggestionsEvaluateur}>
                      {suggestions.length === 0 ? <li className="legende" role="presentation">Aucun nom ne commence par « {saisie} ».</li> : suggestions.map((p, i) => (
                        <li key={p.id} id={`${idCombo}-o${p.id}`} role="option" aria-selected={i === actif} data-actif={i === actif} onMouseDown={(e) => { e.preventDefault(); choisir(p); }}>
                          <strong>{p.nom}</strong>{p.propose && <span className="legende"> · il encadre l&apos;évaluateur actuel (proposé)</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                  {nouveau !== "" && <p className="legende" role="status">Évaluateur choisi : {saisie}</p>}
                  <p className="legende">La recherche porte sur tous les managers et la RH en poste.</p>
                </div>
                <Selecteur id={`motif-${id}`} libelle="Pourquoi ?" obligatoire ordreFixe value={motif} onChange={(e) => setMotif(e.target.value)} data-testid="select-motif-evaluateur">
                  <option value="">Choisis un motif</option>
                  {MOTIFS_REAFFECTATION.map((m) => <option key={m.code} value={m.code}>{m.libelle}</option>)}
                </Selecteur>
                <div>
                  <ZoneTexte id={`com-${id}`} libelle="Commentaire" aide={motif === "erreur_affectation" ? "Obligatoire pour ce motif." : "Facultatif."} maxLength={COMMENTAIRE_MAX} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} />
                  <p className={c.compteurCommentaire}>{commentaire.length} / {COMMENTAIRE_MAX}</p>
                </div>
              </>
            )}
            <div className={c.modaleActions}>
              <Bouton variante="secondaire" onClick={fermer}>Annuler</Bouton>
              {choix.possibles.length > 0 && <Bouton enCours={occupe} disabled={!pret} onClick={confirmer}>Confirmer le changement</Bouton>}
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
