#!/usr/bin/env python3
"""Check the JSON datasets before publishing. Run from the project folder: python3 tools/validate.py"""
import json, pathlib, sys

root = pathlib.Path(__file__).resolve().parent.parent / "data"
errors = []

def need(entry, fields, where):
    for f in fields:
        if not str(entry.get(f, "")).strip():
            errors.append(f"{where}: missing '{f}'")

def unique(ids, where):
    for i in sorted({i for i in ids if ids.count(i) > 1}):
        errors.append(f"{where}: duplicate id '{i}'")

hadiths = json.loads((root / "hadiths.json").read_text(encoding="utf-8"))
for n, h in enumerate(hadiths, 1):
    need(h, ["id", "topic", "narrator", "arabic", "english", "reference", "url", "arabicCheck"], f"hadith #{n}")
unique([h.get("id") for h in hadiths], "hadiths")

adhkar = json.loads((root / "adhkar.json").read_text(encoding="utf-8"))
for mode in ("fajr", "maghrib", "istighfar"):
    for d in adhkar.get(mode, []):
        need(d, ["id", "title", "arabic", "transliteration", "translation", "source"], f"{mode}/{d.get('id')}")
        if not isinstance(d.get("target"), int) or d["target"] < 1:
            errors.append(f"{mode}/{d.get('id')}: target must be a positive whole number")
    if not adhkar.get(mode):
        errors.append(f"{mode}: no entries")
    unique([d.get("id") for d in adhkar.get(mode, [])], mode)

book = json.loads((root / "duas.json").read_text(encoding="utf-8"))
cats = [c["id"] for c in book["categories"]]
for d in book["duas"]:
    need(d, ["id", "category", "title", "arabic", "transliteration", "translation", "reference", "arabicCheck", "keywords"], f"dua {d.get('id')}")
    if d.get("category") not in cats:
        errors.append(f"dua {d.get('id')}: unknown category")
    if not isinstance(d.get("count"), int) or d["count"] < 1:
        errors.append(f"dua {d.get('id')}: count must be a positive whole number")
unique([d.get("id") for d in book["duas"]], "duas")
for c in cats:
    if not any(d["category"] == c for d in book["duas"]):
        errors.append(f"category {c}: empty")
todo = [d["reference"] for d in book["duas"] if d["arabicCheck"] != "compared"]
print(f"{len(book['duas'])} duas. Arabic still to be fully proofread: {len(todo)}")
for r in todo:
    print("  -", r)

pending = [h["reference"] for h in hadiths if h.get("arabicCheck") != "compared"]
print(f"{len(hadiths)} hadiths. Arabic still to be fully proofread: {len(pending)}")
for r in pending:
    print("  -", r)
if errors:
    print("\n".join(errors)); sys.exit(1)
print("Datasets are well formed.")
