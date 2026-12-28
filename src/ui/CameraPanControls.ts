import { CameraPanTuning } from "../assets/animationFrames";
import { Fonts } from "../assets/fonts";
import type { GameContext } from "../engine/GameContext";
import { layoutEditor, type LayoutRect } from "./layoutEditor";

const ACTIVE_COLOR = "#FFD700";
const ARROWS = [
  { id: "pan left", label: "<", direction: -1, key: ["KeyA", "ArrowLeft"], defaults: { x: 22, y: 625, w: 60, h: 60 } },
  { id: "pan right", label: ">", direction: 1, key: ["KeyD", "ArrowRight"], defaults: { x: 650, y: 625, w: 60, h: 60 } },
] as const;

// Horizontal pan of the camera feed. It sweeps back and forth on its own;
// holding A/D, the left/right arrow keys, or the on-screen < > takes over,
// and the sweep resumes from there in the last direction travelled.
export class CameraPanControls {
  private position = 0.5;
  private direction: 1 | -1 = 1;
  private heldByMouse: -1 | 1 | null = null;

  constructor(private context: GameContext) {}

  // 0 = left edge of the image, 1 = right edge.
  getPosition(): number {
    return this.position;
  }

  reset(): void {
    this.position = 0.5;
    this.direction = 1;
    this.heldByMouse = null;
  }

  // Registers the arrows with the layout editor; call before editor input.
  register(): void {
    ARROWS.forEach((arrow) => this.rect(arrow));
  }

  update(dt: number): void {
    const { input } = this.context;
    if (!input.isMouseDown()) this.heldByMouse = null;

    let held = 0;
    if (!layoutEditor.isEditing()) {
      if (input.wasMouseClicked()) {
        const arrow = ARROWS.find((a) => this.contains(this.rect(a)));
        if (arrow) this.heldByMouse = arrow.direction;
      }
      for (const arrow of ARROWS) {
        if (arrow.key.some((code) => input.isDown(code)) || this.heldByMouse === arrow.direction) {
          held += arrow.direction;
        }
      }
    }

    if (held !== 0) {
      this.direction = held > 0 ? 1 : -1;
      this.move(held * CameraPanTuning.manualSpeed * dt);
    } else {
      this.move(this.direction * (2 / CameraPanTuning.cycleSeconds) * dt);
    }
    if (this.position <= 0) this.direction = 1;
    if (this.position >= 1) this.direction = -1;
  }

  render(): void {
    const { renderer, input } = this.context;
    for (const arrow of ARROWS) {
      const rect = this.rect(arrow);
      if (rect.hidden) continue;
      const active =
        !layoutEditor.isEditing() &&
        (this.contains(rect) || arrow.key.some((code) => input.isDown(code)));
      const fontSize = Math.round(rect.h * 0.8);
      renderer.drawText(arrow.label, rect.x + rect.w / 2, rect.y + rect.h / 2 + fontSize * 0.35, {
        align: "center",
        font: `${fontSize}px ${Fonts.fnaf.family}`,
        color: active ? ACTIVE_COLOR : "white",
      });
    }
  }

  private move(delta: number): void {
    this.position = Math.min(1, Math.max(0, this.position + delta));
  }

  private contains(rect: LayoutRect): boolean {
    const { input } = this.context;
    const x = input.getMouseX();
    const y = input.getMouseY();
    return !rect.hidden && x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
  }

  private rect(arrow: (typeof ARROWS)[number]): LayoutRect {
    return layoutEditor.rect(arrow.id, arrow.defaults);
  }
}
