#!/usr/bin/env python3
"""Ajoute une mise à jour dans la partie Actualités du site.

Usage : ajouter_actualite.py <version> <fichier des nouveautés> [--jeu "Pas Vu, Pas Pris"] [--date 2026-12-30] [--site index.html]
Le fichier est le même que pour l'annonce Discord : une nouveauté par ligne, avec « - » devant.
Ne met rien en ligne : seul index.html change.
"""
import argparse, datetime, html, os, pathlib, re, sys

MOIS = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()
REPERE = "      <!-- actualites : la plus récente juste en dessous -->\n"

a = argparse.ArgumentParser()
a.add_argument("version"); a.add_argument("nouveautes")
a.add_argument("--jeu", default="Pas Vu, Pas Pris")
a.add_argument("--date", type=datetime.date.fromisoformat, default=datetime.date.today())
a.add_argument("--site", default=str(pathlib.Path(__file__).resolve().parent / "index.html"))
a = a.parse_args()

if not re.fullmatch(r"\d+(\.\d+)+", a.version): sys.exit("ERREUR : version incorrecte")
page = pathlib.Path(a.site)
texte = page.read_text(encoding="utf-8")
if texte.count(REPERE) != 1: sys.exit("ERREUR : repère des actualités introuvable dans la page")
cle = html.escape(f"{a.jeu} {a.version}")
if f'data-maj="{cle}"' in texte: sys.exit(f"{a.version} est déjà dans les actualités")

def propre(t):
    t = re.sub(r"\*\*|__|`", "", t).replace("'", "’")
    return html.escape(re.sub(r" ([:;!?»])", "\u00a0\\1", t).replace("« ", "«\u00a0"))

lignes = [l.strip() for l in pathlib.Path(a.nouveautes).read_text(encoding="utf-8").splitlines() if l.strip()]
if not lignes: sys.exit("ERREUR : aucune nouveauté")
points = "".join(f"<li>{propre(re.sub(r'^[-*•] +', '', l))}</li>" for l in lignes)
d = a.date
jour = f"{'1er' if d.day == 1 else d.day} {MOIS[d.month - 1]} {d.year}"
bloc = f'''      <div class="maj" data-maj="{cle}">
        <p class="quand"><time datetime="{d}">{jour}</time>{html.escape(a.jeu)}</p>
        <div><h3>Version {a.version}</h3><ul>{points}</ul></div>
      </div>
'''
tmp = page.with_name(page.name + ".tmp")
tmp.write_text(texte.replace(REPERE, REPERE + bloc), encoding="utf-8")
os.replace(tmp, page)
print(f"Actualité {a.version} ajoutée au site (pas encore en ligne)")
