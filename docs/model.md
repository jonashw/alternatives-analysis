# The Alternatives Analysis Model

An alternatives analysis answers two questions in order: what do the stakeholders need, and which alternative best meets those needs? This page is the model behind the specification. It starts with when an analysis is warranted, then describes an analysis in plain words, and then shows the things it is made of, how they relate, and what each one does.

## When an analysis is warranted

An analysis starts when a stakeholder has a need that is not being met and the way to meet it is unclear. Not every such need warrants one. Five yes or no tests decide: two about the probability of choosing wrong, and three about the cost of being wrong.

[![A flowchart. Start: a stakeholder has a need that is not being met. If an earlier analysis or decision covers it and still holds, point to it. If the situation has changed, write a new analysis that supersedes the old one. Otherwise ask the two probability tests, Novelty and Conflict. If both are clearly no, no analysis: an established approach is reused and nobody is pulling another way. Otherwise ask the three cost tests, Reach, Reversibility, and Commitment. If all three are clearly no, no analysis: being wrong is cheap, so try it and adjust. Otherwise run the analysis before committing. A maybe is a missing fact: find it if that is cheap, and if not, the maybe counts.](/model/when-to-run.png)](/model/when-to-run.png)

*When to run an analysis. A maybe is a missing fact. Find the fact if that is cheap. If it is not, the maybe counts, because not being able to tell is what an analysis is for.*

### Why these tests

An analysis is worth its cost when the expected cost of choosing wrong is larger than the cost of the analysis:

$$V_{AA} = p_w \cdot C_w - C_{AA}$$

| Symbol | Meaning |
|---|---|
| $V_{AA}$ | Value of running the analysis |
| $p_w$ | Probability of choosing wrong without it, from 0 to 1 |
| $C_w$ | Cost of being wrong, in money, time, or trust |
| $C_{AA}$ | Cost of doing the analysis, in the same unit as $C_w$ |

Run the analysis when $p_w \cdot C_w > C_{AA}$. Nobody measures those quantities before a decision, so the five tests in the flowchart stand in for them.

The same rule can be scored. Answer each test 0 for no, 0.5 for maybe, and 1 for yes. Within a side, the strongest test sets the score. Across the two sides, the scores multiply:

| Score | Is the largest of |
|---|---|
| $p_w$ | Novelty, Conflict |
| $C_w$ | Reach, Reversibility, Commitment |

Run the analysis when:

$$p_w \cdot C_w \ge 0.25$$

The scores and the 0.25 line are conventions, like a risk matrix. They put the tests in order. They are not measurements. The line stands in for the cost of the analysis: at 0.25, a maybe on each side is enough.

The idea is the value of information from decision analysis (Howard 1966). Before an analysis there are no alternatives or scores to compute it from, so the tests approximate it.

## The model in plain words

An analysis is one record with one job. It opens with the first question, "What do the stakeholders need?", and it ends in a decision.

1. **Stakeholders come first.** A stakeholder is anyone with a stake in the outcome: the person who decides, who pays, who keeps it going, who is affected without choosing, who can say no, and whoever owns it a year from now. Exactly one stakeholder is accountable for the decision.
2. **Stakeholders voice requirements.** Each requirement starts from something that really happened and is written as a story in the stakeholder's voice: "When ___, I ___, so I ___." It carries a test of whether it is met.
3. **The accountable owner classifies each requirement** as a must-have or a want. A must-have is pass or fail, and an alternative that fails one is out. A want is a matter of degree.
4. **The owner ranks the wants**, one pair at a time. That order is the priority, and the weights are derived from it. Nobody types a weight.
5. **Only now are alternatives assembled**, two or more. Then the second question is posed: "Which alternative best meets those needs?"
6. **Each alternative gets an evaluation.** It is tested against every must-have and scored 1 to 5 on every want, with a reason for each score. Its total is the weighted sum of its scores.
7. **The highest total becomes the proposal.** The proposal is derived. Nobody asserts it.
8. **Confidence tests the proposal.** Ten robustness checks re-run the evaluation with changed inputs and ask whether the winner holds. One of them finds the deciding factor: the single input the result hinges on.
9. **The decision is the owner's.** The accountable stakeholder accepts the proposal, or overrides it and says why. Either way the record is kept.

The eight parts group like this:

| Part | What it answers | Holds |
|---|---|---|
| Stakeholder | Who has a stake, and who decides? | Name, stakes, involvement |
| Requirement | What do they need? | Story, how it is tested, must-have or want |
| Priority | Which wants matter more? | The order from pairwise answers, and the weights derived from it |
| Alternative | What could we choose? | Name |
| Evaluation | How well does each alternative meet the needs? | Must-have results, scores with reasons, total |
| Proposal | Which alternative do the methods recommend? | Recommended alternative, runner-up, confidence |
| Confidence | Would the answer survive a small change? | Ten robustness checks, the deciding factor |
| Decision | What did the owner choose? | Accepted or overridden, the chosen alternative, the reason, the date |

## The model

With that context, here is the whole model in one picture: the eight parts from the table above, what each holds, what each does, and how they relate.

[![The high-level model as a class diagram. An AlternativesAnalysis starts with one or more Stakeholders, who voice Requirements and rank the wants into a Priority. It assembles two or more Alternatives. Each Alternative is judged in an Evaluation, with the Requirements as the yardstick and the Priority as the weights. The highest total becomes the Proposal, which Confidence tests. A Decision by the accountable Stakeholder accepts or overrides the Proposal.](/model/high-level.png)](/model/high-level.png)

*The high-level model. Each box lists what the thing holds, then what it does. The words on each line say what the relation means, and the numbers at its ends say how many. Tap the picture to open it full size.*

## How the parts work together

The same model, read as a sequence. Each message is one of the behaviors listed on the boxes above.

[![A sequence diagram in three stages. Question 1, what do the stakeholders need: the analyst opens the analysis, stakeholders recall incidents, requirements are drafted in their voice, and the accountable owner classifies them and compares wants in pairs, which become weights. Question 2, which alternative best meets those needs: the analyst assembles two or more alternatives, tests must-haves, scores wants, totals are computed, the highest total is proposed, and the checks run and find the deciding factor, which the owner answers. The decision: the owner accepts or overrides the proposal, and informed stakeholders are told.](/model/interaction.png)](/model/interaction.png)

*How the classes interact. People are drawn as figures. Boxes are parts of the model.*

The fuller process, including the interview, the premortem, and the Requirements Elicitation Tool:

[![A sequence diagram of the whole process between the decision owner, other stakeholders, the analyst, and the Requirements Elicitation Tool, in five stages: elicitation, weighting, scoring, robustness, and decision.](/model/process.png)](/model/process.png)

*The process in five stages: elicitation, weighting, scoring, robustness, and decision.*

## The robustness checks

Confidence holds ten checks. They are grouped here by how much each one changes, from nothing to many inputs at once.

| Check | What it changes | What it asks | Backing |
|---|---|---|---|
| Dominance | Nothing | Does one alternative match or beat another on every want? | Keeney and Raiffa 1976 |
| Winning margin | Nothing | Is the gap between the top two more than 5% of the scale? | The 5% line is this specification's own |
| Critical weight | One weight | How far must one weight move before the winner changes? | Triantaphyllou and Sánchez 1997 |
| One-score flip | One score, by one point | Does any single score, moved one point, change the winner? | Triantaphyllou and Sánchez 1997 |
| Neighbour swap | Two neighbouring ranks | Does swapping two wants next to each other in the order change the winner? | This specification's own |
| Big tie | The weights, set equal within the tie | When many wants tie, how much of the gap rests on the tie? | Equal weights as a benchmark: Dawes 1979. The share-of-gap measure is this specification's own |
| Order-only weights | All weights, keeping the owner's order | Across many sets of weights that respect the order, how often does the winner win? | Butler, Jia, and Dyer 1997 |
| Nudged weights | All weights, within 20% | With every weight nudged at random, how often does the winner win? | Butler, Jia, and Dyer 1997 |
| Nudged weights and scores | All weights and the estimated scores | With weights and uncertain scores nudged together, how often does the winner win? | Lahdelma, Hokkanen, and Salminen 1998 |
| Find the deciding factor | Nothing: it reads the other nine | Which single weight or score does the result hinge on, and what value would switch it? | Switching values: HM Treasury, The Green Book |

The deciding factor is put to the owner as one question. Once the alternatives are scored, the value of settling that question can be computed from the nudged simulation: the mean, over the trials, of the best total less the winner's total. That is the expected value of perfect information for this decision, and it sits beside the deciding factor.

## The detailed model

The full model has eight namespaces. Every attribute is typed. A marker in guillemets says what kind of thing a class is: an entity has an identity, a value is known only by its contents, an enumeration is a fixed list, and derived means computed from other things.

### Analysis

The record itself: its two questions, its status, and why it was warranted.

[![The Analysis namespace: AlternativesAnalysis as the aggregate root with key, title, the two questions, variant, status, and what it supersedes. Status is Draft, ReadyForReview, Deferred, Final, or Superseded. A Deferral holds a decision trigger, a check back date, and a default until then. A TriggerAssessment holds the five tests. A Part is a piece of a storytelling decision.](/model/namespace-analysis.png)](/model/namespace-analysis.png)

### Stakeholders

A stakeholder has one or more stakes and one kind of involvement. The involvement uses the RACI terms: responsible, accountable, consulted, and informed. Exactly one stakeholder is accountable.

[![The Stakeholders namespace: Stakeholder with id, name, kind, stakes, and involvement. Stake lists decision owner, pays, keeps it going, affected without choosing, can say no, and owner a year from now. Raci lists responsible, accountable, consulted, and informed.](/model/namespace-stakeholders.png)](/model/namespace-stakeholders.png)

### Requirements

A requirement is grounded in incidents a stakeholder recalls, and is built from a situation, a need, a reason, and a fit criterion. Once classified, it becomes a must-have or a want.

[![The Requirements namespace: Incident and PremortemFailure ground a Requirement, which is made of an optional Situation, a Need, a Reason, and a FitCriterion, and has a Classification of still open, not sure, not needed, must-have, or want. A Requirement becomes a MustHave with a pass test and a floor, or a Want with anchors and a direction.](/model/namespace-requirements.png)](/model/namespace-requirements.png)

### Priorities

The owner's pairwise answers build a ranking, and the ranking converts into weights that sum to 1.

[![The Priorities namespace: a Ranking holds pairwise answers, check answers, keep-one answers, and a conversion of steep or gentle, and derives an order. Each PairwiseAnswer compares two wants. The Ranking converts the order into one Weight per want.](/model/namespace-priorities.png)](/model/namespace-priorities.png)

### Alternatives

[![The Alternatives namespace: an Alternative has an id and a name, and in the storytelling variant a flag for the wild alternative. An analysis compares two or more.](/model/namespace-alternatives.png)](/model/namespace-alternatives.png)

### Evaluation

One must-have result per must-have, one score per want, and a total derived from them.

[![The Evaluation namespace: an Alternative has a MustHaveResult per must-have with a verdict and a reason, a Score per want with a value from 1 to 5 and a reason, and a derived Total that is vetoed when a must-have fails.](/model/namespace-evaluation.png)](/model/namespace-evaluation.png)

### Confidence

[![The Confidence namespace: a Proposal is tested by one RobustnessCheck per CheckKind, each with a finding and whether the winner holds, and hinges on at most one DecidingFactor with its current value, its switching value, a question, and the owner's answer.](/model/namespace-confidence.png)](/model/namespace-confidence.png)

### Outcome

[![The Outcome namespace: a derived Proposal with the recommended alternative, the runner-up, and a confidence. A Decision with outcome accepted or overridden, the chosen alternative, a reason required when overridden, and the date.](/model/namespace-outcome.png)](/model/namespace-outcome.png)

## Words this page uses

| Word | Meaning |
|---|---|
| Alternative | One of the things that could be chosen. The variant pages also say "option" for the same thing |
| Deciding factor | The one weight or score the result hinges on: the input whose switching value is nearest |
| Must-have | A requirement an alternative has to pass to stay in |
| Priority | The owner's order of the wants, and the weights derived from it |
| Proposal | The alternative the methods recommend. It is derived, not asserted |
| Stake | The way a stakeholder is tied to the outcome |
| Want | A requirement that is a matter of degree, weighed against the other wants |

## Where this page is ahead of the variant pages

This model was worked out after the three variants were written, and the variants have not all caught up. Until they do:

- The variants list their own trigger tests. The five tests above (Novelty, Conflict, Reach, Reversibility, Commitment) and the rule for a maybe replace them.
- The variants say both "option" and "alternative". The model says "alternative" throughout.
- The names of the checks in the table above are the settled ones. The variants use older names for some of them.

## Names that are easy to change

Four names in the model are proposals and are marked "(proposed)" in the diagrams where they appear:

- **Priority** for the order and its weights. The detailed model calls the same thing a Ranking.
- **TriggerAssessment** for the record of the five tests.
- **Proposal.confidence** with the values Clear, Close, and Sensitive.
- **WeightCurve** as an eleventh check that compares the steep, gentle, and equal conversions. It is not counted in the ten.

## Sources

Sources for the method as a whole are listed in the [General](https://alternatives.jonashw.dev/general.md) and [Software](https://alternatives.jonashw.dev/software.md) pages. The ones below back this page.

- Butler, J., Jia, J. and Dyer, J. (1997). "Simulation techniques for the sensitivity analysis of multi-criteria decision models." *European Journal of Operational Research* 103(3), 531–546. Simulating weights at random, and at random within a given rank order.
- Dawes, R. M. (1979). "The robust beauty of improper linear models in decision making." *American Psychologist* 34(7), 571–582. Equal weights as a robust benchmark.
- HM Treasury. *The Green Book* (2026 edition), "Sensitivity analysis and switching values". A switching value is the value an input would need to take for the recommended option to change.
- Howard, R. A. (1966). "Information Value Theory." *IEEE Transactions on Systems Science and Cybernetics* SSC-2(1), 22–34. The value of information.
- Keeney, R. L. and Raiffa, H. (1976). *Decisions with Multiple Objectives.* Dominance.
- Lahdelma, R., Hokkanen, J. and Salminen, P. (1998). "SMAA: Stochastic multiobjective acceptability analysis." *European Journal of Operational Research* 106(1), 137–143. Simulating weights and uncertain scores together.
- Triantaphyllou, E. and Sánchez, A. (1997). "A sensitivity analysis approach for some deterministic multi-criteria decision-making methods." *Decision Sciences* 28(1), 151–194. The most critical criterion and the most critical score.

The diagram sources are the `.mmd` files beside the pictures, for example [high-level.mmd](/model/high-level.mmd). This page draws them with Mermaid in your light or dark colours; each starts shrunk to fit, and its button shows it at full size.
