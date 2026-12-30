# Does the multi-agent review beat one agent? In this test, no measurable advantage

The [first review](multi-agent.md) had no baseline. A reader pointed that out in detail, so on 30 December 2026 I had the coordinator agent design and run a small controlled test. I approved it; the agent wrote the protocol, planted the defects and scored the results.

**Precisely what it is:** a detection test on ten planted defects, chosen by the same model that then looks for them, with three repetitions.

## Setup

- Copy of version 1.1.1 with **ten planted defects**. All 127 automatic checks still passed.
- Question, hypotheses, scoring and exclusion rules [written before the first run](../experiment/PROTOCOL.md). The [file hashes](../experiment/REGISTRATION.txt) were recorded by us, not by an independent registry.
- Same model for every agent (`claude-opus-5-6`), new sessions, no fixed seed.
- The verifier received only file, function, behaviour and conditions. **Four false claims** were mixed in each time, and it was not told.

## Results

| Configuration | Planted defects found | Extra findings | Mean tokens | Tokens per planted defect found | Mean time |
|---|---|---|---|---|---|
| One agent | 9, 9, 9 of 10 | 2, 5, 1 | 226,085 | 25,121 | 7 min 35 s |
| Two reviewers in parallel | 9, 9, 9 of 10 | 2, 5, 1 | 397,123 | 44,125 | 7 min 51 s |
| Two reviewers + verifier | 9, 9, 9 of 10 | 2, 5, 1 | 597,853 | 66,428 | 12 min 54 s |
| Semgrep 1.190.0, public rules | 0 of 10 | 0 related to the defects | – | – | not measured |

The coordinator's own cost is **not** included.

| Hypothesis, written before | Outcome |
|---|---|
| Two reviewers find at least 2 more planted defects than one agent | **Not supported**: difference 0 |
| The verifier rejects at least 80% of false claims and at most 10% of true ones | **Supported**: 12 of 12 false rejected, 0 of 35 true rejected |
| Two reviewers use more tokens | **Supported**: 76% more; 2.6 times with the verifier |

Recompute the table from the raw files: `node experiment/score.mjs`

## How to read it

- **It is a null result, not evidence against multi-agent systems.** Nine out of ten in all three agent configurations is a ceiling effect: the test was too easy to separate them.
- **The verifier worked but had nothing to remove.** The reviewers made no claim that was shown to be false.
- **One planted defect escaped all nine reviewer runs:** a reinforcement timer in the missions.
- **Semgrep's zero is expected.** These are errors in the rules of a game, not the patterns its public rules look for.
- "Measure one agent before adding more" is practical advice, not a statistical inference from this data.

## Real defects found along the way

The agents also reported eight behaviours that nobody had planted. **Seven are real and were present in the 1.1.1 candidate used here**; one is undetermined. For example, a group order near woods can leave soldiers behind, and the last destroyed building is sometimes missing from the summary. All seven were fixed before 1.1.1 was released. Eight new checks cover these fixes: they fail on the old code and pass on the new one, for a total of 135. The full list is in [scoring.json](../experiment/scoring.json).

There is no known total of real defects, so this number says nothing about coverage.

## What critics got right

| Criticism | Answer |
|---|---|
| No baseline, one run | Correct for the first review. This test adds a baseline and three repetitions |
| No ablation | Done for the second reviewer and the verifier. The coordinator's contribution is still unmeasured |
| The verifier is not fully blind | Correct. Causes and evidence are now removed, but the wording is still the reviewers' |
| New checks show a coverage gap, not a better architecture | Correct |
| Defects planted by the same model that looks for them | Correct, and the main limit. The size of the effect is unknown |
| 12 of 12 may mean the false claims were easy | Correct. They should be harder and written by someone else |
| Same model for all agents, so correlated judgements | Correct. Not tested with different models |
| Too few defects and runs | Correct. Exploratory: n = 3, no variation in the planted score, no useful confidence interval |
| Coordinator's cost missing | Correct. More agents need more coordination, so counting it would probably widen the gap |

## Related work

Shreshth Rajan, *Do Specialist Agents Help Code Verifiers?* ([arXiv:2511.16708](https://arxiv.org/abs/2511.16708)). According to its abstract, splitting one LLM judge into four role-prompted specialists gave no measurable help, and averaging three runs of the single judge did better at lower cost. The specialists added 0.030 bits beyond the correctness agent, against 0.268 expected if they were conditionally independent. The task is different: judging patches, not searching a codebase.

## Other weaknesses

- Scoring was done by the coordinator and was not blind.
- When both reviewers of a pair reported the same defect, it went to the verifier once. The protocol had not covered this case.
- Two reviewers opened the output files of their own commands outside their folder. The logs show nothing else, and no run was excluded.
- Semgrep first hung because it scanned a much larger folder; it was rerun in an isolated one.

## A better next test

Defects chosen by other people or another model; harder ones that depend on a sequence of actions across files; more repetitions; at least one configuration with different models; a human reviewer; the coordinator's cost included.

## What you can reuse

The [protocol](../experiment/PROTOCOL.md), the [reviewer](../experiment/BRIEF-reviewer.md) and [verifier](../experiment/BRIEF-verifier.md) briefs, the [false claims](../experiment/false-claims.json), all [raw findings and verdicts](../experiment/raw) and the [scoring](../experiment/scoring.json). The game is closed source, so the method can be repeated on another project, but this exact run cannot. The script that plants the defects is not published, because it contains game code.
