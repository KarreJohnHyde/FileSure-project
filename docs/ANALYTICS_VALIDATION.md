# Checking the charts against the CSV

The supplied download and public/data/companies.csv have the same SHA-256 digest. See the [generated dataset audit](DATASET_ANALYSIS.md). A separate CSV pass keyed all 600 rows by company number and checked every record against the unfiltered analysis. The private validation workbook includes the source rows, chart snapshot and independent counts.

| Measure | Result |
| --- | ---: |
| Unique company numbers | 600 |
| Distinct registered names | 424 |
| Shared names / companies using them | 132 / 308 |
| Former names present | 90 |
| Active | 339 |
| Amalgamated | 91 |
| Strike Off | 85 |
| Under Liquidation | 85 |
| Annual groups | 40 (1985–2024) |
| Capital band counts in increasing order | 67, 59, 145, 109, 115, 105, 0 |
| Minimum / maximum capital, INR | 2,00,000 / 4,99,00,000 |
| Median / arithmetic mean, INR | 2,33,00,000 / 2,38,03,833.33 |

### Independent checks

All 40 state and status intersections, 40 year counts and 7 bands reconciled with the CSV. Each distribution totals 600. The top state count is tied at 70. The high-capital overflow band is empty. Quantiles interpolate adjacent sorted observations at index (n − 1) × p. A blank population has no median to present.

Run `npm test -- tests/explore.test.ts` for the filter intersections, boundary cases, missing matches, exact CIN and namesake checks. Run `npm run test:api -- integration/explore.spec.ts` to exercise actual controls, browser history, range recovery, keyboard selection, small viewports and a deliberately delayed response. [Definitions and denominators](VISUALIZATION_DESIGN.md)
