// src/ui/Button.ts

import type { Renderer } from "../engine/Renderer";

export class Button {
  constructor(
    private text: string,
    private x: number,
    private y: number,
    private font: string,
    private callback: () => void,
  ) {}

  update(renderer: Renderer, input: Input) {
    const size = renderer.measureText(this.text, this.font);

    const width = size.width;
    const height = 40;

    this.hovered =
      input.getMouseX() >= this.x - width / 2 &&
      input.getMouseX() <= this.x + width / 2 &&
      input.getMouseY() >= this.y - height &&
      input.getMouseY() <= this.y;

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
