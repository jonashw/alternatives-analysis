---
date: 2026-12-29
repo: jonashw/alternatives-analysis
kind: preference
area: ui-ux
---
**Situation.** After a decision owner copied a result from the Requirements Elicitation Tool, an agent wrote follow-up questions and Jon relayed them. Most were mechanical.

**Jon said.** "I'm wondering if the tooling could be extended to keep me out of the loop (and without involving claude) for this part." He asked for the questions "in the tool itself, with no network calls", for the copied result to include every follow-up answer "so it stands alone as the record", and for "a stated privacy line on the page and in the README (what stays in the browser, what is never sent), so an agent can quote it".

**Observed.** Part one: a `status` field with a keep-or-change question on the row, "What would settle it?" on Not sure, both in the copied result, and a privacy statement on the page and in the README. The README also names the three kinds of request the page does make.

**Inferred (Claude's reading).** When a question can be predicted from the data, the page should ask it at the moment the owner makes the choice. A relay through people is a cost to be designed out.
