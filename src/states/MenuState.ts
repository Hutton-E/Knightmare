// src/states/MenuState.ts
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { Button } from "../utils/button";

export class MenuState implements GameState {
  private startButton = new Button("START", 500, 300, 280, 60);

  private optionsButton = new Button("OPTIONS", 500, 380, 280, 60);

  private quitButton = new Button("QUIT", 500, 460, 280, 60);

  constructor(private context: GameContext) {}

  enter(): void {
    console.log("Entered Menu");
  }

  exit(): void {}

  update(dt: number): void {
    const input = this.context.input;

    if (this.startButton.wasClicked(input)) {
      console.log("Start");
    }

    if (this.optionsButton.wasClicked(input)) {
      console.log("Options");
    }

    if (this.quitButton.wasClicked(input)) {
      console.log("Quit");
    }
  }

  render(): void {
    const { renderer, input } = this.context;

    renderer.clear();

    renderer.drawText("FIVE KNIGHTS AT WARTBURG", renderer.width / 2, 150, {
      align: "center",
      font: "42px FiveNightsAtFreddys",
    });

    this.startButton.render(renderer, this.startButton.isHovered(input));

    this.optionsButton.render(renderer, this.optionsButton.isHovered(input));

    this.quitButton.render(renderer, this.quitButton.isHovered(input));
  }
}
