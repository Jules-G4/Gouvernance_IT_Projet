"use client";
/**
 * Espace « Régularisations » du RH (RG-GTA-186) : choix de la personne, du type (4 familles), de la date d'effet, de la valeur et du motif.
 * Le navigateur n'envoie que ses choix ; rôle, vue et contrôles sont refaits sur le serveur. Aucun solde ni élément de paie n'est calculé.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Banniere, Bouton, Carte, Champ, Selecteur, ZoneTexte } from "@/components/ui/base";
import s from "@/components/absences/absences.module.css";
import { ECRAN } from "@/lib/absences/ecrans";
import { FAMILLES_REGULARISATION, TYPES_REGULARISATION, typeRegularisation } from "@/lib/absences/regularisations-rh";
import type { DonneesRegularisationsRh } from "@/lib/absences/services";
import { actionRegularisationRh } from "../actions";

export default function RegularisationsClient({ d }: { d: DonneesRegularisationsRh }) {
  const routeur = useRouter();
  const [personne, setPersonne] = useState("");
  const [code, setCode] = useState("");
  const [dateEffet, setDateEffet] = useState("");
  const [valeur, setValeur] = useState("");
  const [motif, setMotif] = useState("");
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);
  const [enCours, setEnCours] = useState(false);
  const type = typeRegularisation(code);

  const envoyer = async () => {
    setEnCours(true);
    setMessage(null);
    try {
      const r = await actionRegularisationRh({ idCollaborateur: personne, code, dateEffet, valeur, motif });
      if (r.statut === "ok") {
        setMessage({ type: "succes", texte: ECRAN.regulFaite(r.prenom) });
        setCode(""); setValeur(""); setMotif("");
        routeur.refresh();
      } else if (r.statut === "echec") setMessage({ type: "erreur", texte: r.message });
      else setMessage({ type: "erreur", texte: ECRAN.erreurGenerale });
    } catch {
      setMessage({ type: "erreur", texte: ECRAN.erreurGenerale });
    } finally {
      setEnCours(false);
    }
  };

  return (
    <div className={s.pile}>
      <h1>{ECRAN.regulTitre}</h1>
      <p className="texte-2">{ECRAN.regulIntro}</p>
      <Carte as="section" aria-labelledby="regul-form">
        <form className={s.pile} onSubmit={(e) => { e.preventDefault(); void envoyer(); }} noValidate>
          <h2 id="regul-form" className="sr-only">{ECRAN.regulEnregistrer}</h2>
          <Selecteur id="regul-personne" libelle={ECRAN.regulPersonne} value={personne} onChange={(e) => setPersonne(e.target.value)}>
            <option value="">{ECRAN.regulChoisirPersonne}</option>
            {d.personnes.map((p) => <option key={p.id} value={p.id}>{p.nom.toUpperCase()} {p.prenom}</option>)}
          </Selecteur>
          <Selecteur id="regul-type" libelle={ECRAN.regulType} value={code} onChange={(e) => setCode(e.target.value)} aide={type?.aide}>
            <option value="">{ECRAN.regulChoisirType}</option>
            {FAMILLES_REGULARISATION.map((f) => (
              <optgroup key={f.code} label={f.libelle}>
                {TYPES_REGULARISATION.filter((t) => t.famille === f.code).map((t) => <option key={t.code} value={t.code}>{t.libelle}</option>)}
              </optgroup>
            ))}
          </Selecteur>
          <Champ id="regul-date" type="date" libelle={ECRAN.regulDate} value={dateEffet} onChange={(e) => setDateEffet(e.target.value)} />
          {type && type.unite !== "aucune" && (
            <Champ id="regul-valeur" type="text" inputMode="decimal" libelle={ECRAN.regulValeur(type.unite)} value={valeur} onChange={(e) => setValeur(e.target.value)} />
          )}
          <ZoneTexte id="regul-motif" libelle={ECRAN.regulMotifRh} value={motif} onChange={(e) => setMotif(e.target.value)} aide={`${motif.length} / 255`} />
          {message && <Banniere statut={message.type === "succes" ? "succes" : "erreur"}><p role="status">{message.texte}</p></Banniere>}
          <div><Bouton type="submit" enCours={enCours} disabled={!personne || !code || !dateEffet || motif.trim() === ""}>{ECRAN.regulEnregistrer}</Bouton></div>
        </form>
      </Carte>
      <section className={s.pile} aria-labelledby="regul-hist">
        <h2 id="regul-hist">{ECRAN.regulHistorique}</h2>
        {d.lignes.length === 0 ? <p className="texte-2">{ECRAN.regulAucune}</p> : (
          <ul className={s.liste}>
            {d.lignes.map((l) => (
              <li key={l.id}><Carte as="article">
                <p><strong>{typeRegularisation(l.code)?.libelle ?? l.code}</strong> · {l.nom.toUpperCase()} {l.prenom}</p>
                <p className="texte-2">{l.dateEffet.split("-").reverse().join("/")}{l.valeur !== null ? ` · ${String(l.valeur).replace(".", ",")} ${l.unite}` : ""} · {l.auteurLibelle} · {l.motif}</p>
              </Carte></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
