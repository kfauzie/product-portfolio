# Product portfolio: Kevin Fauzie

Kevin's personal portfolio: a home page and three case studies (Multiverse, Savvy, ExaCare AI), hosted on GitHub Pages.

The copy lives in small YAML data files, and Kevin edits it through **Pages CMS**, a free web editor that commits to this repo. GitHub Pages builds the site with Jekyll on every push. There's no framework and no JavaScript needed to read it; the fonts are self-hosted.

## Status and to-dos

| Item | State |
|---|---|
| Site | Done. Both checks pass |
| GitHub Pages | **Not switched on yet.** Settings → Pages → Deploy from a branch → `main`, `/docs` |
| Pages CMS | **Not connected yet.** See "Editing the copy" |
| Contact links | Done (LinkedIn and email in `docs/_data/home.yml`) |
| Savvy setup-flow designs | **Not added yet** |

Design decisions and open points: `design/REVIEW.md`.

## Editing the copy (Pages CMS)

**One-time setup (Kevin):**
1. Go to https://app.pagescms.org and sign in with GitHub.
2. When asked, install the Pages CMS GitHub App on **only** `kfauzie/product-portfolio`.
3. Open the repository and the `main` branch. The forms come from `.pages.yml`: Home page, and one per case study.

**Who can edit:** only GitHub accounts with write access to this repository can sign in and save; today that's Kevin alone. Anyone else can't change the site.

**Editing:** change a field, click **Save**. Pages CMS commits to `main`, and the live site updates in a minute or two. Wrap words in `**double asterisks**` to bold them; in "The problem", bold words get the accent highlight.

## Rules for the content

1. **The site is the master copy.** The data files in `docs/_data/` are the source of truth. (Earlier, Kevin's Notion portfolio page was; it's no longer kept in sync.)
2. **No invented claims.** Every number and detail comes from Kevin. New details come from his Story bank in Notion.
3. **Keep it company-neutral:** no mention of a specific employer being applied to. The check fails on "n8n".
4. **Three headline metrics per case study,** short labels, no explanations. Each number must also appear in that page's story; the check enforces it.
5. **Kevin's wording is used exactly as he writes it.** Never trim, shorten or reword his copy unless he asks.
6. **Word budget:** aim for under **1,500 words** across the three case study pages (everything read in the page body, labels included). The check warns above that; it doesn't fail, because rule 5 comes first.

## Layout

```
.pages.yml                     Pages CMS forms (one per data file)
docs/                          The Jekyll site that GitHub Pages builds
  _config.yml                  Jekyll settings (no theme, kramdown)
  _data/home.yml               Home page copy, case study order, contact
  _data/case_studies/*.yml     One file per case study: facts, metrics, sections, steps
  _layouts/default.html        Page shell: <head>, header, footer
  _layouts/case_study.html     The case study template
  _includes/metric.html        One headline number
  index.html                   Home page template
  case-studies/*.html          Three tiny files that pick the case study template and data file
  assets/css/site.css          All styling
  assets/js/site.js            Reveals, count-ups, the ExaCare timeline fill
  assets/fonts/                Inter and Space Grotesk (variable, Latin subset), with their SIL OFL licences
  Gemfile                      Local preview only (github-pages gem)
design/DESIGN.md               Screen specs, visual system, benchmarks
design/REVIEW.md               Review notes, copy decisions and open points
design/screenshots/            Desktop and phone screenshots from the last browser check
tests/check_site.py            Builds the site and runs the content checks
tests/check_site.js            Browser check on the built site
```

## How it works

### Data to pages
- `index.html` and `_layouts/case_study.html` read `site.data.home` and `site.data.case_studies.<name>`.
- Each case study page is a three-line file: `layout: case_study`, `case: savvy` and `root: "../"`. The `root` value makes every link relative, so the site works at any address.
- Text fields go through Jekyll's `markdownify`, so `**bold**` works and quotes become typographic.
- **Order:** `case_order` in `home.yml` sets the tile order and the "Next case study" links.
- **Hero:** if `headline` is set, the page shows the company name above that headline (ExaCare AI). If it's empty, it shows `title_lead` (coloured) and `title_rest` (Multiverse, Savvy).
- **First section:** `intro_heading` names it ("About" or "Why I picked it"); `why` holds the text. Leave a blank line between paragraphs in any long text field.
- **Look:** `theme` sets the colour (`exacare` green, `multiverse` amber, `savvy` violet). `steps_layout` sets how "What I did" looks: `rail` (a timeline that fills on scroll), `cards` or `stepper`. `steps_style: titled` gives each step a title and its own paragraphs; `inline` runs a bold lead-in into the text. `problem_style: statement` shows the problem as a large statement.
- **Example section:** shows only when `example.title` isn't empty (used by Savvy).
- **Home page tiles:** each shows the case study's `logo` (a square image in `docs/assets/images/logos/`), its `company` name, the one line in `tile.summary`, and a "More" link. Logos uploaded through Pages CMS go to `docs/assets/images/`.

### Numbers and motion
- **Headline numbers:** each one is `before`, `prefix`, `value`, `suffix` and `label`. A number with a `before` is shown as "before → value" in a slightly smaller size.
- **Count-ups:** the value counts up once on screen; the HTML always holds the real value.
- **Reveals:** `.reveal` fades blocks in on scroll.
- **Reduced motion:** every animation is off for people who set "reduce motion".
- **Without JavaScript:** everything shows and every link works. Only `.js` styles hide anything before it animates in.
- **The arrow icon:** the fonts have no "→" glyph, so arrows are `<span class="arrow">`, a CSS mask in the text colour. In a number it's read as "to" by screen readers.

### Browser support
The site uses `color-mix()` and CSS masks: current Chrome, Edge, Firefox, and Safari 16.2 or later. Older browsers lose the accent tints; nothing breaks.

## Common changes

| Change | How |
|---|---|
| Edit copy | Pages CMS. Then run the checks if you're working locally |
| Add or remove a step | In the case study's "What I did" list. Give it a new unique `id` |
| Change a headline metric | In the case study's "Key results". The number must also appear in the story |
| Add a fourth case study | 1. Copy a data file in `docs/_data/case_studies/` and set `page`, `theme`, ids and copy<br>2. Add `docs/case-studies/<page>.html` (copy one of the three)<br>3. Add its name to `case_order` and a `theme-*` colour in `site.css`<br>4. Add a file entry in `.pages.yml` (`fields: *case_fields`), the name to `CASES` in `tests/check_site.py`, and update the tile order in `tests/check_site.js`<br>5. Check how the 3-column tile grid wraps a fourth tile, and the word budget |

## Preview locally

```bash
cd docs && bundle install
```

```bash
LANG=C.UTF-8 bundle exec jekyll serve
```

Then open http://localhost:4000.

## Checks

Run both before pushing a code change. Edits made through Pages CMS skip them, so after a big copy change, run them locally.

```bash
pip install beautifulsoup4 pyyaml
```

```bash
python3 tests/check_site.py
```

This builds the site into `_build/` with the same Jekyll as GitHub Pages, then checks:
- every section is present, with exactly 3 headline metrics
- each headline number also appears in that page's story
- every case study has a home page tile with its logo, and no page has duplicate ids
- the word count for each case study page, with a warning above 1,500
- no "n8n" anywhere

It also warns while the contact placeholders remain.

```bash
npm i -D playwright && npx playwright install chromium
```

```bash
node tests/check_site.js
```

This serves `_build/` and checks, at desktop and phone widths:
- links, fonts and console errors
- no sideways scrolling
- the tile order, the logos, and the headline numbers counting up to their real values

It then rewrites `design/screenshots/`. Commit those only when the design changes.

## Deploy

GitHub Pages builds `docs/` with Jekyll on every push to `main`, including Pages CMS saves.

- Set up once: **Settings → Pages → Deploy from a branch → `main` / `/docs` → Save**.
- Live URL: https://kfauzie.github.io/product-portfolio/
- Pages needs the repository to be public on a free plan.
- To use a custom domain: **Settings → Pages → Custom domain**.
