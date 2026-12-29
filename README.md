# FileSure company search

A search page over FileSure's list of 600 made-up companies. It finds the right one by name, former
name or company number, even when the spelling is off.

**Live page:** https://filesure-project-kappa.vercel.app

![A misspelt search, read as Manthan Logistics](docs/screenshots/desktop-misspelt.png)

## Filter the register from a chart

Use **Explore results** to carry a name, former name or CIN into Insights. Select a state and a status, then **View matching companies**. Back restores the selected scope. Pick a year or capital band to narrow results, or select a heatmap cell to apply two filters at once. Pin up to four CINs for comparison.

[Chart guide](docs/VISUALIZATION_DESIGN.md) · [Independent checks](docs/ANALYTICS_VALIDATION.md) · [Measured page costs](docs/PERFORMANCE.md)

## Linked company insights

Explore results carries the current search into Insights. Choose a state, then a status. **View matching companies** returns the corresponding company numbers in search. Select a registration year, apply inclusive year and paid-up capital ranges, or pick both state and status in one heatmap cell. Pins let you compare two to four companies by CIN. Back restores the chart scope. Reset all removes the search and filters. The [chart guide](docs/VISUALIZATION_DESIGN.md) explains the denominators and the [CSV checks](docs/ANALYTICS_VALIDATION.md) reconcile them.

## What it does

| You type | You get |
| --- | --- |
| `Manthn Logstics` | The Manthan Logistics companies, and a note on how the search was read |
| `Everline Foods` | Quillon Agro India Private Limited, marked as formerly Everline Foods Pvt Ltd |
| `Kaveriya Trading Pvt Ltd` | All five companies with that name, with state, date, capital, status and number side by side |
| `U63241UP2023PTC100001` | "No exact match", then the closest number with the differing digit marked |
| `Manthan Logistics TG 1997` | The one in Telangana from 1997 first, its namesakes after |
| `100274` | The company whose number contains it |
| `Manthan Logistics` in Gujarat | "No company in Gujarat matches", and the states that do have one |
| `Reliance Foods` | "No company matches", what to try next, and the part of the search that does match |

Every search has its own web address, so it can be shared, bookmarked and reached with Back.

There is also a list and a grid, a dark theme that follows your device, and an
[Insights page](https://filesure-project-kappa.vercel.app/#insights) with linked filters, annual registrations and company comparisons.

| Dark | Insights | Phone |
| --- | --- | --- |
| ![Start page in the dark theme](docs/screenshots/desktop-dark.png) | ![Companies by year of incorporation](docs/screenshots/desktop-insights-years.png) | ![Start page on a phone](docs/screenshots/phone-start.png) |

## Start here

The [live site](https://filesure-project-kappa.vercel.app) uses a read-only PostgreSQL snapshot inside the Vercel functions.
The [source repository](https://github.com/KarreJohnHyde/FileSure-project) also supports an external PostgreSQL connection.
See the [API](docs/API.md), [database setup](docs/DATABASE.md),
[release instructions](docs/DEPLOYMENT.md) and [browser checks](docs/BROWSER_VERIFICATION.md).

## Run it

Needs Node 22.12 or newer.

```bash
git clone https://github.com/KarreJohnHyde/FileSure-project.git
cd FileSure-project
npm ci
npm run dev:api
```

On the computer where it is already set up:

```powershell
cd D:\FileSure\live
npm run dev:api
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks and builds the page into `dist` |
| `npm test` | Unit, database, search and HTTP regression checks |
| `npm run db:seed` | Create or update the register and compare every field to the supplied CSV |
| `npm run dev:api` | Run React and the API together with embedded PostgreSQL |
| `npm run build:api` | Build the API-connected website for Vercel |
| `npm run test:api` | 32 browser tests of the page and API together |
| `npm run check:release` | After build:api, test the production client against the HTTP functions |
| `npm run test:e2e` | 93 browser tests from 320 to 2560 px, light and dark, with accessibility checks |
| `npm run lint` | Code rules, including "the search engine may not use React" |
| `npm run audit:data` | Checks the CSV and rewrites [docs/DATASET_ANALYSIS.md](docs/DATASET_ANALYSIS.md) |
| `npm run evaluate` | Measures search quality and rewrites [docs/SEARCH_EVALUATION.md](docs/SEARCH_EVALUATION.md), about a minute |

The browser tests need Chromium once: `npx playwright install chromium`.

For the static fallback run `npm run dev` or `npm run build` and `npm run preview`.
Keep VITE_DIRECTORY unset for these commands. An API error always offers retry.

## How it works

![How the browser, Vercel, the search service and the register connect](docs/diagrams/system-architecture.svg)

The hosted page requests ranked results from [five Node endpoints](docs/API.md). Each reads a validated
PostgreSQL snapshot. The static build runs the shared search code directly in the browser.

The 600 names are built from about 40 different words. So each typed word is first corrected against
those words, and only then are companies ranked. That finds misspelt names without returning
companies that merely look similar.

- [Requirements](docs/REQUIREMENTS.md): what FileSure asked for, and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): the parts, a flowchart of one search, and a real example traced from input to result
- [Decisions](docs/DECISIONS.md): what was chosen, and what was turned down
- [Search quality](docs/SEARCH_EVALUATION.md) and [test results](docs/TEST_RESULTS.md)
- [Known limits](docs/KNOWN_LIMITATIONS.md)
- [Design](docs/DESIGN_SPEC.md) and [motion](docs/MOTION_SYSTEM.md)
- [Interface audit](docs/UI_UX_AUDIT.md), [every control](docs/INTERACTION_AUDIT.md) and [edge cases](docs/EDGE_CASES.md)
- [Accessibility](docs/ACCESSIBILITY.md) and [performance](docs/PERFORMANCE.md)
- [Tools and plugins used](docs/PLUGIN_INTEGRATION.md)
- [Working with AI on this](docs/AI_STEERING.md), with the full chats in [ai-chats](ai-chats)
