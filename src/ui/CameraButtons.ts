import { Sounds } from "../assets/audio";
import { CameraButtonImages, CameraViewImages } from "../assets/images";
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
  private hovered: string | null = null;

  constructor(private context: GameContext) {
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
    this.selected = null;
    this.hovered = null;
  }

  isSelected(): boolean {
    return this.selected !== null;
  }

  // Changes whenever a different camera is picked, even re-picking on another floor.
  selectionKey(): string | null {
    return this.selected && `${this.selected.floor}:${this.selected.label}`;
  }

  // The feed for the selected camera, or null when nothing is selected or it has no asset yet.
  selectedView(): HTMLImageElement | null {
    const selected = this.selected;
    const view = selected && CameraViewImages.find(
      ({ floor, label }) => floor === selected.floor && label === selected.label,
    );
    return view ? this.context.assets.getImage(view.id) : null;
  }

  // Registers the floor's buttons with the layout editor; call before editor input.
  register(floor: number): void {
    this.buttons.forEach(({ label }, index) => this.rect(floor, label, index));
  }

  update(floor: number): void {
    const { input, audio } = this.context;
    const x = input.getMouseX();
    const y = input.getMouseY();
    this.hovered = null;
    this.buttons.forEach(({ label }, index) => {
      const rect = this.rect(floor, label, index);
      if (!rect.hidden && x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h) {
        this.hovered = label;
      }
    });
    if (this.hovered && input.wasMouseClicked()) {
      this.selected = { floor, label: this.hovered };
      audio.play(Sounds.ui.click);
    }
  }

  render(floor: number): void {
    const { renderer } = this.context;
    this.buttons.forEach((button, index) => {
      const { x, y, w, h, hidden } = this.rect(floor, button.label, index);
      if (hidden) return;
      const hovered = !layoutEditor.isEditing() && button.label === this.hovered;
      const lit = hovered || (this.selected?.floor === floor && button.label === this.selected.label);
      renderer.drawPixelArt(lit ? button.highlighted : button.normal, x, y, w, h);
    });
  }

  // Every floor has its own placement for each camera.
  private rect(floor: number, label: string, index: number): LayoutRect {
    const column = index % DEFAULT_COLUMNS;
    const row = Math.floor(index / DEFAULT_COLUMNS);
    return layoutEditor.rect(
      `floor ${floor + 1} cam ${label}`,
      {
        x: DEFAULT_ORIGIN.x + column * (DEFAULT_WIDTH + DEFAULT_GAP),
        y: DEFAULT_ORIGIN.y + row * (DEFAULT_WIDTH * ASPECT + DEFAULT_GAP),
        w: DEFAULT_WIDTH,
        h: DEFAULT_WIDTH * ASPECT,
      },
      ASPECT,
    );
  }
}
