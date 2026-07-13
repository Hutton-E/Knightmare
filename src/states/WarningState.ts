import type { Renderer } from "../engine/Renderer";
import type { GameState } from "./GameState";

export class WarningState implements GameState {
  constructor(private renderer: Renderer) {}

  enter(): void {
    console.log("Entered warning");
  }

  exit(): void {
    console.log("Left menu");
  }

  update(dt: number): void {
    //nothing yet
  }

  render(): void {
    this.renderer.clear();
  }
}
