/**
 * A reduced stand-in for the game's real `World` class: only what the map generator touches.
 * Same grid rules, same random generator, so a given seed yields the same map as in the shipped game.
 */
export type NodeKind = 'tree' | 'gold' | 'stone' | 'berries' | 'deer';
export type MapKind = 'plains' | 'forest' | 'lake' | 'river';
export type EntityKind = NodeKind | 'towncenter' | 'villager' | 'scout';

export interface Entity {
  id: number;
  kind: EntityKind;
  /** Player index, or -1 for natural resources. */
  owner: number;
  /** Centre of the entity, in tiles. */
  x: number;
  y: number;
}

const TOWN_CENTER_SIZE = 3;

export class World {
  readonly blocked: Uint8Array;
  readonly water: Uint8Array;
  /** Entity id on each tile: 0 = nothing, -1 = water. */
  readonly occ: Int32Array;
  readonly entities = new Map<number, Entity>();
  private nextId = 1;
  private rngState: number;

  readonly w: number;
  readonly h: number;

  constructor(w: number, h: number, seed: number) {
    this.w = w;
    this.h = h;
    this.blocked = new Uint8Array(w * h);
    this.water = new Uint8Array(w * h);
    this.occ = new Int32Array(w * h);
    this.rngState = seed >>> 0;
  }

  /** Deterministic random numbers (mulberry32): the state is part of the world, never `Math.random`. */
  random(): number {
    let t = (this.rngState += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  inBounds(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }

  isEmpty(x: number, y: number): boolean {
    if (!this.inBounds(x, y)) return false;
    const i = y * this.w + x;
    return !this.blocked[i] && this.occ[i] === 0;
  }

  setWater(x: number, y: number): void {
    if (!this.inBounds(x, y)) return;
    const i = y * this.w + x;
    this.water[i] = 1;
    this.blocked[i] = 1;
    this.occ[i] = -1;
  }

  addNode(kind: NodeKind, x: number, y: number): void {
    const e = this.make(kind, -1, x + 0.5, y + 0.5);
    this.footprint(x, y, 1, e.id);
  }

  addTownCenter(owner: number, x: number, y: number): void {
    const half = TOWN_CENTER_SIZE / 2;
    const e = this.make('towncenter', owner, x + half, y + half);
    this.footprint(x, y, TOWN_CENTER_SIZE, e.id);
  }

  addUnit(kind: 'villager' | 'scout', owner: number, x: number, y: number): void {
    this.make(kind, owner, x, y);
  }

  /** Removes a natural resource and frees its tile. */
  clearNode(id: number): void {
    const e = this.entities.get(id);
    if (!e || e.owner !== -1) return;
    this.footprint(Math.floor(e.x), Math.floor(e.y), 1, 0);
    this.entities.delete(id);
  }

  private make(kind: EntityKind, owner: number, x: number, y: number): Entity {
    const e = { id: this.nextId++, kind, owner, x, y };
    this.entities.set(e.id, e);
    return e;
  }

  private footprint(x0: number, y0: number, size: number, id: number): void {
    for (let y = y0; y < y0 + size; y++)
      for (let x = x0; x < x0 + size; x++) {
        this.blocked[y * this.w + x] = id ? 1 : 0;
        this.occ[y * this.w + x] = id;
      }
  }
}
