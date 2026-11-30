---
date: 2026-11-30
repo: jonashw/alternatives-analysis
kind: pattern
area: process
---
**Situation:** The follow-up to PR #20 had 15 draft requirements, taken from Super Art Practice's must-or-want request. Instead of asking Jon about them in chat, the agent published them as a copy of the Criteria Ranker that opens on its own new Sort step. Jon sorted all 15 (13 must-haves, 2 wants), ranked the wants, and pasted the result back. PR #21 was built from that result and merged within the hour.

**Jon said:** "Wow, what a meta experience of using the tool to sort/rank new requirements of the tool." and "This is some kind of virtuous, positive feedback cycle at play here."

**Observed:** The tool elicited its own next requirements. Doing so needed one small change, sorting a list before any options exist (R13, `sort: true`), and that change was then shipped as one of the requirements. The copied record went straight into the PR's "by requirement" list.

**Inferred (my reading):** When a tool can collect the requirements for its own next change, use it that way first. Each round both tests the tool and produces the next round's requirements, so the tool improves through its own use (dogfooding, a reinforcing loop). Watch that the loop doesn't only find what the tool can already express: the "Add requirement" button and outside requests (like Super Art Practice's) bring in what it can't.
