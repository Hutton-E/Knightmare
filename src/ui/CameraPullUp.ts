import { Animations } from "../assets/animationFrames";
import { Sounds } from "../assets/audio";
import { CameraPullUpImage } from "../assets/images";
import { Animation } from "../engine/Animation";
import type { GameContext } from "../engine/GameContext";
import { layoutEditor, type LayoutRect } from "./layoutEditor";

const BOTTOM_MARGIN = 16;
const ID = "camera pull-up";

export class CameraPullUp {
  private image: HTMLImageElement;
  private openingAnimation: Animation;
  private closingAnimation: Animation;
  private phase: "closed" | "opening" | "open" | "closing" = "closed";
  private previousMouseY = -1;
  private wasInside = false;

  constructor(private context: GameContext) {
    this.image = context.assets.getImage(CameraPullUpImage.id);
    const frames = context.assets.getAnimation("camera");
    this.openingAnimation = new Animation(
      frames,
      Animations.camera.fps,
      Animations.camera.loop,
    );
    this.closingAnimation = new Animation(
      [...frames].reverse(),
      Animations.camera.fps,
      Animations.camera.loop,
    );
  }

  reset(): void {
    this.phase = "closed";
    this.previousMouseY = -1;
    this.wasInside = false;
    this.openingAnimation.reset();
    this.closingAnimation.reset();
  }

  isActive(): boolean {
    return this.phase !== "closed";
  }

  isOpen(): boolean {
    return this.phase === "open";
  }

  // Registers the bar with the layout editor; call before editor input.
  register(): void {
    this.bounds();
  }

  update(dt: number): void {
    const { input } = this.context;
    const mouseX = input.getMouseX();
    const mouseY = input.getMouseY();
    const { x, y, w: width, h: height, hidden } = this.bounds();
    const inside =
      !hidden && mouseX >= x && mouseX < x + width &&
      mouseY >= y && mouseY < y + height;
    const enteredDownward =
      !layoutEditor.isEditing() && inside && !this.wasInside &&
      this.previousMouseY >= 0 && mouseY > this.previousMouseY;
    this.wasInside = inside;
    this.previousMouseY = mouseY;

    if (this.phase === "opening" || this.phase === "closing") {
      const animation = this.phase === "opening"
        ? this.openingAnimation : this.closingAnimation;
      animation.update(dt);
      if (animation.isFinished()) {
        this.phase = this.phase === "opening" ? "open" : "closed";
      }
      return;
    }

    if (enteredDownward) {
      if (this.phase === "closed") {
        this.openingAnimation.reset();
        this.phase = "opening";
      } else {
        this.closingAnimation.reset();
        this.phase = "closing";
      }
      this.context.audio.play(Sounds.office.cameraFlip);
    }
  }

  render(): void {
    const { renderer } = this.context;
    if (this.phase === "opening" || this.phase === "closing") {
      const animation = this.phase === "opening"
        ? this.openingAnimation : this.closingAnimation;
      renderer.draw(animation.getFrame(), 0, 0, renderer.width, renderer.height);
    } else {
      const { x, y, w, h, hidden } = this.bounds();
      if (!hidden) renderer.draw(this.image, x, y, w, h);
    }
  }

  private bounds(): LayoutRect {
    const { renderer } = this.context;
    const w = Math.min(this.image.width, renderer.width - 48);
    const aspect = this.image.height / this.image.width;
    const h = w * aspect;
    return layoutEditor.rect(
      ID,
      { x: (renderer.width - w) / 2, y: renderer.height - BOTTOM_MARGIN - h, w, h },
      aspect,
    );
  }
}
