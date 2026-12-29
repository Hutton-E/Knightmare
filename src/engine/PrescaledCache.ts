import type { Renderer } from "./Renderer";

interface Entry {
  canvas: HTMLCanvasElement;
  key: string;
}

// Paints something static (a downscaled image, a dimmed locked tile) into an
// offscreen canvas once, so each frame it is a single 1:1 draw instead of
// resampling a large source. Entries are rebuilt if the target size or the
// render resolution changes.
export class PrescaledCache {
  private entries = new Map<object, Entry>();

  constructor(private renderer: Renderer) {}

  // paint receives a context in game units, so it can draw as if 1 unit = 1 pixel.
  get(
    owner: object,
    width: number,
    height: number,
    paint: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
  ): HTMLCanvasElement {
    const scale = this.renderer.pixelScale;
    const key = `${width}x${height}@${scale}`;
    const existing = this.entries.get(owner);
    if (existing && existing.key === key) return existing.canvas;

    const canvas = existing?.canvas ?? document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not create offscreen canvas.");
    ctx.scale(canvas.width / width, canvas.height / height);
    ctx.imageSmoothingQuality = "high";
    paint(ctx, width, height);
    this.entries.set(owner, { canvas, key });
    return canvas;
  }
}
