import { Fonts } from "../assets/fonts";
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { Button } from "../ui/button";
import { createBackButton } from "../ui/backButton";
import { Text } from "../ui/text";
import { MenuState } from "./MenuState";
import { LevelSelectState } from "./LevelSelectState";

export class SaveSelectState implements GameState {
  private buttons: Button[];

  constructor(private context: GameContext) {
    const centerX = context.renderer.width / 2;
    const font = `${Text.menu.medSize}px ${Fonts.fnaf.family}`;
    this.buttons = [1, 2, 3].map((slot, index) => {
      const label = `${Text.saveSelect.slot} ${slot}`;
      return new Button(label, centerX, 300 + index * 75, font, () => {
        this.context.changeState(
          new LevelSelectState(this.context),
        );
      }, { width: 200, height: 55 });
    });
    this.buttons.push(createBackButton(() => this.back()));
  }

  enter(): void {}

  exit(): void {}

  update(): void {
    if (this.context.input.wasPressed("Escape")) {
      this.back();
      return;
    }

    const { renderer, input, audio } = this.context;
    for (const button of this.buttons) {
      button.update(renderer, input, audio);
    }
  }

  render(): void {
    const { renderer } = this.context;
    renderer.clear();
    renderer.drawText(Text.saveSelect.title, renderer.width / 2, 150, {
      align: "center",
      font: `${Text.menu.largeSize}px ${Fonts.fnaf.family}`,
    });
    renderer.drawText(Text.saveSelect.notice, renderer.width / 2, 205, {
      align: "center",
      font: `${Text.menu.smallSize}px ${Fonts.fnaf.family}`,
    });
    for (const button of this.buttons) {
      button.render(renderer);
    }
  }

  private back(): void {
    this.context.changeState(new MenuState(this.context));
  }
}
