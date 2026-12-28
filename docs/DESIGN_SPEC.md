# Design

For accountants, lawyers and business owners who need one specific company and cannot afford the wrong one.

**The main idea: the number does the telling apart.** Companies here often share a name, and
sometimes a state and status too. The company number is shown in its real parts, with state and year
in bold, for example U 16488 **TG 1997** PTC 100685. Opening a company explains each part and lists
its look-alikes in the same columns. Copying gives the plain 21 characters.

## Look

| Item | Value | Used for |
| --- | --- | --- |
| Navy | `#192839` | Names, headings |
| Purple | `#a860b9`, `#80468f` for text | Anything you can act on, and the search box in use |
| Pale purple | `#f8f2fa` | The open company |
| Grey text | `#4b5563` | Everything secondary |
| Status | Green, amber, red, slate, always with the word | Never colour alone |
| Type | Geist | Digits all the same width, zero with a slash |
| Corners | 7 px controls, 14 px search box | As on filesure.in |

## Layout

- **Laptop:** one row per company in fixed columns, so state, date, capital and status can be compared straight down.
- **Phone:** the same facts stacked under the name. The three menus fit one row at 390 px and two at 320 px.
- The search box stays at the top while scrolling.

## Every state has its own words

| State | What the page says or does |
| --- | --- |
| Nothing typed | All 600 companies, with four examples to try |
| Spelling corrected | How it was read, and what was typed |
| Shared name | "5 companies have this name. Compare the state, date and number to pick yours." |
| Shared name, both Limited and Private Limited | Two headings: "5 Private Limited companies have this name" and "1 Limited company has this name" |
| Old name | "1 company used to have this name", with the old name marked |
| Near number | "No exact match", then the closest one with the difference marked |
| Filters hide everything | Which states or statuses do have a match, and a button to clear |
| No match | The part of the search that does match, and what to try |
| Too long, too general, only symbols | What is wrong and what to type instead |
| List did not load | What happened, and Try again |

## Access

Works from the keyboard alone: `/` jumps to the search box, arrow keys move through results, Enter
opens, Esc clears. Results are announced to screen readers. Motion is off for people who ask for that.
