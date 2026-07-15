// src/states/MenuState.ts
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { Text } from "../ui/text";
import { Fonts } from "../assets/fonts";
import { Animations } from "../assets/animationFrames";
import { Animation } from "../engine/Animation";
import { Sounds } from "../assets/audio";

export class MenuState implements GameState {
  private staticAnimation!: Animation;

  constructor(private context: GameContext) {}

  enter(): void {
    this.context.audio.play(Sounds.menu.mainMusic);
    this.staticAnimation = new Animation(
      this.context.assets.getAnimation("menuStatic"),
      Animations.menuStatic.fps,
      Animations.menuStatic.loop,
    );
  }

  exit(): void {
    this.context.audio.stop(Sounds.menu.mainMusic.id);
  }

  update(dt: number): void {
    this.staticAnimation.update(dt);
  }

  render(): void {
    const { renderer } = this.context;
    renderer.clear();
    renderer.draw(
      this.staticAnimation.getFrame(),
      0,
      0,
      renderer.width,
      renderer.height,
      Animations.menuStatic.opacity,
    );
    renderer.drawText(
      Text.menu.title,
      renderer.width / 2,
      renderer.height / 2 - 40,
      {
        align: "center",
        font: `36px ${Fonts.fnaf.family}`,
      },
    );
    renderer.drawText(
      Text.menu.prompt,
      renderer.width / 2,
      renderer.height / 2 + 20,
      {
        align: "center",
        font: "20px sans-serif",
      },
    );
  }
}
