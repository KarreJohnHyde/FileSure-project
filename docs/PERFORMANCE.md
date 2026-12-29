# Performance

Measured on 29 December 2026 on one Windows laptop. Each page figure is the middle of five runs.
"Before" is the version that was live that day (`fe500a5`).

## The page

Production build without the API, served from the same laptop.

| Phone, 390 px, slow 4G, processor slowed 4 times | Before | After |
| --- | ---: | ---: |
| Largest item visible | 4,016 ms | 2,344 ms |
| First text visible | 1,232 ms | 1,260 ms |
| Downloaded | 646 KB | 323 KB |
| Time the page is too busy to respond | 258 ms | 293 ms |
| Layout shift | 0.0003 | 0.0005 |
| Slowest search, from key to results | 169 ms | 186 ms |

| Laptop, no slowdown | Before | After |
| --- | ---: | ---: |
| Largest item visible | 92 ms | 104 ms |
| Slowest search, from key to results | 20 ms | 21 ms |

The gain comes from one change: the header picture was a 495 KB JPEG and is now a 161 KB WebP. The
page does more than before, so first text, busy time and search on a phone are slightly worse. The laptop is
unchanged in practice. Busy time varies most: repeated runs of the new version gave 197 to 378 ms.

Opening Insights directly used to shift the layout by 0.16 on a phone. A test now fails above 0.05.

## What is downloaded

| File | Before | After |
| --- | ---: | ---: |
| Main script | 293 KB | 299 KB |
| Styles | 47 KB | 56 KB |
| Insights, only when opened | 3 KB | 7 KB |

These are sizes before compression.

## The search engine

Median 0.84 ms and 95th percentile 1.33 ms over 1,694 misspelt searches in Node. The index is built once.

## The public API

Twenty calls each from India, to the version before (`fe500a5`) and after this work (`2a05278`).

| Request | Before, median | After, median | Before, 95th percentile | After, 95th percentile |
| --- | ---: | ---: | ---: | ---: |
| Health | 270 ms | 39 ms | 396 ms | 69 ms |
| Filters | 248 ms | 40 ms | 285 ms | 57 ms |
| Insights | 263 ms | 42 ms | 349 ms | 100 ms |
| Search | 260 ms | 46 ms | 455 ms | 74 ms |
| Browse | 256 ms | 45 ms | 273 ms | 98 ms |
| One company | 253 ms | 42 ms | 303 ms | 60 ms |

Search itself takes about 1 ms, so almost all of the rest was distance. The functions ran in Washington DC.
They now run in Mumbai (`bom1` in `vercel.json`).

A server that has been idle starts first, which took 1 to 3 seconds locally.

## Left alone

- The browser is told not to store API answers, so a corrected list shows at once.
- Recharts draws the status ring on the lazily loaded Insights page. CSS handles transitions.

## Linked charts compared with the previous checkout

The same local Vite production server and Playwright Chromium loaded a fresh context three times per width per build. These are medians with no throttling. Timing starts at navigation for the first row and at the hash change for the tabs. A requestAnimationFrame loop waited for each element. These are local render observations, with no API or Internet latency.

| Observation | Before | Linked |
| --- | ---: | ---: |
| Entry JS, gzip bytes | 94,724 | 98,002 |
| Lazy Insights JS, gzip bytes | 2,409 | 97,701 |
| First company / tabs at 1280px, ms | 150 / 339 | 150 / 355 |
| First company / tabs at 390px, ms | 127 / 334 | 128 / 359 |

The chart code, expanded UI and dependencies together add 95,292 gzip bytes to the lazy chunk. The API build produced 93.89 kB entry JavaScript and 98.82 kB Insights JavaScript compressed. This measures the entire change. Three local observations cannot predict a user's network time.
