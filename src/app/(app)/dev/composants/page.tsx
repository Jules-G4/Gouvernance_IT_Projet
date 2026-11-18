/**
 * Page interne de démonstration des composants (plan §4, étape 2), pour testeur-qa.
 * Réservée au développement : non liée dans le menu, absente de la production, connexion exigée (P-01).
 * Toutes les données affichées sont des EXEMPLES (aucune lecture de la base).
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JulesAvatar, JulesState, JulesTipCard } from "@/components/jules/Jules";
import { BadgeStatutCollaborateur, MentionSolde } from "@/components/pages/MentionsCollaborateur";
import { Avatar, Badge, BadgeNiveau, Banniere, Bouton, Bulle, Carte, CarteCompteur, Champ, IndicateurEtapes, Tableau } from "@/components/ui/base";
import { ALT_JULES, IMPORT } from "@/lib/libelles";
import DemoInteractifs from "./DemoInteractifs";
import s from "@/components/pages/pages.module.css";

export const metadata: Metadata = { title: "Composants" };

export default function Composants() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return (
    <>
      <div className={s.entete}>
        <p className="surtitre">Développement · exemple</p>
        <h1>Composants jules.</h1>
        <p className={s.intro}>Page interne pour la recette visuelle. Données d&apos;exemple uniquement.</p>
      </div>

      <Carte>
        <div className={s.pile}>
          <h2>Boutons (C-01)</h2>
          <div className={s.ligneActions}>
            <Bouton>Principal</Bouton>
            <Bouton variante="secondaire">Secondaire</Bouton>
            <Bouton variante="discret">Discret</Bouton>
            <Bouton disabled>{IMPORT.boutonEnCours}</Bouton>
          </div>
          <h2>Champ (C-02)</h2>
          <Champ id="demo-champ" libelle="Libellé du champ (exemple)" obligatoire placeholder="exemple" />
          <Champ id="demo-erreur" libelle="Champ en erreur (exemple)" erreur="Saisissez une valeur." />
        </div>
      </Carte>

      <Carte>
        <div className={s.pile}>
          <h2>Badges (C-06) et niveaux</h2>
          <div className={s.ligneActions}>
            <Badge statut="succes">Validée</Badge>
            <Badge statut="attention">En attente</Badge>
            <Badge statut="erreur">Refusée</Badge>
            <Badge statut="neutre" icone={null}>Brouillon</Badge>
            <Badge statut="info">Proposé par Jules — à relire</Badge>
          </div>
          <div className={s.ligneActions}>
            <BadgeNiveau niveau="rejet" /> <BadgeNiveau niveau="incoherence" /> <BadgeNiveau niveau="avertissement" /> <BadgeNiveau niveau="conversion" />
          </div>
          <h2>Badges et mentions E-13 (exemple)</h2>
          <div className={s.ligneActions}>
            <BadgeStatutCollaborateur motif="echu" date="2024-10-28" />
            <MentionSolde valeur={null} typeContrat="Freelance" />
            <MentionSolde valeur={null} typeContrat="Stage" />
            <MentionSolde valeur={-2} typeContrat="CDI" />
          </div>
        </div>
      </Carte>

      <div className={s.grilleCompteurs}>
        <CarteCompteur titre="Lignes lues" chiffre={100} note="exemple" />
        <CarteCompteur titre="Importées" chiffre={98} statut="succes" icone="coche" note="exemple" />
        <CarteCompteur titre="Rejetées" chiffre={2} statut="erreur" icone="croix" note="exemple" />
        <CarteCompteur titre="En incohérence" chiffre={0} statut="attention" icone="question" note="exemple" />
        <CarteCompteur titre="Avertissements" chiffre={61} statut="attention" icone="attention" note="exemple" />
      </div>

      <Banniere statut="attention" titre="Bannière attention (exemple, non fermable)"><p>Texte de la bannière.</p></Banniere>
      <Banniere statut="erreur" titre="Bannière erreur (exemple)" />
      <Banniere statut="info" titre="Bandeau d'information (exemple)" />

      <Tableau
        legende="Tableau d'exemple"
        colonnes={[{ cle: "a", titre: "Ligne" }, { cle: "b", titre: "Identifiant" }, { cle: "c", titre: "Niveau" }]}
        lignes={[
          { cle: "1", cellules: { a: 39, b: 1038, c: <BadgeNiveau niveau="rejet" /> } },
          { cle: "2", cellules: { a: 2, b: 1001, c: <BadgeNiveau niveau="avertissement" /> } },
        ]}
      />

      <Carte>
        <div className={s.pile}>
          <h2>Avatars, bulles (C-07, C-09, M-01)</h2>
          <div className={s.ligneActions}>
            <Avatar prenom="Exemple" nom="Personne" />
            <JulesAvatar alt={ALT_JULES.joie} />
            <JulesAvatar alt={ALT_JULES.oups} humeur="oups" anneau="nouveau" />
          </div>
          <div className={s.ligneActions}>
            <Bulle>Je suis une bulle de Jules (exemple).</Bulle>
            <Bulle echo>Réponse de l&apos;utilisateur (exemple)</Bulle>
          </div>
          <h2>Indicateur d&apos;étapes (C-18)</h2>
          <IndicateurEtapes etapes={IMPORT.etapes} courante={1} libelleEtape={IMPORT.etapeSur} />
        </div>
      </Carte>

      <DemoInteractifs />

      <JulesTipCard titre="Carte suggestion (M-04, exemple)" texte="Jules propose, tu décides." alt={ALT_JULES.officiel} />
      <JulesTipCard titre="Variante IA (exemple)" texte="La mention est ajoutée automatiquement." alt={ALT_JULES.presente} pose="presente" variante="ia" />
      <Carte>
        <JulesState etat="succes" titre="État succès (M-05, exemple)" texte={<p>Exemple d&apos;état de fin de parcours.</p>} alt={ALT_JULES.bravo} />
      </Carte>
    </>
  );
}
