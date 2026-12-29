# Known limits

- **Two wrong letters inside one short word can fail.** `gigar stels` does not find Girnar Steels.
  With two typos in the first word, 97.6% of searches still find the company in the first five, and 90.0%
  with two typos in each of two words. Allowing more would bring back false matches.
- **Spelling only, not sound or meaning.** `Kaveri Traders` works because the letters are close.
  A Hindi spelling or a translated name does not.
- **City names are not in the list**, so `Hyderabad` is ignored and the page says so.
- **Scale.** The API ranks all 600 records in memory. Larger registers need database candidate retrieval.
- **The list is a snapshot** of made-up companies and has no directors, addresses or filings.
- Browsers and devices that were not tested are listed in [test results](TEST_RESULTS.md).
- Each hosted instance rebuilds a read-only embedded PostgreSQL database from the immutable CSV. No
  hosted external database or write interface was configured. Cold starts can take seconds.
- Search text appears in shareable URLs and request logs. The demo contains fictional business data.
- A reload or shared link restores the search, filters and sort, then opens the first page.
- Without JavaScript the page only says that it needs it.
- Keyboard and axe checks ran in Chromium. Real phones and screen readers require manual testing.

- Insights returns up to the full 600 fictional records. A larger register would need scoped aggregates and paged lookup. Comparison pins clear on reload. The optional external design update was blocked by Figma's Starter tool limit.

The finance workbook carries forward historical planning examples. New expenditure and existing subscription fees need receipts. Detailed year and capital charts show the selected population. Clear the active bounds to see other periods and bins.
