// src/states/MenuState.ts
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { Text } from "../ui/text";
import { Fonts } from "../assets/fonts";
import { Animations } from "../assets/animationFrames";
import {
  Animation,
  RandomBlipEffect,
  ScanlineEffect,
} from "../engine/Animation";
import { Sounds } from "../assets/audio";
import { Button } from "../ui/button";
import { MenuBackdrop } from "../state_files/menu/MenuBackdrop";
import { PlaceholderState } from "./PlaceholderState";

export class MenuState implements GameState {
  private staticAnimation!: Animation;
  private blips!: RandomBlipEffect;
  private scanLine!: ScanlineEffect;
  private backdrop!: MenuBackdrop;
  private buttons = [
    new Button(
      `${Text.menu.ui.start}`,
      120,
      380,
      `${Text.menu.medSize}px ${Fonts.fnaf.family}`,
      () =>
        this.context.changeState(
          new PlaceholderState(this.context, Text.menu.ui.start),
        ),
    ),
    new Button(
      `${Text.menu.ui.options}`,
      120,
      450,
      `${Text.menu.medSize}px ${Fonts.fnaf.family}`,
      () =>
        this.context.changeState(
          new PlaceholderState(this.context, Text.menu.ui.options),
        ),
    ),
  ];

  constructor(private context: GameContext) {}

  enter(): void {
    this.context.audio.play(Sounds.menu.mainMusic);
    this.context.audio.play(Sounds.menu.staticWave);
    this.backdrop = new MenuBackdrop(this.context.assets);
    this.staticAnimation = new Animation(
      this.context.assets.getAnimation("menuStatic"),
      Animations.menuStatic.fps,
      Animations.menuStatic.loop,
    );
    this.blips = new RandomBlipEffect(
      this.context.assets.getAnimation("menuBlips"),
    );
    this.scanLine = new ScanlineEffect(this.context.renderer.height);
  }

  exit(): void {
    this.context.audio.stop(Sounds.menu.mainMusic.id);
    this.context.audio.stop(Sounds.menu.staticWave.id);
  }

  update(dt: number): void {
    this.backdrop.update(dt);
    this.staticAnimation.update(dt);
    this.blips.update(dt);
    this.scanLine.update(dt);
  }

  render(): void {
    const { renderer } = this.context;
    const blip = this.blips.getFrame();

    renderer.clear();
    this.backdrop.render(renderer);

    renderer.draw(
      this.staticAnimation.getFrame(),
      0,
      0,
      renderer.width,
      renderer.height,
      Animations.menuStatic.opacity,
    );

    if (blip) {
      renderer.draw(
        blip,
        0,
        0,
        renderer.width,
        renderer.height,
        Animations.menuBlips.opacity,
      );
    }

    renderer.drawText(
      Text.menu.ui.title,
      renderer.width / 4,
      renderer.height / 4,
      {
        align: "center",
        font: `${Text.menu.largeSize}px ${Fonts.fnaf.family}`,
      },
    );

    this.scanLine.render(renderer);

    for (const button of this.buttons) {
      button.update(renderer, this.context.input);
      button.render(renderer);
    }
  }
}
