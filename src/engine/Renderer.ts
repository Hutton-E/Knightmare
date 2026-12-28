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
    rotation = 0,
  ): void {
    this.ctx.save();
    this.ctx.globalAlpha = opacity;
    this.ctx.translate(x + width / 2, y + height / 2);
    this.ctx.rotate(rotation);
    this.ctx.drawImage(image, -width / 2, -height / 2, width, height);
    this.ctx.restore();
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
    opacity = 1,
  ): void {
    this.ctx.save();
    this.ctx.globalAlpha = opacity;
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
    this.ctx.restore();
  }

  // Scales without smoothing so pixel art stays crisp.
  drawPixelArt(
    source: CanvasImageSource,
    x: number,
    y: number,
    width: number,
    height: number,
  ): void {
    this.ctx.save();
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.drawImage(source, x, y, width, height);
    this.ctx.restore();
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

  drawLine(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color = "white",
    thickness = 2,
    opacity = 1,
  ): void {
    this.ctx.save();
    this.ctx.globalAlpha = opacity;
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = thickness;
    this.ctx.beginPath();
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x2, y2);
    this.ctx.stroke();
    this.ctx.restore();
  }

  fillCircle(x: number, y: number, radius: number, color: string, opacity = 1): void {
    this.ctx.save();
    this.ctx.globalAlpha = opacity;
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fill();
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
