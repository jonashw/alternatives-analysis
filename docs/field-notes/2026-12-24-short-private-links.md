---
date: 2026-12-24
repo: jonashw/alternatives-analysis
kind: preference
area: ui-ux
---
Situation: Jon's Dec 7 screen clip showed a Requirements Elicitation Tool link streaming into an Android Claude reply as about 30 seconds of raw base64 before it turned into a link. On Dec 23 a 2,114-character link opened without its `#` part, and the page quietly showed its example, which Jon then classified.
Jon said, when offered short links or a compressed payload: "Yes, or some other method that retains the data privacy of the hash method. I want it."
Jon also said: "a good solution to this problem could be useful to other "walk up window" tools (new UI/UX pattern career should now know about)"
Observed: the set stays after the `#`, now raw-deflated (`#z=`), about 40% of the old length. `?from=link` (nothing private) lets the page say a link lost its `#` part instead of showing the example.
Inferred (Claude's reading): privacy of the data is a must-have for walk-up window links; a server-side short link would need a store that sees the data, or still a key after the `#`, so it was not chosen.
