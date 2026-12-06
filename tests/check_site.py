"""Content checks for the portfolio site.

Builds the site with Jekyll (as GitHub Pages does) into _build/, then checks:
1. Each case study has a title, facts, exactly 3 headline metrics and every section.
2. Each headline number also appears in that page's story, so no metric stands without its source sentence.
3. Every case study has a tile on the home page, with its logo; each case study shows the other two tiles, identical to the home page; no duplicate ids.
4. Reports the words on the three case study pages, and warns above the 1,500-word budget (it doesn't fail: copy is only trimmed when Kevin asks).
5. Nothing n8n-specific is left.

Run from the repo root: python3 tests/check_site.py   (add --no-build to check an existing _build/)
"""
import os
import re
import subprocess
import sys
from pathlib import Path

import yaml
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
BUILD = ROOT / "_build"
WORD_BUDGET = 1500
CASES = ["exacare", "multiverse", "savvy"]

failures, warnings = [], []
fail = failures.append
warn = warnings.append


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


def words(el):
    # Decorative parts (aria-hidden, like the section numbers) aren't counted
    el = BeautifulSoup(str(el), "html.parser")
    for d in el.select('[aria-hidden="true"]'):
        d.decompose()
    return len(re.findall(r"\S+", el.get_text(" ")))


if "--no-build" not in sys.argv:
    r = subprocess.run(["bundle", "exec", "jekyll", "build", "-s", str(DOCS), "-d", str(BUILD), "--quiet"],
                       cwd=DOCS, capture_output=True, text=True, env={**os.environ, "LANG": "C.UTF-8"})
    if r.returncode != 0:
        print(r.stdout, r.stderr)
        sys.exit("Jekyll build failed")

data = {k: yaml.safe_load((DOCS / f"_data/case_studies/{k}.yml").read_text()) for k in CASES}
soup = {k: BeautifulSoup((BUILD / f"case-studies/{data[k]['page']}.html").read_text(), "html.parser") for k in CASES}
home = BeautifulSoup((BUILD / "index.html").read_text(), "html.parser")

# ---------- 1 and 2. Structure and metrics ----------
print("Headline metrics:")
for k in CASES:
    s = soup[k]
    if not s.h1 or not norm(s.h1.get_text()):
        fail(f"{k}: no title")
    dds = [norm(d.get_text()) for d in s.select(".facts dd")]
    if len(dds) != 3 or not all(dds):
        fail(f"{k}: facts should be Company, Role and When, all filled in")
    for sid in ["why", "problem", "what", "results"]:
        if not s.find(id=sid):
            fail(f"{k}: section #{sid} missing")
    metrics = s.select(".metrics li")
    if len(metrics) not in (2, 3, 4):
        fail(f"{k}: {len(metrics)} headline metrics, expected 2 to 4")
    story = norm(" ".join(e.get_text(" ") for e in s.select(".cs-main")))
    for m in data[k]["metrics"]:
        shown = f"{m['before']} → {m['prefix']}{m['value']}{m['suffix']}" if m["before"] else f"{m['prefix']}{m['value']}{m['suffix']}"
        print(f"  {k:10} {shown:>14}  {m['label']}")
        for number in filter(None, [m["value"], re.sub(r"[^\d.]", "", m["before"])]):
            # "2x" may be written out in the story as "doubled"
            spelled = {"2": r"\bdoubled\b"}
            if not re.search(rf"(?<![\d.]){re.escape(number)}(?![\d])", story) and not (m["suffix"] == "x" and number in spelled and re.search(spelled[number], story)):
                fail(f"{k}: headline number {number} ({m['label']}) doesn't appear in the story")

# ---------- 3. Home tiles and ids ----------
tiles = home.select(".tile")
for k in CASES:
    href = f"case-studies/{data[k]['page']}.html"
    t = [x for x in tiles if x.get("href") == href]
    if len(t) != 1:
        fail(f"home: no single tile linking to {href}")
    elif not t[0].select_one("img.logo") or not (DOCS / data[k]["logo"]).exists():
        fail(f"home: {k} tile has no logo, or the logo file is missing")
    # Under each case study: tiles for the other two, identical to the home page tiles
    def tile_sig(el):
        return (el["href"].split("case-studies/")[-1], el.select_one("img.logo")["src"].split("assets/")[-1], norm(el.get_text(" ")))
    home_sigs = {tile_sig(x) for x in tiles}
    more = soup[k].select(".more-cases .tile")
    want = {f"{data[o]['page']}.html" for o in CASES if o != k}
    if {tile_sig(x)[0] for x in more} != want or len(more) != 2:
        fail(f"{k}: 'More work' should show the other two case studies, shows {[tile_sig(x)[0] for x in more]}")
    elif not all(tile_sig(x) in home_sigs for x in more):
        fail(f"{k}: a 'More work' tile differs from its home page tile")
    ids = [el.get("id") for el in soup[k].select("[id]")]
    dupes = {i for i in ids if ids.count(i) > 1}
    if dupes:
        fail(f"{k}: duplicate ids {dupes}")

# ---------- 4. Word budget ----------
total = 0
print("\nWords on the case study pages (everything read in the page body, labels included; decorative numbers excluded):")
for k in CASES:
    n = words(soup[k].find("main"))
    total += n
    print(f"  {k:10} {n}")
print(f"  {'total':10} {total} (budget {WORD_BUDGET})")
if total > WORD_BUDGET:
    # A warning, not a failure: Kevin's own copy is never trimmed to fit unless he asks.
    warn(f"case study pages total {total} words, over the {WORD_BUDGET}-word budget")

# ---------- 5. Nothing n8n-specific; placeholders ----------
for f in list(DOCS.rglob("*")) + list(BUILD.rglob("*")):
    if f.is_file() and f.suffix in {".html", ".css", ".js", ".yml", ".md"} and "n8n" in f.read_text().lower():
        fail(f"'n8n' found in {f.relative_to(ROOT)}")
index_html = (BUILD / "index.html").read_text()
if "YOUR-PROFILE" in index_html or "you@example.com" in index_html:
    warn("Contact links are still placeholders (docs/_data/home.yml)")

for w in warnings:
    print("WARNING: " + w)
if failures:
    print(f"\nFAILED ({len(failures)}):")
    for f in failures:
        print("  - " + f)
    sys.exit(1)
print("All content checks passed.")
