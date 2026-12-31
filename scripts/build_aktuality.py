#!/usr/bin/env python3
"""Sestaví seznamy aktualit sokol/aktuality.json a volejbal-aktuality.json.

Jednotlivé aktuality (sokol/aktuality/*.json a volejbal-aktuality/*.json) vytváří editor
(Decap CMS, /admin/). Tento skript spouští workflow .github/workflows/aktuality.yml po každé
změně v těchto složkách. Zároveň smaže obrázky aktualit, na které už žádná aktualita
neodkazuje (Decap je při smazání aktuality nechává v repu).
Bez externích závislostí.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# (složka s aktualitami, výsledný seznam, složka s obrázky)
ZDROJE = [
    (ROOT / "sokol" / "aktuality", ROOT / "sokol" / "aktuality.json", ROOT / "sokol" / "img" / "aktuality"),
    (ROOT / "volejbal-aktuality", ROOT / "volejbal-aktuality.json", ROOT / "volejbal-aktuality" / "img"),
]
ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]*$")


def smazat_osirele_obrazky(src, img):
    """Smaže obrázky, jejichž název se nevyskytuje v žádném souboru aktuality."""
    soubory = list(src.glob("*.json"))
    if not soubory or not img.is_dir():
        return
    texty = "\n".join(f.read_text(encoding="utf-8", errors="replace") for f in soubory)
    for obr in sorted(img.iterdir()):
        if obr.is_file() and not obr.name.startswith(".") and f"/{obr.name}" not in texty:
            obr.unlink()
            print(f"Smazán nepoužívaný obrázek {obr.relative_to(ROOT)}")


def sestavit(src, out, img):
    smazat_osirele_obrazky(src, img)
    aktuality = []
    for f in sorted(src.glob("*.json")):
        if not ID_RE.match(f.stem):
            print(f"Přeskakuji {f.name}: neplatný název souboru", file=sys.stderr)
            continue
        try:
            data = json.loads(f.read_text(encoding="utf-8"))
        except (OSError, ValueError) as e:
            print(f"Přeskakuji {f.name}: {e}", file=sys.stderr)
            continue
        nadpis = str(data.get("nadpis") or "").strip()
        datum = str(data.get("datum") or "").strip()[:10]
        if not nadpis or not re.match(r"^\d{4}-\d{2}-\d{2}$", datum):
            print(f"Přeskakuji {f.name}: chybí nadpis nebo datum", file=sys.stderr)
            continue
        aktuality.append({
            "id": f.stem,
            "nadpis": nadpis,
            "datum": datum,
            "autor": str(data.get("autor") or "").strip(),
            "perex": str(data.get("perex") or "").strip(),
            "obrazek": str(data.get("obrazek") or "").strip(),
            # Text je v seznamu kvůli zobrazení celé aktuality na úvodní stránce (jako na původním webu)
            "text": str(data.get("text") or "").strip(),
        })
    aktuality.sort(key=lambda a: (a["datum"], a["id"]), reverse=True)

    new = json.dumps({"aktuality": aktuality}, ensure_ascii=False, indent=2) + "\n"
    old = out.read_text(encoding="utf-8") if out.exists() else ""
    if new == old:
        print(f"{out.name}: beze změny")
        return
    out.write_text(new, encoding="utf-8")
    print(f"Zapsáno {len(aktuality)} aktualit do {out.relative_to(ROOT)}")


def main():
    for zdroj in ZDROJE:
        sestavit(*zdroj)


if __name__ == "__main__":
    main()
