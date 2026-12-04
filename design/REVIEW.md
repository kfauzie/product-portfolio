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
- **Every word of case study and intro copy is from the Notion page**, checked word for word. The only changes: "I'm Kevin, an engineer by training…" becomes the hero "Hi, I'm Kevin." plus "An engineer by training…"; the intro bullets lose their "(Company)" suffix because the tile names the company; and the section headings get a number above them.
- **Removed in review:** three section subheadings I had written ("Recommending wasn't enough" and two others). They were new claims.
- **Interface copy I wrote** (labels only, no claims): "Product portfolio", "Read the case study", "Get in touch", "Where it shows", "Select a principle to see those steps.", "Highlight a principle", "Highlighting … · n steps", "Clear", "Case study 1 of 3", "All case studies", "Next", "Back to case study 1".
- **Style sheet:** sentence case everywhere; "~" for approximate numbers, as in Notion; "x" for multiples; full stops on sentences, none on labels.

## Open points for Kevin
1. **Savvy, "5 repeat customers":** your feedback says customers; the Notion page says "five repeat B2B contracts". The tile follows your feedback; confirm which is right.
2. **Savvy, time to first agent:** your feedback said TBC, but the Notion page now says "21 to 5 working days", so the tile uses that.
3. **Savvy, "$252K":** your feedback says $252K; the Notion page says "$252K+". The tile follows your feedback.
4. **"[Designs of the setup flow to add here]":** kept as a hidden comment in `savvy.html`, not shown on the page, until the designs exist.
5. **Contact:** the LinkedIn and email placeholders are still in `docs/index.html`.
6. **Benchmarks:** the live sites couldn't be fetched from the build environment, so the patterns in `DESIGN.md` are from what those products are known to do, not from fresh screenshots.
