# Alternatives Analysis Specification

> A decision-matrix-driven ADR: the decision is the output of a weighted comparison of viable alternatives, not an assertion made up front.
>
> **Method:** A weighted decision matrix scored with the **Weighted Sum Model (WSM)**, also known as Simple Additive Weighting (SAW), a standard **multi-criteria decision analysis (MCDA)** technique, with weights set by the decision owner through ordinal pairwise ranking, paired with explicit sensitivity and robustness analysis (dominance check, winning-margin and critical-weight analysis, Monte Carlo weight simulation, and rank-order, big-tie, swap and score-flip tests), plus **viability must-haves** that veto options without hiding them.
>
> **Scope:** This specification is contextualized to **software** architecture and engineering decisions. A [general-purpose variant](https://alternatives.jonashw.dev/general.md) for non-software decisions and a [storytelling variant](https://alternatives.jonashw.dev/storytelling.md) for story decisions are maintained separately.

## Required Content

Each AA document must include:

1. Clearly defined problem statement and background context.
2. Detailed exploration of at least two viable solutions, including comparative analysis.
3. Explicit identification of trade-offs, including considerations like cost, scalability, maintainability, and reversibility.
4. Final decision with clear justification.
5. Requirements written in the voice of whoever measures value, first shown to the decision owner on the Requirements Elicitation Tool's Classify step (never as a list in the conversation), and classified there as **must-haves** or **wants** (trade-offs), before any scoring. Only wants become weighted criteria. Each requirement is recorded in the requirements table with how it is tested, its source, and the must-have or criterion it became.
6. A log of every **vetoed** alternative and the must-have that stopped it.

---

## When to Perform an Alternatives Analysis

Apply these tests to a proposed decision. If **any** test is true, an AA is warranted before committing.

### Trigger Tests

| # | Test | Ask yourself… |
|---|------|---------------|
| 1 | **New technology** | Does it introduce a framework, dependency, or service not already in the approved stack? |
| 2 | **Cross-team blast radius** | Does it materially affect more than one team's codebase, interfaces, or operations? |
| 3 | **Data architecture change** | Does it alter the data model, schema, retention/volume, or performance profile? |
| 4 | **One-way door** | Is the decision hard or costly to reverse once implemented? |
| 5 | **Structural refactoring** | Does it replace a core component, change an integration pattern, or add an architectural layer? |

### Short-Circuit Rules

- **Reused approved pattern, no new dependencies:** no AA needed, record that rationale.
- **Existing AA or decision already covers it:** reference the prior document instead of duplicating.

### Confidence Calibration

- Any single test clearly **yes** → perform the AA.
- **Maybe** on two or more tests → treat as warranted.
- All tests clearly **no** → no AA; record the rationale.

---

## Revisiting a Decision

When a decision is revisited, write a **new AA that supersedes the old one**. Never rewrite the old AA: it is the record of what was known and decided at the time.

1. **Link both ways.** The new AA's **Supersedes** field links the old one. Once the new AA is `FINAL`, change only two things on the old one: its **Status** becomes `SUPERSEDED`, and its **Superseded by** field links the new AA. Leave the rest of the old AA untouched.
2. **Say what changed.** Right after the Background, add a **What Changed** section. Cover what is new in the situation, which requirements, must-haves, criteria and alternatives were added, dropped or reworded, and the old result in one line.
3. **Keep ids stable.** A requirement, criterion or alternative that means the same thing keeps its old id. A reworded one keeps its id and is listed under What Changed. A new one gets a new id, and a dropped id is never reused.
   - **Split:** a requirement that splits keeps its id as a stem with letter suffixes, so R2 becomes R2a and R2b. This also covers a requirement that becomes a must-have floor plus a want (R4a the must-have, R4b the want). Each part names its parent in the Source column, for example "split from R2 in [old AA]". The parent counts as split, not dropped: What Changed lists "R2 split into R2a, R2b", and the bare id is never reused.
   - **Merge:** requirements that merge keep the lowest of their ids. The merged requirement's Source lists the ids folded into it, and What Changed lists "R5 and R8 merged into R5".
   - **Report every id.** What Changed sorts every old id into kept, reworded, split, merged or dropped, and lists the new ids.
4. **Cite the old AA.** In the requirements table, a requirement that carries over names the old AA as its Source.
5. **Rank again.** Changed criteria need fresh weights, so the decision owner ranks again on a new copy of the Requirements Elicitation Tool. Give the new copy its own `DATA.key`, and leave the old copy and its answers as they are.
6. **Keep the chain.** If the old AA itself superseded another, don't repeat that history. The links already lead back through it.
7. **Hand off as a new AA.** When one project or agent redoes an AA that another project owns, its handoff asks for a new superseding AA, never an edit to the old one, and never an "earlier pass" note folded into it. Only the project that owns the old AA changes its Status and Superseded by fields, and only once the new AA is `FINAL`.
8. **Old AA without ids.** If the old AA never numbered its requirements, criteria or alternatives, the new AA numbers them for the first time. What Changed names each old item by its wording (in quotes), gives the id it now has, and sorts it into kept, reworded, split, merged or dropped as usual. From then on those ids follow the rules above.
9. **Superseding more than one AA.** When two AAs turn out to be one decision, one new AA can supersede both. List each in Supersedes, account for every item of each in What Changed, and cite each as Source for what it carries over. Each old AA gets the same Status and Superseded by change, made by the project that owns it.

---

## AA Template Structure

### Metadata

| Field | Description |
|-------|-------------|
| **Summary** | Summary of AA |
| **Created** | Date of creation |
| **Status** | `DRAFT` · `READY FOR REVIEW` · `DEFERRED` · `FINAL` · `SUPERSEDED` |
| **Supersedes** | The earlier AA or AAs this one replaces, linked, with their dates (see Revisiting a Decision). Leave blank for a first AA |
| **Superseded by** | Set only once a newer AA is final, linked. The only other field changed on a superseded AA is its Status |
| **Decision trigger** | Only for a `DEFERRED` AA: the event that forces the decision, how that event is noticed (by whom or by what, and how it reaches the decision owner), and how soon after it the decision is made. Not a must-have, which is a requirement (see Requirements: Must-Haves and Wants) |
| **Check back** | Only for a `DEFERRED` AA: a date to re-read the trigger even if it has not fired |

### Background

Provide background information for this AA

### Decision

Provide a decision summary.

**A deferred decision.** When the right choice depends on something that has not happened yet, set Status to `DEFERRED`. Name the Decision trigger and a Check back date, say what stays in place until then (the default), and write here what the trigger will settle. When the trigger fires or the check-back date comes, finish the AA to `FINAL`. A deferral needs a trigger someone or something will notice: if nobody would see the event happen, build or name the alert first, or decide now.

### Proposal

Write a detailed description of the proposal.

### Consequences

#### Cost Estimate

Provide a high order level cost estimate of the recommended approach.

| Cost and Savings (6 months for development, 5–10 years for infrastructure) | Option 1 | Option 2 | Option 3 |
|---|---|---|---|
| **Total Cost** | | | |
| **Cost Savings** | | | |

#### Positive Impacts

- List positive impacts.

#### Negative Impacts

- List negative impacts.

### Analysis

#### Requirements: Must-Haves and Wants

A criterion can only be as clear as the requirement behind it, so write the requirements with care before naming any criteria. The rules below are established requirements-engineering and interviewing practice. Each rule names its source where it is used; the full references are under Sources.

**Two channels, two jobs:**

- **The conversation is for the interview.** Ask about real moments, listen, and ask why (see The interview). It is not for getting a list approved.
- **The page is for approval.** The decision owner first meets the draft requirements on the **Classify** step of the [Requirements Elicitation Tool](https://alternatives.jonashw.dev/toolkit/requirements.html), through a link the analyst prepares: `requirements.html?from=link#z=...` with `"classify": true`, before any alternatives exist (see "Requirements first" in the [toolkit README](https://alternatives.jonashw.dev/toolkit/README.md)). There the decision owner marks each requirement must-have, want, not sure or not needed, adds what is missing, and copies the result back.
- **Never list the requirements in the conversation for approval.** A list in the conversation asks the decision owner to approve the same words again every time one of them changes. The page keeps every earlier choice and asks only about what is new.
- **Name the tool when you hand over the link.** The first time a post or message gives the link, name the tool and what to do there: "Classify the requirements in the Requirements Elicitation Tool: <link>". After that, call it "the requirements link". Never name a link by its step alone ("Classify link", "Sort link"): a step name means nothing to someone who has not used the page.
- **One button on the AA page.** Every AA page has one button at the top, "Open the requirements link", before and after the decision. It always opens the current requirements, so the decision owner knows where to find them and the long link never has to pass through the conversation. Earlier drafts get a single line of links in the page's footer, never more buttons. The page also states the final must-haves and weights in words (the requirements table and the matrix), because the tool keeps the decision owner's choices in the browser they were made in: another person or device opening the link sees the requirements without the answers.

The order is: who is affected, the interview, the draft, the link, the classifying, the premortem, and only then criteria.

##### Who is affected

Before drafting, list whose needs count (stakeholder identification: ISO/IEC/IEEE 29148; Robertson and Robertson's Volere process). Beyond the decision owner and the people the result is for, ask about:

- whoever **pays** for it, at the start and every month after;
- whoever **keeps it going** and fixes it when it breaks;
- whoever is **affected without choosing it**: people whose data, time or attention it touches;
- whoever can **say no**: a law, a policy, an approver, a platform's rules;
- the decision owner **a year from now**, who inherits the choice.

Each one named is a source of requirements. Record who each requirement came from in the Source column.

##### The interview

Hold the interview in the conversation, with these techniques:

- **Start from real moments** (the critical incident technique: Flanagan 1954). Ask "Tell me about the last time this went wrong" or "...went well" before asking what the decision owner wants. Ask what happened, not what they think in general. A requirement drawn from a real loss is sharper than one imagined.
- **Ask why until you reach the reason** (laddering: Reynolds and Gutman 1988; fundamental versus means objectives: Keeney 1992). When the decision owner names a feature or a solution, ask "Why does that matter to you?", and ask again of the answer, until they name something they value for its own sake. That answer is the "so I ___" of the requirement.
- **Know who measures value.** Name whose value each requirement serves: the decision owner themselves, or the organization or people they stand in for. Write it in that voice (see Writing each requirement).
- **Imagine it went badly** (the premortem: Klein 2007). After the decision owner has classified the requirements, ask once: "Imagine we made this choice, and a year from now it has gone badly. What went wrong?" Expect a short story of one or two failures, or "nothing comes to mind", which is a fine answer. Each failure is either covered by a requirement already (say which one), or it is a new draft requirement, which goes onto the page like any other. This is the check for what is missing.

##### Writing each requirement

A guide for human readers, with a weak and a better version for every rule below and a two-minute check, is at [Writing Good Requirements](https://alternatives.jonashw.dev/writing-requirements.md).

- **Write it as a story, in the voice of whoever measures value** (user stories: the Connextra template of 2001, popularized by Cohn 2004; job stories: Klement). Use "When ___, I ___, so I ___" or "As a ___, I ___, so that ___". The decision owner should see themselves, or the people they stand in for, in every sentence: "R4 When I open a saved post, I can see what inspired me, so I can pick the idea back up", not "Source visibility". When the decision owner is a proxy, such as an employee deciding for an organization or a team deciding for its users, write in the voice of those people: "R2 A caseworker can finish an intake without retyping, so families wait less". People take in and recall a statement about themselves better than the same fact stated impersonally (the self-reference effect: Rogers, Kuiper and Kirker 1977), so a requirement in the decision owner's voice can be classified and ranked at a glance.
- **End with the why** (the "reason" of Connextra's role, feature, reason; INCOSE asks for a rationale on every requirement). The "so I ___" clause says what the decision owner gets from it. If you cannot write it, go back to the interview and ask why. The same clause, turned around, gives the sentence on what falling short means.
- **One requirement per statement** (ISO/IEC/IEEE 29148: singular). If it has an "and" joining two needs, split it.
- **Open with the situation** when it only applies in one: "When a site blocks saving, I can still get it in" (the event-driven form of EARS: Mavin et al. 2009; job stories: Klement).
- **No vague words** (INCOSE). "Little", "easy", "fast", "simple" and "user-friendly" mean different things to different readers. Give a number or define the level: "It costs me under $5 a month", not "It costs me little".
- **The need, not a solution** (Keeney 1992; INCOSE). "My captures can leave with me if I switch", not "Has an export button".
- **Same term, same thing** (INCOSE). Use one word for each thing throughout, and define any term a newcomer would not know.

##### Classifying: must-haves and wants

- **Must-have.** An alternative that falls short is out, however well it does elsewhere. Must-haves are pass or fail and carry no weight.
- **Want (trade-off).** The decision owner would give up some of it to get more of another. Only wants become criteria in the matrix.

The split is an old one, and still taught: Puccio (2013) teaches it as "Musts and Wants", beside an evaluation matrix, and argues for making implicit criteria explicit, as the requirements table does. Kepner and Tregoe (1965) classify objectives as MUSTs (mandatory, measurable, with a set limit; they screen options out and carry no weight) and WANTs (weighted and scored). In Kano's model (1984), must-be qualities are the must-haves and one-dimensional qualities the wants. MoSCoW (Clegg and Barker 1994) has four classes; this spec uses two and a discard: its Must is the must-have, its Should and Could are both wants (the ranking puts them in order, so no third class is needed), and its Won't is "not needed". Earlier versions of this spec called a must-have a "gate".

To classify one, ask: "If an alternative did everything else well but fell short on this, would you still consider it?" "No" makes it a must-have. "Yes, but I'd mind" makes it a want. A requirement can be both: a floor that is a must-have ("captures stay private to me") and more above the floor that is a want ("the fewer services that can see them, the better"). Write the floor as the must-have and the rest as the criterion.

This is the **take-it-away test**: the requirement is a must-have only if taking it away sinks an otherwise good choice, so the question looks for the case where it is missing and the decision owner goes ahead anyway. Kano's questionnaire (1984) asks about a feature the same way, with a "dysfunctional" question about its absence. The general question can be hard to answer in the abstract. A concrete scene is easier: one moment where everything else works but this is missing, followed by "Would you still go ahead?" "No" makes it a must-have, "Yes, but I'd mind" a want, and "Yes" not needed.

The decision owner does the classifying, on the tool's **Classify** step: every requirement is listed once, and the decision owner marks each must-have, want, not sure or not needed, then ranks only the wants. The first link carries no alternatives (`"classify": true`). Once alternatives exist, send the page again with every requirement that is still open, and with scores, so a must-have can be checked alternative by alternative; with the same `key`, the earlier choices carry over. Every choice stays reversible until the AA is decided. A requirement the owner adds there arrives as a draft (`NEW1`): elicit it like any other requirement, give it its number and source, and record the draft id in the Source column.

- **Say what falling short means.** Give each requirement a plain sentence on what an option that falls short would cost the owner (`fall` in the tool's data), so the owner knows what they would lose before choosing.
- **Give a "without it" scene.** For any requirement the decision owner might hesitate over, write the scene for the take-it-away test (`without` in the tool's data): one concrete moment, in plain words, where everything else works but this is missing. "The room is quiet and everyone can get there, but it has no screen, so the plan is passed around on one laptop." The tool shows it on the requirement's row and asks "Would you still go ahead?" A scene that is hard to write, or that the decision owner corrects, usually means the requirement's words are off: reword the requirement.
- **The pass score.** A must-have made from a scored requirement passes at a score of **3 or more**, unless the owner sets another pass score for it on the Classify step. Record any score other than 3.
- **Beyond the floor.** When the options that pass a must-have still differ above its pass score, that difference may count again as a want ("Beyond the floor: ..."), ranked and weighed with the other wants. The owner switches this on per must-have.
- **Deadlines.** Flag a requirement that is a date (`deadline`). As a must-have it rules out for good any option that misses the date, which can steer a long-term choice; prefer a want, or decide the long-term choice apart from what the date needs.
- **Not sure** is an answer: the requirement stays visible as undecided, is neither a must-have nor weighed, and is listed in the record. For each one, the analyst asks one real-moment question in the conversation ("Tell me about a time this mattered, or a time it turned out not to"), rewrites the requirement if the answer shows the words were the problem, and sends a fresh link. While any requirement is not sure or still open, the page holds the Rank wants and Result steps and says which ones are left; the owner can go back and classify them, or choose **Continue provisionally**, after which the page marks the ranking and the result as provisional. Nothing is lost either way: a requirement classified later is placed with only the questions it needs. Settle every one before the AA is decided.
- **Really two things.** If the owner marks a requirement as two things, split it before classifying (see the numbering rules for split requirements).
- **Other questions** that are not must-have or want (for example, whether a stopgap could take a date out of the decision) go in the data as their own step, each answer saying what it does. Never mix them in with the requirements. A question need not be two-way: give it as many answers as the matter has, and let the owner pick several where more than one can hold. Every question also offers **None of these** (the offered answers don't fit: ask what would, and ask again) and **It's complicated** (with a note; the question stays open, like Not sure, until it is talked through), so the owner is never pushed into an answer that isn't theirs.
- **Warnings.** When every requirement is a must-have, nothing is left to weigh; when one option or none passes every must-have, the must-haves alone make the choice. Check both with the owner before scoring.

##### The requirements table (required)

Record every requirement in one table. It is the record of what was asked for, and it traces each must-have and criterion back to a need:

| # | Requirement | Must-have or want | Why (the decision owner's words) | How we tell | Source | Becomes |
|---|---|---|---|---|---|---|
| *R1* | *When I share a post, one tap saves it* | *Want* | *"I'd still use it with two taps, but I'd mind"* | *5 one tap; 3 two taps; 1 a form to fill in* | *Owner, kickoff* | *Criterion TAP* |
| *R7* | *My captures stay private to me* | *Must-have* | *"If anyone else can read them, it's out"* | *Passes if no third party can read captures and no key is stored on the phone* | *Owner, kickoff* | *Must-have PRIV* |

- **How we tell** (the fit criterion). For a must-have: the pass test, concrete enough that two people would agree on the result. For a want: the score anchors, what 1, 3 and 5 look like (see Anchor scores).
- **Source.** Who said it, and when or where.
- **Becomes.** The must-have or criterion id it turned into. Every must-have and every matrix row names its requirement number, so any line of the result can be followed back through its scores to the requirement and the decision owner's words, and every requirement can be followed forward to where it counted.

##### Quality review (before scoring)

Check each requirement: is it **necessary** (someone would miss it), **unambiguous** (one reading), **singular** (one need), **verifiable** (the How we tell column is filled in), and **consistent** (no conflict with another)? These five are from ISO/IEC/IEEE 29148. Is it also **in the voice of whoever measures value, ending with its why**, so the decision owner can see themselves in it? Then check the set: is it **complete** (nothing the decision owner would add after the result), and is it **free of overlap** (see Check for overlap before the owner ranks)? Fix what fails before any alternative is scored.

##### Completeness check (software)

Walk a standard list of quality characteristics, such as ISO/IEC 25010 (functional suitability, performance efficiency, compatibility, interaction capability, reliability, security, maintainability, flexibility, safety), plus cost and exit. For each, ask the decision owner whether anything there would rule an alternative out or make one better. This catches the requirements nobody says out loud, such as backups, uptime, or who fixes it at 2 a.m. Where the decision owner keeps a reliability or security standard, list it here as a source.

##### Read back, then baseline

The result the decision owner copies back from the Classify step is the read-back: it shows each requirement in its final words with the decision owner's choice. Do not read the list back in the conversation as well. The requirements table, filled in from that result, is the baseline. If a requirement changes afterwards, log the change (what, when, why) in the table, send a fresh link with the same `key`, and re-ask any ranking answers given to the old words (the page points out reworded requirements itself).

**Signs a requirement was classified wrong:** the decision owner calls more than three criteria "about the same" at the top of the ranking (see Big ties under Weight Elicitation), or most alternatives score at the floor on one criterion. Classify it again with the decision owner and re-run the must-haves.

#### Checking the Must-Haves

Apply the must-haves (see Requirements: Must-Haves and Wants) **before** scoring. An alternative that fails a must-have is **vetoed**: it is not scored, but it **must** be logged with the reason.

| Alternative | Must-have failed | Why (explained clearly) |
|---|---|---|
| *Vetoed alternative* | *e.g. Hard budget ceiling* | *Its yearly cost is twice the ceiling* |

Suggested must-haves (adapt per decision):

1. **Security and compliance.** Meets the required controls, standards and data rules.
2. **Required integration.** Works with the systems it must connect to, as they are.
3. **Hard budget ceiling.** Fits the most that can be spent, counting licences and running costs.
4. **Hard deadline.** Can be in production by a date that cannot move.
5. **Supportable.** Licensing and support terms the organization can accept.

**Zero-veto mode (alternative).** Instead of screening alternatives out, a must-have can sit in the matrix as a row with no weight, scored **0** (fails) or **1** (passes). Any 0 sets that alternative's total to 0:

$$V_j = G_j \sum_{i=1}^{n} W_i S_{ij}, \qquad G_j = \prod_{g} \mathbb{1}[\text{must-have } g \text{ passed}]$$

The vetoed alternative stays visible in the matrix, which is the log. Robustness analysis runs on the alternatives that passed. Use either mode, but record which one you used.

**A must-have made from a scored criterion** (for example, one the owner named a must-have during the ranking) passes where the alternative scores 3 or more on the 1 to 5 scale, unless the owner says otherwise. Record every case the owner switched.

#### Alternative 1

- **Pros**:
- **Cons**:

#### Alternative 2

- **Pros**:
- **Cons**:

#### Decision Matrix

Every AA with two or more alternatives must include a **transposed decision matrix** — evaluation criteria as rows, alternative solutions as columns. This layout allows criteria to be read naturally top-to-bottom while keeping columns narrow for side-by-side comparison. It aligns with SEI ATAM, ISO/IEC/IEEE 42010, and MADR conventions, and renders cleanly in GitHub Markdown.

##### Schema

| Evaluation Criteria | Weight | Alternative A | Alternative B | Alternative C |
|---|---|---|---|---|
| *Criterion 1* | $W_1$ | $S_{11}$ | $S_{12}$ | $S_{13}$ |
| *Criterion 2* | $W_2$ | $S_{21}$ | $S_{22}$ | $S_{23}$ |
| … | … | … | … | … |
| **Total Weighted Score** | $\sum W_i$ | $V_1$ | $V_2$ | $V_3$ |

Where:

$$V_j = \sum_{i=1}^{n} (W_i \times S_{ij})$$

This is the **Weighted Sum Model (WSM)**, also known as **Simple Additive Weighting (SAW)**: each alternative's total is the weighted sum of its criterion scores.

##### Row Categories

Organize criteria into layers:

1. **Functional Fit** — how completely each alternative satisfies the required capabilities and use cases.
2. **Business Constraints** — time-to-market, total cost, team skill alignment, organizational risk.
3. **Quality Attributes** — scalability, maintainability, security, interoperability, performance, reliability.
4. **Operational Fit** — vendor lock-in risk, day-2 operations, observability, CI/CD compatibility.

> **Write each criterion as one plain sentence about what good looks like.** The owner ranks the name, so the name must be clear without asking. Start with the requirement number it traces to, then say, in the owner's terms, what good looks like for them: "R2 Each result reaches the person who owns it, with no one forwarding it by hand", not "Targeted broadcast". Name the reason, not the feature: "Has an export button" invites a ranking of the button; "R5 Your data can leave with you if you switch" ranks the reason. When a feature serves several needs, name them. If the owner has to ask what a criterion means, rewrite it before they rank.
>
> **Write in the voice of whoever measures value.** A criterion keeps the voice of its requirement (see Writing each requirement). Phrase each criterion as something the one whose value it measures would say about their own experience: "R4 I can always see what inspired me", "R9 It costs me under $5 a month". When the decision owner is a proxy, such as an employee deciding for an organization or a team deciding for its users, write in that voice instead: "R4 The org can show an auditor where each record came from", "R2 A caseworker can finish an intake without retyping". The owner should see themselves, or the people they stand in for, in every sentence.
>
> **Hold the situation constant.** Two criteria are linked when one only matters through the other, or one can't change without the other: a backup way in matters only when the normal way fails, and a saved screenshot is already a copy of the post. The owner can't judge linked criteria apart, and "picture two options equal on everything else" doesn't help, because no believable option has one without the other. Instead, open each linked criterion with the situation it covers, so that the situations don't overlap: "R3 When saving works, the creator, caption and date come with it on their own" and "R5 When a site blocks saving, I can still get it in by sharing a screenshot". Each comparison then has one quality to judge, and only that quality varies.
>
> **Check for overlap before the owner ranks.** List the pairs whose answers could leak into each other: two criteria that cover the same situation, one that is a fallback for the other, or one that partly delivers the other. For each pair, add situation clauses, merge the two into one criterion, or make one a must-have (see Requirements: Must-Haves and Wants). Record the pairs checked and what was done.
>
> **What these rules buy.** In one ten-criterion run, the owner gave 23 answers, and the ranking ended in a single ten-way tie that the big-tie questions had to break apart. After four requirements were classified as must-haves, and the remaining six were rewritten in the owner's voice with situation clauses, the same owner needed 12 answers, had no big tie, and reported more confidence, because each question showed what actually varied.
>
> **Keep a short code beside the sentence.** Give each criterion a short id (BACK, COST, ONCE) as well as its sentence. The copied record lists answers by id ("Set by 18 pairwise answers: BACK > ONCE, ..."), which keeps it short and easy to trace back to the matrix.
>
> **Rewording after answers.** If a criterion's wording changes after the owner has answered, the earlier answers were given to different words. Say so and offer a review of those answers rather than reusing them silently. The Requirements Elicitation Tool does this on its own.

> When selecting criteria, ensure operational and non-functional obligations (observability, security, data migration, test strategy, day-2 ops) are represented as criteria rows rather than overlooked.

##### Rules

1. **Normalize weights.** All weights must sum to 1.0 (or 100). Must-have rows carry no weight.
2. **Standardize scoring.** Use a uniform integer scale (1–5 recommended) across all cells.
3. **Anchor scores.** Define what each score level means for each criterion (e.g., 1 = poor, 5 = excellent). Include the anchor definitions in a footnote or companion table.
4. **Include a summary row.** The final row must show the total weighted score ($V_j$) for each alternative.
5. **Negative criteria.** For criteria where lower is better (cost, risk, complexity), invert the scale so that a higher score still means "more desirable" — or document the inversion explicitly.

##### Weight Elicitation

The decision owner sets the weights, not the analyst. The analyst drafts weights to start the analysis, then hands the ranking to the owner. The owner's ranking becomes the **weights of record**.

1. **Draft, then find what matters.** Score with draft weights and run the critical-weight analysis (see Robustness) first. Weights that cannot change the winner need little of the owner's time.
2. **Rank, don't rate.** The owner orders the criteria from most to least important. Ordering is easier to do honestly than assigning numbers, and it is easier to defend.
3. **Sort by pairwise questions.** Ask the owner one question at a time, "Which matters more to you, A or B?", and sort the criteria from the answers with a **binary insertion sort**, using the owner's judgment as the comparison:
   - **Answers.** The owner picks one of the two, or "about the same", which records a tie. There are no strength levels and no ratio judgments. The method is ordinal; it is not AHP.
   - **Ties are groups.** "About the same" joins the criterion to the whole group it was compared with. Later criteria are placed above or below the group as a whole, so a tie is never split, and the question names every member of the group.
   - **Fewest questions.** Binary insertion never asks a pair whose answer is already implied. Seven criteria take at most 14 questions, ten at most 25 (bubble sort can need 45). Each tie removes questions.
   - **No leading.** Shuffle the starting order with a fixed seed, so the analyst's draft order does not steer the owner.
   - **Back and forward.** Let the owner step back at any time, including from the finished result. Stepping forward again keeps the answers stepped over.
   - **Review.** Let the owner go through a finished run one question at a time. Each question shows the earlier answer; the owner keeps it or picks another. A changed answer can lead to new questions, and those say they are new. Keeping every answer gives the same ranking.
   - **Check questions.** One insertion run cannot contradict itself, because it never asks an implied pair, and it usually compared each pair of neighbours only once, often many questions earlier. At the end, re-ask a few neighbouring pairs (three by default), nearest the top first, where a flip moves the most weight. Never re-ask the pair the last question just asked, so a run over two items has no check questions. A reversal or "about the same" turns that pair into a tie. The owner may skip them.
   - **Big ties.** When more than three criteria end up "about the same", the weights cannot separate them, and only the scores decide between the leading options on those rows. Ask about the group as a whole: "If you could only keep one of these, which?" The one kept moves just above the rest, which stay tied. The owner may also answer "I can't pick one", which keeps the tie, or "these are must-haves, not trade-offs", which turns the ones they name into must-haves (see Requirements: Must-Haves and Wants) and takes them out of the weights. Ties chain: if A is about the same as B, and B as C, all three are one tie, even where the owner earlier put A above C. Before the big-tie question, tell the owner which of their earlier answers the tie sets aside, so the question reads as sorting them out again rather than as ignoring them. Ask every big group, top first, either until three are left or once per group, and record which. The owner may skip.
   - **Keep the run.** Save the answers with the order, so a reload or a paused run loses nothing.
   - **Seeding.** Either/or answers the owner already gave in discussion may seed the sort.
4. **Or drag.** As an alternative, the owner drags a list into order. Where the owner has done both and the orders differ, the owner picks which one is the record.
5. **Convert the order to weights.** Record which conversion was used. For $n$ criteria ranked $i = 1 \dots n$:
   - **Steep** (rank-order centroid): $W_i = \frac{1}{n}\sum_{k=i}^{n}\frac{1}{k}$
   - **Gentle** (rank-sum): $W_i = \frac{2(n + 1 - i)}{n(n + 1)}$
   - **Ties.** Tied neighbours share the mean of the weights for the ranks they span.
6. **Keep the record.** Record the owner's ranking, the conversion, the full list of pairwise answers (for example `A > B, C = D`), the check answers and the big-tie answers verbatim, and the requirements classified as must-haves and wants. The answers justify the ranking later. Keep the draft weights in the document for comparison.
7. **Use a live tool.** Give the owner a page that asks the questions (and allows dragging), shows the weights and the winning alternative live, and returns the ranking and answers as text to paste back. The copied text can be pasted back in later to reopen or review the run. A reusable one is the [Requirements Elicitation Tool](https://alternatives.jonashw.dev/toolkit/requirements.html).

##### Robustness

A weighted score is only as trustworthy as its weights, which are the most subjective input in the model. Because weights can never be proven non-arbitrary on their own, **every AA with two or more alternatives must test how sensitive the result is to them.** Report the following:

1. **Dominance check.** If one alternative scores at least as high as every other alternative on *every* criterion, it wins under any weights. When this holds, declare the dominant alternative and note that weighting is moot.

2. **Winning margin.** Report the gap between the top two alternatives, both absolute and normalized to the scoring scale:
$$\Delta = V_{(1)} - V_{(2)}, \qquad \bar{\Delta} = \frac{\Delta}{S_{\max} - S_{\min}}$$
where $V_{(1)}$ is the highest total weighted score, $V_{(2)}$ the runner-up, and $S_{\max}, S_{\min}$ are the bounds of the scoring scale (e.g., 5 and 1). Because weights sum to 1, $\bar{\Delta}$ lies in $[0, 1]$. A margin is **close** when $\bar{\Delta} < 0.05$ (within 5% of the scale).

3. **Critical-weight (flip-point) analysis.** For each criterion $k$, compute the smallest change $\delta_k$ to its weight that would reverse the top two alternatives, holding scores fixed and renormalizing the remaining weights proportionally:
$$\delta_k = \frac{\Delta}{\dfrac{\Delta - W_k d_k}{1 - W_k} - d_k}, \qquad d_k = S_{k,(1)} - S_{k,(2)}$$
The criterion with the smallest feasible $|\delta_k|$ — one that keeps $W_k + \delta_k \in [0, 1]$ — is the **most critical criterion**. If that $|\delta_k|$ is a small fraction of $W_k$, the decision hinges on a contestable weight and must be discussed explicitly.

4. **Monte Carlo weight simulation.** Required when the margin is close ($\bar{\Delta} < 0.05$); recommended otherwise. To summarize overall robustness, perturb the weights and recompute the ranking many times:
   - **Sampling.** Draw each weight from a symmetric band around its base value (e.g., ±20% relative) and renormalize to sum to 1, or sample the full weight vector from a Dirichlet distribution centered on the base weights. Hold scores fixed.
   - **Iterations.** Run at least 1,000 trials (10,000 when the margin is close).
   - **Reproducibility.** Fix and record the random seed so the result can be audited and regenerated.
   - **Report.** For each alternative, the fraction of trials in which it ranks first ("win probability"). Treat a top alternative that wins in a clear majority of trials as robust; otherwise flag the decision as weight-sensitive and justify the final choice on other grounds.

5. **Order-consistent simulation.** Once the owner has ranked the criteria, sample at least 10,000 random weight vectors that keep the owner's rank order (draw uniform values, sort them to match the order, normalize). Report win probabilities. This tests the ranking itself, independent of the conversion formula.

6. **Big-tie check.** Required when more than three criteria tie at the top. Tied criteria share one weight, so on those rows only the scores separate the alternatives, and an order-consistent simulation looks more certain than it is. Report the lead of the top two under equal weights next to the lead under the owner's weights, and the share of the gap between them that comes from criteria inside the tie $T$:
$$\text{share}_T = \frac{\sum_{k \in T} |W_k d_k|}{\sum_k |W_k d_k|}, \qquad d_k = S_{k,(1)} - S_{k,(2)}$$
When more than half the gap comes from the tie, say that the scores decide the result more than the ranking does, and offer the big-tie question (see Weight Elicitation).

7. **Adjacent-swap test.** Swap each pair of neighbours in the owner's ranking, one at a time, and report any swap that changes the winner.

8. **Single-score flip test.** Weights are not the only subjective input. Move each score by one point, one at a time, and list every change that flips the winner.

9. **Score-and-weight simulation.** Jitter the least certain scores by one point together with the weights, and report win probabilities.

10. **Name the hinge.** State in one sentence what the decision actually depends on (a weight, a score, or neither), and put that question to the owner directly. Say which inputs are measured and which are estimates.

### Diagrams

Include diagrams where they clarify context or distinguish alternatives. At minimum:

- **Context diagram** — the system or decision in its surrounding environment: actors, external systems, and the boundaries the decision touches.
- **Per-alternative sketch** — for each viable alternative, a diagram showing how the components, data, or control flow differ from the others.

Prefer a code-first, text-based format (e.g., Mermaid) so diagrams render in Markdown and can be generated and revised by both humans and automated agents. Agent-harness-specific visualization features (e.g., interactive widgets or canvases, such as those in Gemini or Claude) are equally acceptable where they aid understanding.

## Sources

The method draws on established practice. Where this spec and a source differ, the spec says why.

**Decision analysis**
- Belton, V. and Stewart, T. J. (2002). *Multiple Criteria Decision Analysis: An Integrated Approach.* Properties of good criteria, including judgmental independence and non-redundancy (see Check for overlap).
- Department for Communities and Local Government (2009). *Multi-criteria analysis: a manual.* UK Government. Checks for double counting and mutual independence of preferences before weighting.
- Keeney, R. L. (1992). *Value-Focused Thinking.* Fundamental versus means objectives (see Name the reason, not the feature).
- Keeney, R. L. and Gregory, R. S. (2005). "Selecting attributes to measure the achievement of objectives." *Operations Research* 53(1). Attributes that are unambiguous, comprehensive, direct, operational and understandable.
- Keeney, R. L. and Raiffa, H. (1976). *Decisions with Multiple Objectives.* Preferential independence, the condition a weighted sum relies on.
- Edwards, W. and Barron, F. H. (1994). "SMARTS and SMARTER." *Organizational Behavior and Human Decision Processes* 60(3). Rank-order centroid weights (the steep conversion).
- Hammond, J. S., Keeney, R. L. and Raiffa, H. (1999). *Smart Choices.* Even swaps, a way to trade criteria off without weights.

**Decision records**
- Nygard, M. (2011). "Documenting Architecture Decisions." Decision records are immutable; a later decision supersedes an earlier one, and the earlier one's status says so (see Revisiting a Decision).

**Requirements engineering**
- ISO/IEC/IEEE 29148 (2018). *Requirements engineering.* Characteristics of good requirements: necessary, unambiguous, singular, verifiable, consistent, complete.
- INCOSE (2023). *Guide to Writing Requirements.* Writing rules, including rationale on every requirement and no vague terms.
- Mavin, A. et al. (2009). "Easy Approach to Requirements Syntax (EARS)." IEEE International Requirements Engineering Conference. The event-driven form "When ___, the ___ shall ___" (see Hold the situation constant).
- Robertson, S. and Robertson, J. *Mastering the Requirements Process* (Volere template). The fit criterion: every requirement carries a test of whether it is met.
- Klement, A. *When Coffee and Kale Compete* (job stories). "When ___, I want to ___, so I can ___."
- Kano, N. et al. (1984). "Attractive quality and must-be quality." Must-be qualities map to must-haves, one-dimensional qualities to wants.
- Kepner, C. H. and Tregoe, B. B. (1965). *The Rational Manager.* McGraw-Hill. MUST and WANT objectives: the direct ancestor of must-haves and wants (see Classifying).
- Puccio, G. J. (2013). *The Creative Thinker's Toolkit.* The Great Courses. Lecture 16, "Evaluating Creative Solutions and Making Decisions", teaches the Evaluation Matrix and "Musts and Wants", and argues for making implicit criteria explicit. An inspiration for this spec (see Classifying).
- Clegg, D. and Barker, R. (1994). *Case Method Fast-Track: A RAD Approach.* Addison-Wesley. MoSCoW: must, should, could, won't (see Classifying).
- Cohn, M. (2004). *User Stories Applied.* Addison-Wesley. "As a ___, I want ___, so that ___", the role, feature, reason template first used at Connextra in 2001 (see Writing each requirement).
- ISO/IEC 25010 (2023). *Product quality model* (see Completeness check, software).
- Flanagan, J. C. (1954). "The critical incident technique." *Psychological Bulletin* 51(4) (see Start from real moments).

**Interviewing**
- Reynolds, T. J. and Gutman, J. (1988). "Laddering theory, method, analysis, and interpretation." *Journal of Advertising Research* 28(1). Asking "why does that matter to you?" up to the value behind a feature (see Ask why until you reach the reason).
- Klein, G. (2007). "Performing a Project Premortem." *Harvard Business Review* 85(9). Imagine the choice has already failed, then say why (see Imagine it went badly).

**Why full sentences in the owner's voice**
- Semantic satiation: a phrase seen over and over can lose its meaning for a while, so criteria are written as full sentences rather than short labels.
- Rogers, T. B., Kuiper, N. A. and Kirker, W. S. (1977). "Self-reference and the encoding of personal information." *Journal of Personality and Social Psychology* 35(9). The self-reference effect: people take in and recall statements about themselves better (see Write it as a story).
