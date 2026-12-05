# Design: product portfolio site

Made with the `pm-4-solution-design` method: specify each screen, design it in one visual system, then review it before Kevin sees it.

**The call:** treat the site as a company's marketing site and the case studies as customer stories, not as a personal blog. The job is to sell one product, Kevin, to a hiring manager in under a minute: numbers first, proof one click away.

## The user and the job

- **User:** a hiring manager or recruiter for a senior product role, often on a phone, between other things.
- **Job:** decide in under a minute whether Kevin is worth an interview, then find the proof for what they care about.
- **Their "yes" trigger:** big, believable outcomes, and evidence of *how* he got them.
- **Five-second test per screen:** home, "a PM with AI depth and three strong results; click a tile". Case study, "what he achieved (three numbers), then how, step by step".

## Step 1: Screen specs

### 1. Home
| | |
|---|---|
| **Input** | The intro and the tiles, from `docs/_data/home.yml` and the case study data files |
| **Output** | Hero ("Hi, I'm Kevin." and the intro as the headline), three case study tiles side by side (logo, company, one line, More), Contact |
| **Happy path** | Read the hero, then the three one-liners, then open a tile |
| **Default state** | Static: nothing to select |
| **Edge cases** | No JavaScript: everything shows and every link works. Narrow screen: tiles stack |
| **Acceptance** | Each tile leads to its case study, with its logo (checked by `tests/check_site.py` and `tests/check_site.js`) |
| **Handoff** | Case study page, or Contact |

### 2. Case study (×3)
| | |
|---|---|
| **Input** | One case study's data file in `docs/_data/case_studies/`, with its three headline metrics |
| **Output** | Company and headline (or title), three big metrics, a facts panel (Company, Role, Year), then About or Why I picked it, The problem, What I did, Results |
| **Happy path** | See the three numbers, then skim the bold lead-ins of What I did, then read Results |
| **Edge cases** | A metric without a source sentence fails the check rather than going live |
| **Acceptance** | Every section and three metrics present, each metric backed by a sentence in the story, and the three pages under 1,500 words (checked by `tests/check_site.py`) |
| **Handoff** | Next case study, or Contact |

### 3. Contact (a section, not a page)
LinkedIn and email, with placeholders until Kevin fills them in. It's a hand-over: the conversation continues outside the site.

## Step 2: Visual system

### Grounding in real products
Live benchmark sites couldn't be fetched from the build environment, so the patterns below come from what these products are known to do, not from screenshots taken for this project. Each is adapted, and none of their look is copied.

| Pattern | Seen on | Used here |
|---|---|---|
| Dark hero with one very large display headline and a short subline | Linear, Vercel, Raycast homepages | "Hi, I'm Kevin." with the intro as the headline |
| Three feature tiles in a row, each with one number and one sentence | Vercel and Stripe product pages | Case study tiles |
| Customer story: a stat strip of three big numbers above the story, with a side panel of company facts | Stripe and Vercel customer stories | Case study hero and facts panel |
| Pointer-following glow on cards, fade-in on scroll | Linear, Raycast | Tile hover, section reveal |

### Colour (one hue per meaning)
| Role | Value | Use |
|---|---|---|
| Background | `#fafafa` | Page (light theme since 5 December 2026; see REVIEW.md) |
| Surface | `#0c0c0e` / `#141418` | Tiles, panels |
| Line | `rgba(255,255,255,0.10)` | Borders, dividers |
| Text | `#f5f5f7` | Body and numbers |
| Muted | `#a1a1aa` | Labels, secondary text (8:1 on black) |
| ExaCare | `#34d399` (green) | Identity of case study 1 |
| Multiverse | `#fbbf24` (amber) | Identity of case study 2 |
| Savvy | `#a78bfa` (violet) | Identity of case study 3 |
| Primary action | white button, black text | "Get in touch", once per page |

Each case study keeps one identity colour everywhere (tile glow, page accent, metric labels).

### Type
- **Body:** Geist (Google Fonts, 400 and 500) for text, buttons, links, nav, footer and the small uppercase labels.
- **Display:** Fraunces (Google Fonts, all axes; headings at 600 with SOFT 0 and WONK 0, optical sizing on) for the hero, headings, tile and principle headings, and every headline number.
- Neither font has a "→" glyph, so arrows are a CSS icon (`.arrow`).

### Making each case study distinct
They share one template (metrics, facts, sections) so they read as one company; the "What I did" section takes a shape that fits each story:
- **ExaCare, green:** a vertical rail that fills as you scroll. The story runs from baseline to go-live in sequence.
- **Multiverse, amber:** the problem as a large editorial statement, and the steps as numbered cards. A discovery story, organised by causes and fixes.
- **Savvy, violet:** the steps as a numbered stepper, echoing the step-by-step setup flow it describes, and the ESG agent as a separate example panel.

### Motion (subtle, and off with reduced motion)
Numbers count up once when they come into view; sections fade up; the ExaCare rail fills on scroll; tiles follow the pointer with a soft glow.

## Step 3: Review
See `design/REVIEW.md`, written after the screens were built and checked.
