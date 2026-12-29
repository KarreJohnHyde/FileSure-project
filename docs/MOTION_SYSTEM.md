# Motion

Movement answers one question: what just changed? Anything that does not answer it was left out.

## Tokens

They are in `:root` in `src/experience.css`.

| Token | Value | Used for |
| --- | --- | --- |
| `--fast` | 135 ms | Hover, press, colour |
| `--control` | 180 ms | Switches, the sliding marker, focus, chips, tooltips |
| `--reveal` | 240 ms | Opening a company, results arriving, dialogs, the phone drawer |
| `--enter` | 320 ms | The first appearance of the heading, and bars growing |
| `--ease` | `cubic-bezier(.22, .78, .27, 1)` | Quick start, soft stop |

## What moves

| Where | Movement | It tells you |
| --- | --- | --- |
| Theme, list and grid, tabs | The thumb or marker slides | Which one is on |
| Results, a company's details | Fade in and rise 5 px | This is new |
| Dialogs and the phone drawer | Fade and scale, in and out | Where it came from and went |
| Loading rows | Appear after 160 ms, then pulse | Only shown when there is a real wait |
| Copy | A short label beside the button | It worked |
| Charts | Bars grow from the baseline once | Where the scale starts |

## Rules

- Only `opacity` and `transform` move things, so the text around them stays still.
- No library. CSS does all of it, including dialogs leaving, through `@starting-style`.
- No artificial delay. Fast results never show the loading rows.
- Nothing loops except the loading rows, and nothing moves on scroll.

## Less movement

With the device's reduce-motion setting on, every animation and transition is off and every control
still works. `movement stops when the device asks for less of it` checks this.

## Browser support

Browsers without `@starting-style` open and close dialogs at once. Nothing else changes.

## Analytics

Metric values enter over 210 ms when changed. Bars transition in place. The ring draws without a sweep so the labelled counts and arcs appear together. Reduced motion removes the transitions. No chart loops or delays the response.
