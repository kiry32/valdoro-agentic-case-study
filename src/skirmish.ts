import { World, type MapKind, type NodeKind } from './grid-world.ts';
import { findPath, type Pt } from './pathfinding.ts';

/** Map sizes for skirmish games (names are the ones players see, in Italian). */
export type MapSize = 'small' | 'medium' | 'large';
export const SIZES: Record<MapSize, { name: string; desc: string; tiles: number }> = {
  small: { name: 'Piccola', desc: 'The enemy is close: early fights', tiles: 52 },
  medium: { name: 'Media', desc: 'Room to grow before the battle', tiles: 72 },
  large: { name: 'Grande', desc: 'Long games, plenty to explore', tiles: 96 },
};
export const isMapSize = (s: unknown): s is MapSize => typeof s === 'string' && Object.hasOwn(SIZES, s);

// Everything below must give the same result on every device: no sine, cosine or powers, only sums, products and square roots.
const hyp = (dx: number, dy: number) => Math.sqrt(dx * dx + dy * dy);
/** Twelve directions around the compass. */
const DIRS: [number, number][] = [
  [1, 0], [0.866, 0.5], [0.5, 0.866], [0, 1], [-0.5, 0.866], [-0.866, 0.5],
  [-1, 0], [-0.866, -0.5], [-0.5, -0.866], [0, -1], [0.5, -0.866], [0.866, -0.5],
];

const block = (w: number, h: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out.push([x, y]);
  return out;
};
/** Resources guaranteed to every base: same amounts for everyone, random positions. `dist` = distance from the town centre. */
const START: { kind: NodeKind; dist: number; tiles: [number, number][] }[] = [
  { kind: 'berries', dist: 6, tiles: block(2, 3) },
  { kind: 'gold', dist: 7, tiles: block(2, 2) },
  { kind: 'stone', dist: 7.5, tiles: [[0, 0], [1, 0], [1, 1]] },
  { kind: 'tree', dist: 8, tiles: block(2, 8) },
  { kind: 'tree', dist: 9, tiles: block(3, 3) },
  { kind: 'deer', dist: 9.5, tiles: [[0, 0], [1, 1], [0, 2]] },
];

/**
 * A new map for every seed, and a fair one: whatever appears in one spot also appears in the opposite spot
 * (half-turn rotation). Base positions, water, fords, trails, woods and mines all change.
 */
export function createSkirmish(seed: number, kind: MapKind, size: MapSize, villagers = 6, onRetry?: () => void): World {
  for (let attempt = 0; ; attempt++) {
    const g = generate(seed + attempt * 7919, kind, SIZES[size].tiles, villagers);
    if (g.ok || attempt >= 30) return g.w;
    onRetry?.();
  }
}

function generate(seed: number, kind: MapKind, S: number, villagers: number): { w: World; ok: boolean } {
  const w = new World(S, S, seed);
  const rnd = () => w.random();
  const rint = (n: number) => Math.floor(w.random() * n);
  const c = S / 2;
  const area = (S * S) / (48 * 48);

  // ---------- bases: anywhere along the edges, as long as they are far enough apart ----------
  let bx = 6;
  let by = 6;
  for (let i = 0; i < 40; i++) {
    const inset = 5 + rint(4);
    const along = 5 + rint(S - 12);
    const side = rint(4);
    const x = side === 0 ? inset : side === 1 ? S - 3 - inset : along;
    const y = side === 2 ? inset : side === 3 ? S - 3 - inset : along;
    if (2 * hyp(x + 1.5 - c, y + 1.5 - c) < S * 0.86) continue;
    bx = x;
    by = y;
    break;
  }
  const hx = bx + 1.5;
  const hy = by + 1.5;
  const homeDist = (x: number, y: number) => Math.min(hyp(x + 0.5 - hx, y + 0.5 - hy), hyp(x + 0.5 - (S - hx), y + 0.5 - (S - hy)));

  // map axes: u goes from one base to the other, t crosses it
  const len = hyp(c - hx, c - hy);
  const ax = (c - hx) / len;
  const ay = (c - hy) / len;
  const U = (x: number, y: number) => (x + 0.5 - c) * ax + (y + 0.5 - c) * ay;
  const T = (x: number, y: number) => (y + 0.5 - c) * ax - (x + 0.5 - c) * ay;

  /** Winding line through the centre that maps onto itself when the map is rotated: f(-t) = -f(t). */
  const wave = (step: number, amp: number) => {
    const knots = [0];
    for (let i = 0; i < 12; i++) knots.push((rnd() * 2 - 1) * amp);
    return (t: number) => {
      const a = Math.abs(t) / step;
      const i = Math.min(10, Math.floor(a));
      const k = Math.min(1, a - i);
      const v = knots[i] + (knots[i + 1] - knots[i]) * k * k * (3 - 2 * k);
      return t < 0 ? -v : v;
    };
  };
  /** Soft patches between 0 and 1, symmetric like everything else. */
  const patches = (cell: number) => {
    const n = Math.ceil(S / cell) + 2;
    const grid: number[] = [];
    for (let i = 0; i < n * n; i++) grid.push(rnd());
    const at = (x: number, y: number) => {
      const gx = x / cell;
      const gy = y / cell;
      const ix = Math.floor(gx);
      const iy = Math.floor(gy);
      const fx = (gx - ix) * (gx - ix) * (3 - 2 * (gx - ix));
      const fy = (gy - iy) * (gy - iy) * (3 - 2 * (gy - iy));
      const a = grid[iy * n + ix] * (1 - fx) + grid[iy * n + ix + 1] * fx;
      const b = grid[(iy + 1) * n + ix] * (1 - fx) + grid[(iy + 1) * n + ix + 1] * fx;
      return a * (1 - fy) + b * fy;
    };
    return (x: number, y: number) => (at(x, y) + at(S - 1 - x, S - 1 - y)) / 2;
  };
  /** Tiles of half the map: the other half is mirrored. */
  const half = (fn: (x: number, y: number) => void) => {
    for (let y = 0; y < c; y++) for (let x = 0; x < S; x++) fn(x, y);
  };

  // ---------- water ----------
  const water = (x: number, y: number) => {
    if (!w.inBounds(x, y) || homeDist(x, y) < 12) return;
    w.setWater(x, y);
    w.setWater(S - 1 - x, S - 1 - y);
  };
  const pond = (minHome: number) => {
    const x = 4 + rint(S - 8);
    const y = 4 + rint(S - 8);
    if (homeDist(x, y) < minHome) return;
    const r = 1.6 + rnd() * 1.6;
    const sx = 0.7 + rnd() * 0.6;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (hyp(dx * sx, dy / sx) <= r) water(x + dx, y + dy);
  };
  let nearFord = (_x: number, _y: number) => false;
  if (kind === 'lake') {
    const [dx, dy] = DIRS[rint(12)];
    const long = S * (0.19 + rnd() * 0.1);
    const short = S * (0.12 + rnd() * 0.07);
    const rough = patches(5 + rint(4));
    half((x, y) => {
      const px = x + 0.5 - c;
      const py = y + 0.5 - c;
      const p = (px * dx + py * dy) / long;
      const q = (py * dx - px * dy) / short;
      if (p * p + q * q < 0.45 + rough(x, y) * 1.1) water(x, y);
    });
    for (let n = Math.round(rint(3) * area); n > 0; n--) pond(16);
  } else if (kind === 'river') {
    const bend = wave(S * (0.12 + rnd() * 0.08), S * 0.1);
    const wide = 1.7 + rnd() * 0.7;
    // fords: maybe one in the centre, plus one or two pairs on the sides
    const fords: number[] = rint(2) ? [0] : [];
    fords.push(S * (0.17 + rnd() * 0.13));
    if (!fords.includes(0) || S > 80) fords.push(S * (0.38 + rnd() * 0.06));
    const onFord = (x: number, y: number, r: number) => fords.some((f) => Math.abs(Math.abs(T(x, y)) - f) < r);
    const off = (x: number, y: number) => Math.abs(U(x, y) - bend(T(x, y)));
    half((x, y) => {
      if (off(x, y) < wide && !onFord(x, y, 2.3)) water(x, y);
    });
    nearFord = (x, y) => onFord(x, y, 3) && off(x, y) < wide + 4;
  } else if (kind === 'plains') {
    for (let n = Math.round(rint(3) * area); n > 0; n--) pond(16);
  }

  // ---------- bases and starting resources ----------
  const put = (node: NodeKind, x: number, y: number) => {
    if (!w.isEmpty(x, y) || !w.isEmpty(S - 1 - x, S - 1 - y)) return;
    w.addNode(node, x, y);
    w.addNode(node, S - 1 - x, S - 1 - y);
  };
  w.addTownCenter(0, bx, by);
  w.addTownCenter(1, S - 3 - bx, S - 3 - by);
  for (const p of [0, 1]) {
    const at = (x: number, y: number): [number, number] => (p ? [S - x, S - y] : [x, y]);
    for (let k = 0; k < villagers; k++) w.addUnit('villager', p, ...at(bx - 0.5 + (k % 6), by + 3.5 + Math.floor(k / 6)));
    w.addUnit('scout', p, ...at(bx + 3.5, by + 1.5));
  }
  let complete = true;
  const used: Pt[] = [];
  /** One corner per starting group: reaching it is enough (the middle of a grove is closed off by its own trees). */
  const corners: Pt[] = [];
  for (const g of START) {
    let placed = false;
    for (let i = 0; i < 120 && !placed; i++) {
      const [dx, dy] = DIRS[rint(12)];
      const turn = rint(2) === 1;
      const d = g.dist + rnd() * 1.5;
      const tiles = g.tiles.map(([x, y]) => (turn ? [y, x] : [x, y]));
      const mx = Math.max(...tiles.map((t) => t[0])) / 2;
      const my = Math.max(...tiles.map((t) => t[1])) / 2;
      const spots = tiles.map(([x, y]) => ({ x: Math.round(hx + dx * d - mx + x - 0.5), y: Math.round(hy + dy * d - my + y - 0.5) }));
      // keep a corridor around the town centre and between groups
      if (!spots.every((s) => w.isEmpty(s.x, s.y) && Math.max(Math.abs(s.x + 0.5 - hx), Math.abs(s.y + 0.5 - hy)) >= 4.5
        && used.every((o) => Math.max(Math.abs(o.x - s.x), Math.abs(o.y - s.y)) >= 2))) continue;
      for (const s of spots) put(g.kind, s.x, s.y);
      used.push(...spots);
      corners.push(spots[0]);
      placed = true;
    }
    complete &&= placed;
  }

  // ---------- deposits: well spaced, with the first gold and stone not too far from home ----------
  const sites: Pt[] = [];
  const ore = (node: NodeKind, near: number, far: number): boolean => {
    for (let i = 0; i < 60; i++) {
      const x = 3 + rint(S - 6);
      const y = 3 + rint(S - 6);
      const d = homeDist(x, y);
      if (d < near || d > far || !w.isEmpty(x, y) || nearFord(x, y)) continue;
      if (sites.some((s) => hyp(s.x - x, s.y - y) < 7) || hyp(S - 1 - 2 * x, S - 1 - 2 * y) < 7) continue;
      sites.push({ x, y }, { x: S - 1 - x, y: S - 1 - y });
      const n = node === 'deer' ? 3 : 4 + rint(3);
      for (let k = 0; k < n; k++) node === 'deer' ? put(node, x + k - 1, y + (k % 2)) : put(node, x + (k % 3) - 1, y + Math.floor(k / 3));
      return true;
    }
    return false;
  };
  complete = ore('gold', 14, 23) && complete;
  complete = ore('stone', 14, 24) && complete;
  // number of mirrored deposit pairs, scaled with the map area
  const pairs = Math.max(1, Math.round(2.4 * area));
  for (let n = 0; n < pairs; n++) for (const k of ['gold', 'stone', 'berries', 'deer'] as NodeKind[]) ore(k, 13, S);

  // ---------- woods ----------
  if (kind === 'forest') {
    // a winding main trail and two side ones, wide enough for a group of soldiers
    const main = wave(S * 0.16, S * 0.09);
    const bow = S * (0.2 + rnd() * 0.14);
    const onTrail = (x: number, y: number) => {
      const u = U(x, y);
      const t = T(x, y);
      const e = Math.min(1, Math.abs(u) / len);
      const fade = 1 - e * e;
      return Math.abs(t - main(u) * fade) < 2.2 || Math.abs(Math.abs(t) - bow * fade) < 1.8;
    };
    const thick = patches(7);
    // larger maps have thinner woods: too many trees are heavy on a phone
    const dense = S > 80 ? 0.48 : S > 60 ? 0.7 : 0.9;
    half((x, y) => {
      const glade = thick(x, y);
      const roll = rnd();
      if (homeDist(x, y) < 11.5 || onTrail(x, y) || glade < 0.34) return;
      if (sites.some((s) => Math.max(Math.abs(s.x - x), Math.abs(s.y - y)) <= 2)) return;
      if (roll < dense * (0.55 + glade)) put('tree', x, y);
    });
  } else {
    const rich = 0.75 + rnd() * 0.5;
    for (let n = Math.round(12 * area * rich); n > 0; n--) {
      let x = rint(S);
      let y = rint(S);
      if (homeDist(x, y) < 12) continue;
      for (let s = 14 + rint(24); s > 0; s--) {
        if (homeDist(x, y) >= 10.5 && !nearFord(x, y)) put('tree', x, y);
        x = Math.max(0, Math.min(S - 1, x + rint(3) - 1));
        y = Math.max(0, Math.min(S - 1, y + rint(3) - 1));
      }
    }
  }

  // ---------- roads: diagonal rows of trees can close every passage, so a three-tile gap is cut through ----------
  const grid = { w: S, h: S, blocked: new Uint8Array(S * S) };
  for (let i = 0; i < S * S; i++) {
    const e = w.occ[i] > 0 ? w.entities.get(w.occ[i]) : undefined;
    grid.blocked[i] = w.blocked[i] && e?.kind !== 'tree' ? 1 : 0;
  }
  // trees next to home are the first wood supply: leave them alone
  for (const t of used) grid.blocked[t.y * S + t.x] = grid.blocked[(S - 1 - t.y) * S + S - 1 - t.x] = 1;
  const fell = (x: number, y: number) => {
    if (!w.inBounds(x, y) || used.some((t) => (t.x === x && t.y === y) || (S - 1 - t.x === x && S - 1 - t.y === y))) return;
    for (const i of [y * S + x, (S - 1 - y) * S + S - 1 - x]) if (w.entities.get(w.occ[i])?.kind === 'tree') w.clearNode(w.occ[i]);
  };
  const road = (tx: number, ty: number): boolean => {
    const path = findPath(
      grid, bx + 1, by + 3,
      (x, y) => Math.max(Math.abs(x - tx), Math.abs(y - ty)) <= 1,
      (x, y) => Math.max(0, Math.max(Math.abs(x - tx), Math.abs(y - ty)) - 1),
    );
    for (const t of path ?? []) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) fell(t.x + dx, t.y + dy);
    return !!path;
  };
  let ok = complete && road(S - 2 - bx, S - 5 - by) && corners.every((s) => road(s.x, s.y));
  for (const s of sites) if (hyp(s.x - hx, s.y - hy) <= 24) ok = road(s.x, s.y) && ok;
  return { w, ok };
}
