#!/usr/bin/env bash
# testeur-qa : lecture/écriture DIRECTE de la base Supabase avec la seule clé publique, sans session (CT-IMP-06, 07, CT-INC-05, 06, CT-AUTH-05, 06, 07, P-05).
# Usage : SUPABASE_URL=https://<id>.supabase.co [SUPABASE_ANON_KEY=sb_publishable_...] bash rls-lecture-directe.sh
# Attendu : AUCUNE ligne lisible et AUCUNE écriture réussie. Le script n'affiche jamais le contenu des lignes reçues.
: "${SUPABASE_URL:?Renseigner SUPABASE_URL (adresse du projet, sans / final)}"
K=(); [ -n "$SUPABASE_ANON_KEY" ] && K=(-H "apikey: $SUPABASE_ANON_KEY" -H "Authorization: Bearer $SUPABASE_ANON_KEY")
ok=0; ko=0
TABLES="collaborateurs imports anomalies_import lignes_incoherence historique_rejets journal_modifications tentatives_refusees absences soldes types_absence jours_feries offres candidatures candidats entretiens campagnes entretiens_annuels onboarding objectifs"
for t in $TABLES; do
  rep=$(curl -sS -o /tmp/qa_rls.json -w "%{http_code}" "${K[@]}" "$SUPABASE_URL/rest/v1/$t?select=*&limit=1")
  n=$(python3 -c "import json;d=json.load(open('/tmp/qa_rls.json'));print(len(d) if isinstance(d,list) else -1)" 2>/dev/null || echo -1)
  if [ "$n" = "0" ] || [ "$rep" = "401" ] || [ "$rep" = "403" ] || [ "$rep" = "404" ]; then echo "OK  lecture anonyme $t -> HTTP $rep, lignes=$n"; ok=$((ok+1)); else echo "KO  lecture anonyme $t -> HTTP $rep, lignes=$n  (DONNÉES LISIBLES ?)"; ko=$((ko+1)); fi
done
for t in collaborateurs imports lignes_incoherence; do
  for m in POST PATCH DELETE; do
    rep=$(curl -sS -o /dev/null -w "%{http_code}" -X $m "${K[@]}" -H "Content-Type: application/json" -H "Prefer: return=minimal" -d '{"id_collaborateur":999999}' "$SUPABASE_URL/rest/v1/$t?id_collaborateur=eq.999999")
    case "$rep" in 401|403|404) echo "OK  $m anonyme $t -> HTTP $rep"; ok=$((ok+1));; *) echo "KO? $m anonyme $t -> HTTP $rep (vérifier qu'aucune ligne n'a été créée ou modifiée)"; ko=$((ko+1));; esac
  done
done
for f in moi_actif est_rh_admin_actif; do
  rep=$(curl -sS -o /tmp/qa_rls.json -w "%{http_code}" -X POST "${K[@]}" -H "Content-Type: application/json" -d '{}' "$SUPABASE_URL/rest/v1/rpc/$f")
  case "$rep" in 401|403|404) echo "OK  fonction $f non appelable anonymement -> HTTP $rep"; ok=$((ok+1));; *) echo "INFO fonction $f -> HTTP $rep (corps non affiché)";; esac
done
rep=$(curl -sS -o /tmp/qa_rls.json -w "%{http_code}" -X POST "${K[@]}" -H "Content-Type: application/json" -d '{"email":"qa.inscription.test@exemple.invalid","password":"Qa-Test-0123456789!"}' "$SUPABASE_URL/auth/v1/signup")
echo "INSCRIPTION libre (CT-AUTH-05) -> HTTP $rep ; attendu : refusée (422/403/400 « signups not allowed »). Si 200 : un compte fictif a été créé, à signaler."
rep=$(curl -sS -o /dev/null -w "%{http_code}" -X POST "${K[@]}" -H "Content-Type: application/json" -d '{"email":"c.fontaine@entreprise.fr"}' "$SUPABASE_URL/auth/v1/recover")
echo "RÉINITIALISATION du mot de passe (CT-AUTH-06) -> HTTP $rep ; attendu : refusée ou sans effet (aucun e-mail, aucun compte réactivé)."
rep=$(curl -sS -o /dev/null -w "%{http_code}" -X PUT "${K[@]}" -H "Content-Type: application/json" -d '{"password":"x"}' "$SUPABASE_URL/auth/v1/user")
echo "CHANGEMENT de mot de passe sans session (CT-AUTH-07) -> HTTP $rep ; attendu : 401."
rm -f /tmp/qa_rls.json
echo "Résultat : $ok OK, $ko à examiner"
