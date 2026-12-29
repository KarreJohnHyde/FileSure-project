# FileSure company search

A search page over FileSure's list of 600 made-up companies. It finds the right one by name, former
name or company number, even when the spelling is off.

**Live page:** https://filesure-project-kappa.vercel.app

![A misspelt search, read as Manthan Logistics](docs/screenshots/desktop-misspelt.png)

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

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks and builds the page into `dist` |
| `npm test` | 128 unit tests of the search and the data checks |
| `npm run test:e2e` | 49 browser tests at five screen sizes, with accessibility checks |
| `npm run lint` | Code rules, including "the search engine may not use React" |
| `npm run audit:data` | Checks the CSV and rewrites [docs/DATASET_ANALYSIS.md](docs/DATASET_ANALYSIS.md) |
| `npm run evaluate` | Measures search quality and rewrites [docs/SEARCH_EVALUATION.md](docs/SEARCH_EVALUATION.md), about a minute |

The browser tests need Chromium once: `npx playwright install chromium`.

## How it works

The page loads the CSV, checks every row, and builds the search in the browser. There is no server,
database, API key or sign-in.

The 600 names are built from about 40 different words. So each typed word is first corrected against
those words, and only then are companies ranked. That finds misspelt names without returning
companies that merely look similar.

- [Requirements](docs/REQUIREMENTS.md): what FileSure asked for, and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): the parts, and one search traced from input to result
- [Decisions](docs/DECISIONS.md): what was chosen, and what was turned down
- [Search quality](docs/SEARCH_EVALUATION.md) and [test results](docs/TEST_RESULTS.md)
- [Known limits](docs/KNOWN_LIMITATIONS.md)
- [Design](docs/DESIGN_SPEC.md)
- [Working with AI on this](docs/AI_STEERING.md), with the full chats in [ai-chats](ai-chats)
