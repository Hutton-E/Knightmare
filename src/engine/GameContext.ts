import type { AssetManager } from "./AssetManager";
import type { AudioManager } from "./AudioManager";
import type { GameState } from "./GameState";
import type { GraphicsSettings } from "./GraphicsSettings";
import type { Input } from "./Input";
import type { LevelProgress } from "./LevelProgress";
import type { Renderer } from "./Renderer";

export interface GameContext {
  renderer: Renderer;
  input: Input;
  changeState: (state: GameState) => void;
  audio: AudioManager;
  assets: AssetManager;
  levelProgress: LevelProgress;
  graphics: GraphicsSettings;
}
