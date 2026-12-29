import { Fonts } from "../assets/fonts";
import { Animations } from "../assets/animationFrames";
import { Sounds } from "../assets/audio";
import { NightOneLocations, LockedIcon } from "../assets/locations";
import { Animation, RandomBlipEffect, ScanlineEffect } from "../engine/Animation";
import { CameraPan } from "../engine/CameraPan";
import { PrescaledCache } from "../engine/PrescaledCache";
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { Button } from "../ui/button";
import { createBackButton } from "../ui/backButton";
import { Text } from "../ui/text";
import { SaveSelectState } from "./SaveSelectState";
import { NewspaperState } from "./NewspaperState";
import { SeamannOfficeState } from "./SeamannOfficeState";

const NIGHT_COUNT = 5;
const COLUMN_COUNT = 4;
const SELECTED_COLOR = "#FFD700";
const TITLE_FONT = `32px ${Fonts.fnaf.family}`;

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
  private prescaled: PrescaledCache;
  private columnWidth: number;
  private columnTop = 130;
  private columnHeight = 475;
  private columnGap = 16;
  private sideMargin = 24;

  constructor(private context: GameContext) {
    const { renderer } = context;
    this.prescaled = new PrescaledCache(renderer);
    const font = TITLE_FONT;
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
              this.context.changeState(new SeamannOfficeState(
                this.context,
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

    // Locked columns are static, so only unlocked ones are animated.
    this.columnEffects.forEach((effect, index) => {
      if (this.isLocked(index)) return;
      effect.staticAnimation.update(dt);
      effect.blips.update(dt);
      effect.scanline.update(dt);
      this.nightOneCameras[index].update(dt);
    });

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
      { align: "center", font: TITLE_FONT, color: SELECTED_COLOR },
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
      if (locked) {
        this.renderLocked(index, x);
      } else {
        this.nightOneCameras[index].render(
          renderer,
          x,
          this.columnTop,
          this.columnWidth,
          this.columnHeight,
        );
        this.renderOverlay(effect.staticAnimation.getFrame(), x, Animations.menuStatic.opacity);
        const blip = effect.blips.getFrame();
        if (blip) this.renderOverlay(blip, x, Animations.menuBlips.opacity);
        effect.scanline.render(renderer, x, this.columnTop, this.columnWidth);
      }
      const color =
        locked ? "#888888" :
        this.selectedColumns[this.activeNight] === index ? SELECTED_COLOR : "white";
      if (this.activeNight === 0) {
        const label = NightOneLocations[index].name;
        const labelAscent = renderer.measureText(label, TITLE_FONT).actualBoundingBoxAscent;
        renderer.drawText(
          label,
          x + this.columnWidth / 2,
          this.columnTop + this.columnHeight + 12 + labelAscent,
          {
            align: "center",
            font: TITLE_FONT,
            color,
          },
        );
      }
    });
    this.backButton.render(renderer);
  }

  // A full-frame effect stretched over a column, scaled to the column once.
  private renderOverlay(image: HTMLImageElement, x: number, opacity: number): void {
    const frame = this.prescaled.get(image, this.columnWidth, this.columnHeight, (ctx, w, h) => {
      ctx.drawImage(image, 0, 0, w, h);
    });
    this.context.renderer.draw(frame, x, this.columnTop, this.columnWidth, this.columnHeight, opacity);
  }

  // A locked column never changes, so its feed, dimming and lock icon are
  // painted once and drawn as one image.
  private renderLocked(index: number, x: number): void {
    const { renderer, assets } = this.context;
    const { columnWidth, columnHeight, columnTop } = this;
    if (this.activeNight !== 0) {
      renderer.fillRectangle(x, columnTop, columnWidth, columnHeight, "black", 0.8);
      this.drawLockIcon(x, columnTop);
      return;
    }
    const camera = this.nightOneCameras[index];
    const tile = this.prescaled.get(camera, columnWidth, columnHeight, (ctx, w, h) => {
      const region = camera.region(w, h);
      ctx.drawImage(camera.image, region.x, region.y, region.w, region.h, 0, 0, w, h);
      ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
      ctx.fillRect(0, 0, w, h);
      const icon = assets.getImage(LockedIcon.id);
      const iconWidth = w * 0.5;
      const iconHeight = iconWidth * icon.height / icon.width;
      ctx.drawImage(icon, (w - iconWidth) / 2, (h - iconHeight) / 2, iconWidth, iconHeight);
    });
    renderer.draw(tile, x, columnTop, columnWidth, columnHeight);
  }

  private drawLockIcon(x: number, y: number): void {
    const icon = this.context.assets.getImage(LockedIcon.id);
    const width = this.columnWidth * 0.5;
    const size = width * icon.height / icon.width;
    this.context.renderer.draw(
      icon,
      x + (this.columnWidth - width) / 2,
      y + (this.columnHeight - size) / 2,
      width,
      size,
    );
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
