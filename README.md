# Valdoro: shipping a mobile game with an AI agent

*[Leggi in italiano](README.it.md)*

Valdoro is a medieval real-time strategy game for phones, live on the App Store and Google Play. I did not write its code by hand: I set the goals, decided and approved, while an AI coding agent ([Claude Code](https://claude.com/claude-code)) wrote the code, tested it, built it and submitted it to the stores.

This repository documents **how that works**, with a real piece of the game you can run. The full game is closed source.

![A village in Valdoro](media/village.jpg)

**Play it (Italian only):** [App Store](https://apps.apple.com/it/app/valdoro/id6847330506) · [Google Play](https://play.google.com/store/apps/details?id=app.valdoro.game) (Italy)

## How it works

![How it works: my goals go to the main agent, which plans and writes code and tests; for the 30 December review two reviewers and a verifier were added; then tests, simulated games and a real phone; I approve; the agent builds and submits; player feedback starts the loop again](media/process-en.svg)

**I decide at both ends, the agent does the work in between.** I set the goal and nothing goes out without my yes. Normally one agent does everything; for the [review of 30 December](docs/multi-agent.md) I added two reviewers and a verifier whose job was to prove them wrong.

## Did more agents help? I measured it

Ten defects planted in the code, three runs each, rules written before starting:

| | Planted defects found | Mean tokens |
|---|---|---|
| One agent | 9 of 10, every run | 226,000 |
| Two reviewers | 9 of 10, every run | 397,000 |
| Two reviewers + verifier | 9 of 10, every run | 598,000 |

**In this test I measured no advantage from adding agents**, only a higher cost. The test was also too easy to separate the setups, and the defects were planted by the same model that looked for them. Setup, raw data, criticism received and limits: [docs/experiment.md](docs/experiment.md).

## One release, start to finish

On 28 December 2026 players told me two things: soldiers did not defend buildings under attack, and maps were always the same.

| Time (CET) | What happened | Who |
|---|---|---|
| 12:40 | Feedback handed to the agent | me |
| 13:03 | Plan approved: automatic defence, new maps, three sizes | me |
| 13:19 | Code written, tests passing, whole computer-vs-computer games simulated | agent |
| 14:32 | "The Android phone is connected, try it" | me |
| 14:52 | Tried on the phone: two more defects found and fixed | agent |
| 15:06 | Go-ahead to publish | me |
| 15:19 | Android version submitted to Google | agent |
| 15:38 | Signed in to the Apple account | me |
| 15:40 | iPhone version submitted to Apple | agent |

Three hours from feedback to both stores. Two days later version 1.1.0 was public on both.

The most useful part is what went wrong in the middle: [docs/case-defenders.md](docs/case-defenders.md).

## Run it yourself

This is the generator that builds the skirmish maps in the game. It needs only Node.js 22.18 or later, with nothing to install.

```sh
npm test                              # 720 maps checked: fair, connected, all different
node tools/draw-map.ts river medium 7 # draws a map in out/
```

| River | Lake | Forest |
|---|---|---|
| ![River map](media/map-river.svg) | ![Lake map](media/map-lake.svg) | ![Forest map](media/map-forest.svg) |

Blue and red are the two players. Rotate a map by half a turn and it is identical, so neither side has an advantage.

## Read more

- [Architecture](docs/architecture.md): why the simulation is deterministic, and what that makes possible
- [Process](docs/process.md): who decides what, and the rules the agent follows
- [Multi-agent review](docs/multi-agent.md): two reviewers, one verifier told to prove them wrong, 11 findings
- [Experiment](docs/experiment.md): one agent against several, with raw data
- [Build and release](docs/release.md): from source code to both stores
- [Promo videos](docs/video.md): how the game is filmed and edited by scripts
- [A real case](docs/case-defenders.md): the soldiers that would not defend

## Figures

Measured on 30 December 2026.

| | | Can you check it here? |
|---|---|---|
| Lines of TypeScript and scripts in the game | about 8,600 | no, closed source |
| Automatic checks in the game (version 1.1.0), all passing | 117 | no, closed source |
| Tests in this repository | 14 | yes, `npm test` |
| Maps verified by those tests | 720 | yes, `npm test` |
| Defects found by the multi-agent review | 11: 7 confirmed, 4 in part | method and briefs, yes |
| Planted defects found, one agent and several | 9 of 10 in every run | yes, `node experiment/score.mjs` |
| Version 1.1.0 public on both stores | yes | yes, store pages |

## Limits

- This is applied work *with* an AI model. It does not involve training or modifying models, and is not AI research.
- The multi-agent review of the published game is a single run. The later experiment adds a single-agent comparison, but it is exploratory: three runs, one codebase, one model.
- The 11 defects from the review and the seven real ones found during the experiment are fixed in version 1.1.1, public on Google Play since 30 December 2026. The iPhone version is not public yet.
- The checks say whether the game *works*, not whether it is *fun*. People still have to play it.
- Performance was measured on a single Android phone.
- The first iPhone version was sent back by Apple, which asked for more information and a video from a real device. I recorded it.
- Online play exists but is switched off: there is no public server yet.

## Rights

© 2026 Simone De Rinaldo. The code is published to be read and run as part of this case study. No licence is granted to reuse it in other products.
