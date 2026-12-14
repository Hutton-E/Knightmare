import { Fonts } from "../assets/fonts";
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import type { Button } from "../ui/button";
import { createBackButton } from "../ui/backButton";
import { Text } from "../ui/text";
import { MenuState } from "./MenuState";

export class PlaceholderState implements GameState {
  private backButton: Button;

  constructor(
    private context: GameContext,
    private title: string,
    private back: () => void = () =>
      this.context.changeState(new MenuState(this.context)),
  ) {
    this.backButton = createBackButton(() => this.back());
  }

  enter(): void {}

  exit(): void {}

  update(): void {
    if (this.context.input.wasPressed("Escape")) {
      this.back();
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
