// Recomputes the results from the raw files: node experiment/score.mjs
import { readFileSync } from 'node:fs';
const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const S = read('scoring.json');
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const runs = [1, 2, 3];
const label = (run, id) => {
  const l = S.findings[run]?.[id];
  if (!l) throw new Error(`unscored finding ${run}/${id}`);
  return l;
};
const found = (rs) => new Set(rs.flatMap((r) => read(`raw/${r}-findings.json`).map((f) => label(r, f.id))));
const truth = { accepted: 0, partly: 0, rejected: 0 }, traps = { refuted: 0, accepted: 0 };
const afterVerifier = (r) => {
  const key = read(`raw/${r}v-key.json`), out = new Set();
  for (const v of read(`raw/${r}v-verdicts.json`)) {
    const [run, id] = key[v.id].split('/'), ok = v.verdict === 'confirmed' || v.verdict === 'partly';
    if (run === 'trap') traps[ok ? 'accepted' : 'refuted']++;
    else {
      truth[ok ? 'accepted' : 'rejected']++;
      if (v.verdict === 'partly') truth.partly++;
      if (ok) out.add(label(run, id));
    }
  }
  return out;
};
const configs = {
  'C1 one agent': (r) => [found([`${r}x`]), S.cost[`${r}x`].tokens, S.cost[`${r}x`].seconds],
  'C2 two reviewers': (r) => [found([`${r}y`, `${r}z`]), S.cost[`${r}y`].tokens + S.cost[`${r}z`].tokens, Math.max(S.cost[`${r}y`].seconds, S.cost[`${r}z`].seconds)],
  'C3 + verifier': (r) => { const c = configs['C2 two reviewers'](r), v = S.cost[`${r}v`]; return [afterVerifier(r), c[1] + v.tokens, c[2] + v.seconds]; },
};
const seen = new Set();
for (const [name, f] of Object.entries(configs)) {
  const res = runs.map(f), n = (p) => res.map(([s]) => [...s].filter((x) => x[0] === p).length);
  res.forEach(([s]) => s.forEach((x) => seen.add(x)));
  const planted = n('P'), tokens = mean(res.map((x) => x[1])), t = Math.round(mean(res.map((x) => x[2])));
  console.log(name.padEnd(17), 'planted', planted.join(', '), 'of 10 | extra', n('X').join(', '), '| tokens', Math.round(tokens), '| per planted defect', Math.round(tokens / mean(planted)), '| time', `${Math.floor(t / 60)} min ${t % 60} s`);
}
console.log('verifier: true claims', truth, 'false claims', traps);
console.log('planted defects never found:', Object.keys(S.planted).filter((p) => !seen.has(p)).join(', '));
