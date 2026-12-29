# Edge cases

What happens when the input, the person or the network does something awkward. "Unit" is `tests/`,
"browser" is `e2e/`, "API" is `integration/`. "By hand" means tried in Chromium on 29 December 2026, with no automatic test.

## What someone types

| Input | Result | Checked by |
| --- | --- | --- |
| Nothing, or only spaces | All 600 companies | Browser |
| One or two letters | Companies with a word that starts that way | By hand |
| Over 200 characters, up to a 9,999-character paste | "Too long", with what to type. No search runs | Browser, API |
| Only symbols or emoji | "Use English letters or numbers" | Browser |
| HTML or a script | Shown as plain text, never run | Browser |
| Words like `constructor` | Treated as an ordinary word | Unit |
| Extra spaces, capitals, punctuation, `Pvt` for `Private` | Same as the clean name | Unit |
| Words in another order | Same companies | Unit |
| A missing, extra, wrong or swapped letter | Corrected, and the page says how it was read | Unit, [evaluation](SEARCH_EVALUATION.md) |
| Only "Private Limited" | Says that is part of most names, and asks for more | Browser |
| A name used by several companies | All of them, grouped, never merged | Unit, browser |
| A former name | The present company, with the old name marked | Unit, browser |
| Part of a company number | Every number containing it | Unit |
| A company number with one or two characters wrong | "No exact match", then the closest with the difference marked | Unit, browser, API |
| An exact number with the wrong state chosen | Says the filter hides it, and which state has it | Browser |
| Something not on the list | "No company matches", the part that does match, and what to try | Browser |

## What someone does

| Action | Result | Checked by |
| --- | --- | --- |
| Types fast | Earlier requests are cancelled. A late answer never replaces a newer one | API |
| Double-clicks Next | Moves one page | API |
| Changes a filter while loading | The last choice wins, and focus stays on the menu | API |
| Switches theme or view with a company open | It stays open | API |
| Reloads, or opens a shared link | Search, filters and sort come back, on the first page | Browser, API |
| Uses Back after a filter or from Insights | Returns to the previous view, with no dialog left open | Browser, API |
| Edits the address to an unknown state | "This list has no such filter", with Reset | API |
| Turns the phone | The phone menu closes. Nothing overflows | API, browser |
| Uses only the keyboard | Every control works, and focus is never lost | Browser, API |
| Has reduced motion on | Nothing animates | Browser |

## What breaks

| Fault | Result | Checked by |
| --- | --- | --- |
| The list does not load | "The company list did not load", with Try again | Browser |
| The connection drops | Says so, and loads again when it returns | API |
| The server fails or the database is down | The same message. Old results are never shown as new | API, unit |
| The server is slow | "Searching…" after a short wait, with no false count | API |
| The answer has the wrong shape | Treated as a failure, never shown | API |
| A web page arrives instead of the list | Treated as a failure | Browser |
| Some rows of the list are broken | They are skipped, and the page says how many | Browser, unit |
| A later page fails | The companies already shown stay, with Try again | API |
| Copying is blocked | Shows the number to copy by hand | Browser |
| Storage is blocked | Theme and view work for this visit | By hand |
| The header picture is missing | The page keeps its colour and layout | By hand |

## Known gaps

Two wrong letters in one short word can still miss. See [known limits](KNOWN_LIMITATIONS.md).

## Ranges and charts

The same predicate applies to search, facets and Insights. Zero companies produce a reset action. Empty categories stay labelled. With one CIN the quartiles coincide. Invalid limits raise a range error. A slow aborted request cannot overwrite a later chart selection. [Scope and validation](ANALYTICS_VALIDATION.md).
