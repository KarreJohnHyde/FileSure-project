# Architecture

![The page in the browser sends a search to read-only API routes on Vercel. The search service in Mumbai reads 600 companies from a PostgreSQL register, which an import fills from companies.csv after checking every row.](diagrams/system-architecture.svg)

The live page shows a shorter version under **About**. The drawing is an [SVG file](diagrams/system-architecture.svg), so it can be
dropped into Figma or FigJam and edited there.

## How one search is decided

```mermaid
flowchart TD
    typed(["Someone types a search"]) --> kind{"What was typed?"}
    kind -->|"Nothing"| all["List all 600 companies"]
    kind -->|"Too long or too general"| explain["Say why, and what to type instead"]
    kind -->|"A company number"| number["Look for the exact number, part of one, or one up to 2 characters off"]
    kind -->|"A name"| words["Compare each word with the words in the register"]
    words --> score["Score all 600 on current and former names"]
    number --> found{"Any match?"}
    score --> found
    found -->|"No"| none["Say so, and suggest what to try"]
    found -->|"Yes"| filters["Apply state, status, year and capital filters"]
    all --> filters
    filters --> left{"Any left?"}
    left -->|"No"| hidden["Say the filters hide them, and which states have one"]
    left -->|"Yes"| show(["Show them, how the search was read, and namesakes side by side"])
```

The section [One search, from input to result](#one-search-from-input-to-result) follows a real example through these steps.

## Request path

React reads the URL and sends a typed GET request. A change of query, status, state or sort cancels
earlier work. A 100 ms delay on the first page avoids a network round trip for each keystroke.
When filters change, the controls keep their focus as the old list is replaced by a loading state.
Previous and Next replace the page. Show more appends at most 25 rows and focuses the first new name. Opening a row requests the
exact company number and its related companies separately. React converts wire arrays back to sets
and maps for the same highlighting and facet controls as the browser-only build.

The Vercel entry points share one HTTP adapter, database reader and directory service. A server
instance coalesces concurrent loads, keeps an index for 60 seconds and retries after failures.
Every instance reads a complete, verified snapshot. The hosted embedded database is seeded once
per cold instance. A pooled PostgreSQL URL takes precedence. Neither connection information nor
database code is needed by the browser. The snapshot is deliberately public, fictional data.

Ranking uses the existing browser-independent engine. Facets count matches under the other filter.
All filters and sorting precede slicing. With N companies, input length L and V vocabulary terms,
a number scan touches O(N) identifiers of fixed length. A general word search can compare each typed
word to V terms using edit distance, then score all records. A full sort costs O(N log N).
The register and name maps use linear space in the source text. For a large register, use indexed
candidate selection before ranking and a versioned cache shared between functions.

## Static fallback

The following original data path applies to the CSV-only build. The production search function
reuses the same ranking code after the PostgreSQL read.

```text
companies.csv
     |
     v
validateCompanies   checks every row; reports a bad one with its line number
     |
     v
createSearchEngine  learns the ~40 words the names use; built once, after loading
     |
     v
search(query, state, status, sort)
     |-- parseQuery       number, name, too long, too general, or nothing to search for?
     |-- findByNumber     exact, then part of a number, then up to two characters off
     |-- rankNames        scores current and former names
     |-- filters          state and status, after ranking, with counts for each option
     v
SearchResponse      companies, why each one matched, and how the search was read
     |
     v
groupHits           splits the companies into the sections that get a heading
     |
     v
React components    show the sections; make no search decisions
```

| Folder | Job | May use React? |
| --- | --- | --- |
| `src/data` | Load and check the CSV | No |
| `src/search` | Everything about finding companies | No, enforced by the linter |
| `src/hooks` | Loading state, and the search kept in the web address | Yes |
| `src/components` | What people see | Yes |
| `server`, `api` | The register, the directory service and the HTTP functions | No |
| `scripts` | The dataset report and the search measurements | No |

Because the engine is a plain function, the unit tests, the evaluation script and the page all use
the same one.

## One search, from input to result

Someone types `Manthn Logstics` and picks Telangana.

1. The web address becomes `?q=Manthn+Logstics&state=Telangana`. The page reads its state from there.
2. `parseQuery` finds no company number, so it splits the text into `manthn` and `logstics`.
3. Each word is compared with the register's own words. `manthn` is one letter from `manthan`, and
   `logstics` is one letter from `logistics`. Nothing else is as close.
4. `rankNames` scores all 600 companies on how much of the search they cover, how closely, and how
   much of the name is left over. The first word of a name counts most, "Private Limited" least.
   Seven companies pass.
5. The state filter leaves two. The menus still show how many each other state would give.
6. The page says it searched for "Manthan Logistics" and what was typed, and marks both companies as
   sharing a name so the reader compares number and date.

## What could go wrong, and what checks it

| Risk | Check |
| --- | --- |
| The CSV fails to load, or a web page arrives instead | An error with a Try again button; browser tests for both |
| A row is broken | It is skipped, counted on the page and named in the console; never dropped silently |
| A wrong company looks right | Near numbers are labelled and marked; spelling corrections are stated |
| A company is hidden by its namesake | Tests look up all 600 companies by number and by name |
| Ranking gets worse after a change | `npm run evaluate` compares it with fixed misspelt searches |
| Very long input freezes the page | Searches stop at 200 characters, in API mode |

## Coordinated insights

The directory takes a consistent snapshot of the validated companies. Its search engine and range predicate also feed src/data/explore.ts. The HTTP handler validates parameters and calls the same aggregator the CSV client calls. In both modes, matching rows stay identified by company number. The chart request cancels when the selection changes or the page closes. The last rendered values stay visible with an updating message and result navigation is disabled until the response belongs to the current filters. Selection is in browser history. Comparisons stay in React context and clear on reload.
