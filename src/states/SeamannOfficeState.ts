import { KnightAI } from "../ai/KnightAI";
import { SeamannGraph } from "../ai/knightGraph";
import { Fonts } from "../assets/fonts";
import { SeamannOfficeImage } from "../assets/images";
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { CameraMap } from "../ui/CameraMap";
import { CameraPullUp } from "../ui/CameraPullUp";
import { StatusMeters } from "../ui/StatusMeters";
import { KnightDebug } from "../ui/KnightDebug";
import { EditableBackButton } from "../ui/backButton";
import { layoutEditor } from "../ui/layoutEditor";
import { OptionsState } from "./OptionsState";

const OFFICE_ZOOM = 1.1;
const PAN_RESPONSE = 8;
// Placeholder difficulty until nights define their own AI levels.
const KNIGHT_AI_LEVEL = 6;

export class SeamannOfficeState implements GameState {
  private office: HTMLImageElement;
  private backButton: EditableBackButton;
  private camera: CameraPullUp;
  private cameraMap: CameraMap;
  private knight: KnightAI;
  private knightDebug: KnightDebug;
  private meters: StatusMeters;
  private options: OptionsState;
  private paused = false;
  private pan = 0.5;

  constructor(
    private context: GameContext,
    back: () => void,
  ) {
    this.office = context.assets.getImage(SeamannOfficeImage.id);
    this.backButton = new EditableBackButton(() => this.pause());
    this.options = new OptionsState(context, {
      onResume: () => this.resume(),
      onQuit: () => back(),
    });
    this.camera = new CameraPullUp(context);
    this.knight = new KnightAI(SeamannGraph, { aiLevel: KNIGHT_AI_LEVEL });
    this.meters = new StatusMeters(context, this.knight.director);
    this.knightDebug = new KnightDebug(context, this.knight, SeamannGraph);
    this.cameraMap = new CameraMap(context, this.knight, this.knightDebug);
  }

  enter(): void {
    this.paused = false;
    this.pan = 0.5;
    this.camera.reset();
    this.cameraMap.reset();
    this.knight.aiLevel = KNIGHT_AI_LEVEL;
    this.knight.director.power = 1;
    this.knight.director.sanity = 1;
    this.knight.setAvailable(this.cameraMap.visibleNodes());
    this.knight.reset();
    this.knightDebug.reset();
  }

  exit(): void {}

  update(dt: number): void {
    const { renderer, input, audio } = this.context;
    if (this.paused) {
      this.options.update();
      return;
    }
    if (input.wasPressed("Escape")) {
      this.pause();
      return;
    }

    this.updateEditor();
    this.knight.setAvailable(this.cameraMap.visibleNodes());
    this.knightDebug.update();
    const watching = this.camera.isOpen() && this.cameraMap.selectedNode() === this.knight.node;
    this.knight.tick(dt * this.knightDebug.timeScale(), watching);
    if (this.knight.phase === "attacked" && !layoutEditor.isEditing()) {
      if (input.wasPressed("Enter")) this.knight.reset();
      this.backButton.update(renderer, input, audio);
      return;
    }

    this.camera.update(dt);
    if (!this.camera.isActive() && !layoutEditor.isEditing()) {
      const mouseX = input.getMouseX();
      if (mouseX >= 0) {
        const target = Math.min(mouseX / renderer.width, 1);
        this.pan += (target - this.pan) * (1 - Math.exp(-PAN_RESPONSE * dt));
      }
    }

    if (this.camera.isOpen()) {
      this.cameraMap.update(dt);
    }

    if (!layoutEditor.isEditing()) this.backButton.update(renderer, input, audio);
  }

  render(): void {
    const { renderer } = this.context;
    renderer.clear();

    if (!this.camera.isOpen()) {
      const scale = OFFICE_ZOOM * Math.max(
        renderer.width / this.office.width,
        renderer.height / this.office.height,
      );
      const width = this.office.width * scale;
      const height = this.office.height * scale;
      renderer.draw(
        this.office,
        (renderer.width - width) * this.pan,
        (renderer.height - height) / 2,
        width,
        height,
      );
    }

    if (this.camera.isOpen()) {
      this.cameraMap.render();
    }

    if (!this.camera.isOpen()) this.meters.render();
    this.camera.render();
    if (this.knight.phase === "attacked" && !layoutEditor.isEditing()) this.renderAttack();
    if (this.paused) {
      this.options.render();
      return;
    }
    this.backButton.render(renderer);
    layoutEditor.render(renderer);
  }

  // Every office element is registered each frame so the layout editor can
  // move it. The meters are office-only; the camera view's elements show
  // only while the camera is up.
  private updateEditor(): void {
    layoutEditor.beginFrame();
    this.camera.register();
    this.backButton.register();
    if (this.camera.isOpen()) this.cameraMap.register();
    else this.meters.register();
    layoutEditor.update(this.context.input);
  }

  private pause(): void {
    this.paused = true;
  }

  private resume(): void {
    this.paused = false;
  }

  // Stand-in jumpscare until the real one exists.
  private renderAttack(): void {
    const { renderer } = this.context;
    renderer.fillRectangle(0, 0, renderer.width, renderer.height, "#600000", 0.85);
    const font = `72px ${Fonts.fnaf.family}`;
    renderer.drawText("THE KNIGHT GOT YOU", renderer.width / 2, renderer.height / 2, { align: "center", font });
    renderer.drawText("Press Enter to try again", renderer.width / 2, renderer.height / 2 + 60, {
      align: "center",
      font: `32px ${Fonts.fnaf.family}`,
    });
  }
}
