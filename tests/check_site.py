"""Content checks for the portfolio site.

Builds the site with Jekyll (as GitHub Pages does) into _build/, then checks:
1. Each case study has a title, facts, exactly 3 headline metrics and every section.
2. Each headline number also appears in that page's story, so no metric stands without its source sentence.
3. Every principle chip matches its step's principles and the names in docs/_data/home.yml.
4. The home page's "Where it shows" links point to real steps, with the right principles and counts.
5. The three case study pages stay under the word budget (everything a visitor reads, labels included).
6. Nothing n8n-specific is left.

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
    return len(re.findall(r"\S+", el.get_text(" ")))


if "--no-build" not in sys.argv:
    r = subprocess.run(["bundle", "exec", "jekyll", "build", "-s", str(DOCS), "-d", str(BUILD), "--quiet"],
                       cwd=DOCS, capture_output=True, text=True, env={**os.environ, "LANG": "C.UTF-8"})
    if r.returncode != 0:
        print(r.stdout, r.stderr)
        sys.exit("Jekyll build failed")

home_data = yaml.safe_load((DOCS / "_data/home.yml").read_text())
tags = {i + 1: p["tag"] for i, p in enumerate(home_data["principles"])}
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
    if len(metrics) != 3:
        fail(f"{k}: {len(metrics)} headline metrics, expected 3")
    story = norm(" ".join(e.get_text(" ") for e in s.select(".cs-main")))
    for m in data[k]["metrics"]:
        shown = f"{m['before']} → {m['prefix']}{m['value']}{m['suffix']}" if m["before"] else f"{m['prefix']}{m['value']}{m['suffix']}"
        print(f"  {k:10} {shown:>14}  {m['label']}")
        for number in filter(None, [m["value"], re.sub(r"[^\d.]", "", m["before"])]):
            if not re.search(rf"(?<![\d.]){re.escape(number)}(?![\d])", story):
                fail(f"{k}: headline number {number} ({m['label']}) doesn't appear in the story")

# ---------- 3. Principle chips ----------
tagged = {}
for k in CASES:
    for el in soup[k].select(".step[data-p]"):
        ps = [int(x) for x in el["data-p"].split()]
        chips = [norm(b.get_text()) for b in el.select(".tags .tag")]
        want = [f"{p}. {tags[p]}" for p in ps]
        if chips != want:
            fail(f"{k}: step #{el.get('id')} chips {chips}, expected {want}")
        if ps:
            tagged[(k, el["id"])] = ps
    ids = [el.get("id") for el in soup[k].select("[id]")]
    dupes = {i for i in ids if ids.count(i) > 1}
    if dupes:
        fail(f"{k}: duplicate ids {dupes}")

# ---------- 4. Home page links ----------
page_key = {f"case-studies/{data[k]['page']}.html": k for k in CASES}
ev = home.select(".ev-step")
for a in ev:
    m = re.match(r"^(.*?)\?p=(\d)#(.+)$", a["href"])
    if not m or m.group(1) not in page_key:
        fail(f"home: bad step link {a['href']}")
        continue
    k, p, anchor = page_key[m.group(1)], int(m.group(2)), m.group(3)
    ps = [int(x) for x in a["data-p"].split()]
    if (k, anchor) not in tagged:
        fail(f"home: {a['href']} points to a step with no principles, or no such step")
    elif tagged[(k, anchor)] != ps or p not in ps:
        fail(f"home: {anchor} lists {ps}, the case study says {tagged[(k, anchor)]}")
if len(ev) != len(tagged):
    fail(f"home lists {len(ev)} steps, the case studies have {len(tagged)} tagged steps")
for b in home.select(".principle[data-p]"):
    p = int(b["data-p"])
    n = sum(p in ps for ps in tagged.values())
    if norm(b.select_one(".p-count").get_text()) != f"{n} step" + ("" if n == 1 else "s"):
        fail(f"home: principle {p} count is wrong (should be {n})")

# ---------- 5. Word budget ----------
total = 0
print("\nWords on the case study pages (everything in the page body, labels included):")
for k in CASES:
    n = words(soup[k].find("main")) + words(soup[k].select_one(".highlight-bar"))
    total += n
    print(f"  {k:10} {n}")
print(f"  {'total':10} {total} (budget {WORD_BUDGET})")
if total > WORD_BUDGET:
    fail(f"case study pages total {total} words, over the {WORD_BUDGET}-word budget")

# ---------- 6. Nothing n8n-specific; placeholders ----------
for f in list(DOCS.rglob("*")) + list(BUILD.rglob("*")):
    if f.is_file() and f.suffix in {".html", ".css", ".js", ".yml", ".md"} and "n8n" in f.read_text().lower():
        fail(f"'n8n' found in {f.relative_to(ROOT)}")
index_html = (BUILD / "index.html").read_text()
if "YOUR-PROFILE" in index_html or "you@example.com" in index_html:
    warn("Contact links are still placeholders (docs/_data/home.yml)")

print(f"\n{len(tagged)} tagged steps, {len(ev)} home links")
for w in warnings:
    print("WARNING: " + w)
if failures:
    print(f"\nFAILED ({len(failures)}):")
    for f in failures:
        print("  - " + f)
    sys.exit(1)
print("All content checks passed.")
