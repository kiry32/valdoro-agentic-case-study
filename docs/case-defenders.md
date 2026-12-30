# A real case: the soldiers that would not defend

**Feedback, 28 December 2026:** "soldiers don't automatically go to defend buildings when they are under attack."

## Cause

Idle soldiers reacted only to enemies they could see, within a few tiles. If a house a little further away was attacked, nobody moved.

## First fix

When a building or a villager is hit, idle soldiers within 14 tiles rush in and then return to their place. Those left out: soldiers already following an order, scouts, battering rams, and groups controlled by a mission.

Tests passed. Simulated games finished. It looked done.

## What the real phone showed

Defenders arrived at once, but if the enemy ran away they chased it for more than 35 tiles, **leaving the village unguarded**. The fix had created a new way to lose.

Every existing test was correct. None of them asked what happens when the enemy runs.

## Second fix

Beyond 24 tiles from their post, defenders give up and go back. And the missing question became a test. Simplified from the game's own:

```ts
// the enemy has a head start and runs to the opposite corner
foe.x = 26.5;
world.issue({ type: 'move', player: 1, ids: [foe.id], x: 45, y: 45 });

let farthest = 0;
for (let second = 0; second < 60; second++) {
  run(world, 1);
  for (const g of guards) farthest = Math.max(farthest, distanceFromPost(g));
}
check('whoever runs away is not chased across the whole map',
  farthest > 15 && farthest < 28 && guards.every(isBackAtPost));
```

It also requires `farthest > 15`: without that, soldiers who never moved would pass.

![Defenders rushing to a building under attack](../media/defenders.webp)

## What this case shows

- Passing tests show that the questions you asked have an answer, not that you asked the right ones.
- The device shows what the tests do not: the same session also exposed a drawing error, one frame long, when resuming a saved game.
- The chase limit itself was then verified with the automatic test on the computer, not again on the phone.
