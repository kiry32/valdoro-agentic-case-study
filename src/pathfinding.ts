export interface Pt {
  x: number;
  y: number;
}

export interface Grid {
  w: number;
  h: number;
  blocked: Uint8Array;
}

const DIRS = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [1, 1], [1, -1], [-1, 1], [-1, -1],
];

/**
 * A* on an 8-direction grid, never cutting corners.
 * Returns the tiles to walk (start excluded, goal included), [] when already there, null when there is no path.
 * The start tile may be blocked (a unit can end up inside a building).
 */
export function findPath(
  grid: Grid,
  sx: number,
  sy: number,
  isGoal: (x: number, y: number) => boolean,
  heur: (x: number, y: number) => number,
  /** The limit grows with the map: walking around a lake can touch almost every tile. */
  maxExpand = Math.max(5000, grid.w * grid.h),
): Pt[] | null {
  const { w, h, blocked } = grid;
  if (sx < 0 || sy < 0 || sx >= w || sy >= h) return null;
  const n = w * h;
  const g = new Float32Array(n).fill(Infinity);
  const f = new Float32Array(n);
  const from = new Int32Array(n).fill(-1);
  const closed = new Uint8Array(n);
  const heap: number[] = [];

  const push = (i: number) => {
    heap.push(i);
    let c = heap.length - 1;
    while (c > 0) {
      const p = (c - 1) >> 1;
      if (f[heap[p]] <= f[heap[c]]) break;
      [heap[p], heap[c]] = [heap[c], heap[p]];
      c = p;
    }
  };
  const pop = (): number => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      let p = 0;
      for (;;) {
        const l = 2 * p + 1;
        const r = l + 1;
        let m = p;
        if (l < heap.length && f[heap[l]] < f[heap[m]]) m = l;
        if (r < heap.length && f[heap[r]] < f[heap[m]]) m = r;
        if (m === p) break;
        [heap[p], heap[m]] = [heap[m], heap[p]];
        p = m;
      }
    }
    return top;
  };

  const s = sy * w + sx;
  g[s] = 0;
  f[s] = heur(sx, sy);
  push(s);
  let expanded = 0;

  while (heap.length) {
    const cur = pop();
    if (closed[cur]) continue;
    closed[cur] = 1;
    const cx = cur % w;
    const cy = (cur - cx) / w;
    if (isGoal(cx, cy)) {
      const out: Pt[] = [];
      for (let i = cur; i !== s; i = from[i]) out.push({ x: i % w, y: Math.floor(i / w) });
      return out.reverse();
    }
    if (++expanded > maxExpand) return null;
    for (const [dx, dy] of DIRS) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const ni = ny * w + nx;
      if (blocked[ni] || closed[ni]) continue;
      if (dx && dy && (blocked[cy * w + nx] || blocked[ny * w + cx])) continue;
      const ng = g[cur] + (dx && dy ? 1.4142 : 1);
      if (ng < g[ni]) {
        g[ni] = ng;
        f[ni] = ng + heur(nx, ny);
        from[ni] = cur;
        push(ni);
      }
    }
  }
  return null;
}
