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
import { OptionsState } from "./OptionsState";

const QUIT_MESSAGE_DURATION = 5;

export class MenuState implements GameState {
  private staticAnimation!: Animation;
  private blips!: RandomBlipEffect;
  private scanLine!: ScanlineEffect;
  private backdrop!: MenuBackdrop;
  private quitMessageTimeRemaining = 0;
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
      () => this.context.changeState(new OptionsState(this.context)),
    ),
    new Button(
      Text.menu.ui.quit,
      120,
      520,
      `${Text.menu.medSize}px ${Fonts.fnaf.family}`,
      () => {
        window.close();
        this.quitMessageTimeRemaining = QUIT_MESSAGE_DURATION;
      },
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
    this.quitMessageTimeRemaining = Math.max(0, this.quitMessageTimeRemaining - dt);
    this.backdrop.update(dt);
    this.staticAnimation.update(dt);
    this.blips.update(dt);
    this.scanLine.update(dt);
    for (const button of this.buttons) {
      button.update(this.context.renderer, this.context.input, this.context.audio);
    }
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
      button.render(renderer);
    }

    if (this.quitMessageTimeRemaining > 0) {
      renderer.drawText(
        Text.menu.ui.quitBlocked,
        renderer.width / 2,
        renderer.height - 30,
        {
          align: "center",
          font: `${Text.menu.smallSize}px ${Fonts.fnaf.family}`,
          alpha: this.quitMessageTimeRemaining / QUIT_MESSAGE_DURATION,
        },
      );
    }
  }
}
