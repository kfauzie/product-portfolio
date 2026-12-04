# Product portfolio: Kevin Fauzie

A static site: plain HTML, one CSS file and one small script. No framework and no build step. The fonts (Inter, Space Grotesk) are self-hosted.

## Layout

```
docs/                         The site (GitHub Pages serves this folder)
  index.html                  Home: hero, three case study tiles, How I work, Contact
  case-studies/*.html         One page per case study
  assets/css/site.css         All styling
  assets/js/site.js           Reveals, count-ups, principle highlighting (the site works without it)
  assets/fonts/               Inter and Space Grotesk, with their licences (SIL OFL)
content/notion-source.md      The Notion page as the single source for every word on the site
design/DESIGN.md              Screen specs, visual system and benchmarks
design/REVIEW.md              Review notes and open points
design/screenshots/           Desktop and phone screenshots from the last check
tests/check_site.py           Wording, principle tags, links between pages, metric sources
tests/check_site.js           Browser check: links, fonts, layout, interactions; takes the screenshots
```

## Preview locally

```bash
cd docs && python3 -m http.server 8000
```

Then open http://localhost:8000.

## Checks

```bash
pip install beautifulsoup4
```

```bash
python3 tests/check_site.py
```

```bash
node tests/check_site.js
```

The browser check needs Playwright (`npm i -D playwright`, then `npx playwright install chromium`).

## Updating the copy

1. Paste the latest Notion page into `content/notion-source.md`.
2. Edit the matching HTML in `docs/`.
3. Run both checks. The content check names any line that no longer matches.

## Before publishing

Replace the two contact placeholders in `docs/index.html` (search for `TODO`).

## Deploy to GitHub Pages

1. Push to `main`.
2. In the repository, open **Settings → Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose `main` and the `/docs` folder, then **Save**.
3. After a minute or two the site is live at `https://kfauzie.github.io/product-portfolio/`. Each push to `main` redeploys it.

On a free GitHub plan, Pages needs the repository to be public. All links are relative, so the site works at any path, including a custom domain (**Settings → Pages → Custom domain**).
