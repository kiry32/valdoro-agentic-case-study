// Draws a map as an SVG file:  node tools/draw-map.ts <plains|forest|lake|river> <small|medium|large> <seed> [file]
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { MapKind } from '../src/grid-world.ts';
import { SIZES, createSkirmish, isMapSize } from '../src/skirmish.ts';

const [kind = 'river', size = 'medium', seed = '7', file = `out/${kind}-${size}-${seed}.svg`] = process.argv.slice(2);
if (!['plains', 'forest', 'lake', 'river'].includes(kind) || !isMapSize(size) || !Number.isInteger(Number(seed))) {
  console.error('usage: node tools/draw-map.ts <plains|forest|lake|river> <small|medium|large> <seed> [file]');
  process.exit(1);
}
const w = createSkirmish(Number(seed), kind as MapKind, size);
const S = SIZES[size].tiles;
const COLOR: Record<string, string> = { tree: '#2f5d2a', gold: '#e8b923', stone: '#9aa0a6', berries: '#b0305c', deer: '#8a5a33' };
const parts = [`<rect width="${S}" height="${S}" fill="#8fae5a"/>`];
for (let i = 0; i < S * S; i++) if (w.water[i]) parts.push(`<rect x="${i % S}" y="${Math.floor(i / S)}" width="1.03" height="1.03" fill="#3d86b8"/>`);
for (const e of w.entities.values()) {
  if (e.kind === 'towncenter') parts.push(`<rect x="${e.x - 1.5}" y="${e.y - 1.5}" width="3" height="3" rx=".4" fill="${e.owner ? '#c62828' : '#1e56c5'}" stroke="#fff" stroke-width=".3"/>`);
  else if (COLOR[e.kind]) parts.push(`<circle cx="${e.x}" cy="${e.y}" r=".52" fill="${COLOR[e.kind]}"/>`);
}
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="480" height="480">${parts.join('')}</svg>\n`);
console.log(file);
