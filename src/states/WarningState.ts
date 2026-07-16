import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { Text } from "../ui/text";
import { Fonts } from "../assets/fonts";
import { MenuState } from "./MenuState";
import { Sounds } from "../assets/audio";

const FADE_DURATION = 5;

export class WarningState implements GameState {
  private elapsed = 0;

  constructor(private context: GameContext) {}

  enter(): void {
    console.log("Entered warning");
  }

  exit(): void {}

  update(dt: number): void {
    this.elapsed += dt;

    if (this.context.input.wasPressed("Space")) {
      this.context.audio.play(Sounds.ui.click);
      this.context.changeState(new MenuState(this.context));
    }
  }

  render(): void {
    const { renderer } = this.context;
    renderer.clear();

    const alpha = Math.min(this.elapsed / FADE_DURATION, 1);
    const centerX = renderer.width / 2;
    let y = renderer.height / 2 - 60;

    for (const line of Text.warning.lines) {
      renderer.drawText(line, centerX, y, {
        align: "center",
        alpha,
        font: `20px ${Fonts.fnaf.family}`,
      });
      y += 40;
    }
  }
}
