# Browser verification

Captured in Chromium by Playwright on 29 December 2026 from this code, connected to the local API with the
supplied 600 companies. Nothing in the pictures was edited.

## Every state

| State | Laptop | Phone or tablet |
| --- | --- | --- |
| Start | [1440 px](screenshots/desktop-start.png) | [390 px](screenshots/phone-start.png), [768 px](screenshots/tablet-start.png) |
| Misspelt name | [1440 px](screenshots/desktop-misspelt.png) | |
| Former name | [1440 px](screenshots/desktop-former-name.png) | |
| Shared name | [1440 px](screenshots/desktop-same-name.png) | [390 px](screenshots/phone-same-name.png) |
| Near number | [1440 px](screenshots/desktop-near-number.png) | |
| No match | [1440 px](screenshots/desktop-no-match.png) | [Hidden by a filter](screenshots/phone-hidden-by-filters.png) |
| Company open | [1440 px](screenshots/desktop-open.png) | |
| Filters | | [Phone drawer](screenshots/phone-filters.png) |
| Dark | [1440 px](screenshots/desktop-dark.png) | |
| Grid | [1440 px](screenshots/desktop-grid.png) | |
| Insights | [Years](screenshots/desktop-insights-years.png), [states in dark](screenshots/desktop-insights-states.png) | [Shared names in dark](screenshots/phone-insights.png) |
| List did not load | [1440 px](screenshots/desktop-error.png) | |

The API suite also takes the start page each time it runs, at [1440](screenshots/api-1440.png),
[1280](screenshots/api-1280.png), [768](screenshots/api-768.png), [390](screenshots/api-390.png) and
[320 px](screenshots/api-320.png), after axe and overflow checks pass.

## The first public release

This section records the release before the redesign.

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

## Linked Insights

Checked production builds at 1280 and 390 pixels. The 320px check opens distribution tables after a landscape resize. The comparison and heatmap flow runs with a dark colour preference and reduced motion in emulated Chromium. [New browser tests](../integration/explore.spec.ts).
