# Architecture

TypeScript, Vite and three.js, packaged for Android and iPhone with Capacitor.

```mermaid
flowchart LR
  P[Player input] --> C[Commands]
  A[Computer opponent] --> C
  C --> S[Simulation<br/>no graphics, no clock]
  S --> V[3D view]
  S --> U[Interface]
  S --> T[Tests and<br/>simulated games]
```

The simulation knows nothing about graphics. The view reads its state and draws it. Players and the computer opponent change it in the same way: by issuing commands.

## The rule everything depends on

**Same seed and same commands, same game, on every device.** To keep that true, the simulation never uses:

- `Math.random` or the clock. Random numbers come from a generator whose state is part of the game.
- `Math.sin`, `Math.cos`, `Math.pow` and `Math.hypot`. The language standard lets engines approximate them differently, so two phones could drift apart. Sums, products and `Math.sqrt` are exact.

What this buys:

- **Tests without a screen.** A game lasting many minutes runs in seconds on a computer.
- **Reproducible defects.** Seed and commands are enough to see the same problem again.
- **Light online play.** Two devices would exchange commands, not the whole state, and compare fingerprints to detect a mismatch.

In this repository, [`test/maps.test.ts`](../test/maps.test.ts) scans the source for forbidden functions and compares map fingerprints with recorded ones. The [workflow](../.github/workflows/test.yml) repeats this on Linux, Windows and macOS.

## What is real and what is reduced here

- `src/skirmish.ts` and `src/pathfinding.ts` are the game's own files, with comments translated and the calls to the full world class adapted.
- `src/grid-world.ts` is a reduced stand-in for that class (about 1,300 lines in the game).

Before publishing, 720 maps from this version were compared with those of the shipped game: all identical.
