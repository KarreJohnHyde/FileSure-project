@AGENTS.md

# Bringing a Figma design into this project

The page already exists and is the source of truth. A Figma frame is a proposal for changing it, so
change the existing components and tokens. Do not paste in generated code beside them.

Why it looks the way it does: [docs/DESIGN_SPEC.md](docs/DESIGN_SPEC.md).

## 1. Tokens

All tokens are CSS custom properties. `src/index.css` sets the base. `src/experience.css` loads after it, wins
where both set a token, and holds the dark theme in `:root[data-theme=dark]`. There is no token file and no
build step for tokens. A new colour needs a light and a dark value.

```css
:root {
  /* The light values in use, from src/experience.css */
  --navy: #192044;        /* names, headings */
  --text: #515973;        /* everything secondary */
  --purple: #6956dc;      /* active borders: never for small text */
  --purple-ink: #5540c4;  /* links, selected text, the focus ring */
  --purple-wash: #f2f0ff; /* the open company, hover, selected */
  --accent: #5846d9;      /* the main button, with white text */
  --paper: #fff;  --panel: #f6f7fc;  --hero: #f5f4ff;  --line: #e3e5f0;
  --bar: #695bdb;         /* every chart bar */
  --active: #1b6e3c;      --active-wash: #e9f6ee; /* same pair for liquidation, strike, amalgamated */
  --radius: 9px;          --radius-large: 14px;   /* controls; panels and cards */
  --fast: 135ms;  --control: 180ms;  --reveal: 240ms;  --enter: 320ms;  /* docs/MOTION_SYSTEM.md */
}
```

| In Figma | Here |
| --- | --- |
| A colour | The nearest token above. A few shades are written in place, such as the difference mark. Search both stylesheets for one before adding another. |
| Spacing | `rem`, in steps of 0.25rem where possible. There are no spacing tokens. 16 px in Figma is `1rem`. |
| Type size | `rem`. Body 1rem, small 0.875rem, page title `clamp(2.12rem, 3.8vw, 3.5rem)`, 2.05rem on a phone |
| Type weight | 400, 500, 600, 660 (titles), 700. Geist is a variable font, so 660 is real. |
| Shadow | `--elevation` on grid cards, plus the search box and dialogs. Do not add others. |
| Movement | The four times above and `--ease`. Only `opacity` and `transform`. |

## 2. Components

One file per component in `src/components/`, named exports, props typed by an interface in the same
file. There is no Storybook; the page and `e2e/search.spec.ts` show every state.

| Figma frame | Component |
| --- | --- |
| Search field | `SearchBox.tsx` |
| Example chips | `Examples.tsx` (class `example`, reused for suggestions) |
| Header, phone menu, About | `TopBar.tsx`, with `HowItWorks.tsx` for the diagram |
| Dark switch, list and grid | `Preferences.tsx` |
| State, Status, Sort, phone drawer | `FilterControls.tsx` and `Filters.tsx`, native `<select>` |
| Cards for browsing | `Discover.tsx` |
| Insights, tabs and charts | `Insights.tsx`, loaded only when opened |
| Result list and headings | `CompanyList.tsx` |
| One company | `CompanyRow.tsx`, with `CompanyNumber.tsx` and `CopyButton.tsx` |
| Opened company | `CompanyDetails.tsx` |
| "Read as..." and "No exact match" notes | `ReadingNotes.tsx` |
| No match, hidden by filters, too long | `NoResults.tsx` |
| Any full message, with its drawing | `Message.tsx`, `EmptyArt.tsx` |
| Loading, failed to load | `LoadStates.tsx` |

Components show what they are given. Matching and ranking belong in `src/search`, never here.

```tsx
export function Message({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="message">
      <h2>{title}</h2>
      {children}
    </div>
  )
}
```

## 3. Frameworks

React 19 and TypeScript, built with Vite 8. Plain CSS: no Tailwind, no CSS-in-JS, no component
library. If Figma returns React with Tailwind classes, translate it to the classes and tokens here.

## 4. Assets

- `public/` holds the CSV, `favicon.svg`, `robots.txt`, `appearance.js` (sets the theme before the first paint) and
  `skyline.webp`, the drawing in the header. Text over the drawing must keep its
  contrast: `e2e/appearance.spec.ts` measures it.
- Geist comes from `@fontsource-variable/geist`, imported in `src/main.tsx` and served from our own site.
- Small decorative shapes are inline SVG in the CSS (the cross grid, the select arrow).
- Vite adds a hash to built file names. Vercel serves them; there is no other CDN setting.
- Paths are relative (`base: './'`), so the build also works in a sub-folder. Do not write `/image.png`.
- If a design adds an image, export SVG where possible and never link to a Figma asset URL: it expires.

## 5. Icons

`lucide-react`, imported by name, one weight, sized in CSS and hidden from screen readers:

```tsx
import { Search, X } from 'lucide-react'
<Search className="search__icon" aria-hidden="true" />
```

In use, among others: `Search`, `X`, `Copy`, `Check`, `Link`, `ChevronDown`, `Sun`, `Moon`. Find the matching Lucide icon before
exporting one from Figma. A button with only an icon also needs a `visually-hidden` label.

## 6. Styling

- Two global stylesheets: `src/index.css`, then `src/experience.css` for surfaces, movement, dark and small screens.
- Class names are `block__part` and `block--variant`: `company__name`, `button--quiet`.
- States are attributes, not extra classes: `data-open`, `data-active`, `data-status`, `aria-pressed`.
- Laptop first, then these breakpoints:

| Width | What changes |
| --- | --- |
| up to `56rem` | Columns become a stacked entry per company |
| up to `44rem` | Phone header with a menu. The three menus move into a drawer |
| up to `24rem` | Tighter spacing |

```css
.status[data-status='Active'] { color: var(--active); background: var(--active-wash); }
```

## 7. Structure

```
public/data/companies.csv   the list, never edited
src/data/                   load and check the CSV
src/search/                 the search engine: no React, no browser
src/hooks/                  loading, and the search kept in the web address
src/components/             what is on screen
src/utils/format.ts         dates, rupees, counts
server/, api/, db/          the register, the HTTP functions, the schema
tests/, e2e/, integration/  unit tests, browser tests without and with the API
scripts/                    data audit, search evaluation
docs/                       why things are the way they are
```

## Rules a design cannot override

- Every company shows name, number, state, date, capital and status at every width.
- Status is always a word, never colour alone. Text contrast stays at least 4.5 to 1.
- Search, menus and main buttons are at least 44 px tall, example chips 40. Nothing goes below 24 px, which
  the browser tests check. The focus ring stays visible.
- Example companies in a design must be real rows from the CSV.
- The page says the companies are made up: "600 made-up companies" and "Demo dataset" stay.

## Steps

1. Read the frame's design context and its screenshot. Note which component each part maps to.
2. Map colours and sizes to the tokens above. Ask before adding a token.
3. Edit the component and its rules in `src/experience.css`, or `src/index.css` if they are only there.
4. Compare with the Figma screenshot at 390 and 1280 px, in light and dark.
5. Run the checks listed in `AGENTS.md`.

The file is [FileSure company search](https://www.figma.com/design/EnEFu1Itgl8NyLLk9dwcqi). It still shows the page before the redesign
of 29 December 2026, so when the two differ, the page is right. Its variables carry the CSS names above and its components carry the class
names, which is how to get from a frame to the code. It is private to the owner's Figma account.
