# Alternatives Analysis Specification

A decision-matrix-driven decision record: the decision is the output of a weighted comparison of viable alternatives, not an assertion made up front.

### When an analysis is warranted

An analysis starts when a stakeholder has a need that is not being met and the way to meet it is unclear. Five yes or no tests decide whether that need warrants one: two about the probability of choosing wrong, and three about the cost of being wrong.

[![A flowchart. Start: a stakeholder has a need that is not being met. If an earlier analysis or decision covers it and still holds, point to it. If the situation has changed, write a new analysis that supersedes the old one. Otherwise ask the two probability tests, Novelty and Conflict. If both are clearly no, no analysis: an established approach is reused and nobody is pulling another way. Otherwise ask the three cost tests, Reach, Reversibility, and Commitment. If all three are clearly no, no analysis: being wrong is cheap, so try it and adjust. Otherwise run the analysis before committing. A maybe is a missing fact: find it if that is cheap, and if not, the maybe counts.](/model/when-to-run.png)](/model/when-to-run.png)

*A maybe is a missing fact. Find the fact if that is cheap. If it is not, the maybe counts, because not being able to tell is what an analysis is for.*

The reasoning behind these tests, and the model of what an analysis is made of, are on the **[Model](https://alternatives.jonashw.dev/model.md)** page.

### The specification

The specification comes in three variants. Pick the one that fits the decision:

- **[Software](https://alternatives.jonashw.dev/software.md)** (primary): contextualized to software architecture and engineering decisions.
- **[General](https://alternatives.jonashw.dev/general.md)**: domain-general, for decisions in any field.
- **[Storytelling](https://alternatives.jonashw.dev/storytelling.md)**: for story decisions: scripts, cutscenes, characters and lore. Adds a required wild option, the director's call on close margins, settings of use, and decisions made of parts.

The **[Model](https://alternatives.jonashw.dev/model.md)** page shows what an analysis is made of: stakeholders, requirements, priorities, alternatives, evaluation, confidence, the proposal, and the decision, as one picture with a plain description.

New to requirements? Start with **[Writing Good Requirements](https://alternatives.jonashw.dev/writing-requirements.md)**: what a good requirement looks like, seven rules with a weak and a better version of each, how to tell a must-have from a want, and a two-minute check.

### What differs between the variants

All three share the method: requirements written and checked with requirements-engineering practice (a required requirements table that traces each one to a must-have or criterion), first shown to the owner on the Requirements Elicitation Tool's Classify step and classified there as must-haves or wants, a must-haves check, criteria in the owner's voice with the situation held constant, a weighted matrix, the owner's pairwise ranking (with the big-tie question) and the robustness tests. They differ in words, examples and a few extras.

| | General | Software | Storytelling |
|---|---|---|---|
| Who sets the weights | Decision owner | Decision owner | Director |
| When to do one | Novelty, reach, one-way door, commitment, disruption | New technology, cross-team reach, data change, one-way door, structural change | Story-specific tests, plus lighter tools when an AA is too much |
| Row categories | Objective fit, resources, outcomes, operations | Functional fit, business constraints, quality attributes, operations | Source fit, meaning, audience experience, production fit, future |
| Whose voice the criteria use | The decision owner's, or the org's or users' when the owner is a proxy | The decision owner's, or the org's or users' when the owner is a proxy | The director's, or the audience's |
| Suggested must-haves | Legal and policy, budget, deadline, safety | Security and compliance, required integration, budget, deadline, supportable | Source words, audience safety, ownership, true to the facts, works unattended |
| Extras | None | Completeness check (ISO/IEC 25010 quality list), context diagram and per-alternative sketch | Parts and roll-up, settings of use, wild option, But / Therefore, two voices, departures from reality, director's delight score |

The decision-analysis and requirements-engineering sources are listed under Sources in the General and Software pages.

Each page is also served as raw Markdown at the `.md` URL linked above, for agents and tools that consume the source directly.

## The method is open; the judgment isn't

This specification is public on purpose. Anyone can copy a decision matrix. The hard part is the judgment that goes into it: which alternatives are worth comparing, which criteria really decide the outcome, what weights a team will stand behind, and scores that hold up when someone pushes back. The spec makes that judgment visible and open to challenge. It doesn't replace it.

That judgment is the work, and it's what I bring to the teams I work with.

[Jon Ash Wilson](https://jonashw.dev), software architect
