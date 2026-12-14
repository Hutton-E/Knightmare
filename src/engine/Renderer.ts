export class Renderer {
  constructor(private ctx: CanvasRenderingContext2D) {}

  get width(): number {
    return this.ctx.canvas.width;
  }

  get height(): number {
    return this.ctx.canvas.height;
  }

  clear(): void {
    this.ctx.fillStyle = "black";
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  draw(
    image: HTMLImageElement,
    x: number,
    y: number,
    width: number,
    height: number,
    opacity = 1,
  ): void {
    this.ctx.globalAlpha = opacity;
    this.ctx.drawImage(image, x, y, width, height);
    this.ctx.globalAlpha = 1;
  }

  drawImageRegion(
    image: HTMLImageElement,
    sourceX: number,
    sourceY: number,
    sourceWidth: number,
    sourceHeight: number,
    x: number,
    y: number,
    width: number,
    height: number,
  ): void {
    this.ctx.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      x,
      y,
      width,
      height,
    );
  }

  drawText(
    text: string,
    x: number,
    y: number,
    options: {
      font?: string;
      color?: string;
      align?: CanvasTextAlign;
      alpha?: number;
    } = {},
  ): void {
    const {
      font = "24px sans-serif",
      color = "white",
      align = "left",
      alpha = 1,
    } = options;

    this.ctx.save();
    this.ctx.globalAlpha = alpha;
    this.ctx.font = font;
    this.ctx.fillStyle = color;
    this.ctx.textAlign = align;
    this.ctx.fillText(text, x, y);
    this.ctx.restore();
  }

  measureText(text: string, font: string) {
    this.ctx.save();
    this.ctx.font = font;

    const metrics = this.ctx.measureText(text);

    this.ctx.restore();

    return metrics;
  }

  drawRectangle(
    x: number,
    y: number,
    width: number,
    height: number,
    color = "white",
    thickness = 2,
  ): void {
    this.ctx.save();
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = thickness;
    this.ctx.strokeRect(x, y, width, height);
    this.ctx.restore();
  }

  fillRectangle(
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
    opacity = 1,
  ): void {
    this.ctx.save();
    this.ctx.globalAlpha = opacity;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, width, height);
    this.ctx.restore();
  }

  //horizontal line helper for menu
  drawHorizontalLine(
    y: number,
    thickness = 2,
    opacity = 0.35,
    color = "white",
    x = 0,
    width = this.width,
  ): void {
    this.ctx.save();
    this.ctx.globalAlpha = opacity;
    this.ctx.fillStyle = color;

    this.ctx.fillRect(x, y, width, thickness);

    this.ctx.restore();
  }
}
