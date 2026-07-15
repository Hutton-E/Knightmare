// src/states/MenuState.ts
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { Text } from "../ui/text";
import { Fonts } from "../assets/fonts";
import { Animations } from "../assets/animationFrames";
import { Animation } from "../engine/Animation";
import { Sounds } from "../assets/audio";
import { Button } from "../ui/button";

export class MenuState implements GameState {
  private staticAnimation!: Animation;
  private buttons = [
    new Button(
      `${Text.menu.ui.start}`,
      120,
      380,
      `${Text.menu.medSize}px ${Fonts.fnaf.family}`,
      () => console.log("Start"),
    ),
    new Button(
      `${Text.menu.ui.options}`,
      120,
      450,
      `${Text.menu.medSize}px ${Fonts.fnaf.family}`,
      () => console.log("Options"),
    ),
    new Button(
      `${Text.menu.ui.quit}`,
      120,
      520,
      `${Text.menu.medSize}px ${Fonts.fnaf.family}`,
      () => window.close(),
    ),
  ];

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
    const { renderer, input } = this.context;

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
      Text.menu.ui.title,
      renderer.width / 4,
      renderer.height / 4,
      {
        align: "center",
        font: `${Text.menu.largeSize}px ${Fonts.fnaf.family}`,
      },
    );

    for (const button of this.buttons) {
      button.update(renderer, this.context.input);
      button.render(renderer);
    }
  }
}
