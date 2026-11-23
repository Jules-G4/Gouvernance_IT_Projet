/** Phrase fixe sous le Kanban (M-INT-26) : le nombre de candidatures internes ; aucune IA, aucun nom, aucun jugement. Présentation seule, rien n'est envoyé à Jules. */
import BulleJules from "@/components/jules/BulleJules";

export default function BulleInterne({ internes, total }: { internes: number; total: number }) {
  if (internes <= 0) return null;
  return (
    <BulleJules role="status">
      <p>{internes} candidature{internes > 1 ? "s" : ""} interne{internes > 1 ? "s" : ""} sur {total} dans cette offre. Je ne trie jamais à ta place.</p>
    </BulleJules>
  );
}
