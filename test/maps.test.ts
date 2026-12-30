import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { MapKind, World } from '../src/grid-world.ts';
import { findPath } from '../src/pathfinding.ts';
import { SIZES, createSkirmish, type MapSize } from '../src/skirmish.ts';

const KINDS: MapKind[] = ['plains', 'forest', 'lake', 'river'];
const MAP_SIZES = Object.keys(SIZES) as MapSize[];
const SEEDS = 60;

const all = (w: World) => [...w.entities.values()];
const layout = (w: World) => all(w).map((e) => `${e.kind}:${e.owner}:${e.x}:${e.y}`).join('|') + w.water.join('');
const home = (w: World, owner: number) => all(w).find((e) => e.kind === 'towncenter' && e.owner === owner)!;

for (const size of MAP_SIZES)
  for (const kind of KINDS)
    test(`${kind} / ${size}: ${SEEDS} seeds are fair, connected and all different`, () => {
      const S = SIZES[size].tiles;
      const layouts = new Set<string>();
      const homes = new Set<string>();
      for (let seed = 1; seed <= SEEDS; seed++) {
        const w = createSkirmish(seed, kind, size);
        const at = `seed ${seed}`;
        const a = home(w, 0);
        const b = home(w, 1);

        // fairness: everything has a twin on the opposite side
        const present = new Set(all(w).map((e) => `${e.kind}:${e.owner}:${e.x}:${e.y}`));
        for (const e of all(w)) {
          const twin = `${e.kind}:${e.owner < 0 ? -1 : 1 - e.owner}:${S - e.x}:${S - e.y}`;
          assert.ok(present.has(twin), `${at}: ${e.kind} at ${e.x},${e.y} has no twin`);
        }
        assert.ok(w.water.every((v, i) => v === w.water[S * S - 1 - i]), `${at}: water is not symmetric`);

        // playability: bases far apart, joined by a walkable path, with every starting resource close by
        assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= S * 0.8, `${at}: bases too close`);
        const gap = (x: number, y: number) => Math.max(Math.abs(x + 0.5 - b.x), Math.abs(y + 0.5 - b.y));
        const path = findPath(w, Math.floor(a.x), Math.floor(a.y) + 2, (x, y) => gap(x, y) <= 2, (x, y) => Math.max(0, gap(x, y) - 2));
        assert.ok(path, `${at}: bases are not connected`);
        for (const k of ['gold', 'stone', 'berries', 'tree', 'deer'])
          assert.ok(all(w).some((e) => e.kind === k && Math.hypot(e.x - a.x, e.y - a.y) < 13), `${at}: no ${k} near home`);

        // a phone has to draw all of this
        assert.ok(all(w).length <= 3200, `${at}: ${all(w).length} objects`);

        layouts.add(layout(w));
        homes.add(`${a.x},${a.y}`);
      }
      assert.equal(layouts.size, SEEDS, 'two seeds gave the same map');
      assert.ok(homes.size > SEEDS / 2, `only ${homes.size} different base positions`);
    });

test('same seed, same map: fingerprints match the recorded ones on every machine', () => {
  const recorded = JSON.parse(readFileSync(new URL('./fingerprints.json', import.meta.url), 'utf8')) as Record<string, string>;
  for (const size of MAP_SIZES)
    for (const kind of KINDS) {
      const hash = createHash('sha256').update(layout(createSkirmish(7, kind, size))).digest('hex').slice(0, 16);
      assert.equal(hash, recorded[`${kind}-${size}`], `${kind}-${size}`);
    }
});

test('the generator never uses functions whose result may differ between devices', () => {
  for (const f of ['skirmish.ts', 'grid-world.ts', 'pathfinding.ts']) {
    const code = readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
    assert.doesNotMatch(code, /Math\.(random|sin|cos|tan|atan2?|pow|exp|log|hypot)\b|\*\*|Date\b/, f);
  }
});
