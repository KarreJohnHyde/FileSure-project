# Test results

Run on 29 December 2026, on Linux with Node 22.24 and Chromium.

| Check | Result |
| --- | --- |
| Company list | 600 rows accepted, 0 rejected |
| Types and code rules | No errors |
| Unit tests | 128 of 128 passed |
| Browser tests | 49 of 49 passed, at 1440, 1280, 768, 390 and 320 px wide |
| Accessibility (axe), six states at each of the five sizes | No violations |
| Lighthouse, phone and laptop | 100 in performance, accessibility, best practices and SEO, on the local production build, before the last three changes to the search |
| Page weight | JavaScript 88 kB and CSS 5 kB, compressed; the list is 61 kB before compression |
| Search time | Median 1.3 ms, 95th percentile 1.8 ms |

Search quality has [its own report](SEARCH_EVALUATION.md).

## Not tested

- Safari and Firefox
- A real phone; phone sizes were emulated
- A real screen reader; axe checks the markup only
