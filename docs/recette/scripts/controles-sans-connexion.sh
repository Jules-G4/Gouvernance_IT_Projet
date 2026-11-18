#!/usr/bin/env bash
# testeur-qa : contrôles sur l'URL publique SANS aucun identifiant (CT-IMP-03, CT-IMP-14, P-01, P-13).
# Usage : bash controles-sans-connexion.sh [URL]   (par défaut l'URL de production)
U="${1:-https://gouvernance-it-projet.vercel.app}"
ok=0; ko=0
verif() { # verif <libellé> <attendu> <obtenu>
  if [ "$2" = "$3" ]; then echo "OK  $1"; ok=$((ok+1)); else echo "KO  $1 (attendu: $2, obtenu: $3)"; ko=$((ko+1)); fi; }
code() { curl -sS -o /dev/null -w "%{http_code} %{redirect_url}" "$@"; }
for p in / /moi /administration /administration/import /administration/import/historique \
         /administration/import/rapports/00000000-0000-0000-0000-000000000000 \
         /administration/incoherences /administration/incoherences/historique \
         /administration/incoherences/00000000-0000-0000-0000-000000000000 /administration/xyz /dev/composants /collaborateurs; do
  verif "GET $p renvoie vers la connexion" "307 $U/connexion" "$(code "$U$p")"
done
for p in /administration/import /administration/incoherences/00000000-0000-0000-0000-000000000000; do
  verif "POST (action serveur simulée) $p refusé sans session" "307 $U/connexion" "$(code -X POST -H 'Next-Action: 0000000000000000000000000000000000000000' -H 'Content-Type: text/plain;charset=UTF-8' --data '[]' "$U$p")"
done
verif "PUT /administration/import refusé sans session" "307 $U/connexion" "$(code -X PUT "$U/administration/import")"
verif "DELETE /administration/import refusé sans session" "307 $U/connexion" "$(code -X DELETE "$U/administration/import")"
verif "cookies forgés (activité + faux jeton) refusés" "307 $U/connexion" "$(code -H "Cookie: jules_activite=$(date +%s)000; sb-x-auth-token=eyJhbGciOiJIUzI1NiJ9.e30.x" "$U/administration/import")"
verif "page de connexion accessible" "200 " "$(code "$U/connexion")"
verif "fichiers du dépôt non servis (docs)" "307 $U/connexion" "$(code "$U/docs/regles/import-csv.md")"
verif "migration SQL non servie" "307 $U/connexion" "$(code "$U/supabase/migrations/20261117000001_schema_import.sql")"
H="$(curl -sS -D - -o /dev/null "$U/connexion")"
for h in "x-frame-options: DENY" "x-content-type-options: nosniff" "referrer-policy: same-origin" "strict-transport-security" "cache-control: private, no-cache, no-store"; do
  echo "$H" | grep -qi "$h" && { echo "OK  en-tête présent : $h"; ok=$((ok+1)); } || { echo "KO  en-tête absent : $h"; ko=$((ko+1)); }
done
for h in "content-security-policy" "permissions-policy"; do
  echo "$H" | grep -qi "$h" && echo "OK  en-tête présent : $h" || echo "INFO en-tête absent (recommandation, hors critère) : $h"
done
# Secrets dans les pages et fichiers JavaScript publics
T="$(mktemp -d)"; curl -sS "$U/connexion" -o "$T/p.html"
grep -o '/_next/static/[^"]*\.js' "$T/p.html" | sort -u | while read -r c; do curl -sS "$U$c" -o "$T/$(basename "$c")"; done
n=$(grep -ohE 'sb_secret_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}' "$T"/* | wc -l)
verif "aucune clé secrète (sb_secret_, jeton eyJ...) dans la page et les scripts publics de la connexion" "0" "$n"
m=$(grep -ohE 'SUPABASE_SERVICE_ROLE_KEY|DEMO_PASSWORD' "$T"/* | wc -l)
[ "$m" = "0" ] && echo "OK  aucun nom de variable secrète dans les scripts publics" || echo "INFO $m nom(s) de variable secrète visible(s) dans un script public (nom seulement, pas la valeur) : voir ANO-001"
rm -rf "$T"
echo "Résultat : $ok OK, $ko KO"
