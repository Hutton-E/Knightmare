import { Fonts } from "../assets/fonts";
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { Button } from "../ui/button";
import { Text } from "../ui/text";
import { MenuState } from "./MenuState";

export class PlaceholderState implements GameState {
  private backButton: Button;

  constructor(
    private context: GameContext,
    private title: string,
  ) {
    this.backButton = new Button(
      Text.menu.ui.back,
      this.context.renderer.width / 2,
      460,
      `${Text.menu.medSize}px ${Fonts.fnaf.family}`,
      () => this.context.changeState(new MenuState(this.context)),
    );
  }

  enter(): void {}

  exit(): void {}

  update(): void {
    if (this.context.input.wasPressed("Escape")) {
      this.context.changeState(new MenuState(this.context));
      return;
    }

    this.backButton.update(
      this.context.renderer,
      this.context.input,
      this.context.audio,
    );
  }

  render(): void {
    const { renderer } = this.context;
    renderer.clear();
    renderer.drawText(this.title, renderer.width / 2, 260, {
      align: "center",
      font: `${Text.menu.largeSize}px ${Fonts.fnaf.family}`,
    });
    renderer.drawText(Text.menu.ui.comingSoon, renderer.width / 2, 350, {
      align: "center",
      font: `${Text.menu.medSize}px ${Fonts.fnaf.family}`,
    });
    this.backButton.render(renderer);
  }
}
