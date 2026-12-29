# Accessibility

The target is WCAG 2.2 level AA. **This is not a claim of full compliance**: nobody has used the page with a
real screen reader, and automatic tools find only some problems.

## What was checked

| Check | Result |
| --- | --- |
| axe, WCAG 2.0, 2.1 and 2.2 A and AA rules, ten sizes, light and dark, list and grid | No problems |
| Lighthouse accessibility, start page and Insights, phone and laptop | 100 each |
| Contrast of text over the header drawing, measured from the painted pixels at eleven widths | At least 4.5 to 1, and 3 to 1 for the large heading |
| 200% zoom of a 1280 px window | No sideways scrolling, nothing cut off |
| Keyboard only | Every kind of control reachable and usable, with a visible outline |
| Controls | None under 24 px. Main controls 44 px |
| Reduced motion | All movement off |
| Windows high contrast | Styles are in place. Checked in emulation only |

## How the page helps

- **Structure.** Real headings, lists, tables, buttons and native menus. A skip link comes first.
- **Results are announced**, with the number found and how the search was read.
- **Switches say their state.** Dark mode is a switch, list and grid are pressed buttons, and Insights uses tabs.
- **Colour is never the only sign.** Status is a word. Marked text is also explained in a sentence.
- **Focus is never lost.** If a control goes away after use, focus moves to the results.
- **Charts have words.** Every bar shows its number, and column charts open as a table.
- **Dialogs** keep focus inside, close with Esc, and return focus to the button that opened them.

## Not checked

- NVDA, JAWS, VoiceOver or TalkBack with real speech
- Real phones and tablets. Sizes were emulated in Chromium
- Safari and Firefox
- People with disabilities using the page

## Reporting a problem

Open an issue in [the repository](https://github.com/KarreJohnHyde/FileSure-project/issues) with the page
address, what you did, and the browser or assistive tool you use.

## Data exploration

Status buttons duplicate the ring controls for keyboard users. Heatmap buttons include the count and both dimensions. The register offers exact CINs and amounts. Annual counts and status and state tables provide alternatives to the bars. The mobile browser check runs axe after removing a comparison, returning to the controls and selecting a heatmap cell. Speech output still needs manual testing.
