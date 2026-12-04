<!-- Copy of the Notion page "Product portfolio (Kevin Fauzie)", fetched 2026-12-04 23:11 UTC.
     The single source for every word on the site. tests/check_site.py checks the pages against it.
     Re-paste this file whenever the Notion page changes, then run the checks. -->

I'm Kevin, an engineer by training and a PM for 10 years. I've worked mostly for B2B companies, but most of my work has been on users:

- Lifting average monthly user retention to 97%, contributing \~\$10M in revenue (Multiverse)
- Improving user onboarding for an agent configuration platform (Savvy)
- Building an AI product that skeptical users trust to act on their behalf in production (ExaCare)

## How I work

1. Know my users very well, find the problem behind the problem.
2. Balance what's good for the users, what's commercially attractive for my company, and implementation effort.
3. Set the right metrics: primary and secondary based on user and company value; guardrails based on what can potentially go wrong.
4. Start from the smallest version that delivers value, then iterate from there.
5. Never overwhelm users, take them step by step.
6. Build user trust: assume you always need to win users over.

The tags in each highlight show which principle each step reflects.

---

## 1. Auto-Accept: from decision support to decision automation

- <b>Company:</b> ExaCare, a Series A startup (\$36.5M raised) building an AI admissions platform for US post-acute care facilities
- <b>Role:</b> AI Product Lead, leading three ML engineers, a designer, and frontend and backend engineers as needed
- <b>When:</b> 2026

### Why I picked it

It shows AI product development: setting the right metrics, evals and guardrails, and building hands-on.

### The problem

Auto-Accept moved the platform from recommending admission decisions to accepting eligible patients automatically. Facilities that accept within 10 minutes are \~40% more likely to win the patient, and manual review cost \~0.5 FTE per facility. The MVP agreed with human admissions officers only \~60% of the time.

### What I did

- <b>Cleaned the baseline first.</b> Not every disagreement was an AI error: \~8% of referrals were incomplete, and some rules were too strict or missing. I found them with SQL and Claude, and fixed the rule configurations with customers. <i>→ 1. Problem behind the problem</i>
- <b>Set targets on precision and recall, not agreement.</b> A wrong acceptance cost far more than a missed one, so I agreed 99.9% precision and 75% recall with customers before live testing, after checking feasibility with our lead ML engineer: a script on 500 past accepted referrals showed 82% were eligible even with conservative rule interpretation. <i>→ 3. Right metrics</i>
- <b>Owned the eval strategy.</b> We tested on 1,000 historical referrals across five facilities, reran after every major release, and fixed the biggest failure patterns first, like the AI treating past care needs as current. <i>→ 4. Iterate</i>
- <b>Ran two weeks of shadow mode</b> on live referrals, to catch rarer failures before anything acted alone, such as false matches on the sex offender registry for patients with common names. <i>→ 6. User trust</i>
- <b>Built an internal eval agent</b> (SQL, TypeScript, Claude API, Linear MCP, GitHub Actions) that analysed results daily, prioritised fixes and drafted tickets, cutting analysis from days to hours.
- <b>Launched with guardrails:</b> feature flags, a per-facility kill switch, office hours only, and an automatic stop if 5 of the last 50 acceptances were reversed. <i>→ 3. Right metrics, 6. User trust</i>
- <b>Scaled it</b> with Retool tools and a playbook, so Customer Success could onboard new facilities without Product.

### Results

- <b>99.7% precision and 79% recall</b> in production across five facilities. The automatic stop never triggered.
- Manual review time down \~63%, and average acceptance time from <b>76 to 15 minutes</b>.
- A premium feature enabling <b>2x pricing</b>, from \~\$10K to \$20K per facility.

In hindsight, 1,000 referrals was too small to cover every combination of rules and insurance plans. I'd use a larger, stratified set.

---

## 2. Multiverse: fixing learner retention through discovery

- <b>Company:</b> Multiverse, a Series D scale-up (\$1.7B) upskilling enterprise employees in data and AI
- <b>Role:</b> Product Lead for Business Analytics, a 12-month programme teaching non-data employees Tableau and SQL
- <b>When:</b> 2024

### Why I picked it

It shows customer discovery, data analysis, experimentation, and influencing by building the commercial case.

### The problem

Learners struggled to fit a 12-month programme around full-time jobs, and dropped out. We earned \$1,250 per learner per month, so a dropout after Month 3 cost up to \$11,250, and it made customers less likely to enrol more employees.

### What I did

- <b>Found the problem behind "no time".</b> Exit surveys, customer reviews and interviews pointed to three causes: generic content, waiting five months to apply skills at work, and weak manager support. I validated all three with SQL. <i>→ 1. Problem behind the problem</i>
- <b>Built the commercial case.</b> After our Series D, leadership weighed retention against new products. I modelled what churn cost us and what fixing it was worth, and retention got prioritised alongside expansion. <i>→ 2. Balance</i>
- <b>Sequenced by impact and effort:</b> workplace projects from Module 1 first, then manager engagement, then personalisation, piloted in one module and rules-based rather than ML. <i>→ 2. Balance, 4. Smallest version first</i>
- <b>Delivered with curriculum and engineering:</b> role and skill assessments with personalised pathways, workplace projects from Module 1, and a revamped manager experience with automated milestone emails.
- <b>A/B tested each fix</b> against criteria set in advance: +5pp retention and +10% on its leading indicator. <i>→ 3. Right metrics</i>
- <b>Scaled beyond my area:</b> made all three reusable platform capabilities, adopted by other products (manager engagement across all of them), and wrote a Product Playbook I taught to other PMs.

### Results

- Revenue grew from \~\$2M to <b>\$20M</b>.
- Monthly retention from <b>87% to 97%</b>, and expected billable months per learner from 4.9 to 9.3, worth <b>\~\$10M</b>.
- Content relevance from 4.5 to 5.9 out of 7, time to first workplace project from 6.6 to 3.2 months, and manager satisfaction from 7.1 to 8.5 out of 10.
- 9 of our top 10 customers enrolled more learners within a year, and Account Executives' product rating rose from 6.9 to 8.3 out of 10.

---

## 3. Savvy: building AI agents hands-on, from setup to production

- <b>Company:</b> Savvy, my startup: an agent development platform on LangGraph, sold through project-based contracts
- <b>Role:</b> Co-founder and CEO, building hands-on in Python and LangGraph
- <b>When:</b> 2024 to 2025

### Why I picked it

It shows AI hands-on: I designed and built the setup flow and the agents myself.

### The problem

To build each agent, we needed to collect the right details from users and connect their data. Our users were non-technical experts who had to describe their workflow so we could build an agent. Setup started as me going back and forth with customers, then a long, generic form asking for every step's input and output. It was painful, and customers missed details, because they didn't know what the agent needed to know.

### What I did

- <b>Found what decides whether an agent works:</b> task type, input type, grounding data, how fresh it needs to be, and guidelines and guardrails. <i>→ 1. Problem behind the problem</i>
- <b>Redesigned setup as a step-by-step flow,</b> with progressive disclosure, smart defaults and as few clicks as possible. <i>→ 5. Never overwhelm</i>
- <b>Tailored the questions</b> to the agent type (research, writing or Q&A), with an LLM asking follow-ups and recommending guardrails for customers to confirm. <i>→ 5. Never overwhelm</i>
- <b>Built it myself</b> in HTML and JavaScript, feeding a first-pass agent on LangGraph. I dogfooded it, watched design partners use it, and fixed wherever they got stuck. <i>→ 4. Iterate</i>

\[Designs of the setup flow to add here\]

### Example: an ESG research agent

An example of an agent built through this flow: for an ESG research firm, I built an agent that found \~500 companies' latest ESG reports and answered yes or no questions about them, with a citation for every answer.

- Agentic search found the reports daily, RAG retrieved from them, and Pydantic validated structured inputs and outputs.
- It answered "Unknown" rather than guess. <i>→ 6. User trust</i>
- Against an answer key from past human reports, it hit 100% precision and 90%+ recall. <i>→ 3. Right metrics</i>
- Failures I fixed along the way: reports called suppliers "partners", so the agent missed them (fixed in the prompt), and the scraper sometimes missed the right report, so the agent wrote its own search queries through the Google Search API, with a human fallback. <i>→ 4. Iterate</i>
- It replaced three months of one person's work, with data updated daily instead of yearly.

### Results

- Time to first agent from <b>21 to 5 working days</b>.
- The right agent configured with the right data and guardrails, which let us set and meet high performance targets.
- That helped us grow from zero to <b>12 contracts and \$252K+</b> in revenue, including five repeat B2B contracts.
