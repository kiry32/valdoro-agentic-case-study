# Briefs given to the agents

The text used in the [multi-agent review](multi-agent.md), shortened, with folder paths removed.

## Reviewers

> You are reviewer A in a small multi-agent code review. Another reviewer covers a different area; do not cover theirs.
>
> **Goal:** find real defects that a player could actually meet: wrong rules, units stuck, resources counted wrongly, save/restore losing state, broken determinism, computer opponent stalls. No style remarks, refactoring ideas or hypotheticals without a concrete failure scenario.
>
> **Rules**
> - Do not modify the repository, do not use the network, do not spawn other agents.
> - Throwaway scripts only in your own scratch folder. A reproduction is worth much more than an argument.
> - Quality over quantity: at most 6 findings. Reporting fewer, or none, is a perfectly good result. State your doubts.
>
> **Report, for each finding:** file and line, failure scenario, evidence (reproduced or by reading only), severity for the player, confidence. Then what you found sound, and what you did not examine.

Reviewer B received the same brief with another area: saves, profile, missions and menus.

## Verifier

> Reviewers made 11 claims. Your job is to try to **refute** each one. Assume a claim is wrong until your own evidence says otherwise. You are not given the reviewers' evidence on purpose.
>
> For each: write your own reproduction from scratch where feasible; look actively for the code path, setting or existing safeguard that would make the claim false; check that the scenario can occur with orders a real player can give; check whether the claimed scope is exaggerated.
>
> **Verdict:** confirmed, refuted, partly (say exactly which part holds) or not verifiable here. Be precise about what was run and what was only read.

It was also told which folders belonged to the reviewers, and not to open them. The run logs show no command naming those folders.
