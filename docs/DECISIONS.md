# Decisions

**Run the same ranker in two places.** Production uses Node HTTP functions. The original static build
still works on a plain file host. Both use the same rules for former names, duplicate companies and
approximate numbers. Sharing the engine prevents inconsistent ranking across releases.

**Read-only PostgreSQL for the fictional list.** PGlite runs PostgreSQL locally on disk and in memory
in the deployed functions. The fixed CSV is small enough to load in one transaction. This adds cold
start time. An external database is appropriate when records must change between deployments.
The server returns an error if that configured connection fails.

**Why the static build has no server.** The whole list is 61 kB and a search takes about 2 ms. A server
or database would add cost, delay and something to break. It would be the wrong choice for the real
register of millions of companies. There, the same word-by-word idea belongs in a search index on a server.

**Our own word matching, not Fuse.js.** The first plan was to use Fuse.js. It was measured against
this engine on the same searches. In its default settings it returned something for 43 of 50
businesses that are not in the list. In its word-by-word mode that fell to 6, but it missed more
misspelt names. This engine returned nothing for all 50. Someone checking a company needs
to trust "no match", so that decided it. Fuse.js does better when two letters are wrong inside one
short word; see [known limits](KNOWN_LIMITATIONS.md). It remains a development tool for the comparison.

**Never merge companies by name.** 308 of the 600 share a name with another. Every company keeps its
own row, and rows that share a name say so.

**Limited and Private Limited are different names.** 46 names on the list exist in both forms. The
page first counted them together. Karre John Hyde chose to separate them. They are different kinds of
company, so each form has its own heading, Private Limited first since it is 506 of the 600.

**A near number is not a match.** Company numbers are legal identifiers. One wrong digit gets "No exact
match", then the closest number with the difference marked. Up to two typos are allowed, not one as
planned: no two numbers here are fewer than five edits apart, so two cannot lead to the wrong company.

**Former names count almost as much as current ones.** 53 former names now belong to a different
company. The present holder comes first, the former one follows, and the page says which is which.

**No preference for active companies.** Companies that match equally well run oldest first, whatever
their status. The first version put active ones first in a tie without saying so. Karre John Hyde's
written rules ruled that out, and it was removed. Someone who wants only active companies has the status filter.

**The search lives in the web address.** It can be shared and bookmarked, and Back works.

**FileSure's own look.** The first plan suggested blue and Inter. filesure.in uses purple, navy and
Geist, and the task is to build something that could go live there tomorrow.

**Charts live on their own page.** The first version had none. The redesign added Insights for people who
want to see what the list holds. Search does not load it or depend on it, and every number is counted
from the list.

**Pages and Show more, both.** Next used to do the same as Show more. Previous and Next now turn pages, so
a long list can be crossed quickly. Show more keeps what is already on screen, for comparing.

**The theme follows the device** until the visitor chooses. That choice is kept in the browser only.

**Left out on purpose:** sign-in, an AI model behind the search, saved searches, and any company detail
that is not in the CSV.
