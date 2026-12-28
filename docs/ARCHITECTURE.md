# Architecture

One static page. The browser downloads the CSV (61 kB) and does everything else itself.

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
| Very long input freezes the page | Searches stop at 200 characters, unless a company number is inside the text |
