import { Sounds } from "../assets/audio";
import { CameraButtonImages, CameraViewImages, knightImageId } from "../assets/images";
import { cameraNode } from "../ai/knightGraph";
import type { GameContext } from "../engine/GameContext";
import { layoutEditor, type LayoutRect } from "./layoutEditor";

const ASPECT = 25 / 31;
const DEFAULT_WIDTH = 62;
const DEFAULT_COLUMNS = 4;
const DEFAULT_ORIGIN = { x: 760, y: 200 };
const DEFAULT_GAP = 12;

// Source pixels are either white text or a gray background. The 4B art is
// drawn with a lighter background than the rest, so both states are rebuilt
// from the text mask to keep every button consistent.
const TEXT_THRESHOLD = 240;
const NORMAL_BACKGROUND = 90;
const HIGHLIGHT_BACKGROUND = 180;

// Testing aid: outlines the button of the camera the knight is currently on.
const HIGHLIGHT_KNIGHT = true;
const KNIGHT_OUTLINE = "#ff3030";

interface CameraButton {
  label: string;
  normal: HTMLCanvasElement;
  highlighted: HTMLCanvasElement;
}

function recolor(image: HTMLImageElement, background: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create camera button canvas.");
  ctx.drawImage(image, 0, 0);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < data.data.length; i += 4) {
    if (data.data[i + 3] === 0 || data.data[i] >= TEXT_THRESHOLD) continue;
    data.data[i] = data.data[i + 1] = data.data[i + 2] = background;
  }
  ctx.putImageData(data, 0, 0);
  return canvas;
}

export class CameraButtons {
  private buttons: CameraButton[];
  private selected: { floor: number; label: string } | null = null;
  // Derived from selected when it changes, since they are read every frame.
  private key: string | null = null;
  private node: string | null = null;
  private hovered: string | null = null;
  // Built once: ids and default rects would otherwise be rebuilt on every frame.
  private ids: string[][];
  private defaults: LayoutRect[];
  private nodeCache: { version: number; nodes: string[] } | null = null;

  constructor(private context: GameContext) {
    this.defaults = CameraButtonImages.map((_, index) => this.defaultRect(index));
    this.ids = [0, 1].map((floor) => CameraButtonImages.map(({ label }) => this.rectId(floor, label)));
    this.buttons = CameraButtonImages.map(({ id, label }) => {
      const image = context.assets.getImage(id);
      return {
        label,
        normal: recolor(image, NORMAL_BACKGROUND),
        highlighted: recolor(image, HIGHLIGHT_BACKGROUND),
      };
    });
  }

  reset(): void {
    this.select(null);
    this.hovered = null;
  }

  private select(selected: { floor: number; label: string } | null): void {
    this.selected = selected;
    this.key = selected && `${selected.floor}:${selected.label}`;
    this.node = selected && cameraNode(selected.floor, selected.label);
  }

  isSelected(): boolean {
    return this.selected !== null;
  }

  // Changes whenever a different camera is picked, even re-picking on another floor.
  selectionKey(): string | null {
    return this.key;
  }

  selectedNode(): string | null {
    return this.node;
  }

  // Every camera that has a button on some floor (buttons deleted in the
  // layout editor don't count), as knight graph nodes.
  // The same array is returned until the layout changes.
  visibleNodes(): string[] {
    const version = layoutEditor.version;
    if (this.nodeCache?.version === version) return this.nodeCache.nodes;
    const nodes: string[] = [];
    for (const floor of [0, 1]) {
      this.buttons.forEach(({ label }, index) => {
        if (!layoutEditor.peek(this.ids[floor][index], this.defaults[index]).hidden) {
          nodes.push(cameraNode(floor, label));
        }
      });
    }
    this.nodeCache = { version, nodes };
    return nodes;
  }

  // Centre of a camera's button on the given floor.
  centerOf(floor: number, label: string): { x: number; y: number } | null {
    const index = this.buttons.findIndex((button) => button.label === label);
    if (index < 0) return null;
    const { x, y, w, h } = this.rect(floor, index);
    return { x: x + w / 2, y: y + h / 2 };
  }

  // The feed for the selected camera, or null when nothing is selected or it has no asset yet.
  selectedView(): HTMLImageElement | null {
    const selected = this.selected;
    const view = selected && CameraViewImages.find(
      ({ floor, label }) => floor === selected.floor && label === selected.label,
    );
    return view ? this.context.assets.getImage(view.id) : null;
  }

  // The knight's image for the selected camera on his nth appearance there, or
  // null when nothing is selected or that camera has no knight art.
  selectedKnightView(visit: number): HTMLImageElement | null {
    const selected = this.selected;
    const id = selected && knightImageId(selected.floor, selected.label, visit);
    return id ? this.context.assets.getImage(id) : null;
  }

  // Registers the floor's buttons with the layout editor; call before editor input.
  register(floor: number): void {
    this.buttons.forEach((_, index) => this.rect(floor, index));
  }

  update(floor: number): void {
    const { input, audio } = this.context;
    const x = input.getMouseX();
    const y = input.getMouseY();
    this.hovered = null;
    this.buttons.forEach(({ label }, index) => {
      const rect = this.rect(floor, index);
      if (!rect.hidden && x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h) {
        this.hovered = label;
      }
    });
    if (this.hovered && input.wasMouseClicked()) {
      this.select({ floor, label: this.hovered });
      audio.play(Sounds.ui.click);
    }
  }

  render(floor: number, knightNode: string | null = null): void {
    const { renderer } = this.context;
    this.buttons.forEach((button, index) => {
      const { x, y, w, h, hidden } = this.rect(floor, index);
      if (hidden) return;
      const hovered = !layoutEditor.isEditing() && button.label === this.hovered;
      const lit = hovered || (this.selected?.floor === floor && button.label === this.selected.label);
      const hasKnight = HIGHLIGHT_KNIGHT && knightNode === cameraNode(floor, button.label);
      renderer.drawPixelArt(lit || hasKnight ? button.highlighted : button.normal, x, y, w, h);
      if (hasKnight) renderer.drawRectangle(x - 2, y - 2, w + 4, h + 4, KNIGHT_OUTLINE, 3);
    });
  }

  private rectId(floor: number, label: string): string {
    return `floor ${floor + 1} cam ${label}`;
  }

  private defaultRect(index: number): LayoutRect {
    const column = index % DEFAULT_COLUMNS;
    const row = Math.floor(index / DEFAULT_COLUMNS);
    return {
      x: DEFAULT_ORIGIN.x + column * (DEFAULT_WIDTH + DEFAULT_GAP),
      y: DEFAULT_ORIGIN.y + row * (DEFAULT_WIDTH * ASPECT + DEFAULT_GAP),
      w: DEFAULT_WIDTH,
      h: DEFAULT_WIDTH * ASPECT,
    };
  }

  // Every floor has its own placement for each camera.
  private rect(floor: number, index: number): LayoutRect {
    return layoutEditor.rect(this.ids[floor][index], this.defaults[index], ASPECT);
  }
}
