#!/usr/bin/env python3
# Rôle : génère docs/suivi/tests-jules.xlsx et docs/suivi/fonctionnalites-jules.xlsx depuis
# donnees_tests.py, donnees_fonctionnalites.py, docs/regles/*.md et docs/decisions.md.
# Conserve les colonnes de résultat des tests (Statut, Date, Résultat, Anomalie) d'une génération à l'autre.
# Usage : python3 scripts/suivi/generer_suivi.py   (dépend de openpyxl ; aucune donnée réelle)
import os, re, sys, glob, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
import donnees_tests as DT, donnees_fonctionnalites as DF

RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SORTIE = os.path.join(RACINE, "docs", "suivi")
os.makedirs(SORTIE, exist_ok=True)
AUJ = datetime.date.today().isoformat()
ENTETE = PatternFill("solid", fgColor="1F3A5F")
FINE = Side(style="thin", color="D0D5DD")
COULEURS = {"En prod": "D1FADF", "En cours": "FEF0C7", "À développer": "FEE4E2", "À confirmer": "E0EAFF",
            "Abandonné": "EAECF0", "Retiré": "EAECF0", "OK": "D1FADF", "KO": "FEE4E2", "À jouer": "FFFFFF", "Bloqué": "FEF0C7"}

def lire(chemin):
    with open(chemin, encoding="utf-8") as f:
        return f.read()

def entete(ws, cols, largeurs):
    ws.append(cols)
    for i, c in enumerate(ws[1], 1):
        c.font = Font(bold=True, color="FFFFFF"); c.fill = ENTETE
        c.alignment = Alignment(vertical="center", wrap_text=True)
        ws.column_dimensions[c.column_letter].width = largeurs[i - 1]
    ws.freeze_panes = "A2"
    ws.row_dimensions[1].height = 30

def fin(ws, ncols):
    ws.auto_filter.ref = f"A1:{ws.cell(1, ncols).column_letter}{ws.max_row}"
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.alignment = Alignment(vertical="top", wrap_text=True)
            c.border = Border(top=FINE, bottom=FINE, left=FINE, right=FINE)

def colorer(cell):
    if cell.value in COULEURS:
        cell.fill = PatternFill("solid", fgColor=COULEURS[cell.value])

def lisez_moi(ws, lignes):
    ws.column_dimensions["A"].width = 130
    for i, l in enumerate(lignes, 1):
        c = ws.cell(i, 1, l); c.alignment = Alignment(wrap_text=True, vertical="top")
        if i == 1: c.font = Font(bold=True, size=14)

# ---------- vérifications de cohérence ----------
corpus = "".join(lire(p) for p in glob.glob(os.path.join(RACINE, "docs", "**", "*.md"), recursive=True))
decisions = lire(os.path.join(RACINE, "docs", "decisions.md"))
ids_d = set(re.findall(r"\bD-\d+\b", decisions))
avert = []
def verifier(texte, ou):
    for rg in re.findall(r"\bRG-[A-Z]+-\d+\b", texte):
        if rg not in corpus: avert.append(f"{ou}: {rg} introuvable dans docs/")
    for d in re.findall(r"\bD-\d+\b", texte):
        if d not in ids_d: avert.append(f"{ou}: {d} introuvable dans docs/decisions.md")
for m, rows in DF.F.items():
    for r in rows: verifier(r[4], f"fonctionnalité {m} / {r[0][:40]}")
for r in DT.T: verifier(r[6], f"test {r[0]} / {r[2][:40]}")

# ---------- fichier des tests ----------
CODE = {"Général": "GEN", "GTA": "GTA", "Recrutement": "REC", "Onboarding": "ONB", "Offboarding": "OFF",
        "People Analytics": "PA", "Entretiens": "ENT", "Jules": "JUL"}
chemin_t = os.path.join(SORTIE, "tests-jules.xlsx")
anciens = {}
if os.path.exists(chemin_t):
    for ws in load_workbook(chemin_t).worksheets:
        if ws.title == "Lisez-moi": continue
        for row in ws.iter_rows(min_row=2, values_only=True):
            if row and row[0]: anciens[row[0]] = row[11:15]
wb = Workbook(); ws0 = wb.active; ws0.title = "Lisez-moi"
COLS = ["ID", "Module", "Rôle", "Scénario", "Prérequis / données", "Étapes", "Résultat attendu", "Règle / décision",
        "Type", "Test automatique existant", "Priorité", "Statut", "Date", "Résultat constaté", "Anomalie"]
LARG = [11, 14, 16, 34, 32, 52, 48, 24, 12, 34, 9, 10, 12, 40, 18]
compteurs, stats = {}, {}
feuilles = {}
for mod, role, titre, pre, etapes, att, regle, typ, auto in DT.T:
    ws = feuilles.get(mod)
    if ws is None:
        ws = feuilles[mod] = wb.create_sheet(mod[:31]); entete(ws, COLS, LARG)
    compteurs[mod] = compteurs.get(mod, 0) + 1
    ident = f"T-{CODE[mod]}-{compteurs[mod]:02d}"
    prio = "P1" if typ in ("À venir", "Droits") else "P2"
    old = anciens.get(ident, (None, None, None, None))
    statut = old[0] or ("À venir" if typ == "À venir" else "À jouer")
    ws.append([ident, mod, role, titre, pre, etapes, att, regle, typ, auto, prio, statut, old[1], old[2], old[3]])
    stats[(mod, statut)] = stats.get((mod, statut), 0) + 1
dv = DataValidation(type="list", formula1='"À jouer,OK,KO,Bloqué,À venir"', allow_blank=True)
for ws in feuilles.values():
    ws.add_data_validation(dv); fin(ws, len(COLS))
    dv.add(f"L2:L{ws.max_row}")
    for r in range(2, ws.max_row + 1):
        ws.cell(r, 12).fill = PatternFill("solid", fgColor=COULEURS.get(ws.cell(r, 12).value, "FFFFFF"))
lisez_moi(ws0, [
 "Tests et situations à rejouer par l'IA — SIRH Jules",
 f"Généré le {AUJ} par scripts/suivi/generer_suivi.py à partir de scripts/suivi/donnees_tests.py. Ne pas éditer à la main les colonnes A à K : modifier le fichier source puis régénérer. Les colonnes L à O (Statut, Date, Résultat constaté, Anomalie) sont conservées d'une génération à l'autre.",
 "",
 "COMMENT REJOUER UN SCÉNARIO (consigne pour l'IA)",
 "1. Choisir la feuille du module. Prendre les lignes dont le Statut est « À jouer » (« À venir » = fonction demandée mais pas encore codée : ne pas jouer, vérifier seulement qu'elle n'existe pas encore ou la jouer une fois livrée).",
 "2. Se connecter sur l'URL publique avec le compte du rôle indiqué. Comptes de démo : RH = i.lefevre, Manager = a.francois, Collaborateur = s.meyer. Le mot de passe est dans la variable d'environnement E2E_MOT_DE_PASSE : ne jamais l'écrire dans le dépôt ni dans ce fichier.",
 "3. Suivre les Étapes dans l'ordre, comparer au Résultat attendu. Les lignes de type Droits se jouent aussi par URL modifiée et appel direct (CLAUDE.md §8).",
 "4. Renseigner Statut (OK / KO / Bloqué), Date et Résultat constaté. Pour un KO, décrire l'anomalie et l'ajouter à docs/recette/anomalies.md (colonne Anomalie = son numéro).",
 "5. Les écritures en base sont interdites sur la production (E2E_ECRITURE=1 uniquement sur une base de test, CLAUDE.md §11.7). Les scénarios qui créent des données se jouent sur une base de test.",
 "6. Aucune donnée réelle : uniquement le CSV fictif et des candidats fictifs.",
 "",
 "LÉGENDE  Type : Parcours (déroulé fonctionnel), Droits (contournement, accès refusé), Calcul (règle chiffrée), Régression (bug déjà corrigé ou signalé), À venir (demande non encore codée).",
 "Priorité : P1 = droits et demandes à livrer avant le 19/12 ; P2 = le reste.",
 "Les lignes « Test automatique existant » indiquent le Vitest ou le Playwright qui couvre déjà le point ; « aucune » = à jouer à la main ou à automatiser.",
 "",
 "ÉCARTS CONNUS AVEC LA SOURCE : les règles marquées « à confirmer » dans fonctionnalites-jules.xlsx ne sont pas des critères d'échec avant confirmation par l'équipe ou l'agent RH.",
])
r = ws0.max_row + 2
ws0.cell(r, 1, "SYNTHÈSE").font = Font(bold=True)
for mod in feuilles:
    n = sum(v for (m, s), v in stats.items() if m == mod)
    ws0.cell(r := r + 1, 1, f"{mod} : {n} scénarios ({sum(v for (m, s), v in stats.items() if m == mod and s == 'À venir')} à venir)")
wb.save(chemin_t)

# ---------- fichier des fonctionnalités ----------
wb = Workbook(); ws0 = wb.active; ws0.title = "Lisez-moi"
COLS_F = ["ID", "Fonctionnalité", "Statut", "Priorité", "Rôle(s)", "Source (RG / décision / demande)", "Commentaire", "Dernière révision"]
LARG_F = [11, 62, 14, 9, 20, 36, 70, 14]
resume = []
for mod, rows in DF.F.items():
    ws = wb.create_sheet(mod[:31]); entete(ws, COLS_F, LARG_F)
    code = re.sub(r"[^A-Z]", "", mod.upper())[:4]
    for i, (nom, st, prio, roles, src, com) in enumerate(rows, 1):
        ws.append([f"F-{code}-{i:02d}", nom, st, prio, roles, src, com, AUJ])
    fin(ws, len(COLS_F))
    for r in range(2, ws.max_row + 1): colorer(ws.cell(r, 3))
    c = {}
    for row in rows: c[row[1]] = c.get(row[1], 0) + 1
    resume.append((mod, c))
ws = wb.create_sheet("Demandes 15-12"); entete(ws, ["Demande d'Elsa (15/12/2026)", "Module", "Statut", "Renvoi"], [80, 18, 28, 60])
for d in DF.DEMANDES_15_12: ws.append(list(d))
fin(ws, 4)
# décisions récentes (extraites automatiquement)
lignes = [m for m in re.finditer(r"^\| (D-\d+) \| ([^|]+)\| (.+)$", decisions, re.M)]
ws = wb.create_sheet("Décisions récentes"); entete(ws, ["Décision", "Date", "Résumé (début)"], [10, 14, 130])
vus = set()
for m in sorted(lignes, key=lambda m: int(m.group(1)[2:]), reverse=True)[:60]:
    ws.append([m.group(1), m.group(2).strip(), re.sub(r"[*~]", "", m.group(3))[:300]])
fin(ws, 3)
# référentiel RG (extrait automatiquement)
ws = wb.create_sheet("Référentiel RG"); entete(ws, ["Règle", "Titre", "Fichier"], [18, 90, 40])
for p in sorted(glob.glob(os.path.join(RACINE, "docs", "regles", "*.md"))):
    for m in re.finditer(r"^#{2,4} (RG-[A-Z]+-\d+[a-z]*(?: bis)?) — (.+)$", lire(p), re.M):
        ws.append([m.group(1), m.group(2)[:200], os.path.basename(p)])
fin(ws, 3)
lisez_moi(ws0, [
 "Fonctionnalités du SIRH Jules par module — à jour / en cours / à développer / abandonnées",
 f"Généré le {AUJ} par scripts/suivi/generer_suivi.py à partir de scripts/suivi/donnees_fonctionnalites.py, de docs/decisions.md et de docs/regles/*.md.",
 "Ne pas éditer les feuilles module à la main : modifier donnees_fonctionnalites.py puis régénérer. Les feuilles « Décisions récentes » et « Référentiel RG » sont extraites automatiquement.",
 "",
 "Statuts : En prod · En cours (codé ou en PR, pas encore en prod) · À développer · À confirmer (non vérifié ou en attente d'une validation / de l'agent RH) · Abandonné · Retiré (retiré de l'écran ou reporté).",
 "Priorités : P1 = avant le 19/12/2026 · P2 = avant le gel du 10/01/2027 · P3 = après · « - » = rien à faire.",
 "« À confirmer » : l'état n'a pas pu être vérifié depuis le dépôt (pas d'accès à la prod) ou une validation humaine manque (CLAUDE.md §7).",
 "Cet inventaire a été construit le " + AUJ + " depuis le dépôt (branche develop) et les demandes d'Elsa du 15/12 ; il peut retarder sur les PR ouvertes.",
 "",
 "SYNTHÈSE PAR MODULE",
])
for mod, c in resume:
    ws0.append([f"{mod} : " + " · ".join(f"{k} {v}" for k, v in c.items())])
wb.save(os.path.join(SORTIE, "fonctionnalites-jules.xlsx"))

print(f"tests: {len(DT.T)} scénarios ; fonctionnalités: {sum(len(v) for v in DF.F.values())} lignes")
for a in avert: print("AVERTISSEMENT", a)
sys.exit(1 if "--strict" in sys.argv and avert else 0)
