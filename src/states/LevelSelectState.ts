import { Fonts } from "../assets/fonts";
import { Animations } from "../assets/animationFrames";
import { NightOneLocations } from "../assets/locations";
import { Animation, RandomBlipEffect, ScanlineEffect } from "../engine/Animation";
import { CameraPan } from "../engine/CameraPan";
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { Button } from "../ui/button";
import { createBackButton } from "../ui/backButton";
import { Text } from "../ui/text";
import { SaveSelectState } from "./SaveSelectState";

const NIGHT_COUNT = 5;
const COLUMN_COUNT = 4;
const SELECTED_COLOR = "#FFD700";

export class LevelSelectState implements GameState {
  private activeNight = 0;
  private selectedColumns: (number | null)[] = Array(NIGHT_COUNT).fill(null);
  private nightButtons: Button[];
  private columnButtons: Button[];
  private backButton: Button;
  private nightOneCameras: CameraPan[];
  private columnEffects: {
    staticAnimation: Animation;
    blips: RandomBlipEffect;
    scanline: ScanlineEffect;
  }[];
  private columnWidth: number;
  private columnTop = 130;
  private columnHeight = 475;
  private columnGap = 16;
  private sideMargin = 24;

  constructor(private context: GameContext) {
    const { renderer } = context;
    const font = `32px ${Fonts.fnaf.family}`;
    const tabWidth = 200;
    const tabsLeft = (renderer.width - NIGHT_COUNT * tabWidth) / 2;
    this.nightButtons = Array.from({ length: NIGHT_COUNT }, (_, index) =>
      new Button(
        `${Text.levelSelect.night} ${index + 1}`,
        tabsLeft + (index + 0.5) * tabWidth,
        75,
        font,
        () => { this.activeNight = index; },
        { width: tabWidth - 8, height: 55 },
      ),
    );

    this.columnWidth =
      (renderer.width - 2 * this.sideMargin - (COLUMN_COUNT - 1) * this.columnGap) /
      COLUMN_COUNT;
    this.nightOneCameras = NightOneLocations.map(
      ({ id }) => new CameraPan(context.assets.getImage(id)),
    );
    const staticFrames = context.assets.getAnimation("menuStatic");
    const blipFrames = context.assets.getAnimation("menuBlips");
    this.columnEffects = Array.from({ length: COLUMN_COUNT }, () => {
      const staticAnimation = new Animation(
        staticFrames,
        Animations.menuStatic.fps,
        Animations.menuStatic.loop,
      );
      staticAnimation.update(Math.random() * staticFrames.length / Animations.menuStatic.fps);
      return {
        staticAnimation,
        blips: new RandomBlipEffect(blipFrames),
        scanline: new ScanlineEffect(this.columnHeight, 50, 50, 0.15, Math.random() * this.columnHeight),
      };
    });
    this.columnButtons = Array.from({ length: COLUMN_COUNT }, (_, index) => {
      const centerX =
        this.sideMargin + index * (this.columnWidth + this.columnGap) + this.columnWidth / 2;
      const centerY = this.columnTop + this.columnHeight / 2;
      return new Button(
        "",
        centerX,
        centerY,
        font,
        () => { this.selectedColumns[this.activeNight] = index; },
        { width: this.columnWidth, height: this.columnHeight, centerY },
      );
    });

    this.backButton = createBackButton(() => this.back());
  }

  enter(): void {}

  exit(): void {}

  update(dt: number): void {
    if (this.context.input.wasPressed("Escape")) {
      this.back();
      return;
    }

    for (const effect of this.columnEffects) {
      effect.staticAnimation.update(dt);
      effect.blips.update(dt);
      effect.scanline.update(dt);
    }
    if (this.activeNight === 0) {
      this.nightOneCameras.forEach((camera, index) => {
        if (this.context.levelProgress.isUnlocked(NightOneLocations[index].id)) {
          camera.update(dt);
        }
      });
    }

    const { renderer, input, audio } = this.context;
    for (const button of this.nightButtons) {
      button.update(renderer, input, audio);
    }
    this.columnButtons.forEach((button, index) => {
      if (
        this.activeNight !== 0 ||
        this.context.levelProgress.isUnlocked(NightOneLocations[index].id)
      ) {
        button.update(renderer, input, audio);
      }
    });
    this.backButton.update(renderer, input, audio);
  }

  render(): void {
    const { renderer } = this.context;
    renderer.clear();
    this.nightButtons.forEach((button, index) => {
      button.render(renderer, index === this.activeNight ? SELECTED_COLOR : "white");
    });
    this.columnButtons.forEach((_, index) => {
      const x = this.sideMargin + index * (this.columnWidth + this.columnGap);
      const effect = this.columnEffects[index];
      const locked =
        this.activeNight === 0 &&
        !this.context.levelProgress.isUnlocked(NightOneLocations[index].id);
      if (this.activeNight === 0) {
        this.nightOneCameras[index].render(
          renderer,
          x,
          this.columnTop,
          this.columnWidth,
          this.columnHeight,
        );
      }
      renderer.draw(
        effect.staticAnimation.getFrame(),
        x,
        this.columnTop,
        this.columnWidth,
        this.columnHeight,
        Animations.menuStatic.opacity,
      );
      const blip = effect.blips.getFrame();
      if (blip) {
        renderer.draw(
          blip,
          x,
          this.columnTop,
          this.columnWidth,
          this.columnHeight,
          Animations.menuBlips.opacity,
        );
      }
      effect.scanline.render(renderer, x, this.columnTop, this.columnWidth);
      if (locked) {
        renderer.fillRectangle(
          x, this.columnTop, this.columnWidth, this.columnHeight, "black", 0.8,
        );
        renderer.drawText(
          Text.levelSelect.locked,
          x + this.columnWidth / 2,
          this.columnTop + this.columnHeight / 2,
          { align: "center", font: `32px ${Fonts.fnaf.family}` },
        );
      }
      const color =
        locked ? "#888888" :
        this.selectedColumns[this.activeNight] === index ? SELECTED_COLOR : "white";
      renderer.drawRectangle(
        x,
        this.columnTop,
        this.columnWidth,
        this.columnHeight,
        color,
      );
      if (this.activeNight === 0) {
        const label = NightOneLocations[index].name;
        const font = `32px ${Fonts.fnaf.family}`;
        const labelAscent = renderer.measureText(label, font).actualBoundingBoxAscent;
        renderer.drawText(
          label,
          x + this.columnWidth / 2,
          this.columnTop + this.columnHeight + 12 + labelAscent,
          {
            align: "center",
            font,
            color,
          },
        );
      }
    });
    this.backButton.render(renderer);
  }

  private back(): void {
    this.context.changeState(new SaveSelectState(this.context));
  }
}
