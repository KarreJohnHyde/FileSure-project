# Browser verification

Chromium ran the connected UI against the local Node API and a seeded PGlite register.
The screenshots below come from Playwright. The five initial states passed axe and
horizontal overflow checks. The static suite additionally covers hidden filters, long input,
similar names, no match and a mistyped number at each width.

| Viewport | Review |
| --- | --- |
| [1440 x 900](screenshots/api-1440.png) | The header and result columns align. Filters remain beside sort. |
| [1280 x 800](screenshots/api-1280.png) | Names and copy buttons remain separate keyboard targets. |
| [768 x 1024](screenshots/api-768.png) | Results switch to cards with labels next to each value. |
| [390 x 844](screenshots/api-390.png) | Two example buttons per row. Register numbers fit beside copy. |
| [320 x 568](screenshots/api-320.png) | Sort takes a full row. The first result requires scrolling past the examples. |

## Public production build

The [desktop](screenshots/public-1280.png) and [phone](screenshots/public-390.png) captures
show the same exact result, including the expanded CIN and alternative identities. Both were
inspected visually. Expanded details also loaded at the other three sizes with zero overflow
and no console errors or uncaught exceptions in those checks.

Anonymous HTTP checks compared 24 pages of 25 numbers with the complete CSV. An exact name,
former name, exact CIN, a misspelling and a one-digit near miss were exercised. The near miss
was classified separately. The filters endpoint exposed ten states and four statuses.
The browser smoke test required requests to the search API, then expanded the first company's
details, applied both filters, reloaded the result and checked retained filters at 1280 and 390 px.

The first hosted candidate rejected details because the hosting router included a path variable.
The second candidate passed the exact details check before promotion. A regression test covers
the forwarded parameter, a conflicting value and duplicates.

## Local checks

The API suite checks that keyboard focus survives a filter change. It simulates a 503 and a slow earlier request. It checks recovery, result ordering,
details, filters, more results, former names, a misspelling, a near CIN and a 201-character query.
The static keyboard checks cover focus restoration after paging, returning to search and the
sticky search field. Copy permission denial shows a usable answer. The offline and server
messages share retry. The checks used Chromium emulation and automated accessibility rules.
Hardware phones, Firefox, Safari and screen reader speech are still unverified.
