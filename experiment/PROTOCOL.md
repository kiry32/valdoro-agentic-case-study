# Protocol (written before any run)

**Date:** 30 December 2026. **Model:** the one inherited from the session (claude-opus-5-6), checked afterwards in the logs. No sampling seed is set.

## Question
On the same code with known defects, how do these compare?
- **C1** one agent, whole code, up to 16 findings
- **C2** two reviewers in parallel, half the code each, up to 8 findings each
- **C3** C2 followed by a verifier
- **C4** Semgrep, public rules, no agent

## Material
Valdoro 1.1.1 with ten planted defects: five in the simulation, five in session, profile, menus and missions. All 127 automatic checks still pass with the ten planted. Planted by the coordinator, which is the same model as the agents: a known weakness.

## Repetitions
Three per configuration. C3 reuses the C2 output of the same repetition, so the verifier's contribution is isolated (ablation). 12 agent runs in total.

## Hypotheses
- **H1** C2 finds on average at least 2 more planted defects than C1.
- **H2** The verifier rejects at least 80% of false claims and rejects no more than 10% of true ones.
- **H3** C2 costs more tokens than C1.

## Verifier trap
Each verifier also receives four plausible claims known to be false, the same in all repetitions, mixed with the reviewers' claims. Claims are structured (file, function, wrong behaviour, conditions). No cause, evidence, severity, author or confidence. The verifier is not told that some are planted as false.

## Scoring
- A planted defect counts as found if a finding names the right mechanism or its direct consequence, in the right place. A vague mention does not count.
- Other findings are checked by the coordinator and marked real, false or undetermined.
- "Partly" counts as accepted and is also reported separately.
- When reviewer and verifier disagree, the verifier's verdict is used for C3; the truth comes from the planted list or from a reproduction.
- Tokens, tool calls and time are those reported for each agent. The coordinator's work is not measured.

## Exclusions
A run is repeated only if it crashes, or if the logs show it opened material outside its folder. Every exclusion is reported.

## Limits known in advance
Three repetitions, one codebase, one model, planted defects chosen by the same model, scoring not blind. No confidence intervals: exploratory.
