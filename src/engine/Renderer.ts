// The game is laid out in these units whatever the canvas's pixel size is.
export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

// Canvas state is only set when it differs from what is already set, so draw
// calls do not need save()/restore(). Every method sets all the state it
// depends on; the cache is the source of truth for what is currently applied.
export class Renderer {
  private pixelRatio = 1;
  private alpha = 1;
  private smoothing = true;
  private fill = "";
  private stroke = "";
  private font = "";
  private align: CanvasTextAlign | "" = "";
  private lineWidth = 0;
  private metrics = new Map<string, TextMetrics>();

  constructor(private ctx: CanvasRenderingContext2D) {
    this.setPixelRatio(1);
  }

  get width(): number {
    return GAME_WIDTH;
  }

  get height(): number {
    return GAME_HEIGHT;
  }

  // Canvas pixels per game unit.
  get pixelScale(): number {
    return this.pixelRatio;
  }

  // Changes the canvas's pixel count without changing the game's coordinates.
  // Resizing a canvas resets its drawing state, so the cache is cleared too.
  setPixelRatio(ratio: number): void {
    const { canvas } = this.ctx;
    canvas.width = Math.round(GAME_WIDTH * ratio);
    canvas.height = Math.round(GAME_HEIGHT * ratio);
    this.pixelRatio = ratio;
    this.ctx.setTransform(canvas.width / GAME_WIDTH, 0, 0, canvas.height / GAME_HEIGHT, 0, 0);
    this.alpha = 1;
    this.smoothing = true;
    this.fill = "";
    this.stroke = "";
    this.font = "";
    this.align = "";
    this.lineWidth = 0;
  }

  clear(): void {
    this.setAlpha(1);
    this.setFill("black");
    this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }

  draw(
    image: CanvasImageSource,
    x: number,
    y: number,
    width: number,
    height: number,
    opacity = 1,
    rotation = 0,
  ): void {
    if (opacity <= 0) return;
    this.setAlpha(opacity);
    this.setSmoothing(true);
    if (rotation === 0) {
      this.ctx.drawImage(image, x, y, width, height);
      return;
    }
    this.ctx.save();
    this.ctx.translate(x + width / 2, y + height / 2);
    this.ctx.rotate(rotation);
    this.ctx.drawImage(image, -width / 2, -height / 2, width, height);
    this.ctx.restore();
  }

  drawImageRegion(
    image: CanvasImageSource,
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
    if (opacity <= 0) return;
    this.setAlpha(opacity);
    this.setSmoothing(true);
    this.ctx.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
  }

  // Scales without smoothing so pixel art stays crisp.
  drawPixelArt(
    source: CanvasImageSource,
    x: number,
    y: number,
    width: number,
    height: number,
  ): void {
    this.setAlpha(1);
    this.setSmoothing(false);
    this.ctx.drawImage(source, x, y, width, height);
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

    this.setAlpha(alpha);
    this.setFont(font);
    this.setFill(color);
    if (align !== this.align) {
      this.ctx.textAlign = align;
      this.align = align;
    }
    this.ctx.fillText(text, x, y);
  }

  // Measurements are cached: fonts are loaded before any screen is created.
  measureText(text: string, font: string): TextMetrics {
    const key = `${font}|${text}`;
    let metrics = this.metrics.get(key);
    if (!metrics) {
      this.setFont(font);
      metrics = this.ctx.measureText(text);
      this.metrics.set(key, metrics);
    }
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
    this.setAlpha(1);
    this.setStroke(color, thickness);
    this.ctx.strokeRect(x, y, width, height);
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
    this.setAlpha(opacity);
    this.setStroke(color, thickness);
    this.ctx.beginPath();
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x2, y2);
    this.ctx.stroke();
  }

  fillCircle(x: number, y: number, radius: number, color: string, opacity = 1): void {
    this.setAlpha(opacity);
    this.setFill(color);
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fill();
  }

  fillRectangle(
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
    opacity = 1,
  ): void {
    this.setAlpha(opacity);
    this.setFill(color);
    this.ctx.fillRect(x, y, width, height);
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
    this.fillRectangle(x, y, width, thickness, color, opacity);
  }

  private setAlpha(alpha: number): void {
    if (alpha === this.alpha) return;
    this.ctx.globalAlpha = alpha;
    this.alpha = alpha;
  }

  private setSmoothing(enabled: boolean): void {
    if (enabled === this.smoothing) return;
    this.ctx.imageSmoothingEnabled = enabled;
    this.smoothing = enabled;
  }

  private setFill(color: string): void {
    if (color === this.fill) return;
    this.ctx.fillStyle = color;
    this.fill = color;
  }

  private setStroke(color: string, thickness: number): void {
    if (color !== this.stroke) {
      this.ctx.strokeStyle = color;
      this.stroke = color;
    }
    if (thickness !== this.lineWidth) {
      this.ctx.lineWidth = thickness;
      this.lineWidth = thickness;
    }
  }

  private setFont(font: string): void {
    if (font === this.font) return;
    this.ctx.font = font;
    this.font = font;
  }
}
