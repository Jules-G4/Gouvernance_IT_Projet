/** RG-CAL-17 (D-707) : « Planifier une réunion », seule création depuis le calendrier. Les entretiens se planifient dans les pages de leurs modules. */
import { LienBouton } from "@/components/ui/base";

export default function MenuPlanifier({ base }: { base: string }) {
  return <LienBouton href={`${base}&reunion=nouvelle`} variante="principal" icone="ajouter">Planifier une réunion</LienBouton>;
}
