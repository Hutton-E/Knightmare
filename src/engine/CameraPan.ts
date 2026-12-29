import type { Renderer } from "./Renderer";

const PAN_SPEED = 60;

export class CameraPan {
  private distance = 0;

  constructor(readonly image: HTMLImageElement) {}

  update(dt: number): void {
    this.distance += PAN_SPEED * dt;
  }

  // The slice of the image shown in a width x height box at the current pan position.
  region(width: number, height: number): { x: number; y: number; w: number; h: number } {
    const scale = Math.max(width / this.image.width, height / this.image.height);
    const sourceWidth = width / scale;
    const sourceHeight = height / scale;
    const travel = this.image.width * scale - width;
    const cycle = travel > 0 ? (this.distance + travel / 2) % (2 * travel) : 0;
    const offset = travel - Math.min(cycle, 2 * travel - cycle);
    return {
      x: offset / scale,
      y: (this.image.height - sourceHeight) / 2,
      w: sourceWidth,
      h: sourceHeight,
    };
  }

  render(
    renderer: Renderer,
    x: number,
    y: number,
    width: number,
    height: number,
  ): void {
    const { x: sx, y: sy, w, h } = this.region(width, height);
    renderer.drawImageRegion(this.image, sx, sy, w, h, x, y, width, height);
  }
}
