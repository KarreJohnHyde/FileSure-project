# Controls

Every control on the page, what it does, and the test that proves it. The states below are shared, so
they are described once.

## States

| State | How it looks |
| --- | --- |
| Hover | Background, border or shadow changes in 135 ms. Only on devices that can hover |
| Pressed | Moves down 1 px |
| Selected | A sliding marker or thumb, a filled background, and `aria-pressed`, `aria-checked` or `aria-selected` |
| Disabled | 56% opacity, `aria-disabled`, and the press is ignored |
| Loading | The button says "Loading…" and ignores further presses. Its width does not change |
| Focus | A 3 px outline in the accent colour, 3 px away from the control |

Selected is never shown by colour alone.

## Inventory

| Control | What it does | If it fails | Test |
| --- | --- | --- | --- |
| Company search, Insights | Switch page, with working Back | | `insight selections are reversible` |
| About | Opens the project dialog. Esc, Close and Back shut it | | `Back does not leave a dialog open` |
| Phone menu | Opens the same links. Closes on rotation | | `turning a phone sideways closes the phone menu` |
| Dark mode | A switch. Follows the device until used, then remembers, also in other open tabs | Works for this visit if storage is blocked | `a first visit follows the device` |
| Search | Runs at once. Typing also searches after a short pause | Message with Try again | `recovers after a failed search` |
| Clear, Esc | Empties the search and keeps the filters | | `the keyboard keeps its place` |
| Example searches | Run that search | | `every suggested search finds something` |
| State, Status, Sort | Native menus with live counts | Unknown value: Reset | `filters combine, count and clear` |
| Filter chips | Each removes one filter | | `the keyboard keeps its place` |
| Reset filters | Removes all filters | | `filters combine, count and clear` |
| Filters & sort (phone) | A drawer. Nothing changes until Apply filters | Closing it changes nothing | `mobile drawers close` |
| List or grid | A two-part switch, remembered | Works for this visit if storage is blocked | `the switches show their state by position` |
| Company | Opens and closes the details. Arrow keys move between companies | Try again inside the row | `works from the keyboard alone` |
| Copy number | Copies 21 plain characters and says so | Shows the number to copy by hand | `says so when copying is not allowed` |
| Copy link to this company | Copies its address | As above | `details explain the number` |
| Namesake links | Open that company. Back returns | | `details explain the number` |
| Previous, Next | Turn the page | Loaded companies stay, with Try again | `Previous and Next turn pages` |
| Show 25 more | Adds to the page and focuses the first new company | As above | `double clicks do not skip a page` |
| Try again | Repeats the failed request. Also happens by itself when the connection returns | | `a lost connection is retried` |
| Browse by state or status | Moves to the cards under the list | | `a visitor with nothing to type can browse` |
| Insights tabs | One chart at a time. Arrow keys, Home and End | | `chart tabs work with the arrow keys` |
| Chart bars, state and status numbers | Open exactly those companies | | `a state and status number opens` |
| Show as a table | The same chart as numbers | | `a column chart shows its numbers` |

## Keyboard

| Key | Does |
| --- | --- |
| `/` | Goes to the search box |
| Up, Down | Moves between the search box and companies |
| Enter | Opens or closes a company |
| Esc | Clears the search, or closes a dialog |
| Left, Right, Home, End | Moves between Insights tabs |

## Size

Search, menus and main buttons are at least 44 px high and example chips 40. Nothing is under 24 px.
`e2e/appearance.spec.ts` measures this at phone, tablet and laptop widths.

## Linked filters

[Chart actions](VISUALIZATION_DESIGN.md) use native pressed buttons, labelled selects and range chips. The mobile API tests select namesakes by CIN, remove a pin and return to the heatmap. Browser history tests cover drill-down and Back. One regression delays an older state response until the combined state and status selection has finished.

A focused status and the next hovered status could both show a tooltip. The hover target now takes precedence. The phone regression also clicks the selected ring arc again to clear its filter.
