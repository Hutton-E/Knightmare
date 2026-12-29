// src/engine/Game.ts
import { Renderer } from "./Renderer";
import { GraphicsSettings } from "./GraphicsSettings";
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
import { CameraButtonImages, CameraKnightImages, CameraViewImages, CameraPullUpImage, Images, NewspaperImage, PowerBarImages, SanityBarImages, SeamannBottomFloorImage, SeamannOfficeImage, SeamannTopFloorImage } from "../assets/images";
import { NightOneLocations, LockedIcon } from "../assets/locations";
import { LevelProgress } from "./LevelProgress";

const MAX_DELTA = 0.1;

export class Game {
  private canvas: HTMLCanvasElement;
  private renderer: Renderer;
  private input: Input;
  private stateMachine: StateMachine;
  private assets: AssetManager;
  private audio: AudioManager;
  private context: GameContext;
  private graphics = new GraphicsSettings();
  private lastTime: number | null = null;
  // When the next frame is due under the frame rate cap.
  private nextFrameAt = 0;

  constructor() {
    this.canvas = document.createElement("canvas");
    this.assets = new AssetManager();
    this.audio = new AudioManager(this.assets);
    document.body.appendChild(this.canvas);

    // The canvas is always opaque, so the browser can skip blending it with the page.
    const ctx = this.canvas.getContext("2d", { alpha: false });
    if (!ctx) {
      throw new Error("Could not create rendering context.");
    }

    this.renderer = new Renderer(ctx);
    this.renderer.setPixelRatio(this.graphics.resolution);
    this.graphics.onChange(() => this.renderer.setPixelRatio(this.graphics.resolution));
    this.input = new Input(this.canvas);
    this.stateMachine = new StateMachine();

    this.context = {
      renderer: this.renderer,
      input: this.input,
      changeState: (state) => this.stateMachine.changeState(state),
      audio: this.audio,
      assets: this.assets,
      levelProgress: new LevelProgress(),
      graphics: this.graphics,
    };
  }

  private async loadSounds(sounds: Record<string, any>): Promise<void> {
    await Promise.all(
      Object.values(sounds).map((value) =>
        "id" in value && "src" in value
          ? this.assets.loadAudio(value.id, value.src)
          : this.loadSounds(value),
      ),
    );
  }

  async start(
    createInitialState: (context: GameContext) => GameState =
      (context) => new WarningState(context),
  ): Promise<void> {
    await this.loadSounds(Sounds);
    await this.assets.loadFont(Fonts.fnaf.family, Fonts.fnaf.src);
    await Promise.all([
      ...Object.entries(Animations).map(([name, animation]) =>
        this.assets.loadAnimation(name, animation.folder),
      ),
      ...Object.entries(Images).map(([name, image]) =>
        this.assets.loadImageFolder(name, image.folder),
      ),
    ]);
    await Promise.all([
      ...NightOneLocations.map(({ id, src }) => this.assets.loadImage(id, src)),
      this.assets.loadImage(LockedIcon.id, LockedIcon.src),
      this.assets.loadImage(NewspaperImage.id, NewspaperImage.src),
      this.assets.loadImage(SeamannOfficeImage.id, SeamannOfficeImage.src),
      ...CameraButtonImages.map(({ id, src }) => this.assets.loadImage(id, src)),
      ...CameraViewImages.map(({ id, src }) => this.assets.loadImage(id, src)),
      ...CameraKnightImages.map(({ id, src }) => this.assets.loadImage(id, src)),
      ...PowerBarImages.map(({ id, src }) => this.assets.loadImage(id, src)),
      ...SanityBarImages.map(({ id, src }) => this.assets.loadImage(id, src)),
      this.assets.loadImage(CameraPullUpImage.id, CameraPullUpImage.src),
      this.assets.loadImage(SeamannTopFloorImage.id, SeamannTopFloorImage.src),
      this.assets.loadImage(SeamannBottomFloorImage.id, SeamannBottomFloorImage.src),
    ]);
    this.stateMachine.changeState(createInitialState(this.context));
    requestAnimationFrame((t) => this.loop(t));
  }

  private loop(timestamp: number): void {
    requestAnimationFrame((t) => this.loop(t));

    const limit = this.graphics.frameRate;
    if (limit > 0) {
      // Skipped frames leave input untouched so no key press is lost.
      if (timestamp < this.nextFrameAt - 1) return;
      const interval = 1000 / limit;
      this.nextFrameAt += interval;
      if (this.nextFrameAt < timestamp - interval) this.nextFrameAt = timestamp;
    } else {
      this.nextFrameAt = timestamp;
    }

    // Capped so a hidden tab doesn't fast-forward the game on return.
    const deltaTime =
      this.lastTime === null ? 0 : Math.min((timestamp - this.lastTime) / 1000, MAX_DELTA);
    this.lastTime = timestamp;

    this.stateMachine.update(deltaTime);
    this.stateMachine.render();
    this.input.endFrame();
  }
}
