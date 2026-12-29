import { OFFICE_NODE, nodeFloor, nodeLabel, type KnightGraph } from "../ai/knightGraph";
import type { KnightAI } from "../ai/KnightAI";
import type { GameContext } from "../engine/GameContext";
import { layoutEditor } from "./layoutEditor";

const FONT = "13px monospace";
const COLOR = "#00ffff";
const EDGE_COLOR = "#7fdfff";
const KNIGHT_COLOR = "#ff3030";
const FAST_SPEED = 4;
const SANITY_STEP = 0.1;
const POWER_STEP = 0.1;
const MAX_LEVEL = 20;
const PANEL_Y = 622;
const LINE_HEIGHT = 14;

type CenterOf = (floor: number, label: string) => { x: number; y: number } | null;

// Edit-mode view of the knight simulation: the map graph, the knight's position
// and live numbers, plus keys to poke the simulation. The keys and time
// controls only apply while the layout editor is in edit mode.
export class KnightDebug {
  private paused = false;
  private fast = false;

  constructor(
    private context: GameContext,
    private knight: KnightAI,
    private graph: KnightGraph,
  ) {}

  reset(): void {
    this.paused = false;
    this.fast = false;
  }

  // Multiplier for the simulation clock.
  timeScale(): number {
    if (!layoutEditor.isEditing()) return 1;
    if (this.paused) return 0;
    return this.fast ? FAST_SPEED : 1;
  }

  update(): void {
    if (!layoutEditor.isEditing()) return;
    const { input } = this.context;
    const { knight } = this;
    if (input.wasPressed("Space")) this.paused = !this.paused;
    if (input.wasPressed("KeyF")) this.fast = !this.fast;
    if (input.wasPressed("KeyN")) knight.forceMove();
    if (input.wasPressed("KeyX")) knight.repel();
    if (input.wasPressed("ArrowUp")) knight.aiLevel = Math.min(MAX_LEVEL, knight.aiLevel + 1);
    if (input.wasPressed("ArrowDown")) knight.aiLevel = Math.max(0, knight.aiLevel - 1);
    const { director } = knight;
    if (input.wasPressed("ArrowRight")) director.sanity = Math.min(1, director.sanity + SANITY_STEP);
    if (input.wasPressed("ArrowLeft")) director.sanity = Math.max(0, director.sanity - SANITY_STEP);
    if (input.wasPressed("Equal")) director.power = Math.min(1, director.power + POWER_STEP);
    if (input.wasPressed("Minus")) director.power = Math.max(0, director.power - POWER_STEP);
  }

  // Draws over the map for the floor being shown.
  render(floor: number, centerOf: CenterOf): void {
    if (!layoutEditor.isEditing()) return;
    const { renderer } = this.context;
    const { knight } = this;

    for (const [a, b] of this.graph.edges) {
      const from = this.position(a, floor, centerOf);
      const to = this.position(b, floor, centerOf);
      if (from && to) {
        renderer.drawLine(from.x, from.y, to.x, to.y, EDGE_COLOR, 2, 0.7);
      } else if (from || to) {
        // The other end is on another floor or is the office.
        const [near, far] = from ? [from, b] : [to, a];
        if (near) {
          const text = far === OFFICE_NODE ? "OFFICE" : `to F${(nodeFloor(far) ?? 0) + 1}`;
          renderer.drawText(text, near.x, near.y + 24, { align: "center", font: FONT, color: EDGE_COLOR });
        }
      }
    }

    const nodes = new Set(this.graph.edges.flat());
    for (const node of nodes) {
      const position = this.position(node, floor, centerOf);
      if (!position) continue;
      const distance = knight.distance(node);
      renderer.drawText(Number.isFinite(distance) ? String(distance) : "-", position.x, position.y - 16, {
        align: "center",
        font: FONT,
        color: "#ffff00",
      });
    }

    const at = this.position(knight.node, floor, centerOf);
    if (at) {
      renderer.fillCircle(at.x, at.y, 11, KNIGHT_COLOR, 0.85);
      renderer.drawText("K", at.x, at.y + 5, { align: "center", font: "bold 14px monospace", color: "white" });
    }

    this.renderPanel();
  }

  private renderPanel(): void {
    const { renderer } = this.context;
    const { knight } = this;
    const percent = (value: number) => `${Math.round(value * 100)}%`;
    const distance = knight.distance();
    const state = knight.phase === "attacked"
      ? "ATTACKED"
      : knight.isAtDoorway()
        ? `at doorway, attack ${percent(knight.attackProgress())} of ${knight.attackWait().toFixed(1)}s`
        : "roaming";
    const clock = this.paused ? "PAUSED" : this.fast ? `x${FAST_SPEED}` : "x1";
    const lines = [
      `KNIGHT ${knight.node} (visit ${knight.visitCount()}) | dist ${Number.isFinite(distance) ? distance : "unreachable"} (${knight.stage()}) | ${state}`,
      `AI ${knight.aiLevel} -> eff ${knight.effectiveLevel()} | fear ${percent(knight.fear())} | move chance ${percent(knight.moveChance())} every ${knight.moveInterval().toFixed(1)}s | next roll ${percent(knight.moveProgress())} | unseen ${Math.floor(knight.unseen())}s | ${clock} | seed ${knight.seed}`,
      `sanity ${percent(knight.director.sanity)} power ${percent(knight.director.power)} | path ${knight.history.join(" > ")}`,
      "Up/Down AI level, Left/Right sanity, -/= power, Space pause, F fast, N step, X repel",
    ];
    lines.forEach((line, index) => {
      renderer.drawText(line, 8, PANEL_Y + index * LINE_HEIGHT, { align: "left", font: FONT, color: COLOR });
    });
  }

  private position(node: string, floor: number, centerOf: CenterOf) {
    if (nodeFloor(node) !== floor) return null;
    return centerOf(floor, nodeLabel(node));
  }
}
