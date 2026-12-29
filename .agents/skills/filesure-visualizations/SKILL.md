---
name: filesure-visualizations
description: Use when extending FileSure charts or reconciling the company CSV, analytics endpoint and search results.
---

Read AGENTS.md and docs/VISUALIZATION_DESIGN.md. Reproduce the requested data issue with a test computed independently from public/data/companies.csv. Keep source rows immutable. Use company numbers for identity and preserve duplicate names. Count former names only when present. Use whole INR for filters and en-IN for display.

Derive chart series from the shared search engine and bounds before pagination. Check denominator, sorting, selected state, zero records and the next band edge. Keep chart actions usable by keyboard and touch. Include exact numbers in a list or table. Check both themes and reduced motion.

Compare the full set of identifiers on both sides of each drill-down. Test reset, Back, aborted loads, a phone viewport and desktop. Follow the repository release gates. Record measured results in the validation notes.
