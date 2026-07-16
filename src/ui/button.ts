import type { Renderer } from "../engine/Renderer";
import type { Input } from "../engine/Input";

export class Button {
  private hovered = false;

  constructor(
    private text: string,
    private x: number,
    private y: number,
    private font: string,
    private callback: () => void,
  ) {}

  update(renderer: Renderer, input: Input) {
    const metrics = renderer.measureText(this.text, this.font);

    const left = this.x - metrics.width / 2;
    const right = this.x + metrics.width / 2;

    const top = this.y - metrics.actualBoundingBoxAscent;
    const bottom = this.y + metrics.actualBoundingBoxDescent;

    this.hovered =
      input.getMouseX() >= left &&
      input.getMouseX() <= right &&
      input.getMouseY() >= top &&
      input.getMouseY() <= bottom;

    if (this.hovered && input.wasMouseClicked()) {
      this.callback();
    }
  }

  render(renderer: Renderer) {
    renderer.drawText(this.text, this.x, this.y, {
      align: "center",
      font: this.font,
      color: this.hovered ? "#FFD700" : "white",
    });
  }
}
