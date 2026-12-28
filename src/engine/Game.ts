// src/engine/Game.ts
import { Renderer } from "./Renderer";
import { Input } from "./Input";
import { StateMachine } from "./StateMachine";
import { AssetManager } from "./AssetManager";
import { WarningState } from "../states/WarningState";
import { Fonts } from "../assets/fonts";
import type { GameContext } from "./GameContext";
import type { GameState } from "./GameState";
import { Sounds } from "../assets/audio";
import { AudioManager } from "./AudioManager";
import { Animations } from "../assets/animationFrames";
import { CameraButtonImages, CameraKnightImages, CameraViewImages, CameraPullUpImage, Images, NewspaperImage, SeamannBottomFloorImage, SeamannOfficeImage, SeamannTopFloorImage } from "../assets/images";
import { NightOneLocations, LockedIcon } from "../assets/locations";
import { LevelProgress } from "./LevelProgress";

export class Game {
  private canvas: HTMLCanvasElement;
  private renderer: Renderer;
  private input: Input;
  private stateMachine: StateMachine;
  private assets: AssetManager;
  private audio: AudioManager;
  private context: GameContext;
  private lastTime: number | null = null;

  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = 1280;
    this.canvas.height = 720;
    this.assets = new AssetManager();
    this.audio = new AudioManager(this.assets);
    document.body.appendChild(this.canvas);

    const ctx = this.canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not create rendering context.");
    }

    this.renderer = new Renderer(ctx);
    this.input = new Input(this.canvas);
    this.stateMachine = new StateMachine();

    this.context = {
      renderer: this.renderer,
      input: this.input,
      changeState: (state) => this.stateMachine.changeState(state),
      audio: this.audio,
      assets: this.assets,
      levelProgress: new LevelProgress(),
    };
  }

  private async loadSounds(sounds: Record<string, any>): Promise<void> {
    for (const value of Object.values(sounds)) {
      if ("id" in value && "src" in value) {
        await this.assets.loadAudio(value.id, value.src);
      } else {
        await this.loadSounds(value);
      }
    }
  }

  async start(
    createInitialState: (context: GameContext) => GameState =
      (context) => new WarningState(context),
  ): Promise<void> {
    await this.loadSounds(Sounds);
    await this.assets.loadFont(Fonts.fnaf.family, Fonts.fnaf.src);
    for (const [name, animation] of Object.entries(Animations)) {
      await this.assets.loadAnimation(name, animation.folder);
    }
    for (const [name, image] of Object.entries(Images)) {
      await this.assets.loadImageFolder(name, image.folder);
    }
    await Promise.all([
      ...NightOneLocations.map(({ id, src }) => this.assets.loadImage(id, src)),
      this.assets.loadImage(LockedIcon.id, LockedIcon.src),
      this.assets.loadImage(NewspaperImage.id, NewspaperImage.src),
      this.assets.loadImage(SeamannOfficeImage.id, SeamannOfficeImage.src),
      ...CameraButtonImages.map(({ id, src }) => this.assets.loadImage(id, src)),
      ...CameraViewImages.map(({ id, src }) => this.assets.loadImage(id, src)),
      ...CameraKnightImages.map(({ id, src }) => this.assets.loadImage(id, src)),
      this.assets.loadImage(CameraPullUpImage.id, CameraPullUpImage.src),
      this.assets.loadImage(SeamannTopFloorImage.id, SeamannTopFloorImage.src),
      this.assets.loadImage(SeamannBottomFloorImage.id, SeamannBottomFloorImage.src),
    ]);
    this.stateMachine.changeState(createInitialState(this.context));
    requestAnimationFrame((t) => this.loop(t));
  }

  private loop(timestamp: number): void {
    const deltaTime =
      this.lastTime === null ? 0 : (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    this.stateMachine.update(deltaTime);
    this.stateMachine.render();
    this.input.endFrame();

    requestAnimationFrame((t) => this.loop(t));
  }
}
