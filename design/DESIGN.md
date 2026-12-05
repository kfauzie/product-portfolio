# Design: product portfolio site

Made with the `pm-4-solution-design` method: specify each screen, design it in one visual system, then review it before Kevin sees it.

**The call:** treat the site as a company's marketing site and the case studies as customer stories, not as a personal blog. The job is to sell one product, Kevin, to a hiring manager in under a minute: numbers first, proof one click away.

## The user and the job

- **User:** a hiring manager or recruiter for a senior product role, often on a phone, between other things.
- **Job:** decide in under a minute whether Kevin is worth an interview, then find the proof for what they care about.
- **Their "yes" trigger:** big, believable outcomes, and evidence of *how* he got them.
- **Five-second test per screen:** home, "a PM with three big results and a clear way of working; click a tile". Case study, "what he achieved (three numbers), what he did, and the principle behind each step".

## Step 1: Screen specs

### 1. Home
| | |
|---|---|
| **Input** | The intro, the six principles and the tags on each step, from `docs/_data/home.yml` and the case study data files |
| **Output** | Hero ("Hi, I'm Kevin." and the intro as the headline), three case study tiles side by side, How I work, Contact |
| **Happy path** | Read the hero, then scan the three tile numbers, then open a tile. Or select a principle and follow a highlighted step into its case study |
| **Default state** | Principle 1 is selected, so the highlight interaction is already visible |
| **Edge cases** | No JavaScript: every step is still a plain link, and all steps show. Narrow screen: tiles stack, and principles sit above the steps |
| **Acceptance** | Each tile leads to its case study; each principle highlights exactly the steps tagged with it in the case studies (checked by `tests/check_site.py`) |
| **Handoff** | Case study page, or Contact |

### 2. Case study (×3)
| | |
|---|---|
| **Input** | One case study's data file in `docs/_data/case_studies/`, with its three headline metrics |
| **Output** | Title, three big metrics, a facts panel (Company, Role, When), then Why I picked it, The problem, What I did (with principle tags), Results |
| **Happy path** | See the three numbers, then skim the bold lead-ins of What I did, then read Results |
| **Principle highlight** | Click a tag, or arrive from a principle on the home page (`?p=3`): the steps with that principle are highlighted, the others dimmed, and a bar says which principle is shown, with a way to clear it |
| **Edge cases** | A step with no tag shows no chip. A missing metric (Savvy's time to first agent, until confirmed) is a visible placeholder in the source, not an invented number |
| **Acceptance** | Every section and three metrics present, each metric backed by a sentence in the story, tags consistent, and the three pages under 1,500 words (checked by `tests/check_site.py`) |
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
| A written "method" or principles page that stands as a product in itself | Linear Method | How I work |
| Pointer-following glow on cards, fade-in on scroll | Linear, Raycast | Tile hover, section reveal |

### Colour (one hue per meaning)
| Role | Value | Use |
|---|---|---|
| Background | `#000000` | Page |
| Surface | `#0c0c0e` / `#141418` | Tiles, panels |
| Line | `rgba(255,255,255,0.10)` | Borders, dividers |
| Text | `#f5f5f7` | Body and numbers |
| Muted | `#a1a1aa` | Labels, secondary text (8:1 on black) |
| ExaCare | `#34d399` (green) | Identity of case study 1 |
| Multiverse | `#fbbf24` (amber) | Identity of case study 2 |
| Savvy | `#a78bfa` (violet) | Identity of case study 3 |
| Primary action | white button, black text | "Get in touch", once per page |

Each case study keeps one identity colour everywhere (tile dot, page accent, tag chips). A highlighted step is marked by brightness, an accent bar and its tag chip, never by colour alone.

### Type
- **Body:** Inter (variable, self-hosted), 17px, line height 1.65.
- **Display:** Space Grotesk (variable, self-hosted) for the hero, headings and every headline number, with tabular figures.
- Neither font has a "→" glyph, so arrows are a CSS icon (`.arrow`).

### Making each case study distinct
They share one template (metrics, facts, sections) so they read as one company; the "What I did" section takes a shape that fits each story:
- **ExaCare, green:** a vertical rail that fills as you scroll. The story runs from baseline to go-live in sequence.
- **Multiverse, amber:** the problem as a large editorial statement, and the steps as numbered cards. A discovery story, organised by causes and fixes.
- **Savvy, violet:** the steps as a numbered stepper, echoing the step-by-step setup flow it describes, and the ESG agent as a separate example panel.

### Motion (subtle, and off with reduced motion)
Numbers count up once when they come into view; sections fade up; the ExaCare rail fills on scroll; tiles follow the pointer with a soft glow; highlighting a principle cross-fades the steps.

## Step 3: Review
See `design/REVIEW.md`, written after the screens were built and checked.
