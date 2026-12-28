# Known limits

- **Two wrong letters inside one short word can fail.** `gigar stels` does not find Girnar Steels.
  With two typos in the first word, 97.6% of searches still find the company in the first five, and 90.0%
  with two typos in each of two words. Allowing more would bring back false matches.
- **Spelling only, not sound or meaning.** `Kaveri Traders` works because the letters are close.
  A Hindi spelling or a translated name does not.
- **City names are not in the list**, so `Hyderabad` is ignored and the page says so.
- **Built for this list.** With millions of companies the search would have to move to a server.
- **The list is a snapshot** of made-up companies and has no directors, addresses or filings.
- Browsers and devices that were not tested are listed in [test results](TEST_RESULTS.md).
