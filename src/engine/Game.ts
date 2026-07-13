import { Renderer } from "./renderer";

export class Game {
  private canvas: HTMLCanvasElement;
  private renderer: Renderer;
  private newspaper!: HTMLImageElement;

  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = 1280;
    this.canvas.height = 720;
    document.body.appendChild(this.canvas);

    const ctx = this.canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not create rendering context.");
    }
    this.renderer = new Renderer(ctx);
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.src = src;
    });
  }

  async start(): Promise<void> {
    this.newspaper = await this.loadImage(
      "/sprites/intermittent/Newspaper.png",
    );
    this.loop();
  }

  private loop(): void {
    this.renderer.clear();
    this.renderer.draw(
      this.newspaper,
      0,
      0,
      this.canvas.width,
      this.canvas.height,
    );

    requestAnimationFrame(() => this.loop());
  }
}
