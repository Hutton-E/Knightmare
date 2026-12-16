import { Fonts } from "../assets/fonts";
import { Animations } from "../assets/animationFrames";
import { Sounds } from "../assets/audio";
import { NightOneLocations, LockedIcon } from "../assets/locations";
import { Animation, RandomBlipEffect, ScanlineEffect } from "../engine/Animation";
import { CameraPan } from "../engine/CameraPan";
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { Button } from "../ui/button";
import { createBackButton } from "../ui/backButton";
import { Text } from "../ui/text";
import { SaveSelectState } from "./SaveSelectState";
import { NewspaperState } from "./NewspaperState";
import { PlaceholderState } from "./PlaceholderState";

const NIGHT_COUNT = 5;
const COLUMN_COUNT = 4;
const SELECTED_COLOR = "#FFD700";

export class LevelSelectState implements GameState {
  private activeNight = 0;
  private selectedColumns: (number | null)[] = Array(NIGHT_COUNT).fill(null);
  private prevNightButton: Button;
  private nextNightButton: Button;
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
    const arrowOffset = 130;
    const arrowHitSize = { width: 60, height: 55 };
    this.prevNightButton = new Button(
      "<",
      renderer.width / 2 - arrowOffset,
      75,
      font,
      () => { this.activeNight--; },
      arrowHitSize,
    );
    this.nextNightButton = new Button(
      ">",
      renderer.width / 2 + arrowOffset,
      75,
      font,
      () => { this.activeNight++; },
      arrowHitSize,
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
        () => {
          this.selectedColumns[this.activeNight] = index;
          if (this.activeNight === 0 && NightOneLocations[index].id === "night1Seamann") {
            this.context.changeState(new NewspaperState(this.context, () => {
              this.context.changeState(new PlaceholderState(
                this.context,
                `${NightOneLocations[index].name} - ${Text.levelSelect.night} 1`,
                () => this.context.changeState(this),
              ));
            }));
          }
        },
        { width: this.columnWidth, height: this.columnHeight, centerY },
      );
    });

    this.backButton = createBackButton(() => this.back());
  }

  enter(): void {
    this.context.audio.play(Sounds.menu.mainMusic, { restart: false });
    this.context.audio.play(Sounds.menu.staticWave, { restart: false });
  }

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
    if (this.activeNight > 0) {
      this.prevNightButton.update(renderer, input, audio);
    }
    if (this.activeNight < NIGHT_COUNT - 1) {
      this.nextNightButton.update(renderer, input, audio);
    }
    this.columnButtons.forEach((button, index) => {
      if (!this.isLocked(index)) {
        button.update(renderer, input, audio);
      }
    });
    this.backButton.update(renderer, input, audio);
  }

  render(): void {
    const { renderer } = this.context;
    renderer.clear();
    renderer.drawText(
      `${Text.levelSelect.night} ${this.activeNight + 1}`,
      renderer.width / 2,
      75,
      { align: "center", font: `32px ${Fonts.fnaf.family}`, color: SELECTED_COLOR },
    );
    if (this.activeNight > 0) {
      this.prevNightButton.render(renderer);
    }
    if (this.activeNight < NIGHT_COUNT - 1) {
      this.nextNightButton.render(renderer);
    }
    this.columnButtons.forEach((_, index) => {
      const x = this.sideMargin + index * (this.columnWidth + this.columnGap);
      const effect = this.columnEffects[index];
      const locked = this.isLocked(index);
      if (this.activeNight === 0) {
        this.nightOneCameras[index].render(
          renderer,
          x,
          this.columnTop,
          this.columnWidth,
          this.columnHeight,
        );
      }
      if (locked) {
        const lockedIcon = this.context.assets.getImage(LockedIcon.id);
        renderer.fillRectangle(
          x, this.columnTop, this.columnWidth, this.columnHeight, "black", 0.8,
        );
        const width = this.columnWidth * 0.5;
        const size = width * lockedIcon.height / lockedIcon.width;
        renderer.draw(
          lockedIcon,
          x + (this.columnWidth - width) / 2,
          this.columnTop + (this.columnHeight - size) / 2,
          width,
          size,
        );
      } else {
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
      }
      const color =
        locked ? "#888888" :
        this.selectedColumns[this.activeNight] === index ? SELECTED_COLOR : "white";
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

  private isLocked(index: number): boolean {
    return (
      this.activeNight !== 0 ||
      !this.context.levelProgress.isUnlocked(NightOneLocations[index].id)
    );
  }

  private back(): void {
    this.context.changeState(new SaveSelectState(this.context));
  }
}
