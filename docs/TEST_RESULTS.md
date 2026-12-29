# Test results

Run on 29 December 2026 on Windows with Node 24.22.1 and Chromium. The Lighthouse scores come from the earlier Linux run on 28 December.

| Check | Result |
| --- | --- |
| Company list | 600 rows accepted, 0 rejected |
| Types and code rules | No errors |
| Unit tests | 128 of 128 passed |
| Browser tests | 52 of 52 passed, at 1440, 1280, 768, 390 and 320 px wide |
| Accessibility (axe), six states at each of the five sizes | No violations |
| Lighthouse, phone and laptop | 100 in performance, accessibility, best practices and SEO, on the local production build, before the last three changes to the search |
| Page weight | JavaScript 88 kB and CSS 5 kB, compressed; the list is 61 kB before compression |
| Search time | Median 0.75 ms, 95th percentile 1.12 ms |

Search quality has [its own report](SEARCH_EVALUATION.md).

## Search and keyboard regressions

Three checks failed before the fixes and passed afterward. Clearing an alphabetical
query now restores relevance for the next search. Show more focuses the first
new company. Arrowing up keeps the focused name below the sticky search field.

## Not tested

- Safari and Firefox
- A real phone; phone sizes were emulated
- A real screen reader; axe checks the markup only
