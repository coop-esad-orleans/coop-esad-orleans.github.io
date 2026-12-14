"""
Régénère sw.js (mode hors connexion de l'app) avec la liste à jour des fichiers du site.
À relancer après chaque modification du site, avant de publier :   python3 outil-app.py
Le numéro de version change à chaque fois : les téléphones téléchargent alors la nouvelle version.
"""
import os, time, json
ICI = os.path.dirname(os.path.abspath(__file__))
EXCLU = {"caisse.html", "caisse.js", "caisse.css", "caisse-acces.js", "gestion.html", "gestion.js", "gestion.css", "sw.js", "sw-modele.js", "outil-app.py", "README.md"}
fichiers = ["./"]
for dossier, _, noms in os.walk(ICI):
    rel = os.path.relpath(dossier, ICI)
    if rel.startswith((".git", "supabase", ".vscode")): continue
    for n in sorted(noms):
        if n in EXCLU or n.startswith(".") or n == "capture.png": continue
        if n.endswith((".html", ".css", ".js", ".webmanifest", ".png", ".jpg", ".jpeg", ".ttf", ".svg", ".ico")):
            fichiers.append(os.path.normpath(os.path.join(rel, n)).replace(os.sep, "/"))
version = time.strftime("%Y%m%d-%H%M%S")
modele = open(os.path.join(ICI, "sw-modele.js"), encoding="utf-8").read()
open(os.path.join(ICI, "sw.js"), "w", encoding="utf-8").write(
    modele.replace("__VERSION__", version).replace("__FICHIERS__", json.dumps(sorted(set(fichiers)), ensure_ascii=False, indent=2)))
print(f"sw.js : version {version}, {len(fichiers)} fichiers gardés hors connexion")
