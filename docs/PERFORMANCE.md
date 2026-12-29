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

Twenty calls each from India to the version live before this work.

| Request | Median | 95th percentile |
| --- | ---: | ---: |
| Health | 270 ms | 396 ms |
| Filters | 248 ms | 285 ms |
| Insights | 263 ms | 349 ms |
| Search | 260 ms | 455 ms |
| Browse | 256 ms | 273 ms |
| One company | 253 ms | 303 ms |

Search itself takes about 1 ms, so almost all of this is distance. The functions ran in Washington DC.
`vercel.json` now asks for Mumbai (`bom1`). **That change has not been measured**: it takes effect with the next release.

A server that has been idle starts first, which took 1 to 3 seconds locally.

## Left alone

- The browser is told not to store API answers, so a corrected list shows at once.
- No motion or chart library. Both are CSS and plain elements.
