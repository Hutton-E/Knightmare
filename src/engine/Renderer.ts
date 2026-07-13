export class Renderer {
  constructor(private ctx: CanvasRenderingContext2D) {}

  //clears the canvas
  clear(): void {
    const canvas = this.ctx.canvas;

    this.ctx.fillStyle = "black";
    this.ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  draw(
    image: HTMLImageElement,
    x: number,
    y: number,
    width: number,
    height: number,
  ): void {
    this.ctx.drawImage(image, x, y, width, height);
  }
}
