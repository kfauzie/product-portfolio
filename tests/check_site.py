"""Content checks for the portfolio site.

1. Every paragraph, bullet and heading in content/notion-source.md appears word for word on its page.
2. Every principle tag on a case study step matches the tags in the Notion source, and no step is tagged that isn't.
3. The home page's "Where it shows" list links to the right step, with the right principles, and covers every tagged step.
4. Every headline metric traces to a sentence in the source.
5. Nothing n8n-specific is left.

Run from the repo root: python3 tests/check_site.py
"""
import re
import sys
import html
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
PAGES = {
    "home": DOCS / "index.html",
    "exacare": DOCS / "case-studies/exacare-auto-accept.html",
    "multiverse": DOCS / "case-studies/multiverse-business-analytics.html",
    "savvy": DOCS / "case-studies/savvy.html",
}
SECTION_PAGE = {"1": "exacare", "2": "multiverse", "3": "savvy"}

failures = []


def fail(msg):
    failures.append(msg)


def norm(s):
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s).replace("\\", "")
    s = s.replace("’", "'").replace("“", '"').replace("”", '"')
    s = re.sub(r"\s+", " ", s).strip()
    # get_text(" ") puts a space before punctuation that follows an inline element
    return re.sub(r" ([,.;:!?)])", r"\1", s)


soups = {k: BeautifulSoup(p.read_text(), "html.parser") for k, p in PAGES.items()}
raw = {k: p.read_text() for k, p in PAGES.items()}
text = {k: norm(s.get_text(" ")) for k, s in soups.items()}

# ---------- 1. Source text appears word for word ----------
src_lines = (ROOT / "content/notion-source.md").read_text().splitlines()
page = "home"
tagged_steps = []  # (page, text without tags, [principle numbers], [tag labels])
checked = 0
for line in src_lines:
    line = line.strip()
    if not line or line == "---" or line.startswith("<!--") or line.endswith("-->") or line.startswith("Re-paste") or line.startswith("The single source"):
        continue
    m = re.match(r"^## (\d)\. (.*)$", line)
    if m:
        page = SECTION_PAGE[m.group(1)]
        want = norm(m.group(2))
    elif line.startswith("#"):
        want = norm(line.lstrip("# "))
    elif line.startswith("\\[") and "Designs of the setup flow" in line:
        if "Designs of the setup flow to add here" not in raw[page]:
            fail("Savvy: the 'Designs of the setup flow' placeholder is missing (kept as an HTML comment)")
        checked += 1
        continue
    else:
        body = re.sub(r"^(- |\d\. )", "", line)
        tags = re.findall(r"<i>→ (.*?)</i>", body)
        body = re.sub(r"\s*<i>→ .*?</i>", "", body)
        want = norm(body)
        want = re.sub(r"^(Company|Role|When): ", "", want)
        # The one reworded line: "I'm Kevin," becomes the hero's "Hi, I'm Kevin." plus this headline
        if want.startswith("I'm Kevin, an engineer"):
            want = "An engineer by training and a PM for 10 years." + want.split("10 years.", 1)[1]
        # Intro bullets: the company name moves to the tile's label
        want = re.sub(r" \((Multiverse|Savvy|ExaCare)\)$", "", want)
        if tags:
            labels = [t.strip() for t in ", ".join(tags).split(", ")]
            nums = sorted(l.split(".")[0] for l in labels)
            tagged_steps.append((page, want, nums, labels))
    checked += 1
    if want not in text[page]:
        fail(f"{page}: missing text: {want[:90]}")

# ---------- 2. Tags on case study steps match the source ----------
found_steps = 0
for page_key in ("exacare", "multiverse", "savvy"):
    for el in soups[page_key].select(".step[data-p]"):
        found_steps += 1
        el_text = norm(" ".join(t for t in el.find_all(string=True) if not t.find_parent(class_="tags")))
        match = [s for s in tagged_steps if s[0] == page_key and s[1] == el_text]
        if not match:
            fail(f"{page_key}: step #{el.get('id')} is tagged but has no tagged source line")
            continue
        _, _, nums, labels = match[0]
        if sorted(el["data-p"].split()) != nums:
            fail(f"{page_key}: step #{el.get('id')} data-p={el['data-p']} but source says {nums}")
        chip_labels = [norm(b.get_text()) for b in el.select(".tags .tag")]
        if chip_labels != labels:
            fail(f"{page_key}: step #{el.get('id')} chips {chip_labels} but source says {labels}")
if found_steps != len(tagged_steps):
    fail(f"{len(tagged_steps)} tagged steps in the source, {found_steps} on the pages")

# ---------- 3. Home page principle links ----------
href_page = {
    "case-studies/exacare-auto-accept.html": "exacare",
    "case-studies/multiverse-business-analytics.html": "multiverse",
    "case-studies/savvy.html": "savvy",
}
ev = soups["home"].select(".ev-step")
for a in ev:
    m = re.match(r"^(.*?)\?p=(\d)#(.+)$", a["href"])
    if not m:
        fail(f"home: bad step link {a['href']}")
        continue
    target, p, anchor = href_page.get(m.group(1)), m.group(2), m.group(3)
    step = soups[target].find(id=anchor) if target else None
    if step is None:
        fail(f"home: link {a['href']} points to a step that doesn't exist")
        continue
    if sorted(a["data-p"].split()) != sorted(step.get("data-p", "").split()):
        fail(f"home: {anchor} lists principles {a['data-p']}, the case study says {step.get('data-p')}")
    if p not in a["data-p"].split():
        fail(f"home: {anchor} link opens principle {p}, which the step doesn't have")
if len(ev) != len(tagged_steps):
    fail(f"home lists {len(ev)} steps, the case studies have {len(tagged_steps)} tagged steps")
for b in soups["home"].select(".principle[data-p]"):
    p = b["data-p"]
    n = sum(p in a["data-p"].split() for a in ev)
    shown = norm(b.select_one(".p-count").get_text())
    if shown != f"{n} step" + ("" if n == 1 else "s"):
        fail(f"home: principle {p} says '{shown}' but {n} steps are tagged with it")

# ---------- 4. Headline metrics trace to the source ----------
src = norm((ROOT / "content/notion-source.md").read_text())
TRACE = [
    ("exacare", "99.7%", "precision", "99.7% precision and 79% recall"),
    ("exacare", "63%", "less manual review", "Manual review time down ~63%"),
    ("exacare", "2x", "pricing", "2x pricing"),
    ("multiverse", "97%", "monthly retention", "Monthly retention from 87% to 97%"),
    ("multiverse", "~$10M", "revenue", "worth ~$10M"),
    ("multiverse", "$2M to $20M", "revenue growth", "Revenue grew from ~$2M to $20M"),
    ("savvy", "21 to 5", "working days to first agent", "Time to first agent from 21 to 5 working days"),
    ("savvy", "$252K", "revenue", "12 contracts and $252K+ in revenue"),
    # Kevin's feedback says "5 repeat customers"; the source says "five repeat B2B contracts". Flagged for him.
    ("savvy", "5", "repeat customers", "five repeat B2B contracts"),
]
print("Headline metrics and their source:")
for page_key, num, label, source in TRACE:
    tiles = []
    for li in soups[page_key].select(".metrics li"):
        num_el = li.select_one(".num")
        for arrow in num_el.select(".arrow"):
            arrow.replace_with(" to ")  # the arrow icon reads as "to"
        tiles.append((norm(num_el.get_text("")), norm(li.select_one(".label").get_text())))
    if (num, label) not in tiles:
        fail(f"{page_key}: metric '{num} {label}' not found; page has {tiles}")
    if source not in src:
        fail(f"{page_key}: metric source '{source}' not in the Notion source")
    print(f"  {page_key:10} {num:>9}  {label:28} <- \"{source}\"")
for page_key in ("exacare", "multiverse", "savvy"):
    n = len(soups[page_key].select(".metrics li"))
    if n != 3:
        fail(f"{page_key}: {n} headline metrics, expected 3")

# ---------- 5. Nothing n8n-specific ----------
for f in DOCS.rglob("*"):
    if f.is_file() and f.suffix in {".html", ".css", ".js", ".md"} and "n8n" in f.read_text().lower():
        fail(f"'n8n' found in {f.relative_to(ROOT)}")

print(f"\n{checked} source lines checked, {len(tagged_steps)} tagged steps, {len(ev)} home links")
if failures:
    print(f"\nFAILED ({len(failures)}):")
    for f in failures:
        print("  - " + f)
    sys.exit(1)
print("All content checks passed.")
