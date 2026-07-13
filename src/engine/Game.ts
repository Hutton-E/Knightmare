import { WarningState } from "../states/warningState";
import { Renderer } from "./renderer";
import { StateMachine } from "./stateMachine";

export class Game {
  private canvas: HTMLCanvasElement;
  private renderer: Renderer;
  private stateMachine: StateMachine;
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
    this.stateMachine = new StateMachine();
  }

  start(): void {
    this.stateMachine.changeState(new WarningState(this.renderer));
    requestAnimationFrame((t) => this.loop(t));
  }

  private loop(timestamp: number): void {
    const deltaTime = (timestamp - this.lastTime) / 1000; // seconds
    this.lastTime = timestamp;

    this.stateMachine.update(deltaTime);
    this.stateMachine.render();

    requestAnimationFrame((t) => this.loop(t));
  }
}
