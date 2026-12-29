# Design

For accountants, lawyers and business owners who need one specific company and cannot afford the wrong one.

**The main idea: the number does the telling apart.** Companies here often share a name, and
sometimes a state and status too. The full number is on every entry with a copy button beside it. Opening a
company explains each part of the number and lists its look-alikes in the same columns, with state and year
in bold: U 16488 **TG 1997** PTC 100685. Copying gives the plain 21 characters.

## Look

Calm and exact, like a register rather than a dashboard. One accent colour marks what can be pressed.

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `--navy` | `#192044` | `#f1f1ff` | Names, headings |
| `--text` | `#515973` | `#c4c9e4` | Everything secondary |
| `--purple-ink` | `#5540c4` | `#c7bcff` | Links, selected text, the focus ring |
| `--purple` | `#6956dc` | `#a99afe` | Active borders |
| `--purple-wash` | `#f2f0ff` | `#2e2a52` | Selected, and the open company |
| `--accent` | `#5846d9` | `#5846d9` | The main button, with white text |
| `--paper`, `--panel`, `--hero` | `#ffffff`, `#f6f7fc`, `#f5f4ff` | `#141629`, `#20233e`, `#1c1e3b` | Page, table headings, header |
| `--line` | `#e3e5f0` | `#343955` | Borders |
| `--bar` | `#695bdb` | `#8d7ff0` | Every chart bar |

| Status | Light, text on fill | Dark, text on fill |
| --- | --- | --- |
| Active | `#1b6e3c` on `#e9f6ee` | `#96ebbf` on `#123d37` |
| Strike Off | `#a3262a` on `#fcecec` | `#ffb3b7` on `#512739` |
| Under Liquidation | `#8a4b06` on `#fdf1df` | `#ffd798` on `#4f371e` |
| Amalgamated | `#3f5068` on `#edf1f6` | `#cdd3ec` on `#373852` |

| Item | Value |
| --- | --- |
| Type | Geist. Title 34 to 56 px at 660, headings 21.6 px at 650, names 16 px at 630, body 16 px, labels 12.8 px |
| Spacing | Steps of 4 px. Page margin 32 px on a laptop, 26 on a tablet, 18 on a phone |
| Corners | Controls 9 px, panels and cards 14 px, chips fully round |
| Depth | A soft shadow on grid cards, the search box and dialogs. Nothing else |
| Movement | 135, 180, 240 and 320 ms. See [motion](MOTION_SYSTEM.md) |
| Focus | A 3 px outline, 3 px away from the control |

**Drawings.** The skyline in the header and the two small drawings for empty and offline pages are part of this
project. The skyline is always shown whole: its box has the shape of the picture and never passes the edge of the screen. Companies get their initials, never a drawn logo, which could be taken for an official one.

## Parts

| Part | Kinds and states |
| --- | --- |
| Button | Main, secondary, text and icon, each with hover, pressed, focus, disabled and loading |
| Switch, two-part switch, tabs | Off and on, by position and colour |
| Search box | Empty, in use, filled, stuck to the top |
| Menus, filter chips, phone drawer | Native menus. Chips remove one filter each |
| Company | Row, stacked entry and card. Closed and open |
| Status | The four above, always with the word |
| Paging | Previous, Next and Show more. Loading and failed |
| Dialog, tooltip, copy message | See [every control](INTERACTION_AUDIT.md) |
| Loading, empty and failed | Grey rows, or a drawing with one next step |

## Layout

| Width | What changes |
| --- | --- |
| 1200 px and up | One row per company in fixed columns, so facts compare straight down. The page is at most 1248 px wide |
| 897 to 1199 px | The same columns, closer together |
| 705 to 896 px | Each company becomes a stacked entry with its four facts in one line |
| 704 px and less | A phone header with a menu. The three menus move into a drawer. Facts go two by two |

The search box stays at the top while scrolling. Search comes before everything else at every size.

## Every state has its own words

| State | What the page says or does |
| --- | --- |
| Nothing typed | All 600 companies, with examples to try, and states and statuses to browse |
| Spelling corrected | How it was read, and what was typed |
| Shared name | "5 companies have this name. Compare the state, date and number to pick yours." |
| Shared name, both Limited and Private Limited | Two headings: "5 Private Limited companies have this name" and "1 Limited company has this name" |
| Old name | "1 company used to have this name", with the old name marked |
| Near number | "No exact match", then the closest one with the difference marked |
| Filters hide everything | Which states or statuses do have a match, and a button to clear |
| No match | The part of the search that does match, and what to try |
| Too long, too general, only symbols | What is wrong and what to type instead |
| List did not load | What happened, and Try again. It also tries by itself when the connection returns |
| Unknown filter in the address | "This list has no such filter", and Reset |

## Access

Works from the keyboard alone: `/` jumps to the search box, arrow keys move through results, Enter
opens, Esc clears. Results are announced to screen readers. Motion is off for people who ask for that.

## Figma file

[FileSure company search](https://www.figma.com/design/EnEFu1Itgl8NyLLk9dwcqi) holds 22 editable screens and a component page, drawn
from the page on 29 December 2026. **It shows the design before the redesign.** An update was prepared the same day, but
the account's free Figma plan had used its monthly allowance of connector calls, so nothing was changed there.

The page and the tables above are the current design. The [screenshots](BROWSER_VERIFICATION.md) show every state.
The file is private, so the link opens only for people the owner has invited.

## Linked insights

[Chart controls and their data](VISUALIZATION_DESIGN.md) use the same night mode, labelled controls and keyboard focus as search. Compact metrics precede two connected charts on desktop. On phones the status keys precede the states. The comparison table scrolls within its own region.
