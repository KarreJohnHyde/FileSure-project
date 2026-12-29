# Working with AI on this project

The AI assistant wrote this log from its working session, covering the build and the changes after it. The full chats
belong in [ai-chats](../ai-chats) and are the real record.

## Who did what

**Karre John Hyde** set the direction: the brief, the first plan and its targets, the rules (use only
the supplied companies, never merge by name, never invent results, no paid services), and the
assessment to design for.

**The AI assistant** checked the data, wrote the code, tests and documents, and measured the result.

## Where the build left the first plan

| The plan said | What was built | Why |
| --- | --- | --- |
| Fuse.js for fuzzy search | Word-by-word correction | Measured side by side. Fuse.js returned results for 43 of 50 absent businesses in default settings; this returned none. |
| Blue, Inter | Purple, navy, Geist | That is what filesure.in uses |
| Figma file first | Designed in the browser, checked with screenshots. A Figma file was drawn from the finished page afterwards | The deliverable is a page, and time went to testing it |

## What the AI got wrong, how it showed, and the fix

1. **Punctuation twins tied.** "Infra (India)" and "Infra India" are different companies. The first
   ranking scored them the same. A test over all 600 names caught it. An exact character match now
   breaks the tie.
2. **A wrong test, not wrong code.** The assistant expected five answers for "Manthan Logistics" and
   got six. The CSV showed a sixth, Manthan Logistics Limited in Kerala. The test was corrected from the data.
3. **A page that contradicted itself.** For a mistyped number it said "1 company matches" and "No
   company has the number" together. No test failed; reading the screenshot showed it. It now says "No exact match".
4. **A check that hid the bug it was for.** The phone page passed the "does not scroll sideways" test
   because the assistant's own styling cut off whatever stuck out. Checking each element for clipping
   exposed it, and the layout was fixed.
5. **A search that crashed the page.** Typing `constructor` hit a built-in JavaScript property, because
   the spelling table was a plain object. Trying odd words by hand found it. A failing test came
   first, then the table became a `Map`.
6. **A fix that broke the design.** Hiding rows behind the search box also covered its top border.
   All tests still passed; the next screenshot showed it. The masking was replaced by a simple wrapper.
7. **A test that could not fail.** It compared a field that does not exist, so nothing equalled
   nothing. The type checker caught it.
8. **Buttons too small to touch.** The accessibility check had that rule switched off, and Lighthouse
   reported it. The rule is on now, failed 13 times, and passes since the fix.
9. **A heading that counted two kinds of company as one.** "6 companies have this name" covered five
   Private Limited companies and one Limited. The assistant found it when asked for ideas after the
   page was live, listed it with three others, and Karre John Hyde chose it to be fixed first.
10. **The same heading twice.** While fixing item 9, a search with a state, such as "Manthan Logistics
   Rajasthan", turned out to show "6 companies have this name" two times. All 123 unit and 47 browser
   tests had passed with it. Both now have tests, written before the fix.
11. **A preference nobody was told about.** When companies matched equally well, active ones came first.
    Karre John Hyde's written rules said "no hidden preference for Active status". Checking the code
    against those rules, line by line, found it. It had changed the order for 55 of the 132 shared names.
    Those now run oldest first.

## What this showed

- Passing tests did not mean a good page. Items 3 and 6 were only visible by looking.
- Expected answers have to come from the data. An answer taken from the code proves nothing.
- A second, independent tool finds what the first was not set up to see, as in item 8.


## Full-stack continuation

The follow-up required an HTTP API, a PostgreSQL register, a working CSV fallback and a public
release. The first client-only pass left those service tasks open. The user approved the
existing project for publication. The coding agent preserved local edits and the upstream history,
tested against an independent CSV reader, and extended the existing engine and components.
A hosted candidate revealed a real router failure. See [regression evidence](TEST_RESULTS.md)
and [browser review](BROWSER_VERIFICATION.md).

## The interface audit

After the redesign was live, Karre John Hyde asked for every control, state and animation to be checked.
All of these are the assistant's own mistakes, or faults that earlier passing tests had missed.

1. **All tests passed on a page with 160 layout findings.** The tests covered five sizes, in light mode, as a
   list. Adding dark mode, the grid and five more sizes showed the rest. Those checks are now tests.
2. **Text over the drawing was hard to read on phones.** axe and Lighthouse both passed it, since neither
   judges text on a picture. Contrast measured from the painted pixels was as low as 1.6 to 1.
3. **A link with a bad filter blamed the server.** The page treated "your request is wrong" and "the server
   is down" as one failure. They are separate now.
4. **The wrong half of a duplicate was kept.** While merging two dark-mode blocks the assistant kept the
   second, but the first had been winning. Comparing 24 screenshots pixel by pixel showed 12 had changed.
   With the first block's values, none did.
5. **A new test measured the wrong area.** The contrast check failed on laptops because it included the empty
   half of the paragraph's box. The test was corrected, then run against the old styles to prove it still fails there.
6. **The drawing was never shown whole.** Earlier checks looked at the text over it, not at the picture.
   Karre John Hyde sent the full drawing back, and comparing it with eight widths showed the tower, the sun or
   the domed building cut off at most of them. A test now checks the shape and the edges.

Each fault, its fix and its test are in [the interface audit](UI_UX_AUDIT.md).

The repository's existing chat exports are unchanged. This entry records implementation choices.
The owner still needs to export this session and any other outstanding original AI conversations,
check them for personal data and credentials, and record the demonstration in their own words.

## Linked chart iteration

The user requested interactive analytics and approved publication to main and production. Codex extended the existing search engine and Insights view, tested against independent CSV counts and used browser failures to correct focus, target size and long pasted text. [Release tests](TEST_RESULTS.md). Figma blocked the new call and the workbook checks ran locally.
