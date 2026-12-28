# Rules for anyone changing this project, human or AI

- `public/data/companies.csv` is FileSure's file. Never edit it, and never invent company facts.
- The company number is the only identifier. 308 of the 600 companies share their name, so never merge or key by name.
- `src/search` and `src/data/validateCompanies.ts` stay free of React and the browser. The linter enforces this for `src/search`.
- A near-miss company number is never shown as a match. It is labelled and the difference is marked.
- Fix a bug by writing the failing test first.
- Work out expected results from the CSV, not by calling the search engine.
- `docs/DATASET_ANALYSIS.md` and `docs/SEARCH_EVALUATION.md` are generated. Run the script, do not edit the numbers.
- Report only results you measured. If something was not tested, say so.
- Before finishing: `npm run lint && npm test && npm run build && npm run test:e2e`. After changing how the search ranks, also run `npm run evaluate`.
- Look at the page at 390 and 1280 px after a visual change. Tests do not see everything.
