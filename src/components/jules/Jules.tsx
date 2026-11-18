/**
 * Les 5 composants mascotte (charte §5.2, plan §3.2) : JulesAvatar, JulesHero,
 * JulesSidebarTip, JulesTipCard, JulesState.
 * Règles : images de public/jules/ jamais modifiées ; `alt` obligatoire (prop requise) ;
 * fond toujours clair ; un seul grand Jules par écran (Hero, TipCard ou State) ;
 * jamais sur la 9-box, les salaires, la notation ni les données sensibles.
 */
import Image from "next/image";
import type { ReactNode } from "react";
import { Icone } from "@/components/ui/Icone";
import { IA } from "@/lib/libelles";
import s from "./jules.module.css";

export const POSES = {
  coucou: { src: "/jules/jules-coucou.webp", l: 532, h: 900 },
  presente: { src: "/jules/jules-presente.webp", l: 539, h: 900 },
  officiel: { src: "/jules/jules-officiel.webp", l: 334, h: 900 },
  ordi: { src: "/jules/jules-ordi.webp", l: 408, h: 900 },
  reflechit: { src: "/jules/jules-reflechit.webp", l: 413, h: 900 },
  bravo: { src: "/jules/jules-bravo.webp", l: 456, h: 900 },
  "tete-joie": { src: "/jules/jules-tete-joie.webp", l: 497, h: 500 },
  "tete-oups": { src: "/jules/jules-tete-oups.webp", l: 499, h: 500 },
} as const;
export type Pose = keyof typeof POSES;
type PoseCorps = Exclude<Pose, "tete-joie" | "tete-oups">;

/** Jules en buste : le haut du corps, coupé en bas (technique du buste). */
function Buste({ pose, alt, className, sizes }: { pose: PoseCorps; alt: string; className?: string; sizes: string }) {
  const p = POSES[pose];
  return (
    <div className={`${s.buste} ${className ?? ""}`}>
      <Image src={p.src} width={p.l} height={p.h} alt={alt} className={s.imageBuste} sizes={sizes} />
    </div>
  );
}

/* ---------- M-01 JulesAvatar ---------- */
export function JulesAvatar({
  alt, taille = 48, humeur = "joie", anneau = "aucun",
}: { alt: string; taille?: 36 | 48 | 56 | 64; humeur?: "joie" | "oups"; anneau?: "aucun" | "nouveau" | "vu" }) {
  const p = POSES[humeur === "oups" ? "tete-oups" : "tete-joie"];
  const classeAnneau = anneau === "nouveau" ? s.anneauNouveau : anneau === "vu" ? s.anneauVu : "";
  return (
    <span className={`${s.avatar} ${classeAnneau}`} style={{ width: taille, height: taille }}>
      <Image src={p.src} width={p.l} height={p.h} alt={alt} sizes={`${taille}px`} />
    </span>
  );
}

/* ---------- M-02 JulesHero ---------- */
export function JulesHero({
  surtitre, titre, texte, actions, pose = "coucou", alt, niveauTitre = 1,
}: { surtitre?: string; titre: string; texte?: ReactNode; actions?: ReactNode; pose?: PoseCorps; alt: string; niveauTitre?: 1 | 2 }) {
  const Titre = niveauTitre === 1 ? "h1" : "h2";
  return (
    <section className={s.hero}>
      <div className={s.heroTexte}>
        {surtitre && <p className="surtitre">{surtitre}</p>}
        <Titre>{titre}</Titre>
        {texte && <p>{texte}</p>}
        {actions && <div className={s.heroActions}>{actions}</div>}
      </div>
      <Buste pose={pose} alt={alt} className={s.heroJules} sizes="200px" />
    </section>
  );
}

/* ---------- M-03 JulesSidebarTip (masqué sous 1024 px par la coquille) ---------- */
export function JulesSidebarTip({
  titre, texte, pose = "officiel", alt, lien,
}: { titre: string; texte: string; pose?: "officiel" | "ordi" | "presente" | "reflechit"; alt: string; lien?: ReactNode }) {
  return (
    <aside className={s.astuce} aria-label={titre}>
      <p className={s.titreAstuce}>{titre}</p>
      <p>{texte}</p>
      {lien}
      <Buste pose={pose} alt={alt} className={s.astuceJules} sizes="180px" />
    </aside>
  );
}

/* ---------- M-04 JulesTipCard ---------- */
export function JulesTipCard({
  titre, texte, actions, pose = "officiel", alt, variante = "blanc",
}: { titre: string; texte: ReactNode; actions?: ReactNode; pose?: "officiel" | "presente"; alt: string; variante?: "blanc" | "ia" }) {
  return (
    <section className={`${s.tipCard} ${variante === "ia" ? s.tipCardIa : ""}`}>
      <Buste pose={pose} alt={alt} className={s.tipArche} sizes="112px" />
      <div className={s.tipTexte}>
        {/* Contenu proposé par l'IA : mention ajoutée automatiquement, non désactivable (charte §7.1) */}
        {variante === "ia" && (
          <p className={s.mentionIa}>
            <Icone nom="info" taille={14} /> {IA.mention}
          </p>
        )}
        <h3>{titre}</h3>
        <div>{texte}</div>
        {actions && <div className={s.heroActions}>{actions}</div>}
      </div>
    </section>
  );
}

/* ---------- M-05 JulesState ---------- */
const POSE_ETAT: Record<string, Pose> = {
  chargement: "reflechit", vide: "ordi", succes: "bravo", nouveaute: "presente", erreur: "tete-oups", travail: "ordi",
};
export function JulesState({
  etat, titre, texte, action, alt, pose, pleinePage, niveauTitre = 2, enfants, idTitre, focusTitre,
}: {
  etat: "chargement" | "vide" | "succes" | "nouveaute" | "erreur" | "travail";
  titre: string;
  texte?: ReactNode;
  action?: ReactNode;
  alt: string;
  pose?: Pose;
  pleinePage?: boolean;
  niveauTitre?: 1 | 2;
  enfants?: ReactNode;
  idTitre?: string;
  focusTitre?: boolean;
}) {
  const p = pose ?? POSE_ETAT[etat];
  const image = POSES[p];
  const tete = p === "tete-oups" || p === "tete-joie";
  const Titre = niveauTitre === 1 ? "h1" : "h2";
  return (
    <div
      className={`${s.etat} ${pleinePage ? s.etatPleinePage : ""}`}
      role={etat === "erreur" ? "alert" : etat === "chargement" || etat === "travail" ? "status" : undefined}
    >
      {tete ? (
        <div className={s.tete}>
          <Image src={image.src} width={image.l} height={image.h} alt={alt} sizes="180px" priority />
        </div>
      ) : (
        <div className={s.arche}>
          <Image src={image.src} width={image.l} height={image.h} alt={alt} sizes="200px" priority />
        </div>
      )}
      <Titre id={idTitre} tabIndex={focusTitre ? -1 : undefined}>{titre}</Titre>
      {texte && <div className={s.texteEtat}>{texte}</div>}
      {(etat === "chargement" || etat === "travail") && <div className={s.progression} aria-hidden="true" />}
      {enfants}
      {action}
    </div>
  );
}
