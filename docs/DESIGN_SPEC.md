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

## Figma file

[FileSure company search](https://www.figma.com/design/EnEFu1Itgl8NyLLk9dwcqi) was made on 29 December 2026, after the page, by copying the page. It
did not guide the build. It is private, so the link opens only for people the owner has invited.

| Page | What is in it |
| --- | --- |
| Screens | 11 laptop screens at 1440 px and 6 phone screens at 390 px |
| Components | Colours, text styles, 7 icons and 16 other parts, such as the search box, a company and the status labels |

- Laptop: start, misspelt name, old name, near number, company open, filters only, hidden by filters, no match, too long, loading, list did not load.
- Phone: start, shared name, near number, company open, hidden by filters, no match.
- Everything is editable text and components. There are no pasted screenshots.
- The 41 company rows on those screens were read back from the file and compared with the CSV. All match.

Two differences from the page: titles use weight 600, because Figma lists Geist only in fixed weights,
where the page uses 650. Digits are not all the same width there, as they are on the page.

## Full-stack review

The original 17 screens and component library remain in the private design file. Five additional
editable frames cover exact company number, tablet filtering, shared names at 320 px, service
failure and offline recovery. They use real rows from the supplied fictional register.
[Open the responsive frames](https://www.figma.com/design/EnEFu1Itgl8NyLLk9dwcqi?node-id=9-3117). The frames illustrate states, while the
[actual browser captures](BROWSER_VERIFICATION.md) show the implemented layout.

The CSS variables in src/index.css define the ink, accent, background, border, status and radius
tokens. Keep the local variable font, an 8 px spacing rhythm with 4 px half steps and a 1072 px
desktop content area. At 56 rem switch from a column grid to labelled facts. At 40 rem examples
become two columns. At 22.5 rem sort gets a full row. The exact number stays selectable, the
copy action has its own target, and status is written in full alongside colour.
Use a visible outline for keyboard focus and reserve sticky-header space when navigating.
Keep live counts, loading feedback, retry, the long-query limit and the name comparison hints.
