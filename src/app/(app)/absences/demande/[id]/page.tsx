/**
 * A-04 « Détail d'une demande » (mon détail) et A-14 (un RH_ADMIN lit la demande d'un autre : journal et annulation).
 * Toute autre personne, y compris un manager de la ligne qui n'est pas le valideur : même page « Oups, cette page n'est pas pour toi. »,
 * sans dire si la demande existe (QR-23). L'adresse ne contient qu'un identifiant non prévisible : ni type, ni nom, ni solde.
 */
import type { Metadata } from "next";
import AccesRefuse from "@/components/pages/AccesRefuse";
import { ECRAN } from "@/lib/absences/ecrans";
import { detailDemande } from "@/lib/absences/services";
import { ouvrirAbsences, pageErreur } from "../../garde";
import DetailClient from "./DetailClient";

export const metadata: Metadata = { title: ECRAN.titreOngletDemande };

export default async function PageDetail({ params }: { params: Promise<{ id: string }> }) {
  const g = await ouvrirAbsences();
  if (!("ctx" in g)) return g.page;
  const { id } = await params;
  let r;
  try {
    r = await detailDemande(g.ctx, id);
  } catch (e) {
    return pageErreur(e);
  }
  if (r.statut !== "ok") return <AccesRefuse />;
  return <DetailClient d={r} />;
}
