@AGENTS.md

# Bringing a Figma design into this project

The page already exists and is the source of truth. A Figma frame is a proposal for changing it, so
change the existing components and tokens. Do not paste in generated code beside them.

Why it looks the way it does: [docs/DESIGN_SPEC.md](docs/DESIGN_SPEC.md).

## 1. Tokens

All tokens are CSS custom properties in `:root` at the top of `src/index.css`. There is no token
file, no build step for tokens and no dark theme.

```css
:root {
  --navy: #192839;        /* names, headings */
  --text: #4b5563;        /* everything secondary */
  --purple: #a860b9;      /* focus ring, active borders: never for text */
  --purple-ink: #80468f;  /* the same purple, dark enough for text and buttons */
  --purple-wash: #f8f2fa; /* the open company, hover */
  --line: #dfe3e8;
  --active: #1b6e3c;      --active-wash: #e9f6ee; /* same pair for liquidation, strike, amalgamated */
  --radius: 7px;          --radius-large: 14px;   /* controls; search box */
  --columns: minmax(0, 1fr) 7.5rem 7rem 7.5rem 9.5rem 1.25rem;
}
```

| In Figma | Here |
| --- | --- |
| A colour | The nearest token above. Some shades are written in place, such as the input border `#b9c1cc` and the difference mark `#f6c667`. Search `src/index.css` for one before adding another. |
| Spacing | `rem`, in steps of 0.25rem where possible. There are no spacing tokens. 16 px in Figma is `1rem`. |
| Type size | `rem`. Body 1rem, small 0.875rem, company name 1.0625rem, page title `clamp(2rem, 1.4rem + 2.6vw, 3rem)` |
| Type weight | 400, 500, 600, 650 (titles), 700. Geist is a variable font, so 650 is real. |
| Shadow | One, on the search box. Do not add others. |

## 2. Components

One file per component in `src/components/`, named exports, props typed by an interface in the same
file. There is no Storybook; the page and `e2e/search.spec.ts` show every state.

| Figma frame | Component |
| --- | --- |
| Search field | `SearchBox.tsx` |
| Example chips | `Examples.tsx` (class `example`, reused for suggestions) |
| State, Status, Sort | `Filters.tsx`, native `<select>` |
| Result list and headings | `CompanyList.tsx` |
| One company | `CompanyRow.tsx`, with `CompanyNumber.tsx` and `CopyButton.tsx` |
| Opened company | `CompanyDetails.tsx` |
| "Read as..." and "No exact match" notes | `ReadingNotes.tsx` |
| No match, hidden by filters, too long | `NoResults.tsx` |
| Any full message | `Message.tsx` |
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

- `public/` holds only the CSV, `favicon.svg` and `robots.txt`. The page has no photos or videos.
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

In use: `Search`, `X`, `Copy`, `Check`, `Link`, `ChevronDown`. Find the matching Lucide icon before
exporting one from Figma. A button with only an icon also needs a `visually-hidden` label.

## 6. Styling

- One global stylesheet, `src/index.css`, in page order with section comments.
- Class names are `block__part` and `block--variant`: `company__name`, `button--quiet`.
- States are attributes, not extra classes: `data-open`, `data-active`, `data-status`.
- Laptop first, then three breakpoints:

| Width | What changes |
| --- | --- |
| up to `56rem` | Columns become a stacked entry per company |
| up to `40rem` | Phone spacing; the three menus share one row |
| up to `22.5rem` | Menus go two to a row |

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
tests/, e2e/                unit tests, browser tests
scripts/                    data audit, search evaluation
docs/                       why things are the way they are
```

## Rules a design cannot override

- Every company shows name, number, state, date, capital and status at every width.
- Status is always a word, never colour alone. Text contrast stays at least 4.5 to 1.
- Search, menus and main buttons are at least 44 px tall, example chips 40. Nothing goes below 24 px, which
  the browser tests check. The focus ring stays visible.
- Example companies in a design must be real rows from the CSV.
- The "Demo list of made-up companies" label stays.

## Steps

1. Read the frame's design context and its screenshot. Note which component each part maps to.
2. Map colours and sizes to the tokens above. Ask before adding a token.
3. Edit the component and its section of `src/index.css`.
4. Compare with the Figma screenshot at 390 and 1280 px.
5. Run the checks listed in `AGENTS.md`.

The file is [FileSure company search](https://www.figma.com/design/EnEFu1Itgl8NyLLk9dwcqi). It was drawn from the finished page, so when the two
differ, the page is right. Its variables carry the CSS names above and its components carry the class
names, which is how to get from a frame to the code. It is private to the owner's Figma account.
