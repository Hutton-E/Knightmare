import type { Renderer } from "./Renderer";

const PAN_SPEED = 60;

export class CameraPan {
  private distance = 0;

  constructor(private image: HTMLImageElement) {}

  update(dt: number): void {
    this.distance += PAN_SPEED * dt;
  }

  render(
    renderer: Renderer,
    x: number,
    y: number,
    width: number,
    height: number,
  ): void {
    const scale = Math.max(width / this.image.width, height / this.image.height);
    const sourceWidth = width / scale;
    const sourceHeight = height / scale;
    const travel = this.image.width * scale - width;
    const cycle = travel > 0 ? (this.distance + travel / 2) % (2 * travel) : 0;
    const offset = travel - Math.min(cycle, 2 * travel - cycle);

    renderer.drawImageRegion(
      this.image,
      offset / scale,
      (this.image.height - sourceHeight) / 2,
      sourceWidth,
      sourceHeight,
      x,
      y,
      width,
      height,
    );
  }
}
