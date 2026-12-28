import { SeamannOfficeImage } from "../assets/images";
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { CameraMap } from "../ui/CameraMap";
import { CameraPullUp } from "../ui/CameraPullUp";
import { createBackButton } from "../ui/backButton";
import type { Button } from "../ui/button";

const OFFICE_ZOOM = 1.1;
const PAN_RESPONSE = 8;

export class SeamannOfficeState implements GameState {
  private office: HTMLImageElement;
  private backButton: Button;
  private camera: CameraPullUp;
  private cameraMap: CameraMap;
  private pan = 0.5;

  constructor(
    private context: GameContext,
    private back: () => void,
  ) {
    this.office = context.assets.getImage(SeamannOfficeImage.id);
    this.backButton = createBackButton(back);
    this.camera = new CameraPullUp(context);
    this.cameraMap = new CameraMap(context);
  }

  enter(): void {
    this.pan = 0.5;
    this.camera.reset();
    this.cameraMap.reset();
  }

  exit(): void {}

  update(dt: number): void {
    const { renderer, input, audio } = this.context;
    if (input.wasPressed("Escape")) {
      this.back();
      return;
    }

    this.camera.update(dt);
    if (!this.camera.isActive()) {
      const mouseX = input.getMouseX();
      if (mouseX >= 0) {
        const target = Math.min(mouseX / renderer.width, 1);
        this.pan += (target - this.pan) * (1 - Math.exp(-PAN_RESPONSE * dt));
      }
    }

    if (this.camera.isOpen()) {
      this.cameraMap.update(dt);
    }

    this.backButton.update(renderer, input, audio);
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

    this.camera.render();
    this.backButton.render(renderer);
  }
}
