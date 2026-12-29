---
date: 2026-12-29
repo: jonashw/alternatives-analysis
kind: preference
area: ddd
---
**Situation.** Two separate diagrams described the method: one for elicitation and one for scoring.

**Jon said.** "Do we really need two separate domain model diagrams or can we unify and enrich? I want stakeholder a prominent concept." And: "I consider this foundational to sound decision making". On the framing: "the AA starts by posing the question: what do the stakeholders need? Then alternative solutions are assembled. A second question is posed: which of these alternatives best meets the stakeholder needs? The methods determine the answer as a proposal. The decision is acceptance of the proposal (or an override of it)". On the high-level picture, 2026-12-29: "I like the class diagram."

**Observed.** One model, with Stakeholder directly under the analysis, the two questions as attributes of the analysis, a derived Proposal, and a Decision that accepts or overrides it. Published as docs/model.md.

**Inferred (Claude's reading).** A model page should lead with the people and the two questions, and keep one diagram per level of detail, not one per phase.
