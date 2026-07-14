// src/states/MenuState.ts
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { Text } from "../ui/text";
import { Fonts } from "../assets/fonts";

export class MenuState implements GameState {
  constructor(private context: GameContext) {}

  enter(): void {
    console.log("Entered Menu");
  }

  exit(): void {}

  update(dt: number): void {}

  render(): void {
    const { renderer } = this.context;
    renderer.clear();
    renderer.drawText(
      Text.menu.title,
      renderer.width / 2,
      renderer.height / 2 - 40,
      {
        align: "center",
        font: `36px ${Fonts.fnaf.family}`,
      },
    );
    renderer.drawText(
      Text.menu.prompt,
      renderer.width / 2,
      renderer.height / 2 + 20,
      {
        align: "center",
        font: "20px sans-serif",
      },
    );
  }
}
