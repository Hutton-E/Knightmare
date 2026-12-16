import { Sounds } from "../assets/audio";
import type { AudioManager } from "../engine/AudioManager";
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
    private minHitSize: { width: number; height: number; centerY?: number } = {
      width: 0,
      height: 0,
    },
  ) {}

  update(renderer: Renderer, input: Input, audio: AudioManager) {
    const metrics = renderer.measureText(this.text, this.font);

    const halfWidth = Math.max(metrics.width, this.minHitSize.width) / 2;
    const textHeight =
      metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
    const halfHeight = Math.max(textHeight, this.minHitSize.height) / 2;
    const centerY =
      this.minHitSize.centerY ??
      this.y +
        (metrics.actualBoundingBoxDescent - metrics.actualBoundingBoxAscent) / 2;
    const left = this.x - halfWidth;
    const right = this.x + halfWidth;
    const top = centerY - halfHeight;
    const bottom = centerY + halfHeight;

    this.hovered =
      input.getMouseX() >= left &&
      input.getMouseX() < right &&
      input.getMouseY() >= top &&
      input.getMouseY() < bottom;

    if (this.hovered && input.wasMouseClicked()) {
      this.callback();
      audio.play(Sounds.ui.click);
    }
  }

  render(renderer: Renderer, color = "white", hoverColor = "#FFD700") {
    renderer.drawText(this.text, this.x, this.y, {
      align: "center",
      font: this.font,
      color: this.hovered ? hoverColor : color,
    });
  }
}
