# Review (pm-4 step 3)

I walked the site once as a hiring manager would, on desktop and on a phone, then ran the checks below. The screenshots in `design/screenshots/` show the result.

## Five-second test
- **Home:** the name, a one-line pitch and three big numbers fill the first screen; the tiles say "Read the case study". Passes.
- **Case study:** the three metrics are the largest text on the page, above the fold on desktop and on a phone. Passes. Changed in review: the page title was bigger than the numbers, so I made it smaller.

## The principles
| Principle | Holds? | How |
|---|---|---|
| Know the user and the job | Yes | Numbers first, proof one click away |
| Most important first | Yes | Metrics, then facts, then the story; detail only on the case study pages |
| Show only what matters | Yes | Each tile shows one number that its summary doesn't repeat |
| Recommend, let the user decide | n/a | Nothing is recommended on a portfolio |
| Show the work | Yes | Every step carries its principle tag; every metric traces to a sentence (`tests/check_site.py` prints the trace) |
| Interactive, with little delights | Yes | Principle 1 is selected by default; count-ups, reveals, the rail, the tile glow; all off with reduced motion |
| Edge cases where they happen | Yes | Without JavaScript every step and link still works; a step without a tag shows no chip |

## Colour
Black, near-black surfaces, one line colour, white text, muted grey, and one identity colour per case study (green, amber, violet). The primary button (white) appears once per page. A highlighted step is shown by brightness, an accent bar and its chip, not by colour alone. No near-duplicates.

## Layout (fixed in review)
- Tiles had unequal widths and heights when the "$2M → $20M" number was wider than its column: now equal columns, equal heights, and the same box height for every number.
- The ExaCare step cards poked 16px past the edge on a phone: fixed.
- The case study side column had lost its page margin: fixed.
- Number and "%" had a gap: fixed.

## Copy
- **Source of truth:** the site's data files (`docs/_data/`), edited through Pages CMS. The Notion portfolio page is no longer the master copy.
- **Edit of 5 December 2026:** the copy was rewritten for clarity, story and impact, keeping every fact, the structure and the tags; details were filled from Kevin's Story bank in Notion. The draft, with a source for each new detail, is the Notion page "Product portfolio: copy edit for review".
- **Decisions applied** (Kevin asked for them without further approval): Multiverse value ~$9.5M a year (Story bank figure); Multiverse dates 2022 to 2024; Hachette and Class Technologies named; $252K everywhere; the duplicate principle chips removed from each case study's side column; principle 4's chip unified as "4. Start small, then iterate" (Notion had two names for it).
- **Word budget:** the three case study pages must stay under 1,500 words, labels included. Measured at 1,476 after the edit; `tests/check_site.py` fails above 1,500.
- **Interface copy** (labels only, no claims): "Product portfolio", "Read the case study", "Get in touch", "Where it shows", "Case study 1 of 3", "All case studies", "Next", "Back to case study 1", "Highlighting … · n steps", "Clear".
- **Style sheet:** sentence case everywhere; "~" for approximate numbers; "x" for multiples; full stops on sentences, none on labels; no em dashes.

## Home page feedback (5 December 2026)
Applied from Kevin's Notion page "Main page feedback":
- New intro under "Hi, I'm Kevin.": "I combine 7 years of classic Product Management experience and 3 years of building AI products hands-on. Mostly B2B, but with a strong user focus."
- Tiles: company logo next to the name; years, metrics, subtitles and descriptions removed; Kevin's one-liners as the only text; "Read the case study" became "More".
- Order: Multiverse, Savvy, ExaCare. The case study numbers and "Next" links follow.
- "ExaCare" is now "ExaCare AI" wherever the company is named.

## Page feedback, round 2 (5 December 2026)
Applied from Kevin's Notion page "Page feedback":
- **Principles back (Dec 2026) as "How I work"** on the home page, after the hero: five principles, each with a proof line and a "See how" link that opens the case study at that step and briefly highlights it. Still no chips on the case study pages. Now six principles in two columns, two per case study in tile order (Multiverse, Savvy, ExaCare AI); "I earn trust at every step" added, linking to the ExaCare AI step whose id is now `earn-trust`. Earlier: **principles removed everywhere:** the How I work section, the nav link, the chips on every step and the highlighting.
- **Header:** "Product Portfolio" replaces "KF Kevin Fauzie". The "Product portfolio" label above "Hi, I'm Kevin." and the "Case study 1 of 3" line are gone. Facts say "Year" instead of "When".
- **ExaCare page rewritten** from Kevin's copy: company name above the headline "Built an AI product that skeptical users trust to act on their behalf for high-stakes activities"; metrics "precision in production", "less manual review time", "what ExaCare AI can charge customers"; an About section with "act" highlighted; a three-paragraph problem; five titled steps; new results. The hindsight note is gone, as in Kevin's version.
- **Light edits to Kevin's ExaCare copy:** "ExaCare AI" used as the name throughout (his earlier correction); tenses made consistent; "an" added to the headline; one unfinished sentence completed from the Story bank ("so the team could focus on the failures that mattered most").
- **Word budget:** Kevin's ExaCare copy took the three pages to 1,763 words. To get back under 1,500 without dropping any point, the ExaCare text was tightened, the side-column section list was removed (it repeated the headings) and the "Next" link shows the company name only. Now 1,497.

## ExaCare step 2 (5 December 2026)
"Set the right target" now uses Kevin's own text word for word ("NOT" shown as italic *not*). It added about 70 words, so room was made elsewhere, keeping every fact: repeats removed on ExaCare (the end-of-day review was in both step 2 and step 5), small trims to ExaCare's About, problem, steps 1, 3 and 4, two Multiverse lines and two Savvy lines; "All case studies" became "Back" and "Next case study" became "Next". The section numbers above each heading are decorative, so they're hidden from screen readers and not counted. Total: 1,499 words.

## Kevin's copy restored (5 December 2026)
Kevin asked for his copy to be used exactly as written, and never trimmed unless he asks. The ExaCare page now uses his "Page feedback" text and his step 2 word for word. Every trim made for the word budget is undone, on all three pages and in the labels ("All case studies", "Next case study", the section links). The 1,500-word budget is now a warning in `tests/check_site.py`, not a failure; the pages total 1,766 words. Two exceptions, both names rather than wording: the page title and metric label use "ExaCare AI", following Kevin's earlier correction, while his prose keeps "ExaCare" as he wrote it; and "act" is highlighted, as his notes asked.

## Layout redesign (5 December 2026)
Kevin found the fonts too big and the horizontal space unused. Changes, modelled on how company sites present customer stories (live benchmark sites can't be fetched from the build environment, so this follows the known pattern, not fresh screenshots):
- **Wider page** (80rem) and a smaller type scale throughout: home greeting 4.25rem max (was 8.5rem), body 16px.
- **Home:** split hero (greeting left, intro right), so the "Case studies" tiles sit on the first screen; compact tiles; contact as one horizontal band.
- **Case study pages:** logo and company above the headline, company facts beside it (no longer in a side column), a slimmer metrics band, then each section as a row: heading on the left (sticky while you read), content on the right at a readable width. Results sit side by side. The side-column section links are gone; the left-column headings do that job. The "Next" link shows the next company's logo and name.
- **Copy:** ExaCare step 2 updated to Kevin's latest text, word for word; "act" in About became "decide", shown in the accent colour.

## Light theme and More case studies (5 December 2026)
- **Light theme**, chosen by Kevin after he shared n8n.io, Intercom and beam.org as references (the environment was opened to those three sites so they could be studied; Beam's styles stayed blocked, so only its structure was seen). Off-white background with a dot grid behind the heroes, soft grey borderless cards, dark text, monospaced all-caps labels and pill buttons (JetBrains Mono, self-hosted), headline weight 500. Case study colours were darkened to read on white: green #047857, amber #b45309, violet #6d28d9.
- **More case studies:** each case study ends with the other two tiles, from the same template as the home page.

## Open points for Kevin
1. **Setup flow designs (Savvy):** not on the page yet. Add screenshots, or ask for a recreation labelled as one.
2. **Contact:** the LinkedIn and email placeholders are still in `docs/_data/home.yml`.
3. **Benchmarks:** the live sites couldn't be fetched from the build environment, so the patterns in `DESIGN.md` are from what those products are known to do, not from fresh screenshots.
