import type { Input } from "../engine/Input";
import type { Renderer } from "../engine/Renderer";

export class Button {
  constructor(
    public readonly text: string,
    public x: number,
    public y: number,
    public width: number,
    public height: number,
  ) {}

  contains(mx: number, my: number): boolean {
    return (
      mx >= this.x &&
      mx <= this.x + this.width &&
      my >= this.y &&
      my <= this.y + this.height
    );
  }

  isHovered(input: Input): boolean {
    return this.contains(input.getMouseX(), input.getMouseY());
  }

  wasClicked(input: Input): boolean {
    return this.isHovered(input) && input.wasMousePressed();
  }

  render(renderer: Renderer, hovered: boolean) {
    renderer.drawRect(
      this.x,
      this.y,
      this.width,
      this.height,
      hovered ? "#666" : "#333",
    );

    renderer.drawCenteredText(
      this.text,
      this.x + this.width / 2,
      this.y + this.height / 2,
    );
  }
}
