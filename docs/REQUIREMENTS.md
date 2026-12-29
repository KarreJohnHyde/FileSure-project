# Requirements, and how each one is checked

From FileSure's brief. "Unit" is `tests/`, "browser" is `e2e/search.spec.ts`.

| FileSure asks for | Where it is | How it is checked |
| --- | --- | --- |
| Find by name | `src/search/rankNames.ts` | Unit: all 424 names bring up every company with that name |
| Find by old name | `src/search/rankNames.ts` | Unit: all 90 companies with an old name |
| Find by company number | `src/search/companyNumber.ts` | Unit: all 600 numbers, each returning one company |
| Even with a spelling mistake | `src/search/vocabulary.ts` | [Search evaluation](SEARCH_EVALUATION.md), 1,694 misspelt searches |
| Tell similar companies apart | `CompanyRow`, `CompanyDetails`, `groupHits` | Unit and browser: same names, near twins, Limited and Private Limited |
| Filter by state and status | `src/search/filters.ts` | Unit: every state and status pair |
| Clear when nothing matches, and what to try | `NoResults` | Browser: no match, and hidden by filters |
| Clear on a first visit | `App`, `Examples` | Browser: 600 companies and working examples. No first-time user has been observed. |
| Phone and laptop | `src/index.css`, `src/experience.css` | Browser: six states at five widths, 320 to 1440 px, with accessibility checks. [Audit](UI_UX_AUDIT.md) at ten sizes |
| Empty, wrong or very long input | `src/search/parseQuery.ts`, `NoResults` | Browser: spaces, symbols, "Private Limited" alone, 9,999 characters, HTML |
| Online, no sign-in | https://filesure-project-kappa.vercel.app | Opened from outside without an account |
| Public code | This repository | Opened from outside without an account |
| Full AI chats as Markdown | [`ai-chats/`](../ai-chats) | Checked for complete messages |
| Video | Recorded by Karre John Hyde | Not part of this repository |

## Where the build differs from the plan

| The plan | The build | Why |
| --- | --- | --- |
| Fuse.js finds candidates | Own word matching | Measured: fewer false matches. See [decisions](DECISIONS.md). |
| At most one typo in a company number | Up to two, and letters typed for digits, such as O for 0 | No two numbers on the list are fewer than five edits apart, so two cannot point to the wrong one. It is still labelled "No exact match". |
| Navy and blue, Inter | Purple and Geist | To fit filesure.in |
| Pages of results | Previous and Next, and a "Show more" button | Cross the list quickly, or keep companies on screen to compare |
| Figma frames first | Designed in the browser, then drawn in Figma from the finished page | [What the file holds](DESIGN_SPEC.md#figma-file). [CLAUDE.md](../CLAUDE.md) says how a change made there comes back to the code |
