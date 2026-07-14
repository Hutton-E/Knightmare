// src/engine/Game.ts
import { Renderer } from "./Renderer";
import { Input } from "./Input";
import { StateMachine } from "./StateMachine";
import { AssetLoader } from "./AssetLoader";
import { WarningState } from "../states/WarningState";
import { Fonts } from "../assets/fonts";
import type { GameContext } from "./GameContext";

export class Game {
  private canvas: HTMLCanvasElement;
  private renderer: Renderer;
  private input: Input;
  private stateMachine: StateMachine;
  private assetLoader: AssetLoader;
  private context: GameContext;
  private lastTime = 0;

  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = 1280;
    this.canvas.height = 720;
    document.body.appendChild(this.canvas);

    const ctx = this.canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not create rendering context.");
    }

    this.renderer = new Renderer(ctx);
    this.input = new Input(this.canvas);
    this.stateMachine = new StateMachine();
    this.assetLoader = new AssetLoader();

    this.context = {
      renderer: this.renderer,
      input: this.input,
      changeState: (state) => this.stateMachine.changeState(state),
    };
  }

  async start(): Promise<void> {
    await this.assetLoader.loadFont(Fonts.fnaf.family, Fonts.fnaf.src);

    this.stateMachine.changeState(new WarningState(this.context));
    requestAnimationFrame((t) => this.loop(t));
  }

  private loop(timestamp: number): void {
    const deltaTime = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    this.stateMachine.update(deltaTime);
    this.stateMachine.render();
    this.input.endFrame();

    requestAnimationFrame((t) => this.loop(t));
  }
}
