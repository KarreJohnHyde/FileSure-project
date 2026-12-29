# HTTP API

All routes use GET and JSON, with no cookies or sign-in. Company records are fictional.
The handler sets Cache-Control to no-store. A server index can be reused for 60 seconds.

| Path | Response |
| --- | --- |
| [/api/health](/api/health) | ok is true after the register is readable |
| /api/filters | states and statuses from the complete register |
| /api/companies/search | A SearchPage as defined in [contracts](../src/data/contracts.ts) |
| /api/companies/{cin} | An exact company and related companies, including namesakes and former-name links |

## Search

For example, open `/api/companies/search?q=Manthan+Logistics&state=Telangana&page=1&pageSize=25`.
The parameters are optional, each at most once. Omit an unused filter or supply an empty value.

| Field | Limits |
| --- | --- |
| q | Up to 200 UTF-16 code units, empty lists the entire register |
| state, status | Exact values from /api/filters |
| sort | relevance, name, newest, oldest. Defaults to the first option. |
| page | Whole number 1 through 600. Default 1 |
| pageSize | Whole number 1 through 100. Default 25 |

Hits contain the company, match group, field, word highlights, differences in the number and
namesake count. A near number is a suggestion. Only a number-group hit confirms the CIN.
The total is the filtered count. Page and pageSize start at one. Pages equals the ceiling of
total divided by pageSize. An empty page has no hits. Ranking, filters and ordering apply
before slicing. The response also carries spelling notes, suggestions and facet pairs.
Changing one filter keeps the other filter active when counts are calculated.

## Failure responses

A validation error has the shape `{"error":{"code":"invalid_request"}}`. Invalid input returns 400,
an unknown valid CIN returns 404, unsupported methods return 405, and an unavailable register
returns 503. The dynamic route accepts a single router-supplied cin identical to the path.
The browser cancels earlier requests on edits, retries failed pages explicitly and shows
a retry action on failed details. It never substitutes static results for a failed API request.
