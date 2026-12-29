import type { KnightGraph } from "./knightGraph";

export interface KnightConfig {
  // 0-20. Each move opportunity succeeds with probability level / 20.
  aiLevel: number;
  // Seconds between move opportunities at full sanity.
  moveInterval: number;
  // Fraction of moveInterval left at zero sanity (lower is faster).
  fearfulIntervalFactor: number;
  // At zero sanity each interval varies by up to +/- this fraction.
  intervalJitter: number;
  // Chance, at zero sanity, of an immediate extra move opportunity after a move.
  lungeChance: number;
  // Seconds the knight waits at a doorway before entering the office, at
  // level 10. Higher effective levels wait less, lower levels wait more.
  attackDelay: number;
  // Multiplies move chance and the doorway countdown while a camera is on the
  // knight. watchedFactor applies at full sanity; fearfulWatchedFactor at zero
  // (closer to 1 means the camera does less).
  watchedFactor: number;
  fearfulWatchedFactor: number;
  // Weight multiplier for stepping toward the office (1 means no bias), at full
  // and zero sanity.
  calmApproachBias: number;
  approachBias: number;
  // Weight multiplier for stepping straight back to the previous node, at full
  // and zero sanity.
  calmBacktrackFactor: number;
  backtrackFactor: number;
  // Chance that a step into the closer range (see closerWithin) goes ahead at
  // full sanity. It rises to 1 as sanity drops; a failed step wastes the move.
  minNerve: number;
  // Seconds unseen that add +1 to the effective level.
  unseenStep: number;
  maxUnseenBonus: number;
  maxSanityBonus: number;
  // Distance to the office (in moves) that counts as each stage.
  closestWithin: number;
  closerWithin: number;
}

export const DefaultKnightConfig: KnightConfig = {
  aiLevel: 6,
  moveInterval: 6,
  fearfulIntervalFactor: 0.4,
  intervalJitter: 0.5,
  lungeChance: 0.35,
  attackDelay: 8,
  watchedFactor: 0.5,
  fearfulWatchedFactor: 0.9,
  calmApproachBias: 1.5,
  approachBias: 5,
  calmBacktrackFactor: 0.8,
  backtrackFactor: 0.2,
  minNerve: 0.4,
  unseenStep: 15,
  maxUnseenBonus: 4,
  maxSanityBonus: 4,
  closestWithin: 1,
  closerWithin: 3,
};

export interface DirectorInputs {
  // 0 (empty) to 1 (full).
  power: number;
  sanity: number;
}

export type KnightPhase = "roaming" | "attacked";
// Maps onto the "", "Closer" and "Closest" image variants.
export type KnightStage = "far" | "closer" | "closest";

export type KnightEvent =
  | { type: "move"; from: string; to: string }
  | { type: "attack"; from: string }
  | { type: "repel"; from: string };

const MAX_LEVEL = 20;
const MAX_MOVES_PER_TICK = 10;
const HISTORY_LENGTH = 8;

// Returns floats in [0, 1) and is reproducible from the seed.
function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomSeed(): number {
  return Math.floor(Math.random() * 0x100000000);
}

// Movement AI for one knight. Pure game logic: no rendering, input or timers,
// so it can be driven by the game loop, a debug overlay or a test.
export class KnightAI {
  aiLevel: number;
  readonly director: DirectorInputs = { power: 1, sanity: 1 };
  readonly config: KnightConfig;

  private adjacency = new Map<string, string[]>();
  private distances = new Map<string, number>();
  private available: Set<string> | null = null;
  private availableSource: Iterable<string> | null = null;
  private listeners: Array<(event: KnightEvent) => void> = [];
  private random: () => number;
  private currentSeed = 0;
  private currentNode: string;
  private previousNode: string | null = null;
  private currentPhase: KnightPhase = "roaming";
  private moveClock = 0;
  // -1 to 1; scales how far the current interval strays from its average.
  private jitter = 0;
  private attackClock = 0;
  private unseenSeconds = 0;
  private observed = false;
  private trail: string[] = [];
  private visits = new Map<string, number>();

  constructor(
    private graph: KnightGraph,
    config: Partial<KnightConfig> = {},
    seed?: number,
  ) {
    this.config = { ...DefaultKnightConfig, ...config };
    this.aiLevel = this.config.aiLevel;
    for (const [a, b] of graph.edges) {
      this.link(a, b);
      this.link(b, a);
    }
    this.recomputeDistances();
    this.random = createRandom(0);
    this.currentNode = this.spawnNode();
    this.reset(seed);
  }

  get node(): string {
    return this.currentNode;
  }

  get previous(): string | null {
    return this.previousNode;
  }

  get phase(): KnightPhase {
    return this.currentPhase;
  }

  get seed(): number {
    return this.currentSeed;
  }

  // How many times the knight has appeared at a node this run (1 on the first appearance).
  visitCount(node: string = this.currentNode): number {
    return this.visits.get(node) ?? 0;
  }

  get history(): readonly string[] {
    return this.trail;
  }

  // Moves needed to reach the office; Infinity when the office cannot be reached.
  distance(node: string = this.currentNode): number {
    return this.distances.get(node) ?? Infinity;
  }

  stage(): KnightStage {
    const distance = this.distance();
    if (distance <= this.config.closestWithin) return "closest";
    if (distance <= this.config.closerWithin) return "closer";
    return "far";
  }

  isAtDoorway(): boolean {
    return this.adjacency.get(this.currentNode)?.includes(this.graph.office) ?? false;
  }

  // 0 (calm) to 1 (terrified): how little sanity is left. Drives how fast,
  // erratic, resilient to cameras and bold the knight is.
  fear(): number {
    return 1 - Math.min(1, Math.max(0, this.director.sanity));
  }

  private lerpByFear(calm: number, afraid: number): number {
    return calm + (afraid - calm) * this.fear();
  }

  // Seconds until the next move opportunity: shorter and more erratic with fear.
  moveInterval(): number {
    const { moveInterval, fearfulIntervalFactor, intervalJitter } = this.config;
    const base = moveInterval * this.lerpByFear(1, fearfulIntervalFactor);
    return Math.max(0.5, base * (1 + this.jitter * intervalJitter * this.fear()));
  }

  watchedFactor(): number {
    return this.lerpByFear(this.config.watchedFactor, this.config.fearfulWatchedFactor);
  }

  // The level actually rolled against, after the director's adjustments.
  effectiveLevel(): number {
    if (this.aiLevel <= 0) return 0;
    if (this.director.power <= 0) return MAX_LEVEL;
    const { maxSanityBonus, maxUnseenBonus, unseenStep } = this.config;
    const sanity = Math.min(1, Math.max(0, this.director.sanity));
    const sanityBonus = Math.round((1 - sanity) * maxSanityBonus);
    const unseenBonus = Math.min(maxUnseenBonus, Math.floor(this.unseenSeconds / unseenStep));
    return Math.min(MAX_LEVEL, Math.max(0, this.aiLevel + sanityBonus + unseenBonus));
  }

  moveChance(): number {
    const factor = this.observed ? this.watchedFactor() : 1;
    return (this.effectiveLevel() / MAX_LEVEL) * factor;
  }

  // 0-1 progress to the next move opportunity.
  moveProgress(): number {
    return this.moveClock / this.moveInterval();
  }

  // Seconds the knight waits at a doorway before attacking.
  attackWait(): number {
    return this.config.attackDelay * (1.5 - this.effectiveLevel() / MAX_LEVEL);
  }

  // 0-1 progress of the doorway countdown; 0 when not at a doorway.
  attackProgress(): number {
    return Math.min(1, this.attackClock / this.attackWait());
  }

  unseen(): number {
    return this.unseenSeconds;
  }

  onEvent(listener: (event: KnightEvent) => void): void {
    this.listeners.push(listener);
  }

  // Limits the knight to these nodes (e.g. camera buttons that are not deleted
  // from the layout). null allows every node in the graph.
  setAvailable(nodes: Iterable<string> | null): void {
    // Callers pass the same collection every frame until the layout changes.
    if (nodes === this.availableSource) return;
    this.availableSource = nodes;
    const next = nodes && new Set(nodes);
    const same = next === this.available
      || (next !== null && this.available !== null
        && next.size === this.available.size
        && [...next].every((node) => this.available?.has(node)));
    if (same) return;
    this.available = next;
    this.recomputeDistances();
    if (!this.isAvailable(this.currentNode)) {
      this.currentNode = this.spawnNode();
      this.arrive(this.currentNode);
      this.previousNode = null;
      this.moveClock = 0;
      this.attackClock = 0;
    }
  }

  reset(seed: number = randomSeed()): void {
    this.currentSeed = seed >>> 0;
    this.random = createRandom(this.currentSeed);
    this.currentNode = this.spawnNode();
    this.previousNode = null;
    this.currentPhase = "roaming";
    this.moveClock = 0;
    this.jitter = 0;
    this.attackClock = 0;
    this.unseenSeconds = 0;
    this.observed = false;
    this.trail = [this.currentNode];
    this.visits.clear();
    this.arrive(this.currentNode);
  }

  tick(dt: number, observed: boolean): void {
    if (this.currentPhase !== "roaming") return;
    this.observed = observed;
    this.unseenSeconds = observed ? 0 : this.unseenSeconds + dt;

    // A knight at a doorway stops wandering and counts down to the attack.
    if (this.isAtDoorway()) {
      this.moveClock = 0;
      this.attackClock += dt * (observed ? this.watchedFactor() : 1);
    } else {
      this.attackClock = 0;
      this.moveClock += dt;
      let moves = 0;
      while (this.moveClock >= this.moveInterval() && moves++ < MAX_MOVES_PER_TICK) {
        this.moveClock -= this.moveInterval();
        this.jitter = this.random() * 2 - 1;
        if (this.random() < this.moveChance() && this.move()) {
          // A frightened knight sometimes follows up straight away.
          if (this.random() < this.config.lungeChance * this.fear()) this.moveClock = this.moveInterval();
          break;
        }
      }
    }
    if (this.isAtDoorway() && this.attackClock >= this.attackWait()) {
      this.currentPhase = "attacked";
      this.emit({ type: "attack", from: this.currentNode });
    }
  }

  // Takes a move now, ignoring the roll. Returns false if there is nowhere to go.
  forceMove(): boolean {
    return this.currentPhase === "roaming" && this.move();
  }

  // Sends the knight back to a spawn point (the door or light stand-in). After an
  // attack it restarts the whole run instead.
  repel(): void {
    const from = this.currentNode;
    if (this.currentPhase === "attacked") {
      this.reset();
      return;
    }
    this.currentNode = this.spawnNode();
    this.arrive(this.currentNode);
    this.previousNode = null;
    this.moveClock = 0;
    this.attackClock = 0;
    this.pushTrail(this.currentNode);
    this.emit({ type: "repel", from });
  }

  private move(): boolean {
    const next = this.pickNext();
    if (!next) return false;
    if (this.distance(next) < this.distance() && this.distance(next) <= this.config.closerWithin) {
      // Closing in on the player takes nerve, which comes from fear.
      if (this.random() >= this.lerpByFear(this.config.minNerve, 1)) return false;
    }
    const from = this.currentNode;
    this.previousNode = from;
    this.currentNode = next;
    this.arrive(next);
    this.attackClock = 0;
    this.pushTrail(next);
    this.emit({ type: "move", from, to: next });
    return true;
  }

  // Weighted toward the office (more so with fear), and unlikely to step straight back.
  private pickNext(): string | null {
    const here = this.distance();
    const candidates = this.neighbors(this.currentNode).filter((node) => node !== this.graph.office);
    if (candidates.length === 0) return null;
    const approach = this.lerpByFear(this.config.calmApproachBias, this.config.approachBias);
    const backtrack = this.lerpByFear(this.config.calmBacktrackFactor, this.config.backtrackFactor);
    const weights = candidates.map((node) => {
      let weight = 1;
      if (this.distance(node) < here) weight *= approach;
      if (node === this.previousNode) weight *= backtrack;
      return weight;
    });
    let roll = this.random() * weights.reduce((sum, weight) => sum + weight, 0);
    for (let i = 0; i < candidates.length; i++) {
      roll -= weights[i];
      if (roll < 0) return candidates[i];
    }
    return candidates[candidates.length - 1];
  }

  // A random reachable spawn point, or the farthest reachable node if none is available.
  private spawnNode(): string {
    const spawns = this.graph.spawns.filter((node) => this.isAvailable(node) && this.distances.has(node));
    if (spawns.length > 0) return spawns[Math.floor(this.random() * spawns.length)];
    let best = this.graph.spawns[0];
    let bestDistance = -1;
    for (const [node, distance] of this.distances) {
      if (node !== this.graph.office && distance > bestDistance) {
        best = node;
        bestDistance = distance;
      }
    }
    return best;
  }

  private neighbors(node: string): string[] {
    return (this.adjacency.get(node) ?? []).filter((next) => this.isAvailable(next));
  }

  private isAvailable(node: string): boolean {
    return node === this.graph.office || !this.available || this.available.has(node);
  }

  private link(from: string, to: string): void {
    const list = this.adjacency.get(from);
    if (list) list.push(to);
    else this.adjacency.set(from, [to]);
  }

  private recomputeDistances(): void {
    this.distances.clear();
    this.distances.set(this.graph.office, 0);
    const queue = [this.graph.office];
    for (let i = 0; i < queue.length; i++) {
      const node = queue[i];
      const distance = this.distances.get(node) ?? 0;
      for (const next of this.neighbors(node)) {
        if (this.distances.has(next)) continue;
        this.distances.set(next, distance + 1);
        queue.push(next);
      }
    }
  }

  private arrive(node: string): void {
    this.visits.set(node, this.visitCount(node) + 1);
  }

  private pushTrail(node: string): void {
    if (this.trail[this.trail.length - 1] === node) return;
    this.trail.push(node);
    if (this.trail.length > HISTORY_LENGTH) this.trail.shift();
  }

  private emit(event: KnightEvent): void {
    this.listeners.forEach((listener) => listener(event));
  }
}
