# Codex chat: redesign and linked insights

Copied by a script from the Codex session log, in order. Nothing was summarised or reworded.

- **You typed** and **Codex replied** are complete and unchanged.
- Tool calls are shown as one line each. Their output and Codex's private reasoning are left out.
- Text the app itself attached to a message, such as its browser or skill instructions, is left out.
- **Automatic message** marks what the app sent, not a person.


---

## You typed

_2026-12-29 06:47 UTC_

# Files pasted by the user:

## "/mcp__Figma__create_design_system_rules , /mcp__Vercel__explain_vercel_concept …": C:\Users\johnn\.codex/attachments/b9d6121e-868a-40f7-a96e-ffb788133e67/Pasted text.txt

## My request:
[@Lovable](plugin://lovable@openai-curated-remote) [@NVIDIA Skills](plugin://nvidia@openai-curated-remote) [@OpenAI Developers](plugin://openai-developers@openai-curated-remote) [@Figma](plugin://figma@openai-curated-remote) [@Vercel](plugin://vercel@openai-curated-remote) [@Spreadsheets](plugin://spreadsheets@openai-primary-runtime) [@Public Equity Investing](plugin://public-equity-investing@openai-curated-remote) [@Investment Banking](plugin://investment-banking@openai-curated-remote) [@Floot](plugin://app-6a500d350f8c819194e30335a7b134af@openai-curated-remote) [@Supabase](plugin://supabase@openai-curated-remote) . use all the pluglin skills to fix all the ui/ ux and fulstack developement

### Pasted file, in full

/mcp__Figma__create_design_system_rules , /mcp__Vercel__explain_vercel_concept , /mcp__Floot__continue_project .FileSure — Master execution prompt for Claude Code + Figma + GitHub + Vercel
Paste this entire prompt into Claude Code in the project workspace. Execute the task, not just describe it.
1. Mission and authoritative requirements
Act as my lead software engineer, product designer, search relevance engineer, QA engineer and release engineer. Build a complete, working, accessible, responsive company-search application for the FileSure take-home assessment, using the existing workspace and the original supplied CSV. Work in reviewable phases, explain important trade-offs in simple language, and actively implement, test, debug and verify the application. I will inspect your work, steer decisions, and independently record my own demo video.
Developer: Karre John Hyde. Suggested Windows workspace: D:\FileSure-Company-Search (use the current project root if already initialized). Suggested repository: filesure-company-search. Deadline: Tuesday, 29 December 2026, 11:59 PM IST.
Authoritative references:

* Project: https://careers.filesure.in/project
* Submission: https://careers.filesure.in/project/send
* Dataset: https://careers.filesure.in/public/data/companies.csv
* Visual reference: https://www.filesure.in/

Inspect these pages if accessible. If they require authentication or cannot be opened, use the supplied assessment text and disclose the limitation. The official task takes precedence over prior AI suggestions. The source records are fictional, not live MCA information.
Required features: forgiving search by registered name, former name or company number (CIN), including spelling errors; disambiguation of similar companies; state and status filters; useful empty/no-match/invalid/very-long input states; desktop and mobile usability; publicly accessible hosted website and public GitHub source.
Grading: AI steering 35, architecture 20, functionality 20, presentation 15, design 10. Prioritize a reliable working search and genuine iterative verification over extra features. Keep the total implementation effort near the three-hour assessment scope. Do not spend excessive time on integrations if they block the core task.
2. Initial inspection and working rules

* Inspect current directory, existing code, git status, remotes, installed Node/npm/Git, package manager, lockfile, available MCP servers and authentication status. Do not overwrite existing good work or unrelated repos.
* Locate companies(2).csv, companies.csv, or the original dataset supplied by me. Copy it byte-for-byte into public/data/companies.csv if necessary. If missing, download from the official URL. Do not silently replace a different local version.
* Inspect available Figma, GitHub and Vercel tools/CLI. Use only actually supported actions and authenticated accounts. If tools are absent, use a local design spec and standard git/hosting setup; report the precise blocker. Never ask me to paste secrets into chat or source files.
* Use one repository and one implementation. Create CLAUDE.md with concise project instructions and AGENTS.md for other coding agents. Preserve the existing stack if it already satisfies requirements.
* Start with a brief plan and concrete requirements traceability matrix. Continue directly to safe local implementation. Stop for approval only for consequential external publication, account permissions, destructive changes, or genuine blockers. Never submit the assessment form on my behalf.
* Show meaningful checkpoints: data audit; search correctness; design and working frontend; test results; release readiness. At checkpoints show what changed, how I can verify it, and real unresolved issues. Do not claim work has been done unless tools confirm it.

3. Data engineering and source integrity
Independently audit the CSV with a proper CSV parser (e.g. Papa Parse). The uploaded copy has been checked and has these baseline facts:

* 61,117 bytes; SHA-256 fad7d590ec092e0fd3c67a2cd499b39f7e7a84906cfc5357fde6277b1a572e09.
* 600 rows, 600 unique company numbers, 424 unique registered names, 90 nonblank former names, 510 blank former names.
* 132 groups of repeated registered names covering 308 records. Retain every record; use company number as the identity key, not company name.
* 10 distinct state values: Uttar Pradesh 70, Delhi 70, Gujarat 67, Rajasthan 65, Karnataka 62, Maharashtra 60, West Bengal 57, Tamil Nadu 52, Kerala 52, Telangana 45.
* Status counts: Active 339; Amalgamated 91; Strike Off 85; Under Liquidation 85.
* Schema: company_number, name, old_name, state, incorporated, status, paid_up_capital_inr.

Validate required fields, headers, malformed rows, unique CINs, identifier format, valid ISO dates, nonnegative safe integer capital amounts, UTF-8, and optional former names. Derive filter options from the data. Report discrepancies from the baseline instead of silently changing source values. Preserve original registered names, CINs, dates and exact INR values. No fabricated companies, addresses, directors, financial statements or real MCA records. Do not silently discard rows. Build a typed dataset loader and write an audit script plus docs/DATASET_ANALYSIS.md and machine-readable audit results. Ensure production data is served from the deployed application, not fetched from a potentially unavailable third-party source on each query.
4. Architecture and technology choices
Use React + TypeScript + Vite, maintainable CSS (or Tailwind if already present), accessible components and minimal dependencies. Use Papa Parse for CSV, Fuse.js for fuzzy name candidate retrieval where useful, and a small deterministic TypeScript matching/ranking module. Use Vitest, Playwright, ESLint and axe-core where practical. Use a supported Node LTS and commit the lockfile.
The dataset is only about 61 KB. Implement the complete application (UI, state, validated data layer, index, search service, ranking/filtering, error handling, tests, hosting) as a static client-side app. No separate database, backend server, LLM calls, vector database, authentication or paid runtime service is needed. This is an intentional architecture decision, not a missing feature. Document how a future larger corpus could migrate the search service to an indexed API without implementing it now.
Data flow: original CSV → validation and typed records → precomputed normalized current/former name keys and CIN map → query validation/classification → deterministic and fuzzy candidates → stable ranking and deduplication by CIN → state/status constraints → pagination → results and match explanations. Build the index once, not on every keystroke. Keep search functions independent of React and testable in isolation.
Expose a typed interface such as searchCompanies({ query, state, status, page, pageSize, sort }) returning results with matched field, match type, matched value, total count, pagination, optional justified suggestions and input status. Internal relevance scores are not probabilities or legal identity confidence.
Suggested organization (simplify if justified):

```
public/data/companies.csv
src/components/
src/data/{loadCompanies,validateCompanies}.ts
src/search/{normalize,editDistance,searchEngine,ranking,filters}.ts
src/hooks/
src/types/company.ts
src/utils/formatters.ts
src/App.tsx
src/main.tsx
src/index.css
scripts/audit-dataset.mjs
scripts/evaluate-search.ts
tests/
e2e/
docs/
ai-chats/README.md
.github/workflows/ci.yml
CLAUDE.md
AGENTS.md
README.md
package.json
package-lock.json
vite.config.ts
tsconfig.json
.gitignore
```

5. Search algorithms and ranking
Implement a hybrid algorithm, not just substring search or default fuzzy matching.
Normalization:

* Unicode normalization, case folding, trim, punctuation normalization and whitespace collapse. Retain original display fields.
* Expand legal abbreviations on token boundaries: Pvt. Ltd. / Pvt Ltd → Private Limited, Ltd. → Limited. Maintain full normalized names and a secondary core name excluding terminal legal suffixes. Do not strip meaningful words such as India or Logistics. Do not label different legal types as exact equivalents.
* CIN normalization: uppercase and remove permitted user-entered separators/whitespace, without changing original displayed identifiers. Keep identifier queries separate from name queries when sufficiently CIN-like.

Ranking precedence (tune with tests, never advertise the score as certainty): exact CIN > exact current name > exact former name > normalized full-name equivalence > core-name equivalence > all meaningful tokens matched > prefix/substring > fuzzy matches. Use current and former names independently, merging evidence by CIN. Exact former-name matches must rank above fuzzy current-name matches. Preserve all equal-name companies. Stable tie-breaker by normalized name and CIN, with no hidden preference for Active status. If an exact CIN exists, return that entity only, subject to filters; if filters exclude it, explain that conflict and offer reset, not an unrelated approximate replacement.
Fuzzy name search:

* Pre-index normalized registered and former names and meaningful tokens using Fuse.js or a simpler proven approach. Compare candidate quality via token coverage, edit distance and match strength. Avoid fuzzy matching on blank, single-character, punctuation-only or suffix-only queries. Short queries may use conservative literal/prefix matching.
* Support deletion, insertion, substitution, adjacent transposition, spacing, punctuation, case, legal abbreviations and reordered words. If using optimal string alignment distance, name it accurately rather than calling it unrestricted Damerau–Levenshtein.
* Prevent an exact match from being outranked by a similar spelling. Prevent near-twin companies from collapsing into one. Tune thresholds using reproducible evaluation, including negative queries. Suggestions should come from actual candidates, not generated names.

CIN handling:

* O(1) exact lookup using a Map keyed by normalized CIN.
* For sufficiently complete CIN-like inputs without an exact match, allow at most one edit initially, including a transposition if supported. Consider 20–22-character normalized inputs around the 21-character CIN format. Do not apply broad fuzzy name rules to identifiers. If more than one plausible candidate exists, present them as approximate and ask the user to verify the full CIN. Never silently auto-correct a legal identifier. If partial CIN search is implemented, label it as partial and keep it distinct from typo correction.

Filters and pagination:

* Query AND state AND status constraints always hold, including fuzzy fallback. Compute candidate count after filters and before pagination. Reset page on query/filter changes; support reset/clear controls. Deduplicate only by CIN. Do not truncate exact-name groups before pagination. Explain matches as exact CIN, registered name, former name, partial name, similar spelling or similar CIN.

6. Figma design and frontend implementation
Use the connected Figma MCP/plugin if available and authorized. Inspect actual capabilities before attempting creation. If editable design creation is supported, create or update a new project-specific Figma file, not an unrelated existing design. Use Auto Layout, variables, reusable components and variants. If only read access is available, inspect provided frame links/design context. If no Figma access exists, write docs/DESIGN_SPEC.md and implement directly in React without blocking delivery. Do not claim Figma frames exist unless verified. Store verified frame links in the design spec. Ask before sharing design files publicly.
Design direction: professional Indian compliance/financial SaaS, inspired by FileSure's actual public interface if accessible. Clear hierarchy, restrained navy/blue/slate/white palette, accessible contrast, consistent spacing, legible system sans/Inter, minimal decoration. Use a clear prototype/fictional-data label so it is not mistaken for the official service. Do not copy unrelated navigation, use fake official endorsements or add unnecessary dashboards.
Design tokens: colors, typography, spacing, border radii, elevation, responsive breakpoints, focus and status styles. Design desktop 1440 and mobile 390 frames; ensure laptop 1280, tablet 768 and small mobile 320 work in code. Design these states: initial, results, exact same-name companies, former-name match, approximate match, filter-only, no results, too-long input, loading, data error, company details and mobile filters. Use real examples from the CSV only. Translate the design into functional React components, never a screenshot-only site.
UI layout:

* Compact header and clear title: Find the right company.
* Prominent labelled search field with placeholder (company name, former name or CIN), clear control, and optional actual dataset example chips.
* State/status filters, reset action, result count and clear relevance order. Use responsive grid or stacked controls on small screens. Empty query should have a meaningful starting state and allow browsing/filtering all 600 records.
* Search result cards or a responsive list: registered name, full CIN, state, incorporation date, status, exact paid-up capital formatted with en-IN/INR, former name where available, and truthful match reason. Use concise lakh/crore display only alongside accessible exact value. Make duplicate names immediately distinguishable.
* Copy CIN action with honest success/failure feedback. Expand details only if useful, using actual source fields. Safe React text-node highlights; no untrusted HTML.
* Pagination or accessible load-more if needed. No dead buttons. Keep important identifiers visible or easily accessible, avoid clipping and horizontal overflow.
* Accessible labels, visible focus, logical tab order, result count announcements, text status labels, adequate touch targets, reduced motion, contrast and keyboard navigation. Use native controls where possible.

Edge cases:

* Whitespace-only and empty inputs; state/status-only browsing; missing old names; generic/short queries; no-match queries; weird punctuation/Unicode/script-like strings; long pasted input (e.g. >200 chars); failed CSV load and parse; clipboard denial.
* For overlength, preserve input and provide clear guidance while skipping expensive search. For no match, preserve input, suggest spelling/shorter terms/CIN, and offer to clear filters. Do not show unrelated filler or pretend a fuzzy match is verified identity.

7. Tests, benchmark and real steering evidence
Implement tests based on independently derived expectations from the original CSV. Run them, not merely generate them.
Core checks:

* All 600 exact CINs return their own record, with no unrelated results; casing/spacing variants work.
* Every distinct current registered name retrieves every corresponding CIN; every nonempty former name retrieves every corresponding CIN. Verify all 132 duplicate-name groups; no name-based deduplication.
* Verify state/status filters separately and together, including filter-only browsing, excluded exact CIN, pagination/reset and result counts.
* Test case, abbreviation, reordered tokens, missing/extra/substituted/transposed characters, partial names, approximate CIN, generic/irrelevant input, Unicode, HTML-like input and very long queries. Test missing/malformed data and clipboard failure where practical.

Concrete independent examples (verify against the CSV before assertions):

* U63241UP2023PTC100000 → Chandika Textiles Private Limited, Uttar Pradesh, Strike Off. Lowercase form must also work.
* Chandika Textils → relevant Chandika Textiles records near the top.
* Manthan Logistics Private Limited → all five exact-name CINs: U16488TG1997PTC100685, U41667KA1994PTC104110, U36240MH2012PTC125756, U10578RJ2006PTC147813, U98736TG2000PTC157129. Other relevant matches may appear below exact results.
* Manthn Logstics and Logistics Manthan → relevant Manthan Logistics matches.
* Everline Foods Pvt Ltd → Quillon Agro India Private Limited, U91543WB1991PTC100411, with former-name explanation.
* Lotusfield Healthcare Pvt Ltd, Kaveriya Trading Pvt Ltd → derive all expected CINs directly from source.
* U63241UP2023PTC100001 → if not an exact source CIN, original CIN should be a labelled approximate candidate, not an exact identity claim.
* zzzzxyz → useful no-results state; 10,000-character paste → no freeze or crash.

Benchmark with reproducible seeded typo cases; separate tuning and final test queries where practical. For ambiguous names, consider all associated CINs relevant. Measure exact CIN accuracy, full-name and former-name group recall, duplicate recall, filter correctness, typo Hit@1/3/5, MRR, precision where independently labelled, negative-query false matches, median/p95 search time and bundle size. Document device/environment and methodology. Targets: 600/600 exact CIN, 100% exact current/former-name recall, duplicate preservation and filter correctness; ≥95% typo group Hit@5, p95 <50ms on a typical laptop, Lighthouse performance/accessibility ≥95 if available. These are targets only; report real values and misses, not fabricated scores. Do not tune solely to a few demo examples.
Run Playwright on actual application at 1440×900, 1280×800, 768×1024, 390×844 and 320×568 where practical. Verify searching, old names, duplicate records, combined filters, empty/error states, input limits, copy, pagination, keyboard, no horizontal overflow, console and network health. Run axe-core and Lighthouse where available. Save actual screenshots under docs/screenshots/ if useful. Use a production preview as well as development server. If browser tools are unavailable, report what was and was not executed.
Actively challenge your initial implementation. Find real reproducible defects, show observed versus expected, add a failing regression test where possible, fix narrowly, rerun tests and document evidence. Do not invent errors or stage mistakes for the video. Record actual AI steering decisions, rejected alternatives and limitations; ask me to review important trade-offs. Optional: let Codex perform a separate review after a clean checkpoint; avoid concurrent edits.
8. Documentation and commands
Provide scripts that actually work: npm run dev, npm run lint, npm run typecheck, npm run test, npm run test:e2e, npm run evaluate, npm run build, npm run preview and a dataset audit command. Ensure test commands terminate in CI. Record exact command outputs and failures.
Create a concise README with problem, features, screenshots (actual), architecture/data flow, algorithm explanation, setup, test commands, benchmark summary, deployment and limitations. Keep documentation in Markdown, with a Mermaid diagram if useful. Add docs/ARCHITECTURE.md, DESIGN_SPEC.md, DECISIONS.md, DATASET_ANALYSIS.md, REQUIREMENTS.md (traceability), SEARCH_EVALUATION.md, TEST_RESULTS.md, KNOWN_LIMITATIONS.md, and AI_STEERING.md (actual decision log). Consolidate redundant documents if it improves readability. Add GitHub Actions to install via npm ci, audit, lint, typecheck, test and build; include browser checks if practical. Do not hide failing CI or skip required tests to claim readiness.
9. GitHub publishing
Inspect the authenticated GitHub account and git remote -v; confirm the owner and destination with me before creating a public repo or pushing. Prefer the existing intended repository if present. Otherwise create a public filesure-company-search repo using connected GitHub tools or authenticated gh CLI. Never overwrite unrelated work or force-push. Commit meaningful changes in reviewable checkpoints, and include all source, tests, lockfile, original fictional CSV, docs, CI config and genuine AI chat exports. Review staged files for secrets, .env, tokens, private paths/artifacts, unrelated personal information, node_modules and generated build outputs. Do not publish credentials. If a chat contains secrets/private data, flag the conflict before publishing rather than silently modifying a transcript or exposing secrets. Never invent chat history. Ask for authorization before public release; if account access is unavailable, provide exact manual steps and report it as pending. Verify the actual remote, default branch and commit SHA, and anonymous accessibility of the public repo.
10. Vercel deployment
Use connected Vercel tools or authenticated Vercel CLI/GitHub integration if available. Confirm correct account, project and free-plan eligibility, then ask me before creating a public production deployment. Configure a Vite static app: install npm ci, build npm run build, output dist, production branch main where applicable, no required environment variables, no authentication. Keep routing and base paths compatible with the actual host. Do not enable paid services or deployment protection on the public submission URL. If Vercel cannot be used, propose GitHub Pages or another free host as fallback and verify base paths.
After deploying, verify the actual public HTTPS URL without relying on a signed-in session. Check root page, refresh, CSV asset loading, exact CIN, old-name search, typo search, duplicate names, filters and mobile layout. Inspect deployment/build status and verify deployment corresponds to the intended commit. Never fabricate URLs or claim a deploy succeeded without evidence. If blocked by login or permissions, state that explicitly and provide steps to finish.
11. Mandatory submission materials and AI transparency
FileSure needs four items: a public live page link, public GitHub repository link, full unedited AI conversations, and my own 5–10-minute video with screen, face and voice. The AI chats and video are mandatory for review.
Create ai-chats/README.md with instructions for me to export every genuine conversation (Claude Code, ChatGPT, Cursor, Codex, Antigravity, Figma or other AI tools actually used) through native export or appropriate chat-export tooling into .md files, preserving my full messages and assistant responses in their original order. Use share links for ChatGPT/Claude.ai where applicable, up to 10 as the form requests. Check actual exports are readable and contain full user messages. Do not have AI reconstruct, summarize or rewrite chat history as a substitute. The engineering decision log is supplementary only. Flag any missing chat exports. Do not write a video script; I will explain the actual implementation in my own words. Do not upload a video or submit the form for me. I will verify public access to every link and personally submit once.
12. Execution sequence and final report
Suggested time budget: 15 min inspection/data; 15 min design; 65 min search and UI implementation; 35 min testing and genuine fixes; 20 min browser verification and documentation; 15 min release and 15 min manual submission preparation. Adjust based on actual progress, reserving time for exporting chats and recording my video. If limited, finish core features, real tests and public deployment first; Figma polish and optional extras are not blockers.
At completion return a concise release report with: actual working features; files changed; architecture; verified dataset hash/counts; actual test results and benchmark values; genuine bugs found/fixed with evidence; remaining limitations and blockers; local run commands; verified Figma link if created; actual public GitHub link/commit if published; actual live Vercel link if deployed; missing chat exports and manual submission steps. Separate done, failed, not run and pending. Do not make up evidence.
BEGIN NOW: inspect my workspace, the supplied CSV and integration capabilities. Present a short plan and proceed to implement the actual application. Do not return only a proposal, mockup or source snippets. Use the real project files, run the application and verify it.
company_number
name
old_name
state
incorporated
status
paid_up_capital_inr
1	
U63241UP2023PTC100000
Chandika Textiles Private Limited
Uttar Pradesh
2023-07-22
Strike Off
14200000
2	
U26441RJ1988PLC100137
Bluepeak Infra India Limited
Rajasthan
1988-03-18
Active
1500000
3	
U63583TN2003PTC100274
Kaveriya Trading India Private Limited
Tamil Nadu
2003-11-25
Strike Off
10200000
4	
U91543WB1991PTC100411
Quillon Agro India Private Limited
Everline Foods Pvt Ltd
West Bengal
1991-10-04
Active
47400000
5	
U77625KA1992PTC100548
Parvatiya Trading Private Limited
Karnataka
1992-08-08
Active
46700000
6	
U16488TG1997PTC100685
Manthan Logistics Private Limited
Harbourly Electricals Private Limited
Telangana
1997-10-23
Active
42900000
7	
U17981RJ2009PTC100822
Sahyadriya Healthcare Private Limited
Rajasthan
2009-04-28
Amalgamated
34000000
8	
U20696TG2013PTC100959
Sahyadriya Logistics India Private Limited
Telangana
2013-04-03
Strike Off
41500000
9	
U15116WB1993PTC101096
Bluepeak Trading Private Limited
West Bengal
1993-10-15
Amalgamated
8300000
10	
U61825MH1991PTC101233
Bluepeak Chemicals Private Limited
Maharashtra
1991-09-28
Active
38800000
11	
U34950MH2019PTC101370
Kaveriya Trading Private Limited
Maharashtra
2019-05-11
Strike Off
8500000
12	
U33447KL1989PTC101507
Bluepeak Software India Private Limited
Kerala
1989-04-20
Active
44600000
13	
U43191KA2020PTC101644
Zephyrus Logistics Private Limited
Karnataka
2020-02-09
Strike Off
14600000
14	
U39395MH1999PTC101781
Chandika Textiles India Private Limited
Maharashtra
1999-12-16
Active
10700000
15	
U87474KA2021PLC101918
Manthan Steels India Limited
Karnataka
2021-12-24
Under Liquidation
33700000
16	
U80156RJ2000PTC102055
Yashodeep Agro Private Limited
Rajasthan
2000-10-02
Active
4900000
17	
U55876TG1990PTC102192
Kaveriya Chemicals Private Limited
Telangana
1990-05-19
Amalgamated
12500000
18	
U95885KL2008PTC102329
Yashodeep Chemicals Private Limited
Kerala
2008-12-21
Amalgamated
42300000
In light of the foregoing, could you please direct me to the appropriate place in Claude code and Codex to complete the front-end work for the Figma plugin? The next step is to analyse and prepare the provided dataset. Use algorithms, source codes, and a full-stack project to plan, build, and implement the system's architecture and full working project. 

Your take-home project for FileSure is to build a company search page over a list of 600 made-up Indian companies. The deadline to submit everything is Tuesday, 29 December at 11:59 pm IST. from the given dataset


You can start by grabbing the dataset directly from the page using the Download the company list (CSV) button.

What Your App Needs to Do
Because people rarely type a company's exact registered name, your search page needs to handle messy inputs and help CAs, lawyers, and business owners find the right record quickly:

Forgiving search: Find companies by their current name, old name, or company number (CIN)—even if the user makes a spelling mistake.
Disambiguation: Show enough metadata on each result so a user can easily tell two similar or "near-twin" companies apart.
Filtering: Allow users to filter results by state and status.
Edge cases & empty states: Clearly communicate when nothing matches and suggest what to try next. Also make sure the UI handles empty, wrong, or very long inputs gracefully.
Responsive design: Make it look clean, intuitive (no instructions needed), and work well on both mobile and laptop screens—as if it were going live on  tomorrow.
What You Need to Submit
Once built, deploy it to a free host (like Vercel, Netlify, or GitHub Pages) and submit all four items via the  tab:

Live page link: Publicly accessible with no sign-in required.
GitHub repository: Public link with all your code pushed.
Full AI chats: Unedited transcripts of every AI conversation you had for this task, saved as Markdown (.md) files inside an ai-chats folder in your repo (plus share links if you used Claude.ai or ChatGPT). Note: PDFs, screenshots, or AI-rewritten summaries are not accepted.
Demo video (5–10 mins): Screen share with your camera on, walking through what you built, how the parts connect, the decisions you made, how you steered the AI, and a real example of something the AI got wrong and how you fixed it. (Do not read from a script.)Plan the search architecture and fuzzy-matching approach

Design the UI layout and edge-case states
How It's Graded
AI steering: 35 points
System architecture: 20 points
Functionality: 20 points
Presentation: 15 points
Design: 10 points
The best way to communicate

Updated page
repository on the Git platform
Chats powered by AI.      provide prompts for cursor and antigravity
FileSure – Complete AI-Assisted Development Plan
For this project, I recommend using Cursor as your primary development environment, Claude Code as the software developer, Codex as the independent code reviewer, Figma for frontend design, and Google Antigravity for browser testing and UI refinement.

All the tools should work on the same Git repository, but they should not modify the same files simultaneously.

The objective is to build a complete, deployable company search application, not just a frontend prototype.

1. Verified dataset analysis
I inspected your newly uploaded companies(1).csv directly.

Company records
600
Unique registered names
424
Records with former names
90
Unique company numbers
600
Repeated-name groups
132
Records sharing registered names
308
States and territories
10
Original CSV size
61.1 KB
Dataset field

Type

Search purpose

company_number

String

Unique company identifier

name

String

Registered name search

old_name

Nullable string

Previous name search

state

String

Geographic filtering

incorporated

Date

Company identification

status

String

Status filtering

paid_up_capital_inr

Integer

Financial metadata

0
90
180
270
360
Active
Amalgamated
Strike Off
Under Liquidation
Active: Companies 339
Amalgamated: Companies 91
Strike Off: Companies 85
Under Liquidation: Companies 85
Important discovery: 308 of the 600 records share their registered names with other companies. Therefore, the search engine must preserve every individual company and use the CIN as its unique identifier.

The system must also retain original company information without inventing directors, addresses, financial records or other MCA information that is not present in the CSV.

2. Complete system architecture

Complete application architecture with separated presentation, search, data and verification layers.
Layer

Technology

Design

Figma MCP

Frontend

React, TypeScript, Vite

Styling

Tailwind CSS or modular CSS

Components

Lucide React, accessible native components

Data processing

Papa Parse and schema validation

Fuzzy search

Fuse.js

String similarity

Damerau–Levenshtein distance

Ranking

Custom deterministic scoring

Storage

Original CSV and in-memory search index

Unit testing

Vitest

Browser testing

Playwright

Accessibility testing

axe-core

Performance testing

Lighthouse

CI/CD

GitHub Actions

Hosting

Vercel

Although you requested a full-stack project, I recommend implementing all application layers without a separate backend server. A 61 KB dataset does not justify PostgreSQL, Supabase, FastAPI or an external AI API. This is a deliberate architectural decision that you can defend during your interview.

3. Which AI tool to use and where
「食べログ」「価格.com」運営のカカクコム、全エンジニア約500人にAIコードエディタ「Cursor」を導入──開発生産性向上とAIネイティブ組織へ | Ledge.ai
Cursor — Main workspace

Open your project folder, manage Git, install extensions and coordinate development.

Download Cursor

Claude Hackathon x UVicHacks: Build with Claude. Compete for $1,500 in Anthropic API credits. One day to make something that matters. - Devpost
Claude Code — Primary implementation

Dataset preparation, architecture, algorithms, source code and frontend development.

Claude Code installation
Codex by OpenAI - A command center for working with agents | ProductCool
Codex — Independent engineering review

Detect ranking errors, check functionality, improve tests and verify production readiness.

Codex IDE extension
Figma Logo & Brand Usage Guidelines | Figma
Figma — UI/UX design

Design system, responsive screens, reusable components and frontend handoff.

Figma MCP setup
What key features does Google Antigravity offer?
Google Antigravity — Browser verification

Test the real application, inspect screenshots, identify visual issues and refine responsive layouts.

Google Antigravity

4. Set up your Windows project workspace
Open PowerShell and run:

New-Item -ItemType Directory -Force "D:\FileSure-Company-Search"
Set-Location "D:\FileSure-Company-Search"

New-Item -ItemType Directory -Force ".\public\data"
New-Item -ItemType Directory -Force ".\ai-chats"
New-Item -ItemType Directory -Force ".\docs"

Invoke-WebRequest -UseBasicParsing `
  -Uri "https://careers.filesure.in/public/data/companies.csv" `
  -OutFile ".\public\data\companies.csv"

git init
git branch -M main

cursor .

Verify the dataset:

(Import-Csv ".\public\data\companies.csv").Count

Get-FileHash ".\public\data\companies.csv" -Algorithm SHA256

The expected record count is 600. The SHA-256 of your uploaded copy is:

fad7d590ec092e0fd3c67a2cd499b39f7e7a84906cfc5357fde6277b1a572e09
If the downloaded file has a different hash, investigate the difference before replacing the original dataset.

5. Connect Figma with Cursor, Claude Code and Codex
A. Cursor Figma plugin
Open Cursor's command palette using Ctrl + Shift + P, search for Open Chat, and enter:

/add-plugin figma
Install the plugin, then navigate to Cursor Settings → Tools & MCP → Figma → Connect and authorize access.

If plugin installation is unavailable, the manual MCP configuration is:

{
  "mcpServers": {
    "figma": {
      "url": "https://mcp.figma.com/mcp"
    }
  }
}

B. Claude Code inside Cursor
Open Extensions using Ctrl + Shift + X, search for Claude Code by Anthropic, install it and sign in.

If you also have the standalone Claude Code CLI installed, use Cursor's integrated terminal:

claude plugin install figma@claude-plugins-official

Restart Claude Code after installation. Alternatively, register the remote MCP server directly:

claude mcp add --transport http figma https://mcp.figma.com/mcp

C. Codex inside Cursor
Install the Codex IDE extension, open its sidebar and authenticate your account.

If the Codex CLI is installed, register Figma using:

codex mcp add figma --url https://mcp.figma.com/mcp

Figma also provides a dedicated plugin in the Codex application. The editor, Claude Code and Codex may require separate MCP configuration and authorization. 

Developer Docs
+2

Once connected, you can copy the link to an individual Figma frame and paste it into your coding agent's conversation. The agent can then inspect that design and implement it in your frontend.

Official guide: Figma remote MCP installation.

6. Prompt 1 — Figma frontend design
Where to paste: Cursor Agent chat after connecting the Figma plugin.

Use this prompt before implementing the frontend. It establishes the design language for the entire application.


Act as a principal product designer, senior UX researcher and enterprise UI/UX architect.

PROJECT:
FileSure – Intelligent Company Search

OBJECTIVE:
Design a production-quality company search application for Indian chartered accountants, lawyers, compliance professionals and business owners.

This is a real take-home assessment for FileSure. The design should feel like a professional feature that could be integrated into filesure.in tomorrow.

Use the connected Figma MCP server and its available design tools. Follow the Figma plugin's design skills and inspect existing design context before creating components.

REFERENCE:
https://www.filesure.in/

DATASET:
public/data/companies.csv

The dataset contains:
- 600 fictional companies
- 600 unique CINs
- 424 unique registered names
- 90 records with previous company names
- 132 repeated-name groups
- 10 states and territories
- 4 company statuses

Inspect the actual CSV before creating realistic examples.

DESIGN DIRECTION:
- Premium enterprise SaaS application
- Professional financial and legal technology aesthetic
- Minimal, modern, trustworthy and accessible
- Clear visual hierarchy
- Inter or equivalent readable typography
- Consistent spacing and alignment
- Restrained navy, white, slate and blue palette
- Subtle borders and purposeful shadows
- Accessible status colours with text labels
- No unnecessary gradients, animations or decorative dashboards

CREATE A FIGMA DESIGN SYSTEM:
1. Colour variables
2. Typography scale
3. Spacing tokens
4. Border-radius tokens
5. Responsive grid
6. Button components
7. Search input components
8. Filter components
9. Status indicators
10. Company result cards
11. Company details component
12. Pagination components
13. Empty and error state components

CREATE DESKTOP AND MOBILE FRAMES:
- Desktop: 1440px
- Laptop: 1280px
- Tablet: 768px
- Mobile: 390px
- Small mobile: 320px

DESIGN ALL APPLICATION STATES:

A. Initial search
- Clear headline: Find the right company.
- Search by company name, previous name or CIN.
- Search examples from actual dataset.
- State and status filters.
- Option to browse all 600 companies.

B. Search results
- Registered company name.
- CIN with copy action.
- Previous company name when available.
- State.
- Incorporation date.
- Company status.
- Paid-up capital in Indian currency format.
- Match explanation.
- Search result count.

C. Duplicate registered names
Show multiple companies with the same registered name.
Make their CIN, state, incorporation date and status immediately distinguishable.

D. Misspelled search
Show relevant approximate matches.
Clearly explain that spelling similarity is involved.
Provide an appropriate spelling suggestion when justified.

E. Previous-name search
Display the current registered name prominently.
Display the former name and explain why it matched.

F. No results
Provide helpful actions:
- Check spelling.
- Try a shorter name.
- Search using CIN.
- Clear filters.

G. Additional states
- Empty query.
- Filters without a search query.
- Excessively long input.
- Dataset loading.
- Dataset loading failure.
- Company details.
- Keyboard focus.
- Mobile filter expansion.

Use actual CSV records for all displayed company information.
Never fabricate company data.

Use Auto Layout, reusable components, variables and component variants where supported.

Create an implementation-ready design with consistent component names.

DELIVERABLES:
- Native editable Figma frames, if MCP write access permits.
- Figma frame links.
- Design tokens.
- Component specifications.
- Responsive behaviour specifications.
- Accessibility requirements.
- docs/DESIGN_SPEC.md.

If Figma write access is unavailable, produce a detailed local design specification and continue without blocking the project.

Do not implement unrelated features, authentication, dashboards or payment systems.
Proposed frontend visual direction
Companyinfo.de | Unternehmensauskunft online: Unternehmen und Firmendaten finden | Company.info - Companyinfo
Desktop design inspiration

Search-focused interface with readable company information.
Custom interactive maps for your business - Mapplic
Mobile design inspiration

Stacked cards, accessible controls and concise metadata.
These are visual references, not completed FileSure designs. The Figma agent should create the actual interface using the dataset.

7. Prompt 2 — Ultimate master prompt for Cursor / Claude Code
Where to paste: Claude Code panel inside Cursor.

This is the main implementation prompt. It covers dataset engineering, algorithms, source code, architecture, frontend, testing and deployment.


You are acting as a principal software architect, senior full-stack engineer, search relevance engineer, data engineer, UI/UX developer, QA automation engineer and DevOps engineer.

Your task is to PLAN, BUILD, IMPLEMENT, TEST and prepare for deployment a complete production-quality application for the FileSure company search take-home assessment.

Do not stop after providing a plan. Implement the working source code inside the current workspace and verify it using actual tests.

==================================================
1. PROJECT CONTEXT
==================================================

Project name:
FileSure – Intelligent Company Search

Developer:
Karre John Hyde

Workspace:
D:\FileSure-Company-Search

Deadline:
29 December 2026, 11:59 PM IST

Official company:
https://www.filesure.in/

Official dataset:
https://careers.filesure.in/public/data/companies.csv

Local dataset:
public/data/companies.csv

Submission portal:
https://careers.filesure.in/project/send

Target users:
- Chartered accountants
- Lawyers
- Company secretaries
- Compliance professionals
- Business owners

Assessment:
- AI steering: 35 points
- System architecture: 20 points
- Functionality: 20 points
- Presentation: 15 points
- Design: 10 points

Use this grading distribution when prioritizing work.

==================================================
2. NON-NEGOTIABLE REQUIREMENTS
==================================================

Build a fully working application that supports:

- Current registered company name search.
- Former company name search.
- Exact company number search.
- Misspelled company name search.
- Misspelled former name search.
- Carefully constrained approximate CIN search.
- Partial name search.
- Case-insensitive search.
- Legal abbreviation normalization.
- Word-order-independent matching.
- Duplicate-name and near-twin disambiguation.
- State filtering.
- Status filtering.
- Combined filters.
- Meaningful no-result suggestions.
- Empty search handling.
- Very long input handling.
- Responsive desktop and mobile layouts.
- Keyboard accessibility.
- Public static deployment.

Use the actual FileSure CSV exclusively.

Do not fabricate records.
Do not remove companies with identical names.
Do not alter original CINs.
Do not generate artificial test results.
Do not introduce paid APIs.
Do not add unnecessary authentication.
Do not scrape real MCA documents.
Do not submit the FileSure application automatically.

==================================================
3. INITIAL WORKSPACE INSPECTION
==================================================

Before implementation:

- Inspect all existing project files.
- Check Git status.
- Check Node.js, npm and Git availability.
- Inspect the installed package versions.
- Locate the actual company dataset.
- Check whether Figma MCP is connected.
- Check whether a Figma design specification exists.
- Preserve existing valid work.
- Avoid destructive commands.
- Work only within the project workspace.

If the dataset is missing, download it from the official URL.

Use a reproducible package-lock.json.

Use a currently supported Node.js LTS version compatible with all dependencies.

Create an AGENTS.md file documenting shared engineering rules for Claude Code, Codex, Cursor and Antigravity.

==================================================
4. DATASET ENGINEERING AND VALIDATION
==================================================

Inspect and validate the CSV using a robust parser such as Papa Parse.

Actual source columns:

company_number
name
old_name
state
incorporated
status
paid_up_capital_inr

Expected observations from the supplied CSV:

- 600 records
- 600 unique CINs
- 424 unique registered names
- 90 non-empty old_name values
- 510 empty old_name values
- 132 repeated-name groups
- 308 records belonging to repeated-name groups
- 10 distinct states
- 4 distinct statuses

Status counts:
Active: 339
Amalgamated: 91
Strike Off: 85
Under Liquidation: 85

Verify these figures independently.

Validate:
- Required fields.
- Unique CIN values.
- Company number format.
- ISO incorporation dates.
- Non-negative integer paid-up capital.
- Valid state and status values.
- Empty previous names.
- Unexpected CSV columns.
- Malformed CSV rows.
- UTF-8 encoding.
- Whitespace inconsistencies.

Preserve every original record.

Never silently drop invalid rows.
Report discrepancies clearly.

Create:
scripts/audit-dataset.mjs
src/data/loadCompanies.ts
src/data/validateCompanies.ts
src/types/company.ts
docs/DATASET_ANALYSIS.md

Generate a machine-readable dataset audit report with source hash, record counts, duplicate-name groups and validation results.

==================================================
5. SYSTEM ARCHITECTURE
==================================================

Use a modular layered architecture.

Recommended stack:
- React
- TypeScript
- Vite
- Tailwind CSS or maintainable modular CSS
- Papa Parse
- Fuse.js
- Lucide React
- Vitest
- Playwright
- axe-core
- ESLint
- GitHub Actions

Use client-side search because the dataset is approximately 61 KB.

Do not introduce a database or backend service unless a demonstrated requirement makes it necessary.

Separate:
1. Presentation layer.
2. Application state.
3. Search service.
4. Data validation and loading.
5. Search indexing.
6. Matching and ranking.
7. Testing and evaluation.

The search engine must not depend on React.

Expose a typed search interface conceptually equivalent to:

searchCompanies({
  query,
  state,
  status,
  page,
  pageSize,
  sort
})

Return:
- Matched companies.
- Match types.
- Matched field.
- Relevant matching name.
- Total results.
- Pagination information.
- Search suggestions.
- Input validation information.
- Measured search time when benchmarking.

Keep internal ranking scores separate from public confidence claims.

==================================================
6. INTELLIGENT SEARCH ALGORITHMS
==================================================

Implement a hybrid search engine combining:

A. Exact matching
B. Normalized matching
C. Prefix matching
D. Substring matching
E. Token matching
F. Fuse.js fuzzy matching
G. Damerau-Levenshtein-style edit distance
H. Deterministic relevance ranking

Create independent normalization functions.

NAME NORMALIZATION:

- Unicode normalization.
- Case folding.
- Trim leading and trailing spaces.
- Collapse multiple spaces.
- Normalize punctuation.
- Normalize common legal abbreviations.

Examples:
Pvt. Ltd. -> Private Limited
Pvt Ltd -> Private Limited
Ltd. -> Limited

Maintain both:
1. Full normalized legal name.
2. Core searchable name excluding terminal legal suffixes.

Never remove meaningful words such as India, Healthcare, Trading or Logistics.

Do not automatically treat different legal company types as identical exact matches.

CIN NORMALIZATION:

- Convert to uppercase.
- Remove whitespace.
- Normalize user-entered separators where appropriate.
- Preserve original displayed company number.

EXACT MATCH PRIORITIES:

1. Exact CIN.
2. Exact registered name.
3. Exact previous name.
4. Equivalent normalized full name.
5. Core-name equivalence.
6. All meaningful tokens match.
7. Prefix match.
8. Substring match.
9. Fuzzy registered-name match.
10. Fuzzy previous-name match.
11. Approximate CIN match.

Evaluate and tune ranking priorities using actual test queries.

For an exact CIN query, return the exact company as the primary result.

Do not show unrelated fuzzy companies when an exact CIN uniquely identifies a record.

For duplicate registered names, preserve every matching CIN.

For former-name matches, display the current company name and explain the old-name match.

FUSE.JS:

Build a reusable search index over:
- Normalized registered names.
- Normalized previous names.
- Significant name tokens.

Use conservative fuzzy matching settings.

Do not blindly accept Fuse.js default thresholds.
Tune thresholds through evaluation.
Prevent single-character and generic legal-suffix queries from returning misleading fuzzy matches.

EDIT DISTANCE:

Support:
- Missing characters.
- Extra characters.
- Character substitutions.
- Adjacent character transpositions.

If using the optimal string alignment algorithm rather than unrestricted Damerau-Levenshtein, document the distinction accurately.

For approximate CIN search:
- Require a sufficiently complete CIN-like query.
- Prefer at most one character edit initially.
- Do not silently correct a legal identifier.
- Label approximate CIN results explicitly.
- Never present an approximate CIN as an exact result.

TOKEN MATCHING:

Handle:
Manthan Logistics
Logistics Manthan
MANTHAN LOGISTICS PVT LTD
Manthan-Logistics

Use meaningful token coverage to reduce unrelated matches.

RANKING:

Use a deterministic scoring system with match-type precedence.

Combine relevance evidence without counting the same evidence repeatedly.

Break equal-score ties deterministically using stable secondary criteria and CIN.

Do not automatically prioritize Active companies over inactive companies when relevance is otherwise more important.

FILTERS:

Apply state and status using exact source values.

State AND status AND query constraints must be respected.

Never allow fuzzy fallback to bypass selected filters.

PAGINATION:

Rank and filter the complete candidate set before pagination.

Reset the current page when query or filters change.

DEDUPLICATION:

Only deduplicate candidates by company_number.
Never deduplicate by registered name.

SEARCH EXPLANATIONS:

- Exact company number.
- Registered name matches.
- Previous name matches.
- Partial name match.
- Similar spelling.
- Similar company number.

Spelling suggestions must be supported by actual dataset candidates.

Do not display internal ranking scores as percentages of legal-identity certainty.

==================================================
7. FRONTEND IMPLEMENTATION
==================================================

Inspect the connected Figma MCP design and docs/DESIGN_SPEC.md.

If an actual Figma frame URL exists, retrieve its design context, component hierarchy, assets and relevant styling information.

Translate the design into reusable React components.

Do not use a screenshot as the functioning webpage.

Do not hardcode search results.

Build a professional enterprise search experience.

Design requirements:
- White and subtle slate background.
- Professional navy and blue primary colours.
- Readable typography.
- Consistent spacing.
- Responsive layout.
- Restrained status badges.
- Strong visual hierarchy.
- Accessible contrast.
- Visible keyboard focus.
- Clear loading and interaction states.

Required components:

Header
SearchBar
SearchFilters
SearchExamples
ResultSummary
SearchResults
CompanyCard
CompanyDetails
MatchExplanation
StatusIndicator
EmptyState
ErrorState
Pagination
Footer

Each company result must display:
- Registered name.
- CIN.
- Former name when available.
- State.
- Incorporation date.
- Status.
- Paid-up capital.

Use en-IN number formatting and INR currency formatting.

Display both concise capital formatting and an accessible exact amount where appropriate.

Provide a working copy-CIN action.

If clipboard access is unavailable, handle it gracefully.

Make company details accessible through a working expansion or details panel.

Ensure that long names and CINs do not overflow.

Implement responsive filters that remain visible or easily accessible on mobile.

Avoid unnecessary navigation links and buttons that do not work.

If using search-result highlighting, render it safely as React text nodes. Never use untrusted HTML.

==================================================
8. EDGE CASES AND ERROR HANDLING
==================================================

Implement and test:

- Empty query.
- Whitespace-only query.
- State-only filter.
- Status-only filter.
- Combined filters.
- No-result query.
- Typographical errors.
- Duplicate names.
- Old name equals another company's current name.
- Very short query.
- Generic terms.
- Legal suffix only.
- Very long query.
- Special characters.
- Unicode input.
- HTML-like and script-like text.
- Missing dataset.
- Malformed dataset.
- Network fetch failure.
- Clipboard failure.

For very long input, use a documented maximum supported query length such as 200 characters.

Do not run expensive fuzzy calculations on excessively long input.

Explain the input limitation clearly.

For no results:
- Preserve the user's query.
- Suggest checking spelling.
- Suggest shorter terms.
- Offer clear filters.
- Suggest searching by CIN.
- Provide spelling suggestions only when supported by the dataset.

==================================================
9. PERFORMANCE AND SECURITY
==================================================

Build the search index once after validated data loading.

Avoid rebuilding the entire index on every keystroke.

Use memoization where beneficial.

Use a short debounce if benchmarks demonstrate a need.

Keep all interactions responsive.

Avoid premature use of Web Workers for a 600-record dataset.

Avoid unnecessary dependencies and large assets.

Prevent unsafe HTML rendering.

Do not store API keys or secrets.

Use only the fictional supplied dataset.

Document actual bundle size and search performance.

==================================================
10. REQUIRED AUTOMATED TESTS
==================================================

Create comprehensive Vitest unit and integration tests.

Dataset tests:
- All 600 records loaded.
- All 600 CINs unique.
- Source fields preserved.
- Expected state/status distribution.
- Former names retained.

Search tests:
- All 600 exact CINs.
- Every registered name.
- Every non-empty previous name.
- Uppercase and lowercase variants.
- Abbreviation handling.
- Word-order variation.
- Missing-character typos.
- Extra-character typos.
- Substitution typos.
- Character transpositions.
- Partial names.
- Duplicate registered names.
- Near-twin companies.
- Approximate CIN behaviour.
- Generic and nonsense queries.
- No-result queries.

Use actual examples including:

U63241UP2023PTC100000
Chandika Textiles Private Limited
Chandika Textils
Manthan Logistics Private Limited
Manthn Logstics
Logistics Manthan
Everline Foods Pvt Ltd
Lotusfield Healthcare Pvt Ltd
Kaveriya Trading Private Limited

Manthan Logistics Private Limited has five exact-name records in the uploaded CSV.

Ensure all five are retained.

Everline Foods Pvt Ltd should retrieve its associated current registered company, Quillon Agro India Private Limited.

Use the source CSV to verify expected CINs before writing assertions.

Filter tests:
- Every state.
- Every status.
- Every state/status combination.
- Search plus filters.
- Filter reset.
- Empty result after filtering.

Do not write tests that simply reproduce the search implementation's own logic as expected answers.

==================================================
11. SEARCH QUALITY EVALUATION
==================================================

Create:
scripts/evaluate-search.ts

Build an evaluation dataset using actual company records and reproducible synthetic typo generation.

Use a fixed random seed.

Separate threshold-tuning queries from final evaluation queries where practical.

Measure:
- Exact CIN retrieval accuracy.
- Exact registered-name recall.
- Previous-name recall.
- Typo Hit@1.
- Typo Hit@3.
- Typo Hit@5.
- Mean reciprocal rank.
- Precision@5 where relevance labels exist.
- False-positive behaviour.
- Duplicate-name recall.
- Filter correctness.
- Median search latency.
- p95 search latency.

Treat ambiguous-name queries correctly:
All relevant company records must be recognized as relevant, not just one arbitrarily selected CIN.

Acceptance targets:
- Exact CIN retrieval: 600/600.
- Exact registered-name recall: 100%.
- Previous-name recall: 100%.
- Duplicate-name preservation: 100%.
- State/status filter correctness: 100%.
- Synthetic typo group Hit@5: target 95% or above.
- Typical laptop p95 search latency: target below 50ms.

These are targets, not achieved results.

Never fabricate a metric.

If a target is missed, report the actual result and remaining limitations.

==================================================
12. BROWSER AND ACCESSIBILITY TESTING
==================================================

Use Playwright to test the actual running application.

Test viewports:
- 1440x900
- 1280x800
- 768x1024
- 390x844
- 320x568

Verify:
- Search input works.
- Results update.
- Filters work.
- Clear/reset controls work.
- Company details work.
- Copy CIN works where supported.
- Pagination works.
- Former names are visible.
- Duplicate names are distinguishable.
- No-result message is useful.
- Long input is handled.
- Keyboard navigation works.
- There is no horizontal overflow.
- No unexpected console errors.
- No failed required network requests.

Run accessibility checks using axe-core.

Run Lighthouse when available.

Save actual test and benchmark evidence.

Do not claim that browser tests or Lighthouse passed unless they were actually executed.

==================================================
13. REQUIRED PROJECT STRUCTURE
==================================================

public/
  data/
    companies.csv

src/
  components/
  data/
  search/
    normalize.ts
    editDistance.ts
    exactSearch.ts
    fuzzySearch.ts
    ranking.ts
    filters.ts
    searchEngine.ts
  hooks/
  types/
  utils/
  App.tsx
  main.tsx
  index.css

scripts/
  audit-dataset.mjs
  evaluate-search.ts

tests/
e2e/

docs/
  ARCHITECTURE.md
  DATASET_ANALYSIS.md
  DESIGN_SPEC.md
  DECISIONS.md
  SEARCH_EVALUATION.md
  TEST_RESULTS.md
  KNOWN_LIMITATIONS.md
  AI_STEERING.md

ai-chats/
  README.md

.github/
  workflows/
    ci.yml

AGENTS.md
README.md
package.json
package-lock.json
vite.config.ts
tsconfig.json
vercel.json
.gitignore

Adapt this structure only when a simpler equivalent is better.

==================================================
14. DOCUMENTATION AND AI TRANSPARENCY
==================================================

Document:
- Architecture.
- Data flow.
- Search algorithms.
- Ranking rules.
- Design decisions.
- Rejected alternatives.
- Data validation results.
- Test results.
- Known limitations.
- Local setup.
- Production deployment.

AI_STEERING.md may contain a truthful engineering decision log.

However, it is NOT a replacement for the full AI conversation transcripts.

Never manufacture AI mistakes, prompts, corrections or chat transcripts.

Do not write a scripted interview video for the developer.

Create ai-chats/README.md explaining that the developer must export the actual unedited conversations into Markdown files.

==================================================
15. CI/CD AND DEPLOYMENT
==================================================

Configure npm scripts for:

npm run dev
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run evaluate
npm run build
npm run preview

Ensure commands match the actual installed tools.

Configure GitHub Actions to:
- Install dependencies reproducibly.
- Validate the dataset.
- Run linting.
- Run type checking.
- Run unit tests.
- Run production build.

Configure Vercel for static Vite hosting.

Output directory: dist

No required production secrets.
No authentication requirement.
No paid runtime infrastructure.

If authenticated GitHub and Vercel access already exists, show the planned publishing actions and request approval before creating a public repository or production deployment.

Never submit the FileSure application form.

==================================================
16. EXECUTION WORKFLOW
==================================================

Phase 1:
Inspect workspace, dataset and design context.

Phase 2:
Build data validation and search algorithms.

Phase 3:
Implement the frontend.

Phase 4:
Create tests and evaluate ranking.

Phase 5:
Fix discovered issues.

Phase 6:
Run browser and accessibility checks.

Phase 7:
Build production application and documentation.

Phase 8:
Prepare GitHub and Vercel deployment.

Prioritize a working, tested search over optional visual features.

Create incremental Git checkpoints when appropriate.

Do not hide failing tests.

At completion, provide:
- Files created and modified.
- Architecture implemented.
- Working feature list.
- Test counts and actual outcomes.
- Search metrics.
- Known bugs and limitations.
- Actual commands required to run the project.
- Deployment status.
- Remaining manual submission steps.

Start now by inspecting the workspace and actual company dataset. Present the initial implementation plan, then proceed with implementation in reviewable phases.
8. Search algorithm design
This is the intended logic Claude Code should implement.


Interactive edit-distance example
You can use this small demonstration to understand one of the algorithms before your interview.

User input
manthn
Dataset name
manthan
Edit distance
1
Normalized similarity
85.7%

Optimal string alignment distance supporting insertions, deletions, substitutions and adjacent transpositions. Inputs in this demonstration are limited to 14 characters.
The similarity shown above is string similarity, not proof that two company records identify the same legal entity.

9. Prompt 3 — Codex independent code review
Where to paste: Codex sidebar inside Cursor, after Claude Code completes its initial implementation.

Do not ask Codex to rebuild everything. Its primary purpose is to challenge Claude's implementation and identify real issues.


Act as an independent principal software engineer, search relevance specialist, security reviewer, QA engineer and technical interviewer.

Review the existing FileSure Intelligent Company Search project implemented by Claude Code.

Workspace:
D:\FileSure-Company-Search

Read:
- AGENTS.md
- README.md
- docs/
- package.json
- src/
- tests/
- e2e/
- scripts/
- public/data/companies.csv

Do not assume the previous AI implementation is correct.

PHASE 1 — READ-ONLY AUDIT

Inspect the complete application and compare it against FileSure's original requirements.

Review:
- Data integrity.
- Search algorithms.
- TypeScript architecture.
- Fuzzy matching.
- Exact matching.
- Previous-name retrieval.
- CIN handling.
- Ranking.
- State/status filtering.
- Duplicate-name preservation.
- Accessibility.
- Responsive design.
- Error handling.
- Performance.
- Deployment configuration.

Report genuine issues ranked:
P0: Submission-blocking.
P1: Major functional or correctness issue.
P2: Important usability or maintainability issue.
P3: Optional enhancement.

For each issue provide:
- Affected file.
- Reproduction steps.
- Actual behaviour.
- Expected behaviour.
- Root cause.
- Proposed fix.

PHASE 2 — ADVERSARIAL SEARCH TESTING

Independently derive expected search results from the source CSV.

Test all 600 exact CINs.

Test every registered company name.

Test all 90 records containing old names.

Check that 132 repeated-name groups and their 308 records are preserved.

Find cases where:
- Exact matches are ranked below fuzzy matches.
- Old-name matches are omitted.
- Legal suffix normalization changes meaning.
- Duplicate names are removed.
- Similar CINs are incorrectly treated as exact.
- Fuzzy results bypass filters.
- Generic queries return excessive irrelevant results.
- Search ranking is unstable.
- Short queries are overly fuzzy.
- Page changes hide otherwise valid results.
- Empty or long inputs break the application.

Generate independent typo examples using:
- Insertions.
- Deletions.
- Substitutions.
- Adjacent transpositions.
- Word-order changes.
- Punctuation changes.
- Abbreviations.

Use fixed seeds for reproducibility.

Measure actual retrieval quality and false-positive behaviour.

PHASE 3 — RUN EXISTING TESTS

Run the available project commands:
- Dataset audit.
- Lint.
- Type checking.
- Unit tests.
- Search evaluation.
- Browser tests.
- Production build.

Inspect actual command outputs.

Never claim a test passed unless it was executed successfully.

PHASE 4 — IMPLEMENT VERIFIED FIXES

After identifying reproducible issues, implement minimal targeted fixes.

Do not unnecessarily replace the complete application.

Preserve the design system and working features.

For every real bug:
1. Reproduce the original problem.
2. Create a failing regression test where practical.
3. Implement the fix.
4. Run the regression test.
5. Run related tests.
6. Document the actual change.

Never deliberately introduce or manufacture bugs to improve the developer's assessment story.

PHASE 5 — FINAL VERIFICATION

Verify:
- Exact CIN retrieval.
- Registered-name recall.
- Previous-name recall.
- Duplicate-name recall.
- Filter correctness.
- Typos and near-twins.
- Mobile behaviour.
- Accessibility.
- Build output.
- Vercel deployment configuration.

Review all repository changes.

Check that no secrets, API keys, private configuration or unrelated files are included.

Update:
docs/CODE_REVIEW.md
docs/TEST_RESULTS.md
docs/SEARCH_EVALUATION.md
docs/KNOWN_LIMITATIONS.md

Provide a final engineering report containing:
- Genuine issues found.
- Issues fixed.
- Remaining issues.
- Before/after behaviour.
- Test results.
- Measured search metrics.
- Files changed.
- Release readiness recommendation.

Do not invent test evidence or regenerate AI chat transcripts.

Begin with independent workspace inspection and a read-only audit before making changes.
10. Prompt 4 — Google Antigravity development and frontend verification
Where to paste: Google Antigravity's agent conversation after opening the same project folder.

Antigravity supports browser interaction, local application testing, screenshot inspection, console inspection and verification of visual fixes. 

Google Antigravity Docs
+1

Use its browser capabilities to verify the real webpage rather than relying entirely on source code analysis.


Act as an autonomous senior product engineer, frontend specialist, UX auditor, browser automation engineer and production release reviewer.

PROJECT:
FileSure – Intelligent Company Search

WORKSPACE:
D:\FileSure-Company-Search

OFFICIAL DATASET:
https://careers.filesure.in/public/data/companies.csv

LOCAL DATASET:
public/data/companies.csv

REFERENCE WEBSITE:
https://www.filesure.in/

Your goal is to deliver a production-quality, visually polished and fully functional company search application.

If the workspace already contains the Claude Code implementation, preserve the existing architecture and functionality.

If the workspace is empty, use AGENTS.md, the project design specification and the full FileSure requirements to implement the complete application.

Do not create a second competing application or replace working code unnecessarily.

==================================================
1. INITIAL INSPECTION
==================================================

Inspect:
- Git status.
- Existing frontend.
- Search implementation.
- Actual CSV.
- Tests.
- Design specification.
- Figma frame links.
- Deployment configuration.

Run the local development server using the actual package.json commands.

Open the running application using the Antigravity browser agent.

If browser access is unavailable, use existing Playwright tests and clearly report the limitation.

==================================================
2. PROFESSIONAL DESIGN REVIEW
==================================================

Evaluate the application as a real customer would.

Target users:
- Chartered accountants.
- Lawyers.
- Company secretaries.
- Business owners.

Check:
- First-time usability.
- Visual hierarchy.
- Typography.
- Spacing.
- Alignment.
- Colour consistency.
- Search affordance.
- Filter discoverability.
- Company metadata readability.
- Status readability.
- Duplicate company disambiguation.

Compare the actual rendered website with the Figma specification if available.

If Figma MCP access is supported and authorized, retrieve the relevant design context.

Otherwise use the exported design specification and approved screenshots.

Do not claim Figma integration succeeded unless verified.

Improve:
- Search section layout.
- Result card hierarchy.
- Filter interactions.
- Responsive spacing.
- Text wrapping.
- Empty states.
- Error states.
- Keyboard focus.
- Mobile touch targets.

Use a restrained professional visual language.
Avoid decorative gradients, excess animation, irrelevant charts and non-functional controls.

==================================================
3. LIVE BROWSER FUNCTIONAL TESTING
==================================================

Interact with the application in the browser.

Search:
- Manthan Logistics Private Limited
- Manthn Logstics
- Logistics Manthan
- Chandika Textils
- Everline Foods Pvt Ltd
- Lotusfield Healthcare Pvt Ltd
- U63241UP2023PTC100000
- Lowercase CIN
- Partial company name
- An independently selected valid CIN
- An independently generated one-character CIN typo
- Nonsense query
- Empty query
- Very long query

Check expected records using the actual CSV.

Verify that the five companies named Manthan Logistics Private Limited remain distinguishable.

Test:
- Telangana filter.
- Active status filter.
- Combined Telangana and Active.
- Filter clearing.
- Search clearing.
- Pagination.
- Company details.
- Copy CIN.
- Former-name explanations.

Use the browser to inspect actual rendered behaviour.

Do not rely only on code inspection.

==================================================
4. RESPONSIVE BROWSER VERIFICATION
==================================================

Test at:
1440x900
1280x800
768x1024
390x844
320x568

Capture actual screenshots.

Check:
- Horizontal overflow.
- Truncated company names.
- Broken layouts.
- Oversized headers.
- Unreachable controls.
- Hidden filters.
- Small touch targets.
- Status badge wrapping.
- CIN overflow.
- Incorrect result counts.
- Empty-state usability.

Fix genuine UI problems and repeat the browser checks.

Save evidence to:
docs/screenshots/

Suggested screenshots:
desktop-initial.png
desktop-results.png
desktop-duplicate-names.png
desktop-former-name.png
desktop-no-results.png
mobile-initial.png
mobile-results.png
mobile-filters.png
mobile-no-results.png

Only save screenshots of the actual running application.

==================================================
5. ACCESSIBILITY AND PERFORMANCE
==================================================

Check:
- Keyboard-only operation.
- Logical tab order.
- Search field labels.
- Accessible dropdown labels.
- Visible focus indicators.
- Screen reader result announcements.
- Colour contrast.
- Reduced motion support.
- Accessible company details.
- Accessible buttons and status information.

Inspect browser console and network requests.

Check for:
- JavaScript errors.
- Failed dataset loading.
- Missing assets.
- Unexpected network calls.
- Slow interactions.
- Layout shifts.

Use Lighthouse and axe-core when available.

Record actual findings.

==================================================
6. TARGETED REFINEMENT
==================================================

Identify real issues before editing.

For each fix document:
- Original issue.
- Browser evidence.
- Root cause.
- Changed files.
- Verification after the fix.

Do not alter search ranking unless a reproducible correctness issue is identified.

Do not sacrifice search accuracy for cosmetic changes.

Preserve all FileSure requirements.

==================================================
7. FINAL RELEASE VERIFICATION
==================================================

Run:
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run evaluate
npm run build

Use the actual available scripts and report unavailable commands.

Verify production output using the preview server.

Check that the public deployment can work without:
- User authentication.
- API keys.
- External databases.
- Paid services.

If deployment credentials are available, request authorization before publishing.

If a deployed URL is available, test it in the browser.

Verify the dataset loads from that deployment.

Do not submit the FileSure application form.

==================================================
8. DELIVERABLES
==================================================

Produce:
- Polished working source code.
- Actual browser screenshots.
- Responsive verification results.
- Accessibility findings.
- Performance findings.
- Before/after bug evidence.
- Final build status.
- Deployment readiness report.

Update:
docs/BROWSER_VERIFICATION.md
docs/TEST_RESULTS.md
docs/KNOWN_LIMITATIONS.md

Never fabricate screenshots, test results, AI conversations or mistakes.

The developer will export the full AI conversations and independently record the required video.

Begin by inspecting the existing workspace and opening the actual application in the browser.
Official documentation: Antigravity MCP configuration · Antigravity browser testing.

11. Prompt 5 — Final GitHub and Vercel deployment
Where to paste: Cursor or Codex after the final verification.


Act as the final release engineer for FileSure Intelligent Company Search.

Inspect the current repository and verify release readiness.

Before publishing:
- Verify all required application features.
- Run dataset validation.
- Run lint and type checking.
- Run unit and browser tests.
- Run search benchmarks.
- Run the production build.
- Inspect Git status.
- Review .gitignore.
- Check for exposed secrets.
- Check README accuracy.
- Verify documentation and screenshots.

Prepare a public GitHub repository named:
filesure-company-search

Use the current GitHub account only after confirming the correct account and repository destination.

Do not overwrite an unrelated repository.

Push the complete source code after obtaining authorization.

Prepare Vercel deployment:

Framework: Vite
Install command: npm ci
Build command: npm run build
Output directory: dist
Environment variables: none required

Ensure that the deployed application and dataset are accessible without authentication.

Verify the production URL in a browser.

Check direct access, page refresh, search, filtering, mobile layout and dataset loading.

Check the ai-chats directory.

Do not fabricate transcripts if they are missing.

Report which genuine AI chat exports still need to be added manually.

Create a final release report containing:
- Public GitHub URL, if successfully published.
- Live deployment URL, if successfully deployed.
- Commit identifier.
- Dataset verification.
- Test results.
- Search benchmark results.
- Known limitations.
- Remaining manual submission requirements.

Do not claim successful deployment without verifying it.

Do not submit the FileSure form. The developer must verify all links and submit it personally because the form can only be submitted once.
12. Expected application functionality
The final result should provide the following customer experience.

FileSure
Company search

Find the right company.
Search by registered name, former name or CIN.

Manthan Logistics
all
all
5 companies found

Manthan Logistics Private Limited

U16488TG1997PTC100685

Active

State
Telangana

Incorporated
23 Oct 1997

Paid-up capital
₹4.29 Cr

Previously: Harbourly Electricals Private Limited

Manthan Logistics Private Limited

U41667KA1994PTC104110

Active

State
Karnataka

Incorporated
25 Apr 1994

Paid-up capital
₹6.00 L

Manthan Logistics Private Limited

U36240MH2012PTC125756

Amalgamated

State
Maharashtra

Incorporated
07 Jan 2012

Paid-up capital
₹1.29 Cr

Manthan Logistics Private Limited

U10578RJ2006PTC147813

Active

State
Rajasthan

Incorporated
19 Nov 2006

Paid-up capital
₹1.46 Cr

Manthan Logistics Private Limited

U98736TG2000PTC157129

Active

State
Telangana

Incorporated
05 Dec 2000

Paid-up capital
₹3.28 Cr

Previously: Harbourly Trading Pvt Ltd

FileSure · Interactive concept preview
The above is an interactive concept using six verified records from your actual dataset. Try changing the state to Telangana, filtering by status, copying a CIN or opening company details.

It demonstrates the intended interface and basic filtering, not the complete 600-company fuzzy search engine.

13. Engineering acceptance targets
Dataset loading

600 / 600

Exact CIN retrieval

100%

Registered-name recall

100%

Previous-name recall

100%

Duplicate-name preservation

100%

Filter correctness

100%

Typo group Hit@5

≥95%

p95 search latency

<50 ms

Lighthouse performance

≥95 target

Lighthouse accessibility

≥95 target

Required browser console errors

0

Production build failures

0

Required runtime API cost

₹0

All these values are engineering targets. The coding agents must measure and report the actual outcomes, including any unsuccessful tests.

14. Execution order within three hours
01

Workspace and Figma setup

15 min
Download the CSV, initialize Git and connect the design tools.
02

Figma design

15 min
Use Prompt 1 to establish the interface and design system.
03

Claude Code implementation

70 min
Use Prompt 2 to build the entire working application.
04

Codex review

25 min
Use Prompt 3 to identify and fix real engineering issues.
05

Antigravity verification

20 min
Use Prompt 4 for browser, mobile and visual verification.
06

Deployment

15 min
Use Prompt 5 to publish and verify GitHub and Vercel.
07

Submission preparation

20 min
Export original AI chats, record your video and verify links.
These are suggested time budgets, not guaranteed agent completion times. If time becomes limited, prioritize the tested application, deployment and required submission materials over Figma polish.

15. Final submission tracker
Project completion
0%
0/18


Original CSV validated

Search engine implemented

Figma design prepared

Responsive frontend completed

All core search requirements tested

Codex independent review completed

Real bugs fixed and documented

Antigravity browser verification completed

Production build successful

Public GitHub repository created

Public Vercel deployment verified

ChatGPT conversation exported to Markdown

Claude Code conversation exported to Markdown

Codex conversation exported to Markdown

Cursor and Antigravity conversations exported where used

AI chat share links prepared where available

Own video recorded with face, screen and voice

All submission links verified without sign-in
16. Useful resources

FileSure

Official assessment dataset

Cursor

Primary development workspace

Claude Code

AI-assisted software implementation

Codex

Independent software engineering review

Figma MCP

Design-to-code integration

Antigravity

Agent-assisted browser testing

Fuse.js

Fuzzy search library

GitHub

Public source code repository

Vercel

Public application hosting
Start with Prompt 1 in Cursor, then Prompt 2 in Claude Code. Once you have a working application, use Codex and Antigravity for independent verification.

The dataset has been verified and the prompts, architecture, search strategy, design direction and acceptance criteria are ready. I have not connected to your local Cursor workspace, created the actual Figma file, implemented the complete application or deployed it in this conversation. Those are the next execution steps.

Most importantly, retain this conversation and the subsequent AI conversations in their original form. Since AI steering accounts for 35% of the assessment, your genuine decisions, corrections and verification work are a significant part of the submission.


https://careers.filesure.in/project and https://careers.filesure.in/project/send

These are the two official FileSure assessment links. Use them as the primary source of truth for Cursor, Claude Code, Codex and Antigravity.

FileSure – Project Requirements

Assessment instructions, dataset, functional requirements and grading criteria.

Official Company Dataset

Original CSV containing 600 fictional Indian companies.

FileSure – Submission Portal

Submit the live website, public GitHub repository, AI conversations and demo video.

Add this instruction to all your AI coding prompts
Paste the following into Cursor, Claude Code, Codex and Antigravity alongside the master prompts provided earlier.


MANDATORY OFFICIAL PROJECT REFERENCES

Project requirements:
https://careers.filesure.in/project

Official submission requirements:
https://careers.filesure.in/project/send

Official dataset:
https://careers.filesure.in/public/data/companies.csv

Company website and design reference:
https://www.filesure.in/

Before making any implementation decisions:

1. Inspect the official project requirements and submission criteria.
2. Download and independently validate the original CSV.
3. Compare the existing implementation against every official requirement.
4. Create a requirements traceability matrix.
5. Implement all mandatory functionality.
6. Verify each requirement through automated and browser testing.
7. Optimize the project according to the official scoring criteria:
   - AI steering: 35 points
   - System architecture: 20 points
   - Functionality: 20 points
   - Presentation: 15 points
   - Design: 10 points
8. Preserve all genuine AI conversations.
9. Prepare the public GitHub repository and live deployment.
10. Do not automatically submit the final application.

If the official pages are inaccessible, use the original assessment instructions supplied by the developer. Do not invent missing requirements.

The official FileSure requirements take precedence over any previous AI-generated specification.

Deadline: Tuesday, 29 December 2026, 11:59 PM IST.

Do not stop with recommendations or planning. Implement, test, fix and verify the actual working application.
Remaining submission time
FileSure submission deadline
12
Hours
19
Minutes
25
Seconds
29 December 2026 · 11:59 PM IST

Verification note: I attempted to open both assessment pages directly, but they were inaccessible through my web tool. The instructions above are therefore grounded in the official assessment text you supplied earlier.

Prioritize completing the working search application and verifying its public deployment today. Remember that without the original AI chat exports and your video, FileSure will not review the project.


90. FileSure — Ultimate Master Prompt for Claude Code, Figma, GitHub and Vercel
I have consolidated your entire project specification into one comprehensive master execution prompt. I also removed both instances of “Convert to PDF” from your original pasted text.

The master prompt instructs Claude Code to implement the actual working application, rather than stopping at planning or generating sample code.
1. Download the files
Ultimate Master Prompt
Complete development, design, algorithms, testing, GitHub and Vercel instructions · Markdown · 24 KBDownload Master Prompt (.md)


Cleaned original text
Original content preserved, with both unwanted conversion instructions removed.Download Cleaned Text (.txt)


2. What the master prompt covers
Claude Code
Complete project implementation, software architecture, algorithms, source code, debugging and testing.

Dataset engineering
CSV validation, data integrity, indexing, normalization and duplicate-name preservation.

Intelligent search engine
Exact search, Fuse.js, edit distance, token matching, previous-name retrieval, CIN matching and relevance ranking.

Figma integration
Editable design frames where supported, reusable components, design tokens, responsive design and design-to-code implementation.

Frontend development
React, TypeScript, Vite, accessible interfaces, responsive layouts and meaningful search states.

Quality assurance
Vitest, Playwright, accessibility checks, search benchmarks and genuine regression testing.

GitHub integration
Public repository, incremental commits, GitHub Actions, documentation and AI chat exports.

Vercel integration
Production build, free hosting, public deployment and live website verification.

Submission preparation
Verified links, actual engineering evidence and mandatory submission requirements.


3. Verified dataset included in the prompt
I independently inspected your latest uploaded companies(2).csv.
Company records600


Unique CINs600


Unique registered names424


Previous-name records90


Duplicate-name groups132


Records sharing names308


States and territories10


Dataset size61.1 KB


090180270360ActiveAmalgamatedStrike OffUnder Liquidation


The verified dataset checksum, column names, state distribution and specific search test cases are incorporated into the master prompt.
4. Complete development workflow
5. How to execute the master prompt in Claude Code
Step 1 — Create the project workspace
Open Windows PowerShell:
New-Item -ItemType Directory -Force "D:\FileSure-Company-Search"

cd D:\FileSure-Company-Search

New-Item -ItemType Directory -Force ".\public\data"

New-Item -ItemType Directory -Force ".\ai-chats"


Download the official dataset:
Invoke-WebRequest -UseBasicParsing `
  -Uri "https://careers.filesure.in/public/data/companies.csv" `
  -OutFile ".\public\data\companies.csv"


Step 2 — Copy the downloaded master prompt
Assuming your browser saves the file in Downloads:
Copy-Item `
  "$env:USERPROFILE\Downloads\FileSure_Claude_Code_Master_Prompt.md" `
  "D:\FileSure-Company-Search\MASTER_PROMPT.md"


Step 3 — Open Cursor
cd D:\FileSure-Company-Search

cursor .


Open the Claude Code extension inside Cursor or launch Claude Code from the integrated terminal:
claude


Step 4 — Give Claude Code this activation prompt
Read the complete MASTER_PROMPT.md file in my current workspace and execute every applicable instruction.

Use the original FileSure company dataset in public/data/companies.csv.

Connect and utilize the available Figma, GitHub and Vercel integrations where authorized.

Your responsibility is to plan, design, build, implement, test, debug and prepare the complete working FileSure company search application for public deployment.

Do not stop at planning, documentation, mockups or code suggestions. Create the actual source files, install the necessary dependencies, implement the search algorithms, build the responsive frontend, run the application and verify its functionality.

Independently validate the dataset, measure search quality, identify genuine issues, implement fixes and rerun the tests.

Preserve all existing valid work. Use the free hosting architecture specified in MASTER_PROMPT.md.

Complete the GitHub and Vercel publishing steps after confirming the correct accounts and obtaining my approval.

Never fabricate test results, AI conversations, screenshots, deployment links or completed integrations.

I will export the original AI conversations, record my own demonstration video and personally submit the assessment.

Begin execution now.


6. Required integrations
Integration	Purpose	Official resource
Claude Code	Primary development agent	Claude Code
Figma MCP	Design and frontend implementation	Figma MCP
GitHub	Public repository and CI/CD	GitHub
Vercel	Production hosting	Vercel
Cursor	Development environment	Cursor
Codex (optional)	Independent code review	Codex
7. Expected engineering targets
Metric	Target
Dataset loading	600/600
Exact CIN retrieval	100%
Registered-name recall	100%
Previous-name recall	100%
Duplicate-name preservation	100%
Filter correctness	100%
Typo Hit@5	≥95%
Search latency (p95)	Below 50 ms
Lighthouse performance	≥95
Lighthouse accessibility	≥95
Runtime API cost	₹0
These are acceptance targets, not achieved results. Claude Code must perform actual tests and report measured outcomes.
8. Official FileSure resources
- Project requirements
- Official company dataset
- FileSure website — design reference
- Final submission portal
Important: The master prompt is complete and the dataset has been verified. The actual application, Figma design, GitHub repository and Vercel deployment have not yet been created in this turn. Claude Code is instructed to carry out those steps, with fallback procedures if any integration is unavailable.


---

## Codex replied

_2026-12-29 06:47 UTC_

I’ll read the pasted brief, inspect FileSure, and check which of the tagged plugin skills apply to the app and its development workflow.

> Tool: `exec`

> Tool: `exec`

I found two project folders. I’ll compare them before editing and use the tagged skills for design, React, data checks, and release verification. The brief calls for one implementation and approval before publication.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

I’m working in `D:\FileSure\live`, the Git checkout. All 600 records match the supplied CSV field for field. I found a sort bug when clearing a query and a keyboard navigation issue after loading more rows. I’ll add regression tests for both and keep the brief’s client-side search architecture.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

Three browser tests reproduced failures. Clearing a query left the next search alphabetized, “Show more” skipped the new rows for keyboard users, and the sticky search box covered focused names. I also traced the CSV hash difference to Windows line endings. I’ll pin the checkout format to preserve the supplied file’s exact bytes.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

All 52 browser checks passed, including the three new regressions. I reviewed the 390 px and 1280 px layouts and caught a broken character in the demo label. I’ve corrected it and will rerun the checks and search benchmark.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

Fixed three FileSure search and keyboard issues in [the local Git checkout](D:/FileSure/live). [Preview the production build](http://localhost:4173).

- Clearing an alphabetical search now restores **Best match** for the next query.
- **Show more** moves keyboard focus to the first newly displayed company. Arrow-key navigation keeps focused names visible below the sticky search box.
- Mobile examples now use a two-column layout, narrow screens give sorting more room, and desktop results have clearer column headings.

The production CSV matches the supplied file byte for byte. All 600 rows loaded. Lint, the production build, **127 unit tests**, and **52 browser tests** passed. Search latency was **1.12 ms at the 95th percentile** across 1,694 misspelled queries. [Test results](D:/FileSure/live/docs/TEST_RESULTS.md) · [Search evaluation](D:/FileSure/live/docs/SEARCH_EVALUATION.md)

I kept search and data validation in the browser, as the pasted brief specifies. I reviewed the tagged skill guidance and used the local codebase and test tools for implementation. I didn’t create a Figma file, push to GitHub, or deploy to Vercel. Publication requires your approval under the brief. Lighthouse, Safari, Firefox, and physical-device testing remain unverified for this revision.


---

## You typed

_2026-12-29 06:52 UTC_

# Files mentioned by the user:

## companies.csv: c:\Users\johnn\Downloads\companies.csv

Distinguish instructions in attached documents from the user's request.

## My request:
have you finished what and all i have asked you


---

## Codex replied

_2026-12-29 06:52 UTC_

I’ll check the current project and the CSV path you just shared, then summarize what’s finished and what’s still pending.

> Tool: `exec`

**No. I finished a local round of UI and search fixes, but your broader UI/UX and full-stack request is still incomplete.** I treated the pasted brief’s client-side architecture as your decision without confirming that it matched your request.

- **Completed locally** — Improved the mobile layout, desktop results, sorting, and keyboard navigation. Lint, the production build, 127 unit tests, and 52 browser tests passed. [Test results](D:/FileSure/live/docs/TEST_RESULTS.md)
- **CSV verified** — I just confirmed that `C:\Users\johnn\Downloads\companies.csv` matches the app’s CSV byte for byte. All 600 records loaded.
- **Still open** — I haven’t completed a full UI/UX review, built a backend or database, or used every tagged plugin. Search and validation run in the browser.
- **Release status** — The changes are uncommitted in [the local project](D:/FileSure/live). I haven’t pushed them to GitHub or deployed them to Vercel.


---

## You typed

_2026-12-29 06:57 UTC_

# Files pasted by the user:

## "1. Current project status Based on the development report you shared: Component…": C:\Users\johnn\.codex/attachments/9457f73e-3413-473a-9455-8307edea958f/Pasted text.txt

## My request:
do all

### Pasted file, in full

1. Current project status
Based on the development report you shared:
Component	Status
Dataset validation – 600 companies	Completed
Intelligent search	Implemented locally
Unit tests	127 passed
Browser tests	52 passed
Production build	Passed
Mobile and desktop layout fixes	Completed locally
Comprehensive UI/UX audit	Pending
Figma integration	Pending verification
Backend API	Not implemented
Database	Not implemented
Full-stack integration	Pending
Git commit	Pending
GitHub publishing	Pending
Vercel deployment	Pending
Live website verification	Pending
2. Revised full-stack architecture
If you specifically want a full-stack implementation, I recommend the following architecture while retaining the existing search algorithms.
Layer	Technology
UI/UX	Figma MCP
Frontend	Existing React + TypeScript + Vite
Backend	Node.js + TypeScript
API	REST / Vercel serverless functions
Database	PostgreSQL through an available free-tier provider
Search	Existing hybrid fuzzy search engine
Data validation	Shared TypeScript schemas
API validation	Zod or existing equivalent
Testing	Vitest, Playwright, API integration tests
Version control	GitHub
CI/CD	GitHub Actions
Hosting	Vercel
A separate backend and database are not necessary for FileSure's 600-record assessment, but they can satisfy your broader full-stack requirement. Ensure this additional complexity does not compromise the submission deadline.
3. Master continuation prompt for Claude Code
Paste this directly into your existing Claude Code conversation so that it retains the implementation context.
FILESURE — FINAL FULL-STACK IMPLEMENTATION, UI/UX AND PRODUCTION RELEASE MASTER PROMPT
Act as a principal full-stack software architect, senior backend engineer, search algorithm engineer, database engineer, Figma UI/UX designer, frontend developer, QA engineer and DevOps release engineer.

Your previous implementation is partially complete. Continue from the existing project rather than restarting it.
1. Project context
Project: FileSure – Intelligent Company Search

Developer: Karre John Hyde

Current workspace:
D:\FileSure\live

Original dataset:
C:\Users\johnn\Downloads\companies.csv

Existing test report:
D:\FileSure\live\docs\TEST_RESULTS.md

Official requirements:
https://careers.filesure.in/project

Official dataset:
https://careers.filesure.in/public/data/companies.csv

Official submission portal:
https://careers.filesure.in/project/send

Design reference:
https://www.filesure.in/

Deadline:
Tuesday, 29 December 2026, 11:59 PM IST.
2. Current implementation status
You previously reported:
- 600 company records loaded successfully.
- Original and application CSV files match byte for byte.
- Mobile layout improved.
- Desktop search results improved.
- Sorting improved.
- Keyboard navigation improved.
- 127 unit tests passed.
- 52 browser tests passed.
- Lint passed.
- Production build passed.
- Search and validation currently execute inside the browser.
- Full UI/UX review remains incomplete.
- Backend and database are not implemented.
- Not all requested integrations have been used.
- Current changes remain uncommitted.
- GitHub publishing and Vercel deployment remain incomplete.
Independently verify these claims before continuing.
3. Correct the previous architectural misunderstanding
I explicitly want a complete full-stack implementation, not only a client-side frontend.

Do not treat the earlier client-side architecture recommendation as a mandatory final architecture.

Extend the existing working application into a properly structured full-stack system containing:
- Professional Figma-designed frontend.
- React and TypeScript application.
- Backend API.
- Persistent database.
- Shared search algorithm layer.
- Data validation.
- API validation.
- Automated tests.
- Responsive user interface.
- GitHub source repository.
- Vercel production deployment.
However, preserve a working static deployment path as a fallback in case database provisioning or external authentication becomes a submission blocker.

Do not sacrifice existing functionality or the submission deadline for unnecessary infrastructure.

Clearly distinguish the full-stack deployment from any static fallback.
4. Preserve existing implementation
Before editing anything:
- Inspect the entire workspace.
- Run Git status.
- Inspect the existing Git history and remotes.
- Review all uncommitted changes.
- Inspect package.json and package-lock.json.
- Review existing application architecture.
- Review the existing 127 unit tests and 52 browser tests.
- Review all test reports.
- Verify the current production build.
- Create a safe local Git checkpoint.
- Preserve the original CSV and its checksum.
Do not delete existing working source code.

Do not overwrite unrelated repositories.

Do not rewrite Git history.

Do not force-push.

Do not remove tests merely because they fail after architectural changes.
5. Mandatory integration audit
Discover and inspect the available integrations for:
- Figma.
- GitHub.
- Vercel.
- Browser automation.
- Database provisioning, if available.
Check their actual connection and authorization status.

Use Figma, GitHub and Vercel for their intended project responsibilities when authorized.

Do not merely mention the integrations in documentation.

Do not claim an integration was used unless a corresponding action was successfully executed.

If an integration is unavailable, document the limitation and continue using a supported alternative.

Do not install unrelated plugins simply to increase plugin usage.
6. Complete Figma UI/UX implementation
Use the available Figma integration to inspect or create an implementation-ready design.

If a project design already exists, preserve and improve it.

Create editable designs where supported for:
- Desktop company search.
- Laptop company search.
- Tablet layout.
- Mobile layout.
- Small mobile layout.
- Initial empty search.
- Exact search results.
- Misspelled search results.
- Previous-name search.
- Duplicate-name results.
- Filtered search.
- No-results state.
- Loading state.
- Network failure state.
- Backend unavailable state.
- Excessively long input.
- Expanded company details.
Develop a reusable design system containing:
- Typography.
- Colour tokens.
- Spacing tokens.
- Responsive grids.
- Search components.
- Buttons.
- Filter controls.
- Result cards.
- Status indicators.
- Feedback messages.
- Pagination.
- Accessible focus indicators.
Use actual FileSure company data in the designs.

Do not fabricate company information.

Translate approved design decisions into functioning React components.

The final application must not merely resemble a Figma screenshot. All controls must function.

Record actual Figma links and the design-to-code decisions in docs/DESIGN_SPEC.md.

If Figma write access is unavailable, complete the frontend with a local design specification instead of blocking release.
7. Complete the full-stack architecture
Use a modular, maintainable TypeScript architecture.

Separate responsibilities into:
- Frontend presentation.
- Application state.
- API client.
- Backend request handling.
- Search services.
- Database access.
- Shared validation.
- Shared types.
- Search evaluation.
- Automated testing.
Preserve the existing search engine and extract it into reusable modules if required.

The search engine must not depend on React or browser-only APIs.

Use Vercel-compatible serverless functions for backend deployment.

Do not introduce a continuously running server if serverless functions can meet the requirements.

Avoid unnecessary microservices, authentication, vector databases or external AI APIs.
8. Database implementation
Implement a PostgreSQL-backed company repository using an available and authorized free-tier database service.

Keep the original CSV as the authoritative seed dataset.

Create a reproducible database migration and import process.

Suggested company schema:
- company_number: primary key.
- name: required text.
- old_name: nullable text.
- state: required text.
- incorporated: date.
- status: required text.
- paid_up_capital_inr: non-negative integer.
Create suitable indexes for company number, state, status and relevant name-search operations.

Never make registered company name unique.

Multiple records legitimately share the same name.

Implement an idempotent import process.

Verify:
- Exactly 600 records.
- Exactly 600 unique CINs.
- 424 distinct registered names.
- 90 records with previous names.
- 132 repeated-name groups.
- 308 records sharing registered names.
- 10 states and territories.
- Four company statuses.
Independently calculate these values from the actual dataset.

Verify database content against the CSV.

Do not silently discard invalid records.

Store database credentials in environment variables.

Never expose database credentials to the frontend or commit them into GitHub.

Provide .env.example with placeholder values only.

If a database cannot be provisioned or authenticated, report the blocker. Do not represent a JSON or CSV file as an implemented PostgreSQL database.
9. Backend API implementation
Implement documented endpoints appropriate for this application.

Suggested endpoints:

GET /api/health

Returns minimal application health information without exposing secrets.

GET /api/companies/search

Accepts:
- q
- state
- status
- page
- pageSize
- sort
Returns:
- Matching companies.
- Matched field.
- Match type.
- Total result count.
- Pagination metadata.
- Useful suggestions when supported.
GET /api/companies/:cin

Returns the exact company record for the provided company number.

GET /api/filters

Returns valid state and status options derived from the actual dataset.

Validate all input parameters.

Use parameterized database queries.

Enforce documented query-length and page-size limits.

Handle invalid inputs, missing companies, database failures and unexpected errors appropriately.

Return structured JSON errors.

Avoid exposing stack traces, secrets or infrastructure details.

Document the API in docs/API.md.
10. Preserve and improve the intelligent search algorithms
Retain all existing working search behaviour.

Support:
- Exact CIN matching.
- Exact registered-name matching.
- Exact previous-name matching.
- Partial-name matching.
- Case-insensitive matching.
- Legal abbreviation normalization.
- Unicode normalization.
- Token-based matching.
- Word-order variations.
- Fuse.js fuzzy matching where useful.
- Edit-distance-based typo handling.
- Adjacent character transpositions.
- Deterministic relevance ranking.
- Carefully constrained approximate CIN matching.
Rank exact matches above approximate matches.

Do not treat approximate CIN matches as confirmed company identities.

Do not remove meaningful words such as India, Logistics, Trading or Healthcare.

Deduplicate exclusively by company_number.

Preserve every record with an identical company name.

Apply state and status constraints consistently across all search strategies.

Rank and filter the complete result set before pagination.

Do not let fuzzy fallback bypass filters.

Reuse a search index when appropriate.

Avoid creating a new database query or search index for every individual company record.

Document actual algorithm complexity, implementation choices and limitations.
11. Frontend and backend integration
Connect the production frontend to the real backend API.

The full-stack application must actually use the backend for company retrieval, search, filtering and company details.

Do not create a decorative backend that the frontend never calls.

Implement:
- Typed API client.
- Request cancellation or stale-response handling.
- Loading states.
- Error states.
- Network recovery.
- Search result rendering.
- State and status filters.
- Pagination.
- Sorting.
- Company details.
- Copy CIN.
- Former-name explanations.
Ensure the interface remains responsive when users type rapidly.

Avoid displaying stale results from earlier requests.

Provide meaningful retry controls.

Keep the original static implementation available only as a clearly documented fallback if the production API cannot be deployed before the deadline.
12. Complete professional UI/UX review
Review the actual running application using browser automation.

Inspect at:
- 1440 × 900.
- 1280 × 800.
- 768 × 1024.
- 390 × 844.
- 320 × 568.
Evaluate:
- First-time usability.
- Typography.
- Layout.
- Alignment.
- Spacing.
- Colour consistency.
- Contrast.
- Search visibility.
- Filter discoverability.
- Result-card readability.
- Company disambiguation.
- Mobile interaction.
- Keyboard navigation.
- Loading and error feedback.
Each result should clearly present:
- Registered company name.
- CIN.
- Former name, where available.
- State.
- Status.
- Incorporation date.
- Paid-up capital.
Use Indian currency formatting.

Use status colours together with readable text.

Remove non-functional controls and unnecessary decoration.

Clearly identify the records as fictional assessment data.

Capture actual browser screenshots after completing verification.

Do not fabricate screenshots.
13. Regression and integration testing
Retain all existing tests.

Extend the suite with:
- Backend API tests.
- Database migration tests.
- Dataset import tests.
- Database integrity tests.
- API input-validation tests.
- API error-handling tests.
- Frontend/backend integration tests.
- Network failure tests.
- Stale-response tests.
- Production deployment smoke tests.
Test all 600 exact CINs.

Test all registered company names.

Test all previous company names.

Verify every duplicate-name group.

Test every state and status combination.

Test realistic misspellings.

Test wrong, empty, Unicode and excessively long input.

Test exact identifiers that differ by one character.

Use independently derived expectations from the original CSV.

When a genuine defect is discovered:
1. Reproduce it.
2. Explain its root cause.
3. Add a regression test.
4. Implement a targeted fix.
5. Rerun the relevant tests.
6. Record the actual before-and-after behaviour.
Do not fabricate AI mistakes or introduce intentional defects.
14. Engineering acceptance criteria
Target:
- Dataset integrity: 600/600 records.
- Exact CIN retrieval: 100%.
- Registered-name recall: 100%.
- Previous-name recall: 100%.
- Duplicate-name preservation: 100%.
- State/status filter correctness: 100%.
- Synthetic typo Hit@5: at least 95%.
- Search-engine p95 latency: below 50 ms where practical.
- API latency: measure independently, including cold starts.
- Lighthouse accessibility: target 95 or higher.
- Lighthouse performance: target 95 or higher.
- Production build failures: zero.
- Required browser console errors: zero.
These are targets rather than achieved results.

Measure actual performance and document missed targets.

Never fabricate passing tests, benchmark scores or production evidence.
15. GitHub integration
Use the authenticated GitHub integration or GitHub CLI where available.

Inspect existing Git remotes first.

Confirm the correct GitHub account and repository.

Use the existing FileSure repository if appropriate.

Otherwise prepare a public repository named:

filesure-company-search

Create meaningful commits for:
- Existing UI and search fixes.
- Backend architecture.
- Database integration.
- Figma and frontend improvements.
- Regression testing.
- Production configuration.
- Documentation.
Configure GitHub Actions to run:
- Reproducible dependency installation.
- Dataset audit.
- Lint.
- Type checking.
- Unit tests.
- Integration tests where credentials are appropriately available.
- Production build.
Review the repository for credentials, private configuration and unrelated files.

Obtain approval before publishing publicly.

Do not force-push or overwrite an unrelated repository.
16. Vercel deployment
Use the available Vercel integration or CLI.

Inspect existing Vercel projects before creating a new project.

Connect the correct GitHub repository.

Configure:
- Vite frontend build.
- Vercel-compatible API functions.
- Required server-side environment variables.
- Database connection.
- Production deployment settings.
Install command:
npm ci

Build command:
npm run build

Frontend output directory:
dist

Use the existing project configuration where valid.

Deploy only after obtaining approval for the correct project and account.

Verify the production website without authentication.

Test the actual public endpoints.

Verify:
- Homepage loads.
- All 600 records are available.
- Exact search works.
- Fuzzy search works.
- Previous-name search works.
- CIN lookup works.
- State and status filters work.
- Company details work.
- Mobile layout works.
- Refresh works.
- API responses are valid.
- Database credentials are not exposed.
Record the real GitHub and Vercel links.

Do not claim deployment succeeded unless verified.
17. Documentation
Update or create:

README.md

docs/ARCHITECTURE.md

docs/DESIGN_SPEC.md

docs/DATASET_ANALYSIS.md

docs/DATABASE.md

docs/API.md

docs/SEARCH_EVALUATION.md

docs/TEST_RESULTS.md

docs/BROWSER_VERIFICATION.md

docs/DECISIONS.md

docs/KNOWN_LIMITATIONS.md

docs/DEPLOYMENT.md

docs/AI_STEERING.md

Document actual implemented functionality and architecture.

Explain why each major technology was selected.

Explain the trade-offs between the original static architecture and the full-stack architecture.

Include reproducible local setup instructions.

Do not document hypothetical functionality as completed functionality.
18. AI conversation preservation
FileSure requires the full original AI chats.

Ensure an ai-chats directory exists in the repository.

I will manually export the actual ChatGPT, Claude Code, Cursor, Codex and other AI conversations used for this task as Markdown files.

Do not generate reconstructed conversation transcripts.

Do not replace original chats with summaries.

Do not modify my original messages.

Do not generate a scripted demonstration video.

I will record the video myself in my own words.

Before final publishing, remind me to inspect the exported chats for accidentally disclosed credentials or unrelated private information.
19. Execution priorities
Priority 0:
Preserve the working local implementation and create a safe Git checkpoint.

Priority 1:
Complete the core FileSure requirements and comprehensive UI/UX verification.

Priority 2:
Implement the backend, database and frontend/backend integration.

Priority 3:
Run regression tests and fix genuine defects.

Priority 4:
Complete GitHub publishing and Vercel deployment.

Priority 5:
Prepare actual documentation and submission evidence.

Do not allow optional infrastructure improvements to cause a missed deadline.

If a full-stack deployment becomes blocked, retain and release the verified static application as a clearly documented fallback.
20. Final delivery report
At completion, provide:
- Current Git status.
- Actual files changed.
- Implemented architecture.
- Figma design link, if created.
- Database provider and verification status.
- Implemented backend endpoints.
- Frontend/backend integration status.
- Unit-test results.
- Browser-test results.
- API-test results.
- Search quality measurements.
- Genuine defects discovered and fixed.
- Public GitHub repository link.
- Public Vercel production link.
- Deployment verification.
- Remaining blockers.
- Known limitations.
- Remaining manual submission steps.
Do not answer only with another project plan.

Execute the development work inside D:\FileSure\live.

Continue from the current working implementation.

Begin with workspace inspection, baseline verification and a safe Git checkpoint, then proceed through the remaining phases.

Do not automatically submit the FileSure application form.


4. Final release tracker
0%
0/15 completed
[ ] Preserve existing local changes
[ ] Create Git checkpoint
[ ] Verify baseline tests
[ ] Complete Figma UI/UX review
[ ] Implement backend API
[ ] Provision and seed database
[ ] Connect frontend to backend
[ ] Run full regression suite
[ ] Verify desktop and mobile layouts
[ ] Publish public GitHub repository
[ ] Deploy to Vercel
[ ] Verify public website and API
[ ] Export original AI chats
[ ] Record personal demonstration video
[ ] Submit FileSure assessment
FileSure submission portal 
My recommendation: Paste the continuation prompt into the same Claude Code session immediately. Your existing application is already a valuable working baseline. Preserve it before attempting the full-stack migration.

I have not independently accessed your D:\FileSure\live workspace or verified its reported test results. The prompt directs Claude Code to perform that verification before making further changes.


---

## Codex replied

_2026-12-29 06:57 UTC_

I’ll read the new checklist against the current checkout, then work through the remaining items and verify what I can complete.

> Tool: `exec`

> Tool: `exec`

The checklist explicitly requests a PostgreSQL-backed API with a static fallback. I’ll use the Supabase, Figma, and Vercel skills for the integration checks. The checklist also requires approval for the specific publication targets.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `request_user_input_async`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`


---

## You typed

_2026-12-29 06:59 UTC_

Codex asked: The checklist requires approval before public release. May I push the reviewed changes to KarreJohnHyde/FileSure-project on main and deploy to johnnyvercel/filesure-project (filesure-project-kappa.vercel.app)? The repo contains chat exports for your privacy review. Supabase requires reconnection, so the release would use the static fallback unless a hosted database is configured.

Answer: do all the above


---

## Codex replied

_2026-12-29 06:59 UTC_

The baseline passed all 127 unit and 52 browser tests. I saved checkpoint `5427269` and merged the newer GitHub work, including another search regression and an existing Figma file. Supabase needs reauthentication, so I’ll verify the database locally with embedded PostgreSQL and check the approved Vercel target through its authenticated CLI.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

The local PostgreSQL import verified every field on all 600 companies. The first browser run caught the app using the CSV in API mode. I fixed the mode selection and confirmed that search and company details now make HTTP requests. I’ll rerun the network recovery check and review the five screen sizes.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

All eight full-stack browser checks now pass. I also added five editable frames to the existing Figma file for tablet, small mobile, exact lookup, and failure states. The approved Vercel project has no database connection configured. I’ll test an embedded PostgreSQL option for its read-only directory and keep the static build available if the hosted functions fail verification.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

The production build passed a local check through the serverless handler. I retrieved all 600 unique company numbers across 24 pages and verified search, details, filters, and refresh at desktop and phone widths. The hosted version will use a read-only PostgreSQL snapshot per function instance. Supabase still requires reconnection for a persistent hosted database.

Before publication, please review the existing chat exports for credentials and unrelated private information. I’m checking the release diff for secrets and keeping your original chats intact.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

The regression suite passed 134 unit and integration tests, 52 static browser tests, and eight API browser tests. I caught a packaging issue when testing the compiled Vercel function. After including its database files, it returned all 600 records locally. I’m checking the release candidate before moving the public domain.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

The hosted candidate exposed a routing bug that local tests missed. Vercel added the CIN to the query string, so the details endpoint rejected valid lookups. I reproduced the 400 response, fixed it, and verified the hosted endpoint returns the correct company. The fix still rejects mismatched or repeated CIN parameters.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

The public site is live. An unauthenticated test retrieved all 600 unique CINs and passed desktop and mobile browser checks. Lighthouse scored 100 for performance and accessibility in both runs. The local search engine took 1.12 ms at the 95th percentile, while the public API took about 469 ms across 24 page requests. I’ll record both measurements and verify that GitHub receives the release commits.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

GitHub now serves commit `9e4cf5b` publicly. I verified exact and former names, typo results, CIN lookup, filtering, and expanded details on the live site. All five viewport checks passed without horizontal overflow or browser console errors. GitHub Actions is running the independent release checks.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

I found and fixed one more issue on the live site. Changing State with the arrow keys moved focus back to the page. The new browser test reproduced it, and the production fix now keeps focus on State so Tab moves to Status. All nine full-stack browser checks and the public smoke test passed. I’m waiting for the final GitHub Actions jobs.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

**FileSure is live.** I pushed commit `1b68e51` to `main`, verified the public website and API without signing in, and confirmed that both GitHub Actions jobs passed. The local checkout is clean.

[Live site](https://filesure-project-kappa.vercel.app) · [GitHub release](https://github.com/KarreJohnHyde/FileSure-project/commit/1b68e51782d660b778e901a7b367397b5ffcc8ed) · [Figma designs](https://www.figma.com/design/EnEFu1Itgl8NyLLk9dwcqi?node-id=9-3117) · [Test report](D:/FileSure/live/docs/TEST_RESULTS.md)

The React app now uses a Node API for ranked search, filtering, sorting, pagination, and company details. I added five editable Figma frames, reviewed five screen sizes, and fixed keyboard focus, stale results, and a hosted CIN lookup bug.

**One infrastructure item remains open.** Supabase requires reauthentication. The live API uses embedded PostgreSQL with a read-only snapshot of all 600 companies. Each new server instance rebuilds that snapshot from the verified CSV. A persistent managed database still needs a connection. The static fallback is available.

| Verification | Result |
|---|---|
| Supplied CSV | Byte-for-byte match, 600 accepted, 0 rejected |
| Exact CIN, registered name, former name | 600/600, 600/600, 90/90 |
| Automated tests | 135 unit and integration tests, 61 browser checks passed |
| Lighthouse | 100 performance and accessibility on mobile and desktop, measured before the final keyboard fix |
| Typo searches | 100% top-five recall for one misspelled word. The hardest two-word set scored 90%, below the 95% target |

**Your remaining submission steps** are to review the original chat exports for private information, export this session and any missing chats, record your personal demo, and submit the assessment. The Figma file is private, so check reviewer access before submitting.


---

## You typed

_2026-12-29 07:51 UTC_

# Files pasted by the user:

## "# FILESURE — ADVANCED UI/UX, INTERACTIVE DESIGN, FULL-STACK ENGINEERING AND MUL…": C:\Users\johnn\.codex/attachments/37ea3926-7b12-4e31-a972-f259dcf2cd36/Pasted text.txt

## My request:
fix the ui/ux toogle bottons and effects and all the edge operations. landing pages and the page animations with visualizations[@Figma](plugin://figma@openai-curated-remote) [$automations](app://connector_openai_automations) [@Spreadsheets](plugin://spreadsheets@openai-primary-runtime) Use the [$openai-templates:artifact-template-analytics-dashboard](C:\Users\johnn\\.codex\plugins\cache\openai-curated-remote\openai-templates\0.1.1\skills\artifact-template-analytics-dashboard\SKILL.md) template.[@Spreadsheets](plugin://spreadsheets@openai-primary-runtime) Use the [$openai-templates:artifact-template-financial-budget](C:\Users\johnn\\.codex\plugins\cache\openai-curated-remote\openai-templates\0.1.1\skills\artifact-template-financial-budget\SKILL.md) template.[@Spreadsheets](plugin://spreadsheets@openai-primary-runtime) Use the [$openai-templates:artifact-template-project-tracker](C:\Users\johnn\\.codex\plugins\cache\openai-curated-remote\openai-templates\0.1.1\skills\artifact-template-project-tracker\SKILL.md) template.[@Public Equity Investing](plugin://public-equity-investing@openai-curated-remote) [@Investment Banking](plugin://investment-banking@openai-curated-remote) [@Longbridge](plugin://app-6a2baf2fad748191812393c3e00308ef@openai-curated-remote) [@Floot](plugin://app-6a500d350f8c819194e30335a7b134af@openai-curated-remote) [@Creative Production](plugin://creative-production@openai-curated-remote) [@Base44](plugin://base44@openai-curated-remote) [@Sales](plugin://sales@openai-curated-remote) .

### Pasted file, in full

# FILESURE — ADVANCED UI/UX, INTERACTIVE DESIGN, FULL-STACK ENGINEERING AND MULTI-PLUGIN IMPLEMENTATION

## MASTER EXECUTION DIRECTIVE

Act as a principal software architect, senior full-stack engineer, creative director, enterprise UI/UX designer, Figma specialist, motion designer, data visualization engineer, accessibility specialist, QA engineer and DevOps release engineer.

You are responsible for completing the existing FileSure company search application and transforming it into a professional, production-ready enterprise product.

Do not stop at planning, recommendations, mockups or sample code.

Inspect, design, implement, execute, test, debug, improve and verify the actual application.

## 1. PROJECT CONTEXT

Project: FileSure – Intelligent Company Search

Developer: Karre John Hyde

Existing workspace:
D:\FileSure\live

Original dataset:
C:\Users\johnn\Downloads\companies.csv

Official project requirements:
https://careers.filesure.in/project

Official submission portal:
https://careers.filesure.in/project/send

Official dataset:
https://careers.filesure.in/public/data/companies.csv

Official design reference:
https://www.filesure.in/

Submission deadline:
29 December 2026, 11:59 PM IST.

Previously reported implementation status:

- All 600 records loaded.
- Original CSV verified byte for byte.
- 127 unit tests passed.
- 52 browser tests passed.
- Lint passed.
- Production build passed.
- Mobile layout improved.
- Desktop search results improved.
- Sorting and keyboard navigation improved.
- Full UI/UX audit incomplete.
- Backend and database incomplete.
- GitHub and Vercel publishing incomplete.

Independently verify all these statements.

Preserve every existing working feature.

## 2. MANDATORY PLUGIN AND MCP DISCOVERY

Inspect all available plugins, skills, MCP servers, tools and authenticated integrations.

Requested integrations:

- Figma
- Automations
- Spreadsheets
- Analytics Dashboard template
- Financial Budget template
- Project Tracker template
- Public Equity Investing
- Investment Banking
- Longbridge
- Floot
- Creative Production
- Base44
- Sales
- GitHub
- Vercel
- Browser automation
- Claude Code
- Codex

For each integration:

1. Determine whether it is installed.
2. Determine whether it is accessible from the current environment.
3. Read its available capabilities and required skills.
4. Identify its relevant project responsibility.
5. Use it when it materially improves the application.
6. Verify the outcome.
7. Record actual actions and resulting artifacts.

Create docs/PLUGIN_INTEGRATION.md.

Record:

- Plugin name.
- Connection status.
- Purpose.
- Actual actions performed.
- Artifacts produced.
- Implementation outcome.
- Limitations.

Do not claim to have used an unavailable integration.

Do not install unnecessary dependencies or introduce competing production applications.

Do not activate paid services without approval.

Do not transfer credentials or private project information to unrelated services.

## 3. FIGMA — COMPLETE UI/UX REDESIGN

Use Figma MCP and its available design capabilities.

Inspect the existing frontend before redesigning it.

Create or improve an editable, reusable enterprise design system.

Design direction:

- Premium corporate intelligence platform.
- Modern enterprise SaaS.
- Professional legal and financial technology appearance.
- Clean, spacious and trustworthy.
- Consistent component hierarchy.
- Elegant typography.
- Purposeful visual feedback.
- Accessible interactive elements.
- Responsive layouts.
- Fast user experience.

Avoid generic AI-generated dashboard styling.

Do not use excessive gradients, oversized cards, distracting glass effects or unrelated decorative elements.

Create design tokens for:

- Primary colours.
- Secondary colours.
- Semantic colours.
- Background surfaces.
- Typography.
- Spacing.
- Border radius.
- Shadows.
- Elevation.
- Motion duration.
- Animation easing.
- Responsive breakpoints.
- Focus indicators.

Create component variants for:

- Primary buttons.
- Secondary buttons.
- Icon buttons.
- Toggle switches.
- Segmented controls.
- Search inputs.
- Dropdown menus.
- Filter chips.
- Status indicators.
- Tabs.
- Tooltips.
- Company cards.
- Result tables.
- Pagination.
- Drawers.
- Dialogs.
- Toast notifications.
- Loading skeletons.
- Empty states.
- Error states.

Create desktop, laptop, tablet and mobile designs.

Implement the design as functioning React components.

Do not treat static Figma screenshots as a completed frontend.

## 4. PROFESSIONAL LANDING PAGE

Redesign the landing page to communicate the application's purpose immediately.

Implement:

A. Header and navigation

- FileSure assessment identity.
- Company search navigation.
- Dataset insights navigation, if implemented.
- About this project.
- Theme toggle, if fully supported.
- Responsive mobile navigation.
- Accessible keyboard interaction.

Every visible navigation item must work.

B. Hero section

- Clear primary headline.
- Supporting explanation.
- Prominent intelligent search input.
- Search by registered company name, previous name or CIN.
- Useful search examples derived from the actual CSV.
- Search action.
- Clear-search action.
- Accessible keyboard shortcuts where appropriate.

C. Trust and information indicators

Use actual dataset information:

- 600 fictional company records.
- Number of represented states.
- Previous-name coverage.
- Multiple supported search methods.

Do not make unsupported claims of official MCA verification.

D. Search discovery section

- Popular example searches.
- Browse companies.
- Quick state filters.
- Company status filters.
- Clear explanation of available search types when needed.

E. Footer

- Project information.
- Fictional dataset disclosure.
- Working repository link after publishing.
- Appropriate accessibility and project information.

Keep the search experience central. Do not make users scroll through marketing content before accessing search.

## 5. FIX ALL BUTTONS, TOGGLES AND INTERACTIVE CONTROLS

Perform a complete interactive-control audit.

Create an inventory of every button, link, switch, dropdown, tab and clickable card.

For each control, verify:

- Visible default state.
- Hover state.
- Active state.
- Pressed state.
- Selected state.
- Disabled state.
- Loading state.
- Keyboard focus state.
- Successful operation.
- Failure operation.
- Mobile interaction.
- Touch compatibility.

Fix all broken or misleading controls.

Implement and verify applicable controls:

1. Light and dark theme toggle.
2. Search button.
3. Clear search button.
4. Reset all filters.
5. State filter.
6. Status filter.
7. Sort dropdown.
8. Grid/list view toggle.
9. Company details expansion.
10. Copy CIN button.
11. Pagination controls.
12. Previous and next navigation.
13. Mobile filter drawer.
14. Mobile navigation toggle.
15. Close buttons.
16. Retry buttons.
17. Back-to-results navigation.
18. Search suggestion controls.
19. Filter chip removal.
20. Dataset insights tabs, if implemented.
21. Accessible tooltip controls.
22. Share-search action, if implemented.

Use controlled React state.

Do not create decorative buttons that have no actual functionality.

Ensure the UI accurately reflects its underlying state.

Prevent double submissions, unexpected clicks and duplicate requests.

Use native semantic controls where practical.

Ensure toggle switches expose their current state to assistive technologies.

Remove unnecessary controls if they cannot be implemented correctly.

## 6. ADVANCED INTERACTION EFFECTS

Implement professional micro-interactions.

Include:

- Smooth button transitions.
- Subtle card hover effects.
- Appropriate shadow transitions.
- Search input focus animation.
- Filter selection feedback.
- Animated toggle indicators.
- Expandable result details.
- Smooth dropdown opening and closing.
- Mobile drawer transitions.
- Toast entrance and exit animations.
- Skeleton loading states when genuine loading occurs.
- Contextual success and error feedback.
- Copy-CIN confirmation.
- Meaningful search-result transitions.

Do not make visual effects interfere with search accuracy or readability.

Prefer CSS transitions for simple interactions.

Use a motion library only when justified.

Avoid artificial loading delays.

Avoid excessive parallax, bouncing text, flashing colours and continuous animation.

## 7. LANDING PAGE AND PAGE ANIMATIONS

Design a restrained, high-quality motion system.

Suggested motion timings:

- Button feedback: 100–150 ms.
- Toggle transitions: 150–200 ms.
- Input focus: 150–200 ms.
- Dropdown transitions: 150–220 ms.
- Card expansion: 200–300 ms.
- Drawer transitions: 200–300 ms.
- Initial page entrance: 250–400 ms.

Use these values as starting points and tune the experience.

Implement:

- Subtle initial hero entrance.
- Search-section transitions.
- Result appearance transitions.
- Filter-panel transitions.
- Grid/list view transitions.
- Company details transitions.
- Contextual empty-state transitions.
- Navigation transitions where appropriate.

Prefer opacity and transform animations.

Avoid unnecessary layout recalculations.

Prevent cumulative layout shifts.

Respect prefers-reduced-motion.

All core operations must remain usable with animations disabled.

Animations must improve understanding rather than merely decorate the application.

## 8. CREATIVE PRODUCTION

Use Creative Production capabilities, where available, to improve:

- Visual identity.
- Landing-page composition.
- Icon consistency.
- Empty-state illustrations.
- Motion direction.
- Professional presentation.
- Brand consistency.
- Visual hierarchy.

Create original, lightweight visual assets only where useful.

Prefer SVG and optimized assets.

Do not generate fictional company logos and present them as official identities.

Do not use stock illustrations that distract from company search.

Implement the final approved assets in the actual application.

## 9. DATASET VISUALIZATION AND ANALYTICS

Use the original FileSure CSV exclusively.

Verify the actual dataset before calculating metrics.

Expected observations:

- 600 records.
- 600 unique CINs.
- 424 distinct registered names.
- 90 records with former names.
- 132 repeated-name groups.
- 308 records sharing registered names.
- 10 represented states.
- Four company statuses.

Create meaningful optional dataset insights.

Possible visualizations:

A. Company status distribution

- Active.
- Amalgamated.
- Strike Off.
- Under Liquidation.

B. Geographic distribution

- Companies by state.

C. Incorporation history

- Companies by incorporation year or decade.

D. Paid-up capital distribution

- Meaningful capital ranges.
- Median capital.
- Distribution by status or state where useful.

E. Search ambiguity

- Unique registered names.
- Repeated-name groups.
- Previous-name coverage.

Use charts only when they provide genuine information.

Recommended chart types:

- Horizontal bar charts.
- Donut charts where appropriate.
- Time-series charts.
- Histograms.
- Summary metrics.

Implement:

- Accessible chart labels.
- Responsive sizing.
- Accurate legends.
- Tooltips.
- Keyboard-accessible alternatives.
- Indian currency formatting.
- Clear chart titles.
- Data tables where appropriate.

Keep analytics separate from the primary search experience.

Do not turn the search application into an unnecessarily complex financial dashboard.

Never fabricate chart data.

## 10. SPREADSHEETS — ANALYTICS DASHBOARD TEMPLATE

Use the available Analytics Dashboard template if accessible.

Create a development analytics workbook based on actual project measurements.

Suggested sheets:

- Dataset Overview.
- Company Status.
- State Distribution.
- Incorporation Analysis.
- Paid-up Capital.
- Search Evaluation.
- Test Results.
- Performance Metrics.
- Release Readiness.

Include:

- Actual dataset statistics.
- Exact CIN retrieval results.
- Current-name recall.
- Previous-name recall.
- Duplicate-name preservation.
- Typo Hit@1.
- Typo Hit@3.
- Typo Hit@5.
- Search latency.
- API latency.
- Browser test outcomes.
- Accessibility findings.

Use formulas and charts linked to measured data.

Do not enter fabricated benchmark results.

If the requested spreadsheet template is unavailable, create an equivalent workbook or structured project report.

## 11. SPREADSHEETS — FINANCIAL BUDGET TEMPLATE

Use the Financial Budget template to track development and operational expenses.

Include:

- GitHub hosting.
- Vercel hosting.
- Database hosting.
- Figma tools.
- AI development tools.
- Domain costs, if applicable.
- Runtime API costs.
- Estimated and actual expenses.
- Recurring and one-time expenses.

Distinguish:

- Existing subscriptions.
- Free-tier usage.
- New project expenses.
- Optional expenses.

Do not automatically purchase subscriptions or paid services.

Target zero additional project expenditure using authorized free-tier services wherever practical.

Do not confuse this project budget with company financial data in the fictional dataset.

## 12. SPREADSHEETS — PROJECT TRACKER TEMPLATE

Use the Project Tracker template to manage actual implementation progress.

Track:

- Dataset verification.
- Search engine.
- Figma design.
- Landing page.
- UI/UX fixes.
- Button and toggle audit.
- Animation implementation.
- Visualization development.
- Backend.
- Database.
- API integration.
- Accessibility.
- Responsive testing.
- Regression testing.
- GitHub publishing.
- Vercel deployment.
- Submission readiness.

Include:

- Task.
- Priority.
- Status.
- Dependencies.
- Acceptance criteria.
- Evidence.
- Actual completion date.
- Blockers.

Do not mark tasks complete without verification.

Keep spreadsheets as supporting engineering artifacts rather than mandatory application runtime dependencies.

## 13. PUBLIC EQUITY INVESTING, INVESTMENT BANKING AND LONGBRIDGE

Use relevant capabilities only for corporate-information presentation and design research.

Study appropriate interface patterns for:

- Company identification.
- Corporate profile presentation.
- Financial information hierarchy.
- Professional data tables.
- Company comparison.
- Status indicators.
- Enterprise information architecture.

Apply useful design principles to the FileSure company search interface.

Do not:

- Retrieve or attach live financial data to fictional companies.
- Generate stock recommendations.
- Produce investment valuations.
- Introduce investment banking functionality unrelated to the task.
- Misrepresent fictional paid-up capital as market capitalization.
- Display fabricated balance sheets.
- Add stock tickers or trading functionality.

The only company financial information available is what exists in the provided dataset.

If these plugins provide no material benefit, document that decision rather than forcing their use.

## 14. FLOOT AND BASE44

Use Floot and Base44 where available for:

- Rapid UX prototyping.
- Comparing alternative interface layouts.
- Reviewing application workflows.
- Testing component arrangements.
- Evaluating responsive design alternatives.
- Exploring implementation ideas.

Use findings to improve the existing application.

Do not create multiple competing production websites.

Do not replace the current Git repository unnecessarily.

Do not migrate the application to another hosting provider without approval.

The existing D:\FileSure\live workspace remains the authoritative implementation.

GitHub remains the source of truth.

Vercel remains the intended production deployment.

## 15. SALES PLUGIN — CUSTOMER EXPERIENCE REVIEW

Evaluate the application from the perspectives of:

- Chartered accountants.
- Lawyers.
- Compliance professionals.
- Company secretaries.
- Business owners.

Assess:

- Time required to find a company.
- Ease of distinguishing identical names.
- Discoverability of previous names.
- Ease of finding and copying a CIN.
- Filter usability.
- Clarity of search results.
- Professional credibility.
- Information readability.
- Mobile usability.

Identify and remove unnecessary friction.

Do not add lead-generation forms, CRM integrations, payment features or sales dashboards unrelated to the assessment.

## 16. FULL-STACK SYSTEM COMPLETION

Preserve and extend the existing architecture.

Use:

- React.
- TypeScript.
- Vite.
- Maintainable CSS or existing styling system.
- Shared validation schemas.
- Node.js-compatible backend.
- Vercel serverless API functions.
- PostgreSQL where authorized.
- Existing hybrid search engine.

Implement or verify:

GET /api/health

GET /api/companies/search

GET /api/companies/:cin

GET /api/filters

GET /api/insights, if dataset analytics are implemented.

Ensure the frontend actually communicates with the backend in full-stack mode.

Implement:

- Typed API clients.
- Request cancellation.
- Stale-response protection.
- Input validation.
- Structured errors.
- Retry handling.
- Loading states.
- Database integrity checks.

Never expose database credentials or API secrets.

Keep a documented static fallback if infrastructure blocks the assessment release.

Do not describe the fallback as a completed full-stack deployment.

## 17. SEARCH ENGINE VERIFICATION

Preserve all existing search functionality.

Verify and improve:

- Exact CIN matching.
- Exact registered-name matching.
- Previous-name matching.
- Partial matching.
- Case-insensitive matching.
- Legal abbreviation normalization.
- Token matching.
- Word-order variations.
- Typographical errors.
- Missing characters.
- Extra characters.
- Character substitutions.
- Adjacent transpositions.
- Duplicate-name preservation.
- Approximate CIN matching.
- Deterministic relevance ranking.

Use the existing Fuse.js and edit-distance implementation where appropriate.

Never deduplicate by company name.

Always identify companies using their unique CIN.

Never silently convert an approximate CIN into a confirmed legal identity.

State and status filters must remain effective across every search strategy.

## 18. COMPLETE EDGE-CASE AUDIT

Test and fix every applicable edge case.

Search input:

- Empty query.
- Whitespace-only query.
- One-character query.
- Very short query.
- Very long query.
- Pasted 10,000-character input.
- Unicode.
- Emoji.
- Punctuation.
- Special characters.
- HTML-like input.
- Script-like input.
- Multiple consecutive spaces.
- Invalid CIN.
- Partial CIN.
- Misspelled CIN.
- Exact CIN with incorrect filters.
- Former-name ambiguity.
- Duplicate registered names.
- Generic legal suffixes.
- Completely unrelated search terms.

Interaction edge cases:

- Rapid typing.
- Rapid filter changes.
- Repeated clicks.
- Double-clicking controls.
- Changing sorting while loading.
- Changing pages while filtering.
- Switching grid/list view.
- Switching themes.
- Opening and closing drawers.
- Browser refresh.
- Back and forward navigation.
- Deep-linked search.
- Mobile rotation.
- Keyboard-only interaction.
- Touchscreen interaction.

System edge cases:

- Dataset loading failure.
- Malformed CSV.
- Network failure.
- Slow network.
- API failure.
- Database failure.
- Clipboard permission failure.
- Invalid API response.
- Stale response arriving after a newer response.
- Unexpected empty results.
- Missing assets.

Provide meaningful messages and recovery actions.

Do not silently fail.

## 19. RESPONSIVE DESIGN AND ACCESSIBILITY

Verify actual browser behaviour at:

- 1920 × 1080.
- 1440 × 900.
- 1280 × 800.
- 1024 × 768.
- 768 × 1024.
- 430 × 932.
- 390 × 844.
- 360 × 800.
- 320 × 568.

Test:

- Horizontal overflow.
- Text clipping.
- Long company names.
- Long identifiers.
- Filter wrapping.
- Menu placement.
- Company-card readability.
- Dialog positioning.
- Chart resizing.
- Keyboard navigation.
- Focus order.
- Visible focus.
- Reduced motion.
- Colour contrast.
- Screen reader labels.
- Accessible toggle states.
- Touch targets.
- Browser zoom at 200%.

Target WCAG 2.2 AA compliance.

Do not claim compliance without adequate verification.

Use axe-core and manual accessibility checks.

## 20. AUTOMATIONS

Use the available Automations capabilities for relevant development workflows.

Where supported and approved, automate:

- Dataset integrity verification.
- Lint checking.
- Type checking.
- Unit testing.
- Search evaluation.
- Browser regression testing.
- Production builds.
- Deployment health checks.
- Broken-link checks.
- Release-readiness reporting.

Prefer GitHub Actions for reproducible repository automation.

Do not create unnecessary recurring background jobs.

Do not create external monitoring services that incur charges.

Do not schedule activities beyond the assessment without authorization.

## 21. PERFORMANCE OPTIMIZATION

Inspect actual runtime performance.

Optimize:

- Initial page loading.
- Search response times.
- Repeated rendering.
- Search-index creation.
- Asset loading.
- Chart rendering.
- Animation rendering.
- API response handling.
- Database access.
- Bundle size.
- Mobile responsiveness.

Use:

- Memoization where beneficial.
- Lazy loading of secondary analytics where justified.
- Efficient request cancellation.
- Appropriate caching.
- Optimized SVG assets.
- Reusable search indexes.

Measure actual results.

Do not optimize by removing necessary functionality.

Avoid unnecessary libraries and duplicated frameworks.

## 22. TESTING AND RELEASE GATES

Preserve the existing 127 unit tests and 52 browser tests reported by the previous implementation.

Independently verify their current counts.

Extend testing for:

- Buttons.
- Toggles.
- Theme switching.
- Search controls.
- Grid/list switching.
- Animations.
- Reduced motion.
- Dropdowns.
- Navigation.
- Mobile drawers.
- Charts.
- API integration.
- Database integration.
- Error recovery.
- Accessibility.
- Responsive behaviour.

Run available equivalents of:

npm run lint

npm run typecheck

npm run test

npm run test:e2e

npm run evaluate

npm run build

Test the production build in an actual browser.

Capture actual screenshots of:

- Desktop landing page.
- Mobile landing page.
- Search results.
- Former-name results.
- Duplicate-name results.
- Misspelled searches.
- No-results state.
- Filter interaction.
- Dark mode, if implemented.
- Grid and list layouts.
- Dataset visualization.
- Error recovery.

Do not fabricate screenshots or test results.

## 23. GITHUB INTEGRATION

Inspect the existing Git repository and remotes.

Preserve the existing working implementation.

Create incremental commits for verified improvements.

Check for:

- Secrets.
- Credentials.
- Personal files.
- Unrelated project files.
- Broken configuration.
- Missing dependencies.

Configure or improve GitHub Actions.

Use the correct repository.

Obtain approval before publishing publicly.

Never force-push or overwrite unrelated work.

Ensure the public repository contains all required source files.

## 24. VERCEL INTEGRATION

Inspect existing Vercel projects and deployment configuration.

Deploy the verified application to the correct Vercel project after approval.

Verify:

- Public access without sign-in.
- Correct dataset loading.
- Working search.
- State/status filtering.
- Working UI controls.
- Backend connectivity, where implemented.
- Database connectivity, where implemented.
- Responsive layouts.
- Refresh behaviour.
- Error recovery.
- Absence of exposed secrets.

Record the actual production URL.

Do not report deployment success without testing the deployed application.

## 25. DOCUMENTATION

Update:

README.md

docs/ARCHITECTURE.md

docs/DESIGN_SPEC.md

docs/UI_UX_AUDIT.md

docs/INTERACTION_AUDIT.md

docs/MOTION_SYSTEM.md

docs/EDGE_CASES.md

docs/PLUGIN_INTEGRATION.md

docs/DATASET_ANALYSIS.md

docs/SEARCH_EVALUATION.md

docs/API.md

docs/DATABASE.md

docs/TEST_RESULTS.md

docs/BROWSER_VERIFICATION.md

docs/PERFORMANCE.md

docs/ACCESSIBILITY.md

docs/DEPLOYMENT.md

docs/KNOWN_LIMITATIONS.md

docs/AI_STEERING.md

Avoid unnecessary duplication.

Document actual implemented functionality and actual findings.

## 26. AI TRANSPARENCY AND ASSESSMENT

Preserve all original AI conversations.

Maintain the ai-chats directory.

The developer will export original conversations as Markdown.

Do not rewrite conversations.

Do not generate fictional AI mistakes.

Do not fabricate before-and-after examples.

When a genuine problem is identified:

1. Reproduce it.
2. Record the original behaviour.
3. Explain the cause.
4. Implement a targeted fix.
5. Add a regression test.
6. Verify the corrected behaviour.
7. Record evidence.

The developer will explain the project personally in the required video.

Do not create a scripted interview response.

Do not submit the FileSure assessment automatically.

## 27. EXECUTION PRIORITY

Phase 1:
Inspect and preserve the existing application.

Phase 2:
Audit available integrations.

Phase 3:
Complete Figma design and UI/UX audit.

Phase 4:
Fix all applicable buttons, toggles and interactive controls.

Phase 5:
Improve landing page, responsive layouts and motion design.

Phase 6:
Implement edge-case handling.

Phase 7:
Complete full-stack integration where feasible.

Phase 8:
Add useful visualizations and supporting spreadsheet artifacts.

Phase 9:
Run complete regression, accessibility and performance checks.

Phase 10:
Publish to GitHub and Vercel after approval.

Prioritize core functionality, public deployment and mandatory submission requirements.

Optional plugin usage, analytics dashboards, visual enhancements and spreadsheet artifacts must not cause a missed submission deadline.

## 28. FINAL ACCEPTANCE REQUIREMENTS

Deliver:

- Fully working company search application.
- Professional responsive landing page.
- Functional interactive controls.
- Consistent UI/UX design.
- Accessible toggles.
- Purposeful animations.
- Verified edge-case handling.
- Reliable search and filtering.
- Actual dataset visualizations where implemented.
- Full-stack functionality where implemented.
- Actual Figma artifacts where available.
- Relevant spreadsheet artifacts where available.
- Passing production build.
- Verified automated tests.
- Public GitHub repository.
- Public Vercel production deployment.
- Genuine implementation evidence.
- Explicit remaining limitations.

Begin by inspecting D:\FileSure\live and the actual rendered application.

Do not respond with another theoretical plan.

Execute the work in reviewable stages, verify every completed operation and report actual outcomes.


---

## Codex replied

_2026-12-29 07:51 UTC_

I’ll read the new brief, inspect the current FileSure checkout, and use the Figma and Spreadsheets skills to check the design and the three requested templates. I’ll test the controls and animations in the running app.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

The checkout already has a working API and database. The supplied CSV matches the project copy byte for byte. I’ll keep the search engine, add an interactive insights page, and work on the controls and recovery states. I’m using the image generation skill for an original landing-page illustration and the three retained spreadsheet templates for the project workbooks.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `request_user_input_async`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`


---

## You typed

_2026-12-29 07:58 UTC_

Codex asked: The new brief asks for approval before release. Once the checks pass, may I push the redesign to the existing FileSure-project main branch and publish it to the linked filesure-project on Vercel? The three planning spreadsheets will stay outside the public repo.

Answer: do both


---

## Codex replied

_2026-12-29 07:58 UTC_

I’ll publish to both approved targets after verification. The new tests reproduced a malformed-response bug and confirmed the missing controls. I’ll use the same CSV-derived calculations for the insights page and API, then check the figures independently against the source.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`


---

## You typed

_2026-12-29 12:25 UTC_

# Files pasted by the user:

## "I’ll check which visualizations your CSV actually supports and focus on interac…": C:\Users\johnn\.codex/attachments/e9965dbe-ddbd-4198-b1de-487cf031729c/Pasted text.txt

## My request:
continue all and also do

### Pasted file, in full

I’ll check which visualizations your CSV actually supports and focus on interactive charts that help users discover companies, rather than adding unrelated financial dashboards.

import pandas as pd
p='/mnt/data/companies(3).csv'
d=pd.read_csv(p)
print(d.shape,d.columns.tolist())
print(d.status.value_counts().to_dict())
print(d.state.value_counts().to_dict())
print(d.name.nunique(),d.old_name.notna().sum())
print(d.incorporated.min(),d.incorporated.max())
print(d.paid_up_capital_inr.describe())
print(pd.to_datetime(d.incorporated).dt.year.floordiv(10).mul(10).value_counts().sort_index())
print(pd.crosstab(d.state,d.status).to_string())

Analyzed company registrations and capital data
Profiled company dataset structure and distributions

FileSure — Interactive Data Visualization and Analytics
Yes, interactive graphs are suitable for your FileSure application, provided that they help users discover, filter, compare and understand companies rather than simply decorating the website.

For chartered accountants, lawyers and business owners, interactive visualizations can make the application more useful and distinguish it from an ordinary company search page.

However, the company search must remain the primary feature. I recommend adding a compact analytics preview to the landing page and a separate Company Insights page for detailed interactive visualizations.
1. What your actual dataset supports
I analyzed your latest uploaded companies(3).csv. It contains enough information to support the following analytics.
Total companies600
Fictional company records
Active companies339
56.5% of records
Median paid-up capital₹2.33 Cr
Average paid-up capital₹2.38 Cr
Geographical coverage10
States and territories
Incorporation period1985–2024
40 calendar years represented
Distinct registered names424
Companies with previous names90
15% of records
2. Recommended interactive graphs
Visualization	Chart type	Suitability
Company status distribution	Interactive donut	Very high
Companies by state	Horizontal bar chart	Very high
State-wise status distribution	Stacked bar chart	Very high
Incorporation history	Column chart	High
Paid-up capital distribution	Histogram	High
State versus company status	Interactive heatmap	High
Company comparison	Horizontal bar chart	High
Registered and former-name coverage	Donut chart	Medium
Geographical company distribution	Interactive India map	Optional
Incorporation year versus capital	Scatter plot	Optional
Stock price movements	Candlestick chart	Not suitable
Revenue and profit forecasting	Forecast chart	Not supported by data
Your dataset has paid-up capital, but does not contain revenue, profits, share prices, assets, liabilities or historical financial statements. We should not invent those values.
3. Live interactive visualization prototype
The following interactive prototype uses the actual state and status counts from your uploaded dataset.

Try changing the state, selecting a company status or clicking one of the geographical distribution bars. The metrics and charts will update together.
Company Insights
Interactive dataset explorer
 Reset
Registered stateAll states
Company statusAll statuses
Matching companies600
of 600 total records
Dataset coverage100.0%
Current filter selection
Company status distribution
Active339 companies56.5%Amalgamated91 companies15.2%Strike Off85 companies14.2%Under Liquidation85 companies14.2%
Companies by state
CountShare
Delhi70Uttar Pradesh70Gujarat67Rajasthan65Karnataka62Maharashtra60West Bengal57Kerala52Tamil Nadu52Telangana45Click a state bar or status legend to filter the visualization.
 Copy filtered analytics dataSource: FileSure companies(3).csv · 600 fictional records
This is the kind of coordinated interaction I recommend implementing in your actual website. It is a prototype inside this conversation, not a change to your local application.
4. Incorporation history visualization
Your dataset contains company incorporation dates between 1985 and 2024.
045901351801985–891990–992000–092010–192020–24
Clicking a column in the implemented application should allow users to view companies incorporated during that period.

The first and last periods cover five years each, whereas the middle periods cover ten years. This must be communicated clearly to avoid misleading comparisons.
5. Interactive state-status heatmap
This is another useful visualization for a corporate intelligence platform.
Company status by state
Number of companies in each categoryState	Active	Amalg.	Strike off	Liquid.
Delhi	42	4	11	13
Gujarat	32	12	11	12
Karnataka	35	10	10	7
Kerala	29	12	6	5
Maharashtra	32	9	7	12
Rajasthan	36	12	7	10
Tamil Nadu	35	7	5	5
Telangana	24	5	9	7
Uttar Pradesh	40	13	10	7
West Bengal	34	7	9	7
Lower countHigher count
Selected category35 companies
Tamil Nadu · Active
Click any heatmap cell to inspect its value.
In the actual application, each cell should also offer a View matching companies action.
6. Where to place visualizations in the website
FileSure

Search

Insights
Find the right company.
Search by company name, previous name or CIN.
Search Indian companies
Search
600
Companies
339
Active
10
States
Explore company insights

View analytics
Company status
Incorporation history
Proposed landing page layoutI recommend three main sections in the application:
Page	Purpose
Home	Search-first landing page with compact dataset metrics
Company Search	Search results, filters, sorting and company details
Company Insights	Fully interactive charts, comparisons and drill-down analysis
You can implement these as routes or tabs depending on the existing architecture.
7. How to use your selected plugins
I reviewed the available Public Equity Investing, Investment Banking, Data visualization and Spreadsheets workflows. Their appropriate roles are:
Plugin	Application responsibility
Data	Statistical analysis, aggregation, chart selection and accuracy validation
Public Equity Investing	Inspiration for professional company comparison and financial information hierarchy
Investment Banking	Inspiration for corporate profiles, analytical layouts and financial data presentation
Spreadsheets	Independent aggregation and reconciliation of CSV-derived chart values
Skill Creator	Create a reusable local visualization development skill, if available
Figma	Chart components, responsive layouts, tooltips and interaction design
Claude Code	Implement the complete functionality
Codex	Independently verify chart calculations and interactions
The investment plugins should not be used to retrieve live equity information about these fictional companies. Their design principles are useful, but investment analysis itself is outside the project's scope.
8. Recommended visualization technology
Technology	Purpose
Recharts	React-based interactive charts
D3.js	Custom heatmaps or specialized visualizations, if needed
CSS transitions or Motion	Controlled chart animations
Figma	Visualization design system
React state	Coordinated chart filters
TypeScript	Typed datasets and aggregation functions
Vitest	Statistical correctness testing
Playwright	Interactive graph and browser testing
Existing backend API	Analytics responses if full-stack mode is implemented
Use Recharts as the primary charting library unless your application already contains a suitable alternative. Avoid installing several large charting libraries for a 600-record dataset.
9. Master prompt for Claude Code, Cursor and Codex
Paste the following into your existing coding-agent conversation.
FILESURE — ADVANCED INTERACTIVE DATA VISUALIZATION AND COMPANY INTELLIGENCE MASTER PROMPT
MASTER EXECUTION DIRECTIVE
Act as a principal data visualization engineer, senior full-stack developer, data scientist, corporate intelligence analyst, Figma UI/UX designer, motion designer, accessibility engineer and QA automation specialist.

Extend the existing FileSure company search application with professional, meaningful, fully interactive data visualizations.

Do not rebuild or replace the existing working application.

Do not stop at planning, static mockups, screenshots or theoretical recommendations.

Implement, execute, test, debug and verify the actual working visualization components.
1. Project context
Project: FileSure – Intelligent Company Search

Workspace:
D:\FileSure\live

Developer:
Karre John Hyde

Official requirements:
https://careers.filesure.in/project

Official dataset:
https://careers.filesure.in/public/data/companies.csv

Design reference:
https://www.filesure.in/

Submission deadline:
29 December 2026, 11:59 PM IST.

The primary assessment is intelligent company search. All new visualizations must complement that functionality and must not reduce search accuracy, accessibility, responsiveness or performance.
2. Plugin and skill discovery
Inspect the available integrations and skills:
- Data
- Public Equity Investing
- Investment Banking
- Spreadsheets
- Skill Creator
- Figma
- Claude Code
- Codex
- GitHub
- Vercel
Read the available skills before using them.

Use the Data plugin for analytical design, data aggregation, statistical validation and chart selection.

Use relevant Investment Banking and Public Equity Investing design principles for professional corporate information presentation.

Use Spreadsheets to independently reconcile calculated metrics.

Use Figma for visualization components, interactive states and responsive dashboard design.

If Skill Creator is available, create a reusable project-specific visualization skill with rules for data validation, chart selection, interaction design, accessibility, testing and financial metric definitions.

If Skill Creator is unavailable, use a local AGENTS.md or equivalent supported project instruction file.

Do not claim that unavailable integrations were successfully used.

Do not retrieve real equity market data for fictional company records.
3. Inspect and validate the actual dataset
Locate the original FileSure CSV and verify its integrity.

Required fields:
- company_number
- name
- old_name
- state
- incorporated
- status
- paid_up_capital_inr
Expected dataset observations:
- 600 company records.
- 600 unique company numbers.
- 424 distinct registered names.
- 90 records with former names.
- 339 Active companies.
- 91 Amalgamated companies.
- 85 Strike Off companies.
- 85 Under Liquidation companies.
- 10 represented states and territories.
- Incorporation dates between 1985 and 2024.
- Average paid-up capital approximately ₹2.38 crore.
- Median paid-up capital ₹2.33 crore.
- Minimum paid-up capital ₹2 lakh.
- Maximum paid-up capital ₹4.99 crore.
Independently recalculate all figures.

Never hardcode these values as the application's analytical results.

Calculate them dynamically from validated records.

Never fabricate missing financial data.
4. Preserve the existing application
Before implementation:
- Inspect Git status and existing changes.
- Inspect frontend architecture.
- Inspect backend and database status.
- Inspect the existing search engine.
- Inspect existing test suites.
- Verify the original production build.
- Identify reusable components.
- Create a safe local checkpoint.
Preserve all existing working search functionality.

Do not delete existing tests.
5. Application information architecture
Keep the landing page search-first.

Create or improve:

A. Home page
- Prominent intelligent company search.
- Compact dataset summary.
- Small interactive status visualization.
- Small incorporation or geographic visualization.
- Clear navigation to Company Insights.
B. Company Search page
- Existing intelligent search.
- State and status filters.
- Sorting.
- Company details.
- Result count.
- Optional expandable analytics for matching results.
C. Company Insights page
- Interactive dataset exploration.
- Global filters.
- Coordinated charts.
- Company comparison.
- Chart drill-down operations.
- Accessible data tables.
- Reset filters.
Use the existing routing system.

Do not introduce a large routing framework if unnecessary.
6. Implement professional Figma visualization components
Use the available Figma integration to design:
- KPI cards.
- Donut charts.
- Horizontal bar charts.
- Stacked bar charts.
- Histograms.
- Heatmaps.
- Scatter plots.
- Chart legends.
- Interactive tooltips.
- Chart filter controls.
- Chart loading states.
- Chart empty states.
- Chart error states.
- Company comparison panels.
- Responsive chart containers.
Create desktop and mobile designs.

Reuse the existing design system.

Define consistent semantic status colours:
- Active: green or teal.
- Amalgamated: blue or slate.
- Strike Off: red.
- Under Liquidation: amber.
Ensure colour contrast in light and dark themes.

Do not communicate status using colour alone.

Translate the actual design into functioning React components.
7. Visualization library
Inspect existing dependencies.

Prefer Recharts for standard React visualization components.

Use D3.js or custom accessible SVG only when a required visualization cannot be implemented effectively using the existing library.

Avoid unnecessary dependency duplication.

Use ResponsiveContainer or the equivalent supported responsive chart layout.

Lazy-load the detailed analytics page when beneficial.

Keep the primary company search page lightweight.
8. Implement company status distribution
Create an interactive donut chart for:
- Active.
- Amalgamated.
- Strike Off.
- Under Liquidation.
Features:
- Dynamic counts.
- Percentage breakdown.
- Hover tooltips.
- Interactive legend.
- Click-to-select status.
- Click again to deselect.
- Selected segment indication.
- Total count in the centre.
- Keyboard-accessible alternatives.
- Accessible data table.
Clicking Active must filter the relevant company results to Active.

The corresponding search filters must remain synchronized when navigating to those results.

Do not hardcode chart counts.
9. Implement geographical distribution
Create a sorted horizontal bar chart showing company counts by state.

Include:
- Delhi.
- Gujarat.
- Karnataka.
- Kerala.
- Maharashtra.
- Rajasthan.
- Tamil Nadu.
- Telangana.
- Uttar Pradesh.
- West Bengal.
Derive the available state list from the CSV.

Provide:
- Hover tooltips.
- Exact counts.
- Percentage mode.
- Count mode.
- Click-to-filter interaction.
- Selected-state indication.
- Reset selection.
- View matching companies action.
An interactive India map is optional.

If implemented, use an appropriately licensed and accurate geographical dataset and provide an equivalent accessible state list.

Do not allow the map to delay core application completion.
10. Implement state-wise status distribution
Create an interactive stacked bar chart.

X or category axis:
Registered state.

Series:
Company statuses.

Support:
- Absolute company count.
- Percentage composition.
- Interactive legend.
- State selection.
- Status segment selection.
- Tooltip with state, status and company count.
- Drill-down to matching company records.
Ensure every displayed total reconciles with the filtered dataset.
11. Implement incorporation history
Extract incorporation years from valid ISO dates.

Create:
- Annual incorporation count chart.
- Optional decade aggregation.
- Year-range selection.
- Hover tooltip.
- Click-to-view companies from the selected period.
Label the visualization accurately as the incorporation dates represented in the supplied dataset.

Do not describe it as the actual growth of the Indian corporate sector.

When comparing incomplete decades, clearly label their periods.

Do not perform future forecasting from this dataset.
12. Implement paid-up capital analytics
Create a histogram using non-overlapping capital ranges.

Suggested ranges:
- Below ₹50 lakh.
- ₹50 lakh to below ₹1 crore.
- ₹1 crore to below ₹2 crore.
- ₹2 crore to below ₹3 crore.
- ₹3 crore to below ₹4 crore.
- ₹4 crore to below ₹5 crore.
- ₹5 crore and above, if any records qualify.
Calculate:
- Minimum.
- Maximum.
- Mean.
- Median.
- Relevant quartiles.
- Record count.
Use consistent Indian currency formatting.

Provide:
- Hover tooltips.
- Click-to-filter capital range.
- Dynamic summary statistics.
- State and status segmentation.
- Exact INR values in accessible details.
Paid-up capital must never be labelled as company valuation, market capitalization, revenue, profit or total assets.
13. Implement interactive heatmap
Create a state-status heatmap.

Rows:
Registered states.

Columns:
Company statuses.

Cell value:
Number of companies in that state and status.

Support:
- Colour intensity based on record count.
- Exact numeric labels.
- Hover tooltip.
- Keyboard selection.
- Click-to-filter.
- Selected-cell indicator.
- View matching companies.
Use a consistent scale across the current heatmap.

Handle empty and zero-value cells correctly.
14. Optional company comparison
Allow users to select two to four companies by CIN.

Compare:
- Registered names.
- Previous names.
- Incorporation dates.
- Registered states.
- Company statuses.
- Paid-up capital.
Create a comparative paid-up capital bar chart.

Show exact INR values.

Use unique company numbers to distinguish identical company names.

Do not add investment recommendations, valuation rankings or unsupported risk scores.
15. Coordinated chart interaction
Implement one shared analytics filter state.

Support:
- Registered state.
- Company status.
- Incorporation year range.
- Paid-up capital range.
- Current search query when explicitly viewing result analytics.
Define clear filtering semantics.

All active filters must combine consistently.

Implement coordinated updates across:
- KPI cards.
- Donut chart.
- State distribution.
- Stacked bar chart.
- Incorporation history.
- Capital histogram.
- Heatmap.
- Data table.
Provide:
- Clear individual filter.
- Reset all filters.
- Selected-filter chips.
- Result count.
- Filtered dataset scope.
- View matching companies action.
When a chart is used as a filter control, retain sufficient context to let users select alternative categories rather than making every other category disappear unexpectedly.

Document whether each chart displays the currently filtered subset or the available category distribution under other filters.
16. Connect charts to intelligent company search
Visualization interactions must not be decorative.

Example workflow:
1. User opens Company Insights.
2. User clicks Tamil Nadu.
3. State filter becomes Tamil Nadu.
4. All applicable visualizations update.
5. User selects Active.
6. Combined filters show the corresponding records.
7. User clicks View matching companies.
8. Application opens company search results with those filters.
9. User can inspect individual company CINs.
10. User can clear or change filters.
Preserve the existing search engine and ranking behaviour.

Do not bypass the existing company search validation.
17. Live interaction and animation
Implement:
- Smooth chart transitions.
- Hover highlighting.
- Selected-segment highlighting.
- Animated but accurate value updates.
- Responsive tooltip positioning.
- Filter-change transitions.
- Controlled chart entrance effects.
- Clear selection feedback.
- Smooth navigation to matching companies.
Use restrained animation timings, approximately 150–400 milliseconds.

Respect prefers-reduced-motion.

Disable unnecessary motion when requested.

Do not animate every chart continuously.

Do not introduce artificial loading delays.

Prevent tooltip flickering, layout shifts and animation-related interaction failures.
18. Interactive chart edge cases
Handle and test:
- No matching records.
- Exactly one matching company.
- A zero-value category.
- All records having the same category.
- Very long company names.
- Very large capital amounts.
- Rapid filter changes.
- Rapid chart clicks.
- Repeated reset operations.
- Chart container resizing.
- Mobile screen rotation.
- Dark mode.
- Browser zoom.
- Slow API responses.
- API errors.
- Stale responses.
- Invalid date ranges.
- Invalid capital ranges.
- Missing data.
Never display NaN, Infinity or undefined values.

Never divide by zero.

When there are no matching records, show a useful empty state rather than a misleading empty chart.
19. Full-stack analytics integration
Inspect the existing backend implementation.

If the application already uses a functioning backend, extend it with a read-only analytics endpoint such as:

GET /api/insights

Support validated query parameters:
- state
- status
- yearFrom
- yearTo
- capitalMin
- capitalMax
- q, if appropriate
Return typed aggregate results.

Use the same authoritative company data as the search endpoint.

Prevent stale-response issues.

Do not introduce a database dependency solely for displaying charts.

If the current production application is client-side, use shared pure TypeScript aggregation functions over the validated CSV.

Clearly document the actual architecture.
20. Accessibility and responsive design
Verify charts at desktop, tablet and mobile widths.

Implement:
- Accessible chart titles.
- Meaningful axis labels.
- Semantic legends.
- Keyboard interactions.
- Accessible data-table alternatives.
- Visible focus indicators.
- Status labels that do not depend on colour.
- Reduced-motion support.
- Touch-friendly controls.
- Responsive tooltips.
- Appropriate text wrapping.
No horizontal page overflow.

Do not make hover the only method of accessing chart information.
21. Spreadsheet-based statistical verification
Use the Spreadsheets capability when available to create or update an independent analytical reference workbook.

Suggested sheets:
- Source Data.
- Dataset Summary.
- Company Status.
- State Distribution.
- State-Status Matrix.
- Incorporation History.
- Paid-up Capital.
- Visualization Validation.
Use formulas, pivot tables or independently calculated summaries.

Reconcile workbook results against application chart values.

Do not embed a spreadsheet service as a required production dependency.

Save supporting artifacts only when they provide actual verification value.
22. Required automated tests
Add unit tests for:
- Record counting.
- Status aggregation.
- State aggregation.
- Combined filtering.
- Year grouping.
- Capital bin boundaries.
- Mean calculation.
- Median calculation.
- Empty datasets.
- Zero denominators.
- Heatmap values.
- Duplicate-name preservation.
- Company comparison by CIN.
Add browser tests for:
- Chart rendering.
- Tooltip behaviour.
- Chart selection.
- Legend selection.
- State selection.
- Status selection.
- Filter synchronization.
- Reset controls.
- View matching companies navigation.
- Mobile layout.
- Keyboard operation.
- Reduced motion.
- Dark mode, if supported.
Verify actual rendered charts, not only the presence of chart container elements.

Retain all previous search tests.
23. Suggested project structure
Adapt the existing architecture rather than unnecessarily replacing it.

src/
analytics/
aggregations.ts
filters.ts
capitalStatistics.ts
incorporationHistory.ts
analyticsTypes.ts
components/
analytics/
AnalyticsOverview.tsx
AnalyticsFilters.tsx
MetricCard.tsx
StatusDonutChart.tsx
StateBarChart.tsx
StateStatusStackedChart.tsx
IncorporationChart.tsx
CapitalHistogram.tsx
StateStatusHeatmap.tsx
CompanyComparison.tsx
AccessibleDataTable.tsx
pages/
CompanyInsights.tsx
hooks/
useAnalytics.ts

tests/
analytics.test.ts
analyticsFilters.test.ts

e2e/
analytics.spec.ts

docs/
VISUALIZATION_DESIGN.md
ANALYTICS_VALIDATION.md
TEST_RESULTS.md

Use existing naming conventions and architecture where appropriate.
24. Final verification and deployment
Run:
- Lint.
- Type checking.
- Existing unit tests.
- New analytics tests.
- Existing search browser tests.
- New visualization browser tests.
- Production build.
Verify the real application in a browser.

Capture actual desktop and mobile screenshots.

Compare chart values against independently calculated CSV statistics.

Measure the effect of chart dependencies on bundle size and page performance.

Preserve all previous functionality.

Commit verified changes to the correct Git repository.

Publish to GitHub and deploy to Vercel after approval.

Verify the live deployment publicly.
25. Final delivery report
Provide:
- Implemented visualizations.
- Actual interactive functionality.
- Data validation results.
- Figma links where successfully created.
- Spreadsheet validation artifacts where created.
- Unit and browser test results.
- Performance measurements.
- Actual bugs discovered and fixed.
- Public deployment status.
- Remaining limitations.
Never fabricate analytics values, test results or plugin usage.

Do not automatically submit the FileSure application.

Prioritize mandatory assessment requirements and public deployment.

Begin by inspecting the current application and dataset, then implement the status donut chart, geographical bar chart and coordinated filters before proceeding to optional visualizations.
10. Final implementation priorities
1
Company status donut chart
Interactive status filtering.
2
State-wise bar chart
Geographical discovery and drill-down.
3
Coordinated filters
Connect all charts to actual company search.
4
Incorporation chart
Year-based company discovery.
5
Paid-up capital histogram
Financial metadata distribution.
6
Heatmap
Combined state and status exploration.
7
Company comparison
Optional comparison of selected legal entities.
Since your submission deadline is tonight, I would prioritize the first three features and add the remaining visualizations only if your working application, GitHub repository and Vercel deployment are already secure.

The strongest feature is not simply displaying graphs — it is allowing users to click a graph and immediately discover the corresponding companies. That demonstrates UI/UX design, data engineering, state management, software architecture and real functionality together.

The dataset statistics and interactive prototypes above are based on your uploaded CSV. I have not modified your local application, created a Figma file or deployed these visualizations; the master prompt directs your coding agent to carry out that implementation.


---

## Codex replied

_2026-12-29 12:25 UTC_

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

The working branch advanced while I was testing. It now includes another UI pass, updated pagination, and a basic Insights page. I’ll preserve that work and build the new chart interactions on top. The key check is that a selected bar or heatmap cell opens exactly the same CINs in search, including companies that share a name.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

The new brief adds year and capital filters, linked charts, and comparison by CIN. I’ll use the coding and skill-creator guidance to make those rules reusable. I found an existing test that expects a chart click to open search immediately, so I’ll preserve that shortcut and add controls for combining selections before opening results.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

I’m connecting the charts and comparison controls to the same filters as search. I’ll check that the selected companies match by CIN and that Back restores the chart selections.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

The linked-filter, comparison, and mobile accessibility tests now pass. I fixed a keyboard-focus issue in the chart. Figma’s Starter plan blocked the design update, so I’m verifying the layout in the running app and reconciling the chart values against the CSV in Excel.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

The release checks passed with 149 unit and service tests, 87 static browser tests, and 29 API browser tests. The spreadsheet check matched all 600 CINs, all 40 state and status combinations, the annual counts, and the capital bands. I’ll verify the hosted version after publishing.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

The final browser run passed all 30 API tests, including a new test that delays an older response until the newer filter selection has loaded. I also checked the desktop and phone layouts. I’m pushing the reviewed changes to `main` and will check the public site against the local results.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

The public site returned the same 35 CINs for Tamil Nadu and Active across the charts and both search pages. I verified drill-down and Back at 1280 and 390 pixels. The phone screenshot also caught two tooltips showing at once, so I’m fixing that and testing the ring slices directly.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

The tooltip fix is live. On the phone layout, selecting the same ring slice again restored all 600 companies. A touch test also confirmed that the stacked chart selected the matching heatmap cell without horizontal overflow. I’m waiting for GitHub’s final browser job.

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

**FileSure is live on Vercel, and both GitHub checks passed on `main` at `a09ff18`.** [Open the app](https://filesure-project-kappa.vercel.app/) · [Explore Insights](https://filesure-project-kappa.vercel.app/#insights) · [GitHub release](https://github.com/KarreJohnHyde/FileSure-project/commit/a09ff18) · [CI results](https://github.com/KarreJohnHyde/FileSure-project/actions/runs/52531835913)

The release updates the responsive landing page, theme and layout toggles, keyboard controls, and reduced-motion effects. Insights now links the status ring, state bars, stacked bars, heatmap, incorporation history, and paid-up capital bands to company search. You can compare two to four companies by CIN.

**Verification passed** across 149 unit and service tests, 87 static browser tests, and 31 API browser tests. The production CSV matched the supplied file byte for byte. Selecting **Tamil Nadu → Active** returned the same 35 CINs in Insights and across both search pages. I verified drill-down and Back at desktop and phone widths. [Validation report](https://github.com/KarreJohnHyde/FileSure-project/blob/main/docs/ANALYTICS_VALIDATION.md)

On production, the first search took 399 ms. Across 24 subsequent page requests, 95% finished within 92 ms. The API build’s compressed JavaScript measured 93.89 kB for the entry page and 98.82 kB for Insights, which loads on demand.

**Two limitations remain.** Figma’s Starter plan blocked the design update. The live API uses an embedded PostgreSQL snapshot because the managed Supabase connection still requires authentication. The budget shows projected additional costs of $0. Actual spending is unreported.

The three workbooks are outside the public repository. All 19 spreadsheet validation checks passed.

[Analytics dashboard](<D:/FileSure/outputs/filesure-ux-20261229/Linked FileSure Analytics Dashboard.xlsx>) · [Project budget](<D:/FileSure/outputs/filesure-ux-20261229/Linked FileSure Project Budget.xlsx>) · [Project tracker](<D:/FileSure/outputs/filesure-ux-20261229/Linked FileSure Project Tracker.xlsx>)

The assessment remains unsubmitted.


---

## You typed

_2026-12-29 14:02 UTC_

\
FileSure missing package.json error\
Opus 5.6 · 537.6k tokens in context\
\
Current list prices for optional upgrades\
26s · 84.7k tokens\
\
Read Figma MCP rate limits\
32s · 37.6k tokens


---

## Codex replied

_2026-12-29 14:02 UTC_

I’ll check where the missing `package.json` error came from, then look for the upgrade pricing and Figma limit details in the project notes.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `wait`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

**FileSure’s `package.json` is in `D:\FileSure\live`.** The terminal opened in `D:\FileSure`, one folder above it. I verified that the production build passes from the parent folder with `npm.cmd --prefix .\live run build`.

To start the app and API from `D:\FileSure`, run this in PowerShell:

```powershell
npm.cmd --prefix .\live run dev:api
```

**Optional upgrades** total **$61/month, or $732/year**, at the published base rates. That assumes one [Vercel Pro seat](https://vercel.com/docs/plans/pro-plan) at $20/month, one [Supabase Pro project](https://supabase.com/pricing) at $25/month, and one [Figma Professional Full seat](https://www.figma.com/pricing/) at $16/month billed annually. Taxes and usage overages are extra. No purchases were made.

**Figma MCP** allows up to 20 calls per month on Starter. Professional allows up to 200 per day with a Dev seat or 5,000 per day with a Full seat. Some tools are exempt. The connector blocked the earlier design update, and I couldn’t verify the account’s remaining quota or reset date. [Figma’s rate-limit guide](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/)


---

## You typed

_2026-12-29 14:56 UTC_

1. Export your remaining AI chats, including this one.
2. Record the video.
3. Submit the assessment.


---

## Codex replied

_2026-12-29 14:57 UTC_

I’ll check the assessment instructions and existing chat exports first, then prepare the recording and verify what the submission form requires.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

The repository already has ChatGPT and Claude Code exports. I found the local Codex conversation for this session and will check it against the existing files. The project notes call for a personal explanation, so I’ll use the Computer Use skill to check the submission requirements and see what I can record directly.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `js` - Checking for the FileSure application and recording window

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

FileSure’s email asks for about five minutes of you explaining the project in your own words, without a script. I’ll record the live app walkthrough and prepare a local way for you to add your own narration. The deadline listed is 11:59 p.m. IST on December 29.

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

> Tool: `exec`

