# Tools and plugins

What was asked for, what could be reached, and what was really done. Checked on 29 December 2026 from
Claude Code. "Not used" is a decision, not a fault, unless it says otherwise.

## Used

| Tool | Connection | What it did | Result | Limits |
| --- | --- | --- | --- | --- |
| Claude Code | This session | Audit, fixes, tests, charts, documents, workbooks | The commits after `fe500a5` | |
| Codex | A separate app on the same computer | The API, the database and the redesign, before this audit | Commits up to `fe500a5` | Its own chat has to be exported there |
| GitHub | Connected, through Git | The repository, and Actions on every push | [CI](../.github/workflows/ci.yml) runs lint, types, unit and browser tests, the release build and the data check | |
| Vercel | Connected | Read the projects, deployments and documentation. Hosts the site | Moving the functions to Mumbai, in `vercel.json` | Free plan |
| Browser automation | Playwright and Chrome tools | Layout audit at ten sizes, behaviour checks, Lighthouse, screenshots | [Audit](UI_UX_AUDIT.md), [screenshots](BROWSER_VERIFICATION.md) | Chromium only |
| Spreadsheets | Excel on this computer | Built three workbooks and recalculated them | Kept outside this public repository, as asked | |
| Analytics Dashboard template | Found on disk | Copied, then filled with measured results | A workbook with a dashboard and nine sheets | |
| Financial Budget template | Found on disk | Copied. The sales model was replaced by project costs | New spending: 0. Optional upgrades would be $732 a year | The price of the AI plans is not known here |
| Project Tracker template | Found on disk | Copied, with 24 real tasks and a two-hour chart | A workbook with evidence for each finished task | |

## Partly used

| Tool | Connection | What happened |
| --- | --- | --- |
| Figma | Connected, free Starter plan | The file was read, and new colours, sizes, parts and screens were planned from the page. Every write was refused: the plan allows 20 connector calls a month and they were used up. **Nothing in the file changed.** It still shows the earlier design. The current one is in [the design spec](DESIGN_SPEC.md) |
| Automations | A Codex feature, not reachable here | GitHub Actions already runs every check on each push, so nothing else was scheduled |

## Not used

| Tool | Connection | Why |
| --- | --- | --- |
| Floot | Connected. It holds one unrelated project | A prototype there would be a second version of a page that already exists |
| Base44 | Instructions only, not signed in | The same reason |
| Creative Production | A Codex plugin. Its instructions were read | It makes campaign images inside its own app. The two drawings needed here are small SVGs in the code |
| Public Equity Investing | A Codex plugin. Its company profile guide was read | It is for real listed companies and says not to use it for private ones. This list is fictional |
| Investment Banking | A Codex plugin | Deals and valuations have no place in a company search |
| Longbridge | A Codex plugin, not reachable here | It gives live market data. Attaching that to fictional companies would mislead |
| Sales | A Codex plugin | Its tools are for calls, accounts and forecasts. The review by type of user it was asked for is in [the audit](UI_UX_AUDIT.md#through-the-eyes-of-the-people-who-would-use-it) |

No paid service was started, nothing was installed in the project, and no company or personal data was
sent to any of the tools in the last table.

## Linked insights update

- Figma returned the Starter tool limit when reading the design for this pass. The existing design link is historical. No new Figma frames were saved.
- For the architecture diagram, Figma created one FigJam file and then refused the drawing because of the same monthly limit, so that file is empty. The diagram was drawn as [an SVG](diagrams/system-architecture.svg) and a Mermaid flowchart in [the architecture document](ARCHITECTURE.md) instead.
- Spreadsheets extended the three existing template workbooks outside Git. A separate CSV read compared company identifiers, capital, dates, category totals and annual counts with the actual aggregation output.
- GitHub Actions runs the existing npm gates, including the new tests. The CLI uses the linked Vercel project. No new schedule, external data feed or paid service is required.
- Paid-up capital, dates and company identities use the supplied register. The financial views use no security quotes, projections or live account information.
