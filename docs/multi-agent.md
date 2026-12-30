# Multi-agent code review: a real run

Until version 1.1.0 the recorded work since 14 December was done by one agent at a time. On 30 December 2026 I tried a small group on a real task: find defects in the published game.

> **Follow-up:** this review had no single-agent baseline. A later [experiment](experiment.md) added one and measured no advantage from more agents.

## Architecture

```mermaid
flowchart TD
  H[Me: goal, number of agents, approval] --> C[Coordinator agent<br/>splits the work, writes the briefs]
  C --> A[Reviewer A<br/>simulation, computer opponent]
  C --> B[Reviewer B<br/>saves, missions, interface]
  A -->|5 findings| M[Coordinator<br/>collects 11 claims,<br/>strips the evidence]
  B -->|6 findings| M
  M -->|claims only| V[Verifier<br/>tries to refute each one]
  V --> R[Coordinator<br/>spot checks, final report]
  R --> H
```

Three worker agents, plus the coordinator: the agent I normally talk to.

| Choice | Reason |
|---|---|
| Separate areas for the reviewers | No duplicated work, less code for each to keep in mind |
| Reviewers run in parallel, unaware of each other | One cannot influence the other |
| The verifier gets claims, not evidence, scripts or confidence | It has to reproduce each defect from scratch instead of agreeing |
| The verifier is asked to refute, not to check | An agent handed a theory tends to confirm it |
| Workers told to leave the game untouched, with their own scratch folders | Parallel agents cannot step on each other |
| At most 6 findings each, "none" explicitly accepted | Avoids padding |

The briefs are in [agent-briefs.md](agent-briefs.md).

## Results

11 findings: **7 confirmed (some with corrections), 4 confirmed only in part, 0 refuted.**

| # | Defect | Found by | Verdict | What the verifier changed |
|---|---|---|---|---|
| 1 | Closed walls stop the computer's army | A | partly | Also affects Hard, and is not always total |
| 2 | If its builder dies, the computer stops building and advancing | A | confirmed | It still gathers and trains |
| 3 | A barracks on the bottom edge never trains | A | confirmed | Resources are stuck, not lost: cancelling refunds them |
| 4 | Soldiers forget their target after breaching a wall | A | confirmed | Only the player's soldiers |
| 5 | Villagers sent deep into a wood may stay idle | A | confirmed | Rarer in practice: people tap trees on the edge |
| 6 | Raiders can appear in a closed pocket in chapter 1 | B | partly | About 1 map in 8 on Normal; "can never be completed" was false |
| 7 | Closing the app on the victory window loses the chapter | B | confirmed | Experience points are kept |
| 8 | The old panel stays on screen in the next match | B | confirmed | Some of its buttons spend resources |
| 9 | Daily challenges do not change at midnight | B | partly | The wrong list is on another screen |
| 10 | A building announces a victory that never comes in missions | B | confirmed | Only the message is wrong |
| 11 | Music may continue in the background on Android | B | partly | Missing safeguard confirmed; needs a phone to be sure |

The coordinator then checked again: it reproduced 2 and 3 with its own script and found the cause of 6, 7, 8 and 9 in the code.

All of this got past 117 passing checks and the simulated games. In defect 4, the existing test used a wall ring so small that soldiers found the target again by sight.

**Status on 30 December 2026:** all 11 addressed in version 1.1.1, public on Google Play. The iPhone version is not public yet.

- **1 to 6:** ten new checks in the game's test suite. Nine fail on the old code and pass on the new one; the tenth, Hard with closed walls, already passed.
- **7 to 10:** confirmed by running the verifier's interface scripts again on the new code.
- **11:** the missing safeguard was added and checked on an Android phone: the audio stops in the background.
- 30 simulated campaign chapters gave the same wins and losses before and after, so the campaign has not become harder in those runs.

## Cost

| Agent | Time | Tool calls | Tokens reported |
|---|---|---|---|
| Reviewer A | 9 min 43 s | 16 | 171,475 |
| Reviewer B | 11 min 8 s | 25 | 192,708 |
| Verifier | 18 min 19 s | 30 | 240,620 |

The coordinator is not included.

## What this does not show

- **Not that several agents beat one.** There was no single-agent run to compare with here; the later [experiment](experiment.md) found no measurable advantage.
- **It is one run**, on one codebase: an example, not a statistic.
- **Zero refuted is not proof of precision.** Reviewers were asked for few, reproduced findings, and all agents use the same model, so they may share blind spots.
- Nothing in this review was tried on a phone or in a real browser.

The verifier earned its place mainly by **correcting scope**. Without it, "the mission can never be completed" and "Hard still wins" would have gone into the report as facts.
