# Build and release

Use Node 22.12 or later. Start from the repository root. Install Playwright's Chromium once.
The two builds share dist, so run one build at a time.

```sh
npm ci
npx playwright install chromium
npm run audit:data
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run test:api
npm run build:api
npm run check:release
```

The static suite serves a CSV-only page. The API suite starts Vite with server middleware.
The release check serves the API build and HTTP adapter on separate loopback ports. Run
`npm run smoke -- https://your-public-site.example` to repeat the hosted checks.

## Vercel

Use the existing filesure-project, Vite, npm ci, npm run build:api, and dist. The functions run in Mumbai
(`regions` in `vercel.json`), close to the people the page is for. The Vercel
configuration includes the schema, dataset and PostgreSQL runtime files. Its embedded mode
serves the fixed assessment register. For a provider-hosted database, first follow
[database setup](DATABASE.md) and set the server-side DATABASE_URL. An invalid connection
produces a 503. The provisioned URL must stay outside the browser build and the repository.

Prepare a candidate with `vercel deploy --prod --skip-domain`. Verify the candidate's health,
search, details and filters through the authenticated Vercel CLI. Promote the verified deployment
with `vercel promote <candidate-url>` and run the public smoke test without authentication.
Record the deployment ID for rollback. The connected main branch can trigger another automatic
build. Two Vercel projects, filesure-project and filesure-company-search, both publish from main, so a push
updates both sites, before the CI workflow has finished. Check a candidate first. CI checks both modes on push and pull request.

## Fallback

Use npm run build with VITE_DIRECTORY unset and serve dist on a static host. To use that build
on Vercel select npm run build instead of build:api. Check the fallback by running
`npm run smoke -- https://your-host.example --static`. The fallback downloads the CSV and
runs search in the browser. It has no server dependency. Do not treat an API outage as an empty
register. The API client displays retry until a working directory is available.

## Submission

Check the site and source in a signed-out browser. The design may require an invitation. Review
original chat exports for credentials and unrelated private information before sharing. Export
any remaining original conversations yourself. Record the personal demonstration and submit the
assessment once. There is no automatic form submission.

## Verified release

The release at https://filesure-project-kappa.vercel.app (commit `2a05278`, deployment `dpl_LhhNBQgdPhqG4yEzFn9jzfqSevQ7`, 29 December 2026) passed anonymous checks of the API and browser at 1280 and 390 px, as did https://filesure-company-search-pi.vercel.app. To go back, promote `dpl_HNtNCYqNHd9Ar8TJah3iGyvFfDad`. The health and search functions were queried without Vercel authentication. See [release measurements](TEST_RESULTS.md).

## Linked Insights rollout

Use the linked project and the existing production build. The chart client and GET /api/insights share a schema. Deploy the functions and browser build together. Check an anonymous filtered request and compare the returned total and company numbers with every search page. Back should keep the filters. The CSV fallback uses npm run build. Both modes are exercised by the browser workflow.

The production deployment of 303b0e4 served 600 companies. An anonymous query for Active companies in Tamil Nadu returned 35 identifiers which matched both search pages. The same filter, matching-results action and Back passed in Chromium at 1280 and 390 pixels. The first search took 364 ms and browser paging requests had an HTTP p95 of 282.87 ms across 24 pages in that run.
