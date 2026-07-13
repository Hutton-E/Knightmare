import type { GameState } from "../states/GameState";
import type { Input } from "./Input";
import type { Renderer } from "./Renderer";

export interface GameContext {
  renderer: Renderer;
  input: Input;
  changeState: (state: GameState) => void;
}
