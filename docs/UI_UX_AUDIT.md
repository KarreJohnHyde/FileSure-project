# Interface audit

Done on 29 December 2026, on the redesign that was live that day (commit `fe500a5`), and again after the fixes.

## How it was checked

A script opened six views (start, misspelt name, former name, near number, no match, Insights) at ten
sizes, in light and dark, as a list and as a grid. The sizes were 1920, 1440, 1280, 1024, 768, 430, 390,
360 and 320 px wide, plus 1280 px zoomed to 200%. Each view was tested for sideways scrolling, cut-off
text, controls under 24 px, and the axe rules for WCAG 2.0, 2.1 and 2.2 AA. A second script tried
awkward behaviour: failed requests, double clicks, Back, rotation and losing the connection.

| | Before | After |
| --- | --- | --- |
| Layout and accessibility findings | 160 | 0 |
| Kinds of control on the laptop start page with a visible focus ring | not counted | 18 of 18 |

A script cannot say whether a page looks right, so the screens were also read by eye at each size.

## What was wrong, and the fix

Every row but the tab icon has a test that failed before the fix and passes now.

| Found | Fix |
| --- | --- |
| A link with an unknown state said the service was down | "This list has no such filter", with Reset |
| The heading named a result count while results were still loading | "Searching…" until the answer arrives |
| Filters disappeared and came back with every letter typed | They stay in place |
| When page 2 failed, the button stayed on "Loading…" | The loaded companies stay, with Try again |
| Next did the same as Show more | Previous and Next turn pages. Show more adds to the page |
| Removing a filter or clearing the search lost the keyboard position | Focus moves to the results |
| Back left a dialog open over a different page | Dialogs close |
| Turning a phone sideways left the phone menu open | It closes |
| Losing the connection needed a manual retry | It loads again when the connection returns |
| Failed Insights said the company list had not loaded | It names Insights |
| A first visit ignored the device's dark setting | It follows the device until the visitor chooses |
| Dark mode: the marked former name and near-number note were hard to read | Both pass 4.5 to 1 |
| Tablet grid: dates and amounts broke across lines | Each fact stays in one piece |
| The header drawing ran behind the results heading | It stops above it |
| Phone: the line under the main heading ran over the drawing, as low as 1.6 to 1 | The drawing ends beside the heading |
| The header drawing was cropped: the tower and sun lost their tops from 1920 px, the domed building was cut in half at 1280 px and missing on tablets | The drawing is shown whole from 320 to 2560 px, and starts after the text |
| Dark mode on a phone: the drawing was brighter behind the heading than in light mode | Both themes use the same softer drawing |
| The icon in the browser tab was an old mark in another colour | It is the logo from the header |
| Opening Insights directly made the footer jump (layout shift 0.16 on a phone) | The loading state holds the space |

The phone text row matters most for method. axe passed that page, because it does not judge text on top of a picture.
Measuring the painted pixels found it, and [that measurement is now a test](../e2e/appearance.spec.ts).

## Through the eyes of the people who would use it

This is a review against each person's task. **No accountant, lawyer or company secretary has used the page.**

| Who | Their task | What the page does | Steps |
| --- | --- | --- | --- |
| Chartered accountant | Get the right CIN into a form | Copy sits beside every number | Type, press Copy |
| Lawyer | Be sure it is this company and not its namesake | Names that repeat are grouped, with state, date and number lined up | Type, compare, open |
| Compliance officer | Check a number from a document | An exact number gives one company. A near one says "No exact match" | Paste |
| Company secretary | Find a company under its old name | The present company, with the old name marked | Type the old name |
| Business owner | Look around without knowing what to type | Examples, states and statuses under the list | Press one |

Telling namesakes apart is the hard part, so it was counted in the supplied list. 132 names belong to
more than one company:

| Compared by | Groups where every company differs |
| --- | --- |
| State | 106 of 132 |
| State and status | 125 of 132 |
| State and incorporation date | 132 of 132 |

So state and date are always on screen together, at every width, before anything is opened.

## Left alone on purpose

- **No company comparison tray.** Namesakes already line up in the same columns.
- **No logos.** Initials stand in, because a drawn logo would look like an official one.
- **No sign-in, enquiry form or sales prompt.** None of the five tasks needs one.

## Insights review

The directory shows a result summary and an Explore results link. The revised landing page and [chart screens](VISUALIZATION_DESIGN.md) use the same layout preferences. The mobile stack keeps the legend visible without hover. Range controls use explicit units. The first QA pass found two 37px actions. The corrected controls pass the target-size checks.
