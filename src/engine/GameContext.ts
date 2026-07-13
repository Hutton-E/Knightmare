import type { GameState } from "../states/GameState";
import type { Renderer } from "./Renderer";

export interface GameContext {
  renderer: Renderer;
  changeState: (state: GameState) => void;
}
