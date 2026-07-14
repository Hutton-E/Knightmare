import type { GameState } from "./GameState";

export class StateMachine {
  private currentState: GameState | null = null;

  changeState(newState: GameState): void {
    this.currentState?.exit();
    this.currentState = newState;
    this.currentState.enter();
  }

  update(dt: number): void {
    this.currentState?.update(dt);
  }

  render(): void {
    this.currentState?.render();
  }
}
